<?php
header("Content-Type: application/json");
include("../config.php");

// Ensure file is uploaded via 'image' field
if (!isset($_FILES['image'])) {
    echo json_encode(["status" => "error", "message" => "No file uploaded"]);
    exit;
}

$uploadDir = __DIR__ . "/../images/uploads/";
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

$file = $_FILES['image'];
$ext = pathinfo($file['name'], PATHINFO_EXTENSION);
$filename = 'upload_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
$target = $uploadDir . $filename;

if (move_uploaded_file($file['tmp_name'], $target)) {
    // Return the relative path including the 'images/' folder so consumers can directly use it
    $relativeUrl = 'images/uploads/' . $filename;
    echo json_encode(["status" => "success", "image_url" => $relativeUrl]);
} else {
    echo json_encode(["status" => "error", "message" => "Upload failed"]);
}

?>