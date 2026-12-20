<?php
header("Content-Type: application/json");
include("../config.php");

$userId = isset($_GET['user_id']) ? (int)$_GET['user_id'] : (int)($_POST['user_id'] ?? 0);

$sql = "
SELECT
    n.notification_id,
    n.title,
    n.message,
    n.event_date,
    n.event_time,
    IFNULL(r.remind_enabled, 0) AS remind_enabled
FROM notifications n
LEFT JOIN notification_reminders r
    ON n.notification_id = r.notification_id
    AND r.user_id = ?
WHERE n.is_active = 1
ORDER BY n.event_date, n.event_time
";

$stmt = $conn->prepare($sql);
if (!$stmt) {
    echo json_encode(["success" => false, "message" => "Query prepare failed: " . $conn->error]);
    $conn->close();
    exit;
}

$stmt->bind_param("i", $userId);
$stmt->execute();
$res = $stmt->get_result();

$data = [];
while ($row = $res->fetch_assoc()) {
    $data[] = $row;
}

echo json_encode([
    "success" => true,
    "notifications" => $data
]);

$stmt->close();
$conn->close();
?>
