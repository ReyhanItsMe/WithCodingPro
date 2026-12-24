# Berkenalan
## tw-apa | Apa itu Tailwind CSS | Ratusan kelas kecil yang kamu rakit langsung di HTML. | 9 | styling-with-utility-classes,compatibility
**Tailwind CSS** adalah kumpulan kelas kecil siap pakai. Setiap kelas mengerjakan **satu hal**, misalnya memberi jarak atau warna. Kamu merakitnya langsung di HTML.
```demo
<div class="max-w-sm rounded-xl bg-white p-5 shadow-md">
  <h2 class="text-lg font-semibold">Kopi susu</h2>
  <p class="mt-1 text-slate-600">Gula aren asli, manisnya pas.</p>
  <button class="mt-4 rounded-lg bg-teal-700 px-4 py-2 font-medium text-white">Pesan</button>
</div>
```
Tekan **Coba ubah** di bawah contoh, lalu ganti `bg-teal-700` menjadi `bg-rose-700`. Hasilnya langsung berubah.
Kelas seperti ini disebut **utility class**. Dalam CSS biasa, kamu harus membuat nama kelas, membuka file lain, lalu menulis aturannya:
```css
.kartu { max-width: 24rem; border-radius: 0.75rem; background: white; padding: 1.25rem; }
.kartu-judul { font-size: 1.125rem; font-weight: 600; }
```
### Bedanya dengan Bootstrap
- **Bootstrap** memberi komponen jadi, seperti `btn` dan `card`. Cepat, tetapi hasilnya mirip satu sama lain.
- **Tailwind** memberi bahan baku. Kamu merakit komponennya, jadi tampilannya bebas.
### Bedanya dengan atribut style
```banding html
<button style="background: #0f766e; padding: 8px 16px">Pesan</button>
---
<button class="bg-teal-700 px-4 py-2 hover:bg-teal-800 md:px-6">Pesan</button>
---
`style` tidak bisa menulis hover, lebar layar, atau mode gelap. Nilai di Tailwind juga berasal dari skala yang seragam, bukan angka asal.
```
### Keuntungannya
- Kamu tidak perlu mencari nama kelas dan tidak berpindah-pindah file.
- Mengubah satu elemen tidak merusak halaman lain, karena kelasnya hanya menempel di elemen itu.
- File CSS tetap kecil. Hanya kelas yang kamu pakai yang dibuat.
### Kekurangannya
- HTML menjadi lebih panjang. Komponen dan perulangan membantu mengatasinya, dibahas di bab akhir.
- Kamu tetap harus paham CSS. `flex` di Tailwind bekerja sama seperti `display: flex`.
> Belum paham padding, flexbox, atau grid? Selesaikan kategori CSS dulu. Tailwind adalah cara menulis CSS, bukan penggantinya.
### Versi yang dipakai di sini
Materi ini memakai **Tailwind CSS 4.3**. Versi 4 membutuhkan Chrome 111, Safari 16.4, atau Firefox 128 ke atas. Kalau pengunjungmu masih memakai browser yang lebih tua, pakai versi 3.4.
! Tutorial menyuruh membuat `tailwind.config.js` | Tutorialnya untuk versi 3. | Cara pengaturan berubah di versi 4. | Di versi 4, pengaturan ditulis di CSS dengan `@theme`.
?? tw-apa-tombol | tulis | Tombol pertamamu | 15
Buat satu `<button>` bertuliskan `Pesan` dengan latar `bg-teal-700`, tulisan `text-white`, dan jarak `px-4` serta `py-2`.
```solve
<button class="bg-teal-700 px-4 py-2 text-white">Pesan</button>
```
@ button.bg-teal-700.text-white :: Warna latar dan tulisannya benar
@ button.px-4.py-2 :: Jaraknya benar
~ Pesan :: Bertuliskan Pesan
* Semua kelas ditulis dalam satu atribut `class`, dipisah spasi.

