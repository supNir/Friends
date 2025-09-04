<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Настройки SMTP
$smtp_server = "ssl://smtp.mail.ru";
$smtp_port = 465;
$smtp_username = "priyut.druzya@mail.ru";
$smtp_password = "a0Dp6W9NGTHLzFG2V7Uj"; // Замените на реальный пароль

echo "<h2>Тест подключения к SMTP серверу</h2>";

// Проверяем подключение к серверу
$connection = @fsockopen($smtp_server, $smtp_port, $errno, $errstr, 30);

if (!$connection) {
    echo "<p style='color: red;'>❌ Не удалось подключиться к серверу SMTP</p>";
    echo "<p>Ошибка: $errstr ($errno)</p>";
} else {
    echo "<p style='color: green;'>✅ Успешное подключение к SMTP серверу</p>";
    
    // Читаем приветствие сервера
    $response = fgets($connection, 515);
    echo "<p>Ответ сервера: $response</p>";
    
    // Отправляем EHLO
    fputs($connection, "EHLO " . $_SERVER['SERVER_NAME'] . "\r\n");
    $response = fgets($connection, 515);
    echo "<p>Ответ на EHLO: $response</p>";
    
    // Пробуем авторизацию
    fputs($connection, "AUTH LOGIN\r\n");
    $response = fgets($connection, 515);
    echo "<p>Ответ на AUTH: $response</p>";
    
    // Отправляем логин
    fputs($connection, base64_encode($smtp_username) . "\r\n");
    $response = fgets($connection, 515);
    echo "<p>Ответ на логин: $response</p>";
    
    // Отправляем пароль
    fputs($connection, base64_encode($smtp_password) . "\r\n");
    $response = fgets($connection, 515);
    echo "<p>Ответ на пароль: $response</p>";
    
    // Закрываем соединение
    fputs($connection, "QUIT\r\n");
    fclose($connection);
}

// Выводим текущие настройки PHP
echo "<h2>Текущие настройки PHP:</h2>";
echo "<pre style='background: #f5f5f5; padding: 10px; border-radius: 5px;'>";
echo "PHP Version: " . phpversion() . "\n";
echo "allow_url_fopen: " . ini_get('allow_url_fopen') . "\n";
echo "default_socket_timeout: " . ini_get('default_socket_timeout') . "\n";
echo "openssl: " . (extension_loaded('openssl') ? 'Enabled' : 'Disabled') . "\n";
echo "</pre>"; 