# Layar, wadah, dan mode gelap
## tw-layar | Dari HP ke layar lebar | sm, md, lg, dan cara berpikir mobile-first. | 10 | responsive-design
```demo 360,800,1100
<div class="rounded-xl bg-white p-4 md:flex md:items-center md:gap-6 lg:p-8">
  <div class="h-32 rounded-lg bg-amber-300 md:w-48 md:shrink-0"></div>
  <div class="mt-4 md:mt-0">
    <h2 class="text-xl font-bold lg:text-3xl">Kopi susu</h2>
    <p class="text-slate-600">Gula aren asli, manisnya pas.</p>
  </div>
</div>
```
Ganti lebarnya. Di HP gambarnya di atas, di layar lebar gambarnya di samping.
: sm: :: 640px ke atas (40rem).
: md: :: 768px ke atas (48rem).
: lg: :: 1024px ke atas (64rem).
: xl: :: 1280px ke atas (80rem).
: 2xl: :: 1536px ke atas (96rem).
### Kelas tanpa awalan berarti semua layar
Awalan berarti “mulai lebar ini **ke atas**”. Jadi tulis tampilan HP dulu tanpa awalan, lalu tambahkan perubahannya.
```banding html
<h1 class="sm:text-center">Judul</h1>
---
<h1 class="text-center md:text-left">Judul</h1>
---
`sm:text-center` **tidak** berlaku di HP. Untuk rata tengah di HP, tulis tanpa awalan, lalu ubah di layar lebar.
```
### Wajib di setiap halaman
```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```
Tanpa baris ini, HP berpura-pura menjadi layar 980px, sehingga semua `md:` ikut aktif.
### Wadah halaman
```demo 360,1100
<div class="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8"><div class="bg-teal-200 p-4">Isi halaman</div></div>
```
Pola `mx-auto max-w-* px-4` dipakai hampir di semua situs: di tengah, tidak terlalu lebar, dan ada jarak di tepi HP.
> Jangan memikirkan merek HP atau tablet. Tambahkan awalan pada lebar saat tampilanmu mulai terlihat longgar atau sempit.
! `md:` aktif di HP | Tag viewport tidak ada. | HP menampilkan halaman selebar 980px. | Tambahkan `<meta name="viewport">` di `<head>`.
?? tw-layar-judul | perbaiki | Awalan yang terbalik | 20
Judul ini seharusnya rata tengah di HP dan rata kiri mulai `md`. Perbaiki kelasnya.
```start
<h1 class="sm:text-center text-left text-2xl">Kedai Sabrina</h1>
```
```solve
<h1 class="text-center md:text-left text-2xl">Kedai Sabrina</h1>
```
@ h1.text-center.md\:text-left :: Tengah di HP, kiri mulai md
@ h1:not(.text-left):not(.sm\:text-center) :: Kelas yang lama sudah diganti
* Tampilan HP ditulis tanpa awalan.

## tw-layar-rentang | Rentang dan batas sendiri | max-md, md:max-lg, dan breakpoint baru. | 7 | responsive-design,theme
Awalan `max-` berarti “**di bawah** lebar ini”.
```demo 360,800,1100
<p class="rounded-lg bg-white p-4 max-md:bg-rose-200 md:max-lg:bg-amber-200 lg:bg-teal-200">Merah di HP, kuning di tengah, hijau di layar lebar.</p>
```
: max-md: :: Di bawah 768px.
: md:max-lg: :: Dari 768px sampai sebelum 1024px.
: min-[500px]: :: Mulai 500px, sekali pakai.
: max-[380px]: :: Di bawah 380px, untuk HP yang sangat sempit.
Tetap utamakan cara biasa. `max-*` cocok saat satu kelas hanya berlaku di HP dan akan merepotkan kalau dibatalkan satu per satu.
### Menambah dan mengubah batas
```css
@import "tailwindcss";

@theme {
  --breakpoint-xs: 30rem;
  --breakpoint-3xl: 120rem;
}
```
Sekarang `xs:` dan `3xl:` bisa dipakai. Selalu pakai `rem`, sama seperti bawaannya. Kalau satuannya bercampur, urutan aturannya bisa kacau.
### Memakai nama sendiri
```css
@theme {
  --breakpoint-*: initial;
  --breakpoint-tablet: 40rem;
  --breakpoint-laptop: 64rem;
}
```
Baris `initial` menghapus semua batas bawaan, sehingga `md:` tidak ada lagi.
! `min-[500px]:` kalah dari `sm:` | Satuannya berbeda. | Tailwind mengurutkan `px` dan `rem` secara terpisah. | Tulis dengan `rem`: `min-[31.25rem]:`.
?? tw-layar-rentang-xs | tulis | Batas untuk HP besar | 20 | css
Impor Tailwind, lalu daftarkan batas `xs` sebesar `30rem`.
```page
<p class="bg-white p-4 xs:bg-teal-200">Hijau mulai 480px.</p>
```
```solve
@import "tailwindcss";

@theme {
  --breakpoint-xs: 30rem;
}
```
% xs:flex ==> @media (width >= 30rem) :: Awalan xs berlaku mulai 30rem
* Variabelnya `--breakpoint-xs`, ditulis di dalam `@theme`.

