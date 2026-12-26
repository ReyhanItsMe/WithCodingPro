# PHP untuk web
## php-request | Permintaan dan jawaban | Alamat, metode, header, dan kode status. | 9 | superglobals,server,header,mdn-http
Setiap kali halaman dibuka, browser mengirim permintaan. PHP menaruh isinya di beberapa array yang bisa dibaca dari mana saja.
: $_GET :: Isi alamat setelah tanda tanya. Contoh: `/menu?cari=kopi` menghasilkan `$_GET["cari"]`.
: $_POST :: Isian formulir yang dikirim dengan `method="post"`.
: $_FILES :: Berkas yang diunggah.
: $_COOKIE :: Data kecil yang disimpan browser.
: $_SERVER :: Keterangan permintaan, seperti metode dan alamatnya.
### GET dan POST
: GET :: Mengambil data. Isinya terlihat di alamat, bisa disimpan sebagai penanda, dan boleh diulang.
: POST :: Mengirim perubahan, seperti menyimpan pesanan. Isinya tidak terlihat di alamat.
> Jangan menghapus atau mengubah data lewat GET. Mesin pencari dan browser bisa membuka tautan sendiri tanpa diminta.
### Membaca isi alamat
```php
<?php

// Anggap alamatnya /menu?cari=kopi&halaman=2
parse_str("cari=kopi&halaman=2", $_GET);

$cari = trim($_GET["cari"] ?? "");
$halaman = max(1, (int) ($_GET["halaman"] ?? 1));

echo "Mencari $cari, halaman $halaman\n";
```
```out
Mencari kopi, halaman 2
```
Baris `parse_str` hanya meniru permintaan supaya contohnya bisa dijalankan. Di halaman asli, `$_GET` sudah terisi.
`max(1, …)` menjaga supaya halaman tidak pernah nol atau negatif.
### Membuat alamat
```php
<?php

echo "/menu?" . http_build_query(["cari" => "kopi & teh", "halaman" => 2]), "\n";
```
```out
/menu?cari=kopi+%26+teh&halaman=2
```
Tanda seperti `&` dan spasi diubah supaya tidak merusak alamat. Jangan menyambungnya dengan titik.
### Kode status
Jawaban selalu membawa angka status.
: 200 :: Berhasil.
: 303 :: Pindah ke alamat lain setelah formulir disimpan.
: 404 :: Tidak ditemukan.
: 422 :: Isian tidak lolos pemeriksaan.
: 500 :: Ada kesalahan di server.
```php
<?php

http_response_code(404);
header("Content-Type: text/html; charset=utf-8");
echo "<h1>Menu tidak ditemukan</h1>";
```
### Mengalihkan halaman
```php
<?php

header("Location: /menu", true, 303);
exit;
```
`exit` wajib. `header` hanya mengirim pesan ke browser, sedangkan kode di bawahnya tetap berjalan di server.
### Header harus lebih dulu
```banding php
<?php
echo "Menyimpan...";
header("Location: /menu");
---
<?php
header("Location: /menu", true, 303);
exit;
---
Header dikirim sebelum isi. Begitu ada satu huruf yang tampil, header tidak bisa ditambah lagi.
```
! Cannot modify header information - headers already sent by (output started at …:3) | Isi halaman sudah mulai terkirim. | Ada `echo`, HTML, atau spasi sebelum `<?php`. Pesannya menyebutkan baris awalnya. | Pindahkan semua `header` ke atas, sebelum tampilan apa pun.
?? php-request-alih | tulis | Mengalihkan pengunjung | 20
Alihkan pengunjung ke `/terima-kasih` dengan status `303`, lalu hentikan program.
```solve
<?php

header("Location: /terima-kasih", true, 303);
exit;
```
~ header("Location: /terima-kasih", true, 303); :: Dialihkan dengan status 303
~ 303); exit :: Program berhenti setelahnya
* Masukan ketiga `header` adalah kode status.
?? php-request-halaman | tulis | Nomor halaman yang aman | 20
Isi `$halaman` dengan `$_GET["halaman"]` yang diubah ke `int`. Kalau tidak ada, pakai `1`.
```solve
<?php

$halaman = (int) ($_GET["halaman"] ?? 1);
```
~ $_GET["halaman"] ?? 1 :: Cadangannya 1
~ $halaman = (int) ( :: Diubah menjadi bilangan bulat
* Bungkus bagian cadangan dengan kurung sebelum mengubah jenisnya.
## php-formulir | Menerima formulir | Dari HTML ke PHP, dan mencegah kiriman ganda. | 10 | forms,post,mdn-form
Nama isian di PHP berasal dari atribut `name`, bukan `id`.
```html
<form method="post" action="/pesan.php">
  <label for="nama">Nama</label>
  <input id="nama" name="nama" required>

  <label><input type="checkbox" name="topping[]" value="keju"> Keju</label>
  <label><input type="checkbox" name="topping[]" value="boba"> Boba</label>

  <button>Pesan</button>
</form>
```
: method="post" :: Dikirim lewat POST, masuk ke `$_POST`.
: name="nama" :: Dibaca sebagai `$_POST["nama"]`.
: name="topping[]" :: Kurung siku membuat PHP mengumpulkannya menjadi array.
### Menerimanya
```php
<?php
declare(strict_types=1);

// Meniru kiriman formulir
$_POST = ["nama" => " Sabrina ", "topping" => ["keju"]];

$nama = trim($_POST["nama"] ?? "");
$topping = $_POST["topping"] ?? [];

echo "$nama memilih ", implode(", ", $topping), "\n";
```
```out
Sabrina memilih keju
```
Kotak centang yang tidak dipilih **tidak dikirim sama sekali**. Karena itu selalu sediakan cadangan dengan `??`.
### Satu berkas untuk dua keadaan
Berkas yang sama biasanya menampilkan formulir dan menerimanya.
```php
<?php
declare(strict_types=1);

$galat = "";
$nama = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $nama = trim($_POST["nama"] ?? "");

    if ($nama === "") {
        $galat = "Nama wajib diisi.";
    } else {
        // simpan pesanan di sini
        header("Location: /pesan.php?berhasil=1", true, 303);
        exit;
    }
}
?>
<?php if (isset($_GET["berhasil"])): ?>
  <p role="status">Pesanan diterima.</p>
<?php endif; ?>

<form method="post">
  <label for="nama">Nama</label>
  <input id="nama" name="nama" value="<?= htmlspecialchars($nama) ?>">
  <?php if ($galat): ?><p role="alert"><?= $galat ?></p><?php endif; ?>
  <button>Pesan</button>
</form>
```
1. Halaman dibuka biasa (GET), jadi blok `if` dilewati dan formulir tampil.
2. Formulir dikirim (POST), isinya diperiksa.
3. Kalau salah, formulir tampil lagi. `value` mengembalikan isian supaya pengguna tidak mengetik ulang.
4. Kalau benar, disimpan lalu **dialihkan**.
### Mengapa harus dialihkan?
Tanpa pengalihan, memuat ulang halaman mengirim formulir sekali lagi. Pesanan jadi dua. Pola ini dikenal sebagai **Post, Redirect, Get**.
### Pemeriksaan di HTML tidak cukup
`required` hanya membantu pengguna. Siapa pun bisa mengirim permintaan tanpa melewati formulirmu. Pemeriksaan di PHP selalu wajib.
! $_POST kosong | Isian tidak sampai. | Tidak ada atribut `name`, `method` belum `post`, atau tombolnya di luar form. | Periksa HTML-nya, lalu tampilkan `var_dump($_POST)`.
! $_POST kosong saat mengunggah berkas besar | Kiriman melebihi batas server. | `post_max_size` terlalu kecil. | Naikkan di `php.ini`, atau perkecil berkasnya.
?? php-formulir-metode | isi | Hanya saat dikirim | 20
Lengkapi supaya isinya hanya berjalan saat formulir dikirim lewat POST.
```start
<?php

if ($_SERVER["___"] === "___") {
    $nama = trim($_POST["nama"] ?? "");
}
```
```solve
<?php

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $nama = trim($_POST["nama"] ?? "");
}
```
~ $_SERVER["REQUEST_METHOD"] === "POST" :: Metodenya diperiksa
* Nama kuncinya berarti “metode permintaan”.
?? php-formulir-ganda | perbaiki | Pesanan yang tersimpan dua kali | 25
Memuat ulang halaman ini menyimpan pesanan lagi. Ganti `echo` dengan pengalihan ke `/pesan.php?berhasil=1` berstatus `303`, lalu hentikan program.
```start
<?php

simpanPesanan($nama);
echo "Pesanan diterima";
```
```solve
<?php

simpanPesanan($nama);
header("Location: /pesan.php?berhasil=1", true, 303);
exit;
```
~ simpanPesanan($nama); :: Pesanan tetap disimpan
~ header("Location: /pesan.php?berhasil=1", true, 303); exit; :: Dialihkan lalu berhenti
* Polanya: simpan, alihkan, berhenti.
## php-periksa | Memeriksa isian | filter_var, aturan, dan pesan yang membantu. | 10 | filtervar,validate,ctype
Anggap semua isian salah sampai terbukti benar. `filter_var` memeriksa sekaligus mengubah jenisnya.
```php
<?php

var_dump(filter_var("25", FILTER_VALIDATE_INT));
var_dump(filter_var("25 tahun", FILTER_VALIDATE_INT));
var_dump(filter_var("150", FILTER_VALIDATE_INT, ["options" => ["min_range" => 1, "max_range" => 100]]));
var_dump(filter_var("sabrina@contoh.id", FILTER_VALIDATE_EMAIL));
var_dump(filter_var("sabrina@", FILTER_VALIDATE_EMAIL));
```
```out
int(25)
bool(false)
bool(false)
string(14) "sabrina@contoh.id"
bool(false)
```
Yang tidak sah menghasilkan `false`. Bandingkan dengan `=== false`, karena angka 0 yang sah juga dianggap `false`.
### Mengumpulkan semua kesalahan
Tampilkan semua kesalahan sekaligus. Pengguna kesal kalau harus memperbaiki satu per satu.
```php
<?php
declare(strict_types=1);

/** @return array{0: array, 1: array} data bersih dan daftar galat */
function periksaPesanan(array $isian): array
{
    $galat = [];

    $nama = trim($isian["nama"] ?? "");
    if ($nama === "") $galat["nama"] = "Nama wajib diisi.";
    elseif (mb_strlen($nama) > 50) $galat["nama"] = "Nama paling panjang 50 huruf.";

    $jumlah = filter_var($isian["jumlah"] ?? "", FILTER_VALIDATE_INT, ["options" => ["min_range" => 1, "max_range" => 20]]);
    if ($jumlah === false) $galat["jumlah"] = "Jumlah harus 1 sampai 20.";

    $ukuran = $isian["ukuran"] ?? "";
    if (!in_array($ukuran, ["kecil", "besar"], true)) $galat["ukuran"] = "Pilih kecil atau besar.";

    return [["nama" => $nama, "jumlah" => $jumlah, "ukuran" => $ukuran], $galat];
}

[$data, $galat] = periksaPesanan(["nama" => " Sabrina ", "jumlah" => "2", "ukuran" => "besar"]);
echo json_encode($data), " ", count($galat), " galat\n";

[, $galat] = periksaPesanan(["jumlah" => "99", "ukuran" => "raksasa"]);
foreach ($galat as $isian => $pesan) echo "$isian: $pesan\n";
```
```out
{"nama":"Sabrina","jumlah":2,"ukuran":"besar"} 0 galat
nama: Nama wajib diisi.
jumlah: Jumlah harus 1 sampai 20.
ukuran: Pilih kecil atau besar.
```
1. Setiap aturan mengisi `$galat` dengan kunci nama isian, supaya pesannya bisa ditaruh di sebelah kolomnya.
2. Pilihan dicocokkan dengan **daftar yang kamu tentukan**. Isi `<select>` bisa diubah lewat alat pengembang di browser.
3. Yang dipakai selanjutnya hanya `$data`, bukan `$_POST` lagi.
### Aturan yang sering dipakai
: ctype_digit($x) :: Hanya angka. Cocok untuk nomor telepon atau kode pos, yang harus tetap teks.
: mb_strlen($x) <= 50 :: Panjang teks.
: in_array($x, $daftar, true) :: Ada di daftar pilihan.
: preg_match($pola, $x) :: Bentuk khusus, dibahas di materi regex.
> Nomor telepon dan kode pos bukan angka untuk dihitung. Kalau diubah ke `int`, nol di depannya hilang.
### Menulis pesan yang membantu
- Kurang membantu: “Input tidak valid.”
- Membantu: “Jumlah harus 1 sampai 20.”
Sebutkan apa yang diharapkan, bukan hanya bahwa isinya salah.
?? php-periksa-umur | tulis | Memeriksa umur | 25
Isi `$umur` dengan hasil `filter_var` dari `$_POST["umur"] ?? ""` sebagai bilangan bulat. Kalau hasilnya `false`, isi `$galat["umur"]` dengan `"Umur harus angka."`.
```solve
<?php

$umur = filter_var($_POST["umur"] ?? "", FILTER_VALIDATE_INT);
if ($umur === false) {
    $galat["umur"] = "Umur harus angka.";
}
```
~ filter_var( $_POST["umur"] ?? "", FILTER_VALIDATE_INT ) :: Diperiksa sebagai bilangan bulat
~ $umur === false :: Dibandingkan dengan ===
~ $galat["umur"] = "Umur harus angka."; :: Pesannya disimpan
* Umur 0 juga dianggap false kalau memakai `!$umur`.
?? php-periksa-pilihan | perbaiki | Pilihan yang dipalsukan | 25
Peran pengguna diambil langsung dari formulir. Terima hanya `"kasir"` atau `"dapur"`, selain itu pakai `"kasir"`. Gunakan `in_array` dengan perbandingan ketat.
```start
<?php

$peran = $_POST["peran"] ?? "kasir";
```
```solve
<?php

$peran = $_POST["peran"] ?? "kasir";
if (!in_array($peran, ["kasir", "dapur"], true)) {
    $peran = "kasir";
}
```
~ in_array( $peran, ["kasir", "dapur"], true ) :: Dicocokkan dengan daftar secara ketat
~ { $peran = "kasir"; } :: Selain itu kembali ke kasir
* Masukan ketiga `in_array` membuatnya memakai `===`.
## php-aman | Menampilkan data dengan aman | XSS dan CSRF, dua serangan yang paling umum. | 10 | escape,xss,csrf,hashequals
### XSS: isian yang menjadi kode
Bayangkan seseorang menulis komentar berisi `<script>`. Kalau ditampilkan apa adanya, kodenya berjalan di browser semua pembaca dan bisa mencuri akun mereka.
```php
<?php

$komentar = '<script>curi()</script> & "halo"';

echo htmlspecialchars($komentar), "\n";
```
```out
&lt;script&gt;curi()&lt;/script&gt; &amp; &quot;halo&quot;
```
Browser menampilkannya sebagai tulisan biasa. Buat fungsi pendek supaya tidak malas memakainya:
```php
<?php

function e(string $teks): string
{
    return htmlspecialchars($teks, ENT_QUOTES | ENT_SUBSTITUTE, "UTF-8");
}
?>
<h2><?= e("Toko \"Sabrina\" <3") ?></h2>
<input value="<?= e("a\" onfocus=\"jahat()") ?>">
```
```out
<h2>Toko &quot;Sabrina&quot; &lt;3</h2>
<input value="a&quot; onfocus=&quot;jahat()">
```
- Amankan **saat menampilkan**, bukan saat menyimpan. Data di database tetap asli.
- Atribut harus selalu diapit tanda kutip.
- Untuk tautan dari pengguna, periksa juga awalannya. `javascript:…` tetap berbahaya walau sudah diamankan.
### Setiap tempat punya cara sendiri
: Isi dan atribut HTML :: `htmlspecialchars`
: Isi alamat :: `rawurlencode` atau `http_build_query`
: Data di dalam script :: `json_encode($x, JSON_HEX_TAG | JSON_HEX_AMP)`
: Query SQL :: Prepared statement, dibahas di kategori Database dengan PHP.
### CSRF: permintaan yang dititipkan
Pengunjung sedang masuk ke situsmu. Lalu ia membuka situs lain yang diam-diam mengirim formulir ke `/hapus-akun`. Browser ikut mengirim cookie-nya, jadi servermu mengira itu permintaan asli.
Pencegahnya adalah **token**, kode acak yang hanya ada di formulir milikmu.
```php
<?php
session_start();

$_SESSION["csrf"] ??= bin2hex(random_bytes(32));

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    if (!hash_equals($_SESSION["csrf"], $_POST["csrf"] ?? "")) {
        http_response_code(403);
        exit("Sesi berakhir. Muat ulang halaman.");
    }
    // permintaan asli, lanjutkan
}
?>
<form method="post">
  <input type="hidden" name="csrf" value="<?= $_SESSION["csrf"] ?>">
  <button>Hapus akun</button>
</form>
```
: random_bytes(32) :: Kode acak yang tidak bisa ditebak.
: hash_equals :: Membandingkan tanpa membocorkan bagian yang benar lewat lamanya proses.
: 403 :: Ditolak.
Cookie dengan `SameSite=Lax` juga membantu, dan sejak PHP 8.6 menjadi bawaan. Tetap pakai token untuk tindakan yang mengubah data.
### Daftar periksa
- Semua isi dari pengguna melewati `e()` saat ditampilkan.
- Semua formulir yang mengubah data punya token.
- Tidak ada `display_errors` di server.
- Kunci dan kata sandi berada di luar folder `public`.
?? php-aman-xss | perbaiki | Nama yang berbahaya | 20
Amankan nama pengguna ini sebelum tampil.
```start
<p>Halo, <?= $_GET["nama"] ?? "Tamu" ?></p>
```
```solve
<p>Halo, <?= htmlspecialchars($_GET["nama"] ?? "Tamu") ?></p>
```
~ <?= htmlspecialchars( $_GET["nama"] ?? "Tamu" ) ?> :: Diamankan sebelum tampil
* Bungkus seluruh nilainya, termasuk cadangannya.
?? php-aman-token | isi | Memeriksa token | 25
Lengkapi pemeriksaan token CSRF. Pakai fungsi pembanding yang aman dan status penolakan yang tepat.
```start
<?php

if (!___($_SESSION["csrf"], $_POST["csrf"] ?? "")) {
    http_response_code(___);
    exit;
}
```
```solve
<?php

if (!hash_equals($_SESSION["csrf"], $_POST["csrf"] ?? "")) {
    http_response_code(403);
    exit;
}
```
~ ! hash_equals( $_SESSION["csrf"], :: Dibandingkan dengan hash_equals
~ http_response_code( 403 ); :: Ditolak dengan status 403
* Status “dilarang” adalah 403.
## php-sesi | Cookie dan sesi | Mengingat pengunjung di antara halaman. | 9 | sessions,cookies,sessionsec
HTTP tidak mengingat apa pun. Setiap permintaan dianggap orang baru. Ada dua cara mengatasinya.
: Cookie :: Data kecil yang disimpan **browser** dan ikut di setiap permintaan. Pengunjung bisa melihat dan mengubahnya.
: Sesi :: Data disimpan di **server**. Browser hanya memegang nomor sesinya. Cocok untuk data penting.
### Memakai sesi
```php
<?php
session_start();

$_SESSION["kunjungan"] = ($_SESSION["kunjungan"] ?? 0) + 1;

echo "Kunjungan ke-{$_SESSION['kunjungan']}\n";
```
```out
Kunjungan ke-1
```
`session_start()` harus dipanggil di setiap halaman yang memakai sesi, sebelum ada tampilan apa pun. Setelah itu `$_SESSION` dipakai seperti array biasa.
### Keranjang belanja
```php
<?php
session_start();

function masukKeranjang(string $menu, int $jumlah = 1): void
{
    $_SESSION["keranjang"][$menu] = ($_SESSION["keranjang"][$menu] ?? 0) + $jumlah;
}

masukKeranjang("Kopi");
masukKeranjang("Roti", 2);
masukKeranjang("Kopi");

print_r($_SESSION["keranjang"]);
```
```out
Array
(
    [Kopi] => 2
    [Roti] => 2
)
```
### Pesan sekali tampil
Setelah pengalihan, kamu ingin menampilkan “Tersimpan” satu kali saja. Simpan di sesi, lalu hapus begitu dibaca.
```php
<?php
session_start();

function ambilPesan(): ?string
{
    $pesan = $_SESSION["pesan"] ?? null;
    unset($_SESSION["pesan"]);
    return $pesan;
}

$_SESSION["pesan"] = "Menu tersimpan";
var_dump(ambilPesan(), ambilPesan());
```
```out
string(14) "Menu tersimpan"
NULL
```
### Mengatur keamanan sesi
PHP 8.6 memakai pengaturan aman sejak awal. Di versi sebelumnya, tulis sendiri:
```php
<?php
session_start([
    "cookie_httponly" => true,
    "cookie_samesite" => "Lax",
    "cookie_secure" => true,
    "use_strict_mode" => true,
]);
```
: cookie_httponly :: JavaScript tidak bisa membaca cookie-nya.
: cookie_samesite :: Situs lain tidak bisa menitipkan permintaan POST.
: cookie_secure :: Hanya lewat HTTPS. Matikan saat belajar di `localhost` kalau browsermu menolaknya.
: use_strict_mode :: Menolak nomor sesi buatan orang lain.
### Cookie biasa
Untuk pilihan ringan seperti tema:
```php
<?php

setcookie("tema", "gelap", [
    "expires" => time() + 60 * 60 * 24 * 30,
    "path" => "/",
    "samesite" => "Lax",
]);
```
Nilainya baru terbaca di `$_COOKIE["tema"]` pada permintaan **berikutnya**.
> Jangan menyimpan harga, peran, atau saldo di cookie. Pengunjung bisa mengubahnya.
! Session cannot be started after headers have already been sent | Sesi dimulai terlambat. | Ada tampilan sebelum `session_start()`. | Pindahkan ke baris pertama setelah `declare`.
?? php-sesi-hitung | tulis | Menyimpan nama | 20
Mulai sesi, lalu simpan `"Sabrina"` di `$_SESSION` dengan kunci `"nama"`.
```solve
<?php

session_start();
$_SESSION["nama"] = "Sabrina";
```
~ session_start(); $_SESSION["nama"] = "Sabrina"; :: Sesi dimulai sebelum diisi
* Sesi harus dimulai lebih dulu.
?? php-sesi-harga | perbaiki | Harga di tangan pengunjung | 20
Total belanja diambil dari cookie, jadi pengunjung bisa mengubahnya. Ambil dari sesi dengan kunci yang sama.
```start
<?php
session_start();

$total = (int) ($_COOKIE["total"] ?? 0);
```
```solve
<?php
session_start();

$total = (int) ($_SESSION["total"] ?? 0);
```
~ $_SESSION["total"] ?? 0 :: Diambil dari sesi
!~ $_COOKIE :: Cookie tidak dipakai lagi
* Yang tersimpan di server tidak bisa diubah pengunjung.
## php-masuk | Daftar dan masuk | Kata sandi, sesi baru, dan halaman terkunci. | 11 | passwordhash,passwordfaq,regenerate,owasp-auth
### Menyimpan kata sandi
Jangan pernah menyimpan kata sandi asli. Kalau databasenya bocor, semua akun pengguna ikut bocor, termasuk di situs lain yang memakai kata sandi sama.
```php
<?php

$hash = password_hash("kopi-susu-2026", PASSWORD_DEFAULT);

echo strlen($hash) >= 60 ? "Tersimpan sebagai kode acak" : "", "\n";
var_dump(password_verify("kopi-susu-2026", $hash));
var_dump(password_verify("kopi", $hash));
```
```out
Tersimpan sebagai kode acak
bool(true)
bool(false)
```
: password_hash :: Mengubah kata sandi menjadi kode yang tidak bisa dibalik. Hasilnya berbeda setiap kali.
: password_verify :: Memeriksa kecocokan. Jangan membandingkan dua hash dengan `===`.
Sediakan kolom 255 karakter di database, karena panjang hash bisa bertambah di versi mendatang.
### Mendaftar
```php
<?php
declare(strict_types=1);

function daftar(array &$akun, string $email, string $sandi): ?string
{
    $email = strtolower(trim($email));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) return "Email tidak benar.";
    if (strlen($sandi) < 8) return "Kata sandi minimal 8 karakter.";
    if (isset($akun[$email])) return "Email sudah terdaftar.";

    $akun[$email] = password_hash($sandi, PASSWORD_DEFAULT);
    return null;
}

$akun = [];
var_dump(daftar($akun, "sabrina@contoh.id", "123"));
var_dump(daftar($akun, " Sabrina@contoh.id", "kopi-susu-2026"));
var_dump(daftar($akun, "sabrina@contoh.id", "sandi-lain-9"));
```
```out
string(30) "Kata sandi minimal 8 karakter."
NULL
string(22) "Email sudah terdaftar."
```
Di sini akun disimpan di array supaya mudah dicoba. Di aplikasi asli, simpan di database.
### Masuk
```php
<?php
declare(strict_types=1);
session_start();

// Hash dari kata sandi acak. Dipakai kalau emailnya tidak terdaftar.
const HASH_KOSONG = '$2y$12$IHZDJY.3DfJKDiwG/HxaCug7NUnj5uP8ne7hH./xyG.w6KiREYbIC';

function masuk(array $akun, string $email, string $sandi): bool
{
    $hash = $akun[strtolower(trim($email))] ?? null;
    $cocok = password_verify($sandi, $hash ?? HASH_KOSONG);
    if ($hash === null || !$cocok) return false;

    session_regenerate_id(true);
    $_SESSION["email"] = strtolower(trim($email));
    return true;
}

$akun = ["sabrina@contoh.id" => password_hash("kopi-susu-2026", PASSWORD_DEFAULT)];
$salah = masuk($akun, "sabrina@contoh.id", "salah");
$benar = masuk($akun, "sabrina@contoh.id", "kopi-susu-2026");
var_dump($salah, $benar);
echo $_SESSION["email"], "\n";
```
```out
bool(false)
bool(true)
sabrina@contoh.id
```
1. Pesan gagalnya cukup “Email atau kata sandi salah.” Jangan sebutkan yang mana.
2. `session_regenerate_id(true)` mengganti nomor sesi setelah masuk. Tanpa ini, orang yang tahu nomor lama ikut masuk.
3. `HASH_KOSONG` membuat pemeriksaan tetap berjalan walau emailnya tidak ada. Tanpa ini, jawaban yang lebih cepat membocorkan email mana yang terdaftar.
4. Yang disimpan di sesi cukup tanda pengenal, bukan seluruh data pengguna.
### Mengunci halaman
```php
<?php
session_start();

if (!isset($_SESSION["email"])) {
    header("Location: /masuk.php", true, 303);
    exit;
}
```
Taruh di `src/wajib-masuk.php`, lalu ambil di awal setiap halaman yang terkunci.
### Keluar
```php
<?php
session_start();

$_SESSION = [];
session_destroy();
header("Location: /", true, 303);
exit;
```
### Yang masih perlu ditambah
- Batasi percobaan yang gagal, misalnya 5 kali per menit.
- Tautan lupa kata sandi yang kedaluwarsa dan hanya bisa dipakai sekali.
- Izinkan kata sandi yang panjang dan menempel dari pengelola kata sandi.
Kalau aplikasimu besar, pakai yang sudah teruji, misalnya fitur masuk milik Laravel.
?? php-masuk-sandi | perbaiki | Kata sandi polos | 25
Kata sandi disimpan apa adanya. Perbaiki.
```start
<?php

$akun["sandi"] = $_POST["sandi"];
```
```solve
<?php

$akun["sandi"] = password_hash($_POST["sandi"], PASSWORD_DEFAULT);
```
~ password_hash( $_POST["sandi"], PASSWORD_DEFAULT ) :: Kata sandi diubah menjadi hash
* Fungsinya butuh dua masukan: kata sandi dan caranya.
?? php-masuk-periksa | tulis | Setelah kata sandi cocok | 30
Kalau `password_verify($sandi, $hash)` benar, ganti nomor sesi dengan `session_regenerate_id(true)`, lalu simpan `$id` di `$_SESSION["id"]`.
```solve
<?php

if (password_verify($sandi, $hash)) {
    session_regenerate_id(true);
    $_SESSION["id"] = $id;
}
```
~ if ( password_verify( $sandi, $hash ) ) :: Kata sandi diperiksa
~ session_regenerate_id( true ); $_SESSION["id"] = $id; :: Nomor sesi diganti sebelum menyimpan
* Urutannya: periksa, ganti nomor, simpan.
## php-unggah | Mengunggah berkas | Menerima gambar tanpa membuka celah. | 9 | upload,moveupload,fileinfo,owasp-upload
Formulirnya butuh satu atribut tambahan:
```html
<form method="post" enctype="multipart/form-data">
  <label for="foto">Foto menu</label>
  <input id="foto" name="foto" type="file" accept="image/jpeg,image/png,image/webp">
  <button>Unggah</button>
</form>
```
Tanpa `enctype`, yang terkirim hanya nama berkasnya.
### Isi $_FILES
: name :: Nama dari perangkat pengguna. **Jangan dipercaya.**
: type :: Jenis menurut browser. **Jangan dipercaya.**
: tmp_name :: Letak sementara di server.
: size :: Ukuran dalam byte.
: error :: 0 berarti berhasil.
### Menerima dengan aman
```php
<?php
declare(strict_types=1);

const JENIS = ["image/jpeg" => "jpg", "image/png" => "png", "image/webp" => "webp"];

function simpanFoto(array $berkas, string $folder): string
{
    if ($berkas["error"] !== UPLOAD_ERR_OK) {
        throw new RuntimeException("Berkas gagal diterima.");
    }
    if ($berkas["size"] > 2 * 1024 * 1024) {
        throw new RuntimeException("Ukuran paling besar 2 MB.");
    }

    $jenis = (new finfo(FILEINFO_MIME_TYPE))->file($berkas["tmp_name"]);
    $akhiran = JENIS[$jenis] ?? throw new RuntimeException("Pakai JPG, PNG, atau WebP.");

    $nama = bin2hex(random_bytes(16)) . ".$akhiran";
    if (!move_uploaded_file($berkas["tmp_name"], "$folder/$nama")) {
        throw new RuntimeException("Berkas gagal disimpan.");
    }
    return $nama;
}
```
1. Periksa `error` lebih dulu.
2. Batasi ukuran.
3. `finfo` membaca **isi** berkas untuk mengetahui jenisnya. Nama `foto.jpg` bisa saja berisi kode PHP.
4. Nama baru dibuat acak dan akhirannya dari daftarmu sendiri.
5. `move_uploaded_file` hanya mau memindahkan berkas yang benar-benar hasil unggahan.
### Mengapa nama asli berbahaya?
```banding php
<?php
$tujuan = "public/foto/" . $_FILES["foto"]["name"];
move_uploaded_file($_FILES["foto"]["tmp_name"], $tujuan);
---
<?php
$nama = simpanFoto($_FILES["foto"], __DIR__ . "/simpanan");
---
Orang bisa mengunggah `jahat.php`, lalu membuka alamatnya dan menguasai servermu.
```
Lebih aman lagi, simpan di luar `public` dan atur server supaya tidak menjalankan PHP di folder unggahan.
### Batas dari server
: upload_max_filesize :: Ukuran satu berkas. Bawaannya 2 MB.
: post_max_size :: Ukuran seluruh kiriman. Harus lebih besar dari yang di atas.
! $_FILES kosong | Berkas tidak ikut terkirim. | `enctype` belum ditulis, atau kiriman melebihi `post_max_size`. | Tambahkan `enctype="multipart/form-data"`, lalu periksa batasnya.
! error bernilai 1 | Berkas melebihi `upload_max_filesize`. | Batas server terlalu kecil. | Naikkan di `php.ini`, lalu nyalakan ulang server.
?? php-unggah-nama | perbaiki | Nama dari pengguna | 25
Berkas disimpan dengan nama kiriman pengguna. Buat nama acak dari `random_bytes(16)` yang diubah dengan `bin2hex`, diikuti `".jpg"`.
```start
<?php

$nama = $_FILES["foto"]["name"];
```
```solve
<?php

$nama = bin2hex(random_bytes(16)) . ".jpg";
```
~ $nama = bin2hex( random_bytes(16) ) . ".jpg"; :: Namanya acak dengan akhiran tetap
* `bin2hex` mengubah byte acak menjadi huruf dan angka.
## php-rute | Rute dan API JSON | Satu pintu masuk untuk semua alamat. | 10 | webserver,preg,jsonencode,phpinput
Membuat satu berkas untuk setiap halaman cepat berantakan. Aplikasi modern memakai satu berkas masuk, lalu memilih yang dijalankan menurut alamat.
```php
<?php
declare(strict_types=1);

function cocokkan(string $pola, string $jalur): ?array
{
    $regex = "#^" . preg_replace("#\{(\w+)\}#", "(?<$1>[^/]+)", $pola) . "$#";
    if (!preg_match($regex, $jalur, $hasil)) return null;

    return array_filter($hasil, is_string(...), ARRAY_FILTER_USE_KEY);
}

function jalankan(array $rute, string $metode, string $alamat): string
{
    $jalur = rawurldecode(parse_url($alamat, PHP_URL_PATH) ?: "/");
    foreach ($rute as [$m, $pola, $aksi]) {
        $isi = $m === $metode ? cocokkan($pola, $jalur) : null;
        if ($isi !== null) return $aksi(...$isi);
    }
    return "404";
}

$rute = [
    ["GET", "/", fn() => "Beranda"],
    ["GET", "/menu/{id}", fn(string $id) => "Menu nomor $id"],
    ["POST", "/menu", fn() => "Menu disimpan"],
];

echo jalankan($rute, "GET", "/"), "\n";
echo jalankan($rute, "GET", "/menu/7?dari=beranda"), "\n";
echo jalankan($rute, "POST", "/menu"), "\n";
echo jalankan($rute, "DELETE", "/menu"), "\n";
```
```out
Beranda
Menu nomor 7
Menu disimpan
404
```
1. `/menu/{id}` diubah menjadi pola pencarian.
2. Bagian `{id}` ditangkap dan dikirim ke fungsi sebagai masukan bernama `id`.
3. Kalau tidak ada yang cocok, jawabannya 404.
Di `public/index.php`, panggil dengan `$_SERVER["REQUEST_METHOD"]` dan `$_SERVER["REQUEST_URI"]`. Jalankan dengan `php -S localhost:8000 -t public public/index.php`.
### Menjawab dengan JSON
Untuk aplikasi yang tampilannya dibuat dengan JavaScript, server cukup mengirim data.
```php
<?php
declare(strict_types=1);

function jawabJson(mixed $data, int $status = 200): never
{
    http_response_code($status);
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode($data, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
    exit;
}

jawabJson(["id" => 7, "nama" => "Kopi", "tersedia" => true]);
```
```out
{"id":7,"nama":"Kopi","tersedia":true}
```
`never` memberi tahu bahwa fungsi ini tidak pernah kembali, karena selalu berhenti.
### Menerima JSON
Kiriman `fetch` berisi JSON **tidak** masuk ke `$_POST`. Baca langsung isinya:
```php
<?php

$isi = json_decode(file_get_contents("php://input"), true) ?? [];
$nama = trim($isi["nama"] ?? "");
```
### Kerangka yang sudah jadi
Rute buatan sendiri bagus untuk memahami cara kerjanya. Untuk aplikasi sungguhan, pakai yang sudah matang seperti **Laravel** atau **Slim**.
! $_POST kosong padahal fetch berhasil | Kirimannya berupa JSON. | PHP hanya mengisi `$_POST` dari formulir. | Baca dari `php://input`, lalu `json_decode`.
! Hasil JSON diawali tulisan aneh | Ada tampilan lain sebelum JSON. | Peringatan PHP, `var_dump`, atau spasi sebelum `<?php`. | Hilangkan sumbernya, dan matikan `display_errors` di server.
?? php-rute-json | tulis | Mengirim JSON | 25
Kirim header `Content-Type: application/json`, lalu tampilkan `$menu` sebagai JSON.
```solve
<?php

header("Content-Type: application/json");
echo json_encode($menu);
```
~ header("Content-Type: application/json"); :: Jenis isinya disebutkan
~ echo json_encode( $menu ) :: Datanya diubah menjadi JSON
* Header selalu sebelum isi.
?? php-rute-masuk | tulis | Membaca kiriman JSON | 25
Baca isi `php://input`, ubah dari JSON menjadi **array**, dan simpan ke `$data`.
```solve
<?php

$data = json_decode(file_get_contents("php://input"), true);
```
~ file_get_contents("php://input") :: Isi permintaan dibaca
~ $data = json_decode( :: Diubah dari JSON
~ , true); :: Hasilnya array
* Masukan kedua `json_decode` menentukan array atau objek.
