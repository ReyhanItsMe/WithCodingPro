# Tata letak
## tw-flex | Flexbox | Menyusun isi dalam satu baris atau kolom. | 11 | display,flex-direction,justify-content,align-items,flex-wrap,gap
Tambahkan `flex` pada wadah. Semua anaknya langsung berjajar.
```demo
<div class="flex items-center justify-between rounded-lg bg-white p-4">
  <span class="font-semibold">Kedai Sabrina</span>
  <button class="rounded bg-teal-700 px-3 py-1 text-white">Pesan</button>
</div>
```
### Arah utama dan arah silang
: flex-row :: Mendatar. Ini bawaannya.
: flex-col :: Tegak, dari atas ke bawah.
: justify-* :: Mengatur sepanjang arah utama.
: items-* :: Mengatur arah silangnya.
```demo
<div class="space-y-3 text-sm text-white">
  <div class="flex justify-start gap-2 bg-slate-200 p-2"><b class="bg-teal-700 p-2">1</b><b class="bg-teal-700 p-2">2</b></div>
  <div class="flex justify-center gap-2 bg-slate-200 p-2"><b class="bg-teal-700 p-2">1</b><b class="bg-teal-700 p-2">2</b></div>
  <div class="flex justify-between gap-2 bg-slate-200 p-2"><b class="bg-teal-700 p-2">1</b><b class="bg-teal-700 p-2">2</b></div>
  <div class="flex h-20 items-end gap-2 bg-slate-200 p-2"><b class="bg-teal-700 p-2">items-end</b></div>
</div>
```
### Pindah baris
```demo
<div class="flex flex-wrap gap-2">
  <span class="rounded-full bg-slate-200 px-3 py-1">Kopi</span>
  <span class="rounded-full bg-slate-200 px-3 py-1">Teh melati</span>
  <span class="rounded-full bg-slate-200 px-3 py-1">Roti bakar</span>
  <span class="rounded-full bg-slate-200 px-3 py-1">Pisang goreng</span>
  <span class="rounded-full bg-slate-200 px-3 py-1">Air mineral</span>
</div>
```
Tanpa `flex-wrap`, isinya dipaksa masuk satu baris dan bisa keluar dari layar HP.
### Menengahkan sesuatu
```demo
<div class="flex h-28 items-center justify-center bg-slate-200">Tepat di tengah</div>
```
### Mendorong satu elemen ke ujung
`ml-auto` menghabiskan semua ruang di kirinya.
```demo
<nav class="flex gap-4 bg-white p-3">
  <a href="#">Menu</a><a href="#">Cerita</a><a href="#" class="ml-auto font-semibold">Masuk</a>
</nav>
```
! Isi melebar dan keluar layar | Isi flex tidak pindah baris. | `flex-wrap` tidak ada. | Tambahkan `flex-wrap`, atau `min-w-0` pada isi yang boleh mengecil.
?? tw-flex-kepala | isi | Bagian atas halaman | 20
Nama toko dan tombol harus berjajar, berada di ujung kiri dan kanan, serta rata tengah secara tegak.
```start
<header class="___ ___ ___ p-4">
  <strong>Kedai Sabrina</strong>
  <button>Keranjang</button>
</header>
```
```solve
<header class="flex items-center justify-between p-4">
  <strong>Kedai Sabrina</strong>
  <button>Keranjang</button>
</header>
```
@ header.flex :: Memakai flex
@ header.items-center :: Rata tengah secara tegak
@ header.justify-between :: Berada di kedua ujung
* `justify-between` membagi ruang di antara isi.

