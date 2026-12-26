# Menyambung ke database
## pdo-apa | PDO dan persiapan | Jembatan antara PHP dan MySQL. | 8 | book,drivers,mysqli
PHP dan MySQL adalah dua program terpisah. PHP mengirim perintah SQL, MySQL menjalankannya, lalu hasilnya kembali sebagai array. **PDO** adalah alat bawaan PHP untuk melakukannya.
```text
browser  →  PHP  →  PDO  →  MySQL
         ←       ←       ←
```
### PDO atau mysqli?
: PDO :: Bisa untuk MySQL, PostgreSQL, SQLite, dan lainnya. Dipakai di materi ini dan di dalam Laravel.
: mysqli :: Khusus MySQL. Masih didukung.
: mysql_query :: Sudah **dihapus** sejak PHP 7. Tinggalkan tutorial yang memakainya.
### Yang harus sudah kamu kuasai
- PHP: array, fungsi, formulir, dan `try` dan `catch`.
- SQL: `SELECT`, `INSERT`, `UPDATE`, `DELETE`, dan `JOIN`.

Kalau belum, selesaikan kategori PHP dan Database lebih dulu.
### Memeriksa apakah PDO siap
```php
<?php

echo in_array("mysql", PDO::getAvailableDrivers(), true) ? "PDO MySQL siap" : "Belum aktif", "\n";
```
```out
PDO MySQL siap
```
Kalau belum aktif, buka `php.ini`, hapus titik koma di depan `extension=pdo_mysql`, lalu nyalakan ulang PHP. Di Ubuntu, pasang dengan `sudo apt install php-mysql`.
### Data latihan
Semua contoh memakai database `kedai` dari materi **Data latihan kedai** di kategori Database. Setiap materi dimulai dari data yang masih segar. Jalankan `kedai.sql`, lalu buat pengguna khusus:
```sql
CREATE USER 'kedai_app'@'localhost' IDENTIFIED BY 'sandi-kamu-sendiri';
GRANT SELECT, INSERT, UPDATE, DELETE ON kedai.* TO 'kedai_app'@'localhost';
```
### Susunan folder
```text
kedai/
├── .env.php          rahasia, tidak masuk Git
├── .gitignore        berisi .env.php
├── public/
│   └── index.php     dibuka pengunjung
└── src/
    ├── db.php        sambungan
    └── menu.php      semua SQL tentang menu
```
SQL dikumpulkan di `src`. Halaman hanya memanggil fungsinya. Kalau tabel berubah, kamu tahu harus mencari di mana.
! could not find driver | PDO tidak punya penghubung MySQL. | Ekstensi `pdo_mysql` belum aktif, atau PHP di terminal berbeda dari PHP di web. | Aktifkan ekstensinya. Lihat `php.ini` yang dipakai dengan `php --ini`.
?? pdo-apa-driver | tulis | Daftar penghubung | 15
Tampilkan daftar penghubung database yang tersedia dengan `print_r` dan `PDO::getAvailableDrivers()`.
```solve
<?php

print_r(PDO::getAvailableDrivers());
```
~ print_r( PDO::getAvailableDrivers( ) ) :: Daftarnya ditampilkan
* Metode milik kelas dipanggil dengan `::`.
## pdo-sambung | Menyambung ke MySQL | Alamat, sandi, dan pengaturan yang benar. | 10 | connections,construct,connect,attributes
Isi `.env.php`:
```php
<?php

return [
    "host" => "127.0.0.1",
    "nama" => "kedai",
    "pengguna" => "kedai_app",
    "sandi" => "sandi-kamu-sendiri",
];
```
Isi `src/db.php`:
```php
<?php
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
Lalu di halaman:
```php
<?php
declare(strict_types=1);

require __DIR__ . "/../src/db.php";

$db = sambung(require __DIR__ . "/../.env.php");
```
Mulai sekarang, `$db` selalu berarti sambungan ini.
### Arti setiap bagian
: mysql:host=…;dbname=… :: Alamat database, disebut **DSN**. Tanpa spasi.
: charset=utf8mb4 :: Supaya semua huruf dan emoji benar.
: ERRMODE_EXCEPTION :: Kesalahan SQL dilempar. Bawaan sejak PHP 8, tetapi ditulis supaya jelas.
: FETCH_ASSOC :: Setiap baris menjadi array dengan nama kolom.
: EMULATE_PREPARES => false :: MySQL sendiri yang menyiapkan perintahnya. Perintah dan nilai benar-benar terpisah.

`PDO::connect` ada sejak PHP 8.4. Di versi lebih lama, tulis `new PDO(…)` dengan isi yang sama.
### Mencoba
```php
<?php

