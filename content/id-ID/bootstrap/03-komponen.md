# Komponen
## bs-tombol | Tombol | Warna, ukuran, keadaan, dan kelompok. | 9 | buttons,button-group
```demo 560
<div class="d-flex flex-wrap gap-2">
  <button type="button" class="btn btn-primary">Utama</button>
  <button type="button" class="btn btn-secondary">Kedua</button>
  <button type="button" class="btn btn-outline-primary">Garis</button>
  <button type="button" class="btn btn-danger">Hapus</button>
  <button type="button" class="btn btn-link">Tautan</button>
</div>
```
Satu layar sebaiknya punya **satu** tombol `btn-primary`, untuk tindakan terpenting. Sisanya memakai garis atau warna kedua.
### Ukuran dan lebar
```demo 420
<button type="button" class="btn btn-dark btn-lg">Besar</button>
<button type="button" class="btn btn-dark">Biasa</button>
<button type="button" class="btn btn-dark btn-sm">Kecil</button>
<div class="d-grid mt-3"><button type="button" class="btn btn-success">Selebar wadah</button></div>
```
`d-grid` pada pembungkus membuat tombol penuh. Bootstrap 5 tidak punya `btn-block`.
### Keadaan
```demo 420
<button type="button" class="btn btn-primary" disabled>Tidak aktif</button>
<button type="button" class="btn btn-primary" disabled>
  <span class="spinner-border spinner-border-sm" aria-hidden="true"></span>
  <span role="status">Menyimpan…</span>
</button>
```
Tombol yang sedang bekerja dimatikan, supaya tidak ditekan dua kali.
### Kelompok tombol
```demo 420
<div class="btn-group" role="group" aria-label="Pilih tampilan">
  <button type="button" class="btn btn-outline-secondary active" aria-pressed="true">Daftar</button>
  <button type="button" class="btn btn-outline-secondary" aria-pressed="false">Kartu</button>
</div>
```
### Tombol atau tautan?
: <button> :: Melakukan sesuatu di halaman ini, misalnya menyimpan atau membuka menu.
: <a class="btn"> :: Pindah ke halaman lain.
Rupanya sama, tetapi keyboard dan pembaca layar memperlakukannya berbeda.
> Di dalam formulir, `<button>` tanpa `type` berarti **kirim**. Tulis `type="button"` untuk tombol biasa.
! Formulir terkirim sendiri | Tombol biasa dianggap tombol kirim. | `type` tidak ditulis. | Tambahkan `type="button"`.
?? bs-tombol-pasangan | tulis | Simpan dan batal | 25
Buat dua tombol. `Simpan` adalah tindakan utama yang mengirim formulir (`type="submit"`). `Batal` berupa tombol garis abu-abu (`secondary`) yang tidak mengirim.
```solve
<button type="submit" class="btn btn-primary">Simpan</button>
<button type="button" class="btn btn-outline-secondary">Batal</button>
```
@ button.btn.btn-primary[type="submit"] :: Simpan adalah tombol utama yang mengirim
@ button.btn.btn-outline-secondary[type="button"] :: Batal berupa tombol garis yang tidak mengirim
* Tombol garis memakai `btn-outline-…`.
?? bs-tombol-lebar | ganti | Pengganti btn-block | 15
`btn-block` tidak ada lagi. Buat tombol ini selebar wadahnya dengan cara Bootstrap 5.
```start
<div>
  <button type="button" class="btn btn-success btn-block">Bayar</button>
</div>
```
```solve
<div class="d-grid">
  <button type="button" class="btn btn-success">Bayar</button>
</div>
```
@ .d-grid > .btn.btn-success :: Pembungkusnya memakai d-grid
@0 .btn-block :: btn-block sudah dihapus
* Kelasnya dipasang di pembungkus.

