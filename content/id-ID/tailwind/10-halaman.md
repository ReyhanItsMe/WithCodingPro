# Halaman jadi dan rangkuman
## tw-proyek-harga | Proyek: halaman paket harga | Tiga paket, satu yang ditonjolkan. | 14 | responsive-design,grid-template-columns,hover-focus-and-other-states
Kita rakit halaman harga dari HP ke layar lebar. Tidak ada CSS tambahan sama sekali.
### Langkahnya
1. Kerangka: wadah di tengah, judul, lalu grid.
2. Satu kartu dengan `flex flex-col`, supaya tombolnya bisa didorong ke dasar.
3. Salin menjadi tiga, lalu tonjolkan yang tengah.
4. Periksa di tiga lebar layar.
```demo 360,800,1100
<section class="mx-auto max-w-5xl">
  <div class="text-center">
    <h2 class="text-3xl font-bold tracking-tight text-balance">Langganan kopi bulanan</h2>
    <p class="mx-auto mt-3 max-w-prose text-pretty text-slate-600">Biji segar dikirim setiap Senin. Berhenti kapan saja.</p>
  </div>
  <div class="mt-10 grid gap-6 lg:grid-cols-3">
    <article class="flex flex-col rounded-2xl bg-white p-6 ring-1 ring-slate-200">
      <h3 class="text-lg font-semibold">Coba</h3>
      <p class="mt-4"><span class="text-4xl font-bold tabular-nums">Rp59.000</span> <span class="text-slate-600">/bulan</span></p>
      <ul role="list" class="mt-6 mb-8 space-y-3 text-slate-700"><li>✓ 200 gram biji</li><li>✓ Satu jenis kopi</li></ul>
      <a href="#" class="mt-auto rounded-lg py-3 text-center font-semibold text-teal-800 ring-1 ring-teal-700 hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">Pilih Coba</a>
    </article>
    <article class="relative flex flex-col rounded-2xl bg-slate-900 p-6 text-white shadow-xl lg:-my-4 lg:py-10">
      <p class="absolute -top-3 left-6 rounded-full bg-amber-300 px-3 py-1 text-sm font-semibold text-amber-950">Paling dipilih</p>
      <h3 class="text-lg font-semibold">Rutin</h3>
      <p class="mt-4"><span class="text-4xl font-bold tabular-nums">Rp109.000</span> <span class="text-slate-300">/bulan</span></p>
      <ul role="list" class="mt-6 mb-8 space-y-3 text-slate-200"><li>✓ 500 gram biji</li><li>✓ Tiga jenis kopi</li><li>✓ Gratis kirim</li></ul>
      <a href="#" class="mt-auto rounded-lg bg-teal-300 py-3 text-center font-semibold text-slate-900 hover:bg-teal-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300">Pilih Rutin</a>
    </article>
    <article class="flex flex-col rounded-2xl bg-white p-6 ring-1 ring-slate-200">
      <h3 class="text-lg font-semibold">Kantor</h3>
      <p class="mt-4"><span class="text-4xl font-bold tabular-nums">Rp349.000</span> <span class="text-slate-600">/bulan</span></p>
      <ul role="list" class="mt-6 mb-8 space-y-3 text-slate-700"><li>✓ 2 kilogram biji</li><li>✓ Pilih sendiri jenisnya</li></ul>
      <a href="#" class="mt-auto rounded-lg py-3 text-center font-semibold text-teal-800 ring-1 ring-teal-700 hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">Pilih Kantor</a>
    </article>
  </div>
</section>
```
### Keputusan di dalamnya
: lg:grid-cols-3 :: Tiga kolom baru muncul saat ruangnya cukup. Di tablet, kartu yang bertumpuk lebih mudah dibaca.
: lg:-my-4 lg:py-10 :: Kartu tengah sedikit lebih tinggi, hanya saat berdampingan.
: mt-auto :: Semua tombol sejajar di dasar.
: tabular-nums :: Harga mudah dibandingkan.
: “Pilih Rutin” :: Tulisan tombol berbeda-beda, jadi jelas saat dibaca pembaca layar.
### Coba kembangkan
- Tambahkan `dark:` atau pakai warna dengan nama fungsi.
- Buat tombol bulanan dan tahunan dengan `has-checked:`.
- Ubah kartunya menjadi komponen React.
! Kartu tengah menutupi kartu lain di HP | Margin negatif berlaku untuk semua layar. | Menulis `-my-4` tanpa awalan. | Tulis `lg:-my-4`.
?? tw-proyek-harga-kartu | tulis | Kartu paket | 35
Buat `<article>` yang tersusun ke bawah dengan padding 6 dan sudut `2xl`. Isinya: `<h3>` nama paket, `<p>` harga dengan angka sama lebar, dan `<a href="#">` yang selalu berada di dasar.
```solve
<article class="flex flex-col rounded-2xl bg-white p-6">
  <h3 class="font-semibold">Rutin</h3>
  <p class="text-3xl font-bold tabular-nums">Rp109.000</p>
  <a href="#" class="mt-auto rounded-lg bg-teal-700 py-3 text-center text-white">Pilih Rutin</a>
</article>
```
@ article.flex.flex-col.p-6.rounded-2xl :: Kerangka kartunya benar
@ article > h3 :: Ada nama paket
@ article > p.tabular-nums :: Harga memakai angka sama lebar
@ article > a[href].mt-auto :: Tautan berada di dasar kartu
* `mt-auto` mendorong elemen terakhir ke bawah.