echo $db->query("SELECT COUNT(*) FROM menu")->fetchColumn(), " menu\n";
echo $db::class, "\n";
```
```out
8 menu
Pdo\Mysql
```
`PDO::connect` memberi objek `Pdo\Mysql`, versi khusus MySQL dari PDO.
### localhost atau 127.0.0.1?
Di Linux dan macOS, `localhost` memakai berkas penghubung, bukan jaringan. Kalau yang satu gagal, coba yang lain.
### Kalau gagal menyambung
```banding php
<?php
try {
    $db = sambung($atur);
} catch (PDOException $e) {
    die($e->getMessage());
}
---
<?php
try {
    $db = sambung($atur);
} catch (PDOException $e) {
    error_log($e->getMessage());
    http_response_code(503);
    exit("Maaf, layanan sedang terganggu.");
}
---
Pesan aslinya bisa memuat nama pengguna dan alamat server. Catat untukmu, jangan tampilkan ke pengunjung.
```
### Satu sambungan saja
Panggil `sambung` sekali per permintaan, lalu kirim `$db` ke fungsi yang membutuhkannya. Menyambung lagi di setiap fungsi membuang waktu. Sambungan ditutup sendiri saat halaman selesai.
! SQLSTATE[HY000] [2002] Connection refused | MySQL tidak menjawab. | Layanannya mati, atau pintunya bukan 3306. | Nyalakan MySQL, atau tambahkan `port=3307` di DSN.
! SQLSTATE[HY000] [1045] Access denied for user | Nama atau sandinya salah. | `.env.php` tidak cocok dengan pengguna di MySQL. | Coba masuk dengan `mysql -u kedai_app -p`.
! SQLSTATE[HY000] [1049] Unknown database 'kedai' | Databasenya belum ada. | `kedai.sql` belum dijalankan. | Jalankan, lalu periksa dengan `SHOW DATABASES`.
?? pdo-sambung-atur | isi | Pengaturan sambungan | 25
Lengkapi supaya kesalahan dilempar sebagai exception dan setiap baris menjadi array dengan nama kolom.
```start
<?php

$pilihan = [
    PDO::ATTR_ERRMODE => PDO::___,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::___,
    PDO::ATTR_EMULATE_PREPARES => false,
];
```
```solve
<?php

$pilihan = [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
];
```
~ PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION :: Kesalahan dilempar
~ PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC :: Hasil memakai nama kolom
* Yang satu diawali `ERRMODE_`, yang lain `FETCH_`.
?? pdo-sambung-bocor | perbaiki | Pesan yang membocorkan | 25
Catat pesannya dengan `error_log`, lalu hentikan dengan `exit("Layanan terganggu.")`.
```start
<?php

try {
    $db = sambung($atur);
} catch (PDOException $e) {
    exit($e->getMessage());
}
```
```solve
<?php

try {
    $db = sambung($atur);
} catch (PDOException $e) {
    error_log($e->getMessage());
    exit("Layanan terganggu.");
}
```
~ error_log( $e->getMessage( ) ) :: Rinciannya masuk catatan
~ exit( "Layanan terganggu." ) :: Pengunjung mendapat pesan aman
* `error_log` menulis ke catatan server, bukan ke layar.
## pdo-ambil | Mengambil data | fetch, fetchAll, fetchColumn, dan bentuk lainnya. | 9 | query,fetch,fetchall,fetchmodes
### Semua baris
```php
<?php

$menu = $db->query("SELECT nama, harga FROM menu WHERE kategori_id = 2")->fetchAll();
print_r($menu);
```
```out
Array
(
    [0] => Array
        (
            [nama] => Nasi goreng
            [harga] => 25000
        )

    [1] => Array
        (
            [nama] => Mi ayam
            [harga] => 20000
        )

)
```
: query(…) :: Menjalankan perintah yang **tidak** memuat nilai dari luar.
: fetchAll() :: Semua baris sebagai array di dalam array.
### Satu per satu
```php
<?php

