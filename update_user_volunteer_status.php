<?php
header('Access-Control-Allow-Origin: http://192.168.31.234:5173');
header('Access-Control-Allow-Methods: POST, PUT, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json; charset=utf-8');

// Обработка preflight-запроса (OPTIONS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Подключаем файл с настройками базы данных
require 'db.php';

// Настройки сессии
ini_set('session.cookie_samesite', 'Lax');
ini_set('session.cookie_secure', false);
session_start();

try {
    // Проверка авторизации и прав доступа
    if (!isset($_SESSION['user'])) {
        throw new Exception('Пользователь не авторизован');
    }

    if ($_SESSION['user']['role'] !== 'admin') {
        throw new Exception('Недостаточно прав для выполнения операции');
    }

    // Проверка метода запроса
    if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
        throw new Exception('Метод запроса должен быть PUT');
    }

    // Получаем данные из тела запроса
    $input = json_decode(file_get_contents('php://input'), true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new Exception('Неверный формат JSON');
    }

    // Проверка наличия обязательных параметров
    if (!isset($input['userId']) || !isset($input['volunteerStatus'])) {
        throw new Exception('Отсутствуют обязательные параметры: userId или volunteerStatus');
    }

    $userId = (int)$input['userId'];
    $volunteerStatus = (int)$input['volunteerStatus'];

    // Валидация входных данных
    if ($userId <= 0) {
        throw new Exception('Неверный ID пользователя');
    }

    if ($volunteerStatus !== 0 && $volunteerStatus !== 1) {
        throw new Exception('volunteerStatus должен быть 0 или 1');
    }

    // Проверяем, существует ли пользователь
    $sql = "SELECT id FROM users WHERE id = :id";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':id' => $userId]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        throw new Exception('Пользователь не найден');
    }

    // Обновляем статус волонтёрства
    $sql = "UPDATE users SET volunteer = :volunteerStatus WHERE id = :id";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':volunteerStatus' => $volunteerStatus,
        ':id' => $userId
    ]);

    // Проверяем, была ли обновлена запись
    if ($stmt->rowCount() === 0) {
        // Если изменений не произошло, это может быть из-за того, что volunteer уже имеет это значение
        // В таком случае всё равно возвращаем успех, так как состояние базы соответствует запросу
        echo json_encode(['success' => true, 'message' => 'Статус волонтёрства уже установлен']);
        exit;
    }

    // Возвращаем успешный ответ
    echo json_encode(['success' => true, 'message' => 'Статус волонтёрства успешно обновлён']);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>