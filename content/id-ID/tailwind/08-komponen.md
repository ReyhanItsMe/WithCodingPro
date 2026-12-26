# Merakit komponen
## tw-tombol | Tombol | Utama, pendukung, berbahaya, dan sedang memuat. | 9 | styling-with-utility-classes,hover-focus-and-other-states,cursor
```demo
<div class="flex flex-wrap items-center gap-3">
  <button class="inline-flex min-h-11 items-center justify-center rounded-lg bg-teal-700 px-4 font-medium text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">Pesan</button>
  <button class="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 font-medium text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">Batal</button>
  <button class="inline-flex min-h-11 items-center justify-center rounded-lg px-4 font-medium text-rose-700 hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700">Hapus</button>
</div>
```
### Resepnya
: inline-flex items-center justify-center :: Tulisan dan ikon selalu di tengah.
: min-h-11 :: Tinggi 44px, nyaman disentuh.
: px-4 :: Ruang di kiri dan kanan.
: focus-visible:outline-2 :: Tanda fokus untuk keyboard.
### Satu tombol utama
Dalam satu bagian, hanya satu tombol yang berwarna penuh. Sisanya memakai garis atau tulisan saja. Pengguna langsung tahu mana yang diharapkan.
### Sedang memuat
```demo
<button aria-disabled="true" class="inline-flex min-h-11 cursor-wait items-center gap-2 rounded-lg bg-teal-700 px-4 font-medium text-white aria-disabled:opacity-70">
  <span class="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"></span>
  Menyimpan…
</button>
```
`aria-disabled` tetap menahan fokus di tombol, sedangkan `disabled` melepasnya. JavaScript-mu harus menolak ketukan kedua.
### Tautan atau tombol?
- Berpindah halaman: `<a href>`.
- Melakukan sesuatu: `<button type="button">`.
Tampilannya boleh sama, karena kelas tidak bergantung pada elemen.
! Tombol di dalam formulir ikut mengirim | Bawaan `<button>` adalah `type="submit"`. | Tombol “Batal” tidak diberi jenis. | Tulis `type="button"`.
?? tw-tombol-kedua | tulis | Tombol pendukung | 25
Buat `<button type="button">` bertuliskan `Batal`: tinggi minimal 44px, padding mendatar 4, sudut `lg`, garis tepi `slate-300`, latar putih, dan latar `slate-100` saat ditunjuk.
```solve
<button type="button" class="min-h-11 rounded-lg border border-slate-300 bg-white px-4 hover:bg-slate-100">Batal</button>
```
@ button[type="button"] = Batal :: Jenis dan tulisannya benar
@ button.min-h-11.px-4.rounded-lg :: Ukuran dan sudutnya benar
@ button.border.border-slate-300.bg-white :: Garis dan latarnya benar
@ button.hover\:bg-slate-100 :: Bereaksi saat ditunjuk
* 44px sama dengan `min-h-11`.

