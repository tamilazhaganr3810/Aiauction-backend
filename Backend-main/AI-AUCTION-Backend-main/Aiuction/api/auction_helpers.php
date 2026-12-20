<?php

/**
 * Normalize category names so singular/plural and case variations match DB rows cleanly.
 */
function normalize_auction_category(?string $category): string {
    if ($category === null) {
        return '';
    }
    $c = strtolower(trim($category));
    $map = [
        'car' => 'car',
        'cars' => 'car',
        'bike' => 'bike',
        'bikes' => 'bike',
        'motorcycle' => 'bike',
        'motorcycles' => 'bike',
        'scooter' => 'bike',
        'electronic' => 'electronics',
        'electronics' => 'electronics',
        'furniture' => 'furniture',
        'furnitures' => 'furniture',
    ];
    return $map[$c] ?? $c;
}

/**
 * Normalize stored auction image paths without duplicating 'images/' prefix.
 */
function normalize_auction_image(?string $img): string {
    $img = trim((string)$img);
    if ($img === '') {
        return '';
    }
    if (preg_match('#^https?://#i', $img)) {
        return $img;
    }
    $img = ltrim($img, '/');
    while (strpos($img, 'images/images/') === 0) {
        $img = substr($img, 7);
    }
    if (strpos($img, 'images/') !== 0) {
        $img = 'images/' . $img;
    }
    return $img;
}

/**
 * Inspect columns present on `auctions` table to remain schema-tolerant.
 */
function get_auctions_columns(mysqli $conn): array {
    $cols = [];
    $res = $conn->query("SHOW COLUMNS FROM `auctions`");
    if ($res) {
        while ($row = $res->fetch_assoc()) {
            $cols[] = $row['Field'];
        }
        $res->free();
    }
    return $cols;
}

/**
 * Query active auctions from `aiuction_db.auctions` using prepared statements.
 */
