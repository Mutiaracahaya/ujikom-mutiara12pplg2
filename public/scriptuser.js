document.addEventListener('DOMContentLoaded', () => {
    /* =========================
     * Konstanta & Helper
     * ========================== */
    const API_BASE = 'http://127.0.0.1:8000';
    const API_LOGIN_URL = `${API_BASE}/api/admin/login`;
    const API_LOGOUT_URL = `${API_BASE}/api/admin/logout`;
    const API_GALERI_URL = `${API_BASE}/api/admin/galeri`;
    // Menggunakan API_BASE langsung tanpa folder 'storage' karena sudah disatukan di fungsi imageUrl
    const STORAGE_BASE = `${API_BASE}`;
    const API_LIKE_URL = `${API_BASE}/api/galeri/like`;
    const API_COMMENT_URL = `${API_BASE}/api/galeri/comment`;
    const API_SAVE_URL = `${API_BASE}/api/galeri/save`;
    const API_GALERI_PUBLIK_URL = `${API_BASE}/api/galeri`;
    const API_USER_PROFILE_URL = `${API_BASE}/api/admin/profile`;

    // Cache profil publik admin yang dipakai di menu Profile & kartu galeri
    let PUBLIC_PROFILE_CACHE = null;

    async function fetchPublicProfile() {
        if (PUBLIC_PROFILE_CACHE) return PUBLIC_PROFILE_CACHE;

        // Default bila API gagal
        const fallback = {
            displayName: 'Kinderfield-Highfield School Bogor',
            photoUrl: '/img/logokinderfieldschool.jpg',
        };

        try {
            let resp = await fetch(API_USER_PROFILE_URL);
            if (resp.status === 401 && localStorage.getItem('token')) {
                resp = await fetch(API_USER_PROFILE_URL, {
                    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
                });
            }

            if (!resp.ok) {
                PUBLIC_PROFILE_CACHE = fallback;
                return PUBLIC_PROFILE_CACHE;
            }

            const data = await resp.json();
            const displayName = data?.school_name || data?.username || data?.name || fallback.displayName;
            const photoUrl = data?.photo_url || (data?.photo ? imageUrl(data.photo) : fallback.photoUrl);

            PUBLIC_PROFILE_CACHE = { displayName, photoUrl };
            return PUBLIC_PROFILE_CACHE;
        } catch (_) {
            PUBLIC_PROFILE_CACHE = fallback;
            return PUBLIC_PROFILE_CACHE;
        }
    }

    // **PERBAIKAN FUNGSI imageUrl()**
    // Fungsi ini sekarang menangani jalur gambar dari database (misalnya, `galeri/namafile.jpg`)
    // dan mengubahnya menjadi URL yang bisa diakses di web (misalnya, `http://127.0.0.1:8000/storage/galeri/namafile.jpg`)
    const imageUrl = (path) => {
        if (!path) return '';
        // Cek apakah path sudah lengkap, jika ya, gunakan langsung
        if (path.startsWith('http')) {
            return path;
        }
        // Pastikan path memiliki format yang benar setelah 'storage/'
        // Menggunakan regex untuk membersihkan `uploads/` jika ada
        const cleanedPath = path.replace(/^uploads\//, '');
        // Mengembalikan URL lengkap
        return `${STORAGE_BASE}/storage/${cleanedPath}`;
    };

/* =========================
 * Hero Slider Functionality
 * ========================== */
const slides = document.querySelectorAll('.slide');
let currentSlide = 0;
const totalSlides = slides.length;

function showSlide(index) {
    slides.forEach(slide => slide.classList.remove('active'));
    if (slides[index]) slides[index].classList.add('active');
}

function nextSlide() {
    currentSlide = (currentSlide + 1) % totalSlides;
    showSlide(currentSlide);
}

// Auto-play slider
let autoPlayInterval = setInterval(nextSlide, 5000);

/* =========================
 * Scroll to Photo Gallery Function - FIXED
 * ========================== */
function scrollToPhotoGallery() {
    // Cari photo-grid (dengan class, bukan ID karena di HTML menggunakan class)
    const photoGrid = document.querySelector('.photo-grid');

    if (!photoGrid) {
        console.warn('Photo grid tidak ditemukan');
        return;
    }

    // Hitung posisi scroll yang tepat
    const headerHeight = document.querySelector('header').offsetHeight || 0;
    const photoGridRect = photoGrid.getBoundingClientRect();
    const currentScrollTop = window.pageYOffset || document.documentElement.scrollTop;

    // Posisi target dengan offset untuk header dan sedikit ruang
    const targetScrollTop = photoGridRect.top + currentScrollTop - headerHeight - 50;

    // Scroll ke posisi target
    window.scrollTo({
        top: targetScrollTop,
        behavior: 'smooth'
    });

// [Moved] Submit handler dipindah ke global scope di bagian bawah file

    // Efek visual highlight
    photoGrid.style.transition = 'all 0.6s ease';
    photoGrid.style.boxShadow = '0 0 25px rgba(139, 44, 36, 0.4)';
    photoGrid.style.transform = 'scale(1.01)';

    setTimeout(() => {
        photoGrid.style.boxShadow = '';
        photoGrid.style.transform = 'scale(1)';
    }, 1500);
}

/* =========================
 * Event Listeners untuk Hero Buttons
 * ========================== */
document.addEventListener('DOMContentLoaded', function() {
    // Event listener untuk semua tombol hero
    const heroButtons = document.querySelectorAll('.hero-btn');
    heroButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();

            // Pastikan galeri sudah dimuat terlebih dahulu
            const photoGrid = document.querySelector('.photo-grid');
            if (photoGrid) {
                // Jika foto belum dimuat, tunggu sebentar
                const photoCards = photoGrid.querySelectorAll('.photo-card');
                if (photoCards.length === 0) {
                    // Trigger load gallery jika belum ada foto
                    if (typeof loadGallery === 'function') {
                        loadGallery();
                    }

                    // Tunggu foto dimuat, lalu scroll
                    setTimeout(() => {
                        scrollToPhotoGallery();
                    }, 800);
                } else {
                    // Foto sudah ada, langsung scroll
                    scrollToPhotoGallery();
                }
            }
        });
    });

    // Event listener khusus untuk tombol dengan ID scrollToGallery (backup)
    const scrollBtn = document.getElementById('scrollToGallery');
    if (scrollBtn) {
        scrollBtn.addEventListener('click', function(e) {
            e.preventDefault();
            scrollToPhotoGallery();
        });
    }
});

