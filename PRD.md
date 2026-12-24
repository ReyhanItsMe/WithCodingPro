# Product Requirements Document (PRD) — WithCodingPro

| Informasi Dokumen | Detail |
| :--- | :--- |
| **Nama Produk** | WithCodingPro |
| **Versi Dokumen** | `1.0.24` (Java lengkap) |
| **Tanggal** | 24 Desember 2026 |
| **Platform Target** | Android (32-bit & 64-bit), Windows, Linux *(iOS: tahap lanjut)* |
| **Stack Utama** | Rust + Tauri v2 + React 19 + TypeScript |
| **Bahasa Default** | Bahasa Indonesia (`id-ID`) dengan sistem i18n berbasis variabel |
| **Skema Versi** | MMP (`MAJOR.MINOR.PATCH` / Semantic Versioning) |
| **Repositori & CI/CD** | GitHub (`ReyhanItsMe/WithCodingPro`) + GitHub Actions + GitHub Releases |
| **Status** | Fase 0 (`v0.1.0`) berjalan; Fase 1 dalam pengembangan. Rilis uji coba pertama `v0.2.0-beta` |

---

## 1. Ringkasan Eksekutif

**WithCodingPro** adalah aplikasi belajar pemrograman lintas perangkat (*cross-platform*) yang dirancang **ringan, cepat, offline-first, dan interaktif**. Berbeda dari aplikasi belajar coding yang hanya menyajikan teks untuk dibaca, WithCodingPro mengajak pengguna **langsung mempraktikkan kode** dengan cara mengisi bagian kosong, mengganti logika, menghapus kode berlebih/bug, memperbaiki error, hingga membangun proyek pertama secara bertahap.

Aplikasi ini dibangun di atas **Rust** sebagai inti performa dan keamanan serta **Tauri v2** sebagai jembatan ke antarmuka pengguna dan sistem operasi, lalu dikompilasi dan didistribusikan secara otomatis melalui **GitHub Actions** ke berbagai format installer (`.apk` 32-bit & 64-bit, `.exe`, `.msi`, `.AppImage`, `.deb`, dan `.rpm`). Seluruh antarmuka memakai tema default **Dark Night** agar nyaman digunakan dalam sesi belajar panjang.

---

## 2. Visi, Masalah, & Tujuan Produk

### 2.1 Masalah yang Ingin Diselesaikan
1. **Ketergantungan Internet**: Banyak platform belajar coding mengharuskan koneksi stabil, menyulitkan pelajar di daerah dengan kuota atau sinyal terbatas.
2. **Belajar Pasif**: Membaca teori saja membuat pemula cepat lupa dan bingung saat menghadapi error nyata atau membuat proyek pertama.
3. **Keterbatasan Perangkat**: Banyak IDE/aplikasi belajar terasa berat di HP berspesifikasi menengah/lama (termasuk perangkat Android 32-bit) atau laptop standar.
4. **Hambatan Bahasa**: Mayoritas dokumentasi & pesan error pemrograman berbahasa Inggris, sehingga pemula Indonesia sering kesulitan memahami penyebab masalah.
5. **Kurang Motivasi**: Tanpa progres visual, target jelas, dan apresiasi pencapaian, pengguna mudah berhenti di tengah jalan.

### 2.2 Tujuan Produk
- **Belajar Aktif & Offline**: 100% materi inti, latihan interaktif, troubleshooting, dan manajemen progres bisa diakses tanpa koneksi internet.
- **Inklusif Lintas Perangkat**: Berjalan mulus di HP (32-bit & 64-bit) maupun desktop dengan rekomendasi *tooling* sesuai perangkat pilihan pengguna.
- **Ringan & Cepat**: Memanfaatkan ukuran binary kecil dan konsumsi RAM rendah dari Tauri v2 + Rust.
- **Mudah Dikembangkan**: Sistem bahasa (i18n) berbasis variabel dan skema materi berbasis data (JSON/Markdown) agar penambahan bahasa dan kurikulum tidak memerlukan perombakan kode inti.
- **Memotivasi**: Profil belajar, XP, streak, dan *achievement* membuat pengguna merasa dihargai di setiap langkah.

---

## 3. Target Pengguna & Persona

| Persona | Profil Singkat | Perangkat Utama | Kebutuhan Utama |
| :--- | :--- | :--- | :--- |
| **Pemula Total (Pelajar/Mahasiswa)** | Baru mulai mengenal coding, lebih nyaman membaca Bahasa Indonesia. | HP Android (4 GB RAM, 64 GB+) | Penjelasan sederhana, latihan interaktif yang ramah layar sentuh, mode offline, dan panduan proyek pertama. |
| **Pembelajar Mandiri (Self-Taught)** | Pindah jalur ke dunia tech (Web/App/AI) dan belajar malam hari. | HP + Laptop | Sinkronisasi alur belajar lintas perangkat, tema Dark Night, troubleshooting error, dan peta jalur (*roadmap*) jelas. |
| **Developer Pemula yang Naik Level** | Sudah tahu dasar satu bahasa, ingin eksplor bidang lain (Backend/Rust/AI). | Desktop (Windows/Linux) | Sortir materi berdasarkan level, tantangan *debugging/refactor*, sandbox cepat, dan cheat sheet offline. |

---

## 4. Kebutuhan Perangkat & Target Performa

### 4.1 Spesifikasi Perangkat Pengguna

| Kategori | Android (Mobile) | Desktop (Windows / Linux) |
| :--- | :--- | :--- |
| **Arsitektur Wajib** | **32-bit (`armeabi-v7a` / `armv7`)** & **64-bit (`arm64-v8a` / `aarch64`)** | `x86_64` (wajib); `ARM64` (direkomendasikan) |
| **OS Minimum** | Android 8.0+ (API 26) *(perlu verifikasi WebView sistem terbaru)* | Windows 10/11 (WebView2), Linux (glibc 2.35+ / WebKitGTK 4.1) |
| **RAM Minimum** | 3 GB (mode baca + latihan ringan) | 4 GB |
| **RAM Disarankan** | **4 GB ke atas** (lancar untuk belajar & proyek pertama) | **8 GB ke atas** (nyaman bila membuka IDE/compiler eksternal) |
| **Penyimpanan Disarankan** | **64 GB ke atas** (ruang lega untuk app, cache proyek, & tools tambahan) | **64 GB ruang bebas+** (total disk lebih besar untuk SDK/proyek) |
| **Koneksi Internet** | Opsional (hanya untuk cek update GitHub Release / unduh paket materi tambahan) | Opsional (hanya untuk cek update / unduh paket materi tambahan) |

> **Catatan Arsitektur Windows 32-bit (`x86`)**: Saat ini Tauri v2 dan WebView2 berfokus penuh pada `x86_64` dan `ARM64`. Jika dukungan Windows 32-bit tetap dibutuhkan di masa depan, perlu evaluasi kompatibilitas runner & WebView2 terlebih dahulu.

### 4.2 Target Performa & Ukuran
- **Cold Start**: < 2 detik di desktop standar, < 3 detik di HP RAM 4 GB.
- **Penggunaan RAM Idle**: < 120 MB (desktop), < 180 MB (Android).
- **Ukuran Installer Awal**: Target 10–25 MB per platform/ABI (dengan memisahkan *Content Pack* opsional agar tidak membengkakkan APK/EXE).
- **Responsivitas UI**: 60 FPS pada navigasi & editor kode untuk file latihan (hingga ±1.000 baris).

