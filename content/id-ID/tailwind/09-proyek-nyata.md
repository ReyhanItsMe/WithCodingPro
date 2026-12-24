# Tailwind di proyek sungguhan
## tw-berulang | Mengatasi kelas yang berulang | Perulangan, komponen, lalu baru CSS. | 8 | styling-with-utility-classes,editor-setup
Kelas yang panjang bukan masalah kalau hanya ditulis **sekali**. Pilih cara dari yang paling sederhana.
### 1. Perulangan
Kebanyakan pengulangan di browser hanya ditulis satu kali di kode.
```live
<ul id="daftar" class="divide-y divide-slate-200 rounded-lg bg-white px-4"></ul>
---
const menu = [["Kopi", 18000], ["Teh", 10000], ["Roti", 15000]];
for (const [nama, harga] of menu) {
  const li = document.createElement("li");
  li.className = "flex justify-between py-3";
  li.append(nama, ` Rp${harga.toLocaleString("id-ID")}`);
  document.querySelector("#daftar").append(li);
}
```
### 2. Ubah beberapa baris sekaligus
Di VS Code, `Ctrl+D` memilih tulisan yang sama berikutnya. Kamu bisa mengubah tiga menu sekaligus tanpa membuat apa pun.
### 3. Komponen
Dipakai di beberapa halaman? Buat komponen di React, Blade, atau bahasa template lain. Struktur, kelas, dan perilakunya ikut tersimpan bersama.
### 4. Kelas CSS dengan @layer components
Hanya untuk bagian kecil dan sering dipakai seperti `.tombol`, terutama di proyek tanpa komponen.
### Urutan kelas yang rapi
Pasang plugin Prettier resmi. Kelas diurutkan otomatis setiap kali disimpan.
```bash
npm install -D prettier prettier-plugin-tailwindcss
```
```json
{
  "plugins": ["prettier-plugin-tailwindcss"],
  "tailwindStylesheet": "./src/app.css"
}
```
`tailwindStylesheet` menunjuk file CSS-mu, supaya kelas dari `@theme` ikut dikenali.
> Jangan membuat komponen terlalu cepat. Tunggu sampai bagian yang sama benar-benar muncul tiga kali.
! Kelas berubah urutan setelah disimpan | Prettier mengurutkannya. | Itu memang tugasnya. | Biarkan. Urutan di atribut `class` tidak mengubah hasil.
?? tw-berulang-daftar | isi | Kelas sekali untuk semua baris | 25 | javascript
Buat fungsi yang mengembalikan HTML untuk semua menu. Setiap `<li>` memakai kelas `py-3`, dan kelasnya hanya ditulis sekali.
```start
function daftar(menu) {
  return menu.___((nama) => `<li class="___">${nama}</li>`).___("");
}
```
```solve
function daftar(menu) {
  return menu.map((nama) => `<li class="py-3">${nama}</li>`).join("");
}
```
= daftar(["Kopi", "Teh"]) ==> "<li class=\"py-3\">Kopi</li><li class=\"py-3\">Teh</li>"
= daftar([]) ==> ""
* `map` membuat baris baru dari setiap nama.
* `join("")` menggabungkannya tanpa koma.

