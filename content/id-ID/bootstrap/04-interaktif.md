# Komponen interaktif
## bs-js | Cara kerja JavaScript Bootstrap | Atribut data, kendali lewat kode, dan event. | 10 | javascript
Ada dua cara menghidupkan komponen. Yang pertama tanpa menulis JavaScript.
```live
<button class="btn btn-primary" type="button" data-bs-toggle="collapse" data-bs-target="#alamat" aria-expanded="false" aria-controls="alamat">Alamat</button>
<div class="collapse mt-2" id="alamat"><div class="border rounded p-3">Jalan Braga 10, Bandung</div></div>
```
: data-bs-toggle :: **Apa** yang dilakukan: `collapse`, `modal`, `dropdown`, dan lainnya.
: data-bs-target :: **Siapa** sasarannya, ditulis sebagai selector.
: data-bs-dismiss :: Menutup komponen yang membungkusnya.
### Lewat JavaScript
```live
<button class="btn btn-dark" id="b" type="button">Buka dari kode</button>
<div class="collapse mt-2" id="isi"><div class="border rounded p-3">Dibuka dengan toggle()</div></div>
---
const isi = bootstrap.Collapse.getOrCreateInstance("#isi", { toggle: false });
document.querySelector("#b").addEventListener("click", () => isi.toggle());

document.querySelector("#isi").addEventListener("shown.bs.collapse", () => console.log("sudah terbuka"));
document.querySelector("#isi").addEventListener("hidden.bs.collapse", () => console.log("sudah tertutup"));
```
: getOrCreateInstance :: Mengambil kendali yang sudah ada, atau membuatnya. Lebih aman daripada `new`, yang bisa membuat dua kendali.
: show(), hide(), toggle() :: Membuka, menutup, atau membalik.
: dispose() :: Melepas semuanya. Penting kalau elemennya akan dihapus.
### Event
Setiap komponen mengirim dua pasang event.
: show.bs.collapse :: Tepat **sebelum** dibuka. Bisa dibatalkan dengan `preventDefault()`.
: shown.bs.collapse :: **Setelah** animasinya selesai.
: hide dan hidden :: Sama, untuk penutupan.
> `show()` langsung kembali sebelum animasinya selesai. Kalau perlu melakukan sesuatu sesudahnya, tunggu event `shown`.
### Kombinasi dengan React atau Vue
Framework dan Bootstrap sama-sama ingin mengatur DOM. Pakai pustaka khusus, misalnya React-Bootstrap, untuk komponen interaktif.
! bootstrap is not defined | File JavaScript belum dimuat saat kodenya berjalan. | Skripmu berada sebelum `bootstrap.bundle.min.js`. | Tukar urutannya.
?? bs-js-atribut | isi | Hubungkan tombolnya | 20
Tombol ini harus membuka dan menutup `#jam` sebagai collapse.
```start
<button class="btn btn-primary" type="button" ___ ___>Jam buka</button>
<div class="collapse" id="jam">08.00 sampai 21.00</div>
```
```solve
<button class="btn btn-primary" type="button" data-bs-toggle="collapse" data-bs-target="#jam">Jam buka</button>
<div class="collapse" id="jam">08.00 sampai 21.00</div>
```
@ button[data-bs-toggle="collapse"][data-bs-target="#jam"] :: Tombol tersambung ke #jam
@ #jam.collapse :: Sasarannya collapse
* Satu atribut untuk “apa”, satu untuk “siapa”.

## bs-akordeon | Collapse dan akordeon | Membuka jawaban satu per satu. | 7 | collapse,accordion
```live
<div class="accordion" id="tanya">
  <div class="accordion-item">
    <h2 class="accordion-header">
      <button class="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#satu" aria-expanded="true" aria-controls="satu">Apakah bisa diantar?</button>
    </h2>
    <div id="satu" class="accordion-collapse collapse show" data-bs-parent="#tanya">
      <div class="accordion-body">Bisa, sampai 5 kilometer.</div>
    </div>
  </div>
  <div class="accordion-item">
    <h2 class="accordion-header">
      <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#dua" aria-expanded="false" aria-controls="dua">Bisa bayar nontunai?</button>
    </h2>
    <div id="dua" class="accordion-collapse collapse" data-bs-parent="#tanya">
      <div class="accordion-body">Bisa, dengan QRIS.</div>
    </div>
  </div>
</div>
```
: accordion-item :: Satu pertanyaan.
: accordion-button collapsed :: `collapsed` berarti sedang tertutup. Panahnya mengikuti kelas ini.
: collapse show :: Yang terbuka di awal.
: data-bs-parent="#tanya" :: Menutup yang lain saat satu dibuka. Hapus supaya beberapa boleh terbuka.
Untuk satu bagian saja, cukup `collapse` tanpa `accordion`.
> HTML punya `<details>` yang bisa melakukan hal serupa tanpa JavaScript. Pakai akordeon kalau kamu butuh rupa Bootstrap.
! Semua bagian bisa terbuka sekaligus | Kelompoknya tidak diketahui. | `data-bs-parent` tidak ditulis, atau `id`-nya salah. | Isi dengan selector pembungkus.
! Animasinya tersendat | Ada padding di elemen yang dianimasikan. | Padding dipasang di `collapse`. | Pindahkan padding ke elemen di dalamnya.
?? bs-akordeon-parent | isi | Hanya satu yang terbuka | 20
Buat kedua jawaban saling menutup.
```start
<div class="accordion" id="faq">
  <div class="accordion-collapse collapse show" id="a" ___>Jawaban A</div>
  <div class="accordion-collapse collapse" id="b" ___>Jawaban B</div>
</div>
```
```solve
<div class="accordion" id="faq">
  <div class="accordion-collapse collapse show" id="a" data-bs-parent="#faq">Jawaban A</div>
  <div class="accordion-collapse collapse" id="b" data-bs-parent="#faq">Jawaban B</div>
</div>
```
@2 .collapse[data-bs-parent="#faq"] :: Keduanya mengenal pembungkus yang sama
* Isinya selector untuk `id="faq"`.

