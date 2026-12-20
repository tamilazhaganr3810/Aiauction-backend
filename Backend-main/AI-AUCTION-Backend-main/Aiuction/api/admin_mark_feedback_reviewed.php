<?php
header("Content-Type: application/json");
include("../config.php");

$input = file_get_contents("php://input");
$data = json_decode($input, true);

$admin_user_id = $data['admin_user_id'] ?? null;
$feedback_id = $data['feedback_id'] ?? null;

if (!$admin_user_id || !$feedback_id) {
    echo json_encode(["status"=>"error","message"=>"Missing fields"]);
    exit;
}

// Verify admin
$chk = $conn->prepare("SELECT role FROM users WHERE user_id=? AND role='admin'");
$chk->bind_param("i", $admin_user_id);
$chk->execute();
$res = $chk->get_result();
if ($res->num_rows != 1) {
    echo json_encode(["status"=>"error","message"=>"Unauthorized"]);
    exit;
}
$chk->close();

// Ensure is_reviewed column exists; if not, add it
$schemaCheck = $conn->prepare("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'feedback' AND COLUMN_NAME = 'is_reviewed'");
$schemaCheck->execute();
$schemaRes = $schemaCheck->get_result();
if ($schemaRes->num_rows == 0) {
    // Add column
    $alter = $conn->query("ALTER TABLE feedback ADD COLUMN is_reviewed TINYINT(1) NOT NULL DEFAULT 0");
    if ($alter === false) {
        echo json_encode(["status"=>"error","message"=>"Failed to add is_reviewed column: " . $conn->error]);
        $schemaCheck->close();
        exit;
    }
}
$schemaCheck->close();

// Mark as reviewed
$stmt = $conn->prepare("UPDATE feedback SET is_reviewed = 1 WHERE feedback_id = ?");
$stmt->bind_param("i", $feedback_id);
if (!$stmt->execute()) {
    echo json_encode(["status"=>"error","message"=>"Update failed: " . $stmt->error]);
    $stmt->close();
    exit;
}
$stmt->close();

// Return the updated row for UI
$stmt2 = $conn->prepare("SELECT f.feedback_id, f.user_id, f.auction_id, f.category, f.rating, f.comment, f.sentiment, f.is_reviewed, f.created_at, u.name AS user_name, COALESCE(a.title, f.category) AS auction_title FROM feedback f JOIN users u ON f.user_id = u.user_id LEFT JOIN auctions a ON f.auction_id = a.auction_id WHERE f.feedback_id = ?");
$stmt2->bind_param("i", $feedback_id);
$stmt2->execute();
$res2 = $stmt2->get_result();
$row = $res2->fetch_assoc();

echo json_encode(["status"=>"success","feedback"=>$row]);

$stmt2->close();
$conn->close();
?>