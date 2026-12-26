# Hiasan dan gerak
## tw-garis | Garis tepi, sudut, dan ring | border, rounded, divide, dan outline. | 9 | border-width,border-color,border-radius,outline-width,box-shadow
```demo
<div class="grid grid-cols-2 gap-3 text-center text-sm">
  <div class="rounded border border-slate-300 bg-white p-3">border</div>
  <div class="rounded-lg border-2 border-teal-700 bg-white p-3">border-2</div>
  <div class="border-l-4 border-amber-500 bg-white p-3">border-l-4</div>
  <div class="rounded-xl border-2 border-dashed border-slate-400 p-3">border-dashed</div>
</div>
```
Di versi 4, `border` tanpa warna mengikuti warna tulisan, jadi terlihat gelap. Selalu tulis warnanya, misalnya `border-slate-300`.
### Sudut
```demo
<div class="flex flex-wrap gap-3 text-center text-xs text-white">
  <div class="grid size-16 place-items-center rounded-sm bg-teal-700">sm</div>
  <div class="grid size-16 place-items-center rounded-lg bg-teal-700">lg</div>
  <div class="grid size-16 place-items-center rounded-2xl bg-teal-700">2xl</div>
  <div class="grid size-16 place-items-center rounded-full bg-teal-700">full</div>
  <div class="grid size-16 place-items-center rounded-t-2xl bg-teal-700">t-2xl</div>
</div>
```
> Kotak di dalam kotak terlihat rapi kalau sudut dalam = sudut luar − padding. Wadah `rounded-2xl` (16px) dengan `p-2` (8px) cocok dengan isi `rounded-lg` (8px).
### Garis di antara isi
```demo
<ul class="divide-y divide-slate-200 rounded-lg bg-white px-4">
  <li class="py-3">Kopi</li><li class="py-3">Teh</li><li class="py-3">Roti</li>
</ul>
```
`divide-y` ditulis di wadah. Baris terakhir tidak mendapat garis.
### Ring dan outline
```demo
<div class="flex flex-wrap gap-5">
  <button class="rounded-lg bg-white px-4 py-2 ring-1 ring-slate-300">ring-1</button>
  <button class="rounded-lg bg-white px-4 py-2 ring-3 ring-teal-600">ring-3</button>
  <button class="rounded-lg bg-white px-4 py-2 outline-2 outline-offset-2 outline-teal-700">outline-2</button>
</div>
```
: border :: Menambah ukuran elemen, kecuali lebar dan tingginya sudah ditentukan.
: ring :: Digambar sebagai bayangan, jadi tidak menggeser isi di sekitarnya.
: outline :: Digambar di luar elemen. Pilihan utama untuk tanda fokus.
! Garis menjadi hitam setelah pindah ke versi 4 | Warna bawaan berubah dari abu-abu ke warna tulisan. | Hanya menulis `border`. | Tambahkan `border-gray-200`.
?? tw-garis-daftar | isi | Daftar bergaris | 20
Beri daftar garis tepi 1px berwarna `slate-200`, sudut `lg`, dan garis pemisah di antara barisnya dengan warna yang sama.
```start
<ul class="___ ___ ___ ___ ___">
  <li class="p-3">Kopi</li>
  <li class="p-3">Teh</li>
</ul>
```
```solve
<ul class="rounded-lg border border-slate-200 divide-y divide-slate-200">
  <li class="p-3">Kopi</li>
  <li class="p-3">Teh</li>
</ul>
```
@ ul.border.border-slate-200 :: Ada garis tepi berwarna
@ ul.rounded-lg :: Sudutnya membulat
@ ul.divide-y.divide-slate-200 :: Ada garis di antara baris
* Garis di antara baris ditulis dengan `divide-y`.

