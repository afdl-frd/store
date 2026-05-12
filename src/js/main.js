
// --- 1. FUNGSI LOAD DATA PRODUK ---
async function loadProducts() {
    const container = document.getElementById('product-container');
    try {
        const response = await fetch('src/product/product.json'); 
        if (!response.ok) throw new Error('File JSON tidak ditemukan');
        const products = await response.json();

        // Menggunakan map agar proses render lebih efisien dan rapi
        container.innerHTML = products.map(p => `
            <div class="card-wrapper">
                <div class="product-card">
                    <h3>${p.name}</h3>
                    <img src="${p.thumbnail}" alt="${p.name}" style="width: 100%; border-radius: 8px; margin-bottom: 10px; height: 150px; object-fit: cover;">
                    <p style="font-size: 0.8rem; margin: 10px 0; opacity: 0.8;">${p.desc}</p>
                    <button class="btn-preview" onclick="openPreview('${p.url}')">Coba Sekarang</button>
                </div>
            </div>
        `).join('');

    } catch (error) {
        console.error("Detail Error:", error);
        container.innerHTML = `<p style="padding: 20px;">Gagal memuat produk. Pastikan file JSON tersedia.</p>`;
    } finally {
        hideLoader();
    }
}

// --- Tambahkan ini di dalam atau setelah loadProducts selesai dirender ---

const container = document.getElementById('product-container');
let lastPos = container.scrollTop;

container.addEventListener('scroll', () => {
    const newPos = container.scrollTop;
    const diff = newPos - lastPos;
    
    // Hitung kecepatan dan batasi agar tidak terlalu ekstrem
    // Math.abs agar baik scroll atas maupun bawah, kartu tetap memendek
    const speed = Math.min(Math.abs(diff) * 0.002, 0.4); 
    const squeeze = 1 - speed; // Menghasilkan nilai antara 1.0 sampai 0.6

    // Targetkan wrapper untuk efek memendek
const wrappers = document.querySelectorAll('.card-wrapper');
wrappers.forEach(w => {
    w.style.transform = `scaleY(${squeeze})`;
});
    lastPos = newPos;

    // Kembalikan ke ukuran semula (scaleY: 1) saat berhenti scroll
    clearTimeout(container.squeezeTimeout);
    container.squeezeTimeout = setTimeout(() => {
        cards.forEach(card => {
            card.style.transform = "scaleY(1)";
        });
    }, 150); // Durasi kembali ke normal
});

// --- 2. SISTEM NAVIGASI HALAMAN ---
function showPage(pageId, element) {
    // Sembunyikan semua section
    document.querySelectorAll('section').forEach(s => s.classList.remove('active'));
    
    // Tampilkan halaman target
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
    }

    // Reset dan Aktifkan Animasi Titik (Nav-Dot)
    document.querySelectorAll('.nav-dot').forEach(dot => {
        dot.classList.remove('active-dot');
    });
    
    if (element) {
        const dot = element.querySelector('.nav-dot');
        if (dot) {
            dot.style.animation = 'none';
            dot.offsetHeight; // trigger reflow untuk restart animasi
            dot.style.animation = null; 
            dot.classList.add('active-dot');
        }
    }
}

// --- 3. PREVIEW MODAL & TOGGLE DEVICE MODE ---
function openPreview(url) {
    const modal = document.getElementById('previewModal');
    const container = document.getElementById('modalFrameContainer');
    const iframe = document.getElementById('previewFrame');

    iframe.src = url;
    modal.style.display = 'flex';

    // Optimasi tampilan awal untuk mobile
    if (window.innerWidth < 600) {
        container.style.width = "95vw";
        container.style.height = "300px"; 
    }
}

function closePreview() {
    const modal = document.getElementById('previewModal');
    const iframe = document.getElementById('previewFrame');
    modal.style.display = 'none';
    iframe.src = ''; // Clear source agar tidak membebani memori
}

function toggleMode(mode) {
    const container = document.getElementById('modalFrameContainer');
    if(mode === 'mobile') {
        container.style.width = "375px";
        container.style.height = "667px";
    } else {
        // Mode Desktop
        if (window.innerWidth < 600) {
            container.style.width = "95vw";
            container.style.height = "300px";
        } else {
            container.style.width = "90%";
            container.style.height = "80%";
        }
    }
}

// --- 4. SISTEM PENGATURAN (STORAGE & PREFERENCES) ---
const Config = {
    init() {
        this.themeToggle = document.getElementById('theme-toggle');
        this.langToggle = document.getElementById('lang-toggle');
        
        if (this.themeToggle && this.langToggle) {
            this.loadSettings();
            // Listener untuk perubahan toggle
            this.themeToggle.addEventListener('change', () => this.saveSettings());
            this.langToggle.addEventListener('change', () => this.saveSettings());
        }
    },

    saveSettings() {
        const settings = {
            nightMode: this.themeToggle.checked, // true = Light, false = Dark
            english: this.langToggle.checked
        };
        localStorage.setItem('web_prefs', JSON.stringify(settings));
        this.applySettings(settings);
    },

    loadSettings() {
        const saved = localStorage.getItem('web_prefs');
        if (saved) {
            const settings = JSON.parse(saved);
            this.themeToggle.checked = settings.nightMode;
            this.langToggle.checked = settings.english;
            this.applySettings(settings);
        }
    },

    applySettings(settings) {
    const allTexts = document.querySelectorAll('h1, h2, h3, p, span, .nav-item p, .nav-item span');

    if (settings.nightMode) {
        // --- MODE TERANG (Light Mode) ---
        document.body.classList.add('light-mode');
        
        // semua teks jadi HITAM
        allTexts.forEach(el => {
            el.style.color = "#ffffff";
            el.style.opacity = "1"; // Menghilangkan efek abu-abu/transparan
        });
    } else {
        // --- MODE GELAP (Dark Mode) ---
        document.body.classList.remove('light-mode');
        
        // Paksa semua teks jadi PUTIH SOLID lewat JS
        allTexts.forEach(el => {
            el.style.color = "#000000";
            el.style.opacity = "1";
        });
    }
}
};

// Fungsi Clear Cache & Reset
function clearWebCache() {
    if(confirm("Hapus semua pengaturan dan cache?")) {
        localStorage.clear();
        alert("Cache dibersihkan!");
        window.location.reload();
    }
}

// --- 5. LOADER CONTROL ---
function hideLoader() {
    const loader = document.getElementById('loader-wrapper');
    if (loader) {
        loader.classList.add('loader-hidden');
        setTimeout(() => {
            loader.style.display = 'none';
        }, 800); // Sesuai dengan durasi transisi di CSS
    }
}

// --- 6. INISIALISASI UTAMA (WINDOW ONLOAD) ---
window.onload = () => {
    // Jalankan load produk (ini juga akan menutup loader nantinya)
    loadProducts(); 
    
    // Inisialisasi sistem pengaturan user
    Config.init(); 
    
    // Set tampilan awal navigasi (Aktifkan dot pada menu Home)
    const firstNavItem = document.querySelector('.nav-item');
    if (firstNavItem) {
        const dot = firstNavItem.querySelector('.nav-dot');
        if (dot) dot.classList.add('active-dot');
    }
};

