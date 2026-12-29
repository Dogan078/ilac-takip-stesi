let allMedications = [];
let deleteModalMedId = null;
let restoreModalMedId = null;

document.addEventListener("DOMContentLoaded", () => {
    const medicationList = document.getElementById("medicationList");
    const searchInput = document.getElementById("searchInput");

    loadMedications();

    // Arama işlevi
    searchInput?.addEventListener("input", (e) => {
        filterMedications(e.target.value);
    });
});

function loadMedications() {
    const medicationList = document.getElementById("medicationList");

    // İlaçlarım sayfası: tüm ilaçları getir (all=1 parametresi)
    fetch("../api/get_meds.php?all=1")
        .then(response => response.json())
        .then(data => {
            medicationList.innerHTML = "";

            if (data.success && data.medications.length > 0) {
                allMedications = data.medications;
                renderMedications(allMedications);
            } else {
                showEmptyState();
            }
        })
        .catch(error => {
            console.error("İlaçlar yüklenirken hata oluştu:", error);
            showErrorState();
        });
}

function renderMedications(medications) {
    const medicationList = document.getElementById("medicationList");
    medicationList.innerHTML = "";

    if (medications.length === 0) {
        showNoResults();
        return;
    }

    medications.forEach((med, index) => {
        const listItem = document.createElement("li");
        listItem.className = "medication-item";
        
        // Pasif ilaçlar için görsel ayırım
        if (med.is_active === 0) {
            listItem.style.opacity = "0.7";
            listItem.style.border = "2px dashed #ccc";
        }

        let scheduleHtml = "";
        if (med.schedule && med.schedule.length > 0) {
            const scheduleItems = med.schedule
                .map(s => `<span class="schedule-time">${s.time} (${s.quantity} adet)</span>`)
                .join("");
            scheduleHtml = `
                <div class="med-schedule">
                    <span class="schedule-label">⏰ Kullanım Saatleri:</span>
                    <div>${scheduleItems}</div>
                </div>
            `;
        }

        // Eklenme tarihini formatla
        let createdDateHtml = "";
        if (med.created_at) {
            const date = new Date(med.created_at);
            const formattedDate = date.toLocaleDateString('tr-TR', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            const formattedTime = date.toLocaleTimeString('tr-TR', {
                hour: '2-digit',
                minute: '2-digit'
            });
            createdDateHtml = `
                <div class="med-created-date">
                    📅 <strong>Eklenme Tarihi:</strong> ${formattedDate}, ${formattedTime}
                </div>
            `;
        }

        // Pasif ilaçlar için durum etiketi
        const statusBadge = med.is_active === 0 
            ? '<span style="background: #ff6b6b; color: white; padding: 4px 8px; border-radius: 12px; font-size: 0.8rem; margin-left: 10px;">Kaldırıldı</span>'
            
            : '<span style="background: #51cf66; color: white; padding: 4px 8px; border-radius: 12px; font-size: 0.8rem; margin-left: 10px;">Aktif</span>';

        listItem.innerHTML = `
            <div class="med-header">
                <div class="med-name">${med.name} ${statusBadge}</div>
                <span class="med-icon">💊</span>
            </div>
            <div class="med-dose">📋 ${med.dose}</div>
            ${scheduleHtml}
            ${createdDateHtml}
            <div class="med-actions">
                <button class="action-btn edit-btn" onclick="editMedication(${index})">♻️ Geri Yükle</button>
                <button class="action-btn delete-btn" onclick="deleteMedication(${med.id})">🗑️ Kalıcı Sil</button>
            </div>
        `;

        medicationList.appendChild(listItem);
    });
}

function filterMedications(searchTerm) {
    const filtered = allMedications.filter(med =>
        med.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    renderMedications(filtered);
}

function editMedication(index) {
    const med = allMedications[index];
    if (!med) return;
    
    const medName = med.name;
    restoreModalMedId = med.id;
    
    // Modal mesajını ayarla
    const restoreMessage = document.getElementById("restoreMessage");
    restoreMessage.innerHTML = `<strong>"${medName}"</strong> ilacını geri yüklemek istediğinize emin misiniz?<br><br><em style="color: #2f9e44;">✓ İlaç ana sayfada tekrar görünecektir.</em>`;
    
    // Modal'ı göster
    const modal = document.getElementById("restoreModal");
    modal.classList.add("show");
}

function closeRestoreModal() {
    const modal = document.getElementById("restoreModal");
    modal.classList.remove("show");
    restoreModalMedId = null;
}

function confirmRestore() {
    if (!restoreModalMedId) return;
    
    const medId = restoreModalMedId;
    
    // Modal'ı kapat
    closeRestoreModal();
    
    fetch("../api/restore_med.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ id: medId })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            loadMedications(); // Listeyi yenile
        } else {
            alert(data.message || "Geri yükleme başarısız.");
        }
    })
    .catch(error => {
        console.error("Geri yükleme hatası:", error);
        alert("Sunucuya bağlanırken hata oluştu.");
    });
}

