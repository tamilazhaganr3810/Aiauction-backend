<?php
header("Content-Type: application/json");
include("../config.php");

// Read raw input (for JSON requests)
$input = file_get_contents("php://input");
$data = json_decode($input, true);

$user_id = $_POST['user_id'] ?? ($_POST['admin_user_id'] ?? ($data['user_id'] ?? ($data['admin_user_id'] ?? null)));
$user_id = (int)$user_id;
if (!$user_id) {
    echo json_encode(["status"=>"error","message"=>"user_id required"]);
    exit;
}

// verify admin
$stmt = $conn->prepare("SELECT role FROM users WHERE user_id = ? AND is_active = 1");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$res = $stmt->get_result();
if ($res->num_rows !== 1) {
    echo json_encode(["status"=>"error","message"=>"Admin user not found"]);
    exit;
}
$row = $res->fetch_assoc();
if ($row['role'] !== 'admin') {
    echo json_encode(["status"=>"error","message"=>"User is not admin"]);
    exit;
}
$stmt->close();

// Count total auctions (active)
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