## tw-bayangan | Bayangan | Memberi kesan terangkat. | 7 | box-shadow,filter-drop-shadow,text-shadow
```demo
<div class="grid grid-cols-2 gap-5 p-2 text-center text-sm">
  <div class="rounded-lg bg-white p-4 shadow-xs">shadow-xs</div>
  <div class="rounded-lg bg-white p-4 shadow-sm">shadow-sm</div>
  <div class="rounded-lg bg-white p-4 shadow-lg">shadow-lg</div>
  <div class="rounded-lg bg-white p-4 shadow-2xl">shadow-2xl</div>
</div>
```
Makin besar bayangan, makin dekat benda itu ke mata. Pakai kecil untuk kartu, besar untuk menu yang melayang dan modal.
### Bayangan berwarna dan bayangan dalam
```demo
<div class="flex flex-wrap gap-6 p-3">
  <button class="rounded-lg bg-teal-700 px-5 py-2 text-white shadow-lg shadow-teal-700/40">Pesan</button>
  <div class="rounded-lg bg-slate-200 px-5 py-2 inset-shadow-sm">inset-shadow-sm</div>
</div>
```
### Bayangan mengikuti bentuk
```demo
<div class="flex items-center gap-8 p-3">
  <svg viewBox="0 0 24 24" class="size-16 fill-amber-400 drop-shadow-lg" aria-hidden="true"><path d="M12 2l3 7h7l-5.500 4.500 2 7.500-6.500-4.500-6.500 4.500 2-7.500L2 9h7z" /></svg>
  <p class="text-3xl font-bold text-white text-shadow-lg/40">text-shadow-lg</p>
</div>
```
: shadow-lg :: Mengikuti kotak elemennya.
: drop-shadow-lg :: Mengikuti bentuk yang terlihat, cocok untuk ikon dan gambar PNG.
: text-shadow-lg :: Bayangan tulisan. Berguna untuk judul di atas foto.
> Di mode gelap, bayangan hampir tidak terlihat. Pakai latar yang sedikit lebih terang atau `ring-1 ring-white/10`.
! Bayangan terlihat lebih kecil atau besar dari tutorial | Namanya bergeser di versi 4. | `shadow` lama sekarang bernama `shadow-sm`, dan `shadow-sm` lama menjadi `shadow-xs`. | Pakai nama yang baru.
?? tw-bayangan-kartu | ganti | Kartu yang terangkat | 15
Beri kartu bayangan `md`, dan buat bayangannya menjadi `xl` saat ditunjuk.
```start
<article class="rounded-xl bg-white p-5">Kopi susu</article>
```
```solve
<article class="rounded-xl bg-white p-5 shadow-md hover:shadow-xl">Kopi susu</article>
```
@ article.shadow-md :: Bayangan awal md
@ article.hover\:shadow-xl :: Membesar saat ditunjuk
* Awalan `hover:` berlaku untuk semua kelas.

