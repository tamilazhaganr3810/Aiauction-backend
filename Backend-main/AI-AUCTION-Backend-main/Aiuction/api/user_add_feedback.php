<?php
include("../config.php");

// If accessed via browser (GET), show a simple HTML form to add feedback manually.
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    header('Content-Type: text/html; charset=utf-8');
    echo '<!doctype html><html><head><meta charset="utf-8"><title>Submit Feedback</title>';
    echo '<style>body{font-family:Arial,Helvetica,sans-serif;margin:24px}label{display:block;margin-top:12px}input,select,textarea{width:100%;max-width:400px;padding:8px;margin-top:6px}button{margin-top:12px;padding:10px 16px;background:#0D47A1;color:#fff;border:none;border-radius:4px}</style>';
    echo '</head><body>';
    echo '<h2>Submit Feedback (browser)</h2>';
    echo '<form method="post" action="' . htmlspecialchars($_SERVER["REQUEST_URI"]) . '">';
    echo '<label>User ID <input name="user_id" type="number" required></label>';
    echo '<label>Auction ID (optional) <input name="auction_id" type="number"></label>';
    echo '<label>Category <select name="category"><option value="">-- select --</option><option value="car">car</option><option value="bikes">bikes</option><option value="electronics">electronics</option><option value="furnitures">furnitures</option></select></label>';
    echo '<label>Rating <select name="rating" required><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option></select></label>';
    echo '<label>Comment <textarea name="comment" rows="4" placeholder="Optional"></textarea></label>';
    echo '<button type="submit" name="submit">Submit Feedback</button>';
    echo '</form>';
    echo '<p style="margin-top:16px;color:#666">Note: You can also POST JSON to this endpoint (Content-Type: application/json)</p>';
    echo '</body></html>';
    exit;
}

// Otherwise handle POST (accept both application/json and form-encoded POST)
$raw = file_get_contents("php://input");
$data = [];
$is_form = false;
if ($_SERVER['REQUEST_METHOD'] === 'POST' && !empty($_POST)) {
    // form submission
    $is_form = true;
    $data = $_POST;
} else {
    $data = json_decode($raw, true) ?? [];
}

$user_id = isset($data["user_id"]) ? intval($data["user_id"]) : null;
$auction_id = isset($data["auction_id"]) && $data["auction_id"] !== "" ? intval($data["auction_id"]) : null;
$category = isset($data["category"]) ? $data["category"] : null;
$rating = isset($data["rating"]) ? floatval($data["rating"]) : null;
$comment = isset($data["comment"]) ? strtolower($data["comment"]) : "";

// Require user_id and rating, and either auction_id or category
if (!$user_id || !$rating || (!$auction_id && !$category)) {
    $err = ["status" => "error", "message" => "Missing required fields: user_id, rating and either auction_id or category"];
    if ($is_form) {
        header('Content-Type: text/html; charset=utf-8');
        echo '<p style="color:red">Error: ' . htmlspecialchars($err['message']) . '</p>'; 
        echo '<p><a href="' . htmlspecialchars($_SERVER["REQUEST_URI"]) . '">Back to form</a></p>';
        exit;
    } else {
        header('Content-Type: application/json');
        echo json_encode($err);
        exit;
    }
}

// Normalize category: allow only specific categories to avoid mixing with auction titles
$allowed_categories = ["car", "bikes", "electronics", "furnitures"];
if ($category !== null && $category !== "") {
    $cat_lower = strtolower(trim($category));
    if (!in_array($cat_lower, $allowed_categories)) {
        $err = ["status" => "error", "message" => "Invalid category"];
        if ($is_form) {
            header('Content-Type: text/html; charset=utf-8');
            echo '<p style="color:red">Error: Invalid category</p><p><a href="' . htmlspecialchars($_SERVER["REQUEST_URI"]) . '">Back to form</a></p>';
            exit;
        } else {
            header('Content-Type: application/json');
            echo json_encode($err);
            exit;
        }
    }
    $category = $cat_lower;
} else {
    $category = null;
}