## tw-pasang | Memasang Tailwind | Lewat Vite, CLI, PostCSS, atau versi browser. | 11 | installation/using-vite,installation/tailwind-cli,installation/using-postcss,installation/play-cdn
Di aplikasi ini Tailwind sudah siap, jadi contoh bisa langsung dicoba. Untuk proyekmu sendiri di komputer, pilih salah satu cara di bawah.
### Dengan Vite (disarankan)
```bash
npm create vite@latest kedai -- --template vanilla
cd kedai
npm install tailwindcss @tailwindcss/vite
```
Buat `vite.config.js` di folder proyek:
```js
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({ plugins: [tailwindcss()] });
```
Lalu isi `src/style.css` dengan satu baris ini:
```css
@import "tailwindcss";
```
1. Pastikan `src/style.css` diimpor oleh `src/main.js`.
2. Jalankan `npm run dev`.
3. Tulis kelas Tailwind di HTML. Halaman langsung berubah.
### Tanpa bundler: Tailwind CLI
Cocok untuk HTML biasa, PHP, atau proyek yang tidak memakai Vite.
```bash
npm install tailwindcss @tailwindcss/cli
npx @tailwindcss/cli -i ./src/input.css -o ./public/output.css --watch
```
: -i ./src/input.css :: File milikmu yang berisi `@import "tailwindcss"`.
: -o ./public/output.css :: File hasil. Ini yang dipasang di HTML.
: --watch :: Terus berjalan dan menyusun ulang setiap kali kamu menyimpan file.
: --minify :: Mengecilkan hasil. Pakai saat akan diterbitkan.
```html
<link rel="stylesheet" href="output.css">
```
> Jangan mengubah `output.css` dengan tangan. File itu ditulis ulang setiap kali Tailwind berjalan.
### Dengan PostCSS
Untuk Next.js dan alat lain yang memakai PostCSS:
```bash
npm install tailwindcss @tailwindcss/postcss postcss
```
```js
// postcss.config.mjs
export default {
  plugins: { "@tailwindcss/postcss": {} },
};
```
### Mencoba tanpa memasang apa pun
```html
<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
  </head>
  <body>
    <h1 class="text-3xl font-bold">Halo</h1>
  </body>
</html>
```
Versi browser hanya untuk belajar. CSS-nya disusun di HP pengunjung setiap kali halaman dibuka, jadi lebih lambat.
### Bantuan di editor
Pasang ekstensi **Tailwind CSS IntelliSense** di VS Code. Ekstensi ini menampilkan daftar kelas saat kamu mengetik, dan CSS aslinya saat kelas ditunjuk.
! Semua tampil polos | CSS Tailwind tidak termuat. | `style.css` tidak diimpor, atau baris `@import` belum ada. | Impor `./style.css` di `main.js`, lalu cek isinya.
! It looks like you're trying to use `tailwindcss` directly as a PostCSS plugin | Paket PostCSS sudah dipisah di versi 4. | Pengaturan masih memakai nama `tailwindcss`. | Pasang `@tailwindcss/postcss` dan pakai nama itu di `postcss.config.mjs`.
! Unknown at rule @theme | Hanya peringatan dari editor. | Editor belum mengenal aturan milik Tailwind. | Pasang ekstensi Tailwind CSS IntelliSense.
?? tw-pasang-import | tulis | Baris yang wajib ada | 15 | css
Tulis satu baris di file CSS yang memuat Tailwind versi 4.
```page
<p class="rounded-lg bg-teal-700 p-4 text-white">Tailwind sudah termuat.</p>
```
```solve
@import "tailwindcss";
```
~ @import "tailwindcss"; :: Tailwind dimuat dengan @import
!~ @tailwind :: Tidak memakai cara versi 3
* Bentuknya `@import` diikuti nama paket dalam tanda kutip.