## tw-konflik | Dua kelas yang bertabrakan | Siapa yang menang, dan cara mengaturnya. | 8 | styling-with-utility-classes,adding-custom-styles
```demo
<p class="bg-red-200 bg-teal-200 p-3">bg-red-200 bg-teal-200</p>
<p class="mt-2 bg-teal-200 bg-red-200 p-3">bg-teal-200 bg-red-200</p>
```
Urutannya dibalik, tetapi warnanya **sama**. Yang menentukan adalah urutan di file CSS buatan Tailwind, bukan urutan di atribut `class`.
```banding html
<div class="p-2 p-6">Kartu</div>
---
<div class="p-6">Kartu</div>
---
Jangan mengandalkan tebakan. Dua kelas untuk properti yang sama berarti salah satunya harus dihapus.
```
### Yang tidak bertabrakan
: p-4 pt-8 :: Aman. Kelas yang lebih sempit selalu ditulis setelah yang umum.
: p-4 md:p-8 :: Aman. Kelas berawalan selalu ditulis setelah kelas biasa.
: bg-white hover:bg-slate-100 :: Aman, karena syaratnya berbeda.
### Pilih salah satu dengan kode
```run
const aktif = true;
const kelas = `px-3 py-2 ${aktif ? "bg-teal-700 text-white" : "bg-white text-slate-900"}`;
console.log(kelas);
```
### Komponen yang boleh ditimpa
Komponen dengan `p-4` yang menerima kelas tambahan `p-8` akan bertabrakan. Paket **tailwind-merge** membuang kelas yang kalah:
```js
import { twMerge } from "tailwind-merge";

twMerge("p-4 bg-white", "p-8"); // "bg-white p-8"
```
### Memaksa menang
`p-8!` menambahkan `!important`. Pakai hanya untuk melawan CSS pihak lain.
Kalau CSS lama di proyekmu sangat kuat, seluruh Tailwind bisa dibuat menang dengan `@import "tailwindcss" important;`.
! Kelas terakhir tidak menang | Menduga urutan di HTML menentukan hasil. | CSS melihat urutan aturan, bukan urutan nama kelas. | Tulis satu kelas saja untuk setiap properti.
?? tw-konflik-pilih | perbaiki | Pilih, jangan menumpuk | 25 | javascript
Saat aktif, tombol ini punya dua warna latar sekaligus. Perbaiki supaya hanya satu `bg-` yang muncul.
```start
function kelasTab(aktif) {
  return "px-3 bg-white" + (aktif ? " bg-teal-700" : "");
}
```
```solve
function kelasTab(aktif) {
  return "px-3 " + (aktif ? "bg-teal-700" : "bg-white");
}
```
= kelasTab(true) ==> "px-3 bg-teal-700"
= kelasTab(false) ==> "px-3 bg-white"
* Keluarkan `bg-white` dari bagian yang selalu ada.

## tw-react | Tailwind di React | className, props, dan nama kelas yang utuh. | 10 | installation/using-vite,detecting-classes-in-source-files,styling-with-utility-classes
Di JSX, atributnya `className`. Selebihnya sama.
```react
const menu = [
  { id: 1, nama: "Kopi susu", harga: 18000, status: "ada" },
  { id: 2, nama: "Teh melati", harga: 10000, status: "habis" },
];
const WARNA = {
  ada: "bg-green-100 text-green-900",
  habis: "bg-rose-100 text-rose-900",
};

function Kartu({ nama, harga, status }) {
  return (
    <li className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm">
      <div>
        <p className="font-semibold">{nama}</p>
        <p className="text-slate-600 tabular-nums">Rp{harga.toLocaleString("id-ID")}</p>
      </div>
      <span className={`rounded-full px-2.5 py-0.5 text-sm font-medium ${WARNA[status]}`}>{status}</span>
    </li>
  );
}

export default function App() {
  return <ul className="space-y-3">{menu.map((m) => <Kartu key={m.id} {...m} />)}</ul>;
}
```
Contoh ini berjalan langsung. Ganti `bg-green-100` di **Coba ubah**.
### Memasang
```bash
npm create vite@latest kedai -- --template react
cd kedai
npm install tailwindcss @tailwindcss/vite
```
```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({ plugins: [react(), tailwindcss()] });
```
Isi `src/index.css` dengan `@import "tailwindcss";`, lalu pastikan `src/main.jsx` mengimpornya.
### Props menjadi kelas
```banding jsx
<span className={`bg-${warna}-100`}>Stok</span>
---
const WARNA = { hijau: "bg-green-100", merah: "bg-rose-100" };
<span className={WARNA[warna]}>Stok</span>
---
Tailwind membaca kode sebagai teks. Nama yang dirangkai tidak pernah ditemukan, jadi CSS-nya tidak dibuat.
```
### Angka yang benar-benar bebas
```react
import { useState } from "react";

export default function App() {
  const [persen, setPersen] = useState(40);
  return (
    <div>
      <div className="h-4 overflow-hidden rounded-full bg-slate-300">
        <div className="h-full w-(--persen) bg-teal-700 transition-[width]" style={{ "--persen": `${persen}%` }} />
      </div>
      <button className="mt-3 rounded-lg bg-teal-700 px-4 py-2 text-white" onClick={() => setPersen((p) => (p + 20) % 120)}>
        {persen}%
      </button>
    </div>
  );
}
```
! `class` tidak bekerja di JSX | JSX memakai nama properti JavaScript. | Menyalin HTML dari dokumentasi Tailwind. | Ganti `class` menjadi `className`.
?? tw-react-status | perbaiki | Warna dari props | 30 | jsx
Komponen ini merangkai nama kelas. Pakai objek dengan nama utuh: `lunas` menjadi `bg-green-100` dan `batal` menjadi `bg-rose-100`.
```page
<div id="root"></div>
```
```start
function Label({ status }) {
  const warna = status === "lunas" ? "green" : "rose";
  return <span className={`bg-${warna}-100`}>{status}</span>;
}

export default function App() {
  return <><Label status="lunas" /> <Label status="batal" /></>;
}
```
```solve
const WARNA = { lunas: "bg-green-100", batal: "bg-rose-100" };

function Label({ status }) {
  return <span className={WARNA[status]}>{status}</span>;
}

export default function App() {
  return <><Label status="lunas" /> <Label status="batal" /></>;
}
```
= document.querySelectorAll("span")[0].className ==> "bg-green-100"
= document.querySelectorAll("span")[1].className ==> "bg-rose-100"
~ "bg-green-100" :: Nama bg-green-100 tertulis utuh
~ "bg-rose-100" :: Nama bg-rose-100 tertulis utuh
* Buat objek `WARNA` di luar komponen.

