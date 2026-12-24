# Mulai dari sini
## fp-apa | Apa itu fullstack dengan PHP? | Perjalanan satu ketukan, dari layar sampai database dan kembali lagi. | 8 | mdn-http,php-intro,mdn-pe
**Fullstack** berarti kamu mengerjakan bagian yang dilihat pengguna **dan** bagian yang berjalan di server. Kamu sudah mempelajari potongannya satu per satu: HTML, CSS, JavaScript, PHP, dan MySQL. Di kategori ini semuanya disatukan menjadi satu aplikasi yang utuh.
### Yang akan kamu buat
**Warung**, aplikasi pemesanan makanan. Pelanggan membuka menu dari HP, mengisi keranjang, lalu memesan. Dapur melihat antreannya. Pemilik mengelola menu dan membaca laporan penjualan.

Tidak ada framework di sini. Kerangkanya kamu buat sendiri, sekitar tujuh kelas kecil. Setelah itu, framework apa pun terasa masuk akal karena kamu tahu isi dalamnya.
### Satu ketukan, enam langkah
Pelanggan mengetuk **Tambah** di sebelah Kopi susu. Yang terjadi:
1. JavaScript mencegat formulirnya dan mengirim `POST /keranjang` di belakang layar.
2. Server web menyerahkan permintaan itu ke satu file: `public/index.php`.
3. **Rute** mencocokkan alamat dan metodenya dengan fungsi yang tepat.
4. Fungsi itu memeriksa isian, lalu membaca MySQL.
5. PHP menjawab. JSON kalau yang meminta JavaScript, halaman HTML kalau yang meminta browser biasa.
6. JavaScript memperbarui angka di ikon keranjang.
### Tiga cara membangun halaman
: Halaman dari server :: PHP mengirim HTML yang sudah jadi. Cepat tampil, mudah ditemukan mesin pencari, dan tetap jalan tanpa JavaScript.
: Aplikasi satu halaman :: Server hanya mengirim data JSON, dan JavaScript menggambar semuanya. Cocok untuk alat yang dipakai seharian, seperti editor.
: Campuran :: Halaman dari server, ditambah JavaScript di bagian yang membutuhkannya.

Warung memakai cara **campuran**. Untuk kebanyakan situs, inilah yang paling sedikit kodenya dan paling ringan di HP pengunjung.
### Siapa bertanggung jawab atas apa
: Browser :: Kenyamanan. Memberi tahu isian yang salah secepat mungkin.
: PHP :: Kebenaran dan keamanan. Setiap isian diperiksa lagi, setiap harga dihitung ulang.
: MySQL :: Keutuhan data. Stok tidak boleh minus, email tidak boleh ganda.

> Semua yang ada di browser bisa diubah pengunjungnya, termasuk harga di dalam formulir. Pemeriksaan di browser tidak pernah menggantikan pemeriksaan di server.
### Yang harus sudah kamu kuasai
- CSS: flexbox, grid, dan media query.
- JavaScript: DOM, event, `fetch`, dan `async`.
- PHP: fungsi, kelas, dan sesi.
- PDO: prepared statement dan transaksi.

Setiap materi menambah beberapa file ke proyek yang sama. Kerjakan berurutan sambil mengetik sendiri.
?? fp-apa-harga | perbaiki | Harga dari browser | 25
Total dihitung dari harga kiriman browser, jadi siapa pun bisa membeli seharga Rp1. Hitung dari `$menu["harga"]`, yang dibaca dari database.
```start
<?php

$jumlah = (int) $_POST["jumlah"];
$total = $_POST["harga"] * $jumlah;
```
```solve
<?php

$jumlah = (int) $_POST["jumlah"];
$total = $menu["harga"] * $jumlah;
```
~ $total = $menu["harga"] * $jumlah; :: Harga diambil dari data milik server
!~ $_POST["harga"] :: Harga dari browser tidak dipakai lagi
* Jumlah boleh dari pengunjung. Harga tidak.
## fp-alat | Alat dan folder proyek | Memasang yang diperlukan dan menyusun foldernya. | 10 | php-server,composer-intro,php-ini
### Yang dipasang
: PHP 8.4 atau lebih baru :: Dengan ekstensi `pdo_mysql`, `mbstring`, dan `gd`.
: MySQL 8.4 atau MariaDB :: Penyimpan data.
: Composer :: Memuat kelas secara otomatis dan mengambil paket.
: Git :: Menyimpan riwayat perubahan.

