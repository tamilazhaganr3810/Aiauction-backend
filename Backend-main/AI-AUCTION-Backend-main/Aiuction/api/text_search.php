<?php
header("Content-Type: application/json");
include("../config.php");
require_once(__DIR__ . "/auction_helpers.php");

$raw = file_get_contents("php://input");
$data = json_decode($raw, true);
if (!is_array($data)) {
    $data = [];
}

$query = $_GET["query"] ?? $_POST["query"] ?? ($data["query"] ?? "");
$query = trim((string)$query);

if ($query === "") {
    echo json_encode([
        "success" => false,
        "status"  => "error",
        "message" => "Query is required",
        "results" => [],
        "auctions" => []
    ]);
    $conn->close();
    exit;
}

/**
 * Parse natural-language search queries like:
 * - "car"
 * - "bike under 50000"
 * - "electronics in Chennai"
 * - "vintage chair below 15000 in Bangalore"
 */
$lower = strtolower($query);
$detectedCategory = null;
$maxPrice = null;
$minPrice = null;
$location = null;

// 1. Extract price constraints ("under 50000", "below 50000", "less than 50000", "max 50000")
if (preg_match('/\b(?:under|below|less\s+than|max|upto|up\s+to)\s*(?:rs\.?|inr|₹)?\s*([\d,]+)/i', $lower, $m)) {
    $maxPrice = (int)str_replace(',', '', $m[1]);
    $lower = trim(str_replace($m[0], ' ', $lower));
}
if (preg_match('/\b(?:above|over|more\s+than|min)\s*(?:rs\.?|inr|₹)?\s*([\d,]+)/i', $lower, $m)) {
    $minPrice = (int)str_replace(',', '', $m[1]);
    $lower = trim(str_replace($m[0], ' ', $lower));
}

// 2. Extract location ("in Chennai", "at Trichy", "near Bangalore")
if (preg_match('/\b(?:in|at|near|from)\s+([a-z][a-z\s]{1,40})$/i', $lower, $m)) {
    $location = trim($m[1]);
    $lower = trim(substr($lower, 0, strlen($lower) - strlen($m[0])));
}

// 3. Extract supported category if explicitly mentioned
$categoryPatterns = [
    'car'         => '/\b(cars?)\b/i',
    'bike'        => '/\b(bikes?|motorcycles?|scooters?)\b/i',
    'electronics' => '/\b(electronics?)\b/i',
    'furniture'   => '/\b(furnitures?)\b/i',
];
foreach ($categoryPatterns as $cat => $pattern) {
    if (preg_match($pattern, $lower, $m)) {
        $detectedCategory = $cat;
        $lower = trim(preg_replace($pattern, ' ', $lower, 1));
        break;
    }
}

// 4. Remaining meaningful keywords (search title/description/category/location)
$stopwords = ['a', 'an', 'the', 'for', 'and', 'or', 'of', 'with', 'auction', 'auctions', 'item', 'items', 'all', 'show', 'find', 'search'];
$tokens = preg_split('/\s+/', $lower, -1, PREG_SPLIT_NO_EMPTY);
$keywords = [];
foreach ($tokens as $tok) {
    $clean = trim($tok, ".,!?\"'");
    if ($clean !== '' && !in_array($clean, $stopwords, true)) {
        $keywords[] = $clean;
    }
}

try {
    $items = query_auctions($conn, [
        'category'  => $detectedCategory,
        'max_price' => $maxPrice,
        'min_price' => $minPrice,
        'location'  => $location,
        'keywords'  => $keywords,
        'limit'     => 50,
        'offset'    => 0,
    ]);

    if (empty($items)) {
        $emptyMsg = $detectedCategory !== null
            ? "No auctions available in this category."
            : "No auctions available matching your search.";
        echo json_encode([
            "success"  => true,
            "status"   => "success",
            "category" => $detectedCategory ?? "",
            "count"    => 0,
            "message"  => $emptyMsg,
            "results"  => [],
            "auctions" => []
        ]);
    } else {
        echo json_encode([
            "success"  => true,
            "status"   => "success",
            "category" => $detectedCategory ?? "",
            "count"    => count($items),
            "results"  => $items,
            "auctions" => $items
        ]);
    }
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "status"  => "error",
        "message" => "Search error: " . $e->getMessage(),
        "results" => [],
        "auctions" => []
    ]);
}

$conn->close();
?>
