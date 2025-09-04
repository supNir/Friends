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

    // Валидация входных данных
    if (!$id || !$status) {
        throw new Exception('ID заявки и статус обязательны');
    }

    // Проверяем, что статус допустим
    $validStatuses = ['ожидает', 'принято', 'отклонено'];
    if (!in_array($status, $validStatuses)) {
        throw new Exception('Недопустимый статус: ' . $status);
    }

    // Получаем информацию о заявке и пользователе
    $stmt = $pdo->prepare("
        SELECT vr.*, u.email 
        FROM volunteer_requests vr
        JOIN users u ON vr.user_id = u.id 
        WHERE vr.id = :id
    ");
    $stmt->execute([':id' => $id]);
    $request = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$request) {
        throw new Exception('Заявка с ID ' . $id . ' не найдена');
    }

    // Обновляем статус заявки
    $stmt = $pdo->prepare("UPDATE volunteer_requests SET status = :status, status_updated_at = NOW() WHERE id = :id");
    $stmt->execute([
        ':status' => $status,
        ':id' => $id
    ]);

    // Преобразуем русский статус в английский для шаблона
    $statusForTemplate = '';
    switch ($status) {
        case 'принято':
            $statusForTemplate = 'approved';
            break;
        case 'отклонено':
            $statusForTemplate = 'rejected';
            break;
        default:
            $statusForTemplate = 'pending';
    }

    // Отправляем email-уведомление
    $emailBody = getVolunteerStatusEmailTemplate($statusForTemplate);
    $emailSent = sendEmail(
        $request['email'],
        "Статус заявки на волонтерство изменен",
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