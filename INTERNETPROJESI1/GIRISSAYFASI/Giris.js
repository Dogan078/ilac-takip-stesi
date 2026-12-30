function register() {
    // HTML'de kullandığın dosya yolu "../KAYIT/KAYIT.html" ise ona göre 
    window.location.href = "../INTERNETPROJESI1/KAYIT/KAYIT.html";
}

function togglePassword() {
    const passwordInput = document.getElementById('password');
    const toggleBtn = document.querySelector('.toggle-password');
    if (!passwordInput || !toggleBtn) return;
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleBtn.textContent = 'Gizle';
    } else {
        passwordInput.type = 'password';
        toggleBtn.textContent = 'Göster';
    }
}

document.addEventListener("DOMContentLoaded", function() {
    const form = document.querySelector('.giris-form');
    const emailError = document.getElementById('email-error'); // tüm hatalar burada gösterilecek
    const emailInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const kvkkConsent = document.getElementById('kvkk-consent');

    // Odaklandığında hata mesajını gizle (kendi hata kutun haricinde hiçbir mesaj yok)
    if (emailInput) {
        emailInput.addEventListener('focus', function() {
            emailError.style.display = "none";
            emailError.textContent = "";
        });
    }
    if (passwordInput) {
        passwordInput.addEventListener('focus', function() {
            emailError.style.display = "none";
            emailError.textContent = "";
        });
    }

    if (!form) return;

    form.addEventListener('submit', function(e) {
        if (!kvkkConsent || !kvkkConsent.checked) {
            e.preventDefault();
            emailError.textContent = "Giriş yapmak için KVKK metnini onaylamanız gerekir.";
            emailError.style.display = 'block';
            return;
        }

        const emailValue = emailInput ? emailInput.value.trim() : "";
        const passwordValue = passwordInput ? passwordInput.value : "";

        // '@' kontrolü (sadece 1 adet olmalı)
        const atCount = (emailValue.match(/@/g) || []).length;

        // Gmail için: local part 6-40 karakter, yalnızca İngilizce harf/rakam ve . _ % + - izinli, sonunda @gmail.com
        const gmailRegex = /^[A-Za-z0-9._%+\-]{6,40}@gmail\.com$/;

        // Şifre için: yalnızca ingilizce harf ve rakam, 8-80 karakter arası (Türkçe ve özel karakterler yasak)
        const passwordRegex = /^[A-Za-z0-9]{8,100}$/;

        // Email doğrulama
        if (atCount !== 1 || !gmailRegex.test(emailValue)) {
            e.preventDefault();
            emailError.textContent = "Hatalı mail! Geçerli bir Gmail adresi giriniz.";
            emailError.style.display = "block";
            return;
        }

        // Şifre doğrulama
        if (!passwordRegex.test(passwordValue)) {
            e.preventDefault();
            emailError.textContent = "Hatalı mail! Geçerli bir Gmail adresi giriniz.";
            emailError.style.display = "block";
            return;
        }

        // Sunucuya POST yaparak giriş doğrulaması yap
        e.preventDefault();
        const payload = { email: emailValue, password: passwordValue, kvkkAccepted: kvkkConsent.checked };
            fetch('/ORHAN/INTERNETPROJESI1/GIRISSAYFASI/login.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify(payload)
            })
            .then(async res => {
                const text = await res.text();
                let data;
                try {
                    data = JSON.parse(text);
                } catch (e) {
                    throw new Error('Sunucu JSON dönmedi: ' + text);
                }
                if (data.success) {
                    window.location.href = "http://localhost/ORHAN/INTERNETPROJESI1/ANA%20SAYFA/main.html";
                } else {
                    emailError.textContent = data.message || 'E-posta veya parola hatalı.';
                    emailError.style.display = 'block';
                }
            })
            .catch(err => {
                console.error('Login error:', err);
                emailError.textContent = 'Sunucuya bağlanılamadı: ' + err.message;
                emailError.style.display = 'block';
            });
    });
});
