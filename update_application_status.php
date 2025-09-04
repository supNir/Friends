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
require_once 'src/PHPMailer/mail_helper.php';
ini_set('session.cookie_samesite', 'Lax');
ini_set('session.cookie_secure', false);
session_start();

try {
    // Проверяем, что пользователь авторизован и является админом
    if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'admin') {
        throw new Exception('Доступ запрещён: требуется роль администратора');
    }

    // Получаем данные из PUT-запроса
    $data = json_decode(file_get_contents('php://input'), true);
    $id = isset($data['id']) ? (int)$data['id'] : null;
    $status = isset($data['status']) ? trim($data['status']) : null;
    $comment = isset($data['comment']) ? trim($data['comment']) : '';

    // Валидация входных данных
    if (!$id || !$status) {
        throw new Exception('ID заявки и статус обязательны');
    }

    // Проверяем, что статус допустим
    $validStatuses = ['в обработке', 'одобрено', 'отклонено'];
    if (!in_array($status, $validStatuses)) {
        throw new Exception('Недопустимый статус: ' . $status);
    }

    // Получаем информацию о заявке и пользователе
    $stmt = $pdo->prepare("
        SELECT pa.*, p.name as pet_name, u.email 
        FROM pet_applications pa
        JOIN pets p ON pa.pet_id = p.id 
        JOIN users u ON pa.user_id = u.id 
        WHERE pa.id = :id
    ");
    $stmt->execute([':id' => $id]);
    $application = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$application) {
        throw new Exception('Заявка с ID ' . $id . ' не найдена');
    }

    // Обновляем статус заявки
    $stmt = $pdo->prepare("UPDATE pet_applications SET status = :status WHERE id = :id");
    $stmt->execute([
        ':status' => $status,
        ':id' => $id
    ]);

    // Преобразуем русский статус в английский для шаблона
    $statusForTemplate = '';
    switch ($status) {
        case 'одобрено':
            $statusForTemplate = 'approved';
            break;
        case 'отклонено':
            $statusForTemplate = 'rejected';
            break;
        default:
            $statusForTemplate = 'pending';
    }

    // Отправляем email-уведомление
    $emailBody = getApplicationStatusEmailTemplate($application['pet_name'], $statusForTemplate, $comment);
    $emailSent = sendEmail(
        $application['email'],
        "Статус заявки на пристройство изменен",
        $emailBody
    );

    echo json_encode([
        'success' => true,
        'message' => 'Статус заявки успешно обновлён',
        'email_sent' => $emailSent
    ], JSON_UNESCAPED_UNICODE);

} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Ошибка базы данных: ' . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
?>