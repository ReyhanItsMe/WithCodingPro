# Utilitas
## bs-jarak | Margin dan padding | Mengatur jarak dengan skala 0 sampai 5. | 8 | spacing
```demo 500
<div class="bg-primary-subtle p-1 mb-2">p-1</div>
<div class="bg-primary-subtle p-3 mb-2">p-3</div>
<div class="bg-primary-subtle p-5">p-5</div>
```
### Rumusnya
: m, p :: Margin atau padding.
: t, b, s, e :: Atas, bawah, awal, akhir.
: x, y :: Kiri dan kanan, atau atas dan bawah.
: 0 sampai 5 :: 0, 4px, 8px, 16px, 24px, dan 48px.
: auto :: Mengambil semua sisa ruang. Hanya untuk margin.
Jadi `px-4` berarti padding kiri dan kanan 24px, dan `mb-0` berarti tanpa margin bawah.
```demo 500
<div class="bg-light border mx-auto p-2 text-center" style="width:200px">mx-auto</div>
<div class="d-flex border mt-3">
  <span class="p-2">Kiri</span>
  <span class="p-2 ms-auto">ms-auto mendorong ke kanan</span>
</div>
```
### Mengikuti layar
```demo 400,1000
<section class="bg-success-subtle p-3 p-lg-5">Lega di layar besar, hemat di HP.</section>
```
Ukuran di atas 5 tidak ada. Kalau sering membutuhkannya, tambahkan lewat Sass, atau tulis CSS sendiri.
> Pakai skala yang tersedia sebisa mungkin. Jarak yang seragam membuat halaman terlihat rapi tanpa usaha tambahan.
! Kelas mb-6 tidak bekerja | Skalanya hanya sampai 5. | Mengira ada ukuran 6. | Pakai `mb-5`, atau tambahkan ukuran lewat Sass.
! mx-auto tidak menengahkan | Lebar elemennya penuh. | Tidak ada sisa ruang untuk dibagi. | Beri lebar, misalnya `w-50`.
?? bs-jarak-kartu | isi | Kotak yang lega | 15
Beri padding semua sisi ukuran 4 dan margin bawah ukuran 3.
```start
<div class="border ___ ___">Promo hari ini</div>
```
```solve
<div class="border p-4 mb-3">Promo hari ini</div>
```
@ div.border.p-4.mb-3 :: Padding 4 dan margin bawah 3
* `p` untuk padding, `mb` untuk margin bawah.
?? bs-jarak-layar | tulis | Jarak menurut layar | 20
Buat `<section>` dengan padding atas dan bawah ukuran 3 di HP dan ukuran 5 mulai `md`.
```solve
<section class="py-3 py-md-5">Tentang kami</section>
```
@ section.py-3.py-md-5 :: Padding tegaknya 3, lalu 5 mulai md
* Sumbu tegak memakai huruf `y`.

## bs-warna | Warna dan latar | Memberi arti tanpa mengorbankan keterbacaan. | 8 | colors,background,color
```demo 520
<p class="text-bg-primary p-2 mb-1">text-bg-primary</p>
<p class="text-bg-warning p-2 mb-1">text-bg-warning</p>
<p class="bg-danger-subtle text-danger-emphasis p-2 mb-1">subtle dan emphasis</p>
<p class="bg-body-tertiary text-body-secondary p-2 mb-0">bg-body-tertiary</p>
```
: text-bg-primary :: Latar dan warna tulisan sekaligus. Kontrasnya sudah dipilihkan.
: bg-danger-subtle :: Latar lembut.
: text-danger-emphasis :: Tulisan yang lebih gelap, untuk latar lembut.
: bg-body-tertiary :: Latar netral yang ikut berubah di mode gelap.
: text-body-secondary :: Tulisan pendukung.
```banding html
<p class="bg-warning text-white">Stok menipis</p>
---
<p class="text-bg-warning">Stok menipis</p>
---
Putih di atas kuning hampir tidak terbaca. `text-bg-warning` memilih warna tulisan yang tepat.
```
### Transparan
```demo 520
<p class="bg-primary bg-opacity-25 p-2">bg-opacity-25</p>
<p class="bg-primary bg-gradient text-white p-2">bg-gradient</p>
```
> Jangan menyampaikan arti hanya dengan warna. Sebagian orang tidak bisa membedakan merah dan hijau. Tambahkan kata atau ikon, misalnya “Gagal: kartu ditolak”.
! Tulisan hilang di mode gelap | Warnanya ditetapkan mati. | Memakai `bg-white` atau `text-dark`. | Pakai `bg-body` dan `text-body`, yang mengikuti mode.
?? bs-warna-kontras | perbaiki | Peringatan yang sulit dibaca | 20
Ganti dua kelas warna dengan satu kelas yang kontrasnya sudah benar.
```start
<p class="bg-warning text-white p-2">Stok menipis</p>
```
```solve
<p class="text-bg-warning p-2">Stok menipis</p>
```
@ p.text-bg-warning :: Memakai text-bg-warning
@0 .text-white :: Tulisan putih sudah dihapus
* Kelasnya menggabungkan `text` dan `bg`.
?? bs-warna-lembut | tulis | Kotak kesalahan lembut | 20
Buat `<p>` bertuliskan `Kartu ditolak` dengan latar merah lembut dan tulisan merah tegas.
```solve
<p class="bg-danger-subtle text-danger-emphasis">Kartu ditolak</p>
```
@ p.bg-danger-subtle.text-danger-emphasis :: Latar lembut dan tulisan tegas
~ Kartu ditolak :: Tulisannya benar
* Merah untuk kesalahan bernama `danger`.

