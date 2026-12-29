(function () {
    const DURATION = 220; // ms, pressed sınıfının görünme süresi
    const buttons = document.querySelectorAll('.sidewindow .nav-btn');

    buttons.forEach(btn => {
        // erişilebilirlik durumu başlat
        btn.setAttribute('aria-pressed', 'false');

        btn.addEventListener('click', () => {
            // kısa animasyon için sınıf ekle
            btn.classList.add('pressed');
            btn.setAttribute('aria-pressed', 'true');

            setTimeout(() => {
                btn.classList.remove('pressed');
                btn.setAttribute('aria-pressed', 'false');
            }, DURATION);
        });   
    });
})();

// Admin fonksiyonları: kullanıcı ve geri bildirim yönetimi
(function() {
    const navButtons = document.querySelectorAll('.sidewindow .nav-btn[data-target]');
    const sections = document.querySelectorAll('.admin-section');


    //vavButtons a tıklanınca ilgili bölümü göster
    navButtons.forEach(btn => {
        btn.addEventListener('click', async () => {
            const targetId = btn.getAttribute('data-target');
            sections.forEach(s => s.style.display = (s.id === targetId) ? '' : 'none');
            if (targetId === 'usersSection') await loadUsers();
            if (targetId === 'feedbacksSection') await loadFeedbacks();
        });
    });

    async function loadUsers() { // Kullanıcıları yükle ve tabloyu doldur
        const tbody = document.querySelector('#usersTable tbody');// tablo gövdesi
        tbody.innerHTML = '<tr><td colspan="5">Yükleniyor...</td></tr>';// yükleme mesajı
        try {
            const res = await fetch('../api/get_users.php', { credentials: 'same-origin' });// kimlik bilgileri ile istek
            const data = await res.json();
            if (!data.success) throw new Error(data.message || 'Hata');// hata kontrolü
            tbody.innerHTML = '';// tabloyu temizle
            data.users.forEach(u => {// her kullanıcı için satır oluştur
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${u.id}</td>
                    <td><input data-user-id="${u.id}" data-field="firstname" value="${escapeHtml(u.firstname)}"></td>
                    <td><input data-user-id="${u.id}" data-field="lastname" value="${escapeHtml(u.lastname)}"></td>
                    <td><input data-user-id="${u.id}" data-field="email" value="${escapeHtml(u.email)}"></td>
                    <td>
                        <button class="save-btn" data-id="${u.id}">Kaydet</button>
                        <button class="delete-btn" data-id="${u.id}">Sil</button>
                    </td>
                `;
                tbody.appendChild(tr);// tabloya satırı ekle
            });

            tbody.querySelectorAll('.delete-btn').forEach(b => b.addEventListener('click', onDeleteUser));// silme butonlarına olay ekle
            tbody.querySelectorAll('.save-btn').forEach(b => b.addEventListener('click', onSaveUser));// kaydet butonlarına olay ekle
        } catch (err) {
            tbody.innerHTML = `<tr><td colspan="5">Yükleme hatası, internete bağanıp tekrar deneyiniz.</td></tr>`;
            console.error(err);
        }
    }

    async function onDeleteUser(e) {// Kullanıcı silme işlemi
        const id = parseInt(e.currentTarget.getAttribute('data-id'));// kullanıcı ID'si
        if (!confirm('Kullanıcıyı silmek istediğinize emin misiniz?')) return;
        try {
            const res = await fetch('../api/delete_user.php', {// silme isteği
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },//
                credentials: 'same-origin',
                body: JSON.stringify({ id })
            });
            const data = await res.json();// yanıtı al
            if (data.success) {// başarılı ise
                await loadUsers();// kullanıcıları yeniden yükle
            } else {// başarısız ise
                alert(data.message || 'Silme başarısız.');
            }
        } catch (err) { console.error(err); alert('Sunucu hatası.'); }
    }

    async function onSaveUser(e) {// Kullanıcı güncelleme işlemi
        const id = parseInt(e.currentTarget.getAttribute('data-id'));// kullanıcı ID'si
        const row = e.currentTarget.closest('tr');// ilgili tablo satırı
        const firstname = row.querySelector('input[data-field="firstname"]').value.trim();// form alanlarından verileri al
        const lastname = row.querySelector('input[data-field="lastname"]').value.trim();//
        const email = row.querySelector('input[data-field="email"]').value.trim();
        try {
            const res = await fetch('../api/update_user.php', {// güncelleme isteği
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({ id, firstname, lastname, email })
            });
            const data = await res.json();
            if (data.success) {
                alert('Güncellendi');
                await loadUsers();
            } else {
                alert(data.message || 'Güncelleme başarısız');
            }
        } catch (err) { console.error(err); alert('Sunucu hatası'); }
    }

    async function loadFeedbacks() {// Geri bildirimleri yükle ve listele
        const container = document.getElementById('feedbackList');// liste konteyneri
        container.innerHTML = 'Yükleniyor...';
        try {
            const res = await fetch('../api/get_feedbacks.php', { credentials: 'same-origin' });// kimlik bilgileri ile istek
            const data = await res.json();
            if (!data.success) throw new Error(data.message || 'Hata');
            if (!data.feedbacks || data.feedbacks.length === 0) {// geri bildirim yoksa
                container.innerHTML = '<p>Henüz geri bildirim yok.</p>';
                return;
            }
            container.innerHTML = '';// listeyi temizle
            data.feedbacks.forEach(f => {// her geri bildirim için öğe oluştur
                const d = document.createElement('div');// geri bildirim öğesi
                d.className = 'feedback-item';// sınıf ekle
                const hasReply = f.admin_reply ? '✓' : '';// yanıt durumu
                d.innerHTML = `<div class="fb-meta">#${f.id} — ${escapeHtml(f.email || 'Anonim')} — ${f.created_at} ${hasReply}</div><div class="fb-msg">${escapeHtml(f.message)}</div>`;// içeriği ayarla
                d.style.cursor = 'pointer';// tıklanabilir yap
                d.addEventListener('click', () => showFeedbackDetail(f));// tıklama olayı ekle
                container.appendChild(d);// listeye ekle
            });
        } catch (err) {
            container.innerHTML = 'Yükleme hatası, lütfen tekrar deneyiniz.';
            console.error(err);
        }
    }

    // Geri bildirim detay modalını göster
    let currentFeedbackId = null;
    const feedbackDetailModal = document.getElementById('feedbackDetailModal');// modal kutusu
    const detailCloseBtn = document.querySelector('.detail-close-btn');// kapatma butonu
    const sendReplyBtn = document.getElementById('sendReplyBtn');// yanıt gönder butonu
    const replyTextarea = document.getElementById('replyTextarea');

    if (detailCloseBtn) {
        detailCloseBtn.addEventListener('click', () => {
            feedbackDetailModal.style.display = 'none';
        });
    }

    function showFeedbackDetail(feedback) {// detay modalını doldur ve göster
        currentFeedbackId = feedback.id;
        document.getElementById('detailUserEmail').textContent = feedback.email || 'Anonim';// e-posta
        document.getElementById('detailCreatedAt').textContent = feedback.created_at;// oluşturulma tarihi
        document.getElementById('detailUserMessage').textContent = feedback.message;// kullanıcı mesajı
        
        const adminReplyBox = document.getElementById('detailAdminReply');// admin yanıt kutusu
        if (feedback.admin_reply) {// yanıt varsa
            adminReplyBox.textContent = feedback.admin_reply;
            replyTextarea.style.display = 'none';
            sendReplyBtn.style.display = 'none';
        } else {
            adminReplyBox.textContent = '(Henüz yanıt yok)';
            replyTextarea.style.display = 'block';// yanıt metin alanı göster
            replyTextarea.value = '';
            sendReplyBtn.style.display = 'block';// yanıt gönder butonu göster
        }
        
        feedbackDetailModal.style.display = 'flex';
    }

    if (sendReplyBtn) {// yanıt gönderme işlemi
        sendReplyBtn.addEventListener('click', async () => {// tıklama olayı
            const replyText = replyTextarea.value.trim();
            if (!replyText) {
                alert('Lütfen yanıt yazınız');
                return;
            }

            sendReplyBtn.disabled = true;// butonu devre dışı bırak
            sendReplyBtn.textContent = 'Gönderiliyor...';// butonu devre dışı bırak ve metni değiştir

            try {// yanıt gönderme isteği
                const res = await fetch('../api/add_admin_reply.php', {// istek
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },// kimlik bilgileri ile
                    credentials: 'same-origin',
                    body: JSON.stringify({ feedback_id: currentFeedbackId, admin_reply: replyText })
                });
                const data = await res.json();// yanıtı al
                if (data.success) {// başarılı ise
                    alert('Yanıt gönderildi');
                    feedbackDetailModal.style.display = 'none';// modalı kapat
                    await loadFeedbacks();
                } else {
                    alert(data.message || 'Hata oluştu');
                }
            } catch (err) {// hata yakalama
                console.error(err);
                alert('Sunucu hatası');
            } finally {
                sendReplyBtn.disabled = false;
                sendReplyBtn.textContent = 'Yanıtı Gönder';
            }
        });
    }

    // Modal dışına tıklanırsa kapat
    if (feedbackDetailModal) {
        feedbackDetailModal.addEventListener('click', (e) => {// modal dışına tıklanırsa kapat
            if (e.target === feedbackDetailModal) {
                feedbackDetailModal.style.display = 'none';
            }
        });
    }

    function escapeHtml(str) {// HTML özel karakterlerini kaçır
        if (!str) return '';// boşsa boş döndür
        return String(str).replace(/[&"'<>]/g, function (s) {// özel karakterleri değiştir
            return ({'&':'&amp;','"':'&quot;',"'":'&#39;','<':'&lt;','>':'&gt;'})[s];// karakter eşleştirme
        });
    }
})();