## tw-baca | Membaca nama kelas | Pola nama yang membuatmu tidak perlu menghafal. | 9 | styling-with-utility-classes,hover-focus-and-other-states,editor-setup
Nama kelas Tailwind punya pola. Begitu paham polanya, kamu bisa menebak kelas yang belum pernah kamu lihat.
```text
md:hover:bg-teal-700/80
│   │    │  │    │   └─ pengubah: opasitas 80%
│   │    │  │    └───── tingkat: 700
│   │    │  └────────── nilai: teal
│   │    └───────────── jenis: background
│   └────────────────── keadaan: saat ditunjuk
└────────────────────── syarat: layar 768px ke atas
```
### Tiga bagian utama
: Jenis :: Apa yang diatur: `bg`, `text`, `p`, `m`, `w`, `border`.
: Nilai :: Seberapa besar atau warna apa: `4`, `lg`, `teal-700`, `full`.
: Varian :: Kapan berlaku. Ditulis di depan dan diakhiri titik dua: `hover:`, `md:`, `dark:`.
Varian boleh ditumpuk. Semua syaratnya harus terpenuhi.
```demo 360,800
<button class="rounded-lg bg-slate-700 px-4 py-2 text-white hover:bg-slate-900 md:bg-teal-700 md:hover:bg-teal-900">Ubah lebar layarnya</button>
```
### Nama yang mirip CSS
- `flex`, `grid`, `block`, `hidden` untuk `display`.
- `items-center` untuk `align-items`, `justify-between` untuk `justify-content`.
- `font-bold` untuk `font-weight`, `uppercase` untuk `text-transform`.
### Tanda minus untuk nilai negatif
Minus ditulis di depan jenisnya: `-mt-4` berarti `margin-top: -16px`.
### Satu nama, dua arti
`text-lg` mengatur **ukuran**, sedangkan `text-red-700` mengatur **warna**. Tailwind membedakannya dari nilainya. Hal yang sama berlaku untuk `border-2` dan `border-red-700`.
> Lupa nama kelasnya? Buka dokumentasi Tailwind lalu cari properti CSS-nya, misalnya “letter-spacing”. Halamannya langsung menampilkan nama kelasnya.
! Kelas tidak berpengaruh sama sekali | Nama itu tidak dikenal. | Salah ketik, misalnya `bg-teal700` atau `text-bold`. | Tailwind tidak memberi pesan kesalahan. Pakai IntelliSense, atau lihat peringatan di bawah pratinjau aplikasi ini.
?? tw-baca-nama | perbaiki | Tiga nama yang salah | 20
Tiga kelas di bawah tidak dikenal Tailwind. Perbaiki supaya tulisannya tebal, latarnya teal 100, dan sudutnya membulat besar (`lg`).
```start
<p class="text-bold bg-teal100 round-lg p-4">Buka setiap hari</p>
```
```solve
<p class="font-bold bg-teal-100 rounded-lg p-4">Buka setiap hari</p>
```
@ p.font-bold :: Tulisan tebal
@ p.bg-teal-100 :: Latar teal 100
@ p.rounded-lg :: Sudut membulat
* Ketebalan memakai `font-`, bukan `text-`.
* Warna dan tingkatnya dipisah tanda hubung.

## tw-preflight | Mengapa judul terlihat biasa | Preflight menghapus gaya bawaan browser. | 8 | preflight,list-style-type
Tulis `<h1>` tanpa kelas di Tailwind, dan hasilnya terlihat seperti paragraf. Ini disengaja.
```demo
<h1>Ini h1 tanpa kelas</h1>
<h1 class="text-3xl font-bold">Ini h1 dengan kelas</h1>
<ul class="mt-3"><li>Daftar tanpa kelas</li></ul>
<ul class="mt-3 list-disc pl-5"><li>Daftar dengan titik</li></ul>
```
Gaya dasar ini bernama **Preflight**. Tujuannya membuat semua browser mulai dari titik yang sama.
### Yang diubah Preflight
: Margin dan padding :: Semuanya nol, termasuk pada judul dan paragraf.
: Judul :: Ukuran dan ketebalannya sama dengan tulisan biasa.
: Daftar :: Tanpa titik dan angka.
: Gambar dan video :: Menjadi `block`, dan tidak pernah lebih lebar dari wadahnya.
: Garis :: Tebalnya 0, tetapi jenisnya sudah `solid`. Karena itu `border` saja cukup.
: Ukuran kotak :: `box-sizing: border-box` untuk semua elemen.
### Tetap pakai elemen yang benar
Pilih `<h1>`, `<h2>`, dan `<ul>` karena **artinya**, bukan ukurannya. Pembaca layar dan mesin pencari membaca elemennya, sedangkan tampilannya kamu atur dengan kelas.
```html
<ul role="list" class="space-y-2">
  <li>Kopi</li>
</ul>
```
Tambahkan `role="list"` pada daftar yang tidak menampilkan titik. Tanpa itu, VoiceOver di iPhone bisa tidak menyebutnya sebagai daftar.
### Tombol memakai kursor biasa
Di versi 4, `<button>` memakai panah biasa, sama seperti bawaan browser. Tambahkan `cursor-pointer` kalau kamu ingin gambar tangan.
### Memberi gaya bawaan sendiri
```css
@import "tailwindcss";

@layer base {
  h1 { font-size: var(--text-3xl); font-weight: 700; }
  a { color: var(--color-teal-700); text-decoration: underline; }
}
```
Aturan di `@layer base` selalu kalah dari kelas Tailwind, jadi kamu tetap bisa menimpanya di HTML.
! Isi artikel dari CMS tampil polos semua | Preflight menghapus gaya `<h2>`, `<ul>`, dan `<p>`. | HTML-nya dibuat orang lain, jadi tidak punya kelas. | Pakai plugin typography dengan kelas `prose`. Dibahas di bab kustomisasi.
?? tw-preflight-judul | ganti | Kembalikan tampilan judul dan daftar | 20
Beri judul kelas `text-2xl` dan `font-bold`. Beri daftar `list-decimal` dan `pl-5`, supaya angkanya terlihat.
```start
<h2>Cara memesan</h2>
<ol>
  <li>Pilih menu</li>
  <li>Bayar</li>
</ol>
```
```solve
<h2 class="text-2xl font-bold">Cara memesan</h2>
<ol class="list-decimal pl-5">
  <li>Pilih menu</li>
  <li>Bayar</li>
</ol>
```
@ h2.text-2xl.font-bold :: Judul besar dan tebal
@ ol.list-decimal.pl-5 :: Angka daftar terlihat
* Padding kiri memberi tempat untuk angkanya.