## bs-kartu | Kartu | Wadah serbaguna untuk satu benda. | 10 | card,stretched-link
```demo 420
<div class="card" style="max-width:18rem">
  <img src="kopi.jpg" class="card-img-top" alt="Kopi susu">
  <div class="card-body">
    <h2 class="card-title h5">Kopi susu</h2>
    <p class="card-text">Manis, lembut, dan dingin.</p>
    <a href="#" class="btn btn-primary">Pesan</a>
  </div>
</div>
```
: card :: Bingkai. Lebarnya selalu penuh, jadi batasi lewat grid.
: card-img-top :: Gambar yang menempel di atas.
: card-body :: Isi dengan padding.
: card-title, card-text :: Jarak judul dan paragraf.
: card-header, card-footer :: Bagian atas dan bawah yang terpisah.
### Kartu di dalam grid
```demo 400,900
<div class="container">
  <div class="row row-cols-1 row-cols-md-3 g-3">
    <div class="col"><div class="card h-100"><div class="card-body"><h2 class="h6">Kopi</h2><p class="mb-0">Pendek.</p></div><div class="card-footer">Rp18.000</div></div></div>
    <div class="col"><div class="card h-100"><div class="card-body"><h2 class="h6">Teh</h2><p class="mb-0">Penjelasan yang lebih panjang daripada kartu di sebelahnya.</p></div><div class="card-footer">Rp10.000</div></div></div>
    <div class="col"><div class="card h-100"><div class="card-body"><h2 class="h6">Roti</h2><p class="mb-0">Hangat.</p></div><div class="card-footer">Rp12.000</div></div></div>
  </div>
</div>
```
`h-100` membuat semua kartu sama tinggi. `card-footer` membuat harga selalu sejajar di bawah.
### Seluruh kartu bisa ditekan
```demo 420
<div class="card position-relative">
  <div class="card-body">
    <h2 class="h6"><a href="#" class="stretched-link text-decoration-none">Promo akhir tahun</a></h2>
    <p class="mb-0">Tekan di mana saja pada kartu ini.</p>
  </div>
</div>
```
`stretched-link` memperluas area tautan sampai memenuhi kartu. Pakai hanya kalau kartu punya **satu** tujuan.
! Tinggi kartu tidak sama | Setiap kartu setinggi isinya. | Belum memakai `h-100`. | Tambahkan pada `card`.
?? bs-kartu-dasar | tulis | Kartu menu | 30
Buat kartu berisi `card-body`. Di dalamnya ada `<h2>` berkelas `card-title` bertuliskan `Teh` dan `<p>` berkelas `card-text`.
```solve
<div class="card">
  <div class="card-body">
    <h2 class="card-title">Teh</h2>
    <p class="card-text">Hangat dan ringan.</p>
  </div>
</div>
```
@ .card > .card-body > h2.card-title :: Judul berada di dalam card-body
@ .card-body > h2 + p.card-text :: Paragraf berada setelah judul
* `card-body` memberi padding pada isinya.
?? bs-kartu-tinggi | perbaiki | Kartu yang tidak rata | 20
Buat kedua kartu sama tinggi.
```start
<div class="row">
  <div class="col"><div class="card">Pendek</div></div>
  <div class="col"><div class="card">Isi yang jauh lebih panjang</div></div>
</div>
```
```solve
<div class="row">
  <div class="col"><div class="card h-100">Pendek</div></div>
  <div class="col"><div class="card h-100">Isi yang jauh lebih panjang</div></div>
</div>
```
@2 .col > .card.h-100 :: Kedua kartu setinggi kolomnya
* Tingginya 100% dari kolom.