---

## 5. Arsitektur Teknis & Versi Terbaru (Per Desember 2026)

Sesuai kebutuhan penggunaan versi stabil terbaru yang aman untuk produksi (bukan alpha/beta):

| Komponen | Rekomendasi Versi Stabil Terbaru | Alasan Pemilihan |
| :--- | :--- | :--- |
| **Rust Toolchain** | **Rust `1.100.1` (Edition 2024)** *(rilis `1.101.0` terjadwal 24 Des 2026 — CI pakai `stable` ter-pin)* | Performa tinggi, aman memori, stabilitas ekosistem. |
| **App Framework** | **Tauri `2.13.1`** (`tauri-cli` `2.13.1`, `@tauri-apps/api` `2.13.0`) | Mendukung desktop **dan** mobile (Android/iOS) dari 1 codebase. *(Hindari Tauri `3.0.0-alpha.7` untuk produksi.)* |
| **Frontend UI** | **React `19.3.1`** + **TypeScript** *(+ `React.lazy` code-splitting)* | Ekosistem matang & luas, mudah dirawat, tetap ringan di HP RAM 4 GB dengan *code-splitting* per rute. |
| **State & i18n Frontend** | **Zustand** (ringan) + **`i18next` / loader JSON kustom** | Overhead kecil, mudah memisahkan variabel bahasa tanpa membongkar komponen React. |
| **Build Tool** | **Vite `8.4.x`** *(wajib versi patch aman ≥ `8.3.7` / `8.4.x` terkait mitigasi CVE-2026-140097)* | Cepat, unified bundler berbasis Rolldown. |
| **Styling** | **Tailwind CSS v4** + CSS Design Tokens (`variables`) | Ringan, konsisten untuk tema Dark Night & responsivitas. |
| **Code Editor** | **CodeMirror 6** *(wrapper React ringan)* | Jauh lebih ringan dan ramah layar sentuh dibanding Monaco Editor. |
| **Storage Lokal** | **SQLite** (`tauri-plugin-sql` / `rusqlite`) + file JSON/TOML | Cepat untuk progres, profil, achievement, bookmark, & pencarian offline. *(Target Fase 1; `v0.1.0` masih memakai `localStorage`.)* |
| **Updater** | `tauri-plugin-updater` (desktop) + Rust HTTP checker ke GitHub Releases API (Android) | Aman, mendukung verifikasi signature & pilihan arsitektur 32/64-bit. *(Updater desktop belum terpasang; `v0.1.0` hanya cek versi manual lewat GitHub Releases API.)* |
| **Plugin Tauri Inti** | `fs`, `dialog`, `notification`, `os`, `store`, `http`, `opener`, `clipboard-manager` | Akses native terkendali dengan izin (*capabilities*) ketat. |

### 5.1 Diagram Arsitektur Sistem

```mermaid
flowchart TB
    subgraph UI["Frontend WebView (React 19 + TS + CodeMirror 6)"]
        A["Onboarding & Permissions"]
        B["Learning Tracks & Filter"]
        C["Interactive Code Practice & Project Builder"]
        D["Profile, Achievements & Settings"]
        E["i18n Engine (var key-value) + Dark Night Theme"]
    end

    subgraph Bridge["Tauri v2 IPC & Capabilities Layer"]
        F["Commands / Events / Scoped Permissions"]
    end

    subgraph Core["Rust Core Engine"]
        G["Content & Curriculum Loader (Offline)"]
        H["Exercise Validator (Rule / AST / Diff / Sandbox)"]
        I["Gamification Engine (XP, Streak, Badges)"]
        J["SQLite Storage & Backup Export/Import"]
        K["Device Inspector (ABI, RAM, Storage, Tools)"]
        L["Update Checker (GitHub Releases API)"]
    end

    subgraph External["Eksternal (Opsional / Online)"]
        M["GitHub Releases (APK/EXE/MSI/AppImage/DEB/RPM + JSON + Signature)"]
        N["WebView Sandbox / Worker (HTML/CSS/JS Preview)"]
        O["External Tools Guide (Termux / VS Code / Git)"]
    end

    UI <--> Bridge
    Bridge <--> Core
    H <--> N
    L -.->|"Opsional saat online"| M
    K -.-> O
```

---

## 6. Alur Pengguna Awal (Onboarding Flow)

Pengguna baru disambut dengan alur cepat (maksimal 5 layar, dapat diulang kapan saja dari Pengaturan):

```mermaid
flowchart LR
    S1["1. Halaman Perizinan\n(Transparan & Bertahap)"] --> S2["2. Pengenalan\nWithCodingPro"]
    S2 --> S3["3. Pilih Perangkat Belajar\n(HP / Desktop / Keduanya)"]
    S3 --> S4["4. Pilih Bidang Minat\n(Frontend/Backend/AI/dll.)"]
    S4 --> S5["5. Setup Profil Ringkas\n& Level Awal (Opsional)"]
    S5 --> Home["Beranda & Rekomendasi\nMateri Pertama"]
```

### Detail Setiap Layar Onboarding
1. **Halaman Perizinan (Permissions)**:
   - Menjelaskan **apa**, **mengapa**, dan **apa akibatnya jika ditolak** sebelum memunculkan dialog izin OS.
   - Daftar izin:
     - *Penyimpanan / Folder Proyek*: untuk menyimpan proyek latihan, catatan, dan backup progres (wajib saat pengguna mulai membuat proyek).
     - *Notifikasi Lokal*: untuk pengingat target harian & streak (opsional).
     - *Jaringan / Internet*: hanya untuk cek pembaruan ke GitHub Release dan mengunduh *content pack* (opsional — aplikasi tetap jalan offline).
   - Prinsip *least privilege*: tidak meminta izin kamera, lokasi, kontak, atau mikrofon.
2. **Pengenalan WithCodingPro**:
   - Slide singkat (3 kartu): *Belajar Interaktif (Isi/Ganti/Hapus/Fix)*, *100% Bisa Offline*, *Dari Dasar Sampai Proyek Pertama*.
   - Menampilkan deteksi perangkat otomatis (mis. *Android 64-bit • RAM 6 GB • Ruang Tersedia 32 GB*) dengan status kesiapan belajar.
3. **Pemilihan Mode Perangkat Belajar**:
   - 📱 **HP Saja**: Menampilkan rekomendasi & panduan *setup* tools mobile (mis. editor ringan seperti Acode/Spck, terminal **Termux** opsional, cara preview web lokal di HP, dan mengaktifkan *Coding Keyboard Bar*).
   - 💻 **Desktop Saja**: Menampilkan rekomendasi tools desktop (VS Code, Git, runtime sesuai jalur belajar, ekstensi esensial) + perintah instalasi cepat.
   - 📱+💻 **Keduanya (Lintas Perangkat)**: Menampilkan panduan alur belajar hybrid (teori/latihan di HP saat bepergian, proyek besar di Desktop), serta cara pindah progres & proyek via **Export/Import `.wcpbackup`**, `.zip`, atau **Git**.
