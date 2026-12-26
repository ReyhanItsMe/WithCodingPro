# Sesi dan formulir
## fp-sesi | Sesi yang aman | Mengingat pengunjung, dan pesan yang tampil sekali. | 10 | php-sessec,php-regenerate,mdn-cookie
HTTP tidak punya ingatan. **Sesi** memberi setiap pengunjung nomor acak di cookie, dan datanya disimpan di server.
```php
<?php
// src/Sesi.php
declare(strict_types=1);

namespace Warung;

final class Sesi
{
    /** @param array<string, mixed> $data biasanya $_SESSION */
    public function __construct(private array &$data)
    {
    }

    public static function mulai(bool $https): self
    {
        session_name("warung");
        session_start([
            "cookie_httponly" => true,
            "cookie_secure" => $https,
            "cookie_samesite" => "Lax",
            "use_strict_mode" => true,
        ]);
        return new self($_SESSION);
    }

    public function ambil(string $kunci, mixed $bawaan = null): mixed
    {
        return $this->data[$kunci] ?? $bawaan;
    }

    public function isi(string $kunci, mixed $nilai): void
    {
        $this->data[$kunci] = $nilai;
    }

    public function hapus(string $kunci): void
    {
        unset($this->data[$kunci]);
    }

    /** Membaca lalu langsung menghapusnya. */
    public function sekali(string $kunci): mixed
    {
        $nilai = $this->ambil($kunci);
        $this->hapus($kunci);
        return $nilai;
    }

    /** Nomor sesi baru. Dipanggil setiap kali hak pengunjung berubah. */
    public function perbarui(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) session_regenerate_id(true);
    }
}
```
: cookie_httponly :: JavaScript tidak bisa membaca cookie-nya. Kalau ada celah XSS, nomor sesinya tetap tidak tercuri.
: cookie_secure :: Hanya dikirim lewat HTTPS. Wajib menyala di server.
: cookie_samesite :: Cookie tidak ikut saat situs lain mengirim formulir ke situsmu.
: use_strict_mode :: PHP menolak nomor sesi yang tidak pernah dibuatnya.
### Mengapa tidak langsung $_SESSION?
Kelas ini menerima array apa pun. Di server isinya `$_SESSION`, di dalam tes isinya array biasa. Tanda `&` membuat perubahannya sampai ke array aslinya.
### Pesan sekali tampil
Setelah menyimpan, pengguna dialihkan ke halaman lain. Pesan "Menu tersimpan" harus ikut ke sana, tetapi hanya sekali.
```php
<?php
use Warung\Sesi;

$data = [];
$sesi = new Sesi($data);
$sesi->isi("pesan", "Menu tersimpan");

var_dump($sesi->sekali("pesan"), $sesi->sekali("pesan"), $data);
```
```out
string(14) "Menu tersimpan"
NULL
array(0) {
}
```
### Menyambungkannya
Perbarui bingkai supaya pesannya tampil di semua halaman. `$sesi` akan dikirim ke semua tampilan di materi berikutnya.
```php
<?php // tampilan/bingkai.php ?>
<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= e($judul) ?></title>
    <link rel="stylesheet" href="/gaya.css">
  </head>
  <body>
    <header class="kepala"><a class="merek" href="/">Warung</a></header>
    <main class="isi">
      <?php if ($pesan = $sesi->sekali("pesan")): ?><p class="pesan" role="status"><?= e($pesan) ?></p><?php endif ?>
      <?= $isi ?>
    </main>
  </body>
</html>
```
### Yang disimpan di sesi
Simpan sesedikit mungkin: id pengguna, isi keranjang, dan token. Jangan menyimpan objek pengguna utuh. Kalau haknya dicabut, sesi itu masih memegang data lama.
! Session cannot be started after headers have already been sent | Ada yang tercetak lebih dulu. | Spasi atau `echo` sebelum `session_start`. | Mulai sesi di awal `index.php`.
?? fp-sesi-cookie | isi | Cookie yang terlindung | 25
Lengkapi supaya JavaScript tidak bisa membaca cookie-nya dan cookie hanya lewat HTTPS.
```start
<?php

session_start([
    "cookie____" => true,
    "cookie____" => true,
    "cookie_samesite" => "Lax",
]);
```
```solve
<?php

session_start([
    "cookie_httponly" => true,
    "cookie_secure" => true,
    "cookie_samesite" => "Lax",
]);
```
~ "cookie_httponly" => true :: Tidak terbaca oleh JavaScript
~ "cookie_secure" => true :: Hanya lewat HTTPS
* Yang satu berakhiran `httponly`, yang lain `secure`.
## fp-csrf | Menolak kiriman dari situs lain | Token rahasia di setiap formulir. | 9 | owasp-csrf,php-randombytes,php-hashequals
Seseorang masuk sebagai admin di Warung, lalu membuka situs jahat di tab lain. Situs itu bisa mengirim formulir tersembunyi ke Warung, dan browser menyertakan cookie admin. Serangan ini bernama **CSRF**.