## tw-flex-ukuran | Isi flex yang melebar dan mengecil | flex-1, shrink-0, basis, dan order. | 9 | flex,flex-grow,flex-shrink,flex-basis,order
```demo
<div class="flex gap-2 text-center text-white">
  <div class="shrink-0 bg-slate-700 p-3">Tetap</div>
  <div class="flex-1 bg-teal-700 p-3">flex-1 mengisi sisa</div>
</div>
<div class="mt-3 flex gap-2 text-center text-white">
  <div class="flex-1 bg-teal-700 p-3">1</div>
  <div class="flex-2 bg-teal-800 p-3">2 bagian</div>
</div>
```
: flex-1 :: Mengisi sisa ruang. Beberapa `flex-1` membagi sama besar.
: flex-2 :: Mendapat dua kali bagian `flex-1`.
: shrink-0 :: Tidak boleh mengecil. Pakai untuk ikon, foto profil, dan tombol.
: grow :: Boleh melebar, tetapi mulai dari ukuran isinya.
: basis-1/2 :: Ukuran awal sebelum dibagi.
### Pola gambar dan tulisan
```demo
<div class="flex max-w-sm items-start gap-3 rounded-lg bg-white p-4">
  <div class="size-12 shrink-0 rounded-full bg-amber-300"></div>
  <div class="min-w-0 flex-1">
    <p class="truncate font-semibold">Sabrina Kusumawardhani Prameswari</p>
    <p class="text-sm text-slate-600">Kopinya enak, tempatnya tenang.</p>
  </div>
</div>
```
Tiga kelas ini hampir selalu dipakai bersama: `shrink-0` pada gambar, `min-w-0 flex-1` pada tulisan.
### Bagian bawah menempel di dasar
```demo
<div class="flex h-56 flex-col bg-white">
  <header class="bg-slate-200 p-2">Atas</header>
  <main class="flex-1 p-2">Isi mengisi sisa tinggi</main>
  <footer class="bg-slate-200 p-2">Bawah</footer>
</div>
```
Pada halaman sungguhan, ganti `h-56` dengan `min-h-dvh`.
### Mengubah urutan
`order-first`, `order-last`, dan `order-2` hanya mengubah tampilan. Tombol Tab dan pembaca layar tetap mengikuti urutan HTML, jadi pakai seperlunya.
! Foto profil menjadi gepeng | Elemennya ikut dikecilkan flex. | Tulisan di sebelahnya terlalu panjang. | Tambahkan `shrink-0`.
?? tw-flex-ukuran-foto | perbaiki | Foto yang gepeng | 25
Foto harus tetap bulat, dan tulisan harus mengisi sisa ruang serta boleh mengecil.
```start
<div class="flex gap-3">
  <img class="size-12 rounded-full" src="sabrina.jpg" alt="Foto Sabrina">
  <div>Ulasan yang cukup panjang dari pelanggan setia.</div>
</div>
```
```solve
<div class="flex gap-3">
  <img class="size-12 shrink-0 rounded-full" src="sabrina.jpg" alt="Foto Sabrina">
  <div class="min-w-0 flex-1">Ulasan yang cukup panjang dari pelanggan setia.</div>
</div>
```
@ img.shrink-0 :: Foto tidak mengecil
@ div.min-w-0.flex-1 :: Tulisan mengisi sisa dan boleh mengecil
* Melarang mengecil ditulis `shrink-0`.

