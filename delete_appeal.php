<?php
header('Access-Control-Allow-Origin: http://192.168.31.234:5173');
header('Access-Control-Allow-Methods: DELETE, OPTIONS');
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

    // Проверяем, что пользователь — администратор
    if ($_SESSION['user']['role'] !== 'admin') {
        throw new Exception('Доступ запрещён: только администраторы могут удалять обращения');
    }

    // Получаем ID обращения из параметров запроса
    if (!isset($_GET['id'])) {
        throw new Exception('Ошибка: ID обращения не указан');
    }

    $appeal_id = $_GET['id'];

    // Проверяем существование обращения
    $check_sql = "SELECT id FROM appeals WHERE id = :id";
    $check_stmt = $pdo->prepare($check_sql);
    $check_stmt->execute([':id' => $appeal_id]);
    
    if (!$check_stmt->fetch()) {
        throw new Exception('Обращение не найдено');
    }

    // Удаляем все связанные отклики
    $delete_responses_sql = "DELETE FROM appeal_responses WHERE appeal_id = :appeal_id";
    $delete_responses_stmt = $pdo->prepare($delete_responses_sql);
    $delete_responses_stmt->execute([':appeal_id' => $appeal_id]);

    // Удаляем само обращение
    $delete_sql = "DELETE FROM appeals WHERE id = :id";
    $delete_stmt = $pdo->prepare($delete_sql);
    $delete_stmt->execute([':id' => $appeal_id]);

    // Проверяем, было ли удаление успешным
    if ($delete_stmt->rowCount() === 0) {
        throw new Exception('Не удалось удалить обращение');
    }

    // Успешный ответ
    http_response_code(200);
    echo json_encode(['success' => true]);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?> 