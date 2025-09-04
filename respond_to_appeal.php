<?php
header('Access-Control-Allow-Origin: http://192.168.31.234:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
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

    // Проверяем, что пользователь авторизован
    if (!isset($_SESSION['user'])) {
        throw new Exception('Пользователь не авторизован');
    }

    // Получаем данные из тела запроса
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input || !isset($input['appeal_id'])) {
        throw new Exception('Ошибка: ID обращения не указан');
    }

    $appeal_id = (int)$input['appeal_id'];
    $user_id = $_SESSION['user']['id'];

    // Проверяем существование обращения
    $checkSql = "SELECT id FROM appeals WHERE id = :appeal_id";
    $checkStmt = $pdo->prepare($checkSql);
    $checkStmt->execute([':appeal_id' => $appeal_id]);
    if ($checkStmt->rowCount() === 0) {
        throw new Exception('Обращение не найдено');
    }

    // Проверяем, не откликнулся ли пользователь ранее
    $checkResponseSql = "SELECT id FROM appeal_responses WHERE appeal_id = :appeal_id AND user_id = :user_id";
    $checkResponseStmt = $pdo->prepare($checkResponseSql);
    $checkResponseStmt->execute([':appeal_id' => $appeal_id, ':user_id' => $user_id]);
    if ($checkResponseStmt->rowCount() > 0) {
        throw new Exception('Вы уже откликнулись на это обращение');
    }

    // Добавляем отклик в таблицу appeal_responses
    $sql = "INSERT INTO appeal_responses (appeal_id, user_id) 
            VALUES (:appeal_id, :user_id)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':appeal_id' => $appeal_id,
        ':user_id' => $user_id
    ]);

    // Успешный ответ
    http_response_code(200);
    echo json_encode(['success' => true]);
} catch (Exception $e) {
    error_log("Ошибка в respond_to_appeal.php: " . $e->getMessage());
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>