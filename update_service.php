<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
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

if (!$data) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Неверный формат данных'
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

// Проверяем наличие всех необходимых полей
$required_fields = ['id', 'title', 'description', 'price'];
foreach ($required_fields as $field) {
    if (!isset($data[$field])) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'error' => "Отсутствует обязательное поле: {$field}"
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }
}

try {
    // Подготавливаем SQL запрос
    $sql = "UPDATE services SET 
            title = :title,
            description = :description,
            price = :price,
            created_at = CURRENT_TIMESTAMP
            WHERE id = :id";
    
    $stmt = $pdo->prepare($sql);
    
    // Выполняем запрос с параметрами
    $stmt->execute([
        ':id' => (int)$data['id'],
        ':title' => trim($data['title']),
        ':description' => trim($data['description']),
        ':price' => (float)$data['price']
    ]);

    if ($stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'error' => 'Услуга не найдена'
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }

    // Получаем обновленные данные услуги
    $sql = "SELECT * FROM services WHERE id = :id";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':id' => (int)$data['id']]);
    $service = $stmt->fetch(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'message' => 'Услуга успешно обновлена',
        'service' => $service
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Ошибка при обновлении услуги: ' . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
?>