4. **Pemilihan Bidang Minat (Learning Track)**:
   - Pengguna dapat memilih 1 fokus utama dan beberapa minat tambahan (bisa diubah kapan saja).
   - Menampilkan estimasi materi awal dan contoh proyek pertama di bidang tersebut.
5. **Setup Profil & Diagnostic Awal (Opsional)**:
   - Nama panggilan, avatar lokal, target waktu belajar harian (5/15/30/60 menit).
   - Opsi *"Saya benar-benar pemula"* atau *"Ikuti kuis singkat"* agar pengguna yang sudah paham dasar tidak mengulang dari nol.

---

## 7. Fitur Inti (Functional Requirements)

### 7.1 Jalur Belajar (Tracks) & Sistem Sortir Materi

Daftar bidang awal yang disediakan (skema terbuka agar mudah ditambah):

| Kode Track | Bidang | Contoh Bahasa/Teknologi Utama | Contoh Proyek Pertama |
| :--- | :--- | :--- | :--- |
| `frontend` | Frontend | HTML, CSS, JavaScript, TypeScript, Svelte/React | Halaman Portofolio Interaktif |
| `backend` | Backend | Rust, Node.js, Python, SQL, REST API | API Catatan / Todo Sederhana |
| `fullstack` | Fullstack | Gabungan Web UI + API + Database | Aplikasi Kasir / Pencatat Keuangan Mini |
| `web` | Web Development | Dasar Web, Responsif, Aksesibilitas, SEO, Deployment | Landing Page UMKM Responsif |
| `app` | Mobile / App Dev | Dasar UI Mobile, Flutter/Dart, Kotlin, Tauri Mobile | Aplikasi Habit Tracker Offline |
| `ai` | AI & Data | Python, NumPy, Dasar ML, Prompting & LLM App | Klasifikasi Teks / Kalkulator Prediksi Sederhana |
| `systems` *(Tambahan)* | Systems & CLI | Rust, C/C++, Memori, Tooling CLI | CLI Pengelola File Sederhana |
| `devops` *(Tambahan)* | DevOps & Git | Git, Linux Shell, CI/CD GitHub Actions, Docker dasar | Workflow Auto-Test & Auto-Release |
| `gamedev` *(Tambahan)* | Game Dev Dasar | Logika Loop, Canvas/JS, Godot/GDScript dasar | Game Tebak Angka / Flappy Mini |
| `security` *(Tambahan)* | Cybersecurity Dasar | OWASP dasar, Validasi Input, Kriptografi dasar | Audit & Perbaikan Form Login Rentan |

