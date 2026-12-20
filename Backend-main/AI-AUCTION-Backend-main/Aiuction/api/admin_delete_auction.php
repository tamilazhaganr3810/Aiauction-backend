<?php
header("Content-Type: application/json");
include("../config.php");

// Read raw input (for JSON requests)
$input = file_get_contents("php://input");
$data = json_decode($input, true);

$user_id = $_POST['user_id'] ?? ($_POST['admin_user_id'] ?? ($data['user_id'] ?? ($data['admin_user_id'] ?? null)));
$user_id = (int)$user_id;
$auction_id = (int)($_POST['auction_id'] ?? ($data['auction_id'] ?? null));

// Log incoming parameters for debugging
error_log("admin_delete_auction: received user_id=" . $user_id . " auction_id=" . $auction_id . " POST=" . json_encode($_POST));

if (!$user_id || !$auction_id) { 
    echo json_encode(["status"=>"error","message"=>"user_id and auction_id required"]); 
    exit; 
}

// verify admin
$stmt = $conn->prepare("SELECT role FROM users WHERE user_id = ? AND is_active = 1");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$res = $stmt->get_result();
if ($res->num_rows !== 1) { 
    echo json_encode(["status"=>"error","message"=>"Admin user not found"]); 
    exit; 
}
$row = $res->fetch_assoc();
if ($row['role'] !== 'admin') { 
    echo json_encode(["status"=>"error","message"=>"User is not admin"]); 
    exit; 
}
$stmt->close();

// Check auction exists, is active, and fetch image_url for cleanup
$stmt = $conn->prepare("SELECT auction_id, is_active, image_url FROM auctions WHERE auction_id = ?");
$stmt->bind_param("i", $auction_id);
$stmt->execute();
$res = $stmt->get_result();
if ($res->num_rows !== 1) {
    echo json_encode(["status"=>"error","message"=>"Auction not found"]);
    exit;
}
$row = $res->fetch_assoc();
// image (may be empty or URL)
$image = $row['image_url'] ?? '';
$stmt->close();

if ((int)$row['is_active'] !== 1) {
    // nothing to do
    echo json_encode(["status"=>"error","message"=>"Auction already deleted"]);
    exit;
}

// Perform hard delete by default (removes row from auctions table)
$stmt = $conn->prepare("DELETE FROM auctions WHERE auction_id = ?");
$stmt->bind_param("i", $auction_id);

if ($stmt->execute()) {
    $affected = $stmt->affected_rows;
    if ($affected > 0) {
        $deleted_image = false;
        // If an image path was present, try to remove the file from disk if it is a local file
        if (!empty($image)) {
            // Normalize path: remove leading slash
            $img = ltrim($image, '/');
            // Only delete local files (skip http/https URLs)
            if (!preg_match('#^https?://#i', $img)) {
                $full = realpath(__DIR__ . '/../' . $img);
                if ($full && file_exists($full)) {
                    try {
                        unlink($full);
                        $deleted_image = true;
                    } catch (Exception $e) {
                        error_log("admin_delete_auction: failed to unlink image: " . $full . " error: " . $e->getMessage());
                    }
                }
            }
        }
        echo json_encode(["status"=>"success","message"=>"Auction deleted","affected_rows"=>$affected, "deleted_image"=> $deleted_image]);
    } else {
        error_log("admin_delete_auction: delete affected 0 rows for auction_id=" . $auction_id);
        echo json_encode(["status"=>"error","message"=>"Delete failed or auction not found","affected_rows"=>$affected]);
    }
} else {
    error_log("admin_delete_auction: execute error for auction_id=" . $auction_id . " error=" . $stmt->error);
    echo json_encode(["status"=>"error","message"=>"Delete failed: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>