## tw-kartu | Kartu | Gambar, isi, dan tombol yang sejajar di bawah. | 9 | flex,grid-template-columns,border-radius
```demo 360,800
<div class="grid gap-5 sm:grid-cols-2">
  <article class="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
    <div class="aspect-video bg-linear-to-br from-amber-300 to-orange-500"></div>
    <div class="flex flex-1 flex-col p-5">
      <h3 class="text-lg font-semibold">Kopi susu</h3>
      <p class="mt-1 text-slate-600">Gula aren asli.</p>
      <div class="mt-auto flex items-center justify-between pt-4"><strong class="tabular-nums">Rp18.000</strong><button class="rounded-lg bg-teal-700 px-4 py-2 text-white hover:bg-teal-800">Tambah</button></div>
    </div>
  </article>
  <article class="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
    <div class="aspect-video bg-linear-to-br from-teal-300 to-sky-500"></div>
    <div class="flex flex-1 flex-col p-5">
      <h3 class="text-lg font-semibold">Teh melati</h3>
      <p class="mt-1 text-slate-600">Daun teh dari Ciwidey, diseduh dingin semalaman supaya tidak pahit, lalu disajikan dengan es.</p>
      <div class="mt-auto flex items-center justify-between pt-4"><strong class="tabular-nums">Rp12.000</strong><button class="rounded-lg bg-teal-700 px-4 py-2 text-white hover:bg-teal-800">Tambah</button></div>
    </div>
  </article>
</div>
```
Keterangannya berbeda panjang, tetapi harga dan tombolnya sejajar.
### Kunci supaya sejajar
1. Kartu memakai `flex flex-col`. Grid membuat tinggi semua kartu sama.
2. Bagian isi memakai `flex-1`, jadi mengisi sisa tinggi.
3. Baris harga memakai `mt-auto`, jadi terdorong ke dasar.
### Kartu mendatar
```demo
<article class="flex max-w-md gap-4 rounded-xl bg-white p-4 shadow-sm">
  <div class="size-20 shrink-0 rounded-lg bg-amber-300"></div>
  <div class="min-w-0"><h3 class="truncate font-semibold">Roti bakar cokelat keju</h3><p class="line-clamp-2 text-sm text-slate-600">Dipanggang saat dipesan, disajikan hangat dengan potongan keju.</p></div>
</article>
```
> Garis tipis `ring-1 ring-slate-200` membuat batas kartu jelas di layar terang. Bayangan saja sering tidak terlihat.
! Tombol di kartu tidak sejajar | Isi kartu tidak mengisi tinggi. | `flex-1` atau `mt-auto` tidak ada. | Tambahkan `flex flex-1 flex-col` pada isi dan `mt-auto` pada baris terakhir.
?? tw-kartu-sejajar | isi | Dorong tombol ke dasar | 25
Kartu harus tersusun ke bawah, dan tombolnya selalu di dasar kartu.
```start
<article class="h-60 ___ ___ bg-white p-4">
  <h3>Kopi</h3>
  <p>Singkat.</p>
  <button class="___">Tambah</button>
</article>
```
```solve
<article class="h-60 flex flex-col bg-white p-4">
  <h3>Kopi</h3>
  <p>Singkat.</p>
  <button class="mt-auto">Tambah</button>
</article>
```
@ article.flex.flex-col :: Isinya tersusun ke bawah
@ button.mt-auto :: Tombol terdorong ke dasar
* Margin atas otomatis menghabiskan ruang sisa.

