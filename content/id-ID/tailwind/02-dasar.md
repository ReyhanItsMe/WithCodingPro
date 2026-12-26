# Jarak, ukuran, dan tulisan
## tw-jarak | Padding, margin, dan gap | Mengatur ruang di dalam dan di luar elemen. | 10 | padding,margin,gap
**Padding** adalah ruang di dalam elemen. **Margin** adalah ruang di luarnya. **Gap** adalah ruang di antara isi flex atau grid.
```demo
<div class="flex gap-4 bg-amber-100">
  <div class="bg-teal-700 p-4 text-white">p-4</div>
  <div class="bg-teal-700 px-8 py-2 text-white">px-8 py-2</div>
</div>
```
### Huruf untuk arahnya
: p-4, m-4 :: Semua sisi.
: px-4, mx-4 :: Kiri dan kanan.
: py-4, my-4 :: Atas dan bawah.
: pt, pr, pb, pl :: Satu sisi: atas, kanan, bawah, kiri.
: ps, pe :: Sisi awal dan akhir menurut arah baca. Di tulisan Arab, `ps` ada di kanan.
### Menengahkan dan menggeser
```demo
<div class="bg-slate-200">
  <div class="mx-auto w-40 bg-teal-700 p-3 text-center text-white">mx-auto</div>
</div>
<div class="mt-6 rounded-lg bg-slate-200 p-4">
  <div class="-mt-8 w-24 rounded bg-rose-700 p-1 text-center text-sm text-white">-mt-8</div>
  <p class="mt-2">Label naik melewati tepi kartu.</p>
</div>
```
`mx-auto` membagi sisa ruang sama rata di kiri dan kanan. Elemennya harus punya lebar, misalnya `w-40` atau `max-w-md`.
### Pilih gap daripada margin
```banding html
<div class="flex">
  <span class="mr-3">Kopi</span>
  <span class="mr-3">Teh</span>
</div>
---
<div class="flex gap-3">
  <span>Kopi</span>
  <span>Teh</span>
</div>
---
Dengan `mr-3`, elemen terakhir ikut punya margin yang tidak perlu. `gap-3` hanya memberi ruang di antara isi.
```
Ada juga `space-y-3`, yang memberi margin di antara anak-anak tanpa flex. Praktis untuk tumpukan sederhana. Kalau isinya bisa berpindah baris, pakai `gap`.
> Pakai sedikit angka saja, misalnya 2, 4, 6, dan 8. Halaman terlihat rapi karena jaraknya berulang.
! `mx-auto` tidak menengahkan | Elemennya selebar wadah, atau sebaris seperti `<span>`. | Tidak ada ruang sisa untuk dibagi. | Beri `w-*` atau `max-w-*`, dan tambahkan `block` pada elemen sebaris.
?? tw-jarak-kartu | isi | Jarak di dalam kartu | 20
Beri kartu padding 24px di semua sisi, tengahkan secara mendatar, dan beri paragrafnya margin atas 8px.
```start
<div class="___ ___ max-w-sm bg-white">
  <h2>Kedai Sabrina</h2>
  <p class="___">Buka setiap hari.</p>
</div>
```
```solve
<div class="p-6 mx-auto max-w-sm bg-white">
  <h2>Kedai Sabrina</h2>
  <p class="mt-2">Buka setiap hari.</p>
</div>
```
@ div.p-6 :: Padding 24px
@ div.mx-auto :: Berada di tengah
@ p.mt-2 :: Margin atas paragraf 8px
* 24 dibagi 4 sama dengan 6.

