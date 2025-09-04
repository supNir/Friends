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
    if (!isset($_SESSION['user'])) {
        throw new Exception('Пользователь не авторизован');
    }

    $user_id = $_SESSION['user']['id'];
    $sql = "SELECT id, email, name, last_name, middle_name, phone, birthdate, role, volunteer FROM users WHERE id = :id";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':id' => $user_id]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        throw new Exception('Пользователь не найден');
    }

    // Обновляем сессию
    $_SESSION['user'] = $user;

    echo json_encode(['success' => true, 'user' => $user]);
} catch (Exception $e) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>