// Basic NLP – rule based for sentiment
$sentiment = "neutral";
if ($rating >= 4) $sentiment = "positive";
elseif ($rating <= 2) $sentiment = "negative";

$positive_words = ["good","excellent","amazing","smooth","great","happy","love"];
$negative_words = ["bad","poor","worst","sad","angry","hate","terrible"];

foreach ($positive_words as $word) {
    if ($word !== '' && strpos($comment, $word) !== false) $sentiment = "positive";
}
foreach ($negative_words as $word) {
    if ($word !== '' && strpos($comment, $word) !== false) $sentiment = "negative";
}

// Ensure 'category' column exists in feedback table (safe migration)
$check = $conn->query("SHOW COLUMNS FROM feedback LIKE 'category'");
if ($check && $check->num_rows == 0) {
    // Add column when missing
    $conn->query("ALTER TABLE feedback ADD COLUMN category VARCHAR(100) DEFAULT NULL");
}

// Ensure 'auction_id' can be NULL, and FK uses ON DELETE SET NULL to allow category-only feedback
// 1) make column nullable
$col = $conn->query("SELECT IS_NULLABLE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='feedback' AND COLUMN_NAME='auction_id'");
if ($col) {
    $row = $col->fetch_assoc();
    if ($row && isset($row['IS_NULLABLE']) && strtoupper($row['IS_NULLABLE']) === 'NO') {
        // Update zero values to NULL (legacy invalid values)
        $conn->query("UPDATE feedback SET auction_id = NULL WHERE auction_id = 0");
        // Modify column to allow null
        $conn->query("ALTER TABLE feedback MODIFY auction_id INT DEFAULT NULL");
    }
}

// 2) Ensure foreign key uses ON DELETE SET NULL
$fk = $conn->query("SELECT CONSTRAINT_NAME FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='feedback' AND COLUMN_NAME='auction_id' AND REFERENCED_TABLE_NAME='auctions'");
if ($fk && $fk->num_rows > 0) {
    $fkName = $fk->fetch_assoc()['CONSTRAINT_NAME'];
    // Drop and re-add with ON DELETE SET NULL
    if ($fkName) {
        $conn->query("ALTER TABLE feedback DROP FOREIGN KEY `" . $fkName . "`");
        $conn->query("ALTER TABLE feedback ADD CONSTRAINT feedback_fk_auction FOREIGN KEY (auction_id) REFERENCES auctions(auction_id) ON DELETE SET NULL ON UPDATE CASCADE");
    }
} else {
    // If no FK exists, add it
    $conn->query("ALTER TABLE feedback ADD CONSTRAINT feedback_fk_auction FOREIGN KEY (auction_id) REFERENCES auctions(auction_id) ON DELETE SET NULL ON UPDATE CASCADE");
}

// Insert feedback: use auction_id when provided, otherwise store category
$insertOk = false;
$errMsg = '';
$new_feedback_id = null;
if (!empty($auction_id)) {
    $stmt = $conn->prepare(
        "INSERT INTO feedback (user_id, auction_id, rating, comment, sentiment) VALUES (?, ?, ?, ?, ?)"
    );
    if ($stmt) {
        $stmt->bind_param("iidss", $user_id, $auction_id, $rating, $comment, $sentiment);
        $insertOk = $stmt->execute();
        if ($insertOk) {
            $new_feedback_id = $stmt->insert_id;
        } else {
            $errMsg = $stmt->error;
        }
        $stmt->close();
    } else {
        $errMsg = $conn->error;
    }
} else {
    $stmt = $conn->prepare(
        "INSERT INTO feedback (user_id, category, rating, comment, sentiment) VALUES (?, ?, ?, ?, ?)"
    );
    if ($stmt) {
        $stmt->bind_param("isdss", $user_id, $category, $rating, $comment, $sentiment);
        $insertOk = $stmt->execute();
        if ($insertOk) {
            $new_feedback_id = $stmt->insert_id;
        } else {
            $errMsg = $stmt->error;
        }
        $stmt->close();
    } else {
        $errMsg = $conn->error;
    }
}