## tw-varian-komponen | Komponen dengan pilihan | clsx, tailwind-merge, dan CVA. | 10 | styling-with-utility-classes,detecting-classes-in-source-files
Tombol biasanya punya beberapa jenis dan ukuran. Simpan pilihannya di objek.
```react
const JENIS = {
  utama: "bg-teal-700 text-white hover:bg-teal-800",
  garis: "border border-slate-300 bg-white hover:bg-slate-100",
};
const UKURAN = { sedang: "min-h-11 px-4", kecil: "min-h-9 px-3 text-sm" };

function Tombol({ jenis = "utama", ukuran = "sedang", className = "", ...sisa }) {
  return <button type="button" className={`inline-flex items-center rounded-lg font-medium ${JENIS[jenis]} ${UKURAN[ukuran]} ${className}`} {...sisa} />;
}

export default function App() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Tombol>Pesan</Tombol>
      <Tombol jenis="garis">Batal</Tombol>
      <Tombol jenis="garis" ukuran="kecil">Ubah</Tombol>
    </div>
  );
}
```
Untuk proyek kecil, ini sudah cukup. Tidak perlu paket tambahan.
### clsx: menggabungkan dengan syarat
```js
import { clsx } from "clsx";

clsx("px-3", aktif && "bg-teal-700", { "opacity-50": mati });
```
Nilai `false`, `null`, dan `undefined` dibuang, jadi tidak ada tulisan “false” di dalam `class`.
### cn: pola yang sering kamu temui
```js
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...kelas) => twMerge(clsx(kelas));
```
: clsx :: Menggabungkan dan membuang yang kosong.
: twMerge :: Menghapus kelas yang bertabrakan, yang terakhir menang.
`tailwind-merge` versi 3 untuk Tailwind 4, versi 2 untuk Tailwind 3.
### CVA: banyak pilihan
```js
import { cva } from "class-variance-authority";

const tombol = cva("inline-flex items-center rounded-lg font-medium", {
  variants: {
    jenis: { utama: "bg-teal-700 text-white", garis: "border border-slate-300 bg-white" },
    ukuran: { sedang: "min-h-11 px-4", kecil: "min-h-9 px-3 text-sm" },
  },
  defaultVariants: { jenis: "utama", ukuran: "sedang" },
});

tombol({ jenis: "garis" });
```
CVA berguna kalau ada tiga pilihan atau lebih, atau kalau kamu ingin tipe props-nya dibuat otomatis di TypeScript.
> Batasi pilihan. Komponen dengan 15 props tampilan lebih sulit dipakai daripada menulis kelasnya langsung.
! `className` dari luar tidak menang | Bertabrakan dengan kelas di dalam komponen. | Digabung sebagai teks biasa. | Bungkus dengan `twMerge`.
?? tw-varian-komponen-gabung | tulis | Fungsi penggabung sederhana | 30 | javascript
Tulis fungsi `gabung(...kelas)` yang membuang nilai kosong (`false`, `null`, `undefined`, `""`) lalu menggabungkan sisanya dengan spasi.
```solve
function gabung(...kelas) {
  return kelas.filter(Boolean).join(" ");
}
```
= gabung("px-3", false, "bg-white") ==> "px-3 bg-white"
= gabung("px-3", null, undefined, "") ==> "px-3"
= gabung() ==> ""
* `filter(Boolean)` membuang semua nilai kosong.

