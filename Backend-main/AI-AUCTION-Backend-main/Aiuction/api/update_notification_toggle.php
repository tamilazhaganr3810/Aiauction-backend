<?php
// Robust update for per-user notification reminders
// Accepts JSON: { "user_id": 123, "notification_id": 45, "remind_enabled": 1 }

ob_start();
ini_set('display_errors', '0');
error_reporting(0);
header("Content-Type: application/json; charset=utf-8");

require_once __DIR__ . "/db.php"; // expects $conn

function send_json($payload) {
    if (ob_get_length() !== false) ob_clean();
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

$raw = file_get_contents("php://input");
$data = json_decode($raw, true);
if ($data === null) send_json(["success" => false, "message" => "Invalid JSON input"]);

if (!isset($data["user_id"], $data["notification_id"], $data["remind_enabled"])) {
    send_json(["success" => false, "message" => "Missing parameters (expected user_id, notification_id, remind_enabled)"]);
}

$userId = intval($data["user_id"]);
$notificationId = intval($data["notification_id"]);
$remindEnabled = intval($data["remind_enabled"]);

if (!isset($conn) || !$conn) send_json(["success" => false, "message" => "Database connection unavailable"]);

// Try to upsert into notification_reminders (user-specific)
$upsertSql = "INSERT INTO notification_reminders (user_id, notification_id, remind_enabled, updated_at) VALUES (?, ?, ?, NOW())
ON DUPLICATE KEY UPDATE remind_enabled = VALUES(remind_enabled), updated_at = NOW()";
$stmt = $conn->prepare($upsertSql);
if ($stmt) {
    $stmt->bind_param("iii", $userId, $notificationId, $remindEnabled);
    if ($stmt->execute()) {
        send_json(["success" => true, "remind_enabled" => $remindEnabled]);
    } else {
        // If execution failed due to missing table or column, we'll attempt fallback below
        $execErr = $stmt->error;
        $stmt->close();
    }
} else {
    $execErr = $conn->error;
}

// Fallback: update notifications table's remind_enabled column if the per-user table doesn't exist
$fallbackSql = "UPDATE notifications SET remind_enabled = ? WHERE notification_id = ?";
$stmt2 = $conn->prepare($fallbackSql);
if ($stmt2) {
    $stmt2->bind_param("ii", $remindEnabled, $notificationId);
    if ($stmt2->execute()) {
        send_json(["success" => true, "remind_enabled" => $remindEnabled, "fallback" => true]);
    } else {
        send_json(["success" => false, "message" => "DB update failed (fallback): " . $stmt2->error]);
    }
} else {
    // Nothing worked — return helpful error including earlier error
    $err = isset($execErr) ? $execErr : $conn->error;
    send_json(["success" => false, "message" => "DB error: " . $err]);
}

