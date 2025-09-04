<?php
header('Content-Type: application/json');
require_once 'db.php';

// Проверка на наличие обязательных данных
if (
    !isset($_POST['id'], $_POST['name'], $_POST['breed'], $_POST['age'], $_POST['gender'],
    $_POST['status'], $_POST['description'], $_POST['vaccinated'], $_POST['sterilized'], $_POST['healthy'])
) {
    echo json_encode(['success' => false, 'error' => 'Отсутствуют обязательные поля']);
    exit;
}

$id = intval($_POST['id']);
$name = trim($_POST['name']);
$breed = trim($_POST['breed']);
$age = intval($_POST['age']);
$gender = $_POST['gender'];
$status = $_POST['status'];
$description = trim($_POST['description']);
$vaccinated = $_POST['vaccinated'] === 'true' ? 1 : 0;
$sterilized = $_POST['sterilized'] === 'true' ? 1 : 0;
$healthy = $_POST['healthy'] === 'true' ? 1 : 0;

try {
    // Начинаем транзакцию
    $pdo->beginTransaction();

    // Обновляем основную информацию о питомце
    $stmt = $pdo->prepare("
        UPDATE pets SET
            name = :name,
            breed = :breed,
            age = :age,
            gender = :gender,
            status = :status,
            description = :description,
            vaccinated = :vaccinated,
            sterilized = :sterilized,
            healthy = :healthy
        WHERE id = :id
    ");

    $stmt->execute([
        ':name' => $name,
        ':breed' => $breed,
        ':age' => $age,
        ':gender' => $gender,
        ':status' => $status,
        ':description' => $description,
        ':vaccinated' => $vaccinated,
        ':sterilized' => $sterilized,
        ':healthy' => $healthy,
        ':id' => $id
    ]);

    // Обработка удаления изображений
    if (isset($_POST['deletedImages'])) {
        $deletedImages = json_decode($_POST['deletedImages'], true);
        if (is_array($deletedImages)) {
            foreach ($deletedImages as $imagePath) {
                // Удаляем запись из базы данных
                $stmt = $pdo->prepare("DELETE FROM pet_images WHERE pet_id = :pet_id AND image_url = :image_url");
                $stmt->execute([
                    ':pet_id' => $id,
                    ':image_url' => $imagePath
                ]);

                // Удаляем файл с сервера
                $fullPath = __DIR__ . '/' . $imagePath;
                if (file_exists($fullPath)) {
                    unlink($fullPath);
                }
            }
        }
    }

    // Обработка новых изображений
    if (isset($_FILES['images'])) {
        $uploadDir = 'uploads/pets/';
        if (!file_exists($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }

        foreach ($_FILES['images']['tmp_name'] as $key => $tmp_name) {
            if ($_FILES['images']['error'][$key] === UPLOAD_ERR_OK) {
                $fileName = uniqid('pet_' . $id . '_') . '_' . basename($_FILES['images']['name'][$key]);
                $uploadFile = $uploadDir . $fileName;

                if (move_uploaded_file($tmp_name, $uploadFile)) {
                    // Сохраняем путь к изображению в базе данных
                    $stmt = $pdo->prepare("INSERT INTO pet_images (pet_id, image_url) VALUES (:pet_id, :image_url)");
                    $stmt->execute([
                        ':pet_id' => $id,
                        ':image_url' => $uploadFile
                    ]);
                }
            }
        }
    }

    // Завершаем транзакцию
    $pdo->commit();

    echo json_encode(['success' => true, 'message' => 'Карточка животного обновлена']);
} catch (PDOException $e) {
    // Откатываем транзакцию в случае ошибки
    $pdo->rollBack();
    echo json_encode(['success' => false, 'error' => 'Ошибка БД: ' . $e->getMessage()]);
} catch (Exception $e) {
    // Откатываем транзакцию в случае ошибки
    $pdo->rollBack();
    echo json_encode(['success' => false, 'error' => 'Ошибка: ' . $e->getMessage()]);
}
?>