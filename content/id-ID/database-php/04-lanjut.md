# Melangkah lebih jauh
## pdo-besar | Data dalam jumlah besar | Impor CSV, ekspor, dan hemat memori. | 9 | buffered,mysqlclass,generators
### Mengimpor CSV
```php
<?php
declare(strict_types=1);

function bacaCsv(string $file): Generator
{
    $buka = fopen($file, "r");
    try {
        $kepala = fgetcsv($buka, escape: "");
        while (($baris = fgetcsv($buka, escape: "")) !== false) {
            if (count($baris) === count($kepala)) yield array_combine($kepala, $baris);
        }
    } finally {
        fclose($buka);
    }
}

function imporMenu(PDO $db, iterable $baris, int $per = 500): int
{
    $masuk = 0;
    $kumpul = [];
    $kirim = function () use ($db, &$kumpul, &$masuk): void {
        if (!$kumpul) return;
        $tanda = implode(", ", array_fill(0, count($kumpul), "(3, ?, ?)"));
        $db->prepare("INSERT INTO menu (kategori_id, nama, harga) VALUES $tanda")->execute(array_merge(...$kumpul));
        $masuk += count($kumpul);
        $kumpul = [];
    };

    $db->beginTransaction();
    try {
        foreach ($baris as $b) {
            $kumpul[] = [trim($b["nama"]), (int) $b["harga"]];
            if (count($kumpul) >= $per) $kirim();
        }
        $kirim();
        $db->commit();
    } catch (Throwable $e) {
        $db->rollBack();
        throw $e;
    }
    return $masuk;
}

$file = tempnam(sys_get_temp_dir(), "csv");
file_put_contents($file, "nama,harga\nDonat,8000\n\"Bakpao, ayam\",9000\nRisol,5000\n");
echo imporMenu($db, bacaCsv($file), per: 2), " menu masuk\n";
unlink($file);
```
```out
3 menu masuk
```
1. Berkas dibaca baris demi baris dengan generator.
2. Data dikirim berkelompok, bukan satu per satu.
3. Satu transaksi untuk semuanya. Kalau baris ke-900 salah, tidak ada yang masuk separuh.

