# Menjaga mutu
## fp-uji | Menguji aturan kecil | PHPUnit untuk status, isian, dan keranjang. | 10 | phpunit-start,phpunit-provider,phpunit-assert
Mengeklik seluruh aplikasi setiap kali mengubah satu baris melelahkan, dan akhirnya dilewati. Biarkan komputer yang mengerjakannya.
```bash
composer require --dev phpunit/phpunit
```
Daftarkan folder tesnya di `composer.json`, lalu jalankan `composer dump-autoload`:
```json
"autoload-dev": {
  "psr-4": { "Tes\\": "tes/" }
}
```
```text
<?xml version="1.0" encoding="UTF-8"?>
<phpunit bootstrap="vendor/autoload.php" colors="true" failOnWarning="true">
  <testsuites>
    <testsuite name="warung"><directory>tes</directory></testsuite>
  </testsuites>
</phpunit>
```
Simpan sebagai `phpunit.xml`. Mulai dari yang tidak butuh database:
```php
<?php
// tes/StatusTest.php
declare(strict_types=1);

namespace Tes;

use PHPUnit\Framework\Attributes\TestWith;
use PHPUnit\Framework\TestCase;
use Warung\Pesanan\Status;

final class StatusTest extends TestCase
{
    #[TestWith([Status::Baru, Status::Dibayar, true])]
    #[TestWith([Status::Baru, Status::Siap, false])]
    #[TestWith([Status::Dimasak, Status::Batal, false])]
    #[TestWith([Status::Selesai, Status::Baru, false])]
    public function testLangkahYangDiizinkan(Status $dari, Status $ke, bool $boleh): void
    {
        self::assertSame($boleh, in_array($ke, $dari->berikutnya(), true));
    }

    public function testSetiapStatusPunyaKabar(): void
    {
        foreach (Status::cases() as $s) self::assertNotSame("", $s->kabar());
    }
}
```
```php
<?php
// tes/PeriksaTest.php
declare(strict_types=1);

namespace Tes;

use PHPUnit\Framework\Attributes\TestWith;
use PHPUnit\Framework\TestCase;
use Warung\Http\Permintaan;
use Warung\Periksa;

final class PeriksaTest extends TestCase
{
    #[TestWith(["7", 7])]
    #[TestWith([" 7 ", 7])]
    #[TestWith(["0", null])]
    #[TestWith(["41", null])]
    #[TestWith(["7a", null])]
    #[TestWith(["", null])]
    #[TestWith([["7"], null])]
    public function testNomorMeja(mixed $isian, ?int $hasil): void
    {
        $cek = (new Periksa(new Permintaan("POST", "/", isian: ["meja" => $isian])))->angka("meja", "Meja", 1, 40);
        self::assertSame($hasil !== null, $cek->sah());
        if ($hasil !== null) self::assertSame($hasil, $cek->nilai["meja"]);
    }
}
```
```bash
vendor/bin/phpunit
```
### Memilih yang diuji
: Batasnya :: 0, 1, 40, dan 41. Kesalahan hampir selalu ada di tepi.
: Yang aneh :: Teks kosong, array, dan angka dengan huruf.
: Yang pernah rusak :: Setiap bug yang kamu perbaiki mendapat satu tes, supaya tidak kembali.