## bs-dropdown | Dropdown | Menu yang muncul di dekat tombol. | 7 | dropdowns
```live
<div class="dropdown" style="min-height:230px">
  <button class="btn btn-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">Akun</button>
  <ul class="dropdown-menu">
    <li><h3 class="dropdown-header">Sabrina</h3></li>
    <li><a class="dropdown-item" href="#">Profil</a></li>
    <li><a class="dropdown-item" href="#">Pesanan</a></li>
    <li><hr class="dropdown-divider"></li>
    <li><button class="dropdown-item text-danger" type="button">Keluar</button></li>
  </ul>
</div>
```
: dropdown :: Pembungkus. Menjadi patokan letak menu.
: dropdown-toggle :: Menambahkan panah kecil.
: dropdown-menu :: Isinya, tersembunyi sampai dibuka.
: dropdown-item :: Satu pilihan. Boleh `<a>` atau `<button>`.
: dropdown-menu-end :: Merapatkan menu ke sisi akhir tombol.
Letaknya diatur Popper. Kalau tidak muat di bawah, menu otomatis pindah ke atas. Panah atas dan bawah di keyboard juga sudah berfungsi.
### Arah
Ganti `dropdown` dengan `dropup`, `dropend`, atau `dropstart`.
> Dropdown adalah menu, bukan isian. Untuk memilih satu nilai di formulir, pakai `<select class="form-select">`.
! Menu tidak muncul | Popper tidak ada. | Memakai `bootstrap.min.js` tanpa Popper. | Pakai `bootstrap.bundle.min.js`.
! Menu terpotong | Induknya memotong isi. | Dropdown berada di dalam `table-responsive` atau `overflow-hidden`. | Pindahkan menunya keluar dari pembungkus itu.
?? bs-dropdown-menu | perbaiki | Menu yang tidak terbuka | 25
Tiga hal kurang: pengaktif di tombol, kelas daftar, dan kelas pada pilihannya.
```start
<div class="dropdown">
  <button class="btn btn-dark dropdown-toggle" type="button">Urutkan</button>
  <ul>
    <li><a href="#">Termurah</a></li>
  </ul>
</div>
```
```solve
<div class="dropdown">
  <button class="btn btn-dark dropdown-toggle" type="button" data-bs-toggle="dropdown">Urutkan</button>
  <ul class="dropdown-menu">
    <li><a class="dropdown-item" href="#">Termurah</a></li>
  </ul>
</div>
```
@ .dropdown > button[data-bs-toggle="dropdown"] + ul.dropdown-menu :: Tombol dan menunya benar
@ .dropdown-menu .dropdown-item :: Pilihannya memakai dropdown-item
* Tombol butuh `data-bs-toggle`.

## bs-modal | Modal | Kotak dialog di atas halaman. | 11 | modal
```live
<button type="button" class="btn btn-danger" data-bs-toggle="modal" data-bs-target="#hapus">Hapus menu</button>
<div style="min-height:300px"></div>
<div class="modal fade" id="hapus" tabindex="-1" aria-labelledby="judul" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content">
      <div class="modal-header">
        <h1 class="modal-title fs-5" id="judul">Hapus kopi susu?</h1>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>
      </div>
      <div class="modal-body">Menu ini tidak bisa dikembalikan.</div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
        <button type="button" class="btn btn-danger">Hapus</button>
      </div>
    </div>
  </div>
</div>
```
: modal fade :: Lapisan yang menutupi layar.
: modal-dialog :: Mengatur lebar dan letak.
: modal-content :: Kotak putihnya.
: tabindex="-1" :: Supaya tombol Esc dan fokus bekerja.
: aria-labelledby :: Menyebutkan judul kepada pembaca layar.
: modal-dialog-centered :: Di tengah layar.
### Ukuran dan perilaku
: modal-sm, modal-lg, modal-xl :: Lebar kotak.
: modal-fullscreen-sm-down :: Memenuhi layar di HP.
: modal-dialog-scrollable :: Isinya yang bergulir, bukan kotaknya.
: data-bs-backdrop="static" :: Tidak tertutup saat area luar ditekan.
### Satu modal untuk banyak data
```live
<button class="btn btn-outline-primary" data-bs-toggle="modal" data-bs-target="#ubah" data-nama="Kopi">Ubah kopi</button>
<button class="btn btn-outline-primary" data-bs-toggle="modal" data-bs-target="#ubah" data-nama="Teh">Ubah teh</button>
<div style="min-height:220px"></div>
<div class="modal fade" id="ubah" tabindex="-1" aria-labelledby="judul-ubah" aria-hidden="true">
  <div class="modal-dialog"><div class="modal-content">
    <div class="modal-header"><h1 class="modal-title fs-5" id="judul-ubah">Ubah</h1><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button></div>
    <div class="modal-body"><label for="nama" class="form-label">Nama</label><input class="form-control" id="nama"></div>
  </div></div>
</div>
---
const modal = document.querySelector("#ubah");
modal.addEventListener("show.bs.modal", (e) => {
  const nama = e.relatedTarget.dataset.nama; // tombol yang ditekan
  modal.querySelector(".modal-title").textContent = `Ubah ${nama}`;
  modal.querySelector("#nama").value = nama;
});
modal.addEventListener("shown.bs.modal", () => modal.querySelector("#nama").focus());
```
`e.relatedTarget` adalah tombol yang membukanya. Kamu tidak perlu membuat satu modal untuk setiap baris data.
> Modal menghentikan pekerjaan pengguna. Pakai hanya untuk hal yang benar-benar harus diputuskan. Untuk pesan “berhasil”, pakai alert atau toast.
! Layar gelap tetapi modal tidak bisa ditekan | Modal berada di belakang lapisannya. | Modal ditaruh di dalam elemen dengan `position: fixed` atau `transform`. | Pindahkan modal langsung ke dalam `<body>`.
?? bs-modal-tutup | isi | Tombol batal | 20
Tombol `Batal` harus menutup modal, dan kotaknya harus berada di tengah layar.
```start
<div class="modal" id="m" tabindex="-1">
  <div class="modal-dialog ___">
    <div class="modal-content">
      <button type="button" class="btn btn-secondary" ___>Batal</button>
    </div>
  </div>
</div>
```
```solve
<div class="modal" id="m" tabindex="-1">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content">
      <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
    </div>
  </div>
</div>
```
@ .modal-dialog.modal-dialog-centered :: Berada di tengah
@ .modal-content [data-bs-dismiss="modal"] :: Tombolnya menutup modal
* Menutup memakai `data-bs-dismiss`.
?? bs-modal-susun | perbaiki | Lapisan yang hilang | 30
Kotak modal ini tampil transparan karena satu lapisan hilang. Tambahkan lapisan itu di antara `modal-dialog` dan `modal-body`.
```start
<div class="modal fade" id="info" tabindex="-1">
  <div class="modal-dialog">
    <div class="modal-body">Kedai libur besok.</div>
  </div>
</div>
```
```solve
<div class="modal fade" id="info" tabindex="-1">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-body">Kedai libur besok.</div>
    </div>
  </div>
</div>
```
@ .modal > .modal-dialog > .modal-content > .modal-body :: Keempat lapisannya lengkap
* Lapisan itu memberi latar putih dan garis.

