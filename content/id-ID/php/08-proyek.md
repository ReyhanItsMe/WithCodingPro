# Proyek dan rangkuman
## php-proyek | Proyek: buku tamu | Formulir, pemeriksaan, sesi, CSRF, dan berkas JSON. | 18 | forms,sessions,escape,jsonencode,flock
Sekarang semuanya digabung. Buku tamu ini bisa menerima pesan, menolak isian yang salah, menampilkan yang terbaru, dan aman dari XSS dan CSRF. Datanya disimpan di berkas JSON, jadi tidak butuh database.
### Susunan folder
```text
buku-tamu/
├── public/
│   └── index.php
├── src/
│   ├── BukuTamu.php
│   └── bantu.php
└── data/            dibuat otomatis
```
### Langkah 1: menyimpan dan membaca
Isi `src/BukuTamu.php`:
```php
<?php
declare(strict_types=1);

final class BukuTamu
{
    public function __construct(private string $file)
    {
    }

    /** @return list<array{nama: string, isi: string, waktu: string}> */
    public function semua(): array
    {
        if (!is_file($this->file)) return [];

        return array_reverse(json_decode(file_get_contents($this->file), true, flags: JSON_THROW_ON_ERROR));
    }

    public function tambah(string $nama, string $isi, DateTimeImmutable $waktu): void
    {
        if (!is_dir(dirname($this->file))) mkdir(dirname($this->file), 0775, true);

        $buka = fopen($this->file, "c+");
        flock($buka, LOCK_EX);
        $pesan = json_decode(stream_get_contents($buka) ?: "[]", true, flags: JSON_THROW_ON_ERROR);
        $pesan[] = ["nama" => $nama, "isi" => $isi, "waktu" => $waktu->format(DATE_ATOM)];

        rewind($buka);
        ftruncate($buka, 0);
        fwrite($buka, json_encode($pesan, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE));
        fclose($buka);
    }
}

$buku = new BukuTamu(sys_get_temp_dir() . "/tamu/pesan.json");
$buku->tambah("Sabrina", "Kopinya enak!", new DateTimeImmutable("2026-12-23 09:00"));
$buku->tambah("Budi", "Tempatnya nyaman", new DateTimeImmutable("2026-12-23 10:00"));

foreach ($buku->semua() as $p) echo "{$p['nama']}: {$p['isi']}\n";
```
```out
Budi: Tempatnya nyaman
Sabrina: Kopinya enak!
```
1. Letak berkas dikirim dari luar, jadi kelasnya bisa diuji dengan berkas sementara.
2. `flock` menjaga supaya dua tamu yang mengirim bersamaan tidak saling menimpa.
3. `semua()` membalik urutannya supaya yang terbaru di atas.
Lima baris terakhir hanya untuk mencoba. Hapus dari `BukuTamu.php` setelah berhasil.
### Langkah 2: fungsi bantu
Isi `src/bantu.php`:
```php
<?php
declare(strict_types=1);

function e(string $teks): string
{
    return htmlspecialchars($teks, ENT_QUOTES | ENT_SUBSTITUTE, "UTF-8");
}

/** @return array{0: array{nama: string, isi: string}, 1: array<string, string>} */
function periksa(array $isian): array
{
    $ambil = fn(string $kunci) => is_string($isian[$kunci] ?? null) ? trim($isian[$kunci]) : "";
    $data = ["nama" => $ambil("nama"), "isi" => $ambil("isi")];
    $galat = [];

    if ($data["nama"] === "") $galat["nama"] = "Nama wajib diisi.";
    elseif (mb_strlen($data["nama"]) > 40) $galat["nama"] = "Nama paling panjang 40 huruf.";

    if (mb_strlen($data["isi"]) < 3) $galat["isi"] = "Pesan minimal 3 huruf.";
    elseif (mb_strlen($data["isi"]) > 300) $galat["isi"] = "Pesan paling panjang 300 huruf.";

    return [$data, $galat];
}

[$data, $galat] = periksa(["nama" => " Sari ", "isi" => "Halo semua"]);
echo $data["nama"], ", galat: ", count($galat), "\n";

[, $galat] = periksa(["nama" => ["aneh"], "isi" => "a"]);
echo implode(" ", $galat), "\n";
```
```out
Sari, galat: 0
Nama wajib diisi. Pesan minimal 3 huruf.
```
Tes kedua mengirim **array** sebagai nama. Itu bisa dilakukan siapa saja dengan menulis `nama[]` di formulir. Tanpa `is_string`, `trim` akan gagal dan halaman menjadi error 500.
### Langkah 3: halaman
Isi `public/index.php`:
```php
<?php
declare(strict_types=1);

require __DIR__ . "/../src/BukuTamu.php";
require __DIR__ . "/../src/bantu.php";

date_default_timezone_set("Asia/Jakarta");
session_start(["cookie_httponly" => true, "cookie_samesite" => "Lax", "use_strict_mode" => true]);
$_SESSION["csrf"] ??= bin2hex(random_bytes(32));

$buku = new BukuTamu(__DIR__ . "/../data/pesan.json");
$data = ["nama" => "", "isi" => ""];
$galat = [];

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $token = $_POST["csrf"] ?? "";
    if (!is_string($token) || !hash_equals($_SESSION["csrf"], $token)) {
        http_response_code(403);
        exit("Sesi berakhir. Muat ulang halaman.");
    }

    [$data, $galat] = periksa($_POST);
    if (!$galat) {
        $buku->tambah($data["nama"], $data["isi"], new DateTimeImmutable());
        $_SESSION["pesan"] = "Terima kasih, pesanmu tersimpan.";
        header("Location: /", true, 303);
        exit;
    }
    http_response_code(422);
}

$kilat = $_SESSION["pesan"] ?? null;
unset($_SESSION["pesan"]);
?>
<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Buku tamu</title>
  <style>
    body { max-width: 36rem; margin: 0 auto; padding: 1.5rem; font: 1rem/1.6 system-ui, sans-serif; }
    input, textarea { display: block; width: 100%; box-sizing: border-box; padding: .6rem; font: inherit; }
    label { display: block; margin-top: 1rem; }
    button { margin-top: 1rem; padding: .7rem 1.2rem; font: inherit; }
    .galat { color: #b91c1c; }
    article { border-top: 1px solid #ddd; padding: .75rem 0; }
  </style>
</head>
<body>
  <h1>Buku tamu</h1>
  <?php if ($kilat): ?><p role="status"><?= e($kilat) ?></p><?php endif; ?>

  <form method="post">
    <input type="hidden" name="csrf" value="<?= e($_SESSION["csrf"]) ?>">

    <label for="nama">Nama</label>
    <input id="nama" name="nama" maxlength="40" required value="<?= e($data["nama"]) ?>">
    <?php if (isset($galat["nama"])): ?><p class="galat"><?= e($galat["nama"]) ?></p><?php endif; ?>

    <label for="isi">Pesan</label>
    <textarea id="isi" name="isi" rows="3" maxlength="300" required><?= e($data["isi"]) ?></textarea>
    <?php if (isset($galat["isi"])): ?><p class="galat"><?= e($galat["isi"]) ?></p><?php endif; ?>

    <button>Kirim</button>
  </form>

  <?php foreach ($buku->semua() as $p): ?>
    <article>
      <strong><?= e($p["nama"]) ?></strong>
      <small><?= (new DateTimeImmutable($p["waktu"]))->format("d/m/Y H:i") ?></small>
      <p><?= nl2br(e($p["isi"])) ?></p>
    </article>
  <?php endforeach; ?>
</body>
</html>
```
: $_SESSION["csrf"] ??= … :: Token dibuat sekali untuk setiap pengunjung.
: 303 lalu exit :: Memuat ulang halaman tidak mengirim pesan dua kali.
: 422 :: Memberi tahu browser bahwa isiannya ditolak.
: nl2br(e(…)) :: Amankan dulu, baru ubah baris baru menjadi `<br>`. Kalau dibalik, `<br>`-nya ikut diamankan.
### Langkah 4: menjalankan
```bash
php -S localhost:8000 -t public
```
Buka `http://localhost:8000`, lalu coba:
- Kirim pesan biasa.
- Kirim `<b>tebal</b>`. Harus tampil sebagai tulisan, bukan huruf tebal.
- Kosongkan nama. Pesan kesalahan muncul dan isian lain tidak hilang.
- Muat ulang setelah mengirim. Pesannya tidak boleh menjadi dua.
### Mengembangkannya
1. Tambahkan pemilik yang bisa masuk dan menghapus pesan.
2. Batasi satu pesan per menit untuk setiap sesi.
3. Tampilkan 10 pesan per halaman dengan `array_slice`.
4. Pindahkan datanya ke MySQL. Caranya ada di kategori **Database dengan PHP**.
?? php-proyek-aman | perbaiki | Urutan yang salah | 30
Tulisan `<br>` muncul di layar. Perbaiki urutan pengamannya.
```start
<p><?= e(nl2br($pesan["isi"])) ?></p>
```
```solve
<p><?= nl2br(e($pesan["isi"])) ?></p>
```
~ <?= nl2br( e( $pesan["isi"] ) ) ?> :: Diamankan dulu, baru diberi baris baru
* Yang di dalam kurung dikerjakan lebih dulu.
?? php-proyek-terbaru | tulis | Tiga pesan terbaru | 30
`$semua` berisi pesan dari yang lama ke yang baru. Isi `$terbaru` dengan 3 pesan terbaru, yang paling baru di depan. Pakai `array_reverse` dan `array_slice`.
```solve
<?php

$terbaru = array_slice(array_reverse($semua), 0, 3);
```
~ $terbaru = array_slice( array_reverse( $semua ), 0, 3 ); :: Dibalik lalu diambil tiga
* Balik dulu, lalu ambil dari depan.
## php-dasar | Rangkuman PHP | Semua yang penting dalam satu halaman, untuk mengulang. | 20 | intro,types,strings,arrays,functions,match,escape,webserver,filtervar,versions
Pakai halaman ini untuk mengulang atau mencari contoh dengan cepat. Penjelasan lengkapnya ada di bab sebelumnya.
**PHP** berjalan di server. Pengunjung tidak pernah melihat kodenya, hanya hasilnya. Hampir semua layanan hosting mendukungnya, dan Laravel serta WordPress dibuat dengan PHP.
1. Browser meminta `menu.php`.
2. Server menjalankan kode PHP di dalamnya.
3. Hasilnya, biasanya HTML, dikirim ke browser.
### Memasang
Pasang PHP 8.4 atau lebih baru dari php.net, atau pakai paket seperti Laragon di Windows. Lalu periksa:
```bash
php --version
```
PHP punya server kecil untuk belajar. Buat folder berisi `index.php`, lalu jalankan:
```bash
php -S localhost:8000
```
> Server bawaan itu hanya untuk komputermu sendiri. Di hosting, PHP dijalankan oleh Nginx atau Apache.
### Kode pertama
```php
<?php
$nama = "Sabrina";
$harga = 18000;
echo "Halo, $nama\n";
echo 'Halo, $nama' . "\n";
echo "Harga: Rp" . number_format($harga, 0, ",", ".") . "\n";
```
```out
Halo, Sabrina
Halo, $nama
Harga: Rp18.000
```
: <?php :: Tanda mulai kode PHP.
: $nama :: Variabel selalu diawali `$`.
: ; :: Setiap perintah diakhiri titik koma.
: "…" :: Kutip dua mengganti variabel dengan isinya.
: '…' :: Kutip satu menulis apa adanya.
: . :: Titik menyambung teks. Bukan `+`.
Kalau file hanya berisi PHP, jangan tulis `?>` di akhir. Spasi setelahnya bisa ikut terkirim.
### Jenis nilai
```php
<?php
declare(strict_types=1);

var_dump(3, 3.5, "3", true, null);
var_dump("3" == 3, "3" === 3);
```
```out
int(3)
float(3.5)
string(1) "3"
bool(true)
NULL
bool(true)
bool(false)
```
`==` mengubah jenis dulu sebelum membandingkan, `===` tidak. Biasakan memakai `===`. `declare(strict_types=1)` membuat PHP menolak jenis yang salah pada pemanggilan fungsi. Tulis di baris pertama setiap file.
### Array
```php
<?php
$menu = ["Kopi", "Teh"];
$menu[] = "Roti";

$kopi = ["nama" => "Kopi", "harga" => 18000];
$kopi["stok"] = 5;

echo count($menu), " ", $menu[2], "\n";
foreach ($kopi as $kunci => $nilai) {
    echo "$kunci: $nilai\n";
}
echo $kopi["diskon"] ?? 0, "\n";
```
```out
3 Roti
nama: Kopi
harga: 18000
stok: 5
0
```
Array PHP bisa menjadi daftar (berurutan) atau pasangan kunci dan nilai. `??` memberi nilai cadangan kalau kuncinya tidak ada.
### Mengolah array
```php
<?php
$pesanan = [
    ["nama" => "Kopi", "harga" => 18000, "jumlah" => 2],
    ["nama" => "Teh", "harga" => 10000, "jumlah" => 0],
];

$ada = array_filter($pesanan, fn($p) => $p["jumlah"] > 0);
$subtotal = array_map(fn($p) => $p["harga"] * $p["jumlah"], $ada);

echo implode(", ", array_column($ada, "nama")), "\n";
echo array_sum($subtotal), "\n";
```
```out
Kopi
36000
```
`fn($p) => …` adalah fungsi singkat, mirip `=>` di JavaScript. `array_filter` mempertahankan kunci asli, jadi pakai `array_values` kalau kamu butuh urutan 0, 1, 2 lagi.
### Pilihan
```php
<?php
$status = "dikirim";

$teks = match ($status) {
    "baru" => "Menunggu dibuat",
    "dibuat", "dikirim" => "Sedang diproses",
    default => "Tidak dikenal",
};
echo $teks, "\n";

$stok = 0;
if ($stok > 0) {
    echo "Tersedia\n";
} else {
    echo "Habis\n";
}
```
```out
Sedang diproses
Habis
```
`match` membandingkan dengan `===` dan langsung menghasilkan nilai. Tanpa `default`, nilai yang tidak terdaftar menimbulkan `UnhandledMatchError`.
### Fungsi
```php
<?php
declare(strict_types=1);

function total(int $harga, int $jumlah = 1, float $diskon = 0): int
{
    return (int) round($harga * $jumlah * (1 - $diskon));
}

echo total(18000), "\n";
echo total(18000, 2), "\n";
echo total(harga: 20000, diskon: 0.1), "\n";
```
```out
18000
36000
18000
```
: int $harga :: Jenis masukan.
: $jumlah = 1 :: Nilai kalau tidak diisi.
: ): int :: Jenis hasil.
: diskon: 0.1 :: Masukan dengan nama. Yang di tengah boleh dilewati.
Variabel di luar fungsi **tidak** terlihat di dalamnya. Kirim sebagai masukan.
### Kelas
```php
<?php
final class Menu
{
    public function __construct(
        public readonly string $nama,
        public readonly int $harga,
    ) {}

    public function label(): string
    {
        return "{$this->nama}, Rp" . number_format($this->harga, 0, ",", ".");
    }
}

$kopi = new Menu("Kopi", 18000);
echo $kopi->label(), "\n";
```
```out
Kopi, Rp18.000
```
PHP memakai `->` untuk mengakses isi objek, bukan titik. `readonly` membuat nilainya tidak bisa diganti setelah dibuat.
### PHP di dalam HTML
```php
<?php $menu = ["Kopi", "<b>Teh</b>"]; ?>
<ul>
<?php foreach ($menu as $nama): ?>
  <li><?= htmlspecialchars($nama) ?></li>
<?php endforeach; ?>
</ul>
```
```out
<ul>
  <li>Kopi</li>
  <li>&lt;b&gt;Teh&lt;/b&gt;</li>
</ul>
```
`<?= … ?>` adalah singkatan dari `echo`. `htmlspecialchars` mengubah `<` dan `>` menjadi tulisan biasa.
```banding php
<p>Halo, <?= $_GET["nama"] ?></p>
---
<p>Halo, <?= htmlspecialchars($_GET["nama"] ?? "") ?></p>
---
Tanpa pengaman, orang bisa mengirim tautan berisi skrip yang berjalan di browser korban. Serangan ini bernama XSS.
```
### Formulir
```php
<?php
declare(strict_types=1);

$galat = [];
$nama = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $nama = trim($_POST["nama"] ?? "");
    $harga = filter_var($_POST["harga"] ?? "", FILTER_VALIDATE_INT, ["options" => ["min_range" => 0]]);

    if ($nama === "") $galat["nama"] = "Nama wajib diisi.";
    if ($harga === false) $galat["harga"] = "Harga harus angka 0 atau lebih.";

    if (!$galat) {
        // simpan ke database di sini
        header("Location: /?tersimpan=1");
        exit;
    }
}
?>
<form method="post">
  <label for="nama">Nama</label>
  <input id="nama" name="nama" value="<?= htmlspecialchars($nama) ?>">
  <?php if (isset($galat["nama"])): ?><p><?= $galat["nama"] ?></p><?php endif; ?>
  <label for="harga">Harga</label>
  <input id="harga" name="harga" inputmode="numeric">
  <button>Simpan</button>
</form>
```
1. Halaman yang sama menampilkan dan menerima formulir.
2. `$_POST` berisi isian menurut atribut `name`, dan semuanya berupa teks.
3. `filter_var` mengembalikan `false` kalau isinya bukan angka yang sah.
4. Setelah berhasil, pengunjung **dialihkan**. Tanpa ini, memuat ulang halaman mengirim data dua kali.
5. `exit` wajib setelah `header("Location: …")`, karena kode di bawahnya tetap berjalan.
### Rute dengan satu pintu
Aplikasi yang rapi memakai satu file masuk, `public/index.php`, untuk semua alamat.
```php
<?php
declare(strict_types=1);

function pilihRute(string $method, string $alamat): array
{
    $jalur = parse_url($alamat, PHP_URL_PATH);
    return match (true) {
        $method === "GET" && $jalur === "/" => ["beranda", null],
        $method === "GET" && preg_match("#^/menu/(\d+)$#", $jalur, $m) === 1 => ["menu", (int) $m[1]],
        default => ["404", null],
    };
}

echo json_encode(pilihRute("GET", "/")), "\n";
echo json_encode(pilihRute("GET", "/menu/7?dari=beranda")), "\n";
echo json_encode(pilihRute("GET", "/entah")), "\n";
```
```out
["beranda",null]
["menu",7]
["404",null]
```
Jalankan dengan `php -S localhost:8000 -t public`. Hanya folder `public` yang bisa dibuka pengunjung, sehingga file rahasia di luarnya tetap aman.
### Menangani kesalahan
```php
<?php
function bagi(int $a, int $b): float
{
    if ($b === 0) {
        throw new InvalidArgumentException("Pembagi tidak boleh 0");
    }
    return $a / $b;
}

try {
    echo bagi(10, 0);
} catch (InvalidArgumentException $e) {
    echo "Gagal: ", $e->getMessage(), "\n";
}
```
```out
Gagal: Pembagi tidak boleh 0
```
Saat belajar, tampilkan semua kesalahan. Di situs sungguhan, atur `display_errors=0` dan catat ke file, karena pesan kesalahan bisa membocorkan alamat file dan isi database.
### Composer
**Composer** adalah pengelola paket PHP. `composer require nama/paket` memasang paket, dan `require "vendor/autoload.php";` memuat semuanya. Laravel dipasang lewat Composer.
### Kata sandi
```php
<?php
$hash = password_hash("rahasia123", PASSWORD_DEFAULT);
var_dump(password_verify("rahasia123", $hash));
var_dump(password_verify("salah", $hash));
```
```out
bool(true)
bool(false)
```
Simpan hanya hasil `password_hash`. Jangan pernah menyimpan kata sandi asli, dan jangan memakai `md5` atau `sha1`.
### Ringkasan
- PHP berjalan di server dan mengirim hasilnya.
- Pakai `===`, `declare(strict_types=1)`, dan jenis pada fungsi.
- Semua yang datang dari pengguna diperiksa saat masuk, dan diamankan dengan `htmlspecialchars` saat ditampilkan.
- Langkah berikutnya: menyimpan data di materi Database dengan PHP.
! syntax error, unexpected … | PHP bingung di baris itu. | Biasanya titik koma kurang di baris **sebelumnya**. | Periksa akhir baris di atasnya.
! Undefined array key "nama" | Kunci itu tidak ada. | Membuka halaman tanpa mengirim formulir. | Pakai `$_POST["nama"] ?? ""`.
! Cannot modify header information - headers already sent | Ada tulisan yang terkirim lebih dulu. | Spasi sebelum `<?php`, atau `echo` sebelum `header`. | Pindahkan `header` ke paling atas.
! Kode PHP tampil sebagai tulisan | Filenya tidak dijalankan PHP. | Membuka file langsung dari folder. | Buka lewat `http://localhost:8000`.
?? php-dasar-sapa | tulis | Menyambung teks | 20
Buat variabel `$nama` berisi `"Budi"`, lalu tampilkan `Halo, Budi` memakai `echo` dan kutip dua.
```solve
<?php

$nama = "Budi";
echo "Halo, $nama";
```
~ $nama = "Budi"; :: Variabel berisi Budi
~ echo "Halo, $nama :: Ditampilkan dengan kutip dua
* Setiap baris diakhiri titik koma.
?? php-dasar-xss | perbaiki | Komentar yang berbahaya | 30
Amankan tampilan komentar ini.
```start
<p><?= $komentar ?></p>
```
```solve
<p><?= htmlspecialchars($komentar) ?></p>
```
~ <?= htmlspecialchars( $komentar ) :: Komentar diamankan sebelum tampil
* Fungsinya mengubah `<` menjadi tulisan biasa.
?? php-dasar-fungsi | tulis | Fungsi ongkos kirim | 35
Tulis fungsi `ongkir` yang menerima `int $jarak` dan mengembalikan `int`. Hasilnya `0` kalau jarak 3 atau kurang, selain itu `$jarak * 2000`. Pakai `return` dengan `? :`.
```solve
<?php

function ongkir(int $jarak): int
{
    return $jarak <= 3 ? 0 : $jarak * 2000;
}
```
~ function ongkir( int $jarak ) : int :: Jenis masukan dan hasilnya ditulis
~ return $jarak <= 3 ? 0 : $jarak * 2000; :: Perhitungannya benar
* Bentuknya: syarat `?` kalau benar `:` kalau salah.
?? php-dasar-alih | perbaiki | Pengalihan yang bocor | 25
Setelah mengalihkan, kode di bawahnya masih berjalan. Tambahkan perintah yang kurang.
```start
<?php
if (!$masuk) {
    header("Location: /masuk");
}
echo "Data rahasia";
```
```solve
<?php
if (!$masuk) {
    header("Location: /masuk");
    exit;
}
echo "Data rahasia";
```
~ header("Location: /masuk"); exit :: Program berhenti setelah pengalihan
* `header` tidak menghentikan program.
?? php-dasar-match | isi | Label status | 25
Lengkapi `match`. Status `lunas` menghasilkan `Selesai`, dan status lain menghasilkan `Belum dibayar`.
```start
<?php
$label = match ($status) {
    "lunas" ___ "Selesai",
    ___ => "Belum dibayar",
};
```
```solve
<?php
$label = match ($status) {
    "lunas" => "Selesai",
    default => "Belum dibayar",
};
```
~ "lunas" => "Selesai" :: Cabang lunas benar
~ default => "Belum dibayar" :: Cabang lainnya benar
* Kata untuk “selain itu” adalah `default`.