**Fitur Sortir & Filter Materi**:
- Filter multi-kriteria: **Bidang**, **Bahasa Pemrograman**, **Tingkat Kesulitan** (*Pemula / Menengah / Mahir*), **Tipe Konten** (*Pengenalan / Teori / Latihan / Troubleshooting / Proyek*), **Status** (*Belum Mulai / Sedang Dipelajari / Selesai / Di-bookmark*), **Estimasi Waktu** (< 10 mnt, 10–30 mnt, > 30 mnt), dan **Kecocokan Perangkat** (*Ramah HP / Lebih Nyaman di Desktop*).
- Urutan (*Sort*): Rekomendasi Jalur, Urutan Kurikulum, Terbaru, Paling Singkat, atau Paling Banyak Latihan.
- **Kategori**: halaman Materi menampilkan kategori (29 kategori, dari perkenalan sampai Vibe Engineering). Setiap kategori punya halaman sendiri berisi banner, progres, dan daftar materinya.
- **Perkenalan**: kategori `apa-itu-coding` berisi dua bacaan tanpa soal. Semua kategori lain terkunci sampai keduanya ditandai selesai, termasuk untuk pengguna lama. Progres lama tetap disimpan dan berlaku lagi sesudahnya. Kategori ini paling atas selama belum selesai, lalu pindah ke paling bawah.
- **Sematan**: materi dan kategori bisa disematkan (`pinned`) dan tampil di atas Beranda serta halaman Materi. Tersimpan (`bookmarks`) tetap terpisah, untuk dibaca lagi nanti.
- **Materi terkunci**: di dalam kategori, satu latihan benar membuka materi berikutnya. Syarat antarkategori ditulis di `content/id-ID/categories.ts` (`NEEDS`) dan hanya dipakai untuk kategori yang benar-benar butuh dasar. HTML, PHP, Database, Java, C++, Rust, CLI, Git, Cloudflare, AI Chatbot, dan Vibe Engineering terbuka dari awal. Judul, ringkasan, dan daftar isi materi terkunci tetap bisa dilihat. Materi yang pernah terbuka tidak dikunci lagi.
- **Tes lompat**: 5 sampai 8 soal acak dari latihan yang ada, lulus dengan 75% benar, dua kali cek per soal, tanpa petunjuk. Kalau gagal, bagian yang benar tetap dianggap dikuasai, dan tes ulang hanya menanyakan sisanya dengan soal lain. Setiap bab juga punya tes sendiri. Materi yang dilewati ditandai "Lulus tes" dan bernilai 2 XP. Aturannya ada di `src/lib/access.ts`.
- **Bab**: materi satu kategori bisa dibagi dalam bab (`chapter`). HTML berisi 26 materi dalam 7 bab, dari pengenalan sampai HTML5, semantik, dan kamus tag. Tiap contoh menampilkan hasilnya, penjelasan per tag dan atribut, serta sumber bacaan. CSS berisi 43 materi dalam 9 bab, dari selector sampai variabel, media query, animasi, dan CSS modern. Contoh responsif bisa dilihat dalam beberapa lebar layar, dan contoh animasi bisa diputar ulang.
- **Materi JavaScript**: JavaScript dasar berisi 33 materi dan 68 latihan dalam 10 bab. JavaScript Lanjutan berisi 54 materi dan 78 latihan dalam 14 bab, dari DOM, closure, prototype, dan asinkron sampai performa, keamanan, dan proyek. Materinya ditulis dalam Markdown sederhana (`content/id-ID/js` dan `content/id-ID/jslanjut`), dan keluaran setiap contoh dicocokkan dengan hasil sebenarnya oleh tes.
- **Materi Bootstrap**: 38 materi dan 58 latihan dalam 10 bab, memakai Bootstrap 5.3.9 yang ikut di dalam aplikasi. Contohnya bisa dibuka di Sandbox tanpa internet.
- **Materi PHP**: 45 materi dan 77 latihan dalam 10 bab, dari sintaks dasar sampai formulir, sesi, keamanan, objek, pengujian, dan proyek buku tamu. Keluaran contohnya berasal dari PHP 8.5.
- **Ide Proyek**: 22 ide dari halaman tautan sampai Laravel dan Go. Prasyaratnya dikelompokkan per kategori dan mengikuti urutan belajar.
- **Materi Database**: 41 materi dan 66 latihan dalam 9 bab, dari `SELECT` pertama sampai merancang tabel, transaksi, index, cadangan, dan proyek perpustakaan kelas. Keluaran contohnya berasal dari MySQL 9.7.
- **Materi Database dengan PHP**: 21 materi dan 33 latihan dalam 5 bab memakai PDO, dari sambungan pertama sampai transaksi, login, API, migrasi, dan proyek kelola menu. Contohnya dijalankan dengan PHP 8.5 dan MySQL 9.7.
- **Materi React**: 102 materi dan 115 latihan dalam 13 bab untuk React 19, dari komponen pertama sampai state, effect, hook sendiri, fitur React 19, Vite dan bundler lain, React Router, TanStack Query, Zustand, TypeScript, pengujian, keamanan, dan proyek kasir. Contoh JSX dan TSX berjalan langsung tanpa internet.
- **Materi Tailwind CSS**: 70 materi dan 74 latihan dalam 10 bab untuk Tailwind 4.3, dari kelas pertama sampai tema sendiri, komponen, pemakaian di React dan Laravel, serta proyek dasbor. Kompiler Tailwind asli ikut di dalam aplikasi, jadi contoh, latihan, dan Sandbox menerima kelas serta `@theme` apa pun tanpa internet. Kelas yang salah ketik diberi tahu.
- **Materi Backend**: 74 materi dan 77 latihan dalam 13 bab, dari HTTP sampai operasi di produksi dan proyek pesan antar. Contoh JavaScript berjalan di aplikasi; keluaran contoh SQL diambil dari PostgreSQL 17.
- **Materi Node.js**: 84 materi dan 100 latihan dalam 13 bab untuk Node.js 26 dan Express 5, dari proyek pertama sampai stream, HTTP, database, keamanan, pengujian, TypeScript, kinerja, dan rilis, serta proyek API kedai. Aplikasi membawa tiruan modul Node.js (file di memori, server tanpa jaringan, `node:test`) bersama Express dan Zod yang asli, jadi 108 contoh dan latihannya berjalan di dalam aplikasi. Modul yang tidak bisa ditiru, seperti `node:sqlite` dan `node:worker_threads`, contohnya dijalankan dengan Node.js 26 asli.
- **Materi Frontend**: 34 materi dan 69 latihan dalam 6 bab dengan HTML, CSS, dan JavaScript saja: komponen antarmuka, formulir, data dan alamat, kualitas, serta empat proyek. Framework belum dibahas di kategori ini.
- **Materi Fullstack PHP**: 46 materi dan 62 latihan dalam 11 bab tanpa Laravel. Semua bab membangun satu aplikasi, Warung: router dan wadah sendiri, menu, akun dan peran, keranjang, dapur, webhook pembayaran, laporan, PHPUnit, sampai VPS dan GitHub Actions. Aplikasi jadinya dijalankan utuh dengan PHP 8.5 dan MySQL 9.7.
- **Materi Express.js**: 74 materi dan 77 latihan dalam 13 bab dan satu ringkasan: rute, permintaan dan jawaban, middleware, galat, validasi dengan Zod, susunan kode, halaman, login, keamanan, pengujian, TypeScript, produksi, dan proyek API pemesanan. Contoh yang hanya memakai Express dan Zod berjalan di dalam aplikasi. Keluaran contoh lain diambil dari Node.js 24 dan paket aslinya. Docker belum dijalankan.
- **Materi Java**: 81 materi dan 85 latihan dalam 15 bab dan satu ringkasan: dasar bahasa, kelas, pewarisan, koleksi, stream, galat, Maven dan JUnit, thread, JVM, JDBC, Spring Boot, Spring Data, Spring Security, dan proyek API perpustakaan. Keluaran contoh diambil dari JDK 25 dan Spring Boot 4.2 asli dengan database H2. Docker, MySQL, dan `jpackage` belum dijalankan.
- **Materi CLI dan Command Prompt**: 64 materi dan 67 latihan dalam 12 bab: file, editor, mengolah teks, proses, jaringan, skrip Bash, PowerShell, cmd, WSL, Termux, otomatisasi, dan dua proyek. Keluaran contoh diambil dari Bash 5.2 dan PowerShell 7.7 asli. Contoh cmd tidak bisa dijalankan di luar Windows, jadi ditulis dari dokumentasi Microsoft.
- **Materi Git dan GitHub**: 70 materi dan 91 latihan dalam 12 bab, dari commit pertama sampai cabang, pull request, rebase, Actions, Pages, tanda tangan, bisect, dan keadaan darurat. Keluaran contoh perintah Git dijalankan dengan Git 2.98 asli.
- **Materi pembuka**: Laravel, Fullstack Node.js, Laravel dan Golang, Next.js, C++, Rust, Cloudflare, AI Chatbot, Agentic AI, dan Vibe Engineering masing-masing berisi satu materi lengkap (43 latihan). Bab lanjutannya belum ditulis.
- **Bahasa yang tidak bisa dijalankan di aplikasi**: latihan PHP, SQL, Go, Rust, Java, C++, dan terminal hanya memeriksa tulisan kodenya, dan layar hasil menyebutkannya. JSX, TSX, dan kode Node.js berjalan langsung, kecuali potongan kode yang tidak berdiri sendiri.
- **Contoh hidup**: contoh DOM berjalan di `iframe` terisolasi tanpa akses ke aplikasi. Tombol **Coba ubah** membuka contoh di Sandbox, dan perulangan tanpa akhir dihentikan otomatis.
- Pencarian instan offline (teks penuh lewat SQLite FTS5).

---

### 7.2 Modul Pembelajaran Lengkap
Setiap topik/bahasa memiliki struktur konsisten:
1. **Pengenalan Bahasa**: Apa itu bahasanya, fungsi nyata di industri, kelebihan/kekurangan, ekosistem, serta *tool* yang cocok di HP/Desktop.
2. **Penjelasan Terstruktur**: Teori ringkas, analogi sehari-hari, blok kode beranotasi (ketuk baris untuk melihat arti), dan perbandingan *"Salah vs Benar"*.
3. **Latihan Interaktif (Hands-On)**: Lihat detail di Bagian 7.3.
4. **Troubleshooting Guide**: Daftar error paling sering ditemui, potongan pesan error asli, terjemahan/arti sederhana dalam Bahasa Indonesia, penyebab umum, dan langkah memperbaiki langsung.
5. **Make Project (Guided Project Builder)**: Panduan membuat proyek dari nol langkah demi langkah (struktur folder → kode tiap file → uji coba/preview → checklist selesai → ekspor ke folder perangkat atau `.zip`).
6. **Rangkuman & Mini Kuis**: Mengunci pemahaman sebelum lanjut ke materi berikutnya.

---

### 7.3 Mode Latihan Coding Interaktif (Bukan Sekadar Membaca)