foreach ($db->query("SELECT nama, harga FROM menu ORDER BY harga, id LIMIT 3") as $m) {
    echo "{$m['nama']}: Rp", number_format($m["harga"], 0, ",", "."), "\n";
}
```
```out
Teh melati: Rp10.000
Es jeruk: Rp12.000
Pisang goreng: Rp12.000
```
### Satu baris
```php
<?php

$ada = $db->query("SELECT nama FROM menu WHERE id = 1")->fetch();
$tidak = $db->query("SELECT nama FROM menu WHERE id = 99")->fetch();
var_dump($ada, $tidak);
```
```out
array(1) {
  ["nama"]=>
  string(9) "Kopi susu"
}
bool(false)
```
Kalau tidak ditemukan, hasilnya `false`, bukan array kosong. Selalu periksa sebelum memakai `$ada["nama"]`.
### Satu nilai
```php
<?php

var_dump($db->query("SELECT COUNT(*) FROM pelanggan")->fetchColumn());
var_dump($db->query("SELECT AVG(harga) FROM menu")->fetchColumn());
```
```out
int(5)
string(10) "17500.0000"
```
Angka dari kolom angka tetap menjadi `int`. Hasil `DECIMAL`, termasuk `AVG` dan `SUM`, menjadi teks supaya nilainya tidak meleset.
### Bentuk lain yang berguna
```php
<?php

$nama = $db->query("SELECT nama FROM kategori ORDER BY id")->fetchAll(PDO::FETCH_COLUMN);
echo implode(", ", $nama), "\n";

$pilihan = $db->query("SELECT id, nama FROM kategori ORDER BY id")->fetchAll(PDO::FETCH_KEY_PAIR);
print_r($pilihan);
```
```out
Minuman, Makanan, Camilan, Paket
Array
(
    [1] => Minuman
    [2] => Makanan
    [3] => Camilan
    [4] => Paket
)
```
: FETCH_COLUMN :: Satu kolom menjadi daftar biasa.
: FETCH_KEY_PAIR :: Kolom pertama menjadi kunci, kolom kedua menjadi isi. Cocok untuk `<select>`.
```php
<?php

$kelompok = $db->query("SELECT kategori_id, nama FROM menu ORDER BY kategori_id, id")
    ->fetchAll(PDO::FETCH_GROUP | PDO::FETCH_COLUMN);

foreach ($kelompok as $id => $isi) echo $id, ": ", implode(", ", $isi), "\n";
```
```out
1: Kopi susu, Teh melati, Es jeruk, Matcha latte
2: Nasi goreng, Mi ayam
3: Roti bakar, Pisang goreng
```
: FETCH_GROUP :: Mengelompokkan menurut kolom pertama.
! Trying to access array offset on false | Barisnya tidak ditemukan. | `fetch()` menghasilkan `false`. | Periksa dulu: `if ($menu === false)`.
?? pdo-ambil-hitung | tulis | Jumlah pesanan | 20
Isi `$banyak` dengan jumlah baris tabel `pesanan`. Pakai `query`, `COUNT(*)`, dan `fetchColumn`.
```solve
<?php

$banyak = $db->query("SELECT COUNT(*) FROM pesanan")->fetchColumn();
```
~ $banyak = $db->query( "SELECT COUNT(*) FROM pesanan" ) :: Barisnya dihitung
~ ->fetchColumn( ) :: Hanya nilainya yang diambil
* Hasilnya satu angka, bukan satu baris.
?? pdo-ambil-pilihan | isi | Isi untuk select | 20
Lengkapi supaya hasilnya berbentuk `[1 => "Sabrina", 2 => "Raihan", …]`.
```start
<?php

$pelanggan = $db->query("SELECT id, nama FROM pelanggan")->___(PDO::___);
```
```solve
<?php

$pelanggan = $db->query("SELECT id, nama FROM pelanggan")->fetchAll(PDO::FETCH_KEY_PAIR);
```
~ ->fetchAll( PDO::FETCH_KEY_PAIR ) :: Kolom pertama menjadi kunci
* Namanya berarti “pasangan kunci”.
## pdo-prepare | Prepared statement | Nilai dari pengguna yang tidak pernah menjadi perintah. | 10 | prepared,prepare,execute,owaspsqli
Pengguna mencari menu. Cara yang salah menempelkan isiannya ke dalam SQL:
```php
<?php

