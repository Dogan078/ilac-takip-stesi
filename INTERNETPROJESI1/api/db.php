<?php
// api/db.php - ortak PDO bağlantısı
$dbHost = '127.0.0.1';
$dbName = 'ilactakip';
$dbUser = 'root';
$dbPass = '';

try {
    $pdo = new PDO("mysql:host=$dbHost;dbname=$dbName;charset=utf8mb4", $dbUser, $dbPass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
} catch (Exception $e) {
    // Hata detaylarını logla
    error_log('DB connection error: ' . $e->getMessage());
    // Exception'u yukarı fırlat, require eden dosya halletsin
    throw new Exception('Veritabanına bağlanılamadı.');
}