`SameSite=Lax` sudah menahan sebagian besar. Token menutup sisanya: formulir yang sah membawa teks rahasia yang tidak bisa dibaca situs lain.
```php
<?php
// src/Csrf.php
declare(strict_types=1);

namespace Warung;

use Closure;
use Warung\Http\{Galat, Jawaban, Permintaan};

final readonly class Csrf
{
    public function __construct(private Sesi $sesi)
    {
    }

    public function token(): string
    {
        $token = $this->sesi->ambil("csrf");
        if ($token === null) $this->sesi->isi("csrf", $token = bin2hex(random_bytes(32)));
        return $token;
    }

    /** Siap ditempel di dalam formulir. */
    public function kolom(): string
    {
        return '<input type="hidden" name="csrf" value="' . $this->token() . '">';
    }

    public function jaga(Permintaan $p, Closure $lanjut): Jawaban
    {
        $baca = in_array($p->metode, ["GET", "HEAD"], true);
        // Webhook datang dari server lain, dan punya tanda tangannya sendiri.
        if ($baca || str_starts_with($p->jalur, "/webhook/")) return $lanjut($p);

        $kiriman = $p->kepala["x-csrf"] ?? $p->teks("csrf");
        if (!hash_equals($this->token(), $kiriman)) throw new Galat(403, "Halaman ini sudah terlalu lama. Muat ulang, lalu coba lagi.");
        return $lanjut($p);
    }
}
```
1. `random_bytes` menghasilkan nilai yang tidak bisa ditebak. `rand` dan `uniqid` tidak.
2. `hash_equals` membandingkan dengan waktu yang sama, sehingga token tidak bisa ditebak huruf demi huruf dari lamanya jawaban.
3. Penjaganya dipasang untuk **semua** alamat. Formulir baru otomatis terlindungi, dan lupa memasang token langsung ketahuan.
### Memasangnya
Perbarui `src/rakit.php`. Sesi menjadi masukan ketiga, dan penjaganya berlaku untuk semua alamat:
```php
<?php
// src/rakit.php
declare(strict_types=1);

namespace Warung;

use Closure;
use PDO;
use Pdo\Mysql;
use Warung\Http\Rute;

/** @param Closure(): PDO $sambung */
function rakit(array $atur, Closure $sambung, Sesi $sesi): Aplikasi
{
    $akar = dirname(__DIR__);
    $w = new Wadah();
    $w->pasang(PDO::class, $sambung);
    $w->pasang(Sesi::class, fn () => $sesi);
    $w->pasang(Tampilan::class, fn (Wadah $w) => new Tampilan("$akar/tampilan", ["sesi" => $sesi, "csrf" => $w->ambil(Csrf::class)]));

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
Di `public/index.php`, buat sesinya lalu kirim sebagai masukan ketiga:
```php
<?php
// public/index.php
declare(strict_types=1);

use Warung\Http\Permintaan;
use Warung\Sesi;
use function Warung\{rakit, sambung};

if (PHP_SAPI === "cli-server" && is_file(__DIR__ . parse_url($_SERVER["REQUEST_URI"], PHP_URL_PATH))) return false;

require __DIR__ . "/../vendor/autoload.php";
$atur = require __DIR__ . "/../.env.php";

ini_set("display_errors", $atur["mode"] === "belajar" ? "1" : "0");
date_default_timezone_set("Asia/Jakarta");

