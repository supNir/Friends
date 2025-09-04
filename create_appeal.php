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

    // Проверяем, что пользователь — администратор
    if ($_SESSION['user']['role'] !== 'admin') {
        throw new Exception('Доступ запрещён: только администраторы могут создавать обращения');
    }

    // Получаем данные из тела запроса
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input) {
        throw new Exception('Ошибка: данные формы не получены');
    }

    // Проверяем обязательные поля
    if (empty($input['title']) || empty($input['message'])) {
        throw new Exception('Ошибка: заголовок и текст обращения обязательны');
    }

    // Извлекаем данные
    $title = $input['title'];
    $message = $input['message'];
    $categories = isset($input['categories']) ? (array)$input['categories'] : [];
    $created_by = $_SESSION['user']['id'];

    // Преобразуем категории в флажки
    $is_overexposure = in_array('Передержка', $categories) ? 1 : 0;
    $is_food_purchase = in_array('Покупка корма', $categories) ? 1 : 0;
    $is_transportation = in_array('Транспортировка', $categories) ? 1 : 0;
    $is_animal_care = in_array('Уход за животными', $categories) ? 1 : 0;
    $is_social_media = in_array('Помощь в соцсетях', $categories) ? 1 : 0;
    $is_event_organization = in_array('Организация мероприятий', $categories) ? 1 : 0;

    // SQL-запрос для вставки нового обращения
    $sql = "INSERT INTO appeals (title, message, is_overexposure, is_food_purchase, is_transportation, 
                                is_animal_care, is_social_media, is_event_organization, created_by)
            VALUES (:title, :message, :is_overexposure, :is_food_purchase, :is_transportation, 
                    :is_animal_care, :is_social_media, :is_event_organization, :created_by)";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':title' => $title,
        ':message' => $message,
        ':is_overexposure' => $is_overexposure,
        ':is_food_purchase' => $is_food_purchase,
        ':is_transportation' => $is_transportation,
        ':is_animal_care' => $is_animal_care,
        ':is_social_media' => $is_social_media,
        ':is_event_organization' => $is_event_organization,
        ':created_by' => $created_by
    ]);

    // Успешный ответ
    http_response_code(200);
    echo json_encode(['success' => true]);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>