## bs-daftar | Daftar dan lencana | List group dan badge. | 7 | list-group,badge
```demo 420
<ul class="list-group">
  <li class="list-group-item d-flex justify-content-between align-items-center">Pesanan <span class="badge text-bg-primary rounded-pill">14</span></li>
  <li class="list-group-item">Pelanggan</li>
  <li class="list-group-item disabled" aria-disabled="true">Laporan</li>
</ul>
```
: list-group :: Bingkai daftar.
: list-group-item :: Satu baris. Wajib di setiap isi.
: badge :: Lencana kecil untuk angka atau status.
: rounded-pill :: Ujungnya bulat.
### Daftar yang bisa ditekan
```demo 420
<div class="list-group">
  <a href="#" class="list-group-item list-group-item-action active" aria-current="true">Semua</a>
  <a href="#" class="list-group-item list-group-item-action">Minuman</a>
  <a href="#" class="list-group-item list-group-item-action">Makanan</a>
</div>
```
Untuk tautan atau tombol, pembungkusnya `<div>`, dan setiap isi mendapat `list-group-item-action`.
### Di dalam kartu
```demo 420
<div class="card">
  <div class="card-header">Struk</div>
  <ul class="list-group list-group-flush">
    <li class="list-group-item">Kopi, Rp18.000</li>
    <li class="list-group-item">Roti, Rp12.000</li>
  </ul>
</div>
```
`list-group-flush` menghapus garis luar, supaya menyatu dengan kartunya.
### Lencana di atas tombol
```demo 420
<button type="button" class="btn btn-dark position-relative mt-2">
  Pesan masuk
  <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill text-bg-danger">3<span class="visually-hidden"> pesan belum dibaca</span></span>
</button>
```
`visually-hidden` hanya dibaca oleh pembaca layar. Tanpa itu, pengguna hanya mendengar “3”.
! Isi daftar tampil polos | Kelas isinya kurang. | Hanya `<ul>` yang diberi kelas. | Tambahkan `list-group-item` pada setiap `<li>`.
?? bs-daftar-hitung | tulis | Daftar dengan jumlah | 30
Buat `list-group` dari `<ul>` dengan dua isi. Di dalam isi pertama ada `badge` berwarna `text-bg-danger` bertuliskan `5`.
```solve
<ul class="list-group">
  <li class="list-group-item">Keranjang <span class="badge text-bg-danger">5</span></li>
  <li class="list-group-item">Riwayat</li>
</ul>
```
@2 ul.list-group > li.list-group-item :: Ada dua isi daftar
@ li:first-child .badge.text-bg-danger :: Lencana merah di isi pertama
* Setiap `<li>` butuh kelasnya sendiri.

## bs-pesan | Pesan dan keadaan memuat | Alert, progress, spinner, dan placeholder. | 9 | alerts,progress,spinners,placeholders
### Alert
```live
<div class="alert alert-success" role="status">Pesanan tersimpan.</div>
<div class="alert alert-warning alert-dismissible fade show" role="alert">
  <strong>Stok menipis.</strong> Sisa 3 bungkus.
  <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Tutup"></button>
</div>
```
: alert alert-warning :: Bentuk dan warna menurut arti.
: alert-dismissible :: Memberi ruang untuk tombol tutup.
: fade show :: Menghilang dengan halus.
: data-bs-dismiss="alert" :: Menutup alert terdekat. Membutuhkan JavaScript Bootstrap.
: role="alert" :: Pembaca layar langsung membacakannya. Untuk pesan biasa, cukup `role="status"`.
### Progress
```demo 420
<div class="progress" role="progressbar" aria-label="Unggahan" aria-valuenow="65" aria-valuemin="0" aria-valuemax="100">
  <div class="progress-bar" style="width:65%">65%</div>
</div>
<div class="progress mt-3" role="progressbar" aria-label="Memproses" aria-valuenow="100" aria-valuemin="0" aria-valuemax="100" style="height:8px">
  <div class="progress-bar progress-bar-striped bg-success" style="width:100%"></div>
</div>
```
Lebar batang ditulis di `style`, dan angkanya juga ditulis di `aria-valuenow`.
### Spinner dan placeholder
```live
<div class="d-flex gap-3 align-items-center">
  <div class="spinner-border text-primary" role="status"><span class="visually-hidden">Memuat…</span></div>
  <div class="spinner-grow text-success" role="status"><span class="visually-hidden">Memuat…</span></div>
</div>
<div class="card mt-3" aria-hidden="true">
  <div class="card-body">
    <p class="card-title placeholder-glow"><span class="placeholder col-6"></span></p>
    <p class="placeholder-glow mb-0"><span class="placeholder col-7"></span> <span class="placeholder col-4"></span> <span class="placeholder col-10"></span></p>
  </div>
</div>
```
: progress :: Saat kamu tahu berapa persen yang selesai.
: spinner :: Saat lamanya tidak diketahui dan singkat.
: placeholder :: Saat bentuk isinya sudah diketahui. Halaman terasa lebih cepat.
! Alert tidak bisa ditutup | JavaScript-nya tidak ada. | Hanya CSS yang dipasang. | Pasang `bootstrap.bundle.min.js`.
?? bs-pesan-tutup | isi | Alert yang bisa ditutup | 25
Lengkapi supaya pesan ini bisa ditutup.
```start
<div class="alert alert-info ___" role="alert">
  Kedai tutup pukul 21.00.
  <button type="button" class="btn-close" ___ aria-label="Tutup"></button>
</div>
```
```solve
<div class="alert alert-info alert-dismissible" role="alert">
  Kedai tutup pukul 21.00.
  <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Tutup"></button>
</div>
```
@ .alert.alert-dismissible > .btn-close[data-bs-dismiss="alert"] :: Pesannya bisa ditutup
* Atribut Bootstrap 5 selalu diawali `data-bs-`.
?? bs-pesan-progress | perbaiki | Batang yang selalu kosong | 20
Unggahan sudah 40%, tetapi batangnya kosong. Isi lebar batang dan samakan nilainya untuk pembaca layar.
```start
<div class="progress" role="progressbar" aria-label="Unggah" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100">
  <div class="progress-bar"></div>
</div>
```
```solve
<div class="progress" role="progressbar" aria-label="Unggah" aria-valuenow="40" aria-valuemin="0" aria-valuemax="100">
  <div class="progress-bar" style="width: 40%"></div>
</div>
```
@ .progress[aria-valuenow="40"] :: Nilainya 40 untuk pembaca layar
~ width: 40% :: Lebar batangnya 40%
* Lebar ditulis di `style`.

