<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once "src/PHPMailer/mail_helper.php";

// Тестовые данные
$to = "khloptsev.kolya@mail.ru";
$subject = "Тест уведомления о статусе заявки";
$body = getApplicationStatusEmailTemplate("Барсик", "approved");

// Отправляем письмо
$result = sendEmail($to, $subject, $body);

// Выводим результат
if ($result) {
    echo "<div style='color: green; padding: 20px; background: #f0f0f0; border-radius: 5px;'>";
    echo "✅ Письмо успешно отправлено на адрес: " . $to;
    echo "</div>";
} else {
    echo "<div style='color: red; padding: 20px; background: #f0f0f0; border-radius: 5px;'>";
    echo "❌ Ошибка при отправке письма";
    echo "</div>";
} 