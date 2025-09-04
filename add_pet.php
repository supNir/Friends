<?php

// Устанавливаем заголовки
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Обработка OPTIONS-запроса
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Логируем начало выполнения
error_log("Starting add_pet.php");

// Подключаем БД
try {
    require 'db.php';
    if (!isset($pdo) || $pdo === null) {
        throw new Exception("Database connection not established in db.php");
    }
} catch (Exception $e) {
    error_log("DB inclusion or connection failed: " . $e->getMessage());
    echo json_encode(['success' => false, 'error' => 'Ошибка подключения к базе данных: ' . $e->getMessage()]);
    exit;
}

// Получаем данные
$name = $_POST['name'] ?? '';
$breed = $_POST['breed'] ?? '';
$age = (int)($_POST['age'] ?? 0);
$gender = $_POST['gender'] ?? 'male';
$type = $_POST['type'] ?? 'cat';
$description = $_POST['description'] ?? '';
$status = $_POST['status'] ?? 'available';
$vaccinated = (int) ($_POST['vaccinated'] ?? 0);
$sterilized = (int) ($_POST['sterilized'] ?? 0);
$healthy = (int) ($_POST['healthy'] ?? 0);

error_log("Received data: name=$name, breed=$breed, age=$age, vaccinated=$vaccinated, sterilized=$sterilized, healthy=$healthy");


error_log("Received data: name=$name, breed=$breed, age=$age");

