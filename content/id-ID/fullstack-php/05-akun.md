# Akun dan hak akses
## fp-daftar | Membuat akun | Kata sandi yang tidak pernah tersimpan. | 11 | php-passwordhash,owasp-password,php-enum
Tabelnya:
```php
<?php
// migrasi/002_pengguna.php
return [
    "CREATE TABLE pengguna (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nama VARCHAR(60) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        sandi VARCHAR(255) NOT NULL,
        peran ENUM('pembeli', 'dapur', 'admin') NOT NULL DEFAULT 'pembeli',
        dibuat TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )",
];
```
Kolom `sandi` berisi **hash**, hasil perhitungan satu arah. Kalau databasemu bocor, pencurinya tidak langsung mendapat kata sandi pelangganmu.
```php
<?php
// src/Akun/Peran.php
declare(strict_types=1);

namespace Warung\Akun;

enum Peran: string
{
    case Pembeli = "pembeli";
    case Dapur = "dapur";
    case Admin = "admin";
}
```
```php
<?php
// src/Akun/Pengguna.php
declare(strict_types=1);

namespace Warung\Akun;

final readonly class Pengguna
{
    public function __construct(
        public int $id,
        public string $nama,
        public string $email,
        public Peran $peran,
        /** Berubah setiap kali kata sandinya diganti. */
        public string $sidik,
    ) {
    }

    public static function dari(array $b): self
    {
        return new self($b["id"], $b["nama"], $b["email"], Peran::from($b["peran"]), hash("sha256", $b["sandi"]));
    }
}
```
Objek ini tidak membawa hash kata sandinya, jadi tidak mungkin ikut tercetak atau terkirim sebagai JSON.
```php
<?php
// src/Akun/TokoPengguna.php
declare(strict_types=1);

namespace Warung\Akun;

use PDO;
use PDOException;

final readonly class TokoPengguna
{
    /** Hash palsu, supaya email yang tidak terdaftar diperiksa sama lamanya. */
    private const string PALSU = '$2y$12$xSPJFfN4.JlCHXBbTzfUdu553.BqgZxYpx416e/x1nrQd6DgBTrYO';

    public function __construct(private PDO $db)
    {
    }

    /** @return ?Pengguna null kalau emailnya sudah terdaftar */
    public function daftar(string $nama, string $email, #[\SensitiveParameter] string $sandi, Peran $peran = Peran::Pembeli): ?Pengguna
    {
        try {
            $this->db->prepare("INSERT INTO pengguna (nama, email, sandi, peran) VALUES (?, ?, ?, ?)")
                ->execute([$nama, $email, password_hash($sandi, PASSWORD_DEFAULT), $peran->value]);
        } catch (PDOException $e) {
            if (($e->errorInfo[1] ?? 0) === 1062) return null;
            throw $e;
        }
        return $this->menurutId((int) $this->db->lastInsertId());
    }

    public function menurutId(int $id): ?Pengguna
    {
        $q = $this->db->prepare("SELECT * FROM pengguna WHERE id = ?");
        $q->execute([$id]);
        $baris = $q->fetch();
        return $baris ? Pengguna::dari($baris) : null;
    }

    public function cocok(string $email, #[\SensitiveParameter] string $sandi): ?Pengguna
    {
        $q = $this->db->prepare("SELECT * FROM pengguna WHERE email = ?");
        $q->execute([$email]);
        $baris = $q->fetch();
        if (!password_verify($sandi, $baris["sandi"] ?? self::PALSU) || !$baris) return null;
        if (password_needs_rehash($baris["sandi"], PASSWORD_DEFAULT)) {
            $this->gantiSandi($baris["id"], $sandi);
            return $this->menurutId($baris["id"]);
        }
        return Pengguna::dari($baris);
    }

    public function gantiSandi(int $id, #[\SensitiveParameter] string $sandi): void
    {
        $this->db->prepare("UPDATE pengguna SET sandi = ? WHERE id = ?")->execute([password_hash($sandi, PASSWORD_DEFAULT), $id]);
    }
}
```
```php
<?php
use Warung\Akun\TokoPengguna;

(new Warung\Migrasi($db, __DIR__ . "/migrasi"))->jalankan();
$toko = new TokoPengguna($db);
$sabrina = $toko->daftar("Sabrina", "sabrina@contoh.id", "kopi susu tiap pagi");

echo $sabrina->nama, " ", $sabrina->peran->value, "\n";
var_dump($toko->daftar("Sabrina lain", "sabrina@contoh.id", "sandi yang lain lagi"));
var_dump($toko->cocok("sabrina@contoh.id", "salah"), $toko->cocok("sabrina@contoh.id", "kopi susu tiap pagi")?->id);
```
```out
Sabrina pembeli
NULL
NULL
int(1)
```
### Aturan kata sandi
- Minimal 12 huruf, paling banyak 72 **byte**. Lebih dari itu diabaikan oleh bcrypt.
- Tidak perlu memaksa simbol dan huruf besar. Kalimat panjang lebih kuat dan lebih mudah diingat.
- Izinkan menempel dari pengelola sandi.
### Waktu yang sama
Tanpa hash palsu, email yang tidak terdaftar dijawab jauh lebih cepat. Dari selisihnya, orang bisa tahu siapa saja pelangganmu.
### SensitiveParameter
Kalau terjadi kesalahan, PHP mencatat isi masukan setiap fungsi. Atribut ini mengganti isinya, supaya kata sandi tidak masuk catatan.
! String data, right truncated: 1406 Data too long for column 'sandi' | Kolomnya terlalu pendek. | Panjang hash bisa bertambah di versi PHP berikutnya. | Pakai `VARCHAR(255)`.
?? fp-daftar-hash | perbaiki | Kata sandi yang terbaca | 25
Simpan hasil `password_hash` dengan `PASSWORD_DEFAULT`, bukan kata sandi aslinya.
```start
<?php

$q->execute([$email, $sandi]);
```
```solve
<?php

$q->execute([$email, password_hash($sandi, PASSWORD_DEFAULT)]);
```
~ password_hash( $sandi , PASSWORD_DEFAULT ) :: Yang tersimpan adalah hash
* Jangan memakai `md5` atau `sha1` untuk kata sandi.
## fp-masuk | Masuk dan keluar | Nomor sesi baru, dan sesi yang ikut mati saat sandi diganti. | 12 | php-regenerate,owasp-session,owasp-auth
Kelas `Akun` menjawab: siapa yang sedang membuka halaman ini?
```php
<?php
// src/Akun/Akun.php
declare(strict_types=1);

namespace Warung\Akun;

use Warung\Sesi;

final class Akun
{
    private ?Pengguna $kini = null;

    public function __construct(private readonly Sesi $sesi, private readonly TokoPengguna $toko)
    {
    }

    public function masuk(Pengguna $u): void
    {
        $this->sesi->perbarui();
        $this->sesi->hapus("csrf");
        $this->sesi->isi("pengguna", ["id" => $u->id, "sidik" => $u->sidik]);
        $this->kini = $u;
    }

    public function keluar(): void
    {
        $this->sesi->hapus("pengguna");
        $this->sesi->hapus("csrf");
        $this->sesi->perbarui();
        $this->kini = null;
    }

    public function sekarang(): ?Pengguna
    {
        $ingat = $this->sesi->ambil("pengguna");
        if (!$ingat) return null;
        $this->kini ??= $this->toko->menurutId($ingat["id"]);
        if ($this->kini?->sidik !== $ingat["sidik"]) $this->keluar();
        return $this->kini;
    }
}
```
### Mengapa nomor sesinya diganti?
Penyerang bisa menanam nomor sesi buatannya di browser korban sebelum korban masuk. Kalau nomornya tetap sama sesudah masuk, penyerang ikut masuk. `session_regenerate_id(true)` memutusnya.
### Sidik kata sandi
Sesi menyimpan sidik dari hash saat masuk. Begitu kata sandi diganti, sidiknya berbeda, dan semua perangkat lain otomatis keluar. Inilah yang diharapkan orang saat HP-nya hilang.
### Rutenya
```php
<?php
// rute/akun.php
declare(strict_types=1);

use Warung\Akun\{Akun, TokoPengguna};
use Warung\Http\{Jawaban, Permintaan, Rute};
use Warung\{Periksa, Sesi, Tampilan, Wadah};

return function (Rute $r, Wadah $w): void {
    $tampil = fn (string $nama, string $judul, array $nilai = [], array $galat = []) => Jawaban::html(
        $w->ambil(Tampilan::class)->halaman($nama, ["judul" => $judul, "nilai" => $nilai, "galat" => $galat]), $galat ? 422 : 200,
    );
    $aman = fn (string $ke) => preg_match("#^/(?![/\\\\])[^\\x00-\\x1f]*$#", $ke) ? $ke : "/";

    $r->get("/daftar", fn () => $tampil("daftar-akun", "Buat akun"));
    $r->post("/daftar", function (Permintaan $p) use ($w, $tampil) {
        $cek = (new Periksa($p))->teks("nama", "Nama", 60)->email("email");
        $sandi = is_string($p->isian["sandi"] ?? null) ? $p->isian["sandi"] : "";
        if (mb_strlen($sandi) < 12) $cek->salah("sandi", "Kata sandi paling sedikit 12 huruf");
        if (strlen($sandi) > 72) $cek->salah("sandi", "Kata sandi terlalu panjang");
        if ($cek->sah()) {
            $u = $w->ambil(TokoPengguna::class)->daftar($cek->nilai["nama"], $cek->nilai["email"], $sandi);
            if ($u) {
                $w->ambil(Akun::class)->masuk($u);
                $w->ambil(Sesi::class)->isi("pesan", "Selamat datang, $u->nama");
                return Jawaban::alihkan("/");
            }
            $cek->salah("email", "Email ini tidak bisa dipakai. Sudah punya akun? Coba masuk.");
        }
        return $tampil("daftar-akun", "Buat akun", $cek->nilai, $cek->galat);
    });

    $r->get("/masuk", fn (Permintaan $p) => $tampil("masuk", "Masuk", ["ke" => $aman($p->cari("ke"))]));
    $r->post("/masuk", function (Permintaan $p) use ($w, $tampil, $aman) {
        $email = mb_strtolower($p->teks("email"));
        $sandi = is_string($p->isian["sandi"] ?? null) ? $p->isian["sandi"] : "";
        $ke = $aman($p->teks("ke"));
        $u = $w->ambil(TokoPengguna::class)->cocok($email, $sandi);
        if (!$u) return $tampil("masuk", "Masuk", ["email" => $email, "ke" => $ke], ["email" => "Email atau kata sandi salah"]);
        $w->ambil(Akun::class)->masuk($u);
        return Jawaban::alihkan($ke);
    });
    $r->post("/keluar", function () use ($w) {
        $w->ambil(Akun::class)->keluar();
        return Jawaban::alihkan("/");
    });
};
```
: Email atau kata sandi salah :: Jangan menyebut yang mana. Pesan "email tidak terdaftar" memberi tahu orang lain siapa pelangganmu.
: Kata sandi tidak di-trim :: Spasi di awal atau akhir boleh menjadi bagian kata sandi, jadi dibaca langsung dari `isian`.
### Tampilannya
```php
<?php // tampilan/masuk.php ?>
<h1>Masuk</h1>
<form method="post" action="/masuk">
  <?= $csrf->kolom() ?>
  <input type="hidden" name="ke" value="<?= e($nilai["ke"] ?? "/") ?>">
  <?= $this->potongan("kolom", ["nama" => "email", "label" => "Email", "jenis" => "email", "lengkapi" => "username", "nilai" => $nilai, "galat" => $galat]) ?>
  <?= $this->potongan("kolom", ["nama" => "sandi", "label" => "Kata sandi", "jenis" => "password", "lengkapi" => "current-password", "nilai" => [], "galat" => $galat]) ?>
  <button class="tombol">Masuk</button>
</form>
<p>Belum punya akun? <a href="/daftar">Buat akun</a>. <a href="/lupa">Lupa kata sandi?</a></p>
```
```php
<?php // tampilan/daftar-akun.php ?>
<h1>Buat akun</h1>
<form method="post" action="/daftar">
  <?= $csrf->kolom() ?>
  <?= $this->potongan("kolom", ["nama" => "nama", "label" => "Nama", "lengkapi" => "name", "nilai" => $nilai, "galat" => $galat]) ?>
  <?= $this->potongan("kolom", ["nama" => "email", "label" => "Email", "jenis" => "email", "lengkapi" => "username", "nilai" => $nilai, "galat" => $galat]) ?>
  <?= $this->potongan("kolom", ["nama" => "sandi", "label" => "Kata sandi, paling sedikit 12 huruf", "jenis" => "password", "lengkapi" => "new-password", "nilai" => [], "galat" => $galat]) ?>
  <button class="tombol">Buat akun</button>
</form>
```
Kata sandi tidak pernah ditulis kembali ke halaman. `autocomplete` yang tepat membuat HP menawarkan sandi yang tersimpan.

