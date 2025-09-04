<?php
header('Access-Control-Allow-Origin: http://192.168.31.234:5173');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json; charset=utf-8');

require 'db.php';

try {
    // Получаем параметр фильтрации по user_id, если нужно (опционально)
    $user_id = isset($_GET['user_id']) ? (int)$_GET['user_id'] : null;

    $sql = "SELECT vr.id, vr.user_id, vr.age, vr.comment, vr.help_shelter, vr.help_food, vr.help_transport, 
                   vr.help_care, vr.help_social, vr.help_events, vr.created_at, vr.status, vr.status_updated_at,
                   u.name, u.last_name, u.middle_name, u.email, u.phone
            FROM volunteer_requests vr
            LEFT JOIN users u ON vr.user_id = u.id";

    $params = [];

    if ($user_id) {
        $sql .= " WHERE vr.user_id = :user_id";
        $params[':user_id'] = $user_id;
    }

    $sql .= " ORDER BY vr.created_at DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $requests = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($requests as &$req) {
        $req['id'] = (int)$req['id'];
        $req['user_id'] = (int)$req['user_id'];
        $req['age'] = (int)$req['age'];
        $req['created_at'] = date('Y-m-d H:i:s', strtotime($req['created_at']));
        $req['status_updated_at'] = $req['status_updated_at'] ? date('Y-m-d H:i:s', strtotime($req['status_updated_at'])) : null;

        // Формируем полное ФИО
        $req['full_name'] = trim($req['name'] . ' ' . $req['last_name'] . ' ' . ($req['middle_name'] ?? ''));

        // Приводим флаги помощи к boolean
        $req['help_shelter'] = (bool)$req['help_shelter'];
        $req['help_food'] = (bool)$req['help_food'];
        $req['help_transport'] = (bool)$req['help_transport'];
        $req['help_care'] = (bool)$req['help_care'];
        $req['help_social'] = (bool)$req['help_social'];
        $req['help_events'] = (bool)$req['help_events'];
    }

    echo json_encode([
        'success' => true,
        'volunteerRequests' => $requests,
        'count' => count($requests)
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Ошибка при получении заявок волонтёров: ' . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
?>