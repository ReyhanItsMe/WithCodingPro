# Fitur aplikasi
## pdo-cari | Pencarian dan saringan | Syarat yang bertambah sesuai isian pengguna. | 9 | prepared,owaspsqli,httpbuild
Pengunjung bisa mencari nama, memilih kategori, dan menentukan harga tertinggi. Semuanya boleh kosong. Susun syaratnya sedikit demi sedikit:
```php
<?php
declare(strict_types=1);

const URUTAN = [
    "nama" => "nama, id",
    "termurah" => "harga, id",
    "termahal" => "harga DESC, id",
];

function cariMenu(PDO $db, array $saring): array
{
    $syarat = ["1 = 1"];
    $nilai = [];

    if (($saring["cari"] ?? "") !== "") {
        $syarat[] = "nama LIKE ?";
        $nilai[] = "%" . addcslashes($saring["cari"], "%_\\") . "%";
    }
    if (isset($saring["kategori"])) {
        $syarat[] = "kategori_id = ?";
        $nilai[] = $saring["kategori"];
    }
    if (isset($saring["maks"])) {
        $syarat[] = "harga <= ?";
        $nilai[] = $saring["maks"];
    }

    $urut = URUTAN[$saring["urut"] ?? ""] ?? URUTAN["nama"];
    $q = $db->prepare("SELECT nama, harga FROM menu WHERE " . implode(" AND ", $syarat) . " ORDER BY $urut");
    $q->execute($nilai);
    return $q->fetchAll();
}

foreach (cariMenu($db, ["kategori" => 1, "maks" => 20000, "urut" => "termahal"]) as $m) echo $m["nama"], " ", $m["harga"], "\n";
echo "--\n";
foreach (cariMenu($db, ["cari" => "goreng", "urut" => "harga; DROP TABLE menu"]) as $m) echo $m["nama"], "\n";
```
```out
Kopi susu 18000
Es jeruk 12000
Teh melati 10000
--
Nasi goreng
Pisang goreng
```
1. `$syarat` dan `$nilai` selalu bertambah bersama, jadi jumlahnya cocok.
2. `1 = 1` membuat `WHERE` tetap sah walaupun tidak ada saringan.
3. Urutan dari pengguna dipakai sebagai **kunci** untuk mengambil teks buatanmu. Isian aneh kembali ke urutan nama.

