# Mengenal PHP
## php-apa | Apa itu PHP? | Bahasa yang bekerja di server, bukan di browser. | 7 | intro,versions,r86
**PHP** adalah bahasa pemrograman yang berjalan di server. Tugasnya menyusun halaman atau data, lalu mengirimkannya ke browser. WordPress, Laravel, dan banyak toko online dibuat dengan PHP.
### Bedanya dengan HTML dan JavaScript
: HTML dan CSS :: Isi dan tampilan. Dibaca browser.
: JavaScript :: Membuat halaman bereaksi. Biasanya berjalan di browser pengunjung.
: PHP :: Mengambil data, memeriksa kata sandi, menyimpan pesanan. Berjalan di server, jadi kodenya tidak pernah terlihat pengunjung.
### Perjalanan satu halaman
1. Kamu membuka `kedai.id/menu.php`.
2. Browser mengirim **permintaan** (request) ke server.
3. Server menjalankan `menu.php`. Kodenya bisa membaca database atau berkas.
4. PHP menghasilkan teks, biasanya HTML.
5. Server mengirim **jawaban** (response), dan browser menggambarnya.
Di bawah ini isi berkas di server, lalu keluaran yang diterima browser:
```php
<h1>Menu hari ini</h1>
<p>Kopi: Rp<?= number_format(9000 * 2, 0, ",", ".") ?></p>
```
```out
<h1>Menu hari ini</h1>
<p>Kopi: Rp18.000</p>
```
Bagian `<?= … ?>` sudah hilang dan diganti hasilnya. Coba pilih "Lihat sumber halaman" di situs PHP mana pun, kode PHP-nya tidak akan ada.
### Setiap permintaan mulai dari nol
Setelah jawaban terkirim, semua variabel PHP dibuang. Kalau halaman dibuka lagi, kodenya berjalan dari baris pertama. Karena itu, data yang harus bertahan disimpan di berkas, sesi, atau database. Kamu akan mempelajari ketiganya.
### Versi yang dipakai
- **8.6** adalah versi terbaru, rilis 19 November 2026.
- **8.5** dan **8.4** masih banyak dipakai. Dukungan aktif 8.4 berakhir 31 Desember 2026, lalu hanya menerima perbaikan keamanan.
- **8.2** berhenti didukung 31 Desember 2026. Jangan dipakai untuk proyek baru.
- PHP 5 dan 7 sudah lama tidak didukung. Banyak tutorial lama masih memakainya, jadi periksa tahun tulisannya.
Materi ini memakai PHP 8.4 ke atas. Fitur yang butuh 8.5 atau 8.6 selalu diberi keterangan.
> Aplikasi ini tidak bisa menjalankan PHP. Semua keluaran contoh diambil dari PHP 8.5 sungguhan, dan latihannya memeriksa tulisan kodemu. Untuk hasil terbaik, jalankan juga di perangkatmu. Caranya ada di materi berikutnya.
! Kode PHP terlihat di halaman | Berkasnya dikirim apa adanya, tanpa dijalankan. | Berkas dibuka langsung dari folder, atau namanya berakhiran `.html`. | Pakai akhiran `.php` dan buka lewat server, misalnya `http://localhost:8000`.
?? php-apa-tampil | isi | Menampilkan hasil PHP | 15
Lengkapi kode supaya hasil `5 + 3` tampil di dalam paragraf. Pakai tanda singkat untuk menampilkan.
```start
<p>Hasil: <___ 5 + 3 ?></p>
```
```solve
<p>Hasil: <?= 5 + 3 ?></p>
```
~ <?= 5 + 3 ?> :: Hasil hitungan ditampilkan
* Tandanya terdiri dari tanda tanya dan sama dengan.
## php-pasang | Memasang PHP | Di HP Android, Windows, dan Linux. | 9 | install,server,ini,composer
Kamu hanya butuh dua hal: PHP dan editor teks. Database menyusul nanti.
### Di HP Android
1. Pasang **Termux** dari F-Droid. Versi di Play Store punya batasan.
2. Buka Termux, lalu jalankan perintah ini satu per satu.
```bash
pkg update
pkg install php
php --version
```
3. Buat folder dan masuk ke dalamnya.
```bash
mkdir belajar
cd belajar
nano index.php
```
`nano` adalah editor di dalam terminal. Simpan dengan Ctrl+O lalu Enter, keluar dengan Ctrl+X. Kamu juga bisa memakai editor seperti Acode.
### Di Windows
1. Buka halaman unduhan di `windows.php.net`, lalu ambil berkas ZIP **Non Thread Safe x64**.
2. Ekstrak ke `C:\php`.
3. Tambahkan `C:\php` ke **Path** lewat pengaturan Environment Variables.
4. Buka terminal baru dan jalankan `php --version`.
Kalau ingin yang langsung lengkap dengan MySQL, pakai **Laragon** atau **XAMPP**.
### Di Linux
```bash
sudo apt install php-cli php-mbstring php-sqlite3 php-curl
php --version
```
Versi dari paket bawaan bisa lebih tua. Kalau di bawah 8.4, sebagian contoh di sini tidak jalan.
### Menjalankan berkas
Isi `index.php` dengan ini:
```php
<?php

echo "PHP jalan!\n";
```
```out
PHP jalan!
```
Ada dua cara menjalankannya:
: php index.php :: Hasilnya langsung tampil di terminal. Cocok untuk belajar dasar bahasa.
: php -S localhost:8000 :: Menyalakan server kecil. Buka `http://localhost:8000` di browser. Tekan Ctrl+C untuk mematikan.
> Server bawaan hanya untuk belajar di perangkatmu. Untuk situs sungguhan, PHP dijalankan lewat Nginx, Apache, atau FrankenPHP.
### Mengatur pesan kesalahan
Pengaturan PHP ada di `php.ini`. Jalankan `php --ini` untuk tahu letaknya. Saat belajar, aktifkan ini:
```text
error_reporting = E_ALL
display_errors = On
```
Tanpa ini, halaman yang gagal bisa tampil kosong tanpa penjelasan.
### Perintah yang berguna
: php -l berkas.php :: Memeriksa penulisan tanpa menjalankan.
: php -r "echo 5*3;" :: Menjalankan satu baris.
: php -a :: Mode coba-coba, ketik kode dan langsung lihat hasilnya.
: php -m :: Daftar ekstensi yang terpasang.
! php: command not found | Terminal tidak menemukan PHP. | PHP belum terpasang, atau foldernya belum masuk Path. | Periksa Path, lalu buka terminal **baru**.
! Failed to listen on localhost:8000 | Port 8000 sedang dipakai. | Server lama masih menyala. | Matikan yang lama, atau pakai port lain seperti `8001`.
! 404 Not Found di browser | Server tidak menemukan berkasnya. | Server dijalankan dari folder yang salah. | Masuk ke folder berisi `index.php`, lalu nyalakan lagi.
?? php-pasang-server | tulis | Menyalakan server | 15 | bash
Tulis perintah untuk menyalakan server bawaan PHP di `localhost` port `8000`.
```solve
php -S localhost:8000
```
~ php -S localhost:8000 :: Server menyala di port 8000
* Pilihannya memakai huruf S besar.
## php-tulis | Menulis kode PHP | Tanda pembuka, titik koma, komentar, dan echo. | 8 | tags,echo,comments
Kode PHP selalu berada setelah `<?php`. Di luar tanda itu, semuanya dianggap teks biasa.
```php
<?php

// Menampilkan satu kalimat
echo "Selamat datang di Kedai Sabrina\n";

/*
  Komentar panjang.
  Bisa beberapa baris.
*/
echo "Buka ", 8, " sampai ", 21, "\n";
```
```out
Selamat datang di Kedai Sabrina
Buka 8 sampai 21
```
: <?php :: Mulai kode PHP. Harus ada spasi atau baris baru setelahnya.
: echo :: Menampilkan. Beberapa nilai boleh dipisah koma.
: ; :: Akhir perintah. Wajib.
: // … :: Komentar satu baris. Tidak dijalankan.
: /* … */ :: Komentar beberapa baris.
: \n :: Baris baru, hanya berlaku di dalam kutip dua.
### Baris baru di browser
Di terminal, `\n` membuat baris baru. Di browser tidak, karena HTML menganggapnya spasi. Pakai elemen seperti `<p>` atau `<br>`.
```php
<?php

echo "<p>Baris satu</p>\n";
echo "<p>Baris dua</p>\n";
```
```out
<p>Baris satu</p>
<p>Baris dua</p>
```
### Menutup dengan ?>
Kalau berkas hanya berisi PHP, **jangan** tulis `?>` di akhir. Spasi atau baris kosong setelahnya ikut terkirim, dan bisa merusak pengalihan halaman atau berkas unduhan.
Tanda penutup hanya dipakai saat kembali ke HTML:
```php
<?php $buka = true; ?>
<h1>Kedai Sabrina</h1>
<?php if ($buka): ?>
  <p>Kami buka.</p>
<?php endif; ?>
```
```out
<h1>Kedai Sabrina</h1>
  <p>Kami buka.</p>
```
Bentuk `if (…):` dan `endif;` dibuat untuk keadaan ini. Lebih mudah dibaca daripada kurung kurawal di sela HTML.
### Huruf besar dan kecil
Nama variabel membedakan huruf besar dan kecil. `$nama` dan `$Nama` adalah dua hal berbeda. Nama fungsi dan perintah tidak membedakan, tetapi biasakan huruf kecil.
```banding php
<?php
Echo "Halo"
ECHO "Sabrina";
---
<?php
echo "Halo";
echo "Sabrina";
---
Baris pertama yang salah tidak punya titik koma, jadi PHP berhenti sebelum menjalankan apa pun.
```
! syntax error, unexpected token "echo", expecting "," or ";" | PHP bertemu `echo` padahal perintah sebelumnya belum selesai. | Titik koma kurang di baris **sebelum** yang disebut. | Lihat satu baris ke atas.
?? php-tulis-perbaiki | perbaiki | Titik koma yang hilang | 15
Program ini gagal dijalankan. Perbaiki.
```start
<?php

echo "Kopi susu"
echo "Teh melati";
```
```solve
<?php

echo "Kopi susu";
echo "Teh melati";
```
~ echo "Kopi susu"; :: Perintah pertama diakhiri titik koma
~ echo "Teh melati"; :: Perintah kedua tetap ada
* Lihat akhir setiap perintah.
?? php-tulis-html | tulis | Paragraf dari PHP | 15
Pakai `echo` untuk menampilkan `<p>Halo dari PHP</p>`.
```solve
<?php

echo "<p>Halo dari PHP</p>";
```
~ <p>Halo dari PHP</p> :: Paragrafnya lengkap
~ echo :: Ditampilkan dengan echo
* Seluruh tag ditulis di dalam tanda kutip.
## php-baca-galat | Membaca pesan kesalahan | Menemukan baris yang salah tanpa menebak. | 8 | errors,vardump
Pesan kesalahan PHP selalu punya tiga bagian: jenis, isi, dan letaknya.
```text
PHP Warning:  Undefined variable $harga in /belajar/index.php on line 5
```
: Warning :: Jenisnya. Menentukan apakah program berhenti.
: Undefined variable $harga :: Yang salah.
: index.php on line 5 :: Berkas dan baris. Mulai mencari dari sini.
### Jenis kesalahan
: Parse error :: Penulisannya salah. Tidak ada satu baris pun yang dijalankan.
: Fatal error :: Program berhenti di baris itu, misalnya memanggil fungsi yang tidak ada.
: Warning :: Ada masalah, tetapi program lanjut. Hasilnya sering keliru.
: Deprecated :: Masih jalan, tetapi akan dihapus di versi berikutnya.
> Jangan abaikan Warning. Program yang lanjut dengan nilai kosong bisa menyimpan data yang salah.
### Melihat isi variabel
`var_dump` menampilkan nilai **beserta jenisnya**. Ini alat pertama saat hasil tidak sesuai harapan.
```php
<?php

$harga = "18000";
$jumlah = 2;

var_dump($harga);
var_dump($harga * $jumlah);
var_dump(["nama" => "Kopi", "stok" => null]);
```
```out
string(5) "18000"
int(36000)
array(2) {
  ["nama"]=>
  string(4) "Kopi"
  ["stok"]=>
  NULL
}
```
Dari sini terlihat `$harga` ternyata teks, bukan angka. `echo` tidak akan menunjukkan perbedaan itu.
### Cara mencari kesalahan
1. Baca pesan **pertama**. Pesan berikutnya sering hanya akibatnya.
2. Buka baris yang disebut, lalu periksa juga satu baris di atasnya.
3. Pasang `var_dump($x); exit;` sebelum baris itu. `exit` menghentikan program supaya hasilnya tidak tertumpuk.
4. Hapus lagi setelah ketemu.
### Di situs sungguhan
Pesan kesalahan bisa membocorkan letak berkas dan isi query. Di server, matikan tampilannya dan simpan ke catatan:
```text
display_errors = Off
log_errors = On
```
! Halaman putih kosong | Ada kesalahan, tetapi pesannya disembunyikan. | `display_errors` mati. | Aktifkan di `php.ini`, atau baca catatan kesalahan server.
! Call to undefined function mb_strlen() | Fungsinya ada di ekstensi yang belum terpasang. | Ekstensi `mbstring` tidak aktif. | Pasang ekstensinya, lalu periksa dengan `php -m`.
?? php-baca-galat-lihat | tulis | Melihat jenis nilai | 15
Buat `$stok` berisi teks `"5"`, lalu tampilkan nilai dan jenisnya.
```solve
<?php

$stok = "5";
var_dump($stok);
```
~ $stok = "5"; :: Isinya teks
~ var_dump( $stok ) :: Nilai dan jenisnya ditampilkan
* `echo` tidak menunjukkan jenis.