## tw-formulir | Formulir | Label, bantuan, dan pesan kesalahan. | 11 | hover-focus-and-other-states,accent-color,field-sizing
```demo
<form class="mx-auto max-w-md space-y-5 rounded-2xl bg-white p-6 shadow-sm" novalidate>
  <div>
    <label for="nama" class="block font-medium">Nama</label>
    <input id="nama" autocomplete="name" class="mt-1 block w-full rounded-lg border border-slate-400 bg-white px-3 py-2.5 focus:border-teal-700 focus:outline-2 focus:outline-teal-700">
  </div>
  <div>
    <label for="hp2" class="block font-medium">Nomor WhatsApp</label>
    <input id="hp2" type="tel" value="08" aria-invalid="true" aria-describedby="hp2-salah" class="mt-1 block w-full rounded-lg border border-slate-400 bg-white px-3 py-2.5 focus:outline-2 focus:outline-teal-700 aria-invalid:border-rose-700">
    <p id="hp2-salah" class="mt-1 text-sm text-rose-700">Nomornya terlalu pendek. Contoh: 081234567890.</p>
  </div>
  <div>
    <label for="cat" class="block font-medium">Catatan <span class="font-normal text-slate-600">(boleh kosong)</span></label>
    <textarea id="cat" class="mt-1 block field-sizing-content min-h-20 w-full rounded-lg border border-slate-400 bg-white px-3 py-2.5 focus:outline-2 focus:outline-teal-700"></textarea>
  </div>
  <button class="min-h-11 w-full rounded-lg bg-teal-700 font-medium text-white hover:bg-teal-800">Kirim pesanan</button>
</form>
```
### Yang membuatnya nyaman
- Label selalu terlihat, di atas kolomnya.
- Garis tepi memakai `slate-400` atau lebih tua, supaya batas kolom jelas.
- Tulisan 16px, supaya iPhone tidak memperbesar layar.
- `autocomplete` membuat browser mengisi otomatis.
- `field-sizing-content` membuat kolom catatan membesar mengikuti isinya.
### Pesan kesalahan
: aria-invalid="true" :: Memberi tahu pembaca layar bahwa isinya salah.
: aria-describedby :: Menghubungkan kolom dengan pesannya.
: aria-invalid:border-rose-700 :: Garis merah mengikuti atribut itu, jadi tampilan dan artinya selalu sama.
Pesan yang baik menyebut apa yang salah dan contoh yang benar.
### Dua kolom di layar lebar
```html
<div class="grid gap-5 sm:grid-cols-2">
  <div>Nama depan</div>
  <div>Nama belakang</div>
  <div class="sm:col-span-2">Alamat</div>
</div>
```
! Layar iPhone membesar saat kolom diketuk | Huruf kolomnya di bawah 16px. | Memakai `text-sm` pada `<input>`. | Pakai `text-base`, dan `sm:text-sm` kalau ingin kecil di layar lebar.
?? tw-formulir-salah | ganti | Hubungkan pesan kesalahan | 30
Tandai kolomnya salah dengan `aria-invalid`, hubungkan ke pesan ber-id `salah`, dan beri garis `rose-700` lewat awalan `aria-invalid:`.
```start
<label for="kode">Kode</label>
<input id="kode" class="border border-slate-400">
<p id="salah" class="text-rose-700">Kode harus 6 angka.</p>
```
```solve
<label for="kode">Kode</label>
<input id="kode" aria-invalid="true" aria-describedby="salah" class="border border-slate-400 aria-invalid:border-rose-700">
<p id="salah" class="text-rose-700">Kode harus 6 angka.</p>
```
@ input[aria-invalid="true"] :: Kolom ditandai salah
@ input[aria-describedby="salah"] :: Terhubung ke pesannya
@ input.aria-invalid\:border-rose-700 :: Garisnya mengikuti atribut
* `aria-describedby` diisi id pesannya.

## tw-navbar | Menu navigasi | Menu yang dibuka di HP dan berjajar di laptop. | 11 | responsive-design,hover-focus-and-other-states,position
```live
<header class="rounded-lg bg-white shadow-sm">
  <div class="mx-auto flex max-w-5xl flex-wrap items-center justify-between px-4 py-3">
    <a href="#" class="text-lg font-bold text-teal-800">Kedai Sabrina</a>
    <button id="buka" type="button" aria-expanded="false" aria-controls="menu" class="group grid size-11 place-items-center rounded-lg hover:bg-slate-100 md:hidden">
      <svg class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path class="group-aria-expanded:hidden" d="M4 7h16M4 12h16M4 17h16" /><path class="hidden group-aria-expanded:block" d="M6 6l12 12M18 6L6 18" /></svg>
      <span class="sr-only">Menu</span>
    </button>
    <nav id="menu" aria-label="Utama" class="hidden w-full data-buka:block md:block md:w-auto">
      <ul class="mt-3 md:mt-0 md:flex md:gap-2">
        <li><a href="#" aria-current="page" class="block rounded-lg px-3 py-3 hover:bg-slate-100 aria-[current=page]:font-semibold aria-[current=page]:text-teal-800">Menu</a></li>
        <li><a href="#" class="block rounded-lg px-3 py-3 hover:bg-slate-100">Cerita</a></li>
        <li><a href="#" class="block rounded-lg px-3 py-3 hover:bg-slate-100">Kontak</a></li>
      </ul>
    </nav>
  </div>
</header>
---
const tombol = document.querySelector("#buka");
const menu = document.querySelector("#menu");
tombol.addEventListener("click", () => {
  const terbuka = menu.toggleAttribute("data-buka");
  tombol.setAttribute("aria-expanded", String(terbuka));
});
```
Ketuk ikon garis tiga untuk membukanya.
### Cara kerjanya
: hidden data-buka:block md:block :: Tertutup di HP, terbuka kalau ada `data-buka`, dan selalu terbuka mulai 768px.
: md:hidden pada tombol :: Tombolnya hanya ada di HP.
: aria-expanded :: Pembaca layar menyebut “terbuka” atau “tertutup”.
: group-aria-expanded:hidden :: Ikon berganti mengikuti atribut tombol.
: aria-current="page" :: Menandai halaman yang sedang dibuka.
### Tetap bisa dipakai keyboard
Karena menunya memakai `hidden`, tautan di dalam menu tertutup tidak bisa difokus. Itu benar. Kalau hanya memakai `opacity-0`, fokus bisa hilang ke tautan yang tidak terlihat.
! Menu tidak pernah terlihat di laptop | `hidden` berlaku untuk semua layar. | `md:block` tidak ada. | Tambahkan `md:block` atau `md:flex`.
?? tw-navbar-menu | isi | Menu untuk dua layar | 25
Tombol hanya terlihat di bawah `md`. Menunya tersembunyi di HP, dan menjadi `flex` mulai `md`.
```start
<button type="button" aria-expanded="false" class="___">Menu</button>
<nav class="___ ___">
  <a href="#">Beranda</a>
</nav>
```
```solve
<button type="button" aria-expanded="false" class="md:hidden">Menu</button>
<nav class="hidden md:flex">
  <a href="#">Beranda</a>
</nav>
```
@ button.md\:hidden :: Tombol hilang di layar lebar
@ nav.hidden.md\:flex :: Menu muncul di layar lebar
* Tampilan HP ditulis tanpa awalan.