Yang ditulis langsung di dalam SQL hanya teks yang kamu buat sendiri.
### Membaca dari alamat
```php
<?php

parse_str("cari=kopi&kategori=1&maks=&urut=termurah", $_GET);

$angka = fn(string $kunci) => filter_var($_GET[$kunci] ?? null, FILTER_VALIDATE_INT, FILTER_NULL_ON_FAILURE);
$teks = fn(string $kunci) => is_string($_GET[$kunci] ?? null) ? trim($_GET[$kunci]) : "";

$saring = [
    "cari" => $teks("cari"),
    "kategori" => $angka("kategori"),
    "maks" => $angka("maks"),
    "urut" => $teks("urut"),
];
var_dump($saring["kategori"], $saring["maks"]);
```
```out
int(1)
NULL
```
Baris `parse_str` hanya meniru alamat yang dibuka pengunjung. Pakai formulir `method="get"` untuk pencarian, supaya hasilnya bisa disimpan dan dibagikan.
### Pencarian yang lambat
`LIKE '%kopi%'` membaca seluruh tabel. Untuk puluhan ribu baris ke atas, pakai index `FULLTEXT` dan `MATCH … AGAINST (?)`.
?? pdo-cari-urut | perbaiki | Urutan dari pengguna | 30
Isian pengguna masuk langsung ke SQL. Ambil dari array `$boleh` dengan cadangan `"nama"`.
```start
<?php

$boleh = ["nama" => "nama", "harga" => "harga DESC"];
$urut = $_GET["urut"];
$menu = $db->query("SELECT nama FROM menu ORDER BY $urut")->fetchAll();
```
```solve
<?php

$boleh = ["nama" => "nama", "harga" => "harga DESC"];
$urut = $boleh[$_GET["urut"] ?? ""] ?? "nama";
$menu = $db->query("SELECT nama FROM menu ORDER BY $urut")->fetchAll();
```
~ $urut = $boleh[ $_GET["urut"] ?? "" ] ?? "nama"; :: Hanya pilihan dari daftar yang dipakai
* Pakai isian sebagai kunci array, dengan `?? ""` kalau isiannya tidak ada.
?? pdo-cari-syarat | tulis | Menambah satu saringan | 25
Kalau `$kota` bukan teks kosong, tambahkan `"kota = ?"` ke `$syarat` dan `$kota` ke `$nilai`.
```solve
<?php

if ($kota !== "") {
    $syarat[] = "kota = ?";
    $nilai[] = $kota;
}
```
~ if ( $kota !== "" ) :: Hanya kalau diisi
~ $syarat[] = "kota = ?"; :: Syaratnya ditambahkan
~ $nilai[] = $kota; :: Nilainya ditambahkan
* Keduanya selalu ditambahkan bersama.
## pdo-halaman | Membagi halaman | Tombol halaman dan muat lagi. | 8 | bindvalue,limitopt
```php
<?php

function halamanMenu(PDO $db, int $halaman, int $isi = 3): array
{
    $total = (int) $db->query("SELECT COUNT(*) FROM menu")->fetchColumn();
    $akhir = max(1, (int) ceil($total / $isi));
    $halaman = min(max(1, $halaman), $akhir);

    $q = $db->prepare("SELECT id, nama FROM menu ORDER BY id LIMIT ? OFFSET ?");
    $q->bindValue(1, $isi, PDO::PARAM_INT);
    $q->bindValue(2, ($halaman - 1) * $isi, PDO::PARAM_INT);
    $q->execute();

    return ["isi" => $q->fetchAll(PDO::FETCH_KEY_PAIR), "halaman" => $halaman, "akhir" => $akhir];
}

$h = halamanMenu($db, 99);
echo "Halaman {$h['halaman']} dari {$h['akhir']}: ", implode(", ", $h["isi"]), "\n";
```
```out
Halaman 3 dari 3: Pisang goreng, Matcha latte
```
Pengunjung meminta halaman 99, lalu diarahkan ke halaman terakhir. Halaman 0 atau minus kembali ke 1.
### Tombolnya
```php
<?php $h = ["halaman" => 2, "akhir" => 3]; $saring = ["cari" => "a&b"]; ?>
<nav aria-label="Halaman">
<?php for ($i = 1; $i <= $h["akhir"]; $i++): ?>
  <a href="?<?= htmlspecialchars(http_build_query([...$saring, "halaman" => $i])) ?>"<?= $i === $h["halaman"] ? ' aria-current="page"' : "" ?>><?= $i ?></a>
<?php endfor; ?>
</nav>
```
```out
<nav aria-label="Halaman">
  <a href="?cari=a%26b&amp;halaman=1">1</a>
  <a href="?cari=a%26b&amp;halaman=2" aria-current="page">2</a>
  <a href="?cari=a%26b&amp;halaman=3">3</a>
</nav>
```
Saringan ikut dibawa ke halaman berikutnya. `http_build_query` mengurus tanda khusus.
### Muat lagi
Untuk daftar panjang, lanjutkan dari `id` terakhir. Ini tetap cepat di halaman mana pun.
```php
<?php

function menuSetelah(PDO $db, int $terakhir, int $isi = 3): array
{
    $q = $db->prepare("SELECT id, nama FROM menu WHERE id > ? ORDER BY id LIMIT ?");
    $q->bindValue(1, $terakhir, PDO::PARAM_INT);
    $q->bindValue(2, $isi + 1, PDO::PARAM_INT);
    $q->execute();

    $baris = $q->fetchAll();
    return ["isi" => array_slice($baris, 0, $isi), "masih" => count($baris) > $isi];
}

$terakhir = 0;
do {
    ["isi" => $isi, "masih" => $masih] = menuSetelah($db, $terakhir);
    echo implode(", ", array_column($isi, "nama")), "\n";
    $terakhir = array_last($isi)["id"];
} while ($masih);
```
```out
Kopi susu, Teh melati, Es jeruk
Nasi goreng, Mi ayam, Roti bakar
Pisang goreng, Matcha latte
```
Mengambil satu lebih banyak memberi tahu apakah masih ada sisanya, tanpa `COUNT(*)`. `array_last` ada sejak PHP 8.5.
?? pdo-halaman-lewati | tulis | Menghitung OFFSET | 20
Isi `$lewati` dengan jumlah baris yang dilewati untuk `$halaman` (mulai dari 1) dengan `$isi` baris per halaman.
```solve
<?php

$lewati = ($halaman - 1) * $isi;
```
~ $lewati = ( $halaman - 1 ) * $isi; :: Halaman pertama tidak melewati apa pun
* Halaman 1 melewati 0 baris.
## pdo-relasi | Data yang bertingkat | Pesanan beserta isinya, tanpa ratusan perintah. | 9 | fetchmodes,prepared,joindoc
Kamu ingin menampilkan daftar pesanan, dan di bawah setiap pesanan ada isinya.
```banding php
<?php
foreach ($pesanan as $p) {
    $q->execute([$p["id"]]); // satu perintah per pesanan
    $isi[$p["id"]] = $q->fetchAll();
}
---
<?php
$ids = array_column($pesanan, "id");
$isi = isiPesanan($db, $ids); // satu perintah untuk semuanya
---
100 pesanan berarti 101 perintah. Ini disebut **masalah N+1**, dan sering menjadi penyebab halaman yang lambat.
```
### Dua perintah saja
```php
<?php
declare(strict_types=1);

function pesananTerbaru(PDO $db, int $banyak): array
{
    $q = $db->prepare(
        "SELECT p.id, COALESCE(c.nama, 'Tamu') AS pembeli
         FROM pesanan AS p LEFT JOIN pelanggan AS c ON c.id = p.pelanggan_id
         ORDER BY p.dibuat DESC, p.id DESC LIMIT ?"
    );
    $q->bindValue(1, $banyak, PDO::PARAM_INT);
    $q->execute();
    $pesanan = $q->fetchAll();
    if (!$pesanan) return [];

    $ids = array_column($pesanan, "id");
    $tanda = implode(", ", array_fill(0, count($ids), "?"));
    $q = $db->prepare(
        "SELECT i.pesanan_id, m.nama, i.jumlah, i.jumlah * i.harga_satuan AS subtotal
         FROM pesanan_item AS i JOIN menu AS m ON m.id = i.menu_id
         WHERE i.pesanan_id IN ($tanda) ORDER BY m.nama"
    );
    $q->execute($ids);
    $isi = $q->fetchAll(PDO::FETCH_GROUP);

    return array_map(fn(array $p) => [...$p, "isi" => $isi[$p["id"]] ?? []], $pesanan);
}

foreach (pesananTerbaru($db, 3) as $p) {
    echo "#{$p['id']} {$p['pembeli']}: Rp", array_sum(array_column($p["isi"], "subtotal")), "\n";
    foreach ($p["isi"] as $i) echo "  {$i['jumlah']} x {$i['nama']}\n";
}
```
```out
#8 Tamu: Rp18000
  1 x Kopi susu
#7 Sari: Rp44000
  2 x Es jeruk
  1 x Mi ayam
#6 Sabrina: Rp43000
  1 x Kopi susu
  1 x Nasi goreng
```
1. Ambil pesanannya.
2. Ambil semua isinya sekaligus dengan `IN`.
3. `FETCH_GROUP` mengelompokkan menurut kolom pertama, yaitu `pesanan_id`.
4. Pasangkan di PHP.
### Mengapa tidak satu JOIN saja?
Bisa, tetapi `LIMIT 3` akan menghitung baris isi, bukan pesanan, dan data pembelinya terulang di setiap baris. Untuk data satu lawan satu, seperti menu dan nama kategorinya, `JOIN` tetap yang terbaik.
### Menemukan N+1
Cari `execute` atau `query` di dalam `foreach`. Kalau yang dijalankan adalah `SELECT`, hampir selalu bisa diganti dengan `IN` atau `JOIN`.
?? pdo-relasi-kelompok | isi | Mengelompokkan isi | 25
Lengkapi supaya `$isi[7]` berisi semua baris milik pesanan 7.
```start
<?php

$q = $db->query("SELECT ___, menu_id, jumlah FROM pesanan_item");
$isi = $q->fetchAll(PDO::___);
```
```solve
<?php

$q = $db->query("SELECT pesanan_id, menu_id, jumlah FROM pesanan_item");
$isi = $q->fetchAll(PDO::FETCH_GROUP);
```
~ SELECT pesanan_id, menu_id, jumlah FROM pesanan_item :: Kolom pengelompok ditulis pertama
~ fetchAll( PDO::FETCH_GROUP ) :: Dikelompokkan menurut kolom pertama
* Yang menjadi kunci adalah kolom pertama.
## pdo-masuk | Daftar dan masuk | Akun yang tersimpan di database. | 11 | passwordhash,regenerate,owaspauth,owaspidor
### Tabelnya
```sql
CREATE TABLE pengguna (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  sandi VARCHAR(255) NOT NULL,
  peran ENUM('kasir', 'pemilik') NOT NULL DEFAULT 'kasir',
  dibuat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```
