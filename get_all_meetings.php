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

    $sql = "SELECT role FROM users WHERE id = (SELECT id FROM users LIMIT 1)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute();
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user || !in_array($user['role'], ['admin', 'volunteer'])) {
        throw new Exception('Доступ запрещён');
    }

    $sql = "SELECT m.*, p.name AS pet_name, u.username FROM meetings m 
            JOIN pets p ON m.pet_id = p.id 
            JOIN users u ON m.user_id = u.id";
    $stmt = $pdo->prepare($sql);
    $stmt->execute();
    $meetings = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(['success' => true, 'data' => $meetings]);
} catch (Exception $e) {
    http_response_code(403);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>