## tw-tabel | Tabel | Rapi di laptop, tetap terbaca di HP. | 8 | border-collapse,font-variant-numeric,overflow
```demo 360,800
<div class="overflow-x-auto rounded-xl bg-white shadow-sm" tabindex="0" role="region" aria-label="Pesanan hari ini">
  <table class="w-full min-w-[480px] text-left">
    <thead class="border-b border-slate-300 bg-slate-50 text-sm text-slate-600"><tr><th scope="col" class="px-4 py-3 font-semibold">Menu</th><th scope="col" class="px-4 py-3 font-semibold">Status</th><th scope="col" class="px-4 py-3 text-right font-semibold">Jumlah</th></tr></thead>
    <tbody class="divide-y divide-slate-200">
      <tr class="hover:bg-slate-50"><td class="px-4 py-3">Kopi susu</td><td class="px-4 py-3"><span class="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-900">Lunas</span></td><td class="px-4 py-3 text-right tabular-nums">Rp36.000</td></tr>
      <tr class="hover:bg-slate-50"><td class="px-4 py-3">Teh melati</td><td class="px-4 py-3"><span class="rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-900">Menunggu</span></td><td class="px-4 py-3 text-right tabular-nums">Rp12.000</td></tr>
    </tbody>
  </table>
</div>
```
: divide-y :: Garis di antara baris.
: text-right tabular-nums :: Angka rata kanan dan sama lebar, jadi mudah dibandingkan.
: min-w-[480px] dan overflow-x-auto :: Kolom tidak terjepit di HP, tabelnya yang digeser.
: scope="col" :: Menghubungkan judul kolom dengan isinya untuk pembaca layar.
### Sembunyikan kolom yang tidak penting
```html
<th class="hidden md:table-cell">Alamat</th>
<td class="hidden md:table-cell">Jalan Braga 10</td>
```
Pakai `md:table-cell`, bukan `md:block`, karena selnya harus tetap menjadi bagian tabel.
### Judul yang menempel
Beri `sticky top-0` pada setiap `<th>`, lengkap dengan latar.
! Kolom berantakan setelah memakai `md:block` | Sel tabel berubah menjadi kotak biasa. | `block` mengeluarkannya dari susunan tabel. | Pakai `md:table-cell`.
?? tw-tabel-angka | ganti | Kolom harga | 20
Buat sel harga rata kanan dengan angka yang sama lebar, dan sembunyikan sel alamat di bawah `md`.
```start
<table>
  <tbody>
    <tr><td id="alamat">Braga 10</td><td id="harga">Rp18.000</td></tr>
  </tbody>
</table>
```
```solve
<table>
  <tbody>
    <tr><td id="alamat" class="hidden md:table-cell">Braga 10</td><td id="harga" class="text-right tabular-nums">Rp18.000</td></tr>
  </tbody>
</table>
```
@ #harga.text-right.tabular-nums :: Harga rata kanan dan sama lebar
@ #alamat.hidden.md\:table-cell :: Alamat hanya muncul di layar lebar
* Sel tabel ditampilkan lagi dengan `table-cell`.

