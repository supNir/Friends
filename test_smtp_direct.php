<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Функция для чтения ответа сервера
function readResponse($socket) {
    $response = '';
    while ($line = fgets($socket)) {
        $response .= $line;
        if (substr($line, 3, 1) == ' ') {
            break;
        }
    }
    return $response;
}

// Функция для отправки команды и получения ответа
function sendCommand($socket, $command) {
    fputs($socket, $command . "\r\n");
    return readResponse($socket);
}

// Настройки SMTP
$smtpServer = 'ssl://smtp.mail.ru';
$smtpPort = 465;
$username = 'priyut.druzya@mail.ru';
$password = 'a0Dp6W9NGTHLzFG2V7Uj';
$from = 'priyut.druzya@mail.ru';
$to = 'khloptsev.kolya@mail.ru';

echo "<h2>Тестирование прямого SMTP соединения</h2>";
echo "<div style='background: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;'>";
echo "<h3>Настройки SMTP:</h3>";
echo "<ul>";
echo "<li>Хост: $smtpServer</li>";
echo "<li>Порт: $smtpPort</li>";
echo "<li>Отправитель: $from</li>";
echo "<li>Получатель: $to</li>";
echo "</ul>";
echo "</div>";

echo "<div style='background: #f0f0f0; padding: 20px; border-radius: 5px; margin: 20px 0;'>";
echo "<h3>Лог SMTP:</h3>";
echo "<div style='background: #fff; padding: 10px; border-radius: 3px; font-family: monospace;'>";

try {
    // Создаем сокет
    $socket = fsockopen($smtpServer, $smtpPort, $errno, $errstr, 30);
    if (!$socket) {
        throw new Exception("Не удалось подключиться к серверу: $errstr ($errno)");
    }

    // Читаем приветствие сервера
    $response = readResponse($socket);
    echo "Сервер: $response";

    // Отправляем EHLO
    $response = sendCommand($socket, "EHLO " . $_SERVER['SERVER_NAME']);
    echo "EHLO: $response";

    // Отправляем AUTH LOGIN
    $response = sendCommand($socket, "AUTH LOGIN");
    echo "AUTH LOGIN: $response";

    // Отправляем имя пользователя
    $response = sendCommand($socket, base64_encode($username));
    echo "Username: $response";

    // Отправляем пароль
    $response = sendCommand($socket, base64_encode($password));
    echo "Password: $response";

    // Отправляем MAIL FROM
    $response = sendCommand($socket, "MAIL FROM:<$from>");
    echo "MAIL FROM: $response";

    // Отправляем RCPT TO
    $response = sendCommand($socket, "RCPT TO:<$to>");
    echo "RCPT TO: $response";

    // Отправляем DATA
    $response = sendCommand($socket, "DATA");
    echo "DATA: $response";

    // Формируем заголовки письма
    $headers = "From: $from\r\n";
    $headers .= "To: $to\r\n";
    $headers .= "Subject: =?UTF-8?B?" . base64_encode("Тест SMTP соединения") . "?=\r\n";
    $headers .= "MIME-Version: 1.0\r\n";
    $headers .= "Content-Type: text/html; charset=UTF-8\r\n";
    $headers .= "Content-Transfer-Encoding: 8bit\r\n\r\n";

    // Тело письма
    $body = "<html><body>";
    $body .= "<h1>Тест SMTP соединения</h1>";
    $body .= "<p>Это тестовое письмо для проверки SMTP соединения.</p>";
    $body .= "</body></html>";

    // Отправляем письмо
    fputs($socket, $headers . $body . "\r\n.\r\n");
    $response = readResponse($socket);
    echo "Отправка письма: $response";

    // Закрываем соединение
    $response = sendCommand($socket, "QUIT");
    echo "QUIT: $response";

    fclose($socket);
    echo "<p style='color: green; font-weight: bold;'>Соединение установлено успешно!</p>";
    echo "<p>Проверьте почту $to для получения тестового письма.</p>";

} catch (Exception $e) {
    echo "<p style='color: red;'>Ошибка: " . $e->getMessage() . "</p>";
    if (isset($socket) && is_resource($socket)) {
        fclose($socket);
    }
}

echo "</div>";
echo "</div>"; 