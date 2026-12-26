# Nilai dan variabel
## php-variabel | Variabel dan konstanta | Menyimpan nilai dan memberi nama yang jelas. | 8 | variables,constants
Variabel diawali tanda `$`. Tidak perlu kata seperti `let` atau `var`. Variabel ada begitu diisi.
```php
<?php

$nama = "Kopi susu";
$harga = 18000;
$harga = 20000;

echo "$nama: $harga\n";
```
```out
Kopi susu: 20000
```
: $nama = … :: Menyimpan nilai di sebelah kanan ke nama di kiri.
: $harga yang kedua :: Nilai lama diganti.
### Aturan nama
- Diawali huruf atau garis bawah, bukan angka. `$2kopi` tidak sah.
- Boleh berisi huruf, angka, dan garis bawah.
- Dua gaya yang umum: `$totalHarga` dan `$total_harga`. Pilih satu untuk seluruh proyek.
- Pakai nama yang menjelaskan isi. `$umur` lebih baik daripada `$u`.
### Menggabungkan cara singkat
```php
<?php

$total = 10000;
$total += 5000;
$total -= 2000;

$pesan = "Kopi";
$pesan .= " susu";

$antrean = 1;
$antrean++;

echo $total, " / ", $pesan, " / ", $antrean, "\n";
```
```out
13000 / Kopi susu / 2
```
: += -= *= /= :: Hitung, lalu simpan kembali.
: .= :: Menyambung teks ke belakang.
: ++ dan -- :: Tambah atau kurangi satu.
### Konstanta
Untuk nilai yang tidak pernah berubah, pakai `const`. Namanya tanpa `$` dan biasanya huruf besar.
```php
<?php

const PAJAK = 0.11;
const NAMA_KEDAI = "Kedai Sabrina";

echo NAMA_KEDAI, ": pajak ", PAJAK * 100, "%\n";
```
```out
Kedai Sabrina: pajak 11%
```
Mencoba mengisi ulang konstanta langsung menimbulkan kesalahan.
### Nilai disalin
```php
<?php

$a = [1, 2];
$b = $a;
$b[] = 3;

echo count($a), " dan ", count($b), "\n";
```
```out
2 dan 3
```
Mengisi `$b = $a` membuat salinan, termasuk untuk array. Ini berbeda dari JavaScript, yang membuat keduanya menunjuk array yang sama. Pengecualiannya adalah objek, dibahas di bab kelas.
### Memeriksa dan menghapus
: isset($x) :: `true` kalau variabel ada dan isinya bukan `null`.
: unset($x) :: Menghapus variabel.
: $x ?? "cadangan" :: Memakai cadangan kalau `$x` tidak ada atau `null`.
```php
<?php

echo $promo ?? "Tidak ada promo", "\n";
$promo = "Beli 2 gratis 1";
echo $promo ?? "Tidak ada promo", "\n";
```
```out
Tidak ada promo
Beli 2 gratis 1
```
! Undefined variable $totl | Variabel dibaca sebelum diisi. | Paling sering salah ketik nama. | Samakan ejaannya, termasuk huruf besar dan kecil.
?? php-variabel-isi | tulis | Menyimpan pesanan | 15
Buat `$menu` berisi `"Teh"` dan `$jumlah` berisi angka `3`. Tambahkan 1 ke `$jumlah` memakai `++`.
```solve
<?php

$menu = "Teh";
$jumlah = 3;
$jumlah++;
```
~ $menu = "Teh"; :: Menu berisi Teh
~ $jumlah = 3; :: Jumlah berisi angka 3
~ $jumlah++ :: Jumlah ditambah satu
* Angka ditulis tanpa tanda kutip.
?? php-variabel-konstanta | perbaiki | Nilai yang tidak boleh berubah | 20
Ubah `$batas` menjadi konstanta `BATAS`, lalu sesuaikan pemakaiannya.
```start
<?php

$batas = 5;
echo $batas;
```
```solve
<?php

const BATAS = 5;
echo BATAS;
```
~ const BATAS = 5; :: Konstanta dibuat
~ echo BATAS; :: Konstanta dipakai tanpa tanda dolar
!~ $batas :: Variabel lama sudah tidak ada
* Konstanta tidak memakai `$`.
## php-tipe | Jenis nilai | int, float, string, bool, null, dan mengubah jenis. | 9 | types,juggling,strict
Setiap nilai punya jenis. PHP menentukannya dari cara kamu menulis.
```php
<?php

var_dump(5);
var_dump(5.0);
var_dump("5");
var_dump(true);
var_dump(null);
```
```out
int(5)
float(5)
string(1) "5"
bool(true)
NULL
```
: int :: Bilangan bulat.
: float :: Bilangan pecahan. Tanda desimalnya titik.
: string :: Teks.
: bool :: `true` atau `false`.
: null :: Sengaja kosong.
: array dan object :: Kumpulan nilai. Punya bab sendiri.
### PHP mengubah jenis sendiri
Kalau kamu menghitung teks yang berisi angka, PHP mengubahnya. Isian formulir selalu berupa teks, jadi ini sering terjadi.
```php
<?php

var_dump("10" + 5);
var_dump("10" . 5);

try {
    echo "sepuluh" + 5;
} catch (TypeError $e) {
    echo $e->getMessage(), "\n";
}
```
```out
int(15)
string(3) "105"
Unsupported operand types: string + int
```
`+` selalu menghitung, `.` selalu menyambung. Tidak ada kebingungan `"10" + 5` seperti di JavaScript.
### Mengubah dengan sengaja
```php
<?php

var_dump((int) "42 gelas");
var_dump((int) 7.9);
var_dump((string) 18000);
var_dump((bool) "0");
var_dump((bool) "false");
```
```out
int(42)
int(7)
string(5) "18000"
bool(false)
bool(true)
```
- `(int)` membuang angka di belakang koma, tidak membulatkan.
- `(int) "42 gelas"` menghasilkan 42 tanpa peringatan. Untuk memeriksa isian pengguna, jangan pakai cara ini. Pakai `filter_var`, dibahas di bab web.
### Yang dianggap false
`false`, `0`, `0.0`, `""`, `"0"`, `[]`, dan `null`. Selain itu dianggap `true`, termasuk teks `"false"` dan `"0.0"`.
### Mode ketat
Tulis `declare(strict_types=1);` di baris pertama. Fungsi akan menolak jenis yang salah, bukan mengubahnya diam-diam.
```php
<?php
declare(strict_types=1);

function gandakan(int $x): int
{
    return $x * 2;
}

try {
    echo gandakan("5");
} catch (TypeError $e) {
    echo "Ditolak: harus int\n";
}
echo gandakan((int) "5"), "\n";
```
```out
Ditolak: harus int
10
```
Mode ini berlaku per berkas. Pakai di semua berkas barumu.
### Memeriksa jenis
```php
<?php

$isi = 3.5;
var_dump(is_int($isi), is_float($isi), is_numeric("12"));
echo get_debug_type($isi), "\n";
```
```out
bool(false)
bool(true)
bool(true)
float
```
! Unsupported operand types: string + int | Jenisnya tidak bisa dihitung. | Teksnya kosong atau bukan angka, atau yang dijumlahkan array. | Periksa isinya dengan `var_dump`.
?? php-tipe-ketat | tulis | Mengaktifkan mode ketat | 15
Aktifkan mode ketat, lalu buat `$harga` berisi hasil mengubah teks `"15000"` menjadi `int`.
```solve
<?php
declare(strict_types=1);

$harga = (int) "15000";
```
~ declare( strict_types = 1 ); :: Mode ketat aktif
~ $harga = (int) "15000"; :: Teks diubah menjadi int
* Jenis tujuan ditulis di dalam kurung, tepat sebelum nilainya.
## php-angka | Angka dan hitungan | Operator, pembulatan, rupiah, dan angka acak. | 9 | math,arithmetic,number,random
```php
<?php

echo 7 + 3, " ", 7 - 3, " ", 7 * 3, "\n";
var_dump(7 / 2, 8 / 2);
echo 7 % 3, " ", 2 ** 4, " ", intdiv(7, 2), "\n";
```
```out
10 4 21
float(3.5)
int(4)
1 16 3
```
: / :: Bagi. Hasilnya `float` kalau tidak habis dibagi.
: % :: Sisa bagi. Berguna untuk ganjil genap dan giliran.
: ** :: Pangkat.
: intdiv() :: Bagi, lalu ambil bilangan bulatnya.
Angka panjang boleh diberi garis bawah supaya mudah dibaca: `1_500_000`.
### Pembulatan
```php
<?php

echo round(4.5), " ", floor(4.9), " ", ceil(4.1), "\n";
echo round(3.14159, 2), " ", round(18450, -3), "\n";
```
```out
5 4 5
3.14 18000
```
Angka kedua pada `round` menentukan jumlah desimal. Nilai negatif membulatkan ke puluhan, ratusan, atau ribuan.
### Pecahan tidak selalu tepat
```php
<?php

var_dump(0.1 + 0.2 === 0.3);
echo abs(0.1 + 0.2 - 0.3) < 0.00001 ? "Dianggap sama" : "Berbeda", "\n";
```
```out
bool(false)
Dianggap sama
```
Komputer menyimpan pecahan dalam bilangan biner, jadi ada selisih yang sangat kecil. Karena itu, **simpan uang sebagai bilangan bulat**. Rupiah tidak punya sen, jadi `int` sudah tepat.
### Menampilkan rupiah
```php
<?php

function rupiah(int $angka): string
{
    return "Rp" . number_format($angka, 0, ",", ".");
}

echo rupiah(1250000), "\n";
```
```out
Rp1.250.000
```
: 0 :: Tanpa angka desimal.
: "," :: Tanda desimal.
: "." :: Tanda ribuan.
Hasilnya teks. Pakai hanya saat menampilkan, jangan untuk dihitung lagi.
### Angka terkecil, terbesar, dan acak
```php
<?php

echo min(3, 9, 5), " ", max([3, 9, 5]), " ", abs(-7), "\n";

$dadu = random_int(1, 6);
echo $dadu >= 1 && $dadu <= 6 ? "Dadu sah" : "Aneh", "\n";
```
```out
3 9 7
Dadu sah
```
`random_int` aman untuk kode rahasia seperti OTP. `rand` tidak.
! Division by zero | Membagi dengan nol. | Pembaginya kosong, misalnya rata-rata dari daftar tanpa isi. | Periksa dulu: `$n > 0 ? $total / $n : 0`.
?? php-angka-genap | isi | Ganjil atau genap | 15
Lengkapi supaya `$genap` bernilai `true` kalau `$n` habis dibagi 2.
```start
<?php

$n = 8;
$genap = $n ___ 2 === ___;
```
```solve
<?php

$n = 8;
$genap = $n % 2 === 0;
```
~ $n % 2 === 0; :: Sisa baginya nol
* Pakai operator sisa bagi.
?? php-angka-rupiah | tulis | Format rupiah | 20
Buat `$harga` berisi `45000`, lalu tampilkan `Rp45.000` memakai `number_format`.
```solve
<?php

$harga = 45000;
echo "Rp" . number_format($harga, 0, ",", ".");
```
~ $harga = 45000; :: Harga berupa angka
~ number_format( $harga, 0, "," , "." ) :: Pemisahnya sesuai kebiasaan Indonesia
~ "Rp" :: Diawali Rp
* Urutannya: angka, desimal, tanda desimal, tanda ribuan.
## php-teks | Teks | Kutip satu, kutip dua, heredoc, dan huruf non-Latin. | 9 | strings,heredoc,mb
### Kutip satu dan kutip dua
```php
<?php

$nama = "Sabrina";

echo "Halo, $nama\n";
echo 'Halo, $nama\n', "\n";
echo "Harga: {$nama}ku\n";
```
```out
Halo, Sabrina
Halo, $nama\n
Harga: Sabrinaku
```
: "…" :: Variabel diganti isinya, dan `\n` menjadi baris baru.
: '…' :: Ditulis apa adanya.
: {$nama} :: Kurung kurawal memisahkan nama variabel dari teks yang menempel.
### Menyambung
```php
<?php

$menu = ["nama" => "Kopi", "harga" => 18000];

echo "Pesan: " . $menu["nama"] . "\n";
echo "Harga: {$menu['harga']}\n";
```
```out
Pesan: Kopi
Harga: 18000
```
Tanda sambungnya titik. Untuk isi array di dalam kutip dua, pakai kurung kurawal.
### Tanda kutip di dalam teks
```php
<?php

echo "Dia bilang \"enak\"\n";
echo 'Dia bilang "enak"', "\n";
echo "C:\\php\n";
```
```out
Dia bilang "enak"
Dia bilang "enak"
C:\php
```
Garis miring terbalik membuat tanda setelahnya dibaca sebagai teks.
### Teks panjang
**Heredoc** cocok untuk teks beberapa baris, seperti isi email.
```php
<?php

$nama = "Sabrina";
$total = 36000;

echo <<<TEKS
    Halo $nama,
      pesananmu Rp$total.
    Terima kasih.
    TEKS;
```
```out
Halo Sabrina,
  pesananmu Rp36000.
Terima kasih.
```
- Nama penandanya bebas, di sini `TEKS`.
- Jarak di depan penanda **penutup** dibuang dari setiap baris. Jadi kode tetap rapi tanpa mengubah hasil.
- Tulis `<<<'TEKS'` kalau variabel tidak boleh diganti.
### Panjang teks dan emoji
```php
<?php

$teks = "Kopi ☕";
echo strlen($teks), " ", mb_strlen($teks), "\n";
echo strtoupper("café"), " ", mb_strtoupper("café"), "\n";
```
```out
8 6
CAFé CAFÉ
```
`strlen` menghitung **byte**, bukan huruf. Satu emoji bisa memakan 3 sampai 4 byte. Untuk teks dari pengguna, pakai fungsi berawalan `mb_`.
### Mengambil satu huruf
```php
<?php

$kode = "INV-042";
echo $kode[0], " ", $kode[-1], " ", substr($kode, 4), " ", substr($kode, 0, 3), "\n";
```
```out
I 2 042 INV
```
Nomor huruf mulai dari 0. Angka negatif menghitung dari belakang.
! syntax error, unexpected identifier | Teks berakhir lebih cepat dari yang kamu kira. | Ada kutip dua di dalam kutip dua. | Pakai `\"`, atau bungkus dengan kutip satu.
! Array to string conversion | Array dimasukkan ke dalam teks. | `echo "$menu"` padahal `$menu` array. | Ambil isinya, atau gabungkan dengan `implode`.
?? php-teks-kutip | perbaiki | Variabel yang tidak terbaca | 15
Hasilnya `Halo, $nama`. Perbaiki supaya namanya muncul.
```start
<?php

$nama = "Budi";
echo 'Halo, $nama';
```
```solve
<?php

$nama = "Budi";
echo "Halo, $nama";
```
~ echo "Halo, $nama" :: Memakai kutip dua
* Hanya satu jenis kutip yang membaca variabel.
## php-teks-olah | Mengolah teks | Mencari, mengganti, memecah, dan membersihkan. | 10 | strfunc,explode,sprintf,contains
Fungsi teks menerima teks dan mengembalikan teks **baru**. Yang asli tidak berubah.
### Membersihkan dan mengubah huruf
```php
<?php

$email = "  Sabrina@Contoh.ID ";
$rapi = strtolower(trim($email));

echo "[$rapi]\n";
echo ucfirst("kopi susu"), " / ", ucwords("kopi susu"), "\n";
```
```out
[sabrina@contoh.id]
Kopi susu / Kopi Susu
```
`trim` membuang spasi di awal dan akhir. Pakai untuk hampir semua isian formulir.
### Mencari
```php
<?php

$file = "laporan-2026.pdf";

var_dump(str_contains($file, "2026"));
var_dump(str_starts_with($file, "laporan"));
var_dump(str_ends_with($file, ".jpg"));
var_dump(strpos($file, "2026"));
```
```out
bool(true)
bool(true)
bool(false)
int(8)
```
```banding php
<?php
if (strpos($teks, "Kopi")) {
    echo "Ada";
}
---
<?php
if (str_contains($teks, "Kopi")) {
    echo "Ada";
}
---
`strpos` mengembalikan letaknya. Kalau ada di awal, hasilnya 0, dan 0 dianggap `false`. Banyak tutorial lama berisi kesalahan ini.
```
### Mengganti dan mengulang
```php
<?php

echo str_replace("susu", "gula aren", "Kopi susu"), "\n";
echo str_replace([" ", "."], ["-", ""], "PHP 8.5 rilis"), "\n";
echo str_repeat("=", 12), "\n";
echo str_pad("7", 3, "0", STR_PAD_LEFT), "\n";
```
```out
Kopi gula aren
PHP-85-rilis
============
007
```
### Teks menjadi array, dan sebaliknya
```php
<?php

$bagian = explode(",", "kopi,teh,roti");
echo count($bagian), " ", $bagian[1], "\n";
echo implode(" + ", $bagian), "\n";
```
```out
3 teh
kopi + teh + roti
```
: explode(pemisah, teks) :: Memecah teks menjadi array.
: implode(pemisah, array) :: Menggabungkan array menjadi teks.
### Menyusun dengan pola
```php
<?php

echo sprintf("%s x%d = Rp%s", "Kopi", 2, number_format(36000, 0, ",", ".")), "\n";
echo sprintf("%05d | %.2f | %5s|", 42, 3.14159, "ab"), "\n";
```
```out
Kopi x2 = Rp36.000
00042 | 3.14 |    ab|
```
: %s :: Teks.
: %d :: Bilangan bulat. `%05d` mengisi nol sampai lima angka.
: %.2f :: Pecahan dengan dua desimal.
### Merangkai beberapa langkah
Mulai PHP 8.5 ada operator pipa `|>`. Hasil di kiri dikirim ke fungsi di kanan, jadi urutannya terbaca dari atas ke bawah.
```php
<?php

$judul = "  Kopi Susu Aren ";

$slug = $judul
    |> trim(...)
    |> strtolower(...)
    |> (fn($x) => str_replace(" ", "-", $x));

echo $slug, "\n";
```
```out
kopi-susu-aren
```
Di PHP 8.4, tulis `str_replace(" ", "-", strtolower(trim($judul)))`.
?? php-teks-olah-bersih | tulis | Membersihkan email | 20
Diketahui `$email` dari formulir. Isi `$rapi` dengan email tanpa spasi di pinggir dan semua huruf kecil.
```solve
<?php

$rapi = strtolower(trim($email));
```
~ $rapi = :: Hasilnya disimpan ke $rapi
~ trim( :: Spasi di pinggir dibuang
~ strtolower( :: Huruf dikecilkan
* Dua fungsi, yang satu berada di dalam yang lain.
?? php-teks-olah-cari | perbaiki | Kata di awal tidak ketemu | 20
Pencarian ini gagal kalau kata `Promo` ada di awal kalimat. Pakai fungsi yang tepat.
```start
<?php

if (strpos($judul, "Promo")) {
    echo "Sedang promo";
}
```
```solve
<?php

if (str_contains($judul, "Promo")) {
    echo "Sedang promo";
}
```
~ str_contains( $judul, "Promo" ) :: Memakai str_contains
!~ strpos :: strpos sudah tidak dipakai
* Fungsinya menghasilkan `true` atau `false`.
## php-banding | Membandingkan dan logika | ===, &&, ??, dan urutan. | 8 | compare,logical,coalesce
### Dua macam sama dengan
```php
<?php

var_dump("5" == 5, "5" === 5);
var_dump("abc" == 0, null == false);
var_dump("1e3" == "1000");
```
```out
bool(true)
bool(false)
bool(false)
bool(true)
bool(true)
```
: == :: Mengubah jenis dulu, baru membandingkan. Hasilnya sering mengejutkan.
: === :: Nilai **dan** jenisnya harus sama.
Pakai `===` dan `!==` selalu. Ubah jenisnya dengan sengaja kalau memang perlu.
### Lebih besar, lebih kecil, dan urutan
```php
<?php

var_dump(5 >= 5, 3 < 2);
echo 1 <=> 2, " ", 2 <=> 2, " ", 3 <=> 2, "\n";
```
```out
bool(true)
bool(false)
-1 0 1
```
`<=>` menghasilkan -1, 0, atau 1. Ini dipakai untuk mengurutkan.
### Menggabungkan syarat
```php
<?php

$umur = 20;
$anggota = true;

var_dump($umur >= 18 && $anggota);
var_dump($umur < 18 || $anggota);
var_dump(!$anggota);
```
```out
bool(true)
bool(true)
bool(false)
```
: && :: Dan. Semua harus benar.
: || :: Atau. Cukup satu yang benar.
: ! :: Kebalikan.
Ada juga `and` dan `or`, tetapi urutan pengerjaannya berbeda dan menjebak. Hindari.
### Nilai cadangan
```php
<?php

$isian = ["nama" => "", "kota" => null];

var_dump($isian["nama"] ?? "Tamu");
var_dump($isian["nama"] ?: "Tamu");
var_dump($isian["kota"] ?? "Bandung");
var_dump($isian["umur"] ?? 0);

$isian["kota"] ??= "Jakarta";
echo $isian["kota"], "\n";
```
```out
string(0) ""
string(4) "Tamu"
string(7) "Bandung"
int(0)
Jakarta
```
: ?? :: Cadangan dipakai kalau tidak ada atau `null`. Teks kosong tetap dianggap ada.
: ?: :: Cadangan dipakai untuk semua yang dianggap `false`, termasuk `""` dan `0`.
: ??= :: Isi hanya kalau masih kosong.
Untuk jumlah stok, pakai `??`. Dengan `?:`, stok 0 dianggap tidak ada.
?? php-banding-ketat | perbaiki | Perbandingan yang longgar | 15
Ubah kedua perbandingan supaya jenisnya ikut diperiksa.
```start
<?php

$lunas = $status == "lunas";
$kosong = $stok != 0;
```
```solve
<?php

$lunas = $status === "lunas";
$kosong = $stok !== 0;
```
~ $status === "lunas" :: Perbandingan sama sudah ketat
~ $stok !== 0 :: Perbandingan tidak sama sudah ketat
* Tambahkan satu tanda sama dengan.
?? php-banding-cadangan | tulis | Nilai cadangan | 15
Isi `$kota` dengan `$_GET["kota"]`. Kalau tidak ada, pakai `"Bandung"`.
```solve
<?php

$kota = $_GET["kota"] ?? "Bandung";
```
~ $kota = $_GET["kota"] ?? "Bandung"; :: Memakai cadangan kalau kuncinya tidak ada
* Operatornya dua tanda tanya.
