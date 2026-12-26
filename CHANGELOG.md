# Catatan perubahan

Setiap versi punya bagian `## versi (tanggal)`. Isinya tampil di popup pembaruan di aplikasi dan di GitHub Releases, jadi tulis untuk pengguna. `scripts/check-version.mjs` menolak versi tanpa catatan.

## Berikutnya

### Fitur baru
- **Maskot pendamping**: sambutan di awal setiap materi (sekali per materi, dengan arahan khusus kalau materi masih terkunci), perayaan saat materi atau kategori tuntas dengan tombol lanjut dan kembali ke Beranda, sapaan hangat saat kamu kembali di hari baru, dan ekspresi kecewa sekali jika streak terputus sebelum kembali menyemangati.
- **Hari libur di Pengaturan**: tandai hari tertentu, misalnya Minggu, supaya absen di hari itu tidak memutus streak. Maksimal 6 hari dalam seminggu.
- Materi pembuka **Docker** dan **Python** dengan banner baru; versi lengkapnya menyusul.

## 0.3.0-beta (2026-12-26)

### Materi baru
- **Java** kini lengkap: 81 pelajaran dan 85 latihan dengan Java 25, dari program pertama sampai Maven, JUnit, database, dan Spring Boot 4. Proyek akhirnya API perpustakaan desa. Progres pelajaran lama tetap ada.
- **Express.js** kini lengkap: 74 pelajaran dan 77 latihan untuk Express 5, dari rute pertama sampai login, keamanan, tes, TypeScript, dan rilis. Proyek akhirnya API pemesanan kedai. Progres pelajaran lama tetap ada.
- **Fullstack PHP** kini lengkap: 46 pelajaran dan 62 latihan tanpa Laravel. Kamu membuat Warung, aplikasi pemesanan makanan, dari kerangka sendiri sampai tayang di server.
- **CLI dan Command Prompt** kini lengkap: 64 pelajaran dan 67 latihan, dari perintah pertama sampai menulis skrip. Bash, PowerShell, cmd, WSL, dan Termux semuanya dibahas.
- **Git dan GitHub** kini lengkap: 70 pelajaran dan 91 latihan, dari commit pertama sampai pull request, tes otomatis, menayangkan situs, dan menyelamatkan pekerjaan yang terasa hilang. Progres pelajaran lama tetap ada.

### Fitur baru
- **Satu APK untuk semua HP**: file Android kini berisi 32-bit dan 64-bit sekaligus, jadi tidak perlu memilih lagi saat mengunduh.
- Halaman **Statistik**: waktu belajar per minggu, bulan, dan tahun dengan diagram batang, ditambah kemajuan materi dan kategori.
- Level bertambah menjadi 50 dan butuh lebih banyak XP. XP kamu tetap, tetapi angka levelnya bisa turun.
- Lencana bertambah menjadi 74.
- Kolom pencarian di Materi mengecil menjadi ikon saat digulir, dan streak di Beranda tetap terlihat di kanan atas.

### Perbaikan
- Contoh Node.js dan Express: parameter alamat yang ditulis berulang kini terbaca sebagai array, sama seperti di Node.js asli.
- Kembali dari kategori tidak lagi melompat ke atas halaman Materi.
- Kalender streak hanya bisa dibuka dari bulan pertamamu memakai aplikasi sampai bulan ini.

## 0.2.0-beta (2026-12-24)

### Materi baru
- **Backend** kini lengkap: 74 pelajaran dan 77 latihan, dari permintaan pertama sampai menjalankan server di produksi.
- Bab baru di Backend: merancang API, data, login dan hak akses, keamanan, kinerja, antrean, webhook, arsitektur, pengujian, operasi, dan proyek akhir.
- Pelajaran awal **Express.js**, **Next.js**, **Java**, dan **C++**.
- Perkenalan **Apa itu coding** untuk yang baru mulai.

### Fitur baru
- Pembaruan dicek otomatis saat aplikasi dibuka dan ada internet. Kamu melihat isinya dulu, lalu memilih mengunduh atau menunda. Bisa dimatikan di Pengaturan.
- Materi terbuka berurutan, dan tes lompat tersedia untuk yang sudah paham.
- Pelajaran dan kategori bisa disematkan di halaman Materi.

### Perbaikan
- Tiga pelajaran Backend lama ditulis ulang dengan contoh yang bisa dijalankan. Progresmu di sana tetap tersimpan.
- Versi beta kini dibedakan dari versi jadi saat mengecek pembaruan.
