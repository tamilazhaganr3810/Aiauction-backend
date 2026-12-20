<?php
header("Content-Type: application/json");
include("../config.php");

// Read raw JSON input
$input = file_get_contents("php://input");
$data = json_decode($input, true);

// Debug logs
error_log("POST: " . json_encode($_POST));
error_log("RAW JSON: " . json_encode($data));

// Fetch user_id (admin_user_id)
$user_id = $_POST['user_id']
    ?? $_POST['admin_user_id']
    ?? $data['user_id']
    ?? $data['admin_user_id']
    ?? null;

$user_id = (int)$user_id;

// Validate
if (!$user_id) {
    echo json_encode(["status" => "error", "message" => "user_id required"]);
    exit;
}

// Verify admin exists & active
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

// Get auction fields (only the fields you requested)
$title       = $_POST['title']       ?? $data['title']       ?? '';
$description = $_POST['description'] ?? $data['description'] ?? '';
$category    = $_POST['category']    ?? $data['category']    ?? null;
// accept both 'date' and 'start_date' keys for compatibility with Postman / older clients
$event_date  = $_POST['date']        ?? $data['date']        ?? $_POST['start_date'] ?? $data['start_date'] ?? null; // expected format: YYYY-MM-DD
// accept both 'time' and 'start_time'
$event_time  = $_POST['time']        ?? $data['time']        ?? $_POST['start_time'] ?? $data['start_time'] ?? null; // expected format: HH:MM:SS or HH:MM
$location    = $_POST['location']    ?? $data['location']    ?? null;
// accept both 'contact' and 'contact_info'
$contact_info= $_POST['contact_info']?? $data['contact_info'] ?? $_POST['contact'] ?? $data['contact'] ?? null;
$price       = $_POST['price']       ?? $data['price']       ?? null;
$image_url   = $_POST['image_url']   ?? $data['image_url']   ?? null;

// Required fields
if (empty($title)) {
    echo json_encode(["status" => "error", "message" => "Title is required"]);
    exit;
}

// Build INSERT dynamically based on actual table columns (include start_date if present)
$colsRes = $conn->query("SHOW COLUMNS FROM `auctions`");
$existingCols = [];
if ($colsRes) {
    while ($c = $colsRes->fetch_assoc()) { $existingCols[] = $c['Field']; }
    $colsRes->free();
}

// normalize image_url (remove leading slash so client can build URL reliably)
$image_url = $image_url ? ltrim($image_url, '/') : '';

// choose columns to insert based on what exists in the table
$contactCol = null;
foreach ($existingCols as $c) { if (stripos($c, 'contact') !== false) { $contactCol = $c; break; } }

$colsToInsert = ['title', 'description', 'category'];
$hasStartDate = in_array('start_date', $existingCols);
$hasStartTime = in_array('start_time', $existingCols);
if ($hasStartDate) { $colsToInsert[] = 'start_date'; }
if ($hasStartTime) { $colsToInsert[] = 'start_time'; }
$colsToInsert[] = 'location';
if ($contactCol) { $colsToInsert[] = $contactCol; } elseif (in_array('contact_info', $existingCols)) { $colsToInsert[] = 'contact_info'; }
if (in_array('price', $existingCols) && $price !== null && $price !== '') { $colsToInsert[] = 'price'; }
if (in_array('image_url', $existingCols)) { $colsToInsert[] = 'image_url'; }
// If table contains a 'status' column, set new auctions to 'Active' by default
if (in_array('status', $existingCols)) { $colsToInsert[] = 'status'; $defaultStatus = 'Active'; }
$colsToInsert[] = 'created_by';

// Prepare combined start_date when DB has only start_date (datetime) and client sent date + time separately
$combinedStartDate = null;
if ($hasStartDate) {
    if (!empty($event_date) && !empty($event_time)) {
        // ensure time has seconds
        $t = $event_time;
        if (substr_count($t, ':') == 1) { $t .= ':00'; }
        $combinedStartDate = trim($event_date) . ' ' . trim($t);
    } else if (!empty($event_date) && str_contains($event_date, ' ')) {
        // event_date already contains datetime
        $combinedStartDate = $event_date;
    } else if (!empty($event_date)) {
        // date only -> keep date (will default to 00:00:00)
        $combinedStartDate = $event_date;
    }
}

// Build types and values arrays
$types = '';
$values = [];
foreach ($colsToInsert as $col) {
    if ($col === 'title') { $types .= 's'; $values[] = $title; }
    else if ($col === 'description') { $types .= 's'; $values[] = $description; }
    else if ($col === 'category') { $types .= 's'; $values[] = $category; }
    else if ($col === 'start_date') { $types .= 's'; $values[] = $combinedStartDate ?? null; }
    else if ($col === 'start_time') { $types .= 's'; $values[] = $event_time ?? null; }
    else if ($col === 'location') { $types .= 's'; $values[] = $location; }
    else if (stripos($col, 'contact') !== false) { $types .= 's'; $values[] = $contact_info ?? null; }
    else if ($col === 'price') { $types .= 's'; $values[] = (string)$price; }
    else if ($col === 'image_url') { $types .= 's'; $values[] = $image_url; }
    else if ($col === 'status') { $types .= 's'; $values[] = $defaultStatus ?? 'Active'; }
    else if ($col === 'created_by') { $types .= 'i'; $values[] = $user_id; }
}
// Quote column names (handles columns that include spaces)
$quotedCols = array_map(function($c) { return "`" . str_replace("`", "\\`", $c) . "`"; }, $colsToInsert);
$placeholders = implode(',', array_fill(0, count($colsToInsert), '?'));
$sql = "INSERT INTO auctions (" . implode(',', $quotedCols) . ") VALUES ($placeholders)";
$stmt = $conn->prepare($sql);
if (!$stmt) {
    error_log("Prepare failed for admin_create_auction SQL: " . $sql);
    echo json_encode(["status" => "error", "message" => "Prepare failed: " . $conn->error]);
    exit;
}

// Bind params dynamically using references
$bindParams = [];
$bindParams[] = &$types;
for ($i = 0; $i < count($values); $i++) { $bindParams[] = &$values[$i]; }
call_user_func_array([$stmt, 'bind_param'], $bindParams);

// Execute and respond
if ($stmt->execute()) {
    $newId = $conn->insert_id;

    // Fetch the newly created row to return authoritative data to the client
    $sel = $conn->prepare("SELECT * FROM auctions WHERE auction_id = ?");
    if ($sel) {
        $sel->bind_param("i", $newId);
        $sel->execute();
        $newRes = $sel->get_result();
        $newRow = $newRes->fetch_assoc();
        if ($newRow && isset($newRow['image_url'])) { $newRow['image_url'] = ltrim($newRow['image_url'], '/'); }
        $sel->close();
    } else {
        $newRow = null;
    }

    echo json_encode([
        "status" => "success",
        "message" => "Auction created",
        "auction_id" => $newId,
        "auction" => $newRow
    ]);
} else {
    echo json_encode([
        "status" => "error",
        "message" => "Create failed: " . $stmt->error
    ]);
}

$stmt->close();
$conn->close();
?>
