<?php
header('Content-Type: application/json; charset=utf-8');
session_start();
require_once __DIR__ . '/db.php';

// Admin kontrolü - giriş yapmış herhangi bir kullanıcı admin olarak kabul edilir
// Daha güvenli yapmak isterseniz: belirli email veya role tablosu kullanabilirsiniz
if (!isset($_SESSION['user_id'])) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Yetkisiz erişim - Giriş yapmalısınız']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$feedback_id = isset($input['feedback_id']) ? (int)$input['feedback_id'] : 0;
$admin_reply = isset($input['admin_reply']) ? trim($input['admin_reply']) : '';

if (!$feedback_id || !$admin_reply) {
    echo json_encode(['success' => false, 'message' => 'Geçersiz veri']);
    exit;
}

try {
    // Tablo yoksa oluştur (güvenlik)
    $pdo->exec("CREATE TABLE IF NOT EXISTS feedbacks (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        user_id INT NULL,
        email VARCHAR(255) NULL,
        message TEXT NOT NULL,
        admin_reply TEXT NULL,
        admin_reply_at TIMESTAMP NULL DEFAULT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");

    $stmt = $pdo->prepare('UPDATE feedbacks SET admin_reply = ?, admin_reply_at = NOW() WHERE id = ?');
    $stmt->execute([$admin_reply, $feedback_id]);
    
    echo json_encode(['success' => true, 'message' => 'Yanıt başarıyla gönderildi']);
    exit;
} catch (Exception $e) {
    error_log('add_admin_reply.php: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Sunucu hatası']);
    exit;
}
?>
