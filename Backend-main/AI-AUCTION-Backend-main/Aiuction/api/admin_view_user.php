<?php
header("Content-Type: application/json");
include("../config.php");

$input = file_get_contents("php://input");
$data = json_decode($input, true);

$admin_id = $_POST["admin_user_id"] ?? $data["admin_user_id"] ?? null;
$user_id  = $_POST["user_id"] ?? $data["user_id"] ?? null;

if (!$admin_id || !$user_id) {
    echo json_encode(["status" => "error", "message" => "admin_user_id and user_id required"]);
    exit;
}

$admin_id = (int)$admin_id;
$user_id = (int)$user_id;

// Verify admin
$stmt = $conn->prepare("SELECT role FROM users WHERE user_id = ? AND is_active = 1");
$stmt->bind_param("i", $admin_id);
$stmt->execute();
$res = $stmt->get_result();

if ($res->num_rows != 1) {
    echo json_encode(["status" => "error", "message" => "Admin not found"]);
    exit;
}

$row = $res->fetch_assoc();
if ($row['role'] !== "admin") {
    echo json_encode(["status" => "error", "message" => "Not admin"]);
    exit;
}
$stmt->close();

// Get user details
$stmt = $conn->prepare("SELECT * FROM users WHERE user_id = ?");
$stmt->bind_param("i", $user_id);
$stmt->execute();

$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode(["status" => "error", "message" => "User not found"]);
    exit;
}

echo json_encode(["status" => "success", "user" => $result->fetch_assoc()]);
?>
