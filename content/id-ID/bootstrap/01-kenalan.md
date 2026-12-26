# Mengenal Bootstrap
## bs-apa | Apa itu Bootstrap | Kumpulan kelas CSS siap pakai. | 7 | introduction,overview
Di materi CSS kamu menulis sendiri warna, jarak, dan bentuk setiap tombol. **Bootstrap** sudah menuliskannya untukmu. Kamu cukup memasang nama kelas di HTML.
```demo
<button>Tombol biasa</button>
<button class="btn btn-primary">Tombol Bootstrap</button>
```
Tidak ada satu baris CSS pun yang ditulis di contoh itu. Semuanya berasal dari file CSS milik Bootstrap.
### Isi Bootstrap
: Tata letak :: Grid 12 kolom dan wadah yang mengikuti lebar layar.
: Komponen :: Tombol, kartu, navbar, formulir, modal, dan puluhan lainnya.
: Utilitas :: Kelas kecil untuk satu keperluan, misalnya `mt-3` untuk jarak atas.
: JavaScript :: Menghidupkan bagian yang bisa dibuka dan ditutup, seperti menu dan modal.
### Kapan cocok dipakai
- Halaman admin, dasbor, dan alat internal yang harus cepat jadi.
- Purwarupa untuk menguji ide.
- Tim yang ingin semua halaman terlihat seragam.
### Kapan kurang cocok
- Desainnya sangat khas dan jauh dari bentuk Bootstrap. Kamu akan lebih sering melawan daripada memakainya.
- Halaman sangat kecil. Memuat seluruh Bootstrap untuk satu tombol itu berlebihan.
> Bootstrap tidak menggantikan CSS. Saat ada yang tidak pas, kamu tetap perlu memahami `flex`, `margin`, dan cascade untuk memperbaikinya.
### Versi yang dipakai di sini
Materi ini memakai **Bootstrap 5.3**, versi stabil saat ini. Bootstrap 6 masih dalam tahap alpha pada akhir 2026, jadi belum disarankan untuk proyek sungguhan.
! Contoh dari internet tidak bekerja | Contohnya untuk versi lain. | Memakai `data-toggle` atau `ml-3`, yaitu gaya Bootstrap 4. | Di Bootstrap 5, tulis `data-bs-toggle` dan `ms-3`.
?? bs-apa-tombol | tulis | Tombol pertamamu | 15
Buat satu `<button>` bertuliskan `Pesan` dengan kelas `btn` dan `btn-primary`.
```solve
<button class="btn btn-primary">Pesan</button>
```
@ button.btn.btn-primary :: Tombol memakai kelas btn dan btn-primary
~ Pesan :: Bertuliskan Pesan
* Dua kelas ditulis dalam satu atribut `class`, dipisah spasi.

