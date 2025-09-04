<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'db.php'; 

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $petId = isset($_GET['pet_id']) ? intval($_GET['pet_id']) : 0;

    if ($petId <= 0) {
        echo json_encode(['success' => false, 'error' => 'Некорректный ID питомца']);
        exit;
    }

    // Получаем изображения питомца
    $sql = "SELECT image_url FROM pet_images WHERE pet_id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $petId);
    $stmt->execute();
    $result = $stmt->get_result();

    $images = [];
    while ($row = $result->fetch_assoc()) {
        $imagePath = $row['image_url'];

        // Преобразуем абсолютный путь к относительному URL
        $relativePath = str_replace("E:\\OSPanel\\domains\\diplom-app\\", "", $imagePath);
        $relativePath = str_replace("\\", "/", $relativePath);
        $url = "http://localhost/diplom-app/" . $relativePath;

        $images[] = $url;
    }

    echo json_encode(['success' => true, 'images' => $images]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid request method'
    ]);
}
