<?php
header("Content-Type: application/json");
include("../config.php");

$input = file_get_contents("php://input");
$data = json_decode($input, true);

$admin_id = $data['admin_user_id'] ?? null;
$title = $data['title'] ?? "";
$message = $data['message'] ?? "";
$audience = $data['audience'] ?? "All Users";

// Normalize audience to values expected by user_get_notifications.php
// Accepts strings like "All Users" or "all" or "User" from the UI and map to 'all' or 'user'
$aud_lc = strtolower(trim($audience));
if (strpos($aud_lc, 'all') !== false) {
    $audience = 'all';
} elseif (strpos($aud_lc, 'user') !== false) {
    $audience = 'user';
} else {
    // default to 'all' if unrecognized
    $audience = 'all';
}

if (!$admin_id || empty($title) || empty($message)) {
    echo json_encode(["status"=>"error","message"=>"Missing required fields"]);
    exit;
}

// Verify admin
$stmt = $conn->prepare("SELECT role FROM users WHERE user_id = ? AND is_active = 1");
$stmt->bind_param("i", $admin_id);
$stmt->execute();
$result = $stmt->get_result();
if ($result->num_rows !== 1 || $result->fetch_assoc()['role'] !== 'admin') {
    echo json_encode(["status"=>"error","message"=>"Unauthorized"]);
    exit;
}
$stmt->close();

// Require event_date and event_time separately (YYYY-MM-DD and HH:MM:SS)
$event_date = isset($data['event_date']) ? trim($data['event_date']) : null;
$event_time = isset($data['event_time']) ? trim($data['event_time']) : null;

if ($event_date === null || $event_date === '' || $event_time === null || $event_time === '') {
    echo json_encode(["status"=>"error","message"=>"Event date and time are required"]);
    exit;
}

// Basic format validation
$date_ok = DateTime::createFromFormat('Y-m-d', $event_date) !== false;
$time_ok = DateTime::createFromFormat('H:i:s', $event_time) !== false;
if (!$date_ok || !$time_ok) {
    echo json_encode(["status"=>"error","message"=>"Invalid date or time format"]);
    exit;
}

// Insert with separate event_date and event_time columns
$stmt = $conn->prepare("INSERT INTO notifications (title, message, audience, event_date, event_time, is_active) VALUES (?, ?, ?, ?, ?, 1)");
$stmt->bind_param("sssss", $title, $message, $audience, $event_date, $event_time);


if ($stmt->execute()) {
    $insert_id = $stmt->insert_id;
    // Fetch the inserted row so client can display it immediately (includes created_at)
    $stmt2 = $conn->prepare("SELECT notification_id, title, message, audience, created_at FROM notifications WHERE notification_id = ?");
    $stmt2->bind_param("i", $insert_id);
    $stmt2->execute();
    $res2 = $stmt2->get_result();
    $notification = null;
    if ($res2 && $res2->num_rows == 1) {
        $notification = $res2->fetch_assoc();
    }
    echo json_encode(["status"=>"success","message"=>"Notification added","notification"=>$notification]);
    if ($stmt2) $stmt2->close();
} else {
    echo json_encode(["status"=>"error","message"=>"Failed: ".$stmt->error]);
}

$stmt->close();
$conn->close();
?>