## bs-pasang | Memasang Bootstrap | CDN, npm, dan susunan halaman yang benar. | 9 | introduction,download,contents
Cara tercepat adalah **CDN**: browser mengambil Bootstrap dari server umum.
```html
<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Kedai Sabrina</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.9/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-yEPZ7jP9S0QKiUQ0m3jjsO4ProIW7wvR9gXkI7JOGa2XVsw53Yke2bsdkBbjmmiX" crossorigin="anonymous">
    <link href="gaya.css" rel="stylesheet">
  </head>
  <body>
    <h1>Halo</h1>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.9/dist/js/bootstrap.bundle.min.js" integrity="sha384-WyOxWvTyr1QaMPfiPJSv76iReVthorl5uWlFtZPyK0IEB0hGzo9y5Bp9mYanr8Bu" crossorigin="anonymous"></script>
  </body>
</html>
```
: <!doctype html> :: Wajib. Tanpa ini beberapa gaya tampil aneh.
: meta viewport :: Wajib. Tanpa ini HP menampilkan halaman seperti layar komputer yang diperkecil.
: bootstrap.min.css :: Semua gaya. Letakkan **sebelum** CSS milikmu, supaya aturanmu bisa menimpanya.
: integrity :: Sidik jari file. Browser menolak file yang isinya berubah. Kode ini hanya cocok untuk versi yang sama.
: bootstrap.bundle.min.js :: JavaScript untuk menu, modal, dan tooltip. Sudah termasuk Popper, yaitu pengatur posisi.
### Lewat npm
```bash
npm install bootstrap
```
```js
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap";
```
Pilih npm kalau proyekmu sudah memakai Vite atau alat sejenis. File-nya ikut dibangun, sehingga tidak bergantung pada server lain.
### Mengunduh sendiri
Unduh paketnya, lalu ambil dua file: `bootstrap.min.css` dan `bootstrap.bundle.min.js`. Cocok untuk komputer tanpa internet.
> Di aplikasi ini Bootstrap sudah ikut terpasang. Semua contoh langsung tampil tanpa internet, dan tombol **Coba ubah** membukanya di Sandbox.
! Halaman tampil polos | CSS tidak termuat. | Alamat salah, atau `integrity` tidak cocok dengan versinya. | Buka konsol browser. Salin ulang tautan dari dokumentasi.
! Menu tidak bisa dibuka | JavaScript-nya tidak ada. | Hanya memasang CSS. | Tambahkan `bootstrap.bundle.min.js` sebelum `</body>`.
?? bs-pasang-viewport | perbaiki | Halaman kecil di HP | 20
Halaman ini terlihat sangat kecil di HP. Tambahkan satu tag `meta` yang kurang di dalam `<head>`.
```start
<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8">
    <title>Kedai</title>
  </head>
  <body><h1>Kedai</h1></body>
</html>
```
```solve
<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Kedai</title>
  </head>
  <body><h1>Kedai</h1></body>
</html>
```
@ meta[name="viewport"][content*="width=device-width"] :: Ada meta viewport dengan width=device-width
* Namanya `viewport`.
* Isinya `width=device-width, initial-scale=1`.
?? bs-pasang-urutan | perbaiki | CSS-ku tidak berpengaruh | 20
Aturan di `gaya.css` selalu kalah. Perbaiki urutannya.
```start
<head>
  <link href="gaya.css" rel="stylesheet">
  <link href="bootstrap.min.css" rel="stylesheet">
</head>
```
```solve
<head>
  <link href="bootstrap.min.css" rel="stylesheet">
  <link href="gaya.css" rel="stylesheet">
</head>
```
@ link[href="bootstrap.min.css"] + link[href="gaya.css"] :: gaya.css berada tepat setelah Bootstrap
* Kalau kekuatannya sama, aturan yang terakhir menang.