## tw-latar | Latar dan gradasi | Warna bertahap, foto latar, dan tulisan bergradasi. | 9 | background-image,background-size,background-position,background-clip
```demo
<div class="space-y-3 text-center text-white">
  <div class="rounded-lg bg-linear-to-r from-teal-600 to-indigo-700 p-5">bg-linear-to-r</div>
  <div class="rounded-lg bg-linear-to-br from-amber-600 via-rose-600 to-violet-700 p-5">tiga warna</div>
  <div class="rounded-lg bg-radial from-sky-600 to-slate-900 p-5">bg-radial</div>
</div>
```
: bg-linear-to-r :: Arah gradasi: `t`, `r`, `b`, `l`, atau gabungan seperti `br`.
: bg-linear-45 :: Sudut dalam derajat.
: from-*, via-*, to-* :: Warna awal, tengah, dan akhir.
: from-10%, to-90% :: Letak warnanya.
: bg-radial, bg-conic :: Gradasi melingkar dan berputar.
Kalau gradasi terlihat kusam di tengah, tambahkan ruang warna: `bg-linear-to-r/oklch`.
### Tulisan bergradasi
```demo
<h2 class="w-fit bg-linear-to-r from-teal-700 to-indigo-700 bg-clip-text text-4xl font-extrabold text-transparent">Kopi pagi</h2>
```
### Foto sebagai latar
```html
<section class="bg-[url(/foto/kedai.jpg)] bg-cover bg-center">
  <div class="bg-black/60 px-6 py-20 text-white">Selamat datang</div>
</section>
```
: bg-cover :: Menutupi seluruh bidang.
: bg-center :: Bagian tengah foto dipertahankan.
: bg-no-repeat :: Tidak diulang seperti ubin.
: bg-black/60 di lapisan dalam :: Menggelapkan foto supaya tulisannya terbaca.
> Kalau fotonya penting untuk isi halaman, pakai `<img>` dengan `alt`. Latar tidak dibaca pembaca layar.
! `bg-gradient-to-r` tidak punya ruang warna baru | Nama itu dari versi 3. Masih bekerja, tetapi hanya untuk gradasi lurus biasa. | Mengikuti tutorial lama. | Tulis `bg-linear-to-r`.
?? tw-latar-judul | isi | Spanduk bergradasi | 20
Buat gradasi ke kanan dari `teal-700` ke `sky-700`.
```start
<div class="___ ___ ___ p-6 text-white">Diskon akhir tahun</div>
```
```solve
<div class="bg-linear-to-r from-teal-700 to-sky-700 p-6 text-white">Diskon akhir tahun</div>
```
@ div.bg-linear-to-r :: Gradasinya ke kanan
@ div.from-teal-700.to-sky-700 :: Kedua warnanya benar
* Warna awal `from-`, warna akhir `to-`.

## tw-filter | Buram, transparan, dan topeng | blur, backdrop-blur, grayscale, dan mask. | 8 | opacity,filter-blur,backdrop-filter-blur,filter-grayscale,mask-image,mix-blend-mode
```demo
<div class="relative h-40 overflow-hidden rounded-xl bg-linear-to-br from-amber-400 via-rose-500 to-indigo-600">
  <div class="absolute top-4 left-6 size-20 rounded-full bg-yellow-200"></div>
  <div class="absolute inset-x-4 bottom-4 rounded-lg bg-white/60 p-4 font-semibold text-slate-900 backdrop-blur-md">Panel kaca</div>
</div>
```
: opacity-50 :: Seluruh elemen menjadi setengah tembus pandang.
: blur-sm :: Memburamkan elemen itu sendiri.
: backdrop-blur-md :: Memburamkan apa yang ada **di belakangnya**. Latarnya harus tembus pandang.
: grayscale :: Hitam putih. Kembalikan dengan `hover:grayscale-0`.
: brightness-75, saturate-150 :: Terang dan kepekatan warna.
### Memudar di tepi dengan mask
```demo
<div class="h-28 overflow-hidden mask-b-from-40% rounded-lg bg-white p-4">
  Kopi kami dipetik di Ciwidey dan dijemur dua minggu. Setelah itu biji disangrai pelan, didiamkan tiga hari, digiling, lalu diseduh dengan air yang tidak mendidih. Sisanya bisa kamu baca di halaman berikutnya.
</div>
```
`mask-b-from-40%` berarti mulai 40% dari bagian bawah, isinya memudar sampai hilang.
### Menahan biaya gambar
Efek buram berat untuk HP murah. Pakai di bidang kecil, dan jangan dianimasikan.
! `backdrop-blur` tidak terlihat | Latar elemennya padat. | Isi di belakang tertutup warna. | Beri opasitas, misalnya `bg-white/60`.
?? tw-filter-kaca | ganti | Kepala dengan efek kaca | 20
Jadikan latar kepala putih dengan opasitas 70 persen, dan buramkan apa yang ada di belakangnya dengan ukuran `md`.
```start
<header class="sticky top-0 bg-white p-4">Kedai Sabrina</header>
```
```solve
<header class="sticky top-0 bg-white/70 p-4 backdrop-blur-md">Kedai Sabrina</header>
```
@ header.bg-white\/70 :: Latarnya tembus pandang
@ header.backdrop-blur-md :: Bagian belakang diburamkan
* Bukan `blur-md`, karena itu memburamkan tulisannya.

