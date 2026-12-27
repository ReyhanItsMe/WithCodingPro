# # Persiapan

## lv-dasar | Laravel dari nol | Membuat proyek, melihat folder, dan memahami alur satu permintaan. | 12 | lv-install

**Laravel** adalah kerangka kerja PHP. Rute, akses database, validasi, login, dan perlindungan keamanan sudah tersedia, jadi kamu bisa langsung mengerjakan bagian yang khas dari aplikasimu.
Materi ini memakai **Laravel 13**, versi yang berlaku sejak Maret 2026, dan membutuhkan PHP 8.3 ke atas.
> Kamu perlu dasar PHP, termasuk kelas dan array, serta sedikit SQL. Tanpa itu, banyak bagian Laravel sulit dipahami.

### Membuat proyek

Pasang PHP, Composer, Node.js, dan perintah `laravel` mengikuti halaman instalasi resmi. Lalu:
```bash
laravel new kedai
cd kedai
npm install && npm run build
composer run dev
```
Buka `http://localhost:8000`. `composer run dev` menjalankan server PHP, antrean, dan Vite sekaligus.
Untuk belajar, pakai SQLite supaya tidak perlu memasang database. Nanti bisa diganti ke MySQL lewat file `.env`.

### Folder yang paling sering dibuka

: routes/web.php :: Daftar alamat halaman.
: app/Http/Controllers :: Kode yang menjawab setiap alamat.
: app/Models :: Satu kelas untuk satu tabel.
: database/migrations :: Riwayat perubahan tabel.
: resources/views :: Halaman HTML dengan Blade.
: .env :: Pengaturan dan rahasia. Tidak masuk Git.

### Perjalanan satu permintaan

1. Browser membuka `/menu`.
2. **Rute** mencari siapa yang menjawab alamat itu.
3. **Controller** meminta data dan memutuskan jawabannya.
4. **Model** berbicara dengan database.
5. **View** mengubah data menjadi HTML.
Pembagian ini disebut **MVC**: Model, View, Controller.

?? lv-dasar-sapa | tulis | Rute halo pertama | 20
Buat rute GET `/halo` yang menjawab tulisan sapaan tanpa parameter.
```solve
<?php

Route::get('/halo', function () {
    return 'Halo, selamat datang!';
});
```
~ Route::get( '/halo' , function () :: Rute halo dibuat
~ return 'Halo, selamat datang!'; :: Jawabannya tulisan sapaan
* Rute tanpa `{ }` tidak butuh parameter fungsi.

?? lv-dasar-env | isi | Database untuk belajar | 15
Lengkapi berkas `.env` supaya Laravel memakai SQLite.
```start
APP_NAME=Kedai
DB_CONNECTION=___
APP_DEBUG=true
```
```solve
APP_NAME=Kedai
DB_CONNECTION=sqlite
APP_DEBUG=true
```
~ DB_CONNECTION=sqlite :: Databasenya SQLite
* Untuk belajar cukup satu baris ini, tanpa memasang server database.

## lv-konfigurasi | .env dan config | Mengatur nama aplikasi, mode debug, dan database lewat .env. | 10 | lv-env

Berkas `.env` berisi pengaturan yang berbeda di setiap mesin: nama aplikasi, mode debug, dan penghubung database. Nilai di sini dibaca Laravel saat aplikasi berjalan.

```text
APP_NAME=Kedai
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000
DB_CONNECTION=sqlite
```

: APP_NAME :: Nama aplikasi yang tampil di judul dan email.
: APP_ENV :: `local` untuk belajar, `production` untuk tayang.
: APP_DEBUG :: `true` hanya untuk pengembangan, karena pesan galatnya membocorkan isi server.
: APP_KEY :: Kunci enkripsi aplikasi. Dibuat sekali dengan `php artisan key:generate`.
: DB_CONNECTION :: Penggerak database. SQLite dulu untuk belajar, nanti bisa diganti `mysql`.

### Membaca pengaturan di kode

Berkas `config/app.php` membaca `.env` lewat `env('APP_NAME')`, lalu kode kita membaca hasilnya lewat `config()`:

```php
<?php
$nama = config('app.name');
$debug = config('app.debug');
```

> `.env` berisi rahasia, jadi tidak masuk Git. Untuk contoh, salin isinya ke `.env.example` tanpa nilai aslinya.
> Setelah menjalankan `php artisan config:cache` untuk tayang, mengubah `.env` tidak langsung berpengaruh. Jalankan `php artisan config:clear` dulu.

! No application encryption key has been specified | Kunci aplikasinya belum dibuat. | `.env` disalin dari contoh. | Jalankan `php artisan key:generate`.

?? lv-konfigurasi-baca | isi | Baca nama aplikasi | 20
Lengkapi supaya nama aplikasi dibaca dari config.
```start
<?php
$nama = config('___');
```
```solve
<?php
$nama = config('app.name');
```
~ config( 'app.name' ) :: Nama aplikasi dibaca dari config
* Berkasnya `config/app.php`, kuncinya `name`.

?? lv-konfigurasi-kunci | ganti | Jangan tulis kunci di kode | 25
Kunci aplikasi tidak boleh ditulis langsung. Ganti supaya dibaca dari `.env`.
```start
<?php
$kunci = 'kunci-rahasia-kedai';
```
```solve
<?php
$kunci = env('APP_KEY');
```
~ env( 'APP_KEY' ) :: Kunci dibaca dari .env
!~ kunci-rahasia-kedai :: Kunci lama tidak lagi tertulis di kode
* Pembaca `.env` adalah `env()`.