## tw-grid | Grid | Menyusun baris dan kolom sekaligus. | 10 | grid-template-columns,grid-column,gap,place-items
```demo
<div class="grid grid-cols-3 gap-2 text-center">
  <div class="bg-teal-200 p-4">1</div><div class="bg-teal-200 p-4">2</div><div class="bg-teal-200 p-4">3</div>
  <div class="col-span-2 bg-teal-300 p-4">col-span-2</div><div class="bg-teal-200 p-4">5</div>
</div>
```
: grid-cols-3 :: Tiga kolom sama lebar.
: gap-2, gap-x-4, gap-y-2 :: Jarak semua arah, mendatar, atau tegak.
: col-span-2 :: Mengambil dua kolom.
: col-span-full :: Mengambil semua kolom.
: row-span-2 :: Mengambil dua baris.
### Kapan flex, kapan grid
- **Flex** untuk satu arah: menu, baris tombol, foto dan tulisan.
- **Grid** untuk dua arah: daftar kartu, galeri, kerangka halaman.
### Kolom yang mengikuti lebar layar
```demo 360,700,1000
<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
  <div class="rounded-lg bg-white p-4 shadow-sm">Kopi</div>
  <div class="rounded-lg bg-white p-4 shadow-sm">Teh</div>
  <div class="rounded-lg bg-white p-4 shadow-sm">Roti</div>
  <div class="rounded-lg bg-white p-4 shadow-sm">Kue</div>
</div>
```
### Menengahkan dengan grid
`grid place-items-center` adalah cara terpendek untuk menengahkan ke dua arah.
```demo
<div class="grid size-24 place-items-center rounded-full bg-teal-700 text-2xl font-bold text-white">RK</div>
```
! `col-span-2` tidak berpengaruh | Wadahnya bukan grid. | `grid` lupa ditulis, hanya ada `grid-cols-3`. | Tulis keduanya: `grid grid-cols-3`.
?? tw-grid-menu | isi | Kartu menu yang menyesuaikan | 20
Satu kolom di HP, dua kolom mulai `sm`, dan tiga kolom mulai `lg`. Jaraknya 16px.
```start
<section class="grid ___ ___ ___ ___">
  <article>Kopi</article>
  <article>Teh</article>
  <article>Roti</article>
</section>
```
```solve
<section class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
  <article>Kopi</article>
  <article>Teh</article>
  <article>Roti</article>
</section>
```
@ section.grid-cols-1.sm\:grid-cols-2.lg\:grid-cols-3 :: Jumlah kolomnya benar
@ section.gap-4 :: Jaraknya 16px
* HP tidak memakai awalan.

## tw-grid-lanjut | Grid tanpa media query | Kolom otomatis, ukuran campuran, dan subgrid. | 10 | grid-template-columns,grid-template-rows,grid-column,grid-auto-flow
### Jumlah kolom otomatis
```demo 360,700,1000
<div class="grid grid-cols-[repeat(auto-fit,minmax(min(160px,100%),1fr))] gap-3">
  <div class="bg-white p-4">Kopi</div><div class="bg-white p-4">Teh</div><div class="bg-white p-4">Roti</div><div class="bg-white p-4">Kue</div>
</div>
```
Dibaca: “buat kolom sebanyak yang muat, masing-masing minimal 160px”. Tidak perlu `sm:` atau `lg:`.
: auto-fit :: Kolom yang ada melebar mengisi sisa.
: auto-fill :: Kolom kosong tetap disediakan, jadi kartu tidak melebar.
: min(160px, 100%) :: Mencegah kolom keluar dari wadah yang sangat sempit.
### Ukuran kolom campuran
```demo 700
<div class="grid grid-cols-[200px_1fr] gap-4">
  <aside class="bg-slate-300 p-4">Menu 200px</aside>
  <main class="bg-white p-4">Isi mengambil sisanya</main>
</div>
```
Kalau isinya bisa panjang, tulis `grid-cols-[200px_minmax(0,1fr)]`, supaya kolom boleh mengecil.
### Menempatkan pada garis tertentu
```demo
<div class="grid grid-cols-4 gap-2 text-center">
  <div class="col-start-2 col-end-4 bg-teal-300 p-3">garis 2 sampai 4</div>
  <div class="col-span-full bg-teal-200 p-3">col-span-full</div>
  <div class="col-span-2 col-start-3 bg-teal-300 p-3">mulai dari 3</div>
</div>
```
### Subgrid: isi kartu yang sejajar
```demo 700
<div class="grid grid-cols-2 gap-4">
  <article class="row-span-3 grid grid-rows-subgrid gap-2 bg-white p-4">
    <h3 class="font-bold">Kopi</h3><p class="text-sm">Singkat.</p><strong>Rp18.000</strong>
  </article>
  <article class="row-span-3 grid grid-rows-subgrid gap-2 bg-white p-4">
    <h3 class="font-bold">Paket sarapan lengkap untuk dua orang di pagi hari</h3><p class="text-sm">Dua kopi, dua roti bakar, dan satu piring buah segar.</p><strong>Rp65.000</strong>
  </article>
</div>
```
`grid-rows-subgrid` membuat kartu memakai baris milik wadahnya. Judul, keterangan, dan harga semua kartu menjadi sejajar.
! Kolom `1fr` lebih lebar dari seharusnya | Isinya tidak bisa mengecil, misalnya tabel atau kode. | `1fr` berarti minimal selebar isi. | Pakai `minmax(0,1fr)`. Kelas `grid-cols-3` sudah memakainya.
?? tw-grid-lanjut-samping | tulis | Menu samping dan isi | 25
Buat `<div>` grid berisi `<aside>` dan `<main>`. Mulai `md`, kolomnya `220px` dan `1fr`. Di HP, biarkan bertumpuk tanpa kelas kolom.
```solve
<div class="grid gap-4 md:grid-cols-[220px_1fr]">
  <aside>Menu</aside>
  <main>Isi</main>
</div>
```
@ div.grid.md\:grid-cols-\[220px_1fr\] :: Kolomnya 220px dan 1fr mulai md
@ div > aside + main :: Ada aside lalu main
* Awalan `md:` ditulis sebelum nama kelas.