## tw-nilai | Skala dan nilai sendiri | Angka 4 berarti 16px, dan kurung siku untuk nilai apa pun. | 10 | styling-with-utility-classes,adding-custom-styles,theme
Tailwind memakai **skala**, supaya jarak di seluruh halaman seragam. Untuk jarak dan ukuran, angkanya dikali `0.25rem`, yaitu 4px.
```demo
<div class="space-y-2 text-sm text-white">
  <div class="w-16 rounded bg-teal-700 p-1">w-16</div>
  <div class="w-32 rounded bg-teal-700 p-1">w-32 = 128px</div>
  <div class="w-64 rounded bg-teal-700 p-1">w-64 = 256px</div>
</div>
```
: 1 :: 4px
: 2 :: 8px
: 4 :: 16px
: 6 :: 24px
: 0.5 :: 2px. Kelipatan 0.25 semuanya boleh.
: px :: Tepat 1px, misalnya `h-px`.
: full :: 100% dari wadah.
: 1/2, 2/3 :: Pecahan dari wadah, misalnya `w-1/2`.
Hasilnya memakai `rem`, bukan `px`. Kalau pengguna memperbesar huruf di pengaturan HP, jaraknya ikut membesar.
### Nilai sekali pakai dengan kurung siku
Ada kalanya desain meminta angka yang tidak ada di skala. Tulis di dalam `[ ]`.
```demo
<div class="w-[137px] rounded-[18px] bg-[#7c3aed] p-3 text-[13px] text-white">w-[137px]</div>
<div class="mt-3 grid grid-cols-[80px_1fr] gap-2">
  <div class="bg-violet-200 p-2">80px</div>
  <div class="bg-violet-200 p-2">sisanya</div>
</div>
```
Spasi tidak boleh ada di nama kelas. Ganti dengan **garis bawah**: `grid-cols-[80px_1fr]` menjadi `80px 1fr`.
### Memakai variabel CSS
Kurung biasa adalah singkatan untuk `var()`.
```demo
<div style="--warna: #b45309; --lebar: 60%">
  <div class="w-(--lebar) rounded bg-(--warna) p-3 text-white">bg-(--warna)</div>
</div>
```
Berguna saat nilainya baru diketahui waktu halaman berjalan, misalnya persen kemajuan dari JavaScript.
### Properti yang belum punya kelas
```html
<p class="[text-emphasis:dot]">Tulis properti dan nilainya langsung.</p>
```
### Memaksa menang dengan tanda seru
`bg-red-700!` menambahkan `!important`. Pakai hanya untuk menimpa CSS milik pihak lain.
> Kurung siku yang sama muncul tiga kali? Jadikan variabel di `@theme`, supaya cukup diubah di satu tempat.
! Kelas dengan kurung siku diabaikan | Ada spasi di dalamnya. | Menulis `grid-cols-[80px 1fr]`. | Ganti spasi dengan `_`.
?? tw-nilai-kurung | isi | Nilai di luar skala | 20
Buat lebar kolom pertama tepat `90px` dan sisanya `1fr`, lalu beri jarak 12px di antaranya dengan angka dari skala.
```start
<div class="grid ___ ___">
  <span>Jam buka</span>
  <span>07.00 sampai 21.00</span>
</div>
```
```solve
<div class="grid grid-cols-[90px_1fr] gap-3">
  <span>Jam buka</span>
  <span>07.00 sampai 21.00</span>
</div>
```
@ div.grid-cols-\[90px_1fr\] :: Kolomnya 90px dan sisanya
@ div.gap-3 :: Jaraknya 12px
* 12px dibagi 4px sama dengan 3.
* Spasi di dalam kurung siku diganti garis bawah.