## tw-wadah | Container query | Komponen yang mengikuti wadahnya, bukan layar. | 9 | responsive-design
Kartu yang sama bisa berada di kolom sempit atau lebar. Lebar layar tidak memberi tahu berapa ruang yang tersedia. **Container query** melihat wadahnya.
```demo 900
<div class="grid grid-cols-[230px_1fr] gap-4">
  <div class="@container"><article class="flex flex-col gap-3 rounded-xl bg-white p-4 @md:flex-row"><div class="h-20 rounded bg-amber-300 @md:w-32"></div><p>Wadah sempit: bertumpuk.</p></article></div>
  <div class="@container"><article class="flex flex-col gap-3 rounded-xl bg-white p-4 @md:flex-row"><div class="h-20 rounded bg-amber-300 @md:w-32"></div><p>Wadah lebar: berjajar.</p></article></div>
</div>
```
Kedua kartu memakai kelas yang persis sama.
1. Beri wadah kelas `@container`.
2. Pada **isinya**, pakai awalan `@md:` dan sejenisnya.
### Ukurannya berbeda dari layar
: @xs: :: 20rem, yaitu 320px.
: @sm: :: 24rem, yaitu 384px.
: @md: :: 28rem, yaitu 448px.
: @lg: :: 32rem, yaitu 512px.
: @2xl: :: 42rem, yaitu 672px.
: @min-[475px]: :: Ukuran sendiri.
: @max-md: :: Di bawah 448px.
> `md:` adalah 768px, sedangkan `@md:` adalah 448px. Wadah memang biasanya lebih kecil dari layar.
### Wadah bernama
```html
<main class="@container/utama">
  <section class="@container">
    <p class="@lg/utama:text-xl">Mengikuti lebar main, bukan section.</p>
  </section>
</main>
```
### Kapan memakai yang mana
- Kerangka halaman, seperti menu dan jumlah kolom besar: `md:` dan `lg:`.
- Komponen yang bisa ditaruh di mana saja: `@container`.
! `@md:` tidak pernah aktif | Awalan ditulis di elemen yang sama dengan `@container`. | Elemen tidak bisa menanyakan ukurannya sendiri. | Pindahkan `@container` ke pembungkusnya.
! Isi wadah menghilang | Elemen `@container` tidak melebar mengikuti isinya. | Ditaruh di elemen flex tanpa ukuran. | Beri `flex-1` atau `w-full`.
?? tw-wadah-kartu | perbaiki | Wadah di tempat yang salah | 25
Kartu harus berjajar kalau wadahnya minimal `@sm`. Buat pembungkus `<div>` yang menjadi container, dan pakai awalan container pada kartunya.
```start
<article class="@container flex flex-col sm:flex-row">
  <span>Foto</span>
  <p>Kopi susu</p>
</article>
```
```solve
<div class="@container">
  <article class="flex flex-col @sm:flex-row">
    <span>Foto</span>
    <p>Kopi susu</p>
  </article>
</div>
```
@ div.\@container > article :: Pembungkusnya menjadi container
@ article.flex-col.\@sm\:flex-row :: Kartu mengikuti lebar wadah
@ article:not(.\@container) :: Kartu bukan lagi container
* Container ditaruh di elemen luar, awalannya di elemen dalam.