Fungsi yang hanya meneruskan nilai tidak perlu diuji sendiri. Ia ikut teruji oleh tes alur di materi berikutnya.
### assertSame, bukan assertEquals
`assertEquals("7", 7)` lolos. `assertSame` juga memeriksa jenisnya, dan justru di situlah banyak kesalahan PHP bersembunyi.
! Class "Tes\StatusTest" could not be found | PHPUnit tidak menemukan kelasnya. | Nama file dan kelas berbeda, atau `autoload-dev` belum ditambahkan. | Samakan namanya, lalu jalankan `composer dump-autoload`.
?? fp-uji-tulis | tulis | Tes pertamamu | 30
Tulis metode `testSelesaiAdalahAkhir` yang memastikan `Status::Selesai->berikutnya()` sama persis dengan array kosong. Pakai `self::assertSame`, dengan nilai yang diharapkan di depan.
```solve
<?php

public function testSelesaiAdalahAkhir(): void
{
    self::assertSame([], Status::Selesai->berikutnya());
}
```
~ public function testSelesaiAdalahAkhir( ) : void :: Namanya diawali test
~ self::assertSame( [ ] , Status::Selesai->berikutnya( ) ); :: Yang diharapkan ditulis lebih dulu
* Metode tes harus `public`.
## fp-uji-alur | Menguji seluruh alur | Dari permintaan sampai database, tanpa browser. | 12 | phpunit-fixture,pdo-exec,phpunit-assert
Karena aplikasimu menerima `Permintaan` dan mengembalikan `Jawaban`, satu tes bisa memesan makanan dari awal sampai akhir dalam sepersekian detik.

