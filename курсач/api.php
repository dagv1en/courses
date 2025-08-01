<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$db_host = 'localhost';
$db_user = 'root';
$db_pass = '';
$db_name = 'econom';

$db = new mysqli($db_host, $db_user, $db_pass, $db_name);

if ($db->connect_error) {
    die(json_encode(['error' => 'Ошибка подключения к БД: ' . $db->connect_error]));
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $result = $db->query("SELECT * FROM spendings");
    $spendings = [];
    while ($row = $result->fetch_assoc()) {
        $spendings[] = $row;
    }
    echo json_encode($spendings);
}
// Обработка POST-запросов
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $input = file_get_contents('php://input');
        $data = json_decode($input, true);
        
        // Валидация данных
        if (empty($data['name']) || !isset($data['value'])) {
            throw new Exception('Некорректные данные');
        }

        $stmt = $db->prepare("INSERT INTO spendings (name, value) VALUES (?, ?)");
        $stmt->bind_param('sd', $data['name'], $data['value']);
        
        if (!$stmt->execute()) {
            throw new Exception('Ошибка выполнения запроса: ' . $stmt->error);
        }
        
        echo json_encode([
            'id' => $stmt->insert_id,
            'debug' => $data // Для отладки
        ]);

    } catch (Exception $e) {
        http_response_code(400);
        die(json_encode([
            'error' => $e->getMessage(),
            'received_data' => $input
        ]));
    }
}
if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $id = $_GET['id'];
    $stmt = $db->prepare("DELETE FROM spendings WHERE id = ?");
    $stmt->bind_param('i', $id);
    $stmt->execute();
    echo json_encode(['success' => true]);
}