╔══════════════════════════════════════════════════════════════╗
║                    💊 İLAÇ TAKİP SİSTEMİ                    ║
║          İlaçlarınızı ve kullanım zamanlarınızı takip edin   ║
╚══════════════════════════════════════════════════════════════╝

PROJE HAKKINDA
İlaç Takip Sistemi; kullanıcıların ilaç bilgilerini ve kullanım saatlerini
düzenli şekilde takip edebilmesi için hazırlanmış web tabanlı bir projedir.

ÖNE ÇIKANLAR
• İlaç ekleme ve kayıtlı ilaçları görüntüleme
• İlaç adıyla arama ve ilaç kayıtlarını yönetme
• Kullanıcı hesabı ve yönetici geri bildirim özellikleri

ÖNEMLİ
Bu sistem ilaç önermez. İlaç kullanımıyla ilgili kararlar için doktorunuza danışın.

──────────────────────────────────────────────────────────────

PROJENİN ÇALIŞMASI İÇİN YAPILMASI GEREKENLER


Site açılması için XAMPP içinde Apache ve MySQL açık olması gerekiyor 
sonra ise Google arama çubuğuna localhost/phpmyadmin yazarak INTERNETPROJESI1 Adlı klasörde bulunan create_db.sql komudunu içeri aktarıp
 databaseyi oluşturun sonra ise ilactakip adlı veritabanına diğer sql dosyalarını içeri aktarın.
  Artık veri tabanı hazır.
Bundan sonra arama çubuğuna localhost/ORHAN/index.html yazarak sitemi hatasız kullanabilirsiniz.
 (sistem başka bilgisayarlarda sorunsuz test edilmiştir)

 
Admin sayfasını Açmak için Arama çubuğuna Admin sayfasının html yolunu tam yazmanız gerekmektedir.

⚠️ İnternette yayınlamak için admine özel giriş ve yetki vermeyi unutmayın.

⚠️ BU sayfa sadece bir proje olmakta olup, hiçbir şekilde doktorunuza danışmadan ilaç içmeyi önermez

⚠️ GITHUB’DA PAYLAŞIM HAKKINDA
Bu proje GitHub’da kaynak kod olarak paylaşılmaktadır; internette yayınlanmış bir hizmet değildir.
 api/db.php içindeki 127.0.0.1, root ve boş parola ayarları yerel XAMPP ortamı içindir.
 Projeyi çalıştırırken veritabanı ayarlarınızı kendi ortamınıza göre düzenleyin.
  Paylaşım öncesinde depoda gerçek parolalar, erişim anahtarları veya kişisel veriler bulunmadığını kontrol edin.

──────────────────────────────────────────────────────────────

AKIŞ DİYAGRAMI
Projenin bütün kod akışını gösteren diyagram:
AKIS_DIYAGRAMI.md