## bs-offcanvas | Offcanvas | Panel yang bergeser dari tepi layar. | 7 | offcanvas
```live
<button class="btn btn-primary" type="button" data-bs-toggle="offcanvas" data-bs-target="#keranjang" aria-controls="keranjang">Keranjang</button>
<div style="min-height:260px"></div>
<div class="offcanvas offcanvas-end" tabindex="-1" id="keranjang" aria-labelledby="judul-keranjang" style="--bs-offcanvas-width:260px">
  <div class="offcanvas-header">
    <h2 class="offcanvas-title h5" id="judul-keranjang">Keranjang</h2>
    <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Tutup"></button>
  </div>
  <div class="offcanvas-body">Kopi susu, 2 gelas</div>
</div>
```
: offcanvas-start, offcanvas-end :: Dari sisi awal atau akhir.
: offcanvas-top, offcanvas-bottom :: Dari atas atau bawah.
: --bs-offcanvas-width :: Lebar panel. Aslinya 400px.
: data-bs-scroll="true" :: Halaman di belakang tetap bisa digulir.
### Hanya di layar kecil
```demo 1100
<div class="offcanvas-lg offcanvas-start border p-3" tabindex="-1" id="saring" aria-label="Saring">Di bawah 992px, bagian ini menjadi panel samping.</div>
```
`offcanvas-lg` berarti panel di bawah `lg`, dan isi biasa mulai `lg` ke atas. Cocok untuk penyaring di halaman toko.
### Modal atau offcanvas?
: Modal :: Meminta keputusan.
: Offcanvas :: Menampilkan isi tambahan seperti menu, keranjang, atau penyaring.
! Panel tidak muncul | Sisi munculnya tidak ditentukan. | Hanya menulis `offcanvas`. | Tambahkan `offcanvas-start` atau sisi lain.
?? bs-offcanvas-menu | tulis | Menu dari kiri | 30
Buat tombol yang membuka panel `#menu` dari sisi awal. Panelnya punya `tabindex="-1"` dan berisi `offcanvas-body`.
```solve
<button class="btn btn-primary" type="button" data-bs-toggle="offcanvas" data-bs-target="#menu">Menu</button>
<div class="offcanvas offcanvas-start" tabindex="-1" id="menu" aria-label="Menu">
  <div class="offcanvas-body">Beranda</div>
</div>
```
@ button[data-bs-toggle="offcanvas"][data-bs-target="#menu"] :: Tombol membuka #menu
@ #menu.offcanvas.offcanvas-start[tabindex="-1"] > .offcanvas-body :: Panel muncul dari sisi awal
* Panel butuh dua kelas: dasar dan sisinya.