## tw-server | PHP, Laravel, dan HTML biasa | Tailwind tanpa framework JavaScript. | 8 | installation/framework-guides/laravel/vite,installation/tailwind-cli,detecting-classes-in-source-files
Tailwind tidak peduli bahasa apa yang membuat HTML-nya. Ia hanya membaca file.
### PHP biasa dengan CLI
```text
kedai/
├─ public/
│  ├─ index.php
│  └─ gaya.css        ← hasil, jangan diubah
├─ views/
└─ src/
   └─ input.css       ← @import "tailwindcss"
```
```bash
npx @tailwindcss/cli -i ./src/input.css -o ./public/gaya.css --watch
```
```php
<?php foreach ($menu as $m): ?>
  <li class="flex justify-between py-3 <?= $m['habis'] ? 'text-slate-400 line-through' : '' ?>">
    <?= htmlspecialchars($m['nama']) ?>
  </li>
<?php endforeach ?>
```
### Laravel
Proyek Laravel baru sudah memasang Tailwind lewat Vite. File utamanya `resources/css/app.css`.
```bash
npm install
npm run dev
```
```html
<head>
  @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
```
Direktif `@class` di Blade memilih kelas dengan syarat:
```php
<span @class([
    'rounded-full px-2 py-1 text-sm',
    'bg-green-100 text-green-900' => $lunas,
    'bg-rose-100 text-rose-900' => ! $lunas,
])>Status</span>
```
### Komponen Blade
```php
{{-- resources/views/components/tombol.blade.php --}}
<button {{ $attributes->merge(['class' => 'rounded-lg bg-teal-700 px-4 py-2 text-white']) }}>
  {{ $slot }}
</button>
```
Pakai dengan `<x-tombol>Pesan</x-tombol>`. Kelasnya cukup ditulis satu kali.
> Folder `vendor` diabaikan lewat `.gitignore`. Kalau paket PHP membawa tampilan Tailwind, daftarkan dengan `@source "../../vendor/nama/paket";`.
! Kelas baru di file PHP tidak muncul | CLI tidak sedang berjalan, atau `gaya.css` lama masih disimpan browser. | `--watch` tertutup. | Jalankan lagi perintahnya, lalu muat ulang dengan `Ctrl+Shift+R`.
?? tw-server-status | tulis | Perintah untuk menerbitkan | 20 | bash
Tulis perintah Tailwind CLI yang membaca `./src/input.css`, menulis ke `./public/gaya.css`, dan mengecilkan hasilnya.
```solve
npx @tailwindcss/cli -i ./src/input.css -o ./public/gaya.css --minify
```
~ npx @tailwindcss/cli :: Menjalankan Tailwind CLI
~ -i ./src/input.css :: Membaca file masukan
~ -o ./public/gaya.css :: Menulis file hasil
~ --minify :: Hasilnya dikecilkan
* Masukan memakai `-i`, hasil memakai `-o`.

