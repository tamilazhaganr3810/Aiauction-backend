<?php
header("Content-Type: application/json");
include("../config.php");

// Read JSON or form-data
$input = file_get_contents("php://input");
$data = json_decode($input, true);

// Get admin user_id
$user_id = $_POST['user_id']
    ?? $_POST['admin_user_id']
    ?? $data['user_id']
    ?? $data['admin_user_id']
    ?? null;

$user_id = (int)$user_id;

if (!$user_id) {
    echo json_encode(["status" => "error", "message" => "user_id required"]);
    exit;
}

// Verify admin
$stmt = $conn->prepare("SELECT role FROM users WHERE user_id = ? AND is_active = 1");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$res = $stmt->get_result();

if ($res->num_rows !== 1) {
    echo json_encode(["status" => "error", "message" => "Admin user not found"]);
    exit;
}

$row = $res->fetch_assoc();
if ($row['role'] !== "admin") {
    echo json_encode(["status" => "error", "message" => "User is not admin"]);
    exit;
}
$stmt->close();

// Filters
$search = $_GET['search'] ?? ($_POST['search'] ?? ($data['search'] ?? null));
$is_active = $_GET['is_active'] ?? ($_POST['is_active'] ?? ($data['is_active'] ?? null));
$limit = isset($_GET['limit']) ? (int)$_GET['limit'] : (isset($data['limit']) ? (int)$data['limit'] : 100);
$offset = isset($_GET['offset']) ? (int)$_GET['offset'] : (isset($data['offset']) ? (int)$data['offset'] : 0);

$sql = "SELECT user_id, name, email, role, is_active, created_at FROM users WHERE 1=1";
$params = [];
$types = "";

// Apply search
if (!empty($search)) {
    $sql .= " AND (name LIKE ? OR email LIKE ?)";
    $params[] = "%$search%";
    $params[] = "%$search%";
    $types .= "ss";
}

// Filter active/inactive
if ($is_active !== null) {
    $sql .= " AND is_active = ?";
    $params[] = (int)$is_active;
    $types .= "i";
}

$sql .= " ORDER BY created_at DESC LIMIT ? OFFSET ?";
$params[] = $limit;
$params[] = $offset;
$types .= "ii";

// Prepare
$stmt = $conn->prepare($sql);
if (!$stmt) {
    echo json_encode(["status" => "error", "message" => "Prepare failed: " . $conn->error]);
    exit;
}

// bind_param dynamic
$bind_values = [];
foreach ($params as $key => $value) {
    $bind_values[$key] = &$params[$key];
}

array_unshift($bind_values, $types);
call_user_func_array([$stmt, "bind_param"], $bind_values);

// Execute
$stmt->execute();
$result = $stmt->get_result();

$users = [];
while ($r = $result->fetch_assoc()) {
    $users[] = $r;
}

// Response
echo json_encode([
    "status" => "success",
    "total" => count($users),
    "users" => $users
]);

$stmt->close();
$conn->close();
?>
