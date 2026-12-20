<?php
header("Content-Type: application/json");
include("../config.php");

$user_id = $_POST['user_id'] ?? null;

if (!$user_id || !isset($_FILES['profile_image'])) {
    echo json_encode(["status"=>"error","message"=>"Missing data"]);
    exit;
}

$upload_dir = "../uploads/";
if (!is_dir($upload_dir)) {
    mkdir($upload_dir, 0777, true);
}

$filename = "profile_" . $user_id . "_" . time() . ".jpg";
$target = $upload_dir . $filename;

if (!move_uploaded_file($_FILES['profile_image']['tmp_name'], $target)) {
    echo json_encode(["status"=>"error","message"=>"Upload failed"]);
    exit;
}

$image_url = "uploads/" . $filename;

$stmt = $conn->prepare("
    UPDATE users 
    SET profile_image = ? 
    WHERE user_id = ?
");
$stmt->bind_param("si", $image_url, $user_id);

if ($stmt->execute()) {
    // Return stored image URL and fetch user row so client can display authoritative user data
    $stmt2 = $conn->prepare("SELECT user_id, name, email, profile_image, role FROM users WHERE user_id = ? AND is_active = 1");
    $stmt2->bind_param("i", $user_id);
    $stmt2->execute();
    $res2 = $stmt2->get_result();
    $user = null;
    if ($res2 && $res2->num_rows == 1) {
        $user = $res2->fetch_assoc();
    }
    echo json_encode([
        "status"=>"success",
        "image_url"=>$image_url,
        "user"=>$user
    ]);
    if ($stmt2) $stmt2->close();
} else {
    echo json_encode(["status"=>"error","message"=>"DB update failed"]);
}

$stmt->close();
$conn->close();
?>