## tw-bentuk | Memutar, memperbesar, menggeser | rotate, scale, translate, dan 3D. | 7 | rotate,scale,translate,transform-origin,perspective
```demo
<div class="flex flex-wrap gap-8 p-4 text-xs text-white">
  <div class="grid size-20 rotate-12 place-items-center bg-teal-700">rotate-12</div>
  <div class="grid size-20 scale-125 place-items-center bg-rose-700">scale-125</div>
  <div class="grid size-20 translate-y-3 place-items-center bg-indigo-700">geser</div>
  <div class="grid size-20 -skew-x-6 place-items-center bg-amber-800">miring</div>
</div>
```
: rotate-45, -rotate-3 :: Memutar searah jarum jam, atau sebaliknya.
: scale-95, scale-110 :: Mengecil dan membesar dalam persen.
: translate-x-4, -translate-y-1/2 :: Menggeser dengan skala atau persen dari ukurannya sendiri.
: origin-top-left :: Titik pusat putaran.
Perubahan ini hanya soal tampilan. Elemen di sekitarnya tidak ikut bergeser, jadi aman untuk animasi.
### Kartu tiga dimensi
```demo
<div class="p-6 perspective-midrange">
  <div class="mx-auto grid h-28 w-44 rotate-x-20 -rotate-y-25 place-items-center rounded-xl bg-linear-to-br from-teal-600 to-indigo-700 text-white shadow-xl">Kartu anggota</div>
</div>
```
`perspective-midrange` ditulis di wadah, sedangkan putarannya di isi.
! `scale-105` membuat tulisan sedikit buram | Tulisan diperbesar sebagai gambar. | Ukuran tidak genap pada layar biasa. | Untuk kartu, cukup ubah bayangan atau geser `-translate-y-1`.
?? tw-bentuk-label | isi | Label yang miring | 15
Putar label 6 derajat **berlawanan** jarum jam dan perbesar menjadi 110 persen.
```start
<span class="inline-block ___ ___ bg-amber-300 px-3 py-1">Diskon</span>
```
```solve
<span class="inline-block -rotate-6 scale-110 bg-amber-300 px-3 py-1">Diskon</span>
```
@ span.-rotate-6 :: Miring ke kiri
@ span.scale-110 :: Lebih besar 10 persen
* Tanda minus di depan membalik arahnya.