## bs-teks | Tulisan | Judul, ukuran, tebal, dan pemotongan. | 8 | typography,text
```demo 520
<h1 class="display-5">display-5</h1>
<h2 class="h4">Terlihat seperti h4, tetapi tetap h2</h2>
<p class="lead">Paragraf pembuka dengan kelas lead.</p>
<p class="fs-5 fw-semibold mb-1">fs-5 fw-semibold</p>
<p class="small text-body-secondary">small untuk keterangan</p>
```
: h1 sampai h6 :: Memberi rupa judul tanpa mengubah tag-nya.
: display-1 sampai display-6 :: Judul besar untuk bagian pembuka halaman.
: fs-1 sampai fs-6 :: Ukuran. 1 paling besar.
: fw-bold, fw-semibold, fw-normal :: Ketebalan.
: lead :: Paragraf pembuka.
Pilih tag menurut **susunan** isi, lalu ubah rupanya dengan kelas. Melompat dari `h1` ke `h4` hanya demi ukuran membingungkan pembaca layar.
### Rata dan huruf
```demo 520
<p class="text-center">text-center</p>
<p class="text-end">text-end</p>
<p class="text-uppercase fw-bold mb-1">text-uppercase</p>
<p class="font-monospace">font-monospace: INV-0042</p>
```
### Teks panjang
```demo 320
<p class="text-truncate border p-2">Kopi susu gula aren dengan tambahan boba dan krim keju</p>
<p class="text-break border p-2">https://kedai.contoh/promo/akhir-tahun/kopi-susu-gula-aren</p>
```
: text-truncate :: Memotong satu baris dengan titik tiga.
: text-break :: Mematahkan kata yang sangat panjang supaya tidak keluar kotak.
Di dalam flex, `text-truncate` membutuhkan induk yang boleh mengecil. Tambahkan `style="min-width:0"` pada induknya.
! text-truncate tidak memotong | Elemennya tidak punya batas lebar. | Dipasang pada `<span>`. | Tambahkan `d-block` atau `d-inline-block`, dan batasi lebarnya.
?? bs-teks-judul | perbaiki | Judul yang melompat | 20
Judul bagian ini memakai `h5` hanya supaya kecil. Jadikan `<h2>` yang tetap berukuran seperti h5.
```start
<h1>Kedai</h1>
<h5>Menu hari ini</h5>
```
```solve
<h1>Kedai</h1>
<h2 class="h5">Menu hari ini</h2>
```
@ h1 + h2.h5 :: Memakai h2 dengan kelas h5
@0 h5 :: Tag h5 sudah diganti
* Tag untuk susunan, kelas untuk rupa.

## bs-border | Garis, sudut, dan bayangan | Membentuk kotak. | 6 | borders,shadows
```demo 520
<div class="d-flex flex-wrap gap-3">
  <div class="border p-3">border</div>
  <div class="border-top border-3 border-primary p-3">border-top</div>
  <div class="border rounded p-3">rounded</div>
  <div class="border rounded-pill p-3 px-4">rounded-pill</div>
  <div class="shadow-sm rounded p-3">shadow-sm</div>
  <div class="shadow rounded p-3">shadow</div>
</div>
```
: border-top, border-end, border-0 :: Memilih sisi, atau menghapus garis.
: border-1 sampai border-5 :: Ketebalan.
: border-primary :: Warna.
: rounded-0 sampai rounded-5 :: Kebulatan sudut.
: rounded-circle :: Lingkaran, untuk gambar persegi.
: shadow-none, shadow-sm, shadow, shadow-lg :: Bayangan.
`border-3` hanya mengatur ketebalan. Garisnya baru muncul kalau ada `border` atau `border-top`.
> Pilih salah satu: garis **atau** bayangan. Memakai keduanya di setiap kotak membuat halaman ramai.
! Garis tidak muncul | Hanya warna atau ketebalan yang ditulis. | `border-danger` tanpa `border`. | Tambahkan `border`.
?? bs-border-garis | perbaiki | Garis yang tidak muncul | 15
Kotak ini seharusnya bergaris merah tebal dengan sudut membulat.
```start
<div class="border-danger border-2 p-3">Perhatian</div>
```
```solve
<div class="border border-danger border-2 rounded p-3">Perhatian</div>
```
@ div.border.border-danger.border-2 :: Garisnya sudah aktif
@ div.rounded :: Sudutnya membulat
* Dua kelas yang kurang: pengaktif garis dan pembulat sudut.

