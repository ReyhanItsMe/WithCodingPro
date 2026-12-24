# Menayangkan
## fp-siap | Daftar periksa sebelum tayang | Satu perintah yang memeriksa semuanya. | 9 | php-configuration,owasp-php,composer-cli
Kebanyakan kebocoran bukan karena peretas yang hebat, melainkan karena mode belajar yang terbawa ke server. Periksa dengan program, bukan ingatan:
```php
<?php
// src/PeriksaServer.php
declare(strict_types=1);

namespace Warung;

final class PeriksaServer
{
    /**
     * @return list<string> yang masih harus dibereskan
     */
    public static function masalah(array $atur, string $akar): array
    {
        $cek = [
            "PHP harus 8.4 atau lebih baru" => PHP_VERSION_ID >= 80400,
            "mode masih belajar" => $atur["mode"] === "tayang",
            "alamat harus https://" => str_starts_with($atur["alamat"], "https://"),
            "rahasia_bayar terlalu pendek" => strlen($atur["rahasia_bayar"]) >= 32,
            "jangan memakai pengguna root" => $atur["db"]["pengguna"] !== "root",
            "smtp belum diisi" => isset($atur["smtp"]),
            "folder unggahan tidak bisa ditulis" => is_writable("$akar/public/unggahan"),
            "folder catatan tidak bisa ditulis" => is_writable("$akar/catatan"),
        ];
        foreach (["pdo_mysql", "mbstring", "gd"] as $e) $cek["ekstensi $e belum aktif"] = extension_loaded($e);
        return array_keys(array_filter($cek, fn (bool $beres) => !$beres));
    }
}
```
```php
<?php
// bin/periksa.php
declare(strict_types=1);

require __DIR__ . "/../vendor/autoload.php";
$masalah = Warung\PeriksaServer::masalah(require __DIR__ . "/../.env.php", dirname(__DIR__));
echo $masalah ? "Belum siap:\n- " . implode("\n- ", $masalah) . "\n" : "Siap tayang\n";
exit($masalah ? 1 : 0);
```
```php
<?php
$atur = ["mode" => "belajar", "alamat" => "http://localhost:8000", "rahasia_bayar" => "x", "db" => ["pengguna" => "root"], "smtp" => []];
@mkdir("/tmp/akar/public/unggahan", recursive: true);
foreach (Warung\PeriksaServer::masalah($atur, "/tmp/akar") as $m) echo "- $m\n";
```
```out
- mode masih belajar
- alamat harus https://
- rahasia_bayar terlalu pendek
- jangan memakai pengguna root
- folder catatan tidak bisa ditulis
```
Kode keluar `1` membuat proses penayangan otomatis berhenti sebelum terlambat.
### Memasang paket untuk server
```bash
composer install --no-dev --optimize-autoloader
composer audit
```
: --no-dev :: PHPUnit dan alat belajar tidak ikut ke server.
: --optimize-autoloader :: Daftar kelas dibuat di awal, jadi lebih cepat dicari.
: audit :: Memeriksa apakah paketmu punya celah yang sudah diketahui.
### Membuat rahasia
```bash
php -r 'echo bin2hex(random_bytes(32)), "\n";'
```
Pakai rahasia yang berbeda untuk komputer belajar dan server.
### Yang diperiksa dengan mata
- Buka alamat yang salah. Yang muncul halaman galatmu, bukan pesan PHP.
- Buka `/.env.php`, `/composer.json`, dan `/.git/config`. Semuanya harus 404.
- Lakukan satu pemesanan penuh dari HP, memakai data seluler.
?? fp-siap-paket | isi | Paket untuk server | 25 | bash
Lengkapi supaya alat pengujian tidak ikut terpasang di server.
```start
composer install --___ --optimize-autoloader
```
```solve
composer install --no-dev --optimize-autoloader
```
~ composer install --no-dev --optimize-autoloader :: Hanya paket yang diperlukan
* Lawan dari `--dev`.
## fp-hosting | Hosting bersama | Cara termurah, lengkap dengan .htaccess. | 10 | apache-rewrite,apache-htaccess,php-configuration
Hosting bersama dengan cPanel adalah tempat paling murah untuk PHP. Kamu tidak mengurus servernya, tetapi pilihannya terbatas.
### Yang harus dipastikan sebelum membeli
- PHP 8.4 atau lebih baru bisa dipilih.
- Ada SSH, atau paling tidak Terminal di cPanel.
- Folder akar situs bisa diubah.
- HTTPS gratis dan otomatis.
### Letak folder
Unggah proyekmu **di luar** `public_html`, lalu arahkan akar situs ke folder `public`:
```text
/home/kamu/
├── warung/
│   ├── .env.php
│   ├── src/
│   └── public/      ← akar situs diarahkan ke sini
└── public_html/
```
Di cPanel, pengaturannya ada di **Domains**, kolom *Document Root*.
### Kalau akarnya tidak bisa diubah
Salin isi `public` ke `public_html`, lalu ubah dua baris di `index.php` di sana:
```php
require __DIR__ . "/../warung/vendor/autoload.php";
$atur = require __DIR__ . "/../warung/.env.php";
```
Folder unggahan juga harus ikut dipindah, jadi sesuaikan alamatnya di `rute/admin-gambar.php`. Jangan pernah menaruh seluruh proyek di `public_html`.
### Semua alamat ke index.php
Apache membaca file `.htaccess` di folder `public`:
```ini
Options -Indexes -MultiViews
RewriteEngine On

RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^ index.php [L]
```
Baris terakhir berarti: kalau yang diminta bukan file yang ada, serahkan ke `index.php`.