## tw-ukuran | Lebar, tinggi, dan batasnya | w, h, size, max-w, dan tinggi layar HP. | 10 | width,max-width,height,min-height,aspect-ratio
```demo
<div class="space-y-2 text-sm">
  <div class="w-full bg-teal-200 p-2">w-full</div>
  <div class="w-1/2 bg-teal-200 p-2">w-1/2</div>
  <div class="w-fit bg-teal-200 p-2">w-fit mengikuti isi</div>
  <div class="grid size-14 place-items-center bg-teal-200">size-14</div>
</div>
```
: w-24, h-24 :: Lebar dan tinggi dari skala.
: size-14 :: Lebar dan tinggi sekaligus. Cocok untuk ikon dan foto profil.
: w-full, h-full :: 100% dari wadah.
: w-fit :: Selebar isinya.
: w-screen :: Selebar layar. Sering menimbulkan geseran ke samping, jadi lebih aman `w-full`.
### Batasi lebar, jangan mematoknya
```banding html
<div class="w-[600px]">Artikel</div>
---
<div class="w-full max-w-xl">Artikel</div>
---
Lebar tetap 600px keluar dari layar HP. `max-w-xl` mengecil sendiri kalau layarnya sempit.
```
: max-w-sm :: 24rem, yaitu 384px. Pas untuk kartu.
: max-w-md :: 28rem, untuk formulir.
: max-w-2xl :: 42rem, untuk artikel.
: max-w-7xl :: 80rem, untuk seluruh halaman.
: max-w-prose :: 65 karakter, nyaman dibaca.
### Tinggi layar di HP
Bilah alamat di browser HP muncul dan hilang, jadi tinggi layar berubah.
: min-h-screen :: 100vh. Di HP bisa sedikit lebih tinggi dari layar.
: min-h-dvh :: Mengikuti tinggi layar saat ini.
: min-h-svh :: Tinggi saat bilah alamat terlihat. Paling aman supaya tombol di bawah tidak tertutup.
### Perbandingan sisi
```demo
<div class="grid grid-cols-2 gap-3 text-center">
  <div class="grid aspect-square place-items-center bg-violet-200">aspect-square</div>
  <div class="grid aspect-video place-items-center bg-violet-200">aspect-video</div>
</div>
```
Tulis perbandingan lain langsung, misalnya `aspect-3/4`.
! `h-full` tidak bekerja | Wadahnya tidak punya tinggi. | 100% dari tinggi yang tidak ditentukan tidak punya arti. | Beri tinggi pada wadah, atau pakai flex dan `flex-1`.
?? tw-ukuran-artikel | perbaiki | Artikel yang keluar layar | 20
Lebar tetap ini memotong tulisan di HP. Ganti supaya selebar wadah, tetapi tidak lebih dari `max-w-2xl`.
```start
<article class="w-[672px] mx-auto p-4">Cerita tentang kopi.</article>
```
```solve
<article class="w-full max-w-2xl mx-auto p-4">Cerita tentang kopi.</article>
```
@ article.w-full.max-w-2xl :: Lebarnya penuh dan dibatasi
!~ w-[672px] :: Lebar tetap sudah dihapus
* `max-w-2xl` sama dengan 672px.

