<?php
header('Content-Type: application/json; charset=utf-8');
session_start();
require_once __DIR__ . '/db.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Giriş yapılmamış']);
    exit;
}

$user_id = (int)$_SESSION['user_id'];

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

    // Bu kullanıcıya ait ve admin yanıtı olan geri bildirimleri getir
    $stmt = $pdo->prepare('
        SELECT id, message, admin_reply, admin_reply_at, created_at 
        FROM feedbacks 
        WHERE user_id = ? AND admin_reply IS NOT NULL 
        ORDER BY admin_reply_at DESC
    ');
    $stmt->execute([$user_id]);
    $replies = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode(['success' => true, 'replies' => $replies]);
    exit;
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Sunucu hatası']);
    exit;
}
?>
