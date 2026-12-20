<?php
// Ensure errors don't leak HTML to clients and always return JSON
ini_set('display_errors', 0);
error_reporting(0);
header("Content-Type: application/json");
include("../config.php");

$input = file_get_contents("php://input");
$data = json_decode($input, true) ?? [];

// Allow admin_user_id from JSON body, form-encoded POST, or GET param for robustness
$admin_user_id = null;
if (isset($data["admin_user_id"])) {
    $admin_user_id = intval($data["admin_user_id"]);
} elseif (isset($_POST['admin_user_id'])) {
    $admin_user_id = intval($_POST['admin_user_id']);
} elseif (isset($_GET['admin_user_id'])) {
    $admin_user_id = intval($_GET['admin_user_id']);
}

if (!$admin_user_id) {
    echo json_encode(["status" => "error", "message" => "admin_user_id required"]);
    exit;
}

// Verify admin
$chk = $conn->prepare("SELECT role FROM users WHERE user_id=? AND role='admin'");
$chk->bind_param("i", $admin_user_id);
$chk->execute();
// Use store_result() for compatibility and then check num_rows
$chk->store_result();
if ($chk->num_rows != 1) {
    echo json_encode(["status" => "error", "message" => "Unauthorized"]);
    exit;
}

// Conditionally include is_reviewed when column exists
$colCheck = $conn->query("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='feedback' AND COLUMN_NAME='is_reviewed'");
$hasReviewed = ($colCheck && $colCheck->num_rows > 0);

$since = isset($data['since_feedback_id']) ? intval($data['since_feedback_id']) : 0;

if ($hasReviewed) {
    $baseSql = "
SELECT f.feedback_id, f.user_id, f.auction_id, f.category, f.rating, f.comment, f.sentiment, f.is_reviewed, f.created_at,
       u.name AS user_name, COALESCE(a.title, f.category) AS item_title
FROM feedback f
JOIN users u ON f.user_id = u.user_id
LEFT JOIN auctions a ON f.auction_id = a.auction_id
";
} else {
    $baseSql = "
SELECT f.feedback_id, f.user_id, f.auction_id, f.category, f.rating, f.comment, f.sentiment, 0 AS is_reviewed, f.created_at,
       u.name AS user_name, COALESCE(a.title, f.category) AS item_title
FROM feedback f
JOIN users u ON f.user_id = u.user_id
LEFT JOIN auctions a ON f.auction_id = a.auction_id
";
}

// If since_feedback_id provided, return only newer feedback (ascending order so client can append)
if ($since > 0) {
    $sql = $baseSql . " WHERE f.feedback_id > " . $since . " ORDER BY f.feedback_id ASC";
} else {
    $sql = $baseSql . " ORDER BY f.created_at DESC";
}

$result = $conn->query($sql);
if ($result === false) {
    echo json_encode(["status" => "error", "message" => "DB error: " . $conn->error]);
    exit;
}

$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}

echo json_encode(["status" => "success", "feedback" => $data]);
?>