## tw-gelap | Mode gelap | Awalan dark: dan memilih warna gelap. | 9 | dark-mode,color-scheme
```demo
<div class="rounded-xl bg-white p-5 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
  <h2 class="font-bold">Mengikuti perangkatmu</h2>
  <p class="text-slate-600 dark:text-slate-400">Ubah pengaturan gelap di HP untuk melihat bedanya.</p>
</div>
```
Tanpa pengaturan apa pun, `dark:` mengikuti pilihan di perangkat pengguna.
### Dua tampilan berdampingan
Contoh ini memakai kelas `dark`, supaya keduanya bisa kamu lihat sekaligus. Caranya dijelaskan di materi berikutnya.
```demo
<div class="grid gap-3 sm:grid-cols-2">
  <div class="rounded-xl border border-slate-200 bg-white p-5 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"><b>Terang</b><p class="text-slate-600 dark:text-slate-400">Harga Rp18.000</p></div>
  <div class="dark"><div class="rounded-xl border border-slate-200 bg-white p-5 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"><b>Gelap</b><p class="text-slate-600 dark:text-slate-400">Harga Rp18.000</p></div></div>
</div>
---
@custom-variant dark (&:where(.dark, .dark *));
```
### Memilih warna gelap
: Latar halaman :: `slate-950` atau `slate-900`. Hitam murni membuat tulisan terasa menyilaukan.
: Kartu :: Satu tingkat lebih terang dari latar, karena bayangan tidak terlihat.
: Tulisan utama :: `slate-100`, bukan putih penuh.
: Tulisan pendukung :: `slate-400`.
: Garis :: `slate-700` atau `white/10`.
: Warna utama :: Lebih muda, misalnya `teal-400` untuk tautan.
### Bagian bawaan browser
Scrollbar dan kolom isian ikut gelap kalau browser diberi tahu:
```html
<html class="scheme-light dark:scheme-dark">
```
> Menulis `dark:` di setiap elemen cepat melelahkan. Materi “Warna dengan nama fungsi” menunjukkan cara yang jauh lebih ringkas.
! `dark:` tidak berubah saat tombol ditekan | Bawaannya mengikuti perangkat, bukan kelas. | Kelas `dark` dipasang tanpa `@custom-variant`. | Tambahkan `@custom-variant dark` di CSS.
?? tw-gelap-kartu | ganti | Kartu untuk mode gelap | 20
Tambahkan latar `slate-900` dan tulisan `slate-100` untuk mode gelap.
```start
<div class="bg-white p-4 text-slate-900">Buka pukul 07.00</div>
```
```solve
<div class="bg-white p-4 text-slate-900 dark:bg-slate-900 dark:text-slate-100">Buka pukul 07.00</div>
```
@ div.bg-white.dark\:bg-slate-900 :: Latarnya berubah di mode gelap
@ div.text-slate-900.dark\:text-slate-100 :: Tulisannya berubah di mode gelap
* Kelas terangnya tetap ada.

## tw-gelap-tombol | Tombol mode gelap | Pilihan terang, gelap, atau mengikuti perangkat. | 10 | dark-mode
Supaya bisa diatur dengan tombol, ubah arti `dark:` lewat CSS.
```live
<div id="hal" class="rounded-xl bg-white p-5 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
  <p>Tampilan sekarang</p>
  <button id="ganti" aria-pressed="false" class="mt-3 rounded-lg bg-teal-700 px-4 py-2 text-white dark:bg-teal-300 dark:text-slate-900">Mode gelap</button>
</div>
---
const hal = document.querySelector("#hal");
const ganti = document.querySelector("#ganti");
ganti.addEventListener("click", () => {
  const gelap = hal.classList.toggle("dark");
  ganti.setAttribute("aria-pressed", String(gelap));
});
---
@custom-variant dark (&:where(.dark, .dark *));
```
Di situs sungguhan, kelas `dark` dipasang di `<html>`, bukan di satu kotak.
: &:where(.dark, .dark *) :: Berlaku untuk elemen berkelas `dark` dan semua isinya.
: :where() :: Tidak menambah kekuatan selector, jadi urutan Tailwind tetap berlaku.
### Menyimpan pilihan
Taruh skrip ini di `<head>`, sebelum isi halaman. Kalau dijalankan belakangan, halaman sempat berkedip putih.
```html
<script>
  document.documentElement.classList.toggle(
    "dark",
    localStorage.tema === "gelap" ||
      (!("tema" in localStorage) && window.matchMedia("(prefers-color-scheme: dark)").matches),
  );
</script>
```
```js
localStorage.tema = "terang";      // pilih terang
localStorage.tema = "gelap";       // pilih gelap
localStorage.removeItem("tema");   // ikuti perangkat lagi
```
Sediakan **tiga** pilihan: terang, gelap, dan ikuti perangkat.
### Memakai atribut data
```css
@custom-variant dark (&:where([data-tema=gelap], [data-tema=gelap] *));
```
Cocok kalau kamu punya lebih dari dua tema.
! Halaman berkedip putih sebelum gelap | Kelas `dark` dipasang setelah halaman tergambar. | Skripnya di file yang dimuat belakangan. | Pindahkan skrip pendek itu ke `<head>` tanpa `defer`.
?? tw-gelap-tombol-varian | isi | Mode gelap lewat kelas | 25 | css
Ubah arti `dark:` supaya aktif kalau ada kelas `gelap` di elemen itu atau leluhurnya.
```page
<div class="gelap"><p class="bg-white p-4 dark:bg-slate-900 dark:text-white">Seharusnya gelap.</p></div>
```
```start
@import "tailwindcss";

___ dark (&:where(___, ___));
```
```solve
@import "tailwindcss";

@custom-variant dark (&:where(.gelap, .gelap *));
```
% dark:flex ==> :where(.gelap, .gelap *) :: dark: mengikuti kelas gelap
* Aturannya bernama `@custom-variant`.
* Bagian kedua mencakup semua isi: `.gelap *`.

