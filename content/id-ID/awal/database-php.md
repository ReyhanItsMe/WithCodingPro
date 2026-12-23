# Mulai dari sini
## pdo-dasar | Database dengan PHP | CRUD lengkap memakai PDO dan MySQL. | 30 | pdo-book,pdo-prepare,pdo-transaction,pdo-conn,my-tutorial,php-escape,owasp-sqli
Hampir semua aplikasi melakukan empat hal pada data: **C**reate (tambah), **R**ead (baca), **U**pdate (ubah), dan **D**elete (hapus). Di sini kamu membuat keempatnya untuk daftar menu kedai, dengan PHP tanpa framework.
> Kamu perlu dasar PHP dan SQL. Kalau belum, selesaikan dulu materi PHP dan Database.
### Dua cara menyambung
: PDO :: Bisa dipakai untuk banyak jenis database. Dipakai di materi ini dan di dalam Laravel.
: mysqli :: Khusus MySQL.
Fungsi lama `mysql_query` sudah dihapus dari PHP. Kalau tutorial memakainya, cari yang lebih baru.
### Menyiapkan tabel
```sql
CREATE DATABASE kedai CHARACTER SET utf8mb4;
USE kedai;
CREATE TABLE menu (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL UNIQUE,
  harga INT NOT NULL CHECK (harga >= 0)
);
```
### Susunan file
```text
kedai/
  .env.php          rahasia, tidak masuk Git
  src/db.php        sambungan
  src/menu.php      semua SQL
  public/index.php  halaman yang dibuka pengunjung
```
SQL dikumpulkan di satu file. Halaman hanya memanggil fungsinya, sehingga perubahan tabel tidak perlu dicari di banyak tempat.
### Menyambung
```php
<?php
// src/db.php
declare(strict_types=1);

function sambung(array $atur): PDO
{
    return new PDO(
        "mysql:host={$atur['host']};dbname={$atur['nama']};charset=utf8mb4",
        $atur["pengguna"],
        $atur["sandi"],
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ],
    );
}
```
: mysql:host=…;dbname=… :: Alamat database, disebut **DSN**.
: charset=utf8mb4 :: Supaya emoji dan semua huruf tersimpan benar.
: ERRMODE_EXCEPTION :: Kesalahan langsung dilempar, tidak diam-diam diabaikan.
: FETCH_ASSOC :: Hasilnya array dengan nama kolom.
: EMULATE_PREPARES => false :: Nilai dan perintah dikirim terpisah oleh MySQL sendiri. Angka juga tetap menjadi angka.
```php
<?php
// .env.php
return ["host" => "127.0.0.1", "nama" => "kedai", "pengguna" => "kedai_app", "sandi" => "ganti-ini"];
```
Buat pengguna MySQL khusus yang hanya boleh menyentuh database `kedai`. Jangan memakai `root` untuk aplikasi.
### Mengapa harus prepared statement
```banding php
<?php
$db->query("SELECT * FROM menu WHERE nama = '$nama'");
---
<?php
$q = $db->prepare("SELECT * FROM menu WHERE nama = ?");
$q->execute([$nama]);
---
Kalau `$nama` berisi `' OR '1'='1`, versi pertama membocorkan seluruh tabel. Ini **SQL injection**, salah satu celah paling berbahaya di web.
```
1. `prepare` mengirim bentuk perintahnya, dengan `?` sebagai tempat kosong.
2. `execute` mengirim nilainya secara terpisah.
Nilai itu tidak pernah dibaca sebagai perintah, apa pun isinya. Jangan memberi kutip di sekitar `?`.
> `?` hanya untuk **nilai**. Nama tabel, nama kolom, dan `ASC` tidak bisa memakai `?`. Untuk urutan yang dipilih pengguna, cocokkan dulu dengan daftar yang kamu izinkan.
### Empat operasi
```php
<?php
// src/menu.php
declare(strict_types=1);

function semuaMenu(PDO $db, string $cari = ""): array
{
    $q = $db->prepare("SELECT id, nama, harga FROM menu WHERE nama LIKE ? ORDER BY nama");
    $q->execute(["%$cari%"]);
    return $q->fetchAll();
}

function satuMenu(PDO $db, int $id): ?array
{
    $q = $db->prepare("SELECT id, nama, harga FROM menu WHERE id = ?");
    $q->execute([$id]);
    return $q->fetch() ?: null;
}

function tambahMenu(PDO $db, string $nama, int $harga): int
{
    $q = $db->prepare("INSERT INTO menu (nama, harga) VALUES (:nama, :harga)");
    $q->execute(["nama" => $nama, "harga" => $harga]);
    return (int) $db->lastInsertId();
}

function ubahMenu(PDO $db, int $id, string $nama, int $harga): void
{
    $db->prepare("UPDATE menu SET nama = ?, harga = ? WHERE id = ?")->execute([$nama, $harga, $id]);
}

function hapusMenu(PDO $db, int $id): bool
{
    $q = $db->prepare("DELETE FROM menu WHERE id = ?");
    $q->execute([$id]);
    return $q->rowCount() === 1;
}
```
: fetchAll() :: Semua baris.
: fetch() :: Satu baris, atau `false` kalau tidak ada.
: :nama :: Tempat kosong dengan nama. Lebih jelas kalau nilainya banyak.
: lastInsertId() :: `id` baris yang baru ditambahkan.
: rowCount() :: Berapa baris yang terkena.
### Mencobanya
```php
<?php
$id = tambahMenu($db, "Kopi", 18000);
tambahMenu($db, "Teh", 10000);
ubahMenu($db, $id, "Kopi susu", 20000);

foreach (semuaMenu($db) as $m) {
    echo "{$m['id']}. {$m['nama']}: {$m['harga']}\n";
}
var_dump(hapusMenu($db, 2), hapusMenu($db, 99), satuMenu($db, 2));
```
```out
1. Kopi susu: 20000
2. Teh: 10000
bool(true)
bool(false)
NULL
```
### Halaman daftar dan formulir
```php
<?php
// public/index.php
declare(strict_types=1);
session_start();
require __DIR__ . "/../src/db.php";
require __DIR__ . "/../src/menu.php";

$db = sambung(require __DIR__ . "/../.env.php");
$_SESSION["csrf"] ??= bin2hex(random_bytes(32));
$h = fn(string $x) => htmlspecialchars($x);
$galat = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    if (!hash_equals($_SESSION["csrf"], $_POST["csrf"] ?? "")) {
        http_response_code(403);
        exit("Halaman sudah kedaluwarsa. Muat ulang lalu coba lagi.");
    }
    if (($_POST["aksi"] ?? "") === "hapus") {
        hapusMenu($db, (int) ($_POST["id"] ?? 0));
    } else {
        $nama = trim($_POST["nama"] ?? "");
        $harga = filter_var($_POST["harga"] ?? "", FILTER_VALIDATE_INT, ["options" => ["min_range" => 0]]);
        if ($nama === "" || $harga === false) {
            $galat = "Isi nama, dan harga berupa angka 0 atau lebih.";
        } else {
            try {
                tambahMenu($db, $nama, $harga);
            } catch (PDOException $e) {
                if (($e->errorInfo[1] ?? 0) !== 1062) throw $e;
                $galat = "Menu itu sudah ada.";
            }
        }
    }
    if ($galat === "") {
        header("Location: /");
        exit;
    }
}
?>
<h1>Menu</h1>
<?php if ($galat): ?><p role="alert"><?= $h($galat) ?></p><?php endif; ?>
<ul>
<?php foreach (semuaMenu($db) as $m): ?>
  <li>
    <?= $h($m["nama"]) ?>, Rp<?= number_format($m["harga"], 0, ",", ".") ?>
    <form method="post">
      <input type="hidden" name="csrf" value="<?= $_SESSION["csrf"] ?>">
      <input type="hidden" name="id" value="<?= $m["id"] ?>">
      <button name="aksi" value="hapus">Hapus</button>
    </form>
  </li>
<?php endforeach; ?>
</ul>
<form method="post">
  <input type="hidden" name="csrf" value="<?= $_SESSION["csrf"] ?>">
  <label>Nama <input name="nama" required maxlength="100"></label>
  <label>Harga <input name="harga" inputmode="numeric" required></label>
  <button>Tambah</button>
</form>
```
### Yang dijaga di halaman itu
: Token csrf :: Mencegah situs lain mengirim formulir atas nama pengunjungmu.
: Hapus lewat POST :: Tautan biasa bisa dibuka mesin pencari atau pemindai, dan datamu ikut terhapus.
: htmlspecialchars :: Mencegah XSS saat menampilkan.
: Kode 1062 :: Kode MySQL untuk data ganda. Kesalahan lain tetap dilempar.
: header lalu exit :: Memuat ulang halaman tidak mengirim data dua kali.
### Transaksi
```php
<?php
function pesan(PDO $db, int $menuId, int $jumlah): void
{
    $db->beginTransaction();
    try {
        $q = $db->prepare("UPDATE menu SET stok = stok - ? WHERE id = ? AND stok >= ?");
        $q->execute([$jumlah, $menuId, $jumlah]);
        if ($q->rowCount() !== 1) throw new RuntimeException("Stok tidak cukup");
        $db->prepare("INSERT INTO pesanan (menu_id, jumlah) VALUES (?, ?)")->execute([$menuId, $jumlah]);
        $db->commit();
    } catch (Throwable $e) {
        $db->rollBack();
        throw $e;
    }
}
```
Kalau ada satu langkah yang gagal, semuanya dibatalkan. Tidak akan ada pesanan tanpa pengurangan stok.
### Mencari dengan beberapa id
```php
<?php
$ids = [1, 4, 7];
$tanda = implode(", ", array_fill(0, count($ids), "?"));
echo "SELECT * FROM menu WHERE id IN ($tanda)\n";
```
```out
SELECT * FROM menu WHERE id IN (?, ?, ?)
```
Satu `?` untuk satu nilai. Kalau `$ids` kosong, jangan jalankan perintahnya, karena `IN ()` tidak sah.
### Ringkasan
- Sambungkan dengan PDO, `ERRMODE_EXCEPTION`, dan `utf8mb4`.
- Semua nilai lewat `prepare` dan `execute`.
- Kumpulkan SQL di satu file.
- Perubahan data lewat POST, dengan token CSRF, lalu alihkan.
- Langkah berikutnya: Laravel mengerjakan sebagian besar hal ini untukmu.
! could not find driver | PDO tidak punya penghubung MySQL. | Ekstensi `pdo_mysql` belum aktif. | Aktifkan `extension=pdo_mysql` di `php.ini`, lalu mulai ulang.
! SQLSTATE[HY000] [1045] Access denied | Pengguna atau sandinya salah. | Isi `.env.php` tidak cocok. | Coba masuk dengan `mysql -u kedai_app -p`.
! SQLSTATE[HY093]: Invalid parameter number | Jumlah nilai tidak sama dengan jumlah tanda. | Ada `?` yang tidak diisi. | Hitung ulang `?` dan isi array-nya.
! SQLSTATE[HY000] [2002] Connection refused | MySQL tidak berjalan. | Layanannya mati, atau pintunya berbeda. | Jalankan MySQL, dan periksa pintu 3306.
?? pdo-dasar-aman | perbaiki | Tutup celahnya | 40
Ubah pencarian ini memakai `prepare` dan `execute` dengan satu `?`. Pertahankan nama variabel `$q`.
```start
<?php
$q = $db->query("SELECT * FROM pengguna WHERE email = '$email'");
```
```solve
<?php
$q = $db->prepare("SELECT * FROM pengguna WHERE email = ?");
$q->execute([$email]);
```
~ $q = $db->prepare( "SELECT * FROM pengguna WHERE email = ?" ); :: Perintah disiapkan dengan ?
~ $q->execute( [ $email ] ); :: Nilainya dikirim terpisah
!~ '$email' :: Nilai tidak lagi ditempel di dalam SQL
* Tidak ada kutip di sekitar `?`.
?? pdo-dasar-hapus | tulis | Fungsi hapus | 40
Tulis fungsi `hapus(PDO $db, int $id): bool` untuk tabel `menu`. Simpan statement di `$q`, jalankan dengan `?`, lalu kembalikan apakah tepat satu baris terhapus.
```solve
<?php

function hapus(PDO $db, int $id): bool
{
    $q = $db->prepare("DELETE FROM menu WHERE id = ?");
    $q->execute([$id]);
    return $q->rowCount() === 1;
}
```
~ function hapus( PDO $db, int $id ) : bool :: Bentuk fungsinya benar
~ prepare( "DELETE FROM menu WHERE id = ?" ) :: Hanya satu menu yang dihapus
~ execute( [ $id ] ) :: id dikirim terpisah
~ return $q->rowCount() === 1; :: Hasilnya benar atau salah
* `rowCount()` memberi jumlah baris yang terkena.
?? pdo-dasar-atur | isi | Pengaturan sambungan | 25
Lengkapi supaya kesalahan SQL dilempar sebagai exception dan hasilnya berupa array dengan nama kolom.
```start
<?php
$db = new PDO($dsn, $pengguna, $sandi, [
    PDO::ATTR_ERRMODE => PDO::___,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::___,
]);
```
```solve
<?php
$db = new PDO($dsn, $pengguna, $sandi, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);
```
~ PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION :: Kesalahan dilempar
~ PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC :: Hasil memakai nama kolom
* Yang satu diawali `ERRMODE_`, yang lain `FETCH_`.
?? pdo-dasar-batal | perbaiki | Transaksi yang tidak selesai | 35
Kalau penyimpanan gagal, transaksi ini menggantung. Batalkan di dalam `catch` sebelum kesalahannya dilempar lagi.
```start
<?php
$db->beginTransaction();
try {
    simpanPesanan($db);
    $db->commit();
} catch (Throwable $e) {
    throw $e;
}
```
```solve
<?php
$db->beginTransaction();
try {
    simpanPesanan($db);
    $db->commit();
} catch (Throwable $e) {
    $db->rollBack();
    throw $e;
}
```
~ $db->rollBack(); throw $e; :: Dibatalkan, lalu kesalahannya diteruskan
* Lawan dari `commit` adalah `rollBack`.
