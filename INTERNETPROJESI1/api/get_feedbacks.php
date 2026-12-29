<?php
header('Content-Type: application/json; charset=utf-8');
session_start();
require_once __DIR__ . '/db.php';

try {
    // tablo yoksa oluştur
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

    $stmt = $pdo->prepare('SELECT id, user_id, email, message, admin_reply, admin_reply_at, created_at FROM feedbacks ORDER BY created_at DESC');
    $stmt->execute();
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(['success' => true, 'feedbacks' => $rows]);
    exit;
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Sunucu hatası']);
    exit;
}
