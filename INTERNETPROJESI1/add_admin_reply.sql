-- admin cevap sütunu ekleniyor
ALTER TABLE feedbacks ADD COLUMN admin_reply TEXT NULL AFTER message; --Admin için cevap sütunu ekleniyor
ALTER TABLE feedbacks ADD COLUMN admin_reply_at TIMESTAMP NULL DEFAULT NULL AFTER admin_reply;
