<?php
header("Content-Type: application/json");
include("../config.php");

$raw = file_get_contents("php://input");
$data = json_decode($raw, true);
if (!is_array($data)) {
    $data = [];
}

$adminId = (int)($_GET['admin_user_id'] ?? $_POST['admin_user_id'] ?? ($data['admin_user_id'] ?? 0));
$targetUserId = (int)($_GET['user_id'] ?? $_POST['user_id'] ?? ($data['user_id'] ?? 0));

if ($adminId <= 0 || $targetUserId <= 0) {
    echo json_encode(["status" => "error", "message" => "admin_user_id and user_id are required"]);
    $conn->close();
    exit;
}

// Verify Admin authorization on backend
$authStmt = $conn->prepare("SELECT role FROM users WHERE user_id = ? AND is_active = 1 LIMIT 1");
$authStmt->bind_param("i", $adminId);
$authStmt->execute();
$authRes = $authStmt->get_result();
if ($authRes->num_rows !== 1 || $authRes->fetch_assoc()['role'] !== 'admin') {
    $authStmt->close();
    echo json_encode(["status" => "error", "message" => "Unauthorized: Admin access required"]);
    $conn->close();
    exit;
}
$authStmt->close();

// Fetch safe user info (never expose password)
$uStmt = $conn->prepare("SELECT user_id, name, email, role, is_active FROM users WHERE user_id = ? LIMIT 1");
$uStmt->bind_param("i", $targetUserId);
$uStmt->execute();
$uRes = $uStmt->get_result();
if ($uRes->num_rows !== 1) {
    $uStmt->close();
    echo json_encode(["status" => "error", "message" => "User not found"]);
    $conn->close();
    exit;
}
$targetUser = $uRes->fetch_assoc();
$uStmt->close();

$categoryCounts = ["Car" => 0, "Bike" => 0, "Electronics" => 0, "Furniture" => 0];
$categorySearchCounts = ["Car" => 0, "Bike" => 0, "Electronics" => 0, "Furniture" => 0];
$categoryViewCounts = ["Car" => 0, "Bike" => 0, "Electronics" => 0, "Furniture" => 0];
$totalViews = 0;
$totalSearches = 0;
$lastViewedAt = "";
$mostViewedCategory = "None";
$topAuctions = [];
$recentActivity = [];

$tblCheck = $conn->query("SHOW TABLES LIKE 'user_auction_views'");
if ($tblCheck && $tblCheck->num_rows > 0) {
    $cStmt = $conn->prepare("
        SELECT category,
               SUM(activity_type = 'view') AS view_cnt,
               SUM(activity_type = 'search') AS search_cnt,
               COUNT(*) AS cnt,
               MAX(viewed_at) AS last_seen
        FROM user_auction_views
        WHERE user_id = ?
        GROUP BY category
        ORDER BY cnt DESC, last_seen DESC
    ");
    $cStmt->bind_param("i", $targetUserId);
    $cStmt->execute();
    $cRes = $cStmt->get_result();
    $bestCnt = 0;
    while ($row = $cRes->fetch_assoc()) {
        $cat = (string)$row['category'];
        $vCnt = (int)$row['view_cnt'];
        $sCnt = (int)$row['search_cnt'];
        $cnt = (int)$row['cnt'];
        $seen = (string)$row['last_seen'];
        if (isset($categoryCounts[$cat])) {
            $categoryCounts[$cat] = $cnt;
            $categoryViewCounts[$cat] = $vCnt;
            $categorySearchCounts[$cat] = $sCnt;
        }
        $totalViews += $vCnt;
        $totalSearches += $sCnt;
        if ($cnt > $bestCnt) {
            $bestCnt = $cnt;
            $mostViewedCategory = $cat;
        }
        if ($lastViewedAt === "" || $seen > $lastViewedAt) {
            $lastViewedAt = $seen;
        }
    }
    $cStmt->close();

    // 2. Top viewed auctions
    $tStmt = $conn->prepare("
        SELECT auction_id, auction_title, category, COUNT(*) AS view_count, MAX(viewed_at) AS last_viewed_at
        FROM user_auction_views
        WHERE user_id = ?
        GROUP BY auction_id, auction_title, category
        ORDER BY view_count DESC, last_viewed_at DESC
        LIMIT 5
    ");
    $tStmt->bind_param("i", $targetUserId);
    $tStmt->execute();
    $tRes = $tStmt->get_result();
    while ($row = $tRes->fetch_assoc()) {
        $row['auction_id'] = (int)$row['auction_id'];
        $row['view_count'] = (int)$row['view_count'];
        $topAuctions[] = $row;
    }
    $tStmt->close();

    // 3. Recent viewing activity
    $rStmt = $conn->prepare("
        SELECT auction_id, auction_title, category, viewed_at
        FROM user_auction_views
        WHERE user_id = ?
        ORDER BY viewed_at DESC, view_id DESC
        LIMIT 10
    ");
    $rStmt->bind_param("i", $targetUserId);
    $rStmt->execute();
    $rRes = $rStmt->get_result();
    while ($row = $rRes->fetch_assoc()) {
        $row['auction_id'] = (int)$row['auction_id'];
        $recentActivity[] = $row;
    }
    $rStmt->close();
}

echo json_encode([
    "status" => "success",
    "user" => $targetUser,
    "analytics" => [
        "total_views" => $totalViews,
        "total_searches" => $totalSearches,
        "most_viewed_category" => $mostViewedCategory,
        "last_viewed_at" => $lastViewedAt,
        "category_counts" => $categoryCounts,
        "category_view_counts" => $categoryViewCounts,
        "category_search_counts" => $categorySearchCounts,
        "top_auctions" => $topAuctions,
        "recent_activity" => $recentActivity
    ]
]);

$conn->close();
?>