// Fallback: event delegation untuk tombol Edit Profile
document.addEventListener('click', (e) => {
    const btn = e.target.closest('#edit-profile-btn');
    const modal = document.getElementById('editProfileModal');
    if (btn && modal) {
        const unameEl = document.getElementById('profile-username');
        const descEl = document.getElementById('profile-description');
        const unameInput = document.getElementById('username');
        const descInput = document.getElementById('description');
        const fileInput = document.getElementById('profileImage');
        if (unameInput) unameInput.value = unameEl?.textContent || '';
        if (descInput) descInput.value = descEl?.textContent || '';
        if (fileInput) fileInput.value = '';
        modal.style.display = 'flex';
    }
});

/* =========================
 * Keyboard Navigation untuk Hero Slider
 * ========================== */
document.addEventListener('keydown', function(e) {
    if (e.key === 'ArrowLeft') {
        currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
        showSlide(currentSlide);
    } else if (e.key === 'ArrowRight') {
        nextSlide();
    }
});

/* =========================
 * Pause Slider on Hover
 * ========================== */
const heroSlider = document.querySelector('.hero-slider');
if (heroSlider) {
    heroSlider.addEventListener('mouseenter', () => {
        clearInterval(autoPlayInterval);
    });

    heroSlider.addEventListener('mouseleave', () => {
        autoPlayInterval = setInterval(nextSlide, 5000);
    });
}

/* =========================
 * Create Slide Indicators
 * ========================== */
function createSlideIndicators() {
    const heroSection = document.getElementById('hero');
    if (!heroSection || totalSlides === 0) return;

    const indicatorsContainer = document.createElement('div');
    indicatorsContainer.className = 'slide-indicators';
    indicatorsContainer.style.cssText = `
        position: absolute;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        gap: 10px;
        z-index: 10;
    `;

    for (let i = 0; i < totalSlides; i++) {
        const indicator = document.createElement('button');
        indicator.className = 'slide-indicator';
        indicator.style.cssText = `
            width: 12px;
            height: 12px;
            border-radius: 50%;
            border: 2px solid white;
            background: ${i === 0 ? 'white' : 'transparent'};
            cursor: pointer;
            transition: all 0.3s ease;
        `;

        indicator.addEventListener('click', () => {
            currentSlide = i;
            showSlide(currentSlide);
            updateIndicators();
            clearInterval(autoPlayInterval);
            autoPlayInterval = setInterval(nextSlide, 5000);
        });

        indicatorsContainer.appendChild(indicator);
    }

    heroSection.appendChild(indicatorsContainer);

    function updateIndicators() {
        const indicators = document.querySelectorAll('.slide-indicator');
        indicators.forEach((indicator, index) => {
            indicator.style.background = index === currentSlide ? 'white' : 'transparent';
        });
    }
}

// Initialize slide indicators
createSlideIndicators();

// Scroll otomatis ke footer saat pertama kali buka
window.addEventListener('load', () => {
    setTimeout(() => {
        window.scrollTo({
            top: document.body.scrollHeight,
            behavior: 'smooth'
        });
    }, 1000); // delay 1 detik sebelum mulai scroll
});

/* =========================
 * Additional CSS for Smooth Scrolling
 * ========================== */
const scrollCSS = `
    .photo-grid {
        scroll-margin-top: 120px;
    }

    .photo-card {
        transition: all 0.3s ease;
    }

    @keyframes photoGridHighlight {
        0% {
            box-shadow: 0 0 0 rgba(139, 44, 36, 0.3);
            transform: scale(1);
        }
        50% {
            box-shadow: 0 0 25px rgba(139, 44, 36, 0.5);
            transform: scale(1.02);
        }
        100% {
            box-shadow: 0 0 0 rgba(139, 44, 36, 0.3);
            transform: scale(1);
        }
    }

    @media (max-width: 768px) {
        .hero-section { height: 50vh; }
        .hero-text { padding: 15px 20px; }
        .hero-text h1 { font-size: 1.5rem; }
        .hero-btn { padding: 10px 20px; font-size: 14px; }
        .slide-indicators { bottom: 10px !important; }
    }
`;

// Inject CSS
const styleElement = document.createElement('style');
styleElement.textContent = scrollCSS;
document.head.appendChild(styleElement);


    /* =========================
     * Splash & Canvas animasi
     * (Tidak ada perubahan yang signifikan)
     * ========================== */
    const splashScreen = document.getElementById('splashScreen');
    const mainContent = document.getElementById('mainContent');
    const waveCanvas = document.getElementById('waveCanvas');
    const ctx = waveCanvas?.getContext('2d');
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    function setCanvasSize() {
        if (waveCanvas) {
            waveCanvas.width = window.innerWidth;
            waveCanvas.height = window.innerHeight;
        }
    }

    const waves = [];
    const numWaves = 15;
    const waveSpeed = 0.005;

    function initWaves() {
        waves.length = 0;
        for (let i = 0; i < numWaves; i++) {
            waves.push({
                x: Math.random() * (waveCanvas?.width || 0),
                y: Math.random() * (waveCanvas?.height || 0),
                radius: 10 + Math.random() * 50,
                color: `rgba(166, 193, 238, ${0.1 + Math.random() * 0.4})`,
                phase: Math.random() * Math.PI * 2
            });
        }
    }

    function draw() {
        if (!ctx) return;
        ctx.clearRect(0, 0, waveCanvas.width, waveCanvas.height);
        waves.forEach(wave => {
            const distance = Math.hypot(wave.x - mouseX, wave.y - mouseY);
            const influence = Math.max(0, 1 - distance / 200);
            const currentRadius = wave.radius + influence * 30;

            ctx.beginPath();
            ctx.arc(wave.x, wave.y, currentRadius, 0, Math.PI * 2);
            ctx.fillStyle = wave.color;
            ctx.fill();

            wave.x += Math.cos(wave.phase) * waveSpeed * 10;
            wave.y += Math.sin(wave.phase) * waveSpeed * 10;
            wave.phase += 0.01;

            if (wave.x > waveCanvas.width + wave.radius || wave.x < -wave.radius ||
                wave.y > waveCanvas.height + wave.radius || wave.y < -wave.radius) {
                wave.x = Math.random() * waveCanvas.width;
                wave.y = Math.random() * waveCanvas.height;
            }
        });
        requestAnimationFrame(draw);
    }

    if (waveCanvas) {
        waveCanvas.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });
    }

    window.addEventListener('resize', () => {
        setCanvasSize();
        initWaves();
    });

    setCanvasSize();
    initWaves();
    draw();

    setTimeout(() => {
        if (splashScreen) {
            splashScreen.style.opacity = '0';
            setTimeout(() => {
                splashScreen.style.visibility = 'hidden';
                if (mainContent) {
                    mainContent.classList.remove('hidden-content');
                    mainContent.classList.add('show-content');
                }
                document.body.style.overflowY = 'auto';
            }, 1000);
        }
    }, 3000);


   /* =========================
 * Auth (Login / Logout) & Modals
 * ========================== */