function query_auctions(mysqli $conn, array $opts = []): array {
    $cols = get_auctions_columns($conn);

    $contactExpr = "'' AS contact_info";
    if (in_array('contact number', $cols, true)) {
        $contactExpr = "a.`contact number` AS contact_info";
    } elseif (in_array('contact_info', $cols, true)) {
        $contactExpr = "a.contact_info AS contact_info";
    }

    $hasStartDate = in_array('start_date', $cols, true);
    $hasStartTime = in_array('start_time', $cols, true);
    $hasPrice = in_array('price', $cols, true);
    $hasStatus = in_array('status', $cols, true);

    $startDateExpr = $hasStartDate ? "a.start_date" : "a.created_at AS start_date";
    $startTimeExpr = $hasStartTime ? "a.start_time AS time_col" : "'' AS time_col";
    $priceExpr = $hasPrice ? "a.price" : "'' AS price";
    $statusExpr = $hasStatus ? "a.status" : "'Active' AS status";
    $orderExpr = $hasStartDate ? "COALESCE(a.start_date, a.created_at)" : "a.created_at";

    $sql = "
        SELECT
            a.auction_id,
            a.title,
            a.description,
            a.category,
            a.location,
            $priceExpr,
            $contactExpr,
            $startDateExpr,
            $startTimeExpr,
            a.image_url,
            $statusExpr,
            a.created_at
        FROM auctions a
        WHERE a.is_active = 1
    ";

    $params = [];
    $types = "";

    $auctionId = isset($opts['auction_id']) ? (int)$opts['auction_id'] : 0;
    if ($auctionId > 0) {
        $sql .= " AND a.auction_id = ?";
        $types .= "i";
        $params[] = $auctionId;
    } else {
        $category = normalize_auction_category($opts['category'] ?? '');
        if ($category !== '' && $category !== 'all') {
            if ($category === 'car') {
                $sql .= " AND LOWER(TRIM(a.category)) IN ('car', 'cars')";
            } elseif ($category === 'bike') {
                $sql .= " AND LOWER(TRIM(a.category)) IN ('bike', 'bikes')";
            } elseif ($category === 'electronics') {
                $sql .= " AND LOWER(TRIM(a.category)) IN ('electronics', 'electronic')";
            } elseif ($category === 'furniture') {
                $sql .= " AND LOWER(TRIM(a.category)) IN ('furniture', 'furnitures')";
            } else {
                $sql .= " AND LOWER(TRIM(a.category)) = ?";
                $types .= "s";
                $params[] = $category;
            }
        }

        if (isset($opts['max_price']) && $opts['max_price'] !== null && (int)$opts['max_price'] > 0 && $hasPrice) {
            $sql .= " AND a.price IS NOT NULL AND TRIM(a.price) <> '' AND CAST(REPLACE(REPLACE(REPLACE(a.price, ',', ''), '₹', ''), ' ', '') AS UNSIGNED) <= ?";
            $types .= "i";
            $params[] = (int)$opts['max_price'];
        }

        if (isset($opts['min_price']) && $opts['min_price'] !== null && (int)$opts['min_price'] > 0 && $hasPrice) {
            $sql .= " AND a.price IS NOT NULL AND TRIM(a.price) <> '' AND CAST(REPLACE(REPLACE(REPLACE(a.price, ',', ''), '₹', ''), ' ', '') AS UNSIGNED) >= ?";
            $types .= "i";
            $params[] = (int)$opts['min_price'];
        }

        $location = trim((string)($opts['location'] ?? ''));
        if ($location !== '') {
            $sql .= " AND LOWER(COALESCE(a.location, '')) LIKE ?";
            $types .= "s";
            $params[] = '%' . strtolower($location) . '%';
        }

        $keywords = $opts['keywords'] ?? [];
        if (is_array($keywords)) {
            foreach ($keywords as $kw) {
                $kw = trim((string)$kw);
                if ($kw === '') {
                    continue;
                }
                $like = '%' . strtolower($kw) . '%';
                $sql .= " AND (LOWER(COALESCE(a.title, '')) LIKE ? OR LOWER(COALESCE(a.description, '')) LIKE ? OR LOWER(COALESCE(a.category, '')) LIKE ? OR LOWER(COALESCE(a.location, '')) LIKE ?)";
                $types .= "ssss";
                $params[] = $like;
                $params[] = $like;
                $params[] = $like;
                $params[] = $like;
            }
        }

        $search = trim((string)($opts['search'] ?? ''));
        if ($search !== '') {
            $like = '%' . strtolower($search) . '%';
            $sql .= " AND (LOWER(COALESCE(a.title, '')) LIKE ? OR LOWER(COALESCE(a.description, '')) LIKE ? OR LOWER(COALESCE(a.category, '')) LIKE ? OR LOWER(COALESCE(a.location, '')) LIKE ?)";
            $types .= "ssss";
            $params[] = $like;
            $params[] = $like;
            $params[] = $like;
            $params[] = $like;
        }

        $limit = isset($opts['limit']) ? max(1, min(500, (int)$opts['limit'])) : 50;
        $offset = isset($opts['offset']) ? max(0, (int)$opts['offset']) : 0;

        $sql .= " ORDER BY $orderExpr DESC, a.auction_id DESC LIMIT ? OFFSET ?";
        $types .= "ii";
        $params[] = $limit;
        $params[] = $offset;
    }

    $stmt = $conn->prepare($sql);
    if (!$stmt) {
        throw new RuntimeException("SQL prepare failed: " . $conn->error);
    }

    if ($types !== "") {
        $bind = [];
        $bind[] = &$types;
        foreach ($params as $k => $v) {
            $bind[] = &$params[$k];
        }
        call_user_func_array([$stmt, 'bind_param'], $bind);
    }

    if (!$stmt->execute()) {
        $err = $stmt->error;
        $stmt->close();
        throw new RuntimeException("SQL execute failed: " . $err);
    }

    $result = $stmt->get_result();
    $items = [];
    while ($row = $result->fetch_assoc()) {
        $img = normalize_auction_image($row['image_url'] ?? '');
        $startDate = $row['start_date'] ?? '';
        $datePart = $startDate;
        $timePart = trim((string)($row['time_col'] ?? ''));

        if ($timePart === '' && is_string($startDate) && strpos($startDate, ' ') !== false) {
            $parts = explode(' ', $startDate, 2);
            $datePart = $parts[0];
            $timePart = $parts[1];
        }

        $items[] = [
            "auction_id" => (int)$row['auction_id'],
            "id" => (int)$row['auction_id'],
            "title" => $row['title'] ?? '',
            "name" => $row['title'] ?? '',
            "description" => $row['description'] ?? '',
            "category" => $row['category'] ?? '',
            "location" => $row['location'] ?? '',
            "price" => $row['price'] ?? '',
            "contact_info" => $row['contact_info'] ?? '',
            "contact" => $row['contact_info'] ?? '',
            "start_date" => $startDate ?? '',
            "date" => $datePart ?? '',
            "time" => $timePart ?? '',
            "status" => $row['status'] ?? '',
            "image" => $img,
            "image_url" => $img,
        ];
    }

    $stmt->close();
    return $items;
}
?>
