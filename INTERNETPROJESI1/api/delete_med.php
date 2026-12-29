<?php
header('Content-Type: application/json; charset=utf-8');
session_start();
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Yetkisiz.']);
    exit;
}
require_once __DIR__ . '/db.php';

$input = json_decode(file_get_contents('php://input'), true);
$id = isset($input['id']) ? (int)$input['id'] : 0;
$permanent = isset($input['permanent']) ? (bool)$input['permanent'] : false;

if ($id <= 0) {
    echo json_encode(['success' => false, 'message' => 'Geçersiz id.']);
    exit;
}
try {
    if ($permanent) {
        // İlaçlarım sayfasından: Kalıcı silme (veri tabanından tamamen sil)
        $stmt = $pdo->prepare('DELETE FROM medications WHERE id = ? AND user_id = ?');
        $stmt->execute([$id, $_SESSION['user_id']]);
    } else {
        // Main.html'den: Sadece pasif yap (is_active = 0)
        $stmt = $pdo->prepare('UPDATE medications SET is_active = 0 WHERE id = ? AND user_id = ?');
        $stmt->execute([$id, $_SESSION['user_id']]);
    }
    
    if ($stmt->rowCount() > 0) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Bulunamadı veya yetkisiz.']);
    }
    exit;
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Sunucu hatası.']);
    exit;
}
