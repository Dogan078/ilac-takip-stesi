// Çıkış işlemi için modal pencereyi açar ve sayfa kaydırmasını engeller
let accountDeleteCsrfToken = null;

function eminmisin() {
    var modal = document.getElementById("modalOverlay");
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
}

// login.php closeSidebar
// Bildirim izni iste
function requestNotificationPermission() {
    if (!('Notification' in window)) {
        console.log('Bu tarayıcı bildirimleri desteklemiyor');
        return;
    }
    
    if (Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                console.log('Bildirim izni verildi');
            } else {
                console.log('Bildirim izni reddedildi');
            }
        });
    }
}

// Bildirim gönder
function sendMedicationNotification(medName, medDose, time, quantity) {
    if (!('Notification' in window)) {
        console.log('Bildirimler desteklenmiyor');
        return;
    }
    
    if (Notification.permission === 'granted') {
        const notification = new Notification('💊 İlaç Zamanı Geldi!', {
            body: `${medName} ilacınızın zamanı geldi!\n💊 Doz: ${medDose}\n🕐 Saat: ${time}\n📊 Miktar: ${quantity} adet\n\nLütfen ilacınızı almayı unutmayın.`,
            icon: '../RESİMLER_VİDOLAR/sitelogo.png',
            badge: '../RESİMLER_VİDOLAR/sitelogo.png',
            requireInteraction: true,
            tag: 'medication-' + medName + '-' + time,
            vibrate: [200, 100, 200]
        });
        
        notification.onclick = function() {
            window.focus();
            notification.close();
        };
        
        console.log('Bildirim gönderildi:', medName, time);
    } else {
        console.log('Bildirim izni verilmemiş. Durum:', Notification.permission);
    }
}


