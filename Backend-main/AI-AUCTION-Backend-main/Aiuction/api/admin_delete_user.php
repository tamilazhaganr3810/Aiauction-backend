<?php
header("Content-Type: application/json");
include("../config.php");

// Read input
$input = file_get_contents("php://input");
$data = json_decode($input, true);

$admin_id = $_POST["admin_user_id"]
    ?? $data["admin_user_id"]
    ?? null;

$user_id = $_POST["user_id"]
    ?? $data["user_id"]
    ?? null;

if (!$admin_id || !$user_id) {
    echo json_encode(["status" => "error", "message" => "admin_user_id and user_id required"]);
    exit;
}

$admin_id = (int)$admin_id;
$user_id = (int)$user_id;

// Verify admin
$stmt = $conn->prepare("SELECT role FROM users WHERE user_id = ? AND is_active = 1");
$stmt->bind_param("i", $admin_id);
$stmt->execute();
$res = $stmt->get_result();

if ($res->num_rows !== 1) {
    echo json_encode(["status" => "error", "message" => "Admin not found"]);
    exit;
}

$row = $res->fetch_assoc();
if ($row["role"] !== "admin") {
    echo json_encode(["status" => "error", "message" => "Not admin"]);
    exit;
}
$stmt->close();

// Perform hard delete with cleanup in transaction
$conn->begin_transaction();
try {
    // Delete user auction views if tracking table exists
    $tblCheck = $conn->query("SHOW TABLES LIKE 'user_auction_views'");
    if ($tblCheck && $tblCheck->num_rows > 0) {
        $stmt = $conn->prepare("DELETE FROM user_auction_views WHERE user_id = ?");
        $stmt->bind_param("i", $user_id);
        $stmt->execute();
        $stmt->close();
    }

    // Delete feedback associated with this user
    $stmt = $conn->prepare("DELETE FROM feedback WHERE user_id = ?");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $stmt->close();

    // Null out created_by on auctions so FK constraints won't block deletion
    $stmt = $conn->prepare("UPDATE auctions SET created_by = NULL WHERE created_by = ?");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $stmt->close();

    // Finally delete the user
    $stmt = $conn->prepare("DELETE FROM users WHERE user_id = ?");
    $stmt->bind_param("i", $user_id);
    if (!$stmt->execute()) {
        throw new Exception($stmt->error);
    }
    $stmt->close();

    $conn->commit();
    echo json_encode(["status" => "success", "message" => "User deleted"]);
} catch (Exception $e) {
    $conn->rollback();
    error_log("admin_delete_user failed: " . $e->getMessage());
    echo json_encode(["status" => "error", "message" => "Delete failed: " . $e->getMessage()]);
}

$conn->close();
?>