## bs-baca | Membaca nama kelas | Pola di balik ratusan kelas Bootstrap. | 8 | reboot,breakpoints,api
Kamu tidak perlu menghafal semua kelas. Hampir semuanya mengikuti pola yang sama.
### Dasar dan variasi
```demo
<span class="badge text-bg-primary">Baru</span>
<span class="badge text-bg-success">Tersedia</span>
<span class="badge text-bg-danger">Habis</span>
```
: badge :: Kelas **dasar**. Memberi bentuk.
: text-bg-success :: Kelas **variasi**. Memberi warna latar dan tulisan yang terbaca.
Kelas variasi hampir selalu butuh kelas dasarnya. `btn-primary` tanpa `btn` menghasilkan tombol yang setengah jadi.
### Utilitas
`{properti}{sisi}-{ukuran}`, dan kalau perlu `{properti}{sisi}-{layar}-{ukuran}`.
: p-3 :: Padding semua sisi, ukuran 3.
: mt-2 :: Margin atas, ukuran 2.
: d-none :: `display: none`.
: d-md-block :: `display: block` mulai layar sedang ke atas.
: text-center :: Tulisan di tengah.
### Awal dan akhir, bukan kiri dan kanan
Bootstrap 5 memakai `s` (*start*) dan `e` (*end*). Untuk bahasa Indonesia, `ms-3` berarti margin kiri dan `me-3` margin kanan. Untuk bahasa Arab, keduanya otomatis tertukar.
### Delapan warna bermakna
```demo
<p class="text-primary">primary: tindakan utama</p>
<p class="text-success">success: berhasil</p>
<p class="text-danger">danger: kesalahan atau menghapus</p>
<p class="text-warning-emphasis">warning: peringatan</p>
<p class="text-info-emphasis">info: keterangan</p>
```
Namanya menurut **arti**, bukan rupa. Kalau warna merekmu hijau, `primary` tetap bernama `primary`. Selain lima di atas, ada `secondary`, `light`, dan `dark`.
### Reboot
Bootstrap juga mengubah elemen polos: `margin` body dihapus, huruf mengikuti sistem, dan `box-sizing: border-box` dipasang di mana-mana. Bagian ini bernama **Reboot**.
> Buat aturan sendiri hanya kalau tidak ada kelas yang cocok. Sebelum menulis CSS, cari dulu di dokumentasi.
! Kelas tidak berpengaruh | Namanya tidak dikenal. | Salah ketik, atau kelas dari versi lain. | Periksa elemennya di alat pengembang. Kelas yang benar punya aturan di panel Styles.
?? bs-baca-kiri | ganti | Dari Bootstrap 4 | 20
Kode ini memakai nama lama `ml-3` dan `text-right`. Ganti ke nama Bootstrap 5.
```start
<p class="ml-3 text-right">Total</p>
```
```solve
<p class="ms-3 text-end">Total</p>
```
@ p.ms-3 :: Margin kiri memakai ms-3
@ p.text-end :: Tulisan rata akhir memakai text-end
* `left` menjadi `start`, dan `right` menjadi `end`.
?? bs-baca-dasar | perbaiki | Tombol setengah jadi | 15
Tombol ini berwarna, tetapi bentuknya masih seperti tombol browser. Tambahkan kelas yang kurang.
```start
<button class="btn-success">Simpan</button>
```
```solve
<button class="btn btn-success">Simpan</button>
```
@ button.btn.btn-success :: Punya kelas dasar dan variasi
* Kelas dasarnya `btn`.

# Tata letak
## bs-container | Container | Wadah yang mengatur lebar halaman. | 7 | containers,breakpoints
Tulisan yang memanjang dari ujung ke ujung layar sulit dibaca. **Container** membatasi lebarnya dan menaruhnya di tengah.
```demo 420,900,1300
<div class="container bg-primary-subtle py-3 mb-2">container</div>
<div class="container-md bg-success-subtle py-3 mb-2">container-md</div>
<div class="container-fluid bg-warning-subtle py-3">container-fluid</div>
```
Tekan tombol lebar layar di atas hasilnya untuk melihat perubahannya.
: container :: Lebarnya naik bertahap mengikuti layar.
: container-md :: Penuh di layar kecil, lalu bertahap mulai layar sedang.
: container-fluid :: Selalu penuh, dengan sedikit ruang di kiri dan kanan.
### Batas lebar layar
Bootstrap memakai enam ukuran. Batas perpindahannya disebut **breakpoint**.
: xs :: Di bawah 576px. Tidak punya singkatan di nama kelas.
: sm :: 576px ke atas. Lebar container 540px.
: md :: 768px ke atas. Lebar container 720px.
: lg :: 992px ke atas. Lebar container 960px.
: xl :: 1200px ke atas. Lebar container 1140px.
: xxl :: 1400px ke atas. Lebar container 1320px.
Semua breakpoint berarti “ukuran ini **ke atas**”. Karena itu, mulailah dari HP, lalu tambahkan perubahan untuk layar lebih besar. Cara ini disebut *mobile first*.
! Ada gulungan ke samping | Isi melebihi layar. | `row` dipakai tanpa container, sehingga margin negatifnya keluar. | Bungkus `row` dengan `container` atau `container-fluid`.
?? bs-container-bungkus | tulis | Isi yang terbungkus | 15
Buat `<main>` yang menjadi container biasa, berisi satu `<h1>` bertuliskan `Kedai Sabrina`.
```solve
<main class="container">
  <h1>Kedai Sabrina</h1>
</main>
```
@ main.container > h1 :: Judul berada di dalam main.container
~ Kedai Sabrina :: Judulnya Kedai Sabrina
* Kelas container boleh dipasang di tag apa pun, termasuk `<main>`.

