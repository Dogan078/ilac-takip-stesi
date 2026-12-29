<?php
header('Content-Type: application/json; charset=utf-8');
session_start();
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Yetkisiz. Lütfen giriş yapın.']);
    exit;
}
require_once __DIR__ . '/db.php';// Veritabanı bağlantısı için db.php dosyasını dahil et


// İstek verilerini al
$input = json_decode(file_get_contents('php://input'), true);
if (!$input) {
    echo json_encode(['success' => false, 'message' => 'Geçersiz istek.']);
    exit;
}

$name = trim($input['name'] ?? '');
$dose = trim($input['dose'] ?? '');
$schedule = $input['schedule'] ?? null;

if (empty($name) || !$schedule || !is_array($schedule)) {
    echo json_encode(['success' => false, 'message' => 'Eksik veriler.']);
    exit;
}

try {
    $stmt = $pdo->prepare('INSERT INTO medications (user_id, name, dose, schedule_json) VALUES (?, ?, ?, ?)');
    $schedule_json = json_encode($schedule, JSON_UNESCAPED_UNICODE);
    $stmt->execute([$_SESSION['user_id'], $name, $dose, $schedule_json]);
    $id = $pdo->lastInsertId();
    echo json_encode(['success' => true, 'medication' => [
        'id' => (int)$id,
        'name' => $name,
        'dose' => $dose,
        'schedule' => $schedule
    ]]);
    exit;
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Sunucu hatası.']);
    exit;
}