## tw-akses | Bisa dipakai semua orang | Fokus, kontras, ukuran sentuh, dan gerakan. | 8 | hover-focus-and-other-states,outline-style,display,forced-color-adjust
Tailwind tidak membuat halaman otomatis mudah diakses, tetapi semua alatnya tersedia.
### Daftar periksa
1. **Fokus terlihat.** Tekan Tab dari atas ke bawah. Kamu selalu tahu sedang di mana.
2. **Kontras cukup.** Tulisan biasa minimal 4,5 banding 1. Di latar putih, pakai tingkat 600 ke atas.
3. **Daerah sentuh cukup.** Minimal `size-11` untuk tombol ikon.
4. **Bukan hanya warna.** Tambahkan tulisan atau ikon.
5. **Gerakan bisa dikurangi.** Pakai `motion-reduce:` atau `motion-safe:`.
6. **Tulisan bisa dibesarkan.** Jangan mematok tinggi kotak yang berisi tulisan.
```demo
<button class="inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-4 ring-1 ring-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">
  <span class="size-2.5 rounded-full bg-rose-700" aria-hidden="true"></span> Toko tutup
</button>
```
Titik merahnya hanya hiasan. Tulisan “Toko tutup” yang memberi arti.
### Kesalahan yang sering
```banding html
<div class="cursor-pointer rounded bg-teal-700 p-3 text-white" onclick="pesan()">Pesan</div>
---
<button type="button" class="rounded bg-teal-700 p-3 text-white" onclick="pesan()">Pesan</button>
---
`<div>` tidak bisa difokus dan tidak menanggapi Enter. Kelas apa pun tidak memperbaikinya.
```
```banding html
<div class="h-12 overflow-hidden">Tulisan yang bisa membesar</div>
---
<div class="min-h-12">Tulisan yang bisa membesar</div>
---
`h-12` memotong tulisan saat pengguna memperbesar huruf. `min-h-12` ikut membesar.
```
### Mode kontras tinggi
Di mode kontras tinggi Windows, warna latar dan bayangan diganti. Keadaan yang hanya ditandai latar menjadi tidak terlihat. Tambahkan garis: `border border-transparent forced-colors:border-[Highlight]`.
> Uji dengan TalkBack di Android atau VoiceOver di iPhone. Lima menit mencoba lebih berguna daripada menebak.
! Tanda fokus tidak terlihat | `outline-none` atau `outline-hidden` dipakai tanpa pengganti. | Disalin dari contoh lama. | Hapus kelas itu, atau tambahkan `focus-visible:outline-2`.
?? tw-akses-tombol | perbaiki | Tombol palsu | 25
Ubah elemen ini menjadi `<button type="button">`, hapus `outline-none`, beri tinggi minimal 44px dan garis luar 2px saat fokus keyboard.
```start
<div class="cursor-pointer outline-none bg-teal-700 px-4 text-white">Bayar</div>
```
```solve
<button type="button" class="min-h-11 bg-teal-700 px-4 text-white focus-visible:outline-2">Bayar</button>
```
@ button[type="button"] = Bayar :: Memakai tombol sungguhan
@0 .outline-none :: Tanda fokus tidak dihapus
@ button.min-h-11.focus-visible\:outline-2 :: Ukuran dan tanda fokusnya benar
* Tidak perlu lagi `cursor-pointer` untuk menandai bahwa itu tombol.