## tw-proyek-dasbor | Proyek: dasbor kecil | Menu samping, angka penting, dan mode gelap. | 14 | responsive-design,dark-mode,theme,grid-template-columns
Dasbor memakai banyak hal sekaligus: warna bernama, container query, dan menu yang berpindah tempat.
```live
<div id="hal" class="bg-latar text-tulisan">
  <div class="md:grid md:grid-cols-[180px_minmax(0,1fr)]">
    <aside class="border-garis p-3 max-md:border-b md:min-h-96 md:border-r">
      <strong class="block px-3 py-2">Kedai Sabrina</strong>
      <nav aria-label="Dasbor" class="flex gap-1 overflow-x-auto md:flex-col">
        <a href="#" aria-current="page" class="rounded-lg px-3 py-2 whitespace-nowrap hover:bg-permukaan aria-[current=page]:bg-utama aria-[current=page]:text-di-utama">Ringkasan</a>
        <a href="#" class="rounded-lg px-3 py-2 whitespace-nowrap hover:bg-permukaan">Pesanan</a>
        <a href="#" class="rounded-lg px-3 py-2 whitespace-nowrap hover:bg-permukaan">Menu</a>
      </nav>
    </aside>
    <main class="@container min-w-0 p-4">
      <div class="flex items-center justify-between gap-3">
        <h1 class="text-xl font-bold">Hari ini</h1>
        <button id="tema" type="button" class="min-h-11 rounded-lg border border-garis bg-permukaan px-4">Tema</button>
      </div>
      <dl class="mt-4 grid gap-3 @md:grid-cols-3">
        <div class="rounded-xl border border-garis bg-permukaan p-4"><dt class="text-sm text-redup">Pesanan</dt><dd class="text-2xl font-bold tabular-nums">48</dd></div>
        <div class="rounded-xl border border-garis bg-permukaan p-4"><dt class="text-sm text-redup">Omzet</dt><dd class="text-2xl font-bold tabular-nums">Rp1,2 jt</dd></div>
        <div class="rounded-xl border border-garis bg-permukaan p-4"><dt class="text-sm text-redup">Menu habis</dt><dd class="text-2xl font-bold tabular-nums">2</dd></div>
      </dl>
      <section class="mt-4 rounded-xl border border-garis bg-permukaan p-4">
        <h2 class="font-semibold">Penjualan per jam</h2>
        <div class="mt-4 flex h-28 items-end gap-2" role="img" aria-label="Paling ramai pukul 9 dan 16">
          <div class="h-[40%] flex-1 rounded-t bg-utama"></div><div class="h-[90%] flex-1 rounded-t bg-utama"></div><div class="h-[55%] flex-1 rounded-t bg-utama"></div><div class="h-[30%] flex-1 rounded-t bg-utama"></div><div class="h-[75%] flex-1 rounded-t bg-utama"></div>
        </div>
      </section>
    </main>
  </div>
</div>
---
document.querySelector("#tema").addEventListener("click", () => document.querySelector("#hal").classList.toggle("dark"));
---
:root { --latar: #f1f5f9; --permukaan: #fff; --garis: #cbd5e1; --tulisan: #0f172a; --redup: #475569; --utama: #0f766e; --di-utama: #fff; }
.dark { --latar: #020617; --permukaan: #0f172a; --garis: #334155; --tulisan: #f1f5f9; --redup: #94a3b8; --utama: #5eead4; --di-utama: #042f2e; }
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
### Keputusan di dalamnya
: md:grid-cols-[180px_minmax(0,1fr)] :: Menu samping muncul di layar lebar. `minmax(0,1fr)` mencegah isi mendorong keluar layar.
: flex overflow-x-auto md:flex-col :: Menu yang sama menjadi baris yang bisa digeser di HP.
: @container dan @md:grid-cols-3 :: Jumlah kolom angka mengikuti lebar isi, bukan layar. Menu samping sudah mengambil 180px.
: dl, dt, dd :: Pasangan nama dan nilai yang dimengerti pembaca layar.
: role="img" dan aria-label :: Grafik batang diberi satu kalimat penjelasan.
> Warna hanya ditulis di satu tempat. Mengganti merek berarti mengubah satu baris CSS.
! Isi dasbor lebih lebar dari layar | Kolom `1fr` tidak mau mengecil melewati isinya. | Ada tabel atau kode panjang di dalamnya. | Pakai `minmax(0,1fr)` dan `min-w-0`.
?? tw-proyek-dasbor-angka | isi | Kartu angka mengikuti wadah | 30
Jadikan `<main>` container. Daftar angkanya memakai grid dengan jarak 12px, dan menjadi 3 kolom mulai `@md`.
```start
<main class="___">
  <dl class="___ ___ ___">
    <div><dt>Pesanan</dt><dd>48</dd></div>
    <div><dt>Omzet</dt><dd>Rp1,2 jt</dd></div>
    <div><dt>Habis</dt><dd>2</dd></div>
  </dl>