const authBtn = document.getElementById('auth-btn');
const authModal = document.getElementById('authModal');
const loginForm = document.getElementById('login-form');

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.style.display = 'none';
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.style.display = 'flex';
}

document.querySelectorAll('.close-btn').forEach(btn =>
    btn.addEventListener('click', (e) => {
        const modal = e.target.closest('.modal');
        if (modal) closeModal(modal.id);
    })
);

window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        closeModal(e.target.id);
    }
});

function checkAuthStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    // Hanya terapkan tampilan login admin jika modal admin tersedia (halaman index)
    if (!authModal || !authBtn) return;

    if (isLoggedIn) {
        authBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Logout';
        authBtn.classList.add('logout-btn');
        authBtn.onclick = handleLogout;
    } else {
        authBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login';
        authBtn.classList.remove('logout-btn');
        authBtn.onclick = handleLogin;
    }
}

function handleLogin() {
    openModal('authModal');
}

async function handleLogout() {
    const token = localStorage.getItem('token');
    if (token) {
        try {
            await fetch(API_LOGOUT_URL, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
        } catch (err) {
            console.error('Error saat logout:', err);
        }
    }
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('token');
    localStorage.removeItem('adminData');
    alert('Anda telah logout.');
    checkAuthStatus();
    showContent('gallery');
}

// Event klik authBtn hanya dipakai di halaman yang punya authModal (admin/index)
if (authBtn && authModal) {
    authBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        if (isLoggedIn) {
            handleLogout();
        } else {
            handleLogin();
        }
    });
}

// Form login admin hanya ada di halaman index (authModal)
if (loginForm && authModal) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        try {
            const resp = await fetch(API_LOGIN_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await resp.json();
            if (resp.ok) {
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('token', data.access_token);
                localStorage.setItem('adminData', JSON.stringify(data.admin || {}));
                alert('Login berhasil! Selamat datang, ' + (data.admin?.name || 'Admin'));
                checkAuthStatus();
                closeModal('authModal');
                showContent('gallery'); // ⬅ setelah login langsung ke galeri, bukan profile
            } else {
                alert('Login gagal: ' + (data.message || 'Email atau password salah.'));
            }
        } catch (err) {
            console.error(err);
            alert('Terjadi kesalahan saat menghubungi server.');
        }
    });
}

/* =========================
 * Navigasi konten
 * ========================== */
const navLinks = document.querySelectorAll('.sidebar a');
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const page = link.dataset.page;
        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

        // 🔹 Hanya "settings" yang butuh login, "profile" sekarang publik
        if (page === 'settings' && !isLoggedIn) {
            alert('Anda harus login sebagai admin untuk mengakses halaman ini.');
            handleLogin();
            return;
        }

        showContent(page);
    });
});

function showContent(page) {
    document.querySelectorAll('.main-content-area > section')
        .forEach(s => s.classList.add('hidden'));

    const contentToShow = document.getElementById(`${page}-content`);
    if (contentToShow) contentToShow.classList.remove('hidden');

    navLinks.forEach(l => l.classList.remove('active'));
    document.querySelector(`.sidebar a[data-page="${page}"]`)?.classList.add('active');

    if (page === 'gallery') loadGallery();
    if (page === 'settings') loadAdminPanel();
    if (page === 'profile') loadUserProfile();
}

/* =========================
 * Galeri Publik
 * ========================== */
async function loadGallery() {
    const grid = document.querySelector('.photo-grid');
    if (!grid) return;
    grid.innerHTML = '<p class="loading-text">Memuat galeri...</p>';

    try {
        const profile = await fetchPublicProfile();

        const resp = await fetch(API_GALERI_PUBLIK_URL);
        if (!resp.ok) throw new Error(`HTTP error! status: ${resp.status}`);

        const items = await resp.json();
        if (!Array.isArray(items) || items.length === 0) {
            grid.innerHTML = '<p class="muted">Belum ada foto.</p>';
            return;
        }

        grid.innerHTML = ''; // Bersihkan loading message
        items.forEach(item => {
            const card = document.createElement('div');
            card.classList.add('photo-card');
            card.setAttribute('role', 'listitem');
            const fullDesc = item.deskripsi || '';
            card.setAttribute('data-description', fullDesc);
            card.setAttribute('data-title', item.judul || '');

            const isLongDesc = fullDesc && fullDesc.length > 100;

            card.innerHTML = `
                <div class="post-author">
                    <img src="${profile.photoUrl || '/img/logokinderfieldschool.jpg'}" alt="${profile.displayName || 'User'}">
                    <span>${profile.displayName || 'User'}</span>
                </div>
                <img src="${imageUrl(item.gambar)}" alt="${item.judul || ''}">
                <div class="photo-card-info">
                    <h4>${item.judul || 'Tanpa Judul'}</h4>
                    <p class="photo-desc">${fullDesc || 'Tanpa Deskripsi'}</p>
                    ${isLongDesc ? `<button class="see-more-desc" data-id="${item.id}">Lihat selengkapnya</button>` : ''}
                </div>
                <div class="card-actions">
                    <div class="action-buttons">
                        <button class="btn-action btn-like" data-id="${item.id}" aria-label="Suka foto ini"><i class="far fa-heart"></i></button>
                        <button class="btn-action btn-comment" data-id="${item.id}" aria-label="Lihat komentar"><i class="far fa-comment"></i></button>
                        <button class="btn-action btn-save" data-id="${item.id}" aria-label="Simpan foto ini"><i class="far fa-bookmark"></i></button>
                    </div>
                </div>
                <div class="like-count">
                    <span id="like-count-${item.id}">0</span> suka • <span id="comment-count-${item.id}">0</span> komentar
                </div>
            `;
            grid.appendChild(card);
        });

        // Inisialisasi jumlah like dari server agar sinkron dengan admin
        fetch(`${API_BASE}/api/galeri/like/count`)
            .then(r => r.json())
            .then(counts => {
                if (Array.isArray(counts)) {
                    counts.forEach(({ galeri_id, count }) => {
                        const el = document.getElementById(`like-count-${galeri_id}`);
                        if (el) el.textContent = String(count);
                    });
                }
            })
            .catch(() => {});

        // Tandai foto yang sudah dilike oleh IP saat ini
        fetch(`${API_BASE}/api/galeri/like`)
            .then(r => r.json())
            .then(ids => {
                if (Array.isArray(ids)) {
                    ids.forEach(id => {
                        const btn = grid.querySelector(`.btn-like[data-id="${id}"]`);
                        if (btn) {
                            const icon = btn.querySelector('i');
                            icon.classList.remove('far');
                            icon.classList.add('fas');
                        }
                    });
                }
            })
            .catch(() => {});

        // Tambahkan event listener untuk setiap tombol
        grid.querySelectorAll('.btn-like').forEach(btn =>
            btn.addEventListener('click', (e) => toggleLike(e.currentTarget, e.currentTarget.dataset.id))
        );
        grid.querySelectorAll('.btn-comment').forEach(btn =>
            btn.addEventListener('click', (e) => {
                const photoId = e.currentTarget.dataset.id;
                openModal('commentModal');
                loadComments(photoId);
            })
        );
        grid.querySelectorAll('.btn-save').forEach(btn =>
            btn.addEventListener('click', (e) => toggleSave(e.currentTarget, e.currentTarget.dataset.id))
        );

    } catch (err) {
        console.error('Error fetching gallery:', err);
        grid.innerHTML = '<p class="error-text">Gagal memuat foto galeri. Pastikan server berjalan.</p>';
    }
}