## bs-tampil | Menampilkan, menempatkan, dan ukuran | Display, position, dan sizing. | 10 | display,position,sizing,overflow
### Menyembunyikan menurut layar
```demo 400,900
<p class="d-md-none text-bg-warning p-2">Hanya di layar kecil</p>
<p class="d-none d-md-block text-bg-success p-2">Mulai layar sedang</p>
```
: d-none :: Sembunyikan.
: d-md-none :: Sembunyikan mulai `md`.
: d-none d-md-block :: Tersembunyi, lalu tampil mulai `md`.
: d-print-none :: Sembunyikan saat dicetak.
> Isi yang disembunyikan tetap diunduh. Jangan membuat dua versi halaman penuh. Ubah susunannya dengan grid.
### Ukuran
```demo 520
<div class="w-25 bg-info-subtle p-2 mb-1">w-25</div>
<div class="w-50 bg-info-subtle p-2 mb-1">w-50</div>
<div class="w-100 bg-info-subtle p-2">w-100</div>
```
Tersedia 25, 50, 75, 100, dan `auto`. Untuk tinggi ada `h-100`, `vh-100`, dan `min-vh-100`.
### Posisi
```demo 520
<div class="position-relative border bg-light" style="height:110px">
  <span class="position-absolute top-0 end-0 badge text-bg-danger m-2">Baru</span>
  <span class="position-absolute top-50 start-50 translate-middle">Tepat di tengah</span>
</div>
```
: position-relative :: Menjadi patokan untuk anak yang `absolute`.
: top-0 end-0 :: Menempel di pojok kanan atas.
: top-50 start-50 translate-middle :: Tepat di tengah.
: sticky-top :: Menempel di atas saat digulir.
### Isi yang meluap
```demo 520
<div class="overflow-auto border p-2" style="height:80px">
  Baris satu<br>Baris dua<br>Baris tiga<br>Baris empat<br>Baris lima
</div>
```
! Lencana muncul di pojok halaman | Tidak ada patokan. | Induknya belum `position-relative`. | Tambahkan pada induknya.
?? bs-tampil-layar | isi | Menu samping untuk komputer | 20
Menu ini harus tersembunyi di layar kecil dan tampil sebagai blok mulai `lg`.
```start
<aside class="___ ___">Menu samping</aside>
```
```solve
<aside class="d-none d-lg-block">Menu samping</aside>
```
@ aside.d-none.d-lg-block :: Tersembunyi, lalu tampil mulai lg
* Mulai dari keadaan di HP.
?? bs-tampil-lencana | perbaiki | Lencana yang tersesat | 25
Lencana harus berada di pojok kanan atas kotak. Perbaiki kelas kotak dan lencananya.
```start
<div class="border p-4">
  Kopi
  <span class="position-absolute badge text-bg-danger">Promo</span>
</div>
```
```solve
<div class="border p-4 position-relative">
  Kopi
  <span class="position-absolute top-0 end-0 badge text-bg-danger">Promo</span>
</div>
```
@ .position-relative > .position-absolute.top-0.end-0 :: Kotaknya menjadi patokan, lencananya di pojok
* Induknya butuh `position-relative`.
* Pojok kanan atas: `top-0 end-0`.

