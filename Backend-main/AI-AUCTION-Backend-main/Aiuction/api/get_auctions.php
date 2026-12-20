<?php
header("Content-Type: application/json");
include("../config.php");
require_once(__DIR__ . "/auction_helpers.php");

$input = file_get_contents("php://input");
$data = json_decode($input, true);
if (!is_array($data)) {
    $data = [];
}

$category  = $_GET['category']   ?? $_POST['category']   ?? ($data['category']   ?? null);
$maxPrice  = $_GET['max_price']  ?? $_POST['max_price']  ?? ($data['max_price']  ?? null);
$auctionId = $_GET['auction_id'] ?? $_POST['auction_id'] ?? ($data['auction_id'] ?? null);
$search    = $_GET['search']     ?? $_POST['search']     ?? ($data['search']     ?? null);
$location  = $_GET['location']   ?? $_POST['location']   ?? ($data['location']   ?? null);

$limit  = isset($_GET['limit'])  ? (int)$_GET['limit']  : (isset($data['limit'])  ? (int)$data['limit']  : 50);
$offset = isset($_GET['offset']) ? (int)$_GET['offset'] : (isset($data['offset']) ? (int)$data['offset'] : 0);

try {
    $items = query_auctions($conn, [
        'auction_id' => $auctionId,
        'category'   => $category,
        'max_price'  => $maxPrice,
        'location'   => $location,
        'search'     => $search,
        'limit'      => $limit,
        'offset'     => $offset,
    ]);

    $msg = empty($items)
        ? (!empty($category) && strtolower(trim((string)$category)) !== 'all'
            ? "No auctions available in this category."
            : "No auctions available.")
        : "Auctions loaded successfully";

    echo json_encode([
        "success" => true,
        "status"  => "success",
        "count"   => count($items),
        "message" => $msg,
        "results" => $items,
        "auctions" => $items
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "status"  => "error",
        "message" => $e->getMessage(),
        "results" => [],
        "auctions" => []
    ]);
}

$conn->close();
?>
