<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

require 'db.php';

try {
    $sql = "SELECT * FROM news ORDER BY created_at DESC";
    $stmt = $pdo->prepare($sql);
    $stmt->execute();
    $news = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($news as &$item) {
        $item['id'] = (int)$item['id'];
    }

    $debug = [
        'sql' => $sql,
        'count' => count($news)
    ];

    echo json_encode([
        'success' => true,
        'data' => $news,
        'count' => count($news),
        'debug' => $debug
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Ошибка при получении данных: ' . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
?>