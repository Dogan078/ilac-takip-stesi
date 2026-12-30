<?php
header('Content-Type: application/json; charset=utf-8');

try {
    require_once __DIR__ . '/../api/db.php';
    require_once __DIR__ . '/../api/record_kvkk_consent.php';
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

if (($input['kvkkAccepted'] ?? false) !== true) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Giriş yapmak için KVKK metnini onaylamanız gerekir.']);
    exit;
}

$email = trim($input['email'] ?? '');// E-posta adresi
$password = $input['password'] ?? '';

// Giriş verilerini doğrula
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 1) { 
    echo json_encode(['success' => false, 'message' => 'E-posta veya şifre geçersiz.']);
    exit;
}

$clientIp = $_SERVER['REMOTE_ADDR'] ?? '';
if (!filter_var($clientIp, FILTER_VALIDATE_IP)) {
    error_log('Login request received without a valid client IP.');
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Sunucu hatası.']);
    exit;
}

$emailRateKey = hash('sha256', "email\0" . $clientIp . "\0" . strtolower($email));
$ipRateKey = hash('sha256', "ip\0" . $clientIp);

try {
    $pdo->exec("CREATE TABLE IF NOT EXISTS login_rate_limits (
        rate_key CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
        window_start DATETIME NOT NULL,
        attempts INT UNSIGNED NOT NULL,
        PRIMARY KEY (rate_key),
        KEY window_start_idx (window_start)
    ) ENGINE=InnoDB DEFAULT CHARSET=ascii;");

    $pdo->exec('DELETE FROM login_rate_limits WHERE window_start < DATE_SUB(NOW(), INTERVAL 5 MINUTE)');
    $rateLimitStmt = $pdo->prepare(
        'INSERT INTO login_rate_limits (rate_key, window_start, attempts) VALUES (?, NOW(), 1)
         ON DUPLICATE KEY UPDATE
         attempts = IF(window_start < DATE_SUB(NOW(), INTERVAL 5 MINUTE), 1, attempts + 1),
         window_start = IF(window_start < DATE_SUB(NOW(), INTERVAL 5 MINUTE), NOW(), window_start)'
    );
    $rateLimitStmt->execute([$emailRateKey]);
    $rateLimitStmt->execute([$ipRateKey]);

    $rateLimitStmt = $pdo->prepare(
        'SELECT rate_key, attempts FROM login_rate_limits
         WHERE rate_key IN (?, ?) AND window_start >= DATE_SUB(NOW(), INTERVAL 5 MINUTE)'
    );
    $rateLimitStmt->execute([$emailRateKey, $ipRateKey]);
    $rateLimits = [];
    foreach ($rateLimitStmt->fetchAll() as $rateLimit) {
        $rateLimits[$rateLimit['rate_key']] = (int)$rateLimit['attempts'];
    }

    if (($rateLimits[$emailRateKey] ?? 0) > 5 || ($rateLimits[$ipRateKey] ?? 0) > 30) {
        http_response_code(429);
        echo json_encode(['success' => false, 'message' => 'Çok fazla giriş denemesi. Lütfen 5 dakika sonra tekrar deneyin.']);
        exit;
    }

    // Kullanıcıyı veritabanında ara
    $stmt = $pdo->prepare('SELECT id, password FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $user = $stmt->fetch();
    if (!$user || !password_verify($password, $user['password'])) {
        echo json_encode(['success' => false, 'message' => 'E-posta veya parola hatalı.']);
        exit;
    }

    ensureKvkkConsentTable($pdo);
    recordKvkkConsent($pdo, (int)$user['id']);

    $clearRateLimitStmt = $pdo->prepare('DELETE FROM login_rate_limits WHERE rate_key = ?');
    $clearRateLimitStmt->execute([$emailRateKey]);
    if (!session_regenerate_id(true)) {
        throw new RuntimeException('Failed to regenerate session ID after login.');
    }
    $_SESSION['user_id'] = (int)$user['id'];
    echo json_encode(['success' => true, 'message' => 'Giriş başarılı.']);
    exit;
    // Hata durumunda genel bir hata mesajı döndür
} catch (Exception $e) {
    error_log('Login error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Sunucu hatası.']);
    exit;
}