## tw-posisi | Posisi dan tumpukan | relative, absolute, inset, dan z-index. | 9 | position,top-right-bottom-left,z-index
`absolute` melepas elemen dari susunan, lalu menempatkannya terhadap **leluhur terdekat yang punya posisi**. Biasanya wadah itu diberi `relative`.
```demo
<div class="relative h-32 w-56 rounded-xl bg-teal-200 p-4">
  Foto kopi
  <span class="absolute top-2 right-2 rounded-full bg-rose-700 px-2 py-0.5 text-xs font-semibold text-white">Baru</span>
  <span class="absolute inset-x-0 bottom-0 rounded-b-xl bg-black/60 px-4 py-2 text-white">Kopi susu</span>
</div>
```
: top-2, right-2 :: Jarak dari sisi atas dan kanan.
: inset-0 :: Menempel di keempat sisi, jadi menutupi seluruh wadah.
: inset-x-0 :: Menempel di kiri dan kanan.
: -top-2 :: Keluar 8px dari sisi atas.
### Tanda jumlah di ikon
```demo
<div class="relative w-fit rounded-lg bg-white p-3 pr-6">Keranjang
  <span class="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-rose-700 text-xs font-bold text-white">3</span>
</div>
```
### Menengahkan elemen absolute
`absolute top-1/2 left-1/2 -translate-1/2` menaruhnya tepat di tengah. Kalau hanya perlu di tengah, `grid place-items-center` lebih sederhana.
### Urutan tumpukan
`z-10` sampai `z-50` menentukan siapa di depan. Angka lain juga boleh, misalnya `z-5`. Tulis `isolate` pada komponen supaya `z-index` di dalamnya tidak mengganggu bagian lain.
### Seluruh kartu bisa diketuk
```demo
<article class="relative max-w-xs rounded-xl bg-white p-4 shadow-sm">
  <h3 class="font-semibold"><a href="#" class="after:absolute after:inset-0">Kopi susu</a></h3>
  <p class="text-slate-600">Ketuk di mana saja pada kartu.</p>
</article>
```
Tautannya tetap pendek untuk pembaca layar, tetapi `after:inset-0` memperluas daerah ketuknya.
! Elemen absolute terbang ke pojok halaman | Tidak ada leluhur yang punya posisi. | `relative` lupa ditulis di wadah. | Tambahkan `relative` pada wadah yang kamu maksud.
?? tw-posisi-label | perbaiki | Label yang salah tempat | 20
Label harus menempel di pojok kanan atas **kartu**, 8px dari tepinya.
```start
<div class="rounded-lg bg-white p-6">
  <span class="absolute bg-amber-200">Terlaris</span>
  Kopi susu
</div>
```
```solve
<div class="relative rounded-lg bg-white p-6">
  <span class="absolute top-2 right-2 bg-amber-200">Terlaris</span>
  Kopi susu
</div>
```
@ div.relative > span.absolute :: Kartu menjadi patokan posisi
@ span.top-2.right-2 :: Labelnya 8px dari atas dan kanan
* Wadahnya butuh `relative`.

