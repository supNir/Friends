<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once 'src/PHPMailer/mail_helper.php';

// Тестовые данные
$testEmail = 'khloptsev.kolya@mail.ru';
$testPetName = 'Барсик';
$testCategory = 'Выгул собак';
$testDescription = 'Требуется помощь в выгуле собак по утрам в будние дни.';
$testContactInfo = 'Телефон: +7 (919) 015-24-11';

echo "<h2>Тестирование системы уведомлений</h2>";

// Тест 1: Уведомление о статусе заявки на усыновление
echo "<h3>Тест 1: Уведомление о статусе заявки на усыновление</h3>";
$template = getApplicationStatusEmailTemplate($testPetName, 'approved', 'Поздравляем! Ваша заявка одобрена.');
$result = sendEmail($testEmail, 'Статус заявки на усыновление', $template);
echo $result ? "✅ Уведомление отправлено" : "❌ Ошибка отправки";
echo "<hr>";

// Тест 2: Уведомление о статусе заявки волонтера
echo "<h3>Тест 2: Уведомление о статусе заявки волонтера</h3>";
$template = getVolunteerStatusEmailTemplate('approved', 'Добро пожаловать в команду волонтеров!');
$result = sendEmail($testEmail, 'Статус заявки волонтера', $template);
echo $result ? "✅ Уведомление отправлено" : "❌ Ошибка отправки";
echo "<hr>";

// Тест 3: Уведомление о новом запросе для волонтеров
echo "<h3>Тест 3: Уведомление о новом запросе для волонтеров</h3>";
$template = getVolunteerRequestEmailTemplate($testCategory, $testDescription, $testContactInfo);
$result = sendEmail($testEmail, 'Новый запрос для волонтеров', $template);
echo $result ? "✅ Уведомление отправлено" : "❌ Ошибка отправки";
echo "<hr>";

echo "<p>Проверьте почту $testEmail для получения тестовых уведомлений.</p>"; 