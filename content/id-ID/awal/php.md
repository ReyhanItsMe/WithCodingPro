# Mulai dari sini
## php-dasar | PHP dari nol | Sintaks, formulir, rute, dan data yang aman. | 30 | php-tutorial,php-types,php-strings,php-arrays,php-functions,php-match,php-escape,php-server,php-filter,php-versions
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
$nama = "Rani";
$harga = 18000;
echo "Halo, $nama\n";
echo 'Halo, $nama' . "\n";
echo "Harga: Rp" . number_format($harga, 0, ",", ".") . "\n";
```
```out
Halo, Rani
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
**Composer** adalah pengelola paket PHP, seperti npm. `composer require nama/paket` memasang paket, dan `require "vendor/autoload.php";` memuat semuanya. Laravel dipasang lewat Composer.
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
