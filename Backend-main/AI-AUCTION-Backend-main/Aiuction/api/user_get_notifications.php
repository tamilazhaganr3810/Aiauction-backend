<?php
header("Content-Type: application/json");
include("../config.php");

$sql = "SELECT notification_id, title, message, audience, 
               COALESCE(event_date, '') AS event_date, 
               COALESCE(event_time, '') AS event_time, 
               COALESCE(remind_enabled, 0) AS remind_enabled, 
               created_at 
        FROM notifications 
        WHERE is_active = 1 AND (LOWER(audience) = 'user' OR LOWER(audience) = 'all' OR audience IS NULL)
        ORDER BY created_at DESC";

$result = $conn->query($sql);

if ($result === false) {
    // Return a helpful error message so client can log it
    echo json_encode(["status"=>"error","message"=>"Query failed: " . $conn->error]);
    $conn->close();
    exit;
}

$notifications = [];
while ($row = $result->fetch_assoc()) {
    $notifications[] = $row;
}

echo json_encode(["status"=>"success","notifications"=>$notifications]);

$conn->close();
?>
