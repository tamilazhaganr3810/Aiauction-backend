<?php
header("Content-Type: application/json");
include("../config.php");

$sql = "SELECT sentiment, COUNT(*) AS count FROM feedback GROUP BY sentiment";
$result = $conn->query($sql);

$data = ["positive" => 0, "negative" => 0, "neutral" => 0];

while ($row = $result->fetch_assoc()) {
    $data[$row["sentiment"]] = (int)$row["count"];
}

echo json_encode(["status" => "success", "sentiment_counts" => $data]);
?>
