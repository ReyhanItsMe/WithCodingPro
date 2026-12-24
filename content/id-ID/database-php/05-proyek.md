# Proyek dan rangkuman
## pdo-proyek | Proyek: kelola menu kedai | Tambah, ubah, hapus, cari, dan halaman yang aman. | 20 | prepared,rowcount,escape,sessions,owaspcsrf
Kamu akan membuat halaman pengelola menu yang utuh, dengan data dari MySQL.
### Susunan folder
```text
kedai/
├── .env.php
├── public/
│   └── index.php
└── src/
    ├── db.php        fungsi sambung
    ├── bantu.php
    └── menu.php
```
`src/db.php` dan `.env.php` sama dengan materi **Menyambung ke MySQL**.
### Langkah 1: semua SQL
Isi `src/menu.php`:
```php
<?php
declare(strict_types=1);

final class Ditolak extends RuntimeException {}

final readonly class TokoMenu
{
    public function __construct(private PDO $db)
    {
    }

    /** @return array<int, string> */
    public function kategori(): array
    {
        return $this->db->query("SELECT id, nama FROM kategori ORDER BY nama")->fetchAll(PDO::FETCH_KEY_PAIR);
    }

    public function daftar(string $cari, int $halaman, int $isi = 5): array
    {
        $q = $this->db->prepare(
            "SELECT m.id, m.nama, m.harga, m.stok, k.nama AS kategori
             FROM menu AS m JOIN kategori AS k ON k.id = m.kategori_id
             WHERE m.nama LIKE ? ORDER BY m.nama, m.id LIMIT ? OFFSET ?"
        );
        $q->bindValue(1, "%" . addcslashes($cari, "%_\\") . "%");
        $q->bindValue(2, $isi + 1, PDO::PARAM_INT);
        $q->bindValue(3, ($halaman - 1) * $isi, PDO::PARAM_INT);
        $q->execute();
        $baris = $q->fetchAll();
        return ["isi" => array_slice($baris, 0, $isi), "masih" => count($baris) > $isi];
    }

    public function satu(int $id): ?array
    {
        $q = $this->db->prepare("SELECT id, kategori_id, nama, harga, stok FROM menu WHERE id = ?");
        $q->execute([$id]);
        return $q->fetch() ?: null;
    }

    public function simpan(?int $id, array $d): void
    {
        $nilai = [$d["kategori_id"], $d["nama"], $d["harga"], $d["stok"]];
        if ($id === null) {
            $this->jalankan("INSERT INTO menu (kategori_id, nama, harga, stok) VALUES (?, ?, ?, ?)", $nilai);
        } else {
            $this->jalankan("UPDATE menu SET kategori_id = ?, nama = ?, harga = ?, stok = ? WHERE id = ?", [...$nilai, $id]);
        }
    }

    public function hapus(int $id): void
    {
        $this->jalankan("DELETE FROM menu WHERE id = ?", [$id]);
    }

    private function jalankan(string $sql, array $nilai): void
    {
        try {
            $this->db->prepare($sql)->execute($nilai);
        } catch (PDOException $e) {
            throw match ($e->errorInfo[1] ?? null) {
                1062 => new Ditolak("Nama menu itu sudah dipakai.", previous: $e),
                1451 => new Ditolak("Menu ini ada di pesanan lama, jadi tidak bisa dihapus.", previous: $e),
                1452 => new Ditolak("Pilih kategori yang tersedia.", previous: $e),
                default => $e,
            };
        }
    }
}
```
Kode MySQL hanya dikenal di satu tempat, yaitu `jalankan`. Coba dulu dari berkas lain:
```php
<?php

$toko = new TokoMenu($db);
echo implode(", ", array_column($toko->daftar("", 2)["isi"], "nama")), "\n";

$kembar = ["kategori_id" => 1, "nama" => "kopi susu", "harga" => 1, "stok" => 0];
foreach ([fn() => $toko->hapus(1), fn() => $toko->simpan(null, $kembar)] as $aksi) {
    try {
        $aksi();
    } catch (Ditolak $e) {
        echo $e->getMessage(), "\n";
    }
}
```
```out
Pisang goreng, Roti bakar, Teh melati
Menu ini ada di pesanan lama, jadi tidak bisa dihapus.
Nama menu itu sudah dipakai.
```
### Langkah 2: fungsi bantu
Isi `src/bantu.php`:
```php
<?php
declare(strict_types=1);

function e(string|int $x): string
{
    return htmlspecialchars((string) $x, ENT_QUOTES | ENT_SUBSTITUTE, "UTF-8");
}

function teks(array $dari, string $kunci): string
{
    return is_string($dari[$kunci] ?? null) ? trim($dari[$kunci]) : "";
}

function angka(array $dari, string $kunci, int $min = 0): ?int
{
    return filter_var($dari[$kunci] ?? null, FILTER_VALIDATE_INT, [
        "options" => ["min_range" => $min, "max_range" => 1_000_000_000],
        "flags" => FILTER_NULL_ON_FAILURE,
    ]);
}

/** @return array{0: array, 1: array<string, string>} */
function periksaMenu(array $isian): array
{
    $d = [
        "kategori_id" => angka($isian, "kategori_id", 1),
        "nama" => teks($isian, "nama"),
        "harga" => angka($isian, "harga"),
        "stok" => angka($isian, "stok"),
    ];
    $galat = [];
    if ($d["nama"] === "" || mb_strlen($d["nama"]) > 100) $galat["nama"] = "Nama wajib diisi, paling panjang 100 huruf.";
    if ($d["kategori_id"] === null) $galat["kategori_id"] = "Pilih kategori.";
    if ($d["harga"] === null) $galat["harga"] = "Harga berupa angka 0 atau lebih.";
    if ($d["stok"] === null) $galat["stok"] = "Stok berupa angka 0 atau lebih.";
    return [$d, $galat];
}
```
Coba:
```php
<?php

[, $galat] = periksaMenu(["nama" => "Donat", "kategori_id" => "3", "harga" => "-1", "stok" => ["x"]]);
echo implode("\n", $galat), "\n";
```
```out
Harga berupa angka 0 atau lebih.
Stok berupa angka 0 atau lebih.
```
### Langkah 3: halaman
Isi `public/index.php`:
```php
<?php
declare(strict_types=1);

require __DIR__ . "/../src/db.php";
require __DIR__ . "/../src/bantu.php";
require __DIR__ . "/../src/menu.php";

session_start(["cookie_httponly" => true, "cookie_samesite" => "Lax", "use_strict_mode" => true]);
$_SESSION["csrf"] ??= bin2hex(random_bytes(32));

$toko = new TokoMenu(sambung(require __DIR__ . "/../.env.php"));
$ubah = angka($_GET, "ubah", 1);
$lama = $ubah ? $toko->satu($ubah) : null;
$data = $lama ?? ["kategori_id" => "", "nama" => "", "harga" => "", "stok" => 0];
$galat = [];

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    if (!hash_equals($_SESSION["csrf"], teks($_POST, "csrf"))) {
        http_response_code(403);
        exit("Sesi berakhir. Muat ulang halaman.");
    }
    try {
        if (teks($_POST, "aksi") === "hapus") {
            $toko->hapus(angka($_POST, "id", 1) ?? 0);
            $_SESSION["pesan"] = "Menu dihapus.";
        } else {
            [$data, $galat] = periksaMenu($_POST);
            if (!$galat) {
                $toko->simpan($lama["id"] ?? null, $data);
                $_SESSION["pesan"] = "Menu disimpan.";
            }
        }
        if (!$galat) {
            header("Location: /", true, 303);
            exit;
        }
    } catch (Ditolak $e) {
        $galat["umum"] = $e->getMessage();
    }
    http_response_code(422);
}

$cari = teks($_GET, "cari");
$halaman = angka($_GET, "halaman", 1) ?? 1;
$daftar = $toko->daftar($cari, $halaman);
$pesan = $_SESSION["pesan"] ?? null;
unset($_SESSION["pesan"]);
$csrf = '<input type="hidden" name="csrf" value="' . e($_SESSION["csrf"]) . '">';
?>
<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Kelola menu</title>
  <style>
    body { max-width: 44rem; margin: 0 auto; padding: 1.25rem; font: 1rem/1.6 system-ui, sans-serif; }
    label { display: block; margin-top: .75rem; }
    input, select { width: 100%; box-sizing: border-box; padding: .6rem; font: inherit; }
    button { margin-top: .75rem; padding: .6rem 1rem; font: inherit; }
    ul { padding: 0; }
    li { display: flex; flex-wrap: wrap; gap: .75rem; align-items: center; padding: .6rem 0; border-top: 1px solid #ddd; }
    li span { flex: 1 1 14rem; }
    li button { margin: 0; }
    .galat { color: #b91c1c; }
  </style>
</head>
<body>
  <h1>Kelola menu</h1>
  <?php if ($pesan): ?><p role="status"><?= e($pesan) ?></p><?php endif; ?>
  <?php foreach ($galat as $g): ?><p class="galat" role="alert"><?= e($g) ?></p><?php endforeach; ?>

  <form method="post">
    <h2><?= $lama ? "Ubah " . e($lama["nama"]) : "Tambah menu" ?></h2>
    <?= $csrf ?>
    <label>Nama <input name="nama" maxlength="100" required value="<?= e($data["nama"]) ?>"></label>
    <label>Kategori
      <select name="kategori_id" required>
        <option value="">Pilih</option>
        <?php foreach ($toko->kategori() as $id => $nama): ?>
          <option value="<?= $id ?>"<?= $id === $data["kategori_id"] ? " selected" : "" ?>><?= e($nama) ?></option>
        <?php endforeach; ?>
      </select>
    </label>
    <label>Harga <input name="harga" type="number" min="0" required value="<?= e($data["harga"] ?? "") ?>"></label>
    <label>Stok <input name="stok" type="number" min="0" required value="<?= e($data["stok"] ?? "") ?>"></label>
    <button>Simpan</button>
    <?php if ($lama): ?><a href="/">Batal</a><?php endif; ?>
  </form>

  <form method="get">
    <label>Cari menu <input type="search" name="cari" value="<?= e($cari) ?>"></label>
  </form>

  <?php if (!$daftar["isi"]): ?><p>Tidak ada menu yang cocok.</p><?php endif; ?>
  <ul>
    <?php foreach ($daftar["isi"] as $m): ?>
      <li>
        <span><strong><?= e($m["nama"]) ?></strong>, <?= e($m["kategori"]) ?>. Rp<?= number_format($m["harga"], 0, ",", ".") ?>, stok <?= $m["stok"] ?></span>
        <a href="?ubah=<?= $m["id"] ?>">Ubah</a>
        <form method="post">
          <?= $csrf ?>
          <input type="hidden" name="id" value="<?= $m["id"] ?>">
          <button name="aksi" value="hapus">Hapus</button>
        </form>
      </li>
    <?php endforeach; ?>
  </ul>
  <?php if ($halaman > 1): ?><a href="?<?= e(http_build_query(["cari" => $cari, "halaman" => $halaman - 1])) ?>">Sebelumnya</a><?php endif; ?>
  <?php if ($daftar["masih"]): ?><a href="?<?= e(http_build_query(["cari" => $cari, "halaman" => $halaman + 1])) ?>">Berikutnya</a><?php endif; ?>
</body>
</html>
```
> Halaman ini belum dikunci. Jangan ditayangkan di internet sebelum kamu menambahkan fitur masuk.
### Langkah 4: mencoba
```bash
php -S localhost:8000 -t public
```
Pastikan semua ini benar:
- Menambah `<b>Donat</b>` tampil sebagai tulisan biasa.
- Menambah `Kopi susu` lagi ditolak dengan pesan “sudah dipakai”, dan isian lain tidak hilang.
- Menghapus `Kopi susu` ditolak karena ada di pesanan lama. `Matcha latte` berhasil.
- Mencari `' OR '1'='1` tidak menemukan apa pun.
- Memuat ulang setelah menyimpan tidak menambah dua kali.
### Mengembangkannya
1. Kunci halaman ini dengan fitur masuk dari materi **Daftar dan masuk**.
2. Ganti hapus menjadi hapus lunak.
3. Tambahkan foto menu.
4. Buat halaman pesanan memakai `buatPesanan`.

