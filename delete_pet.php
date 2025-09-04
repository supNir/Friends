<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

// Обработка предварительного запроса OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require 'db.php';

try {
    // Проверяем наличие ID питомца
    $pet_id = isset($_GET['id']) ? (int)$_GET['id'] : null;
    if (!$pet_id) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'error' => 'ID питомца не указан'
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // Начинаем транзакцию
    $pdo->beginTransaction();

    // Удаляем связанные записи из pet_applications
    $stmt = $pdo->prepare("DELETE FROM pet_applications WHERE pet_id = :pet_id");
    $stmt->execute([':pet_id' => $pet_id]);

    // Удаляем связанные изображения из pet_images
    $stmt = $pdo->prepare("DELETE FROM pet_images WHERE pet_id = :pet_id");
    $stmt->execute([':pet_id' => $pet_id]);

    // Удаляем самого питомца
    $stmt = $pdo->prepare("DELETE FROM pets WHERE id = :pet_id");
    $stmt->execute([':pet_id' => $pet_id]);

    // Проверяем, была ли удалена запись
    if ($stmt->rowCount() === 0) {
        $pdo->rollBack();
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'error' => 'Питомец с указанным ID не найден'
        ], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // Подтверждаем транзакцию
    $pdo->commit();

    echo json_encode([
        'success' => true,
        'message' => 'Питомец и связанные данные успешно удалены'
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    // Откатываем транзакцию в случае ошибки
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Ошибка при удалении питомца: ' . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
?>