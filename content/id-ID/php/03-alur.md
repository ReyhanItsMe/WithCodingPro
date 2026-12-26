# Mengatur alur
## php-if | if, elseif, dan else | Menjalankan kode hanya kalau syaratnya terpenuhi. | 8 | if,altsyntax,ternary
```php
<?php

$total = 75000;

if ($total >= 100000) {
    echo "Gratis ongkir\n";
} elseif ($total >= 50000) {
    echo "Ongkir setengah\n";
} else {
    echo "Ongkir penuh\n";
}
```
```out
Ongkir setengah
```
1. PHP memeriksa dari atas.
2. Begitu ada yang benar, isinya dijalankan dan sisanya dilewati.
3. `else` dijalankan kalau tidak ada yang benar. Boleh tidak ditulis.
Karena berhenti di yang pertama cocok, tulis syarat yang paling ketat lebih dulu. Kalau `>= 50000` ditaruh di atas, belanja 150.000 tidak akan pernah gratis.
### Bentuk singkat
```php
<?php

$stok = 0;
echo $stok > 0 ? "Tersedia" : "Habis", "\n";
```
```out
Habis
```
Bacanya: kalau benar, pakai yang setelah `?`. Kalau tidak, pakai yang setelah `:`. Cocok untuk memilih satu nilai. Jangan menumpuknya, dan PHP memang menolak bentuk bertumpuk tanpa kurung.
### Keluar lebih awal
`if` yang bersarang sulit dibaca. Periksa yang salah dulu, lalu keluar.
```banding php
<?php
function pesan($stok, $jumlah) {
    if ($stok > 0) {
        if ($jumlah <= $stok) {
            return "Diproses";
        } else {
            return "Stok kurang";
        }
    } else {
        return "Habis";
    }
}
---
<?php
function pesan($stok, $jumlah) {
    if ($stok <= 0) return "Habis";
    if ($jumlah > $stok) return "Stok kurang";

    return "Diproses";
}
---
Hasilnya sama. Bagian utama tidak lagi menjorok ke dalam, dan setiap keadaan terbaca satu baris.
```
### Di sela HTML
```php
<?php $masuk = false; ?>
<?php if ($masuk): ?>
  <a href="/profil">Profil</a>
<?php else: ?>
  <a href="/masuk">Masuk</a>
<?php endif; ?>
```
```out
  <a href="/masuk">Masuk</a>
```
! Syaratnya selalu benar | Nilainya diisi, bukan dibandingkan. | Tertulis `if ($a = 5)`. Satu tanda sama dengan berarti mengisi. | Pakai `===`.
?? php-if-diskon | tulis | Potongan harga | 20
Kalau `$total` minimal `100000`, isi `$diskon` dengan `10000`. Selain itu isi `0`. Pakai `if` dan `else`.
```solve
<?php

if ($total >= 100000) {
    $diskon = 10000;
} else {
    $diskon = 0;
}
```
~ if ( $total >= 100000 ) :: Syaratnya memakai lebih besar atau sama dengan
~ $diskon = 10000; :: Diskon diisi 10000
~ else { $diskon = 0; :: Selain itu diskonnya 0
* Kata “minimal” berarti angkanya sendiri ikut dihitung.
## php-match | match dan switch | Memilih dari banyak kemungkinan. | 7 | match,switch
Kalau kamu membandingkan satu nilai dengan banyak pilihan, `match` lebih ringkas daripada deretan `elseif`.
```php
<?php

$kode = "kirim";

$label = match ($kode) {
    "baru" => "Menunggu",
    "bayar", "kemas" => "Diproses",
    "kirim" => "Dalam perjalanan",
    default => "Tidak dikenal",
};

echo $label, "\n";
```
```out
Dalam perjalanan
```
: match (…) :: Nilai yang dicocokkan. Dibandingkan dengan `===`.
: "bayar", "kemas" => :: Dua pilihan dengan hasil yang sama.
: default :: Kalau tidak ada yang cocok.
: }; :: Titik koma wajib, karena `match` menghasilkan nilai.
### Mencocokkan rentang
Isi dengan `true`, lalu tulis syarat di setiap baris.
```php
<?php

$nilai = 82;

echo match (true) {
    $nilai >= 90 => "A",
    $nilai >= 80 => "B",
    $nilai >= 70 => "C",
    default => "Ulang",
}, "\n";
```
```out
B
```
### Lupa default
```php
<?php

try {
    echo match ("entah") {
        "ya" => 1,
        "tidak" => 0,
    };
} catch (\UnhandledMatchError $e) {
    echo $e->getMessage(), "\n";
}
```
```out
Unhandled match case 'entah'
```
Ini justru membantu. Nilai yang tidak kamu duga langsung ketahuan.
### switch
Bentuk lama yang masih sering kamu temui:
```php
<?php

$hari = "sabtu";

switch ($hari) {
    case "sabtu":
    case "minggu":
        echo "Libur\n";
        break;
    default:
        echo "Kerja\n";
}
```
```out
Libur
```
`switch` membandingkan dengan `==`, dan tanpa `break` ia terus menjalankan pilihan berikutnya. Untuk kode baru, pakai `match`. Pakai `switch` hanya kalau setiap pilihan berisi banyak perintah.
?? php-match-ongkir | tulis | Ongkir per kota | 20
Isi `$ongkir` memakai `match ($kota)`. `"Bandung"` menghasilkan `8000`, `"Jakarta"` menghasilkan `12000`, dan kota lain `20000`.
```solve
<?php

$ongkir = match ($kota) {
    "Bandung" => 8000,
    "Jakarta" => 12000,
    default => 20000,
};
```
~ $ongkir = match ( $kota ) :: Hasil match disimpan
~ "Bandung" => 8000 :: Bandung benar
~ "Jakarta" => 12000 :: Jakarta benar
~ default => 20000 :: Kota lain benar
* Setiap pilihan dipisah koma.
## php-ulang | Perulangan | foreach, for, while, break, dan continue. | 9 | foreach,for,while
### foreach untuk daftar
Ini perulangan yang paling sering dipakai di PHP.
```php
<?php

$menu = ["Kopi", "Teh", "Roti"];

foreach ($menu as $nama) {
    echo "- $nama\n";
}

foreach ($menu as $nomor => $nama) {
    echo $nomor + 1, ". $nama\n";
}
```
```out
- Kopi
- Teh
- Roti
1. Kopi
2. Teh
3. Roti
```
: as $nama :: Setiap putaran, `$nama` berisi satu isi array.
: $nomor => $nama :: Ikut mengambil kuncinya. Untuk daftar, kunci dimulai dari 0.
### for untuk jumlah tertentu
```php
<?php

for ($i = 1; $i <= 3; $i++) {
    echo "Putaran $i\n";
}
```
```out
Putaran 1
Putaran 2
Putaran 3
```
1. `$i = 1` dijalankan sekali di awal.
2. `$i <= 3` diperiksa sebelum setiap putaran.
3. `$i++` dijalankan di akhir setiap putaran.
### while selama masih benar
```php
<?php

$tabungan = 0;
$minggu = 0;

while ($tabungan < 100000) {
    $tabungan += 30000;
    $minggu++;
}
echo "$minggu minggu, terkumpul $tabungan\n";
```
```out
4 minggu, terkumpul 120000
```
Pakai `while` kalau jumlah putarannya tidak diketahui. Pastikan ada yang berubah di dalamnya, supaya syaratnya bisa menjadi salah.
### Berhenti dan melewati
```php
<?php

foreach ([5, 0, 12, 7] as $stok) {
    if ($stok === 0) continue;
    if ($stok > 10) break;
    echo "Stok $stok\n";
}
echo "Selesai\n";
```
```out
Stok 5
Selesai
```
: continue :: Lewati putaran ini, lanjut ke berikutnya.
: break :: Hentikan perulangan.
### Perulangan di dalam perulangan
```php
<?php

for ($baris = 1; $baris <= 3; $baris++) {
    for ($kolom = 1; $kolom <= 3; $kolom++) {
        echo str_pad((string) ($baris * $kolom), 3, " ", STR_PAD_LEFT);
    }
    echo "\n";
}
```
```out
  1  2  3
  2  4  6
  3  6  9
```
### Di sela HTML
```php
<?php $menu = ["Kopi" => 18000, "Teh" => 10000]; ?>
<ul>
<?php foreach ($menu as $nama => $harga): ?>
  <li><?= $nama ?>: <?= $harga ?></li>
<?php endforeach; ?>
</ul>
```
```out
<ul>
  <li>Kopi: 18000</li>
  <li>Teh: 10000</li>
</ul>
```
> Hindari mengambil data dari database di dalam perulangan. Seratus putaran berarti seratus perjalanan ke database. Ambil semuanya sekaligus.
! Maximum execution time of 30 seconds exceeded | Program berjalan terlalu lama. | Perulangan tidak pernah selesai. | Pastikan nilai di syaratnya berubah di setiap putaran.
?? php-ulang-daftar | tulis | Daftar belanja | 20
Tampilkan setiap isi `$belanja` di dalam `<li>` memakai `foreach` dan `echo`. Nama variabel putarannya `$barang`.
```solve
<?php

foreach ($belanja as $barang) {
    echo "<li>$barang</li>";
}
```
~ foreach ( $belanja as $barang ) :: Mengulang isi $belanja
~ <li>$barang</li> :: Setiap barang berada di dalam li
* Bentuknya: `foreach (daftar as satu)`.
?? php-ulang-lewati | isi | Melewati yang habis | 20
Lengkapi supaya barang dengan stok 0 dilewati, bukan menghentikan perulangan.
```start
<?php

foreach ($stok as $nama => $jumlah) {
    if ($jumlah === 0) ___;
    echo "$nama\n";
}
```
```solve
<?php

foreach ($stok as $nama => $jumlah) {
    if ($jumlah === 0) continue;
    echo "$nama\n";
}
```
~ if ( $jumlah === 0 ) continue; :: Yang habis dilewati
* `break` menghentikan semuanya. Kamu butuh yang satunya.
# Array
## php-array | Dasar array | Daftar, pasangan kunci dan nilai, dan array bertingkat. | 10 | arrays,isset,keyexists
Array menyimpan banyak nilai dalam satu variabel. Di PHP, satu jenis array dipakai untuk dua keperluan.
### Daftar
```php
<?php

$menu = ["Kopi", "Teh"];
$menu[] = "Roti";
$menu[1] = "Teh melati";

echo $menu[0], ", ", $menu[1], ", ", count($menu), " isi\n";
print_r($menu);
```
```out
Kopi, Teh melati, 3 isi
Array
(
    [0] => Kopi
    [1] => Teh melati
    [2] => Roti
)
```
: ["Kopi", "Teh"] :: Membuat array. Nomornya mulai dari 0.
: $menu[] = … :: Menambah di belakang.
: $menu[1] = … :: Mengganti isi nomor 1.
: count() :: Jumlah isi.
: print_r() :: Menampilkan seluruh isi untuk diperiksa.
### Pasangan kunci dan nilai
```php
<?php

$kopi = [
    "nama" => "Kopi susu",
    "harga" => 18000,
];
$kopi["stok"] = 5;
unset($kopi["harga"]);

foreach ($kopi as $kunci => $isi) {
    echo "$kunci = $isi\n";
}
```
```out
nama = Kopi susu
stok = 5
```
Bentuk ini mirip objek di JavaScript. Kuncinya boleh teks atau angka.
### Array di dalam array
```php
<?php

$pesanan = [
    ["nama" => "Kopi", "jumlah" => 2],
    ["nama" => "Roti", "jumlah" => 1],
];

echo $pesanan[0]["nama"], "\n";
$pesanan[1]["jumlah"]++;
foreach ($pesanan as $p) {
    echo "{$p['nama']} x{$p['jumlah']}\n";
}
```
```out
Kopi
Kopi x2
Roti x2
```
Hasil dari database hampir selalu berbentuk seperti ini, satu array untuk setiap baris.
### Memeriksa kunci
```php
<?php

$data = ["nama" => "Sabrina", "telepon" => null];

var_dump(isset($data["nama"]), isset($data["telepon"]));
var_dump(array_key_exists("telepon", $data));
echo $data["email"] ?? "belum diisi", "\n";
```
```out
bool(true)
bool(false)
bool(true)
belum diisi
```
`isset` menganggap `null` tidak ada. Pakai `array_key_exists` kalau kamu perlu membedakannya.
### Mengubah isi lewat foreach
```banding php
<?php
foreach ($harga as $h) {
    $h = $h * 2;
}
---
<?php
foreach ($harga as $i => $h) {
    $harga[$i] = $h * 2;
}
---
`$h` hanya salinan. Mengubahnya tidak menyentuh array asli.
```
! Undefined array key "harga" | Kunci itu tidak ada. | Salah ketik, atau datanya memang tidak dikirim. | Pakai `??`, atau periksa isinya dengan `print_r`.
! Cannot use object of type stdClass as array | Yang kamu buka ternyata objek. | Hasil `json_decode` tanpa pilihan array. | Pakai `$x->nama`, atau `json_decode($teks, true)`.
?? php-array-buat | tulis | Data satu menu | 20
Buat `$teh` berisi `"nama"` dengan nilai `"Teh"` dan `"harga"` dengan nilai `10000`. Lalu tambahkan `"stok"` dengan nilai `4` di baris terpisah.
```solve
<?php

$teh = ["nama" => "Teh", "harga" => 10000];
$teh["stok"] = 4;
```
~ "nama" => "Teh" :: Kunci nama benar
~ "harga" => 10000 :: Kunci harga benar
~ $teh["stok"] = 4; :: Stok ditambahkan setelahnya
* Kunci dan nilai dihubungkan dengan `=>`.
?? php-array-tambah | perbaiki | Isi yang tertimpa | 15
Kode ini menghapus seluruh daftar. Seharusnya hanya menambah `"Roti"` di belakang.
```start
<?php

$menu = ["Kopi", "Teh"];
$menu = "Roti";
```
```solve
<?php

$menu = ["Kopi", "Teh"];
$menu[] = "Roti";
```
~ $menu[] = "Roti"; :: Roti ditambahkan ke belakang
* Beri tahu PHP bahwa kamu mengisi tempat baru di dalam array.
## php-array-olah | Mengolah array | map, filter, reduce, mencari, dan mengambil kolom. | 11 | map,filter,reduce,find,column
Tiga fungsi ini mengolah seluruh isi array tanpa menulis perulangan.
```php
<?php

$harga = [18000, 10000, 25000];

$diskon = array_map(fn($h) => $h * 0.9, $harga);
$murah = array_filter($harga, fn($h) => $h < 20000);
$total = array_reduce($harga, fn($jumlah, $h) => $jumlah + $h, 0);

echo implode(", ", $diskon), "\n";
echo implode(", ", $murah), "\n";
echo $total, "\n";
```
```out
16200, 9000, 22500
18000, 10000
53000
```
: fn($h) => … :: Fungsi singkat. Nilai setelah `=>` langsung dikembalikan.
: array_map(fungsi, array) :: Mengubah setiap isi.
: array_filter(array, fungsi) :: Menyimpan yang hasilnya `true`.
: array_reduce(array, fungsi, awal) :: Meringkas semuanya menjadi satu nilai.
> Perhatikan urutannya. `array_map` meminta fungsi lebih dulu, `array_filter` meminta array lebih dulu. Ini memang tidak konsisten sejak dulu.
### Kunci setelah menyaring
```php
<?php

$angka = [5, 12, 8, 20];
$besar = array_filter($angka, fn($x) => $x > 10);

print_r($besar);
print_r(array_values($besar));
```
```out
Array
(
    [1] => 12
    [3] => 20
)
Array
(
    [0] => 12
    [1] => 20
)
```
`array_filter` mempertahankan nomor lama. Kalau hasilnya akan dikirim sebagai JSON, bungkus dengan `array_values`. Tanpa itu, JSON-nya menjadi objek, bukan daftar.
### Mencari satu isi
Fungsi ini tersedia sejak PHP 8.4.
```php
<?php

$menu = [
    ["nama" => "Kopi", "stok" => 0],
    ["nama" => "Teh", "stok" => 4],
];

$ada = array_find($menu, fn($m) => $m["stok"] > 0);
echo $ada["nama"], "\n";
var_dump(array_any($menu, fn($m) => $m["stok"] === 0));
var_dump(array_all($menu, fn($m) => $m["stok"] > 0));
var_dump(in_array("Teh", ["Kopi", "Teh"], true));
```
```out
Teh
bool(true)
bool(false)
bool(true)
```
: array_find :: Isi pertama yang cocok, atau `null`.
: array_any :: Apakah ada yang cocok?
: array_all :: Apakah semuanya cocok?
: in_array(…, true) :: Apakah nilai ini ada? `true` di akhir berarti memakai `===`.
### Mengambil satu kolom
```php
<?php

$menu = [
    ["id" => 7, "nama" => "Kopi", "harga" => 18000],
    ["id" => 9, "nama" => "Teh", "harga" => 10000],
];

echo implode(", ", array_column($menu, "nama")), "\n";
echo array_sum(array_column($menu, "harga")), "\n";

$cari = array_column($menu, null, "id");
echo $cari[9]["nama"], "\n";
```
```out
Kopi, Teh
28000
Teh
```
Bentuk terakhir menjadikan `id` sebagai kunci. Mencari menu jadi langsung, tanpa perulangan.
### Isi pertama dan terakhir
```php
<?php

$antre = ["Budi", "Sari", "Dewi"];
echo array_first($antre), " ", array_last($antre), "\n";
var_dump(array_first([]));
```
```out
Budi Dewi
NULL
```
Keduanya butuh PHP 8.5. Di versi sebelumnya pakai `$antre[array_key_first($antre)]`.
?? php-array-olah-saring | tulis | Menu yang tersedia | 25
Dari `$menu`, isi `$ada` dengan menu yang `"stok"`-nya lebih dari 0. Pakai `array_filter` dan fungsi singkat dengan parameter `$m`.
```solve
<?php

$ada = array_filter($menu, fn($m) => $m["stok"] > 0);
```
~ $ada = array_filter( $menu, :: Menyaring $menu
~ fn( $m ) => $m["stok"] > 0 :: Syaratnya stok lebih dari 0
* Array ditulis lebih dulu, baru fungsinya.
?? php-array-olah-kolom | tulis | Jumlah semua harga | 20
Hitung jumlah kolom `"harga"` dari `$menu` ke `$total`. Pakai `array_sum` dan `array_column`.
```solve
<?php

$total = array_sum(array_column($menu, "harga"));
```
~ array_column( $menu, "harga" ) :: Kolom harga diambil
~ $total = array_sum( :: Lalu dijumlahkan
* Ambil kolomnya dulu, lalu jumlahkan hasilnya.
## php-array-urut | Mengurutkan dan menggabungkan | sort, usort, potong, gabung, dan membongkar. | 10 | sorting,usort,slice,spread,list
### Mengurutkan daftar
```php
<?php

$angka = [8, 3, 12];
sort($angka);
echo implode(" ", $angka), "\n";
rsort($angka);
echo implode(" ", $angka), "\n";
```
```out
3 8 12
12 8 3
```
Fungsi pengurutan **mengubah array aslinya**. Jangan tulis `$x = sort($angka)`, karena yang dikembalikan hanya `true`.
### Mengurutkan pasangan
```php
<?php

$terjual = ["Kopi" => 42, "Teh" => 17, "Roti" => 30];

arsort($terjual);
print_r($terjual);
ksort($terjual);
echo implode(", ", array_keys($terjual)), "\n";
```
```out
Array
(
    [Kopi] => 42
    [Roti] => 30
    [Teh] => 17
)
Kopi, Roti, Teh
```
: asort, arsort :: Menurut nilai, kuncinya ikut. Huruf `r` berarti dari besar.
: ksort, krsort :: Menurut kunci.
: sort, rsort :: Kuncinya **dibuang**. Hanya untuk daftar.
### Mengurutkan dengan aturan sendiri
```php
<?php

$menu = [
    ["nama" => "Teh", "harga" => 10000],
    ["nama" => "Roti", "harga" => 12000],
    ["nama" => "Air", "harga" => 10000],
];

usort($menu, fn($a, $b) => $a["harga"] <=> $b["harga"] ?: $a["nama"] <=> $b["nama"]);
echo implode(", ", array_column($menu, "nama")), "\n";
```
```out
Air, Teh, Roti
```
1. Bandingkan harga dengan `<=>`.
2. Kalau sama, hasilnya 0, jadi `?:` melanjutkan ke perbandingan nama.
3. Untuk urutan terbalik, tukar `$a` dan `$b`.
### Memotong dan menggabungkan
```php
<?php

$semua = ["a", "b", "c", "d", "e"];
echo implode(" ", array_slice($semua, 1, 3)), "\n";

$bawaan = ["ukuran" => "sedang", "es" => true];
$pilihan = ["ukuran" => "besar"];
print_r([...$bawaan, ...$pilihan]);

echo implode(" ", [...["x", "y"], ...$semua]), "\n";
```
```out
b c d
Array
(
    [ukuran] => besar
    [es] => 1
)
x y a b c d e
```
Tiga titik menuangkan isi array ke array baru. Kalau kuncinya sama, yang **belakangan** menang. Pola ini berguna untuk pengaturan bawaan.
### Membongkar array
```php
<?php

[$panjang, $lebar] = [12, 8];
["nama" => $nama, "harga" => $harga] = ["nama" => "Kopi", "harga" => 18000];

echo "$panjang x $lebar, $nama $harga\n";

[$panjang, $lebar] = [$lebar, $panjang];
echo "$panjang x $lebar\n";
```
```out
12 x 8, Kopi 18000
8 x 12
```
Baris terakhir menukar dua variabel tanpa variabel bantuan.
### Kumpulan yang unik
```php
<?php

echo implode(" ", array_unique(["kopi", "teh", "kopi"])), "\n";
echo implode(" ", array_diff(["kopi", "teh", "roti"], ["teh"])), "\n";
echo implode(" ", array_intersect(["kopi", "teh"], ["teh", "roti"])), "\n";
print_r(array_count_values(["ya", "tidak", "ya"]));
```
```out
kopi teh
kopi roti
teh
Array
(
    [ya] => 2
    [tidak] => 1
)
```
?? php-array-urut-harga | tulis | Dari yang termurah | 25
Urutkan `$menu` menurut `"harga"` dari yang paling murah. Pakai `usort` dengan parameter `$a` dan `$b`.
```solve
<?php

usort($menu, fn($a, $b) => $a["harga"] <=> $b["harga"]);
```
~ usort( $menu, fn( $a, $b ) => :: Memakai usort
~ $a["harga"] <=> $b["harga"] :: Dari kecil ke besar
* Operatornya berbentuk seperti pesawat: `<=>`.
?? php-array-urut-hilang | perbaiki | Urutan yang hilang | 20
`$urut` berisi `true`, bukan daftar. Perbaiki supaya `$angka` terurut lalu ditampilkan.
```start
<?php

$angka = [3, 1, 2];
$urut = sort($angka);
echo implode(" ", $urut);
```
```solve
<?php

$angka = [3, 1, 2];
sort($angka);
echo implode(" ", $angka);
```
~ implode(" ", $angka ) :: Yang ditampilkan $angka
!~ = sort( :: Hasil sort tidak disimpan
* `sort` mengubah array aslinya.
# Fungsi
## php-fungsi | Membuat fungsi | Masukan, hasil, jenis, dan jangkauan variabel. | 10 | functions,args,returning,scope
Fungsi adalah kumpulan perintah yang diberi nama. Tulis sekali, pakai berkali-kali.
```php
<?php
declare(strict_types=1);

function ongkir(int $jarak, int $tarif = 2000): int
{
    if ($jarak <= 3) return 0;

    return $jarak * $tarif;
}

echo ongkir(2), "\n";
echo ongkir(5), "\n";
echo ongkir(5, 3000), "\n";
```
```out
0
10000
15000
```
: function ongkir :: Nama fungsi. Pakai kata yang menjelaskan hasil atau pekerjaannya.
: int $jarak :: Masukan wajib, harus bilangan bulat.
: int $tarif = 2000 :: Masukan dengan nilai bawaan, boleh tidak diisi.
: ): int :: Jenis hasilnya.
: return :: Mengembalikan hasil dan keluar dari fungsi.
### Mengembalikan atau menampilkan
```banding php
<?php
function total($a, $b) {
    echo $a + $b;
}
---
<?php
function total(int $a, int $b): int {
    return $a + $b;
}
---
Fungsi yang memakai `echo` hanya bisa menampilkan. Yang memakai `return` hasilnya bisa disimpan, dihitung lagi, diuji, atau ditampilkan.
```
### Jenis yang lebih luas
```php
<?php
declare(strict_types=1);

function cariMenu(int $id): ?string
{
    return [1 => "Kopi", 2 => "Teh"][$id] ?? null;
}

function label(int|string $kode): string
{
    return "Kode: $kode";
}

var_dump(cariMenu(1), cariMenu(9));
echo label(7), " ", label("A7"), "\n";
```
```out
string(4) "Kopi"
NULL
Kode: 7 Kode: A7
```
: ?string :: Teks atau `null`.
: int|string :: Salah satu dari dua jenis.
: void :: Tidak mengembalikan apa-apa.
### Memanggil dengan nama
```php
<?php

function kirim(string $ke, string $isi, bool $penting = false, bool $salinan = false): string
{
    return "$ke: $isi" . ($salinan ? " (salinan)" : "");
}

echo kirim(ke: "Sabrina", isi: "Pesanan siap", salinan: true), "\n";
```
```out
Sabrina: Pesanan siap (salinan)
```
Dengan nama, kamu bisa melewati `$penting`. Pembaca juga langsung tahu arti `true`.
### Jangkauan variabel
Variabel di luar fungsi **tidak** terlihat di dalam.
```php
<?php

$pajak = 11;

function hitung(int $harga, int $pajak): int
{
    return $harga + intdiv($harga * $pajak, 100);
}

echo hitung(10000, $pajak), "\n";
```
```out
11100
```
Kirim semua yang dibutuhkan sebagai masukan. Ada kata `global` untuk mengambil dari luar, tetapi membuat fungsi sulit dilacak dan diuji.
! Too few arguments to function | Masukan wajib tidak diisi. | Pemanggilannya kurang. | Isi semua, atau beri nilai bawaan.
! Return value must be of type int, float returned | Hasilnya tidak sesuai janji. | Pembagian dan `round` menghasilkan `float`. | Bungkus dengan `(int)`, atau ubah jenis hasilnya.
?? php-fungsi-luas | tulis | Luas ruangan | 20
Tulis fungsi `luas` dengan masukan `int $p` dan `int $l`, dan hasil `int` berupa perkaliannya.
```solve
<?php

function luas(int $p, int $l): int
{
    return $p * $l;
}
```
~ function luas( int $p, int $l ) : int :: Jenis masukan dan hasil ditulis
~ return $p * $l; :: Mengembalikan perkaliannya
* Jenis hasil ditulis setelah kurung tutup.
?? php-fungsi-kembali | perbaiki | Fungsi tanpa hasil | 20
`$bayar` selalu `null`. Perbaiki fungsinya.
```start
<?php

function total(int $a, int $b): int
{
    echo $a + $b;
}
$bayar = total(5000, 2000);
```
```solve
<?php

function total(int $a, int $b): int
{
    return $a + $b;
}
$bayar = total(5000, 2000);
```
~ return $a + $b; :: Hasilnya dikembalikan
!~ echo :: Tidak lagi menampilkan langsung
* Menampilkan berbeda dengan mengembalikan.
## php-closure | Fungsi sebagai nilai | Closure, fungsi panah, dan mengisi sebagian. | 9 | closure,arrow,firstclass,r86,variadic
Fungsi bisa disimpan di variabel dan dikirim ke fungsi lain.
```php
<?php

$sapa = function (string $nama): string {
    return "Halo, $nama";
};
$ganda = fn(int $x): int => $x * 2;

echo $sapa("Sabrina"), " ", $ganda(21), "\n";
```
```out
Halo, Sabrina 42
```
### Mengambil variabel dari luar
```php
<?php

$pajak = 11;

$a = function (int $h) use ($pajak): float {
    return $h * (1 + $pajak / 100);
};
$b = fn(int $h) => $h * (1 + $pajak / 100);

echo $a(10000), " ", $b(10000), "\n";
```
```out
11100 11100
```
: use ($pajak) :: Fungsi biasa harus menyebut variabel luar yang dipakai.
: fn … => … :: Fungsi panah mengambilnya otomatis, tetapi hanya boleh berisi satu ungkapan.
Yang diambil adalah **salinan** nilainya saat fungsi dibuat.
### Fungsi pembuat fungsi
```php
<?php

function pengali(int $kali): Closure
{
    return fn(int $x) => $x * $kali;
}

$tiga = pengali(3);
echo implode(" ", array_map($tiga, [1, 2, 3])), "\n";
```
```out
3 6 9
```
### Memakai fungsi yang sudah ada
Tulis nama fungsi diikuti `(...)` untuk menjadikannya nilai.
```php
<?php

echo implode(" ", array_map(strtoupper(...), ["kopi", "teh"])), "\n";
```
```out
KOPI TEH
```
Mulai PHP 8.6, kamu bisa mengisi sebagian masukan dan membiarkan sisanya dengan `?`:
```php
<?php

$tanpaSpasi = array_map(str_replace(" ", "-", ?), ["kopi susu", "teh tarik"]);
```
Di versi sebelumnya, tulis `fn($x) => str_replace(" ", "-", $x)`.
### Masukan yang jumlahnya bebas
```php
<?php

function jumlahkan(int ...$angka): int
{
    return array_sum($angka);
}

echo jumlahkan(1, 2, 3), " ", jumlahkan(...[10, 20]), "\n";
```
```out
6 30
```
Di definisi, tiga titik mengumpulkan masukan menjadi array. Saat memanggil, tiga titik menuangkan array menjadi masukan.
### Mengubah variabel asli
```php
<?php

function tambahSatu(int &$x): void
{
    $x++;
}

$n = 5;
tambahSatu($n);
echo $n, "\n";
```
```out
6
```
Tanda `&` mengirim variabelnya sendiri, bukan salinan. Itu sebabnya `sort($angka)` bisa mengubah array. Pakai seperlunya, karena perubahannya tidak terlihat dari pemanggilan.
! Undefined variable $pajak di dalam function | Variabel luar tidak ikut masuk. | Lupa menulis `use`. | Tambahkan `use ($pajak)`, atau pakai `fn`.
?? php-closure-panah | tulis | Harga setelah diskon | 20
Isi `$baru` dengan setiap harga di `$harga` dikurangi `1000`. Pakai `array_map` dan fungsi panah dengan parameter `$h`.
```solve
<?php

$baru = array_map(fn($h) => $h - 1000, $harga);
```
~ $baru = array_map( fn( $h ) => $h - 1000, $harga ) :: Setiap harga dikurangi 1000
* `array_map` meminta fungsi lebih dulu.
?? php-closure-use | perbaiki | Variabel dari luar | 20
Fungsi ini tidak mengenal `$batas`. Perbaiki tanpa mengubahnya menjadi `fn`.
```start
<?php

$batas = 10;
$cukup = function (int $x): bool {
    return $x >= $batas;
};
```
```solve
<?php

$batas = 10;
$cukup = function (int $x) use ($batas): bool {
    return $x >= $batas;
};
```
~ function ( int $x ) use ( $batas ) :: Variabel luar disebut dengan use
* Letaknya setelah daftar masukan, sebelum titik dua.
## php-pisah | Membagi kode ke beberapa berkas | require, include, dan __DIR__. | 7 | include,require,magic
Program yang tumbuh perlu dibagi. Kumpulkan fungsi sejenis dalam satu berkas, lalu ambil dari berkas lain.
Ini `src/uang.php`:
```php
<?php
declare(strict_types=1);

function rupiah(int $angka): string
{
    return "Rp" . number_format($angka, 0, ",", ".");
}
```
Ini `index.php`:
```php
<?php
declare(strict_types=1);

require __DIR__ . "/src/uang.php";

echo rupiah(18000);
```
: require :: Menjalankan isi berkas itu di sini. Kalau tidak ada, program berhenti.
: __DIR__ :: Folder tempat berkas ini berada.
### Empat perintahnya
: require :: Wajib ada. Pakai untuk kode.
: require_once :: Sama, tetapi hanya sekali walau dipanggil berkali-kali.
: include :: Kalau tidak ada, hanya muncul peringatan dan program lanjut.
: include_once :: `include` yang hanya sekali.
Untuk berkas berisi fungsi, pakai `require_once`. Mendefinisikan fungsi dua kali menimbulkan kesalahan.
### Mengapa __DIR__?
```banding php
<?php
require "src/uang.php";
---
<?php
require __DIR__ . "/src/uang.php";
---
Tanpa `__DIR__`, letaknya dihitung dari folder tempat perintah dijalankan. Program bisa jalan di komputermu, lalu gagal di server.
```
### Berkas yang mengembalikan nilai
Cocok untuk pengaturan. Isi `config.php`:
```php
<?php

return [
    "nama" => "Kedai Sabrina",
    "zona" => "Asia/Jakarta",
];
```
Lalu ambil dengan `$config = require __DIR__ . "/config.php";`.
### Potongan halaman
Header dan footer cukup ditulis sekali:
```php
<?php
$judul = "Menu";
require __DIR__ . "/bagian/header.php";
?>
<h1>Menu hari ini</h1>
<?php require __DIR__ . "/bagian/footer.php"; ?>
```
Variabel `$judul` bisa dipakai di dalam `header.php`.
> Jangan pernah memakai isian pengguna sebagai nama berkas, seperti `require $_GET["halaman"]`. Penyerang bisa membaca berkas rahasiamu. Cocokkan dengan daftar yang kamu tentukan sendiri.
### Susunan folder yang disarankan
```text
kedai/
├── public/          yang boleh dibuka pengunjung
│   └── index.php
├── src/             fungsi dan kelas
├── tampilan/        potongan HTML
└── config.php       di luar public, jadi aman
```
! Failed opening required 'src/uang.php' | Berkas tidak ditemukan. | Letaknya dihitung dari folder lain, atau salah huruf besar di Linux. | Pakai `__DIR__`, dan samakan ejaannya.
! Cannot redeclare rupiah() | Fungsi yang sama didefinisikan dua kali. | Berkasnya diambil dua kali. | Pakai `require_once`.
?? php-pisah-ambil | tulis | Mengambil berkas fungsi | 15
Ambil `/src/menu.php` yang berada di folder yang sama dengan berkas ini. Pastikan hanya diambil sekali dan program berhenti kalau tidak ada.
```solve
<?php

require_once __DIR__ . "/src/menu.php";
```
~ require_once __DIR__ . "/src/menu.php"; :: Letaknya dihitung dari folder berkas ini
* Sambung `__DIR__` dengan letaknya memakai titik.