## bs-tooltip | Tooltip, popover, dan toast | Keterangan kecil dan pesan sementara. | 9 | tooltips,popovers,toasts
Tooltip dan popover **tidak** hidup sendiri. Kamu harus mengaktifkannya dengan JavaScript, supaya halaman yang tidak memakainya tetap ringan.
```live
<div class="d-flex gap-2 pt-5">
  <button type="button" class="btn btn-secondary" data-bs-toggle="tooltip" data-bs-title="Disimpan otomatis">Tooltip</button>
  <button type="button" class="btn btn-secondary" data-bs-toggle="popover" data-bs-placement="bottom" data-bs-title="Poin" data-bs-content="Satu poin untuk setiap Rp10.000.">Popover</button>
</div>
<div style="min-height:120px"></div>
---
document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((el) => new bootstrap.Tooltip(el));
document.querySelectorAll('[data-bs-toggle="popover"]').forEach((el) => new bootstrap.Popover(el));
```
: Tooltip :: Satu kalimat pendek. Muncul saat ditunjuk atau difokus.
: Popover :: Judul dan isi. Muncul saat ditekan.
> Layar sentuh tidak punya “ditunjuk”. Jangan menaruh keterangan penting hanya di tooltip.
### Toast
```live
<button type="button" class="btn btn-success" id="simpan">Simpan</button>
<div style="min-height:110px"></div>
<div class="toast-container position-fixed bottom-0 end-0 p-3">
  <div class="toast" id="pesan" role="status" aria-live="polite" aria-atomic="true">
    <div class="d-flex">
      <div class="toast-body">Menu tersimpan.</div>
      <button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast" aria-label="Tutup"></button>
    </div>
  </div>
</div>
---
const pesan = bootstrap.Toast.getOrCreateInstance("#pesan", { delay: 3000 });
document.querySelector("#simpan").addEventListener("click", () => pesan.show());
```
Toast menghilang sendiri setelah 5 detik kalau `delay` tidak diatur. Jangan memakainya untuk kesalahan yang harus dibaca, karena bisa hilang sebelum sempat dilihat.
! Tooltip tidak muncul | Belum diaktifkan. | Hanya menulis atributnya. | Buat `new bootstrap.Tooltip(el)` untuk setiap elemen.
! Tooltip pada tombol disabled tidak muncul | Elemen yang mati tidak menerima tunjukan. | Atributnya dipasang di tombol itu. | Bungkus dengan `<span tabindex="0">`, dan pasang tooltip di pembungkusnya.
?? bs-tooltip-aktif | tulis | Aktifkan semuanya | 40 | javascript
Tulis fungsi `aktifkan(daftar, Kelas)` yang membuat `new Kelas(el)` untuk setiap elemen, lalu mengembalikan array semua hasilnya.
```solve
function aktifkan(daftar, Kelas) {
  return [...daftar].map((el) => new Kelas(el));
}
```
= (() => { class T { constructor(x) { this.x = x; } } return aktifkan(new Set(["a", "b"]), T).map((t) => [t instanceof T, t.x]); })() ==> [[true,"a"],[true,"b"]] :: Setiap elemen mendapat kendali
* Hasil `querySelectorAll` bukan array, jadi sebarkan dulu.

## bs-carousel | Carousel dan scrollspy | Tayangan bergantian dan penanda posisi. | 7 | carousel,scrollspy
```live
<div id="promo" class="carousel slide" aria-label="Promo">
  <div class="carousel-indicators">
    <button type="button" data-bs-target="#promo" data-bs-slide-to="0" class="active" aria-current="true" aria-label="Tayangan 1"></button>
    <button type="button" data-bs-target="#promo" data-bs-slide-to="1" aria-label="Tayangan 2"></button>
  </div>
  <div class="carousel-inner rounded">
    <div class="carousel-item active"><div class="text-bg-primary d-flex align-items-center justify-content-center" style="height:160px">Beli 2 gratis 1</div></div>
    <div class="carousel-item"><div class="text-bg-success d-flex align-items-center justify-content-center" style="height:160px">Gratis ongkir</div></div>
  </div>
  <button class="carousel-control-prev" type="button" data-bs-target="#promo" data-bs-slide="prev"><span class="carousel-control-prev-icon" aria-hidden="true"></span><span class="visually-hidden">Sebelumnya</span></button>
  <button class="carousel-control-next" type="button" data-bs-target="#promo" data-bs-slide="next"><span class="carousel-control-next-icon" aria-hidden="true"></span><span class="visually-hidden">Berikutnya</span></button>
</div>
```
: carousel-inner :: Pembungkus semua tayangan.
: carousel-item active :: Tepat **satu** tayangan harus `active`. Kalau tidak, semuanya tersembunyi.
: data-bs-slide="next" :: Maju satu.
: data-bs-ride="carousel" :: Berputar sendiri sejak halaman dibuka.
> Tayangan yang berputar sendiri sulit dibaca. Kalau isinya penting, tampilkan sebagai kartu biasa. Kalau tetap memakainya, sediakan tombol jeda.
### Scrollspy
Scrollspy menandai tautan menu sesuai bagian yang sedang terlihat. Pasang di `<body>` atau kotak yang bergulir.
```html
<body data-bs-spy="scroll" data-bs-target="#daftar-isi" data-bs-smooth-scroll="true" tabindex="0">
  <nav id="daftar-isi" class="nav">
    <a class="nav-link" href="#menu">Menu</a>
    <a class="nav-link" href="#lokasi">Lokasi</a>
  </nav>
  <section id="menu">…</section>
  <section id="lokasi">…</section>
</body>
```
! Carousel kosong | Tidak ada tayangan aktif. | Semua `carousel-item` tanpa `active`. | Tambahkan pada satu tayangan.
?? bs-carousel-aktif | perbaiki | Carousel yang kosong | 20
Carousel ini tidak menampilkan apa pun. Tampilkan tayangan pertama.
```start
<div class="carousel slide">
  <div class="carousel-inner">
    <div class="carousel-item">Kopi</div>
    <div class="carousel-item">Teh</div>
  </div>
</div>
```
```solve
<div class="carousel slide">
  <div class="carousel-inner">
    <div class="carousel-item active">Kopi</div>
    <div class="carousel-item">Teh</div>
  </div>
</div>
```
@ .carousel-item.active:first-child :: Tayangan pertama aktif
@1 .carousel-item.active :: Hanya satu yang aktif
* Hanya satu tayangan yang boleh aktif.