Siapkan database terpisah. Tes akan **mengosongkan** semua tabelnya:
```sql
CREATE DATABASE warung_tes CHARACTER SET utf8mb4;
GRANT ALL PRIVILEGES ON warung_tes.* TO 'warung_app'@'localhost';
```
```php
<?php
// tes/Kasus.php
declare(strict_types=1);

namespace Tes;

use PDO;
use PHPUnit\Framework\TestCase;
use Warung\Http\{Jawaban, Permintaan};
use Warung\{Migrasi, Sesi};
use function Warung\{rakit, sambung};

abstract class Kasus extends TestCase
{
    protected static ?PDO $db = null;
    /** Isi sesi pengunjung yang sedang ditirukan. */
    protected array $data = [];

    protected function setUp(): void
    {
        self::$db ??= sambung([
            "dsn" => getenv("DB_DSN") ?: "mysql:host=127.0.0.1;dbname=warung_tes;charset=utf8mb4",
            "pengguna" => getenv("DB_PENGGUNA") ?: "warung_app",
            "sandi" => getenv("DB_SANDI") ?: "",
        ]);
        $nama = self::$db->query("SELECT DATABASE()")->fetchColumn();
        if (!str_ends_with($nama, "_tes")) self::fail("Tes menolak berjalan di database $nama");

        (new Migrasi(self::$db, __DIR__ . "/../migrasi"))->jalankan();
        self::$db->exec("SET FOREIGN_KEY_CHECKS = 0");
        foreach (self::$db->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN) as $tabel) {
            if ($tabel !== "migrasi") self::$db->exec("TRUNCATE TABLE `$tabel`");
        }
        self::$db->exec("SET FOREIGN_KEY_CHECKS = 1");
        (require __DIR__ . "/../bin/benih.php")(self::$db);
        $this->data = ["csrf" => "t"];
    }

    protected function buka(string $jalur, array $kueri = []): Jawaban
    {
        return $this->minta(new Permintaan("GET", $jalur, $kueri));
    }

    protected function kirim(string $jalur, array $isian): Jawaban
    {
        return $this->minta(new Permintaan("POST", $jalur, isian: ["csrf" => $this->data["csrf"] ?? "", ...$isian]));
    }

    private function minta(Permintaan $p): Jawaban
    {
        $atur = ["alamat" => "http://localhost", "rahasia_bayar" => "rahasia"];
        return rakit($atur, fn () => self::$db, new Sesi($this->data))->tangani($p);
    }
}
```
```php
<?php
// tes/AlurPesanTest.php
declare(strict_types=1);

namespace Tes;

use Warung\Akun\{Peran, TokoPengguna};

final class AlurPesanTest extends Kasus
{
    public function testMemesanDariMenuSampaiNota(): void
    {
        self::assertStringContainsString("Kopi susu", $this->buka("/")->isi);
        $this->kirim("/keranjang", ["id" => "1"]);
        $this->kirim("/keranjang", ["id" => "1", "jumlah" => "3"]);
        self::assertStringContainsString("Rp54.000", $this->buka("/keranjang")->isi);

        $isian = ["kunci" => $this->data["kunci_pesan"], "nama" => "Sabrina", "meja" => "7"];
        $j = $this->kirim("/pesan", $isian);
        self::assertSame(303, $j->status);
        self::assertStringContainsString("Menunggu pembayaran", $this->buka($j->kepala["Location"])->isi);

        // Ketukan kedua membuka nota yang sama.
        self::assertSame($j->kepala["Location"], $this->kirim("/pesan", $isian)->kepala["Location"]);
        self::assertSame(17, self::$db->query("SELECT stok FROM menu WHERE id = 1")->fetchColumn());
    }

    public function testHargaDariBrowserDiabaikan(): void
    {
        $this->kirim("/keranjang", ["id" => "4", "harga" => "1"]);
        $this->buka("/keranjang");
        $this->kirim("/pesan", ["kunci" => $this->data["kunci_pesan"], "nama" => "Sabrina", "meja" => "7", "total" => "1"]);
        self::assertSame(25000, self::$db->query("SELECT total FROM pesanan")->fetchColumn());
    }

    public function testHanyaPetugasYangMembukaDapur(): void
    {
        self::assertSame("/masuk?ke=%2Fdapur", $this->buka("/dapur")->kepala["Location"]);
        $toko = new TokoPengguna(self::$db);
        foreach ([[Peran::Pembeli, 403], [Peran::Dapur, 200], [Peran::Admin, 200]] as [$peran, $status]) {
            $u = $toko->daftar("Uji", "$peran->value@contoh.id", "sandi untuk pengujian", $peran);
            $this->data["pengguna"] = ["id" => $u->id, "sidik" => $u->sidik];
            self::assertSame($status, $this->buka("/dapur")->status, $peran->value);
        }
    }

    public function testKirimanTanpaTokenDitolak(): void
    {
        self::assertSame(403, $this->kirim("/keranjang", ["id" => "1", "csrf" => "palsu"])->status);
        self::assertArrayNotHasKey("keranjang", $this->data);
    }
}
```
```text
................                                                  16 / 16 (100%)

OK (16 tests, 32 assertions)
```
### Pengaman database
Baris yang memeriksa akhiran `_tes` pernah menyelamatkan banyak orang. Tanpa itu, satu salah setel bisa mengosongkan data asli.
### Yang tidak terlihat dari sini
Tes ini tidak menjalankan JavaScript dan tidak melihat rupa halaman. Untuk itu, buka sendiri di HP, atau pakai Playwright untuk satu atau dua alur terpenting saja.
?? fp-uji-alur-tulis | isi | Memeriksa halaman terkunci | 30
Lengkapi tes yang memastikan tamu diarahkan ke halaman masuk.
```start
<?php

public function testAdminTerkunci(): void
{
    $j = $this->___("/admin/menu");
    self::assertSame(___, $j->status);
}
```
```solve
<?php

public function testAdminTerkunci(): void
{
    $j = $this->buka("/admin/menu");
    self::assertSame(303, $j->status);
}
```
~ $this->buka( "/admin/menu" ) :: Halamannya dibuka
~ assertSame( 303 , $j->status ) :: Tamu dialihkan
* `Jawaban::alihkan` memakai status 303.
## fp-header | Header keamanan | Lapisan pelindung yang dijalankan browser untukmu. | 9 | mdn-csp,mdn-hsts,owasp-headers
Beberapa baris header membuat browser menolak hal yang tidak pernah kamu minta.
```php
<?php
// src/Http/Pengaman.php
declare(strict_types=1);

namespace Warung\Http;

final class Pengaman
{
    public static function lengkapi(Jawaban $j, bool $https): Jawaban
    {
        $kepala = [
            "Content-Security-Policy" => "default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
            "X-Content-Type-Options" => "nosniff",
            "Referrer-Policy" => "strict-origin-when-cross-origin",
        ];
        if ($https) $kepala["Strict-Transport-Security"] = "max-age=31536000";
        return $j->dengan([...$kepala, ...$j->kepala]);
    }
}
```
Header milik jawaban ditulis belakangan, jadi halaman lupa sandi tetap memakai `no-referrer` miliknya. Pakai di `public/index.php`:
```php
<?php
// public/index.php
declare(strict_types=1);

use Warung\Http\{Jawaban, Pengaman, Permintaan};
use Warung\Sesi;
use function Warung\{rakit, sambung};

if (PHP_SAPI === "cli-server" && is_file(__DIR__ . parse_url($_SERVER["REQUEST_URI"], PHP_URL_PATH))) return false;

require __DIR__ . "/../vendor/autoload.php";
$atur = require __DIR__ . "/../.env.php";

ini_set("display_errors", $atur["mode"] === "belajar" ? "1" : "0");
header_remove("X-Powered-By");
date_default_timezone_set("Asia/Jakarta");

$https = str_starts_with($atur["alamat"], "https://");
$aplikasi = rakit($atur, fn () => sambung($atur["db"]), Sesi::mulai($https));
try {
    $jawaban = $aplikasi->tangani(Permintaan::tangkap());
} catch (Warung\Http\Galat $g) {
    $jawaban = Jawaban::json(["galat" => $g->getMessage()], $g->status);
}
Pengaman::lengkapi($jawaban, $https)->kirim();
```
`Permintaan::tangkap` bisa gagal sebelum aplikasinya berjalan, misalnya karena JSON yang rusak. Karena itu ada `try` di sini.
### Arti setiap header
: Content-Security-Policy :: Skrip, gaya, dan gambar hanya boleh dari situsmu sendiri. Skrip yang ditulis langsung di dalam HTML ditolak, sehingga celah XSS pun sulit dimanfaatkan.
: frame-ancestors :: Situs lain tidak bisa menaruh halamanmu di dalam bingkai untuk menjebak ketukan.
: nosniff :: Browser tidak menebak jenis file sendiri.
: Strict-Transport-Security :: Browser selalu memakai HTTPS selama setahun. Pasang hanya kalau HTTPS-mu sudah stabil.
```php
<?php
use Warung\Http\{Jawaban, Pengaman};

$j = Pengaman::lengkapi(Jawaban::html("x")->dengan(["Referrer-Policy" => "no-referrer"]), https: false);
echo $j->kepala["Referrer-Policy"], "\n";
var_dump(isset($j->kepala["Strict-Transport-Security"]));
```
```out
no-referrer
bool(false)
```
### Kalau butuh dari luar
Tambahkan alamatnya saja, misalnya `img-src 'self' https://gambar.contoh.id`. Jangan membuka semuanya dengan `*` atau `'unsafe-inline'`, karena perlindungannya hilang.
! Refused to execute inline script | CSP menolak skrip di dalam HTML. | Ada `<script>` berisi kode atau `onclick`. | Pindahkan ke file `.js`.
?? fp-header-csp | isi | Kebijakan isi | 25 | text
Lengkapi supaya semua sumber hanya dari situs sendiri dan halaman tidak bisa dibingkai.
```start
Content-Security-Policy: default-src '___'; frame-ancestors '___'
```
```solve
Content-Security-Policy: default-src 'self'; frame-ancestors 'none'
```
~ default-src 'self' :: Hanya situs sendiri yang dipercaya
~ frame-ancestors 'none' :: Tidak ada yang boleh membingkai
* Yang satu berarti "diri sendiri", yang lain "tidak ada".
## fp-cepat | Mempercepat yang lambat | Ukur dulu, lalu perbaiki indeks dan cache. | 11 | my-explain,my-index,mdn-cache
Jangan menebak. Cari tahu bagian mana yang lambat, perbaiki, lalu ukur lagi.
### 1. Hitung perintah SQL
Halaman yang menjalankan ratusan perintah hampir selalu punya pola **N+1**: satu perintah untuk daftarnya, lalu satu lagi untuk setiap isinya.
```banding php
<?php
foreach ($pesanan as &$p) {
    $q = $db->prepare("SELECT * FROM pesanan_item WHERE pesanan_id = ?");
    $q->execute([$p["id"]]);
    $p["isi"] = $q->fetchAll();
}
---
<?php
$isi = $this->isi(array_column($pesanan, "id"));
foreach ($pesanan as &$p) $p["isi"] = $isi[$p["id"]] ?? [];
---
Seratus pesanan berarti 101 perintah di cara pertama, dan 2 perintah di cara kedua.
```
`TokoPesanan::antrean` sudah memakai cara kedua. `isi()` adalah metode privat di kelas itu.
### 2. Indeks untuk syarat yang sering
```php
<?php
// migrasi/007_indeks.php
return [
    "CREATE INDEX pesanan_status ON pesanan (status, id)",
    "CREATE INDEX pesanan_dibayar ON pesanan (dibayar)",
    "CREATE INDEX menu_aktif ON menu (aktif, nama, id)",
];
```
Tanya MySQL apakah indeksnya dipakai:
```sql
EXPLAIN SELECT SUM(total) FROM pesanan
WHERE dibayar >= '2026-12-01' AND dibayar < '2026-12-02';
```
: type: ALL :: Seluruh tabel dibaca. Buruk untuk tabel besar.
: type: range atau ref :: Hanya sebagian yang dibaca.
: rows :: Perkiraan jumlah baris yang diperiksa.