Di Ubuntu:
```bash
sudo apt install php-cli php-mysql php-mbstring php-gd php-curl mysql-server composer git
```
Di Windows, pasang Laragon atau XAMPP, lalu Composer dari situsnya. Di HP Android, Termux juga bisa:
```bash
pkg install php mariadb composer git
```
Periksa semuanya:
```bash
php -v
php -m | grep -E "pdo_mysql|mbstring|gd"
composer --version
```
### Susunan folder
```text
warung/
├── .env.php          rahasia, tidak masuk Git
├── .gitignore
├── composer.json
├── bin/              perintah untuk terminal
├── migrasi/          perubahan tabel, berurutan
├── public/           satu-satunya folder yang bisa dibuka pengunjung
│   ├── index.php
│   ├── gaya.css
│   ├── app.js
│   └── js/
├── rute/             alamat dan fungsinya
├── src/              kelas-kelas
├── tampilan/         potongan HTML
└── tes/
```
Hanya `public` yang boleh dilihat dari internet. Kalau seluruh folder terbuka, siapa saja bisa mengunduh `.env.php` atau membaca kodemu.
### Pengaturan rahasia
```php
<?php
// .env.php
return [
    "mode" => "belajar",
    "alamat" => "http://localhost:8000",
    "db" => [
        "dsn" => "mysql:host=127.0.0.1;dbname=warung;charset=utf8mb4",
        "pengguna" => "warung_app",
        "sandi" => "sandi-kamu-sendiri",
    ],
    "rahasia_bayar" => "ganti-dengan-teks-acak-yang-panjang",
];
```
Isi `.gitignore`:
```text
/vendor/
/.env.php
/public/unggahan/
/catatan/
```
Buat juga `.env.contoh.php` dengan isi palsu. File ini masuk Git, supaya orang lain tahu apa saja yang harus diisi.
### Database dan penggunanya
```sql
CREATE DATABASE warung CHARACTER SET utf8mb4;
CREATE USER 'warung_app'@'localhost' IDENTIFIED BY 'sandi-kamu-sendiri';
GRANT ALL PRIVILEGES ON warung.* TO 'warung_app'@'localhost';
```
Pengguna ini hanya bisa menyentuh database `warung`. Jangan memakai `root` dari aplikasi.
### Menyalakan server belajar
```bash
php -S localhost:8000 -t public public/index.php
```
: -t public :: Folder yang dilayani.
: public/index.php :: File yang menerima **semua** alamat.

Untuk dibuka dari HP di Wi-Fi yang sama, ganti `localhost` dengan `0.0.0.0`, lalu buka alamat IP komputermu.

