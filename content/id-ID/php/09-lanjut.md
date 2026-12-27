# Di tepi server
## php-ob | Output buffering dengan ob_start | Menahan keluaran sebagai string sebelum benar-benar dikirim. | 6 | obstart
`echo` biasa langsung meluncur ke browser. Saudaranya, **output buffering**, menahannya: semua echo setelah `ob_start()` masuk ke penampung, dan kamuambil kapan mau sebagai string biasa.
```php
ob_start();
echo "<p>Bagian satu</p>";
echo "<p>Bagian dua</p>";
$isi = ob_get_clean();
echo strtoupper(strip_tags($isi));
```
```out
BAGIAN SATUBAGIAN DUA
```
```php
function tampilkan($nama) {
  ob_start();
  echo "<li>Halo, " . htmlspecialchars($nama) . "</li>";
  return ob_get_clean();
}
echo "<ul>" . tampilkan("Budi") . "</ul>";
```
```out
<ul><li>Halo, Budi</li></ul>
```
: ob_start() :: Mulai penampungan. Echo berikutnya belum dikirim ke mana pun.
: ob_get_clean() :: Ambil isi penampung sebagai string, kosongkan, dan matikan buffering. Saudara: ob_get_flush() mengambil lalu langsung mengirim.
: ob_end_clean() :: Buang isi penampung tanpa mengirim, lalu matikan.
Pemakaian klasiknya tiga: mengubah template menjadi variabel, membersihkan output yang gagal di tengah, dan satu lagi yang paling sering: memanggil `header()` yang menuntut belum ada output sama sekali. Buffer memberi ruang bernapas untuk itu.
! Warning: headers already sent | Ada echo sebelum header() dipanggil. | Output sudah terkirim, header datang terlambat. | Bungkus halaman dengan ob_start() dari awal, atau panggil header sebelum echo apa pun.
?? php-ob-tangkap | isi | Tangkap sebagai string | 20
Lengkapi supaya teks yang di-echo ditangkap menjadi variabel, lalu dicetak besar.
```start
ob_start();
echo "Halo, dunia";
$isi = ___();
echo strtoupper($isi);
```
```solve
ob_start();
echo "Halo, dunia";
$isi = ob_get_clean();
echo strtoupper($isi);
```
~ ob_get_clean() :: Mengambil isi buffer sebagai string
* ob_get_clean mengambil string-nya sekaligus mematikan buffer.
?? php-ob-header | perbaiki | Header setelah echo | 20
`header()` gagal karena satu baris echo sudah terkirim sebelumnya. Tahan outputnya dengan buffer dari awal supaya redirect tetap bisa terjadi.
```start
echo "<p>Mulai</p>";
header("Location: /menu");
```
```solve
ob_start();
echo "<p>Mulai</p>";
header("Location: /menu");
```
~ ob_start() :: Buffer dibuka sebelum echo pertama
* ob_start() di baris pertama menahan echo sampai header sempat dipanggil.
## php-mail | Mengirim email: mail() dan mailer SMTP | mail() bawaan dan PHPMailer, serta dua jebakan klasiknya. | 8 | mail,composer
PHP punya fungsi `mail()` bawaan yang menyerahkan email ke server surel lokal (MTA). Di laptop pengembangan ia sering tidak melakukan apa-apa; di hosting sungguhan ia hidup, tetapi reputasinya buruk di filter spam. Pustaka mailer seperti **PHPMailer** atau **Symfony Mailer** mengirim lewat SMTP terautentikasi, yang jauh lebih bisa diandalkan.
```php
$ke = "budi@contoh.id";
$subjek = "Pesananmu siap";
$isi = "Halo Budi, pesananmu sudah siap diambil.";
$terkirim = mail($ke, $subjek, $isi, "From: kedai@contoh.id\r\n");
echo $terkirim ? "terkirim ke MTA" : "gagal";
```
: mail(to, subject, message, headers) :: Mengembalikan true bila email diserahkan ke MTA. Itu belum berarti sampai di inbox.
: Header dipisah \r\n :: CRLF wajib. Dan jangan pernah menaruh input pengguna mentah ke header: teks dengan \r\n di dalamnya bisa menyuntikkan header baru.
: Validasi dulu :: Periksa alamat dengan filter_var(..., FILTER_VALIDATE_EMAIL) sebelum dipakai di mana pun.
### Lewat SMTP dengan PHPMailer
```bash
composer require phpmailer/phpmailer
```
```php
$mail = new PHPMailer(true);
$mail->isSMTP();
$mail->Host = "smtp.kedai.id";
$mail->SMTPAuth = true;
$mail->Username = "noreply@kedai.id";
$mail->Password = getenv("SMTP_PASS");
$mail->setFrom("noreply@kedai.id", "Kedai Sabrina");
$mail->addAddress("budi@contoh.id");
$mail->Subject = "Pesananmu siap";
$mail->Body = "Halo Budi, pesananmu sudah siap diambil.";
$mail->send();
```
: isSMTP() + SMTPAuth :: Kirim lewat server SMTP dengan login, bukan menyelinap lewat MTA lokal.
: getenv("SMTP_PASS") :: Kata sandi dari environment, bukan tertulis di kode. Mode exception PHPMailer(true) membuat send() melempar Exception saat gagal, bukan pulang false diam-diam.
> Symfony Mailer adalah alternatif modernnya dengan konfigurasi DSN satu baris di environment, misalnya smtp://user:pass@smtp.kedai.id:587. Polanya sama: SMTP terautentikasi.
! Email tidak pernah sampai | mail() diserahkan ke MTA yang tidak dikonfigurasi, atau ditandai spam. | Tanpa autentikasi SPF/DKIM yang benar, penerima menolaknya. | Kirim lewat SMTP penyedia dengan PHPMailer/Symfony Mailer.
! Header injection dari formulir | Input pengguna berisi \r\n lolos ke header. | Nama atau email dari formulir disisipkan mentah-mentah. | Validasi, dan tolak nilai yang mengandung \r atau \n.
?? php-mail-panggil | isi | Panggil mail() | 20
Lengkapi pemanggilan mail() untuk mengirim satu email sederhana.
```start
$terkirim = ___(
  "budi@contoh.id",
  "Pesananmu siap",
  "Halo Budi!",
  "From: kedai@contoh.id"
);
```
```solve
$terkirim = mail(
  "budi@contoh.id",
  "Pesananmu siap",
  "Halo Budi!",
  "From: kedai@contoh.id"
);
```
~ = mail( :: Memakai mail()
* Fungsi bawaannya mail, empat argumen: ke, subjek, isi, header.
?? php-mail-sandi | perbaiki | Sandi jangan di kode | 20
Kata sandi SMTP tertulis telanjang di kode, ikut ter-commit ke git. Ambil dari environment.
```start
$mail->Password = "rahasia123";
```
```solve
$mail->Password = getenv("SMTP_PASS");
```
~ getenv("SMTP_PASS") :: Dari environment
!~ rahasia123 :: Sandi lama dibuang
* getenv() membaca variabel environment, pola yang sama dengan materi konfigurasi.
## php-xdebug | Debugging dengan Xdebug | var_dump terstruktur, stack trace, dan breakpoint lewat IDE. | 9 | xdebug,errors
`var_dump` bawaan sudah membantu. **Xdebug** adalah ekstensi resmi PHP yang menambah kemampuan debugging sungguhan: keluaran var_dump terstruktur, stack trace lengkap dengan argumen, dan breakpoint yang dikendalikan IDE seperti VS Code.
```bash
php -v
php -m | grep -i xdebug
```
Baris kedua harus menjawab xdebug. Bila kosong, ekstensinya belum dimuat: tambahkan baris ini di php.ini sesuai platformmu:
```text
zend_extension=xdebug
```
```text
xdebug.mode=debug,develop
```
: xdebug.mode :: Daftar mode yang aktif. develop untuk var_dump cantik dan trace manusiawi, debug untuk breakpoint IDE, profile dan coverage untuk analisis belakangan.
: xdebug_break() :: Pernyataan kode yang berhenti di baris itu saat mode debug aktif dan IDE terhubung. Kerabat debugger; di JavaScript.
### Dengan VS Code
1. Pasang ekstensi **PHP Debug** dari VS Code.
2. Buat launch.json dengan type php dan request launch menunjuk skripmu.
3. Taruh breakpoint di gutter (klik kiri nomor baris), lalu tekan F5. Variabel bisa diinspeksi, dievaluasi, dan dilangkahi seperti di DevTools.
> Di server produksi, mode debug dimatikan: ia menambah beban dan pesan galatnya membocorkan isi server. develop yang ramah manusia juga hanya untuk pengembangan.
! php -m tidak menampilkan xdebug | Ekstensi belum dimuat. | Baris zend_extension tidak ada di php.ini yang dipakai CLI ini. | Periksa php --ini untuk berkas konfigurasi yang benar, lalu tambahkan barisnya.
?? php-xdebug-jeda | isi | Berhenti di baris ini | 20
Lengkapi supaya program berhenti di titik ini saat Xdebug debug terhubung ke IDE.
```start
$items = ["Buku", "Pensil"];
___();
echo implode(", ", $items);
```
```solve
$items = ["Buku", "Pensil"];
xdebug_break();
echo implode(", ", $items);
```
~ xdebug_break() :: Berhenti ala debugger
* Fungsi berhentinya xdebug_break, seperti debugger; di JavaScript.
?? php-xdebug-prod | perbaiki | Semua mode di produksi | 20
Konfigurasi ini menyalakan semua mode Xdebug di server produksi. Kecilkan menjadi develop saja.
```start
; php.ini
xdebug.mode = debug,develop,trace,coverage,profile
```
```solve
; php.ini
xdebug.mode = develop
```
~ xdebug.mode = develop :: Hanya develop
!~ = debug, :: Mode debug dimatikan
* Di produksi develop cukup; debug hanya saat terhubung ke IDE.
## php-header-keamanan | Header keamanan: CSP, frame-ancestors, HSTS | Tiga header yang dipasang lewat header() untuk melindungi pengunjung. | 9 | header,mdn-csp,mdn-hsts
`header()` bukan hanya untuk redirect. Tiga header keamanan berikut dipasang di awal setiap halaman, idealnya dari satu tempat seperti file bootstrap:
```php
header("Content-Security-Policy: default-src 'self'; img-src 'self' data:");
header("X-Frame-Options: DENY");
header("Strict-Transport-Security: max-age=31536000; includeSubDomains");
```
: Content-Security-Policy (CSP) :: Daftar asal yang boleh memuat script, gaya, gambar, dan font. default-src 'self' menolak semua dari luar daftar; blok lama tanpa izin akan dibatalkan browser.
: frame-ancestors :: Bagian CSP yang menentukan siapa yang boleh membingkai halamanmu. Ini penerus X-Frame-Options yang tidak bisa membaca CSP.
: Strict-Transport-Security (HSTS) :: Memaksa browser membuka situsmu selalu lewat https selama max-age detik. Hanya masuk akal bila seluruh situs sudah https.
> CSP yang asal ketat akan mematahkan skrip inline dan CDN font milikmu sendiri. Mulai dari default-src 'self', baca laporan pelanggaran di Console/DevTools, lalu longgarkan per kebutuhan ('unsafe-inline' hanya sementara). Header harus dipanggil sebelum output apa pun; ingat ob_start dari materi sebelumnya.
! Gaya dan skrip sendiri diblokir CSP | Kebijakan terlalu ketat untuk halamanmu. | Script dan style inline ditolak CSP secara bawaan. | Izinkan yang spesifik (nonce, 'self' untuk berkas), bukan mengganti CSP jadi longgar total.
! HSTS mengunci pengguna di https yang belum siap | Situs belum full https saat HSTS dipasang. | Browser menolak membuka versi http selama max-age. | Pasang HSTS hanya setelah https stabil di semua sub-domain.
?? php-header-isi | isi | Dua header kunci | 20
Lengkapi nilai CSP dan umur HSTS pada dua header ini.
```start
header("Content-Security-Policy: default-src ___");
header("Strict-Transport-Security: max-age=___");
```
```solve
header("Content-Security-Policy: default-src 'self'");
header("Strict-Transport-Security: max-age=31536000");
```
~ default-src 'self' :: Hanya asal sendiri
~ max-age=31536000 :: Satu tahun dalam detik
* default-src 'self' adalah titik aman untuk memulai.
* 31536000 adalah satu tahun, nilai HSTS yang umum.
?? php-header-frame | perbaiki | X-Frame-Options sudah usang | 20
X-Frame-Options adalah pendahulu yang tidak dikenali browser modern. Tambahkan padanannya di dalam CSP: frame-ancestors 'none'.
```start
header("Content-Security-Policy: default-src 'self'");
header("X-Frame-Options: DENY");
```
```solve
header("Content-Security-Policy: default-src 'self'; frame-ancestors 'none'");
header("X-Frame-Options: DENY");
```
~ frame-ancestors 'none' :: Tidak ada yang boleh membingkai
* Tulis frame-ancestors 'none' mengikuti default-src di CSP yang sama.
## php-batas-login | Membatasi percobaan login | Menghitung kegagalan, mengunci sementara, dan tidak membocorkan akun mana yang ada. | 8 | owasp-auth,sessions,passwordhash
Di materi Fullstack (Daftar dan masuk) ada satu kalimat saran: batasi percobaan login agar sandi tidak bisa ditebak berulang-ulang. Berikut bentuk nyatanya.
- **Hitung kegagalan.** Simpan jumlah gagal per akun (dan/atau per alamat IP) beserta waktu terakhirnya. Di lebih dari satu server, simpan di database; di satu server, tabel kecil atau berkas pun bisa.
- **Kunci sementara.** Setelah misalnya 5 kali gagal, tolak semua percobaan selama 10-15 menit, walau sandinya benar. Setelah lewat, hitungan direset.
- **Jeda bertumbuh.** Variasi halusnya menunda 1 detik, 2 detik, 4 detik setiap gagal. Penyerang menebak jauh lebih lambat, pengguna sah nyaris tidak merasa.
```php
function terkunci(PDO $db, string $kunci): bool {
  $stmt = $db->prepare("SELECT gagal, terakhir FROM login_attempts WHERE kunci = ?");
  $stmt->execute([$kunci]);
  $row = $stmt->fetch();
  if (!$row || (int) $row["gagal"] < 5) return false;
  return (time() - strtotime($row["terakhir"])) < 900;
}
```
: Kunci per akun dan IP :: IP saja menghukum satu kantor yang berbagi IP; akun saja dilewati penyerang berganti akun. Keduanya bersama lebih adil.
: Pesan sama untuk semua kegagalan :: "Pengguna tidak ditemukan" versus "Sandi salah" membocorkan akun mana yang terdaftar. Satu pesan untuk keduanya.
> Lapisan ini melengkapi, bukan menggantikan, password_hash yang kuat. Di hosting besar, batasan per IP juga dipasang di reverse proxy atau WAF sebagai lapisan tambahan.
! Pengguna sah ikut terkunci | Penguncian hanya per IP dari jaringan ramai. | Banyak orang satu alamat IP. | Kunci per akun juga, dan persingkat durasi kunci.
! Pesan error membocorkan akun terdaftar | Pesan berbeda untuk akun tidak ada dan sandi salah. | Penyerang bisa memetakan pengguna valid. | Satu pesan generik untuk semua kegagalan login.
?? php-batas-ambang | isi | Ambang kunci | 20
Lengkapi ambang jumlah kegagalan sebelum akun dikunci sementara.
```start
function terkunci(array $row): bool {
  if ((int) $row["gagal"] < ___) return false;
  return (time() - strtotime($row["terakhir"])) < 900;
}
```
```solve
function terkunci(array $row): bool {
  if ((int) $row["gagal"] < 5) return false;
  return (time() - strtotime($row["terakhir"])) < 900;
}
```
~ < 5) return false :: Lima kali gagal adalah ambangnya
* Nilai umumnya 5 kegagalan sebelum kunci 15 menit berlaku.
?? php-batas-pesan | perbaiki | Satu pesan untuk semua | 20
Dua pesan berbeda membocorkan apakah email terdaftar. Samakan menjadi satu pesan generik.
```start
if (!$user) {
  echo "Pengguna tidak ditemukan.";
} elseif (!password_verify($sandi, $user["pass"])) {
  echo "Sandi salah.";
}
```
```solve
if (!$user || !password_verify($sandi, $user["pass"])) {
  echo "Email atau sandi salah.";
}
```
~ Email atau sandi salah. :: Satu pesan untuk semua gagal
!~ Pengguna tidak ditemukan :: Pesan pembocor dibuang
* Gabungkan kedua cabang menjadi satu syarat dan satu pesan.
# Objek tingkat lanjut
## php-autoload-manual | Autoload manual dengan spl_autoload_register | Memuat class otomatis sebelum Composer, dengan aturan folder bernama namespace. | 8 | autoload,psr4
Composer adalah cara modern, tetapi di baliknya ada mekanisme sederhana yang bisa ditulis sendiri: **spl_autoload_register** mendaftarkan fungsi pemuat yang dipanggil PHP setiap kali ada class yang belum dikenal.
```php
spl_autoload_register(function (string $kelas): void {
  $berkas = __DIR__ . "/" . str_replace("\\", "/", $kelas) . ".php";
  if (is_file($berkas)) require $berkas;
});
```
Berkas Katalog/Buku.php:
```php
<?php
namespace Katalog;

class Buku {
  public function __construct(public string $judul) {}
}
```
```php
require "autoload.php";
$buku = new Katalog\Buku("Laskar Pelangi");
echo $buku->judul;
```
```out
Laskar Pelangi
```
: spl_autoload_register(callback) :: Daftarkan satu atau lebih pemuat. Dipanggil berurutan sampai class ketemu.
: Nama kelas penuh :: Parameter kallback berisi "Katalog\Buku", namespace dan kelasnya.
: str_replace pemisah :: Tanda \ namespace diubah menjadi / folder: Katalog\Buku menjadi Katalog/Buku.php. Aturan inilah PSR-4, dan Composer mengimplementasikannya untukmu.
> Autoloader didaftarkan sekali di bootstrap aplikasi, sebelum class apa pun dipakai. Di proyek sungguhan, composer dump-autoload mengurus file ini; menulisnya sendiri berguna untuk memahami dan untuk skrip kecil tanpa Composer.
! Class not found | Berkas tidak ditemukan di jalur hasil konversi. | Nama berkas harus persis sama huruf besar-kecilnya, terutama di Linux. | Samakan nama folder dan berkas dengan namespace dan nama class.
?? php-autoload-daftar | isi | Daftarkan pemuat | 20
Lengkapi pendaftaran autoloader-nya.
```start
___(function (string $kelas): void {
  $berkas = __DIR__ . "/" . str_replace("\\", "/", $kelas) . ".php";
  if (is_file($berkas)) require $berkas;
});
```
```solve
spl_autoload_register(function (string $kelas): void {
  $berkas = __DIR__ . "/" . str_replace("\\", "/", $kelas) . ".php";
  if (is_file($berkas)) require $berkas;
});
```
~ spl_autoload_register( :: Mendaftarkan pemuat
* Daftarkan dengan spl_autoload_register.
?? php-autoload-ganti | perbaiki | Berhenti require manual | 20
Dua require manual ini rapuh dan urutannya merepotkan. Ganti dengan satu pendaftaran autoload yang memuat berdasarkan nama class.
```start
require "Model/Buku.php";
require "Model/Pelanggan.php";
$buku = new Buku("Laskar Pelangi");
```
```solve
spl_autoload_register(function (string $kelas): void {
  $berkas = __DIR__ . "/" . str_replace("\\", "/", $kelas) . ".php";
  if (is_file($berkas)) require $berkas;
});
$buku = new Buku("Laskar Pelangi");
```
~ spl_autoload_register( :: Autoload menggantikan require manual
!~ Model/Buku.php :: Require manual dibuang
* Satu pendaftaran menggantikan semua require per class.
## php-magic | Magic method | __toString, __get, __set, __call, dan __invoke: method yang dipanggil otomatis. | 10 | magicmethods,oop
Beberapa nama method punya arti khusus bagi PHP. Begitu objeknya menyentuh operasi tertentu, PHP memanggil method itu sendiri tanpa kamu minta.
```php
class Produk {
  private array $data = [];
  public function __construct(private string $nama, private int $harga) {}
  public function __toString(): string {
    return $this->nama . ": Rp" . number_format($this->harga, 0, ",", ".");
  }
  public function __get(string $kunci): mixed {
    return $this->data[$kunci] ?? null;
  }
  public function __set(string $kunci, mixed $nilai): void {
    $this->data[$kunci] = $nilai;
  }
}
$p = new Produk("Buku", 45000);
$p->stok = 12;
echo $p . " (stok " . $p->stok . ")";
```
```out
Buku: Rp45.000 (stok 12)
```
: __toString() :: Dipanggil saat objek dipakai sebagai teks: echo, gabung string, interpolasi. Wajib mengembalikan string dan tidak boleh melempar exception.
: __get / __set :: Dipanggil saat membaca/menulis properti yang tidak terdefinisi atau tidak bisa diakses dari scope itu, misalnya properti private dari luar.
: __call dan __callStatic :: Dipanggil untuk method yang tidak ada. Fondasi pola fluent dan proxy; pembacanya harus menebak method apa yang tersedia.
: __invoke() :: Membuat objek bisa dipanggil seperti fungsi: $objek(...).
```php
class Pengali {
  public function __invoke(int $x): int { return $x * 2; }
}
$ganda = new Pengali();
echo $ganda(21);
```
```out
42
```
> Magic method mengorbankan keterbacaan: IDE, pencarian kode, dan pembaca tidak melihat method aslinya. Pakai yang bedah tepat: __toString dan __get/__set untuk data dinamis masuk akal, __call untuk API utama sebaiknya dihindari.
! __toString melempar error fatal | Exception lolos dari __toString. | PHP melarang __toString melempar; kesalahan di dalamnya menjadi fatal yang tidak bisa ditangkap di pemanggil. | Tangani sendiri di dalam __toString dan kembalikan string cadangan.
?? php-magic-tostring | isi | Nama spesialnya | 20
Lengkapi supaya objek bisa dicetak sebagai teks lewat echo.
```start
class Produk {
  public function __construct(private string $nama) {}
  public function ___(): string {
    return $this->nama;
  }
}
```
```solve
class Produk {
  public function __construct(private string $nama) {}
  public function __toString(): string {
    return $this->nama;
  }
}
```
~ function __toString( :: Nama ajaibnya __toString
* Method penanda teksnya bernama __toString.
?? php-magic-get | perbaiki | Kunci hilang bukan warning | 20
__get melempar warning untuk kunci yang tidak ada karena membaca indeks kosong. Kembalikan null dengan aman.
```start
class Produk {
  private array $data = [];
  public function __get(string $kunci): mixed {
    return $this->data[$kunci];
  }
}
```
```solve
class Produk {
  private array $data = [];
  public function __get(string $kunci): mixed {
    return $this->data[$kunci] ?? null;
  }
}
```
~ ?? null :: Aman untuk kunci yang hilang
* Operator ?? membaca tanpa warning.
## php-interface-spl | Interface koleksi bawaan PHP | IteratorAggregate, ArrayAccess, Countable, Stringable: kontrak yang membuat class berperilaku seperti koleksi. | 10 | itagg,arrayaccess,countable,stringable,interfaces
PHP membawa interface khusus koleksi. Begitu class mengimplementasikannya, class itu langsung bisa di-foreach, diakses seperti array, dihitung, dan dicetak — tanpa perubahan apa pun di kode pemakainya.
```php
class Keranjang implements IteratorAggregate, Countable {
  private array $isi = [];
  public function tambah(string $nama): void { $this->isi[] = $nama; }
  public function getIterator(): Iterator {
    return new ArrayIterator($this->isi);
  }
  public function count(): int { return count($this->isi); }
}
$k = new Keranjang();
$k->tambah("Buku");
$k->tambah("Pulpen");
foreach ($k as $item) echo $item . " ";
echo "(" . count($k) . " item)";
```
```out
Buku Pulpen (2 item)
```
: IteratorAggregate :: Cukup getIterator() yang mengembalikan Traversable. foreach dan iterator_to_array() langsung bekerja.
: Countable :: count($objek) memanggil count()-mu. Tanpa ini, count() atas objek selalu 1.
: ArrayAccess :: $objek["kunci"] untuk baca/tulis/hapus: offsetExists, offsetGet, offsetSet, offsetUnset.
: Stringable :: Interface penanda: class ini punya __toString(). Class dengan __toString otomatis dianggap Stringable sejak PHP 8.0.
```php
class Rak implements ArrayAccess {
  private array $data = [];
  public function offsetExists(mixed $k): bool { return isset($this->data[$k]); }
  public function offsetGet(mixed $k): mixed { return $this->data[$k] ?? null; }
  public function offsetSet(mixed $k, mixed $v): void { $this->data[$k] = $v; }
  public function offsetUnset(mixed $k): void { unset($this->data[$k]); }
}
$rak = new Rak();
$rak["novel"] = "Laskar Pelangi";
echo $rak["novel"];
```
```out
Laskar Pelangi
```
> Kamu jarang menulis implements Stringable sendiri: ia cukup sebagai tipe di deklarasi parameter dan kembalian. Yang mengetik langsung biasanya IteratorAggregate dan Countable.
! foreach mengulang properti public | Class tidak mengimplementasikan IteratorAggregate. | foreach atas objek mengulang properti yang terlihat. | Implementasikan IteratorAggregate dan kembalikan iterator dari getIterator().
! count() selalu 1 | Class tidak mengimplementasikan Countable. | Objek tidak punya ukuran bawaan. | Implementasikan Countable dengan method count().
?? php-interface-iterator | isi | Kembalikan iterator | 20
Lengkapi tipe kembalian dan iteratornya untuk IteratorAggregate.
```start
class Keranjang implements IteratorAggregate {
  public function __construct(private array $isi) {}
  public function getIterator(): ___ {
    return new ArrayIterator($this->isi);
  }
}
```
```solve
class Keranjang implements IteratorAggregate {
  public function __construct(private array $isi) {}
  public function getIterator(): Iterator {
    return new ArrayIterator($this->isi);
  }
}
```
~ : Iterator { :: Tipe kembalian Traversable
~ new ArrayIterator( :: Membungkus isi menjadi iterator
* ArrayIterator membungkus array menjadi Traversable.
?? php-interface-count | perbaiki | count() selalu 1 | 20
count($keranjang) selalu 1 karena class-nya belum Countable, padahal method count() sudah ada. Tambahkan interface yang tepat.
```start
class Keranjang implements IteratorAggregate {
  private array $isi = [];
  public function count(): int { return count($this->isi); }
}
```
```solve
class Keranjang implements IteratorAggregate, Countable {
  private array $isi = [];
  public function count(): int { return count($this->isi); }
}
```
~ implements IteratorAggregate, Countable :: Countable ditambahkan
* Interface untuk count() adalah Countable.
## php-spl-struktur | Struktur data SPL | SplStack, SplQueue, SplObjectStorage, dan SplPriorityQueue siap pakai. | 10 | splstack,splqueue,splobj,splpq
SPL (Standard PHP Library) membawa struktur data klasik yang dibungkus rapi di atas array dan objek. Kamu tidak perlu mengimplementasikannya sendiri.
```php
$stack = new SplStack();
$stack->push("Buku");
$stack->push("Pulpen");
echo $stack->pop() . "\n";
echo $stack->pop();
```
```out
Pulpen
Buku
```
```php
$antrean = new SplPriorityQueue();
$antrean->insert("biasa", 1);
$antrean->insert("penting", 10);
$antrean->insert("darurat", 100);
echo $antrean->extract();
```
```out
darurat
```
: SplStack :: LIFO: terakhir masuk, pertama keluar. push, pop, top, isEmpty.
: SplQueue :: FIFO: pertama masuk, pertama keluar. enqueue, dequeue.
: SplPriorityQueue :: extract() mengambil prioritas tertinggi. insert(nilai, prioritas).
: SplObjectStorage :: Peta berkey objek: tempelkan data ke objek tanpa mengubah objeknya. $storage[$objek] = $data.
```php
$buku = new stdClass();
$buku->judul = "Laskar Pelangi";
$catatan = new SplObjectStorage();
$catatan[$buku] = "dibaca 3x";
echo $catatan[$buku];
```
```out
dibaca 3x
```
> Untuk kebanyakan kasus array dan usort() sudah cukup. SPL menang saat masalahnya memang struktur: antrean prioritas dinamis, atau data tambahan per objek yang tidak mau kamu tulis ke objeknya.
! Prioritas sama urutannya berubah-ubah | SplPriorityQueue tidak menjamin urutan untuk prioritas yang sama. | Dua item berprioritas sama keluar dalam urutan tak tentu. | Tambahkan tie-breaker, misalnya pecahan dari counter yang selalu naik.
?? php-spl-antre | isi | Antrean FIFO | 20
Lengkapi supaya "Buku" yang pertama masuk adalah yang pertama keluar.
```start
$antrean = new SplQueue();
$antrean->___("Buku");
$antrean->enqueue("Pulpen");
echo $antrean->___();
```
```solve
$antrean = new SplQueue();
$antrean->enqueue("Buku");
$antrean->enqueue("Pulpen");
echo $antrean->dequeue();
```
~ ->enqueue( :: Masuk antrean
~ ->dequeue( :: Keluar pertama masuk
* FIFO: enqueue masuk, dequeue keluar dari depan.
?? php-spl-salah | perbaiki | pop pada queue | 20
Kode ini memanggil pop() pada SplQueue, yang tidak punya method itu. FIFO keluar lewat dequeue().
```start
$antrean = new SplQueue();
$antrean->enqueue("Buku");
$antrean->enqueue("Pulpen");
echo $antrean->pop();
```
```solve
$antrean = new SplQueue();
$antrean->enqueue("Buku");
$antrean->enqueue("Pulpen");
echo $antrean->dequeue();
```
~ ->dequeue() :: Cara keluar FIFO
!~ ->pop() :: pop itu milik stack
* SplQueue memakai dequeue, bukan pop.
## php-lsb | Late static binding: static:: melawan self:: | Bedanya self:: dan static:: yang baru terasa saat ada pewarisan. | 8 | lsb,static,inheritance
Untuk method static, `self::` dan `static::` terlihat sama. Bedanya meledak saat subclass memanggilnya: self:: selalu class tempat kode itu **ditulis**, sedangkan static:: adalah class yang **sebenarnya dipanggil** — inilah late static binding.
```php
class Produk {
  public static function labelSelf(): string {
    return self::class;
  }
  public static function labelStatic(): string {
    return static::class;
  }
}
class Buku extends Produk {}

echo Produk::labelSelf() . "\n";
echo Buku::labelSelf() . "\n";
echo Buku::labelStatic();
```
```out
Produk
Produk
Buku
```
: self:: :: Class asal kode. Buku::labelSelf() tetap menjawab "Produk".
: static:: :: Class pemanggil sesungguhnya. Buku::labelStatic() menjawab "Buku".
: Pola yang sama untuk konstanta :: static::SATUAN membaca konstanta milik subclass; self::SATUAN membaca milik class asal.
```php
class Produk {
  public const SATUAN = "pcs";
  public static function info(): string {
    return "dijual per " . static::SATUAN;
  }
}
class Buku extends Produk {
  public const SATUAN = "eksemplar";
}
echo Buku::info();
```
```out
dijual per eksemplar
```
> Aturan praktisnya: helper di class induk yang bergantung pada identitas subclass (konstanta, nama class, factory) memakai static::. self:: hanya bila memang kelas asal yang dimaksud selamanya.
! Override subclass tidak berpengaruh | Method induk memakai self::. | self:: mengunci ke class asal, bukan ke yang dipanggil. | Ganti self:: menjadi static:: untuk bagian yang harus mengikuti subclass.
?? php-lsb-teks | isi | static:: yang sebenarnya | 20
Lengkapi supaya label mengikuti class yang dipanggil, bukan class asal kodenya.
```start
class Produk {
  public static function label(): string {
    return ___::class;
  }
}
```
```solve
class Produk {
  public static function label(): string {
    return static::class;
  }
}
```
~ return static::class; :: Mengikuti pemanggil
* Late binding ditulis static, bukan self.
?? php-lsb-satuan | perbaiki | Satuan subclass | 20
info() selalu berkata "pcs" juga untuk Buku, karena satuannya dibaca dari self::. Ganti agar mengikuti konstanta subclass.
```start
class Produk {
  public const SATUAN = "pcs";
  public static function info(): string {
    return "dijual per " . self::SATUAN;
  }
}
```
```solve
class Produk {
  public const SATUAN = "pcs";
  public static function info(): string {
    return "dijual per " . static::SATUAN;
  }
}
```
~ static::SATUAN :: Konstanta mengikuti subclass
!~ self::SATUAN :: self:: dibuang
* static:: membaca konstanta milik class yang dipanggil.
## php-weakmap | WeakMap: peta berkey objek | Kunci objek yang boleh dikumpulkan GC bersama datanya, seperti WeakMap di JavaScript. | 8 | weakmap
Sama seperti WeakMap di JavaScript (materi Memori di JavaScript Lanjutan), **WeakMap** PHP memetakan objek ke data, tetapi entri boleh hilang sendiri begitu objeknya tidak dipegang referensi kuat di tempat lain.
```php
class Pengguna { public function __construct(public string $nama) {} }

$sesi = new WeakMap();
$ani = new Pengguna("Ani");
$sesi[$ani] = ["masuk" => true];
echo $sesi[$ani]["masuk"] ? "aktif" : "tidak";
```
```out
aktif
```
: $map[$objek] = data :: Seperti array, tetapi kuncinya wajib objek.
: Hilang bersama objeknya :: Begitu variabel kuat terakhir ke objeknya lepas, GC boleh mengumpulkannya dan entri WeakMap ikut lenyap. Berbeda dengan SplObjectStorage yang menahan objeknya.
: isset($map[$objek]) dan unset :: Memeriksa dan membuang entri. WeakMap tidak mendukung count().
> Pasangan yang tepat: metadata yang melekat seumur hidup objek, seperti data sesi per objek pengguna atau cache hitungan yang mahal. Pegang referensi kuat ke objeknya di tempat lain selama ia masih dipakai; WeakMap saja tidak menahannya.
! Data hilang sendiri | Objek hanya dipegang WeakMap itu saja. | WeakMap tidak menahan objek dari GC, di situlah bedanya dengan array biasa. | Pegang objeknya juga di variabel atau koleksi kuat selama dipakai.
?? php-weakmap-buat | isi | Peta lemah | 20
Lengkapi supaya catatan dibuat sebagai WeakMap dan buku menjadi kuncinya.
```start
$catatan = new ___();
$buku = new Buku("Laskar Pelangi");
$catatan[$buku] = "favorit";
```
```solve
$catatan = new WeakMap();
$buku = new Buku("Laskar Pelangi");
$catatan[$buku] = "favorit";
```
~ new WeakMap() :: Peta berkey objek
* Kelasnya WeakMap, kunci berupa objek.
?? php-weakmap-bocor | perbaiki | Cache yang menahan objek | 20
Cache array ini menahan semua objek selamanya lewat id-nya. Ganti menjadi WeakMap dengan kunci objek langsung, supaya entri ikut hilang saat objeknya mati.
```start
class Pengguna { public function __construct(public string $nama) {} }
$cache = [];
$ani = new Pengguna("Ani");
$cache[spl_object_id($ani)] = "data";
$ani = null;
```
```solve
class Pengguna { public function __construct(public string $nama) {} }
$cache = new WeakMap();
$ani = new Pengguna("Ani");
$cache[$ani] = "data";
$ani = null;
```
~ new WeakMap() :: Cache lemah
!~ spl_object_id :: Id manual dibuang
* Kunci WeakMap adalah objeknya sendiri.
## php-fiber | Fiber: jeda di tengah fungsi | Fiber::suspend menghentikan fungsi biasa dan melanjutkan lagi dari titik yang sama. | 8 | fiber,generators
Generator menjeda dengan yield untuk menghasilkan nilai. **Fiber** lebih umum: fungsi biasa bisa berhenti di tengah lewat `Fiber::suspend()`, menyerahkan satu nilai ke pemanggil, lalu dilanjutkan lagi persis dari titik itu — fondasi concurrency satu thread di PHP.
```php
$fiber = new Fiber(function () {
  $hasil = Fiber::suspend("siap");
  return "lanjut: " . $hasil;
});
echo $fiber->start() . "\n";
echo $fiber->resume("data") . "\n";
```
```out
siap
lanjut: data
```
: new Fiber(function) :: Bungkus fungsi. Belum berjalan sampai start() dipanggil.
: Fiber::suspend($nilai) :: Berhenti di tengah; $nilai menjadi hasil start()/resume() pemanggil, dan nilai yang dikirim resume() menjadi nilai kembalinya.
: start($arg) dan resume($arg) :: Menjalankan pertama kali, lalu melanjutkan. Fiber hanya boleh di-start sekali.
: isSuspended() dan isTerminated() :: Memeriksa keadaan fiber saat ini.
> Untuk sekadar menghasilkan daftar satu-satu, generator cukup. Fiber dipakai sebagai fondasi: beberapa fiber bergantian di satu thread untuk menunggu I/O, yang menjadi dasar async/await ala coroutine.
! Fatal error: suspend di luar fiber | Fiber::suspend dipanggil bukan di dalam kallback Fiber. | suspend hanya bekerja dalam konteks fiber yang sedang berjalan. | Bungkus kodenya dalam new Fiber(...).
?? php-fiber-jeda | isi | Jeda di tengah | 20
Lengkapi supaya fungsi fiber berhenti sejenak dengan nilai "jeda".
```start
$fiber = new Fiber(function () {
  $nilai = Fiber::___("jeda");
  return $nilai;
});
```
```solve
$fiber = new Fiber(function () {
  $nilai = Fiber::suspend("jeda");
  return $nilai;
});
```
~ Fiber::suspend( :: Berhenti dan menyerahkan nilai
* Berhentinya bernama Fiber::suspend.
?? php-fiber-lanjut | perbaiki | start hanya sekali | 20
start() kedua melempar galat karena fiber hanya boleh di-start sekali. Lanjutkan dengan resume().
```start
$fiber = new Fiber(function () {
  Fiber::suspend("siap");
  return "selesai";
});
echo $fiber->start() . "\n";
echo $fiber->start() . "\n";
```
```solve
$fiber = new Fiber(function () {
  Fiber::suspend("siap");
  return "selesai";
});
echo $fiber->start() . "\n";
echo $fiber->resume() . "\n";
```
~ ->resume() :: Melanjutkan dari titik jeda
* Setelah start pertama, lanjutannya resume().
## php-randomizer | Random\Randomizer | Engine acak yang bisa diganti, dari kriptografis sampai seeded untuk tes. | 8 | randomizer,random
`random_int` sudah aman untuk satu angka. Namespace **Random** (PHP 8.2+) merapikannya: satu kelas Randomizer dengan engine yang bisa diganti, dari sumber kriptografis sistem sampai engine seeded yang urutannya selalu sama.
```php
use Random\Randomizer;

$acak = new Randomizer();
$dadu = $acak->getInt(1, 6);
$nama = $acak->pick(["Buku", "Pensil", "Tas", "Topi"]);
```
Keluaran contoh: satu angka antara 1 dan 6, dan satu nama dari daftar. Angkanya sengaja tidak ditulis di materi karena memang acak setiap jalan.
: new Randomizer() :: Tanpa argumen memakai engine kriptografis bawaan sistem.
: getInt(min, maks) :: Dua-duanya inklusif, tanpa bias seperti modulo manual.
: pick(array) :: Satu elemen acak. Saudaranya shuffle() untuk mengacak urutan array.
: getBytes(n) :: n byte acak kriptografis, bahan token dan kunci sesi.
### Engine seeded untuk tes
```php
use Random\Engine\Xoshiro256StarStar;
use Random\Randomizer;

$acak = new Randomizer(new Xoshiro256StarStar(1234));
```
Seed yang sama menghasilkan urutan acak yang sama persis setiap kali. Itu emas untuk tes dan reproduksi bug, dan racun untuk keamanan: jangan dipakai untuk token.
> rand() lawas dan array_rand jangan untuk undian, token, atau sandi sekali pakai: distribusinya miring dan mudah ditebak. Randomizer adalah pintu tunggal menuju semua keacakan yang benar.
! Hasil "acak" selalu sama tiap jalan | Engine seeded dipakai di produksi. | Urutan dari seed yang sama bersifat deterministik. | Seeded hanya untuk tes; produksi memakai Randomizer() tanpa argumen.
?? php-random-isi | isi | Dadu yang jujur | 20
Lengkapi supaya dadu dilempar antara 1 dan 6 inklusif lewat Randomizer.
```start
$acak = new Randomizer();
$dadu = $acak->___(1, 6);
```
```solve
$acak = new Randomizer();
$dadu = $acak->getInt(1, 6);
```
~ ->getInt(1, 6) :: Inklusif tanpa bias
* getInt(1, 6) untuk dadu yang jujur.
?? php-random-ganti | perbaiki | Tinggalkan rand() | 20
Dua pemanggilan rand() ini miring distribusinya, dan memilih elemen butuh hitung manual yang berisiko meleset. Ganti dengan Randomizer dan pick().
```start
$dadu = rand(1, 6);
$nama = $pilihan[rand(0, count($pilihan) - 1)];
```
```solve
$acak = new Randomizer();
$dadu = $acak->getInt(1, 6);
$nama = $acak->pick($pilihan);
```
~ new Randomizer() :: Pintu tunggal keacakan
~ ->pick( :: Memilih elemen langsung
!~ rand( :: rand() lama dibuang
* pick() memilih elemennya untukmu, tanpa indeks manual.
# Data, alat, dan berkas
## php-enkripsi | Enkripsi dengan sodium dan openssl | password_hash untuk sandi; sodium atau openssl untuk data yang harus bisa dibuka lagi. | 9 | sodium,openssl,passwordhash
`password_hash` (sudah kamu pelajari) bersifat satu arah: cocok untuk sandi yang hanya perlu diverifikasi. Untuk data yang harus bisa dibaca lagi — pesan rahasia, token, catatan — butuh enkripsi dua arah. **libsodium** adalah pilihan modern yang direkomendasikan PHP, dan **OpenSSL** menangani format algoritme generik.
```php
$pesan = "Catatan rapat rahasia";
$kunci = sodium_crypto_secretbox_keygen();
$nonce = random_bytes(SODIUM_CRYPTO_SECRETBOX_NONCEBYTES);
$cipher = sodium_crypto_secretbox($pesan, $nonce, $kunci);
$terbuka = sodium_crypto_secretbox_open($cipher, $nonce, $kunci);
echo $terbuka;
```
```out
Catatan rapat rahasia
```
: sodium_crypto_secretbox :: Enkripsi simetris terautentikasi dengan satu kunci bersama. Dekripsi memakai sahabatnya secretbox_open.
: nonce wajib unik :: Pasangan (kunci, nonce) tidak boleh dipakai dua kali untuk pesan berbeda. Karena itu nonce baru dari random_bytes setiap pesan, dan disimpan bersama ciphertext-nya.
: Kunci dari environment :: Kunci rahasia jangan tertulis di kode atau git. Ambil dari getenv atau secret manager, sama seperti sandi SMTP di materi mail.
```php
$cipher = openssl_encrypt($pesan, "aes-256-gcm", $kunci, OPENSSL_RAW_DATA, $iv, $tag);
$terbuka = openssl_decrypt($cipher, "aes-256-gcm", $kunci, OPENSSL_RAW_DATA, $iv, $tag);
```
: openssl_encrypt :: Nama algoritme sebagai string, misalnya aes-256-gcm. Mode GCM mengembalikan tag autentikasi lewat variabel referensi $tag yang harus disimpan juga.
> Enkripsi level aplikasi melengkapi TLS saat data transit dan kontrol akses, bukan menggantikannya. Dan sandi pengguna tetap password_hash: jangan pernah mengenkripsi sandi dengan kunci reversible lalu menyimpannya.
! Ciphertext bocor makna | Nonce dipakai ulang dengan kunci yang sama. | secretbox dengan nonce sama untuk dua pesan berbeda. | random_bytes baru tiap pesan, simpan (nonce, tag) bersama ciphertext.
! Kunci ikut ter-commit ke git | Kunci tertulis langsung di kode sumber. | Praktik cepat yang bocor permanen di riwayat git. | Pindah ke environment/secret manager, dan anggap kunci lama sudah bocor: rotasi.
?? php-enkripsi-pasangan | isi | Enkripsi lalu buka | 20
Lengkapi pemanggilan secretbox supaya $cipher terisi dari $pesan.
```start
$cipher = ___($pesan, $nonce, $kunci);
echo sodium_crypto_secretbox_open($cipher, $nonce, $kunci);
```
```solve
$cipher = sodium_crypto_secretbox($pesan, $nonce, $kunci);
echo sodium_crypto_secretbox_open($cipher, $nonce, $kunci);
```
~ sodium_crypto_secretbox( :: Enkripsinya secretbox, bukan open-nya
* secretbox mengenkripsi, secretbox_open membuka. Yang diminta baris ini yang pertama.
?? php-enkripsi-kunci | perbaiki | Kunci di kode | 20
Kunci enkripsi tertulis hex telanjang di kode. Pindahkan pembacaannya ke environment.
```start
$kunci = hex2bin("a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2");
```
```solve
$kunci = hex2bin(getenv("ENKRIPSI_KEY"));
```
~ getenv("ENKRIPSI_KEY") :: Kunci dari environment
!~ a1b2c3d4 :: Hex telanjang dibuang
* Pola yang sama dengan sandi SMTP: getenv().
## php-cli | Skrip PHP di terminal | $argv, getopt, STDIN, dan readline untuk alat baris perintah. | 9 | argv,getopt,readline,streams
PHP bukan hanya web. Skrip CLI adalah cara tercepat membuat alat kecil: migrasi data, laporan, pengingat. Ia dibaca baris pertama dengan shebang, lalu argumen dari terminal.
```php
#!/usr/bin/env php
<?php
$nama = $argv[1] ?? "pengunjung";
echo "Halo, {$nama}!";
```
```bash
php sapa.php Budi
```
```out
Halo, Budi!
```
: $argv dan $argc :: Array argumen program. $argv[0] adalah nama skripnya sendiri; argumen pengguna mulai $argv[1]. $argc jumlahnya.
: getopt("", ["nama:", "sapaan::"]) :: Parsing opsi flag. Titik dua satu: wajib nilai. Titik dua dua: nilai opsional, dan hanya bisa ditulis --sapaan=Halo.
: readline("prompt") :: Membaca satu baris interaktif dengan prompt dan riwayat panah atas. Mengembalikan string tanpa newline, atau false saat EOF (Ctrl+D).
```php
$opsi = getopt("", ["nama:", "sapaan::"]);
$nama = $opsi["nama"] ?? "pengunjung";
echo ($opsi["sapaan"] ?? "Halo") . ", {$nama}!";
```
> STDIN dan fgets(STDIN) membaca dari terminal juga, tanpa prompt dan riwayat bawaannya readline. Pisahkan logika inti dari muka CLI: fungsi jangan langsung echo, kembalikan nilai, supaya bisa dites dan dipakai ulang dari web.
! Warning: Undefined array key 1 | Skrip dijalankan tanpa argumen. | $argv[1] dibaca telanjang. | Beri cadangan dengan ?? seperti contoh di atas.
! Opsi opsional tidak tertangkap | Ditulis terpisah dengan spasi untuk opsi ::. | getopt hanya menerima bentuk --sapaan=Halo untuk nilai opsional. | Pakai tanda = untuk opsi bernilai opsional.
?? php-cli-argumen | isi | Argumen pertama pengguna | 20
Lengkapi supaya nama dari terminal diambil dari posisi argumen yang benar.
```start
$nama = $argv[___] ?? "pengunjung";
echo "Halo, {$nama}!";
```
```solve
$nama = $argv[1] ?? "pengunjung";
echo "Halo, {$nama}!";
```
~ $argv[1] :: Argumen pertama pengguna ada di indeks 1
* $argv[0] adalah nama skripnya sendiri. Pengguna mulai di 1.
?? php-cli-cadangan | perbaiki | Tanpa argumen jangan warning | 20
Skrip mengeluarkan warning bila dijalankan tanpa argumen karena $argv[1] dibaca telanjang. Beri nilai cadangan "pengunjung".
```start
$nama = $argv[1];
echo "Halo, {$nama}!";
```
```solve
$nama = $argv[1] ?? "pengunjung";
echo "Halo, {$nama}!";
```
~ ?? "pengunjung" :: Cadangan bila kosong
* Pola $argv[1] ?? "pengunjung" yang sama seperti contoh materi.
## php-serialize | Bahaya serialize, var_export, dan json_validate | serialize untuk data internal, JSON untuk yang berpindah, dan jangan unserialize input luar. | 9 | serialize,unserialize,varexport,jsonvalidate
`serialize()` mengubah array/objek menjadi string lengkap dengan tipe dan nama kelasnya. Berguna untuk cache internal. Berbahaya besar bila stringnya berasal dari luar.
```php
$produk = ["nama" => "Buku", "harga" => 45000];
echo serialize($produk);
```
```out
a:2:{s:4:"nama";s:4:"Buku";s:5:"harga";i:45000;}
```
: serialize($nilai) :: String representasi nilai. Membaca kembali memakai unserialize yang memicu __wakeup dan __unserialize pada kelas yang disebut string-nya.
: unserialize hanya untuk datamu sendiri :: String jahat bisa memicu rantai method dari kelas mana pun yang dimuat aplikasi dan mencapai eksekusi kode (object injection). Input pengguna tidak pernah boleh masuk ke sini.
: var_export($nilai, true) :: Kode PHP yang mewakili nilai itu. Argumen true mengembalikannya sebagai string supaya bisa ditulis ke berkas konfigurasi/cache, bukan langsung dicetak.
: json_validate($teks) :: PHP 8.3+: periksa JSON valid tanpa mendekode. Saudaranya json_decode dengan flag JSON_THROW_ON_ERROR.
```php
$aman = json_validate('{"nama":"Buku"}') ? "valid" : "tidak valid";
echo $aman;
```
```out
valid
```
> Untuk data yang berpindah antar sistem atau disimpan untuk dibaca orang lain, JSON adalah formatnya. serialize hanya untuk data internal yang tidak pernah disentuh input luar, dan bila terpaksa membaca data lama, batasi dengan allowed_classes.
! Object injection dari cookie/form | unserialize membaca string dari input pengguna. | String memuat nama kelas kelas berbahaya di aplikasimu. | Ganti formatnya menjadi JSON; untuk data lama pakai opsi allowed_classes secukupnya.
?? php-serialize-valid | isi | Validasi tanpa decode | 20
Lengkapi supaya JSON diperiksa validnya tanpa perlu didekode lebih dulu.
```start
$valid = ___('{"nama":"Buku"}');
echo $valid ? "valid" : "tidak valid";
```
```solve
$valid = json_validate('{"nama":"Buku"}');
echo $valid ? "valid" : "tidak valid";
```
~ json_validate( :: Memeriksa JSON versi modern
* Fungsi barunya json_validate, khusus untuk memeriksa.
?? php-serialize-ganti | perbaiki | JSON, bukan unserialize | 20
Data dari formulir diteruskan ke unserialize, celah object injection. Ganti cara bacanya menjadi JSON berbentuk array.
```start
$data = unserialize($_POST["data"]);
```
```solve
$data = json_decode($_POST["data"], true);
```
~ json_decode( :: Format JSON yang aman
!~ unserialize( :: unserialize dibuang
* Dari input luar selalu JSON. true agar hasilnya array.
## php-pest | Pest: testing yang ringkas | Sintaks it dan expect di atas PHPUnit, untuk test yang terbaca seperti kalimat. | 8 | pest,phpunit
Fondasinya tetap PHPUnit. **Pest** membungkusnya dengan sintaks ringkas ala RSpec: skenario ditulis dengan `it()`, assertion dengan `expect()` yang mengalir.
```bash
composer require --dev pestphp/pest
```
```php
it("menjumlahkan harga keranjang", function () {
  expect(total([12000, 3000]))->toBe(15000);
});

it("keranjang kosong berharga 0", function () {
  expect(total([]))->toBe(0);
});
```
: it("kalimat", fn) :: Satu skenario bernama deskripsi. beforeEach untuk setup bersama.
: expect($x)->toBe(15000) :: Identik (===). Saudara: toEqual (==), toBeGreaterThan, toContain, toThrow.
: with([...]) :: Dataset: satu test dijalankan untuk banyak baris input sekaligus.
```banding php
$this->assertSame(15000, total([12000, 3000]));
---
expect(total([12000, 3000]))->toBe(15000);
---
Keduanya PHPUnit di balik layar. Pest terbaca seperti kalimat hasil yang diharapkan.
```
> Pest tidak menggantikan PHPUnit: ia dikompilasi menjadi test PHPUnit. Pelajari PHPUnit dulu di materi pengujian, lalu pakai Pest untuk ringkasnya. Jalankan tesnya dengan vendor/bin/pest, bukan phpunit polos.
! Function it() not found | Menjalankan test Pest dengan phpunit biasa. | Pest belum di-bootstrap oleh runner biasa. | Jalankan vendor/bin/pest.
?? php-pest-expect | isi | Ketat dengan toBe | 20
Lengkapi assertion supaya memakai perbandingan identik toBe.
```start
it("menjumlahkan harga keranjang", function () {
  expect(total([12000, 3000]))->___(15000);
});
```
```solve
it("menjumlahkan harga keranjang", function () {
  expect(total([12000, 3000]))->toBe(15000);
});
```
~ ->toBe(15000) :: Identik, bukan sekadar sama
* toBe memeriksa ===, termasuk tipe.
?? php-pest-ketat | perbaiki | toEqual terlalu longgar | 20
toEqual memakai ==, sehingga string "15000" juga lolos. Ketatkan menjadi toBe.
```start
expect(total([12000, 3000]))->toEqual(15000);
```
```solve
expect(total([12000, 3000]))->toBe(15000);
```
~ ->toBe(15000) :: Ketat identik
!~ toEqual :: yang longgar dibuang
* Ganti toEqual menjadi toBe untuk perbandingan ketat.
## php-rector | Rector: refactor otomatis | Menulis ulang kode usang secara mekanis, dengan diff yang bisa direview. | 9 | rector,phpstan
Naik versi PHP dari 7.4 ke 8.x berarti ratusan perubahan mekanis: sintaks usang, pola lama yang kini punya pengganti. **Rector** menjalankan aturan refactor pada kodemu dan menulis ulang berkasnya. Hasilnya diff, yang selalu bisa kamu review sebelum diterima.
```bash
composer require --dev rector/rector
vendor/bin/rector process src --dry-run
```
Berkas rector.php di root proyek:
```php
<?php
use Rector\Config\RectorConfig;

return RectorConfig::configure()
    ->withPaths([__DIR__ . "/src"])
    ->withPhpSets(php82: true);
```
: --dry-run :: Tampilkan diff tanpa menulis apa pun. Selalu ini yang pertama: dry-run, perbaiki yang kurang, baru tulis.
: withPhpSets(php82: true) :: Aturan upgrade menuju versi PHP itu. Sets lain untuk code quality dan framework tertentu.
: Test hijau dulu :: Rector mengubah kode massal. Syarat kerja amannya: test lulus sebelum, dan commit kecil per batch supaya diff bisa dibaca.
> Pembagian kerja yang rapi: PHPStan menemukan masalah, Rector memperbaiki yang mekanis. Keduanya dipelajari di materi mutu Fullstack; di sini Rector-nya ditekuni sendiri.
! Diff raksasa tidak terbaca | Semua aturan dijalankan sekaligus ke seluruh proyek. | Perubahan menumpuk tanpa jeda review. | Jalankan per set atau per folder, dan jaga test tetap hijau di setiap batch.
?? php-rector-dry | isi | Lihat dulu, jangan tulis | 20
Lengkapi perintah supaya Rector hanya menampilkan diff tanpa menulis.
```start
vendor/bin/rector process src --___
```
```solve
vendor/bin/rector process src --dry-run
```
~ --dry-run :: Mode aman tampilkan diff
* --dry-run selalu mendahului penulisan sungguhan.
?? php-rector-set | perbaiki | Aktifkan set PHP 8.4 | 20
Konfigurasi ini belum punya set versi PHP, jadi tidak ada aturan upgrade yang jalan. Tambahkan set php84.
```start
return RectorConfig::configure()
    ->withPaths([__DIR__ . "/src"]);
```
```solve
return RectorConfig::configure()
    ->withPaths([__DIR__ . "/src"])
    ->withPhpSets(php84: true);
```
~ withPhpSets(php84: true) :: Set PHP 8.4 aktif
* withPhpSets(php84: true) menambah aturan upgrade 8.4.
## php-zip-gd | ZipArchive dan gambar dengan GD | Membundel berkas menjadi zip, dan menggambar gambar piksel demi piksel. | 10 | ziparchive,gd
Dua pustaka bawaan yang jadi kebutuhan terakhir: **ZipArchive** untuk bundel berkas, dan **GD** untuk mengolah gambar.
```php
$zip = new ZipArchive();
$zip->open("laporan.zip", ZipArchive::CREATE | ZipArchive::OVERWRITE);
$zip->addFromString("ringkas.txt", "Isi laporan");
$zip->addFile("gambar/logo.png", "logo.png");
$zip->close();
```
: ZipArchive::CREATE dan OVERWRITE :: Buat bila belum ada, timpa bila sudah. Tanpa OVERWRITE entri lama menumpuk diam-diam.
: addFromString(nama, isi) :: Tambah berkas dari string di memori, tanpa berkas di disk.
: addFile(sumber, namaDiZip) :: Dari disk, dan nama kedua menentukan jalur file di dalam zip.
: close() wajib :: Zip baru benar-benar tertulis saat close(). Tanpa itu hasilnya zip kosong.
```php
$img = imagecreatetruecolor(300, 160);
$putih = imagecolorallocate($img, 255, 255, 255);
imagefill($img, 0, 0, $putih);
$teal = imagecolorallocate($img, 15, 118, 110);
imagestring($img, 5, 20, 70, "Kedai Sabrina", $teal);
imagepng($img, "banner.png");
imagedestroy($img);
```
: imagecreatetruecolor(w, h) :: Kanvas gambar baru. imagecolorallocate($img, r, g, b) membuat warna untuk dipakai.
: imagestring($img, font, x, y, teks, warna) :: Font bitmap bawaan nomor 1 sampai 5. Untuk font TTF sungguhan ada imagettftext.
: imagepng($img, berkas) :: Tulis sebagai PNG (imagejpeg untuk JPG). imagedestroy melepas memori gambarnya.
> GD melihat gambar sebagai piksel: ia bisa resize, crop, dan thumbnail, tetapi tidak membaca metadata EXIF seperti orientasi kamera. Gambar dari pengguna selalu divalidasi tipenya lebih dulu, materi upload di PHP dasar.
! Zip kosong walau sudah addFile | close() tidak pernah dipanggil. | Arsip ditulis ke disk saat close. | Panggil $zip->close() setelah semua add.
! Teks GD tidak terlihat | Warna teks sama dengan latar, atau font di luar rentang 1-5. | imagecolorallocate menghasilkan warna yang tidak terlihat di atas fill-nya. | Pilih warna kontras terhadap latar dan font 1-5 untuk imagestring.
?? php-zip-create | isi | Buat dan timpa | 20
Lengkapi supaya arsip dibuat bila belum ada.
```start
$zip = new ZipArchive();
$zip->open("laporan.zip", ZipArchive::___ | ZipArchive::OVERWRITE);
```
```solve
$zip = new ZipArchive();
$zip->open("laporan.zip", ZipArchive::CREATE | ZipArchive::OVERWRITE);
```
~ ZipArchive::CREATE :: Buat arsip baru
* Konstanta pembuatnya CREATE, pasangannya OVERWRITE.
?? php-zip-tutup | perbaiki | Tutup arsipnya | 20
Arsipnya kosong karena tidak pernah ditutup, padahal semua entri sudah ditambah. Tambahkan penutupnya sebelum echo selesai.
```start
$zip = new ZipArchive();
$zip->open("laporan.zip", ZipArchive::CREATE | ZipArchive::OVERWRITE);
$zip->addFromString("ringkas.txt", "Isi laporan");
echo "selesai";
```
```solve
$zip = new ZipArchive();
$zip->open("laporan.zip", ZipArchive::CREATE | ZipArchive::OVERWRITE);
$zip->addFromString("ringkas.txt", "Isi laporan");
$zip->close();
echo "selesai";
```
~ $zip->close() :: Menulis arsip ke disk
* ZipArchive menulis hasilnya saat close() dipanggil.