## bs-grid | Grid 12 kolom | Baris, kolom, dan pembagiannya. | 11 | grid,columns
Setiap baris dibagi menjadi **12 bagian**. Kamu menentukan berapa bagian untuk setiap kolom.
```demo 600
<div class="container text-center">
  <div class="row">
    <div class="col bg-primary-subtle border">col</div>
    <div class="col bg-primary-subtle border">col</div>
    <div class="col bg-primary-subtle border">col</div>
  </div>
  <div class="row mt-2">
    <div class="col-8 bg-success-subtle border">col-8</div>
    <div class="col-4 bg-success-subtle border">col-4</div>
  </div>
  <div class="row mt-2">
    <div class="col-auto bg-warning-subtle border">col-auto</div>
    <div class="col bg-warning-subtle border">col</div>
  </div>
</div>
```
: container :: Memberi ruang di tepi.
: row :: Baris. Sebenarnya sebuah `display: flex`.
: col :: Membagi rata ruang yang tersisa.
: col-8 :: Mengambil 8 dari 12 bagian.
: col-auto :: Selebar isinya.
Mengapa 12? Karena bisa dibagi 2, 3, 4, dan 6 tanpa sisa.
### Tiga aturan yang tidak boleh dilanggar
1. `row` berada di dalam `container`.
2. Anak langsung dari `row` hanya boleh `col`.
3. Isi halaman ditaruh di dalam `col`, bukan langsung di `row`.
### Lebih dari 12
```demo 600
<div class="container text-center">
  <div class="row">
    <div class="col-9 bg-info-subtle border">col-9</div>
    <div class="col-4 bg-info-subtle border">col-4, pindah baris</div>
    <div class="col-6 bg-info-subtle border">col-6</div>
  </div>
</div>
```
9 + 4 = 13, jadi `col-4` turun ke baris baru **secara utuh**. Ini bukan kesalahan, dan sering dimanfaatkan.
### Baris di dalam kolom
```demo 600
<div class="container">
  <div class="row">
    <div class="col-8 bg-primary-subtle border py-2">
      Kolom luar
      <div class="row">
        <div class="col-6 bg-white border">6 dari 12</div>
        <div class="col-6 bg-white border">6 dari 12</div>
      </div>
    </div>
    <div class="col-4 bg-primary-subtle border py-2">Samping</div>
  </div>
</div>
```
Baris di dalam kolom punya 12 bagian **baru**, dihitung dari lebar kolom induknya.
! Kolom menumpuk ke bawah | Kolom tidak berada di `row`. | `col` ditaruh langsung di `container`. | Tambahkan `<div class="row">` di antaranya.
?? bs-grid-dua | tulis | Isi dan samping | 25
Buat container berisi satu baris dengan dua kolom: `col-9` bertuliskan `Artikel` dan `col-3` bertuliskan `Iklan`.
```solve
<div class="container">
  <div class="row">
    <div class="col-9">Artikel</div>
    <div class="col-3">Iklan</div>
  </div>
</div>
```
@ .container > .row > .col-9 :: Kolom isi memakai 9 bagian
@ .container > .row > .col-9 + .col-3 :: Kolom samping memakai 3 bagian setelahnya
* Susunannya container, lalu row, lalu col.
?? bs-grid-hilang | perbaiki | Kolom yang menumpuk | 20
Tiga kolom ini seharusnya berdampingan. Perbaiki.
```start
<div class="container">
  <div class="col">Satu</div>
  <div class="col">Dua</div>
  <div class="col">Tiga</div>
</div>
```
```solve
<div class="container">
  <div class="row">
    <div class="col">Satu</div>
    <div class="col">Dua</div>
    <div class="col">Tiga</div>
  </div>
</div>
```
@3 .container > .row > .col :: Ketiga kolom berada langsung di dalam satu row
@1 .row :: Hanya ada satu row
* Ada satu lapisan yang hilang.

