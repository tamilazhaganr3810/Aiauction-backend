<?php
header("Content-Type: application/json");
include("../config.php");
require_once(__DIR__ . "/auction_helpers.php");

$raw = file_get_contents("php://input");
$data = json_decode($raw, true);
if (!is_array($data)) {
    $data = [];
}

$user_id = (int)($_POST['user_id'] ?? ($data['user_id'] ?? 0));
$auction_id = (int)($_POST['auction_id'] ?? ($data['auction_id'] ?? 0));
$category = trim((string)($_POST['category'] ?? ($data['category'] ?? '')));
$auction_title = trim((string)($_POST['auction_title'] ?? ($data['auction_title'] ?? '')));
$activity_type = strtolower(trim((string)($_POST['activity_type'] ?? ($data['activity_type'] ?? 'view'))));
if ($activity_type !== 'search') {
    $activity_type = 'view';
}

if ($user_id <= 0) {
    echo json_encode(["status" => "error", "message" => "Valid user_id is required"]);
    $conn->close();
    exit;
}

// Verify user is active
$uStmt = $conn->prepare("SELECT user_id FROM users WHERE user_id = ? AND is_active = 1 LIMIT 1");
$uStmt->bind_param("i", $user_id);
$uStmt->execute();
if ($uStmt->get_result()->num_rows !== 1) {
    $uStmt->close();
    echo json_encode(["status" => "error", "message" => "Authenticated user not found"]);
    $conn->close();
    exit;
}
$uStmt->close();

$displayMap = [
    'car' => 'Car',
    'bike' => 'Bike',
    'electronics' => 'Electronics',
    'furniture' => 'Furniture',
];

if ($activity_type === 'view') {
    if ($auction_id <= 0) {
        echo json_encode(["status" => "error", "message" => "Valid auction_id is required for view"]);
        $conn->close();
        exit;
    }

    $aStmt = $conn->prepare("SELECT title, category FROM auctions WHERE auction_id = ? AND is_active = 1 LIMIT 1");
    $aStmt->bind_param("i", $auction_id);
    $aStmt->execute();
    $aRes = $aStmt->get_result();
    if (!$aRes || $aRes->num_rows !== 1) {
        $aStmt->close();
        echo json_encode(["status" => "error", "message" => "Active auction not found"]);
        $conn->close();
        exit;
    }
    $aRow = $aRes->fetch_assoc();
    if ($auction_title === '') $auction_title = (string)($aRow['title'] ?? '');
    if ($category === '') $category = (string)($aRow['category'] ?? '');
    $aStmt->close();
}

$norm = normalize_auction_category($category);
if (!isset($displayMap[$norm])) {
    echo json_encode([
        "status" => "success",
        "tracked" => false,
        "message" => "Category not in tracked set"
    ]);
    $conn->close();
    exit;
}
$canonicalCategory = $displayMap[$norm];

// Deduplicate rapid accidental repeat calls (within 10 seconds)
if ($activity_type === 'view') {
    $dupStmt = $conn->prepare(
        "SELECT view_id FROM user_auction_views
         WHERE user_id = ? AND auction_id = ? AND activity_type = 'view' AND viewed_at >= (NOW() - INTERVAL 10 SECOND)
         LIMIT 1"
    );
    $dupStmt->bind_param("ii", $user_id, $auction_id);
} else {
    $dupStmt = $conn->prepare(
        "SELECT view_id FROM user_auction_views
         WHERE user_id = ? AND category = ? AND activity_type = 'search' AND viewed_at >= (NOW() - INTERVAL 10 SECOND)
         LIMIT 1"
    );
    $dupStmt->bind_param("is", $user_id, $canonicalCategory);
}
$dupStmt->execute();
if ($dupStmt->get_result()->num_rows > 0) {
    $dupStmt->close();
    echo json_encode([
        "status" => "success",
        "tracked" => false,
        "message" => "Duplicate activity ignored"
    ]);
    $conn->close();
    exit;
}
$dupStmt->close();

$auctionIdParam = ($activity_type === 'view' && $auction_id > 0) ? $auction_id : null;
$titleParam = $auction_title !== '' ? $auction_title : ("Search: " . $canonicalCategory);

$ins = $conn->prepare(
    "INSERT INTO user_auction_views (user_id, auction_id, category, auction_title, activity_type) VALUES (?, ?, ?, ?, ?)"
);
$ins->bind_param("iisss", $user_id, $auctionIdParam, $canonicalCategory, $titleParam, $activity_type);

if ($ins->execute()) {
    echo json_encode([
        "status" => "success",
        "tracked" => true,
        "view_id" => $ins->insert_id,
        "category" => $canonicalCategory,
        "activity_type" => $activity_type
    ]);
} else {
    echo json_encode(["status" => "error", "message" => "Failed to record activity: " . $ins->error]);
}

$ins->close();
$conn->close();
?>