// Sayfa yüklendiğinde çalışacak kodlar
document.addEventListener("DOMContentLoaded", function() {
    
    // Bildirim izni iste
    requestNotificationPermission();
    
    // --- GERI DÖNÜŞ BİLDİRİMİ KODLARI BAŞLANGICI ---
    const geriBildirimBtn = document.getElementById("geriBildirimBtn");
    const adminRepliesModal = document.getElementById("adminRepliesModal");
    const closeAdminRepliesBtn = document.getElementById("closeAdminRepliesBtn");
    const adminRepliesList = document.getElementById("adminRepliesList");

    if (geriBildirimBtn) {
        geriBildirimBtn.addEventListener("click", function(e) {
            e.preventDefault();
            loadAdminReplies();
            adminRepliesModal.style.display = "block";
        });
    }

    if (closeAdminRepliesBtn) {
        closeAdminRepliesBtn.addEventListener("click", function() {
            adminRepliesModal.style.display = "none";
        });
    }

    
    window.addEventListener("click", function(e) {
        if (e.target === adminRepliesModal) {
            adminRepliesModal.style.display = "none";
        }
    });
});
    async function loadAdminReplies() {
        adminRepliesList.innerHTML = '<p style="text-align:center; color: #888;">Yükleniyor...</p>';
        try {
            const res = await fetch('../api/get_admin_replies.php', { credentials: 'same-origin' });
            const data = await res.json();
            if (data.success && data.replies) {
                if (data.replies.length === 0) {
                    adminRepliesList.innerHTML = '<p style="text-align:center; color: #888;">Henüz admin geri dönüşü yok.</p>';
                    return;
                }
                adminRepliesList.innerHTML = '';
                data.replies.forEach(reply => {
                    const replyDiv = document.createElement('div');
                    replyDiv.className = 'admin-reply-item';
                    replyDiv.innerHTML = `
                        <div class="reply-header">
                            <span class="reply-date">${reply.admin_reply_at}</span>
                        </div>
                        <div class="reply-your-message">
                            <strong>Sizin Mesajınız:</strong>
                            <p>${escapeHtml(reply.message)}</p>
                        </div>
                        <div class="reply-admin-response">
                            <strong>Admin Yanıtı:</strong>
                            <p>${escapeHtml(reply.admin_reply)}</p>
                        </div>
                    `;
                    adminRepliesList.appendChild(replyDiv);
                });
            } else {
                adminRepliesList.innerHTML = '<p style="text-align:center; color: #888;">Veri yüklenilemedi.</p>';
            }
        } catch (err) {
            console.error('Admin replies yüklenemedi:', err);
            adminRepliesList.innerHTML = '<p style="text-align:center; color: #888;">Yükleme hatası.</p>';
        }
    }

    function escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
    // --- GERI DÖNÜŞ BİLDİRİMİ KODLARI BİTİŞİ ---
    
    // --- SIDEBAR VE LOGOUT KODLARI BAŞLANGICI ---
    const userIcon = document.getElementById("userIcon");
    const sidebar = document.getElementById("sidebar");
    const closeSidebarBtn = document.getElementById("closeSidebar");
    const geriBildirimBtnSidebar = document.getElementById("geriBildirimBtn");
    const closeModalBtn = document.getElementById("closeModalBtn");
    // Sayfa yüklendiğinde daha önce tıklandıysa animasyonu kaldır
    if (localStorage.getItem("userIconClicked")) {
        userIcon.classList.add("clicked");
    }

    if (geriBildirimBtnSidebar) {
        geriBildirimBtnSidebar.addEventListener("click", function() {
            sidebar.classList.remove("open");//
        }
    );
    }

    userIcon.addEventListener("click", function() {
        sidebar.classList.add("open");
        userIcon.classList.add("clicked");
        localStorage.setItem("userIconClicked", "true");
    });
    closeSidebarBtn.addEventListener("click", function() {
        sidebar.classList.remove("open");
    });
    document.addEventListener("click", function(e) {
        const modalOverlay = document.getElementById("modalOverlay");
        if (modalOverlay.classList.contains("active")) return;
        if (!sidebar.contains(e.target) && e.target !== userIcon) {
            sidebar.classList.remove("open");
        }
    });

    const modalEvet = document.getElementById("modalEvet");
    const modalHayir = document.getElementById("modalHayir");
    const modalOverlay = document.getElementById("modalOverlay");
    const deleteAccountBtn = document.getElementById("deleteAccountBtn");

    // Kullanıcı adını sunucudan al ve başlığa ekle
    (async function fetchAndSetUser() {
        try {
            const res = await fetch('../api/get_user.php', { credentials: 'same-origin' });
            const data = await res.json();
            if (data.success && data.user) {
                accountDeleteCsrfToken = data.csrfToken;
                if (deleteAccountBtn && accountDeleteCsrfToken) {
                    deleteAccountBtn.disabled = false;
                }
                const greetingEl = document.getElementById('greeting');
                if (greetingEl) greetingEl.textContent = `Sağlıklı Günler ${data.user.firstname} `;
            }
        } catch (e) {
            console.warn('get_user fetch error', e);
        }
    })();

    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener("click", async function() {
            const confirmed = confirm(
                "Hesabınız, ilaç kayıtlarınız ve hesabınıza bağlı geri bildirimler kalıcı olarak silinecek. Devam etmek istiyor musunuz?"
            );
            if (!confirmed) return;

            deleteAccountBtn.disabled = true;
            try {
                const response = await fetch('../api/delete_account.php', {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-Token': accountDeleteCsrfToken
                    },
                    body: JSON.stringify({ confirm: true })
                });
                const data = await response.json();
                if (!response.ok || !data.success) {
                    throw new Error(data.message || 'Hesap silinemedi.');
                }

                localStorage.removeItem("userIconClicked");
                window.location.href = "../../index.html";
            } catch (error) {
                console.error('Account deletion error:', error);
                alert(error.message || 'Hesap silinirken bir hata oluştu.');
                deleteAccountBtn.disabled = false;
            }
        });
    }

    if (modalEvet && modalHayir && modalOverlay) {
        modalEvet.addEventListener("click", function() {
            // (Opsiyonel) sunucuda oturumu sonlandırma eklenmemiş; sadece yönlendir
             document.body.style.overflow = "";
             window.location.href = "../../index.html";
         });
        modalHayir.addEventListener("click", function() {
            modalOverlay.classList.remove("active");
            document.body.style.overflow = "";
        });
        modalOverlay.addEventListener("click", function(e) {
            if (e.target === modalOverlay) {
                modalOverlay.classList.remove("active");
                document.body.style.overflow = "";
            }
        });
    }
    
    
    // Çakışmayı önlemek için 'modal' yerine 'medicationModal' adını kullandık
    const medicationModal = document.getElementById("myModal");
    const addMedBtn = document.getElementById("addMedBtn");

    // Çakışmayı önlemek için '.modal-close-btn' sınıfını seçiyoruz
    const medModalCloseBtn = document.getElementById("closeModalBtn");
    const medForm = document.getElementById("medicationForm");
    const medFrequencyInput = document.getElementById("medFrequency");
    const timeSlotsContainer = document.getElementById("timeSlotsContainer");
    const medicationList = document.getElementById("medicationList");


    let allMedications = [];

    // Sunucudan kullanıcıya ait ilaçları yükle (sadece aktif olanlar)
    async function loadStoredMedications() {
        try {
            // Main.html için sadece aktif ilaçları getir
            const res = await fetch('../api/get_meds.php', { credentials: 'same-origin' });
            const data = await res.json();
            if (data.success) {
                allMedications = data.medications.map(m => ({
                    id: m.id,
                    name: m.name,
                    dose: m.dose,
                    schedule: Array.isArray(m.schedule) ? m.schedule : []
                }));
                renderMedicationList();
            } else {
                // yetkisiz veya başka bir mesaj varsa konsola yaz
                console.warn('Medications load:', data.message || 'No message');
            }
        } catch (err) {
            console.error('Medications yüklenemedi:', err);
        }
    }
    addMedBtn.onclick = function() {
        medForm.reset();
        update_time_slots();
        medicationModal.style.display = "block";
    }

    medModalCloseBtn.onclick = function() {
        medicationModal.style.display = "none";
    }

    window.onclick = function(event) {
        // Sadece ilaç ekleme modalının dışına tıklanırsa kapat
        if (event.target == medicationModal) {
            medicationModal.style.display = "none";
        }
    }

    medFrequencyInput.addEventListener('change', update_time_slots);

    function update_time_slots() {
        const count = parseInt(medFrequencyInput.value) || 0;
        timeSlotsContainer.innerHTML = '';
        for (let i = 1; i <= count; i++) {
            const timeEntryDiv = document.createElement('div');
            timeEntryDiv.className = 'time-entry';
            timeEntryDiv.innerHTML = `
                <label for="time${i}" style="flex-basis: 70px;">${i}. Doz:</label>
                <input type="time" id="time${i}" required style="flex-grow: 1;">
                <label for="quantity${i}" style="flex-basis: 50px;">Adet:</label>
                <input type="number" id="quantity${i}" min="1" value="1" required style="flex-basis: 60px;">
            `;
            timeSlotsContainer.appendChild(timeEntryDiv);
        }
    }

    // Çakışma uyarı modalı elemanları
    const conflictModalOverlay = document.getElementById("conflictModalOverlay");
    const conflictModalMessage = document.getElementById("conflictModalMessage");
    const conflictYes = document.getElementById("conflictYes");
    const conflictNo = document.getElementById("conflictNo");

    // Promise tabanlı gösterme fonksiyonu
    function showConflictModal(message) {
        return new Promise((resolve) => {
            conflictModalMessage.textContent = message;
            conflictModalOverlay.classList.add("active");
            document.body.style.overflow = "hidden";

            function cleanup(choice) {
                conflictModalOverlay.classList.remove("active");
                document.body.style.overflow = "";
                conflictYes.removeEventListener('click', onYes);
                conflictNo.removeEventListener('click', onNo);
                conflictModalOverlay.removeEventListener('click', onOverlayClick);
                resolve(choice);
            }
            function onYes() { cleanup(true); }
            function onNo() { cleanup(false); }
            function onOverlayClick(e) { if (e.target === conflictModalOverlay) cleanup(false); }

            conflictYes.addEventListener('click', onYes);
            conflictNo.addEventListener('click', onNo);
            conflictModalOverlay.addEventListener('click', onOverlayClick);
        });
    }