Tanpa transaksi, MySQL memastikan setiap `INSERT` tertulis ke disk satu per satu. Dengan transaksi, itu dilakukan sekali di akhir, sehingga jauh lebih cepat.
### Membaca jutaan baris
Biasanya PDO menampung seluruh hasil di memori PHP, walaupun kamu memakai `fetch` satu per satu. Matikan untuk ekspor besar:
```php
<?php

$db->setAttribute(Pdo\Mysql::ATTR_USE_BUFFERED_QUERY, false);

$total = 0;
foreach ($db->query("SELECT jumlah * harga_satuan AS subtotal FROM pesanan_item") as $b) {
    $total += $b["subtotal"];
}
echo $total, "\n";

$db->setAttribute(Pdo\Mysql::ATTR_USE_BUFFERED_QUERY, true);
```
```out
305000
```
Selama hasilnya belum habis dibaca, sambungan itu tidak bisa menjalankan perintah lain.
### Mengekspor
```php
<?php

header("Content-Type: text/csv; charset=utf-8");
header('Content-Disposition: attachment; filename="menu.csv"');

$keluar = fopen("php://output", "w");
fputcsv($keluar, ["Nama", "Harga"], escape: "");
foreach ($db->query("SELECT nama, harga FROM menu WHERE kategori_id = 2") as $m) {
    fputcsv($keluar, $m, escape: "");
}
```
```out
Nama,Harga
"Nasi goreng",25000
"Mi ayam",20000
```
Kalau teksnya bisa diisi pengguna, beri tanda `'` di depan isi yang diawali `=`, `+`, `-`, atau `@`. Tanpa itu, Excel bisa menjalankannya sebagai rumus.
! Cannot execute queries while other unbuffered queries are active | Hasil sebelumnya belum habis dibaca. | Penampungan dimatikan. | Habiskan dengan `fetchAll()`, atau tutup dengan `$q->closeCursor()`.
?? pdo-besar-transaksi | isi | Impor yang cepat | 25
Lengkapi supaya semua baris masuk dalam satu transaksi.
```start
<?php

$q = $db->prepare("INSERT INTO kategori (nama) VALUES (?)");
$db->___();
foreach ($nama as $n) {
    $q->execute([$n]);
}
$db->___();
```
```solve
<?php

$q = $db->prepare("INSERT INTO kategori (nama) VALUES (?)");
$db->beginTransaction();
foreach ($nama as $n) {
    $q->execute([$n]);
}
$db->commit();
```
~ $db->beginTransaction( ); foreach :: Dimulai sebelum perulangan
~ } $db->commit( ); :: Disimpan sekali di akhir
* Satu dimulai sebelum perulangan, satu setelahnya.
## pdo-migrasi | Migrasi | Tabel yang sama di semua komputer. | 8 | exec,altertable
Kamu menambah kolom di laptop, lalu lupa menambahkannya di server. Aplikasinya langsung rusak. **Migrasi** menyimpan setiap perubahan sebagai berkas bernomor.
```text
migrasi/
├── 001_awal.sql
├── 002_tambah_poin.sql
└── 003_index_status.sql
```
Satu program menjalankan yang belum pernah dijalankan:
```php
<?php
declare(strict_types=1);

function migrasi(PDO $db, string $folder): array
{
    $db->exec("CREATE TABLE IF NOT EXISTS migrasi (nama VARCHAR(100) PRIMARY KEY, pada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)");
    $sudah = $db->query("SELECT nama FROM migrasi")->fetchAll(PDO::FETCH_COLUMN);

    $baru = [];
    foreach (glob("$folder/*.sql") as $file) {
        $nama = basename($file);
        if (in_array($nama, $sudah, true)) continue;

        $db->exec(file_get_contents($file));
        $db->prepare("INSERT INTO migrasi (nama) VALUES (?)")->execute([$nama]);
        $baru[] = $nama;
    }
    return $baru;
}

$folder = sys_get_temp_dir() . "/migrasi";
is_dir($folder) || mkdir($folder);
file_put_contents("$folder/002_tambah_poin.sql", "ALTER TABLE pelanggan ADD COLUMN poin INT NOT NULL DEFAULT 0");
file_put_contents("$folder/003_index_status.sql", "CREATE INDEX pesanan_status ON pesanan (status, dibuat)");

print_r(migrasi($db, $folder));
print_r(migrasi($db, $folder));
```
```out
Array
(
    [0] => 002_tambah_poin.sql
    [1] => 003_index_status.sql
)
Array
(
)
```
Dijalankan dua kali pun aman. Yang kedua tidak melakukan apa-apa.
: exec(…) :: Menjalankan perintah tanpa hasil. Jangan pernah untuk nilai dari pengguna.
### Aturannya
1. Jangan mengubah berkas yang sudah pernah dijalankan. Buat yang baru.
2. Satu perintah per berkas. `ALTER` tidak bisa dibatalkan, jadi kalau gagal kamu tahu berhenti di mana.
3. Simpan di Git bersama kodenya.
4. Jalankan dari terminal, bukan dari halaman yang bisa dibuka siapa saja.
5. Pakai pengguna database terpisah yang boleh mengubah tabel. Pengguna `kedai_app` sengaja tidak boleh.
6. Buat cadangan sebelum menjalankannya di server.