# Navigasi
## bs-navbar | Navbar | Menu utama yang menciut di HP. | 12 | navbar,offcanvas
```live
<nav class="navbar navbar-expand-md bg-body-tertiary" aria-label="Utama">
  <div class="container-fluid">
    <a class="navbar-brand" href="#">Kedai Sabrina</a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu" aria-controls="menu" aria-expanded="false" aria-label="Buka menu">
      <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse" id="menu">
      <ul class="navbar-nav me-auto">
        <li class="nav-item"><a class="nav-link active" aria-current="page" href="#">Beranda</a></li>
        <li class="nav-item"><a class="nav-link" href="#">Menu</a></li>
        <li class="nav-item"><a class="nav-link" href="#">Kontak</a></li>
      </ul>
      <button class="btn btn-outline-primary" type="button">Masuk</button>
    </div>
  </div>
</nav>
<main class="p-3">Tekan tombol garis tiga kalau layarmu sempit.</main>
```
Panjang, tetapi bagiannya selalu sama. Pahami sekali, lalu salin untuk setiap proyek.
: navbar-expand-md :: Menciut di bawah 768px, terbuka mulai 768px.
: navbar-brand :: Nama atau logo.
: navbar-toggler :: Tombol garis tiga, hanya tampil saat menciut.
: data-bs-target="#menu" :: Harus sama dengan `id` bagian yang dibuka.
: collapse navbar-collapse :: Bagian yang dibuka dan ditutup.
: navbar-nav :: Daftar tautan.
: me-auto :: Mendorong isi berikutnya ke kanan.
: active :: Menandai halaman sekarang. Tambahkan `aria-current="page"`.
### Warna gelap
```demo 900
<nav class="navbar navbar-expand bg-dark" data-bs-theme="dark" aria-label="Contoh gelap">
  <div class="container-fluid">
    <a class="navbar-brand" href="#">Kedai</a>
    <div class="navbar-nav"><a class="nav-link active" href="#">Beranda</a><a class="nav-link" href="#">Menu</a></div>
  </div>
</nav>
```
`data-bs-theme="dark"` memberi tahu bahwa latarnya gelap, sehingga tulisannya menjadi terang. Kelas lama `navbar-dark` tidak disarankan lagi.
### Menempel di atas
Tambahkan `sticky-top` supaya navbar tetap terlihat saat digulir. Kalau memakai `fixed-top`, navbar keluar dari susunan halaman, jadi beri `padding-top` pada `<body>`.
### Menu dari samping
Ganti `collapse navbar-collapse` dengan `offcanvas offcanvas-end`, dan `data-bs-toggle="collapse"` dengan `data-bs-toggle="offcanvas"`. Menunya akan bergeser dari kanan. Cara kerjanya dibahas di materi Offcanvas.
! Tombol menu tidak bereaksi | Tombol dan menunya tidak tersambung. | `data-bs-target` tidak sama dengan `id`, atau JavaScript belum dipasang. | Samakan, termasuk tanda `#`.
! Menu selalu menciut | Tidak ada batas pembukaannya. | `navbar-expand-…` tidak ditulis. | Tambahkan misalnya `navbar-expand-lg`.
?? bs-navbar-sambung | perbaiki | Tombol yang tidak bekerja | 25
Tombol menu ini tidak membuka apa pun. Cari dua kesalahannya.
```start
<nav class="navbar navbar-expand-lg">
  <button class="navbar-toggler" type="button" data-toggle="collapse" data-bs-target="#navigasi" aria-label="Buka menu">
    <span class="navbar-toggler-icon"></span>
  </button>
  <div class="collapse navbar-collapse" id="menu">
    <a class="nav-link" href="#">Beranda</a>
  </div>
</nav>
```
```solve
<nav class="navbar navbar-expand-lg">
  <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu" aria-label="Buka menu">
    <span class="navbar-toggler-icon"></span>
  </button>
  <div class="collapse navbar-collapse" id="menu">
    <a class="nav-link" href="#">Beranda</a>
  </div>
</nav>
```
@ .navbar-toggler[data-bs-toggle="collapse"][data-bs-target="#menu"] :: Tombol memakai atribut Bootstrap 5 dan menunjuk #menu
@ #menu.collapse.navbar-collapse :: Bagian menunya tetap ada
* Bandingkan `data-bs-target` dengan `id`.
* Satu atribut masih memakai nama Bootstrap 4.
?? bs-navbar-kanan | isi | Tombol di ujung kanan | 20
Isi kelas pada daftar tautan supaya tombol `Masuk` terdorong ke kanan.
```start
<nav class="navbar navbar-expand">
  <ul class="navbar-nav ___">
    <li class="nav-item"><a class="nav-link" href="#">Menu</a></li>
  </ul>
  <button class="btn btn-primary" type="button">Masuk</button>
</nav>
```
```solve
<nav class="navbar navbar-expand">
  <ul class="navbar-nav me-auto">
    <li class="nav-item"><a class="nav-link" href="#">Menu</a></li>
  </ul>
  <button class="btn btn-primary" type="button">Masuk</button>
</nav>
```
@ .navbar-nav.me-auto + .btn :: Daftar mengambil semua sisa ruang di kanannya
* Margin otomatis di sisi akhir.

