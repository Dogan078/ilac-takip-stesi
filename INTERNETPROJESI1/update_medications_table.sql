-- Mevcut medications tablosuna is_active kolonu ekle
USE `ilactakip`;

ALTER TABLE `medications` 
ADD COLUMN `is_active` TINYINT(1) NOT NULL DEFAULT 1 AFTER `schedule_json`;

-- Mevcut tüm kayıtları aktif olarak işaretle
UPDATE `medications` SET `is_active` = 1;
