<?php
include "db.php";

$userId = $_POST['user_id'];
$notificationId = $_POST['notification_id'];
$status = $_POST['reminder_enabled']; // 0 or 1

$sql = "
INSERT INTO notification_reminders (user_id, notification_id, reminder_enabled)
VALUES ('$userId', '$notificationId', '$status')
ON DUPLICATE KEY UPDATE reminder_enabled='$status'
";

mysqli_query($conn, $sql);

echo json_encode(["success" => true]);
?>