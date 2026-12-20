<?php
header("Content-Type: application/json");
include("../config.php");

// Support both GET and POST for user_id
$user_id = isset($_GET['user_id']) ? (int)$_GET['user_id'] : (int)($_POST['user_id'] ?? 0);

if (!$user_id) {
    echo json_encode(["status"=>"error","message"=>"Missing user_id"]);
    exit;
}

$stmt = $conn->prepare("SELECT user_id, name, email, profile_image, role FROM users WHERE user_id = ? AND is_active = 1");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result === false) {
    echo json_encode(["status"=>"error","message"=>"Query failed: " . $conn->error]);
    $stmt->close();
    $conn->close();
    exit;
}

if ($result->num_rows !== 1) {
    echo json_encode(["status"=>"error","message"=>"User not found"]);
    $stmt->close();
    $conn->close();
    exit;
}

$user = $result->fetch_assoc();

echo json_encode(["status"=>"success","user"=>$user]);

$stmt->close();
$conn->close();
?>