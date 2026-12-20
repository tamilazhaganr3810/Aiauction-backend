<?php
header("Content-Type: application/json");
include("../config.php");

// Read raw input (for JSON requests)
$input = file_get_contents("php://input");
$data = json_decode($input, true);

// Support both form-data and raw JSON
$email = $_POST['email'] ?? ($data['email'] ?? '');
$password = $_POST['password'] ?? ($data['password'] ?? '');

if (empty($email) || empty($password)) {
    echo json_encode(["status" => "error", "message" => "Email and password required"]);
    exit;
}

$stmt = $conn->prepare("SELECT user_id, name, email, password, role 
                        FROM users 
                        WHERE email = ? AND is_active = 1");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 1) {
    $row = $result->fetch_assoc();

    // First try verifying if the stored password is a bcrypt hash
    if (function_exists('password_verify') && password_verify($password, $row['password'])) {
        echo json_encode([
            "status" => "success",
            "user" => [
                "user_id" => $row['user_id'],
                "name" => $row['name'],
                "email" => $row['email'],
                "role" => $row['role']
            ]
        ]);
    }
    // Fallback: direct plaintext match (for compatibility with plaintext stored passwords)
    else if ($password === $row['password']) {
        echo json_encode([
            "status" => "success",
            "user" => [
                "user_id" => $row['user_id'],
                "name" => $row['name'],
                "email" => $row['email'],
                "role" => $row['role']
            ]
        ]);
    } else {
        echo json_encode(["status" => "error", "message" => "Invalid password"]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "User not found"]);
}

$stmt->close();
$conn->close();
?>