// İlaç ekleme formu gönderildiğinde
    medForm.addEventListener('submit', async function(event) { // async yapıldı
        event.preventDefault();// Varsayılan form gönderimini engelle
        const medName = document.getElementById('medName').value;
        const medDose = document.getElementById('medDose').value;
        const frequency = parseInt(medFrequencyInput.value);// İlaç alma sıklığı
        const newSchedule = [];// Yeni ilaç programı
        for (let i = 1; i <= frequency; i++) {// Girilen saat ve miktarları al
            const time = document.getElementById(`time${i}`).value;// Girilen saat
            const quantity = document.getElementById(`quantity${i}`).value;// Girilen miktar
            if (time) {
                newSchedule.push({ time, quantity });// Yeni programa ekle
            }
        }

        let conflictFound = false;
        let conflictMessage = "Dikkat: Belirttiğiniz saatlerden bazıları mevcut ilaçlarınızla çakışıyor:\n";
        for (const newEntry of newSchedule) {
            for (const existingMed of allMedications) {
                for (const existingEntry of existingMed.schedule) {
                    if (newEntry.time === existingEntry.time) {
                        conflictFound = true;
                        conflictMessage += `- ${newEntry.time} saati, "${existingMed.name}" ilacı ile çakışıyor.\n`;
                    }
                }
            }
        }
        let proceed = true;
        if (conflictFound) {
            conflictMessage += "\nYine de devam etmek istiyor musunuz?";
            // alert/confirm yerine modal göster ve sonucu bekle
            proceed = await showConflictModal(conflictMessage);
        }
        if (proceed) {
            const payload = {
                name: medName,
                dose: medDose,
                schedule: newSchedule.sort((a, b) => a.time.localeCompare(b.time))
            };
            try {
                const res = await fetch('../api/add_med.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'same-origin',
                    body: JSON.stringify(payload)
                });
                const data = await res.json();
                if (data.success && data.medication) {
                    allMedications.push(data.medication);
                    renderMedicationList();
                    medicationModal.style.display = "none";
                } else {
                    if (data.message) alert(data.message);
                    else alert('İlaç kaydedilemedi.');
                }
            } catch (err) {
                console.error('add med error', err);
                alert('Sunucuya bağlanırken hata oluştu.');
            }
        }
    });

    function renderMedicationList() {
        medicationList.innerHTML = '';
        if (allMedications.length === 0) {
            medicationList.innerHTML = '<p style="text-align:center; color: #888;">Henüz hiç ilaç eklenmedi...</p>';
            return;
        }

        // Her ilaç için bir sonraki doz süresini hesapla
        const now = new Date();
        const medsWithNextDose = allMedications.map(med => {
            let nextDoseTime = null;
            const todayStr = now.toISOString().slice(0, 10);
            const todayDoses = med.schedule.map(s => new Date(`${todayStr}T${s.time}`));
            for (const dose of todayDoses) {
                if (dose > now) {
                    if (!nextDoseTime || dose < nextDoseTime) {
                        nextDoseTime = dose;
                    }
                }
            }
            if (!nextDoseTime && med.schedule.length > 0) {
                // Bugün kalan yoksa, yarının ilk dozu
                const tomorrow = new Date(now);
                tomorrow.setDate(now.getDate() + 1);
                const tomorrowStr = tomorrow.toISOString().slice(0, 10);
                nextDoseTime = new Date(`${tomorrowStr}T${med.schedule[0].time}`);
            }
            // Kalan süreyi ms cinsinden ekle
            const timeRemaining = nextDoseTime ? (nextDoseTime - now) : Number.MAX_SAFE_INTEGER;
            return { ...med, nextDoseMs: timeRemaining };
        });

        // Süresi az olan üstte olacak şekilde sırala
        medsWithNextDose.sort((a, b) => a.nextDoseMs - b.nextDoseMs);

        medsWithNextDose.forEach(med => {
            const listItem = document.createElement('li');
            listItem.className = 'med-item';
            listItem.id = `med-${med.id}`;
            let scheduleHTML = '<ul>';
            med.schedule.forEach((s, idx) => {
                scheduleHTML += `
                    <li>
                        <strong>${s.time}</strong> saatinde - <strong>${s.quantity} adet</strong>
                        <div class="dose-countdown" data-med-id="${med.id}" data-index="${idx}">Hesaplanıyor...</div>
                    </li>
                `;
            });
            scheduleHTML += '</ul>';// İlaç programı
            const deleteButtonHTML = `
                <button class="delete-med-btn" data-med-id="${med.id}" style="background-color: #dc3545;
                 color: white;
                  border: none; 
                  padding: 10px 20px;
                   border-radius: 10px;
                    cursor: pointer
                    ; margin-top: 10px;">SİL</button>
            `;
            const countdownHTML = `
                <div class="countdown-container">
                    <div class="countdown-label">Sonraki Doza Kalan Süre:</div>
                    <div class="progress-bar-bg">
                        <div class="progress-bar-fg"></div>
                    </div>
                    <div class="countdown-text">Hesaplanıyor...</div>
                </div>
            `;
            listItem.innerHTML = `
                <h3>${med.name}</h3>
                <p><strong>Doz:</strong> ${med.dose}</p>
                ${scheduleHTML}
                ${countdownHTML}
                ${deleteButtonHTML}
            `;
            medicationList.appendChild(listItem);
        });

        // Silme butonları için olay dinleyicileri ekle
        const deleteButtons = document.querySelectorAll('.delete-med-btn');
        deleteButtons.forEach(button => {
            button.addEventListener('click', async function() {
                const medId = parseInt(this.getAttribute('data-med-id'));
                if (!confirm('Bu ilacı ana sayfadan kaldırmak istediğinize emin misiniz? (İlaçlarım sayfasında görünmeye devam edecek)')) return;
                try {
                    // Main.html'den silme: permanent=false (sadece is_active=0 yap)
                    const res = await fetch('../api/delete_med.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'same-origin',
                        body: JSON.stringify({ id: medId, permanent: false })
                    });
                    const data = await res.json();
                    if (data.success) {
                        allMedications = allMedications.filter(med => med.id !== medId);
                        renderMedicationList();
                    } else {
                        alert(data.message || 'Silme başarısız.');
                    }
                } catch (err) {
                    console.error('delete med error', err);
                    alert('Sunucuya bağlanırken hata oluştu, lütfen tekrar deneyiniz.');
                }
            });
        });
    }

    // İlaçların bildirim durumunu takip etmek için obje
    const notificationSent = {};