Tambahkan juga `.htaccess` di `public/unggahan`, supaya file di sana tidak pernah dijalankan sebagai program:
```ini
RemoveHandler .php .phtml .phar
<FilesMatch "\.(php|phtml|phar)$">
  Require all denied
</FilesMatch>
```
### Database
Buat database dan penggunanya di menu **MySQL Databases**. Namanya biasanya mendapat awalan nama akunmu. Lalu jalankan migrasi lewat SSH:
```bash
cd ~/warung
php bin/migrasi.php
php bin/buat-admin.php "Ibu" ibu@contoh.id
```
### Kapan pindah?
Saat butuh proses yang terus berjalan, versi PHP tertentu, atau pengunjungnya ramai. Hosting bersama membagi satu mesin dengan ratusan situs lain.
! 404 untuk semua halaman selain beranda | Alamatnya tidak sampai ke `index.php`. | `.htaccess` tidak ikut terunggah, karena file berawalan titik sering tersembunyi. | Tampilkan file tersembunyi, lalu unggah.
! 500 tanpa pesan | Isi `.htaccess` memakai perintah yang tidak diizinkan. | Hosting membatasi `Options`. | Hapus baris `Options`, lalu coba lagi.
?? fp-hosting-aturan | isi | Mengarahkan alamat | 25 | ini
Lengkapi supaya alamat yang bukan file diserahkan ke `index.php`.
```start
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-___
RewriteRule ^ ___ [L]
```
```solve
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^ index.php [L]
```
~ RewriteCond %{REQUEST_FILENAME} !-f :: File yang ada dilayani apa adanya
~ RewriteRule ^ index.php [L] :: Sisanya masuk ke satu pintu
* `-f` berarti "adalah file".
## fp-vps | Server sendiri dengan Nginx | Nginx, PHP-FPM, dan HTTPS di Ubuntu. | 13 | nginx-php,php-fpm,certbot
Dengan VPS kamu memegang semuanya, termasuk tanggung jawab memperbaruinya.
```bash
sudo apt update
sudo apt install nginx mysql-server php-fpm php-mysql php-mbstring php-gd php-curl composer git
sudo ufw allow OpenSSH
sudo ufw allow "Nginx Full"
sudo ufw enable
```
MySQL tidak dibuka ke internet. Hanya PHP di mesin yang sama yang memakainya.
### Siapa melakukan apa
: Nginx :: Menerima pengunjung, mengurus HTTPS, dan mengirim file biasa.
: PHP-FPM :: Sekumpulan proses PHP yang siap menjalankan `index.php`.
### Pengaturan situs
```nginx
server {
    listen 80;
    server_name warung.contoh.id;
    root /var/www/warung/kini/public;
    client_max_body_size 9M;

    location / {
        try_files $uri /index.php$is_args$args;
    }

    location = /index.php {
        include fastcgi_params;
        fastcgi_pass unix:/run/php/php8.5-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        fastcgi_param DOCUMENT_ROOT $realpath_root;
    }

    location ~ \.php$ { return 404; }
    location ~ /\. { return 404; }

    location = /gaya.css { add_header Cache-Control "public, max-age=31536000, immutable"; }
    location /js/ { add_header Cache-Control "public, max-age=300"; }
    location /unggahan/ { add_header Cache-Control "public, max-age=31536000, immutable"; }
}
```
Simpan di `/etc/nginx/sites-available/warung`. Sesuaikan versi PHP-nya dengan isi folder `/run/php`.
1. `try_files` mencari filenya dulu. Kalau tidak ada, permintaannya diserahkan ke `index.php`.
2. Hanya `index.php` yang boleh dijalankan. File `.php` lain dijawab 404, termasuk yang entah bagaimana masuk ke folder unggahan.
3. `$realpath_root` diperlukan untuk cara menayangkan di materi berikutnya.
```bash
sudo ln -s /etc/nginx/sites-available/warung /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```
`nginx -t` memeriksa penulisannya lebih dulu. Kalau salah, situsmu yang lama tetap berjalan.
### HTTPS
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d warung.contoh.id
```
Certbot mengisi pengaturannya dan memperpanjang sertifikatnya sendiri. Setelah itu, ubah `alamat` di `.env.php` menjadi `https://`.
### Hak akses file
```bash
sudo chown -R deploy:www-data /var/www/warung
sudo chmod 640 /var/www/warung/bersama/.env.php
sudo chmod 2775 /var/www/warung/bersama/{unggahan,catatan}
```
PHP berjalan sebagai `www-data`. Ia boleh membaca semuanya, tetapi hanya menulis ke dua folder.
### Berapa proses PHP?
Setiap proses memakai sekitar 30 sampai 60 MB. Untuk server 1 GB yang juga menjalankan MySQL, mulai dari `pm.max_children = 8`. Kalau terlalu besar, memorinya habis dan semuanya ikut lambat.
! 502 Bad Gateway | Nginx tidak bisa mencapai PHP-FPM. | Nama soketnya salah, atau layanannya mati. | Lihat isi `/run/php`, lalu `sudo systemctl status php8.5-fpm`.
! File not found. | PHP-FPM tidak menemukan `index.php`. | `root` salah, atau `www-data` tidak boleh membaca foldernya. | Periksa letak dan hak aksesnya.
?? fp-vps-coba | isi | Mencari file dulu | 30 | nginx
Lengkapi supaya file yang ada dikirim langsung, dan sisanya ditangani `index.php`.
```start
location / {
    ___ $uri /___$is_args$args;
}
```
```solve
location / {
    try_files $uri /index.php$is_args$args;
}
```
~ try_files $uri /index.php$is_args$args; :: File dicoba lebih dulu, lalu index.php
* Perintahnya berarti "coba file-file ini".
## fp-deploy | Penayangan otomatis | Diuji, dikirim, dan bisa dibatalkan dalam hitungan detik. | 12 | gha-php,gha-secrets,gha-services
Mengunggah file satu per satu membuat situs setengah lama setengah baru. Cara yang lebih baik: siapkan versi baru di folder terpisah, lalu tukar sekaligus.
```text
/var/www/warung/
├── rilis/
│   ├── 20261224-0910/
│   └── 20261224-1405/
├── kini -> rilis/20261224-1405
└── bersama/
    ├── .env.php
    ├── unggahan/
    └── catatan/
```
`kini` adalah tautan. Menukarnya terjadi seketika, dan mengembalikannya sama cepatnya.
### Di server
Simpan sebagai `/var/www/warung/tayangkan.sh`:
```bash
#!/usr/bin/env bash
set -euo pipefail
cd /var/www/warung
baru="rilis/$1"

ln -s ../../bersama/.env.php "$baru/.env.php"
ln -s ../../../bersama/unggahan "$baru/public/unggahan"
ln -s ../../bersama/catatan "$baru/catatan"

php "$baru/bin/periksa.php"
php "$baru/bin/migrasi.php"

ln -sfn "$baru" kini.baru && mv -T kini.baru kini
sudo systemctl reload php8.5-fpm

ls -1d rilis/* | head -n -5 | xargs -r rm -rf
```
1. `set -e` menghentikan semuanya begitu satu langkah gagal. Situs lama tidak tersentuh.
2. Migrasi berjalan **sebelum** ditukar, jadi migrasinya harus cocok dengan kode lama juga. Tambah kolom dulu, hapus kolom di rilis berikutnya.
3. `mv -T` menukar tautannya dalam satu langkah.
4. PHP-FPM dimuat ulang supaya OPcache membaca kode baru.
5. Lima rilis terakhir disimpan untuk berjaga-jaga.

