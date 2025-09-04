<?php
// Включаем логирование
ini_set('mail.log', __DIR__ . '/mail.log');
ini_set('mail.add_x_header', 'On');

// Тестовые данные
$to = "priyut.druzya@mail.ru";
$subject = "Тест логирования";
$message = "Это тестовое письмо для проверки логирования";

// Отправляем письмо
$headers = "From: " . SMTP_FROM_NAME . " <" . SMTP_FROM_EMAIL . ">\r\n";
$headers .= "X-Mailer: PHP/" . phpversion() . "\r\n";

$result = mail($to, $subject, $message, $headers);

// Выводим результат
echo "<h2>Результат отправки:</h2>";
if ($result) {
    echo "<p style='color: green;'>Письмо отправлено успешно</p>";
} else {
    echo "<p style='color: red;'>Ошибка отправки письма</p>";
}

// Проверяем лог
echo "<h2>Содержимое лога:</h2>";
if (file_exists(__DIR__ . '/mail.log')) {
    echo "<pre style='background: #f5f5f5; padding: 10px; border-radius: 5px;'>";
    echo htmlspecialchars(file_get_contents(__DIR__ . '/mail.log'));
    echo "</pre>";
} else {
    echo "<p style='color: orange;'>Файл лога не найден</p>";
}

// Выводим текущие настройки
echo "<h2>Текущие настройки mail:</h2>";
echo "<pre style='background: #f5f5f5; padding: 10px; border-radius: 5px;'>";
echo "mail.log: " . ini_get('mail.log') . "\n";
echo "mail.add_x_header: " . ini_get('mail.add_x_header') . "\n";
echo "SMTP: " . ini_get('SMTP') . "\n";
echo "smtp_port: " . ini_get('smtp_port') . "\n";
echo "sendmail_from: " . ini_get('sendmail_from') . "\n";
echo "</pre>"; 