// Tüm ilaçlar için sayaçları güncelleyen fonksiyon
    function updateAllCountdowns() {
        const now = new Date();
        allMedications.forEach(med => {
            const medElement = document.getElementById(`med-${med.id}`);
            if (!medElement) return;

            // 1) Her bir saat için ayrı kalan süreyi hesapla ve güncelle
            med.schedule.forEach((s, idx) => {
                const doseEl = medElement.querySelector(`.dose-countdown[data-index="${idx}"]`);// İlgili doz elemanı
                if (!doseEl) return;// Eleman yoksa atla
                const parts = s.time.split(':').map(Number);// Saat ve dakika parçaları
                let doseDate = new Date(now);// Doz zamanı için tarih nesnesi
                doseDate.setHours(parts[0], parts[1] || 0, 0, 0);// Saat ve dakikayı ayarla
                if (doseDate <= now) {// Eğer bugün geçtiyse yarına ayarla
                    doseDate.setDate(doseDate.getDate() + 1);// Yarına ayarla
                }
                const diff = doseDate - now;// Kalan süre ms cinsinden
                
                // Bildirim anahtarı oluştur (her ilaç-doz kombinasyonu için benzersiz)
                const notifKey = `${med.id}-${idx}-${doseDate.toISOString().slice(0, 16)}`;
                
                if (diff > 0) {// Doz zamanı henüz gelmediyse
                    const hours = Math.floor(diff / (1000 * 60 * 60));
                    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
                    const pad = (num) => String(num).padStart(2, '0');
                    doseEl.textContent = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
                    
                    
                    // Doz zamanı geldiğinde de bildirim gönder
                    if (diff <= 1000 && !notificationSent[notifKey]) {// 1 saniye tolerans
                        sendMedicationNotification(med.name, med.dose, s.time, s.quantity);// Bildirim gönder
                        notificationSent[notifKey] = true;
                        console.log('Doz zamanı bildirimi gönderildi');
                    }
                } else {
                    doseEl.textContent = "Doz Zamanı Geldi!";// Doz zamanı geçtiyse metin değiştir
                    // Doz zamanı geçtiyse de bildirim gönder (henüz gönderilmediyse)
                    if (!notificationSent[notifKey]) {
                        sendMedicationNotification(med.name, med.dose, s.time, s.quantity);
                        notificationSent[notifKey] = true;
                        console.log('Geç bildirim gönderildi');
                    }
                }
            });

            // 2) Var olan genel "sonraki doz" ve progress bar hesaplamasını sürdürüyoruz
            const countdownTextElement = medElement.querySelector('.countdown-text');
            const progressBarElement = medElement.querySelector('.progress-bar-fg');
            let nextDoseTime = null;
            let previousDoseTime = null;// Önceki doz zamanı
            const todayStr = now.toISOString().slice(0, 10);// Bugünün tarihi
            const todayDoses = med.schedule.map(s => new Date(`${todayStr}T${s.time}`));// Bugünün doz zamanları
            for (const dose of todayDoses) {// Gelecek dozları kontrol et
                if (dose > now) {
                    if (!nextDoseTime || dose < nextDoseTime) {
                        nextDoseTime = dose;
                    }
                }
            }
            for (const dose of todayDoses.slice().reverse()) {
                if (dose < now) {
                    previousDoseTime = dose;
                    break;
                }
            }
            
            if (!nextDoseTime) {
                const tomorrow = new Date(now);
                tomorrow.setDate(now.getDate() + 1);
                const tomorrowStr = tomorrow.toISOString().slice(0, 10);
                nextDoseTime = new Date(`${tomorrowStr}T${med.schedule[0].time}`);
            }
            // Önceki doz zamanı bulunamazsa, dünün son dozu olarak ayarla
            if (!previousDoseTime) {
                const yesterday = new Date(now);
                yesterday.setDate(now.getDate() - 1);
                const yesterdayStr = yesterday.toISOString().slice(0, 10);
                previousDoseTime = new Date(`${yesterdayStr}T${med.schedule[med.schedule.length - 1].time}`);
            }
            // Kalan süreyi hesapla ve göster
            const timeRemaining = nextDoseTime - now;
            if (timeRemaining > 0) {
                const hours = Math.floor(timeRemaining / (1000 * 60 * 60));
                const minutes = Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((timeRemaining % (1000 * 60)) / 1000);
                const pad = (num) => String(num).padStart(2, '0');
                if (countdownTextElement) countdownTextElement.textContent = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
                const totalDuration = nextDoseTime - previousDoseTime;
                const elapsedDuration = now - previousDoseTime;
                let percentage = (elapsedDuration / totalDuration) * 100;
                if (percentage < 0) percentage = 0;
                if (percentage > 100) percentage = 100;
                if (progressBarElement) progressBarElement.style.width = `${percentage}%`;
            } else {
                if (countdownTextElement) countdownTextElement.textContent = "Doz Zamanı Geldi!";
                if (progressBarElement) progressBarElement.style.width = '100%';
            }
        }); 
    } 

    // Önce sunucudan veri yükle, sonra sayaçları başlat
    loadStoredMedications().then(() => {
        setInterval(updateAllCountdowns, 1000);
    }).catch(() => {
        // Yükleme başarısızsa yine sayaç başlasın
        setInterval(updateAllCountdowns, 1000);
    });