## bs-tab | Tab, breadcrumb, dan nomor halaman | Navigasi di dalam halaman. | 9 | navs-tabs,breadcrumb,pagination
### Tab yang mengganti isi
```live
<ul class="nav nav-tabs" role="tablist">
  <li class="nav-item" role="presentation"><button class="nav-link active" id="tab-info" data-bs-toggle="tab" data-bs-target="#info" type="button" role="tab" aria-controls="info" aria-selected="true">Info</button></li>
  <li class="nav-item" role="presentation"><button class="nav-link" id="tab-ulasan" data-bs-toggle="tab" data-bs-target="#ulasan" type="button" role="tab" aria-controls="ulasan" aria-selected="false">Ulasan</button></li>
</ul>
<div class="tab-content border border-top-0 p-3">
  <div class="tab-pane fade show active" id="info" role="tabpanel" aria-labelledby="tab-info" tabindex="0">Biji kopi dari Pangalengan.</div>
  <div class="tab-pane fade" id="ulasan" role="tabpanel" aria-labelledby="tab-ulasan" tabindex="0">Bintang lima dari 42 orang.</div>
</div>
```
: nav nav-tabs :: Rupa tab. Ganti dengan `nav-pills` untuk bentuk tombol, atau `nav-underline` untuk garis bawah.
: data-bs-toggle="tab" :: Menghidupkan tab.
: tab-pane :: Satu isi. `show active` pada yang pertama tampil.
Tab hanya untuk mengganti isi di halaman yang **sama**. Kalau setiap tab adalah halaman lain, pakai `<nav>` berisi tautan biasa.
### Breadcrumb
```demo 420
<nav aria-label="Jejak halaman">
  <ol class="breadcrumb">
    <li class="breadcrumb-item"><a href="#">Beranda</a></li>
    <li class="breadcrumb-item"><a href="#">Menu</a></li>
    <li class="breadcrumb-item active" aria-current="page">Kopi susu</li>
  </ol>
</nav>
```
### Nomor halaman
```demo 420
<nav aria-label="Halaman daftar menu">
  <ul class="pagination justify-content-center">
    <li class="page-item disabled"><span class="page-link">Sebelumnya</span></li>
    <li class="page-item active" aria-current="page"><a class="page-link" href="#">1</a></li>
    <li class="page-item"><a class="page-link" href="#">2</a></li>
    <li class="page-item"><a class="page-link" href="#">Berikutnya</a></li>
  </ul>
</nav>
```
Kelas `active` dan `disabled` dipasang di `<li>`, bukan di tautannya.
! Semua isi tab tersembunyi | Tidak ada yang aktif di awal. | `show active` belum dipasang pada salah satu `tab-pane`. | Tambahkan pada isi pertama.
?? bs-tab-jejak | tulis | Jejak halaman | 25
Buat `<ol class="breadcrumb">` dengan dua isi: tautan `Beranda`, lalu halaman sekarang bertuliskan `Menu` tanpa tautan.
```solve
<nav aria-label="Jejak halaman">
  <ol class="breadcrumb">
    <li class="breadcrumb-item"><a href="#">Beranda</a></li>
    <li class="breadcrumb-item active" aria-current="page">Menu</li>
  </ol>
</nav>
```
@2 ol.breadcrumb > li.breadcrumb-item :: Ada dua langkah
@ .breadcrumb-item:first-child > a :: Langkah pertama berupa tautan
@ .breadcrumb-item.active[aria-current="page"] :: Halaman sekarang ditandai
* Halaman sekarang memakai kelas `active` dan `aria-current="page"`.
?? bs-tab-aktif | perbaiki | Halaman aktif yang salah tempat | 20
Penanda halaman aktif dipasang di elemen yang salah. Pindahkan ke `<li>`.
```start
<ul class="pagination">
  <li class="page-item"><a class="page-link active" href="#">1</a></li>
  <li class="page-item"><a class="page-link" href="#">2</a></li>
</ul>
```
```solve
<ul class="pagination">
  <li class="page-item active"><a class="page-link" href="#">1</a></li>
  <li class="page-item"><a class="page-link" href="#">2</a></li>
</ul>
```
@1 .page-item.active :: Penandanya ada di li
@0 .page-link.active :: Tautannya tidak lagi memakai active
* Pasangannya adalah `page-item`.