Setelah ini, kamu siap untuk **Laravel**, yang mengerjakan sebagian besar hal ini untukmu.
?? pdo-proyek-tolak | isi | Menerjemahkan kode MySQL | 30
Lengkapi supaya data ganda dan data yang masih dipakai mendapat pesan sendiri.
```start
<?php

$pesan = match ($e->errorInfo[1]) {
    ___ => "Nama sudah dipakai.",
    ___ => "Masih dipakai data lain.",
    default => throw $e,
};
```
```solve
<?php

$pesan = match ($e->errorInfo[1]) {
    1062 => "Nama sudah dipakai.",
    1451 => "Masih dipakai data lain.",
    default => throw $e,
};
```
~ 1062 => "Nama sudah dipakai." :: Kode data ganda
~ 1451 => "Masih dipakai data lain." :: Kode data yang masih ditunjuk
* Kedua kodenya ada di materi menangani kesalahan SQL.
?? pdo-proyek-alih | tulis | Setelah menyimpan | 30
Panggil `$toko->simpan(null, $data)`, alihkan ke `/` dengan status `303`, lalu hentikan program.
```solve
<?php

$toko->simpan(null, $data);
header("Location: /", true, 303);
exit;
```
~ $toko->simpan( null , $data ); :: Datanya disimpan
~ header( "Location: /" , true , 303 ); exit; :: Dialihkan lalu berhenti
* Simpan, alihkan, berhenti.
## pdo-dasar | Rangkuman PDO | Semua yang penting dalam satu halaman. | 20 | book,prepared,transactions,connections,escape,owaspsqli
Pakai halaman ini untuk mengulang atau mencari contoh dengan cepat. Tabelnya lebih sederhana daripada data latihan kedai, jadi dibuat di database baru.
Hampir semua aplikasi melakukan empat hal pada data: **C**reate (tambah), **R**ead (baca), **U**pdate (ubah), dan **D**elete (hapus). Di sini kamu membuat keempatnya untuk daftar menu kedai, dengan PHP tanpa framework.
### Dua cara menyambung
: PDO :: Bisa dipakai untuk banyak jenis database. Dipakai di materi ini dan di dalam Laravel.
: mysqli :: Khusus MySQL.
Fungsi lama `mysql_query` sudah dihapus dari PHP. Kalau tutorial memakainya, cari yang lebih baru.
### Menyiapkan tabel
```sql
CREATE DATABASE kedai_ringkas CHARACTER SET utf8mb4;
USE kedai_ringkas;
CREATE TABLE menu (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL UNIQUE,
  harga INT NOT NULL CHECK (harga >= 0),
  stok INT NOT NULL DEFAULT 0
);
CREATE TABLE pesanan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  menu_id INT NOT NULL,
  jumlah INT NOT NULL,
  FOREIGN KEY (menu_id) REFERENCES menu(id)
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
    return PDO::connect(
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
return ["host" => "127.0.0.1", "nama" => "kedai_ringkas", "pengguna" => "kedai_app", "sandi" => "ganti-ini"];
```
Buat pengguna MySQL khusus yang hanya boleh menyentuh database `kedai_ringkas`. Jangan memakai `root` untuk aplikasi.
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
