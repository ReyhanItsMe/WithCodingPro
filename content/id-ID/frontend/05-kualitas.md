# Kualitas
## fe-tema | Tema terang dan gelap | Pilihan yang diingat, tanpa kedipan putih. | 15 | color-scheme,light-dark,prefers-scheme,theme-color
Banyak orang sudah memilih tema di perangkatnya. Ikuti itu dulu, lalu sediakan pilihan untuk mengubahnya.
```live
<fieldset id="tema">
  <legend>Tema</legend>
  <label><input type="radio" name="t" value="sistem" checked> Sistem</label>
  <label><input type="radio" name="t" value="terang"> Terang</label>
  <label><input type="radio" name="t" value="gelap"> Gelap</label>
</fieldset>
<article class="kartu"><h2>Kopi susu</h2><p>Dingin, dengan gula aren.</p></article>
---
const akar = document.documentElement;

function pasang(tema) {
  if (tema === "sistem") delete akar.dataset.tema;
  else akar.dataset.tema = tema;
}
document.querySelector("#tema").addEventListener("change", (e) => pasang(e.target.value));
---
:root {
  color-scheme: light dark;
  --latar: light-dark(#f8fafc, #0b1120);
  --kertas: light-dark(#ffffff, #1e293b);
  --tinta: light-dark(#0f172a, #f1f5f9);
}
:root[data-tema="terang"] { color-scheme: light; }
:root[data-tema="gelap"] { color-scheme: dark; }
body { background: var(--latar); color: var(--tinta); }
fieldset { display: flex; flex-wrap: wrap; gap: 4px 16px; border: 1px solid; border-radius: 10px; }
label { min-height: 40px; display: flex; align-items: center; gap: 6px; }
.kartu { margin-top: 16px; padding: 16px; border-radius: 12px; background: var(--kertas); }
.kartu h2 { margin: 0; font-size: 1.2rem; }
```
: color-scheme :: Tombol, isian, dan bilah gulir bawaan ikut berubah.
: light-dark(a, b) :: Memilih warna menurut tema yang sedang berlaku.
: data-tema :: Pilihan pengguna. Tanpa atribut ini, ikut perangkat.
### Tanpa kedipan
Kalau tema dipasang setelah halaman tampil, layar gelap berkedip putih dulu. Baca pilihannya **sebelum** isi digambar, dengan skrip kecil di `<head>`:
```html
<script>
  try {
    const tema = localStorage.getItem("tema");
    if (tema === "terang" || tema === "gelap") document.documentElement.dataset.tema = tema;
  } catch {}
</script>
<link rel="stylesheet" href="css/dasar.css">
```
Skrip ini sengaja bukan modul, karena modul berjalan setelah HTML selesai dibaca.
### Warna gelap yang nyaman
- Jangan hitam pekat dengan putih pekat. Pakai kelabu kebiruan yang sangat gelap.
- Bayangan hampir tidak terlihat. Bedakan lapisan dengan warna yang sedikit lebih terang.
- Periksa kontras di **kedua** tema: minimal 4,5 banding 1 untuk teks biasa.
- Logo hitam perlu versi terang.
### Ringkasan
- Ikuti perangkat, lalu hormati pilihan pengguna.
- Semua warna lewat variabel.
- Pasang tema sebelum halaman digambar.
?? fe-tema-pasang | tulis | Memasang tema | 35
Tulis `pasang(tema)`. `"terang"` dan `"gelap"` disimpan di `data-tema` pada `<html>`. Nilai lain menghapus atributnya.
```page
<main id="wadah"></main>
```
```solve
function pasang(tema) {
  if (tema === "terang" || tema === "gelap") document.documentElement.dataset.tema = tema;
  else delete document.documentElement.dataset.tema;
}
```
= (() => { pasang("gelap"); return document.documentElement.dataset.tema; })() ==> "gelap"
= (() => { pasang("gelap"); pasang("sistem"); return document.documentElement.hasAttribute("data-tema"); })() ==> false :: Kembali ikut perangkat
= (() => { pasang("ngawur"); return document.documentElement.hasAttribute("data-tema"); })() ==> false :: Nilai aneh diabaikan
* `delete el.dataset.tema` menghapus atributnya.
?? fe-tema-warna | isi | Warna dua tema | 25 | css
Lengkapi supaya warnanya menyesuaikan tema perangkat.
```page
<p>Halo</p>
```
```start
:root {
  color-scheme: ___ ___;
  --tinta: ___(#0f172a, #f1f5f9);
}
body { color: var(--tinta); }
```
```solve
:root {
  color-scheme: light dark;
  --tinta: light-dark(#0f172a, #f1f5f9);
}
body { color: var(--tinta); }
```
~ color-scheme: light dark; :: Mendukung kedua tema
~ light-dark(#0f172a, #f1f5f9) :: Memilih warna menurut tema
* Nama fungsinya gabungan kedua kata itu.
## fe-gerak | Gerak yang punya alasan | Transisi masuk, perpindahan tampilan, dan menghormati pengaturan. | 16 | starting-style,view-transition,waapi,reduced-motion
Gerak membantu saat menjelaskan **dari mana** sesuatu datang atau **apa** yang berubah. Selain itu, gerak hanya menambah waktu tunggu.
### Masuk dengan halus
```live
<button id="tambah">Tambah catatan</button>
<ul id="daftar"></ul>
---
let nomor = 1;
document.querySelector("#tambah").addEventListener("click", () => {
  const li = document.createElement("li");
  li.textContent = `Catatan ${nomor++}`;
  document.querySelector("#daftar").prepend(li);
});
---
button { min-height: 44px; padding: 0 16px; }
ul { list-style: none; padding: 0; }
li { padding: 12px 16px; margin-bottom: 8px; border-radius: 10px; background: white; transition: opacity .25s, translate .25s; }
@starting-style { li { opacity: 0; translate: 0 -10px; } }
```
`@starting-style` memberi tahu dari mana elemen baru mulai. JavaScript-nya tidak tahu apa-apa soal animasi.
### Perpindahan tampilan
**View transition** memotret layar sebelum dan sesudah, lalu menggerakkan perbedaannya.
```live
<button id="acak">Balik urutan</button>
<ul id="daftar"><li style="view-transition-name: kopi">Kopi</li><li style="view-transition-name: teh">Teh</li><li style="view-transition-name: roti">Roti</li></ul>
---
const daftar = document.querySelector("#daftar");

function balik() {
  daftar.append(...[...daftar.children].reverse());
}
document.querySelector("#acak").addEventListener("click", () => {
  if (document.startViewTransition) document.startViewTransition(balik);
  else balik();
});
---
button { min-height: 44px; padding: 0 16px; }
ul { list-style: none; padding: 0; }
li { padding: 12px 16px; margin-bottom: 8px; border-radius: 10px; background: white; }
```
: view-transition-name :: Nama unik per elemen, supaya browser tahu “Kopi” yang lama sama dengan yang baru.
: startViewTransition(balik) :: Menjalankan perubahan di antara dua potret.
: else balik() :: Browser lama tetap berfungsi, hanya tanpa gerak.
Antar dua halaman HTML biasa pun bisa, cukup dengan CSS di kedua halaman:
```css
@view-transition { navigation: auto; }
```
### Gerak dari JavaScript
```js
kartu.animate(
  [{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }],
  { duration: 250, iterations: 2 },
);
```
Cocok untuk gerak sekali jalan, seperti isian yang salah.
### Hormati pengaturan
```css
@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after { animation-duration: .01ms !important; transition-duration: .01ms !important; }
}
```
Bagi sebagian orang, gerakan besar di layar menyebabkan pusing dan mual.
### Ukuran yang pas
: 100 sampai 200 ms :: Tombol, warna, dan sorotan.
: 200 sampai 350 ms :: Panel, dialog, dan daftar.
: Lebih dari 500 ms :: Hampir selalu terasa lambat.
Gerakkan `transform` dan `opacity`. Menggerakkan `width` atau `top` memaksa browser menghitung ulang tata letak.
?? fe-gerak-aman | tulis | Perubahan dengan cadangan | 40
Tulis `ganti(dok, ubah)`. Kalau `dok.startViewTransition` ada, panggil dengan `ubah`. Kalau tidak, jalankan `ubah()` langsung.
```solve
function ganti(dok, ubah) {
  if (dok.startViewTransition) dok.startViewTransition(ubah);
  else ubah();
}
```
= (() => { let n = 0; ganti({}, () => n++); return n; })() ==> 1 :: Browser lama tetap berubah
= (() => { const jejak = []; ganti({ startViewTransition(f) { jejak.push("transisi"); f(); } }, () => jejak.push("ubah")); return jejak; })() ==> ["transisi","ubah"]
* Kirim fungsinya, jangan memanggilnya.
?? fe-gerak-css | perbaiki | Gerak yang tersendat | 30 | css
Panel ini menggerakkan `left`, sehingga mudah tersendat di HP. Ganti dengan `transform`.
```page
<div class="panel buka">Menu</div>
```
```start
.panel { position: fixed; left: -300px; transition: left .25s; }
.panel.buka { left: 0; }
```
```solve
.panel { position: fixed; transform: translateX(-300px); transition: transform .25s; }
.panel.buka { transform: none; }
```
~ transform: translateX(-300px); :: Digeser dengan transform
~ transition: transform .25s; :: Transisinya mengikuti
!~ left: :: Tidak lagi memakai left
* Keadaan terbuka cukup `transform: none`.
## fe-gambar | Gambar yang ringan | Ukuran yang tepat untuk setiap layar, tanpa halaman melompat. | 15 | img,srcset,picture,lcp,aspect
Gambar sering menjadi bagian terberat halaman. Foto 4 MB dari kamera, ditampilkan selebar 300 piksel, membuang kuota dan waktu.
### Satu gambar, beberapa ukuran
```html
<img
  src="gambar/kopi-800.webp"
  srcset="gambar/kopi-400.webp 400w, gambar/kopi-800.webp 800w, gambar/kopi-1600.webp 1600w"
  sizes="(min-width: 700px) 50vw, 100vw"
  width="800" height="500"
  alt="Segelas kopi susu dingin di meja kayu"
  loading="lazy" decoding="async">
```
: srcset :: Daftar file dan lebar aslinya. **Browser** yang memilih.
: sizes :: Seberapa lebar gambar itu akan tampil. Di layar 700px ke atas, setengah layar.
: width dan height :: Perbandingan ukurannya. Tempatnya sudah disediakan sebelum gambar tiba.
: loading="lazy" :: Baru dimuat saat hampir terlihat.
> Jangan memakai `loading="lazy"` untuk gambar besar di bagian paling atas. Di sana, pakai `fetchpriority="high"`.
### Mengapa width dan height tetap ditulis?
```banding html
<img src="kopi.webp" alt="Kopi">
---
<img src="kopi.webp" alt="Kopi" width="800" height="500">
<style>img { max-width: 100%; height: auto; }</style>
---
Tanpa ukuran, tulisan di bawahnya melompat turun begitu gambar tiba, dan orang menekan tombol yang salah.
```
### Gambar berbeda untuk layar berbeda
```html
<picture>
  <source media="(min-width: 800px)" srcset="gambar/kedai-lebar.avif" type="image/avif">
  <source media="(min-width: 800px)" srcset="gambar/kedai-lebar.webp">
  <img src="gambar/kedai-tegak.webp" alt="Suasana kedai di pagi hari" width="600" height="800">
</picture>
```
`<img>` di dalamnya wajib ada, karena dialah yang sebenarnya ditampilkan.
### Memotong tanpa gepeng
```demo
<div class="baris"><img class="gepeng" alt="Dipaksa"><img class="pas" alt="Dipotong"></div>
---
.baris { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
img { width: 100%; height: 160px; border-radius: 10px; }
.gepeng { object-fit: fill; }
.pas { object-fit: cover; }
```
### Memilih format
: AVIF atau WebP :: Foto. Biasanya jauh lebih kecil daripada JPG.
: SVG :: Ikon dan logo. Tajam di semua ukuran.
: PNG :: Tangkapan layar yang butuh ketepatan.
: MP4 atau WebM :: Pengganti GIF, dengan ukuran jauh lebih kecil.
### Teks alternatif
Tulis apa yang disampaikan gambarnya. Kalau hanya hiasan, tulis `alt=""` supaya dilewati. Jangan menghapus atributnya, karena sebagian pembaca layar akan membacakan nama filenya.
### Ringkasan
- Kirim ukuran yang dibutuhkan, bukan aslinya.
- Selalu tulis `width`, `height`, dan `alt`.
?? fe-gambar-html | tulis | Gambar yang benar | 35 | html
Tulis `<img>` untuk `teh.webp` berukuran 600 kali 400, dengan keterangan “Secangkir teh melati”, dan dimuat saat hampir terlihat.
```solve
<img src="teh.webp" alt="Secangkir teh melati" width="600" height="400" loading="lazy">
```
@ img[src="teh.webp"] :: Filenya benar
@ img[alt="Secangkir teh melati"] :: Ada keterangannya
@ img[width="600"][height="400"] :: Tempatnya disediakan
@ img[loading="lazy"] :: Dimuat saat diperlukan
* `width` dan `height` ditulis tanpa `px`.
?? fe-gambar-srcset | tulis | Menyusun srcset | 35
Tulis `srcset(nama, lebar)`. `srcset("kopi", [400, 800])` menghasilkan `"kopi-400.webp 400w, kopi-800.webp 800w"`.
```solve
function srcset(nama, lebar) {
  return lebar.map((l) => `${nama}-${l}.webp ${l}w`).join(", ");
}
```
= srcset("kopi", [400, 800]) ==> "kopi-400.webp 400w, kopi-800.webp 800w"
= srcset("teh", [320]) ==> "teh-320.webp 320w"
* `map` lalu `join(", ")`.
## fe-akses | Bisa dipakai semua orang | Keyboard, fokus, nama, dan cara memeriksanya sendiri. | 17 | wcag,aria-label,focus-visible,inert
Aksesibilitas bukan tambahan untuk segelintir orang. Tangan yang sedang menggendong bayi, layar di bawah terik matahari, dan mouse yang rusak semuanya memerlukannya.
### Lima pemeriksaan singkat
1. **Lepas mouse.** Pakai Tab, Shift+Tab, Enter, Spasi, dan Escape. Bisakah semuanya selesai?
2. **Lihat fokusnya.** Selalu tahu kamu sedang di mana?
3. **Perbesar 200%.** Ada yang terpotong atau bertumpuk?
4. **Bayangkan tanpa warna.** Apakah galat masih terbaca tanpa merah?
5. **Nyalakan pembaca layar**: TalkBack, VoiceOver, atau NVDA. Apakah tombol ikon punya nama?
Alat seperti Lighthouse dan axe hanya menemukan sebagian masalah. Lima langkah di atas melengkapinya.
### Fokus yang terlihat
```demo
<p>Klik di sini, lalu tekan Tab.</p>
<button class="buruk">Fokus hilang</button>
<button class="baik">Fokus terlihat</button>
---
button { min-height: 48px; padding: 0 16px; margin: 0 8px 8px 0; border: 0; border-radius: 10px; background: #1e293b; color: white; font: inherit; }
.buruk:focus { outline: none; }
.baik:focus-visible { outline: 3px solid #b45309; outline-offset: 3px; }
```
`:focus-visible` muncul untuk pengguna keyboard, dan biasanya tidak saat tombol ditekan dengan mouse.
### Setiap kontrol punya nama
```banding html
<button><svg>…</svg></button>
---
<button aria-label="Hapus Kopi susu"><svg aria-hidden="true">…</svg></button>
---
Pembaca layar mengucapkan “tombol” saja untuk versi pertama. Sebutkan juga **apa** yang dihapus, karena tombolnya berulang di setiap baris.
```
### Aturan pertama ARIA
**Jangan memakai ARIA kalau elemen HTML sudah ada.** `role="button"` pada `<div>` hanya mengubah sebutannya. Fokus, Enter, dan Spasi tetap harus kamu tulis sendiri.
### Fokus setelah sesuatu hilang
Pengguna menekan **Hapus** di baris ketiga. Barisnya hilang bersama tombol yang sedang difokus, sehingga fokusnya ikut lenyap. Pindahkan sendiri:
```js
const berikut = baris.nextElementSibling ?? baris.previousElementSibling;
baris.remove();
(berikut?.querySelector("button") ?? judulDaftar).focus();
```
Supaya judul bisa menerima fokus lewat kode, beri `tabindex="-1"`.
### Mematikan satu bagian
```html
<main inert>…</main>
```
`inert` membuat seluruh isinya tidak bisa diklik maupun difokus. Berguna untuk panel samping buatan sendiri. `<dialog>` dengan `showModal()` sudah melakukannya.
### Angka yang perlu diingat
: 4,5 banding 1 :: Kontras minimal teks biasa.
: 3 banding 1 :: Kontras minimal teks besar, garis isian, dan ikon.
: 24 piksel :: Ukuran sentuh minimal menurut WCAG 2.2. Usahakan 44 sampai 48.
### Ringkasan
- Coba sendiri tanpa mouse.
- HTML yang benar mengerjakan sebagian besar tugasnya.
- Jangan pernah kehilangan fokus.
?? fe-akses-fokus | tulis | Fokus setelah menghapus | 50
Tulis `hapusBaris(li)`. Hapus barisnya, lalu fokus ke tombol di baris berikutnya. Kalau tidak ada, baris sebelumnya. Kalau daftarnya habis, fokus ke `#judul`.
```page
<h2 id="judul" tabindex="-1">Catatan</h2>
<ul><li><button id="b1">Hapus 1</button></li><li><button id="b2">Hapus 2</button></li><li><button id="b3">Hapus 3</button></li></ul>
```
```solve
function hapusBaris(li) {
  const lain = li.nextElementSibling ?? li.previousElementSibling;
  li.remove();
  (lain?.querySelector("button") ?? document.querySelector("#judul")).focus();
}
```
= (() => { const id = []; HTMLElement.prototype.focus = function () { if (this.isConnected) id.push(this.id); }; for (const b of ["b2", "b3", "b1"]) hapusBaris(document.querySelector(`#${b}`).closest("li")); return id; })() ==> ["b3","b1","judul"] :: Fokus selalu punya tempat
* Cari tetangganya sebelum barisnya dihapus.
?? fe-akses-nama | perbaiki | Tombol tanpa nama | 30 | html
Beri nama “Tutup” pada tombol ikon, hubungkan label dengan isiannya, dan beri keterangan kosong pada gambar hiasan.
```start
<button>✕</button>
<label>Cari</label>
<input id="cari">
<img src="garis.svg">
```
```solve
<button aria-label="Tutup">✕</button>
<label for="cari">Cari</label>
<input id="cari">
<img src="garis.svg" alt="">
```
@ button[aria-label="Tutup"] :: Tombolnya punya nama
@ label[for="cari"] :: Label terhubung dengan isian
@ img[alt=""] :: Hiasan dilewati pembaca layar
* `alt=""` berbeda dari tidak menulis `alt`.
## fe-cepat | Halaman yang cepat | Mengukur dulu, lalu memperbaiki yang paling berpengaruh. | 16 | vitals,lcp,webdev-inp,cls,preload,content-vis
Rasa cepat diukur dengan tiga angka: **LCP** (isi utama tampil, 2,5 detik atau kurang), **INP** (layar menanggapi, 200 milidetik atau kurang), dan **CLS** (isi tidak melompat, 0,1 atau kurang).
### Mengukur
1. Buka DevTools, lalu tab **Lighthouse** atau **Performance**.
2. Pakai jendela penyamaran, supaya ekstensi tidak ikut terhitung.
3. Aktifkan perlambatan CPU dan jaringan. HP pengguna sering jauh lebih lambat daripada laptopmu.
4. Ulangi beberapa kali, karena hasilnya berubah-ubah.
Angka dari pengguna sungguhan lebih penting daripada nilai Lighthouse. PageSpeed Insights menampilkannya untuk situs yang cukup ramai.
### Memperbaiki LCP
- Kirim gambar utama dengan ukuran yang tepat, tanpa `lazy`.
- Muat font sesedikit mungkin, dengan `font-display: swap`.
- Tulis isi utama langsung di HTML, jangan menunggu `fetch`.
```html
<link rel="preload" as="image" href="gambar/utama.webp" fetchpriority="high">
<script type="module" src="js/main.js"></script>
```
### Memperbaiki INP
```banding js
input.addEventListener("input", () => {
  gambarSeribuBaris(saring(input.value));
});
---
input.addEventListener("input", tunda(() => {
  gambarSeribuBaris(saring(input.value).slice(0, 50));
}, 150));
---
Kerjakan lebih sedikit dalam satu ketikan: tunda, dan batasi yang digambar.
```
### Menyentuh DOM sekali saja
```banding js
for (const m of menu) {
  daftar.append(baris(m));
  tinggi = daftar.offsetHeight;
}
---
daftar.append(...menu.map(baris));
const tinggi = daftar.offsetHeight;
---
Membaca ukuran di antara perubahan memaksa browser menghitung tata letak berulang kali.
```
### Melewati yang tidak terlihat
```css
.bagian { content-visibility: auto; contain-intrinsic-size: auto 600px; }
```
Browser menunda pekerjaan untuk bagian yang masih jauh di bawah. Angka kedua adalah perkiraan tingginya, supaya bilah gulir tidak melompat.
### Mengurangi JavaScript
Setiap paket harus diunduh, dibaca, dan dijalankan. Tanyakan sebelum memasang:
: Tanggal dan angka :: `Intl` sudah ada di browser.
: Kotak dialog dan menu :: `<dialog>` dan `popover`.
: Menyalin objek :: `structuredClone`.
: Grafik di satu halaman :: Muat dengan `import()` saat dibuka saja.
### Ringkasan
- Ukur, perbaiki satu hal, ukur lagi.
- Mulai dari gambar dan JavaScript.
?? fe-cepat-nilai | tulis | Menilai hasil ukur | 35
Tulis `nilai({ lcp, inp, cls })` dengan `lcp` dalam detik dan `inp` dalam milidetik. Kembalikan nama ukuran yang melewati batas baik, dengan urutan `lcp`, `inp`, `cls`.
```solve
function nilai(ukur) {
  const batas = { lcp: 2.5, inp: 200, cls: 0.1 };
  return Object.keys(batas).filter((k) => ukur[k] > batas[k]);
}
```
= nilai({ lcp: 2.5, inp: 200, cls: 0.1 }) ==> [] :: Tepat di batas masih baik
= nilai({ lcp: 4, inp: 90, cls: 0.3 }) ==> ["lcp","cls"]
* Simpan batasnya di satu objek.
?? fe-cepat-sekali | perbaiki | Terlalu sering menyentuh halaman | 40
Setiap putaran menyentuh halaman lagi. Ubah supaya `replaceChildren` atau `append` pada daftarnya hanya dipanggil satu kali.
```page
<ul id="daftar"></ul>
```
```start
function gambar(menu) {
  const daftar = document.querySelector("#daftar");
  daftar.innerHTML = "";
  for (const nama of menu) {
    const li = document.createElement("li");
    li.textContent = nama;
    daftar.append(li);
  }
}
```
```solve
function gambar(menu) {
  const daftar = document.querySelector("#daftar");
  daftar.replaceChildren(...menu.map((nama) => {
    const li = document.createElement("li");
    li.textContent = nama;
    return li;
  }));
}
```
= (() => { const d = document.querySelector("#daftar"); let n = 0; for (const f of ["append", "replaceChildren", "appendChild"]) { const asli = d[f]; d[f] = function (...x) { n++; return asli.apply(this, x); }; } gambar(["a", "b", "c"]); return [n, d.children.length]; })() ==> [1,3] :: Tiga baris, satu perubahan
* Kumpulkan dengan `map`, lalu pasang sekaligus.
## fe-uji | Menguji antarmuka | Fungsi murni, lalu alur pengguna di browser sungguhan. | 16 | playwright-start,playwright-loc,node-test
Memeriksa sepuluh halaman dengan tangan setiap kali berubah tidak akan bertahan lama. Biarkan komputer yang mengulanginya.
### Lapisan pertama: fungsi murni
Karena hitungan dipisahkan dari tampilan, pengujiannya tidak butuh browser.
```js
import test from "node:test";
import assert from "node:assert/strict";

const total = (isi) => isi.reduce((a, b) => a + b.harga * b.jumlah, 0);

test("keranjang kosong bernilai nol", () => {
  assert.equal(total([]), 0);
});
test("harga dikali jumlah", () => {
  assert.equal(total([{ harga: 18000, jumlah: 2 }]), 36000);
});
```
Simpan sebagai `hitung.test.js`, lalu jalankan:
```bash
node --test
```
```out
✔ keranjang kosong bernilai nol (2.614767ms)
✔ harga dikali jumlah (0.375047ms)
ℹ tests 2
ℹ pass 2
ℹ fail 0
```
### Lapisan kedua: alur pengguna
**Playwright** membuka browser sungguhan, lalu mengeklik dan mengetik seperti orang.
```bash
npm init playwright@latest
npx playwright test
npx playwright test --ui
```
```js
import { test, expect } from "@playwright/test";

test("menambah kopi ke keranjang", async ({ page }) => {
  await page.goto("http://localhost:3000");
  await page.getByRole("button", { name: "Tambah Kopi susu" }).click();
  await expect(page.getByRole("status")).toHaveText("1 barang, Rp18.000");
});
```
: getByRole :: Mencari seperti pengguna: tombol bernama “Tambah Kopi susu”. Kalau tidak ketemu, kemungkinan pembaca layar pun kesulitan.
: toHaveText :: Menunggu otomatis sampai tulisannya muncul. Tidak perlu jeda buatan.
```banding js
await page.locator("div > div:nth-child(3) > button.btn-2").click();
---
await page.getByRole("button", { name: "Hapus" }).click();
---
Versi pertama rusak setiap kali susunan HTML berubah, walaupun fiturnya masih benar.
```
### Apa yang layak diuji?
1. Alur yang menghasilkan uang atau menyimpan data: masuk, memesan, membayar.
2. Bug yang pernah terjadi, supaya tidak kembali.
3. Kasus pinggir: kosong, gagal, dan sangat panjang.
Mulai dari satu alur terpenting. Lima tes yang dipercaya lebih berguna daripada seratus yang sering gagal tanpa sebab.
### Meniru kegagalan server
```js
await page.route("**/api/menu", (rute) => rute.fulfill({ status: 500 }));
await page.goto("http://localhost:3000");
await expect(page.getByText("Menu gagal dimuat")).toBeVisible();
```
Keadaan gagal jarang terlihat saat mencoba sendiri. Cara ini memastikan pesannya benar-benar muncul.
### Ringkasan
- Fungsi murni diuji di Node.js, alur diuji di browser.
- Cari elemen lewat peran dan namanya.
?? fe-uji-kasus | tulis | Fungsi yang mudah diuji | 40
Tulis `ringkas(isi)` untuk keranjang. Kosong: `"Keranjang kosong"`. Selain itu `"3 barang, Rp46.000"`, dengan jumlah seluruh barang dan total memakai pemisah ribuan titik.
```solve
function ringkas(isi) {
  if (isi.length === 0) return "Keranjang kosong";
  const barang = isi.reduce((a, b) => a + b.jumlah, 0);
  const total = isi.reduce((a, b) => a + b.harga * b.jumlah, 0);
  return `${barang} barang, Rp${total.toLocaleString("id-ID")}`;
}
```
= ringkas([]) ==> "Keranjang kosong"
= ringkas([{ harga: 18000, jumlah: 2 }, { harga: 10000, jumlah: 1 }]) ==> "3 barang, Rp46.000"
* Dua `reduce`: satu untuk jumlah, satu untuk total.
?? fe-uji-locator | perbaiki | Pencari yang rapuh | 30
Ganti pencarian menurut susunan dengan peran tombol bernama `Kirim`.
```start
await page.locator("form > div:nth-child(4) > button").click();
```
```solve
await page.getByRole("button", { name: "Kirim" }).click();
```
~ getByRole("button", { name: "Kirim" }) :: Dicari lewat peran dan nama
!~ nth-child :: Tidak bergantung pada susunan
* `getByRole` menerima peran, lalu objek berisi `name`.
## fe-luring | Terpasang dan bisa luring | Manifest, service worker, dan strategi cache. | 17 | manifest,sw,sw-use,pwa
**PWA** adalah situs biasa yang bisa dipasang di layar utama HP dan tetap terbuka tanpa internet. Bahan utamanya dua file.
### Manifest: identitas aplikasi
```json
{
  "name": "Kedai Sabrina",
  "short_name": "Kedai",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#f8fafc",
  "theme_color": "#b45309",
  "icons": [
    { "src": "/ikon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/ikon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```
```html
<link rel="manifest" href="/manifest.webmanifest">
```
### Service worker: perantara jaringan
Skrip ini berjalan terpisah dari halaman, dan bisa menjawab permintaan dari simpanan.
```js
// sw.js, di folder paling atas
const CACHE = "kedai-v3";
const DASAR = ["/", "/css/dasar.css", "/js/main.js", "/luring.html"];

addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(DASAR)));
});

addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((nama) => Promise.all(nama.filter((n) => n.startsWith("kedai-") && n !== CACHE).map((n) => caches.delete(n)))));
});

addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).catch(() => caches.match("/luring.html")));
    return;
  }
  e.respondWith(caches.match(e.request).then((ada) => ada ?? fetch(e.request)));
});
```
```js
// main.js
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js");
```
: install :: Menyimpan file dasar.
: activate :: Membuang simpanan versi lama.
: fetch :: Halaman diambil dari jaringan dulu. File lain dari simpanan dulu.
### Memilih strategi
: Simpanan dulu :: File yang namanya berubah setiap rilis, font, dan ikon.
: Jaringan dulu :: Halaman dan data yang harus segar.
: Tampilkan lama, perbarui diam-diam :: Avatar atau daftar yang boleh sedikit terlambat.
> Service worker yang salah bisa menahan pengguna di versi lama. Ganti nama `CACHE` setiap rilis, dan jangan menyimpan data pribadi di sana.
### Mencoba di komputer
Service worker hanya berjalan di HTTPS atau `localhost`. Di DevTools, buka **Application**, centang **Update on reload** saat mengembangkan, dan pakai **Offline** untuk mencoba tanpa jaringan.
### Memberi tahu pengguna
```js
const kabari = () => { document.querySelector("#jaringan").hidden = navigator.onLine; };
addEventListener("online", kabari);
addEventListener("offline", kabari);
kabari();
```
`navigator.onLine` hanya tahu ada sambungan atau tidak. Wifi tanpa internet tetap dianggap tersambung, jadi `fetch` harus tetap siap gagal.
### Ringkasan
- Manifest untuk identitas, service worker untuk luring.
- Halaman dari jaringan dulu, aset dari simpanan dulu.
! Pengguna masih melihat versi lama | Service worker melayani simpanan lama. | Nama cache tidak diganti. | Naikkan versinya, dan hapus yang lama di `activate`.
?? fe-luring-strategi | tulis | Jaringan dulu | 50
Tulis `async jaringanDulu(ambil, simpanan, kunci)`. Coba `await ambil()`, simpan hasilnya ke `simpanan` (sebuah `Map`), lalu kembalikan. Kalau gagal, kembalikan isi simpanan. Kalau simpanan juga kosong, lempar galat aslinya.
```solve
async function jaringanDulu(ambil, simpanan, kunci) {
  try {
    const hasil = await ambil();
    simpanan.set(kunci, hasil);
    return hasil;
  } catch (galat) {
    if (simpanan.has(kunci)) return simpanan.get(kunci);
    throw galat;
  }
}
```
= (async () => { const s = new Map(); return [await jaringanDulu(async () => "baru", s, "a"), s.get("a")]; })() ==> ["baru","baru"]
= jaringanDulu(async () => { throw new Error("putus"); }, new Map([["a", "lama"]]), "a") ==> "lama" :: Luring memakai simpanan
= jaringanDulu(async () => { throw new Error("putus"); }, new Map(), "a").catch((e) => e.message) ==> "putus" :: Tanpa simpanan, galatnya diteruskan
* Dua keadaan gagal ditangani di dalam `catch`.
?? fe-luring-bersih | tulis | Membuang versi lama | 30
Tulis `usang(nama, kini)` yang mengembalikan nama cache berawalan `kedai-` selain `kini`. Cache milik yang lain jangan disentuh.
```solve
function usang(nama, kini) {
  return nama.filter((n) => n.startsWith("kedai-") && n !== kini);
}
```
= usang(["kedai-v1", "kedai-v2", "kedai-v3", "lain-v1"], "kedai-v3") ==> ["kedai-v1","kedai-v2"]
= usang(["kedai-v3"], "kedai-v3") ==> []
* Dua syarat di dalam `filter`.
## fe-rilis | Merilis situsmu | Dari folder di komputer sampai alamat yang bisa dibuka siapa saja. | 15 | gh-pages,cf-pages,netlify,csp,vite-deploy
Situs dari HTML, CSS, dan JavaScript hanyalah kumpulan file. Banyak layanan menampungnya gratis, lengkap dengan HTTPS.
### Sebelum merilis
1. Buka tab **Console**. Tidak boleh ada galat.
2. Coba di HP sungguhan, dengan data seluler.
3. Periksa judul, `description`, ikon, dan gambar untuk dibagikan.
4. Buka alamat yang salah. Apakah ada halaman 404 yang membantu?
5. Pastikan tidak ada kunci rahasia di JavaScript. Semua orang bisa membacanya.
### GitHub Pages
```bash
git add .
git commit -m "Rilis pertama"
git push
```
Di repositori, buka **Settings**, lalu **Pages**, dan pilih cabang `main`. Beberapa menit kemudian situsmu ada di `https://nama.github.io/kedai/`.
```banding html
<link rel="stylesheet" href="/css/dasar.css">
---
<link rel="stylesheet" href="css/dasar.css">
---
Situsmu berada di dalam folder `/kedai/`, sedangkan alamat yang diawali garis miring mencari di paling atas. Akibatnya halaman tampil tanpa gaya setelah dirilis.
```
### Layanan lain
: Cloudflare Workers :: Letakkan file di folder yang ditunjuk `assets`, lalu `npx wrangler deploy`.
: Netlify dan Vercel :: Sambungkan ke GitHub. Setiap `push` dirilis, dan setiap cabang bisa punya alamat percobaan.
: Server sendiri :: Salin foldernya ke Nginx.
### Kalau memakai Vite
```bash
npm run build
npm run preview
```
Yang dirilis adalah folder `dist`, bukan `src`. File di dalamnya sudah dikecilkan dan diberi nama baru setiap berubah.
### Huruf besar dan kecil
Windows biasanya menganggap `Foto.jpg` dan `foto.jpg` sama. Server Linux tidak. Pakai huruf kecil dan tanda hubung untuk semua nama file.
### Header keamanan
```text
Content-Security-Policy: default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
```
**CSP** menolak skrip dari tempat yang tidak kamu izinkan, sehingga XSS yang lolos lebih sulit merugikan. Aturan ini juga menolak skrip yang ditulis langsung di HTML, termasuk skrip tema di `<head>`, kecuali kamu mengizinkannya dengan `nonce` atau `hash`. Di GitHub Pages, sebagian aturannya bisa ditulis di `<meta http-equiv="Content-Security-Policy">`.
### Sesudah merilis
Buka dari jendela penyamaran, jalankan Lighthouse, dan minta satu orang yang belum pernah melihatnya untuk mencoba. Diam saja saat ia mencoba, dan catat di mana ia berhenti.
### Ringkasan
- Alamat relatif dan nama huruf kecil mencegah kejutan.
- Periksa di HP sungguhan.
- Tidak ada rahasia di frontend.
! 404 untuk CSS setelah dirilis | Alamatnya menunjuk ke folder paling atas. | Diawali garis miring. | Pakai alamat relatif, atau atur `base` di Vite.
! Gambar tampil di laptop, tetapi hilang di situs | Besar kecil hurufnya berbeda. | Nama file `Kopi.JPG`, ditulis `kopi.jpg`. | Samakan, dan biasakan huruf kecil.
?? fe-rilis-alamat | perbaiki | Gaya yang hilang | 25 | html
Situs ini dirilis di `https://sabrina.github.io/kedai/`. Perbaiki alamat CSS dan gambarnya.
```start
<link rel="stylesheet" href="/css/dasar.css">
<img src="/gambar/kopi.webp" alt="Kopi">
```
```solve
<link rel="stylesheet" href="css/dasar.css">
<img src="gambar/kopi.webp" alt="Kopi">
```
~ href="css/dasar.css" :: CSS dicari di folder situs
~ src="gambar/kopi.webp" :: Gambar dicari di folder situs
* Hapus garis miring di depan.
?? fe-rilis-nama | tulis | Nama file yang aman | 30
Tulis `rapikan(nama)`. Huruf kecil semua, spasi dan garis bawah menjadi satu tanda hubung. `"Foto Kedai_Baru.JPG"` menjadi `"foto-kedai-baru.jpg"`.
```solve
function rapikan(nama) {
  return nama.trim().toLowerCase().replace(/[\s_]+/g, "-");
}
```
= rapikan("Foto Kedai_Baru.JPG") ==> "foto-kedai-baru.jpg"
= rapikan("  Menu   Pagi.webp ") ==> "menu-pagi.webp" :: Spasi beruntun menjadi satu
* Regex `[\s_]+` menangkap beberapa sekaligus.
