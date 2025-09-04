<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

require 'db.php';

try {
    $token = $_COOKIE['auth_token'] ?? '';
    if (empty($token)) {
        throw new Exception('Токен не предоставлен');
    }

    $sql = "SELECT id FROM users WHERE id = (SELECT id FROM users LIMIT 1)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute();
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        throw new Exception('Пользователь не найден');
    }

    $sql = "SELECT sb.*, s.title AS service_title FROM service_bookings sb 
            JOIN services s ON sb.service_id = s.id 
            WHERE sb.user_id = :user_id";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':user_id' => $user['id']]);
    $bookings = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['success' => true, 'data' => $bookings]);
} catch (Exception $e) {
    http_response_code(403);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>