## tw-terbit | Menerbitkan dan ukuran file | Hasil kecil, browser yang didukung, dan cara memeriksa. | 7 | compatibility,installation/using-vite,installation/tailwind-cli
```bash
npm run build
```
Vite menyusun CSS yang hanya berisi kelas yang dipakai, lalu mengecilkannya. Kebanyakan situs menghasilkan CSS puluhan kilobyte sebelum dikompresi.
### Sebelum terbit
- Jangan memakai versi browser dari CDN (`@tailwindcss/browser`).
- Buka hasilnya dengan `npm run preview`, bukan hanya mode pengembangan. Kelas yang dirangkai baru ketahuan hilang di sini.
- Uji di HP sungguhan, dalam mode terang dan gelap.
### Browser yang didukung
: Chrome 111, Edge 111 :: Maret 2023.
: Safari 16.4 :: Maret 2023.
: Firefox 128 :: Juli 2024.
Tailwind 4 memakai fitur CSS baru seperti `@layer`, `@property`, dan `color-mix()`. Di browser yang lebih tua, tampilannya bisa rusak. Kalau pengunjungmu masih banyak memakai HP lama, pakai versi 3.4.
### Alat yang tidak perlu lagi
- **Autoprefixer**: sudah ditangani Tailwind.
- **postcss-import**: `@import` file CSS lain sudah didukung.
- **Sass dan Less**: tidak dirancang untuk dipakai bersama Tailwind 4. Nesting dan variabel sudah ada di CSS.
> Proyek besar tidak membuat CSS terus membesar. Halaman ke-50 kebanyakan memakai kelas yang sudah ada.
! Kelas hilang hanya di hasil build | Nama kelasnya dirangkai atau datang dari luar. | Di mode pengembangan, kelas itu kebetulan pernah dibuat. | Tulis nama utuh, atau pakai `@source inline()`.
?? tw-terbit-inline | isi | Kelas dari database | 25 | css
Warna kategori disimpan di database, jadi tidak tertulis di kode. Pastikan `bg-rose-200` dan `bg-sky-200` selalu dibuat.
```page
<p class="bg-rose-200 p-3">Rose</p>
<p class="bg-sky-200 p-3">Sky</p>
```
```start
@import "tailwindcss";
@source ___("___");
```
```solve
@import "tailwindcss";
@source inline("bg-rose-200 bg-sky-200");
```
~ @source inline( :: Memakai @source inline
~ bg-rose-200 :: bg-rose-200 terdaftar
~ bg-sky-200 :: bg-sky-200 terdaftar
* Nama kelas dipisah spasi di dalam tanda kutip.

## tw-versi | Dari versi 3 ke versi 4 | Yang berubah dan alat pemindah otomatis. | 9 | upgrade-guide,compatibility
Banyak tutorial masih memakai versi 3. Kenali tandanya supaya tidak bingung.
```banding css
@tailwind base;
@tailwind components;
@tailwind utilities;
---
@import "tailwindcss";
---
Tiga baris versi 3 menjadi satu `@import` di versi 4.
```
### Nama yang bergeser
: shadow-sm menjadi shadow-xs :: Dan `shadow` menjadi `shadow-sm`.
: rounded-sm menjadi rounded-xs :: Dan `rounded` menjadi `rounded-sm`.
: blur-sm menjadi blur-xs :: Dan `blur` menjadi `blur-sm`.
: outline-none menjadi outline-hidden :: `outline-none` sekarang benar-benar menghapus garis.
: ring menjadi ring-3 :: `ring` sekarang 1px.
: bg-opacity-50 menjadi bg-black/50 :: Begitu juga `text-opacity-*`.
: flex-shrink-0 menjadi shrink-0 :: Begitu juga `flex-grow`.
: bg-gradient-to-r menjadi bg-linear-to-r :: Nama lama masih dikenali.
### Perilaku yang berubah
- `border` tanpa warna mengikuti warna tulisan, bukan abu-abu.
- `hover:` hanya aktif di perangkat yang punya kursor.
- Tombol memakai kursor biasa.
- Varian dibaca dari kiri ke kanan. `first:*:pt-0` di versi 3 menjadi `*:first:pt-0`.
- Variabel memakai kurung biasa: `bg-[--merek]` menjadi `bg-(--merek)`.
### Pengaturan pindah ke CSS
```js
// tailwind.config.js (versi 3)
module.exports = {
  content: ["./src/**/*.html"],
  theme: { extend: { colors: { merek: "#0f766e" } } },
};
```
```css
/* app.css (versi 4) */
@import "tailwindcss";

@theme {
  --color-merek: #0f766e;
}
```
Daftar `content` tidak diperlukan lagi, karena file dicari otomatis.
### Pindah dengan alat resmi
1. Simpan pekerjaanmu di Git, lalu buat cabang baru.
2. Pastikan memakai Node.js 20 ke atas.
3. Jalankan alatnya.
```bash
npx @tailwindcss/upgrade
```
Alat ini mengubah paket, pengaturan, dan nama kelas. Periksa perubahannya, lalu lihat setiap halaman di browser.
! Cannot apply unknown utility class `shadow-merek` | Pengaturan lama tidak terbaca. | `tailwind.config.js` tidak dimuat otomatis di versi 4. | Pindahkan ke `@theme`, atau muat sementara dengan `@config "../tailwind.config.js";`.
?? tw-versi-baru | ganti | Perbarui kelas lama | 30
Ganti kelas versi 3 dengan padanannya di versi 4, supaya tampilannya tetap sama.
```start
<div class="bg-black bg-opacity-50 shadow">
  <img class="flex-shrink-0 rounded" src="kopi.jpg" alt="Kopi">
  <input aria-label="Cari" class="outline-none ring">
</div>
```
```solve
<div class="bg-black/50 shadow-sm">
  <img class="shrink-0 rounded-sm" src="kopi.jpg" alt="Kopi">
  <input aria-label="Cari" class="outline-hidden ring-3">
</div>
```
@ div.bg-black\/50.shadow-sm :: Opasitas dan bayangannya diperbarui
@ img.shrink-0.rounded-sm :: Flex dan sudutnya diperbarui
@ input.outline-hidden.ring-3 :: Garis luar dan ring diperbarui
!~ bg-opacity :: Tidak ada lagi bg-opacity
* `shadow` lama bernama `shadow-sm`, dan `rounded` lama bernama `rounded-sm`.

## tw-lacak | Kelas tidak bekerja | Langkah mencari penyebabnya. | 8 | detecting-classes-in-source-files,styling-with-utility-classes,adding-custom-styles
Tailwind tidak pernah menampilkan kesalahan untuk nama kelas yang tidak dikenal. Cari penyebabnya berurutan.
1. **Klik kanan, lalu Inspect.** Apakah kelasnya ada di elemen itu?
2. **Lihat panel Styles.** Apakah ada aturan untuk kelas itu?
3. **Tidak ada aturan**: namanya salah, dirangkai, atau filenya tidak dibaca Tailwind.
4. **Ada, tetapi dicoret**: ada aturan lain yang menang.
5. **Ada dan aktif, tetapi tidak terlihat**: propertinya butuh syarat lain.
### Tidak ada aturan
- Salah ketik: `text-bold`, `bg-grey-100` (yang benar `gray`), `flex-center`.
- Dirangkai saat berjalan: `bg-${warna}-600`.
- Filenya ada di `.gitignore` atau di luar folder proyek.
### Dicoret
- CSS sendiri ditulis di luar `@layer`.
- Dua kelas untuk properti yang sama.
- `style="..."` di elemennya selalu menang.
### Aktif, tetapi tidak terlihat
```demo
<span class="mt-10 h-16 w-40 bg-teal-200">span: ukuran diabaikan</span>
<span class="mt-4 block h-16 w-40 bg-teal-200">span block: berhasil</span>
```
: h-*, w-* pada span :: Elemen sebaris mengabaikannya. Tambahkan `block` atau `inline-block`.
: h-full :: Wadahnya harus punya tinggi.
: z-10 :: Butuh `relative`, `absolute`, `sticky`, atau isi flex dan grid.
: justify-between, gap-4 :: Butuh `flex` atau `grid`.
: truncate :: Butuh lebar yang terbatas, dan `min-w-0` di dalam flex.
: transition :: Butuh perubahan, misalnya dari `hover:`.
### Alat di aplikasi ini
Pratinjau latihan memberi tahu kalau ada kelas yang tidak dikenal Tailwind. Di proyekmu, IntelliSense menampilkan CSS setiap kelas saat ditunjuk. Kalau tidak muncul apa-apa, namanya salah.
! Semua kelas berhenti bekerja setelah mengubah CSS | CSS-nya gagal disusun. | Ada kurung yang kurang atau `@apply` dengan nama yang salah. | Baca pesan di terminal tempat `npm run dev` berjalan.
?? tw-lacak-empat | perbaiki | Empat kelas yang sia-sia | 30
Setiap elemen punya satu sebab kelasnya tidak terlihat. Perbaiki: nama abu-abu yang salah, `gap-4` tanpa flex, ukuran pada `<span>`, dan dua padding yang bertabrakan (sisakan `p-6`).
```start
<section class="bg-grey-100 p-2 p-6">
  <div class="gap-4">
    <span class="size-10 bg-teal-200"></span>
    <p>Kopi</p>
  </div>
</section>
```
```solve
<section class="bg-gray-100 p-6">
  <div class="flex gap-4">
    <span class="block size-10 bg-teal-200"></span>
    <p>Kopi</p>
  </div>
</section>
```
@ section.bg-gray-100 :: Nama warnanya benar
@ section.p-6:not(.p-2) :: Hanya satu padding
@ div.flex.gap-4 :: gap punya wadah flex
@ span.block.size-10, span.inline-block.size-10 :: Ukuran span berlaku
* Ejaan Tailwind adalah `gray` dengan huruf a.