## tw-lengket | Menempel saat digulir | sticky dan fixed untuk kepala dan tombol bawah. | 8 | position,scroll-margin,background-color
`sticky` bergerak seperti biasa, lalu berhenti saat menyentuh batas yang kamu tentukan.
```demo
<div class="h-52 overflow-y-auto rounded-lg bg-white">
  <h3 class="sticky top-0 bg-teal-700 px-3 py-2 font-semibold text-white">Minuman</h3>
  <p class="p-3">Kopi susu</p><p class="p-3">Teh melati</p><p class="p-3">Cokelat</p>
  <h3 class="sticky top-0 bg-teal-700 px-3 py-2 font-semibold text-white">Makanan</h3>
  <p class="p-3">Roti bakar</p><p class="p-3">Pisang goreng</p><p class="p-3">Kentang</p><p class="p-3">Risoles</p>
</div>
```
Gulir contoh di atas. `sticky` selalu butuh batas, misalnya `top-0`.
### Fixed: selalu di layar
```html
<div class="fixed inset-x-0 bottom-0 border-t border-slate-200 bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
  <button class="w-full rounded-lg bg-teal-700 py-3 text-white">Bayar</button>
</div>
```
: env(safe-area-inset-bottom) :: Ruang untuk garis geser di bawah layar iPhone. Butuh `viewport-fit=cover` di `<meta name="viewport">`.
: pb-24 pada isi halaman :: Memberi ruang supaya isi terakhir tidak tertutup bilah bawah.
### Judul yang tertutup kepala
Saat tautan `#menu` ditekan, judulnya bisa bersembunyi di balik kepala yang menempel. Tambahkan `scroll-mt-20` pada bagian tujuan.
```html
<section id="menu" class="scroll-mt-20">Menu</section>
```
! `sticky` tidak menempel | Batasnya tidak ada, atau ada leluhur dengan `overflow-hidden`. | `sticky` menempel pada wadah gulir terdekat. | Tambahkan `top-0`, dan ganti `overflow-hidden` di leluhur dengan `overflow-clip`.
?? tw-lengket-kepala | isi | Kepala yang ikut turun | 20
Buat kepala menempel di atas, berada di depan isi (`z-10`), dan berlatar putih.
```start
<header class="___ ___ ___ ___ p-4">Kedai Sabrina</header>
```
```solve
<header class="sticky top-0 z-10 bg-white p-4">Kedai Sabrina</header>
```
@ header.sticky.top-0 :: Menempel di atas
@ header.z-10.bg-white :: Di depan isi dan punya latar
* Tanpa latar, isi halaman terlihat di belakang kepala.

## tw-tampil | Menampilkan dan menyembunyikan | hidden, invisible, dan sr-only. | 7 | display,visibility
```demo 360,800
<p class="md:hidden">Kamu melihat tampilan HP.</p>
<p class="hidden md:block">Kamu melihat tampilan layar lebar.</p>
```
: hidden :: Hilang sepenuhnya, tidak memakan tempat. Pembaca layar tidak membacanya.
: invisible :: Tidak terlihat, tetapi tempatnya tetap ada.
: opacity-0 :: Tidak terlihat, tetapi masih bisa ditekan dan difokus.
: sr-only :: Tidak terlihat, tetapi tetap dibaca pembaca layar.
### Nama untuk tombol ikon
```demo
<button class="grid size-11 place-items-center rounded-lg bg-white shadow-sm">
  <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
  <span class="sr-only">Buka menu</span>
</button>
```
Tanpa `sr-only`, pembaca layar hanya mengucapkan “tombol”.
### Tautan lewati menu
```html
<a href="#isi" class="sr-only focus:not-sr-only focus:absolute focus:p-3">Langsung ke isi</a>
```
Pengguna keyboard bisa melompati menu yang panjang. Tautannya baru terlihat saat difokus.
### Jenis tampilan lain
- `block`, `inline-block`, `inline`, `flex`, `inline-flex`, `grid`.
- `contents` membuat wadah seolah tidak ada, jadi anaknya ikut grid di atasnya.
> Jangan menulis dua versi isi yang sama untuk HP dan laptop kalau cukup mengubah susunannya dengan `flex-col md:flex-row`.
! Elemen dengan atribut `hidden` tidak muncul meski diberi `flex` | Di versi 4, atribut `hidden` selalu menang. | Hanya kelasnya yang diubah oleh JavaScript. | Hapus atributnya, atau pakai kelas `hidden` saja.
?? tw-tampil-ikon | ganti | Tombol tanpa nama | 20
Tombol ini hanya berisi tanda silang. Sembunyikan tandanya dari pembaca layar, lalu tambahkan tulisan `Tutup` yang hanya dibaca pembaca layar.
```start
<button class="size-11">
  <span>×</span>
</button>
```
```solve
<button class="size-11">
  <span aria-hidden="true">×</span>
  <span class="sr-only">Tutup</span>
</button>
```
@ button span[aria-hidden="true"] :: Tanda silang tidak dibaca
@ button .sr-only = Tutup :: Ada nama untuk pembaca layar
* Kelas untuk pembaca layar adalah `sr-only`.