# Menyesuaikan Bootstrap
## bs-gelap | Mode gelap | Satu atribut untuk seluruh halaman. | 9 | color-modes
```live
<main class="bg-body text-body p-3 rounded border">
  <button class="btn btn-primary" id="tema" type="button">Ganti mode</button>
  <div class="card mt-3"><div class="card-body">Kartu ini ikut berubah.</div></div>
  <p class="text-body-secondary mt-3 mb-0">Tulisan pendukung.</p>
</main>
---
const akar = document.documentElement;
document.querySelector("#tema").addEventListener("click", () => {
  akar.dataset.bsTheme = akar.dataset.bsTheme === "dark" ? "light" : "dark";
});
```
`data-bs-theme="dark"` di `<html>` mengubah semua variabel warna Bootstrap sekaligus.
### Hanya sebagian halaman
```demo 460
<div class="card" data-bs-theme="dark">
  <div class="card-body">
    <p>Kartu gelap di halaman terang.</p>
    <button class="btn btn-light" type="button">Beli</button>
  </div>
</div>
```
### Mengikuti pengaturan perangkat
Bootstrap **tidak** melakukannya sendiri. Jalankan kode ini di `<head>`, sebelum halaman digambar, supaya layar tidak berkedip putih.
```js
const tersimpan = localStorage.getItem("tema");
const gelap = matchMedia("(prefers-color-scheme: dark)").matches;
document.documentElement.dataset.bsTheme = tersimpan ?? (gelap ? "dark" : "light");
```
### Kelas yang aman di kedua mode
: bg-body, text-body :: Latar dan tulisan utama.
: bg-body-tertiary :: Latar yang sedikit berbeda.
: text-body-secondary :: Tulisan pendukung.
: border :: Warnanya ikut menyesuaikan.
`bg-white`, `bg-light`, dan `text-dark` tidak berubah, jadi hindari untuk bagian utama.
! Sebagian halaman tetap putih | Warnanya ditetapkan mati. | Memakai `bg-white`. | Ganti dengan `bg-body`.
?? bs-gelap-kelas | ganti | Siap untuk dua mode | 25
Ganti dua kelas warna mati ini dengan kelas yang mengikuti mode, dan jadikan bagian ini gelap.
```start
<main class="bg-white text-dark">Halo</main>
```
```solve
<main class="bg-body text-body" data-bs-theme="dark">Halo</main>
```
@ main[data-bs-theme="dark"] :: Bagian ini memakai mode gelap
@ main.bg-body.text-body :: Kelasnya mengikuti mode
@0 .bg-white, .text-dark :: Warna mati sudah dihapus
* Atributnya `data-bs-theme`.
?? bs-gelap-pilih | tulis | Mode mana yang dipakai | 30 | javascript
Tulis `pilihTema(tersimpan, perangkatGelap)`. Kalau `tersimpan` bernilai `"light"` atau `"dark"`, pakai itu. Selain itu, ikuti perangkat.
```solve
function pilihTema(tersimpan, perangkatGelap) {
  if (tersimpan === "light" || tersimpan === "dark") return tersimpan;
  return perangkatGelap ? "dark" : "light";
}
```
= pilihTema("light", true) ==> "light"
= pilihTema(null, true) ==> "dark"
= pilihTema("ungu", false) ==> "light" :: Nilai yang rusak diabaikan
* Periksa dua nilai yang sah lebih dulu.

## bs-variabel | Mengubah lewat variabel CSS | Warna merek tanpa alat tambahan. | 9 | css-variables,components
Hampir semua komponen membaca warna dan ukurannya dari **variabel CSS** berawalan `--bs-`. Ubah variabelnya, bukan komponennya.
```demo 460
<button class="btn btn-merek" type="button">Pesan sekarang</button>
<button class="btn btn-merek" type="button" disabled>Tutup</button>
---
.btn-merek {
  --bs-btn-color: #fff;
  --bs-btn-bg: #0f766e;
  --bs-btn-border-color: #0f766e;
  --bs-btn-hover-color: #fff;
  --bs-btn-hover-bg: #115e59;
  --bs-btn-hover-border-color: #115e59;
  --bs-btn-active-color: #fff;
  --bs-btn-active-bg: #134e4a;
  --bs-btn-disabled-color: #fff;
  --bs-btn-disabled-bg: #0f766e;
  --bs-btn-disabled-border-color: #0f766e;
}
```
Warna saat ditunjuk, ditekan, dan mati sudah diurus. Kamu tidak menulis satu pun `:hover`.
### Satu kartu saja
```demo 460
<div class="card" style="--bs-card-border-radius:20px; --bs-card-spacer-x:28px; --bs-card-bg:#fef3c7">
  <div class="card-body">Sudut, jarak, dan latarnya berbeda.</div>
</div>
```
### Seluruh halaman
```demo 460
<h1 class="h4">Kedai Sabrina</h1>
<p>Tulisan dan <a href="#">tautan</a> ikut berubah.</p>
<div class="border p-3 rounded">Sudutnya lebih bulat.</div>
---
:root {
  --bs-body-font-family: Georgia, serif;
  --bs-body-bg: #fffaf0;
  --bs-link-color-rgb: 15, 118, 110;
  --bs-border-radius: 1rem;
}
```
### Jebakan --bs-primary
Mengubah `--bs-primary` **tidak** mengubah `btn-primary`, karena warna tombol sudah dihitung saat Bootstrap dibangun. Yang terpengaruh hanya kelas yang membaca variabel itu. Untuk mengganti warna utama sepenuhnya, pakai Sass.
> Untuk menemukan nama variabel, pilih elemennya di alat pengembang, lalu lihat bagian atas aturan `.btn` atau `.card`.
! Aturanku kalah dari Bootstrap | CSS-mu dimuat lebih dulu. | Urutan `<link>` terbalik. | Taruh CSS-mu setelah Bootstrap. Jangan langsung memakai `!important`.
?? bs-variabel-tombol | isi | Tombol cokelat | 25 | css
Isi variabel yang mengatur warna latar biasa dan warna latar saat ditunjuk.
```page
<button class="btn btn-kopi">Pesan</button>
```
```start
.btn-kopi {
  --bs-btn-color: #fff;
  ___: #78350f;
  ___: #451a03;
}
```
```solve
.btn-kopi {
  --bs-btn-color: #fff;
  --bs-btn-bg: #78350f;
  --bs-btn-hover-bg: #451a03;
}
```
~ --bs-btn-bg: #78350f :: Latar biasa
~ --bs-btn-hover-bg: #451a03 :: Latar saat ditunjuk
* Polanya `--bs-btn-…`.