Buat sebagai `root`, karena `kedai_app` tidak boleh membuat tabel. Kolom `sandi` berisi **hash**, bukan sandi asli. Panjang 255 memberi ruang kalau cara hash berubah.
### Mendaftar
```php
<?php
declare(strict_types=1);

function daftar(PDO $db, string $email, string $sandi): int
{
    $email = mb_strtolower(trim($email));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) throw new InvalidArgumentException("Email tidak benar.");
    if (strlen($sandi) < 8 || strlen($sandi) > 72) throw new InvalidArgumentException("Kata sandi 8 sampai 72 karakter.");

    try {
        $db->prepare("INSERT INTO pengguna (email, sandi) VALUES (?, ?)")
            ->execute([$email, password_hash($sandi, PASSWORD_DEFAULT)]);
    } catch (PDOException $e) {
        if (($e->errorInfo[1] ?? null) !== 1062) throw $e;
        throw new InvalidArgumentException("Email sudah terdaftar.");
    }
    return (int) $db->lastInsertId();
}

echo daftar($db, "Sabrina@Contoh.id ", "kopi-susu-2026"), "\n";
try {
    daftar($db, "sabrina@contoh.id", "sandi-lain-99");
} catch (InvalidArgumentException $e) {
    echo $e->getMessage(), "\n";
}
```
```out
1
Email sudah terdaftar.
```
Batas 72 karena cara hash bawaan (bcrypt) hanya memakai 72 byte pertama.
### Masuk
```php
<?php

const HASH_KOSONG = '$2y$12$Japm.HUD3iHyBg2h34YYB.unAcCHYaAOay9uZGcys7E85167DD7bm';

function cocokkan(PDO $db, string $email, string $sandi): ?array
{
    $q = $db->prepare("SELECT id, email, sandi, peran FROM pengguna WHERE email = ?");
    $q->execute([mb_strtolower(trim($email))]);
    $orang = $q->fetch() ?: null;

    if (!password_verify($sandi, $orang["sandi"] ?? HASH_KOSONG) || $orang === null) return null;

    if (password_needs_rehash($orang["sandi"], PASSWORD_DEFAULT)) {
        $db->prepare("UPDATE pengguna SET sandi = ? WHERE id = ?")
            ->execute([password_hash($sandi, PASSWORD_DEFAULT), $orang["id"]]);
    }
    unset($orang["sandi"]);
    return $orang;
}

var_dump(cocokkan($db, "sabrina@contoh.id", "salah"));
print_r(cocokkan($db, "sabrina@contoh.id", "kopi-susu-2026"));
```
```out
NULL
Array
(
    [id] => 1
    [email] => sabrina@contoh.id
    [peran] => kasir
)
```
: HASH_KOSONG :: Pemeriksaan tetap berjalan walaupun emailnya tidak ada, supaya lamanya jawaban tidak membocorkan email yang terdaftar.
: password_needs_rehash :: Memperbarui hash lama ke cara yang lebih kuat, tepat saat sandi aslinya sedang diketahui.
: unset :: Hash tidak pernah keluar dari fungsi ini.
### Di halaman
```php
<?php

$isian = fn(string $kunci) => is_string($_POST[$kunci] ?? null) ? $_POST[$kunci] : "";
$orang = cocokkan($db, $isian("email"), $isian("sandi"));
if ($orang === null) {
    http_response_code(422);
    $galat = "Email atau kata sandi salah.";
} else {
    session_regenerate_id(true);
    $_SESSION["pengguna_id"] = $orang["id"];
    header("Location: /", true, 303);
    exit;
}
```
Simpan `id`-nya saja di sesi. Baca perannya dari database di setiap permintaan, supaya akun yang dicabut haknya langsung berhenti.
### Memeriksa pemilik, bukan hanya masuk
```php
<?php

function pesananMilik(PDO $db, int $pesanan, int $pelanggan): ?array
{
    $q = $db->prepare("SELECT id, status FROM pesanan WHERE id = ? AND pelanggan_id = ?");
    $q->execute([$pesanan, $pelanggan]);
    return $q->fetch() ?: null;
}

print_r(pesananMilik($db, 3, 1));
var_dump(pesananMilik($db, 2, 1));
```
```out
Array
(
    [id] => 3
    [status] => selesai
)
NULL
```
Tanpa `AND pelanggan_id = ?`, siapa pun yang masuk bisa membuka pesanan orang lain dengan mengganti nomor di alamat.
### Membatasi percobaan
Catat setiap kegagalan di tabel `percobaan (email, ip, waktu)`. Tolak kalau ada lebih dari 5 dalam 15 menit terakhir, lalu hapus catatan yang lama.
?? pdo-masuk-milik | perbaiki | Pesanan orang lain | 35
Siapa pun bisa membuka pesanan mana pun. Tambahkan syarat `pelanggan_id = ?` dan kirim `$saya`.
```start
<?php

$q = $db->prepare("SELECT * FROM pesanan WHERE id = ?");
$q->execute([$id]);
```
```solve
<?php

$q = $db->prepare("SELECT * FROM pesanan WHERE id = ? AND pelanggan_id = ?");
$q->execute([$id, $saya]);
```
~ WHERE id = ? AND pelanggan_id = ?" ) :: Pemiliknya ikut diperiksa
~ execute( [ $id , $saya ] ) :: Nomor pengguna dikirim
* Gabungkan kedua syarat dengan `AND`.
?? pdo-masuk-simpan | tulis | Menyimpan akun | 30
Tambahkan ke `pengguna` kolom `email` dan `sandi` dari `$email` dan `$sandi`. Sandinya diubah dengan `password_hash` dan `PASSWORD_DEFAULT`. Simpan statement di `$q`.
```solve
<?php

$q = $db->prepare("INSERT INTO pengguna (email, sandi) VALUES (?, ?)");
$q->execute([$email, password_hash($sandi, PASSWORD_DEFAULT)]);
```
~ prepare( "INSERT INTO pengguna (email, sandi) VALUES (?, ?)" ) :: Dua tempat kosong
~ execute( [ $email , password_hash( $sandi , PASSWORD_DEFAULT ) ] ) :: Sandi disimpan sebagai hash
* Hash dibuat di PHP, sebelum dikirim.
## pdo-json-api | API JSON dari database | Melayani aplikasi HP atau JavaScript. | 9 | jsonencode,phpinput,mdnstatus
```php
<?php
declare(strict_types=1);

/** @return array{0: int, 1: mixed} status dan isi */
function layani(PDO $db, string $metode, string $jalur, array $isi = []): array
{
    if ($jalur === "/api/menu" && $metode === "GET") {
        return [200, $db->query("SELECT id, nama, harga FROM menu ORDER BY id LIMIT 2")->fetchAll()];
    }

    if ($jalur === "/api/menu" && $metode === "POST") {
        $nama = is_string($isi["nama"] ?? null) ? trim($isi["nama"]) : "";
        $harga = $isi["harga"] ?? null;
        if ($nama === "" || mb_strlen($nama) > 100 || !is_int($harga) || $harga < 0) {
            return [422, ["galat" => "Isi nama, dan harga berupa angka."]];
        }
        try {
            $db->prepare("INSERT INTO menu (kategori_id, nama, harga) VALUES (3, ?, ?)")->execute([$nama, $harga]);
        } catch (PDOException $e) {
            if (($e->errorInfo[1] ?? null) !== 1062) throw $e;
            return [409, ["galat" => "Menu itu sudah ada."]];
        }
        return [201, ["id" => (int) $db->lastInsertId(), "nama" => $nama, "harga" => $harga]];
    }

    if (preg_match("#^/api/menu/(\d{1,9})$#", $jalur, $cocok) && $metode === "GET") {
        $q = $db->prepare("SELECT id, nama, harga FROM menu WHERE id = ?");
        $q->execute([$cocok[1]]);
        $menu = $q->fetch();
        return $menu ? [200, $menu] : [404, ["galat" => "Menu tidak ditemukan."]];
    }

    return [404, ["galat" => "Alamat tidak ditemukan."]];
}

$donat = ["nama" => "Donat", "harga" => 8000];
foreach ([
    ["GET", "/api/menu"],
    ["GET", "/api/menu/99"],
    ["POST", "/api/menu", $donat],
    ["POST", "/api/menu", $donat],
    ["POST", "/api/menu", ["nama" => "", "harga" => "x"]],
] as $minta) {
    [$status, $isi] = layani($db, ...$minta);
    echo $status, " ", json_encode($isi), "\n";
}
```
```out
200 [{"id":1,"nama":"Kopi susu","harga":18000},{"id":2,"nama":"Teh melati","harga":10000}]
404 {"galat":"Menu tidak ditemukan."}
201 {"id":9,"nama":"Donat","harga":8000}
409 {"galat":"Menu itu sudah ada."}
422 {"galat":"Isi nama, dan harga berupa angka."}
```
: 200 :: Berhasil.
: 201 :: Berhasil dibuat.
: 404 :: Tidak ada.
: 409 :: Bertabrakan dengan data yang ada.
: 422 :: Isiannya tidak benar.

