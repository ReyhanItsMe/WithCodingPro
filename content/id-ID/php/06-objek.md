# Kelas dan objek
## php-kelas | Kelas dan objek | Menyatukan data dengan fungsi yang mengurusnya. | 11 | oop,construct,visibility
**Kelas** adalah cetakan. **Objek** adalah benda yang dibuat dari cetakan itu. Kelas berguna kalau data dan aturannya selalu berjalan bersama.
```php
<?php
declare(strict_types=1);

class Rekening
{
    private int $saldo = 0;

    public function __construct(public string $pemilik)
    {
    }

    public function setor(int $jumlah): void
    {
        if ($jumlah <= 0) throw new InvalidArgumentException("Jumlah harus lebih dari 0");
        $this->saldo += $jumlah;
    }

    public function saldo(): int
    {
        return $this->saldo;
    }
}

$sabrina = new Rekening("Sabrina");
$raihan = new Rekening("Raihan");
$sabrina->setor(50000);

echo $sabrina->pemilik, " ", $sabrina->saldo(), "\n";
echo $raihan->pemilik, " ", $raihan->saldo(), "\n";
```
```out
Sabrina 50000
Raihan 0
```
: class Rekening :: Nama kelas diawali huruf besar.
: private int $saldo :: **Properti**, data milik objek.
: __construct :: Dijalankan saat objek dibuat.
: public string $pemilik di dalam kurung :: Singkatan. Sekaligus membuat properti dan mengisinya.
: function setor :: **Metode**, fungsi milik objek.
: $this :: Objek yang sedang dipakai.
: -> :: Membuka properti atau metode. Perhatikan, setelah `->` tidak ada `$`.
### Siapa yang boleh membuka?
: public :: Semua.
: protected :: Kelas ini dan turunannya.
: private :: Hanya kelas ini.
```php
<?php

class Rekening
{
    private int $saldo = 0;
}

$r = new Rekening();
try {
    $r->saldo = 1000000;
} catch (Error $e) {
    echo $e->getMessage(), "\n";
}
```
```out
Cannot access private property Rekening::$saldo
```
Saldo hanya bisa berubah lewat `setor`, jadi aturannya tidak bisa dilewati. Mulailah dari `private`, lalu buka seperlunya.
### Objek tidak disalin
```php
<?php

class Kotak { public int $isi = 1; }

$a = new Kotak();
$b = $a;
$b->isi = 9;
echo $a->isi, "\n";

$c = clone $a;
$c->isi = 5;
echo $a->isi, "\n";
```
```out
9
9
```
`$b = $a` membuat keduanya menunjuk objek yang **sama**. Ini berbeda dari array. Untuk salinan terpisah, pakai `clone`.
### Kapan memakai kelas?
Kalau fungsimu hanya menghitung dari masukan, fungsi biasa sudah cukup. Pakai kelas kalau ada data yang harus dijaga aturannya, atau beberapa fungsi yang memakai data yang sama.
! Call to a member function setor() on null | Yang dipanggil bukan objek. | Pencarian tidak menemukan apa-apa dan mengembalikan `null`. | Periksa dulu, atau pakai `?->`.
! Using $this when not in object context | `$this` dipakai di luar objek. | Metodenya `static`, atau kodenya di luar kelas. | Hapus `static`, atau kirim objeknya sebagai masukan.
?? php-kelas-menu | tulis | Kelas pertama | 25
Buat kelas `Menu` dengan `__construct` yang menerima `public string $nama` dan `public int $harga`. Lalu buat `$kopi` dari `"Kopi"` dan `18000`.
```solve
<?php

class Menu
{
    public function __construct(public string $nama, public int $harga)
    {
    }
}

$kopi = new Menu("Kopi", 18000);
```
~ class Menu { :: Kelas Menu dibuat
~ __construct( public string $nama, public int $harga :: Kedua properti dibuat di constructor
~ $kopi = new Menu("Kopi", 18000); :: Objeknya dibuat
* Properti bisa langsung dibuat di dalam kurung constructor.
?? php-kelas-this | perbaiki | Lupa menyebut diri sendiri | 20
Metode ini mencari variabel biasa, bukan properti. Perbaiki.
```start
<?php

class Menu
{
    private int $harga = 10000;

    public function harga(): int
    {
        return $harga;
    }
}
```
```solve
<?php

class Menu
{
    private int $harga = 10000;

    public function harga(): int
    {
        return $this->harga;
    }
}
```
~ return $this->harga; :: Properti dibuka lewat $this
* Setelah `->` tidak ada tanda dolar.
## php-kelas-lanjut | Properti yang terjaga | readonly, static, konstanta, dan property hook. | 10 | readonly,static,hooks,asymmetric,clonewith
### readonly
Nilainya hanya bisa diisi sekali. Cocok untuk data seperti pesanan atau harga.
```php
<?php

final readonly class Uang
{
    public function __construct(public int $jumlah, public string $mata = "IDR")
    {
    }

    public function tambah(Uang $lain): self
    {
        return new self($this->jumlah + $lain->jumlah, $this->mata);
    }
}

$a = new Uang(5000);
$b = $a->tambah(new Uang(2500));
echo $a->jumlah, " ", $b->jumlah, "\n";

try {
    $a->jumlah = 1;
} catch (Error $e) {
    echo $e->getMessage(), "\n";
}
```
```out
5000 7500
Cannot modify readonly property Uang::$jumlah
```
Perubahan menghasilkan objek baru, jadi tidak ada bagian lain dari program yang terkejut karena nilainya berubah. `final` berarti kelas ini tidak bisa diturunkan.
Mulai PHP 8.5, salinan dengan perubahan bisa ditulis singkat:
```php
<?php

final readonly class Menu
{
    public function __construct(public string $nama, public int $harga, public bool $ada = true)
    {
    }

    public function habis(): self
    {
        return clone($this, ["ada" => false]);
    }
}

$kopi = new Menu("Kopi", 18000);
var_dump($kopi->ada, $kopi->habis()->ada);
```
```out
bool(true)
bool(false)
```
Salinannya dibuat di dalam kelas, karena properti `readonly` tidak bisa diisi dari luar, termasuk lewat `clone`.
### Boleh dibaca, tidak boleh diubah dari luar
Sejak PHP 8.4, hak membaca dan mengisi bisa dibedakan.
```php
<?php

class Pesanan
{
    public private(set) string $status = "baru";

    public function bayar(): void
    {
        $this->status = "lunas";
    }
}

$p = new Pesanan();
$p->bayar();
echo $p->status, "\n";

try {
    $p->status = "batal";
} catch (Error $e) {
    echo $e->getMessage(), "\n";
}
```
```out
lunas
Cannot modify private(set) property Pesanan::$status from global scope
```
Dengan ini kamu tidak perlu lagi membuat metode `getStatus()` hanya untuk membaca.
### Property hook
Kode yang berjalan saat properti dibaca atau diisi. Tersedia sejak PHP 8.4.
```php
<?php

class Pengguna
{
    public string $email {
        set => strtolower(trim($value));
    }

    public string $inisial {
        get => strtoupper($this->email[0]);
    }
}

$u = new Pengguna();
$u->email = "  Sabrina@Contoh.ID ";
echo $u->email, " ", $u->inisial, "\n";
```
```out
sabrina@contoh.id R
```
: set => :: Mengubah nilai sebelum disimpan. `$value` adalah nilai yang dikirim.
: get => :: Menghitung nilai saat dibaca.
### Konstanta dan static
Milik kelasnya, bukan milik setiap objek. Dibuka dengan `::`.
```php
<?php

class Ongkir
{
    public const int GRATIS_MULAI = 100000;

    public static function hitung(int $belanja): int
    {
        return $belanja >= self::GRATIS_MULAI ? 0 : 12000;
    }
}

echo Ongkir::GRATIS_MULAI, " ", Ongkir::hitung(50000), "\n";
```
```out
100000 12000
```
: self:: :: Kelas ini sendiri.
: static function :: Bisa dipanggil tanpa membuat objek.
> Jangan menyimpan keadaan di properti `static`. Isinya dipakai bersama oleh seluruh program dan menyulitkan pengujian.
?? php-kelas-lanjut-tetap | tulis | Titik yang tidak berubah | 25
Buat `final readonly class Titik` dengan constructor yang menerima `public int $x` dan `public int $y`.
```solve
<?php

final readonly class Titik
{
    public function __construct(public int $x, public int $y)
    {
    }
}
```
~ final readonly class Titik :: Kelasnya final dan readonly
~ public int $x, public int $y :: Kedua properti ada
* Karena kelasnya `readonly`, propertinya tidak perlu ditandai lagi.
?? php-kelas-lanjut-set | isi | Stok hanya diubah dari dalam | 20
Lengkapi supaya `$stok` bisa dibaca dari luar, tetapi hanya bisa diisi oleh kelas ini.
```start
<?php

class Barang
{
    public ___ int $stok = 0;
}
```
```solve
<?php

class Barang
{
    public private(set) int $stok = 0;
}
```
~ public private(set) int $stok = 0; :: Hak mengisi dibatasi
* Kata `set` ditulis di dalam kurung.
## php-warisan | Pewarisan, interface, dan trait | Berbagi kemampuan di antara kelas. | 11 | inheritance,interfaces,abstract,traits
### Pewarisan
Kelas turunan mendapat semua milik induknya, lalu boleh menambah atau mengganti.
```php
<?php

abstract class Pengiriman
{
    public function __construct(protected int $jarak)
    {
    }

    abstract public function biaya(): int;

    public function struk(): string
    {
        return static::class . ": Rp" . number_format($this->biaya(), 0, ",", ".");
    }
}

class Motor extends Pengiriman
{
    public function biaya(): int
    {
        return $this->jarak * 2000;
    }
}

class Mobil extends Pengiriman
{
    #[\Override]
    public function biaya(): int
    {
        return 10000 + $this->jarak * 3500;
    }
}

foreach ([new Motor(5), new Mobil(5)] as $kirim) echo $kirim->struk(), "\n";
```
```out
Motor: Rp10.000
Mobil: Rp27.500
```
: extends :: Menurunkan dari kelas lain. Hanya boleh satu induk.
: abstract class :: Tidak bisa dibuat objeknya langsung.
: abstract function :: Turunannya **wajib** mengisi.
: protected :: Boleh dipakai oleh turunan.
: #[\Override] :: PHP memeriksa bahwa metode ini benar-benar ada di induk. Menangkap salah ketik.
: parent:: :: Memanggil versi milik induk.
### Interface
Interface adalah janji: kelas yang memakainya pasti punya metode ini.
```php
<?php

interface Pemberitahuan
{
    public function kirim(string $ke, string $isi): string;
}

class LewatEmail implements Pemberitahuan
{
    public function kirim(string $ke, string $isi): string
    {
        return "Email ke $ke: $isi";
    }
}

class LewatWa implements Pemberitahuan
{
    public function kirim(string $ke, string $isi): string
    {
        return "WhatsApp ke $ke: $isi";
    }
}

function kabari(Pemberitahuan $cara, string $ke): string
{
    return $cara->kirim($ke, "Pesanan siap");
}

echo kabari(new LewatEmail(), "Sabrina"), "\n";
echo kabari(new LewatWa(), "Raihan"), "\n";
```
```out
Email ke Sabrina: Pesanan siap
WhatsApp ke Raihan: Pesanan siap
```
`kabari` tidak peduli caranya. Menambah cara baru tidak mengubah fungsi itu, dan saat menguji kamu bisa mengirim versi tiruan. Satu kelas boleh memakai banyak interface.
### Trait
Potongan kode yang bisa ditempel ke beberapa kelas.
```php
<?php

trait PunyaCatatan
{
    private array $catatan = [];

    public function catat(string $isi): static
    {
        $this->catatan[] = $isi;
        return $this;
    }

    public function riwayat(): string
    {
        return implode(" > ", $this->catatan);
    }
}

class Pesanan
{
    use PunyaCatatan;
}

echo (new Pesanan())->catat("dibuat")->catat("dibayar")->riwayat(), "\n";
```
```out
dibuat > dibayar
```
Mengembalikan `$this` membuat pemanggilan bisa dirangkai.
### Mewarisi atau menyusun?
Pewarisan cocok untuk hubungan “adalah”: Motor **adalah** Pengiriman. Untuk hubungan “punya”, simpan objek lain sebagai properti:
```banding php
<?php
class Pesanan extends Database {
    public function simpan() { $this->query("…"); }
}
---
<?php
class Pesanan {
    public function __construct(private Database $db) {}
    public function simpan(): void { $this->db->query("…"); }
}
---
Pesanan bukan sejenis database. Dengan menyimpannya sebagai properti, databasenya mudah diganti dan kelasnya tetap kecil.
```
! Class Motor contains 1 abstract method | Ada metode wajib yang belum diisi. | Induk atau interface meminta metode itu. | Tulis metodenya, dengan nama dan jenis yang sama.
?? php-warisan-interface | tulis | Memenuhi janji | 25
Ada interface `Bentuk` dengan metode `luas(): float`. Buat kelas `Persegi` yang memakainya, dengan constructor `private float $sisi`, dan `luas` mengembalikan sisi kali sisi.
```solve
<?php

class Persegi implements Bentuk
{
    public function __construct(private float $sisi)
    {
    }

    public function luas(): float
    {
        return $this->sisi * $this->sisi;
    }
}
```
~ class Persegi implements Bentuk :: Memakai interface Bentuk
~ private float $sisi :: Sisinya disimpan
~ public function luas() : float :: Metode luas ada
~ return $this->sisi * $this->sisi; :: Hitungannya benar
* Interface dipasang dengan `implements`.
## php-enum | Enum | Pilihan yang jumlahnya terbatas. | 8 | enum,enumbacked
Status pesanan hanya boleh `baru`, `lunas`, atau `batal`. Kalau disimpan sebagai teks, salah ketik `"luans"` tidak ketahuan. **Enum** membuat daftarnya resmi.
```php
<?php

enum Status: string
{
    case Baru = "baru";
    case Lunas = "lunas";
    case Batal = "batal";

    public function label(): string
    {
        return match ($this) {
            self::Baru => "Menunggu pembayaran",
            self::Lunas => "Sudah dibayar",
            self::Batal => "Dibatalkan",
        };
    }
}

$s = Status::Lunas;
echo $s->name, " ", $s->value, " ", $s->label(), "\n";
var_dump($s === Status::Lunas);
```
```out
Lunas lunas Sudah dibayar
bool(true)
```
: enum Status: string :: Setiap pilihan punya nilai teks untuk disimpan di database.
: case Baru = "baru" :: Satu pilihan.
: ->value :: Nilai yang disimpan.
: ->name :: Nama pilihannya.
`match` di atas tidak punya `default`. Kalau nanti ada status baru dan kamu lupa memberi label, kesalahannya langsung terlihat.
### Dari teks menjadi enum
```php
<?php

enum Ukuran: string { case Kecil = "k"; case Besar = "b"; }

echo Ukuran::from("k")->name, "\n";
var_dump(Ukuran::tryFrom("jumbo"));
echo implode(", ", array_column(Ukuran::cases(), "value")), "\n";
```
```out
Kecil
NULL
k, b
```
: from :: Menimbulkan kesalahan kalau tidak ada. Untuk data milikmu sendiri.
: tryFrom :: Menghasilkan `null` kalau tidak ada. Untuk isian pengguna.
: cases() :: Semua pilihan, misalnya untuk mengisi `<select>`.
### Sebagai jenis masukan
```php
<?php

enum Peran { case Kasir; case Pemilik; }

function bolehHapus(Peran $p): bool
{
    return $p === Peran::Pemilik;
}

var_dump(bolehHapus(Peran::Kasir), bolehHapus(Peran::Pemilik));
```
```out
bool(false)
bool(true)
```
Fungsi ini mustahil menerima peran yang tidak ada. Enum tanpa nilai cocok kalau tidak perlu disimpan.
! "jumbo" is not a valid backing value for enum Ukuran | Teksnya tidak ada di daftar. | `from` dipakai untuk isian pengguna. | Pakai `tryFrom`, lalu tangani `null`.
?? php-enum-hari | tulis | Enum pembayaran | 25
Buat enum `Bayar` bernilai `string` dengan pilihan `Tunai` berisi `"tunai"` dan `Qris` berisi `"qris"`.
```solve
<?php

enum Bayar: string
{
    case Tunai = "tunai";
    case Qris = "qris";
}
```
~ enum Bayar : string { :: Enum dengan nilai teks
~ case Tunai = "tunai"; :: Pilihan Tunai ada
~ case Qris = "qris"; :: Pilihan Qris ada
* Jenis nilainya ditulis setelah titik dua.
?? php-enum-aman | perbaiki | Status dari formulir | 20
Isian yang salah membuat halaman ini gagal total. Pakai cara yang menghasilkan `null`, dengan cadangan `Status::Baru`.
```start
<?php

$status = Status::from($_POST["status"] ?? "");
```
```solve
<?php

$status = Status::tryFrom($_POST["status"] ?? "") ?? Status::Baru;
```
~ Status::tryFrom( $_POST["status"] ?? "" ) ?? Status::Baru; :: Isian salah kembali ke Baru
* Namanya diawali kata “try”.
## php-galat-tangani | Menangani kesalahan | try, catch, finally, dan kesalahan buatan sendiri. | 10 | exceptions,errorexc,errorhandler
**Exception** adalah cara memberi tahu bahwa pekerjaan tidak bisa dilanjutkan. Kode yang memanggil memutuskan apa yang dilakukan.
```php
<?php
declare(strict_types=1);

function bagi(int $total, int $orang): float
{
    if ($orang === 0) throw new InvalidArgumentException("Jumlah orang tidak boleh 0");

    return $total / $orang;
}

try {
    echo bagi(90000, 3), "\n";
    echo bagi(90000, 0), "\n";
    echo "Tidak sampai sini\n";
} catch (InvalidArgumentException $e) {
    echo "Gagal: ", $e->getMessage(), "\n";
} finally {
    echo "Selesai\n";
}
```
```out
30000
Gagal: Jumlah orang tidak boleh 0
Selesai
```
: throw :: Menghentikan fungsi dan melempar kesalahan.
: try :: Kode yang mungkin gagal. Begitu gagal, sisanya dilewati.
: catch :: Menangani jenis kesalahan tertentu.
: finally :: Selalu dijalankan. Cocok untuk menutup berkas. Jangan menulis `return` di sini.
### Kesalahan buatan sendiri
```php
<?php

class StokHabis extends RuntimeException
{
    public function __construct(public readonly string $menu)
    {
        parent::__construct("Stok $menu habis");
    }
}

try {
    throw new StokHabis("Kopi");
} catch (StokHabis $e) {
    echo $e->getMessage(), ". Tawarkan pengganti untuk {$e->menu}\n";
}
```
```out
Stok Kopi habis. Tawarkan pengganti untuk Kopi
```
Jenis sendiri membuat penanganannya tepat. Kehabisan stok ditangani berbeda dari database mati.
### Dua keluarga
```php
<?php

foreach ([fn() => intdiv(1, 0), fn() => tidakAda(), fn() => throw new RuntimeException("x")] as $aksi) {
    try {
        $aksi();
    } catch (Exception $e) {
        echo "Exception: ", $e::class, "\n";
    } catch (Error $e) {
        echo "Error: ", $e::class, "\n";
    }
}
```
```out
Error: DivisionByZeroError
Error: Error
Exception: RuntimeException
```
: Exception :: Keadaan yang bisa terjadi, seperti jaringan putus. Wajar untuk ditangani.
: Error :: Kesalahan di kodemu, seperti salah nama fungsi. Perbaiki kodenya, jangan ditangkap.
: Throwable :: Keduanya sekaligus. Hanya untuk penjaga paling luar.
### Jangan menelan kesalahan
```banding php
<?php
try {
    simpanPesanan($data);
} catch (Exception $e) {
}
---
<?php
try {
    simpanPesanan($data);
} catch (PDOException $e) {
    error_log($e->getMessage());
    $galat = "Pesanan belum tersimpan. Coba lagi.";
}
---
Blok kosong membuat kegagalan tidak terlihat. Pengguna mengira pesanannya masuk.
```
### Penjaga paling luar
Pasang di awal `index.php`. Pengunjung melihat pesan sopan, dan rinciannya masuk catatan.
```php
<?php

set_exception_handler(function (Throwable $e): void {
    error_log((string) $e);
    http_response_code(500);
    echo "Maaf, ada gangguan. Coba beberapa saat lagi.";
});
```
### Mengubah peringatan menjadi exception
Fungsi lama seperti `file_get_contents` hanya memberi peringatan. Supaya tidak terlewat:
```php
<?php

set_error_handler(function (int $jenis, string $pesan, string $file, int $baris): bool {
    throw new ErrorException($pesan, 0, $jenis, $file, $baris);
});

try {
    file_get_contents("/tidak/ada.txt");
} catch (ErrorException $e) {
    echo "Tertangkap\n";
}
```
```out
Tertangkap
```
?? php-galat-tangkap | tulis | Menangkap JSON rusak | 25
Panggil `bacaPesanan($teks)` di dalam `try`, simpan ke `$data`. Kalau ada `JsonException $e`, isi `$data` dengan array kosong.
```solve
<?php

try {
    $data = bacaPesanan($teks);
} catch (JsonException $e) {
    $data = [];
}
```
~ try { $data = bacaPesanan($teks); :: Dijalankan di dalam try
~ catch ( JsonException $e ) :: Hanya kesalahan JSON yang ditangkap
~ $data = []; :: Diganti array kosong
* Jenis kesalahannya ditulis di dalam kurung `catch`.
?? php-galat-lempar | tulis | Menolak jumlah salah | 20
Kalau `$jumlah` kurang dari `1`, lempar `InvalidArgumentException` berisi `"Jumlah minimal 1"`.
```solve
<?php

if ($jumlah < 1) {
    throw new InvalidArgumentException("Jumlah minimal 1");
}
```
~ if ( $jumlah < 1 ) :: Syaratnya benar
~ throw new InvalidArgumentException("Jumlah minimal 1"); :: Kesalahannya dilempar
* Kesalahan adalah objek, jadi dibuat dengan `new`.
## php-namespace | Namespace dan Composer | Memberi alamat pada kelas dan memakai paket orang lain. | 11 | namespaces,autoload,composer,psr4
Dua paket bisa sama-sama punya kelas `Menu`. **Namespace** memberi alamat supaya tidak bertabrakan, seperti folder untuk nama kelas.
```php
<?php

namespace Kedai\Menu;

class Kopi
{
    public string $nama = "Kopi";
}

namespace Kedai;

use Kedai\Menu\Kopi;

echo (new Kopi())->nama, " ", Kopi::class, "\n";
```
```out
Kopi Kedai\Menu\Kopi
```
: namespace Kedai\Menu; :: Alamat untuk semua yang ada di bawahnya. Tulis di awal berkas.
: use … :: Memakai nama pendek untuk alamat yang panjang.
: Kopi::class :: Nama lengkapnya sebagai teks.
Biasanya satu berkas berisi satu namespace dan satu kelas. Di sini digabung supaya mudah dicoba.
Di dalam namespace, kelas bawaan PHP ditulis dengan garis miring di depan, seperti `\DateTimeImmutable`, atau diambil dengan `use DateTimeImmutable;`.
### Composer
**Composer** mengelola paket sekaligus memuat kelasmu secara otomatis. Pasang dari `getcomposer.org`, atau `pkg install composer` di Termux.
```bash
composer init
composer require guzzlehttp/guzzle
composer require --dev phpunit/phpunit
```
: composer.json :: Daftar paket yang dibutuhkan.
: composer.lock :: Versi tepat yang terpasang. Ikut disimpan di Git.
: vendor/ :: Isi paketnya. **Jangan** disimpan di Git.
: composer install :: Memasang sesuai `composer.lock`. Dipakai setelah mengunduh proyek.
: composer update :: Memperbarui versi, lalu menulis ulang `composer.lock`.
: composer audit :: Memeriksa celah keamanan yang sudah diketahui.
### Memuat kelas otomatis
Tambahkan ke `composer.json`:
```json
{
  "autoload": {
    "psr-4": { "Kedai\\": "src/" }
  }
}
```
Lalu jalankan `composer dump-autoload`. Sekarang letak berkas mengikuti alamat kelasnya:
```text
Kedai\Menu\Kopi   →   src/Menu/Kopi.php
Kedai\Kasir       →   src/Kasir.php
```
Cukup satu `require` di seluruh aplikasi:
```php
<?php

require __DIR__ . "/../vendor/autoload.php";

use Kedai\Kasir;

$kasir = new Kasir();
```
> Sebelum memasang paket, lihat kapan terakhir diperbarui dan berapa yang memakainya di `packagist.org`. Setiap paket adalah kode orang lain yang berjalan di servermu.
### Rahasia di luar kode
Kunci API dan kata sandi database jangan ditulis di kode. Simpan di berkas `.env` yang tidak masuk Git, lalu baca dengan `getenv("KUNCI_API")` atau paket `vlucas/phpdotenv`.
! Class "Kedai\Kasir" not found | Berkasnya tidak ditemukan. | Nama folder berbeda huruf besarnya, atau `dump-autoload` belum dijalankan. | Samakan nama kelas, berkas, dan foldernya, lalu jalankan `composer dump-autoload`.
?? php-namespace-pakai | tulis | Memakai kelas dari namespace | 20
Ambil kelas `Kedai\Layanan\Struk` dengan `use`, lalu buat objeknya ke `$struk`.
```solve
<?php

use Kedai\Layanan\Struk;

$struk = new Struk();
```
~ use Kedai\Layanan\Struk; :: Kelasnya diambil
~ $struk = new Struk :: Objek dibuat dengan nama pendek
* Tidak perlu garis miring di awal pada `use`.
?? php-namespace-pasang | tulis | Memasang paket | 15 | bash
Tulis perintah Composer untuk memasang `nesbot/carbon`.
```solve
composer require nesbot/carbon
```
~ composer require nesbot/carbon :: Paketnya dipasang
* Perintahnya berarti “membutuhkan”.