## bs-sass | Menyesuaikan dengan Sass | Mengganti warna utama dan membuang yang tidak perlu. | 10 | sass,color,optimize,api
Bootstrap ditulis dengan **Sass**, bahasa yang diubah menjadi CSS. Dengan membangunnya sendiri, kamu bisa mengganti nilai apa pun.
```bash
npm install bootstrap
npm install --save-dev sass
```
```css
/* gaya.scss */
$primary: #0f766e;
$border-radius: .75rem;

@import "bootstrap/scss/bootstrap";
```
1. Tulis nilaimu **sebelum** mengimpor Bootstrap.
2. Setiap variabel di Bootstrap ditandai `!default`, artinya “pakai ini kalau belum ada yang mengisi”.
3. Bangun dengan `npx sass --load-path=node_modules gaya.scss gaya.css`, atau impor langsung di Vite.
Sekarang `btn-primary`, `text-bg-primary`, tautan, dan semua turunannya berwarna baru, termasuk warna saat ditunjuk.
### Hanya mengambil yang dipakai
```css
@import "bootstrap/scss/functions";
$primary: #0f766e;
@import "bootstrap/scss/variables";
@import "bootstrap/scss/variables-dark";
@import "bootstrap/scss/maps";
@import "bootstrap/scss/mixins";
@import "bootstrap/scss/root";
@import "bootstrap/scss/reboot";
@import "bootstrap/scss/containers";
@import "bootstrap/scss/grid";
@import "bootstrap/scss/buttons";
@import "bootstrap/scss/utilities";
@import "bootstrap/scss/utilities/api";
```
Bagian sampai `root` wajib, dan urutannya penting. Setelah itu, tulis hanya komponen yang kamu pakai.
### Menambah kelas utilitas
```css
$utilities: map-merge($utilities, (
  "cursor": (property: cursor, class: cursor, values: pointer grab)
));
```
Taruh setelah `utilities` dan sebelum `utilities/api`. Hasilnya kelas `cursor-pointer` dan `cursor-grab`.
> Saat membangun, Sass menampilkan peringatan bahwa `@import` akan dihapus. Bootstrap 5.3 memang masih memakainya, jadi peringatan itu bukan kesalahanmu.
! Warnanya tidak berubah | Nilaimu ditulis terlambat. | `$primary` berada setelah `@import`. | Pindahkan ke atasnya.
?? bs-sass-urutan | perbaiki | Warna yang diabaikan | 25 | css
Warna utama tidak berubah. Perbaiki urutannya.
```start
@import "bootstrap/scss/bootstrap";
$primary: #0f766e;
```
```solve
$primary: #0f766e;
@import "bootstrap/scss/bootstrap";
```
~ $primary: #0f766e; @import "bootstrap/scss/bootstrap" :: Nilainya ditulis sebelum impor
* `!default` hanya berlaku kalau variabelnya belum diisi.

# Membangun halaman
## bs-akses | Aksesibilitas dan kecepatan | Halaman yang bisa dipakai semua orang. | 8 | accessibility,visually-hidden,optimize
Bootstrap membantu, tetapi tidak menjamin. Beberapa hal tetap tugasmu.
### Yang sudah diurus
- Modal menahan fokus di dalamnya, dan tertutup dengan Esc.
- Dropdown bisa dijelajahi dengan panah.
- Sebagian besar animasi berhenti kalau pengguna memilih `prefers-reduced-motion`.
### Yang harus kamu kerjakan
```demo 460
<button class="btn btn-outline-secondary" type="button" aria-label="Tutup keranjang">✕</button>
<a class="visually-hidden-focusable btn btn-dark" href="#isi">Lompat ke isi</a>
<p class="mt-3" id="isi">Status: <span class="badge text-bg-danger">Gagal</span> kartu ditolak</p>
```
: aria-label :: Nama untuk tombol yang hanya berisi ikon.
: visually-hidden :: Tidak terlihat, tetapi dibaca pembaca layar.
: visually-hidden-focusable :: Muncul saat dipilih dengan keyboard. Cocok untuk “Lompat ke isi”.
: aria-current="page" :: Menandai halaman sekarang di menu.
### Cek cepat
1. Pakai halaman hanya dengan Tab, Enter, dan Esc.
2. Perbesar sampai 200%. Tidak boleh ada yang terpotong.
3. Jalankan **Lighthouse** di alat pengembang Chrome.
### Kecepatan
- Pakai file `.min.css` dan `.min.js`.
- Kalau hanya butuh grid, muat `bootstrap-grid.min.css`.
- Kalau membangun dengan Sass, buang komponen yang tidak dipakai.
- Beri `width` dan `height` pada gambar supaya halaman tidak bergeser saat dimuat.
> Beberapa warna bawaan, misalnya `text-warning` di latar putih, kontrasnya kurang. Pakai versi `-emphasis`.
! Pembaca layar hanya menyebut “tombol” | Tombolnya tidak punya nama. | Isinya hanya ikon. | Tambahkan `aria-label`.
?? bs-akses-ikon | perbaiki | Tombol tanpa nama | 20
Beri nama `Cari` untuk pembaca layar tanpa menambah tulisan yang terlihat.
```start
<button class="btn btn-dark" type="button">🔍</button>
```
```solve
<button class="btn btn-dark" type="button" aria-label="Cari">🔍</button>
```
@ button[aria-label="Cari"] :: Tombolnya punya nama
* Pakai atribut `aria-label`.

