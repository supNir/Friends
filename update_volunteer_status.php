<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

session_start();
require_once "db_connect.php";
require_once "src/PHPMailer/mail_helper.php";

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (!isset($_SESSION["user_id"]) || !isset($_SESSION["role"]) || $_SESSION["role"] !== "admin") {
        echo json_encode(["success" => false, "error" => "Доступ запрещен"]);
        exit();
    }

    if (!isset($data["volunteer_id"]) || !isset($data["status"])) {
        echo json_encode(["success" => false, "error" => "Необходимо указать ID заявки и статус"]);
        exit();
    }

    $volunteer_id = $data["volunteer_id"];
    $status = $data["status"];

    // Получаем информацию о заявке и пользователе
    $stmt = $conn->prepare("
        SELECT v.*, u.email 
        FROM volunteer_applications v 
        JOIN users u ON v.user_id = u.id 
        WHERE v.id = ?
    ");
    $stmt->bind_param("i", $volunteer_id);
    $stmt->execute();
    $result = $stmt->get_result();
    $volunteer = $result->fetch_assoc();

    if (!$volunteer) {
        echo json_encode(["success" => false, "error" => "Заявка не найдена"]);
        exit();
    }

    // Обновляем статус заявки
    $stmt = $conn->prepare("UPDATE volunteer_applications SET status = ? WHERE id = ?");
    $stmt->bind_param("si", $status, $volunteer_id);

    if ($stmt->execute()) {
        // Отправляем email-уведомление
        $emailBody = getVolunteerStatusEmailTemplate($status);
        $emailSent = sendEmail(
            $volunteer['email'],
            "Статус заявки на волонтерство изменен",
            $emailBody
        );

        echo json_encode([
            "success" => true,
            "message" => "Статус заявки успешно обновлен",
            "email_sent" => $emailSent
        ]);
    } else {
        echo json_encode(["success" => false, "error" => "Ошибка при обновлении статуса"]);
    }
} else {
    echo json_encode(["success" => false, "error" => "Метод не поддерживается"]);
} 