Tampilkan menunya di kepala halaman. Bingkainya sekarang:
```php
<?php // tampilan/bingkai.php ?>
<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf" content="<?= e($csrf->token()) ?>">
    <title><?= e($judul) ?></title>
    <link rel="stylesheet" href="/gaya.css">
    <script type="module" src="/app.js"></script>
  </head>
  <body>
    <header class="kepala">
      <a class="merek" href="/">Warung</a>
      <a href="/keranjang">Keranjang (<span id="jumlah"><?= e(array_sum($sesi->ambil("keranjang", []))) ?></span>)</a>
      <?php $u = $akun->sekarang(); ?>
      <?php if ($u && $u->peran->value !== "pembeli"): ?><a href="/dapur">Dapur</a><?php endif ?>
      <?php if ($u?->peran->value === "admin"): ?><a href="/admin/menu">Menu</a><a href="/admin/laporan">Laporan</a><?php endif ?>
      <?php if ($u): ?>
      <form method="post" action="/keluar"><?= $csrf->kolom() ?><button>Keluar</button></form>
      <?php else: ?>
      <a href="/masuk">Masuk</a>
      <?php endif ?>
    </header>
    <main class="isi">
      <p id="info" role="status"<?= ($pesan = $sesi->sekali("pesan")) ? ' class="pesan"' : "" ?>><?= e($pesan) ?></p>
      <?= $isi ?>
    </main>
  </body>
</html>
```
Di `src/rakit.php`, tambahkan `akun` ke data bersama milik `Tampilan`:
```php
<?php
// src/rakit.php
declare(strict_types=1);

namespace Warung;

use Closure;
use PDO;
use Pdo\Mysql;
use Warung\Akun\Akun;
use Warung\Http\Rute;

/** @param Closure(): PDO $sambung */
function rakit(array $atur, Closure $sambung, Sesi $sesi): Aplikasi
{
    $akar = dirname(__DIR__);
    $w = new Wadah();
    $w->pasang(PDO::class, $sambung);
    $w->pasang(Sesi::class, fn () => $sesi);
    $w->pasang(Tampilan::class, fn (Wadah $w) => new Tampilan("$akar/tampilan", [
        "sesi" => $sesi, "csrf" => $w->ambil(Csrf::class), "akun" => $w->ambil(Akun::class),
    ]));

    $rute = new Rute();
    $rute->jaga($w->ambil(Csrf::class)->jaga(...));
    foreach (glob("$akar/rute/*.php") as $file) (require $file)($rute, $w, $atur);

    return new Aplikasi($rute, $w->ambil(Tampilan::class), fn ($e) => error_log((string) $e));
}

function sambung(array $db): PDO
{
    return new PDO($db["dsn"], $db["pengguna"], $db["sandi"], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        Mysql::ATTR_INIT_COMMAND => "SET time_zone = '+07:00'",
    ]);
}
```
Mulai sekarang seluruh jalurnya bisa dijalankan tanpa browser:
```php
<?php
use Warung\Http\Permintaan;
use Warung\Sesi;

$data = ["csrf" => "t"];
$kirim = function (string $jalur, array $isian) use (&$data, $db) {
    $j = Warung\rakit([], fn () => $db, new Sesi($data))->tangani(new Permintaan("POST", $jalur, isian: $isian + ["csrf" => $data["csrf"] ?? ""]));
    echo $j->status, " ", $j->kepala["Location"] ?? "", " ", isset($data["pengguna"]) ? "masuk" : "tamu", "\n";
    $data["csrf"] ??= "t";
};
$kirim("/daftar", ["nama" => "Sabrina", "email" => "Sabrina@Contoh.id", "sandi" => "kopi susu tiap pagi"]);
$kirim("/keluar", []);
$kirim("/masuk", ["email" => "sabrina@contoh.id", "sandi" => "tebakan", "ke" => "/keranjang"]);
$kirim("/masuk", ["email" => "sabrina@contoh.id", "sandi" => "kopi susu tiap pagi", "ke" => "/keranjang"]);
```
```out
303 / masuk
303 / tamu
422  tamu
303 /keranjang masuk
```
! Setelah masuk, halaman berikutnya kembali menjadi tamu | Cookie sesinya tidak tersimpan. | `cookie_secure` menyala, tetapi situsnya dibuka lewat `http://`. | Di komputermu, isi `alamat` dengan `http://localhost:8000`.
?? fp-masuk-pesan | perbaiki | Pesan yang membocorkan | 25
Kedua kegagalan ini harus menghasilkan pesan yang sama: `Email atau kata sandi salah`.
```start
<?php

if (!$baris) return "Email tidak terdaftar";
if (!password_verify($sandi, $baris["sandi"])) return "Kata sandi salah";
```
```solve
<?php

if (!$baris) return "Email atau kata sandi salah";
if (!password_verify($sandi, $baris["sandi"])) return "Email atau kata sandi salah";
```
~ if ( !$baris ) return "Email atau kata sandi salah"; :: Email yang tidak terdaftar tidak disebut
~ $baris["sandi"] ) ) return "Email atau kata sandi salah"; :: Sandi yang salah memakai pesan yang sama
* Salin kalimat yang sama ke kedua baris.
## fp-peran | Peran dan hak | Dapur melihat antrean, admin mengelola menu. | 10 | owasp-authz,owasp-idor,php-enum
Menyembunyikan tautan bukan pengamanan. Siapa pun bisa mengetik `/admin/menu` sendiri. Haknya harus diperiksa di server, di setiap alamat.
```php
<?php
// src/Akun/Jaga.php
declare(strict_types=1);

namespace Warung\Akun;

use Closure;
use Warung\Http\{Galat, Jawaban, Permintaan};

final readonly class Jaga
{
    public function __construct(private Akun $akun)
    {
    }

    /** Tanpa peran berarti cukup masuk. */
    public function peran(Peran ...$boleh): Closure
    {
        return function (Permintaan $p, Closure $lanjut) use ($boleh): Jawaban {
            $u = $this->akun->sekarang();
            if (!$u && $p->mauJson()) throw new Galat(401, "Masuk dulu");
            if (!$u) return Jawaban::alihkan("/masuk?ke=" . rawurlencode($p->metode === "GET" ? $p->jalur : "/"));
            if ($boleh && !in_array($u->peran, $boleh, true)) throw new Galat(403, "Halaman ini bukan untuk akunmu");
            return $lanjut($p);
        };
    }
}
```
: 401 :: Belum dikenal. Masuk dulu.
: 403 :: Dikenal, tetapi tidak berhak.
### Mengunci alamat admin
Satu penjaga untuk seluruh awalan `/admin/` lebih aman daripada memasangnya satu per satu, karena halaman baru otomatis ikut terkunci. File `rute/kunci.php`:
```php
<?php
// rute/kunci.php
declare(strict_types=1);

use Warung\Akun\{Jaga, Peran};
use Warung\Http\{Permintaan, Rute};
use Warung\Wadah;

return function (Rute $r, Wadah $w): void {
    $admin = $w->ambil(Jaga::class)->peran(Peran::Admin);
    $r->jaga(fn (Permintaan $p, Closure $lanjut) => str_starts_with($p->jalur, "/admin") ? $admin($p, $lanjut) : $lanjut($p));
};
```
### Admin pertama
Jangan membuat halaman pendaftaran admin. Buat perintah yang hanya bisa dijalankan dari server:
```php
<?php
// bin/buat-admin.php
declare(strict_types=1);

require __DIR__ . "/../vendor/autoload.php";
$db = Warung\sambung((require __DIR__ . "/../.env.php")["db"]);

[, $nama, $email] = $argv + [1 => "", 2 => ""];
if ($nama === "" || !filter_var($email, FILTER_VALIDATE_EMAIL)) exit("Cara pakai: php bin/buat-admin.php \"Nama\" email@contoh.id\n");

$sandi = bin2hex(random_bytes(9));
$u = (new Warung\Akun\TokoPengguna($db))->daftar($nama, strtolower($email), $sandi, Warung\Akun\Peran::Admin);
echo $u ? "Kata sandi: $sandi\n" : "Email itu sudah terdaftar\n";
```
```php
<?php
use Warung\Akun\{Peran, TokoPengguna};
use Warung\Http\Permintaan;
use Warung\Sesi;

$toko = new TokoPengguna($db);
$orang = [null, $toko->daftar("Sabrina", "sabrina@contoh.id", "kopi susu tiap pagi"), $toko->daftar("Ibu", "ibu@contoh.id", "warung buka jam tujuh", Peran::Admin)];

foreach ($orang as $u) {
    $data = $u ? ["pengguna" => ["id" => $u->id, "sidik" => $u->sidik]] : [];
    $j = Warung\rakit([], fn () => $db, new Sesi($data))->tangani(new Permintaan("GET", "/admin/menu"));
    echo $u->nama ?? "Tamu", ": ", $j->status, " ", $j->kepala["Location"] ?? "", "\n";
}
```
```out
Tamu: 303 /masuk?ke=%2Fadmin%2Fmenu
Sabrina: 403
Ibu: 200 
```
### Milik siapa?
Peran saja tidak cukup. Pembeli boleh melihat pesanan, tetapi hanya **miliknya**. Syaratnya ditulis di SQL:
```sql
SELECT * FROM pesanan WHERE id = ? AND pengguna_id = ?
```
Tanpa syarat kedua, mengganti angka di alamat membuka pesanan orang lain. Celah ini termasuk yang paling sering ditemukan.
?? fp-peran-pemilik | perbaiki | Pesanan orang lain | 30
Tambahkan syarat `pengguna_id` supaya hanya pemiliknya yang bisa membuka. Idnya ada di `$u->id`.
```start
<?php

$q = $db->prepare("SELECT * FROM pesanan WHERE id = ?");
$q->execute([$id]);
```
```solve
<?php

$q = $db->prepare("SELECT * FROM pesanan WHERE id = ? AND pengguna_id = ?");
$q->execute([$id, $u->id]);
```
~ WHERE id = ? AND pengguna_id = ? :: Pemiliknya ikut diperiksa
~ execute( [ $id , $u->id ] ) :: Kedua nilainya terkirim
* Urutan nilainya sama dengan urutan tanda tanyanya.
?? fp-peran-status | tulis | 401 atau 403? | 25 | javascript
Tulis `periksa(pengguna, boleh)`. Hasilnya 401 kalau `pengguna` bernilai `null`, 403 kalau `pengguna.peran` tidak ada di array `boleh`, dan 200 selain itu.
```solve
function periksa(pengguna, boleh) {
  if (!pengguna) return 401;
  return boleh.includes(pengguna.peran) ? 200 : 403;
}
```
= [periksa(null, ["admin"]), periksa({ peran: "pembeli" }, ["admin"]), periksa({ peran: "admin" }, ["admin", "dapur"])] ==> [401,403,200] :: Ketiga keadaan dibedakan
* Periksa yang belum masuk lebih dulu.
## fp-batas | Membatasi percobaan | Menahan penebak kata sandi. | 9 | owasp-auth,mdn-429,my-index
Tanpa batas, sebuah program bisa mencoba ribuan kata sandi per menit. Catat percobaan yang gagal, lalu tolak kalau terlalu sering.
```php
<?php
// migrasi/003_percobaan.php
return [
    "CREATE TABLE percobaan (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        kunci CHAR(64) NOT NULL,
        waktu DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX (kunci, waktu)
    )",
];
```
```php
<?php
// src/Batas.php
declare(strict_types=1);

namespace Warung;

use PDO;
use Warung\Http\Galat;

final readonly class Batas
{
    public function __construct(private PDO $db)
    {
    }

    /** Menolak kalau $kunci sudah dicatat $maks kali dalam $menit terakhir. */
    public function periksa(string $kunci, int $maks, int $menit): void
    {
        $q = $this->db->prepare("SELECT COUNT(*) FROM percobaan WHERE kunci = ? AND waktu > NOW() - INTERVAL ? MINUTE");
        $q->execute([hash("sha256", $kunci), $menit]);
        if ($q->fetchColumn() >= $maks) {
            throw new Galat(429, "Terlalu banyak percobaan. Coba lagi dalam $menit menit.", ["Retry-After" => (string) ($menit * 60)]);
        }
    }

    public function catat(string $kunci): void
    {
        $this->db->prepare("INSERT INTO percobaan (kunci) VALUES (?)")->execute([hash("sha256", $kunci)]);
        if (random_int(1, 100) === 1) $this->db->exec("DELETE FROM percobaan WHERE waktu < NOW() - INTERVAL 1 DAY");
    }

    public function lupakan(string $kunci): void
    {
        $this->db->prepare("DELETE FROM percobaan WHERE kunci = ?")->execute([hash("sha256", $kunci)]);
    }
}
```
### Memakainya saat masuk
Di `rute/akun.php`, tepat sebelum `cocok` dipanggil:
```php
$batas = $w->ambil(Batas::class);
$batas->periksa("ip:$p->ip", 30, 15);
$batas->periksa("masuk:$email:$p->ip", 5, 15);
```
Lalu kalau gagal, catat keduanya. Kalau berhasil, lupakan catatan emailnya:
```php
if (!$u) {
    $batas->catat("ip:$p->ip");
    $batas->catat("masuk:$email:$p->ip");
}
```
### Dua kunci, dua maksud
: email dan IP :: Menahan orang yang menebak satu akun.
: IP saja :: Menahan orang yang mencoba satu kata sandi ke ratusan akun.

