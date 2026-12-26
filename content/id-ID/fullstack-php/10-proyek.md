# Proyek dan rangkuman
## fp-proyek | Proyek: Warung yang utuh | Menyatukan semua materi, lalu memeriksanya seperti pengguna. | 25 | php-server,owasp-php,mdn-pe
Kalau kamu mengikuti setiap materi, seluruh filenya sudah ada. Sekarang jalankan semuanya bersama dan pastikan setiap bagian bekerja.
### File yang seharusnya ada
```text
bin/        benih  buat-admin  bayar-coba  migrasi  periksa
migrasi/    001_menu  002_pengguna  003_percobaan  004_atur_ulang
            005_pesanan  006_bayar  007_indeks
public/     index.php  gaya.css  app.js  js/{api,kirim,cari,segar}.js
rute/       admin  admin-gambar  akun  api  dapur  keranjang  kunci
            laporan  lupa  menu  pesan  potongan  sehat  webhook
src/        Aplikasi  Batas  Catatan  Csrf  Migrasi  Periksa
            PeriksaServer  Sesi  Tampilan  Wadah  bantu  rakit
src/Http/   Etag  Galat  Jawaban  Pengaman  Permintaan  Rute
src/Akun/   Akun  AturUlang  Jaga  Pengguna  Peran  TokoPengguna
src/Menu/   Gambar  KelolaMenu  Menu  TokoMenu
src/Pesanan/  Baris  KabarBayar  Keranjang  Laporan  Status
              TokoPesanan  UbahStatus
src/Surat/  Surat  SuratCatatan  SuratSmtp
tampilan/   admin-menu  admin-menu-isi  bingkai  daftar  daftar-akun
            dapur  dapur-isi  galat  katalog  keranjang  kolom  laporan
            lupa  masuk  pesanan  pesanan-isi  satu  tambah
tes/        AlurPesanTest  Kasus  PeriksaTest  StatusTest
```
### Menyalakannya
```bash
composer install
php bin/migrasi.php --benih
php bin/buat-admin.php "Ibu" ibu@contoh.id
vendor/bin/phpunit
php -S localhost:8000 -t public public/index.php
```
Catat kata sandi yang ditampilkan perintah ketiga.
### Berperan sebagai pelanggan
1. Buka `http://localhost:8000`. Ketik "goreng" di pencarian. Dua menu tersisa tanpa memuat ulang.
2. Ketuk **Tambah** dua kali. Angka di sebelah Keranjang menjadi 2.
3. Buka keranjang, isi nama dan meja 7, lalu pesan.
4. Biarkan halaman notanya terbuka.
### Berperan sebagai dapur
1. Buka jendela penyamaran, lalu masuk sebagai Ibu.
2. Buka **Dapur**. Pesanan meja 7 ada di sana.
3. Ketuk **Sudah bayar**, lalu **Mulai masak**.
4. Lihat jendela pertama. Dalam lima detik, notanya berubah sendiri menjadi "Sedang dimasak".
### Berperan sebagai orang iseng
Setiap baris ini harus gagal dengan tenang:
: Tanpa JavaScript :: Matikan JavaScript di browser. Memesan harus tetap bisa.
: Memesan dua kali :: Tekan kembali setelah memesan, lalu kirim lagi. Yang terbuka nota yang sama.
: Melompati hak :: Buka `/admin/menu` sebagai pelanggan. Jawabannya 403.
: Menebak nota :: Ubah satu huruf di alamat nota. Jawabannya 404.
: Menyisipkan HTML :: Beri nama pemesan `<b>Sabrina</b>`. Yang tampil tulisannya, bukan huruf tebal.
: Isian aneh :: Buka `/?cari[]=x&halaman=-9`. Halamannya tetap tampil.
### Kalau macet
Ikuti lima lapisan di materi **Mencari letak kesalahan**. Bandingkan juga filenya satu per satu dengan daftar di atas. Penyebab tersering adalah file yang terlewat dan `composer dump-autoload` yang belum dijalankan.
### Mengembangkannya
Pilih satu, lalu kerjakan seperti fitur sungguhan: rancang, buat migrasi, tulis, uji, tayangkan.
1. **Riwayat pesanan** untuk pelanggan yang punya akun. Ingat syarat `pengguna_id`.
2. **Catatan per item**, misalnya "tanpa gula". Batasi panjangnya.
3. **Kode QR per meja** yang membuka `/?meja=7` dan mengisi nomor mejanya.
4. **Kupon** dengan batas pemakaian. Pikirkan dua orang yang memakai kupon terakhir bersamaan.
5. **Unduh laporan** sebagai CSV.
### Setelah ini
Kamu sudah membuat router, wadah, template, migrasi, dan penjaga sendiri. Di Laravel, semuanya ada dengan nama Route, Service Container, Blade, Migration, dan Middleware. Kamu tinggal mengenali yang sudah kamu pahami.
! Class "PHPUnit\Framework\TestCase" not found | Paket pengujian belum terpasang. | Dijalankan setelah `composer install --no-dev`. | Jalankan `composer install` lagi di komputermu.
?? fp-proyek-riwayat | tulis | Riwayat milik sendiri | 35
Isi `$q` dengan perintah yang disiapkan: ambil `kode, total, status` dari `pesanan` dengan `pengguna_id = ?`, diurutkan `id DESC`, paling banyak 20. Lalu jalankan dengan `$u->id`.
```solve
<?php

$q = $db->prepare("SELECT kode, total, status FROM pesanan WHERE pengguna_id = ? ORDER BY id DESC LIMIT 20");
$q->execute([$u->id]);
```
~ $q = $db->prepare( "SELECT kode, total, status FROM pesanan WHERE pengguna_id = ? :: Hanya pesanan milik sendiri
~ ORDER BY id DESC LIMIT 20" ); :: Yang terbaru di depan
~ $q->execute( [ $u->id ] ); :: Id pengguna dikirim terpisah
* Urutannya WHERE, ORDER BY, lalu LIMIT.
?? fp-proyek-urut | tulis | Kupon terakhir | 35 | sql
Kurangi `sisa` satu untuk kupon dengan `id = 1`, **hanya kalau** sisanya masih lebih dari nol. Cukup satu perintah `UPDATE` pada tabel `kupon`.
```solve
UPDATE kupon SET sisa = sisa - 1 WHERE id = 1 AND sisa > 0;
```
~ UPDATE kupon SET sisa = sisa - 1 WHERE id = 1 AND sisa > 0 :: Syarat dan perubahannya terjadi dalam satu langkah
* Tambahkan syarat sisanya di `WHERE`.