| Mode Latihan | Deskripsi Interaksi | Contoh Nyata |
| :--- | :--- | :--- |
| **Isi Kode (`fill_blank`)** | Melengkapi bagian kosong (`___`) dalam potongan kode yang sudah tersedia. | Melengkapi kata kunci `let`, `return`, atau nama fungsi agar output sesuai. |
| **Ganti Kode (`replace_code`)** | Mengganti nilai, operator, tipe data, atau logika lama dengan kode yang lebih tepat/efisien. | Mengubah `for` panjang atau operator `<` menjadi `<=`, atau mengganti `var` ke `const`. |
| **Hapus Kode (`delete_code`)** | Menghapus baris/token yang salah, redundan, menyebabkan bug, atau *dead code*. | Menghapus titik koma berlebih, loop tak terbatas, atau variabel duplikat. |
| **Perbaiki Error (`fix_bug`)** | Diberikan kode rusak beserta pesan error simulasi; pengguna harus menemukan & memperbaikinya. | Memperbaiki *syntax error*, *off-by-one*, atau *null/undefined error*. |
| **Tulis Mandiri (`scratch`)** | Tantangan menulis solusi pendek dari editor kosong berdasarkan spesifikasi. | Membuat fungsi pengecek bilangan prima atau komponen tombol sederhana. |
| **Susun Blok (`parsons`)** *(Tambahan — Ramah HP)* | Menyusun urutan baris kode acak (drag/tap) tanpa banyak mengetik di layar kecil. | Menyusun urutan request `fetch` dan `try/catch`. |
| **Tebak Output (`predict_output`)** *(Tambahan)* | Memprediksi hasil keluaran kode sebelum dijalankan untuk melatih *mental tracing*. | Memprediksi urutan `console.log` atau nilai akhir loop. |
| **Code Review Mini** *(Tambahan)* | Menandai baris kode yang memiliki masalah performa, keterbacaan, atau keamanan. | Menemukan potensi SQL injection / hardcoded secret. |

**Mekanisme Evaluasi / Validasi Kode Offline**:
- **Tier 1 — Eksekusi Langsung Ter-sandbox (Offline)**:
  - `HTML / CSS / JS`: Preview & unit test di dalam `iframe` / WebWorker terisolasi dengan *timeout* (mis. 2 detik) agar *infinite loop* tidak membekukan aplikasi.
  - `SQL`: Dieksekusi di database SQLite *in-memory* terpisah.
  - `JSON / YAML / Regex`: Validator native di Rust/JS.
- **Tier 2 — Validator Cerdas di Rust (Offline, Ringan)**:
  - Untuk bahasa yang runtime-nya terlalu besar jika dibundel ke APK 32/64-bit (seperti Python, Rust, Kotlin, C++, Go), gunakan pemeriksaan berbasis **normalisasi token, pencocokan AST/struktur, rule diff, dan kasus uji pola keluaran** + simulator pesan error ramah pemula.
- **Tier 3 — Mode Toolchain Eksternal (Opsional)**:
  - Pada Desktop (atau Android dengan Termux), pengguna dapat menghubungkan proyek ke compiler/runtime lokal mereka untuk menjalankan & memverifikasi kode asli secara nyata — selalu dengan konfirmasi izin pengguna sebelum menjalankan proses eksternal.

**Fitur Pendukung Editor (Terutama untuk HP)**:
- **Coding Keyboard Toolbar**: Baris tombol cepat `{ } ( ) [ ] ; : => != == "" '' / < > Tab Undo Redo` di atas keyboard virtual HP.
- **Hint Bertingkat (Progressive Hints)**: *Petunjuk 1 (Arah konsep)* → *Petunjuk 2 (Area baris)* → *Petunjuk 3 (Contoh serupa)* → *Lihat Solusi* (dengan penyesuaian XP agar tetap menantang).
- **Tombol Reset & Bandingkan Diff**: Pengguna dapat mengembalikan kode awal atau melihat perbandingan perubahan mereka dengan solusi ideal.

---

### 7.4 Profil, Statistik, & Sistem Achievement

Agar pengguna merasa dihargai selama belajar:
- **Profil Lokal (Tanpa Wajib Akun/Login)**:
  - Nama panggilan, avatar/bingkai lokal, bio/tujuan belajar, mode perangkat, dan track utama.
  - Data diri opsional: deskripsi, cita-cita, tanggal lahir, kota, kegiatan, sekolah/tempat kerja, hobi, dan kontak. Tidak ada kolom wajib.
  - Statistik: Total XP, Level & Gelar (mis. *Pemula* → *Penjelajah Kode* → *Perakit Proyek* → *Pemecah Bug* → *Arsitek*), Total Jam Belajar, Jumlah Latihan Selesai per Mode (Isi/Ganti/Hapus/Fix), Jumlah Proyek Selesai, serta *Current & Longest Streak*.
- **Streak & Gelar**: halaman streak berisi maskot, kalender belajar, dan gelar (3, 7, 14, 30, 100 hari) untuk yang tidak pernah absen dan menuntaskan setiap materi yang dibaca.
- **Level**: 50 level dengan jarak XP yang terus bertambah (`10n² + 490n`): level 2 di 500 XP, level 50 di 48.020 XP.
- **Statistik**: menit belajar aktif per hari dalam diagram batang hijau (minggu, bulan, tahun) dengan bintang di batang tertinggi, ditambah materi dibaca dan kategori selesai. Kalender dan diagram tidak bisa mundur melewati hari pertama memakai aplikasi (`joined`).
- **Tersimpan**: halaman khusus untuk materi yang ditandai.
- **Achievement / Lencana (Badges)**: 74 lencana dengan 4 tingkat kelangkaan (*Perunggu, Perak, Emas, Legendaris*):
  - *Langkah Pertama*: Selesaikan materi pertama.
  - *Tangan Dingin*: Selesaikan masing-masing 10 latihan *Isi*, *Ganti*, *Hapus*, dan *Perbaiki*.
  - *Dokter Bug*: Selesaikan 15 kasus Troubleshooting tanpa melihat solusi penuh.
  - *Pembangun Sejati*: Selesaikan & ekspor proyek pertama.
  - *Konsisten 7/30/100 Hari*: Capai *Daily Streak* 7, 30, dan 100 hari.
  - *Multi-Talenta*: Selesaikan pengenalan dari 3 bidang berbeda.
  - *Penjelajah Offline*: Selesaikan 1 modul penuh dalam kondisi tanpa internet.
  - *Malam Produktif*: Belajar dengan mode Dark Night sesuai target harian.
  - *Penjaga Mata*: Aktifkan & patuhi pengingat istirahat mata 5 kali.
- **Streak Freeze Offline**: Pengguna mendapatkan *Streak Freeze* gratis yang dapat diperoleh dari konsistensi mingguan agar tidak kehilangan motivasi ketika berhalangan 1 hari.
- **Kartu Pencapaian / Sertifikat Lokal**: Ekspor ringkasan penyelesaian Track/Proyek dalam format PNG yang rapi untuk disimpan atau dibagikan.

---

### 7.5 Ide Fitur Tambahan yang Direkomendasikan

