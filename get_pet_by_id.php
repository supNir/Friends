<?php
header('Content-Type: application/json');
require 'db.php';

if (!isset($_GET['id'])) {
    echo json_encode(['success' => false, 'error' => 'ID не указан']);
    exit;
}

$id = intval($_GET['id']);

// Получаем данные питомца
$stmt = $pdo->prepare("SELECT * FROM pets WHERE id = ?");
$stmt->execute([$id]);
$pet = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$pet) {
    echo json_encode(['success' => false, 'error' => 'Питомец не найден']);
    exit;
}

// Получаем все изображения этого питомца из таблицы pet_images
$stmtImages = $pdo->prepare("SELECT image_url FROM pet_images WHERE pet_id = ?");
$stmtImages->execute([$id]);
$images = $stmtImages->fetchAll(PDO::FETCH_COLUMN);

// Добавляем изображения в данные питомца
$pet['images'] = $images;

echo json_encode(['success' => true, 'data' => $pet]);