## bs-ikon | Bootstrap Icons | Memasang ikon dengan benar. | 6 | badge,accessibility
Ikon Bootstrap adalah paket terpisah dari CSS-nya.
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1/font/bootstrap-icons.min.css">

<i class="bi bi-cart" aria-hidden="true"></i>
```
: bi :: Kelas dasar.
: bi-cart :: Nama ikonnya. Daftarnya ada di icons.getbootstrap.com.
: aria-hidden="true" :: Ikon hiasan dilewati pembaca layar.
### Sebagai SVG
```demo 460
<button class="btn btn-primary" type="button">
  <svg width="16" height="16" fill="none" viewBox="0 0 16 16" aria-hidden="true" class="me-1"><path d="M8 2v12M2 8h12" stroke="currentColor" stroke-width="2"/></svg>
  Tambah
</button>
```
SVG hanya memuat ikon yang dipakai, sehingga lebih ringan. `currentColor` membuat warnanya mengikuti tulisan.
### Ikon dan artinya
: Ikon dengan tulisan :: Ikon cukup diberi `aria-hidden="true"`.
: Ikon sendirian :: Tombolnya wajib punya `aria-label`.
Ukuran dan warna mengikuti tulisan, jadi `fs-3` dan `text-danger` juga berlaku.
! Ikon tidak tampil | File ikonnya tidak termuat. | Hanya memasang CSS Bootstrap. | Tambahkan CSS `bootstrap-icons`.
?? bs-ikon-hapus | tulis | Tombol hapus | 25
Buat tombol merah berisi `<i>` dengan ikon `bi-trash` yang dilewati pembaca layar. Beri nama tombolnya `Hapus`.
```solve
<button class="btn btn-danger" type="button" aria-label="Hapus">
  <i class="bi bi-trash" aria-hidden="true"></i>
</button>
```
@ button.btn.btn-danger[aria-label="Hapus"] > i.bi.bi-trash[aria-hidden="true"] :: Tombol bernama, ikon dilewati
* `aria-label` di tombol, `aria-hidden` di ikon.

## bs-proyek | Proyek: halaman kedai | Navbar, pembuka, menu, dan formulir. | 18 | grid,navbar,card,form-control
Kita satukan semuanya menjadi satu halaman yang rapi di HP dan komputer.
### Susunan
1. **Navbar** yang menciut di HP.
2. **Pembuka**: judul besar, kalimat singkat, dan satu tombol utama.
3. **Menu**: kartu dalam grid 1, 2, lalu 3 kolom.
4. **Pesan**: formulir di dalam kolom sempit.
5. **Kaki halaman**.
```live
<nav class="navbar navbar-expand-md bg-body-tertiary rounded" aria-label="Utama">
  <div class="container">
    <a class="navbar-brand fw-bold" href="#">Kedai Sabrina</a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav" aria-controls="nav" aria-expanded="false" aria-label="Buka menu"><span class="navbar-toggler-icon"></span></button>
    <div class="collapse navbar-collapse" id="nav">
      <div class="navbar-nav ms-auto"><a class="nav-link" href="#menu">Menu</a><a class="nav-link" href="#pesan">Pesan</a></div>
    </div>
  </div>
</nav>

<main class="container">
  <header class="py-5 text-center">
    <h1 class="display-6 fw-bold">Kopi hangat, dekat rumah</h1>
    <p class="lead text-body-secondary">Buka setiap hari, pukul 08.00 sampai 21.00.</p>
    <a class="btn btn-primary btn-lg" href="#pesan">Pesan sekarang</a>
  </header>

  <section id="menu" class="pb-5">
    <h2 class="h4 mb-3">Menu</h2>
    <div class="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-3">
      <div class="col"><div class="card h-100"><div class="card-body"><h3 class="card-title h5">Kopi susu <span class="badge text-bg-success">Terlaris</span></h3><p class="card-text">Gula aren asli.</p></div><div class="card-footer">Rp18.000</div></div></div>
      <div class="col"><div class="card h-100"><div class="card-body"><h3 class="card-title h5">Teh melati</h3><p class="card-text">Diseduh saat dipesan.</p></div><div class="card-footer">Rp10.000</div></div></div>
    </div>
  </section>

  <section id="pesan" class="pb-4">
    <div class="row justify-content-center"><div class="col-md-8 col-lg-6">
      <h2 class="h4 mb-3">Pesan</h2>
      <form id="f" novalidate>
        <div class="mb-3"><label for="nama" class="form-label">Nama</label><input class="form-control" id="nama" required><div class="invalid-feedback">Nama wajib diisi.</div></div>
        <div class="d-grid"><button class="btn btn-primary" type="submit">Kirim pesanan</button></div>
      </form>
      <div class="alert alert-success mt-3 d-none" id="ok" role="status">Pesanan diterima!</div>
    </div></div>
  </section>
