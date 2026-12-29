<?php
header('Content-Type: application/json; charset=utf-8');
session_start();

require_once __DIR__ . '/db.php';

$input = json_decode(file_get_contents('php://input'), true);
$message = trim($input['message'] ?? '');
if (!$message) {
    echo json_encode(['success' => false, 'message' => 'Mesaj zorunlu']);
    exit;
}

try {
   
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

    $user_id = isset($_SESSION['user_id']) ? (int)$_SESSION['user_id'] : null;
    $email = null;
    if ($user_id) {
        $s = $pdo->prepare('SELECT email FROM users WHERE id = ? LIMIT 1');
        $s->execute([$user_id]);
        $r = $s->fetch(PDO::FETCH_ASSOC);
        if ($r) $email = $r['email'];
    }

    $ins = $pdo->prepare('INSERT INTO feedbacks (user_id, email, message) VALUES (?, ?, ?)');
    $ins->execute([$user_id, $email, $message]);
    echo json_encode(['success' => true, 'id' => (int)$pdo->lastInsertId()]);
    exit;
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Sunucu hatası']);
    exit;
}