> Server ini hanya untuk belajar. Untuk umum, pakai Nginx atau Apache. Caranya ada di bab terakhir.
! Address already in use | Pintu 8000 sedang dipakai. | Server yang lama belum dimatikan. | Tekan `Ctrl+C` di terminal lama, atau pakai `localhost:8001`.
! could not find driver | PDO tidak punya penghubung MySQL. | `pdo_mysql` belum aktif. | Aktifkan di `php.ini`, lalu nyalakan ulang servernya.
?? fp-alat-server | isi | Menyalakan server | 20 | bash
Lengkapi supaya hanya folder `public` yang dilayani dan `index.php` menerima semua alamat.
```start
php -S localhost:8000 -t ___ public/___
```
```solve
php -S localhost:8000 -t public public/index.php
```
~ -t public public/index.php :: Folder dan pintu masuknya benar
* `-t` diikuti nama folder.
?? fp-alat-git | hapus | Rahasia di Git | 20 | bash
Hapus baris yang memasukkan rahasia ke riwayat Git.
```start
git add src public composer.json
git add .env.php
git commit -m "Kerangka awal"
```
```solve
git add src public composer.json
git commit -m "Kerangka awal"
```
!~ .env.php :: File rahasia tidak ditambahkan
~ git commit -m :: Commit tetap dibuat
* Yang sudah masuk riwayat Git sulit dihapus.
## fp-rancang | Merancang sebelum menulis | Cerita pengguna, alamat, dan tabel di selembar kertas. | 10 | mdn-metode,my-create,mdn-status
Satu jam merancang menghemat berhari-hari membongkar. Kamu hanya perlu tiga daftar.
### 1. Siapa ingin melakukan apa
```text
Pelanggan  melihat menu, mencari, mengisi keranjang, memesan, memantau pesanannya
Dapur      melihat antrean, mengubah status pesanan
Admin      mengelola menu, melihat laporan
```
Tulis juga yang **tidak** dibuat sekarang, misalnya kupon dan pengantaran. Daftar ini menjaga proyekmu tetap bisa selesai.
### 2. Alamat
```text
GET   /                       daftar menu, cari, dan halaman
GET   /menu/{slug}            satu menu
GET   /keranjang              isi keranjang
POST  /keranjang              tambah atau ubah jumlah
POST  /pesan                  membuat pesanan
GET   /pesanan/{kode}         memantau pesanan
GET   /daftar  POST /daftar   membuat akun
GET   /masuk   POST /masuk    masuk
POST  /keluar
GET   /dapur                  antrean         (dapur, admin)
POST  /dapur/{id}             ubah status     (dapur, admin)
GET   /admin/menu             kelola menu     (admin)
GET   /admin/laporan          penjualan       (admin)
GET   /potongan/menu          daftar saja, untuk pencarian langsung
GET   /api/menu               data JSON untuk aplikasi lain
POST  /webhook/bayar          kabar dari layanan pembayaran
```
`GET` hanya membaca. Semua yang mengubah data memakai `POST`. Aturan ini bukan soal rapi: browser dan mesin pencari boleh membuka `GET` kapan saja, jadi tautan `GET /hapus/7` bisa terbuka tanpa sengaja.
### 3. Tabel
```text
pengguna ──< pesanan ──< pesanan_item >── menu >── kategori
```
Tanda `──<` berarti satu ke banyak. Tiga keputusan penting:
: Harga disalin ke pesanan_item :: Kalau besok harga kopi naik, nota kemarin tidak boleh ikut berubah.
: Pesanan punya kode acak :: Alamat `/pesanan/K7Q2…` tidak bisa ditebak. `/pesanan/15` bisa.
: Menu tidak pernah dihapus :: Hanya disembunyikan, karena nota lama masih merujuk ke sana.
### Dari rancangan ke urutan kerja
Bangun satu jalur tipis yang tembus dari atas ke bawah lebih dulu: satu halaman yang membaca satu tabel. Setelah itu tersambung, tebalkan. Membuat semua tabel, lalu semua kelas, lalu semua halaman membuatmu baru tahu ada yang salah di hari terakhir.
?? fp-rancang-metode | tulis | GET atau POST? | 25 | javascript
Tulis `metode(tindakan)`. Hasilnya `"GET"` untuk `"lihat"` dan `"cari"`, dan `"POST"` untuk yang lain.
```solve
function metode(tindakan) {
  return ["lihat", "cari"].includes(tindakan) ? "GET" : "POST";
}
```
= ["lihat", "cari", "pesan", "hapus", "keluar"].map((x) => metode(x)) ==> ["GET","GET","POST","POST","POST"] :: Hanya yang membaca memakai GET
* Keluar juga mengubah keadaan, jadi POST.