## bs-responsif | Grid di berbagai layar | Satu HTML untuk HP, tablet, dan komputer. | 10 | grid,columns,breakpoints
Kolom bisa punya ukuran berbeda untuk setiap lebar layar.
```demo 400,800,1100
<div class="container text-center">
  <div class="row g-2">
    <div class="col-12 col-md-6 col-lg-3"><div class="bg-primary-subtle border p-3">1</div></div>
    <div class="col-12 col-md-6 col-lg-3"><div class="bg-primary-subtle border p-3">2</div></div>
    <div class="col-12 col-md-6 col-lg-3"><div class="bg-primary-subtle border p-3">3</div></div>
    <div class="col-12 col-md-6 col-lg-3"><div class="bg-primary-subtle border p-3">4</div></div>
  </div>
</div>
```
: col-12 :: Di HP, satu kolom penuh.
: col-md-6 :: Mulai 768px, dua kolom.
: col-lg-3 :: Mulai 992px, empat kolom.
Bacalah dari kiri ke kanan seperti kalimat: “12 di HP, 6 di tablet, 3 di komputer”. Kelas untuk layar lebih besar menimpa yang lebih kecil.
### Cara lebih singkat
```demo 400,800,1100
<div class="container text-center">
  <div class="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-2">
    <div class="col"><div class="bg-success-subtle border p-3">1</div></div>
    <div class="col"><div class="bg-success-subtle border p-3">2</div></div>
    <div class="col"><div class="bg-success-subtle border p-3">3</div></div>
    <div class="col"><div class="bg-success-subtle border p-3">4</div></div>
  </div>
</div>
```
`row-cols-md-2` berarti “dua kolom per baris”. Jumlahnya diatur sekali di `row`, cocok untuk daftar kartu.
```banding html
<div class="col-6 col-md-12">…</div>
---
<div class="col-12 col-md-6">…</div>
---
Mulai dari layar kecil. Versi salah justru membuat kolom sempit di HP dan lebar di komputer.
```
> `col-12` di HP boleh tidak ditulis, karena tanpa ukuran pun kolom `col-md-6` sudah penuh di bawah 768px. Menulisnya membuat maksudmu lebih jelas.
! Tampilan HP sama dengan komputer | Browser tidak tahu lebar layarnya. | `meta viewport` belum dipasang. | Tambahkan di `<head>`.
?? bs-responsif-tiga | isi | Tiga ukuran layar | 25
Lengkapi supaya setiap menu penuh di HP, dua kolom di tablet (`md`), dan tiga kolom di komputer (`lg`).
```start
<div class="container">
  <div class="row">
    <div class="col-12 ___ ___">Kopi</div>
  </div>
</div>
```
```solve
<div class="container">
  <div class="row">
    <div class="col-12 col-md-6 col-lg-4">Kopi</div>
  </div>
</div>
```
@ .row > .col-12.col-md-6.col-lg-4 :: Kolomnya 12, lalu 6, lalu 4
* Dua kolom berarti 12 ÷ 2 bagian.
* Tiga kolom berarti 12 ÷ 3 bagian.
?? bs-responsif-cols | tulis | Daftar dengan row-cols | 30
Buat container berisi satu `row` yang menampilkan 1 kolom di HP dan 3 kolom mulai `md`. Isi dengan tiga `col`.
```solve
<div class="container">
  <div class="row row-cols-1 row-cols-md-3">
    <div class="col">Kopi</div>
    <div class="col">Teh</div>
    <div class="col">Roti</div>
  </div>
</div>
```
@ .container > .row.row-cols-1.row-cols-md-3 :: Jumlah kolom diatur di row
@3 .row > .col :: Ada tiga kolom
* Kelasnya dipasang di `row`, bukan di kolom.

