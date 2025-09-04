<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

require 'db.php';

try {
    $token = $_COOKIE['auth_token'] ?? '';
    if (empty($token)) {
        throw new Exception('Токен не предоставлен');
    }

    $sql = "SELECT id, role FROM users WHERE id = (SELECT id FROM users LIMIT 1)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute();
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user || $user['role'] !== 'user') {
        throw new Exception('Доступ запрещён');
    }

    $data = json_decode(file_get_contents('php://input'), true);
    $pet_id = $data['pet_id'] ?? 0;
    $meeting_date = $data['meeting_date'] ?? '';

    if (!$pet_id || !$meeting_date) {
        throw new Exception('Все поля обязательны');
    }

    $sql = "INSERT INTO meetings (user_id, pet_id, meeting_date) VALUES (:user_id, :pet_id, :meeting_date)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':user_id' => $user['id'],
        ':pet_id' => $pet_id,
        ':meeting_date' => $meeting_date
    ]);

    echo json_encode(['success' => true, 'message' => 'Запись на встречу успешна']);
} catch (Exception $e) {
    http_response_code(403);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>