/* =========================
 * Fungsionalitas Komentar per Foto
 * ========================== */

// Ambil elemen modal komentar
const commentInput   = document.getElementById("comment-input");
const commentName    = document.getElementById("comment-name");
const submitBtn      = document.getElementById("submit-comment-btn");
const commentsList   = document.getElementById("comments-list");
const commentMessage = document.getElementById("comment-message");
const commentCount   = document.getElementById("comment-count");
const galleryCommentCount = document.getElementById("gallery-comment-count");

let activeGaleriId = null;
let totalComments = 0;

// Mode campuran komentar
const isAdminLoggedInForComment = localStorage.getItem('isLoggedIn') === 'true';
let localUserDataForComment = null;
try {
    localUserDataForComment = JSON.parse(localStorage.getItem('userData') || 'null');
} catch (_) {
    localUserDataForComment = null;
}

const isUserLoggedInForComment = !!localUserDataForComment;
const isLoggedInForComment = isAdminLoggedInForComment || isUserLoggedInForComment;

// Sembunyikan input nama jika sudah punya identitas (admin atau user lokal)
if (commentName) {
    commentName.style.display = isLoggedInForComment ? 'none' : 'block';
}

function loadComments(galeriId) {
    if (!galeriId) return;

    activeGaleriId = galeriId;
    commentsList.innerHTML = "";
    totalComments = 0;

    fetch(`http://127.0.0.1:8000/api/galeri/${galeriId}/comment`)
        .then(response => response.json())
        .then(data => {
            console.log('Comment data:', data); // Debug log
            data.forEach(comment => {
                const newComment = document.createElement("div");
                newComment.classList.add("comment-item");
                const author = comment.author_name || comment.name || (comment.user_id ? `User #${comment.user_id}` : 'Anonim');
                
                // Check for admin status in different possible properties
                const isAdmin = comment.is_admin || 
                               comment.isAdmin || 
                               (comment.user && comment.user.is_admin) || 
                               (comment.user && comment.user.role === 'admin') ||
                               (comment.author_name && comment.author_name.includes('Kinderfield')); // Temporary fallback for testing
                
                const adminBadge = isAdmin ? '<span class="admin-badge">Admin</span>' : '';
                
                newComment.innerHTML = `
                    <p>
                        <span class="comment-author">
                            ${author}${adminBadge}
                        </span>
                        <span class="comment-text">${comment.comment}</span>
                    </p>`;
                commentsList.appendChild(newComment);
                totalComments++;
            });

            commentCount.textContent = `${totalComments} komentar`;

            const photoCard = document.querySelector(`.btn-comment[data-id="${galeriId}"]`)?.closest('.photo-card');
            if (photoCard) {
                const galleryCount = photoCard.querySelector('.like-count span#comment-count-' + galeriId);
                if (galleryCount) galleryCount.textContent = totalComments;
            }
        })
        .catch(error => console.error("Error saat ambil komentar:", error));
}

function postComment() {
    const commentText = commentInput.value.trim();
    const manualNameText = commentName ? commentName.value.trim() : '';

    if (!activeGaleriId) return alert('Foto belum dipilih.');
    if (commentText === "") {
        commentMessage.innerHTML = "<p style='color:red;'>Komentar wajib diisi!</p>";
        return;
    }

    const payload = {
        galeri_id: activeGaleriId,
        comment: commentText,
    };

    // Get user data from localStorage if available
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');
    
    // Determine the name to use
    if (userData && userData.name) {
        // User is logged in, use their name
        payload.name = userData.name;
        payload.author_name = userData.name;
    } else if (isAdminLoggedInForComment) {
        // Admin login: let backend use Auth::user()->name
    } else if (isUserLoggedInForComment && localUserDataForComment?.name) {
        // User login via modal: use name from localStorage.userData
        payload.name = localUserDataForComment.name;
        payload.author_name = localUserDataForComment.name;
    } else if (manualNameText) {
        // No login: use manual name from input
        payload.name = manualNameText;
        payload.author_name = manualNameText;
    }

    fetch("http://127.0.0.1:8000/api/galeri/comment", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
        },
        body: JSON.stringify(payload)
    })
    .then(async response => {
        let data;
        try { data = await response.json(); } catch { data = {}; }

        if (!response.ok) {
            const msg = data.message || 'Komentar gagal disimpan di server.';
            throw new Error(msg);
        }

        const newComment = document.createElement("div");
        newComment.classList.add("comment-item");
        const author = data.author_name || data.name || nameText || 'Anonim';
        const content = (data.comment && (data.comment.comment || data.comment)) || data.comment_text || commentText;
        newComment.innerHTML = `<p><strong>${author}:</strong> ${content}</p>`;
        commentsList.appendChild(newComment);
        totalComments++;
        commentCount.textContent = `${totalComments} komentar`;

        const photoCard = document.querySelector(`.btn-comment[data-id="${activeGaleriId}"]`)?.closest('.photo-card');
        if (photoCard) {
            const galleryCount = photoCard.querySelector('.like-count span#comment-count-' + activeGaleriId);
            if (galleryCount) galleryCount.textContent = totalComments;
        }

        commentMessage.innerHTML = "<p style='color:green;'>Komentar berhasil dikirim!</p>";
        commentInput.value = "";
        commentName.value = "";
        setTimeout(() => commentMessage.innerHTML = "", 3000);
    })
    .catch(error => {
        console.error("Error:", error);
        commentMessage.innerHTML = `<p style='color:red;'>Terjadi kesalahan saat mengirim komentar: ${error.message}</p>`;
    });
}

