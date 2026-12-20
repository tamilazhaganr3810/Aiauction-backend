<?php
header("Content-Type: application/json");
include("../config.php");

// Read JSON input
$input = file_get_contents("php://input");
$data = json_decode($input, true);

// Get values
$email = trim($data['email'] ?? '');
$new_password = trim($data['new_password'] ?? '');

// Validate
if (empty($email) || empty($new_password)) {
    echo json_encode([
        "status" => "error",
        "message" => "Email and new password are required"
    ]);
    exit;
}

// Check user exists (DO NOT block inactive users for forgot password)
$stmt = $conn->prepare("SELECT user_id FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows !== 1) {
    echo json_encode([
        "status" => "error",
        "message" => "User not found"
    ]);
    exit;
}

$user = $result->fetch_assoc();
$user_id = $user['user_id'];
$stmt->close();

// NOTE: storing passwords in plaintext is insecure, but to keep behavior compatible with the app
// we update the DB with the plain new password as requested by the project owner.
// Update password (store plain text)
$update = $conn->prepare("UPDATE users SET password = ? WHERE user_id = ?");
$update->bind_param("si", $new_password, $user_id);

if ($update->execute()) {
    echo json_encode([
        "status" => "success",
        "message" => "Password updated successfully"
    ]);
} else {
    echo json_encode([
        "status" => "error",
        "message" => "Password update failed"
    ]);
}

$update->close();
$conn->close();
?>
