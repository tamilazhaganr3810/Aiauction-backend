<?php
header("Content-Type: application/json");
include("../config.php");

$input = file_get_contents("php://input");
$data = json_decode($input, true);

$admin_user_id = $data["admin_user_id"] ?? null;
$feedback_id = $data["feedback_id"] ?? null;

if (!$admin_user_id || !$feedback_id) {
    echo json_encode(["status" => "error", "message" => "Missing fields"]);
    exit;
}

$chk = $conn->prepare("SELECT role FROM users WHERE user_id=? AND role='admin'");
$chk->bind_param("i", $admin_user_id);
$chk->execute();

if ($chk->get_result()->num_rows != 1) {
    echo json_encode(["status" => "error", "message" => "Unauthorized"]);
    exit;
}

$stmt = $conn->prepare("DELETE FROM feedback WHERE feedback_id=?");
$stmt->bind_param("i", $feedback_id);

if ($stmt->execute()) {
    // return the id so client can confirm deletion
    echo json_encode(["status" => "success", "message" => "Feedback deleted", "deleted_feedback_id" => $feedback_id]);
    $stmt->close();
    $conn->close();
} else {
    $err = $stmt->error;
    if ($stmt) $stmt->close();
    $conn->close();
    echo json_encode(["status" => "error", "message" => $err]);
}
?>
