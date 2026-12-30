<?php
header('Content-Type: application/json; charset=utf-8');
session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Yalnızca POST isteği kabul edilir.']);
    exit;
}

if (empty($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Hesabı silmek için giriş yapmanız gerekir.']);
    exit;
}

$sessionToken = $_SESSION['csrf_token'] ?? '';
$requestToken = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
if ($sessionToken === '' || $requestToken === '' || !hash_equals($sessionToken, $requestToken)) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'İstek doğrulanamadı. Sayfayı yenileyip tekrar deneyin.']);
    exit;
}

require_once __DIR__ . '/db.php';
$userId = (int)$_SESSION['user_id'];

try {
    $pdo->beginTransaction();

    $feedbackTable = $pdo->query("SHOW TABLES LIKE 'feedbacks'")->fetchColumn();
    if ($feedbackTable !== false) {
        $deleteFeedback = $pdo->prepare('DELETE FROM feedbacks WHERE user_id = ?');
        $deleteFeedback->execute([$userId]);
    }

    $deleteUser = $pdo->prepare('DELETE FROM users WHERE id = ?');
    $deleteUser->execute([$userId]);
    if ($deleteUser->rowCount() !== 1) {
        $pdo->rollBack();
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Hesap bulunamadı.']);
        exit;
    }

    $pdo->commit();
    $_SESSION = [];
    session_destroy();

    echo json_encode(['success' => true, 'message' => 'Hesap ve bağlı kayıtlar silindi.']);
    exit;
} catch (Exception $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Account deletion error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Hesap silinirken sunucu hatası oluştu.']);
    exit;
}
