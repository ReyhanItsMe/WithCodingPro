# Mengelola data
## pdo-tambah | Menambah data | INSERT dan mengambil id barunya. | 8 | lastinsertid,execute,exec
```php
<?php

function tambahMenu(PDO $db, int $kategori, string $nama, int $harga, int $stok = 0): int
{
    $q = $db->prepare("INSERT INTO menu (kategori_id, nama, harga, stok) VALUES (?, ?, ?, ?)");
    $q->execute([$kategori, $nama, $harga, $stok]);
    return (int) $db->lastInsertId();
}

$id = tambahMenu($db, 3, "Donat", 8000, 10);
echo "Menu nomor $id\n";
```
```out
Menu nomor 9
```
`lastInsertId()` memberi nomor yang baru dibuat oleh sambungan ini. Hasilnya teks, jadi diubah ke `int`. Ambil **segera** setelah `INSERT`.
### Dari formulir
```php
<?php
declare(strict_types=1);

function periksaMenu(array $isian): array
{
    $galat = [];
    $nama = is_string($isian["nama"] ?? null) ? trim($isian["nama"]) : "";
    $harga = filter_var($isian["harga"] ?? "", FILTER_VALIDATE_INT, ["options" => ["min_range" => 0, "max_range" => 10_000_000]]);

    if ($nama === "" || mb_strlen($nama) > 100) $galat["nama"] = "Nama wajib diisi, paling panjang 100 huruf.";
    if ($harga === false) $galat["harga"] = "Harga berupa angka 0 atau lebih.";

    return [["nama" => $nama, "harga" => $harga], $galat];
}

[$data, $galat] = periksaMenu(["nama" => " Bakpao ", "harga" => "9000"]);
if (!$galat) echo "Tersimpan sebagai nomor ", tambahMenu($db, 3, $data["nama"], $data["harga"]), "\n";

[, $galat] = periksaMenu(["nama" => "", "harga" => "gratis"]);
print_r($galat);
```
```out
Tersimpan sebagai nomor 10
Array
(
    [nama] => Nama wajib diisi, paling panjang 100 huruf.
    [harga] => Harga berupa angka 0 atau lebih.
)
```
Batas panjang di program sama dengan batas kolom di database. Pengguna mendapat pesan jelas, dan database tetap menjadi penjaga terakhir.
### Banyak baris sekaligus
```php
<?php

$baru = [["Risol", 5000], ["Lumpia", 6000], ["Cireng", 4000]];

$tanda = implode(", ", array_fill(0, count($baru), "(3, ?, ?)"));
$q = $db->prepare("INSERT INTO menu (kategori_id, nama, harga) VALUES $tanda");
$q->execute(array_merge(...$baru));
echo $q->rowCount(), " menu ditambahkan\n";
```
```out
3 menu ditambahkan
```
Satu perintah berisi banyak baris jauh lebih cepat daripada satu perintah per baris. Batasi sekitar 500 baris setiap kali.
### Tambah, atau ubah kalau ada
```php
<?php

$q = $db->prepare(
    "INSERT INTO menu (kategori_id, nama, harga, stok) VALUES (?, ?, ?, ?) AS baru
     ON DUPLICATE KEY UPDATE harga = baru.harga, stok = menu.stok + baru.stok"
);
$q->execute([1, "Teh melati", 11000, 5]);
echo $q->rowCount(), "\n";
print_r($db->query("SELECT harga, stok FROM menu WHERE nama = 'Teh melati'")->fetch());
```
```out
2
Array
(
    [harga] => 11000
    [stok] => 40
)
```
`rowCount()` bernilai 1 kalau ditambah, 2 kalau diubah, dan 0 kalau isinya sudah sama. MariaDB belum mengenal `AS baru`. Di sana, tulis `VALUES(harga)` sebagai ganti `baru.harga`.
?? pdo-tambah-pelanggan | tulis | Pelanggan baru | 30
Tambahkan ke `pelanggan` kolom `nama` dan `kota` dari `$nama` dan `$kota`. Simpan statement di `$q`, lalu simpan nomor barunya sebagai `int` di `$id`.
```solve
<?php

$q = $db->prepare("INSERT INTO pelanggan (nama, kota) VALUES (?, ?)");
$q->execute([$nama, $kota]);
$id = (int) $db->lastInsertId();
```
~ $db->prepare( "INSERT INTO pelanggan (nama, kota) VALUES (?, ?)" ) :: Perintahnya memakai dua tempat kosong
~ $q->execute( [ $nama , $kota ] ); :: Nilainya sesuai urutan
~ $id = (int) $db->lastInsertId( ); :: Nomor baru disimpan
* Nomor barunya diminta dari `$db`, bukan dari `$q`.
## pdo-ubah | Mengubah dan menghapus | UPDATE, DELETE, dan rowCount. | 8 | rowcount,execute
```php
<?php

function ubahHarga(PDO $db, int $id, int $harga): bool
{
    $q = $db->prepare("UPDATE menu SET harga = ? WHERE id = ?");
    $q->execute([$harga, $id]);
    return $q->rowCount() === 1;
}

var_dump(ubahHarga($db, 1, 19000));
var_dump(ubahHarga($db, 1, 19000));
var_dump(ubahHarga($db, 99, 5000));
```
```out
bool(true)
bool(false)
bool(false)
```
Yang kedua `false`, padahal menunya ada. MySQL menghitung baris yang **berubah**, dan harganya memang sudah 19.000.
### Menghitung yang ditemukan
Kalau ingin tahu apakah barisnya ada, tambahkan pengaturan ini saat menyambung:
```php
<?php

$pilihan = [Pdo\Mysql::ATTR_FOUND_ROWS => true];
```
Di PHP sebelum 8.4 namanya `PDO::MYSQL_ATTR_FOUND_ROWS`. Setelah itu, `rowCount()` menghitung baris yang cocok, walaupun isinya tidak berubah.
### Menghapus
```php
<?php

function hapusMenu(PDO $db, int $id): bool
{
    $q = $db->prepare("DELETE FROM menu WHERE id = ?");
    $q->execute([$id]);
    return $q->rowCount() === 1;
}

var_dump(hapusMenu($db, 8), hapusMenu($db, 8));
```
```out
bool(true)
bool(false)
```
### Mengubah kolom yang dikirim saja
Kadang pengguna hanya mengubah sebagian isian. Nama kolomnya harus dari daftar milikmu:
```php
<?php

function ubahMenu(PDO $db, int $id, array $isi): void
{
    $isi = array_intersect_key($isi, array_flip(["nama", "harga", "stok"]));
    if (!$isi) return;

    $kolom = implode(", ", array_map(fn($k) => "$k = :$k", array_keys($isi)));
    $db->prepare("UPDATE menu SET $kolom WHERE id = :id")->execute([...$isi, "id" => $id]);
}

ubahMenu($db, 2, ["harga" => 12000, "stok" => 40, "kategori_id" => 9]);
print_r($db->query("SELECT kategori_id, harga, stok FROM menu WHERE id = 2")->fetch());
```
```out
Array
(
    [kategori_id] => 1
    [harga] => 12000
    [stok] => 40
)
```
`kategori_id` tidak ada di daftar, jadi diabaikan. Tanpa penyaringan ini, pengguna bisa mengubah kolom apa saja, termasuk hak aksesnya sendiri.
### Hapus lewat POST
```banding php
<a href="/hapus.php?id=<?= $m["id"] ?>">Hapus</a>
---
<form method="post" action="/hapus.php">
  <input type="hidden" name="csrf" value="<?= $_SESSION["csrf"] ?>">
  <input type="hidden" name="id" value="<?= $m["id"] ?>">
  <button>Hapus</button>
</form>
---
Tautan bisa dibuka oleh mesin pencari, pemindai, atau browser yang memuat halaman lebih awal. Semua datamu bisa terhapus tanpa ada yang mengeklik.
```
?? pdo-ubah-hapus | tulis | Fungsi hapus | 35
Tulis fungsi `hapusPesanan(PDO $db, int $id): bool` untuk tabel `pesanan`. Simpan statement di `$q`, lalu kembalikan apakah tepat satu baris terhapus.
```solve
<?php

function hapusPesanan(PDO $db, int $id): bool
{
    $q = $db->prepare("DELETE FROM pesanan WHERE id = ?");
    $q->execute([$id]);
    return $q->rowCount() === 1;
}
```
~ function hapusPesanan( PDO $db , int $id ) : bool :: Bentuk fungsinya benar
~ prepare( "DELETE FROM pesanan WHERE id = ?" ) :: Hanya satu pesanan yang dihapus
~ return $q->rowCount( ) === 1; :: Hasilnya benar atau salah
* `rowCount()` memberi jumlah baris yang terkena.
?? pdo-ubah-stok | perbaiki | Stok yang saling menimpa | 30
Dua kasir bisa membaca stok yang sama lalu saling menimpa. Ganti ketiga barisnya dengan satu `UPDATE` yang mengurangi langsung di database: `stok = stok - ?` dengan syarat `id = ? AND stok >= ?`. Kirim `[$n, $id, $n]`.
```start
<?php

$stok = stokMenu($db, $id);
$q = $db->prepare("UPDATE menu SET stok = ? WHERE id = ?");
$q->execute([$stok - $n, $id]);
```
```solve
<?php

$q = $db->prepare("UPDATE menu SET stok = stok - ? WHERE id = ? AND stok >= ?");
$q->execute([$n, $id, $n]);
```
~ SET stok = stok - ? WHERE id = ? AND stok >= ?" ) :: Dihitung dan diperiksa di database
~ execute( [ $n , $id , $n ] ) :: Nilainya sesuai urutan
!~ stokMenu( :: Stok tidak dibaca lebih dulu
* Periksa `rowCount()` setelahnya untuk mengetahui apakah stoknya cukup.
## pdo-galat | Menangani kesalahan SQL | PDOException, kode, dan pesan untuk pengguna. | 9 | errorhandling,pdoexception,errref
```php
<?php

try {
    $db->prepare("INSERT INTO menu (kategori_id, nama, harga) VALUES (?, ?, ?)")->execute([1, "Kopi susu", 20000]);
} catch (PDOException $e) {
    echo $e->getMessage(), "\n";
    print_r($e->errorInfo);
}
```
```out
SQLSTATE[23000]: Integrity constraint violation: 1062 Duplicate entry 'Kopi susu' for key 'menu.nama'
Array
(
    [0] => 23000
    [1] => 1062
    [2] => Duplicate entry 'Kopi susu' for key 'menu.nama'
)
```
: errorInfo[0] :: Kode umum. `23000` berarti melanggar aturan.
: errorInfo[1] :: Kode MySQL yang tepat. Inilah yang diperiksa.
: errorInfo[2] :: Pesannya.
### Kode yang sering ditemui
: 1062 :: Nilainya sudah ada (`UNIQUE`).
: 1451 :: Masih dipakai tabel lain, tidak bisa dihapus.
: 1452 :: Yang ditunjuk tidak ada.
: 3819 :: Melanggar `CHECK`.
: 1406 :: Teks terlalu panjang.
: 1213 :: Deadlock. Coba lagi.
### Ubah yang kamu kenal, teruskan sisanya
```php
<?php

final class SudahAda extends RuntimeException {}

function tambahKategori(PDO $db, string $nama): int
{
    try {
        $db->prepare("INSERT INTO kategori (nama) VALUES (?)")->execute([$nama]);
        return (int) $db->lastInsertId();
    } catch (PDOException $e) {
        if (($e->errorInfo[1] ?? null) === 1062) {
            throw new SudahAda("Kategori $nama sudah ada.", previous: $e);
        }
        throw $e;
    }
}

try {
    tambahKategori($db, "Minuman");
} catch (SudahAda $e) {
    echo $e->getMessage(), "\n";
}
```
```out
Kategori Minuman sudah ada.
```
Halaman tidak perlu tahu kode MySQL. Kesalahan yang tidak dikenal tetap dilempar, lalu ditangani penjaga paling luar.
### Jangan memeriksa dulu, lalu menyimpan
```banding php
<?php
if (!emailAda($db, $email)) {
    tambahPelanggan($db, $nama, $email);
}
---
<?php
try {
    tambahPelanggan($db, $nama, $email);
} catch (SudahAda) {
    $galat["email"] = "Email sudah terdaftar.";
}
---
Dua orang bisa lolos pemeriksaan pada saat yang sama. Biarkan `UNIQUE` yang memutuskan, lalu tangani penolakannya.
```
?? pdo-galat-ganda | isi | Mengenali data ganda | 30
Lengkapi supaya hanya kesalahan data ganda yang diubah menjadi pesan, dan yang lain tetap diteruskan.
```start
<?php

try {
    $q->execute([$email]);
} catch (PDOException $e) {
    if (($e->errorInfo[1] ?? null) !== ___) {
        ___ $e;
    }
    $galat["email"] = "Email sudah terdaftar.";
}
```
```solve
<?php

try {
    $q->execute([$email]);
} catch (PDOException $e) {
    if (($e->errorInfo[1] ?? null) !== 1062) {
        throw $e;
    }
    $galat["email"] = "Email sudah terdaftar.";
}
```
~ !== 1062 ) :: Kode data ganda diperiksa
~ throw $e; :: Kesalahan lain diteruskan
* Kodenya empat angka, diawali 10.
## pdo-transaksi | Transaksi | Beberapa perintah yang tidak boleh setengah jadi. | 10 | transactions,begintransaction,rollback
Menyimpan pesanan berarti menulis ke tiga tabel. Kalau yang ketiga gagal, dua yang pertama harus batal.
```php
<?php

function dalamTransaksi(PDO $db, callable $kerja): mixed
{
    $db->beginTransaction();
    try {
        $hasil = $kerja($db);
        $db->commit();
        return $hasil;
    } catch (Throwable $e) {
        if ($db->inTransaction()) $db->rollBack();
        throw $e;
    }
}
```
Fungsi ini memastikan transaksinya selalu ditutup. Tulis sekali di `src/db.php`, lalu pakai di mana-mana.
### Menyimpan pesanan
```php
<?php

final class StokKurang extends RuntimeException {}

/** @param array<int, int> $keranjang id menu => jumlah */
function buatPesanan(PDO $db, ?int $pelanggan, array $keranjang): int
{
    if (!$keranjang) throw new InvalidArgumentException("Keranjang kosong");

    return dalamTransaksi($db, function (PDO $db) use ($pelanggan, $keranjang): int {
        $db->prepare("INSERT INTO pesanan (pelanggan_id) VALUES (?)")->execute([$pelanggan]);
        $id = (int) $db->lastInsertId();

        $kurangi = $db->prepare("UPDATE menu SET stok = stok - ? WHERE id = ? AND stok >= ?");
        $simpan = $db->prepare(
            "INSERT INTO pesanan_item (pesanan_id, menu_id, jumlah, harga_satuan)
             SELECT ?, id, ?, harga FROM menu WHERE id = ?"
        );

        ksort($keranjang);
        foreach ($keranjang as $menu => $jumlah) {
            if ($jumlah < 1) throw new InvalidArgumentException("Jumlah minimal 1");
            $kurangi->execute([$jumlah, $menu, $jumlah]);
            if ($kurangi->rowCount() !== 1) throw new StokKurang("Stok menu $menu tidak cukup");
            $simpan->execute([$id, $jumlah, $menu]);
        }
        return $id;
    });
}

$stok = fn(int $id) => $db->query("SELECT stok FROM menu WHERE id = $id")->fetchColumn();

echo "Pesanan ", buatPesanan($db, 1, [1 => 2, 6 => 1]), ", sisa roti ", $stok(6), "\n";

try {
    buatPesanan($db, 2, [1 => 1, 3 => 1]);
} catch (StokKurang $e) {
    echo $e->getMessage(), ", sisa kopi ", $stok(1), "\n";
}
echo $db->query("SELECT COUNT(*) FROM pesanan")->fetchColumn(), " pesanan\n";
```
```out
Pesanan 9, sisa roti 5
Stok menu 3 tidak cukup, sisa kopi 18
9 pesanan
```
1. Pesanan pertama berhasil. Kopi berkurang 2 dan roti berkurang 1.
2. Pesanan kedua sempat mengurangi kopi, tetapi es jeruk habis. Semuanya dibatalkan, dan stok kopi tetap 18.
3. Harga diambil dari database, **bukan** dari browser.
4. `ksort` membuat semua orang mengunci menu dengan urutan sama, sehingga deadlock jarang terjadi.
5. Statement disiapkan sekali, lalu dijalankan berulang di dalam `foreach`.
### Yang jangan dilakukan di dalam transaksi
- Mengirim email atau memanggil API. Keduanya lambat dan tidak bisa dibatalkan.
- Menjalankan `CREATE` atau `ALTER`. MySQL langsung menyimpan semuanya.
- Memulai transaksi lagi di dalamnya. PDO akan menolak.
### Mencoba lagi saat deadlock
```php
<?php

function cobaUlang(callable $kerja, int $kali = 3): mixed
{
    for ($i = 1; ; $i++) {
        try {
            return $kerja();
        } catch (PDOException $e) {
            if ($i >= $kali || !in_array($e->errorInfo[1] ?? 0, [1205, 1213], true)) throw $e;
            usleep(random_int(20, 80) * 1000 * $i);
        }
    }
}

echo "Pesanan ", cobaUlang(fn() => buatPesanan($db, 2, [2 => 1])), "\n";
```
```out
Pesanan 11
```
Bungkus seluruh transaksinya, bukan satu perintah di dalamnya. Nomor yang terlewat berasal dari pesanan yang dibatalkan. MySQL tidak memakai ulang nomor itu.
! There is already an active transaction | Transaksi dimulai dua kali. | Fungsi di dalam juga memanggil `beginTransaction`. | Mulai di satu tempat paling luar saja.
?? pdo-transaksi-batal | perbaiki | Transaksi yang menggantung | 30
Kalau penyimpanan gagal, transaksinya tidak ditutup. Batalkan di dalam `catch` sebelum kesalahannya dilempar lagi.
```start
<?php

$db->beginTransaction();
try {
    simpanFaktur($db);
    $db->commit();
} catch (Throwable $e) {
    throw $e;
}
```
```solve
<?php

$db->beginTransaction();
try {
    simpanFaktur($db);
    $db->commit();
} catch (Throwable $e) {
    $db->rollBack();
    throw $e;
}
```
~ $db->rollBack( ); throw $e; :: Dibatalkan, lalu diteruskan
* Lawan dari `commit` adalah `rollBack`.
?? pdo-transaksi-harga | perbaiki | Harga dari browser | 30
Pengguna bisa mengirim harga Rp1. Ambil harganya dari tabel `menu` menurut `$menuId` dengan `prepare`, `execute`, dan `fetchColumn`. Simpan statement di `$q`.
```start
<?php

$harga = (int) $_POST["harga"];
```
```solve
<?php

$q = $db->prepare("SELECT harga FROM menu WHERE id = ?");
$q->execute([$menuId]);
$harga = $q->fetchColumn();
```
~ prepare( "SELECT harga FROM menu WHERE id = ?" ) :: Harga dibaca dari database
~ $q->execute( [ $menuId ] ); :: Menunya dikirim sebagai nilai
~ $harga = $q->fetchColumn( ); :: Nilainya diambil
!~ $_POST["harga"] :: Harga dari browser tidak dipakai
* Yang boleh dikirim pengguna hanya nomor menu dan jumlahnya.
## pdo-kelas | Mengumpulkan SQL di kelas | Repository, objek, dan jenis yang jelas. | 10 | fetchall,fetchmodes,classes
Semakin besar aplikasi, semakin banyak fungsi yang menerima `$db`. Kumpulkan yang berurusan dengan satu tabel di satu kelas, biasa disebut **repository**.
```php
<?php
declare(strict_types=1);

final readonly class Menu
{
    public function __construct(
        public int $id,
        public string $nama,
        public int $harga,
        public int $stok,
    ) {
    }

    public function habis(): bool
    {
        return $this->stok === 0;
    }
}

final readonly class MenuRepository
{
    private const string KOLOM = "id, nama, harga, stok";

    public function __construct(private PDO $db)
    {
    }

    public function cari(int $id): ?Menu
    {
        $q = $this->db->prepare("SELECT " . self::KOLOM . " FROM menu WHERE id = ?");
        $q->execute([$id]);
        $baris = $q->fetch(PDO::FETCH_ASSOC);
        return $baris ? new Menu(...$baris) : null;
    }

    /** @return list<Menu> */
    public function termurah(int $banyak): array
    {
        $q = $this->db->prepare("SELECT " . self::KOLOM . " FROM menu ORDER BY harga, id LIMIT ?");
        $q->bindValue(1, $banyak, PDO::PARAM_INT);
        $q->execute();
        return array_map(fn(array $b) => new Menu(...$b), $q->fetchAll(PDO::FETCH_ASSOC));
    }
}

$menu = new MenuRepository($db);
foreach ($menu->termurah(3) as $m) echo $m->nama, $m->habis() ? " (habis)" : "", "\n";
var_dump($menu->cari(99));
```
```out
Teh melati
Es jeruk (habis)
Pisang goreng
NULL
```
: new Menu(...$baris) :: Kunci array menjadi nama masukan. Nama kolom harus sama persis dengan nama di constructor.
: ?Menu :: Pemanggil tahu hasilnya bisa tidak ada.
: private const string KOLOM :: Daftar kolom ditulis sekali.
### Untungnya
- Editor mengenal `$m->harga`, sehingga salah ketik langsung terlihat.
- Aturan seperti `habis()` berada di dekat datanya.
- Semua SQL tentang menu ada di satu berkas.
### Membuat objek langsung dari PDO
```php
<?php

class Kategori
{
    public int $id;
    public string $nama;
}

$semua = $db->query("SELECT id, nama FROM kategori ORDER BY id")->fetchAll(PDO::FETCH_CLASS, Kategori::class);
echo $semua[0]::class, " ", $semua[0]->nama, "\n";
```
```out
Kategori Minuman
```
`FETCH_CLASS` mengisi properti **sebelum** constructor dijalankan, jadi tidak cocok untuk kelas dengan constructor wajib seperti `Menu` di atas.
### Jangan berlebihan
Satu tabel satu repository sudah cukup. Untuk laporan yang menggabungkan banyak tabel, buat kelas tersendiri yang mengembalikan array.
?? pdo-kelas-cari | isi | Baris menjadi objek | 30
Lengkapi supaya hasilnya objek `Menu`, atau `null` kalau tidak ada.
```start
<?php

$q = $this->db->prepare("SELECT id, nama, harga, stok FROM menu WHERE id = ?");
$q->execute([$id]);
$baris = $q->___(PDO::FETCH_ASSOC);
return $baris ? new Menu(___$baris) : ___;
```
```solve
<?php

$q = $this->db->prepare("SELECT id, nama, harga, stok FROM menu WHERE id = ?");
$q->execute([$id]);
$baris = $q->fetch(PDO::FETCH_ASSOC);
return $baris ? new Menu(...$baris) : null;
```
~ $q->fetch( PDO::FETCH_ASSOC ) :: Satu baris diambil
~ new Menu( ...$baris ) : null :: Isinya disebar ke constructor
* Tiga titik menyebarkan isi array.
