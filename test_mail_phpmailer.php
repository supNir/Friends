<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

require 'vendor/autoload.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;
use PHPMailer\PHPMailer\Exception;

$mail = new PHPMailer(true);

try {
    // Настройки сервера
    $mail->SMTPDebug = SMTP::DEBUG_SERVER;
    $mail->isSMTP();
    $mail->Host = 'smtp.mail.ru';
    $mail->SMTPAuth = true;
    $mail->Username = 'priyut.druzya@mail.ru';
    $mail->Password = 'a0Dp6W9NGTHLzFG2V7Uj';
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
    $mail->Port = 465;
    $mail->CharSet = 'UTF-8';

    // Отправитель и получатель
    $mail->setFrom('priyut.druzya@mail.ru', 'Приют Друзья');
    $mail->addAddress('priyut.druzya@mail.ru');

    // Содержимое письма
    $mail->isHTML(true);
    $mail->Subject = 'Тестовое письмо';
    $mail->Body = 'Это тестовое письмо для проверки работы SMTP';

    $mail->send();
    echo "<p style='color: green;'>✅ Письмо успешно отправлено</p>";
} catch (Exception $e) {
    echo "<p style='color: red;'>❌ Ошибка при отправке письма</p>";
    echo "<p>Mailer Error: {$mail->ErrorInfo}</p>";
} 