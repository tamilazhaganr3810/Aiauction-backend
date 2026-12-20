<?php
header("Content-Type: application/json");
include("../config.php");

$input = file_get_contents("php://input");
$data = json_decode($input, true);

$user_id = (int)($data['user_id'] ?? null);
$name = trim($data['name'] ?? "");
$email = trim($data['email'] ?? "");

if (!$user_id || !$name || !$email) {
    echo json_encode(["status"=>"error","message"=>"Missing fields"]);
    exit;
}

$stmt = $conn->prepare("
    UPDATE users 
    SET name = ?, email = ? 
    WHERE user_id = ? AND is_active = 1
");
$stmt->bind_param("ssi", $name, $email, $user_id);

if ($stmt->execute()) {
    // Fetch updated row to return authoritative data
    $stmt2 = $conn->prepare("SELECT user_id, name, email, profile_image, role FROM users WHERE user_id = ? AND is_active = 1");
    $stmt2->bind_param("i", $user_id);
    $stmt2->execute();
    $res2 = $stmt2->get_result();
    $user = null;
    if ($res2 && $res2->num_rows == 1) {
        $user = $res2->fetch_assoc();
    }
    echo json_encode(["status"=>"success","message"=>"Profile updated","user"=>$user]);
    if ($stmt2) $stmt2->close();
} else {
    echo json_encode(["status"=>"error","message"=>"Update failed"]);
}

$stmt->close();
$conn->close();
?>
