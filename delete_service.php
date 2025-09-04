<?php
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('Access-Control-Allow-Origin: http://192.168.31.234:5173');
    header('Access-Control-Allow-Methods: DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    http_response_code(200);
    exit();
}

require 'db.php';

// Проверяем метод запроса
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Метод не поддерживается'
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

// Получаем ID услуги из query-параметра
$serviceId = isset($_GET['id']) ? (int)$_GET['id'] : null;

if (!$serviceId) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'ID услуги не указан'
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

try {
    // Проверяем существование услуги
    $sql = "SELECT id FROM services WHERE id = :id";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':id' => $serviceId]);
    $service = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$service) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'error' => 'Услуга с указанным ID не найдена'
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }

    // Удаляем услугу
    $sql = "DELETE FROM services WHERE id = :id";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':id' => $serviceId]);

    echo json_encode([
        'success' => true,
        'message' => 'Услуга успешно удалена',
        'data' => ['id' => $serviceId]
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Ошибка при удалении услуги: ' . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
?>