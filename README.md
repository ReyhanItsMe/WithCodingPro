# WithCodingPro

> **Belajar coding jadi aktif, ringan, offline-first, dan nyaman di mata — di HP maupun Desktop.**

![Status](https://img.shields.io/badge/status-fase%201%20(pengembangan)-3E3E45?style=flat-square&labelColor=0E0E10)
![Version](https://img.shields.io/badge/version-v0.3.0--beta%20(MMP)-C9C9D2?style=flat-square&labelColor=0E0E10)
![Rust](https://img.shields.io/badge/Rust-1.100.1-FDBA74?style=flat-square&labelColor=0E0E10&logo=rust&logoColor=FDBA74)
![Tauri](https://img.shields.io/badge/Tauri-v2.13.1-67E8F9?style=flat-square&labelColor=0E0E10&logo=tauri&logoColor=67E8F9)
![React](https://img.shields.io/badge/React-19.3.1-7CC4FA?style=flat-square&labelColor=0E0E10&logo=react&logoColor=7CC4FA)
![Offline First](https://img.shields.io/badge/mode-offline--first-86EFAC?style=flat-square&labelColor=0E0E10)
![Theme](https://img.shields.io/badge/theme-Graphite%20Dark%20Night-9A9AA6?style=flat-square&labelColor=0E0E10)

**WithCodingPro** adalah aplikasi belajar pemrograman lintas platform yang dibangun di atas **Rust**, **Tauri v2**, dan **React 19 + TypeScript**. Dirancang untuk siapa saja yang ingin belajar dari dasar hingga membuat proyek pertama **tanpa bergantung pada koneksi internet**.

Berbeda dari aplikasi yang hanya menyajikan bacaan teori, WithCodingPro membuat kamu **langsung praktik mengedit kode** — mulai dari mengisi bagian kosong, mengganti logika, menghapus kode berlebih, memperbaiki error, hingga menyusun proyek utuh.

---

## Dokumentasi Proyek

| Dokumen | Deskripsi |
| :--- | :--- |
| **[PRD.md](./PRD.md)** | Spesifikasi lengkap produk, alur onboarding, fitur inti, skema data, strategi versi MMP, CI/CD GitHub Actions, & roadmap. |
| **[DESIGN.md](./DESIGN.md)** | Sistem desain **Graphite Dark Night** (7 shade), tipografi **Google Fonts**, & palet *syntax highlighting* wajib berwarna per bahasa. |

---

## Fitur Utama

- **Belajar Interaktif (Bukan Sekadar Membaca)**
  - Pengenalan bahasa, penjelasan terstruktur, dan panduan **Troubleshooting** berbahasa Indonesia.
  - Mode latihan langsung: **Isi Kode (`fill_blank`)**, **Ganti Kode (`replace_code`)**, **Hapus Kode (`delete_code`)**, **Perbaiki Error (`fix_bug`)**, hingga **Tulis Mandiri (`scratch`)**.
  - Ide tambahan terencana: *Parsons Problem* (susun blok ramah HP), *Tebak Output*, *Code Review Mini*, serta *Hint Bertingkat*.
  - **Make Project**: panduan langkah demi langkah membangun proyek pertama & ekspor file proyek.
- **Offline-First + Cek Update Online**
  - Seluruh materi inti, latihan, progres, profil, dan *achievement* berjalan lokal tanpa internet.
  - Saat online, pengguna bisa mengecek pembaruan langsung ke **GitHub Releases**.
- **Onboarding Ramah & Pintar**
  - Halaman perizinan transparan (*least-privilege*).
  - Pengenalan singkat WithCodingPro + deteksi kesiapan perangkat.
  - Pilihan mode belajar: **HP Saja**, **Desktop Saja**, atau **Keduanya** (lengkap dengan panduan *tools* lintas perangkat).
- **Jalur Belajar (Tracks) & Sortir Materi**
  - Kategori HTML: 26 materi dan 61 latihan, dari nol sampai HTML5 dan semantik.
  - Kategori CSS: 43 materi dan 86 latihan, dari selector sampai variabel, media query, animasi, dan CSS modern.
  - Kategori JavaScript: 33 materi dan 68 latihan, dari variabel sampai array dan objek.
  - Kategori JavaScript Lanjutan: 54 materi dan 78 latihan, dari DOM, closure, prototype, dan asinkron sampai performa dan keamanan.
  - Kategori Bootstrap: 38 materi dan 58 latihan, dari grid sampai mode gelap, Sass, dan satu halaman jadi.
  - Kategori PHP: 45 materi dan 77 latihan, dari variabel sampai formulir, keamanan, objek, dan proyek buku tamu.
  - Kategori Database: 41 materi dan 66 latihan, dari `SELECT` pertama sampai merancang tabel, transaksi, index, dan cadangan.
  - Kategori Database dengan PHP: 21 materi dan 33 latihan, dari sambungan PDO sampai login, API, dan proyek kelola menu.
  - Kategori React: 102 materi dan 115 latihan, dari komponen pertama sampai hook, Vite dan bundler, router, pengujian, dan proyek kasir. Contohnya berjalan langsung di aplikasi.
  - Kategori Tailwind CSS: 70 materi dan 74 latihan untuk versi 4.3, dari kelas pertama sampai tema sendiri, komponen, dan dasbor. Kelas apa pun yang kamu ketik langsung berlaku, tanpa internet.
  - Kategori Node.js: 84 materi dan 100 latihan untuk Node.js 26, dari `package.json` sampai Express, SQLite, keamanan, pengujian, dan rilis. Server dan Express berjalan langsung di aplikasi, tanpa internet.
  - Kategori Backend: 74 materi dan 77 latihan, dari permintaan pertama sampai merancang API, PostgreSQL, hak akses, keamanan, antrean, webhook, pengujian, dan menjalankan server di produksi.
  - Kategori Fullstack PHP: 46 materi dan 62 latihan tanpa Laravel. Satu aplikasi pemesanan makanan dibangun dari kerangka sendiri sampai pembayaran, pengujian, dan tayang di server.
  - Kategori Express.js: 74 materi dan 77 latihan untuk Express 5, dari rute dan middleware sampai login, keamanan, pengujian, TypeScript, dan rilis.
  - Kategori Java: 81 materi dan 85 latihan untuk Java 25, dari program pertama sampai Maven, JUnit, database, dan API Spring Boot 4 dengan login dan tes.
  - Kategori CLI dan Command Prompt: 64 materi dan 67 latihan, dari berpindah folder sampai mengolah teks, SSH, skrip Bash, PowerShell, cmd, WSL, dan Termux.
  - Kategori Git dan GitHub: 70 materi dan 91 latihan, dari commit pertama sampai cabang, pull request, Actions, Pages, keamanan, dan keadaan darurat.
  - Kategori Frontend: 34 materi dan 69 latihan yang menyatukan HTML, CSS, dan JavaScript tanpa framework, dari dialog dan tabel sampai empat proyek lengkap.
  - Kategori Apa Itu Coding?: dua bacaan singkat tanpa soal. Semua materi lain terbuka setelah ini selesai.
  - 12 kategori lain (Next.js, C++, Docker, Python, Cloudflare, AI Chatbot, Laravel, Rust, dan lainnya) berisi satu materi pembuka yang lengkap.
  - Pilihan bidang: **Frontend**, **Backend**, **Fullstack**, **Web Development**, **Mobile / App**, **AI & Data**, dan track tambahan (*Systems & CLI, DevOps & Git, Game Dev Dasar, Cybersecurity Dasar*).
  - Halaman khusus per kategori dengan banner sendiri, 31 kategori.
  - Filter berdasarkan bahasa, level, status, durasi, tipe konten, dan kecocokan perangkat.
- **Profil & Achievement (Gamifikasi)**
  - Profil lokal tanpa wajib login/akun cloud.
  - Materi terbuka bertahap: satu latihan benar membuka materi berikutnya. Kategori yang butuh dasar (misalnya CSS butuh HTML) terkunci sampai dasarnya dikuasai, atau sampai lulus tes lompat berisi 5 sampai 8 soal. Kalau gagal, cukup pelajari bagian yang lemah.
  - Halaman streak dengan maskot, kalender, dan gelar; halaman 50 level; halaman statistik dengan diagram waktu belajar; halaman materi tersimpan.
  - Materi dan kategori bisa disematkan ke bagian atas Beranda dan halaman Materi.
  - **XP & Level**, **Daily Streak** (+ *Streak Freeze* offline), dan 70 **Badges** dengan 4 tingkat kelangkaan (*Perunggu, Perak, Emas, Legendaris*).
- **Musik Latar Sendiri**
  - Pilih folder lagu di perangkat; lagu dibaca langsung tanpa disalin. Ada halaman Musik dengan acak, ulangi, urutan yang bisa diseret, geser ke kiri untuk mengeluarkan lagu, dan volume terpisah dari efek suara.
- **Mudah Ditambah Bahasa (i18n Berbasis Variabel)**
  - Default **Bahasa Indonesia (`id-ID`)** dengan file kunci variabel JSON/TOML + *fallback* otomatis agar menambah bahasa baru tidak perlu membongkar kode inti.
- **Tema *Graphite Dark Night* & Kode Berwarna**
  - Antarmuka tenang berbasis 7 warna grafit (`#0E0E10`–`#F2F2F5`) sehingga tidak membuat mata lelah.
  - **Color text** kode mengikuti sintaks masing-masing bahasa pemrograman dan penanda aksi latihan (`FIX`, `HAPUS`, `GANTI`, `ISI`, `OK`).

---

## Tech Stack (Versi Stabil Terbaru per Desember 2026)

| Lapisan | Teknologi |
| :--- | :--- |
| **Core / Backend** | **Rust `1.100.1`** (Edition 2024) |
| **Cross-Platform Bridge** | **Tauri `2.13.1`** (`tauri-cli` `2.13.1`, `@tauri-apps/api` `2.13.0`) |
| **Frontend UI** | **React `19.3.1`** + **TypeScript** + **Zustand** |
| **Build Tool & Styling** | **Vite `8.4.x`** + **Tailwind CSS v4** |
| **Tipografi** | **Google Fonts** (`Space Grotesk`, `Plus Jakarta Sans`, `JetBrains Mono`) — di-bundle offline |
| **Code Editor** | **CodeMirror 6** (ringan & ramah layar sentuh) |
| **Database Lokal** | **SQLite** (target Fase 1; versi sekarang masih memakai `localStorage`) |
| **CI/CD & Rilis** | **GitHub Actions** & **GitHub Releases** (skema versi **MMP**) |

---

## Tampilan Visual (Ringkasan)

Palet utama **Graphite Dark Night**:

`#0E0E10` (Canvas) · `#232327` (Surface) · `#3E3E45` (Elevated) · `#63636E` (Border/Subtle) · `#9A9AA6` (Muted/Comment) · `#C9C9D2` (Secondary) · `#F2F2F5` (Primary Text)

Seluruh detail rasio kontras WCAG, tipografi Google Fonts, CSS tokens, dan matriks warna per bahasa coding tersedia di **[DESIGN.md](./DESIGN.md)**.

---

## Platform, Arsitektur, & Spesifikasi Perangkat

Build otomatis melalui **GitHub Actions** ditargetkan menghasilkan installer untuk berbagai sistem operasi:

| Platform | Arsitektur | Format Artefak |
| :--- | :--- | :--- |
| **Android** | **32-bit & 64-bit** (satu APK universal) | `.apk` & opsi `.aab` |
| **Windows** | `x86_64` *(opsi `ARM64`)* | `.exe` (NSIS), `.msi` |
| **Linux** | `x86_64` *(opsi `ARM64`)* | `.AppImage`, `.deb`, `.rpm` |
| **iOS** *(Tahap Lanjut)* | `aarch64-apple-ios` | `.ipa` (memerlukan signing Apple Developer) |

**Spesifikasi Perangkat yang Disarankan (Mobile):**
- Wajib mendukung arsitektur **32-bit** maupun **64-bit**.
- **RAM 4 GB ke atas** dan **penyimpanan 64 GB ke atas** agar nyaman untuk belajar dan membuat proyek pertama.

---

## Skema Versi (MMP) & Pembaruan

WithCodingPro menggunakan **MMP (`MAJOR.MINOR.PATCH`)** / *Semantic Versioning* dengan tag Git `vX.Y.Z`:
- **MAJOR**: perubahan besar yang tidak kompatibel dengan versi sebelumnya (*breaking change*).
- **MINOR**: penambahan fitur, track belajar, mode latihan, atau bahasa baru.
- **PATCH**: perbaikan bug, typo materi, optimasi performa, dan patch keamanan.

Setiap rilis di **GitHub Releases** menyertakan artefak platform, `SHA256SUMS.txt`, dan catatan perubahan. Saat dibuka dan ada internet, aplikasi mengecek versi baru, menampilkan catatannya, dan menawarkan file yang cocok (satu APK untuk semua HP, atau installer Windows). Pemasangannya tetap dilakukan pengguna; updater desktop otomatis (`tauri-plugin-updater`) masih direncanakan.

Cara merilis:
1. Samakan versi di `package.json`, `src-tauri/tauri.conf.json` (juga `bundle.windows.wix.version`, tanpa akhiran), dan `src-tauri/Cargo.toml`.
2. Tulis bagian `## X.Y.Z (tanggal)` di [CHANGELOG.md](./CHANGELOG.md). Isinya menjadi popup di aplikasi.
3. Jalankan `node scripts/check-version.mjs`, lalu dorong tag `vX.Y.Z`. Versi uji coba memakai akhiran, misalnya `v0.3.0-beta`.

---

## Roadmap

- [x] Perencanaan produk & spesifikasi arsitektur (**[PRD.md](./PRD.md)**)
- [x] Sistem desain **Graphite Dark Night**, tipografi Google Fonts, & *syntax highlighting* (**[DESIGN.md](./DESIGN.md)**)
- [x] **Fase 0 (`v0.1.0`)**: Setup Tauri v2 + Rust + React 19 + Vite 8, tema, kerangka i18n, & workflow GitHub Actions (Android, Windows, Linux).
- [x] **`v0.2.0-beta`**: Materi Backend lengkap, urutan belajar dengan tes lompat, sematan, dan pengecekan pembaruan otomatis.
- [x] **`v0.3.0-beta`**: Materi Java lengkap dan satu APK universal untuk HP 32-bit maupun 64-bit.
- [ ] **Fase 1 (`v1.0.0`)**: MVP lengkap (onboarding, tracks inti, latihan *Isi/Ganti/Hapus/Fix*, troubleshooting, proyek pertama, profil & achievement, offline SQLite, cek update GitHub Release, & backup `.wcpbackup`).
- [ ] **Fase 2 (`v1.1.0+`)**: Track AI/Fullstack/Systems/DevOps, *Parsons Problem*, kamus/cheat sheet offline, *spaced repetition*, & *Content Pack* modular.
- [ ] **Fase 3 (`v2.0.0`)**: Impor *Language Pack* komunitas, build iOS (`.ipa`), tema tambahan (*OLED Midnight* / *Warm Night*).

---

## Status Repositori

Fondasi **Fase 0 (`v0.1.0`)** selesai dan **Fase 1** dalam pengembangan. Aplikasi sudah berjalan dengan track **Web Dasar**, **Frontend**, dan **Backend**. Progres saat ini disimpan di `localStorage`; penyimpanan SQLite dan updater desktop otomatis masih direncanakan. Versi uji coba terbaru `v0.3.0-beta` tersedia di GitHub Releases.

Pengembangan memerlukan **Node.js 24** (lihat `.nvmrc`): `npm ci`, `npm run dev`, `npm test`, `npm run build`.

Untuk detail kontribusi, lisensi, dan keputusan arsitektur berikutnya, silakan pantau bagian *Keputusan Terbuka* di [PRD.md](./PRD.md#17-keputusan-terbuka-untuk-diskusi-selanjutnya).
