# Kerangka aplikasi
## fp-composer | Memuat kelas otomatis | Satu baris require untuk seluruh proyek. | 8 | composer-autoload,psr4,php-namespaces
Tanpa autoload, setiap file harus menulis `require` untuk setiap kelas. Composer mengerjakannya: nama kelas menentukan letak filenya.
```json
{
  "name": "kamu/warung",
  "type": "project",
  "require": {
    "php": ">=8.4",
    "ext-pdo_mysql": "*",
    "ext-mbstring": "*"
  },
  "autoload": {
    "psr-4": { "Warung\\": "src/" },
    "files": ["src/bantu.php"]
  }
}
```
Simpan sebagai `composer.json`, lalu jalankan:
```bash
composer install
```
### Aturan PSR-4
: Warung\Aplikasi :: `src/Aplikasi.php`
: Warung\Http\Rute :: `src/Http/Rute.php`

Awalan `Warung\` diganti `src/`, sisanya mengikuti folder. Huruf besar dan kecil harus sama persis. Di Windows kesalahannya tidak terasa, tetapi di server Linux kelasnya tidak ditemukan.
### Fungsi bantu
Fungsi biasa tidak dimuat otomatis, jadi filenya disebut di `files`. Buat dua fungsi yang akan dipakai di mana-mana:
```php
<?php
// src/bantu.php
declare(strict_types=1);

/** Membuat teks aman untuk HTML. */
function e(string|int|null $teks): string
{
    return htmlspecialchars((string) $teks, ENT_QUOTES | ENT_SUBSTITUTE, "UTF-8");
}

function rupiah(int $angka): string
{
    return "Rp" . number_format($angka, 0, ",", ".");
}

/** "Es Kopi Susu!" menjadi "es-kopi-susu", untuk alamat halaman. */
function slug(string $teks): string
{
    return trim(preg_replace("/[^a-z0-9]+/", "-", mb_strtolower($teks)), "-");
}
```
```php
<?php
echo e("<b>Kopi & teh</b>"), "\n";
echo rupiah(18000), "\n";
echo slug("Es Kopi Susu!"), "\n";
```
```out
&lt;b&gt;Kopi &amp; teh&lt;/b&gt;
Rp18.000
es-kopi-susu
```
> Mulai dari sini, contoh yang pendek menganggap `vendor/autoload.php` sudah dimuat. File proyek selalu diawali komentar berisi letaknya, seperti `// src/bantu.php`.
### Setelah menambah file di files
Perubahan `composer.json` baru terbaca setelah `composer dump-autoload`. Kelas baru di `src` langsung terbaca tanpa itu.
! Class "Warung\Http\Rute" not found | Autoload tidak menemukan filenya. | Nama folder, file, atau namespace tidak sama persis. | Cocokkan huruf besar dan kecilnya, lalu jalankan `composer dump-autoload`.
?? fp-composer-psr | isi | Letak kelas | 20 | text
Lengkapi letak file untuk kelas `Warung\Akun\Pengguna`.
```start
src/___/___.php
```
```solve
src/Akun/Pengguna.php
```
~ src/Akun/Pengguna.php :: Foldernya mengikuti namespace
* `Warung\` diganti `src/`.
?? fp-composer-e | perbaiki | Teks yang belum aman | 20
Nama menu ditulis pengguna. Bungkus dengan `e()`.
```start
<h2><?= $menu["nama"] ?></h2>
```
```solve
<h2><?= e($menu["nama"]) ?></h2>
```
~ <?= e( $menu["nama"] ) ?> :: Nama menu dibuat aman
* `e` singkatan dari escape.
## fp-permintaan | Kelas Permintaan | Membungkus $_GET, $_POST, dan kawan-kawan di satu tempat. | 10 | php-superglobals,php-input,php-readonly
`$_POST` dan `$_SERVER` bisa dibaca dari mana saja, sehingga sulit diuji dan mudah berisi hal tak terduga. Kumpulkan semuanya sekali di pintu masuk, lalu kirim sebagai objek.
```php
<?php
// src/Http/Permintaan.php
declare(strict_types=1);

namespace Warung\Http;

