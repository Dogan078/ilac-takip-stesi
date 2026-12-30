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
    const emailError = document.getElementById('email-error');
    const emailInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirm-password');
    const fullnameInput = document.getElementById('fullname');
    const fullname2Input = document.getElementById('fullname2');
    const kvkkConsent = document.getElementById('kvkk-consent');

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
        e.preventDefault();

        if (!kvkkConsent || !kvkkConsent.checked) {
            emailError.textContent = "Kayıt olmak için KVKK metnini onaylamanız gerekir.";
            emailError.style.display = "block";
            return;
        }
        
        const emailValue = emailInput ? emailInput.value.trim() : "";
        const passwordValue = passwordInput ? passwordInput.value : "";
        const fullnameValue = fullnameInput ? fullnameInput.value.trim() : "";
        const fullname2Value = fullname2Input ? fullname2Input.value.trim() : "";

        const atCount = (emailValue.match(/@/g) || []).length;
        const fullnameRegex = /^[A-Za-zğüşöçıİĞÜŞÖÇ\s]{2,50}$/;
        const fullname2Regex = /^[A-Za-zğüşöçıİĞÜŞÖÇ\s]{2,50}$/;
        const gmailRegex = /^[A-Za-z0-9._%+\-]{6,40}@gmail\.com$/;
        const passwordRegex = /^[A-Za-z0-9]{8,100}$/;

        if (!fullnameRegex.test(fullnameValue)) {
            emailError.textContent = "Adınız 2-50 karakter arasında olmalı.";
            emailError.style.display = "block";
            return;
        }
        if (!fullname2Regex.test(fullname2Value)) {
            emailError.textContent = "Soyadınız 2-50 karakter arasında olmalı.";
            emailError.style.display = "block";
            return;
        }

        if (atCount !== 1 || !gmailRegex.test(emailValue)) {
            emailError.textContent = "Hatalı mail! Lütfen kontrol edip tekrar deneyiniz.";
            emailError.style.display = "block";
            return;
        }

        if (!passwordRegex.test(passwordValue)) {
            emailError.textContent = "Şifre yalnızca harf ve rakamlardan oluşmalı, 8-100 karakter arası olmalı.";
            emailError.style.display = "block";
            return;
        }

        if (confirmPasswordInput && passwordValue !== confirmPasswordInput.value) {
            emailError.textContent = "Şifreler uyuşmuyor!";
            emailError.style.display = "block";
            return;
        }

        emailError.style.display = "none";
        emailError.textContent = "";

        const payload = {
            firstname: fullnameValue,
            lastname: fullname2Value,
            email: emailValue,
            password: passwordValue,
            kvkkAccepted: kvkkConsent.checked
        };

        fetch('/ORHAN/INTERNETPROJESI1/KAYIT/register.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify(payload)
        })
        .then(async res => {
            let data;
            try {
                data = await res.json();
            } catch (err) {
                throw new Error('Sunucu geçerli bir yanıt vermedi.');
            }
            if (!res.ok && data.success !== false) {
                throw new Error(data.message || 'Kayıt sırasında hata oluştu.');
            }
            return data;
        })
        .then(data => {
            if (data.success) {
                window.location.href='../../index.html';
            } else {
                emailError.textContent = data.message || 'Kayıt sırasında hata oluştu.';
                emailError.style.display = 'block';
            }
        })
        .catch(err => {
            console.error('Register error:', err);
            emailError.textContent = 'Sunucuya bağlanılamadı.';
            emailError.style.display = 'block';
        });
    });
});
