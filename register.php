<?php
require_once 'config.php';

header('Access-Control-Allow-Origin: ' . FRONTEND_URL);
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require 'db.php';

try {
    $rawData = file_get_contents('php://input');
    $data = json_decode($rawData, true);

    $name = trim($data['name'] ?? '');
    $middle_name = trim($data['middle_name'] ?? '');
    $last_name = trim($data['last_name'] ?? '');     
    $email = trim($data['email'] ?? '');
    $password = $data['password'] ?? '';
    $phone = trim($data['phone'] ?? '');
    $birthdate = !empty($data['birthdate']) ? $data['birthdate'] : null;
    $role = 'user';

    if (empty($name) || empty($middle_name) || empty($last_name) || empty($email) || empty($password)) {
        throw new Exception('Имя, фамилия, отчество, email, пароль и дата рождения обязательны');
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new Exception('Неверный формат email');
    }

    $stmt = $pdo->prepare("SELECT COUNT(*) FROM users WHERE email = :email");
    $stmt->execute([':email' => $email]);
    if ($stmt->fetchColumn() > 0) {
        throw new Exception('Email уже зарегистрирован');
    }

    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

    $sql = "INSERT INTO users (name, middle_name, last_name, email, phone, birthdate, password, role)
            VALUES (:name, :middle_name, :last_name, :email, :phone, :birthdate, :password, :role)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':name' => $name,
        ':middle_name' => $middle_name,
        ':last_name' => $last_name,
        ':email' => $email,
        ':phone' => $phone,
        ':birthdate' => $birthdate,
        ':password' => $hashedPassword,
        ':role' => $role
    ]);

    mail($email, 'Регистрация успешна', "Здравствуйте, $name!\nВы успешно зарегистрированы.\nEmail: $email", "From: no-reply@animalshelter.com");

    echo json_encode(['success' => true, 'message' => 'Регистрация успешна']);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>