Izinkan pengguna `deploy` menjalankan satu perintah itu saja lewat `sudo visudo`:
```text
deploy ALL=(root) NOPASSWD: /usr/bin/systemctl reload php8.5-fpm
```
### Di GitHub
```yaml
name: Tayang
on:
  push:
    branches: [main]
permissions:
  contents: read
concurrency: tayang
jobs:
  tayang:
    runs-on: ubuntu-latest
    services:
      mysql:
        image: mysql:8.4
        env: { MYSQL_ROOT_PASSWORD: uji, MYSQL_DATABASE: warung_tes }
        ports: ["3306:3306"]
        options: --health-cmd="mysqladmin ping -puji" --health-interval=5s --health-retries=20
    steps:
      - uses: actions/checkout@v7
      - uses: shivammathur/setup-php@v2
        with: { php-version: "8.5", extensions: "pdo_mysql, mbstring, gd" }
      - run: composer install
      - run: vendor/bin/phpunit
        env: { DB_DSN: "mysql:host=127.0.0.1;dbname=warung_tes;charset=utf8mb4", DB_PENGGUNA: root, DB_SANDI: uji }
      - run: composer install --no-dev --optimize-autoloader
      - name: Kirim dan tukar
        env:
          KUNCI: ${{ secrets.SSH_KUNCI }}
          DIKENAL: ${{ secrets.SSH_DIKENAL }}
        run: |
          install -m 700 -d ~/.ssh
          printf '%s\n' "$KUNCI" > ~/.ssh/id_ed25519
          printf '%s\n' "$DIKENAL" > ~/.ssh/known_hosts
          chmod 600 ~/.ssh/id_ed25519
          rilis=$(date +%Y%m%d-%H%M%S)
          rsync -a --exclude=.git --exclude=tes ./ "deploy@warung.contoh.id:/var/www/warung/rilis/$rilis/"
          ssh deploy@warung.contoh.id "bash /var/www/warung/tayangkan.sh $rilis"
```
Simpan sebagai `.github/workflows/tayang.yml`. Kalau satu tes gagal, langkah berikutnya tidak pernah berjalan.
: SSH_KUNCI :: Kunci pribadi yang dibuat khusus untuk penayangan, bukan kunci milikmu.
: SSH_DIKENAL :: Hasil `ssh-keyscan warung.contoh.id`, supaya server palsu ditolak.
### Membatalkan rilis
```bash
cd /var/www/warung
ln -sfn rilis/20261224-0910 kini.baru && mv -T kini.baru kini
sudo systemctl reload php8.5-fpm
```
Kodenya kembali, tetapi tabelnya tidak. Itulah alasan migrasi harus selalu cocok dengan kode sebelumnya.
! Permission denied (publickey) | Server menolak kuncinya. | Kunci publiknya belum ada di `~/.ssh/authorized_keys` milik `deploy`. | Tambahkan di server, lalu ulangi.
?? fp-deploy-urut | perbaiki | Migrasi yang terlambat | 30 | bash
Kode baru membutuhkan kolom baru. Pindahkan migrasinya sebelum penukaran.
```start
ln -sfn "$baru" kini.baru && mv -T kini.baru kini
php "$baru/bin/migrasi.php"
```
```solve
php "$baru/bin/migrasi.php"
ln -sfn "$baru" kini.baru && mv -T kini.baru kini
```
~ php "$baru/bin/migrasi.php" ln -sfn :: Tabel siap sebelum kode baru dipakai
* Tukar urutan kedua barisnya.
## fp-rawat | Merawat setelah tayang | Cadangan, pemantauan, dan pembaruan rutin. | 10 | my-dump,composer-cli,owasp-db
Aplikasi yang tayang masih perlu sedikit perhatian setiap minggu.
### Cadangan setiap malam
```bash
#!/usr/bin/env bash
set -euo pipefail
tujuan=/var/cadangan/warung
hari=$(date +%F)
mysqldump --defaults-extra-file=/etc/warung-cadangan.cnf --single-transaction --no-tablespaces warung | gzip > "$tujuan/$hari.sql.gz"
tar -czf "$tujuan/$hari-unggahan.tar.gz" -C /var/www/warung/bersama unggahan
find "$tujuan" -type f -mtime +14 -delete
```
: --single-transaction :: Pelanggan tetap bisa memesan selama cadangannya dibuat.
: --defaults-extra-file :: Kata sandi dibaca dari file, bukan ditulis di perintah yang bisa dilihat pengguna lain.
: -mtime +14 :: Yang lebih tua dari dua minggu dihapus.