submitBtn?.addEventListener("click", postComment);

/* =========================
 * Like & Save
 * ========================== */
async function toggleLike(btn, photoId) {
    try {
        const resp = await fetch(API_LIKE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ galeri_id: photoId })
        });

        const data = await resp.json();
        if (!resp.ok) throw new Error(data.message || 'Gagal melakukan like.');

        const icon = btn.querySelector('i');
        const likeCountEl = document.getElementById(`like-count-${photoId}`);
        const currentLikes = likeCountEl ? parseInt(likeCountEl.textContent) || 0 : 0;

        if (data.status === 'liked') {
            icon.classList.remove('far');
            icon.classList.add('fas');
            if (likeCountEl) likeCountEl.textContent = String(currentLikes + 1);
        } else if (data.status === 'unliked') {
            icon.classList.remove('fas');
            icon.classList.add('far');
            if (likeCountEl) likeCountEl.textContent = String(Math.max(0, currentLikes - 1));
        }

    } catch (err) {
        console.error('Error toggle like:', err);
        alert('Terjadi kesalahan saat menyukai foto. ' + err.message);
    }
}

async function toggleSave(btn, photoId) {
    try {
        const photoCard = btn.closest('.photo-card');
        if (!photoCard) return alert('Terjadi kesalahan saat menyimpan foto.');

        const imgElement = photoCard.querySelector(':scope > img');
        const imageUrl = imgElement ? imgElement.src : null;

        if (!imageUrl || imageUrl.includes('logokinderfieldschool.jpg')) {
            alert('Tidak dapat menemukan gambar postingan untuk diunduh.');
            return;
        }

        const photoTitle = photoCard.getAttribute('data-title') || 'galeri-sekolah';
        const link = document.createElement('a');
        link.href = imageUrl;
        link.download = `${photoTitle}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        alert(`Foto "${photoTitle}" berhasil disimpan!`);

    } catch (err) {
        console.error('Error saat menyimpan foto:', err);
        alert('Terjadi kesalahan saat mencoba menyimpan foto.');
    }
}

/* =========================
 * Pencarian
 * ========================== */
const searchInput = document.getElementById('searchInput');
const photoGrid = document.getElementById('photoGrid');

if (searchInput && photoGrid) {
    searchInput.addEventListener('keyup', function(e) {
        const searchText = e.target.value.toLowerCase();
        const photoCards = photoGrid.querySelectorAll('.photo-card');

        photoCards.forEach(card => {
            const cardTitle = (card.getAttribute('data-title') || '').toLowerCase();
            const cardDesc = (card.getAttribute('data-description') || '').toLowerCase();
            card.style.display = (cardTitle.includes(searchText) || cardDesc.includes(searchText)) ? 'block' : 'none';
        });
    });
}


    /* =========================
     * Panel Admin (Settings)
     * ========================== */
    const addPhotoForm = document.getElementById('add-photo-form');

    async function loadAdminPanel() {
        const list = document.getElementById('admin-photo-list');
        list.innerHTML = '';
        const token = localStorage.getItem('token');
        if (!token) {
            list.innerHTML = '<li class="error-text">Anda tidak memiliki akses. Silakan login.</li>';
            return;
        }
        try {
            const resp = await fetch(API_GALERI_URL, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (resp.status === 401) {
                alert('Sesi Anda habis. Silakan login ulang.');
                handleLogout();
                return;
            }
            if (!resp.ok) throw new Error(`HTTP error! status: ${resp.status}`);
            const items = await resp.json();
            if (!Array.isArray(items) || items.length === 0) {
                list.innerHTML = '<li class="muted">Belum ada data.</li>';
                return;
            }
            items.forEach(item => {
                const li = document.createElement('li');
                li.innerHTML = `
                    <div class="photo-item-details">
                        <img src="${imageUrl(item.gambar)}" alt="${item.judul || ''}">
                        <span><strong>${item.judul || '-'}</strong><br>${item.deskripsi || ''}</span>
                    </div>
                    <div class="actions">
                        <button class="edit-btn" data-id="${item.id}">Edit</button>
                        <button class="delete-btn" data-id="${item.id}">Hapus</button>
                    </div>
                `;
                list.appendChild(li);
            });
            list.addEventListener('click', (e) => {
                if (e.target.classList.contains('edit-btn')) {
                    handleEdit(e.target.dataset.id);
                }
                if (e.target.classList.contains('delete-btn')) {
                    handleDelete(e.target.dataset.id);
                }
            });
        } catch (err) {
            console.error('Error fetching admin panel:', err);
            list.innerHTML = '<li class="error-text">Gagal memuat daftar foto admin.</li>';
        }
    }

    if (addPhotoForm) {
        addPhotoForm.addEventListener("submit", async function (e) {
            e.preventDefault();
            const formData = new FormData();
            formData.append("judul", document.getElementById("add-photo-title").value);
            formData.append("deskripsi", document.getElementById("add-photo-desc").value);
            formData.append("gambar", document.getElementById("add-photo-file").files[0]);
            try {
                const res = await fetch(API_GALERI_URL, {
                    method: "POST",
                    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
                    body: formData,
                });
                const data = await res.json();
                if (res.ok) {
                    alert("Foto berhasil ditambahkan!");
                    loadAdminPanel();
                } else {
                    alert("Gagal menambahkan foto: " + (data.message || ""));
                }
            } catch (err) {
                console.error(err);
                alert("Terjadi kesalahan saat upload.");
            }
        });
    }

    async function handleEdit(id) {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('Anda tidak memiliki akses. Silakan login.');
        handleLogout();
        return;
    }

    try {
        // 1. Ambil data item yang akan diedit dari API
        const resp = await fetch(`${API_GALERI_URL}/${id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!resp.ok) {
            const errorData = await resp.json();
            throw new Error(errorData.message || 'Gagal mengambil data foto.');
        }

        const currentItem = await resp.json();

        // 2. Minta judul dan deskripsi baru dari pengguna, dengan nilai default yang sudah ada
        const newTitle = prompt('Masukkan judul baru:', currentItem.judul);
        if (newTitle === null) return; // Pengguna membatalkan

        const newDescription = prompt('Masukkan deskripsi baru:', currentItem.deskripsi);
        if (newDescription === null) return; // Pengguna membatalkan

        // 3. Kirim data yang diperbarui ke API
        const updateResp = await fetch(`${API_GALERI_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ judul: newTitle, deskripsi: newDescription })
        });

        const updateData = await updateResp.json();
        if (!updateResp.ok) throw new Error(updateData.message || 'Gagal memperbarui foto.');

        alert('Foto berhasil diperbarui.');
        loadAdminPanel();
    } catch (e) {
        console.error('Error saat mengedit foto:', e);
        alert('Terjadi kesalahan saat memperbarui foto: ' + e.message);
    }
}

    async function handleDelete(id) {
        if (!confirm('Apakah Anda yakin ingin menghapus foto ini?')) return;
        const token = localStorage.getItem('token');
        try {
            const resp = await fetch(`${API_GALERI_URL}/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (resp.status === 401) {
                alert('Sesi Anda habis. Silakan login ulang.');
                handleLogout();
                return;
            }
            const data = await resp.json();
            if (!resp.ok) throw new Error(data.message || 'Terjadi kesalahan.');
            alert('Foto berhasil dihapus.');
            loadAdminPanel();
        } catch (e) {
            console.error(e);
            alert('Terjadi kesalahan saat menghapus foto.');
        }
    }

   /* =========================
 * Profil Publik (User.html)
 * ========================== */
async function loadUserProfile() {
    const profileUsername = document.getElementById('profile-username');
    const profileName = document.getElementById('profile-name-ig');
    const profileDesc = document.getElementById('profile-description');
    const profileGrid = document.getElementById('profile-grid');
    const profilePic = document.getElementById('profile-pic-img');

    // Tombol edit hanya tampil jika login
    const editProfileBtn = document.getElementById('edit-profile-btn');
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    if (editProfileBtn) editProfileBtn.style.display = isLoggedIn ? 'inline-block' : 'none';

    // Default data (publik)
    if (profileUsername) profileUsername.textContent = 'Kinderfield-Highfield School Bogor';
    if (profileName) profileName.textContent = 'Kinderfield-Highfield School Bogor';
    if (profileDesc) profileDesc.textContent = 'bogor@kinderfield.sch.id';
    if (profilePic) profilePic.src = '/img/logokinderfieldschool.jpg';

    // Coba muat profil secara publik (tanpa login). Jika 401, coba pakai token bila ada.
    try {
        let resp = await fetch(API_USER_PROFILE_URL);
        if (resp.status === 401 && localStorage.getItem('token')) {
            resp = await fetch(API_USER_PROFILE_URL, { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } });
        }
        if (resp.ok) {
            const data = await resp.json();
            if (data) {
                if (profileUsername && (data.school_name || data.username)) profileUsername.textContent = data.school_name || data.username;
                if (profileName && (data.school_name || data.name)) profileName.textContent = data.school_name || data.name;
                if (profileDesc && (data.bio || data.description)) profileDesc.textContent = data.bio || data.description;
                if (profilePic && (data.photo || data.photo_url)) profilePic.src = data.photo_url || imageUrl(data.photo);
            }
        }
    } catch (_) { /* fallback to defaults */ }

    // Tampilkan foto galeri publik
    if (profileGrid) {
        profileGrid.innerHTML = '<p class="loading-text">Memuat foto...</p>';
        try {
            const resp = await fetch(`${API_BASE}/api/galeri`);
            if (!resp.ok) throw new Error(`HTTP error! status: ${resp.status}`);
            const items = await resp.json();

            profileGrid.innerHTML = '';
            if (!Array.isArray(items) || items.length === 0) {
                profileGrid.innerHTML = '<p class="muted">Belum ada foto.</p>';
                return;
            }

            items.forEach(item => {
                const img = document.createElement('img');
                img.src = imageUrl(item.gambar);
                img.alt = item.judul || 'Galeri Sekolah';
                img.classList.add('profile-photo');
                profileGrid.appendChild(img);
            });
        } catch (e) {
            console.error('Error fetching user profile photos:', e);
            profileGrid.innerHTML = '<p class="error-text">Gagal memuat foto.</p>';
        }
    }
}

