<?php
header("Content-Type: application/json");
include("../config.php");

// Public stats: total active auctions, active users, distinct categories
$totalAuctions = 0;
$activeUsers = 0;
$categoriesCount = 0;

$r = $conn->query("SELECT COUNT(*) as cnt FROM auctions WHERE is_active = 1");
if ($r) {
    $row = $r->fetch_assoc();
    $totalAuctions = (int)$row['cnt'];
    $r->free();
}

$r = $conn->query("SELECT COUNT(*) as cnt FROM users WHERE is_active = 1");
if ($r) {
    $row = $r->fetch_assoc();
    $activeUsers = (int)$row['cnt'];
    $r->free();
}

$r = $conn->query("SELECT COUNT(DISTINCT category) as cnt FROM auctions WHERE category IS NOT NULL AND TRIM(category) <> ''");
if ($r) {
    $row = $r->fetch_assoc();
    $categoriesCount = (int)$row['cnt'];
    $r->free();
}

echo json_encode([
    "status" => "success",
    "total_auctions" => $totalAuctions,
    "active_users" => $activeUsers,
    "categories" => $categoriesCount
]);

$conn->close();
?>