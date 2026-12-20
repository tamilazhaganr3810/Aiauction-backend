<?php
header("Content-Type: application/json");
include("../config.php");
require_once(__DIR__ . "/auction_helpers.php");

$FLASK_VISUAL_URL = "http://127.0.0.1:5000/visual-search";

if (!isset($_FILES["image"]) || $_FILES["image"]["error"] !== UPLOAD_ERR_OK) {
    echo json_encode([
        "success"  => false,
        "status"   => "error",
        "category" => "invalid",
        "message"  => "No valid image uploaded",
        "results"  => []
    ]);
    $conn->close();
    exit;
}

$imagePath = $_FILES["image"]["tmp_name"];
$imageName = $_FILES["image"]["name"] ?: "upload.jpg";
$mimeType = mime_content_type($imagePath) ?: "image/jpeg";

$cfile = new CURLFile($imagePath, $mimeType, $imageName);
$postData = ["image" => $cfile];

$ch = curl_init($FLASK_VISUAL_URL);
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_POSTFIELDS     => $postData,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CONNECTTIMEOUT => 5,
    CURLOPT_TIMEOUT        => 30,
]);

$response = curl_exec($ch);
$curlErr = curl_error($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($response === false) {
    echo json_encode([
        "success"  => false,
        "status"   => "error",
        "category" => "invalid",
        "message"  => "AI service unreachable: " . $curlErr,
        "results"  => []
    ]);
    $conn->close();
    exit;
}

$aiData = json_decode($response, true);
if (!is_array($aiData)) {
    echo json_encode([
        "success"  => false,
        "status"   => "error",
        "category" => "invalid",
        "message"  => "Invalid response from AI service (HTTP $httpCode)",
        "results"  => []
    ]);
    $conn->close();
    exit;
}

$detectedCategory = normalize_auction_category($aiData["category"] ?? "invalid");
$confidence = isset($aiData["confidence"]) ? (float)$aiData["confidence"] : 0.0;
$supported = ["car", "bike", "electronics", "furniture"];

if (!in_array($detectedCategory, $supported, true) || (isset($aiData["success"]) && $aiData["success"] === false)) {
    $rejectMsg = $aiData["message"] ?? "Invalid image. Please upload a Car, Bike, Electronics, or Furniture image.";
    echo json_encode([
        "success"    => false,
        "status"     => "invalid",
        "category"   => "invalid",
        "confidence" => $confidence,
        "message"    => $rejectMsg,
        "results"    => [],
        "auctions"   => []
    ]);
    $conn->close();
    exit;
}

try {
    // Query matching auctions exclusively from `aiuction_db`
    $items = query_auctions($conn, [
        'category' => $detectedCategory,
        'limit'    => 50,
        'offset'   => 0,
    ]);

    if (empty($items)) {
        echo json_encode([
            "success"    => true,
            "status"     => "success",
            "category"   => $detectedCategory,
            "confidence" => $confidence,
            "count"      => 0,
            "message"    => "No auctions available in this category.",
            "results"    => [],
            "auctions"   => []
        ]);
    } else {
        echo json_encode([
            "success"    => true,
            "status"     => "success",
            "category"   => $detectedCategory,
            "confidence" => $confidence,
            "count"      => count($items),
            "results"    => $items,
            "auctions"   => $items
        ]);
    }
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "success"  => false,
        "status"   => "error",
        "category" => $detectedCategory,
        "message"  => "Database query error: " . $e->getMessage(),
        "results"  => [],
        "auctions" => []
    ]);
}

$conn->close();
?>
