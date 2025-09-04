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
    // Проверка авторизации
    if (!isset($_SESSION['user'])) {
        throw new Exception('Пользователь не авторизован');
    }

    $userId = $_SESSION['user']['id'];

    // Проверяем наличие заявок со статусом "ожидает"
    $sql = "SELECT COUNT(*) as count FROM volunteer_requests WHERE user_id = :userId AND status = 'ожидает'";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':userId' => $userId]);
    $result = $stmt->fetch(PDO::FETCH_ASSOC);

    $hasPendingRequest = $result['count'] > 0;

    echo json_encode([
        'success' => true,
        'hasPendingRequest' => $hasPendingRequest
    ]);
} catch (Exception $e) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>