# Isi halaman
## bs-gambar | Gambar dan media | Gambar yang tidak keluar kotak. | 7 | images,ratio,object-fit
```demo 420
<img src="kedai.jpg" class="img-fluid rounded" alt="Suasana kedai">
<div class="mt-3 d-flex gap-3 align-items-center">
  <img src="sabrina.jpg" class="rounded-circle object-fit-cover" width="64" height="64" alt="Sabrina">
  <img src="kopi.jpg" class="img-thumbnail" width="120" alt="Kopi">
</div>
```
: img-fluid :: Gambar tidak pernah lebih lebar dari induknya.
: rounded-circle :: Lingkaran. Hanya bagus untuk gambar persegi.
: img-thumbnail :: Bingkai tipis.
: object-fit-cover :: Memenuhi kotak tanpa gepeng. Bagian tepinya terpotong.
Di pratinjau aplikasi ini gambar diganti kotak abu-abu, karena file gambarnya tidak ada.
### Menjaga perbandingan
```demo 420
<div class="ratio ratio-16x9 bg-dark-subtle">
  <div class="d-flex align-items-center justify-content-center">Video 16:9</div>
</div>
```
`ratio` berguna untuk video dan peta. Pilihannya `1x1`, `4x3`, `16x9`, dan `21x9`.
### Gambar dan keterangan
```demo 420
<figure class="figure">
  <img src="latte.jpg" class="figure-img img-fluid rounded" alt="Latte dengan gambar daun">
  <figcaption class="figure-caption">Latte buatan pagi ini.</figcaption>
</figure>
```
! Gambar keluar dari kotak | Ukurannya mengikuti file asli. | Belum memakai `img-fluid`. | Tambahkan kelas itu.
! Foto menjadi gepeng | Lebar dan tingginya dipaksa. | `width` dan `height` berbeda perbandingan dengan aslinya. | Tambahkan `object-fit-cover`.
?? bs-gambar-profil | isi | Foto profil bulat | 20
Jadikan foto ini lingkaran, dan jangan sampai gepeng.
```start
<img src="sabrina.jpg" width="80" height="80" alt="Sabrina" class="___ ___">
```
```solve
<img src="sabrina.jpg" width="80" height="80" alt="Sabrina" class="rounded-circle object-fit-cover">
```
@ img.rounded-circle.object-fit-cover[alt] :: Bulat dan tidak gepeng
* Kelas kedua mirip dengan properti CSS `object-fit`.

## bs-tabel | Tabel | Baris belang, garis, dan tabel di HP. | 8 | tables
```demo 560
<table class="table table-striped table-hover align-middle">
  <caption>Penjualan hari ini</caption>
  <thead class="table-dark">
    <tr><th scope="col">Menu</th><th scope="col" class="text-end">Terjual</th><th scope="col" class="text-end">Harga</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Kopi</th><td class="text-end">42</td><td class="text-end">Rp18.000</td></tr>
    <tr><th scope="row">Teh</th><td class="text-end">17</td><td class="text-end">Rp10.000</td></tr>
    <tr class="table-danger"><th scope="row">Roti (habis)</th><td class="text-end">30</td><td class="text-end">Rp12.000</td></tr>
  </tbody>
</table>
```
: table :: Kelas dasar. Tanpa ini tabel tetap polos.
: table-striped :: Baris belang.
: table-hover :: Baris menyala saat ditunjuk.
: table-bordered, table-borderless :: Garis di semua sisi, atau tanpa garis.
: table-sm :: Lebih rapat.
: table-danger :: Warna untuk satu baris atau sel.
: align-middle :: Isi rata tengah secara tegak.
Ratakan angka ke kanan dengan `text-end` supaya mudah dibandingkan.
### Tabel lebar di HP
```demo 340
<div class="table-responsive">
  <table class="table text-nowrap">
    <thead><tr><th>Kode</th><th>Pelanggan</th><th>Tanggal</th><th>Pembayaran</th><th>Status</th></tr></thead>
    <tbody><tr><td>INV-01</td><td>Sabrina Lestari</td><td>23 Des 2026</td><td>Tunai</td><td>Lunas</td></tr></tbody>
  </table>
</div>
```
Bungkus dengan `table-responsive`. Tabelnya bisa digeser sendiri, sedangkan halamannya diam.
! Halaman HP bisa digeser ke samping | Tabel lebih lebar dari layar. | Tidak ada pembungkus. | Tambahkan `<div class="table-responsive">`.
?? bs-tabel-hp | perbaiki | Tabel yang merusak halaman | 25
Tabel ini polos dan keluar dari layar HP. Beri kelas dasar, lalu bungkus supaya bisa digeser sendiri.
```start
<table>
  <tr><th>Kode</th><th>Pelanggan</th></tr>
  <tr><td>INV-01</td><td>Sabrina</td></tr>
</table>
```
```solve
<div class="table-responsive">
  <table class="table">
    <tr><th>Kode</th><th>Pelanggan</th></tr>
    <tr><td>INV-01</td><td>Sabrina</td></tr>
  </table>
</div>
```
@ .table-responsive > table.table :: Tabel punya kelas dasar dan pembungkus
* Dua kelas: satu untuk `<table>`, satu untuk pembungkusnya.