## tw-gulir | Area yang bisa digulir | Overflow, snap, dan scrollbar. | 9 | overflow,scroll-snap-type,scroll-snap-align,scrollbar-width,scrollbar-color
```demo
<div class="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3">
  <div class="w-4/5 shrink-0 snap-start rounded-xl bg-teal-200 p-6">Kopi</div>
  <div class="w-4/5 shrink-0 snap-start rounded-xl bg-amber-200 p-6">Teh</div>
  <div class="w-4/5 shrink-0 snap-start rounded-xl bg-rose-200 p-6">Roti</div>
</div>
```
Geser ke samping. Kartunya berhenti pas di awal tanpa JavaScript.
: overflow-x-auto :: Bisa digeser ke samping kalau isinya tidak muat.
: snap-x snap-mandatory :: Selalu berhenti tepat di satu kartu.
: snap-start, snap-center :: Bagian kartu yang menjadi titik berhenti.
: shrink-0 :: Kartu tidak dikecilkan oleh flex.
: overflow-hidden :: Memotong isi yang keluar, misalnya supaya gambar mengikuti sudut kartu.
: overscroll-contain :: Halaman di belakang tidak ikut bergulir saat isinya habis.
### Tabel lebar di HP
```demo 360
<div class="overflow-x-auto rounded-lg bg-white" tabindex="0" role="region" aria-label="Daftar pesanan">
  <table class="min-w-[560px] text-left"><tbody>
    <tr><th class="p-3">Pesanan</th><th class="p-3">Pelanggan</th><th class="p-3">Tanggal</th><th class="p-3">Jumlah</th></tr>
    <tr><td class="p-3">A-102</td><td class="p-3">Sabrina Kusuma</td><td class="p-3">23 Desember</td><td class="p-3">Rp54.000</td></tr>
  </tbody></table>
</div>
```
Bungkus tabelnya, supaya hanya tabel yang bergeser dan bukan seluruh halaman. `tabindex="0"` membuatnya bisa digeser dengan keyboard.
### Scrollbar
Sejak versi 4.3, tampilannya bisa diatur tanpa plugin.
```demo
<div class="h-24 overflow-y-auto scrollbar-thin rounded-lg bg-white p-3 scrollbar-thumb-teal-700 scrollbar-track-teal-100"><p class="h-60">scrollbar-thin dengan warna sendiri</p></div>
```
: scrollbar-none :: Menyembunyikannya. Beri tanda lain bahwa isinya bisa digulir.
: scrollbar-gutter-stable :: Menyediakan tempat, supaya isi tidak bergeser saat scrollbar muncul.
! Seluruh halaman bergeser ke samping | Ada isi yang lebih lebar dari layar. | Biasanya tabel, gambar, atau `w-screen`. | Bungkus dengan `overflow-x-auto`, atau batasi dengan `max-w-full`.
?? tw-gulir-kartu | isi | Deretan kartu yang digeser | 25
Wadah harus bisa digeser ke samping dan berhenti pas di setiap kartu. Kartunya tidak boleh mengecil.
```start
<div class="flex gap-4 ___ ___ ___">
  <article class="w-64 ___ ___">Kopi</article>
</div>
```
```solve
<div class="flex gap-4 overflow-x-auto snap-x snap-mandatory">
  <article class="w-64 shrink-0 snap-start">Kopi</article>
</div>
```
@ div.overflow-x-auto :: Bisa digeser ke samping
@ div.snap-x.snap-mandatory :: Berhenti tepat di kartu
@ article.shrink-0.snap-start :: Kartu tidak mengecil dan punya titik berhenti
* Titik berhenti ditulis di kartunya, bukan di wadah.

