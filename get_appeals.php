<?php
header('Access-Control-Allow-Origin: http://192.168.31.234:5173');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require 'db.php';
ini_set('session.cookie_samesite', 'Lax');
ini_set('session.cookie_secure', false);
session_start();

try {
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Проверяем, что пользователь авторизован
    if (!isset($_SESSION['user'])) {
        throw new Exception('Пользователь не авторизован');
    }

    $user_id = $_SESSION['user']['id'];

    // Базовый SQL-запрос с добавлением информации об отклике пользователя
    $sql = "SELECT a.*, 
            CONCAT_WS(',',
            IF(a.is_overexposure = 1, 'Передержка', NULL),
            IF(a.is_food_purchase = 1, 'Покупка корма', NULL),
            IF(a.is_transportation = 1, 'Транспортировка', NULL),
            IF(a.is_animal_care = 1, 'Уход за животными', NULL),
            IF(a.is_social_media = 1, 'Помощь в соцсетях', NULL),
            IF(a.is_event_organization = 1, 'Организация мероприятий', NULL)
        ) as categories,
        CASE WHEN ar.id IS NOT NULL THEN 1 ELSE 0 END as user_responded
        FROM appeals a
        LEFT JOIN appeal_responses ar ON a.id = ar.appeal_id AND ar.user_id = :user_id
        WHERE 1=1"; 

    $params = ['user_id' => $user_id];

    // Добавляем фильтры, если они есть
    if (isset($_GET['overexposure']) && $_GET['overexposure'] == 1) {
        $sql .= " AND a.is_overexposure = 1";
    }
    if (isset($_GET['food_purchase']) && $_GET['food_purchase'] == 1) {
        $sql .= " AND a.is_food_purchase = 1";
    }
    if (isset($_GET['transportation']) && $_GET['transportation'] == 1) {
        $sql .= " AND a.is_transportation = 1";
    }
    if (isset($_GET['animal_care']) && $_GET['animal_care'] == 1) {
        $sql .= " AND a.is_animal_care = 1";
    }
    if (isset($_GET['social_media']) && $_GET['social_media'] == 1) {
        $sql .= " AND a.is_social_media = 1";
    }
    if (isset($_GET['event_organization']) && $_GET['event_organization'] == 1) {
        $sql .= " AND a.is_event_organization = 1";
    }

    // Добавляем группировку и сортировку
    $sql .= " GROUP BY a.id ORDER BY a.created_at DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $appeals = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Преобразуем строку категорий в массив
    foreach ($appeals as &$appeal) {
        if ($appeal['categories']) {
            $appeal['categories'] = array_filter(explode(',', $appeal['categories']));
        } else {
            $appeal['categories'] = [];
        }
    }

    echo json_encode(['success' => true, 'appeals' => $appeals]);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>