# Melangkah lebih jauh
## php-generator | Generator | Mengolah data besar tanpa memenuhi memori. | 8 | generators,yield
Fungsi biasa mengumpulkan semua hasil, baru mengembalikannya. **Generator** memberikan satu per satu dengan `yield`.
```php
<?php

function hitungMundur(int $dari): Generator
{
    while ($dari > 0) {
        yield $dari;
        $dari--;
    }
}

foreach (hitungMundur(3) as $n) echo $n, " ";
echo "mulai\n";
```
```out
3 2 1 mulai
```
Setiap bertemu `yield`, fungsinya berhenti sebentar dan memberikan nilai. Saat putaran berikutnya, ia melanjutkan dari titik itu.
### Bedanya di memori
```php
<?php

function banyak(int $n): Generator
{
    for ($i = 1; $i <= $n; $i++) yield $i;
}

$awal = memory_get_usage();
$semua = range(1, 100000);
$array = memory_get_usage() - $awal;
unset($semua);

$awal = memory_get_usage();
$jumlah = 0;
foreach (banyak(100000) as $x) $jumlah += $x;
$generator = memory_get_usage() - $awal;

echo $jumlah, "\n";
var_dump($array > 1000000, $generator < 10000);
```
```out
5000050000
bool(true)
bool(true)
```
Array memakai lebih dari 1 MB. Generator hampir tidak memakai apa-apa, karena hanya memegang satu angka.
### Membaca berkas besar
```php
<?php

function baris(string $file): Generator
{
    $buka = fopen($file, "r");
    try {
        while (($b = fgets($buka)) !== false) yield rtrim($b, "\r\n");
    } finally {
        fclose($buka);
    }
}

function hanya(iterable $isi, callable $syarat): Generator
{
    foreach ($isi as $x) if ($syarat($x)) yield $x;
}

$file = tempnam(sys_get_temp_dir(), "log");
file_put_contents($file, "INFO mulai\nGALAT kartu\nINFO lanjut\nGALAT stok\n");

foreach (hanya(baris($file), fn($b) => str_starts_with($b, "GALAT")) as $b) echo $b, "\n";
unlink($file);
```
```out
GALAT kartu
GALAT stok
```
Dua generator dirangkai. Berkas berukuran 5 GB pun hanya memakai memori satu baris.
### Batasannya
- Hanya bisa dilewati **sekali**. Untuk mengulang, panggil lagi fungsinya.
- Tidak bisa dihitung dengan `count` atau dibuka dengan `$x[3]`.
- `iterator_to_array($g)` mengubahnya menjadi array, tetapi memorinya kembali terpakai.
?? php-generator-genap | tulis | Angka genap | 25
Tulis fungsi `genap` dengan masukan `int $n` dan hasil `Generator`. Pakai `for` dari `$i = 2` sampai `$n`, bertambah 2, dan berikan setiap `$i`.
```solve
<?php

function genap(int $n): Generator
{
    for ($i = 2; $i <= $n; $i += 2) {
        yield $i;
    }
}
```
~ function genap( int $n ) : Generator :: Hasilnya Generator
~ for ( $i = 2; $i <= $n; $i += 2 ) :: Bertambah dua setiap putaran
~ yield $i; :: Diberikan satu per satu
* `return` menghentikan fungsi. Kamu butuh kata lain.
## php-api | Mengambil data dari API | Memanggil layanan lain dengan batas waktu dan pengaman. | 9 | curl,streams,guzzle
PHP bisa bertindak seperti browser: meminta data ke server lain, misalnya cuaca, ongkir, atau pembayaran.
```php
<?php
declare(strict_types=1);

function ambilJson(string $alamat, array $header = []): array
{
    $c = curl_init($alamat);
    curl_setopt_array($c, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 10,
        CURLOPT_HTTPHEADER => ["Accept: application/json", ...$header],
    ]);
    $isi = curl_exec($c);
    $status = curl_getinfo($c, CURLINFO_RESPONSE_CODE);

    if ($isi === false) throw new RuntimeException("Tidak tersambung: " . curl_error($c));
    if ($status >= 400) throw new RuntimeException("Server menjawab $status");

    return json_decode($isi, true, flags: JSON_THROW_ON_ERROR);
}
```
: CURLOPT_RETURNTRANSFER :: Hasilnya dikembalikan sebagai teks, bukan langsung ditampilkan.
: CURLOPT_TIMEOUT :: Batas waktu. **Wajib**. Tanpa ini, layanan yang lambat membuat halamanmu ikut menggantung.
: status >= 400 :: Tersambung bukan berarti berhasil. Periksa juga statusnya.
Memakainya:
```php
<?php

try {
    $cuaca = ambilJson("https://api.contoh.id/cuaca?kota=bandung");
    echo $cuaca["suhu"], "°C";
} catch (RuntimeException | JsonException $e) {
    error_log($e->getMessage());
    echo "Cuaca belum tersedia";
}
```
Halamanmu tetap tampil walau layanan itu mati.
### Mengirim data
```php
<?php

curl_setopt_array($c, [
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => json_encode(["pesan" => "Halo"], JSON_THROW_ON_ERROR),
    CURLOPT_HTTPHEADER => ["Content-Type: application/json", "Authorization: Bearer " . getenv("KUNCI_API")],
]);
```
Kunci diambil dari luar kode, dan tetap berada di server. Kalau dipanggil dari JavaScript, semua orang bisa melihat kuncinya.
### Menyimpan hasil sementara
Jangan memanggil API di setiap kunjungan. Simpan hasilnya sebentar.
```php
<?php

function ingat(string $file, int $detik, callable $ambil): mixed
{
    if (is_file($file) && filemtime($file) > time() - $detik) {
        return json_decode(file_get_contents($file), true);
    }
    $isi = $ambil();
    file_put_contents($file, json_encode($isi), LOCK_EX);
    return $isi;
}

$file = sys_get_temp_dir() . "/cuaca.json";
$panggilan = 0;
$api = function () use (&$panggilan) { $panggilan++; return ["suhu" => 24]; };

ingat($file, 600, $api);
$hasil = ingat($file, 600, $api);
echo $hasil["suhu"], " derajat, API dipanggil $panggilan kali\n";
unlink($file);
```
```out
24 derajat, API dipanggil 1 kali
```
### Pilihan yang lebih nyaman
Paket **Guzzle** (`composer require guzzlehttp/guzzle`) menulis semua ini dengan lebih singkat, termasuk mengulang saat gagal dan memanggil beberapa alamat bersamaan.
> Jangan mengambil alamat yang diketik pengguna begitu saja. Mereka bisa menyuruh servermu membuka alamat dalam jaringanmu sendiri. Batasi dengan daftar situs yang boleh.
! SSL certificate problem: unable to get local issuer certificate | PHP tidak punya daftar sertifikat. | Sering terjadi di Windows. | Unduh `cacert.pem` dari situs curl, lalu isi `curl.cainfo` di `php.ini`. **Jangan** mematikan pemeriksaan SSL.
?? php-api-waktu | perbaiki | Halaman yang menggantung | 20
Permintaan ini bisa menunggu tanpa batas. Tambahkan `CURLOPT_TIMEOUT` sebesar `10` di bawah pilihan yang ada.
```start
<?php

curl_setopt_array($c, [
    CURLOPT_RETURNTRANSFER => true,
]);
```
```solve
<?php

curl_setopt_array($c, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 10,
]);
```
~ CURLOPT_RETURNTRANSFER => true :: Hasil tetap dikembalikan
~ CURLOPT_TIMEOUT => 10 :: Ada batas waktunya
* Satuannya detik.
## php-uji | Menguji kode | Memastikan perubahan tidak merusak yang lama. | 9 | phpunit,phpunitwrite,assert
Setiap mengubah kode, kamu perlu yakin yang lama masih benar. Tes melakukannya dalam hitungan detik.
### Tes tanpa alat
```php
<?php
declare(strict_types=1);

function ongkir(int $belanja, int $jarak): int
{
    return $belanja >= 100000 ? 0 : $jarak * 2000;
}

function pastikan(string $nama, mixed $dapat, mixed $harap): void
{
    echo $dapat === $harap ? "LULUS" : "GAGAL", " $nama\n";
}

pastikan("belanja kecil membayar ongkir", ongkir(50000, 3), 6000);
pastikan("tepat di batas sudah gratis", ongkir(100000, 3), 0);
pastikan("satu rupiah di bawah batas", ongkir(99999, 3), 6000);
```
```out
LULUS belanja kecil membayar ongkir
LULUS tepat di batas sudah gratis
LULUS satu rupiah di bawah batas
```
Perhatikan dua tes terakhir. Kesalahan paling sering terjadi **di batas**, jadi uji tepat di angka itu dan satu di bawahnya.
### Dengan PHPUnit
**PHPUnit** adalah alat yang paling umum. Versi 13 butuh PHP 8.4.1 ke atas.
```bash
composer require --dev phpunit/phpunit
./vendor/bin/phpunit tests
```
Tulis di `tests/OngkirTest.php`:
```php
<?php
declare(strict_types=1);

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class OngkirTest extends TestCase
{
    #[Test]
    #[DataProvider("contoh")]
    public function menghitung_ongkir(int $belanja, int $jarak, int $harap): void
    {
        $this->assertSame($harap, ongkir($belanja, $jarak));
    }

    public static function contoh(): array
    {
        return [
            "belanja kecil" => [50000, 3, 6000],
            "tepat di batas" => [100000, 3, 0],
        ];
    }

    #[Test]
    public function jarak_minus_ditolak(): void
    {
        $this->expectException(InvalidArgumentException::class);
        ongkir(50000, -1);
    }
}
```
: extends TestCase :: Memberi semua fungsi pemeriksa.
: #[Test] :: Menandai metode sebagai tes.
: assertSame(harapan, hasil) :: Memakai `===`. Harapan ditulis lebih dulu.
: #[DataProvider] :: Menjalankan tes yang sama dengan banyak data.
: expectException :: Tes lulus kalau kesalahan itu dilempar.
Tes terakhir akan **gagal**, karena `ongkir` belum menolak jarak minus. Itu gunanya: tes menunjukkan yang belum kamu tangani.
### Membuat kode yang mudah diuji
- Pisahkan perhitungan dari `echo`, `$_POST`, dan database.
- Kirim yang dibutuhkan sebagai masukan, termasuk waktu sekarang.
- Satu fungsi, satu tugas.
```banding php
<?php
function tutup(): bool {
    return (int) date("H") >= 21;
}
---
<?php
function tutup(DateTimeImmutable $kini): bool {
    return (int) $kini->format("H") >= 21;
}
---
Yang pertama hanya bisa diuji setelah jam 21. Yang kedua bisa diuji kapan saja dengan waktu buatan.
```
?? php-uji-sama | isi | Tes pertama | 25
Lengkapi tes supaya memastikan `luas(3, 4)` menghasilkan `12`.
```start
<?php

final class LuasTest extends ___
{
    public function testLuas(): void
    {
        $this->assertSame(___, luas(3, 4));
    }
}
```
```solve
<?php

final class LuasTest extends TestCase
{
    public function testLuas(): void
    {
        $this->assertSame(12, luas(3, 4));
    }
}
```
~ extends TestCase :: Diturunkan dari TestCase
~ assertSame( 12, luas(3, 4) ) :: Harapannya 12, ditulis lebih dulu
* Metode berawalan `test` otomatis dianggap tes.
## php-rapi | Kode yang rapi dan cepat | Gaya penulisan, PHPStan, dan OPcache. | 8 | psr12,phpstan,csfixer,opcache
### Gaya yang disepakati
Komunitas PHP memakai **PER Coding Style**, penerus PSR-12. Intinya:
- Menjorok 4 spasi, bukan tab.
- Kelas `HurufBesarSetiapKata`, metode dan variabel `hurufKecilDulu`, konstanta `HURUF_BESAR`.
- Kurung kurawal kelas dan fungsi di baris baru, sedangkan `if` dan `foreach` di baris yang sama.
- Satu berkas satu kelas.
Kamu tidak perlu menghafal. Alat ini merapikannya otomatis:
```bash
composer require --dev friendsofphp/php-cs-fixer
./vendor/bin/php-cs-fixer fix src
```
### Menemukan kesalahan tanpa menjalankan
**PHPStan** membaca kodemu dan menemukan jenis yang tidak cocok, variabel yang mungkin kosong, atau metode yang tidak ada.
```bash
composer require --dev phpstan/phpstan
./vendor/bin/phpstan analyse src --level 5
```
```php
<?php
declare(strict_types=1);

function cari(int $id): ?array
{
    return $id === 1 ? ["nama" => "Kopi"] : null;
}

echo cari(1)["nama"] ?? "Tidak ada", "\n";
echo cari(9)["nama"] ?? "Tidak ada", "\n";
```
```out
Kopi
Tidak ada
```
Tanpa `??`, PHPStan memperingatkan bahwa `cari()` bisa menghasilkan `null`. Mulai dari level 0, lalu naikkan pelan-pelan sampai 10.
### Menjelaskan isi array
PHP tidak bisa menulis isi array di jenisnya. Tulis di komentar khusus, dan PHPStan memeriksanya.
```php
<?php

/**
 * @param list<array{nama: string, harga: int}> $menu
 */
function totalHarga(array $menu): int
{
    return array_sum(array_column($menu, "harga"));
}

echo totalHarga([["nama" => "Kopi", "harga" => 18000], ["nama" => "Teh", "harga" => 10000]]), "\n";
```
```out
28000
```
### Kecepatan
PHP membaca dan menerjemahkan berkasmu di setiap permintaan. **OPcache** menyimpan hasil terjemahannya, dan ini peningkatan terbesar yang bisa kamu dapat. Mulai PHP 8.5, OPcache selalu ikut terpasang.
Setelah itu, cari yang lambat dengan mengukur:
```php
<?php

$mulai = hrtime(true);
$x = array_sum(range(1, 10000));
$ms = (hrtime(true) - $mulai) / 1_000_000;

echo $x, " ", $ms < 1000 ? "selesai" : "terlalu lama", "\n";
```
```out
50005000 selesai
```
Yang paling sering lambat bukan PHP-nya, melainkan query di dalam perulangan, API tanpa penyimpanan sementara, dan tabel tanpa index.
> Tulis kode yang jelas lebih dulu. Percepat hanya bagian yang terbukti lambat.
?? php-rapi-jenis | perbaiki | Fungsi tanpa jenis | 20
Tambahkan jenis: `string $nama` dan `int $harga`, dengan hasil `string`.
```start
<?php

function label($nama, $harga)
{
    return "$nama Rp$harga";
}
```
```solve
<?php

function label(string $nama, int $harga): string
{
    return "$nama Rp$harga";
}
```
~ function label( string $nama, int $harga ) : string :: Semua jenis ditulis
* Jenis hasil berada setelah kurung tutup dan titik dua.
## php-tayang | Menayangkan situs PHP | Dari komputermu ke hosting. | 9 | fpm,supported,configuration,owasp-php
### Pilihan tempat
: Hosting bersama :: Murah dan mudah. Unggah berkas, langsung jalan. Pilih yang menyediakan PHP 8.4 ke atas.
: VPS :: Servermu sendiri. Bebas mengatur, tetapi kamu juga yang mengurus keamanannya.
: Layanan siap pakai :: Terhubung dengan Git dan mengurus servernya. Lebih mahal, lebih sedikit pekerjaan.
### Sebelum menayangkan
1. Atur `display_errors = Off` dan `log_errors = On`.
2. Pastikan folder yang terbuka untuk umum hanya `public`.
3. Pindahkan kunci dan kata sandi ke `.env` di luar `public`.
4. Jalankan `composer install --no-dev --optimize-autoloader`.
5. Jalankan `composer audit`.
6. Pasang HTTPS. Biasanya gratis lewat Let’s Encrypt.
7. Buat cadangan database otomatis, lalu **coba kembalikan** sekali.
### Kalau hosting memaksa public_html
Taruh kode di luar, dan hanya isi `public` yang masuk ke `public_html`:
```text
/home/kamu/
├── kedai/            kode, vendor, .env
│   └── src/
└── public_html/      index.php, gambar, css
```
Di `index.php`, sesuaikan alamatnya menjadi `require __DIR__ . "/../kedai/vendor/autoload.php";`.
### Nginx dengan PHP-FPM
Di VPS, Nginx menerima pengunjung lalu meneruskan ke PHP.
```text
server {
    listen 80;
    server_name kedai.id;
    root /srv/kedai/public;
    index index.php;

    location / {
        try_files $uri /index.php?$query_string;
    }

    location = /index.php {
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME $document_root/index.php;
        fastcgi_pass unix:/run/php/php8.5-fpm.sock;
    }
}
```
: root …/public :: Berkas di luar folder ini tidak bisa dibuka.
: try_files :: Kalau bukan berkas biasa, serahkan ke `index.php`.
: location = /index.php :: Hanya satu berkas PHP yang boleh dijalankan. Berkas PHP yang diam-diam terunggah tidak akan berjalan.
### Setelah tayang
- Baca catatan kesalahan secara berkala.
- Perbarui PHP sebelum dukungannya berakhir.
- Coba situsmu dari HP dengan jaringan lambat.
! 500 Internal Server Error | Ada kesalahan yang disembunyikan. | Paling sering ekstensi kurang, versi PHP lama, atau `.env` belum ada. | Buka catatan kesalahan hosting. Pesannya ada di sana.
! 502 Bad Gateway | Nginx tidak bisa menghubungi PHP. | PHP-FPM mati, atau alamat socket-nya salah. | Periksa versinya di `fastcgi_pass`.
?? php-tayang-pasang | tulis | Paket untuk server | 20 | bash
Tulis perintah untuk memasang paket di server **tanpa** paket pengembangan, dengan `--optimize-autoloader`.
```solve
composer install --no-dev --optimize-autoloader
```
~ composer install :: Memakai versi di composer.lock
~ --no-dev :: Paket pengembangan dilewati
~ --optimize-autoloader :: Pemuatan kelas dipercepat
* Di server jangan memakai `update`.
## php-baru | PHP 8.4 sampai 8.6 | Fitur baru yang layak kamu pakai. | 8 | r84,r85,r86,versions
### PHP 8.4 (November 2024)
- Property hook dan `private(set)`.
- `array_find`, `array_any`, dan `array_all`.
- `new Kelas()->metode()` tanpa kurung tambahan.
- `mb_trim` dan `mb_ucfirst`.
```php
<?php

class Sapaan { public function kata(): string { return "Halo"; } }

echo new Sapaan()->kata(), " ", mb_ucfirst("édit"), "\n";
```
```out
Halo Édit
```
### PHP 8.5 (November 2025)
- Operator pipa `|>`.
- `clone($objek, [...])`.
- `array_first` dan `array_last`.
- Kelas `Uri\Rfc3986\Uri` untuk membaca alamat web dengan aman.
- `#[\NoDiscard]` memperingatkan kalau hasil fungsi tidak dipakai.
```php
<?php

use Uri\Rfc3986\Uri;

$alamat = new Uri("https://kedai.id/menu?cari=kopi");
echo $alamat->getHost(), " ", $alamat->getPath(), " ", $alamat->getQuery(), "\n";
```
```out
kedai.id /menu cari=kopi
```
### PHP 8.6 (19 November 2026)
Contoh berikut diambil dari pengumuman resmi, karena PHP yang dipakai untuk memeriksa materi ini adalah 8.5.
Mengisi sebagian masukan, sisanya ditandai `?`:
```php
<?php

$didukung = array_filter(
    ["8.4", "8.5", "8.6"],
    version_compare(?, "8.5", ">="),
);
```
Menjaga angka tetap di dalam rentang dengan `clamp`:
```php
<?php

var_dump(clamp(110, 0, 100)); // int(100)
var_dump(clamp(-10, 0, 100)); // int(0)
```
Di versi sebelumnya, tulis `max(0, min(100, $x))`.
Perubahan lainnya:
- Properti `readonly` boleh punya nilai bawaan.
- Kelas `Time\Duration` untuk lama waktu.
- Cookie sesi memakai `HttpOnly`, `SameSite=Lax`, dan mode ketat sejak awal.
- `return` di dalam `finally` tidak lagi disarankan.
### Aman memakai fitur baru
1. Lihat versi di hosting-mu, bukan hanya di komputermu.
2. Tulis versi terendah di `composer.json`: `"php": ">=8.4"`.
3. Sebelum pindah versi, jalankan tes dan lihat peringatan `Deprecated`.
### Yang sudah tidak dipakai
: mysql_query() :: Dihapus sejak PHP 7. Pakai PDO.
: md5() untuk kata sandi :: Pakai `password_hash`.
: array() :: Masih jalan, tetapi `[]` lebih ringkas.
: ereg(), split() :: Dihapus. Pakai `preg_match` dan `explode`.
Kalau sebuah tutorial memakai ini, tutorialnya sudah terlalu tua.
?? php-baru-pipa | tulis | Merangkai dengan pipa | 25
Pakai operator pipa PHP 8.5. Mulai dari `$nama`, lewati `trim(...)`, lalu `strtoupper(...)`, dan simpan ke `$rapi`.
```solve
<?php

$rapi = $nama
    |> trim(...)
    |> strtoupper(...);
```
~ $rapi = $nama |> trim(...) :: Dimulai dari $nama lalu trim
~ |> strtoupper(...); :: Dilanjutkan strtoupper
* Nama fungsi diikuti tiga titik di dalam kurung.