function deleteMedication(medId) {
    const med = allMedications.find(m => m.id === medId);
    if (!med) return;
    
    const medName = med.name;
    deleteModalMedId = medId;
    
    // Modal mesajını ayarla
    const deleteMessage = document.getElementById("deleteMessage");
    deleteMessage.innerHTML = `<strong>"${medName}"</strong> ilacını kalıcı olarak silmek istediğinize emin misiniz?<br><br><em style="color: #ff6b6b;">⚠️ Bu işlem geri alınamaz ve ilac tamamen silinecektir.</em>`;
    
    // Modal'ı göster
    const modal = document.getElementById("deleteModal");
    modal.classList.add("show");
}

function closeDeleteModal() {
    const modal = document.getElementById("deleteModal");
    modal.classList.remove("show");
    deleteModalMedId = null;
}

function confirmDelete() {
    if (!deleteModalMedId) return;
    
    const medId = deleteModalMedId;
    
    // Modal'ı kapat
    closeDeleteModal();
    
    // İlaçlarım sayfasından silme: permanent=true (veri tabanından kalıcı sil)
    fetch("../api/delete_med.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ id: medId, permanent: true })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            allMedications = allMedications.filter(m => m.id !== medId);
            renderMedications(allMedications);
        } else {
            alert(data.message || "Silme başarısız.");
        }
    })
    .catch(error => {
        console.error("Silme hatası:", error);
        alert("Sunucuya bağlanırken hata oluştu.");
    });
}

// Modal dışına tıklandığında kapatma
window.addEventListener("click", (event) => {
    const deleteModal = document.getElementById("deleteModal");
    const restoreModal = document.getElementById("restoreModal");
    
    if (event.target === deleteModal) {
        closeDeleteModal();
    }
    if (event.target === restoreModal) {
        closeRestoreModal();
    }
});

function showEmptyState() {
    const medicationList = document.getElementById("medicationList");
    const emptyItem = document.createElement("li");
    emptyItem.className = "empty-state";
    emptyItem.innerHTML = `
        <div class="empty-icon">📋</div>
        <p>Henüz ilaç eklemediniz.</p>
        <p style="font-size: 0.9rem; opacity: 0.9;">İlaç ekleyerek başlayın!</p>
        
    `;
    medicationList.appendChild(emptyItem);
}

function showNoResults() {
    const medicationList = document.getElementById("medicationList");
    const noResults = document.createElement("li");
    noResults.className = "no-results";
    noResults.textContent = "🔍 Arama sonucu bulunamadı.";
    medicationList.appendChild(noResults);
}

function showErrorState() {
    const medicationList = document.getElementById("medicationList");
    const errorItem = document.createElement("li");
    errorItem.className = "empty-state";
    errorItem.style.background = "rgba(255, 107, 107, 0.3)";
    errorItem.innerHTML = `
        <div class="empty-icon">❌</div>
        <p>İlaçlar yüklenirken hata oluştu.</p>
        <p style="font-size: 0.9rem; opacity: 0.9;">Lütfen sayfayı yenileyin.</p>
    `;
    medicationList.appendChild(errorItem);
}
