# Menyesuaikan Tailwind
## tw-theme | Warna dan huruf sendiri | @theme menambah kelas baru. | 10 | theme,colors,font-family
Semua pengaturan Tailwind 4 ada di file CSS. Variabel di dalam `@theme` menghasilkan kelas.
```demo
<h2 class="font-judul text-2xl text-merek">Kedai Sabrina</h2>
<button class="mt-3 rounded-kartu bg-merek px-4 py-2 text-white hover:bg-merek-tua">Pesan</button>
---
@import "tailwindcss";

@theme {
  --color-merek: #0f766e;
  --color-merek-tua: #115e59;
  --font-judul: Georgia, serif;
  --radius-kartu: 18px;
}
```
Satu baris `--color-merek` langsung membuat `bg-merek`, `text-merek`, `border-merek`, `ring-merek`, dan `bg-merek/50`.
### Awalan menentukan kelasnya
: --color-* :: Semua warna.
: --font-* :: Jenis huruf, misalnya `font-judul`.
: --text-* :: Ukuran huruf, misalnya `text-raksasa`.
: --spacing-* :: Jarak dan ukuran, misalnya `p-kartu`.
: --radius-* :: Sudut, misalnya `rounded-kartu`.
: --shadow-* :: Bayangan.
: --breakpoint-* :: Awalan layar, misalnya `xs:`.
: --container-* :: Lebar seperti `max-w-artikel`, dan awalan `@artikel:`.
: --animate-* :: Animasi.
: --ease-* :: Irama transisi.
Awalan yang tidak ada di daftar tidak menghasilkan kelas. `--warna-merek` hanya menjadi variabel tanpa kelas.
### Beda @theme dan :root
- `@theme` untuk nilai yang harus punya **kelas**.
- `:root` untuk variabel CSS biasa.
Isi `@theme` juga bisa dipakai di CSS biasa: `color: var(--color-merek)`.
### Memasang huruf dari file
```css
@import "tailwindcss";

@font-face {
  font-family: "Jakarta";
  src: url("/huruf/jakarta.woff2") format("woff2");
  font-weight: 200 800;
  font-display: swap;
}
@theme { --font-sans: "Jakarta", system-ui, sans-serif; }
```
Mengganti `--font-sans` mengubah huruf seluruh halaman, karena itu huruf bawaannya.
! `bg-merek` tidak ada | Awalan variabelnya salah, atau `@theme` berada di file yang tidak mengimpor Tailwind. | Menulis `--merek` saja. | Tulis `--color-merek` di file yang sama dengan `@import "tailwindcss"`.
! `@theme` tidak bekerja di dalam selector | `@theme` harus berada di tingkat paling luar. | Ditaruh di dalam `@media` atau `.dark`. | Pakai variabel biasa di sana. Lihat materi warna dengan nama fungsi.
?? tw-theme-merek | tulis | Warna merek | 20 | css
Impor Tailwind, lalu tambahkan warna `kopi` bernilai `#6f4e37` dan jenis huruf `judul` bernilai `Georgia, serif`.
```page
<h2 class="font-judul text-2xl text-kopi">Kedai Sabrina</h2>
<p class="mt-2 bg-kopi p-3 text-white">Buka setiap hari</p>
```
```solve
@import "tailwindcss";

@theme {
  --color-kopi: #6f4e37;
  --font-judul: Georgia, serif;
}
```
% bg-kopi ==> --color-kopi: #6f4e37 :: Kelas bg-kopi tersedia
% font-judul ==> --font-judul: Georgia, serif :: Kelas font-judul tersedia
* Warna memakai awalan `--color-`, huruf memakai `--font-`.