</main>
<footer class="border-top py-3 text-center text-body-secondary small">Kedai Sabrina, Bandung</footer>
---
const f = document.querySelector("#f");
f.addEventListener("submit", (e) => {
  e.preventDefault();
  f.classList.add("was-validated");
  document.querySelector("#ok").classList.toggle("d-none", !f.checkValidity());
});
```
### Mengapa disusun begini
: Satu btn-lg :: Mata langsung menuju satu tindakan.
: row-cols-1 row-cols-sm-2 row-cols-lg-3 :: Menambah menu tidak perlu mengubah kelas apa pun.
: h-100 dan card-footer :: Harga selalu sejajar.
: col-md-8 col-lg-6 :: Isian tidak melebar tanpa batas di layar besar.
: text-body-secondary :: Siap untuk mode gelap.
### Tantangan
- Tambahkan tombol mode gelap.
- Tampilkan pesan berhasil sebagai toast.
- Ganti warna utama dengan warna merekmu lewat Sass.
- Periksa dengan Lighthouse, dan perbaiki sampai nilai aksesibilitasnya di atas 95.
! Halaman bergulir ke samping di HP | Ada yang lebih lebar dari layar. | `row` di luar container, atau elemen dengan lebar tetap. | Cari pelakunya dengan `* { outline: 1px solid red }`.
?? bs-proyek-menu | tulis | Bagian menu | 50
Buat `<section id="menu">` berisi `<h2>` dan satu `row` yang menampilkan 1 kolom di HP, 2 mulai `md`, dan 3 mulai `lg`, dengan gutter 3. Isi dengan tiga kartu yang sama tinggi, masing-masing punya `card-body`. Seluruhnya berada di dalam `<main class="container">`.
```solve
<main class="container">
  <section id="menu">
    <h2>Menu</h2>
    <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">
      <div class="col"><div class="card h-100"><div class="card-body">Kopi</div></div></div>
      <div class="col"><div class="card h-100"><div class="card-body">Teh</div></div></div>
      <div class="col"><div class="card h-100"><div class="card-body">Roti</div></div></div>
    </div>
  </section>
</main>
```
@ main.container > section#menu > h2 :: Judul berada di dalam bagian menu
@ #menu > .row.row-cols-1.row-cols-md-2.row-cols-lg-3.g-3 :: Kolomnya 1, 2, lalu 3
@3 .row > .col > .card.h-100 > .card-body :: Ada tiga kartu sama tinggi
* Atur jumlah kolom di `row` dengan `row-cols-…`.
* Tinggi kartu memakai `h-100`.
?? bs-proyek-pembuka | tulis | Bagian pembuka | 35
Buat `<header>` dengan tulisan di tengah dan padding tegak ukuran 5. Isinya `<h1>` berkelas `display-5`, `<p>` berkelas `lead`, dan tautan menuju `#menu` yang berupa tombol utama besar.
```solve
<header class="text-center py-5">
  <h1 class="display-5">Kedai Sabrina</h1>
  <p class="lead">Kopi hangat setiap hari.</p>
  <a class="btn btn-primary btn-lg" href="#menu">Lihat menu</a>
</header>
```
@ header.text-center.py-5 > h1.display-5 :: Judul besar di tengah
@ header > p.lead :: Ada kalimat pembuka
@ header > a.btn.btn-primary.btn-lg[href="#menu"] :: Tombol utama menuju #menu
* Karena pindah tempat, pakai `<a>`, bukan `<button>`.

## bs-lanjut | Setelah Bootstrap | Bootstrap 6, Tailwind, dan memilih alat. | 7 | download,introduction
### Bootstrap 6
Bootstrap 6 masih alpha pada akhir 2026, jadi bentuknya bisa berubah. Beberapa perubahan besarnya:
- Batas layar pindah ke depan: `col-md-6` menjadi `md:col-6`.
- JavaScript-nya hanya berupa modul. Objek global `bootstrap` tidak ada lagi.
- Browser yang didukung jauh lebih baru.
Artinya, halaman Bootstrap 5 **tidak** bisa langsung diganti filenya. Untuk proyek baru sekarang, tetap pakai 5.3. Konsepnya sama: grid, komponen, dan utilitas.
### Pindah dari Bootstrap 4
: data-toggle :: Menjadi `data-bs-toggle`.
: ml-, mr-, pl-, pr- :: Menjadi `ms-`, `me-`, `ps-`, `pe-`.
: text-left, text-right :: Menjadi `text-start`, `text-end`.
: btn-block :: Menjadi `d-grid` di pembungkus.
: badge-primary :: Menjadi `text-bg-primary`.
: jQuery :: Tidak dibutuhkan lagi.
### Bootstrap atau Tailwind?
: Bootstrap :: Komponen jadi. Cepat untuk dasbor dan halaman standar. Tampilannya mudah dikenali.
: Tailwind :: Potongan kecil yang kamu rakit sendiri. Lebih bebas, tetapi kamu yang merancang setiap komponen.
Keduanya sebaiknya tidak dicampur dalam satu proyek, karena beberapa nama kelasnya bentrok.
### Yang sebaiknya kamu pelajari berikutnya
1. Buat ulang satu halaman yang kamu suka dengan Bootstrap.
2. Lanjutkan ke JavaScript kalau belum.
3. Coba materi Tailwind CSS, dan bandingkan rasanya.
! Contoh Bootstrap 6 tidak bekerja | Halamanmu memakai versi 5. | Menyalin `md:col-6`. | Pakai `col-md-6`, atau baca dokumentasi versi 5.3.
?? bs-lanjut-pindah | ganti | Dari 4 ke 5 | 40
Perbarui potongan Bootstrap 4 ini ke Bootstrap 5.
```start
<button class="btn btn-primary btn-sm mr-2" data-toggle="modal" data-target="#m">Buka <span class="badge badge-light">3</span></button>
<p class="text-left pl-3">Tiga pesan baru</p>
```
```solve
<button class="btn btn-primary btn-sm me-2" data-bs-toggle="modal" data-bs-target="#m">Buka <span class="badge text-bg-light">3</span></button>
<p class="text-start ps-3">Tiga pesan baru</p>
```
@ button.me-2[data-bs-toggle="modal"][data-bs-target="#m"] :: Tombol memakai atribut dan margin baru
@ .badge.text-bg-light :: Lencana memakai text-bg-light
@ p.text-start.ps-3 :: Paragraf memakai start dan ps
* Ada enam hal yang berubah.
* `r` menjadi `e`, dan `l` menjadi `s`.
