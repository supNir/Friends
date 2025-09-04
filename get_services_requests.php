<?php
require 'db.php'; // Подключение к базе данных

header('Content-Type: application/json');

// Запрос на получение заявок на услуги с информацией о пользователе и услуге
$sql = "SELECT 
            r.id,
            r.user_id,
            r.service_id,
            s.title AS service_title,
            r.appointment_date,
            r.request_date,
            r.status,
            r.status_updated_at,
            u.name AS user_name,
            u.email AS user_email
        FROM service_requests r
        JOIN users u ON r.user_id = u.id
        JOIN services s ON r.service_id = s.id
        ORDER BY r.request_date DESC";

try {
    $stmt = $pdo->query($sql);
    $requests = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(['success' => true, 'requests' => $requests]);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => 'Ошибка выполнения запроса: ' . $e->getMessage()]);
}

?>