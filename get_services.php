<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

require 'db.php';

try {
    // Базовый SQL запрос для получения всех услуг
    $sql = "SELECT * FROM services ORDER BY created_at DESC";
    $stmt = $pdo->prepare($sql);
    $stmt->execute();
    $services = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Обрабатываем данные перед отправкой
    foreach ($services as &$service) {
        $service['id'] = (int)$service['id'];
        $service['price'] = (float)$service['price'];
    }

    // Добавляем отладочную информацию
    $debug = [
        'sql' => $sql,
        'count' => count($services)
    ];

    echo json_encode([
        'success' => true,
        'data' => $services,
        'count' => count($services),
        'debug' => $debug
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Ошибка при получении данных: ' . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
?>