Jadwalkan dengan `sudo crontab -e`:
```text
15 2 * * * /usr/local/bin/cadangan-warung
```
Salin juga ke **tempat lain**. Cadangan di server yang sama ikut hilang bersama servernya.
### Cadangan yang belum pernah dicoba belum bisa dipercaya
Sebulan sekali, pulihkan ke database kosong dan lihat isinya:
```bash
mysql -e "CREATE DATABASE warung_pulih"
gunzip -c /var/cadangan/warung/2026-12-24.sql.gz | mysql warung_pulih
mysql -e "SELECT COUNT(*), MAX(dibuat) FROM warung_pulih.pesanan"
```
### Tahu sebelum pelanggan mengeluh
Alamat `/sehat` yang kamu buat di awal membaca database sekali. Daftarkan ke layanan pemantau gratis, yang mengirim pesan kalau jawabannya bukan 200.

Lihat catatan kesalahan secara rutin:
```bash
sudo journalctl -u php8.5-fpm --since today
sudo tail -n 50 /var/log/nginx/error.log
```
### Jadwal kecil
: Setiap minggu :: `composer audit`, lalu perbarui paket yang bermasalah.
: Setiap bulan :: `sudo apt upgrade`, coba pulihkan cadangan, periksa sisa ruang dengan `df -h`.
: Setiap tahun :: Naikkan versi PHP sebelum dukungannya berakhir.
### Menghapus yang tidak perlu
Data yang tidak disimpan tidak bisa bocor. Hapus token kedaluwarsa dan catatan percobaan lama. Tentukan juga berapa lama nama pelanggan disimpan, lalu tulis di halaman kebijakan privasimu.
?? fp-rawat-cadangan | isi | Cadangan tanpa menghentikan | 25 | bash
Lengkapi supaya pelanggan tetap bisa memesan selama cadangan dibuat, dan hasilnya dipadatkan.
```start
mysqldump --___ warung | ___ > warung.sql.gz
```
```solve
mysqldump --single-transaction warung | gzip > warung.sql.gz
```
~ mysqldump --single-transaction warung :: Tabelnya tidak dikunci
~ | gzip > warung.sql.gz :: Hasilnya dipadatkan
* Pilihannya berarti "satu transaksi".
