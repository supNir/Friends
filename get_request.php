<?php
require 'db.php';
$requests = $pdo->query("SELECT r.*, p.name AS pet_name FROM requests r JOIN pets p ON r.pet_id = p.id")->fetchAll(PDO::FETCH_ASSOC);
echo json_encode(['requests' => $requests]);
?>
