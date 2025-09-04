<?php
header('Access-Control-Allow-Origin: http://192.168.31.234:5173');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require 'db.php';
session_start();

try {
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Базовый SQL-запрос
    $sql = "SELECT p.*, GROUP_CONCAT(pi.image_url) as images 
            FROM pets p 
            LEFT JOIN pet_images pi ON p.id = pi.pet_id";

    $params = [];
    $conditions = [];

    // Добавляем условия фильтрации
    if (isset($_GET['type']) && $_GET['type']) {
        $conditions[] = "p.type = :type";
        $params[':type'] = $_GET['type'];
    }

    if (isset($_GET['status']) && $_GET['status']) {
        $conditions[] = "p.status = :status";
        $params[':status'] = $_GET['status'];
    }

    if (isset($_GET['gender']) && $_GET['gender']) {
        $conditions[] = "p.gender = :gender";
        $params[':gender'] = $_GET['gender'];
    }

    if (isset($_GET['age']) && $_GET['age']) {
        $conditions[] = "p.age <= :age";
        $params[':age'] = $_GET['age'];
    }

    // Добавляем поиск по имени и породе
    if (isset($_GET['search']) && $_GET['search']) {
        $search = '%' . $_GET['search'] . '%';
        $conditions[] = "(p.name LIKE :search OR p.breed LIKE :search OR p.description LIKE :search)";
        $params[':search'] = $search;
    }

    // Добавляем условия в запрос
    if (!empty($conditions)) {
        $sql .= " WHERE " . implode(" AND ", $conditions);
    }

    // Группируем и сортируем результаты
    $sql .= " GROUP BY p.id ORDER BY p.created_at DESC";

    // Выполняем запрос
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $pets = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Обрабатываем результаты
    foreach ($pets as &$pet) {
        $pet['images'] = $pet['images'] ? explode(',', $pet['images']) : [];
        // Преобразуем числовые значения
        $pet['age'] = (int)$pet['age'];
        $pet['id'] = (int)$pet['id'];
        
        // Добавляем полное имя типа животного
        $pet['type_name'] = $pet['type'] === 'cat' ? 'Кошка' : 'Собака';
        
        // Добавляем полное имя статуса
        $status_names = [
            'available' => 'Доступен',
            'reserved' => 'Зарезервирован',
            'adopted' => 'Пристроен'
        ];
        $pet['status_name'] = $status_names[$pet['status']] ?? $pet['status'];
    }

    echo json_encode([
        'success' => true,
        'data' => $pets
    ], JSON_UNESCAPED_UNICODE);

} catch (Exception $e) {
    error_log("Error in get_pets.php: " . $e->getMessage());
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
?>