const helpBtn = document.getElementById("helpBtn");
const popup = document.getElementById("popup");
const cancelBtn = document.querySelector(".cancel");
const sendBtn = document.querySelector(".send");
const textarea = document.querySelector("textarea");

helpBtn.addEventListener("click", () => {
  // Yeni: geri bildirim kutusu açılınca yan menüyü (sidebar) otomatik kapat
  const sidebar = document.getElementById("sidebar");
  if (sidebar) sidebar.classList.remove("open");

  popup.style.display = "flex";
});

cancelBtn.addEventListener("click", () => {
  popup.style.display = "none";
});

textarea.addEventListener("input", () => {
  if (textarea.value.trim().length > 0) {
    sendBtn.classList.add("active");
    sendBtn.disabled = false;
  } else {
    sendBtn.classList.remove("active");
    sendBtn.disabled = true;
  }
});

sendBtn.addEventListener("click", () => {
    const message = textarea.value.trim();
    if (!message) return;
    sendBtn.disabled = true;
    sendBtn.textContent = 'Gönderiliyor...';
    fetch('../api/add_feedback.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ message })
    }).then(r => r.json()).then(data => {
        if (data.success) {
            alert('Geri bildirim gönderildi. Teşekkürler.');
            popup.style.display = 'none';
            textarea.value = '';
        } else {
            alert(data.message || 'Gönderilemedi.');
        }
    }).catch(err => {
        console.error(err);
        alert('Sunucu hatası.');
    }).finally(() => {
        sendBtn.disabled = false;
        sendBtn.textContent = 'Gönder';
    });
});