## tw-tulisan | Ukuran, ketebalan, dan spasi baris | Membuat tulisan enak dibaca. | 10 | font-size,font-weight,line-height,letter-spacing,text-align
```demo
<div class="space-y-1">
  <p class="text-xs">text-xs 12px</p>
  <p class="text-sm">text-sm 14px</p>
  <p class="text-base">text-base 16px</p>
  <p class="text-xl">text-xl 20px</p>
  <p class="text-3xl">text-3xl 30px</p>
</div>
```
Setiap ukuran sudah membawa **tinggi baris** yang cocok. Untuk mengubahnya, tulis setelah garis miring: `text-base/7` berarti ukuran 16px dengan tinggi baris 28px.
### Ketebalan
```demo
<p class="font-normal">font-normal 400</p>
<p class="font-medium">font-medium 500</p>
<p class="font-semibold">font-semibold 600</p>
<p class="font-bold">font-bold 700</p>
```
### Jenis huruf dan jarak huruf
```demo
<p class="font-sans">font-sans untuk antarmuka</p>
<p class="font-serif">font-serif untuk bacaan</p>
<p class="font-mono">font-mono untuk kode</p>
<h2 class="mt-3 text-3xl font-bold tracking-tight">Judul besar lebih rapat</h2>
<p class="mt-1 text-xs font-semibold tracking-wider uppercase">Label kecil lebih renggang</p>
```
: tracking-tight :: Huruf lebih rapat. Bagus untuk judul besar.
: tracking-wide :: Huruf lebih renggang. Bagus untuk tulisan kecil berhuruf besar.
: leading-tight, leading-relaxed :: Baris lebih rapat atau lebih renggang.
### Perataan
`text-left`, `text-center`, `text-right`. Ada juga `text-start` dan `text-end` yang mengikuti arah baca.
### Contoh tulisan yang tertata
```demo
<p class="text-sm font-semibold text-teal-700">Cerita</p>
<h2 class="mt-1 text-2xl font-bold tracking-tight">Dari kebun ke cangkir</h2>
<p class="mt-3 text-base/7 text-slate-600">Kopi kami dipetik di Ciwidey, dijemur dua minggu, lalu disangrai setiap Senin pagi.</p>
```
Cukup dua atau tiga ukuran dalam satu bagian. Beda ketebalan dan warna sudah memberi tekanan.
> Jangan memakai `text-xs` untuk bacaan panjang. Pada `<input>`, pakai minimal `text-base`, karena iPhone memperbesar layar saat menyentuh kolom yang hurufnya di bawah 16px.
! `text-bold` tidak menebalkan | Kelas itu tidak ada. | `text-` untuk ukuran, warna, dan perataan. | Pakai `font-bold`.
?? tw-tulisan-judul | tulis | Judul dan paragraf | 20
Buat `<h2>` bertuliskan `Menu hari ini` dengan ukuran `2xl` dan tebal `bold`. Di bawahnya buat `<p>` berukuran `base` dengan tinggi baris `7`, ditulis dalam satu kelas.
```solve
<h2 class="text-2xl font-bold">Menu hari ini</h2>
<p class="text-base/7">Kopi susu dan pisang goreng.</p>
```
@ h2.text-2xl.font-bold = Menu hari ini :: Judulnya benar
@ p.text-base\/7 :: Paragraf memakai text-base/7
* Garis miring memisahkan ukuran dan tinggi baris.