## bs-gutter | Jarak, urutan, dan geseran kolom | Gutter, order, offset, dan perataan. | 9 | gutters,columns
### Gutter: jarak antar kolom
```demo 600
<div class="container text-center">
  <div class="row g-4">
    <div class="col-6"><div class="bg-primary-subtle p-2">g-4</div></div>
    <div class="col-6"><div class="bg-primary-subtle p-2">g-4</div></div>
    <div class="col-6"><div class="bg-primary-subtle p-2">g-4</div></div>
    <div class="col-6"><div class="bg-primary-subtle p-2">g-4</div></div>
  </div>
</div>
```
: g-4 :: Jarak mendatar dan tegak.
: gx-4 :: Mendatar saja.
: gy-4 :: Tegak saja.
: g-0 :: Tanpa jarak.
Jarak dibuat dengan `padding` di dalam kolom. Karena itu warna latar sebaiknya dipasang di elemen **di dalam** kolom, bukan di kolomnya. Kalau tidak, jaraknya ikut berwarna.
### Menggeser
```demo 600
<div class="container text-center">
  <div class="row">
    <div class="col-6 offset-3 bg-success-subtle border">offset-3, jadi di tengah</div>
  </div>
  <div class="row mt-2">
    <div class="col-4 bg-warning-subtle border">kiri</div>
    <div class="col-4 ms-auto bg-warning-subtle border">ms-auto</div>
  </div>
</div>
```
`offset-3` melewati 3 bagian di awal. `ms-auto` mendorong kolom sampai ke ujung.
### Perataan
```demo 600
<div class="container text-center">
  <div class="row align-items-center justify-content-between bg-light" style="height:110px">
    <div class="col-3 bg-info-subtle border">satu</div>
    <div class="col-3 bg-info-subtle border">dua</div>
    <div class="col-3 bg-info-subtle border">tiga</div>
  </div>
</div>
```
: align-items-center :: Rata tengah secara tegak.
: justify-content-between :: Sisa ruang dibagi di antara kolom.
### Mengubah urutan
```demo 400,900
<div class="container text-center">
  <div class="row">
    <div class="col-12 col-md-4 order-2 order-md-1 bg-secondary-subtle border">Menu samping</div>
    <div class="col-12 col-md-8 order-1 order-md-2 bg-primary-subtle border">Isi utama</div>
  </div>
</div>
```
Di HP isi utama tampil dulu, di komputer menu samping berada di kiri.
> `order` hanya mengubah tampilan. Tombol Tab dan pembaca layar tetap mengikuti urutan HTML. Jangan memakainya untuk susunan yang urutannya penting.
! Kolom tidak muat lalu turun | Margin manual menambah lebar. | Memakai `me-3` di antara `col-6`. | Pakai gutter `g-3` di `row`.
?? bs-gutter-tengah | isi | Formulir di tengah | 20
Kolom selebar 6 ini harus berada tepat di tengah. Isi kelas gesernya.
```start
<div class="container">
  <div class="row">
    <div class="col-6 ___">Masuk</div>
  </div>
</div>
```
```solve
<div class="container">
  <div class="row">
    <div class="col-6 offset-3">Masuk</div>
  </div>
</div>
```
@ .row > .col-6.offset-3 :: Digeser 3 bagian
* Sisanya 12 − 6 = 6. Bagi dua untuk kiri dan kanan.
?? bs-gutter-latar | perbaiki | Jarak yang tidak terlihat | 25
Jarak antar kolom tidak terlihat karena warnanya dipasang di kolom. Pindahkan `bg-light p-3` ke `<div>` baru di dalam setiap kolom.
```start
<div class="container">
  <div class="row g-3">
    <div class="col bg-light p-3">A</div>
    <div class="col bg-light p-3">B</div>
  </div>
</div>
```
```solve
<div class="container">
  <div class="row g-3">
    <div class="col"><div class="bg-light p-3">A</div></div>
    <div class="col"><div class="bg-light p-3">B</div></div>
  </div>
</div>
```
@2 .row > .col > .bg-light.p-3 :: Warna dan padding ada di elemen dalam
@0 .col.bg-light :: Kolomnya sendiri tidak berwarna
* Kolom hanya mengatur letak. Hiasan ada di dalamnya.