Sebagai pelengkap ide awal agar WithCodingPro makin kuat dan unik:
1. **Kamus / Glosarium & Cheat Sheet Offline**: Pencarian super cepat untuk istilah pemrograman (API, loop, state, async, git) dan sintaks penting tiap bahasa.
2. **Catatan Pribadi & Bookmark Kode**: Pengguna bisa menempelkan catatan atau menyimpan potongan kode favorit dari materi mana pun.
3. **Snippet Vault / Sandbox Bebas**: Area eksperimen di luar kurikulum untuk mencoba ide sendiri (HTML/CSS/JS/SQL/catatan kode).
4. **Spaced Repetition (Ulasan Kilat 5 Menit)**: Mengangkat kembali soal atau error yang dulu pernah salah agar benar-benar hafal.
5. **Backup & Pindah Perangkat Offline (`.wcpbackup`)**: Ekspor/impor seluruh profil, progres, achievement, catatan, dan bookmark dalam satu file (opsional terenkripsi dengan kata sandi). Sangat penting bagi pengguna mode **HP + Desktop** tanpa server cloud.
6. **Diagnostic Kesiapan Perangkat**: Layar cek otomatis arsitektur (32/64-bit), RAM, ruang penyimpanan tersisa, dan deteksi opsional tools yang sudah terpasang di perangkat.
7. **Pengingat Istirahat Mata (20-20-20)**: Timer ringan opsional agar sesi belajar Dark Night tetap sehat untuk mata.
8. **Content Pack Modular**: Materi inti terbundel ringan di app; modul lanjut (mis. AI lanjutan, Game Dev, atau bahasa baru) bisa diunduh terpisah dari GitHub Releases saat online.
9. **Skema Kontribusi Materi Terbuka**: Karena source & rilis berada di GitHub, struktur JSON/Markdown yang rapi membuka peluang kontributor komunitas menyumbang materi atau terjemahan lewat Pull Request.

---

### 7.6 Musik Latar, Suara, & Layar Pembuka

- **Folder lagu**: pengguna memilih folder di Pengaturan atau halaman Musik (mis. `0/Music`). Lagu (`mp3`, `m4a`, `ogg`, `wav`) dibaca langsung dari folder itu dan tidak pernah disalin. Android memakai pemilih folder sistem, jadi tidak perlu izin penyimpanan.
- **Halaman Musik**: putar/jeda, lagu sebelum/berikutnya, acak, ulangi, geser posisi lagu, ubah urutan dengan seret, dan geser ke kiri untuk mengeluarkan lagu dari daftar putar (file asli tidak dihapus dan bisa dikembalikan).
- **Lagu latar**: pilih satu lagu yang diulang atau seluruh daftar; dapat mulai otomatis saat aplikasi dibuka.
- **Volume** lagu latar dan efek suara diatur terpisah dengan slider.
- **Layar pembuka**: logo, "WithCodingPro", "by Prixma Studio", dan progres pemuatan di semua platform.
- Folder dan urutan lagu tidak ikut `.wcpbackup` karena berbeda di setiap perangkat.

---

## 8. Sistem Bahasa Berbasis Variabel (i18n Extensible)

- **Bahasa Default**: Bahasa Indonesia (`id-ID`).
- **Desain Tanpa Bongkar Kode**:
  - Tidak ada teks UI *hardcoded* di komponen UI maupun Rust.
  - Semua teks memakai **kunci variabel terstruktur** (*dot-notation namespace*).
  - Bahasa disimpan sebagai file JSON/TOML terpisah di folder `locales/<kode-bahasa>/`.
  - Konten materi juga dipisah dengan struktur paralel `content/<kode-bahasa>/tracks/...`.
- **Fallback Berlapis**: Jika sebuah kunci belum diterjemahkan di bahasa baru (mis. `en-US` atau `jv-ID`), sistem otomatis jatuh kembali ke `id-ID` sehingga aplikasi tidak pernah menampilkan teks rusak atau layar kosong.
- **Dukungan Interpolasi & Pluralisasi**: Mendukung variabel dinamis seperti `{name}`, `{count}`, `{xp}`, `{version}`.
- **Dukungan Language Pack Masa Depan**: Pengguna dapat mengimpor file bahasa `.json` baru tanpa membangun ulang aplikasi.
- **Validasi CI**: Skrip di GitHub Actions otomatis memeriksa apakah ada kunci variabel yang hilang/duplikat antar bahasa.

**Contoh Struktur File `locales/id-ID/ui.json`**:
```json
{
  "_meta": {
    "code": "id-ID",
    "name": "Bahasa Indonesia",
    "direction": "ltr",
    "schemaVersion": 1
  },
  "app": {
    "name": "WithCodingPro",
    "offline_badge": "Mode Offline"
  },
  "onboarding": {
    "permission_title": "Izin yang Dibutuhkan",
    "device_choice_title": "Kamu Belajar Pakai Perangkat Apa?",
    "device_mobile": "HP Saja",
    "device_desktop": "Desktop Saja",
    "device_both": "HP & Desktop"
  },
  "practice": {
    "mode_fill": "Isi Kode",
    "mode_replace": "Ganti Kode",
    "mode_delete": "Hapus Kode",
    "mode_fix": "Perbaiki Error",
    "reward_xp": "+{xp} XP diraih!"
  },
  "update": {
    "available": "Versi baru {version} tersedia!",
    "up_to_date": "WithCodingPro sudah versi terbaru."
  }
}
```

---

## 9. Sistem Desain & Tema *Graphite Dark Night*

Detail lengkap palet warna, tipografi Google Fonts, rasio kontras WCAG, serta matriks *syntax highlighting* per bahasa terdokumentasi di **[DESIGN.md](./DESIGN.md)**.

- **Prinsip Utama**: **"UI Tenang, Kode Hidup"** — antarmuka memakai palet **7 tingkat Graphite** netral agar mata tidak lelah dan warna tidak mengganggu; warna cerah lembut difokuskan pada **color text kode sesuai bahasa pemrograman** serta penanda aksi latihan (`FIX`, `HAPUS`, `GANTI`, `ISI`, `OK`).
- **Palet Utama (7 Shade Graphite)**:

| Token | Nilai Hex | Fungsi |
| :--- | :--- | :--- |
| `--graphite-950` (`--bg-canvas`) | `#0E0E10` | Latar utama aplikasi (*Deep Graphite*) |
| `--graphite-900` (`--bg-surface`) | `#232327` | Kartu materi, panel navigasi, dialog |
| `--graphite-800` (`--bg-elevated`) | `#3E3E45` | Hover/aktif, dropdown, toolbar editor |
| `--graphite-600` (`--border-strong`) | `#63636E` | Garis pemisah tipis, ikon non-aktif, disabled |
| `--graphite-400` (`--text-muted`) | `#9A9AA6` | Metadata, placeholder, komentar kode (*italic*) |
| `--graphite-200` (`--text-secondary`) | `#C9C9D2` | Sub-judul, label UI, ikon sekunder |
| `--graphite-50` (`--text-primary`) | `#F2F2F5` | Teks utama (*off-white*, nyaman dibaca) |

- **Tipografi (Google Fonts, di-bundle lokal agar offline)**:
  - Heading & Brand Accent: **`Space Grotesk`**
  - UI & Materi: **`Plus Jakarta Sans`**
  - Editor Kode & Terminal: **`JetBrains Mono`** *(alternatif: **`Fira Code`**)* dengan opsi *ligatures* & ukuran `12px–20px`.
- **Syntax Highlighting & Color Text**: Wajib berwarna mengikuti bahasa pemrograman (`JS/TS/JSX`, `HTML`, `CSS`, `Python`, `Rust`, `SQL`, `JSON/TOML/YAML`, `Shell`) plus penanda visual `FIX`, `HAPUS`, `GANTI`, `ISI`, dan `OK` (selalu disertai label teks/ikon untuk aksesibilitas).
- **Standar Aksesibilitas**: Kontras teks utama ≥ **4.5:1** (WCAG AA/AAA), target sentuh mobile minimal **44×44 px**, navigasi *bottom bar* di HP & *sidebar* ringkas di Desktop.
- **Opsi Tema Tambahan (Fase Lanjut)**: *OLED Midnight* (hemat baterai layar AMOLED) dan *Warm Night* (mengurangi cahaya biru).