</main>
```
```solve
<main class="@container">
  <dl class="grid gap-3 @md:grid-cols-3">
    <div><dt>Pesanan</dt><dd>48</dd></div>
    <div><dt>Omzet</dt><dd>Rp1,2 jt</dd></div>
    <div><dt>Habis</dt><dd>2</dd></div>
  </dl>
</main>
```
@ main.\@container :: main menjadi container
@ dl.grid.gap-3 :: Memakai grid berjarak 12px
@ dl.\@md\:grid-cols-3 :: Tiga kolom mulai @md
* Awalan container diawali `@`.

## tw-dasar | Rangkuman Tailwind CSS | Semua yang penting dalam satu halaman. | 25 | styling-with-utility-classes,installation/using-vite,responsive-design,hover-focus-and-other-states,theme,dark-mode,detecting-classes-in-source-files
Halaman ini merangkum seluruh kategori. Pakai sebagai catatan saat lupa, atau sebagai jalan cepat kalau kamu sudah paham CSS.
```demo 420
<button class="rounded-lg bg-merek px-4 py-2 font-semibold text-white">Pesan</button>
---
@theme { --color-merek: #0f766e; }
```
: rounded-lg :: Sudut membulat.
: bg-merek :: Warna latar. `merek` adalah warna buatan sendiri, dibahas di bawah.
: px-4 :: Padding kiri dan kanan 16px.
: py-2 :: Padding atas dan bawah 8px.
: font-semibold :: Tulisan agak tebal.
: text-white :: Tulisan putih.
Tidak ada file CSS yang kamu tulis, dan kamu tidak perlu memikirkan nama kelas seperti `tombol-utama`.
### Mengapa tidak pakai style saja?
```banding html
<button style="padding: 8px 16px; background: #0f766e">Pesan</button>
---
<button class="bg-merek px-4 py-2 hover:bg-teal-800">Pesan</button>
---
`style` tidak bisa menulis hover, media query, atau mode gelap. Kelas Tailwind bisa, dan nilainya berasal dari skala yang seragam.
```
### Memasang di Vite
```bash
npm create vite@latest kedai -- --template vanilla
cd kedai
npm install tailwindcss @tailwindcss/vite
```
```js
// vite.config.js
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({ plugins: [tailwindcss()] });
```
```css
/* src/style.css */
@import "tailwindcss";
```
Tailwind 4 tidak membutuhkan `tailwind.config.js`. Kalau tutorial menyuruhmu menulis `@tailwind base`, tutorial itu untuk versi 3.
Untuk mencoba tanpa memasang apa pun, pakai versi browser. Jangan dipakai di situs sungguhan, karena CSS-nya dibuat di HP pengunjung.
```html
<script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
```
### Skala jarak
Angka dikalikan 4px. Jadi `4` berarti 16px dan `6` berarti 24px.
```demo 420
<div class="space-y-2">
  <div class="bg-teal-100 p-2">p-2 = 8px</div>
  <div class="bg-teal-100 p-4">p-4 = 16px</div>
  <div class="bg-teal-100 p-8">p-8 = 32px</div>
</div>
```
: p, px, py, pt :: Padding semua sisi, mendatar, tegak, atau atas saja.
: m, mx-auto :: Margin, dan margin otomatis untuk menengahkan.
: gap-4 :: Jarak antar isi di flex atau grid.
: space-y-2 :: Jarak tegak di antara anak-anaknya.
: w-full, max-w-md :: Lebar penuh, dan batas lebar.
### Tulisan dan warna
```demo 420
<h1 class="text-2xl font-bold tracking-tight text-slate-900">Kedai Sabrina</h1>
<p class="mt-1 text-sm text-slate-600">Kopi hangat, dekat rumah.</p>
<p class="mt-3 text-red-700">Kesalahan memakai red-700, supaya mudah dibaca.</p>
```
Warna punya angka dari `50` (paling muda) sampai `950` (paling tua). Di latar putih, pakai `600` ke atas untuk tulisan.
### Menyusun dengan flex dan grid
```demo 420
<div class="flex items-center justify-between rounded-lg border border-slate-200 p-4">
  <span class="font-medium">Kopi susu</span>
  <span class="text-slate-600">Rp18.000</span>
</div>
<div class="mt-4 grid grid-cols-3 gap-2 text-center">
  <div class="rounded bg-slate-100 p-3">1</div>
  <div class="rounded bg-slate-100 p-3">2</div>
  <div class="col-span-2 rounded bg-slate-200 p-3">col-span-2</div>
</div>
```
Nama kelasnya mirip properti CSS: `justify-between` adalah `justify-content: space-between`. Kalau kamu paham flex dan grid, kamu tinggal menghafal singkatannya.
### Mengikuti lebar layar
```demo 400,800,1100
<div class="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
  <div class="rounded-lg bg-teal-100 p-4">Kopi</div>
  <div class="rounded-lg bg-teal-100 p-4">Teh</div>
  <div class="rounded-lg bg-teal-100 p-4">Roti</div>
</div>
```
Awalan `md:` berarti “mulai 768px **ke atas**”. Kelas tanpa awalan berlaku untuk semua layar, jadi mulailah dari HP.
: sm: :: 640px ke atas.
: md: :: 768px ke atas.
: lg: :: 1024px ke atas.
: xl: :: 1280px ke atas.
> `sm:` **bukan** berarti “layar kecil”. Untuk HP, tulis kelasnya tanpa awalan.
### Keadaan: ditunjuk, difokus, dimatikan
```demo 420
<div class="flex gap-3">
  <button class="rounded-lg bg-merek px-4 py-2 text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-merek active:scale-95">Pesan</button>
  <button class="rounded-lg bg-merek px-4 py-2 text-white disabled:opacity-50" disabled>Habis</button>
</div>
---
@theme { --color-merek: #0f766e; }
```
Awalan bisa digabung. `md:hover:bg-teal-800` berarti “saat ditunjuk, dan layarnya minimal 768px”.
### Mode gelap
```demo 420
<div class="rounded-lg bg-white p-4 text-slate-900 dark:bg-slate-900 dark:text-white">Mengikuti pengaturan perangkatmu.</div>
```
`dark:` mengikuti pengaturan perangkat tanpa kode tambahan. Kalau ingin tombol sendiri, tambahkan baris ini di CSS, lalu pasang kelas `dark` di `<html>`.
```css
@custom-variant dark (&:where(.dark, .dark *));
```
### Warna merek dengan @theme
```css
@import "tailwindcss";

@theme {
  --color-merek: #0f766e;
  --font-judul: "Georgia", serif;
}
```
Satu baris `--color-merek` langsung membuat `bg-merek`, `text-merek`, `border-merek`, dan lainnya. Awalan nama variabel menentukan jenis kelasnya: `--color-` untuk warna, `--font-` untuk huruf, `--spacing-` untuk jarak.
Untuk nilai yang hanya dipakai sekali, pakai kurung siku: `w-[137px]`. Kalau terlalu sering muncul, jadikan variabel.
### Tailwind hanya mengenal nama yang utuh
Saat dibangun, Tailwind membaca filemu sebagai teks biasa dan mencari nama kelas. Hasilnya kecil, karena hanya kelas yang ditemukan yang dibuat.
```banding js
const kelas = `bg-${warna}-600`;
---
const kelas = { merah: "bg-red-600", hijau: "bg-green-600" }[warna];
---
Tailwind tidak menjalankan kodemu. Potongan `bg-${warna}-600` bukan nama kelas, jadi CSS-nya tidak pernah dibuat.
```
### Merapikan kelas yang berulang
Kalau tombol yang sama muncul 20 kali, jangan menyalin kelasnya 20 kali. Buat **komponen** di React, Blade, atau framework lain. Kalau hanya HTML, pakai `@apply`.
```css
@layer components {
  .tombol { @apply rounded-lg bg-merek px-4 py-2 font-semibold text-white; }
}
```
### Rakit kartu menu
```demo 420
<article class="mx-auto max-w-sm overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-slate-200">
  <div class="flex h-36 items-center justify-center bg-teal-100 text-teal-900">Foto kopi susu</div>
  <div class="p-5">
    <div class="flex items-start justify-between gap-3">
      <h2 class="text-lg font-semibold text-slate-900">Kopi susu</h2>
      <span class="rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-900">Terlaris</span>
    </div>
    <p class="mt-1 text-sm text-slate-600">Gula aren asli, manisnya pas.</p>
    <div class="mt-4 flex items-center justify-between">
      <strong class="text-slate-900">Rp18.000</strong>
      <button class="rounded-lg bg-merek px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">Tambah</button>
    </div>
  </div>
</article>
---
@theme { --color-merek: #0f766e; }
```
1. Mulai dari wadah: lebar, sudut, dan bayangan.
2. Susun isinya dengan flex.
3. Atur jarak dari skala yang sama.
4. Terakhir, beri warna dan keadaan hover.
> Urutan kelas di dalam `class` tidak menentukan pemenangnya. `p-2 p-4` tidak berarti `p-4` menang. Jangan menulis dua kelas untuk hal yang sama.
### Ringkasan
- Satu kelas mengerjakan satu hal. Angka jarak dikali 4px.
- Tanpa awalan untuk HP, lalu `md:` dan `lg:` untuk layar lebih besar.
- Warna sendiri ditambahkan lewat `@theme`.
- Nama kelas harus utuh di dalam kode.
! Kelasnya ada tetapi tidak berpengaruh | CSS-nya tidak dibuat. | Nama kelas dirangkai saat kode berjalan. | Tulis nama kelas secara utuh.
! Semua tampilan polos | Tailwind tidak termuat. | `@import "tailwindcss"` tidak ada, atau file CSS-nya tidak diimpor. | Impor `style.css` di file utama.
! Judul terlihat seperti tulisan biasa | Tailwind menghapus gaya bawaan browser. | Belum memberi ukuran pada `<h1>`. | Tambahkan `text-2xl font-bold`.
! Unknown at rule @theme | Peringatan dari editor, bukan kesalahan. | Editor belum mengenal Tailwind. | Pasang ekstensi Tailwind CSS IntelliSense.
?? tw-dasar-tombol | tulis | Tombol pertama | 20
Buat tombol `Pesan` dengan latar `bg-teal-700`, tulisan putih, padding mendatar 4, padding tegak 2, dan sudut `rounded-lg`.
```solve
<button class="rounded-lg bg-teal-700 px-4 py-2 text-white">Pesan</button>
```
@ button.bg-teal-700.text-white :: Latar dan warna tulisannya benar
@ button.px-4.py-2.rounded-lg :: Jarak dan sudutnya benar
* Padding mendatar `px-`, padding tegak `py-`.
?? tw-dasar-layar | isi | Kolom menurut layar | 25
Daftar ini harus 1 kolom di HP, 2 kolom mulai `md`, dan 4 kolom mulai `lg`.
```start
<div class="grid gap-4 ___ ___ ___">Menu</div>
```
```solve
<div class="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">Menu</div>
```
@ .grid.grid-cols-1.md\:grid-cols-2.lg\:grid-cols-4 :: Jumlah kolomnya benar untuk setiap layar
* HP tidak memakai awalan.
?? tw-dasar-rangkai | perbaiki | Warna yang tidak muncul | 30 | javascript
Fungsi ini merangkai nama kelas, sehingga Tailwind tidak membuat CSS-nya. Ganti dengan daftar nama yang utuh: `habis` menghasilkan `bg-red-100` dan `ada` menghasilkan `bg-green-100`.
```start
function kelasStok(status) {
  const warna = status === "habis" ? "red" : "green";
  return `bg-${warna}-100`;
}
```
```solve
const KELAS = { habis: "bg-red-100", ada: "bg-green-100" };
function kelasStok(status) {
  return KELAS[status];
}
```
= kelasStok("habis") ==> "bg-red-100"
= kelasStok("ada") ==> "bg-green-100"
~ bg-red-100 :: Nama bg-red-100 tertulis utuh
~ bg-green-100 :: Nama bg-green-100 tertulis utuh
* Simpan dua nama itu di dalam objek.
?? tw-dasar-hover | ganti | Tombol yang bereaksi | 25
Tambahkan warna `teal-800` saat tombol ditunjuk, dan `opacity-50` saat tombol dimatikan.
```start
<button class="bg-teal-700 px-4 py-2 text-white">Simpan</button>
```
```solve
<button class="bg-teal-700 px-4 py-2 text-white hover:bg-teal-800 disabled:opacity-50">Simpan</button>
```
@ button.hover\:bg-teal-800 :: Berubah saat ditunjuk
@ button.disabled\:opacity-50 :: Memudar saat dimatikan
* Awalannya `hover:` dan `disabled:`.
?? tw-dasar-tema | tulis | Warna merek | 25 | css
Impor Tailwind, lalu buat warna bernama `kopi` dengan nilai `#78350f`, supaya `bg-kopi` bisa dipakai.
```solve
@import "tailwindcss";

@theme {
  --color-kopi: #78350f;
}
```
~ @import "tailwindcss" :: Tailwind diimpor
~ @theme { --color-kopi : #78350f :: Warna kopi didaftarkan di @theme
* Nama variabelnya diawali `--color-`.
