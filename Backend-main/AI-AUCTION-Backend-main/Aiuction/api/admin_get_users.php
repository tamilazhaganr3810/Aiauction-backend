<?php
header("Content-Type: application/json");
include("../config.php");

// Read raw JSON input
$input = file_get_contents("php://input");
$data = json_decode($input, true);

// Admin authentication
$user_id = $_GET["admin_user_id"]
    ?? $_POST["admin_user_id"]
    ?? $data["admin_user_id"]
    ?? null;

$user_id = (int)$user_id;error_log("admin_get_users called with admin_user_id=" . $user_id);
if (!$user_id) {
    echo json_encode(["status" => "error", "message" => "admin_user_id required"]);
    exit;
}

// Verify admin
$stmt = $conn->prepare("SELECT role FROM users WHERE user_id = ? AND is_active = 1");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$res = $stmt->get_result();

if ($res->num_rows !== 1) {
    echo json_encode(["status" => "error", "message" => "Admin not found"]);
    exit;
}

$row = $res->fetch_assoc();
if ($row['role'] !== 'admin') {
    echo json_encode(["status" => "error", "message" => "User is not admin"]);
    exit;
}
$stmt->close();

// Get optional filters
$search = $_GET["search"]
    ?? $_POST["search"]
    ?? $data["search"]
    ?? "";

$limit = isset($_GET["limit"]) ? (int)$_GET["limit"] : 200;
$offset = isset($_GET["offset"]) ? (int)$_GET["offset"] : 0;

$sql = "
    SELECT user_id, name, email, role, is_active, created_at 
    FROM users 
    WHERE role = 'user'
";

$params = [];
$types = "";

// Search filter
if (!empty($search)) {
    $sql .= " AND (name LIKE ? OR email LIKE ?)";
    $params[] = "%" . $search . "%";
    $params[] = "%" . $search . "%";
    $types .= "ss";
}

$sql .= " ORDER BY created_at DESC LIMIT ? OFFSET ?";
$params[] = $limit;
$params[] = $offset;
$types .= "ii";

$stmt = $conn->prepare($sql);
if (!$stmt) {    error_log("admin_get_users prepare failed: " . $conn->error);    echo json_encode(["status" => "error", "message" => $conn->error]);
    exit;
}

// Bind values dynamically
$bind = [];
$bind[] = &$types;
foreach ($params as $k => $v) {
    $bind[] = &$params[$k];
}

call_user_func_array([$stmt, "bind_param"], $bind);

$stmt->execute();
$result = $stmt->get_result();

$users = [];
while ($row = $result->fetch_assoc()) {
    $users[] = $row;
}

echo json_encode(["status" => "success", "users" => $users]);

$stmt->close();
$conn->close();
?>