## tw-modal | Dialog dan menu melayang | Memakai elemen dialog dan popover bawaan browser. | 10 | hover-focus-and-other-states,transition-behavior,z-index
Browser sudah punya jendela dialog. Kamu tinggal memberi tampilannya.
```live
<div class="min-h-72"><button id="buka" type="button" class="rounded-lg bg-rose-700 px-4 py-2 text-white">Hapus menu</button></div>
<dialog id="tanya" aria-labelledby="judul" class="m-auto w-[min(24rem,calc(100%-2rem))] rounded-2xl bg-white p-6 shadow-2xl backdrop:bg-black/60">
  <h2 id="judul" class="text-lg font-semibold">Hapus Kopi susu?</h2>
  <p class="mt-2 text-slate-600">Menu ini tidak bisa dikembalikan.</p>
  <form method="dialog" class="mt-5 flex justify-end gap-3">
    <button value="batal" class="rounded-lg border border-slate-300 px-4 py-2">Batal</button>
    <button value="hapus" class="rounded-lg bg-rose-700 px-4 py-2 text-white">Hapus</button>
  </form>
</dialog>
---
const tanya = document.querySelector("#tanya");
document.querySelector("#buka").addEventListener("click", () => tanya.showModal());
tanya.addEventListener("close", () => console.log("Jawaban:", tanya.returnValue));
```
: m-auto :: Wajib di versi 4, karena Preflight menghapus margin yang menengahkan dialog.
: backdrop:bg-black/60 :: Latar gelap di belakangnya.
: showModal() :: Menahan fokus di dalam dialog, dan tombol Esc menutupnya.
: method="dialog" :: Tombolnya menutup dialog tanpa mengirim data.
### Menu melayang dengan popover
```demo
<button type="button" popovertarget="aksi" class="rounded-lg bg-white px-4 py-2 ring-1 ring-slate-300">Pilihan</button>
<div id="aksi" popover class="m-auto w-48 rounded-xl bg-white p-2 shadow-xl ring-1 ring-slate-200">
  <button type="button" class="block w-full rounded-lg px-3 py-2 text-left hover:bg-slate-100">Ubah</button>
  <button type="button" class="block w-full rounded-lg px-3 py-2 text-left hover:bg-slate-100">Arsipkan</button>
</div>
```
`popovertarget` membuka dan menutupnya tanpa JavaScript. Mengetuk di luar juga menutupnya.
### Muncul dengan halus
```html
<dialog class="transition transition-discrete duration-300 not-open:opacity-0 open:opacity-100 starting:open:opacity-0">Isi</dialog>
```
: starting:open:opacity-0 :: Keadaan awal sebelum terbuka.
: transition-discrete :: Mengizinkan `display` menunggu sampai animasinya selesai.
! Dialog menempel di pojok kiri atas | Margin otomatisnya dihapus Preflight. | Perubahan di versi 4. | Tambahkan `m-auto`.
! Dialog tidak menutupi layar | Dibuka dengan atribut `open` atau `show()`. | Keduanya bukan mode modal. | Pakai `showModal()`.
?? tw-modal-tengah | perbaiki | Dialog di pojok | 20
Buat dialog ini berada di tengah, dan gelapkan latarnya dengan hitam 50 persen.
```start
<dialog class="rounded-xl bg-white p-6">Pesanan terkirim</dialog>
```
```solve
<dialog class="m-auto rounded-xl bg-white p-6 backdrop:bg-black/50">Pesanan terkirim</dialog>
```
@ dialog.m-auto :: Berada di tengah
@ dialog.backdrop\:bg-black\/50 :: Latarnya gelap
* Latar di belakang dialog memakai awalan `backdrop:`.