$isian = "' OR '1'='1";
$sql = "SELECT nama FROM menu WHERE nama = '$isian'";
echo $sql, "\n";
echo count($db->query($sql)->fetchAll()), " baris bocor\n";
```
```out
SELECT nama FROM menu WHERE nama = '' OR '1'='1'
8 baris bocor
```
Isian itu menutup kutipnya sendiri lalu menambah syarat yang selalu benar. Seluruh tabel tampil. Ini **SQL injection**.
### Cara yang benar
```php
<?php

$isian = "' OR '1'='1";

$q = $db->prepare("SELECT nama FROM menu WHERE nama = ?");
$q->execute([$isian]);
echo count($q->fetchAll()), " baris\n";

$q->execute(["Kopi susu"]);
echo count($q->fetchAll()), " baris\n";
```
```out
0 baris
1 baris
```
1. `prepare` mengirim bentuk perintahnya. `?` adalah tempat kosong.
2. `execute` mengirim nilainya, dengan urutan yang sama.
3. MySQL memperlakukan nilai itu sebagai data, apa pun isinya.

Jangan memberi kutip di sekitar `?`. Statement yang sama bisa dijalankan berkali-kali.
### Tempat kosong bernama
Kalau nilainya banyak, nama lebih jelas daripada urutan:
```php
<?php

$q = $db->prepare("SELECT nama, harga FROM menu WHERE harga BETWEEN :min AND :max AND stok > :stok ORDER BY harga");
$q->execute(["min" => 12000, "max" => 20000, "stok" => 0]);

foreach ($q as $m) echo "{$m['nama']} {$m['harga']}\n";
```
```out
Pisang goreng 12000
Roti bakar 15000
Kopi susu 18000
Mi ayam 20000
```
Setiap nama hanya boleh dipakai **sekali** di satu perintah kalau `EMULATE_PREPARES` dimatikan. Jangan mencampur `?` dengan `:nama`.
### Hanya untuk nilai
`?` tidak bisa menggantikan nama tabel, nama kolom, atau `ASC` dan `DESC`. Cocokkan pilihan pengguna dengan daftar milikmu. Caranya ada di materi pencarian.
### query atau prepare?
: query :: Perintahnya tetap, tanpa variabel sama sekali.
: prepare :: Ada variabel, dari mana pun asalnya. Termasuk dari database sendiri.

> `addslashes` dan `$db->quote()` bukan pengganti prepared statement.
! SQLSTATE[HY093]: Invalid parameter number | Jumlah nilai tidak sama dengan tempat kosong. | Ada `?` yang terlewat, atau nama yang salah ketik. | Hitung keduanya, dan samakan namanya.
?? pdo-prepare-aman | perbaiki | Menutup celah | 30
Ubah menjadi `prepare` dan `execute` dengan satu `?`. Pertahankan nama `$q`.
```start
<?php

$q = $db->query("SELECT * FROM pelanggan WHERE email = '$email'");
```
```solve
<?php

$q = $db->prepare("SELECT * FROM pelanggan WHERE email = ?");
$q->execute([$email]);
```
~ $q = $db->prepare( "SELECT * FROM pelanggan WHERE email = ?" ); :: Perintah disiapkan dengan ?
~ $q->execute( [ $email ] ); :: Nilainya dikirim terpisah
!~ '$email' :: Nilai tidak lagi ditempel di dalam SQL
* Tidak ada kutip di sekitar `?`.
?? pdo-prepare-nama | isi | Tempat kosong bernama | 20
Lengkapi supaya kedua nilainya terkirim.
```start
<?php

$q = $db->prepare("SELECT nama FROM menu WHERE harga >= :min AND stok >= :stok");
$q->execute(["___" => 15000, "___" => 5]);
```
```solve
<?php

$q = $db->prepare("SELECT nama FROM menu WHERE harga >= :min AND stok >= :stok");
$q->execute(["min" => 15000, "stok" => 5]);
```
~ execute( [ "min" => 15000 , "stok" => 5 ] ) :: Kuncinya sama dengan nama di perintah
* Titik dua boleh tidak ditulis di array.
## pdo-parameter | Parameter yang rumit | LIKE, IN, LIMIT, NULL, dan jenis nilai. | 9 | bindvalue,bindparam,prepared
### LIKE
Tanda `%` menjadi bagian dari **nilainya**, bukan perintahnya.
```php
<?php

