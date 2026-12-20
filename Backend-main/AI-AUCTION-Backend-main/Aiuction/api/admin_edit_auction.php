<?php
header("Content-Type: application/json");
include("../config.php");

// Read raw JSON
$input = file_get_contents("php://input");
$data = json_decode($input, true);

// Fetch user_id and auction_id
$user_id = $_POST['user_id']
    ?? $_POST['admin_user_id']
    ?? $data['user_id']
    ?? $data['admin_user_id']
    ?? null;

$auction_id = $_POST['auction_id']
    ?? $data['auction_id']
    ?? null;

$user_id = (int)$user_id;
$auction_id = (int)$auction_id;

if (!$user_id || !$auction_id) {
    echo json_encode(["status" => "error", "message" => "user_id and auction_id required"]);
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
if ($row['role'] !== 'admin') {
    echo json_encode(["status" => "error", "message" => "User is not admin"]);
    exit;
}
$stmt->close();

// Check if auction exists
$stmt = $conn->prepare("SELECT auction_id FROM auctions WHERE auction_id = ?");
$stmt->bind_param("i", $auction_id);
$stmt->execute();

if ($stmt->get_result()->num_rows !== 1) {
    echo json_encode(["status" => "error", "message" => "Auction not found"]);
    exit;
}
$stmt->close();

// Read table columns and build field mapping to avoid updating non-existent columns
$colsRes = $conn->query("SHOW COLUMNS FROM `auctions`");
$existingCols = [];
if ($colsRes) {
    while ($c = $colsRes->fetch_assoc()) { $existingCols[] = $c['Field']; }
    $colsRes->free();
}

// potential request keys mapped to DB column + type
// determine a contact column if present (handles `contact number`)
$contactCol = null;
foreach ($existingCols as $c) { if (stripos($c, 'contact') !== false) { $contactCol = $c; break; } }

$candidates = [
    "title" => ["db" => (in_array('title', $existingCols) ? 'title' : null), "type" => 's'],
    "description" => ["db" => (in_array('description', $existingCols) ? 'description' : null), "type" => 's'],
    "category" => ["db" => (in_array('category', $existingCols) ? 'category' : null), "type" => 's'],
    // map start_date request to DB start_date or event_date
    "start_date" => ["db" => (in_array('start_date', $existingCols) ? 'start_date' : (in_array('event_date', $existingCols) ? 'event_date' : null)), "type" => 's'],
    "end_date" => ["db" => (in_array('end_date', $existingCols) ? 'end_date' : null), "type" => 's'],
    "start_price" => ["db" => (in_array('start_price', $existingCols) ? 'start_price' : null), "type" => 'd'],
    "current_price" => ["db" => (in_array('current_price', $existingCols) ? 'current_price' : null), "type" => 'd'],
    "location" => ["db" => (in_array('location', $existingCols) ? 'location' : null), "type" => 's'],
    "price" => ["db" => (in_array('price', $existingCols) ? 'price' : null), "type" => 's'],
    // contact may be a column with a space like `contact number`
    "contact" => ["db" => ($contactCol ? $contactCol : (in_array('contact_info', $existingCols) ? 'contact_info' : null)), "type" => 's'],
    "contact_info" => ["db" => ($contactCol ? $contactCol : (in_array('contact_info', $existingCols) ? 'contact_info' : null)), "type" => 's'],
    "image_url" => ["db" => (in_array('image_url', $existingCols) ? 'image_url' : null), "type" => 's'],
    "status" => ["db" => (in_array('status', $existingCols) ? 'status' : null), "type" => 's']
];

$updates = [];
$types = "";
$values = [];

// Build dynamic SQL from only existing columns
foreach ($candidates as $reqKey => $meta) {
    if (empty($meta['db'])) continue; // skip if DB column not present
    $value = $_POST[$reqKey] ?? ($data[$reqKey] ?? null);
    if ($value !== null) {
        $dbcol = $meta['db'];
        $updates[] = "`" . str_replace("`", "\\`", $dbcol) . "` = ?";
        $types .= $meta['type'];
        $values[] = ($meta['type'] === 'd') ? (float)$value : $value;
    }
}

if (empty($updates)) {
    echo json_encode(["status" => "error", "message" => "No fields to update"]);
    exit;
}

// Final query
$sql = "UPDATE auctions SET " . implode(", ", $updates) . " WHERE auction_id = ?";
$types .= "i";
$values[] = $auction_id;

$stmt = $conn->prepare($sql);
if (!$stmt) {
    error_log("Prepare failed for admin_edit_auction SQL: " . $sql);
    echo json_encode(["status" => "error", "message" => "Prepare failed: " . $conn->error]);
    exit;
}

// bind_param requires references
$bind_names[] = $types;
for ($i = 0; $i < count($values); $i++) {
    $bind_names[] = &$values[$i];
}

call_user_func_array([$stmt, "bind_param"], $bind_names);

// Execute
if ($stmt->execute()) {
    echo json_encode(["status" => "success", "message" => "Auction updated"]);
} else {
    echo json_encode(["status" => "error", "message" => "Update failed: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>
