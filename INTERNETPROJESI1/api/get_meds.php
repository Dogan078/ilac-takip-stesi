<?php
header('Content-Type: application/json; charset=utf-8');
session_start();
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Yetkisiz.']);
    exit;
}
require_once __DIR__ . '/db.php';
try {
    // URL parametresinden 'all' kontrolü: ?all=1 ise tüm ilaçları getir
    $showAll = isset($_GET['all']) && $_GET['all'] == '1';
    
    if ($showAll) {
        // Tüm ilaçları getir (İlaçlarım sayfası için)
        $stmt = $pdo->prepare('SELECT id, name, dose, schedule_json, is_active, created_at FROM medications WHERE user_id = ? ORDER BY id DESC');
    } else {
        // Sadece aktif ilaçları getir (Main.html için)
        $stmt = $pdo->prepare('SELECT id, name, dose, schedule_json, is_active, created_at FROM medications WHERE user_id = ? AND is_active = 1 ORDER BY id DESC');
    }
    
    $stmt->execute([$_SESSION['user_id']]);
    $rows = $stmt->fetchAll();
    $meds = array_map(function($r) {
        return [
            'id' => (int)$r['id'],
            'name' => $r['name'],
            'dose' => $r['dose'],
            'schedule' => json_decode($r['schedule_json'], true) ?: [],
            'is_active' => (int)$r['is_active'],
            'created_at' => $r['created_at']
        ];
    }, $rows);
    echo json_encode(['success' => true, 'medications' => $meds]);
    exit;
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Sunucu hatası.']);
    exit;
}