## tw-warna | Warna dan opasitas | Angka 50 sampai 950, dan kontras yang cukup. | 10 | colors,color,background-color
Setiap warna punya 11 tingkat, dari `50` yang paling muda sampai `950` yang paling tua.
```demo
<div class="grid grid-cols-6 overflow-hidden rounded-lg text-center text-xs">
  <div class="bg-teal-50 py-4">50</div>
  <div class="bg-teal-200 py-4">200</div>
  <div class="bg-teal-400 py-4">400</div>
  <div class="bg-teal-600 py-4 text-white">600</div>
  <div class="bg-teal-800 py-4 text-white">800</div>
  <div class="bg-teal-950 py-4 text-white">950</div>
</div>
```
Nama warnanya sama untuk semua jenis: `bg-teal-700`, `text-teal-700`, `border-teal-700`, `fill-teal-700`.
### Warna yang tersedia
- Berwarna: `red`, `orange`, `amber`, `yellow`, `lime`, `green`, `emerald`, `teal`, `cyan`, `sky`, `blue`, `indigo`, `violet`, `purple`, `fuchsia`, `pink`, `rose`.
- Abu-abu: `slate`, `gray`, `zinc`, `neutral`, `stone`, ditambah `mauve`, `olive`, `mist`, dan `taupe` sejak versi 4.2.
- Tanpa tingkat: `white`, `black`, `transparent`, `current`.
Pilih **satu** abu-abu untuk seluruh situs, lalu satu warna utama.
### Opasitas dengan garis miring
```demo
<div class="grid grid-cols-3 gap-2 rounded-lg bg-[repeating-linear-gradient(45deg,#94a3b8_0_8px,#e2e8f0_8px_16px)] p-3 text-center text-sm">
  <div class="bg-white p-3">white</div>
  <div class="bg-white/75 p-3">white/75</div>
  <div class="bg-white/40 p-3">white/40</div>
</div>
```
`bg-black/50` hanya membuat **latarnya** tembus pandang. `opacity-50` membuat seluruh elemen, termasuk tulisannya, menjadi pudar.
### Kontras yang cukup
```demo
<p class="bg-white p-3 text-slate-400">slate-400 di putih: sulit dibaca</p>
<p class="bg-white p-3 text-slate-600">slate-600 di putih: jelas</p>
```
: Di latar putih :: Pakai tingkat 600 ke atas untuk tulisan.
: Di latar gelap (800 ke atas) :: Pakai tingkat 300 ke bawah.
: Tulisan putih di atas tombol :: Latar tombolnya 700 ke atas supaya aman untuk semua warna.
> Jangan memakai warna sebagai satu-satunya tanda. Tulis juga “Habis” atau “Gagal”, karena sebagian orang sulit membedakan merah dan hijau.
! `bg-opacity-50` tidak bekerja | Kelas itu dihapus di versi 4. | Mengikuti tutorial versi 3. | Tulis `bg-black/50`.
?? tw-warna-kontras | perbaiki | Tulisan yang terlalu pucat | 20
Tulisan ini sulit dibaca di latar putih. Naikkan tingkat warnanya menjadi 600, dan buat latar pemberitahuannya hitam dengan opasitas 80 persen.
```start
<p class="bg-white text-slate-300">Buka pukul 07.00</p>
<p class="bg-black text-white">Tutup saat hujan lebat</p>
```
```solve
<p class="bg-white text-slate-600">Buka pukul 07.00</p>
<p class="bg-black/80 text-white">Tutup saat hujan lebat</p>
```
@ p.bg-white.text-slate-600 :: Tulisannya cukup gelap
@ p.bg-black\/80 :: Latar hitam 80 persen
* Opasitas ditulis setelah garis miring.

## tw-potong | Tulisan panjang | Memotong, membatasi baris, dan memecah kata. | 8 | text-overflow,line-clamp,overflow-wrap,text-wrap,white-space
Isi dari pengguna sering lebih panjang dari yang kamu bayangkan. Siapkan tampilannya sejak awal.
```demo
<div class="w-64 space-y-3 rounded-lg bg-white p-4">
  <p class="truncate font-medium">Kopi susu gula aren dengan es batu dan krim</p>
  <p class="line-clamp-2 text-sm text-slate-600">Disangrai setiap Senin pagi, digiling saat dipesan, lalu diseduh perlahan supaya rasanya tetap manis alami.</p>
  <p class="text-sm wrap-break-word">contoh.com/alamat-yang-sangat-panjang-sekali-tanpa-spasi-sama-sekali</p>
</div>
```
: truncate :: Satu baris, sisanya menjadi titik-titik.
: line-clamp-2 :: Paling banyak dua baris.
: wrap-break-word :: Memecah kata atau alamat panjang yang tidak muat.
: whitespace-nowrap :: Tidak pernah pindah baris. Cocok untuk harga dan label.
: whitespace-pre-line :: Mempertahankan baris baru yang diketik pengguna.
### Truncate di dalam flex
Ini jebakan yang paling sering. Isi flex menolak mengecil melewati isinya, jadi `truncate` tidak bekerja.
```banding html
<div class="flex gap-3">
  <p class="flex-1 truncate">Nama menu yang sangat panjang</p>
  <span>Rp18.000</span>
</div>
---
<div class="flex gap-3">
  <p class="min-w-0 flex-1 truncate">Nama menu yang sangat panjang</p>
  <span class="whitespace-nowrap">Rp18.000</span>
</div>
---
`min-w-0` mengizinkan elemen flex mengecil. Ini perlu setiap kali yang dipotong berada **di dalam** elemen flex, dan aman dipakai langsung bersama `truncate`.
```
### Judul yang seimbang
```demo
<h2 class="max-w-xs text-xl font-bold text-balance">Kopi hangat untuk pagi yang dingin di Bandung</h2>
<p class="mt-3 max-w-xs text-pretty text-slate-600">Paragraf memakai text-pretty supaya tidak ada satu kata sendirian di baris terakhir.</p>
```
`text-balance` membagi baris judul sama panjang. `text-pretty` untuk paragraf.
> Tulisan yang dipotong tidak bisa dibaca utuh. Sediakan cara melihatnya, misalnya halaman detail.
! Halaman bisa digeser ke samping di HP | Ada kata atau alamat panjang tanpa spasi. | Browser tidak memecah kata dengan sendirinya. | Tambahkan `wrap-break-word` pada elemen itu.
?? tw-potong-flex | isi | Nama panjang di daftar | 25
Nama menu harus mengisi ruang sisa, boleh mengecil, dan dipotong menjadi satu baris. Harganya tidak boleh pindah baris.
```start
<div class="flex gap-3">
  <p class="flex-1 ___ ___">Kopi susu gula aren ukuran besar</p>
  <span class="___">Rp 22.000</span>
</div>
```
```solve
<div class="flex gap-3">
  <p class="flex-1 min-w-0 truncate">Kopi susu gula aren ukuran besar</p>
  <span class="whitespace-nowrap">Rp 22.000</span>
</div>
```
@ p.min-w-0.truncate :: Nama bisa mengecil dan dipotong
@ span.whitespace-nowrap :: Harga tetap satu baris
* Lebar minimum nol ditulis `min-w-0`.

