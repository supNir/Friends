<?php
header('Access-Control-Allow-Origin: http://192.168.31.234:5173');
header('Access-Control-Allow-Methods: PUT, OPTIONS');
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

    $data = json_decode(file_get_contents('php://input'), true);
    $user_id = $data['id'] ?? null;
    $email = $data['email'] ?? null;
    $name = $data['name'] ?? null;
    $last_name = $data['last_name'] ?? null;
    $middle_name = $data['middle_name'] ?? null;
    $phone = $data['phone'] ?? null;
    $birthdate = $data['birthdate'] ?? null;
    $password = $data['password'] ?? null;

    if ($user_id !== $_SESSION['user']['id']) {
        throw new Exception('Недостаточно прав');
    }

    $query = "UPDATE users SET email = :email, name = :name, last_name = :last_name, middle_name = :middle_name, phone = :phone, birthdate = :birthdate";
    $params = [
        ':email' => $email,
        ':name' => $name,
        ':last_name' => $last_name,
        ':middle_name' => $middle_name,
        ':phone' => $phone,
        ':birthdate' => $birthdate
    ];

    if ($password) {
        $query .= ", password = :password";
        $params[':password'] = password_hash($password, PASSWORD_DEFAULT);
    }

    $query .= " WHERE id = :id";
    $params[':id'] = $user_id;

    $stmt = $pdo->prepare($query);
    $stmt->execute($params);

    // Обновляем данные в сессии
    $stmt = $pdo->prepare("SELECT id, email, name, last_name, middle_name, phone, birthdate, role FROM users WHERE id = :id");
    $stmt->execute([':id' => $user_id]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        throw new Exception('Пользователь не найден');
    }

    $_SESSION['user'] = $user;

    // Возвращаем обновлённые данные клиенту
    echo json_encode(['success' => true, 'user' => $user]);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>