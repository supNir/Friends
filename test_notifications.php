<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once 'src/PHPMailer/mail_helper.php';

// Тестовые данные
$testEmail = 'khloptsev.kolya@mail.ru';
$testPetName = 'Барсик';
$testServiceName = 'Выгул собак';
$testCategory = 'Выгул животных';
$testDescription = 'Требуется помощь в выгуле собак в будние дни с 9:00 до 11:00';
$testContactInfo = 'Телефон: +7 (999) 123-45-67';

// Тест 1: Уведомление о статусе заявки на усыновление
echo "<h2>Тест 1: Уведомление о статусе заявки на усыновление</h2>";
$subject = "Тест уведомления о статусе заявки";
$body = getApplicationStatusEmailTemplate($testPetName, 'approved', 'Поздравляем! Вы прошли проверку.');
$result = sendEmail($testEmail, $subject, $body);
echo "Результат отправки: " . ($result ? "Успешно" : "Ошибка") . "<br><br>";

// Тест 2: Уведомление о статусе заявки на услугу
echo "<h2>Тест 2: Уведомление о статусе заявки на услугу</h2>";
$subject = "Тест уведомления о статусе услуги";
$body = getRequestStatusEmailTemplate($testServiceName, 'in_progress', 'Мы начали обработку вашей заявки');
$result = sendEmail($testEmail, $subject, $body);
echo "Результат отправки: " . ($result ? "Успешно" : "Ошибка") . "<br><br>";

// Тест 3: Уведомление о статусе заявки на волонтерство
echo "<h2>Тест 3: Уведомление о статусе заявки на волонтерство</h2>";
$subject = "Тест уведомления о статусе волонтерства";
$body = getVolunteerStatusEmailTemplate('approved', 'Добро пожаловать в команду волонтеров!');
$result = sendEmail($testEmail, $subject, $body);
echo "Результат отправки: " . ($result ? "Успешно" : "Ошибка") . "<br><br>";

// Тест 4: Уведомление о новом обращении для волонтеров
echo "<h2>Тест 4: Уведомление о новом обращении для волонтеров</h2>";
$volunteerEmails = [$testEmail];
$result = notifyVolunteers($testCategory, $testDescription, $testContactInfo, $volunteerEmails);
echo "Результат отправки: " . ($result ? "Успешно" : "Ошибка") . "<br><br>";

echo "<p>Проверьте почту для получения тестовых уведомлений.</p>"; 