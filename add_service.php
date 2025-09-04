<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

require 'db.php';

// Проверяем метод запроса
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Метод не поддерживается'
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

// Получаем данные из POST запроса
$data = json_decode(file_get_contents('php://input'), true);

// Проверяем наличие всех необходимых полей
if (!isset($data['title']) || !isset($data['description']) || !isset($data['price'])) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Отсутствуют обязательные поля'
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

try {
    // Подготавливаем SQL запрос
    $sql = "INSERT INTO services (title, description, price, created_at) VALUES (:title, :description, :price, NOW())";
    $stmt = $pdo->prepare($sql);
    
    // Выполняем запрос с параметрами
    $stmt->execute([
        ':title' => $data['title'],
        ':description' => $data['description'],
        ':price' => (float)$data['price']
    ]);

    // Получаем ID добавленной услуги
    $serviceId = $pdo->lastInsertId();

    // Получаем данные добавленной услуги
    $sql = "SELECT * FROM services WHERE id = :id";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':id' => $serviceId]);
    $service = $stmt->fetch(PDO::FETCH_ASSOC);

    // Преобразуем числовые значения
    $service['id'] = (int)$service['id'];
    $service['price'] = (float)$service['price'];

    echo json_encode([
        'success' => true,
        'message' => 'Услуга успешно добавлена',
        'data' => $service
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Ошибка при добавлении услуги: ' . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
?>