## tw-theme-lanjut | Mengganti dan membatasi skala | initial, --spacing, inline, dan static. | 9 | theme,functions-and-directives
### Mengubah satu nilai bawaan
Tulis ulang dengan nama yang sama.
```demo
<div class="rounded-lg bg-white p-4 shadow-sm">rounded-lg sekarang 24px</div>
---
@theme { --radius-lg: 24px; }
```
### Mengubah dasar jarak
Semua angka jarak dikalikan `--spacing`. Ubah sekali, seluruh halaman ikut.
```demo
<div class="bg-teal-200 p-4">p-4 sekarang 4 × 6px = 24px</div>
---
@theme { --spacing: 6px; }
```
### Menghapus bawaan
```css
@theme {
  --color-*: initial;
  --color-white: #fff;
  --color-merek: #0f766e;
  --color-abu: #475569;
}
```
Sekarang hanya ada tiga warna. `bg-red-500` tidak lagi dibuat. Ini menjaga tim besar tetap memakai warna yang disepakati.
: --color-*: initial :: Menghapus semua warna bawaan.
: --breakpoint-2xl: initial :: Menghapus satu nilai saja.
: --*: initial :: Menghapus seluruh tema bawaan.
### Pilihan inline dan static
: @theme inline :: Kelas memakai nilainya langsung. Perlu saat nilainya menunjuk variabel lain, seperti `var(--utama)`.
: @theme static :: Semua variabel selalu ditulis ke hasil. Perlu kalau JavaScript membacanya.
Tanpa `static`, Tailwind hanya menulis variabel yang benar-benar dipakai.
### Dua fungsi pembantu
```css
.bilah {
  margin: --spacing(4);
  background: --alpha(var(--color-merek) / 30%);
}
```
`--spacing(4)` sama dengan jarak `p-4`. `--alpha()` memberi opasitas pada warna.
! Semua warna hilang setelah menambah satu warna | `--color-*: initial` ikut tertulis. | Disalin dari contoh yang mengganti seluruh palet. | Hapus baris itu kalau kamu hanya ingin menambah.
?? tw-theme-lanjut-palet | isi | Hanya warna sendiri | 25 | css
Hapus semua warna bawaan, lalu sisakan `putih` dan `daun`.
```page
<p class="bg-daun p-4 text-putih">Daun</p>
```
```start
@import "tailwindcss";

@theme {
  ___
  --color-putih: #ffffff;
  ___
}
```
```solve
@import "tailwindcss";

@theme {
  --color-*: initial;
  --color-putih: #ffffff;
  --color-daun: #166534;
}
```
~ --color-*: initial; :: Warna bawaan dihapus
% bg-daun ==> background-color: var(--color-daun) :: Kelas bg-daun tersedia
% text-putih ==> color: var(--color-putih) :: Kelas text-putih tersedia
* Tanda bintang mewakili semua nama di belakang `--color-`.

