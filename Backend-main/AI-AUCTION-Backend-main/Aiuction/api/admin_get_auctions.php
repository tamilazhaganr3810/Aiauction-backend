<?php
header("Content-Type: application/json");
include("../config.php");
require_once(__DIR__ . "/auction_helpers.php");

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

// Optional filters
$status = $_GET['status'] ?? ($data['status'] ?? null);
$search = $_POST['search'] ?? ($data['search'] ?? null);
$limit = isset($_GET['limit']) ? (int)$_GET['limit'] : (isset($data['limit']) ? (int)$data['limit'] : 100);
$offset = isset($_GET['offset']) ? (int)$_GET['offset'] : (isset($data['offset']) ? (int)$data['offset'] : 0);

// Detect contact column safely to avoid referencing missing columns
$colsRes = $conn->query("SHOW COLUMNS FROM `auctions`");
$existingCols = [];
if ($colsRes) {
    while ($c = $colsRes->fetch_assoc()) { $existingCols[] = $c['Field']; }
    $colsRes->free();
}

$contactExpr = "'' as contact_info"; // default empty
if (in_array('contact number', $existingCols)) {
    $contactExpr = "a.`contact number` as contact_info";
} else if (in_array('contact_info', $existingCols)) {
    $contactExpr = "a.contact_info as contact_info";
}

$startDateExpr = in_array('start_date', $existingCols) ? 'a.start_date' : 'NULL as start_date';
$statusExpr = in_array('status', $existingCols) ? 'a.status' : "'' as status";
$priceExpr = in_array('price', $existingCols) ? 'a.price' : "'' as price";

// Base SQL and parameters
$sql = "SELECT a.auction_id, a.title, a.description, a.category, a.location, " . $priceExpr . ", " . $contactExpr . ", " . $startDateExpr . ", a.image_url, " . $statusExpr . ", a.is_active, a.created_by, a.created_at, u.name as created_by_name, u.email as created_by_email FROM auctions a LEFT JOIN users u ON a.created_by = u.user_id WHERE a.is_active = 1";

$params = []; 

if ($status && in_array('status', $existingCols)) { $sql .= " AND a.status = ?"; $params[] = $status; }

// Search filtering and ranking
if ($search && trim($search) !== '') {
    $term = '%' . $conn->real_escape_string(trim($search)) . '%';
    $sql .= " AND (a.title LIKE ? OR a.description LIKE ? OR a.category LIKE ?)";
    $params[] = $term; $params[] = $term; $params[] = $term;
    // Order matching results first by title/description, then by date
    $sql .= " ORDER BY (a.title LIKE ?) DESC, (a.description LIKE ?) DESC, COALESCE(a.start_date, a.created_at) DESC LIMIT ? OFFSET ?";
    // Later we'll bind the extra two LIKE params and limit/offset
} else {
    // Order by start_date when present, otherwise created_at
    $sql .= " ORDER BY COALESCE(a.start_date, a.created_at) DESC LIMIT ? OFFSET ?";
}

$stmt = $conn->prepare($sql);
if (!$stmt) {
    error_log("Prepare failed for admin_get_auctions SQL: " . $sql);
    echo json_encode(["status"=>"error","message"=>"Prepare failed: " . $conn->error]); exit; 
}

$types = '';
$bind_values = [];
foreach ($params as $p) { $types .= 's'; $bind_values[] = $p; }

if ($search && trim($search) !== '') {
    // two more string params for ORDER BY LIKE checks
    $types .= 'ss'; $bind_values[] = $term; $bind_values[] = $term;
}

$types .= 'ii'; $bind_values[] = $limit; $bind_values[] = $offset;

$refs = [];
foreach ($bind_values as $key => $value) { $refs[$key] = &$bind_values[$key]; }
array_unshift($refs, $types);
call_user_func_array([$stmt, 'bind_param'], $refs);

$stmt->execute();
$result = $stmt->get_result();

$items = [];
while ($r = $result->fetch_assoc()) {
    // normalize fields for client
    $r['auction_id'] = (int)($r['auction_id'] ?? 0);
    $r['title'] = $r['title'] ?? '';
    $r['description'] = $r['description'] ?? '';
    $r['category'] = $r['category'] ?? '';

    $r['location'] = $r['location'] ?? '';
    $r['price'] = $r['price'] ?? '';
    $r['contact_info'] = $r['contact_info'] ?? '';
    $img = normalize_auction_image($r['image_url'] ?? '');
    $r['image_url'] = $img;
    $r['image'] = $img;
    $r['status'] = $r['status'] ?? '';
    $r['created_by'] = (int)($r['created_by'] ?? 0);
    $r['created_by_name'] = $r['created_by_name'] ?? '';
    $r['created_by_email'] = $r['created_by_email'] ?? '';

    $items[] = $r;
} 

echo json_encode(["status"=>"success","auctions"=>$items]);

$stmt->close();
$conn->close();
?>
