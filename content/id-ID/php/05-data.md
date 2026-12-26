# Berkas dan data
## php-berkas | Membaca dan menulis berkas | Teks, CSV, folder, dan penguncian. | 10 | fileget,fileput,csv,flock,dir
Tidak semua data butuh database. Untuk catatan kecil, pengaturan, atau laporan, berkas sudah cukup.
```php
<?php

$file = sys_get_temp_dir() . "/catatan.txt";

file_put_contents($file, "Beli kopi\n");
file_put_contents($file, "Beli susu\n", FILE_APPEND);

echo file_get_contents($file);
print_r(file($file, FILE_IGNORE_NEW_LINES));

unlink($file);
var_dump(file_exists($file));
```
```out
Beli kopi
Beli susu
Array
(
    [0] => Beli kopi
    [1] => Beli susu
)
bool(false)
```
: file_put_contents :: Menulis. Berkas dibuat kalau belum ada, dan **ditimpa** kalau sudah ada.
: FILE_APPEND :: Menambah di belakang.
: file_get_contents :: Membaca semuanya sebagai satu teks.
: file(…) :: Membaca menjadi array, satu isi per baris.
: unlink :: Menghapus.
### Berkas besar
Membaca semuanya sekaligus memenuhi memori. Baca per baris:
```php
<?php

$file = tempnam(sys_get_temp_dir(), "log");
file_put_contents($file, "ok\ngagal: kartu\nok\ngagal: jaringan\n");

$gagal = 0;
$buka = fopen($file, "r");
while (($baris = fgets($buka)) !== false) {
    if (str_starts_with($baris, "gagal")) $gagal++;
}
fclose($buka);
unlink($file);

echo "$gagal kegagalan\n";
```
```out
2 kegagalan
```
Mode `"r"` untuk membaca, `"w"` menimpa, dan `"a"` menambah.
### CSV
CSV bisa dibuka di Excel dan Google Sheets.
```php
<?php

$keluar = fopen("php://output", "w");
fputcsv($keluar, ["Nama", "Catatan"], escape: "");
fputcsv($keluar, ["Kopi, susu", "Rasa \"aren\""], escape: "");
```
```out
Nama,Catatan
"Kopi, susu","Rasa ""aren"""
```
`fputcsv` mengurus koma dan tanda kutip di dalam isi. Jangan menyambungnya sendiri dengan koma. `php://output` berarti langsung ke tampilan. `escape: ""` mengikuti bentuk CSV yang umum, dan PHP 8.4 meminta kamu menulisnya.
Untuk membaca, pakai `fgetcsv($buka, escape: "")` di dalam `while`.
### Saat dua orang menulis bersamaan
Dua permintaan yang menulis berkas yang sama bisa saling menimpa.
```php
<?php

$file = sys_get_temp_dir() . "/hitung.txt";
$buka = fopen($file, "c+");
flock($buka, LOCK_EX);

$n = (int) stream_get_contents($buka) + 1;
ftruncate($buka, 0);
rewind($buka);
fwrite($buka, (string) $n);

fclose($buka);
echo $n, "\n";
unlink($file);
```
```out
1
```
`flock` membuat permintaan lain menunggu sampai berkasnya ditutup. Kalau hanya menulis sekaligus, `file_put_contents($file, $isi, LOCK_EX)` sudah cukup.
### Folder
: is_dir($x), mkdir($x, 0775, true) :: Memeriksa dan membuat folder, termasuk induknya.
: glob("foto/*.jpg") :: Daftar berkas menurut pola.
: basename($x), pathinfo($x) :: Mengambil nama dan akhiran.
! Permission denied | PHP tidak boleh menulis di sana. | Pemilik foldernya berbeda. | Beri izin tulis pada folder **khusus data**, bukan seluruh proyek.
! failed to open stream: No such file or directory | Foldernya belum ada, atau letaknya salah. | Memakai alamat tanpa `__DIR__`. | Pakai `__DIR__`, dan buat foldernya lebih dulu.
?? php-berkas-catat | tulis | Menambah catatan | 20
Tambahkan teks `"Buka toko\n"` ke belakang berkas `$file` tanpa menghapus isi lamanya.
```solve
<?php

file_put_contents($file, "Buka toko\n", FILE_APPEND);
```
~ file_put_contents( $file, "Buka toko\n", FILE_APPEND ) :: Ditambahkan di belakang
* Tanpa pilihan ketiga, isi lama ditimpa.
?? php-berkas-csv | perbaiki | CSV yang rusak | 20
Nama yang mengandung koma merusak susunan CSV ini. Tulis dengan `fputcsv` ke `$keluar`, dengan `escape: ""`.
```start
<?php

echo $nama . "," . $harga . "\n";
```
```solve
<?php

fputcsv($keluar, [$nama, $harga], escape: "");
```
~ fputcsv( $keluar, [ $nama, $harga ], escape: "" ) :: Isinya diurus fputcsv
!~ . "," . :: Tidak lagi disambung dengan koma
* Isinya dikirim sebagai array.
## php-json | JSON | Menyimpan dan bertukar data dengan aplikasi lain. | 8 | jsonencode,jsondecode,jsonexc
**JSON** adalah bentuk teks untuk data. JavaScript, aplikasi HP, dan hampir semua API memahaminya.
```php
<?php

$pesanan = ["id" => 7, "menu" => ["Kopi", "Roti"], "lunas" => false, "catatan" => null];

$teks = json_encode($pesanan);
echo $teks, "\n";

$balik = json_decode($teks, true);
echo $balik["menu"][1], "\n";
```
```out
{"id":7,"menu":["Kopi","Roti"],"lunas":false,"catatan":null}
Roti
```
: json_encode :: Array menjadi teks JSON.
: json_decode(…, true) :: Teks JSON menjadi **array**. Tanpa `true`, hasilnya objek.
### Pilihan yang berguna
```php
<?php

$data = ["nama" => "Café Sabrina", "alamat" => "/menu/kopi", "harga" => 18000.0];

echo json_encode($data), "\n";
echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT), "\n";
```
```out
{"nama":"Caf\u00e9 Sabrina","alamat":"\/menu\/kopi","harga":18000}
{
    "nama": "Café Sabrina",
    "alamat": "/menu/kopi",
    "harga": 18000
}
```
: JSON_PRETTY_PRINT :: Rapi untuk dibaca manusia.
: JSON_UNESCAPED_UNICODE :: Huruf beraksen dan emoji tampil apa adanya.
: JSON_THROW_ON_ERROR :: Melempar kesalahan kalau gagal. Selalu pakai ini.
### Daftar atau objek?
```php
<?php

echo json_encode(["Kopi", "Teh"]), "\n";
echo json_encode([1 => "Kopi", 2 => "Teh"]), "\n";
echo json_encode([]), " ", json_encode((object) []), "\n";
```
```out
["Kopi","Teh"]
{"1":"Kopi","2":"Teh"}
[] {}
```
Array menjadi daftar `[…]` hanya kalau kuncinya 0, 1, 2, dan seterusnya. Itu sebabnya hasil `array_filter` perlu dibungkus `array_values`.
### Menangani JSON yang rusak
```php
<?php

var_dump(json_decode("{nama: Sabrina}", true));

try {
    json_decode("{nama: Sabrina}", true, flags: JSON_THROW_ON_ERROR);
} catch (JsonException $e) {
    echo "JSON rusak\n";
}
```
```out
NULL
JSON rusak
```
Tanpa `JSON_THROW_ON_ERROR`, kegagalannya diam-diam menjadi `null`.
### Menyimpan data ke berkas JSON
```php
<?php
declare(strict_types=1);

function baca(string $file): array
{
    return is_file($file) ? json_decode(file_get_contents($file), true, flags: JSON_THROW_ON_ERROR) : [];
}

function simpan(string $file, array $data): void
{
    file_put_contents($file, json_encode($data, JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT), LOCK_EX);
}

$file = sys_get_temp_dir() . "/menu.json";
simpan($file, [...baca($file), ["nama" => "Kopi"]]);
simpan($file, [...baca($file), ["nama" => "Teh"]]);
echo implode(", ", array_column(baca($file), "nama")), "\n";
unlink($file);
```
```out
Kopi, Teh
```
Cukup untuk aplikasi kecil dengan satu penulis. Kalau banyak yang menulis bersamaan, pakai database.
?? php-json-simpan | tulis | Data menjadi JSON | 20
Ubah `$menu` menjadi JSON yang rapi dan melempar kesalahan kalau gagal. Simpan ke `$teks`. Tulis `JSON_THROW_ON_ERROR` lebih dulu, lalu `JSON_PRETTY_PRINT`.
```solve
<?php

$teks = json_encode($menu, JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT);
```
~ $teks = json_encode( $menu, :: Diubah menjadi JSON
~ JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT :: Kedua pilihan digabung
* Pilihan digabung dengan garis tegak.
?? php-json-objek | perbaiki | Array atau objek | 15
Kode ini gagal karena hasilnya objek. Ubah supaya `json_decode` menghasilkan array.
```start
<?php

$data = json_decode($teks);
echo $data["nama"];
```
```solve
<?php

$data = json_decode($teks, true);
echo $data["nama"];
```
~ json_decode( $teks, true ) :: Hasilnya array
* Tambahkan satu masukan.
## php-tanggal | Tanggal dan waktu | Zona waktu, menghitung hari, dan nama bulan Indonesia. | 10 | datetime,dateformat,timezone,intl
Pakai `DateTimeImmutable`. Kata *immutable* berarti nilainya tidak pernah berubah, dan setiap perubahan menghasilkan tanggal baru.
```php
<?php
date_default_timezone_set("Asia/Jakarta");

$hari = new DateTimeImmutable("2026-12-23 09:30");

echo $hari->format("d/m/Y H:i"), "\n";
echo $hari->modify("+1 week")->format("d/m/Y"), "\n";
echo $hari->format("Y-m-d"), "\n";
```
```out
23/12/2026 09:30
30/12/2026
2026-12-23
```
: new DateTimeImmutable() :: Tanpa isi berarti sekarang.
: date_default_timezone_set :: Tulis sekali di awal program. Tanpa ini, PHP biasanya memakai UTC, 7 jam di belakang WIB.
: modify :: Menggeser dengan kata bahasa Inggris: `+3 days`, `next monday`, `last day of this month`.
### Huruf untuk format
: d / j :: Tanggal dengan nol (05) atau tanpa nol (5).
: m / n :: Bulan dengan nol atau tanpa nol.
: Y / y :: Tahun 4 angka atau 2 angka.
: H:i:s :: Jam 24, menit, detik. Menit memakai `i`, bukan `m`.
: N :: Hari ke berapa dalam minggu. 1 berarti Senin.
### Selisih
```php
<?php

$kini = new DateTimeImmutable("2026-12-23");
$acara = new DateTimeImmutable("2027-01-10");

$selisih = $kini->diff($acara);
echo $selisih->days, " hari lagi\n";
var_dump($acara > $kini);

$lahir = new DateTimeImmutable("2008-12-24");
echo "Umur ", $lahir->diff($kini)->y, " tahun\n";
```
```out
18 hari lagi
bool(true)
Umur 17 tahun
```
`days` adalah jumlah seluruh hari. `d` hanya sisa hari setelah dihitung bulannya, jadi jangan tertukar.
### Jebakan akhir bulan
```php
<?php

$akhir = new DateTimeImmutable("2026-01-31");
echo $akhir->modify("+1 month")->format("Y-m-d"), "\n";
echo $akhir->modify("last day of next month")->format("Y-m-d"), "\n";
```
```out
2026-03-03
2026-02-28
```
Februari tidak punya tanggal 31, jadi PHP melompat ke Maret. Untuk tagihan bulanan, pakai bentuk kedua.
### Deretan tanggal
```php
<?php

$mulai = new DateTimeImmutable("2026-12-23");
$jadwal = new DatePeriod($mulai, new DateInterval("P1D"), 2);

foreach ($jadwal as $hari) echo $hari->format("D d"), "\n";
```
```out
Wed 23
Thu 24
Fri 25
```
`P1D` berarti jarak satu hari. `P1W` satu minggu, `PT30M` tiga puluh menit.
### Bahasa Indonesia
`format` selalu berbahasa Inggris. Cara yang tidak butuh ekstensi:
```php
<?php

function tanggalIndonesia(DateTimeInterface $t): string
{
    $hari = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
    $bulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

    return $hari[(int) $t->format("N") - 1] . ", " . $t->format("j ") . $bulan[(int) $t->format("n") - 1] . $t->format(" Y");
}

echo tanggalIndonesia(new DateTimeImmutable("2026-12-23")), "\n";
```
```out
Rabu, 23 Desember 2026
```
Kalau ekstensi `intl` terpasang, `IntlDateFormatter` bisa melakukannya untuk banyak bahasa.
### Menerima tanggal dari formulir
```php
<?php

function bacaTanggal(string $teks): ?DateTimeImmutable
{
    $t = DateTimeImmutable::createFromFormat("!Y-m-d", $teks);
    return $t && $t->format("Y-m-d") === $teks ? $t : null;
}

var_dump(bacaTanggal("2026-02-28")?->format("d/m"));
var_dump(bacaTanggal("2026-02-30"));
```
```out
string(5) "28/02"
NULL
```
PHP mengubah 30 Februari menjadi 2 Maret tanpa protes. Membandingkan hasilnya dengan teks awal menangkap kesalahan itu.
> Di database, simpan waktu dalam UTC. Ubah ke zona pengguna hanya saat menampilkan.
! Jamnya meleset 7 jam | Zona waktunya UTC. | `date.timezone` belum diatur. | Panggil `date_default_timezone_set("Asia/Jakarta")` di awal program.
?? php-tanggal-tempo | tulis | Jatuh tempo | 25
Buat `$tempo` berisi `DateTimeImmutable` dari `"2026-12-23"` yang digeser `"+14 days"`, lalu tampilkan dengan format `d/m/Y`.
```solve
<?php

$tempo = (new DateTimeImmutable("2026-12-23"))->modify("+14 days");
echo $tempo->format("d/m/Y");
```
~ new DateTimeImmutable("2026-12-23") :: Tanggal awal benar
~ ->modify("+14 days") :: Digeser 14 hari
~ $tempo->format("d/m/Y") :: Formatnya hari, bulan, tahun
* Bungkus `new …` dengan kurung sebelum memanggil `modify`.
?? php-tanggal-menit | perbaiki | Menit yang salah | 15
Jam `09:30` tampil sebagai `09:12`. Perbaiki format menitnya.
```start
<?php

echo $waktu->format("H:m");
```
```solve
<?php

echo $waktu->format("H:i");
```
~ format("H:i") :: Menit memakai huruf i
* Huruf `m` berarti bulan.
## php-regex | Pola teks dengan regex | Mencocokkan, mengambil, dan mengganti menurut pola. | 9 | preg,pregsyntax,pregreplace
Regex adalah pola untuk mencari teks yang bentuknya tetap, misalnya kode pos atau nomor telepon. Pakai fungsi teks biasa lebih dulu, regex kalau tidak cukup.
```php
<?php

var_dump(preg_match("/^08\d{8,11}$/", "081234567890"));
var_dump(preg_match("/^08\d{8,11}$/", "0812-3456"));
```
```out
int(1)
int(0)
```
Hasilnya 1 kalau cocok dan 0 kalau tidak. Polanya diapit tanda pembatas, di sini `/`.
: ^ dan $ :: Awal dan akhir teks. Tanpa keduanya, potongan yang cocok di tengah ikut lolos.
: \d :: Satu angka.
: {8,11} :: Diulang 8 sampai 11 kali.
: [a-z] :: Satu dari huruf kecil.
: + * ? :: Satu atau lebih, nol atau lebih, boleh tidak ada.
: \w \s :: Huruf atau angka, dan spasi.
### Mengambil bagian
```php
<?php

$teks = "Tagihan INV-2026-042 sudah lunas";

if (preg_match("/INV-(?<tahun>\d{4})-(?<nomor>\d+)/", $teks, $hasil)) {
    echo $hasil[0], " tahun ", $hasil["tahun"], " nomor ", (int) $hasil["nomor"], "\n";
}
```
```out
INV-2026-042 tahun 2026 nomor 42
```
Kurung menangkap sebagian pola. `(?<tahun>…)` memberinya nama.
### Mengambil semuanya
```php
<?php

preg_match_all("/#(\w+)/", "Pagi! #kopi #bandung enak", $hasil);
echo implode(", ", $hasil[1]), "\n";
```
```out
kopi, bandung
```
### Mengganti
```php
<?php

echo preg_replace("/\s+/", " ", "Kopi    susu   aren"), "\n";
echo preg_replace("/[^a-z0-9]+/", "-", strtolower("Kopi Susu, Gula Aren!")), "\n";
echo preg_replace("/(\d{4})-(\d{2})-(\d{2})/", "$3/$2/$1", "2026-12-23"), "\n";

echo preg_replace_callback("/\d+/", fn($m) => (string) ($m[0] * 2), "2 kopi, 3 roti"), "\n";
```
```out
Kopi susu aren
kopi-susu-gula-aren-
23/12/2026
4 kopi, 6 roti
```
Hasil kedua berakhir dengan tanda hubung, karena tanda seru di ujung ikut diganti. Bersihkan dengan `trim($hasil, "-")`.
: $1, $2 :: Isi kurung pertama, kedua, dan seterusnya.
: preg_replace_callback :: Penggantinya dihitung oleh fungsi.
### Memecah
```php
<?php

print_r(preg_split("/[\s,;]+/", "kopi, teh;roti  susu"));
```
```out
Array
(
    [0] => kopi
    [1] => teh
    [2] => roti
    [3] => susu
)
```
### Huruf di luar Latin
Tambahkan huruf `u` setelah pembatas supaya dibaca sebagai UTF-8. Contoh: `/^\p{L}+$/u` mencocokkan huruf dari semua bahasa.
> Untuk email dan alamat web, pakai `filter_var`. Pola buatan sendiri hampir selalu salah.
! No ending delimiter '/' found | Pembatas pola tidak lengkap. | Polanya tidak ditutup, atau `/` di dalamnya tidak diberi `\`. | Pakai pembatas lain seperti `#`.
?? php-regex-kodepos | tulis | Kode pos | 25
Buat `$sah` bernilai `true` kalau `$kode` berisi tepat 5 angka. Pakai `preg_match` dan bandingkan dengan `=== 1`.
```solve
<?php

$sah = preg_match("/^\d{5}$/", $kode) === 1;
```
~ /^\d{5}$/ :: Polanya tepat lima angka
~ $kode ) === 1 :: Hasilnya dibandingkan dengan 1
* Jangan lupa tanda awal dan akhir.
?? php-regex-ujung | perbaiki | Pola yang terlalu longgar | 20
Teks `"abc123def"` lolos, padahal seharusnya hanya angka. Tambahkan penanda awal dan akhir.
```start
<?php

$angka = preg_match("/\d+/", $isi) === 1;
```
```solve
<?php

$angka = preg_match("/^\d+$/", $isi) === 1;
```
~ /^\d+$/ :: Seluruh teks harus angka
* Awal memakai `^`, akhir memakai `$`.
