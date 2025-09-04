<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

require 'db.php';

try {
    $data = json_decode(file_get_contents('php://input'), true);

    $userName = $data['userName'] ?? '';
    $email = $data['email'] ?? '';
    $amount = $data['amount'] ?? 0;

    if (empty($userName) || empty($email) || $amount <= 0) {
        throw new Exception('Неверные данные');
    }

    $sql = "INSERT INTO donations (user_name, email, amount) VALUES (:userName, :email, :amount)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':userName' => $userName, ':email' => $email, ':amount' => $amount]);

    echo json_encode(['success' => true, 'message' => 'Пожертвование успешно отправлено']);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>