## tw-deteksi | Bagaimana Tailwind menemukan kelas | File dibaca sebagai teks biasa. | 9 | detecting-classes-in-source-files
Tailwind punya puluhan ribu kemungkinan kelas, tetapi file CSS-mu tetap kecil. Rahasianya: Tailwind **membaca filemu** lalu hanya membuat kelas yang ditemukan.
1. Tailwind membuka semua file di proyek sebagai teks biasa.
2. Setiap kata yang mungkin nama kelas dicoba.
3. Kata yang cocok dibuatkan CSS. Kata lain dibuang.
Tailwind **tidak menjalankan** kodemu. Karena itu nama kelas harus tertulis utuh.
### Jangan merangkai nama kelas
```banding js
const kelas = `bg-${warna}-600`;
---
const KELAS = { merah: "bg-red-600", hijau: "bg-green-600" };
const kelas = KELAS[warna];
---
Tulisan `bg-${warna}-600` bukan nama kelas, jadi CSS-nya tidak pernah dibuat. Nama yang tertulis utuh di objek akan ditemukan.
```
Aturan yang sama berlaku di PHP, Blade, dan bahasa lain:
```php
<?php // Benar: kedua nama tertulis utuh. ?>
<p class="<?= $habis ? 'text-red-700' : 'text-green-700' ?>">Stok</p>
```
Kalau nilainya benar-benar bebas, misalnya persen dari server, pakai variabel CSS:
```demo
<div class="h-3 rounded-full bg-slate-300">
  <div class="h-3 w-(--persen) rounded-full bg-teal-700" style="--persen: 72%"></div>
</div>
```
### File yang dilewati
- Isi `.gitignore` dan `node_modules`.
- File CSS, gambar, video, dan file kunci paket.
### Menambah atau mengurangi yang dibaca
```css
@import "tailwindcss";
@source "../node_modules/@toko/komponen";
@source not "../src/lama";
@source inline("bg-red-600 bg-green-600");
```
: @source "..." :: Ikut membaca folder yang biasanya dilewati. Alamatnya dihitung dari file CSS ini.
: @source not "..." :: Melewati folder tertentu.
: @source inline("...") :: Selalu membuat kelas ini, meskipun tidak tertulis di mana pun. Cocok untuk kelas yang datang dari database.
! Kelas bekerja di komputer, hilang setelah diterbitkan | Nama kelasnya datang dari database atau dirangkai. | Tailwind tidak menemukannya saat dibangun. | Tulis nama utuhnya di kode, atau daftarkan dengan `@source inline()`.
?? tw-deteksi-peta | perbaiki | Kelas dari nama status | 25 | javascript
Fungsi ini merangkai nama kelas. Ganti dengan objek berisi nama yang utuh: `lunas` menjadi `text-green-700` dan `batal` menjadi `text-red-700`.
```start
function kelasStatus(status) {
  const warna = status === "lunas" ? "green" : "red";
  return `text-${warna}-700`;
}
```
```solve
const WARNA = { lunas: "text-green-700", batal: "text-red-700" };
function kelasStatus(status) {
  return WARNA[status];
}
```
= kelasStatus("lunas") ==> "text-green-700"
= kelasStatus("batal") ==> "text-red-700"
~ text-green-700 :: Nama text-green-700 tertulis utuh
~ text-red-700 :: Nama text-red-700 tertulis utuh
* Buat objek dengan kunci `lunas` dan `batal`.