# Formulir
## bs-formulir | Formulir | Isian, label, dan susunannya. | 11 | form-control,layout,floating-labels
```demo 460
<form>
  <div class="mb-3">
    <label for="nama" class="form-label">Nama</label>
    <input type="text" class="form-control" id="nama" autocomplete="name">
  </div>
  <div class="mb-3">
    <label for="email" class="form-label">Email</label>
    <input type="email" class="form-control" id="email" aria-describedby="bantuan" autocomplete="email">
    <div id="bantuan" class="form-text">Hanya untuk mengirim struk.</div>
  </div>
  <div class="mb-3">
    <label for="catatan" class="form-label">Catatan</label>
    <textarea class="form-control" id="catatan" rows="2"></textarea>
  </div>
  <button type="submit" class="btn btn-primary">Kirim</button>
</form>
```
: form-label :: Jarak untuk label.
: form-control :: Rupa isian: lebar penuh, garis, dan cahaya saat dipilih.
: form-text :: Keterangan di bawah isian. Sambungkan dengan `aria-describedby`.
: mb-3 :: Jarak antar isian.
Setiap isian **wajib** punya label. `placeholder` bukan pengganti label, karena hilang begitu diketik.
### Beberapa isian sebaris
```demo 400,900
<form class="row g-3">
  <div class="col-md-8">
    <label for="alamat" class="form-label">Alamat</label>
    <input class="form-control" id="alamat">
  </div>
  <div class="col-md-4">
    <label for="kode" class="form-label">Kode pos</label>
    <input class="form-control" id="kode" inputmode="numeric">
  </div>
</form>
```
Grid juga berlaku di formulir. `row` boleh dipasang langsung di `<form>`.
### Ukuran dan keadaan
```demo 460
<input class="form-control form-control-lg mb-2" aria-label="Besar" placeholder="Besar">
<input class="form-control form-control-sm mb-2" aria-label="Kecil" placeholder="Kecil">
<input class="form-control mb-2" aria-label="Tidak aktif" value="Tidak aktif" disabled>
<input class="form-control-plaintext" aria-label="Hanya dibaca" value="Hanya dibaca" readonly>
```
### Label mengambang
```demo 460
<div class="form-floating">
  <input type="email" class="form-control" id="surel" placeholder="nama@contoh.id">
  <label for="surel">Alamat email</label>
</div>
```
Di sini label ditulis **setelah** isian, dan `placeholder` wajib ada walaupun tidak terlihat.
! Label mengambang menutupi tulisan | Bootstrap tidak tahu isian itu kosong atau tidak. | `placeholder` tidak ditulis. | Tambahkan `placeholder`.
?? bs-formulir-isian | tulis | Satu isian lengkap | 30
Buat isian nomor telepon: label berkelas `form-label` bertuliskan `Telepon`, dan `<input type="tel">` berkelas `form-control`. Sambungkan keduanya dengan `id` bernama `telepon`.
```solve
<label for="telepon" class="form-label">Telepon</label>
<input type="tel" class="form-control" id="telepon">
```
@ label.form-label[for="telepon"] :: Label menunjuk isian telepon
@ input.form-control#telepon[type="tel"] :: Isian memakai kelas dan id yang benar
* `for` pada label harus sama dengan `id` pada isian.
?? bs-formulir-apung | perbaiki | Label mengambang yang rusak | 25
Label mengambang ini tidak bekerja. Perbaiki urutannya dan tambahkan atribut yang kurang.
```start
<div class="form-floating">
  <label for="sandi">Kata sandi</label>
  <input type="password" class="form-control" id="sandi">
</div>
```
```solve
<div class="form-floating">
  <input type="password" class="form-control" id="sandi" placeholder="Kata sandi">
  <label for="sandi">Kata sandi</label>
</div>
```
@ .form-floating > input[placeholder] + label[for="sandi"] :: Isian punya placeholder dan berada sebelum label
* Isian dulu, baru label.

