<?php
header("Content-Type: application/json");
include("../config.php");

$input = file_get_contents("php://input");
$data = json_decode($input, true);

$admin_id = $data['admin_user_id'] ?? null;
$notification_id = $data['notification_id'] ?? null;

if (!$admin_id || !$notification_id) {
    echo json_encode(["status"=>"error","message"=>"Missing fields"]);
    exit;
}

// Verify admin
$stmt = $conn->prepare("SELECT role FROM users WHERE user_id = ? AND is_active = 1");
$stmt->bind_param("i", $admin_id);
$stmt->execute();
$res = $stmt->get_result();

if ($res->num_rows !== 1 || $res->fetch_assoc()['role'] !== 'admin') {
    echo json_encode(["status"=>"error","message"=>"Unauthorized"]);
    exit;
}
$stmt->close();

// Hard delete: remove row from notifications table
$stmt = $conn->prepare("DELETE FROM notifications WHERE notification_id = ?");
$stmt->bind_param("i", $notification_id);

if ($stmt->execute()) {
    echo json_encode(["status"=>"success","message"=>"Notification deleted","deleted_notification_id" => $notification_id]);
} else {
    echo json_encode(["status"=>"error","message"=>"Failed to delete: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>