## tw-token | Warna dengan nama fungsi | Mode gelap tanpa menulis dark: di mana-mana. | 11 | theme,dark-mode,colors
Beri nama warna menurut **tugasnya**, bukan rupanya: `permukaan`, `tulisan`, `utama`. Lalu ubah nilainya sekali untuk mode gelap.
```live
<div id="hal" class="rounded-xl bg-latar p-4 text-tulisan">
  <div class="rounded-lg border border-garis bg-permukaan p-4">
    <h2 class="font-bold">Kopi susu</h2>
    <p class="text-redup">Gula aren asli</p>
    <button id="ganti" class="mt-3 rounded-lg bg-utama px-4 py-2 font-medium text-di-utama">Ganti tema</button>
  </div>
</div>
---
document.querySelector("#ganti").addEventListener("click", () => document.querySelector("#hal").classList.toggle("dark"));
---
@import "tailwindcss";

:root {
  --latar: #f1f5f9;  --permukaan: #ffffff;  --garis: #cbd5e1;
  --tulisan: #0f172a;  --redup: #475569;
  --utama: #0f766e;  --di-utama: #ffffff;
}
.dark {
  --latar: #020617;  --permukaan: #0f172a;  --garis: #334155;
  --tulisan: #f1f5f9;  --redup: #94a3b8;
  --utama: #5eead4;  --di-utama: #042f2e;
}
@theme inline {
  --color-latar: var(--latar);
  --color-permukaan: var(--permukaan);
  --color-garis: var(--garis);
  --color-tulisan: var(--tulisan);
  --color-redup: var(--redup);
  --color-utama: var(--utama);
  --color-di-utama: var(--di-utama);
}
```
HTML-nya tidak punya satu pun `dark:`. Menambah tema ketiga cukup menulis satu blok variabel lagi.
### Mengapa inline?
Tanpa `inline`, kelas memakai `var(--color-latar)` yang nilainya sudah dihitung di `<html>`. Kelas `dark` yang dipasang lebih dalam tidak akan berpengaruh. Dengan `inline`, kelas langsung memakai `var(--latar)`.
### Nama yang membantu
: latar, permukaan :: Halaman dan kartu di atasnya.
: tulisan, redup :: Tulisan utama dan pendukung.
: utama, di-utama :: Warna merek, dan tulisan di atasnya.
: bahaya, berhasil :: Untuk pesan gagal dan sukses.
Kebanyakan aplikasi cukup dengan 8 sampai 12 nama.
> Periksa kontras **dua kali**, untuk terang dan gelap. Pasangan `utama` dan `di-utama` harus terbaca di keduanya.
! Warna tidak berubah di dalam `.dark` | `@theme` ditulis tanpa `inline`. | Nilainya dihitung di tingkat teratas. | Ubah menjadi `@theme inline`.
?? tw-token-inline | perbaiki | Tema yang tidak berubah | 30 | css
Warna `permukaan` tetap putih di dalam `.dark`. Perbaiki `@theme`, lalu isi nilai gelapnya dengan `#0f172a`.
```page
<div class="dark"><p class="bg-permukaan p-4 text-white">Seharusnya gelap.</p></div>
```
```start
@import "tailwindcss";

:root { --permukaan: #ffffff; }
.dark { --permukaan: #ffffff; }

@theme {
  --color-permukaan: var(--permukaan);
}
```
```solve
@import "tailwindcss";

:root { --permukaan: #ffffff; }
.dark { --permukaan: #0f172a; }

@theme inline {
  --color-permukaan: var(--permukaan);
}
```
% bg-permukaan ==> background-color: var(--permukaan) :: Kelas memakai variabelnya langsung
% bg-permukaan ==> .dark { --permukaan: #0f172a :: Nilai gelapnya benar
* Tambahkan `inline` setelah `@theme`.

## tw-lapisan | Menulis CSS sendiri | base, components, dan @apply. | 10 | adding-custom-styles,functions-and-directives,styling-with-utility-classes
Kamu tetap boleh menulis CSS. Yang penting, taruh di **lapisan** yang tepat supaya kelas Tailwind bisa menimpanya.
```demo
<button class="tombol">Biasa</button>
<button class="tombol rounded-full bg-rose-700">Ditimpa kelas</button>
---
@layer components {
  .tombol {
    border-radius: var(--radius-lg);
    background-color: var(--color-teal-700);
    padding: --spacing(2) --spacing(4);
    color: var(--color-white);

    @variant hover { background-color: var(--color-teal-800); }
  }
}
```
### Urutan lapisan
1. `theme`: variabel dari `@theme`.
2. `base`: gaya bawaan elemen seperti `h1` dan `a`.
3. `components`: kelas gabungan seperti `.tombol`.
4. `utilities`: kelas Tailwind. Menang atas lapisan di atasnya.
> CSS yang **tidak** berada di lapisan mana pun menang atas semua kelas Tailwind. Ini penyebab paling sering kelas terlihat “tidak bekerja”.
### @apply
`@apply` menyalin isi kelas Tailwind ke dalam CSS-mu.
```demo
<a href="#" class="tautan">Baca cerita kami</a>
---
@layer components {
  .tautan { @apply text-teal-700 underline underline-offset-4 hover:text-teal-900; }
}
```
### Jangan memakai @apply untuk semuanya
```banding css
.kartu { @apply rounded-lg bg-white p-4 shadow-sm; }
.kartu-judul { @apply text-lg font-bold; }
.kartu-isi { @apply mt-2 text-slate-600; }
---
/* Tulis kelasnya di HTML, lalu ulang lewat komponen
   atau perulangan. @apply hanya untuk bagian kecil
   seperti .tombol di proyek HTML biasa. */
---
Kalau semua dipindah ke `@apply`, kamu kembali harus mencari nama kelas dan berpindah file. Hasil CSS-nya juga makin besar.
```
### Di Vue, Svelte, dan CSS Modules
File gaya di dalam komponen tidak mengenal temamu. Tambahkan `@reference` di baris pertama:
```css
@reference "../app.css";
h1 { @apply text-2xl font-bold; }
```
! Cannot apply unknown utility class `bg-merek` | File CSS itu tidak tahu tentang `@theme` milikmu. | `@apply` dipakai di file yang diproses terpisah. | Tambahkan `@reference "../app.css";`.
! Kelas Tailwind kalah dari CSS sendiri | Aturannya berada di luar lapisan. | Menulis `.kartu { ... }` tanpa `@layer`. | Bungkus dengan `@layer components`.
?? tw-lapisan-kartu | perbaiki | Kelas yang tidak bisa menimpa | 25 | css
Kelas `rounded-none` tidak bisa menghapus sudut kartu ini. Taruh `.kartu` di lapisan yang benar.
```page
<div class="kartu rounded-none">Seharusnya bersudut tajam.</div>
```
```start
@import "tailwindcss";

.kartu {
  border-radius: var(--radius-2xl);
  background-color: var(--color-teal-200);
  padding: --spacing(4);
}
```
```solve
@import "tailwindcss";

@layer components {
  .kartu {
    border-radius: var(--radius-2xl);
    background-color: var(--color-teal-200);
    padding: --spacing(4);
  }
}
```
% rounded-none ==> @layer components { .kartu { border-radius: var(--radius-2xl) :: Kartu berada di lapisan components
* Bungkus seluruh aturan `.kartu` dengan `@layer components { }`.

## tw-utility | Membuat kelas sendiri | @utility yang bekerja dengan hover dan md. | 10 | adding-custom-styles,functions-and-directives
Kelas di `@utility` bekerja seperti kelas bawaan, termasuk dengan awalan `hover:` dan `md:`.
```demo
<p class="pola-titik p-6">Latar bertitik</p>
<p class="p-6 hover:pola-titik">Tunjuk aku</p>
---
@utility pola-titik {
  background-image: radial-gradient(var(--color-teal-600) 1px, transparent 1px);
  background-size: 14px 14px;
}
```
Bandingkan dengan `.pola-titik` di CSS biasa: `hover:pola-titik` tidak akan dibuat.
### Kelas yang menerima angka
Tanda `*` di nama berarti bagian itu bebas. `--value()` mengambil nilainya.
```demo
<div class="kolom-min-32 gap-2">
  <div class="bg-teal-200 p-3">Kopi</div><div class="bg-teal-200 p-3">Teh</div><div class="bg-teal-200 p-3">Roti</div>
</div>
---
@utility kolom-min-* {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(--spacing(--value(integer)), 100%), 1fr));
}
```
Sekarang `kolom-min-32`, `kolom-min-48`, dan angka lain semuanya bisa dipakai.
: --value(integer) :: Bilangan bulat, misalnya `32`.
: --value(--tab-size-*) :: Nama dari `@theme`.
: --value([length]) :: Nilai dalam kurung siku, misalnya `[120px]`.
: --value("inherit", "initial") :: Hanya kata tertentu.
: --default(4) di dalam --value() :: Nilai kalau tidak ditulis. Ada sejak versi 4.3.
: --modifier(integer) :: Bagian setelah garis miring.
### Contoh lengkap
```css
@utility tinggi-baris-* {
  line-height: --value(number, [length]);
}
```
> Sebelum membuat kelas, cari dulu di dokumentasi. Banyak hal yang dulu butuh plugin sekarang sudah ada, misalnya `line-clamp-2`, `scrollbar-thin`, dan `text-shadow-md`.
! `hover:kelasku` tidak dibuat | Kelasnya ditulis sebagai CSS biasa. | Hanya `@utility` yang mendukung awalan. | Ganti `.kelasku { }` menjadi `@utility kelasku { }`.
! Invalid utility name | Ada titik atau huruf besar di namanya. | Menulis `@utility .kelasku`. | Tulis tanpa titik, dengan huruf kecil.
?? tw-utility-lekuk | isi | Kelas dengan angka | 30 | css
Buat kelas `sela-*` yang menerima bilangan bulat dan mengatur `letter-spacing` dalam piksel. Jadi `sela-3` menjadi `3px`.
```page
<p class="sela-3">Huruf yang renggang</p>
<p class="sela-8">Lebih renggang</p>
```
```start
@import "tailwindcss";

___ sela-* {
  letter-spacing: calc(___ * 1px);
}
```
```solve
@import "tailwindcss";

@utility sela-* {
  letter-spacing: calc(--value(integer) * 1px);
}
```
% sela-3 ==> letter-spacing: calc(3 * 1px) :: sela-3 menjadi 3px
% sela-8 ==> letter-spacing: calc(8 * 1px) :: sela-8 menjadi 8px
* Aturannya `@utility`, dan angkanya diambil dengan `--value(integer)`.

## tw-varian | Membuat awalan sendiri | @custom-variant dan @variant. | 7 | adding-custom-styles,functions-and-directives,hover-focus-and-other-states
Awalan yang sering kamu tulis panjang bisa diberi nama.
```demo
<div data-tema="kopi">
  <p class="rounded-lg bg-white p-4 tema-kopi:bg-amber-900 tema-kopi:text-amber-50">Tema kopi aktif</p>
</div>
<button class="mt-3 rounded-lg bg-white px-4 py-2 sorot:bg-teal-700 sorot:text-white">Tunjuk atau fokuskan</button>
---
@custom-variant tema-kopi (&:where([data-tema="kopi"] *));
@custom-variant sorot {
  &:hover, &:focus-visible { @slot; }
}
```
: & :: Elemen yang memakai kelasnya.
: @slot :: Tempat gaya ditaruh. Perlu kalau aturannya memakai blok `{ }`.
### Memakai varian di CSS
`@variant` membawa awalan Tailwind ke dalam CSS biasa.
```css
.kartu {
  background: var(--color-white);

  @variant dark { background: var(--color-slate-900); }
  @variant md { padding: --spacing(8); }
  @variant hover, focus-within { box-shadow: var(--shadow-lg); }
}
```
Koma berarti salah satu, sedangkan titik dua seperti `hover:focus` berarti keduanya. Bentuk gabungan ini ada sejak versi 4.3.
### Kapan perlu
- Tema lebih dari dua.
- Syarat yang berulang di banyak komponen.
Untuk sekali pakai, cukup `[&.aktif]:bg-teal-100`.
! Awalan buatan sendiri diabaikan | Kurungnya kurang, atau `@slot` lupa ditulis. | Bentuk singkat memakai `( )`, bentuk panjang memakai `{ }` dengan `@slot`. | Pilih salah satu bentuk dan tulis lengkap.
?? tw-varian-buka | tulis | Awalan untuk panel terbuka | 25 | css
Impor Tailwind, lalu buat awalan `terbuka` yang aktif kalau elemennya punya atribut `data-buka`. Pakai bentuk singkat dengan `&[data-buka]`.
```page
<p data-buka class="bg-white p-4 terbuka:bg-teal-200">Panel terbuka</p>
```
```solve
@import "tailwindcss";

@custom-variant terbuka (&[data-buka]);
```
% terbuka:flex ==> [data-buka] { display: flex :: terbuka: mengikuti atribut data-buka
* Bentuknya `@custom-variant nama (selector);`.

## tw-plugin | Plugin typography dan forms | Artikel rapi dengan kelas prose. | 8 | functions-and-directives,adding-custom-styles,preflight
Isi dari CMS atau Markdown tidak punya kelas. Plugin **typography** memberi satu kelas, `prose`, yang merapikan semuanya.
```demo
<article class="prose prose-headings:text-teal-800">
  <h2>Cara menyeduh</h2>
  <p>Gunakan air <strong>90 derajat</strong>, bukan air mendidih.</p>
  <ul><li>Kopi 15 gram</li><li>Air 225 mililiter</li></ul>
  <blockquote>Sabar adalah bumbu utama.</blockquote>
</article>
---
@import "tailwindcss";
@plugin "@tailwindcss/typography";
```
Plugin ini ikut di aplikasi, jadi contohnya bisa kamu ubah.
```bash
npm install -D @tailwindcss/typography
```
: prose :: Gaya lengkap untuk judul, daftar, kutipan, tabel, dan kode.
: prose-lg, prose-sm :: Ukuran lebih besar atau kecil.
: prose-slate :: Mengikuti abu-abu yang kamu pakai.
: dark:prose-invert :: Warna untuk mode gelap.
: prose-a:text-teal-700 :: Mengubah satu jenis elemen.
: not-prose :: Mengecualikan satu bagian, misalnya kartu produk di tengah artikel.
: max-w-none :: Menghapus batas lebar bawaan 65 karakter.
### Plugin forms
```bash
npm install -D @tailwindcss/forms
```
```css
@import "tailwindcss";
@plugin "@tailwindcss/forms";
```
Kolom isian, pilihan, dan kotak centang mendapat bentuk dasar yang seragam di semua browser, lalu kamu lanjutkan dengan kelas biasa.
### Komponen siap pakai
- **Headless UI** dan **Radix**: perilaku menu dan modal di React tanpa tampilan.
- **shadcn/ui**: komponen React bergaya Tailwind yang kodenya disalin ke proyekmu.
- **daisyUI**: kelas komponen seperti `btn` di atas Tailwind.
> HTML dari pengguna harus dibersihkan di server sebelum ditampilkan. `prose` hanya mengatur tampilan, bukan keamanan.
! `prose` tidak berpengaruh | Pluginnya belum dimuat di CSS. | Baru dipasang lewat npm. | Tambahkan `@plugin "@tailwindcss/typography";` setelah `@import`.
?? tw-plugin-artikel | tulis | Muat plugin artikel | 20 | css
Tulis file CSS yang mengimpor Tailwind lalu memuat plugin typography.
```page
<article class="prose"><h2>Cerita</h2><p>Kedai dibuka tahun 2019.</p><ul><li>Kopi</li><li>Teh</li></ul></article>
```
```solve
@import "tailwindcss";
@plugin "@tailwindcss/typography";
```
% prose ==> --tw-prose-body :: Kelas prose tersedia
* Plugin dimuat dengan `@plugin`, bukan `@import`.
