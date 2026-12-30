# İlaç Takip Sistemi - Bütün Kod Akış Diyagramı

Bu dosya projenin tarayıcı, JavaScript, PHP API, oturum ve MySQL katmanları arasındaki uçtan uca akışını gösterir.

## 1. Sistem Akışı

```mermaid
flowchart TD
    A["Tarayıcı"] --> B["index.html - Giriş Sayfası"]
    B --> C{"KVKK onayı var mı?"}
    C -- "Hayır" --> D["Giriş engellenir<br/>KVKK uyarısı gösterilir"]
    C -- "Evet" --> E["Giris.js<br/>E-posta ve şifre doğrulaması"]
    E --> F{"Bilgi biçimi geçerli mi?"}
    F -- "Hayır" --> G["Hata mesajı gösterilir"]
    F -- "Evet" --> H["POST login.php"]
    H --> I["api/db.php - PDO/MySQL bağlantısı"]
    I --> J{"Oturum / hız sınırı kontrolü"}
    J -- "Çok fazla deneme" --> K["429 - 5 dakika bekleme"]
    J -- "Geçerli" --> L{"Kullanıcı bulundu ve şifre doğru mu?"}
    L -- "Hayır" --> M["E-posta veya parola hatası"]
    L -- "Evet" --> N["KVKK kaydı yazılır"]
    N --> O["Session user_id atanır"]
    O --> P["Ana Sayfa - ANA SAYFA/Main.html"]

    B --> Q["Kayıt Ol"]
    Q --> R["KAYIT/KAYIT.html"]
    R --> S["KAYIT.js istemci doğrulaması"]
    S --> T["KVKK onayı kontrolü"]
    T -- "Onay yok" --> U["Kayıt engellenir"]
    T -- "Onay var" --> V["POST register.php"]
    V --> I
    I --> W{"E-posta zaten kayıtlı mı?"}
    W -- "Evet" --> X["Kayıtlı kullanıcı hatası"]
    W -- "Hayır" --> Y["Şifreyi password_hash ile şifrele"]
    Y --> Z["users tablosuna INSERT"]
    Z --> AA["user_kvkk_consents kaydı"]
    AA --> AB["Transaction commit"]
    AB --> AC["Giriş sayfasına yönlendirme"]

    P --> AD["Ana Sayfa Main.js"]
    AD --> AE["GET api/get_meds.php"]
    AE --> AF{"Session user_id var mı?"}
    AF -- "Hayır" --> AG["401 Yetkisiz"]
    AF -- "Evet" --> AH["Aktif ilaçları SELECT eder"]
    AH --> AI["İlaç kartları ve sayaçlar"]
    AI --> AJ["Çakışma kontrolü"]
    AJ --> AK["Doz geri sayım bildirimleri"]

    P --> AL["Yeni İlaç Ekle"]
    AL --> AM["İlaç adı, doz, frekans ve saatler"]
    AM --> AN{"Program, mevcut ilaç saatleriyle çakışıyor?"}
    AN -- "Evet" --> AO{"Kullanıcı devam etmek istiyor?"}
    AO -- "Hayır" --> AP["İşlem iptal edilir"]
    AO -- "Evet" --> AQ["POST api/add_med.php"]
    AN -- "Hayır" --> AQ
    AQ --> I
    I --> AR["medications tablosuna INSERT"]
    AR --> AI

    P --> AS["İlacı Ana Sayfadan Sil"]
    AS --> AT["POST api/delete_med.php<br/>permanent=false"]
    AT --> AU["medications.is_active=0"]
    AU --> AV["İlaç ana listeden kaldırılır"]
    AV --> AW["İLAÇLARIM/ilaclarim.html"]

    AW --> AX["İlaçlarım sayfası ilaclarim.js"]
    AX --> AY["GET api/get_meds.php?all=1"]
    AY --> AZ["Aktif ve pasif ilaçlar listelenir"]
    AZ --> BA{"Kullanıcı işlemi"}
    BA -- "Geri yükle" --> BB["POST api/restore_med.php"]
    BB --> BC["is_active=1"]
    BC --> P
    BA -- "Kalıcı sil" --> BD["POST api/delete_med.php<br/>permanent=true"]
    BD --> BE["medications kaydı DELETE"]
    BA -- "İsim ara" --> BF["İstemci tarafı filtreleme"]

    P --> BG["Geri Bildirim Gönder"]
    BG --> BH["Mesaj modalı"]
    BH --> BI["POST api/add_feedback.php"]
    BI --> BJ["feedbacks tablosuna INSERT"]
    BJ --> BK["Admin Geri Dönüş Bildirimi"]
    BK --> BL["GET api/get_admin_replies.php"]
    BL --> BM["Kullanıcıya ait admin yanıtları"]

    P --> BN["Hesaptan Çıkış"]
    BN --> BO{"Çıkış onayı?"}
    BO -- "Hayır" --> P
    BO -- "Evet" --> BP["Session kullanıcı oturumu temizlenir"]
    BP --> B

    P --> BQ["Hesabı Sil"]
    BQ --> BR["GET api/get_user.php"]
    BR --> BS["CSRF token üretilir"]
    BS --> BT["POST api/delete_account.php + X-CSRF-Token"]
    BT --> BU{"CSRF ve oturum geçerli mi?"}
    BU -- "Hayır" --> BV["403 veya 401"]
    BU -- "Evet" --> BW["feedbacks ve users kayıtları transaction ile silinir"]
    BW --> BX["Session sıfırlanır"]
    BX --> B

    BY["Admin/Adminsyf.html"] --> BZ["Admin kullanıcı/yeni bildirim ekranı"]
    BZ --> CA["GET api/get_users.php"]
    CA --> CB["users tablosu listelenir"]
    CB --> CC{"Admin işlemi"}
    CC -- "Güncelle" --> CD["POST api/update_user.php"]
    CD --> CE["users bilgileri UPDATE"]
    CC -- "Sil" --> CF["POST api/delete_user.php"]
    CF --> CG["users kaydı DELETE"]

    BZ --> CH["GET api/get_feedbacks.php"]
    CH --> CI["feedbacks tablosu listelenir"]
    CI --> CJ["Geri bildirime tıkla"]
    CJ --> CK["POST api/add_admin_reply.php"]
    CK --> CL["feedbacks.admin_reply ve tarih UPDATE"]
    CL --> BM
```