$cari = "goreng";
$q = $db->prepare("SELECT nama FROM menu WHERE nama LIKE ?");
$q->execute(["%$cari%"]);
print_r($q->fetchAll(PDO::FETCH_COLUMN));
```
```out
Array
(
    [0] => Nasi goreng
    [1] => Pisang goreng
)
```
Kalau pengguna mengetik `%`, semua baris cocok. Untuk mencari tanda itu apa adanya, bungkus dengan `addcslashes($cari, "%_\\")`.
### IN dengan jumlah yang berubah
Satu `?` untuk satu nilai, jadi buat tandanya sesuai jumlah:
```php
<?php

function menuMenurutId(PDO $db, array $ids): array
{
    if (!$ids) return [];

    $tanda = implode(", ", array_fill(0, count($ids), "?"));
    $q = $db->prepare("SELECT nama FROM menu WHERE id IN ($tanda) ORDER BY id");
    $q->execute(array_values($ids));
    return $q->fetchAll(PDO::FETCH_COLUMN);
}

echo implode(", ", menuMenurutId($db, [2, 5, 7])), "\n";
echo count(menuMenurutId($db, [])), "\n";
```
```out
Teh melati, Mi ayam, Pisang goreng
0
```
`IN ()` kosong tidak sah, jadi daftar kosong ditangani lebih dulu. Yang masuk ke SQL hanya tanda `?` buatanmu, bukan isi `$ids`.
### LIMIT dan OFFSET
```php
<?php

$q = $db->prepare("SELECT nama FROM menu ORDER BY id LIMIT :banyak OFFSET :lewati");
$q->bindValue("banyak", 2, PDO::PARAM_INT);
$q->bindValue("lewati", 4, PDO::PARAM_INT);
$q->execute();
print_r($q->fetchAll(PDO::FETCH_COLUMN));
```
```out
Array
(
    [0] => Mi ayam
    [1] => Roti bakar
)
```
`execute([...])` mengirim semuanya sebagai teks. Kalau `EMULATE_PREPARES` menyala, `LIMIT` menolaknya. `bindValue` dengan `PARAM_INT` aman di semua pengaturan.
### bindValue atau bindParam?
: bindValue :: Menyalin nilainya saat itu juga. Pakai ini.
: bindParam :: Mengikat variabelnya. Nilainya baru dibaca saat `execute`, sehingga mudah mengejutkan di dalam perulangan.
### NULL
```php
<?php

$q = $db->prepare("SELECT nama FROM pelanggan WHERE kota = ?");
$q->execute([null]);
echo count($q->fetchAll()), "\n";

$q = $db->prepare("SELECT nama FROM pelanggan WHERE kota <=> ?");
$q->execute([null]);
echo count($q->fetchAll()), "\n";
```
```out
0
1
```
`= NULL` tidak pernah benar. `<=>` milik MySQL menganggap dua `NULL` sama. Saat **menyimpan**, kirim `null` seperti biasa.
### true dan false
`execute([false])` mengirim teks kosong, yang ditolak kolom angka. Ubah lebih dulu: `(int) $aktif`.
! Incorrect integer value: '' for column 'aktif' | Teks kosong masuk ke kolom angka. | `false` atau isian formulir yang kosong. | Ubah dengan `(int)`, atau kirim `null` kalau memang tidak ada.
?? pdo-parameter-like | perbaiki | Pencarian yang tidak menemukan | 25
Tanda `%` salah tempat. Pindahkan ke nilainya supaya mencari di mana saja.
```start
<?php

$q = $db->prepare("SELECT nama FROM menu WHERE nama LIKE '%?%'");
$q->execute([$cari]);
```
```solve
<?php

$q = $db->prepare("SELECT nama FROM menu WHERE nama LIKE ?");
$q->execute(["%$cari%"]);
```
~ WHERE nama LIKE ?" ) :: Tempat kosong tanpa kutip
~ execute( [ "%$cari%" ] ) :: Tanda persen ada di nilainya
* `?` di dalam kutip hanyalah tanda tanya biasa.
?? pdo-parameter-in | tulis | Membuat tanda tanya | 25
Isi `$tanda` dengan tanda `?` sebanyak isi `$ids`, dipisah `", "`. Pakai `implode` dan `array_fill`.
```solve
<?php

$tanda = implode(", ", array_fill(0, count($ids), "?"));
```
~ $tanda = implode( ", " , array_fill( 0 , count( $ids ) , "?" ) ); :: Satu tanda untuk satu nilai
* `array_fill` butuh awal, jumlah, dan isi.
