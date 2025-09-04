<?php
header('Access-Control-Allow-Origin: http://192.168.31.234:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require 'db.php';
session_start();

try {
    if (!isset($_SESSION['user'])) {
        throw new Exception('Пользователь не авторизован');
    }

    $data = json_decode(file_get_contents('php://input'), true);

    $userId = $_SESSION['user']['id'];

    // Берём дату рождения из сессии для вычисления возраста
    if (empty($_SESSION['user']['birthdate'])) {
        throw new Exception('Дата рождения не найдена в сессии');
    }
    $birthDateObj = new DateTime($_SESSION['user']['birthdate']);
    $now = new DateTime();
    $age = $birthDateObj->diff($now)->y;

    $comment = trim($data['comment'] ?? '');

    // Помощь — ожидаем массив строк, например: ['Передержка', 'Покупка корма']
    $helpTypes = $data['helpTypes'] ?? [];

    $helpMap = [
        'Передержка' => 0,
        'Покупка корма' => 0,
        'Транспортировка' => 0,
        'Уход за животными' => 0,
        'Помощь в соцсетях' => 0,
        'Организация мероприятий' => 0
    ];

    foreach ($helpTypes as $type) {
        if (isset($helpMap[$type])) {
            $helpMap[$type] = 1;
        }
    }

    $sql = "INSERT INTO volunteer_requests 
            (user_id, age, comment, help_shelter, help_food, help_transport, help_care, help_social, help_events)
            VALUES (:user_id, :age, :comment, :help_shelter, :help_food, :help_transport, :help_care, :help_social, :help_events)";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        ':user_id' => $userId,
        ':age' => $age,
        ':comment' => $comment,
        ':help_shelter' => $helpMap['Передержка'],
        ':help_food' => $helpMap['Покупка корма'],
        ':help_transport' => $helpMap['Транспортировка'],
        ':help_care' => $helpMap['Уход за животными'],
        ':help_social' => $helpMap['Помощь в соцсетях'],
        ':help_events' => $helpMap['Организация мероприятий']
    ]);

    echo json_encode(['success' => true, 'message' => 'Заявка успешно отправлена']);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
