<?php
require_once __DIR__ . '/PHPMailer.php';
require_once __DIR__ . '/SMTP.php';
require_once __DIR__ . '/Exception.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;
use PHPMailer\PHPMailer\Exception;

// Константы для шаблонов писем
define('EMAIL_TEMPLATE_STYLE', '
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #4F46E5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #fff; padding: 20px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px; }
        .status { padding: 10px; border-radius: 6px; margin: 10px 0; }
        .status-approved { background: #D1FAE5; color: #065F46; }
        .status-rejected { background: #FEE2E2; color: #991B1B; }
        .status-pending { background: #FEF3C7; color: #92400E; }
        .footer { text-align: center; margin-top: 20px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6B7280; }
    </style>
');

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

// Функция для отправки email
function sendEmail($to, $subject, $body) {
    // Настройки SMTP
    $smtpServer = 'ssl://smtp.mail.ru';
    $smtpPort = 465;
    $username = 'priyut.druzya@mail.ru';
    $password = 'a0Dp6W9NGTHLzFG2V7Uj';
    $from = 'priyut.druzya@mail.ru';
    
    try {
        // Создаем сокет
        $socket = fsockopen($smtpServer, $smtpPort, $errno, $errstr, 30);
        if (!$socket) {
            throw new Exception("Не удалось подключиться к серверу: $errstr ($errno)");
        }

        // Читаем приветствие сервера
        $response = readResponse($socket);
        if (substr($response, 0, 3) != '220') {
            throw new Exception("Ошибка приветствия сервера: $response");
        }

        // Отправляем EHLO
        $response = sendCommand($socket, "EHLO " . $_SERVER['SERVER_NAME']);
        if (substr($response, 0, 3) != '250') {
            throw new Exception("Ошибка EHLO: $response");
        }

        // Отправляем AUTH LOGIN
        $response = sendCommand($socket, "AUTH LOGIN");
        if (substr($response, 0, 3) != '334') {
            throw new Exception("Ошибка AUTH LOGIN: $response");
        }

        // Отправляем имя пользователя
        $response = sendCommand($socket, base64_encode($username));
        if (substr($response, 0, 3) != '334') {
            throw new Exception("Ошибка отправки имени пользователя: $response");
        }

        // Отправляем пароль
        $response = sendCommand($socket, base64_encode($password));
        if (substr($response, 0, 3) != '235') {
            throw new Exception("Ошибка аутентификации: $response");
        }

        // Отправляем MAIL FROM
        $response = sendCommand($socket, "MAIL FROM:<$from>");
        if (substr($response, 0, 3) != '250') {
            throw new Exception("Ошибка MAIL FROM: $response");
        }

        // Отправляем RCPT TO
        $response = sendCommand($socket, "RCPT TO:<$to>");
        if (substr($response, 0, 3) != '250') {
            throw new Exception("Ошибка RCPT TO: $response");
        }

        // Отправляем DATA
        $response = sendCommand($socket, "DATA");
        if (substr($response, 0, 3) != '354') {
            throw new Exception("Ошибка DATA: $response");
        }

        // Формируем заголовки письма
        $headers = "From: $from\r\n";
        $headers .= "To: $to\r\n";
        $headers .= "Subject: =?UTF-8?B?" . base64_encode($subject) . "?=\r\n";
        $headers .= "MIME-Version: 1.0\r\n";
        $headers .= "Content-Type: text/html; charset=UTF-8\r\n";
        $headers .= "Content-Transfer-Encoding: 8bit\r\n\r\n";

        // Отправляем письмо
        fputs($socket, $headers . $body . "\r\n.\r\n");
        $response = readResponse($socket);
        if (substr($response, 0, 3) != '250') {
            throw new Exception("Ошибка отправки письма: $response");
        }

        // Закрываем соединение
        $response = sendCommand($socket, "QUIT");
        fclose($socket);
        
        return true;
    } catch (Exception $e) {
        if (isset($socket) && is_resource($socket)) {
            fclose($socket);
        }
        error_log("Ошибка отправки письма: " . $e->getMessage());
        return false;
    }
}

// Функция для получения шаблона письма о статусе заявки
function getApplicationStatusEmailTemplate($petName, $status, $comment = '') {
    $statusText = '';
    $statusColor = '';
    $additionalInfo = '';

    switch ($status) {
        case 'approved':
            $statusText = 'одобрена';
            $statusColor = '#10B981'; // зеленый
            $additionalInfo = '
                <p style="margin: 20px 0; line-height: 1.6;">
                    Мы рады сообщить, что ваша заявка на пристройство питомца <strong>' . htmlspecialchars($petName) . '</strong> была одобрена! 
                    Это значит, что мы считаем вас подходящим хозяином для нашего питомца.
                </p>
                <p style="margin: 20px 0; line-height: 1.6;">
                    В ближайшее время мы свяжемся с вами для обсуждения дальнейших шагов и организации встречи с питомцем.
                    Пожалуйста, будьте готовы предоставить необходимые документы и обсудить условия содержания животного.
                </p>';
            break;
        case 'rejected':
            $statusText = 'отклонена';
            $statusColor = '#EF4444'; // красный
            $additionalInfo = '
                <p style="margin: 20px 0; line-height: 1.6;">
                    К сожалению, мы вынуждены сообщить, что ваша заявка на пристройство питомца <strong>' . htmlspecialchars($petName) . '</strong> была отклонена.
                    Это решение было принято после тщательного рассмотрения всех обстоятельств.
                </p>
                <p style="margin: 20px 0; line-height: 1.6;">
                    Мы ценим ваше желание помочь бездомному животному и приглашаем вас рассмотреть других питомцев из нашего приюта.
                    Возможно, среди них найдется тот, кто лучше подойдет под ваши условия и возможности.
                </p>';
            break;
        default:
            $statusText = 'в обработке';
            $statusColor = '#F59E0B'; // желтый
            $additionalInfo = '
                <p style="margin: 20px 0; line-height: 1.6;">
                    Спасибо за вашу заявку на пристройство питомца <strong>' . htmlspecialchars($petName) . '</strong>!
                    Мы получили вашу заявку и сейчас рассматриваем её.
                </p>
                <p style="margin: 20px 0; line-height: 1.6;">
                    Нам нужно некоторое время, чтобы тщательно изучить предоставленную информацию и принять взвешенное решение.
                    Мы свяжемся с вами, как только завершим рассмотрение заявки.
                </p>';
    }

    if ($comment) {
        $additionalInfo .= '
            <div style="margin: 20px 0; padding: 15px; background-color: #F3F4F6; border-radius: 8px;">
                <p style="margin: 0; line-height: 1.6; color: #4B5563;">
                    <strong>Комментарий от приюта:</strong><br>
                    ' . nl2br(htmlspecialchars($comment)) . '
                </p>
            </div>';
    }

    return '
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #ffffff; border-radius: 10px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #1F2937; margin: 0; font-size: 24px;">Приют "Друзья"</h1>
                <p style="color: #6B7280; margin: 10px 0 0 0;">Забота о животных - наша миссия</p>
            </div>
            
            <div style="background-color: ' . $statusColor . '; color: white; padding: 15px; border-radius: 8px; text-align: center; margin-bottom: 20px;">
                <h2 style="margin: 0; font-size: 20px;">Статус вашей заявки: ' . $statusText . '</h2>
            </div>

            ' . $additionalInfo . '

            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #E5E7EB; text-align: center; color: #6B7280; font-size: 14px;">
                <p style="margin: 0;">
                    С уважением,<br>
                    Команда приюта "Друзья"<br>
                    Телефон: +7 (919) 015-24-11<br>
                    Email: priyut.druzya@mail.ru
                </p>
            </div>
        </div>';
}

// Функция для получения шаблона письма о статусе заявки волонтера
function getVolunteerStatusEmailTemplate($status, $comment = '') {
    $statusText = '';
    $statusColor = '';
    $additionalInfo = '';

    switch ($status) {
        case 'approved':
            $statusText = 'принята';
            $statusColor = '#10B981'; // зеленый
            $additionalInfo = '
                <p style="margin: 20px 0; line-height: 1.6;">
                    Мы рады сообщить, что ваша заявка на волонтерство была принята! 
                    Спасибо за ваше желание помогать нашим подопечным.
                </p>
                <p style="margin: 20px 0; line-height: 1.6;">
                    В ближайшее время мы свяжемся с вами для обсуждения деталей сотрудничества и организации вашего первого визита в приют.
                    Будьте готовы обсудить удобное для вас время и виды помощи, которыми вы хотели бы заниматься.
                </p>';
            break;
        case 'rejected':
            $statusText = 'отклонена';
            $statusColor = '#EF4444'; // красный
            $additionalInfo = '
                <p style="margin: 20px 0; line-height: 1.6;">
                    К сожалению, мы вынуждены сообщить, что ваша заявка на волонтерство была отклонена.
                    Это решение было принято после тщательного рассмотрения всех обстоятельств.
                </p>
                <p style="margin: 20px 0; line-height: 1.6;">
                    Мы ценим ваше желание помогать нашим подопечным и приглашаем вас рассмотреть другие способы поддержки приюта.
                    Возможно, в будущем у нас появится возможность для сотрудничества.
                </p>';
            break;
        default:
            $statusText = 'в обработке';
            $statusColor = '#F59E0B'; // желтый
            $additionalInfo = '
                <p style="margin: 20px 0; line-height: 1.6;">
                    Спасибо за вашу заявку на волонтерство!
                    Мы получили вашу заявку и сейчас рассматриваем её.
                </p>
                <p style="margin: 20px 0; line-height: 1.6;">
                    Нам нужно некоторое время, чтобы тщательно изучить предоставленную информацию и принять взвешенное решение.
                    Мы свяжемся с вами, как только завершим рассмотрение заявки.
                </p>';
    }

    if ($comment) {
        $additionalInfo .= '
            <div style="margin: 20px 0; padding: 15px; background-color: #F3F4F6; border-radius: 8px;">
                <p style="margin: 0; line-height: 1.6; color: #4B5563;">
                    <strong>Комментарий от приюта:</strong><br>
                    ' . nl2br(htmlspecialchars($comment)) . '
                </p>
            </div>';
    }

    return '
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #ffffff; border-radius: 10px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="color: #1F2937; margin: 0; font-size: 24px;">Приют "Друзья"</h1>
                <p style="color: #6B7280; margin: 10px 0 0 0;">Забота о животных - наша миссия</p>
            </div>
            
            <div style="background-color: ' . $statusColor . '; color: white; padding: 15px; border-radius: 8px; text-align: center; margin-bottom: 20px;">
                <h2 style="margin: 0; font-size: 20px;">Статус вашей заявки на волонтерство: ' . $statusText . '</h2>
            </div>

            ' . $additionalInfo . '

            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #E5E7EB; text-align: center; color: #6B7280; font-size: 14px;">
                <p style="margin: 0;">
                    С уважением,<br>
                    Команда приюта "Друзья"<br>
                    Телефон: +7 (919) 015-24-11<br>
                    Email: priyut.druzya@mail.ru
                </p>
            </div>
        </div>';
}

// Функция для получения шаблона письма о новом запросе волонтерам
function getVolunteerRequestEmailTemplate($category, $description, $contactInfo) {
    return '
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        ' . EMAIL_TEMPLATE_STYLE . '
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Новый запрос для волонтеров</h1>
            </div>
            <div class="content">
                <p>Здравствуйте!</p>
                <p>Появился новый запрос для волонтеров в категории <strong>' . htmlspecialchars($category) . '</strong>.</p>
                <div class="status status-pending">
                    <strong>Описание:</strong><br>
                    ' . nl2br(htmlspecialchars($description)) . '
                </div>
                <p><strong>Контактная информация:</strong><br>' . nl2br(htmlspecialchars($contactInfo)) . '</p>
                <p>С уважением,<br>Команда приюта "Друзья"</p>
            </div>
            <div class="footer">
                <p>Это автоматическое сообщение, пожалуйста, не отвечайте на него.</p>
            </div>
        </div>
    </body>
    </html>';
}

// Функция для массовой отправки уведомлений волонтерам
function notifyVolunteers($volunteers, $category, $description, $contactInfo) {
    $template = getVolunteerRequestEmailTemplate($category, $description, $contactInfo);
    $success = true;
    
    foreach ($volunteers as $volunteer) {
        if (!sendEmail($volunteer['email'], 'Новый запрос для волонтеров', $template)) {
            $success = false;
            error_log("Не удалось отправить уведомление волонтеру: " . $volunteer['email']);
        }
    }
    
    return $success;
} 