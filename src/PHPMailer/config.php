<?php
// SMTP Configuration
define('SMTP_HOST', 'smtp.mail.ru');
define('SMTP_PORT', 587);
define('SMTP_USERNAME', 'priyut.druzya@mail.ru'); // Замените на ваш email
define('SMTP_PASSWORD', 'a0Dp6W9NGTHLzFG2V7Uj'); // Замените на ваш пароль приложения
define('SMTP_FROM_EMAIL', 'priyut.druzya@mail.ru'); // Замените на ваш email
define('SMTP_FROM_NAME', 'Приют животных');
define('SMTP_SECURE', 'tls'); // Используем TLS для безопасности
define('SMTP_AUTH', true); // Включаем аутентификацию

// Email Templates
define('EMAIL_TEMPLATE_HEADER', '
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #4F46E5; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9fafb; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Приют животных</h1>
        </div>
        <div class="content">
');

define('EMAIL_TEMPLATE_FOOTER', '
        </div>
        <div class="footer">
            <p>Это автоматическое сообщение, пожалуйста, не отвечайте на него.</p>
        </div>
    </div>
</body>
</html>
'); 