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
    if (!isset($data['service_id']) || !isset($data['date'])) {
        throw new Exception('Не указаны необходимые параметры: ' . json_encode(array_keys($data), JSON_UNESCAPED_UNICODE));
    }

    $service_id = (int)$data['service_id'];
    $date = $data['date'];

    // Валидация service_id
    if ($service_id <= 0) {
        throw new Exception('Некорректный service_id: ' . $service_id);
    }

    // Валидация даты
    $dateObj = DateTime::createFromFormat('Y-m-d', $date);
    if (!$dateObj || $dateObj->format('Y-m-d') !== $date) {
        throw new Exception('Некорректный формат даты: ' . $date);
    }

    // Проверяем, существует ли услуга
    $sql = "SELECT id FROM services WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$service_id]);
    if (!$stmt->fetch()) {
        throw new Exception('Услуга не найдена: ID ' . $service_id);
    }

    // Получаем занятые времена для указанной даты и услуги
    $sql = "SELECT appointment_date FROM service_requests 
            WHERE service_id = ? AND DATE(appointment_date) = ? AND status != 'завершено'";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$service_id, $date]);
    $booked_times = $stmt->fetchAll(PDO::FETCH_COLUMN);

    // Преобразуем времена в формат HH:mm
    $booked_times = array_map(function($time) {
        return (new DateTime($time))->format('H:i');
    }, $booked_times);

    echo json_encode([
        'success' => true,
        'booked_times' => $booked_times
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