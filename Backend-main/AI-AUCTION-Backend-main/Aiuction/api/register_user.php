<?php
header("Content-Type: application/json");

// include config.php from parent folder
include("../config.php");

// Read raw input (for JSON requests)
$input = file_get_contents("php://input");
$data = json_decode($input, true);

// Support both form-data and raw JSON
$name = $_POST['name'] ?? ($data['name'] ?? '');
$email = $_POST['email'] ?? ($data['email'] ?? '');
$password = $_POST['password'] ?? ($data['password'] ?? '');

if (empty($name) || empty($email) || empty($password)) {
    echo json_encode(["status" => "error", "message" => "All fields are required"]);
    exit;
}

// Check if email already exists
$stmt = $conn->prepare("SELECT user_id FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    echo json_encode(["status" => "error", "message" => "Email already registered"]);
    $stmt->close();
    $conn->close();
    exit;
}
$stmt->close();

// Insert new user (role always 'user')
$stmt = $conn->prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'user')");
$stmt->bind_param("sss", $name, $email, $password);

if ($stmt->execute()) {
    echo json_encode([
        "status" => "success",
        "message" => "Registration successful",
        "user" => [
            "user_id" => $stmt->insert_id,
            "name" => $name,
            "email" => $email,
            "role" => "user"
        ]
    ]);
} else {
    echo json_encode(["status" => "error", "message" => "Registration failed"]);
}

$stmt->close();
$conn->close();
?>