Pencarian dengan `LIKE '%kopi%'` tidak bisa memakai indeks biasa. Untuk ratusan menu itu tidak terasa. Untuk ratusan ribu produk, pakai indeks `FULLTEXT`.
### 3. File yang tidak diunduh ulang
CSS dan JavaScript boleh disimpan browser selama setahun, asalkan alamatnya berubah saat isinya berubah. Tambahkan fungsi ini di `src/bantu.php`:
```php
function aset(string $jalur): string
{
    static $ingat = [];
    return $ingat[$jalur] ??= $jalur . "?v=" . substr(hash_file("xxh128", dirname(__DIR__) . "/public$jalur"), 0, 8);
}
```
Di `tampilan/bingkai.php`, ganti baris gayanya:
```html
<link rel="stylesheet" href="<?= e(aset("/gaya.css")) ?>">
```
 Pengaturan lamanya disimpan ada di materi **Server sendiri dengan Nginx**.

Hati-hati dengan modul: `app.js?v=…` memuat `./js/kirim.js` **tanpa** penanda. Untuk folder `js`, pakai waktu simpan yang pendek.
### 4. OPcache
PHP membaca dan menerjemahkan setiap file di setiap permintaan. **OPcache** menyimpan hasil terjemahannya. Di server, aktifkan di `php.ini`:
```ini
opcache.enable = 1
opcache.memory_consumption = 128
opcache.validate_timestamps = 0
```
Dengan baris terakhir, perubahan file baru terbaca setelah PHP-FPM dimuat ulang. Lakukan itu di setiap penayangan.
### 5. Gambar
Foto biasanya bagian terberat. WebP selebar 800 piksel dan `loading="lazy"` yang sudah kamu pasang menghemat lebih banyak daripada semua langkah di atas.
?? fp-cepat-indeks | tulis | Indeks untuk laporan | 25 | sql
Buat indeks bernama `pesanan_dibayar` pada kolom `dibayar` di tabel `pesanan`.
```solve
CREATE INDEX pesanan_dibayar ON pesanan (dibayar);
```
~ CREATE INDEX pesanan_dibayar ON pesanan ( dibayar ) :: Indeksnya ada di kolom yang disaring
* Bentuknya `CREATE INDEX nama ON tabel (kolom)`.
## fp-telusur | Mencari letak kesalahan | Dari keluhan "tidak bisa" sampai baris yang salah. | 9 | mdn-devtools,php-errorlog,xdebug
"Tombolnya tidak bisa" bisa berarti lima hal berbeda. Telusuri dari luar ke dalam, satu lapis demi satu lapis.
: 1. Network kosong :: Permintaannya tidak pernah dikirim. Periksa Console.
: 2. Status 4xx :: Permintaannya sampai, tetapi ditolak. Baca `galat` di jawabannya.
: 3. Status 5xx :: PHP atau MySQL gagal. Baca catatan server.
: 4. Status 200, datanya salah :: Salah di SQL atau perhitungan. Coba lewat tes.
: 5. Datanya benar, layarnya salah :: Salah di tampilan, CSS, atau JavaScript.
### Catatan yang bisa dicari
`error_log((string) $e)` sudah menulis pesan dan urutan panggilannya. Yang kurang adalah penghubung antara keluhan pengguna dan barisnya. Beri setiap permintaan nomor pendek:
```php
<?php
// src/Catatan.php
declare(strict_types=1);

namespace Warung;

use Throwable;

final readonly class Catatan
{
    public string $nomor;

    public function __construct(private string $file)
    {
        $this->nomor = bin2hex(random_bytes(4));
    }

    public function galat(Throwable $e): void
    {
        $this->tulis("galat", ["pesan" => $e->getMessage(), "letak" => basename($e->getFile()) . ":" . $e->getLine()]);
    }

    public function tulis(string $kejadian, array $isi = []): void
    {
        $baris = json_encode(["waktu" => date("c"), "nomor" => $this->nomor, "kejadian" => $kejadian, ...$isi], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PARTIAL_OUTPUT_ON_ERROR);
        file_put_contents($this->file, "$baris\n", FILE_APPEND | LOCK_EX);
    }
}
```
```php
<?php
$c = new Warung\Catatan("/tmp/warung.log");
@unlink("/tmp/warung.log");
$c->tulis("pesanan", ["kode" => "K7Q2MNPR4T", "total" => 61000]);
$isi = json_decode(file_get_contents("/tmp/warung.log"), true);
echo $isi["kejadian"], " ", $isi["total"], " ", strlen($isi["nomor"]), "\n";
```
```out
pesanan 61000 8
```
Untuk memakainya, ubah tiga tempat. Pertama, di `src/rakit.php`, buat catatannya tepat setelah `$akar`:
```php
$catatan = new Catatan("$akar/catatan.log");
```
Lalu kirimkan nomornya ke semua tampilan, dan pakai `galat` sebagai pencatat:
```php
"sesi" => $sesi, "nomor" => $catatan->nomor, "csrf" => $w->ambil(Csrf::class), "akun" => $w->ambil(Akun::class),
```
```php
return new Aplikasi($rute, $w->ambil(Tampilan::class), $catatan->galat(...));
```
Terakhir, tambahkan di `tampilan/galat.php`:
```html
<?php if ($status >= 500): ?><p>Nomor laporan: <?= e($nomor) ?></p><?php endif ?>
```
Pengguna tinggal menyebut nomornya, dan kamu mencarinya di `catatan.log`. Masukkan file itu ke `.gitignore`.
### Yang tidak boleh masuk catatan
Kata sandi, token, isi cookie, dan nomor kartu. Catatan sering dibaca lebih banyak orang daripada database.
### Melihat isi variabel
: var_dump lalu exit :: Cepat, tetapi harus dihapus lagi.
: Xdebug :: Menghentikan program di baris pilihanmu, lalu memperlihatkan semua variabelnya. Sepadan untuk bug yang rumit.
?? fp-telusur-lapis | tulis | Menentukan lapisan | 30 | javascript
Tulis `lapisan(status)`. Hasilnya `"browser"` kalau `status` bernilai `null`, `"server"` untuk 500 ke atas, `"kiriman"` untuk 400 sampai 499, dan `"data atau tampilan"` untuk yang lain.
```solve
function lapisan(status) {
  if (status === null) return "browser";
  if (status >= 500) return "server";
  return status >= 400 ? "kiriman" : "data atau tampilan";
}
```
= [null, 503, 422, 200].map((s) => lapisan(s)) ==> ["browser","server","kiriman","data atau tampilan"] :: Setiap keadaan menunjuk lapisan yang tepat
* Periksa dari yang terbesar.
