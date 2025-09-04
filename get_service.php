<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

require 'db.php';

// Проверяем метод запроса
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Метод не поддерживается'
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

// Получаем ID услуги из GET параметров
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

if ($id <= 0) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Неверный ID услуги'
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

try {
    // Подготавливаем SQL запрос
    $sql = "SELECT * FROM services WHERE id = :id";
    $stmt = $pdo->prepare($sql);
    
    // Выполняем запрос с параметрами
    $stmt->execute([':id' => $id]);
    $service = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$service) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'error' => 'Услуга не найдена'
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }

    // Преобразуем числовые значения
    $service['id'] = (int)$service['id'];
    $service['price'] = (float)$service['price'];

    echo json_encode([
        'success' => true,
        'service' => $service
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Ошибка при получении данных услуги: ' . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
?>