final readonly class Permintaan
{
    public function __construct(
        public string $metode,
        public string $jalur,
        public array $kueri = [],
        public array $isian = [],
        public array $kepala = [],
        public array $berkas = [],
        public string $mentah = "",
        public string $ip = "127.0.0.1",
    ) {
    }

    /** Membaca permintaan yang sedang berlangsung. */
    public static function tangkap(): self
    {
        $kepala = ["content-type" => $_SERVER["CONTENT_TYPE"] ?? ""];
        foreach ($_SERVER as $nama => $nilai) {
            if (str_starts_with($nama, "HTTP_")) $kepala[strtolower(strtr(substr($nama, 5), "_", "-"))] = $nilai;
        }
        $mentah = file_get_contents("php://input");
        $isian = $_POST;
        if (str_starts_with($kepala["content-type"], "application/json")) {
            $isian = json_decode($mentah, true);
            if (!is_array($isian)) throw new Galat(400, "Isi permintaan bukan JSON yang sah");
        }
        return new self(
            $_SERVER["REQUEST_METHOD"],
            rawurldecode(parse_url($_SERVER["REQUEST_URI"], PHP_URL_PATH) ?: "/"),
            $_GET, $isian, $kepala, $_FILES, $mentah, $_SERVER["REMOTE_ADDR"] ?? "",
        );
    }

    /** Teks dari formulir. Selalu string, walau yang dikirim array. */
    public function teks(string $nama): string
    {
        return self::rapikan($this->isian[$nama] ?? "");
    }

    /** Teks dari alamat, misalnya `?cari=kopi`. */
    public function cari(string $nama): string
    {
        return self::rapikan($this->kueri[$nama] ?? "");
    }

    public function mauJson(): bool
    {
        return str_starts_with($this->jalur, "/api/") || str_contains($this->kepala["accept"] ?? "", "application/json");
    }

    private static function rapikan(mixed $nilai): string
    {
        return is_scalar($nilai) ? trim((string) $nilai) : "";
    }
}
```
Kelas kesalahannya:
```php
<?php
// src/Http/Galat.php
declare(strict_types=1);

namespace Warung\Http;

/** Kesalahan yang boleh diketahui pengunjung. */
final class Galat extends \RuntimeException
{
    public function __construct(public readonly int $status, string $pesan, public readonly array $kepala = [])
    {
        parent::__construct($pesan);
    }
}
```
### Mengapa selalu string?
Orang bisa mengirim `?cari[]=x`, dan PHP membuatnya menjadi array. `trim` lalu berhenti dengan kesalahan. `rapikan` mengubah apa pun yang bukan nilai tunggal menjadi teks kosong.
```php
<?php
use Warung\Http\Permintaan;

$p = new Permintaan("GET", "/", kueri: ["cari" => "  kopi ", "aneh" => ["x"]]);
var_dump($p->cari("cari"), $p->cari("aneh"), $p->cari("tidak-ada"), $p->mauJson());
```
```out
string(4) "kopi"
string(0) ""
string(0) ""
bool(false)
```
Perhatikan contoh tadi: permintaan dibuat tanpa browser dan tanpa server. Inilah yang nanti membuat seluruh aplikasi mudah diuji.
### readonly
`final readonly class` berarti isinya tidak bisa diubah setelah dibuat. Tidak ada kode yang diam-diam mengganti isian pengguna di tengah jalan.
! Cannot modify readonly property | Ada kode yang mencoba mengubah isi permintaan. | Kelasnya `readonly`. | Simpan hasil olahanmu di variabel sendiri.
?? fp-permintaan-array | perbaiki | Isian yang ternyata array | 30
`?cari[]=x` membuat `trim` gagal. Isi `$cari` dengan hasil `trim` hanya kalau `$nilai` berupa string. Kalau bukan, isi dengan `""`.
```start
<?php

$nilai = $_GET["cari"] ?? "";
$cari = trim($nilai);
```
```solve
<?php

$nilai = $_GET["cari"] ?? "";
$cari = is_string($nilai) ? trim($nilai) : "";
```
~ $cari = is_string( $nilai ) ? trim( $nilai ) : ""; :: Jenisnya diperiksa dulu
* Bentuknya `syarat ? kalau_ya : kalau_tidak`.
## fp-jawaban | Kelas Jawaban | HTML, JSON, dan pengalihan dengan status yang tepat. | 9 | php-header,mdn-status,mdn-303
Fungsi yang langsung memakai `echo` dan `header` sulit diperiksa hasilnya. Buat fungsimu **mengembalikan** jawaban, lalu kirim sekali di ujung.
```php
<?php
// src/Http/Jawaban.php
declare(strict_types=1);