Laravel punya fitur ini, dengan perintah `php artisan migrate`.
?? pdo-migrasi-lewati | perbaiki | Melewati yang sudah | 20
Semua migrasi dijalankan ulang. Di awal perulangan, lewati dengan `continue` kalau `$nama` sudah ada di array `$sudah`. Pakai `in_array` dengan perbandingan ketat.
```start
<?php

foreach ($semua as $nama) {
    jalankan($nama);
}
```
```solve
<?php

foreach ($semua as $nama) {
    if (in_array($nama, $sudah, true)) {
        continue;
    }
    jalankan($nama);
}
```
~ if ( in_array( $nama , $sudah , true ) ) :: Yang sudah dijalankan dikenali
~ continue; :: Putarannya dilewati
~ jalankan($nama); :: Sisanya tetap dijalankan
* Masukan ketiga `in_array` adalah `true`.
## pdo-uji | Menguji kode database | Setiap tes mulai dari keadaan bersih. | 8 | transactions,phpunit,sqlitedriver
Tes yang mengubah database saling mengganggu. Caranya: bungkus setiap tes dengan transaksi, lalu batalkan.
```php
<?php
declare(strict_types=1);

function kurangiStok(PDO $db, int $id, int $n): bool
{
    $q = $db->prepare("UPDATE menu SET stok = stok - ? WHERE id = ? AND stok >= ?");
    $q->execute([$n, $id, $n]);
    return $q->rowCount() === 1;
}

function tes(PDO $db, string $nama, callable $isi): void
{
    $db->beginTransaction();
    try {
        echo $isi($db) ? "LULUS" : "GAGAL", " $nama\n";
    } finally {
        $db->rollBack();
    }
}

$stok = fn() => (int) $db->query("SELECT stok FROM menu WHERE id = 6")->fetchColumn();

tes($db, "stok cukup dikurangi", fn($db) => kurangiStok($db, 6, 2) && $stok() === 4);
tes($db, "tepat habis masih boleh", fn($db) => kurangiStok($db, 6, 6) && $stok() === 0);
tes($db, "melebihi stok ditolak", fn($db) => !kurangiStok($db, 6, 7) && $stok() === 6);

echo "Stok asli: ", $stok(), "\n";
```
```out
LULUS stok cukup dikurangi
LULUS tepat habis masih boleh
LULUS melebihi stok ditolak
Stok asli: 6
```
Setelah semua tes, stoknya tetap 6.
### Dengan PHPUnit
```php
<?php

abstract class TesDatabase extends PHPUnit\Framework\TestCase
{
    protected PDO $db;

    protected function setUp(): void
    {
        $this->db = sambung(require __DIR__ . "/../.env.uji.php");
        $this->db->beginTransaction();
    }

    protected function tearDown(): void
    {
        $this->db->rollBack();
    }
}
```
`setUp` berjalan sebelum setiap tes, dan `tearDown` sesudahnya. Kelas tesmu cukup menurunkan `TesDatabase`.
> Pakai database **terpisah** untuk tes, misalnya `kedai_uji`. Salah pengaturan sekali saja bisa menghapus data asli.
### Kode yang memakai transaksi sendiri
`buatPesanan` sudah memulai transaksinya sendiri, dan PDO menolak transaksi bertumpuk. Untuk fungsi seperti itu, isi ulang tabelnya di `setUp`.
### SQLite sebagai pengganti?
```php
<?php

$uji = new PDO("sqlite::memory:");
$uji->exec("CREATE TABLE menu (id INTEGER PRIMARY KEY, nama TEXT)");
$uji->exec("INSERT INTO menu (nama) VALUES ('Kopi')");
echo $uji->query("SELECT nama FROM menu WHERE nama = 'kopi'")->fetchColumn() ?: "Tidak ditemukan", "\n";
```
```out
Tidak ditemukan
```
Sangat cepat, tetapi perilakunya berbeda. MySQL akan menemukan `Kopi` walaupun ditulis `kopi`. Tes yang lulus di SQLite belum tentu benar di MySQL, jadi uji dengan database yang sama.
?? pdo-uji-batal | isi | Tes yang tidak meninggalkan jejak | 25
Lengkapi supaya perubahan dari tes selalu dibatalkan, walaupun tesnya gagal.
```start
<?php

$db->beginTransaction();
try {
    ujiHapusMenu($db);
} ___ {
    $db->___();
}
```
```solve
<?php

$db->beginTransaction();
try {
    ujiHapusMenu($db);
} finally {
    $db->rollBack();
}
```
~ } finally { $db->rollBack( ); } :: Selalu dibatalkan
* Bloknya selalu dijalankan, berhasil atau tidak.
## pdo-tayang | Siap untuk server | Pengaturan, kecepatan, dan daftar periksa. | 8 | connections,mysqlclass,owaspdb
### Rahasia di server
Jangan mengunggah `.env.php` dari laptopmu. Buat yang baru di server, dengan sandi berbeda, di luar folder `public`:
```bash
chmod 600 .env.php
```
Pastikan `.gitignore` memuatnya. Kalau pernah terlanjur masuk Git, **ganti sandinya**. Menghapus berkasnya saja tidak cukup, karena riwayat Git masih menyimpannya.
### Zona waktu yang sama
PHP dan MySQL punya pengaturan waktu masing-masing. Samakan saat menyambung:
```php
<?php

$db->exec("SET time_zone = '+00:00'");
echo $db->query("SELECT @@session.time_zone")->fetchColumn(), "\n";
```
```out
+00:00
```
Simpan semuanya dalam UTC, lalu ubah ke WIB saat ditampilkan:
```php
<?php

$waktu = new DateTimeImmutable("2026-12-08 18:30:00", new DateTimeZone("UTC"));
echo $waktu->setTimezone(new DateTimeZone("Asia/Jakarta"))->format("d/m/Y H:i"), "\n";
```
```out
09/12/2026 01:30
```
### Database di server lain
Lalu lintasnya melewati jaringan, jadi harus dienkripsi. Isi `Pdo\Mysql::ATTR_SSL_CA` dengan letak sertifikat dari penyedianya.
### Sambungan yang bertahan
`PDO::ATTR_PERSISTENT => true` memakai ulang sambungan antarpermintaan. Kedengarannya cepat, tetapi pengaturan sesi dan tabel sementara bisa terbawa ke pengunjung lain. Untuk kebanyakan aplikasi, biarkan mati.
### Mengukur perintah
```php
<?php

function ukur(PDO $db, string $sql, array $nilai = []): array
{
    $mulai = hrtime(true);
    $q = $db->prepare($sql);
    $q->execute($nilai);
    $baris = $q->fetchAll();
    $ms = (hrtime(true) - $mulai) / 1_000_000;
    if ($ms > 200) error_log(sprintf("%.0f ms: %s", $ms, $sql));
    return $baris;
}

echo count(ukur($db, "SELECT id FROM menu WHERE harga > ?", [15000])), "\n";
```
```out
4
```
Yang lebih lama dari 200 milidetik masuk catatan. Bawa perintahnya ke `EXPLAIN`.
### Daftar periksa
1. Semua nilai lewat `prepare` dan `execute`.
2. Pengguna database bukan `root`, dan tidak punya hak `DROP`.
3. Pesan `PDOException` tidak tampil di layar.
4. Setiap halaman memeriksa siapa pemilik datanya.
5. Tidak ada `SELECT` yang dijalankan di dalam `foreach`.
6. Cadangan otomatis berjalan, dan pernah dicoba dikembalikan.
7. Migrasi dijalankan sebelum kode baru dipakai.
?? pdo-tayang-pengguna | perbaiki | Pengguna yang terlalu berkuasa | 20
Aplikasi ini masuk sebagai `root` dengan sandi di dalam kode. Ganti pengguna menjadi `"kedai_app"` dan ambil sandinya dengan `getenv("DB_SANDI")`.
```start
<?php

$atur = [
    "pengguna" => "root",
    "sandi" => "rahasia123",
];
```
```solve
<?php

$atur = [
    "pengguna" => "kedai_app",
    "sandi" => getenv("DB_SANDI"),
];
```
~ "pengguna" => "kedai_app" :: Pengguna khusus aplikasi
~ "sandi" => getenv( "DB_SANDI" ) :: Sandinya di luar kode
* `getenv` membaca dari pengaturan server.