// Вставка питомца в базу данных
try {
    $stmt = $pdo->prepare("INSERT INTO pets (name, breed, age, gender, type, description, status, vaccinated, sterilized, healthy) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
    if (!$stmt) {
        error_log("Prepare failed: " . print_r($pdo->errorInfo(), true));
        echo json_encode(['success' => false, 'error' => 'Ошибка подготовки запроса: ' . $pdo->errorInfo()[2]]);
        exit;
    }
    $stmt->bindParam(1, $name, PDO::PARAM_STR);
    $stmt->bindParam(2, $breed, PDO::PARAM_STR);
    $stmt->bindParam(3, $age, PDO::PARAM_INT);
    $stmt->bindParam(4, $gender, PDO::PARAM_STR);
    $stmt->bindParam(5, $type, PDO::PARAM_STR);
    $stmt->bindParam(6, $description, PDO::PARAM_STR);
    $stmt->bindParam(7, $status, PDO::PARAM_STR);
    $stmt->bindParam(8, $vaccinated, PDO::PARAM_INT);
    $stmt->bindParam(9, $sterilized, PDO::PARAM_INT);
    $stmt->bindParam(10, $healthy, PDO::PARAM_INT);

    if (!$stmt->execute()) {
        error_log("Execute failed: " . print_r($stmt->errorInfo(), true));
        echo json_encode(['success' => false, 'error' => 'Ошибка выполнения запроса: ' . $stmt->errorInfo()[2]]);
        exit;
    }
} catch (Exception $e) {
    error_log("SQL Insert error: " . $e->getMessage());
    echo json_encode(['success' => false, 'error' => 'Ошибка SQL-запроса: ' . $e->getMessage()]);
    exit;
}

$pet_id = $pdo->lastInsertId();
error_log("Pet inserted with ID: $pet_id");

// Обработка изображений
$uploadDir = 'E:' . DIRECTORY_SEPARATOR . 'OSPanel' . DIRECTORY_SEPARATOR . 'domains' . DIRECTORY_SEPARATOR . 'diplom-app' . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR . "pets" . DIRECTORY_SEPARATOR;
if (!file_exists($uploadDir)) {
    error_log("Upload directory does not exist: $uploadDir");
    if (!mkdir($uploadDir, 0777, true)) {
        error_log("Failed to create upload directory: $uploadDir");
        echo json_encode(['success' => false, 'error' => 'Не удалось создать папку uploads']);
        exit;
    }
}
if (!is_writable($uploadDir)) {
    error_log("Upload directory is not writable: $uploadDir");
    echo json_encode(['success' => false, 'error' => 'Папка uploads недоступна для записи']);
    exit;
}

// Дополнительная проверка прав
if (!is_dir($uploadDir) || !is_writable($uploadDir)) {
    error_log("Upload directory check failed: is_dir=" . is_dir($uploadDir) . ", is_writable=" . is_writable($uploadDir));
    echo json_encode(['success' => false, 'error' => 'Ошибка доступа к папке uploads']);
    exit;
}

$imagePaths = [];
$safeName = preg_replace('/[^A-Za-z0-9_-]/', '_', strtolower($name));

// Проверяем, загружены ли файлы
error_log("Received _FILES: " . print_r($_FILES, true));
if (!empty($_FILES['images']['name'])) {
    // Если загружен один файл, преобразуем его в массив для единообразной обработки
    if (!is_array($_FILES['images']['name'])) {
        error_log("Single file detected, converting to array");
        $_FILES['images'] = [
            'name' => [$_FILES['images']['name']],
            'type' => [$_FILES['images']['type']],
            'tmp_name' => [$_FILES['images']['tmp_name']],
            'error' => [$_FILES['images']['error']],
            'size' => [$_FILES['images']['size']],
        ];
    }

    // Теперь обрабатываем как массив
    $totalFiles = count($_FILES['images']['name']);
    error_log("Total files to process: $totalFiles");
    for ($index = 0; $index < $totalFiles; $index++) {
        error_log("Processing file $index: name=" . $_FILES['images']['name'][$index] . ", tmp_name=" . $_FILES['images']['tmp_name'][$index]);
        if ($_FILES['images']['error'][$index] === UPLOAD_ERR_OK) {
            // Проверяем, существует ли временный файл
            if (!file_exists($_FILES['images']['tmp_name'][$index])) {
                error_log("Temporary file does not exist: " . $_FILES['images']['tmp_name'][$index]);
                echo json_encode(['success' => false, 'error' => 'Временный файл не найден для index ' . $index]);
                exit;
            }
            if (!is_readable($_FILES['images']['tmp_name'][$index])) {
                error_log("Temporary file is not readable: " . $_FILES['images']['tmp_name'][$index]);
                echo json_encode(['success' => false, 'error' => 'Временный файл недоступен для чтения']);
                exit;
            }

            $ext = pathinfo($_FILES['images']['name'][$index], PATHINFO_EXTENSION);
            $uniqueName = "pet_{$pet_id}_{$safeName}_" . time() . "_{$index}.{$ext}";
            $destPath = $uploadDir . $uniqueName;

            error_log("Attempting to save file to: $destPath");
            // Проверяем, существует ли целевая директория и можем ли мы её записать
            if (!is_writable(dirname($destPath))) {
                error_log("Destination directory is not writable: " . dirname($destPath));
                echo json_encode(['success' => false, 'error' => 'Целевая директория недоступна для записи']);
                exit;
            }

            // Пробуем переместить файл
            if (move_uploaded_file($_FILES['images']['tmp_name'][$index], $destPath)) {
                // Проверяем, действительно ли файл был сохранён
                if (file_exists($destPath)) {
                    $imagePaths[] = 'uploads/pets/' . $uniqueName;
                    error_log("File saved successfully: $destPath");
                } else {
                    error_log("File reported as moved but does not exist at: $destPath");
                    echo json_encode(['success' => false, 'error' => 'Файл не был сохранён, хотя move_uploaded_file вернул успех']);
                    exit;
                }
            } else {
                $error = error_get_last();
                error_log("Failed to move file: " . $_FILES['images']['name'][$index] . " from " . $_FILES['images']['tmp_name'][$index] . " to $destPath. Error: " . print_r($error, true));
                echo json_encode(['success' => false, 'error' => 'Ошибка при перемещении файла: проверьте права доступа или путь']);
                exit;
            }
        } else {
            error_log("Upload error for file $index: " . $_FILES['images']['error'][$index]);
            echo json_encode(['success' => false, 'error' => 'Ошибка загрузки файла: ' . $_FILES['images']['error'][$index]]);
            exit;
        }
    }
} else {
    error_log("No files uploaded in _FILES: " . print_r($_FILES, true));
    // Если файлы не обязательны, можно продолжить без ошибки
}

$imageUrl = $imagePaths[0] ?? '';
$updateStmt = $pdo->prepare("UPDATE pets SET image_url = ? WHERE id = ?");
$updateStmt->execute([$imageUrl, $pet_id]);
foreach ($imagePaths as $path) {
    $stmt = $pdo->prepare("INSERT INTO pet_images (pet_id, image_url) VALUES (?, ?)");
    $stmt->bindParam(1, $pet_id, PDO::PARAM_INT);
    $stmt->bindParam(2, $path, PDO::PARAM_STR);
    if (!$stmt->execute()) {
        error_log("Failed to insert image: " . print_r($stmt->errorInfo(), true));
        echo json_encode(['success' => false, 'error' => 'Ошибка сохранения изображений']);
        exit;
    }
}

error_log("Sending success response with imagePaths: " . print_r($imagePaths, true));
echo json_encode(['success' => true, 'id' => $pet_id, 'image_url' => $imageUrl, 'image_paths' => $imagePaths]);
?>