## bs-pilihan | Pilihan dan gabungan isian | Select, centang, sakelar, dan input group. | 9 | select,checks-radios,range,input-group
```demo 460
<label for="ukuran" class="form-label">Ukuran</label>
<select class="form-select mb-3" id="ukuran">
  <option selected>Kecil</option>
  <option>Sedang</option>
  <option>Besar</option>
</select>
<div class="form-check">
  <input class="form-check-input" type="checkbox" id="setuju">
  <label class="form-check-label" for="setuju">Saya setuju</label>
</div>
<div class="form-check form-switch">
  <input class="form-check-input" type="checkbox" role="switch" id="kabar" checked>
  <label class="form-check-label" for="kabar">Kirim kabar promo</label>
</div>
```
: form-select :: Khusus `<select>`. Bukan `form-control`.
: form-check :: Pembungkus centang atau radio dan labelnya.
: form-switch :: Mengubah centang menjadi sakelar.
### Radio
```demo 460
<fieldset>
  <legend class="fs-6">Suhu</legend>
  <div class="form-check form-check-inline">
    <input class="form-check-input" type="radio" name="suhu" id="panas" checked>
    <label class="form-check-label" for="panas">Panas</label>
  </div>
  <div class="form-check form-check-inline">
    <input class="form-check-input" type="radio" name="suhu" id="dingin">
    <label class="form-check-label" for="dingin">Dingin</label>
  </div>
</fieldset>
```
Radio dengan `name` yang sama hanya bisa dipilih satu. `<legend>` menjelaskan pertanyaannya.
### Centang berbentuk tombol
```demo 460
<input type="checkbox" class="btn-check" id="boba" autocomplete="off">
<label class="btn btn-outline-primary" for="boba">Boba</label>
<input type="checkbox" class="btn-check" id="keju" checked autocomplete="off">
<label class="btn btn-outline-primary" for="keju">Keju</label>
```
### Isian dengan tambahan
```demo 460
<div class="input-group mb-3">
  <span class="input-group-text">Rp</span>
  <input class="form-control" inputmode="numeric" aria-label="Harga dalam rupiah">
</div>
<div class="input-group">
  <input class="form-control" aria-label="Kode promo" placeholder="Kode promo">
  <button class="btn btn-outline-secondary" type="button">Pakai</button>
</div>
```
### Geseran
```demo 460
<label for="gula" class="form-label">Kadar gula</label>
<input type="range" class="form-range" id="gula" min="0" max="100" step="25">
```
! Panah pilihan tidak muncul | Kelasnya salah. | `<select>` memakai `form-control`. | Ganti dengan `form-select`.
?? bs-pilihan-sakelar | tulis | Sakelar mode gelap | 30
Buat sakelar dengan `id="gelap"` dan label `Mode gelap`. Pakai pembungkus, kelas isian, dan kelas label yang benar.
```solve
<div class="form-check form-switch">
  <input class="form-check-input" type="checkbox" role="switch" id="gelap">
  <label class="form-check-label" for="gelap">Mode gelap</label>
</div>
```
@ .form-check.form-switch > input.form-check-input#gelap[type="checkbox"] :: Isian berupa sakelar
@ .form-switch > label.form-check-label[for="gelap"] :: Label tersambung
* Pembungkusnya butuh dua kelas.
?? bs-pilihan-rupiah | isi | Awalan Rp | 20
Lengkapi supaya `Rp` menempel di kiri isian.
```start
<div class="___">
  <span class="___">Rp</span>
  <input class="form-control" aria-label="Harga">
</div>
```
```solve
<div class="input-group">
  <span class="input-group-text">Rp</span>
  <input class="form-control" aria-label="Harga">
</div>
```
@ .input-group > .input-group-text + .form-control :: Awalan dan isian menyatu
* Nama kelas tulisannya diawali nama kelas pembungkusnya.

