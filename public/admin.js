document.addEventListener("DOMContentLoaded", () => {
    /* =========================
     * Konstanta API
     * ========================== */
    const API_BASE = "http://127.0.0.1:8000";
    const API_LOGIN_URL = `${API_BASE}/api/admin/login`;
    const API_LOGOUT_URL = `${API_BASE}/api/admin/logout`;
    const API_GALERI_ADMIN_URL = `${API_BASE}/api/admin/galeri`;
    const API_GALERI_PUBLIK_URL = `${API_BASE}/api/galeri`;

    const STORAGE_BASE = `${API_BASE}/storage`;

    const imageUrl = (path) => {
        if (!path) return "";
        if (path.startsWith("http")) return path;
        return `${STORAGE_BASE}/${path}`;
    };

    /* =========================
     * Navigation
     * ========================== */
    const sidebarLinks = document.querySelectorAll('.sidebar-link');
    const contentSections = document.querySelectorAll('.content-section');

    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            sidebarLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            const sectionId = link.getAttribute('data-section');
            contentSections.forEach(section => section.classList.remove('active'));

            const targetSection = document.getElementById(sectionId);
            if (targetSection) {
                targetSection.classList.add('active');

                if (sectionId === 'gallery') {
                    loadAdminGallery();
                } else if (sectionId === 'dashboard') {
                    loadDashboardStats();
                }
            }
        });
    });

    window.navigateToSection = (sectionId) => {
        sidebarLinks.forEach(l => l.classList.remove('active'));
        const targetLink = document.querySelector(`[data-section="${sectionId}"]`);
        if (targetLink) targetLink.classList.add('active');
        contentSections.forEach(section => section.classList.remove('active'));
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active');
            if (sectionId === 'gallery') loadAdminGallery();
            if (sectionId === 'dashboard') loadDashboardStats();
        }
    };

    /* =========================
     * Logout
     * ========================== */
    window.logout = async () => {
        const token = localStorage.getItem("token");
        if (token) {
            await fetch(API_LOGOUT_URL, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
            }).catch(() => {});
        }
        localStorage.clear();
        alert("Anda telah logout.");
        window.location.href = "index2.html";
    };

    /* =========================
     * Dashboard
     * ========================== */
    async function loadDashboardStats() {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(API_GALERI_ADMIN_URL, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            document.getElementById("totalPhotos").textContent = data.length || 0;
            document.getElementById("totalViews").textContent = 0;
            document.getElementById("totalLikes").textContent = 0;
        } catch (err) {
            console.error("Gagal load dashboard stats:", err);
        }
    }

    /* =========================
     * Kelola Galeri
     * ========================== */
    async function loadAdminGallery() {
        const grid = document.getElementById("adminGalleryGrid");
        if (!grid) return;
        const token = localStorage.getItem("token");
        grid.innerHTML = "<p>Memuat...</p>";
        try {
            const resp = await fetch(API_GALERI_PUBLIK_URL, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const items = await resp.json();
            grid.innerHTML = "";

            if (items.length === 0) {
                grid.innerHTML = `<p style="color:#666; text-align:center; width:100%; margin-top:20px;">
                    Belum ada foto di galeri. Silakan tambahkan foto baru.
                </p>`;
                return;
            }

            items.forEach((item) => {
                const card = document.createElement("div");
                card.classList.add("photo-card");
                card.innerHTML = `
                    <img src="${imageUrl(item.gambar)}" alt="${item.judul}">
                    <div class="photo-card-info">
                        <h4>${item.judul}</h4>
                        <p>${item.deskripsi || 'Tidak ada deskripsi'}</p>
                    </div>
                    <div class="card-actions">
                        <button class="btn btn-secondary" onclick="editPhoto(${item.id})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn btn-danger" onclick="deletePhoto(${item.id})">
                            <i class="fas fa-trash"></i> Hapus
                        </button>
                    </div>
                `;
                grid.appendChild(card);
            });
        } catch (err) {
            console.error("Error loading gallery:", err);
            grid.innerHTML = "<p>Gagal memuat data galeri.</p>";
        }
    }
/* =========================
 * Upload Foto
 * ========================== */
const uploadForm = document.getElementById("uploadForm");
const fileInput = document.getElementById("fileInput");
const previewImage = document.getElementById("previewImage");
const filePreview = document.getElementById("filePreview");
const fileInfo = document.getElementById("fileInfo");
const uploadAlert = document.getElementById("uploadAlert");

if (fileInput) {
    fileInput.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;

        fileInfo.textContent = `File: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;
        const reader = new FileReader();
        reader.onload = (ev) => {
            previewImage.src = ev.target.result;
            filePreview.style.display = "block";
        };
        reader.readAsDataURL(file);
    });
}

if (uploadForm) {
    uploadForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("token");
        const uploadButton = document.getElementById("uploadButton");

        if (!fileInput.files[0]) {
            uploadAlert.innerHTML = `<div class="alert alert-danger">Silakan pilih file gambar.</div>`;
            return;
        }

        uploadButton.disabled = true;
        uploadButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Mengupload...';

        try {
            const formData = new FormData();
            formData.append("judul", document.getElementById("judul").value);
            formData.append("kategori", document.getElementById("kategori").value);
            formData.append("deskripsi", document.getElementById("deskripsi").value);
            formData.append("gambar", fileInput.files[0]); // ⬅️ ini wajib ada

            const resp = await fetch(API_GALERI_ADMIN_URL, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`, // biarkan fetch set Content-Type otomatis
                },
                body: formData,
            });

            const text = await resp.text(); // ambil dulu raw response
            console.log("Raw response:", text);

            let result;
            try {
                result = JSON.parse(text);
            } catch {
                result = { message: "Server error", raw: text };
            }

            if (resp.ok) {
                uploadAlert.innerHTML = `<div class="alert alert-success">${result.message || 'Foto berhasil diupload!'}</div>`;
                uploadForm.reset();
                filePreview.style.display = "none";

                // refresh galeri & dashboard
                loadAdminGallery();
                loadDashboardStats();
            } else {
                uploadAlert.innerHTML = `<div class="alert alert-danger">${result.message || 'Gagal upload foto.'}</div>`;
            }
        } catch (err) {
            console.error("Upload error:", err);
            uploadAlert.innerHTML = `<div class="alert alert-danger">Terjadi kesalahan saat mengupload foto.</div>`;
        } finally {
            uploadButton.disabled = false;
            uploadButton.innerHTML = '<i class="fas fa-upload"></i> Upload Foto';
        }
    });
}

    /* =========================
     * Edit & Delete Foto
     * ========================== */
    window.editPhoto = async (id) => {
        const token = localStorage.getItem("token");
        const newTitle = prompt("Masukkan judul baru:");
        const newDesc = prompt("Masukkan deskripsi baru:");
        if (!newTitle && !newDesc) return;

        try {
            const formData = new URLSearchParams();
            if (newTitle) formData.append("judul", newTitle);
            if (newDesc) formData.append("deskripsi", newDesc);

            const resp = await fetch(`${API_GALERI_ADMIN_URL}/${id}`, {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: formData,
            });

            if (resp.ok) {
                alert("Foto berhasil diupdate!");
                loadAdminGallery();
            } else {
                alert("Gagal update foto.");
            }
        } catch (err) {
            console.error("Edit error:", err);
            alert("Terjadi kesalahan saat mengedit foto.");
        }
    };

    window.deletePhoto = async (id) => {
        const token = localStorage.getItem("token");
        if (!confirm("Yakin hapus foto ini?")) return;

        try {
            const resp = await fetch(`${API_GALERI_ADMIN_URL}/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });

            if (resp.ok) {
                alert("Foto berhasil dihapus!");
                loadAdminGallery();
                loadDashboardStats();
            } else {
                alert("Gagal hapus foto.");
            }
        } catch (err) {
            console.error("Delete error:", err);
            alert("Terjadi kesalahan saat menghapus foto.");
        }
    };

    /* =========================
     * Init
     * ========================== */
    loadDashboardStats();
});