## tw-transisi | Transisi | Perubahan yang halus. | 9 | transition-property,transition-duration,transition-timing-function,hover-focus-and-other-states
Tanpa transisi, warna berganti seketika. `transition` membuatnya bertahap.
```demo
<div class="flex flex-wrap gap-3">
  <button class="rounded-lg bg-teal-700 px-4 py-2 text-white hover:bg-rose-700">Seketika</button>
  <button class="rounded-lg bg-teal-700 px-4 py-2 text-white transition-colors duration-300 hover:bg-rose-700">Bertahap</button>
  <button class="rounded-lg bg-teal-700 px-4 py-2 text-white transition active:scale-95">Tekan aku</button>
</div>
```
: transition :: Untuk warna, opasitas, bayangan, dan bentuk. Bawaannya 150 milidetik.
: transition-colors :: Hanya warna. Lebih ringan dan jelas maksudnya.
: duration-300 :: Lamanya dalam milidetik.
: ease-out :: Cepat di awal, melambat di akhir. Cocok untuk sesuatu yang muncul.
: delay-100 :: Menunggu sebelum mulai.
### Berapa lama?
- Tombol dan warna: 100 sampai 200 milidetik.
- Menu dan panel: 200 sampai 300 milidetik.
- Lebih dari 500 milidetik terasa lambat, karena pengguna harus menunggu.
### Muncul dengan halus tanpa JavaScript
```demo
<details class="rounded-lg bg-white p-4 transition-discrete">
  <summary class="cursor-pointer font-semibold">Buka</summary>
  <p class="mt-2 transition duration-500 starting:-translate-y-2 starting:opacity-0">Muncul perlahan memakai starting:</p>
</details>
```
`starting:` menentukan keadaan **sebelum** elemen tampil, jadi browser punya titik awal untuk bergerak.
### Hormati pengaturan pengguna
Sebagian orang pusing melihat gerakan. Mereka bisa mengaktifkan “kurangi gerakan” di perangkatnya.
```html
<div class="transition motion-reduce:transition-none hover:-translate-y-1">Kartu</div>
```
> Animasikan `transform` dan `opacity`. Mengubah `width`, `height`, atau `top` membuat browser menghitung ulang seluruh susunan, sehingga tersendat.
! Transisi tidak berjalan | Kelasnya ditulis di `hover:`, atau elemennya baru muncul dari `hidden`. | Transisi butuh keadaan awal dan akhir. | Tulis `transition` tanpa awalan. Untuk elemen yang baru tampil, pakai `starting:`.
?? tw-transisi-tombol | perbaiki | Transisi yang hanya sekali arah | 20
Transisi ini hanya halus saat kursor masuk, lalu melompat saat keluar. Perbaiki, dan buat lamanya 200 milidetik.
```start
<button class="bg-teal-700 px-4 py-2 text-white hover:bg-teal-900 hover:transition-colors">Kirim</button>
```
```solve
<button class="bg-teal-700 px-4 py-2 text-white transition-colors duration-200 hover:bg-teal-900">Kirim</button>
```
@ button.transition-colors.duration-200 :: Transisi selalu aktif selama 200 milidetik
@ button.hover\:bg-teal-900 :: Warnanya tetap berubah saat ditunjuk
!~ hover:transition :: Transisi tidak lagi hanya di hover
* Pindahkan `transition-colors` keluar dari `hover:`.

## tw-animasi | Animasi | Animasi siap pakai dan buatan sendiri. | 9 | animation,theme,hover-focus-and-other-states
```demo
<div class="flex flex-wrap items-center gap-8 p-3">
  <div class="size-8 animate-spin rounded-full border-4 border-slate-300 border-t-teal-700"></div>
  <div class="relative size-4"><span class="absolute inset-0 animate-ping rounded-full bg-rose-500"></span><span class="absolute inset-0 rounded-full bg-rose-600"></span></div>
  <div class="h-5 w-28 animate-pulse rounded bg-slate-300"></div>
  <div class="animate-bounce">↓</div>
</div>
```
: animate-spin :: Tanda sedang memuat.
: animate-ping :: Menarik perhatian, misalnya ada pesan baru.
: animate-pulse :: Kerangka isi yang belum datang.
: animate-bounce :: Petunjuk untuk menggulir. Pakai seperlunya.
### Membuat animasi sendiri
Daftarkan di `@theme`. Nama setelah `--animate-` menjadi nama kelasnya.
```demo
<div class="animate-masuk rounded-lg bg-white p-4 shadow-md">Pesanan diterima</div>
---
@theme {
  --animate-masuk: masuk 0.6s ease-out;

  @keyframes masuk {
    from { opacity: 0; translate: 0 16px; }
    to { opacity: 1; translate: 0 0; }
  }
}
```
Tekan **Coba ubah**, lalu ganti `16px` menjadi `-40px` di tab CSS.
### Bergiliran
```demo
<div class="flex gap-2">
  <div class="size-4 animate-bounce rounded-full bg-teal-700"></div>
  <div class="size-4 animate-bounce rounded-full bg-teal-700 [animation-delay:150ms]"></div>
  <div class="size-4 animate-bounce rounded-full bg-teal-700 [animation-delay:300ms]"></div>
</div>
```
### Beri tahu pembaca layar
Lingkaran berputar tidak punya tulisan. Tambahkan `role="status"` dan teks `sr-only`:
```html
<div role="status">
  <div class="size-6 animate-spin rounded-full border-4 border-slate-300 border-t-teal-700"></div>
  <span class="sr-only">Sedang memuat</span>
</div>
```
> Pakai `motion-safe:animate-bounce` supaya animasi hanya berjalan untuk orang yang tidak meminta gerakan dikurangi.
! Kelas `animate-masuk` ada, tetapi tidak bergerak | Nama di `--animate-masuk` dan `@keyframes` berbeda. | Salah ketik nama animasinya. | Samakan nama di dalam nilainya dengan `@keyframes`.
?? tw-animasi-sendiri | isi | Daftarkan animasi | 25 | css
Buat supaya kelas `animate-muncul` menjalankan `@keyframes muncul` selama `0.4s`.
```page
<p class="animate-muncul rounded-lg bg-teal-700 p-4 text-white">Halo</p>
```
```start
@import "tailwindcss";

@theme {
  ___: muncul 0.4s ease-out;

  @keyframes muncul {
    from { opacity: 0; }
    to { opacity: 1; }
  }
}
```
```solve
@import "tailwindcss";

@theme {
  --animate-muncul: muncul 0.4s ease-out;

  @keyframes muncul {
    from { opacity: 0; }
    to { opacity: 1; }
  }
}
```
% animate-muncul ==> animation: var(--animate-muncul) :: Kelas animate-muncul tersedia
% animate-muncul ==> --animate-muncul: muncul 0.4s :: Memakai animasi muncul selama 0.4 detik
* Awalan variabel untuk animasi adalah `--animate-`.