---

## 10. Strategi Versi (MMP / Semantic Versioning) & GitHub Releases

### 10.1 Aturan Penentuan Versi `MAJOR.MINOR.PATCH`
Format tag Git: `v<MAJOR>.<MINOR>.<PATCH>` (contoh: `v1.0.0`, `v1.2.3`, `v2.0.0-beta.1`).

| Bagian | Kapan Dinaikkan | Contoh Perubahan |
| :--- | :--- | :--- |
| **MAJOR** (`X.0.0`) | Perubahan besar yang tidak kompatibel ke belakang (*breaking change*). | Rombak skema database lokal/backup tanpa kompatibilitas lama, migrasi framework utama, redesign total. |
| **MINOR** (`0.X.0`) | Penambahan fitur/track/modul/bahasa baru yang tetap kompatibel. | Tambah Track AI, tambah mode Parsons Problem, tambah bahasa Inggris, tambah fitur `.wcpbackup`. |
| **PATCH** (`0.0.X`) | Perbaikan bug, typo materi, optimasi ringan, patch keamanan. | Fix error validasi soal, perbaiki UI di HP 32-bit, perbaikan terjemahan. |

### 10.2 Sinkronisasi Versi Otomatis
Satu *source of truth* (mis. tag Git / skrip rilis) menyinkronkan versi ke:
- `Cargo.toml` & `src-tauri/Cargo.toml`
- `package.json`
- `src-tauri/tauri.conf.json`
- Android `versionName` (`MAJOR.MINOR.PATCH`) & `versionCode` monotonik (mis. `MAJOR * 1_000_000 + MINOR * 1_000 + PATCH`).
- *Changelog* otomatis berbasis *Conventional Commits* (`feat:`, `fix:`, `feat!:`, `docs:`, `chore:`).

### 10.3 Mekanisme Cek Pembaruan Online
- **Default**: Aplikasi mengecek GitHub Releases setiap dibuka saat ada internet, tanpa memaksa koneksi dan tanpa pesan kalau gagal. Bisa dimatikan di Pengaturan, dan tombol *"Cek Pembaruan"* tetap ada.
- **Popup**: Hanya muncul di layar utama. Isinya catatan semua versi yang terlewat, dengan tombol *Unduh* dan *Nanti saja* (menunda versi itu sampai besok). Setelah diperbarui, catatan versi baru tampil sekali.
- **Versi uji coba**: Rilis bertanda *prerelease* hanya ditawarkan kepada pemakai versi uji coba.
- **Desktop** *(direncanakan)*: Menggunakan `tauri-plugin-updater` dengan `latest.json` dan verifikasi *cryptographic signature* dari GitHub Releases.
- **Android**: Mengambil metadata release terbaru dari GitHub Releases API, membandingkan versi MMP secara lokal, lalu otomatis menyarankan unduhan APK sesuai ABI perangkat (`armeabi-v7a` untuk 32-bit atau `arm64-v8a` untuk 64-bit) beserta *checksum* SHA-256.

---

## 11. Pipeline Build & CI/CD (GitHub Actions)

### 11.1 Matriks Output Artefak Build

| Platform | Arsitektur / Target | Runner GitHub Actions | Format Artefak |
| :--- | :--- | :--- | :--- |
| **Android (32-bit)** | `armv7-linux-androideabi` (`armeabi-v7a`) | `ubuntu-latest` | `WithCodingPro-vX.Y.Z-android-armeabi-v7a.apk` |
| **Android (64-bit)** | `aarch64-linux-android` (`arm64-v8a`) | `ubuntu-latest` | `WithCodingPro-vX.Y.Z-android-arm64-v8a.apk` |
| **Android (Opsional Play Store)** | `armv7` + `aarch64` | `ubuntu-latest` | `WithCodingPro-vX.Y.Z-android.aab` |
| **Windows** | `x86_64-pc-windows-msvc` *(opsi `aarch64`)* | `windows-latest` | `.exe` (NSIS installer), `.msi` |
| **Linux** | `x86_64-unknown-linux-gnu` *(opsi `aarch64`)* | `ubuntu-22.04` *(kompatibilitas glibc)* | `.AppImage`, `.deb`, `.rpm` |
| **iOS (Tahap Lanjut)** | `aarch64-apple-ios` | `macos-latest` | `.ipa` *(membutuhkan Apple Developer Signing)* |

### 11.2 Alur Kerja Workflow GitHub Actions

```mermaid
flowchart TD
    Push["Push / Pull Request ke main"] --> CI["CI Check Workflow\n- cargo clippy & cargo test\n- Frontend build & typecheck\n- Validasi skema materi & kunci i18n\n- Audit keamanan dependency"]
    Tag["Push Tag vMAJOR.MINOR.PATCH"] --> Prep["Release Prep\nValidasi format MMP & sinkronisasi versi"]
    Prep --> Desktop["Desktop Matrix (tauri-action)\nWindows (.exe/.msi) | Linux (.AppImage/.deb/.rpm)"]
    Prep --> Android["Android Build Job\nNDK + Java + Rust targets\n(armv7 + aarch64, --split-per-abi)"]
    Prep --> IOS["iOS Build Job (Opsional v1.x)\nSigning & Export .ipa"]
    Desktop --> Rel["GitHub Release\nUpload artefak + SHA256SUMS.txt + latest.json + changelog"]
    Android --> Rel
    IOS --> Rel
```

> **Catatan Teknis Penting Android di GitHub Actions**:
> - Gunakan flag `--apk --split-per-abi --target aarch64 --target armv7` pada `tauri android build`.
> - Tambahkan langkah *rename* eksplisit & verifikasi nama file APK setelah build karena terdapat riwayat isu penamaan file `armv7` pada versi tertentu `tauri-action` (mis. agar tidak salah diberi label `universal.apk`).
> - Simpan *Android Keystore* dan *Tauri Updater Signing Key* di **GitHub Secrets** agar artefak rilis resmi selalu bertanda tangan valid.

---

## 12. Keamanan, Privasi, & Keandalan

- **Privacy-First & Zero Telemetry Default**: Tidak mengumpulkan data pribadi, riwayat kode, atau lokasi ke server eksternal.
- **Tauri Capabilities Minimalis**: Batasi izin `fs`, `http` (whitelist domain `api.github.com` & `github.com`), dan `shell` seketat mungkin.
- **Sandbox Eksekusi Kode**: Kode HTML/CSS/JS latihan dijalankan di context terisolasi dengan pembatasan akses IPC Tauri dan *timeout* otomatis.
- **Pratinjau HTML**: kode pengguna dibersihkan dulu (`src/lib/preview.ts`). Tautan, formulir, dan halaman tertanam tidak pernah berpindah halaman; aplikasi menampilkan penjelasannya sendiri.
- **Verifikasi Update & Checksum**: Semua rilis wajib menyertakan `SHA256SUMS.txt` dan signature updater (desktop) agar aman dari manipulasi file.
- **Penyimpanan Lokal Tahan Rusak**: Penulisan transaksi atomik pada SQLite + peringatan/pengingat *backup* berkala.