## tw-pesan | Label, pesan, dan kerangka | Badge, alert, toast, dan skeleton. | 9 | background-color,animation,position
```demo
<div class="flex flex-wrap gap-2 text-sm font-medium">
  <span class="rounded-full bg-green-100 px-2.5 py-0.5 text-green-900">Lunas</span>
  <span class="rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-900">Menunggu</span>
  <span class="rounded-full bg-rose-100 px-2.5 py-0.5 text-rose-900">Batal</span>
</div>
<div role="alert" class="mt-4 rounded-lg border-l-4 border-rose-700 bg-rose-50 p-4 text-rose-950">
  <p class="font-semibold">Pembayaran gagal</p>
  <p class="text-sm">Saldo tidak cukup. Pilih cara bayar lain.</p>
</div>
```
Pola warnanya selalu sama: latar tingkat `50` atau `100`, tulisan tingkat `900` atau `950` dari warna yang sama.
### Pemberitahuan yang muncul
```live
<div class="min-h-36"><button id="simpan" type="button" class="rounded-lg bg-teal-700 px-4 py-2 text-white">Simpan</button></div>
<div id="kabar" role="status" class="fixed inset-x-4 bottom-4 mx-auto max-w-sm translate-y-24 rounded-lg bg-slate-900 p-4 text-white opacity-0 transition duration-300 data-tampil:translate-y-0 data-tampil:opacity-100"></div>
---
const kabar = document.querySelector("#kabar");
let waktu;
document.querySelector("#simpan").addEventListener("click", () => {
  kabar.textContent = "Perubahan disimpan.";
  kabar.dataset.tampil = "";
  clearTimeout(waktu);
  waktu = setTimeout(() => delete kabar.dataset.tampil, 3000);
});
```
: role="status" :: Dibacakan tanpa memotong. Untuk kabar biasa.
: role="alert" :: Dibacakan segera. Untuk kesalahan.
Pesan penting jangan hilang sendiri. Orang yang membaca pelan bisa melewatkannya.
### Kerangka saat memuat
```demo
<div class="max-w-sm animate-pulse rounded-xl bg-white p-5" aria-hidden="true">
  <div class="aspect-video rounded-lg bg-slate-200"></div>
  <div class="mt-4 h-5 w-2/3 rounded bg-slate-200"></div>
  <div class="mt-2 h-4 rounded bg-slate-200"></div>
</div>
```
Buat ukurannya sama dengan isi yang asli, supaya halaman tidak melompat saat isinya datang.
### Halaman kosong
```demo
<div class="rounded-xl border-2 border-dashed border-slate-300 p-8 text-center">
  <p class="font-semibold">Belum ada pesanan</p>
  <p class="mt-1 text-slate-600">Pesanan pertamamu akan muncul di sini.</p>
  <button class="mt-4 rounded-lg bg-teal-700 px-4 py-2 text-white">Lihat menu</button>
</div>
```
! Pemberitahuan tidak dibacakan | Elemen `role="status"` dibuat bersamaan dengan isinya. | Pembaca layar hanya memantau elemen yang sudah ada. | Siapkan wadah kosongnya sejak awal, lalu isi teksnya.
?? tw-pesan-label | tulis | Label status | 20
Buat `<span>` bertuliskan `Habis`: bentuk pil, latar `rose-100`, tulisan `rose-900`, padding mendatar 2 dan tegak 1, ukuran `xs`.
```solve
<span class="rounded-full bg-rose-100 px-2 py-1 text-xs text-rose-900">Habis</span>
```
@ span.rounded-full = Habis :: Bentuk pil bertuliskan Habis
@ span.bg-rose-100.text-rose-900 :: Warnanya benar
@ span.px-2.py-1.text-xs :: Ukurannya benar
* Bentuk pil memakai `rounded-full`.
