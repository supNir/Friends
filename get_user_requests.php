<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

require 'db.php';

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

try {
    // Проверяем, что это GET-запрос
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        throw new Exception('Метод не разрешен');
    }

    // Получаем user_id из параметров запроса
    if (!isset($_GET['user_id'])) {
        throw new Exception('Не указан user_id');
    }

    $user_id = (int)$_GET['user_id'];

    // Валидация user_id
    if ($user_id <= 0) {
        throw new Exception('Некорректный user_id: ' . $user_id);
    }

    // Проверяем, существует ли пользователь
    $sql = "SELECT id FROM users WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$user_id]);
    if (!$stmt->fetch()) {
        throw new Exception('Пользователь не найден: ID ' . $user_id);
    }

    // Получаем записи пользователя
    $sql = "SELECT sr.id, sr.service_id, s.title AS service_title, sr.appointment_date, 
                   sr.status, sr.request_date
            FROM service_requests sr
            JOIN services s ON sr.service_id = s.id
            WHERE sr.user_id = ?
            ORDER BY sr.appointment_date DESC";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$user_id]);
    $requests = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'data' => $requests
    ], JSON_UNESCAPED_UNICODE);

} catch (Exception $e) {
    http_response_code(400);
    error_log('Ошибка: ' . $e->getMessage());
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
} catch (PDOException $e) {
    http_response_code(500);
    error_log('Ошибка базы данных: ' . $e->getMessage());
    echo json_encode([
        'success' => false,
        'error' => 'Ошибка базы данных: ' . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
?>