Fungsinya mengembalikan status dan isi, bukan langsung menampilkan. Karena itu bisa dicoba tanpa browser. Bagian mulai `$donat` hanya untuk mencoba.
### Pintu masuknya
```php
<?php

$isi = json_decode(file_get_contents("php://input") ?: "[]", true);
try {
    $jalur = parse_url($_SERVER["REQUEST_URI"], PHP_URL_PATH) ?: "/";
    [$status, $hasil] = layani($db, $_SERVER["REQUEST_METHOD"], $jalur, is_array($isi) ? $isi : []);
} catch (Throwable $e) {
    error_log((string) $e);
    [$status, $hasil] = [500, ["galat" => "Ada gangguan di server."]];
}
http_response_code($status);
header("Content-Type: application/json; charset=utf-8");
echo json_encode($hasil, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
```
API ini terbuka untuk siapa saja. Sebelum dipakai sungguhan, periksa dulu siapa pengirimnya untuk setiap `POST`.
### Yang tidak boleh dikirim
Pilih kolomnya satu per satu. `SELECT *` pada tabel `pengguna` akan mengirim hash sandi ke semua orang.
### Dari JavaScript
```js
const jawaban = await fetch("/api/menu", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ nama: "Donat", harga: 8000 }),
});
const isi = await jawaban.json();
if (!jawaban.ok) alert(isi.galat);
```
?? pdo-json-api-kosong | tulis | Menjawab yang tidak ada | 25
`$menu` berisi hasil `fetch()`. Kalau nilainya `false`, kembalikan `[404, ["galat" => "Tidak ada"]]`. Setelah itu kembalikan `[200, $menu]`.
```solve
<?php

if ($menu === false) {
    return [404, ["galat" => "Tidak ada"]];
}
return [200, $menu];
```
~ $menu === false :: Hasil kosong diperiksa
~ return [ 404 , [ "galat" => "Tidak ada" ] ]; :: Status 404 dikirim
~ return [ 200 , $menu ]; :: Menunya dikirim
* `fetch()` menghasilkan `false` kalau tidak ada baris.