## tw-ikon | Ikon dan SVG | Ukuran dan warna mengikuti tulisan. | 7 | fill,stroke,width
SVG yang ditulis langsung di HTML bisa diatur dengan kelas.
```demo
<div class="flex items-center gap-4">
  <svg class="size-8 text-rose-700" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21C5 15 2 11 2 7.500A5.500 5.500 0 0 1 12 5a5.500 5.500 0 0 1 10 2.500C22 11 19 15 12 21z" /></svg>
  <svg class="size-8 fill-none stroke-teal-700 stroke-2" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></svg>
</div>
```
: currentColor :: Mengikuti warna tulisan. Ikon ikut berubah saat tombolnya ditunjuk.
: fill-rose-700 :: Warna isi.
: stroke-teal-700, stroke-2 :: Warna dan tebal garis.
: size-5 :: Ukuran ikon.
### Tombol dengan ikon
```demo
<button class="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 font-medium text-white hover:bg-teal-800">
  <svg class="size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
  Tambah
</button>
```
- `gap-2` memberi jarak yang rapi.
- `shrink-0` mencegah ikon mengecil saat tulisannya panjang.
- `aria-hidden="true"` karena tulisannya sudah menjelaskan.
Butuh kumpulan ikon? **Heroicons** dibuat oleh tim Tailwind, dan **Lucide** punya pilihan lebih banyak. Keduanya gratis.
! Warna ikon tidak bisa diubah | Ikonnya dipasang lewat `<img src="ikon.svg">`. | Kelas tidak menembus file gambar. | Tempel SVG-nya di HTML, atau pakai paket ikon.
?? tw-ikon-ukuran | ganti | Ikon di dalam tombol | 20
Buat ikonnya 20px, warnanya mengikuti tulisan tombol, dan tidak dibaca pembaca layar.
```start
<button class="text-white bg-teal-700">
  <svg viewBox="0 0 24 24" fill="black"><path d="M5 12h14" /></svg>
  Kurangi
</button>
```
```solve
<button class="text-white bg-teal-700">
  <svg class="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 12h14" /></svg>
  Kurangi
</button>
```
@ svg.size-5 :: Ukurannya 20px
@ svg[fill="currentColor"] :: Warnanya mengikuti tulisan
@ svg[aria-hidden="true"] :: Dilewati pembaca layar
* 20px sama dengan `size-5`.