Jangan mengunci hanya berdasarkan email. Orang iseng bisa mengunci akun orang lain dengan sengaja salah lima kali.
```php
<?php
(new Warung\Migrasi($db, __DIR__ . "/migrasi"))->jalankan();
$batas = new Warung\Batas($db);

for ($i = 1; $i <= 4; $i++) {
    try {
        $batas->periksa("masuk:sabrina", 3, 15);
        $batas->catat("masuk:sabrina");
        echo "percobaan $i diperiksa\n";
    } catch (Warung\Http\Galat $g) {
        echo $g->status, " ", $g->getMessage(), " Retry-After: ", $g->kepala["Retry-After"], "\n";
    }
}
```
```out
percobaan 1 diperiksa
percobaan 2 diperiksa
percobaan 3 diperiksa
429 Terlalu banyak percobaan. Coba lagi dalam 15 menit. Retry-After: 900
```
### Di belakang Cloudflare atau Nginx
`REMOTE_ADDR` berisi alamat perantaranya, sehingga semua pengunjung tampak sama. Atur `real_ip` di Nginx. Jangan langsung percaya `X-Forwarded-For`, karena siapa pun bisa mengirimnya.
### Tempat lain yang perlu dibatasi
Lupa kata sandi, pendaftaran, dan pengiriman pesan. Pakai kelas yang sama dengan kunci berbeda.
?? fp-batas-kepala | isi | Jawaban 429 | 25
Lengkapi supaya pengunjung diminta menunggu 10 menit.
```start
<?php

throw new Galat(___, "Terlalu banyak percobaan", ["Retry-After" => "___"]);
```
```solve
<?php

throw new Galat(429, "Terlalu banyak percobaan", ["Retry-After" => "600"]);
```
~ new Galat( 429 , :: Statusnya tepat
~ [ "Retry-After" => "600" ] :: Lamanya ditulis dalam detik
* `Retry-After` memakai detik.
## fp-lupa | Lupa kata sandi dan email | Tautan sekali pakai yang cepat kedaluwarsa. | 13 | owasp-forgot,php-randombytes,phpmailer
Alurnya: pengguna menulis email, server mengirim tautan berisi token acak, lalu pengguna membuat kata sandi baru.
```php
<?php
// migrasi/004_atur_ulang.php
return [
    "CREATE TABLE atur_ulang (
        token CHAR(64) PRIMARY KEY,
        pengguna_id INT NOT NULL,
        habis DATETIME NOT NULL,
        FOREIGN KEY (pengguna_id) REFERENCES pengguna(id) ON DELETE CASCADE
    )",
];
```
### Pengirim email yang bisa diganti
```php
<?php
// src/Surat/Surat.php
declare(strict_types=1);

namespace Warung\Surat;

interface Surat
{
    public function kirim(string $ke, string $judul, string $isi): void;
}
```
Saat belajar, surat cukup ditulis ke file:
```php
<?php
// src/Surat/SuratCatatan.php
declare(strict_types=1);

namespace Warung\Surat;

final readonly class SuratCatatan implements Surat
{
    public function __construct(private string $file)
    {
    }

    public function kirim(string $ke, string $judul, string $isi): void
    {
        if (!is_dir(dirname($this->file))) mkdir(dirname($this->file), 0755, true);
        file_put_contents($this->file, "Kepada: $ke\nJudul: $judul\n\n$isi\n\n", FILE_APPEND | LOCK_EX);
    }
}
```
Di server, pakai SMTP lewat paket **PHPMailer**. Pasang dengan `composer require phpmailer/phpmailer`:
```php
<?php
// src/Surat/SuratSmtp.php
declare(strict_types=1);

namespace Warung\Surat;

use PHPMailer\PHPMailer\PHPMailer;

final readonly class SuratSmtp implements Surat
{
    /** @param array{host: string, pengguna: string, sandi: string, dari: string} $atur */
    public function __construct(private array $atur)
    {
    }

    public function kirim(string $ke, string $judul, string $isi): void
    {
        $m = new PHPMailer(true);
        $m->isSMTP();
        $m->Host = $this->atur["host"];
        $m->Port = 587;
        $m->SMTPAuth = true;
        $m->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $m->Username = $this->atur["pengguna"];
        $m->Password = $this->atur["sandi"];
        $m->CharSet = PHPMailer::CHARSET_UTF8;
        $m->setFrom($this->atur["dari"], "Warung");
        $m->addAddress($ke);
        $m->Subject = $judul;
        $m->Body = $isi;
        $m->send();
    }
}
```
Fungsi bawaan `mail()` sering berakhir di folder spam, karena tidak membawa tanda pengenal pengirim. Pakai layanan SMTP, dan pasang SPF serta DKIM di domainmu.
### Tokennya
```php
<?php
// src/Akun/AturUlang.php
declare(strict_types=1);

namespace Warung\Akun;

use PDO;

final readonly class AturUlang
{
    public function __construct(private PDO $db, private TokoPengguna $toko)
    {
    }

    /** @return ?string token untuk dikirim, atau null kalau emailnya tidak terdaftar */
    public function buat(string $email): ?string
    {
        $q = $this->db->prepare("SELECT id FROM pengguna WHERE email = ?");
        $q->execute([$email]);
        $id = $q->fetchColumn();
        if ($id === false) return null;

        $token = bin2hex(random_bytes(32));
        $this->db->prepare("DELETE FROM atur_ulang WHERE pengguna_id = ? OR habis < NOW()")->execute([$id]);
        $this->db->prepare("INSERT INTO atur_ulang (token, pengguna_id, habis) VALUES (?, ?, NOW() + INTERVAL 30 MINUTE)")
            ->execute([hash("sha256", $token), $id]);
        return $token;
    }

    public function pakai(string $token, #[\SensitiveParameter] string $sandi): bool
    {
        $this->db->beginTransaction();
        try {
            $q = $this->db->prepare("SELECT pengguna_id FROM atur_ulang WHERE token = ? AND habis > NOW() FOR UPDATE");
            $q->execute([hash("sha256", $token)]);
            $id = $q->fetchColumn();
            if ($id !== false) {
                $this->toko->gantiSandi($id, $sandi);
                $this->db->prepare("DELETE FROM atur_ulang WHERE pengguna_id = ?")->execute([$id]);
            }
            $this->db->commit();
            return $id !== false;
        } catch (\Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }
}
```
1. Yang tersimpan adalah **hash** tokennya. Isi database yang bocor tidak bisa dipakai mengganti sandi.
2. Berlaku 30 menit dan hanya sekali.
3. Karena sidik di sesi berubah, semua perangkat lama ikut keluar.
### Rutenya
```php
<?php
// rute/lupa.php
declare(strict_types=1);

use Warung\Akun\AturUlang;
use Warung\Http\{Jawaban, Permintaan, Rute};
use Warung\Surat\{Surat, SuratCatatan, SuratSmtp};
use Warung\{Batas, Sesi, Tampilan, Wadah};

return function (Rute $r, Wadah $w, array $atur): void {
    $w->pasang(Surat::class, fn () => isset($atur["smtp"]) ? new SuratSmtp($atur["smtp"]) : new SuratCatatan(dirname(__DIR__) . "/catatan/surat.txt"));
    $tampil = fn (string $token, array $galat = []) => Jawaban::html(
        $w->ambil(Tampilan::class)->halaman("lupa", ["judul" => "Kata sandi baru", "token" => $token, "galat" => $galat]), $galat ? 422 : 200,
    )->dengan(["Referrer-Policy" => "no-referrer"]);

    $r->get("/lupa", fn () => $tampil(""));
    $r->post("/lupa", function (Permintaan $p) use ($w, $atur) {
        $email = mb_strtolower($p->teks("email"));
        $batas = $w->ambil(Batas::class);
        $batas->periksa("lupa:$p->ip", 5, 60);
        $batas->catat("lupa:$p->ip");
        $token = $w->ambil(AturUlang::class)->buat($email);
        if ($token) $w->ambil(Surat::class)->kirim($email, "Kata sandi baru", "Buka tautan ini dalam 30 menit:\n{$atur['alamat']}/lupa/$token\n\nAbaikan surat ini kalau bukan kamu yang meminta.");
        $w->ambil(Sesi::class)->isi("pesan", "Kalau email itu terdaftar, tautannya sudah kami kirim.");
        return Jawaban::alihkan("/masuk");
    });
    $r->get("/lupa/{token}", fn (Permintaan $p, string $token) => $tampil($token));
    $r->post("/lupa/{token}", function (Permintaan $p, string $token) use ($w, $tampil) {
        $sandi = is_string($p->isian["sandi"] ?? null) ? $p->isian["sandi"] : "";
        if (mb_strlen($sandi) < 12 || strlen($sandi) > 72) return $tampil($token, ["sandi" => "Kata sandi paling sedikit 12 huruf"]);
        if (!$w->ambil(AturUlang::class)->pakai($token, $sandi)) return $tampil("", ["email" => "Tautan ini sudah tidak berlaku. Minta yang baru."]);
        $w->ambil(Sesi::class)->isi("pesan", "Kata sandi diganti. Silakan masuk.");
        return Jawaban::alihkan("/masuk");
    });
};
```
```php
<?php // tampilan/lupa.php ?>
<h1>Kata sandi baru</h1>
<form method="post" action="/lupa<?= $token ? "/" . e($token) : "" ?>">
  <?= $csrf->kolom() ?>
  <?php if ($token): ?>
  <?= $this->potongan("kolom", ["nama" => "sandi", "label" => "Kata sandi baru, paling sedikit 12 huruf", "jenis" => "password", "lengkapi" => "new-password", "nilai" => [], "galat" => $galat]) ?>
  <button class="tombol">Simpan</button>
  <?php else: ?>
  <?= $this->potongan("kolom", ["nama" => "email", "label" => "Email", "jenis" => "email", "lengkapi" => "username", "nilai" => [], "galat" => $galat]) ?>
  <button class="tombol">Kirim tautan</button>
  <?php endif ?>
</form>
```
: Pesan yang sama :: Jawabannya tidak memberi tahu apakah emailnya terdaftar.
: Alamat dari pengaturan :: Tautan memakai `$atur["alamat"]`. Header `Host` bisa dipalsukan, dan tokennya bisa terkirim ke situs lain.
: no-referrer :: Token di alamat tidak ikut terkirim saat halaman ini memuat situs lain.
```php
<?php
use Warung\Akun\{AturUlang, TokoPengguna};

(new Warung\Migrasi($db, __DIR__ . "/migrasi"))->jalankan();
$toko = new TokoPengguna($db);
$toko->daftar("Sabrina", "sabrina@contoh.id", "sandi lama sekali");
$atur = new AturUlang($db, $toko);
$token = $atur->buat("sabrina@contoh.id");

var_dump($atur->buat("asing@contoh.id"), strlen($token));
var_dump($atur->pakai($token, "sandi baru sekali"), $atur->pakai($token, "sandi penyusup"));
echo $toko->cocok("sabrina@contoh.id", "sandi baru sekali")->nama, "\n";
```
```out
NULL
int(64)
bool(true)
bool(false)
Sabrina
```
! SMTP Error: Could not authenticate | Layanan email menolak nama atau sandinya. | Banyak layanan mewajibkan sandi khusus aplikasi. | Buat sandi aplikasi di pengaturan layanannya, jangan memakai sandi akunmu.
?? fp-lupa-token | perbaiki | Token yang bisa ditebak | 30
`md5` dari waktu mudah ditebak. Isi `$token` dengan 32 byte acak, lalu simpan **hash** `sha256`-nya.
```start
<?php

$token = md5((string) time());
$q->execute([$token, $id]);
```
```solve
<?php

$token = bin2hex(random_bytes(32));
$q->execute([hash("sha256", $token), $id]);
```
~ $token = bin2hex( random_bytes( 32 ) ); :: Tokennya benar-benar acak
~ execute( [ hash( "sha256" , $token ) , $id ] ) :: Yang tersimpan hanya hash-nya
* Token asli hanya ada di surat yang dikirim.
