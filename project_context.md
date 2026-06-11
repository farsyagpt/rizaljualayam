# PROJECT SYSTEM CONTEXT & GUIDELINES: NASHTY OS POS SYSTEM

Dokumen ini mendefinisikan konteks proyek, arsitektur, panduan teknis, dan batasan ketat untuk tim pengembang / AI agent dalam membangun sistem POS (Point of Sale) terintegrasi untuk **Nashty Hot Chicken**.

---

## 1. TUJUAN UTAMA PROYEK (PROJECT GOAL)
Membangun sistem operasional restoran terintegrasi yang menghubungkan tiga modul utama:
1. **POS (Point of Sale):** Untuk kasir melakukan pencatatan order, kelola shift, diskon, dan transaksi pembayaran.
2. **KDS (Kitchen Display System):** Untuk tim dapur memantau antrean pesanan masuk, status memasak, dan koordinasi hidangan per stasiun (Grill/Bar).
3. **Backoffice:** Untuk pemilik/manajer melihat laporan penjualan harian, ringkasan shift (Z-Report), performa stasiun, serta pengelolaan menu dan staf.

---

## 2. FILE SUMBER DARI CLIENT (CLIENT SOURCE FILES)
Client telah menyediakan file mockup dengan fungsionalitas UI & JS bawaan. **Gunakan file-file ini sebagai basis utama proyek:**
*   **POS Module:** [NASHTY_POS_Mockup.html](file:///c:/Users/farsya/NashtyFinal/NASHTY_POS_Mockup.html) (Frontend Vanilla yang melayani transaksi).
*   **KDS Module:** [NASHTY_KDS_Mockup.html](file:///c:/Users/farsya/NashtyFinal/NASHTY_KDS_Mockup.html) (Tampilan antrean dapur real-time).
*   **Backoffice Module:** [NASHTY_Backoffice_Mockup_8.html](file:///c:/Users/farsya/NashtyFinal/NASHTY_Backoffice_Mockup_8.html) (Dashboard manajemen & analytics).

---

## 3. ATURAN PENGEMBANGAN DAN LARANGAN KERAS
> [!IMPORTANT]
> **DILARANG KERAS MENULIS ULANG / MEMBUAT ULANG APLIKASI DARI NOL (DO NOT REWRITE FROM SCRATCH)**
>
> Pengembang/AI wajib mempertahankan markup HTML, styling CSS premium, struktur layout, dan interaksi dasar dari mockup yang diberikan client. Fokus kerja adalah:
> 1. Merapikan fungsi JavaScript bawaan (JS cleanup).
> 2. Memperbaiki perhitungan matematika (subtotal, diskon, service charge, pajak, nominal pembayaran, kembalian) agar 100% akurat.
> 3. Menghubungkan elemen dinamis UI dengan REST API backend, bukan data *hardcoded*.

---

## 4. STRUKTUR ARSITEKTUR & ALIRAN DATA (DATA FLOW)
Semua modul harus saling terhubung ke database terpusat yang sama sehingga data mengalir secara sinkron:
```mermaid
graph TD
    subgraph Frontend (Vanilla HTML/JS)
        POS[POS Module]
        KDS[KDS Module]
        BO[Backoffice Module]
    end
    
    subgraph Backend API
        API[Express API / Serverless Backend]
    end
    
    subgraph Database
        DB[(SQLite / Supabase Postgres)]
    end

    POS -->|Submit Order / Manage Shift| API
    KDS -->|Fetch Pending Orders / Complete Item| API
    BO -->|Fetch Analytics / Manage Menu| API
    API <--> DB
```

### Hubungan Data Antar Modul:
*   **POS ke KDS:** Setiap order sukses dari POS masuk ke DB. KDS menarik data order dari stasiun yang sesuai (Grill/Bar) untuk dipersiapkan secara real-time.
*   **POS ke Backoffice:** Setiap order terbayar dan shift kasir yang ditutup (Z-Report) akan memperbarui dashboard penjualan, ringkasan pembayaran, dan analitik menu di Backoffice.
*   **Backoffice ke POS:** Pengaturan menu, harga, modifier, diskon, dan hak akses kasir yang diubah di Backoffice harus langsung merefleksikan perubahan di POS kasir secara real-time.

---

## 5. RENCANA INFRASTRUKTUR & TAHAPAN TESTING
Untuk meminimalkan kompleksitas dan overhead pengembangan awal, proyek ini menggunakan strategi dua tahap:

### Tahap 1: Pengembangan & Testing Lokal (Tahap Sekarang)
*   **Localhost Port:** Backend Express berjalan di port `3001` (melayani API sekaligus file frontend statis).
*   **Database:** Menggunakan **SQLite** lokal (`data/nashtypos.db`).
*   **Keamanan Database:** Semua interaksi SQLite wajib menggunakan *parameterized queries* bawaan compiler `better-sqlite3` untuk menangkal SQL Injection, serta dibungkus transaksi (`db.transaction`) untuk proses insert multi-tabel (order -> order_items -> modifiers).

### Tahap 2: Migrasi ke Cloud (Produksi)
*   **Database Migrasi:** Menggunakan **Supabase (PostgreSQL)** untuk penyimpanan cloud berskala besar dan mendukung sinkronisasi real-time via Postgres CDC / WebSockets.
*   **Backend & Frontend Deploy:** Dideploy secara serverless ke **Cloudflare Pages / Workers** agar aplikasi memiliki latensi sangat rendah.

---

## 6. PANDUAN IMPLEMENTASI TUGAS (DEVELOPER CHECKLIST)
Setiap kali melakukan perubahan fungsi pada file mockup:
1.  **Validasi Perhitungan Kasir:** Selalu hitung ulang pajak (11%), service charge (5%), dan diskon secara matematis. Pastikan tidak ada pembulatan mengambang (floating-point error). Use `Math.round()` or customized roundings.
2.  **Modularisasi API Calls:** Ganti variabel global statis (seperti `MENU`, `CATS`, `STAFF`) dengan fungsi `fetch()` yang mengarah ke endpoint `/api/...`.
3.  **Gunakan ID yang Konsisten:** Gunakan string format UUID untuk referensi ID entitas (outlet, user, category, item, order) agar konsisten saat migrasi dari SQLite ke Postgres Supabase.