// If insertion succeeded, create a quick notification for admins so they see new feedback immediately
$notification = null;
if ($insertOk && $new_feedback_id) {
    $item_label = $category ?? null;
    if (!empty($auction_id)) {
        $q = $conn->prepare("SELECT title FROM auctions WHERE auction_id = ? LIMIT 1");
        if ($q) {
            $q->bind_param("i", $auction_id);
            $q->execute();
            $r = $q->get_result();
            if ($r && $row = $r->fetch_assoc()) {
                $item_label = $row['title'];
            }
            $q->close();
        }
    }

    $title = "New feedback";
    $preview = trim(substr($comment, 0, 200));
    $message = "New feedback on: " . ($item_label ?? 'item') . " — Rating: " . number_format($rating,1) . ". " . ($preview ?: '');
    $audience = 'admin';

    $ins = $conn->prepare("INSERT INTO notifications (title, message, audience) VALUES (?, ?, ?)");
    if ($ins) {
        $ins->bind_param("sss", $title, $message, $audience);
        if ($ins->execute()) {
            $notif_id = $ins->insert_id;
            // fetch inserted notification row for returning to client
            $stmt2 = $conn->prepare("SELECT notification_id, title, message, audience, created_at FROM notifications WHERE notification_id = ?");
            if ($stmt2) {
                $stmt2->bind_param("i", $notif_id);
                $stmt2->execute();
                $r2 = $stmt2->get_result();
                if ($r2 && $r2->num_rows == 1) {
                    $notification = $r2->fetch_assoc();
                }
                $stmt2->close();
            }
        }
        $ins->close();
    }

    // Also fetch the newly created feedback row to return to the client
    $new_feedback = null;
    $fstmt = $conn->prepare("SELECT feedback_id, user_id, auction_id, category, rating, comment, sentiment, is_reviewed, created_at FROM feedback WHERE feedback_id = ? LIMIT 1");
    if ($fstmt) {
        $fstmt->bind_param("i", $new_feedback_id);
        $fstmt->execute();
        $fr = $fstmt->get_result();
        if ($fr && $fr->num_rows == 1) {
            $new_feedback = $fr->fetch_assoc();
        }
        $fstmt->close();
    }
}

$conn->close();

if ($insertOk) {
    if ($is_form) {
        header('Content-Type: text/html; charset=utf-8');
        echo '<p style="color:green">Feedback submitted successfully.</p>';
        echo '<p><strong>Category:</strong> ' . htmlspecialchars($category ?? 'N/A') . '</p>';
        echo '<p><strong>Rating:</strong> ' . htmlspecialchars($rating) . '</p>';
        echo '<p><strong>Comment:</strong> ' . htmlspecialchars($comment) . '</p>';
        echo '<p><a href="' . htmlspecialchars($_SERVER["REQUEST_URI"]) . '">Submit another</a></p>';
        exit;
    } else {
        header('Content-Type: application/json');
        $resp = ["status" => "success", "message" => "Feedback submitted"];
        if (isset($new_feedback)) $resp["feedback"] = $new_feedback;
        if (isset($notification)) $resp["notification"] = $notification;
        echo json_encode($resp);
        exit;
    }
} else {
    if ($is_form) {
        header('Content-Type: text/html; charset=utf-8');
        echo '<p style="color:red">Error saving feedback: ' . htmlspecialchars($errMsg) . '</p>';
        echo '<p><a href="' . htmlspecialchars($_SERVER["REQUEST_URI"]) . '">Back to form</a></p>';
        exit;
    } else {
        header('Content-Type: application/json');
        echo json_encode(["status" => "error", "message" => $errMsg]);
        exit;
    }
}
?>
