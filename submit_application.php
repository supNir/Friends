<?php
require 'db.php'; // подключение к базе
require_once 'src/PHPMailer/mail_helper.php';

// Получаем данные из запроса
$data = json_decode(file_get_contents('php://input'), true);

// Проверяем, что данные пришли в формате JSON
if (!is_array($data)) {
    echo json_encode(['success' => false, 'error' => 'Некорректный формат JSON']);
    exit;
}

// Извлекаем данные
$user_id = intval($data['user_id']);
$pet_id = intval($data['pet_id']);
$reason = isset($data['reason']) ? trim($data['reason']) : '';
$conditions = isset($data['conditions']) ? trim($data['conditions']) : '';

// Проверяем на наличие обязательных данных
if (!$user_id || !$pet_id || !$reason || !$conditions) {
    echo json_encode(['success' => false, 'error' => 'Заполните все поля']);
    exit;
}

try {
    // Подготовка запроса для добавления заявки в базу
    $stmt = $pdo->prepare("INSERT INTO pet_applications (user_id, pet_id, reason, conditions) VALUES (?, ?, ?, ?)");
    if ($stmt->execute([$user_id, $pet_id, $reason, $conditions])) {
        // Получаем информацию о пользователе и питомце
        $stmt = $pdo->prepare("
            SELECT u.email, u.name, p.name as pet_name 
            FROM users u 
            JOIN pets p ON p.id = ? 
            WHERE u.id = ?
        ");
        $stmt->execute([$pet_id, $user_id]);
        $info = $stmt->fetch();

        if ($info) {
            // Отправляем email с информацией о заявке
            $emailBody = getApplicationStatusEmailTemplate($info['pet_name'], 'pending');
            $emailSent = sendEmail(
                $info['email'],
                "Ваша заявка на пристройство",
                $emailBody
            );

            echo json_encode([
                'success' => true, 
                'message' => 'Заявка успешно отправлена',
                'email_sent' => $emailSent
            ]);
        } else {
            echo json_encode(['success' => true, 'message' => 'Заявка успешно отправлена']);
        }
    } else {
        echo json_encode(['success' => false, 'error' => 'Ошибка при сохранении заявки']);
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'error' => 'Ошибка: ' . $e->getMessage()]);
}
?>
