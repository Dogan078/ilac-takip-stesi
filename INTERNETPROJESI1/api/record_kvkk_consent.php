<?php

const KVKK_NOTICE_VERSION = '2026-12-30';

function ensureKvkkConsentTable(PDO $pdo)
{
    $pdo->exec("CREATE TABLE IF NOT EXISTS user_kvkk_consents (
        user_id INT UNSIGNED NOT NULL,
        notice_version VARCHAR(32) NOT NULL,
        accepted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (user_id),
        CONSTRAINT user_kvkk_consents_user_fk
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");
}

function recordKvkkConsent(PDO $pdo, $userId)
{
    ensureKvkkConsentTable($pdo);
    $stmt = $pdo->prepare(
        'INSERT INTO user_kvkk_consents (user_id, notice_version, accepted_at)
         VALUES (?, ?, CURRENT_TIMESTAMP)
         ON DUPLICATE KEY UPDATE
         notice_version = VALUES(notice_version),
         accepted_at = CURRENT_TIMESTAMP'
    );
    $stmt->execute([(int)$userId, KVKK_NOTICE_VERSION]);
}