## 2. Veritabanı İlişkileri

```mermaid
erDiagram
    USERS ||--o{ MEDICATIONS : "kullanıcının ilaçları"
    USERS ||--o| USER_KVKK_CONSENTS : "KVKK onayı"
    USERS ||--o{ FEEDBACKS : "kullanıcının geri bildirimleri"
    USERS {
        INT id PK
        VARCHAR firstname
        VARCHAR lastname
        VARCHAR email UK
        VARCHAR password
        TIMESTAMP created_at
    }
    MEDICATIONS {
        INT id PK
        INT user_id FK
        VARCHAR name
        VARCHAR dose
        TEXT schedule_json
        TINYINT is_active
        TIMESTAMP created_at
    }
    USER_KVKK_CONSENTS {
        INT user_id PK_FK
        VARCHAR notice_version
        TIMESTAMP accepted_at
    }
    FEEDBACKS {
        INT id PK
        INT user_id FK
        VARCHAR email
        TEXT message
        TEXT admin_reply
        TIMESTAMP admin_reply_at
        TIMESTAMP created_at
    }
    LOGIN_RATE_LIMITS {
        CHAR rate_key PK
        DATETIME window_start
        INT attempts
    }
```

## 3. Katman ve Dosya Haritası

| Katman | Dosyalar | Görev |
|---|---|---|
| Giriş ve kayıt arayüzü | `index.html`, `GIRISSAYFASI/Giris.js`, `KAYIT/KAYIT.html`, `KAYIT/KAYIT.js` | Formlar, istemci doğrulaması, KVKK onayı |
| Kullanıcı oturumu | `GIRISSAYFASI/login.php`, `KAYIT/register.php` | Kayıt, giriş, parola doğrulama, oturum yönetimi |
| Ana uygulama | `ANA SAYFA/Main.html`, `ANA SAYFA/Main.js`, `İLAÇLARIM/ilaclarim.html`, `İLAÇLARIM/ilaclarim.js` | İlaçları yönetme, sayaçlar, bildirimler, geri bildirimler |
| Yönetici arayüzü | `Admin/Adminsyf.html`, `Admin/Adminsyf.js` | Kullanıcıları ve geri bildirimleri yönetme |
| PHP API katmanı | `api/*.php` | Oturum kontrolü, JSON API, PDO işlemleri |
| Veri tabanı | `create_db.sql`, `update_medications_table.sql`, `api/db.php` | Veritabanı tabloları ve bağlantı |
| KVKK / çerez | `KVKK.html`, `kvkk.js`, `Cerez-P/Cerez.html` | Açık rıza metni ve çerez bilgilendirmesi |

## 4. Ana Oturum Akışı

1. Kullanıcı giriş sayfasına gelir.
2. KVKK onayı ve istemci doğrulamaları tamamlanır.
3. PHP oturumu başlatılır ve giriş denemeleri hız sınırıyla korunur.
4. Parola `password_verify` ile doğrulanır.
5. Başarılı girişte oturum kimliği yenilenir ve `$_SESSION['user_id']` atanır.
6. Kullanıcı işlemlerinin tamamı bu oturum kimliği ile veri sahibini belirler.
7. Oturum yoksa ilaç, hesap ve diğer kişisel API uçları `401` döner.
