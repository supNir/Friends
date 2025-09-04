<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Credentials: true');

require_once 'db.php'; // подключение к базе данных

if (!isset($_GET['user_id'])) {
    echo json_encode(['success' => false, 'error' => 'Не передан user_id']);
    exit;
}

$user_id = intval($_GET['user_id']);

// Получаем заявки пользователя с названием животного
$sql = "
    SELECT 
        pa.id,
        p.name AS pet_name,
        pa.created_at,
        pa.status
    FROM pet_applications pa
    JOIN pets p ON pa.pet_id = p.id
    WHERE pa.user_id = ?
    ORDER BY pa.created_at DESC
";

$stmt = $pdo->prepare($sql);
$stmt->execute([$user_id]);
$applications = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode([
    'success' => true,
    'data' => $applications
]);