## bs-flex | Flex dan stack | Menyusun isi yang kecil tanpa grid. | 9 | flex,stacks
Grid cocok untuk rangka halaman. Untuk menyusun beberapa tombol atau ikon, **flex** lebih sederhana.
```demo 500
<div class="d-flex justify-content-between align-items-center border p-2">
  <strong>Kedai</strong>
  <button class="btn btn-sm btn-primary">Masuk</button>
</div>
<div class="d-flex flex-wrap gap-2 mt-3">
  <span class="badge text-bg-secondary">Kopi</span>
  <span class="badge text-bg-secondary">Teh</span>
  <span class="badge text-bg-secondary">Roti</span>
</div>
```
: d-flex :: Mengaktifkan flex.
: justify-content-between :: Mengatur arah utama, biasanya mendatar.
: align-items-center :: Mengatur arah silang, biasanya tegak.
: gap-2 :: Jarak antar isi, tanpa margin di ujung.
: flex-wrap :: Boleh pindah baris.
### Isi yang mengembang
```demo 500
<div class="d-flex gap-2">
  <input class="form-control flex-grow-1" aria-label="Cari" placeholder="Cari menu">
  <button class="btn btn-dark flex-shrink-0">Cari</button>
</div>
```
`flex-grow-1` mengambil semua sisa ruang. `flex-shrink-0` mencegah tombol mengecil.
### Stack
```demo 500
<div class="vstack gap-2">
  <div class="bg-light border p-2">vstack: ke bawah</div>
  <div class="bg-light border p-2">jarak seragam</div>
</div>
<div class="hstack gap-3 mt-3">
  <div class="bg-light border p-2">hstack</div>
  <div class="bg-light border p-2 ms-auto">didorong ke kanan</div>
  <div class="vr"></div>
  <div class="bg-light border p-2">akhir</div>
</div>
```
`vstack` dan `hstack` adalah singkatan flex yang paling sering dipakai. `vr` membuat garis tegak.
### Mengikuti layar
```demo 400,900
<div class="d-flex flex-column flex-md-row gap-2">
  <button class="btn btn-primary">Pesan</button>
  <button class="btn btn-outline-primary">Lihat menu</button>
</div>
```
Tombol menumpuk di HP supaya mudah ditekan, dan sejajar mulai layar sedang.
! gap tidak bekerja | Induknya bukan flex atau grid. | `gap-2` dipasang tanpa `d-flex`. | Tambahkan `d-flex`.
?? bs-flex-kepala | tulis | Kepala kartu | 25
Buat satu `<div>` yang menaruh `<strong>Menu</strong>` di kiri dan `<a href="#">Semua</a>` di kanan, rata tengah secara tegak.
```solve
<div class="d-flex justify-content-between align-items-center">
  <strong>Menu</strong>
  <a href="#">Semua</a>
</div>
```
@ .d-flex.justify-content-between.align-items-center > strong :: Susunannya benar
@ .d-flex > strong + a :: Tautan berada setelah judul
* Dibutuhkan tiga kelas: pengaktif, arah utama, dan arah silang.
?? bs-flex-gap | perbaiki | Tombol yang berdempetan | 15
`gap-2` tidak berpengaruh. Perbaiki.
```start
<div class="gap-2">
  <button class="btn btn-primary">Ya</button>
  <button class="btn btn-secondary">Tidak</button>
</div>
```
```solve
<div class="d-flex gap-2">
  <button class="btn btn-primary">Ya</button>
  <button class="btn btn-secondary">Tidak</button>
</div>
```
@ .d-flex.gap-2 > .btn + .btn :: Kedua tombol berada di dalam flex dengan gap
* `gap` membutuhkan induk flex atau grid.