## bs-validasi | Validasi | Menandai isian yang salah dengan jelas. | 10 | validation
```live
<form id="f" novalidate>
  <div class="mb-3">
    <label for="email" class="form-label">Email</label>
    <input type="email" class="form-control" id="email" required aria-describedby="pesan">
    <div class="invalid-feedback" id="pesan">Tulis alamat email yang benar, misalnya nama@contoh.id.</div>
  </div>
  <button class="btn btn-primary" type="submit">Daftar</button>
</form>
---
const f = document.querySelector("#f");
f.addEventListener("submit", (e) => {
  e.preventDefault();
  if (f.checkValidity()) console.log("Siap dikirim");
  f.classList.add("was-validated");
});
```
1. `novalidate` mematikan gelembung bawaan browser, supaya pesan kita yang tampil.
2. `required` dan `type="email"` tetap menjadi aturannya.
3. `checkValidity()` memeriksa semua aturan itu.
4. `was-validated` menampilkan hasilnya: merah atau hijau.
### Dari server
```demo 460
<label for="nama" class="form-label">Nama pengguna</label>
<input class="form-control is-invalid" id="nama" value="sabrina" aria-describedby="galat" aria-invalid="true">
<div class="invalid-feedback" id="galat">Nama ini sudah dipakai.</div>
```
: is-invalid :: Menandai satu isian salah.
: is-valid :: Menandai satu isian benar.
: invalid-feedback :: Pesan. Tersembunyi sampai isian **di sebelahnya** bermasalah.
Cara ini dipakai kalau server yang memeriksa, misalnya di Laravel.
> Jangan tampilkan merah sebelum pengguna sempat mengisi. Tunggu sampai formulir dikirim atau isiannya ditinggalkan. Server tetap wajib memeriksa ulang.
! Pesan kesalahan tidak muncul | Pesannya bukan saudara isian. | `invalid-feedback` berada di luar pembungkus yang sama. | Taruh tepat setelah isiannya.
?? bs-validasi-server | perbaiki | Pesan yang tidak muncul | 25
Email ini ditolak server, tetapi pesannya tidak tampil. Tandai isiannya.
```start
<label for="email" class="form-label">Email</label>
<input class="form-control" id="email" value="sabrina@">
<div class="invalid-feedback">Email belum lengkap.</div>
```
```solve
<label for="email" class="form-label">Email</label>
<input class="form-control is-invalid" id="email" value="sabrina@">
<div class="invalid-feedback">Email belum lengkap.</div>
```
@ input.form-control.is-invalid + .invalid-feedback :: Isian ditandai dan pesannya tampil
* Kelasnya dipasang di isian.
?? bs-validasi-kirim | tulis | Periksa saat dikirim | 40 | javascript
Saat `#f` dikirim, cegah pemuatan ulang lalu tambahkan kelas `was-validated` pada formulirnya.
```page
<form id="f" novalidate><input required><button>Kirim</button></form>
```
```solve
const f = document.querySelector("#f");
f.addEventListener("submit", (e) => {
  e.preventDefault();
  f.classList.add("was-validated");
});
```
= (() => { const e = new Event("submit", { cancelable: true }); document.querySelector("#f").dispatchEvent(e); return [e.defaultPrevented, document.querySelector("#f").className]; })() ==> [true,"was-validated"] :: Dicegah dan kelasnya terpasang
* Pakai `addEventListener("submit", …)`.
