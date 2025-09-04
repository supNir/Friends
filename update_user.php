<?php
require_once 'config.php';

header('Access-Control-Allow-Origin: ' . FRONTEND_URL);
header('Access-Control-Allow-Methods: PUT, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require 'db.php';

session_start();

try {
    if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'admin') {
        throw new Exception('Доступ запрещён');
    }

    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($data['id'])) {
        throw new Exception('ID пользователя не указан');
    }

    $userId = $data['id'];
    $updates = [];
    $params = [];

    // Проверяем и добавляем только те поля, которые были переданы
    if (isset($data['email'])) {
        $updates[] = "email = ?";
        $params[] = $data['email'];
    }
    if (isset($data['name'])) {
        $updates[] = "name = ?";
        $params[] = $data['name'];
    }
    if (isset($data['last_name'])) {
        $updates[] = "last_name = ?";
        $params[] = $data['last_name'];
    }
    if (isset($data['middle_name'])) {
        $updates[] = "middle_name = ?";
        $params[] = $data['middle_name'];
    }
    if (isset($data['phone'])) {
        $updates[] = "phone = ?";
        $params[] = $data['phone'];
    }
    if (isset($data['birthdate'])) {
        $updates[] = "birthdate = ?";
        $params[] = $data['birthdate'];
    }
    if (isset($data['role'])) {
        $updates[] = "role = ?";
        $params[] = $data['role'];
    }
    if (isset($data['volunteer'])) {
        $updates[] = "volunteer = ?";
        $params[] = $data['volunteer'];
    }

    if (empty($updates)) {
        throw new Exception('Нет данных для обновления');
    }

    $params[] = $userId;
    $sql = "UPDATE users SET " . implode(", ", $updates) . " WHERE id = ?";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    echo json_encode(['success' => true]);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?> 