// Edit profile (modal + API)
document.addEventListener('DOMContentLoaded', () => {
    const editBtn = document.getElementById('edit-profile-btn');
    const modal = document.getElementById('editProfileModal');
    const closeModalBtn = document.getElementById('closeModal');
    const form = document.getElementById('editProfileForm');

    if (editBtn) {
        editBtn.addEventListener('click', async () => {
            // Prefill from current DOM/API
            const unameEl = document.getElementById('profile-username');
            const descEl = document.getElementById('profile-description');
            document.getElementById('username').value = unameEl?.textContent || '';
            document.getElementById('description').value = descEl?.textContent || '';
            modal.style.display = 'flex';
        });
    }

    if (closeModalBtn) closeModalBtn.addEventListener('click', () => modal.style.display = 'none');
    window.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const newUsername = document.getElementById('username').value.trim();
            const newDesc = document.getElementById('description').value.trim();
            const fileInput = document.getElementById('profileImage');

            const applyToDOM = () => {
                const unameEl = document.getElementById('profile-username');
                const descEl = document.getElementById('profile-description');
                const picEl = document.getElementById('profile-pic-img');
                if (unameEl && newUsername) unameEl.textContent = newUsername;
                if (descEl) descEl.textContent = newDesc || '';
                if (fileInput.files[0]) {
                    const reader = new FileReader();
                    reader.onload = (ev) => { if (picEl) picEl.src = ev.target.result; };
                    reader.readAsDataURL(fileInput.files[0]);
                }
            };

            // Try API update
            const token = localStorage.getItem('token');
            if (localStorage.getItem('isLoggedIn') === 'true' && token) {
                try {
                    const fd = new FormData();
                    if (newUsername) fd.append('school_name', newUsername);
                    if (newDesc) fd.append('bio', newDesc);
                    if (fileInput.files[0]) fd.append('photo', fileInput.files[0]);

                    const resp = await fetch(API_USER_PROFILE_URL, {
                        method: 'POST',
                        headers: { 'Authorization': `Bearer ${token}` },
                        body: fd
                    });

                    if (!resp.ok) throw new Error('Gagal menyimpan profil.');
                    applyToDOM();
                    alert('Profil berhasil diperbarui.');
                    modal.style.display = 'none';
                    return;
                } catch (err) {
                    console.warn('Gagal update via API, fallback ke localStorage:', err);
                }
            }

            // Fallback: simpan local
            if (newUsername) localStorage.setItem('profile_username', newUsername);
            localStorage.setItem('profile_description', newDesc || '');
            if (fileInput.files[0]) {
                const reader = new FileReader();
                reader.onload = (e2) => localStorage.setItem('profile_photo_dataurl', e2.target.result);
                reader.readAsDataURL(fileInput.files[0]);
            }
            applyToDOM();
            alert('Profil disimpan secara lokal.');
            modal.style.display = 'none';
        });
    }
});


    /* =========================
     * Init
     * ========================== */
    checkAuthStatus();
    showContent('gallery');


            // Smooth scroll for navigation
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', function (e) {
                    const href = this.getAttribute('href');
                    if (!href || href === '#') return; // abaikan href kosong
                    e.preventDefault();
                    const target = document.querySelector(href);
                    if (target) {
                        target.scrollIntoView({ behavior: 'smooth' });
                    }
                });
            });

            // Header scroll effect
            window.addEventListener('scroll', function() {
                const header = document.querySelector('.header');
                if (!header) return;
                if (window.scrollY > 100) {
                    header.style.background = 'rgba(255, 255, 255, 0.98)';
                    header.style.boxShadow = '0 2px 20px rgba(0,0,0,0.1)';
                } else {
                    header.style.background = 'rgba(255, 255, 255, 0.95)';
                    header.style.boxShadow = 'none';
                }
            });
        });

       // Auto smooth scroll saat website dibuka