## tw-gambar | Gambar | Ukuran tetap tanpa gepeng. | 8 | object-fit,object-position,aspect-ratio
Gambar dari pengguna ukurannya bermacam-macam. Patok bentuk wadahnya, lalu biarkan gambar mengisi.
```html
<img class="aspect-video w-full rounded-lg object-cover" src="kopi.jpg" alt="Segelas kopi susu" width="1280" height="720" loading="lazy">
```
: aspect-video :: Bentuknya selalu 16 banding 9.
: w-full :: Selebar wadah.
: object-cover :: Mengisi penuh. Sisi yang berlebih dipotong.
: width dan height :: Menyediakan tempat sebelum gambar termuat, jadi halaman tidak melompat.
### Tiga cara mengisi
```demo
<div class="grid grid-cols-3 gap-3 text-center text-sm">
  <div><svg viewBox="0 0 40 20" preserveAspectRatio="xMidYMid slice" class="h-24 w-full rounded bg-slate-300"><circle cx="20" cy="10" r="9" fill="#0f766e" /></svg>cover</div>
  <div><svg viewBox="0 0 40 20" class="h-24 w-full rounded bg-slate-300"><circle cx="20" cy="10" r="9" fill="#0f766e" /></svg>contain</div>
  <div><svg viewBox="0 0 40 20" preserveAspectRatio="none" class="h-24 w-full rounded bg-slate-300"><circle cx="20" cy="10" r="9" fill="#0f766e" /></svg>fill</div>
</div>
```
: object-cover :: Penuh, sebagian terpotong. Untuk foto.
: object-contain :: Terlihat utuh, ada ruang kosong. Untuk logo.
: object-fill :: Ditarik sampai gepeng. Jarang diinginkan.
: object-top, object-center :: Bagian mana yang dipertahankan saat dipotong.
### Foto profil bulat
```html
<img class="size-12 rounded-full object-cover" src="sabrina.jpg" alt="">
```
`alt=""` benar di sini kalau namanya sudah tertulis di sebelahnya.
### Gambar mengikuti sudut kartu
```demo
<article class="max-w-xs overflow-hidden rounded-2xl bg-white shadow-sm">
  <div class="aspect-video bg-linear-to-br from-amber-300 to-rose-400"></div>
  <p class="p-4 font-semibold">Kopi senja</p>
</article>
```
`overflow-hidden` pada kartu memotong gambar mengikuti `rounded-2xl`.
! Foto terlihat gepeng | Lebar dan tinggi dipatok tanpa aturan pengisian. | Bawaannya `object-fill`. | Tambahkan `object-cover`.
?? tw-gambar-kartu | ganti | Foto menu yang seragam | 20
Buat foto selebar wadah, berbentuk persegi, dan terisi penuh tanpa gepeng.
```start
<img src="menu.jpg" alt="Sepiring pisang goreng">
```
```solve
<img class="aspect-square w-full object-cover" src="menu.jpg" alt="Sepiring pisang goreng">
```
@ img.aspect-square.w-full :: Persegi dan selebar wadah
@ img.object-cover :: Terisi tanpa gepeng
@ img[alt="Sepiring pisang goreng"] :: Keterangan gambar tetap ada
* Bentuk persegi ditulis `aspect-square`.
