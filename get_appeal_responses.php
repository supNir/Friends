<?php
header('Access-Control-Allow-Origin: http://192.168.31.234:5173');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require 'db.php';
ini_set('session.cookie_samesite', 'Lax');
ini_set('session.cookie_secure', false);
session_start();

try {
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Получаем appeal_id из GET-параметра
    $appeal_id = isset($_GET['appeal_id']) ? (int)$_GET['appeal_id'] : null;
    if ($appeal_id === null) {
        throw new Exception('Ошибка: ID обращения не указан');
    }

    // Проверяем существование обращения
    $checkSql = "SELECT id FROM appeals WHERE id = :appeal_id";
    $checkStmt = $pdo->prepare($checkSql);
    $checkStmt->execute([':appeal_id' => $appeal_id]);
    if ($checkStmt->rowCount() === 0) {
        throw new Exception('Обращение не найдено');
    }

    // Получаем список откликов с полной информацией о пользователях
    $sql = "SELECT ar.id, ar.user_id, ar.responded_at, 
                   u.name, u.last_name, u.middle_name, u.phone, u.email 
            FROM appeal_responses ar 
            LEFT JOIN users u ON ar.user_id = u.id 
            WHERE ar.appeal_id = :appeal_id";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':appeal_id' => $appeal_id]);
    $responses = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Форматируем данные для удобства фронтенда
    $formattedResponses = array_map(function ($response) {
        return [
            'id' => $response['id'],
            'user_id' => $response['user_id'],
            'responded_at' => $response['responded_at'],
            'full_name' => trim(implode(' ', array_filter([
                $response['last_name'],
                $response['name'],
                $response['middle_name']
            ]))),
            'phone' => $response['phone'] ?? 'Не указан',
            'email' => $response['email'] ?? 'Не указан'
        ];
    }, $responses);

    // Успешный ответ
    http_response_code(200);
    echo json_encode(['success' => true, 'responses' => $formattedResponses]);
} catch (Exception $e) {
    error_log("Ошибка в get_appeal_responses.php: " . $e->getMessage());
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>