namespace Warung\Http;

final readonly class Jawaban
{
    public function __construct(public string $isi = "", public int $status = 200, public array $kepala = [])
    {
    }

    public static function html(string $isi, int $status = 200): self
    {
        return new self($isi, $status, ["Content-Type" => "text/html; charset=utf-8"]);
    }

    public static function json(mixed $data, int $status = 200): self
    {
        $isi = json_encode($data, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        return new self($isi, $status, ["Content-Type" => "application/json; charset=utf-8", "Cache-Control" => "no-store"]);
    }

    /** 303 berarti: buka alamat ini dengan GET. */
    public static function alihkan(string $ke): self
    {
        return new self("", 303, ["Location" => $ke]);
    }

    public function dengan(array $kepala): self
    {
        return new self($this->isi, $this->status, [...$this->kepala, ...$kepala]);
    }

    public function kirim(): void
    {
        http_response_code($this->status);
        foreach ($this->kepala as $nama => $nilai) header("$nama: $nilai");
        echo $this->isi;
    }
}
```
```php
<?php
use Warung\Http\Jawaban;

$j = Jawaban::json(["nama" => "Kopi susu", "harga" => 18000], 201);
echo $j->status, " ", $j->isi, "\n";

$a = Jawaban::alihkan("/keranjang");
echo $a->status, " ", $a->kepala["Location"], "\n";
```
```out
201 {"nama":"Kopi susu","harga":18000}
303 /keranjang
```
### Kirim, alihkan, tampilkan
Setelah formulir berhasil disimpan, jangan menampilkan halaman langsung dari `POST`. Kalau pengguna memuat ulang, browser mengirim formulirnya lagi dan pesanannya menjadi dua. Balas dengan **303**, supaya browser membuka halaman baru dengan `GET`.
```text
POST /pesan  →  303 Location: /pesanan/K7Q2  →  GET /pesanan/K7Q2
```
### dengan() tidak mengubah yang lama
Karena `readonly`, `dengan` membuat jawaban baru berisi header tambahan. Yang asli tetap seperti semula.
### Mengalihkan ke alamat dari pengguna
Alamat seperti `/masuk?ke=https://situs-jahat.id` bisa dipakai menipu: pengguna masuk di situsmu, lalu dibawa ke situs palsu. Terima hanya jalur di situsmu sendiri:
```php
<?php
function tujuanAman(string $ke): string
{
    return preg_match("#^/(?![/\\\\])[^\\x00-\\x1f]*$#", $ke) ? $ke : "/";
}

foreach (["/keranjang", "https://jahat.id", "//jahat.id", "/\\jahat.id", ""] as $ke) echo tujuanAman($ke), "\n";
```
```out
/keranjang
/
/
/
/
```
`//jahat.id` dan `/\jahat.id` tampak seperti jalur, tetapi browser menganggapnya situs lain.
! Cannot modify header information - headers already sent | Ada yang tercetak sebelum header dikirim. | Spasi sebelum `<?php`, atau `echo` untuk memeriksa. | Hapus cetakannya. Jangan menutup file PHP dengan `?>`.
?? fp-jawaban-ulang | perbaiki | Pesanan yang tersimpan dua kali | 25
Memuat ulang halaman ini mengirim pesanannya lagi. Kembalikan pengalihan ke `/terima-kasih`.
```start
<?php

$toko->simpan($data);
return Jawaban::html("Terima kasih!");
```
```solve
<?php

$toko->simpan($data);
return Jawaban::alihkan("/terima-kasih");
```
~ return Jawaban::alihkan( "/terima-kasih" ); :: Browser diarahkan ke halaman baru
* Pakai metode yang memberi status 303.
?? fp-jawaban-json | tulis | Jawaban gagal berbentuk JSON | 25
Kembalikan jawaban JSON berisi `["galat" => "Stok habis"]` dengan status 409.
```solve
<?php

return Jawaban::json(["galat" => "Stok habis"], 409);
```
~ return Jawaban::json( [ "galat" => "Stok habis" ] , 409 ); :: Isi dan statusnya benar
* Status adalah masukan kedua.
## fp-rute | Router buatan sendiri | Mencocokkan alamat dengan fungsi, lengkap dengan penjaga. | 13 | php-preg,php-closure,mdn-405
**Router** menjawab satu pertanyaan: untuk alamat dan metode ini, fungsi mana yang dijalankan?
```php
<?php
// src/Http/Rute.php
declare(strict_types=1);

namespace Warung\Http;

use Closure;

final class Rute
{
    /** @var list<array{string, string, Closure, list<Closure>}> */
    private array $daftar = [];
    /** @var list<Closure> */
    private array $penjaga = [];

    /** @param list<Closure> $jaga dijalankan sebelum $aksi, berurutan */
    public function get(string $pola, Closure $aksi, array $jaga = []): void
    {
        $this->daftar[] = ["GET", $this->regex($pola), $aksi, $jaga];
    }

    public function post(string $pola, Closure $aksi, array $jaga = []): void
    {
        $this->daftar[] = ["POST", $this->regex($pola), $aksi, $jaga];
    }

    /** Penjaga untuk semua alamat. */
    public function jaga(Closure $penjaga): void
    {
        $this->penjaga[] = $penjaga;
    }

    public function jalankan(Permintaan $p): Jawaban
    {
        return $this->lapisi($this->penjaga, $this->cocokkan(...))($p);
    }

    private function cocokkan(Permintaan $p): Jawaban
    {
        $metode = $p->metode === "HEAD" ? "GET" : $p->metode;
        $boleh = [];
        foreach ($this->daftar as [$cara, $regex, $aksi, $jaga]) {
            if (!preg_match($regex, $p->jalur, $cocok)) continue;
            if ($cara !== $metode) {
                $boleh[] = $cara;
                continue;
            }
            $nilai = array_filter($cocok, is_string(...), ARRAY_FILTER_USE_KEY);
            return $this->lapisi($jaga, fn (Permintaan $p) => $aksi($p, ...$nilai))($p);
        }
        if ($boleh) throw new Galat(405, "Cara ini tidak didukung", ["Allow" => implode(", ", array_unique($boleh))]);
        throw new Galat(404, "Halaman tidak ditemukan");
    }

    private function lapisi(array $penjaga, Closure $inti): Closure
    {
        foreach (array_reverse($penjaga) as $jaga) {
            $dalam = $inti;
            $inti = fn (Permintaan $p) => $jaga($p, $dalam);
        }
        return $inti;
    }

    /** `/menu/{slug}` menjadi pola regex. `{id}` hanya cocok dengan angka. */
    private function regex(string $pola): string
    {
        $isi = preg_replace_callback("/\{(\w+)\}/", fn ($m) => "(?<$m[1]>" . ($m[1] === "id" ? "\d{1,9}" : "[A-Za-z0-9-]+") . ")", $pola);
        return "#^$isi$#D";
    }
}
```
```php
<?php
use Warung\Http\{Jawaban, Permintaan, Rute};

$r = new Rute();
$r->get("/", fn () => new Jawaban("beranda"));
$r->get("/menu/{slug}", fn (Permintaan $p, string $slug) => new Jawaban("menu $slug"));
$r->post("/dapur/{id}", fn (Permintaan $p, string $id) => new Jawaban("ubah $id"));

foreach ([["GET", "/"], ["GET", "/menu/kopi-susu"], ["POST", "/dapur/7"], ["GET", "/dapur/7"], ["GET", "/hilang"]] as [$m, $j]) {
    try {
        echo $r->jalankan(new Permintaan($m, $j))->isi, "\n";
    } catch (Warung\Http\Galat $g) {
        echo $g->status, " ", $g->getMessage(), "\n";
    }
}
```
```out
beranda
menu kopi-susu
ubah 7
405 Cara ini tidak didukung
404 Halaman tidak ditemukan
```
### Cara kerjanya
1. `{slug}` diubah menjadi grup bernama di regex, sehingga isinya diambil dengan nama yang sama.
2. `...$nilai` mengirimnya sebagai masukan bernama ke fungsimu. Nama di pola dan nama variabelnya harus sama.
3. Alamat yang ada tetapi metodenya salah dijawab **405**, bukan 404. Header `Allow` memberi tahu cara yang benar.
### Penjaga
Penjaga, sering disebut **middleware**, adalah fungsi yang berdiri di depan tujuanmu. Ia boleh meneruskan dengan `$lanjut($p)`, atau langsung menolak.
```php
<?php
use Warung\Http\{Jawaban, Permintaan, Rute};

$r = new Rute();
$r->jaga(function (Permintaan $p, Closure $lanjut) {
    $jawaban = $lanjut($p);
    return $jawaban->dengan(["X-Waktu" => "3 ms"]);
});
$tutup = fn (Permintaan $p, Closure $lanjut) => $p->cari("kunci") === "rahasia" ? $lanjut($p) : new Jawaban("ditolak", 403);
$r->get("/dalam", fn () => new Jawaban("isi rahasia"), [$tutup]);

foreach ([[], ["kunci" => "rahasia"]] as $kueri) {
    $j = $r->jalankan(new Permintaan("GET", "/dalam", $kueri));
    echo $j->status, " ", $j->isi, " ", $j->kepala["X-Waktu"], "\n";
}
```
```out
403 ditolak 3 ms
200 isi rahasia 3 ms
```
Susunannya seperti bawang. Permintaan masuk melewati setiap lapisan, dan jawabannya keluar melewati lapisan yang sama.
! Unknown named parameter $slug | Nama di pola tidak sama dengan nama variabelnya. | Polanya `{slug}`, fungsinya menerima `$nama`. | Samakan keduanya.
?? fp-rute-tambah | tulis | Menambah alamat | 25
Daftarkan `GET /pesanan/{kode}` di `$r`. Fungsinya menerima `Permintaan $p` dan `string $kode`, dan mengembalikan `new Jawaban($kode)`.
```solve
<?php

$r->get("/pesanan/{kode}", fn (Permintaan $p, string $kode) => new Jawaban($kode));
```
~ $r->get( "/pesanan/{kode}" , :: Alamatnya terdaftar untuk GET
~ fn ( Permintaan $p , string $kode ) => new Jawaban( $kode ) :: Fungsinya menerima kode
* Nama variabelnya harus sama dengan nama di dalam kurung kurawal.
?? fp-rute-jaga | isi | Meneruskan permintaan | 25
Lengkapi penjaga ini: tolak dengan status 403 kalau belum masuk, dan teruskan kalau sudah.
```start
<?php

$jaga = function (Permintaan $p, Closure $lanjut) use ($sudahMasuk) {
    if (!$sudahMasuk) return new Jawaban("Masuk dulu", ___);
    return $___($p);
};
```
```solve
<?php

$jaga = function (Permintaan $p, Closure $lanjut) use ($sudahMasuk) {
    if (!$sudahMasuk) return new Jawaban("Masuk dulu", 403);
    return $lanjut($p);
};
```
~ new Jawaban( "Masuk dulu" , 403 ) :: Yang belum masuk ditolak
~ return $lanjut( $p ); :: Permintaan diteruskan
* Tanpa memanggil `$lanjut`, fungsi tujuannya tidak pernah berjalan.
## fp-tampilan | Tampilan dan bingkai | HTML terpisah dari logika, dengan satu bingkai untuk semua halaman. | 10 | php-obstart,php-extract,php-alt
PHP adalah mesin template sejak lahir. Yang kamu perlukan hanya kebiasaan yang rapi dan satu kelas kecil.
```php
<?php
// src/Tampilan.php
declare(strict_types=1);

namespace Warung;

final class Tampilan
{
    /** @param array<string, mixed> $bersama tersedia di semua tampilan */
    public function __construct(private readonly string $folder, private array $bersama = [])
    {
    }

    /** Halaman utuh, lengkap dengan bingkainya. */
    public function halaman(string $nama, array $data = []): string
    {
        $isi = $this->potongan($nama, $data);
        return $this->potongan("bingkai", ["judul" => "Warung", ...$data, "isi" => $isi]);
    }

    /** Satu file saja, tanpa bingkai. */
    public function potongan(string $nama, array $data = []): string
    {
        return (function (string $__file, array $__data): string {
            extract($__data, EXTR_SKIP);
            ob_start();
            try {
                require $__file;
                return ob_get_contents();
            } finally {
                ob_end_clean();
            }
        })->call($this, "$this->folder/$nama.php", [...$this->bersama, ...$data]);
    }
}
```
: ob_start :: Menampung semua yang dicetak, bukan langsung mengirimnya.
: extract :: Mengubah `["judul" => "Menu"]` menjadi variabel `$judul`.
: finally :: Penampungnya tetap ditutup walau tampilannya gagal. Tanpa ini, setengah halaman bisa bocor ke jawaban galat.
### Bingkai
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
    <main class="isi"><?= $isi ?></main>
  </body>
</html>
```
`$isi` tidak memakai `e()` karena sudah berupa HTML buatan kita sendiri. Semua yang lain wajib.
### Halaman galat
```php
<?php // tampilan/galat.php ?>
<h1><?= e($pesan) ?></h1>
<p>Kode <?= e($status) ?>. <a href="/">Kembali ke menu</a></p>
```
```php
<?php
use Warung\Tampilan;

$t = new Tampilan(__DIR__ . "/tampilan");
echo $t->potongan("galat", ["status" => 404, "pesan" => "Halaman <tidak> ada"]);
```
```out
<h1>Halaman &lt;tidak&gt; ada</h1>
<p>Kode 404. <a href="/">Kembali ke menu</a></p>
```
### Yang boleh ada di tampilan
- `<?= e($x) ?>`, `foreach`, dan `if`.
- Fungsi bentuk seperti `rupiah()`.

Yang tidak boleh: SQL, membaca `$_POST`, dan menentukan siapa yang berhak. Kalau ada perhitungan panjang, kerjakan sebelum tampilannya dipanggil.

> Nama tampilan selalu kamu tulis sendiri di kode. Jangan mengambilnya dari alamat, karena pengunjung bisa meminta file lain di servermu.
! Undefined variable $judul | Tampilan memakai data yang tidak dikirim. | Lupa menyebutnya di array data. | Kirim nilainya, atau beri bawaan di `halaman`.
?? fp-tampilan-daftar | tulis | Menampilkan daftar | 30
Dengan `foreach` bentuk titik dua, tampilkan setiap `$m` dari `$menu` sebagai `<li>` berisi `$m["nama"]` yang aman.
```solve
<?php foreach ($menu as $m): ?>
<li><?= e($m["nama"]) ?></li>
<?php endforeach ?>
```
~ foreach ( $menu as $m ): :: Setiap menu diulang
~ <li><?= e( $m["nama"] ) ?></li> :: Namanya tampil dengan aman
~ endforeach :: Perulangannya ditutup
* Bentuk titik dua ditutup dengan `endforeach`.
## fp-wadah | Wadah yang merakit objek | Setiap kelas menerima yang dibutuhkannya, tanpa membuatnya sendiri. | 10 | php-reflection,php-instanceof,phpstan-generics
Kelas yang membaca database butuh `PDO`. Kelas yang mengurus akun butuh kelas pengguna, yang butuh `PDO` juga. Kalau setiap kelas membuatnya sendiri, ada banyak sambungan dan tidak ada yang bisa diganti saat diuji.

Aturannya: **terima lewat constructor**. Cara ini bernama *dependency injection*.
```banding php
<?php
final class Laporan
{
    public function total(): int
    {
        $db = new PDO("mysql:host=127.0.0.1;dbname=warung", "root", "");
        return (int) $db->query("SELECT SUM(total) FROM pesanan")->fetchColumn();
    }
}
---
<?php
final readonly class Laporan
{
    public function __construct(private PDO $db)
    {
    }

    public function total(): int
    {
        return (int) $this->db->query("SELECT SUM(total) FROM pesanan")->fetchColumn();
    }
}
---
Yang kedua memakai sambungan milik bersama. Saat diuji, kamu bisa memberinya database lain.
```
### Siapa yang merakit?
**Wadah** membaca constructor setiap kelas, lalu menyiapkan isinya.
```php
<?php
// src/Wadah.php
declare(strict_types=1);

namespace Warung;

use Closure;
use LogicException;
use ReflectionClass;
use ReflectionNamedType;

final class Wadah
{
    /** @var array<class-string, Closure> */
    private array $resep = [];
    /** @var array<class-string, object> */
    private array $jadi = [];

    /** Cara membuat kelas yang tidak bisa ditebak sendiri. */
    public function pasang(string $kelas, Closure $resep): void
    {
        $this->resep[$kelas] = $resep;
    }

    /**
     * @template T of object
     * @param class-string<T> $kelas
     * @return T
     */
    public function ambil(string $kelas): object
    {
        return $this->jadi[$kelas] ??= isset($this->resep[$kelas]) ? ($this->resep[$kelas])($this) : $this->buat($kelas);
    }

    private function buat(string $kelas): object
    {
        $isi = [];
        foreach ((new ReflectionClass($kelas))->getConstructor()?->getParameters() ?? [] as $masukan) {
            $jenis = $masukan->getType();
            if (!$jenis instanceof ReflectionNamedType || $jenis->isBuiltin()) {
                throw new LogicException("$kelas butuh resep untuk \${$masukan->getName()}");
            }
            $isi[] = $this->ambil($jenis->getName());
        }
        return new $kelas(...$isi);
    }
}
```
```php
<?php
use Warung\Wadah;

final class Jam
{
    public function __construct(public string $zona) { echo "Jam dibuat\n"; }
}
final class Struk
{
    public function __construct(public Jam $jam) {}
}

$w = new Wadah();
$w->pasang(Jam::class, fn () => new Jam("Asia/Jakarta"));

echo $w->ambil(Struk::class)->jam->zona, "\n";
var_dump($w->ambil(Struk::class) === $w->ambil(Struk::class));
```
```out
Jam dibuat
Asia/Jakarta
bool(true)
```
1. `Struk` tidak punya resep, jadi constructor-nya dibaca. Ia butuh `Jam`.
2. `Jam` butuh teks, yang tidak bisa ditebak, jadi resepnya dipakai.
3. Hasilnya disimpan. Permintaan berikutnya mendapat objek yang sama.
### Baru dibuat saat diperlukan
Sambungan MySQL tidak dibuka untuk halaman yang tidak memakainya, karena resepnya baru berjalan saat `ambil` dipanggil.
### Jangan membawa wadahnya ke mana-mana
Panggil `ambil` hanya di file rute. Kalau sebuah kelas menerima `Wadah`, kebutuhannya tidak lagi terbaca dari constructor-nya.
! butuh resep untuk $folder | Constructor menerima nilai biasa. | Wadah tidak bisa menebak isi teks atau angka. | Daftarkan dengan `pasang`.
?? fp-wadah-suntik | perbaiki | Menerima, bukan membuat | 30
Ubah kelas ini supaya menerima `PDO $db` lewat constructor sebagai properti `private`.
```start
<?php

final class TokoKupon
{
    private PDO $db;

    public function __construct()
    {
        $this->db = new PDO("mysql:host=127.0.0.1;dbname=warung", "root", "");
    }
}
```
```solve
<?php

final class TokoKupon
{
    public function __construct(private PDO $db)
    {
    }
}
```
~ __construct( private PDO $db ) :: Sambungan diterima dari luar
!~ new PDO( :: Kelas ini tidak menyambung sendiri
* Properti bisa ditulis langsung di constructor.
## fp-aplikasi | Merakit aplikasi | Pintu masuk, penanganan galat, dan halaman pertama. | 11 | php-server,php-errorlog,php-displayerrors
Semua bagian sudah ada. Sekarang disatukan.
### Menangkap semua kesalahan
```php
<?php
// src/Aplikasi.php
declare(strict_types=1);

namespace Warung;

use Closure;
use Throwable;
use Warung\Http\{Galat, Jawaban, Permintaan, Rute};

final readonly class Aplikasi
{
    /** @param Closure(Throwable): void $catat */
    public function __construct(private Rute $rute, private Tampilan $tampilan, private Closure $catat)
    {
    }

    public function tangani(Permintaan $p): Jawaban
    {
        try {
            return $this->rute->jalankan($p);
        } catch (Galat $g) {
            return $this->gagal($p, $g->status, $g->getMessage())->dengan($g->kepala);
        } catch (Throwable $e) {
            ($this->catat)($e);
            return $this->gagal($p, 500, "Terjadi kesalahan di server");
        }
    }

    private function gagal(Permintaan $p, int $status, string $pesan): Jawaban
    {
        return $p->mauJson()
            ? Jawaban::json(["galat" => $pesan], $status)
            : Jawaban::html($this->tampilan->halaman("galat", ["judul" => $pesan, "status" => $status, "pesan" => $pesan]), $status);
    }
}
```
`Galat` adalah kesalahan yang memang untuk pengunjung. Selain itu, rinciannya hanya masuk catatan. Isi pesan database bisa membocorkan nama tabel dan letak file.
### Merakit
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
function rakit(array $atur, Closure $sambung): Aplikasi
{
    $akar = dirname(__DIR__);
    $w = new Wadah();
    $w->pasang(PDO::class, $sambung);
    $w->pasang(Tampilan::class, fn () => new Tampilan("$akar/tampilan"));

    $rute = new Rute();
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
Tambahkan file ini ke `composer.json`, di sebelah `src/bantu.php`:
```json
"files": ["src/bantu.php", "src/rakit.php"]
```
`ATTR_INIT_COMMAND` menyamakan jam MySQL dengan jam PHP, supaya laporan harian tidak bergeser tujuh jam.

Setiap file di folder `rute` mengembalikan satu fungsi. Fitur baru berarti file baru, tanpa mengubah yang lama. File pertama hanya untuk memastikan semuanya hidup:
```php
<?php
// rute/sehat.php
declare(strict_types=1);

use Warung\Http\{Jawaban, Rute};
use Warung\Wadah;

return function (Rute $r, Wadah $w): void {
    $r->get("/sehat", function () use ($w) {
        $w->ambil(PDO::class)->query("SELECT 1");
        return Jawaban::json(["sehat" => true]);
    });
};
```
### Pintu masuk
```php
<?php
// public/index.php
declare(strict_types=1);

use Warung\Http\Permintaan;
use function Warung\{rakit, sambung};

// Hanya untuk server belajar: file biasa seperti gaya.css dikirim apa adanya.
if (PHP_SAPI === "cli-server" && is_file(__DIR__ . parse_url($_SERVER["REQUEST_URI"], PHP_URL_PATH))) return false;

require __DIR__ . "/../vendor/autoload.php";
$atur = require __DIR__ . "/../.env.php";

ini_set("display_errors", $atur["mode"] === "belajar" ? "1" : "0");
date_default_timezone_set("Asia/Jakarta");

rakit($atur, fn () => sambung($atur["db"]))->tangani(Permintaan::tangkap())->kirim();
```
Jalankan servernya, lalu buka `http://localhost:8000/sehat`. Kalau muncul `{"sehat":true}`, seluruh jalur dari browser sampai MySQL sudah tersambung. Alamat lain menampilkan halaman galat buatanmu.
```php
<?php
use Warung\Http\Permintaan;
use function Warung\rakit;

$app = rakit([], fn () => $db);
foreach (["/sehat", "/hilang", "/api/hilang"] as $jalur) {
    $j = $app->tangani(new Permintaan("GET", $jalur));
    echo $j->status, " ", $j->kepala["Content-Type"], "\n";
}
```
```out
200 application/json; charset=utf-8
404 text/html; charset=utf-8
404 application/json; charset=utf-8
```
### Bedanya belajar dan tayang
: belajar :: Kesalahan tampil di layar, supaya cepat ketemu.
: tayang :: Kesalahan hanya masuk catatan.
! Call to undefined function Warung\rakit() | `src/rakit.php` belum dimuat. | `files` di `composer.json` belum diperbarui. | Jalankan `composer dump-autoload`.
?? fp-aplikasi-bocor | perbaiki | Rincian yang bocor | 30
Catat kesalahannya dengan `error_log((string) $e)`, lalu tampilkan hanya `Terjadi kesalahan di server`.
```start
<?php

try {
    $app->jalankan();
} catch (Throwable $e) {
    http_response_code(500);
    echo $e->getMessage();
}
```
```solve
<?php

try {
    $app->jalankan();
} catch (Throwable $e) {
    http_response_code(500);
    error_log((string) $e);
    echo "Terjadi kesalahan di server";
}
```
~ error_log( (string) $e ); :: Rinciannya masuk catatan
~ echo "Terjadi kesalahan di server"; :: Pengunjung mendapat pesan umum
!~ echo $e->getMessage( ) :: Pesan aslinya tidak ditampilkan
* `(string) $e` berisi pesan, file, dan urutan panggilannya.
