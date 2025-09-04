<?php
require 'db.php'; // подключение к БД

header('Content-Type: application/json');

// Запрос на получение заявок с именами пользователей и питомцев
$sql = "SELECT 
            pa.id,
            pa.status,
            pa.user_id,
            pa.pet_id,
            pa.reason,
            pa.conditions,
            u.name AS user_name,
            u.email AS user_email,
            p.name AS pet_name
        FROM pet_applications pa
        JOIN users u ON pa.user_id = u.id
        JOIN pets p ON pa.pet_id = p.id
        ORDER BY pa.id DESC";

$stmt = $pdo->query($sql);
$applications = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode(['applications' => $applications]);
?>