window.addEventListener("load", () => {
    // Tunggu setelah splash screen selesai
    setTimeout(() => {
        // Mulai dari posisi paling atas
        window.scrollTo({
            top: 0,
            behavior: 'instant'
        });

        // Hitung tinggi total halaman
        const totalHeight = document.body.scrollHeight - window.innerHeight;
        const scrollDistance = Math.min(totalHeight, 800); // Maksimal scroll 800px

        // Animasi scroll bertahap yang halus
        let currentPosition = 0;
        const duration = 1000; // 1 detik
        const startTime = performance.now();

        function smoothAutoScroll(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Easing function untuk gerakan yang lebih halus (ease-out)
            const easeOut = 1 - Math.pow(1 - progress, 3);

            currentPosition = scrollDistance * easeOut;

            window.scrollTo({
                top: currentPosition,
                behavior: 'instant'
            });

            if (progress < 1) {
                requestAnimationFrame(smoothAutoScroll);
            }
        }

        // Mulai animasi scroll
        requestAnimationFrame(smoothAutoScroll);

    }, 3500); // Tunggu sampai splash screen selesai (3 detik + 0.5 detik buffer)
});

// Smooth scroll for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (!href || href === '#') return;
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Header scroll effect
window.addEventListener('scroll', function() {
    const header = document.querySelector('header'); // Perbaiki selector
    if (header) {
        if (window.scrollY > 100) {
            header.style.background = 'rgba(255, 255, 255, 0.98)';
            header.style.boxShadow = '0 2px 20px rgba(0,0,0,0.1)';
        } else {
            header.style.background = 'rgba(255, 255, 255, 0.95)';
            header.style.boxShadow = 'none';
        }
    }
});



// Alternatif yang lebih sederhana jika yang atas terlalu kompleks:
// window.addEventListener("load", () => {
//     setTimeout(() => {
//         // Scroll perlahan ke bawah sedikit
//         window.scrollTo({
//             top: 300, // Scroll 300px dari atas
//             behavior: "smooth"
//         });
//



// SOLUSI SEDERHANA - Tambahkan kode ini di bagian bawah script.js Anda
// (JANGAN ganti kode yang sudah ada, hanya TAMBAHKAN ini)

document.addEventListener('DOMContentLoaded', function() {

    // Tunggu sampai semua elemen dimuat
    setTimeout(function() {

        // Cari semua tombol dengan class hero-btn
        const heroButtons = document.querySelectorAll('.hero-btn');

        heroButtons.forEach(function(button) {
            // Hapus event listener yang mungkin sudah ada
            button.removeEventListener('click', arguments.callee);

            // Tambahkan event listener baru
            button.addEventListener('click', function(event) {
                event.preventDefault();

                console.log('Tombol diklik!'); // Debug

                // Cari photo-grid
                const photoGrid = document.querySelector('.photo-grid');

                if (photoGrid) {
                    // Hitung posisi
                    const headerHeight = document.querySelector('header') ? document.querySelector('header').offsetHeight : 100;
                    const targetPosition = photoGrid.offsetTop - headerHeight - 50;

                    console.log('Scroll ke posisi:', targetPosition); // Debug

                    // Scroll ke posisi target
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });

                    // Efek highlight
                    setTimeout(function() {
                        photoGrid.style.boxShadow = '0 0 20px rgba(139, 44, 36, 0.5)';
                        setTimeout(function() {
                            photoGrid.style.boxShadow = '';
                        }, 2000);
                    }, 500);

                } else {
                    console.log('Photo grid tidak ditemukan'); // Debug
                    alert('Foto belum dimuat. Coba lagi setelah halaman selesai loading.');
                }
            });
        });

    }, 1000); // Tunggu 1 detik setelah DOM ready

});