$sesi = Sesi::mulai(https: str_starts_with($atur["alamat"], "https://"));
rakit($atur, fn () => sambung($atur["db"]), $sesi)->tangani(Permintaan::tangkap())->kirim();
```
Setiap formulir `POST` di tampilan sekarang diawali `<?= $csrf->kolom() ?>`.
```php
<?php
use Warung\Http\Permintaan;
use Warung\{Csrf, Sesi};

$data = [];
$csrf = new Csrf(new Sesi($data));
$kirim = function (array $isian) use ($csrf) {
    try {
        return $csrf->jaga(new Permintaan("POST", "/pesan", isian: $isian), fn () => new Warung\Http\Jawaban("diterima"))->isi;
    } catch (Warung\Http\Galat $g) {
        return $g->status;
    }
};
echo $kirim([]), "\n", $kirim(["csrf" => "tebakan"]), "\n", $kirim(["csrf" => $csrf->token()]), "\n";
```
```out
403
403
diterima
```
! 403 di setiap formulir | Tokennya tidak pernah cocok. | Lupa `<?= $csrf->kolom() ?>`, atau cookie sesi tidak tersimpan karena `cookie_secure` menyala di alamat `http://`. | Periksa isi formulir di tab Network, lalu periksa `alamat` di `.env.php`.
?? fp-csrf-banding | perbaiki | Membandingkan token | 25
Ganti perbandingannya dengan `hash_equals`. Token milik server ditulis lebih dulu.
```start
<?php

if ($token !== $kiriman) {
    throw new Galat(403, "Ditolak");
}
```
```solve
<?php

if (!hash_equals($token, $kiriman)) {
    throw new Galat(403, "Ditolak");
}
```
~ if ( !hash_equals( $token , $kiriman ) ) :: Perbandingannya memakan waktu yang tetap
* Tanda seru membalik hasilnya.
?? fp-csrf-formulir | tulis | Formulir keluar | 25
Tulis `<form method="post" action="/keluar">` berisi `$csrf->kolom()` dan tombol bertulisan `Keluar`.
```solve
<form method="post" action="/keluar">
  <?= $csrf->kolom() ?>
  <button>Keluar</button>
</form>
```
~ <form method="post" action="/keluar"> :: Formulirnya memakai POST
~ <?= $csrf->kolom( ) ?> :: Tokennya ikut terkirim
~ Keluar</button> :: Tombolnya ada
* `kolom()` sudah berupa HTML, jadi tidak perlu `e()`.
## fp-validasi | Memeriksa isian | Satu kelas untuk semua formulir, dengan pesan yang jelas. | 11 | php-filtervar,php-asymmetric,mdn-validation
Pemeriksaan yang ditulis ulang di setiap halaman pasti berbeda-beda. Kumpulkan aturannya:
```php
<?php
// src/Periksa.php
declare(strict_types=1);

namespace Warung;

use Warung\Http\Permintaan;

final class Periksa
{
    /** @var array<string, string> pesan untuk setiap kolom */
    public private(set) array $galat = [];
    /** @var array<string, mixed> nilai yang sudah rapi */
    public private(set) array $nilai = [];

    public function __construct(private readonly Permintaan $p)
    {
    }

    public function teks(string $nama, string $label, int $maks, int $min = 1): self
    {
        $isi = $this->nilai[$nama] = $this->p->teks($nama);
        $panjang = mb_strlen($isi);
        if ($isi === "" && $min > 0) return $this->salah($nama, "$label wajib diisi");
        if ($panjang < $min) return $this->salah($nama, "$label paling sedikit $min huruf");
        if ($panjang > $maks) return $this->salah($nama, "$label paling banyak $maks huruf");
        return $this;
    }

    public function angka(string $nama, string $label, int $min, int $maks): self
    {
        $isi = $this->nilai[$nama] = $this->p->teks($nama);
        $angka = filter_var($isi, FILTER_VALIDATE_INT, ["options" => ["min_range" => $min, "max_range" => $maks]]);
        if ($angka === false) return $this->salah($nama, "$label harus angka $min sampai $maks");
        $this->nilai[$nama] = $angka;
        return $this;
    }

    public function email(string $nama): self
    {
        $isi = $this->nilai[$nama] = mb_strtolower($this->p->teks($nama));
        if (mb_strlen($isi) > 255 || !filter_var($isi, FILTER_VALIDATE_EMAIL)) return $this->salah($nama, "Tulis email yang lengkap, misalnya sabrina@contoh.id");
        return $this;
    }

    /** @param list<int|string> $boleh */
    public function pilihan(string $nama, string $label, array $boleh): self
    {
        $this->nilai[$nama] = $this->p->teks($nama);
        foreach ($boleh as $x) {
            if ((string) $x !== $this->nilai[$nama]) continue;
            $this->nilai[$nama] = $x;
            return $this;
        }
        return $this->salah($nama, "Pilih $label dari daftar");
    }

    public function salah(string $nama, string $pesan): self
    {
        $this->galat[$nama] ??= $pesan;
        return $this;
    }

    public function sah(): bool
    {
        return !$this->galat;
    }
}
```
```php
<?php
use Warung\Http\Permintaan;
use Warung\Periksa;

$p = new Permintaan("POST", "/", isian: ["nama" => "  Es kopi ", "harga" => "15rb", "kategori" => "2"]);
$cek = (new Periksa($p))->teks("nama", "Nama", 100)->angka("harga", "Harga", 0, 10_000_000)->pilihan("kategori", "kategori", [1, 2, 3]);

var_dump($cek->sah());
echo json_encode($cek->nilai), "\n", json_encode($cek->galat), "\n";
```
```out
bool(false)
{"nama":"Es kopi","harga":"15rb","kategori":2}
{"harga":"Harga harus angka 0 sampai 10000000"}
```
Isian yang salah tetap ada di `nilai`, supaya formulirnya bisa ditampilkan lagi tanpa membuat pengguna mengetik ulang.
### public private(set)
Dibaca dari luar boleh, diubah dari luar tidak. Fitur ini ada sejak PHP 8.4.
### Kolom formulir
```php
<?php // tampilan/kolom.php ?>
<div class="kolom">
  <label for="<?= e($nama) ?>"><?= e($label) ?></label>
  <input id="<?= e($nama) ?>" name="<?= e($nama) ?>" type="<?= e($jenis ?? "text") ?>" value="<?= e($nilai[$nama] ?? "") ?>"
    autocomplete="<?= e($lengkapi ?? "off") ?>"<?= isset($galat[$nama]) ? ' aria-invalid="true" aria-describedby="' . e($nama) . '-salah"' : "" ?>>
  <?php if (isset($galat[$nama])): ?><p class="salah" id="<?= e($nama) ?>-salah"><?= e($galat[$nama]) ?></p><?php endif ?>
</div>
```
: label for :: Mengetuk tulisannya ikut memilih kolomnya, dan pembaca layar menyebut namanya.
: aria-describedby :: Pembaca layar membacakan pesan salahnya saat kolom dipilih.
### Pesan yang membantu
```banding text
Input tidak valid
---
Harga harus angka 0 sampai 10000000
---
Pesan yang baik menyebut kolomnya dan cara memperbaikinya.
```
### Status 422
Kalau isiannya salah, tampilkan formulirnya lagi dengan status **422**. Jangan dialihkan, karena isian dan pesannya akan hilang.
?? fp-validasi-pakai | tulis | Memeriksa pesanan | 30
Isi `$cek` dengan `Periksa` dari `$p`: teks `nama` berlabel `Nama` paling banyak 60 huruf, lalu angka `meja` berlabel `Meja` dari 1 sampai 40.
```solve
<?php

$cek = (new Periksa($p))->teks("nama", "Nama", 60)->angka("meja", "Meja", 1, 40);
```
~ $cek = ( new Periksa( $p ) ) :: Pemeriksanya dibuat dari permintaan
~ ->teks( "nama" , "Nama" , 60 ) :: Nama diperiksa
~ ->angka( "meja" , "Meja" , 1 , 40 ) :: Nomor meja dibatasi
* Setiap metode mengembalikan `$this`, jadi bisa disambung.
?? fp-validasi-angka | perbaiki | Angka yang lolos | 25
`(int) "15rb"` menghasilkan 15 tanpa peringatan. Pakai `filter_var` dengan `FILTER_VALIDATE_INT`.
```start
<?php

$harga = (int) $isian;
```
```solve
<?php

$harga = filter_var($isian, FILTER_VALIDATE_INT);
```
~ $harga = filter_var( $isian , FILTER_VALIDATE_INT ); :: Teks yang bukan angka menjadi false
* Hasilnya `false` kalau bukan angka, jadi periksa dengan `=== false`.
## fp-kelola | Kelola menu | Tambah, ubah, dan sembunyikan dalam satu alur. | 13 | pdo-lastinsertid,my-errors,mdn-303
Halaman admin memakai semua yang sudah dibuat. Mulai dari SQL-nya, dalam kelas terpisah karena hanya admin yang membutuhkannya:
```php
<?php
// src/Menu/KelolaMenu.php
declare(strict_types=1);

namespace Warung\Menu;

use PDO;
use PDOException;

final readonly class KelolaMenu
{
    public function __construct(private PDO $db)
    {
    }

    /** @return list<Menu> termasuk yang disembunyikan */
    public function semua(): array
    {
        return array_map(Menu::dari(...), $this->db->query("SELECT * FROM menu ORDER BY aktif DESC, nama")->fetchAll());
    }

    public function satu(int $id): ?Menu
    {
        $q = $this->db->prepare("SELECT * FROM menu WHERE id = ?");
        $q->execute([$id]);
        $baris = $q->fetch();
        return $baris ? Menu::dari($baris) : null;
    }

    /** @return bool false kalau namanya sudah dipakai */
    public function simpan(?int $id, array $n): bool
    {
        $nilai = [$n["kategori"], $n["nama"], slug($n["nama"]), $n["keterangan"], $n["harga"], $n["stok"]];
        try {
            if ($id === null) {
                $this->db->prepare("INSERT INTO menu (kategori_id, nama, slug, keterangan, harga, stok) VALUES (?, ?, ?, ?, ?, ?)")->execute($nilai);
            } else {
                $this->db->prepare("UPDATE menu SET kategori_id = ?, nama = ?, slug = ?, keterangan = ?, harga = ?, stok = ? WHERE id = ?")->execute([...$nilai, $id]);
            }
            return true;
        } catch (PDOException $e) {
            if (($e->errorInfo[1] ?? 0) === 1062) return false;
            throw $e;
        }
    }

    public function tampilkan(int $id, bool $aktif): void
    {
        $this->db->prepare("UPDATE menu SET aktif = ? WHERE id = ?")->execute([(int) $aktif, $id]);
    }

    public function pasangGambar(int $id, string $gambar): void
    {
        $this->db->prepare("UPDATE menu SET gambar = ? WHERE id = ?")->execute([$gambar, $id]);
    }
}
```
### Mengapa tidak memeriksa dulu?
Memeriksa "apakah nama ini sudah ada?" lalu menyimpan punya celah: dua orang bisa memeriksa di saat yang sama, dan keduanya lolos. Biarkan `UNIQUE` di MySQL yang memutuskan, lalu tangkap kode **1062**. Kesalahan lain dilempar lagi, karena itu bukan urusan pengguna.
### Rutenya
```php
<?php
// rute/admin.php
declare(strict_types=1);

use Warung\Http\{Galat, Jawaban, Permintaan, Rute};
use Warung\Menu\{KelolaMenu, TokoMenu};
use Warung\{Periksa, Sesi, Tampilan, Wadah};

return function (Rute $r, Wadah $w): void {
    $formulir = fn (?int $id, array $nilai, array $galat = []) => Jawaban::html(
        $w->ambil(Tampilan::class)->halaman("admin-menu-isi", [
            "judul" => $id ? "Ubah menu" : "Menu baru", "id" => $id, "nilai" => $nilai, "galat" => $galat,
            "kategori" => $w->ambil(TokoMenu::class)->kategori(),
        ]),
        $galat ? 422 : 200,
    );
    $simpan = function (Permintaan $p, ?int $id) use ($w, $formulir) {
        $cek = (new Periksa($p))
            ->teks("nama", "Nama", 100)
            ->teks("keterangan", "Keterangan", 300, min: 0)
            ->pilihan("kategori", "kategori", array_keys($w->ambil(TokoMenu::class)->kategori()))
            ->angka("harga", "Harga", 0, 10_000_000)
            ->angka("stok", "Stok", 0, 100_000);
        if ($cek->sah() && slug($cek->nilai["nama"]) === "") $cek->salah("nama", "Nama harus memuat huruf atau angka");
        if ($cek->sah() && !$w->ambil(KelolaMenu::class)->simpan($id, $cek->nilai)) $cek->salah("nama", "Nama ini sudah dipakai menu lain");
        if (!$cek->sah()) return $formulir($id, $cek->nilai, $cek->galat);
        $w->ambil(Sesi::class)->isi("pesan", "Menu {$cek->nilai['nama']} tersimpan");
        return Jawaban::alihkan("/admin/menu");
    };

    $r->get("/admin/menu", fn () => Jawaban::html($w->ambil(Tampilan::class)->halaman("admin-menu", ["judul" => "Kelola menu", "menu" => $w->ambil(KelolaMenu::class)->semua()])));
    $r->get("/admin/menu/baru", fn () => $formulir(null, []));
    $r->post("/admin/menu/baru", fn (Permintaan $p) => $simpan($p, null));
    $r->get("/admin/menu/{id}", function (Permintaan $p, string $id) use ($w, $formulir) {
        $m = $w->ambil(KelolaMenu::class)->satu((int) $id) ?? throw new Galat(404, "Menu tidak ada");
        return $formulir($m->id, ["nama" => $m->nama, "keterangan" => $m->keterangan, "kategori" => $m->kategoriId, "harga" => $m->harga, "stok" => $m->stok]);
    });
    $r->post("/admin/menu/{id}", fn (Permintaan $p, string $id) => $simpan($p, (int) $id));
    $r->post("/admin/menu/{id}/tampil", function (Permintaan $p, string $id) use ($w) {
        $w->ambil(KelolaMenu::class)->tampilkan((int) $id, $p->teks("aktif") === "1");
        return Jawaban::alihkan("/admin/menu");
    });
};
```
> Halaman ini belum dikunci. Siapa pun masih bisa membukanya sampai kamu menyelesaikan materi **Peran dan hak**. Jangan menayangkannya dulu.
### Tampilannya
```php
<?php // tampilan/admin-menu.php ?>
<h1>Kelola menu</h1>
<p><a class="tombol" href="/admin/menu/baru">Menu baru</a></p>
<table>
  <thead><tr><th scope="col">Nama</th><th scope="col" class="angka">Harga</th><th scope="col" class="angka">Stok</th><th scope="col">Tampil</th></tr></thead>
  <tbody>
    <?php foreach ($menu as $m): ?>
    <tr>
      <td><a href="/admin/menu/<?= e($m->id) ?>"><?= e($m->nama) ?></a></td>
      <td class="angka"><?= rupiah($m->harga) ?></td>
      <td class="angka"><?= e($m->stok) ?></td>
      <td>
        <form method="post" action="/admin/menu/<?= e($m->id) ?>/tampil">
          <?= $csrf->kolom() ?>
          <button name="aktif" value="<?= $m->aktif ? 0 : 1 ?>"><?= $m->aktif ? "Sembunyikan" : "Tampilkan" ?></button>
        </form>
      </td>
    </tr>
    <?php endforeach ?>
  </tbody>
</table>
```
```php
<?php // tampilan/admin-menu-isi.php ?>
<h1><?= $id ? "Ubah menu" : "Menu baru" ?></h1>
<form method="post" action="/admin/menu/<?= e($id ?? "baru") ?>">
  <?= $csrf->kolom() ?>
  <?= $this->potongan("kolom", ["nama" => "nama", "label" => "Nama", "nilai" => $nilai, "galat" => $galat]) ?>
  <?= $this->potongan("kolom", ["nama" => "keterangan", "label" => "Keterangan", "nilai" => $nilai, "galat" => $galat]) ?>
  <div class="kolom">
    <label for="kategori">Kategori</label>
    <select id="kategori" name="kategori">
      <?php foreach ($kategori as $k => $nama): ?>
      <option value="<?= e($k) ?>"<?= $k === ($nilai["kategori"] ?? null) ? " selected" : "" ?>><?= e($nama) ?></option>
      <?php endforeach ?>
    </select>
    <?php if (isset($galat["kategori"])): ?><p class="salah"><?= e($galat["kategori"]) ?></p><?php endif ?>
  </div>
  <?= $this->potongan("kolom", ["nama" => "harga", "label" => "Harga dalam rupiah", "jenis" => "number", "nilai" => $nilai, "galat" => $galat]) ?>
  <?= $this->potongan("kolom", ["nama" => "stok", "label" => "Stok", "jenis" => "number", "nilai" => $nilai, "galat" => $galat]) ?>
  <button class="tombol">Simpan</button>
</form>
```
Menambah dan mengubah memakai formulir yang sama. Bedanya hanya `$id`.
```php
<?php
use Warung\Http\Permintaan;
use Warung\Sesi;

$data = ["csrf" => "t"];
$app = Warung\rakit([], fn () => $db, new Sesi($data));
$isian = ["csrf" => "t", "nama" => "Es kopi", "keterangan" => "", "kategori" => "1", "harga" => "16000", "stok" => "10"];

foreach ([$isian, $isian, [...$isian, "nama" => "", "harga" => "x"]] as $i) {
    $j = $app->tangani(new Permintaan("POST", "/admin/menu/baru", isian: $i));
    preg_match_all('#class="salah"[^>]*>([^<]+)#', $j->isi, $salah);
    echo $j->status, " ", implode("; ", $salah[1]) ?: $data["pesan"], "\n";
}
```
```out
303 Menu Es kopi tersimpan
422 Nama ini sudah dipakai menu lain
422 Nama wajib diisi; Harga harus angka 0 sampai 10000000
```
! Integrity constraint violation: 1451 | Menu ini masih dipakai pesanan. | Kamu mencoba menghapus barisnya. | Sembunyikan saja dengan `aktif = 0`.
?? fp-kelola-ganda | isi | Nama yang sudah dipakai | 30
Lengkapi supaya nama kembar menghasilkan `false`, dan kesalahan lain tetap dilempar.
```start
<?php

try {
    $q->execute($nilai);
    return true;
} catch (PDOException $e) {
    if (($e->errorInfo[1] ?? 0) === ___) return false;
    ___ $e;
}
```
```solve
<?php

try {
    $q->execute($nilai);
    return true;
} catch (PDOException $e) {
    if (($e->errorInfo[1] ?? 0) === 1062) return false;
    throw $e;
}
```
~ === 1062 ) return false; :: Data kembar dikenali dari kodenya
~ throw $e; :: Kesalahan lain tidak disembunyikan
* 1062 adalah kode MySQL untuk data kembar.
## fp-gambar | Mengunggah foto menu | Diperiksa, diperkecil, dan disimpan ulang. | 11 | owasp-upload,php-gd,php-upload
Berkas dari pengguna adalah isian paling berbahaya. File bernama `foto.jpg` bisa berisi kode PHP, dan foto dari HP bisa berukuran 8 MB. Satu cara menyelesaikan keduanya: **gambar ulang** isinya, lalu simpan hasilnya.
```php
<?php
// src/Menu/Gambar.php
declare(strict_types=1);

namespace Warung\Menu;

use Warung\Http\Galat;

final readonly class Gambar
{
    private const int LEBAR = 800;
    private const int BATAS = 8_000_000;

    public function __construct(private string $folder)
    {
    }

    /** Menyimpan foto sebagai WebP dan mengembalikan nama filenya. */
    public function simpan(string $asal, int $ukuran): string
    {
        if ($ukuran > self::BATAS) throw new Galat(422, "Foto paling besar 8 MB");
        $info = @getimagesize($asal);
        if (!$info || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) throw new Galat(422, "Pakai foto JPG, PNG, atau WebP");
        if ($info[0] * $info[1] > 30_000_000) throw new Galat(422, "Foto terlalu besar. Perkecil dulu.");

        $foto = @imagecreatefromstring(file_get_contents($asal)) ?: throw new Galat(422, "Foto ini rusak");
        if ($info[0] > self::LEBAR) $foto = imagescale($foto, self::LEBAR);
        imagepalettetotruecolor($foto);

        if (!is_dir($this->folder)) mkdir($this->folder, 0755, true);
        $nama = bin2hex(random_bytes(12)) . ".webp";
        imagewebp($foto, "$this->folder/$nama", 80);
        return $nama;
    }
}
```
1. Ukuran dan jenisnya diperiksa dari **isinya**. Nama file dan `type` kiriman browser bisa dipalsukan.
2. Jumlah pikselnya dibatasi sebelum dibuka. Gambar 2 MB bisa memakan ratusan MB memori saat dibuka.
3. `imagewebp` menulis file baru. Data lokasi dari kamera dan kode titipan tidak ikut.
4. Namanya acak, jadi tidak bisa ditebak dan tidak pernah menimpa file lain.
```php
<?php
use Warung\Menu\Gambar;

$asli = imagecreatetruecolor(1600, 1200);
imagejpeg($asli, "/tmp/kopi.jpg");
file_put_contents("/tmp/palsu.jpg", "<?php echo 'jahat';");

$g = new Gambar("/tmp/unggahan");
$nama = $g->simpan("/tmp/kopi.jpg", filesize("/tmp/kopi.jpg"));
echo strlen($nama), " huruf, ", implode("x", array_slice(getimagesize("/tmp/unggahan/$nama"), 0, 2)), "\n";
try {
    $g->simpan("/tmp/palsu.jpg", 20);
} catch (Warung\Http\Galat $e) {
    echo $e->getMessage(), "\n";
}
```
```out
29 huruf, 800x600
Pakai foto JPG, PNG, atau WebP
```
### Rutenya
Foto diunggah lewat formulir terpisah, jadi mengubah harga tidak mengharuskan memilih foto lagi.
```php
<?php
// rute/admin-gambar.php
declare(strict_types=1);

use Warung\Http\{Galat, Jawaban, Permintaan, Rute};
use Warung\Menu\{Gambar, KelolaMenu};
use Warung\{Sesi, Wadah};

return function (Rute $r, Wadah $w): void {
    $w->pasang(Gambar::class, fn () => new Gambar(dirname(__DIR__) . "/public/unggahan"));
    $r->post("/admin/menu/{id}/gambar", function (Permintaan $p, string $id) use ($w) {
        $kelola = $w->ambil(KelolaMenu::class);
        $menu = $kelola->satu((int) $id) ?? throw new Galat(404, "Menu tidak ada");
        $f = $p->berkas["foto"] ?? null;
        if (!is_array($f) || $f["error"] !== UPLOAD_ERR_OK) throw new Galat(422, "Foto tidak sampai. Pilih foto yang lebih kecil.");
        $kelola->pasangGambar($menu->id, $w->ambil(Gambar::class)->simpan($f["tmp_name"], $f["size"]));
        $w->ambil(Sesi::class)->isi("pesan", "Foto $menu->nama terpasang");
        return Jawaban::alihkan("/admin/menu/$menu->id");
    });
};
```
Tambahkan formulirnya di akhir tampilannya:
```php
<?php // tambahkan di akhir tampilan/admin-menu-isi.php ?>
<?php if ($id): ?>
<form method="post" action="/admin/menu/<?= e($id) ?>/gambar" enctype="multipart/form-data">
  <?= $csrf->kolom() ?>
  <label class="kolom">Foto <input type="file" name="foto" accept="image/jpeg,image/png,image/webp" required></label>
  <button class="tombol">Unggah</button>
</form>
<?php endif ?>
```
Tanpa `enctype="multipart/form-data"`, yang terkirim hanya nama filenya.
### Batas di dua tempat
Atur di `php.ini`, sedikit di atas batas milikmu:
```ini
upload_max_filesize = 8M
post_max_size = 9M
```
Kalau `post_max_size` terlewati, PHP mengosongkan seluruh isian, termasuk token. Yang muncul adalah pesan 403, bukan pesan tentang foto.
! Call to undefined function imagewebp() | Ekstensi GD belum terpasang. | Paketnya terpisah dari PHP. | Pasang `php-gd`, lalu nyalakan ulang.
?? fp-gambar-nama | perbaiki | Nama dari pengguna | 30
Nama asli bisa berupa `../../index.php`. Ganti `$nama` dengan 12 byte acak lewat `bin2hex`, ditambah `.webp`.
```start
<?php

$nama = $_FILES["foto"]["name"];
```
```solve
<?php

$nama = bin2hex(random_bytes(12)) . ".webp";
```
~ $nama = bin2hex( random_bytes( 12 ) ) . ".webp"; :: Namanya acak dan akhirannya tetap
!~ $_FILES :: Nama dari pengguna tidak dipakai
* `random_bytes` menghasilkan byte, `bin2hex` mengubahnya menjadi huruf dan angka.
