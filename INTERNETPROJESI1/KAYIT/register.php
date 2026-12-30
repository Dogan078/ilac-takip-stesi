<?php
header('Content-Type: application/json; charset=utf-8');


session_start();

try {
    require_once __DIR__ .'/../api/db.php';
    require_once __DIR__ . '/../api/record_kvkk_consent.php';
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Veritabanı bağlantısı kurulamadı.']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
if (!$input) {
    echo json_encode(['success' => false, 'message' => 'Geçersiz istek.']);
    exit;
}

if (($input['kvkkAccepted'] ?? false) !== true) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Kayıt olmak için KVKK metnini onaylamanız gerekir.']);
    exit;
}

$firstname = trim($input['firstname'] ?? '');
$lastname = trim($input['lastname'] ?? '');
$email = trim($input['email'] ?? '');
$password = $input['password'] ?? '';

// Basit sunucu tarafı doğrulamaları
if (strlen($firstname) < 2 || strlen($lastname) < 2) {
    echo json_encode(['success' => false, 'message' => 'Ad ve soyad en az 2 karakter olmalı.']);
    exit;
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Geçerli bir e-posta girin.']);
    exit;
}
if (strlen($password) < 8) {
    echo json_encode(['success' => false, 'message' => 'Şifre en az 8 karakter olmalı.']);
    exit;
}

try {
    ensureKvkkConsentTable($pdo);

    // E-posta zaten var mı kontrol et
    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        echo json_encode(['success' => false, 'message' => 'Bu e-posta zaten kayıtlı.']);
        exit;
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $insert = $pdo->prepare('INSERT INTO users (firstname, lastname, email, password) VALUES (?, ?, ?, ?)');
    $pdo->beginTransaction();
    $insert->execute([$firstname, $lastname, $email, $hash]);
    $userId = (int)$pdo->lastInsertId();
    recordKvkkConsent($pdo, $userId);
    $pdo->commit();

    // Oturuma user id yaz
    try {
        $_SESSION['user_id'] = $userId;
    } catch (Exception $e) { /* sess. yazılamazsa yoksay */ }

    echo json_encode(['success' => true, 'message' => 'Kayıt başarılı.']);
    exit;
} catch (Exception $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    error_log('Registration error: ' . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'Sunucu hatası.']);
    exit;
}