// Backup: Jika tombol memiliki ID scrollToGallery
document.addEventListener('DOMContentLoaded', function() {
    const scrollBtn = document.getElementById('scrollToGallery');
    if (scrollBtn) {
        scrollBtn.onclick = function(e) {
            e.preventDefault();

            const photoGrid = document.querySelector('.photo-grid');
            if (photoGrid) {
                const headerHeight = 100; // Approximate header height
                const targetPosition = photoGrid.offsetTop - headerHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        };
    }
});

// Handler global untuk zoom gambar + caption judul & deskripsi
document.addEventListener("click", e => {
  const img = e.target.closest("img");
  if (!img) return;

  // hindari gambar kecil (logo, ikon)
  if (img.width < 120 || img.height < 120) return;

  const modal = document.getElementById("imageModal");
  const modalImg = document.getElementById("fullImage");
  const titleEl = document.getElementById("fullImageTitle");
  const descEl = document.getElementById("fullImageDescription");

  if (!modal || !modalImg) return;

  // Cari card terdekat untuk mengambil judul & deskripsi
  const card = img.closest('.photo-card');
  const title = card ? (card.getAttribute('data-title') || '') : '';
  const desc = card ? (card.getAttribute('data-description') || '') : '';

  if (titleEl) titleEl.textContent = title || '';
  if (descEl) descEl.textContent = desc || '';

  modal.style.display = "flex";
  modalImg.src = img.src;
  document.body.style.overflow = "hidden";
});

// Handler "Lihat selengkapnya" untuk deskripsi panjang (user.html)
// Sekarang hanya melebarkan teks deskripsi di dalam kartu, TIDAK membuka modal komentar.
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.see-more-desc');
  if (!btn) return;

  const card = btn.closest('.photo-card');
  if (!card) return;

  const descEl = card.querySelector('.photo-desc');
  if (!descEl) return;

  const fullDesc = card.getAttribute('data-description') || '';
  const isExpanded = descEl.dataset.expanded === 'true';

  if (isExpanded) {
    // Kembali ke mode singkat (CSS clamp)
    descEl.textContent = fullDesc || 'Tanpa Deskripsi';
    descEl.dataset.expanded = 'false';
    btn.textContent = 'Lihat selengkapnya';
    descEl.classList.remove('expanded');
  } else {
    // Tampilkan deskripsi penuh di dalam kartu
    descEl.textContent = fullDesc || 'Tanpa Deskripsi';
    descEl.dataset.expanded = 'true';
    btn.textContent = 'Tutup';
    descEl.classList.add('expanded');
  }
});

const imageModalEl = document.getElementById("imageModal");
const imageModalClose = document.querySelector(".close-modal");

if (imageModalClose) {
  imageModalClose.onclick = () => {
    if (!imageModalEl) return;
    imageModalEl.style.display = "none";
    document.body.style.overflow = "auto";
  };
}

if (imageModalEl) {
  imageModalEl.onclick = e => {
    if (e.target.id === "imageModal") {
      imageModalEl.style.display = "none";
      document.body.style.overflow = "auto";
    }
  };
}

  // Global submit handler to ensure preventDefault and API update
  document.addEventListener('submit', async (e) => {
    const form = e.target;
    if (!form || form.id !== 'editProfileForm') return;
    e.preventDefault();

    const newUsername = document.getElementById('username').value.trim();
    const newDesc = document.getElementById('description').value.trim();
    const fileInput = document.getElementById('profileImage');
    const modal = document.getElementById('editProfileModal');

    const token = localStorage.getItem('token');
    if (localStorage.getItem('isLoggedIn') === 'true' && token) {
      try {
        const fd = new FormData();
        if (newUsername) fd.append('school_name', newUsername);
        if (newDesc) fd.append('bio', newDesc);
        if (fileInput.files[0]) fd.append('photo', fileInput.files[0]);

        const resp = await fetch('http://127.0.0.1:8000/api/admin/profile', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
          body: fd
        });
        if (!resp.ok) {
          let errBody;
          try { errBody = await resp.clone().json(); } catch (_) { try { errBody = await resp.text(); } catch (_) { errBody = null; } }
          console.error('Update profile API failed', { status: resp.status, body: errBody });
          const message = (errBody && errBody.message) ? errBody.message : `Gagal menyimpan profil. (status ${resp.status})`;
          throw new Error(message);
        }
        const result = await resp.json();

        const unameEl = document.getElementById('profile-username');
        const nameEl = document.getElementById('profile-name-ig');
        const descEl = document.getElementById('profile-description');
        const picEl = document.getElementById('profile-pic-img');
        if (unameEl && (result.school_name || newUsername)) unameEl.textContent = result.school_name || newUsername;
        if (nameEl && (result.school_name || newUsername)) nameEl.textContent = result.school_name || newUsername;
        if (descEl) descEl.textContent = result.bio ?? newDesc ?? '';
        if (picEl && (result.photo_url || result.photo)) {
          const newSrc = (result.photo_url || imageUrl(result.photo)) + `?v=${Date.now()}`;
          picEl.src = newSrc;
        }

        try { await loadUserProfile(); } catch(_) {}
        alert('Profil berhasil diperbarui.');
        if (modal) modal.style.display = 'none';
        return;
      } catch (err) {
        console.warn('Update profil via API gagal (fallback lokal):', err);
      }
    }

    // Fallback localStorage
    if (newUsername) localStorage.setItem('profile_username', newUsername);
    localStorage.setItem('profile_description', newDesc || '');
    if (fileInput.files[0]) {
      const r = new FileReader();
      r.onload = (e2) => localStorage.setItem('profile_photo_dataurl', e2.target.result);
      r.readAsDataURL(fileInput.files[0]);
    }
    const unameEl = document.getElementById('profile-username');
    const nameEl = document.getElementById('profile-name-ig');
    const descEl = document.getElementById('profile-description');
    const picEl = document.getElementById('profile-pic-img');
    if (unameEl && newUsername) unameEl.textContent = newUsername;
    if (nameEl && newUsername) nameEl.textContent = newUsername;
    if (descEl) descEl.textContent = newDesc || '';
    alert('Profil disimpan secara lokal.');
    if (modal) modal.style.display = 'none';
  });