## tw-perangkat | Mengikuti perangkat dan pilihan pengguna | Sentuhan, gerakan, kontras, cetak, dan supports. | 7 | hover-focus-and-other-states
Lebar layar bukan satu-satunya hal yang berbeda.
```demo
<button class="rounded-lg bg-teal-700 px-4 py-2 text-white pointer-coarse:py-3 pointer-coarse:text-lg">Lebih besar di layar sentuh</button>
<p class="mt-3 portrait:text-rose-700 landscape:text-teal-700">Merah kalau tegak, hijau kalau mendatar.</p>
```
Di contoh ini yang dihitung adalah bentuk kotak pratinjaunya, bukan HP-mu.
: pointer-coarse: :: Perangkat utamanya jari. Besarkan daerah sentuh.
: pointer-fine: :: Perangkat utamanya tetikus.
: motion-reduce:, motion-safe: :: Pengguna meminta gerakan dikurangi, atau tidak.
: contrast-more: :: Pengguna meminta kontras tinggi.
: forced-colors: :: Mode kontras tinggi Windows.
: portrait:, landscape: :: Layar tegak atau mendatar.
: print: :: Saat dicetak atau disimpan sebagai PDF.
: noscript: :: JavaScript dimatikan.
### Halaman yang bisa dicetak
```html
<nav class="print:hidden">Menu</nav>
<article class="bg-slate-50 p-6 print:bg-white print:p-0">Struk pesanan</article>
```
### Memeriksa kemampuan browser
```html
<div class="bg-white supports-[backdrop-filter]:bg-white/60 supports-[backdrop-filter]:backdrop-blur-md">Kepala</div>
```
Browser yang tidak mendukung mendapat latar putih padat, jadi tetap terbaca.
> Daerah sentuh yang nyaman minimal 44 × 44 piksel. Ikon boleh kecil, tetapi tombolnya tetap `size-11`.
! Tombol terlalu kecil di HP | Ukurannya dibuat untuk tetikus. | `py-1` hanya memberi tinggi sekitar 32px. | Tambahkan `pointer-coarse:py-3`, atau pakai `min-h-11` untuk semua.
?? tw-perangkat-cetak | ganti | Struk yang bersih | 20
Saat dicetak, sembunyikan tombolnya dan hapus bayangan kartunya dengan `shadow-none`.
```start
<article class="bg-white p-6 shadow-lg">Struk A-102</article>
<button class="bg-teal-700 text-white">Cetak</button>
```
```solve
<article class="bg-white p-6 shadow-lg print:shadow-none">Struk A-102</article>
<button class="bg-teal-700 text-white print:hidden">Cetak</button>
```
@ article.print\:shadow-none :: Bayangan hilang saat dicetak
@ button.print\:hidden :: Tombol tidak ikut tercetak
* Awalannya `print:`.
