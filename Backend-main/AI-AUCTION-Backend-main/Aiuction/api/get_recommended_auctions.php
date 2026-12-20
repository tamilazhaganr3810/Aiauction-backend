<?php
header("Content-Type: application/json");
include("../config.php");
require_once(__DIR__ . "/auction_helpers.php");

$userId = isset($_GET['user_id']) ? (int)$_GET['user_id'] : (int)($_POST['user_id'] ?? 0);
$limit = isset($_GET['limit']) ? max(1, min(50, (int)$_GET['limit'])) : 10;

try {
    $rankedCategories = [];
    $topCategory = "";

    if ($userId > 0) {
        $tblCheck = $conn->query("SHOW TABLES LIKE 'user_auction_views'");
        if ($tblCheck && $tblCheck->num_rows > 0) {
            $sql = "
                SELECT
                    category,
                    SUM(activity_type = 'search') AS search_count,
                    SUM(activity_type = 'view') AS view_count,
                    COUNT(*) AS total_activity,
                    SUM(1.0 / (1.0 + GREATEST(0, TIMESTAMPDIFF(DAY, viewed_at, NOW())) * 0.25)) AS recency_score,
                    MAX(viewed_at) AS last_viewed
                FROM user_auction_views
                WHERE user_id = ?
                GROUP BY category
                HAVING (search_count >= 3 OR view_count >= 1)
                ORDER BY recency_score DESC, total_activity DESC, last_viewed DESC
            ";
            $stmt = $conn->prepare($sql);
            if ($stmt) {
                $stmt->bind_param("i", $userId);
                $stmt->execute();
                $res = $stmt->get_result();
                while ($row = $res->fetch_assoc()) {
                    $norm = normalize_auction_category($row['category'] ?? '');
                    if ($norm !== '' && !in_array($norm, $rankedCategories, true)) {
                        $rankedCategories[] = $norm;
                        if ($topCategory === '') {
                            $topCategory = (string)$row['category'];
                        }
                    }
                }
                $stmt->close();
            }
        }
    }

    $recommended = [];
    if (!empty($rankedCategories)) {
        $recommended = query_auctions($conn, [
            'category' => $rankedCategories[0],
            'limit'    => $limit,
            'offset'   => 0,
        ]);
    }

    echo json_encode([
        "success" => true,
        "status" => "success",
        "personalized" => !empty($rankedCategories),
        "top_category" => $topCategory,
        "count" => count($recommended),
        "message" => empty($rankedCategories)
            ? "Explore a category to personalize your auction feed"
            : "Personalized auctions loaded",
        "results" => $recommended,
        "auctions" => $recommended
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "status" => "error",
        "message" => $e->getMessage(),
        "results" => [],
        "auctions" => []
    ]);
}

$conn->close();
?>