---

## 13. Skema Data Singkat (Untuk Referensi Implementasi)

Contoh skema 1 soal latihan interaktif (`content/id-ID/exercises/js-loop-fix-01.json`):

```json
{
  "id": "js-loop-fix-01",
  "track": ["frontend", "web", "fullstack"],
  "language": "javascript",
  "difficulty": "beginner",
  "mode": "fix_bug",
  "estimatedMinutes": 4,
  "deviceSuitability": ["mobile", "desktop"],
  "titleKey": "ex.js_loop_fix_01.title",
  "description": "Perbaiki perulangan agar mencetak angka 1 sampai 5.",
  "starterCode": "for (let i = 1; i < 5; i++) {\n  console.log(i);\n}",
  "expectedBehavior": {
    "type": "console_output",
    "expected": ["1", "2", "3", "4", "5"]
  },
  "hints": [
    "Periksa kondisi berhenti pada perulangan for.",
    "Lihat tanda perbandingan antara i dan 5.",
    "Apakah angka 5 ikut dicetak jika menggunakan < ?"
  ],
  "xpReward": 25,
  "tags": ["loop", "for", "off-by-one"]
}
```

---

## 14. Roadmap Pengembangan

| Fase | Target Versi | Ruang Lingkup Utama |
| :--- | :--- | :--- |
| **Fase 0 — Fondasi** | `v0.1.0` | Setup repo Tauri `2.13.x` + Rust + React `19.3.x` + Vite 8, token tema *Dark Night*, kerangka i18n `id-ID`, CI & GitHub Actions Android (`armv7`/`aarch64`) + Windows/Linux. |
| **Fase 1 — MVP Inti** | `v1.0.0` | Onboarding lengkap (izin, intro, pilih perangkat & track), sortir/filter materi, 3 track inti (*Frontend/Web*, *Backend*, *App dasar*), 4 mode latihan inti (*Isi, Ganti, Hapus, Fix*), Troubleshooting dasar, 1 Proyek Pertama per track, Profil + XP + Streak + Achievement dasar, offline SQLite, cek update GitHub Release, & *backup* `.wcpbackup`. |
| **Fase 2 — Pengayaan** | `v1.1.0` – `v1.3.0` | Tambah track *AI/Data*, *Fullstack*, *Systems (Rust)*, *DevOps/Git*; mode *Parsons Problem*, *Predict Output*, *Code Review Mini*; Kamus/Cheat Sheet offline; Spaced Repetition; Snippet Vault; ekspor Sertifikat PNG; Content Pack modular. |
| **Fase 3 — Ekosistem** | `v2.0.0` | Paket bahasa tambahan (`en-US`, bahasa daerah/lainnya) lewat impor pack, build iOS (`.ipa` bertanda tangan), integrasi toolchain lokal opsional yang lebih dalam, portal kontribusi materi komunitas di GitHub, dan tema opsional tambahan (*OLED Midnight* / *Warm Night*). |

---

## 15. Metrik Keberhasilan (KPI Produk)

Walaupun aplikasi bersifat *offline-first* tanpa pelacakan diam-diam, kualitas produk diukur melalui pengujian pengguna & rilis:
- **Tingkat Keberhasilan Build CI**: ≥ 95% rilis tag MMP menghasilkan artefak lengkap (termasuk APK 32-bit & 64-bit).
- **Ukuran APK (per ABI)**: ≤ 25 MB pada rilis MVP `v1.0.0`.
- **Completion Rate Onboarding**: ≥ 90% tester menyelesaikan onboarding dan masuk ke materi pertama.
- **Engagement Latihan**: Rata-rata tester menyelesaikan minimal 1 latihan interaktif & 1 langkah proyek pertama pada sesi pertama.
- **Retensi Lokal (Sukarela/Uji Beta)**: Tester kembali belajar minimal 3 hari dalam minggu pertama.
- **Kualitas i18n**: 0% teks UI *hardcoded* & 100% kunci `id-ID` lolos pemeriksaan CI.

---

## 16. Risiko Teknis & Strategi Mitigasi

| Risiko | Dampak | Mitigasi |
| :--- | :--- | :--- |
| Ukuran APK membengkak karena compiler/runtime | Berat di HP 4 GB / sulit diunduh | Pisahkan validasi menjadi 3 Tier (WebView sandbox, validator Rust ringan, toolchain eksternal opsional) & gunakan *Content Pack*. |
| Build Android 32-bit (`armv7`) gagal / salah nama di CI | Perangkat lama gagal instal | Pin versi NDK & target Rust, gunakan `--split-per-abi`, tambah langkah *rename* & pengecekan arsitektur APK (`aapt`/unzip check) di workflow. |
| WebView sistem Android lama tidak mendukung CSS/JS baru | Tampilan rusak di HP jadul | Atur target transpile Vite kompatibel, hindari fitur CSS eksperimental tanpa fallback, uji di emulator API rendah & 32-bit. |
| Perubahan API/security vulnerability pada dependency | Crash atau celah keamanan | Aktifkan Dependabot/Renovate, kunci `Cargo.lock` & lockfile JS, jalankan audit (`cargo audit` / `npm audit`) di CI. |
| Kehilangan progres karena aplikasi offline & HP hilang | User kecewa | Sediakan pengingat & fitur ekspor 1-klik `.wcpbackup` yang mudah disimpan ke Drive/SD Card. |
| Installer Windows belum ditandatangani | Muncul peringatan SmartScreen saat instalasi | Siapkan dokumentasi SmartScreen & tambahkan sertifikat *code signing* bila sudah tersedia. |
| Biaya / keterbatasan signing Apple (iOS) | Build iOS tidak bisa didistribusikan | Rilis fokus Android/Windows/Linux; iOS dikerjakan saat Apple Developer Account siap. |

---

## 17. Keputusan Terbuka (Untuk Diskusi Selanjutnya)

1. **Pilihan Frontend Final**: **Diputuskan — React `19.3.1` + TypeScript** (dengan optimasi *code-splitting* agar tetap ringan di HP RAM 4 GB).
2. **Target Prioritas MVP `v1.0.0`**: Track mana saja yang ingin ditulis materinya terlebih dahulu (mis. *Frontend/Web*, *Backend*, *Python/AI*)?
3. **Distribusi Lisensi & Kode Sumber**: Apakah repositori `WithCodingPro` akan bersifat **Open Source** (mis. MIT / Apache-2.0) sehingga komunitas bisa menyumbang materi/bahasa, atau **Private/Closed Source**?
4. **Penamaan Rilis & Signing**: **Diputuskan — package `com.withcodingpro.app`**, APK ditandatangani dengan keystore dari GitHub Secrets.
5. **Prioritas iOS**: Apakah `.ipa` iOS wajib di `v1.0.0`, atau masuk ke fase setelah Android + Desktop stabil?
6. **Platform Desktop**: **Diputuskan — Windows & Linux**. macOS tidak lagi menjadi target build.
