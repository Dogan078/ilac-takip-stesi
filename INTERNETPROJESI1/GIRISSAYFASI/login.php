<?php
header('Content-Type: application/json; charset=utf-8');

try {
    require_once __DIR__ . '/../api/db.php';
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Veritabanı bağlantısı kurulamadı.']);
    exit;
}

session_start();// Oturumu başlat



// Giriş verilerini al
$input = json_decode(file_get_contents('php://input'), true);
if (!$input) {
    echo json_encode(['success' => false, 'message' => 'Geçersiz istek.']);
    exit;
}

$email = trim($input['email'] ?? '');// E-posta adresi
$password = $input['password'] ?? '';

// Giriş verilerini doğrula
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 1) { 
    echo json_encode(['success' => false, 'message' => 'E-posta veya şifre geçersiz.']);
    exit;
}

// Kullanıcıyı veritabanında ara
try {
    $stmt = $pdo->prepare('SELECT id, password FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $user = $stmt->fetch();
    if (!$user) {
        echo json_encode(['success' => false, 'message' => 'E-posta veya parola hatalı.']);
        exit;
    }

    if (password_verify($password, $user['password'])) {
        // Başarılı giriş. Session başlat ve kullanıcıyı sakla
        $_SESSION['user_id'] = (int)$user['id'];
        echo json_encode(['success' => true, 'message' => 'Giriş başarılı.']);
        exit;
    } else {
        echo json_encode(['success' => false, 'message' => 'E-posta veya parola hatalı.']);
        exit;
    }
    // Hata durumunda genel bir hata mesajı döndür
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Sunucu hatası.']);
    exit;
}