## tw-hiasan-tulisan | Garis bawah, daftar, dan angka | Merapikan tautan, daftar, dan kolom harga. | 7 | text-decoration-line,text-underline-offset,list-style-type,font-variant-numeric
```demo
<p>Baca <a href="#" class="text-teal-700 underline decoration-2 underline-offset-4 hover:decoration-4">cerita kami</a>.</p>
<p class="mt-2 text-slate-600 line-through">Rp25.000</p>
<ul class="mt-3 list-disc space-y-1 pl-5 marker:text-teal-700"><li>Kopi</li><li>Teh</li></ul>
```
: underline, no-underline, line-through :: Memberi atau menghapus garis.
: underline-offset-4 :: Jarak garis dari huruf.
: decoration-2, decoration-teal-700 :: Tebal dan warna garis.
: list-disc, list-decimal :: Titik atau angka pada daftar.
: marker:text-teal-700 :: Warna titik daftarnya.
### Angka yang sejajar
```demo
<table class="text-right"><tbody>
  <tr><td class="pr-6">Biasa</td><td>111.111</td></tr>
  <tr><td class="pr-6">Biasa</td><td>888.888</td></tr>
  <tr class="tabular-nums"><td class="pr-6">tabular-nums</td><td>111.111</td></tr>
  <tr class="tabular-nums"><td class="pr-6">tabular-nums</td><td>888.888</td></tr>
</tbody></table>
```
`tabular-nums` membuat semua angka sama lebar. Pakai untuk tabel harga, penghitung waktu, dan angka yang terus berubah.
### Kapan tautan harus bergaris bawah
Di dalam paragraf, tautan wajib punya garis bawah atau tanda lain selain warna. Di menu navigasi tidak perlu, karena posisinya sudah menjelaskan.
! Tautan tidak bergaris bawah | Preflight menghapus gaya bawaan `<a>`. | Belum ada kelas untuk tautan. | Tambahkan `underline`.
?? tw-hiasan-harga | ganti | Harga coret dan harga baru | 20
Coret harga lama, dan buat harga baru memakai angka yang sama lebar.
```start
<span class="text-slate-600">Rp25.000</span>
<strong class="text-lg">Rp18.000</strong>
```
```solve
<span class="text-slate-600 line-through">Rp25.000</span>
<strong class="text-lg tabular-nums">Rp18.000</strong>
```
@ span.line-through :: Harga lama dicoret
@ strong.tabular-nums :: Angkanya sama lebar
* Kelas untuk mencoret adalah `line-through`.
