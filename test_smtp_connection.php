<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once 'src/PHPMailer/PHPMailer.php';
require_once 'src/PHPMailer/SMTP.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;

$mail = new PHPMailer(true);

try {
    // Включаем максимальную отладку
    $mail->SMTPDebug = SMTP::DEBUG_CONNECTION;
    $mail->Debugoutput = function($str, $level) {
        echo "<div style='margin: 5px 0; padding: 5px; background: #f8f9fa; border-left: 3px solid #007bff;'>";
        echo htmlspecialchars($str);
        echo "</div>";
    };
    
    // Настройки SMTP
    $mail->isSMTP();
    $mail->Host = 'smtp.mail.ru';
    $mail->SMTPAuth = true;
    $mail->Username = 'priyut.druzya@mail.ru';
    $mail->Password = 'a0Dp6W9NGTHLzFG2V7Uj';
    $mail->SMTPSecure = 'ssl';
    $mail->Port = 465;
    $mail->CharSet = 'UTF-8';
    
    // Дополнительные настройки SSL
    $mail->SMTPOptions = array(
        'ssl' => array(
            'verify_peer' => false,
            'verify_peer_name' => false,
            'allow_self_signed' => true
        )
    );

    // Тестовое письмо
    $mail->setFrom('priyut.druzya@mail.ru', 'Приют Друзья');
    $mail->addAddress('khloptsev.kolya@mail.ru');
    $mail->Subject = 'Тест SMTP соединения';
    $mail->Body = 'Это тестовое письмо для проверки SMTP соединения.';
    $mail->AltBody = 'Это тестовое письмо для проверки SMTP соединения.';

    echo "<h2>Тестирование SMTP соединения</h2>";
    echo "<div style='background: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;'>";
    echo "<h3>Настройки SMTP:</h3>";
    echo "<ul>";
    echo "<li>Хост: smtp.mail.ru</li>";
    echo "<li>Порт: 465</li>";
    echo "<li>Безопасность: SSL</li>";
    echo "<li>Отправитель: priyut.druzya@mail.ru</li>";
    echo "<li>Получатель: khloptsev.kolya@mail.ru</li>";
    echo "</ul>";
    echo "</div>";

    echo "<div style='background: #f0f0f0; padding: 20px; border-radius: 5px; margin: 20px 0;'>";
    echo "<h3>Лог SMTP:</h3>";
    echo "<div style='background: #fff; padding: 10px; border-radius: 3px; font-family: monospace;'>";
    
    // Пробуем подключиться
    $mail->send();
    
    echo "</div>";
    echo "</div>";
    
    echo "<p style='color: green; font-weight: bold;'>Соединение установлено успешно!</p>";
    echo "<p>Проверьте почту khloptsev.kolya@mail.ru для получения тестового письма.</p>";
    
} catch (Exception $e) {
    echo "<div style='background: #fff0f0; padding: 20px; border-radius: 5px; margin: 20px 0;'>";
    echo "<h3 style='color: red;'>Ошибка:</h3>";
    echo "<p>" . $mail->ErrorInfo . "</p>";
    echo "<h4>Детали ошибки:</h4>";
    echo "<p>" . $e->getMessage() . "</p>";
    echo "</div>";
} 