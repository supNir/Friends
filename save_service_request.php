<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

require 'db.php';

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

try {
    // Проверяем, что это POST-запрос
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Метод не разрешен');
    }

    // Получаем данные из тела запроса
    $data = json_decode(file_get_contents('php://input'), true);
    
    // Логируем входные данные для отладки
    error_log('Полученные данные: ' . print_r($data, true));

    // Проверяем наличие обязательных полей
    if (!isset($data['user_id']) || !isset($data['service_id']) || !isset($data['appointment_datetime'])) {
        throw new Exception('Не указаны необходимые параметры: ' . json_encode(array_keys($data), JSON_UNESCAPED_UNICODE));
    }

    $user_id = (int)$data['user_id'];
    $service_id = (int)$data['service_id'];
    $appointment_datetime = $data['appointment_datetime'];

    // Валидация user_id и service_id
    if ($user_id <= 0) {
        throw new Exception('Некорректный user_id: ' . $user_id);
    }
    if ($service_id <= 0) {
        throw new Exception('Некорректный service_id: ' . $service_id);
    }

    // Валидация даты и времени
    $date = DateTime::createFromFormat('Y-m-d H:i:s', $appointment_datetime);
    if (!$date || $date->format('Y-m-d H:i:s') !== $appointment_datetime) {
        throw new Exception('Некорректный формат даты и времени: ' . $appointment_datetime);
    }
    if ($date < new DateTime()) {
        throw new Exception('Дата и время в прошлом: ' . $appointment_datetime);
    }

    // Проверка времени (9:00–18:00)
    $hour = (int)$date->format('H');
    if ($hour < 9 || $hour > 18) {
        throw new Exception('Время записи должно быть с 9:00 до 18:00');
    }

    $sql = "SELECT id FROM users WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$user_id]);
    if (!$stmt->fetch()) {
        throw new Exception('Пользователь не найден: ID ' . $user_id);
    }

    $sql = "SELECT id FROM services WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$service_id]);
    if (!$stmt->fetch()) {
        throw new Exception('Услуга не найдена: ID ' . $service_id);
    }

    $sql = "SELECT id FROM service_requests WHERE service_id = ? AND appointment_date = ? AND status != 'завершено'";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$service_id, $appointment_datetime]);
    if ($stmt->fetch()) {
        throw new Exception('Это время уже занято для данной услуги');
    }

    $sql = "INSERT INTO service_requests (user_id, service_id, appointment_date, status, request_date, status_updated_at) 
            VALUES (?, ?, ?, 'ожидает', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$user_id, $service_id, $appointment_datetime]);

    echo json_encode([
        'success' => true,
        'message' => 'Заявка успешно создана'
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