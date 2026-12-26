# Mulai dari sini
## fe-peran | Tiga bahasa, tiga tugas | Menentukan apa yang dikerjakan HTML, CSS, dan JavaScript. | 14 | html-ref,css-ref,js-guide,details
**Frontend** adalah bagian aplikasi yang dilihat dan disentuh pengguna. Kamu sudah mengenal HTML, CSS, dan JavaScript satu per satu. Di kategori ini ketiganya dipakai bersama untuk membuat antarmuka sungguhan, tanpa framework.
: HTML :: **Isi dan artinya.** Judul, tombol, formulir, daftar.
: CSS :: **Tampilan.** Warna, jarak, tata letak, dan gerak kecil.
: JavaScript :: **Perilaku.** Data yang berubah, dan jawaban atas tindakan pengguna.
### Aturan pertama: pakai yang paling sederhana
Sebelum menulis JavaScript, tanyakan: apakah HTML atau CSS sudah bisa?
```banding js
judul.addEventListener("click", () => {
  isi.style.display = isi.style.display === "none" ? "block" : "none";
});
---
<details>
  <summary>Jam buka</summary>
  <p>Setiap hari, 08.00 sampai 21.00.</p>
</details>
---
Versi HTML langsung bisa dipakai dengan keyboard dan pembaca layar, dan tetap berjalan walaupun JavaScript gagal dimuat.
```
### Satu tombol, tiga bahasa
```live
<button id="suka" class="suka" aria-pressed="false">Suka</button>
---
const tombol = document.querySelector("#suka");

tombol.addEventListener("click", () => {
  const aktif = tombol.getAttribute("aria-pressed") === "true";
  tombol.setAttribute("aria-pressed", String(!aktif));
});
---
.suka {
  min-height: 44px;
  padding: 0 20px;
  border: 2px solid #be123c;
  border-radius: 99px;
  background: white;
  color: #be123c;
  font: inherit;
}
.suka[aria-pressed="true"] { background: #be123c; color: white; }
```
1. HTML menyediakan tombol dan keadaannya lewat `aria-pressed`.
2. JavaScript hanya mengubah **keadaan**.
3. CSS memutuskan **seperti apa** keadaan itu terlihat.
Kalau desainnya berubah, kamu cukup menyentuh CSS.
### Jangan menulis tampilan di JavaScript
```banding js
kotak.style.background = "#dc2626";
kotak.style.color = "white";
kotak.style.padding = "12px";
---
kotak.classList.add("galat");
---
Beri nama keadaannya, lalu serahkan tampilannya ke CSS. Nilai yang memang dihitung, seperti posisi seretan, boleh lewat `style.setProperty("--x", …)`.
```
### Siapa mengerjakan apa?
: Tombol berubah saat disentuh :: CSS, dengan `:hover` dan `:active`.
: Kolom wajib diisi :: HTML, dengan `required`.
: Kotak dialog :: HTML `<dialog>`, dibuka oleh JavaScript.
: Menu tetap terlihat saat menggulir :: CSS, dengan `position: sticky`.
: Total harga :: JavaScript, karena bergantung pada data.
: Daftar dari server :: JavaScript.
### Ringkasan
- HTML dulu, lalu CSS, baru JavaScript.
- JavaScript mengubah keadaan, CSS menggambarnya.
- Simpan keadaan di atribut atau class yang jelas namanya.
?? fe-peran-class | perbaiki | Tampilan yang salah tempat | 25
Ganti tiga baris `style` dengan satu class `penuh`.
```page
<p id="kuota">Kuota</p>
```
```start
function tandai() {
  const kuota = document.querySelector("#kuota");
  kuota.style.color = "white";
  kuota.style.background = "crimson";
  kuota.style.padding = "8px";
}
```
```solve
function tandai() {
  const kuota = document.querySelector("#kuota");
  kuota.classList.add("penuh");
}
```
= (() => { tandai(); return document.querySelector("#kuota").className; })() ==> "penuh" :: Class penuh terpasang
!~ .style. :: Tidak ada tampilan di JavaScript
* `classList.add` menambah tanpa menghapus class lain.
?? fe-peran-tombol | tulis | Tombol dua keadaan | 30
Buat tombol `#ikuti` berganti `aria-pressed` antara `"true"` dan `"false"` setiap ditekan.
```page
<button id="ikuti" aria-pressed="false">Ikuti</button>
```
```solve
const ikuti = document.querySelector("#ikuti");
ikuti.addEventListener("click", () => {
  const aktif = ikuti.getAttribute("aria-pressed") === "true";
  ikuti.setAttribute("aria-pressed", String(!aktif));
});
```
= (() => { const b = document.querySelector("#ikuti"); b.click(); const satu = b.getAttribute("aria-pressed"); b.click(); return [satu, b.getAttribute("aria-pressed")]; })() ==> ["true","false"]
* Isi atribut selalu berupa teks, jadi bandingkan dengan `"true"`.
## fe-proyek | Menyusun proyek | Folder, modul, dan server lokal yang rapi sejak awal. | 15 | script,modules,import,cors,vite
Proyek kecil cukup tiga file. Begitu tumbuh, kamu butuh tempat yang jelas untuk setiap hal.
### Susunan yang cukup untuk sebagian besar proyek
```text
kedai/
  index.html
  css/
    dasar.css        warna, huruf, jarak
    tata-letak.css   kerangka halaman
    komponen.css     tombol, kartu, dialog
  js/
    main.js          menyalakan semuanya
    data.js          mengambil dan menyimpan data
    hitung.js        fungsi murni
    tampilan.js      membuat elemen
  gambar/
```
: hitung.js :: Tidak tahu apa pun tentang halaman. Paling mudah diuji.
: tampilan.js :: Menerima data, mengembalikan elemen.
: data.js :: Satu-satunya tempat yang memanggil `fetch` atau `localStorage`.
: main.js :: Menghubungkan ketiganya.
### Kerangka HTML
```html
<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Kedai Sabrina</title>
  <link rel="stylesheet" href="css/dasar.css">
  <link rel="stylesheet" href="css/tata-letak.css">
  <link rel="stylesheet" href="css/komponen.css">
  <script type="module" src="js/main.js"></script>
</head>
<body>
  <main id="aplikasi"></main>
</body>
</html>
```
Skrip dengan `type="module"` otomatis menunggu HTML selesai dibaca, jadi tidak perlu `defer` atau ditaruh di bawah.
### Modul
```js
// js/hitung.js
export const rupiah = (n) => `Rp${n.toLocaleString("id-ID")}`;
export const total = (isi) => isi.reduce((a, b) => a + b.harga * b.jumlah, 0);
```
```js
// js/main.js
import { rupiah, total } from "./hitung.js";

document.querySelector("#total").textContent = rupiah(total([{ harga: 18000, jumlah: 2 }]));
```
Di browser, tulis `./` di depan dan `.js` di belakang. Tanpa keduanya, filenya tidak ditemukan.
### Mengapa harus memakai server lokal?
Membuka file dengan klik ganda memakai alamat `file://`. Browser menolak memuat modul dan data dari sana.
```bash
# Pilih salah satu, lalu buka alamat yang muncul
npx serve
php -S localhost:3000
python3 -m http.server 3000
```
: VS Code :: Pasang ekstensi Live Server, lalu tekan **Go Live**.
: Acode di Android :: Tekan tombol jalankan. Acode menyalakan server kecil sendiri.
: Termux :: Pakai salah satu perintah di atas.
### Kapan memakai Vite?
Kalau proyekmu mulai memakai paket dari npm atau TypeScript. Vite memuat ulang halaman otomatis dan mengecilkan file untuk rilis. HTML, CSS, dan JavaScript-mu tetap sama.
```bash
npm create vite@latest kedai -- --template vanilla
```
### Ringkasan
- Pisahkan hitungan, tampilan, dan data.
- Pakai `type="module"`, dan alamat lengkap dengan `.js`.
- Selalu buka lewat server lokal.
! Failed to resolve module specifier "hitung" | Alamat modulnya tidak lengkap. | Tidak diawali `./`. | Tulis `./hitung.js`.
! blocked by CORS policy: Cross origin requests are only supported for protocol schemes: http, https | Halaman dibuka lewat `file://`. | Tidak memakai server lokal. | Jalankan server, lalu buka `http://localhost`.
! Cannot use import statement outside a module | Skripnya bukan modul. | Lupa `type="module"`. | Tambahkan atribut itu pada `<script>`.
?? fe-proyek-html | isi | Memuat modul | 20 | html
Lengkapi supaya CSS dimuat dan `js/main.js` berjalan sebagai modul.
```start
<link rel="___" href="css/dasar.css">
<script type="___" src="js/main.js"></script>
```
```solve
<link rel="stylesheet" href="css/dasar.css">
<script type="module" src="js/main.js"></script>
```
~ rel="stylesheet" :: CSS dimuat
~ type="module" :: Skrip berjalan sebagai modul
* `rel` menjelaskan hubungan file itu dengan halaman.
?? fe-proyek-murni | perbaiki | Memisahkan hitungan | 35
Fungsi ini menghitung sekaligus menggambar. Pisahkan: `hitungTotal(isi)` hanya mengembalikan angka, dan `tampilkan(isi)` menulisnya ke `#total`.
```page
<p id="total"></p>
```
```start
function tampilkan(isi) {
  let t = 0;
  for (const b of isi) t += b.harga * b.jumlah;
  document.querySelector("#total").textContent = `Rp${t}`;
}
```
```solve
function hitungTotal(isi) {
  return isi.reduce((a, b) => a + b.harga * b.jumlah, 0);
}
function tampilkan(isi) {
  document.querySelector("#total").textContent = `Rp${hitungTotal(isi)}`;
}
```
= hitungTotal([{ harga: 100, jumlah: 2 }, { harga: 50, jumlah: 1 }]) ==> 250
= hitungTotal([]) ==> 0
= (() => { tampilkan([{ harga: 7, jumlah: 3 }]); return document.querySelector("#total").textContent; })() ==> "Rp21"
* `reduce` dengan nilai awal 0.
## fe-desain | Dari gambar desain ke halaman | Membaca desain, memecahnya, lalu membangunnya berurutan. | 17 | custom-prop,grid,flex,clamp
Kamu menerima gambar desain. Dari mana mulainya? Bukan dari baris pertama kode, tetapi dari **membaca** gambarnya.
### Urutan kerja
1. **Tandai kotak-kotaknya.** Bagian besar dulu: kepala, isi, kaki. Lalu bagian di dalamnya.
2. **Beri nama arti**, bukan rupa: `menu`, `kartu`, `harga`. Bukan `kotak-kiri` atau `teks-merah`.
3. **Tulis HTML** seluruhnya tanpa CSS. Halamannya harus sudah masuk akal dibaca dari atas ke bawah.
4. **Catat nilai yang berulang**: warna, ukuran huruf, jarak.
5. **CSS untuk HP** dulu, lalu layar lebar.
6. **Keadaan**: disentuh, fokus, mati, kosong, terlalu panjang.
### Nilai berulang menjadi variabel
```css
:root {
  --latar: #f8fafc;
  --kertas: #ffffff;
  --tinta: #0f172a;
  --redup: #475569;
  --utama: #b45309;
  --jarak: 16px;
  --sudut: 14px;
}
```
Desain yang baik jarang memakai lebih dari lima warna dan lima jarak. Kalau kamu mencatat 14 dan 15 piksel di tempat serupa, hampir pasti maksudnya sama.
### Hasilnya
```demo 340,760
<main class="halaman">
  <h1>Menu hari ini</h1>
  <ul class="daftar">
    <li class="kartu"><h2>Kopi susu</h2><p>Dingin, dengan gula aren.</p><strong>Rp18.000</strong></li>
    <li class="kartu"><h2>Teh melati</h2><p>Hangat, tanpa gula.</p><strong>Rp10.000</strong></li>
    <li class="kartu"><h2>Roti bakar</h2><p>Cokelat dan keju.</p><strong>Rp15.000</strong></li>
  </ul>
</main>
---
:root { --latar: #f8fafc; --kertas: #fff; --tinta: #0f172a; --redup: #475569; --utama: #b45309; --jarak: 16px; --sudut: 14px; }
* { box-sizing: border-box; margin: 0; }
body { background: var(--latar); color: var(--tinta); font: 16px/1.6 system-ui, sans-serif; }
.halaman { max-width: 960px; margin: auto; padding: var(--jarak); }
h1 { font-size: clamp(1.5rem, 1.1rem + 2vw, 2.25rem); line-height: 1.2; margin-bottom: var(--jarak); }
.daftar { list-style: none; padding: 0; display: grid; gap: var(--jarak); grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); }
.kartu { background: var(--kertas); border: 1px solid #e2e8f0; border-radius: var(--sudut); padding: var(--jarak); display: flex; flex-direction: column; gap: 4px; }
.kartu h2 { font-size: 1.1rem; }
.kartu p { color: var(--redup); }
.kartu strong { margin-top: auto; color: var(--utama); }
```
: auto-fit dan minmax :: Jumlah kolom menyesuaikan lebar layar, tanpa media query.
: min(100%, 200px) :: Mencegah kartu melebar keluar di layar yang sangat sempit.
: margin-top: auto :: Harga selalu di dasar kartu, walaupun teksnya beda panjang.
### Flexbox atau grid?
: Flexbox :: Satu arah. Baris tombol, ikon di samping tulisan.
: Grid :: Dua arah, atau kolom yang harus sejajar. Daftar kartu, kerangka halaman.
### Uji dengan isi yang jelek
Gambar desain selalu memakai isi yang pas. Dunia nyata tidak. Coba nama sepanjang tiga baris, harga delapan angka, daftar kosong, foto yang gagal dimuat, dan huruf yang dibesarkan 200%.
```css
.kartu h2 { overflow-wrap: anywhere; }
```
### Ringkasan
- Baca dan beri nama dulu, baru menulis.
- HTML lengkap tanpa CSS adalah pemeriksaan pertama.
- Nilai berulang menjadi variabel.
- Uji dengan isi yang panjang dan kosong.
?? fe-desain-kartu | tulis | HTML dari gambar | 35 | html
Gambarnya: judul besar “Menu”, lalu daftar dua kartu. Setiap kartu berisi nama (judul tingkat dua) dan harga tebal. Tulis HTML-nya dengan `<main>`, `<ul>`, dan class `kartu` pada setiap `<li>`.
```solve
<main>
  <h1>Menu</h1>
  <ul>
    <li class="kartu"><h2>Kopi</h2><strong>Rp18.000</strong></li>
    <li class="kartu"><h2>Teh</h2><strong>Rp10.000</strong></li>
  </ul>
</main>
```
@ main h1 = Menu :: Judul besar ada di dalam main
@2 ul > li.kartu :: Ada dua kartu di dalam daftar
@2 .kartu h2 :: Setiap kartu punya nama
@2 .kartu strong :: Setiap kartu punya harga tebal
* `<h1>` hanya satu, dan nama menu memakai `<h2>`.
?? fe-desain-grid | isi | Kolom otomatis | 30 | css
Lengkapi supaya kartu minimal 180px, dan kolomnya bertambah sendiri di layar lebar.
```page
<ul class="daftar"><li>A</li><li>B</li></ul>
```
```start
.daftar {
  display: ___;
  gap: 16px;
  grid-template-columns: repeat(___, minmax(180px, ___));
}
```
```solve
.daftar {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
}
```
~ display: grid; :: Memakai grid
~ repeat(auto-fit, minmax(180px, 1fr)) :: Kolomnya menyesuaikan lebar
* `1fr` membagi sisa ruang sama rata.
## fe-komponen | Komponen tanpa framework | Fungsi yang menerima data dan mengembalikan elemen. | 17 | create,template,dataset
Kartu yang sama muncul di beranda, pencarian, dan keranjang. Menyalinnya tiga kali berarti memperbaikinya tiga kali. **Komponen** adalah potongan antarmuka yang ditulis sekali.
### Pembantu kecil untuk membuat elemen
```live
<div id="wadah" class="baris"></div>
---
function el(tag, props = {}, ...anak) {
  const e = document.createElement(tag);
  const { data, ...lain } = props;
  Object.assign(e, lain);
  Object.assign(e.dataset, data);
  e.append(...anak);
  return e;
}

function Kartu({ id, nama, harga, habis }) {
  return el("article", { className: "kartu", data: { id } },
    el("h3", { textContent: nama }),
    el("p", { textContent: `Rp${harga.toLocaleString("id-ID")}` }),
    el("button", { type: "button", textContent: habis ? "Habis" : "Tambah", disabled: habis }),
  );
}

const menu = [
  { id: 1, nama: "Kopi susu", harga: 18000, habis: false },
  { id: 2, nama: "Teh <i>melati</i>", harga: 10000, habis: true },
];
document.querySelector("#wadah").append(...menu.map(Kartu));
---
.baris { display: grid; gap: 12px; }
.kartu { padding: 16px; border: 1px solid #cbd5e1; border-radius: 12px; background: white; }
.kartu h3, .kartu p { margin: 0 0 8px; }
.kartu button { min-height: 44px; padding: 0 16px; }
```
1. `el` membuat elemen, mengisi propertinya, lalu memasukkan anak-anaknya.
2. `Kartu` menerima satu objek dan mengembalikan satu elemen. Ia tidak mencari apa pun di halaman.
3. Nama kedua berisi tag, dan tampil sebagai tulisan biasa karena memakai `textContent`.
> `Object.assign` mengisi **properti**, jadi class ditulis `className` dan `for` pada label ditulis `htmlFor`. Atribut seperti `aria-label` tersedia sebagai `ariaLabel`.
### Cara lain: template di HTML
Kalau isinya banyak, bentuknya lebih enak dibaca di HTML.
```html
<template id="tpl-kartu">
  <article class="kartu">
    <h3></h3>
    <p></p>
    <button type="button">Tambah</button>
  </article>
</template>
```
```js
const tpl = document.querySelector("#tpl-kartu");

function Kartu({ nama, harga }) {
  const kartu = tpl.content.cloneNode(true).firstElementChild;
  kartu.querySelector("h3").textContent = nama;
  kartu.querySelector("p").textContent = `Rp${harga}`;
  return kartu;
}
```
### Komponen memberi tahu, bukan memutuskan
Kartu tidak perlu tahu tentang keranjang. Biarkan ia mengabari bahwa tombolnya ditekan.
```banding js
tombol.onclick = () => { keranjang.push(id); hitungTotal(); };
---
function Kartu({ nama, onTambah }) {
  return el("button", { type: "button", textContent: `Tambah ${nama}`, onclick: onTambah });
}
---
Versi kedua bisa dipakai di halaman mana pun. Pemakainya yang menentukan apa yang terjadi.
```
### Menamai class CSS
```css
.kartu { }
.kartu-judul { }
.kartu.habis { opacity: .6; }
```
Awali dengan nama komponennya, supaya `.judul` di kartu tidak bentrok dengan `.judul` di halaman.
### Ringkasan
- Komponen: data masuk, elemen keluar.
- Isi teks lewat `textContent`.
- Kabari pemakainya lewat fungsi, misalnya `onTambah`.
! Failed to execute 'appendChild' on 'Node': parameter 1 is not of type 'Node' | Yang dimasukkan bukan elemen. | Komponennya lupa `return`. | Kembalikan elemennya.
?? fe-komponen-lencana | tulis | Komponen lencana | 35
Tulis `Lencana({ teks, jenis })` yang mengembalikan `<span>` dengan class `lencana` dan class dari `jenis`, berisi `teks`.
```page
<main id="wadah"></main>
```
```solve
function Lencana({ teks, jenis }) {
  const span = document.createElement("span");
  span.classList.add("lencana", jenis);
  span.textContent = teks;
  return span;
}
```
= Lencana({ teks: "Baru", jenis: "sukses" }).outerHTML ==> "<span class=\"lencana sukses\">Baru</span>"
= Lencana({ teks: "<b>x</b>", jenis: "a" }).querySelector("b") === null ==> true :: Tag tampil sebagai tulisan
* Jangan lupa `return`.
?? fe-komponen-kabar | tulis | Komponen penghitung | 45
Tulis `Penghitung({ nilai, onUbah })` yang mengembalikan elemen berisi dua tombol dan `<output>`. Tombol pertama memanggil `onUbah(nilai - 1)`, yang kedua `onUbah(nilai + 1)`. Tombol pertama mati saat `nilai` 0.
```page
<main id="wadah"></main>
```
```solve
function Penghitung({ nilai, onUbah }) {
  const div = document.createElement("div");
  const kurang = document.createElement("button");
  const tambah = document.createElement("button");
  const angka = document.createElement("output");
  kurang.textContent = "−";
  kurang.disabled = nilai === 0;
  kurang.addEventListener("click", () => onUbah(nilai - 1));
  tambah.textContent = "+";
  tambah.addEventListener("click", () => onUbah(nilai + 1));
  angka.textContent = nilai;
  div.append(kurang, angka, tambah);
  return div;
}
```
= (() => { const a = []; const p = Penghitung({ nilai: 2, onUbah: (n) => a.push(n) }); p.querySelectorAll("button").forEach((b) => b.click()); return a; })() ==> [1,3] :: Kedua tombol mengabari nilai baru
= Penghitung({ nilai: 0, onUbah() {} }).querySelector("button").disabled ==> true :: Tidak bisa di bawah nol
= Penghitung({ nilai: 5, onUbah() {} }).querySelector("output").textContent ==> "5"
* Komponen ini tidak menyimpan angka. Ia hanya mengabari.
## fe-data | Dari data ke layar | Pola yang dipakai semua aplikasi frontend. | 25 | mdn-dom,mdn-text,mdn-fetch,replace,role-status,webdev-inp
Semua antarmuka, dari tombol suka sampai toko online, bisa ditulis dengan satu pola yang sama. Pola ini juga dipakai React, Vue, dan Svelte.
### Tiga bagian
: State :: Data yang menentukan tampilan. Misalnya daftar menu dan kata yang dicari.
: Render :: Fungsi yang mengubah state menjadi tampilan.
: Event :: Tindakan pengguna yang mengubah state.
Alurnya selalu berputar: event mengubah state, lalu render menggambar ulang.
### Tanpa pola, kode cepat berantakan
```banding js
tombol.onclick = () => {
  angka.textContent = Number(angka.textContent) + 1;
};
---
tombol.onclick = () => {
  state.jumlah += 1;
  render();
};
---
Versi pertama menyimpan data **di layar**. Begitu angka itu muncul di dua tempat, keduanya mudah berbeda. Simpan data di satu tempat, lalu gambar dari sana.
```
### Contoh pertama
```live
<p id="total" role="status"></p>
<button id="kurang">−</button>
<button id="tambah">+</button>
---
const state = { jumlah: 1 };

function render() {
  document.querySelector("#total").textContent = `${state.jumlah} gelas, Rp${(state.jumlah * 18000).toLocaleString("id-ID")}`;
  document.querySelector("#kurang").disabled = state.jumlah === 0;
}

document.querySelector("#tambah").addEventListener("click", () => { state.jumlah += 1; render(); });
document.querySelector("#kurang").addEventListener("click", () => { state.jumlah -= 1; render(); });
render();
---
button { min-width: 48px; min-height: 48px; font-size: 1.2rem; }
```
1. `state` adalah satu-satunya tempat menyimpan jumlah.
2. `render()` mengatur **semua** yang bergantung pada state, termasuk tombol yang harus mati.
3. `render()` di baris terakhir menggambar tampilan pertama.
Total harga tidak disimpan. Nilainya selalu bisa dihitung dari jumlah, jadi tidak mungkin berbeda.
### Menggambar daftar
```live
<ul id="daftar"></ul>
---
const menu = [
  { id: 1, nama: "Kopi", harga: 18000 },
  { id: 2, nama: "Teh <b>manis</b>", harga: 10000 },
];

function baris(m) {
  const li = document.createElement("li");
  li.textContent = `${m.nama}, Rp${m.harga.toLocaleString("id-ID")}`;
  return li;
}

document.querySelector("#daftar").replaceChildren(...menu.map(baris));
```
Perhatikan nama kedua. Karena memakai `textContent`, tag `<b>` tampil sebagai tulisan biasa.
```banding js
li.innerHTML = m.nama;
---
li.textContent = m.nama;
---
Kalau `nama` diketik orang lain, isinya bisa berupa kode yang mencuri data pengguna. Serangan ini bernama **XSS**.
```
`replaceChildren` mengosongkan daftar lalu mengisinya sekaligus, sehingga baris lama tidak menumpuk.
### Mencari dan menyaring
```live
<label for="cari">Cari menu</label>
<input id="cari" autocomplete="off">
<ul id="hasil"></ul>
<p id="info" role="status"></p>
---
const semua = ["Kopi susu", "Kopi hitam", "Teh melati", "Roti bakar"];
const state = { kata: "" };

function cocok(daftar, kata) {
  const k = kata.trim().toLowerCase();
  return daftar.filter((nama) => nama.toLowerCase().includes(k));
}

function render() {
  const hasil = cocok(semua, state.kata);
  document.querySelector("#hasil").replaceChildren(...hasil.map((nama) => {
    const li = document.createElement("li");
    li.textContent = nama;
    return li;
  }));
  document.querySelector("#info").textContent = hasil.length ? `${hasil.length} menu` : `Tidak ada menu “${state.kata}”`;
}

document.querySelector("#cari").addEventListener("input", (e) => { state.kata = e.target.value; render(); });
render();
```
`cocok` adalah **fungsi murni**: hasilnya hanya bergantung pada masukan, dan tidak menyentuh layar. Fungsi seperti ini paling mudah diuji. Pisahkan perhitungan dari urusan menggambar.
### Empat keadaan data
Data dari server tidak datang seketika, dan bisa gagal. Setiap bagian yang mengambil data punya empat keadaan.
: Memuat :: Belum ada jawaban.
: Gagal :: Beri tahu apa yang terjadi dan apa yang bisa dilakukan.
: Kosong :: Berhasil, tetapi tidak ada isinya. Beri saran, bukan layar putih.
: Berisi :: Tampilkan datanya.
```live
<div>
  <button data-uji="isi">Berhasil</button>
  <button data-uji="kosong">Kosong</button>
  <button data-uji="gagal">Gagal</button>
</div>
<div id="layar" role="status"></div>
---
const state = { status: "berisi", menu: ["Kopi"], galat: "" };
const layar = document.querySelector("#layar");

function render() {
  if (state.status === "memuat") layar.textContent = "Memuat menu…";
  else if (state.status === "gagal") layar.textContent = `Menu gagal dimuat: ${state.galat}. Coba lagi.`;
  else if (state.menu.length === 0) layar.textContent = "Belum ada menu. Tambahkan menu pertamamu.";
  else layar.textContent = `Menu: ${state.menu.join(", ")}`;
}

// Pengganti server, supaya bisa dicoba tanpa internet.
async function ambilMenu(uji) {
  await new Promise((r) => setTimeout(r, 700));
  if (uji === "gagal") throw new Error("server sibuk");
  return uji === "kosong" ? [] : ["Kopi", "Teh", "Roti"];
}

document.querySelectorAll("[data-uji]").forEach((b) => b.addEventListener("click", async () => {
  state.status = "memuat"; render();
  try {
    state.menu = await ambilMenu(b.dataset.uji);
    state.status = "berisi";
  } catch (e) {
    state.status = "gagal"; state.galat = e.message;
  }
  render();
}));
render();
---
#layar { margin-top: 16px; padding: 16px; border: 1px solid #cbd5e1; border-radius: 8px; }
```
Di aplikasi sungguhan, isi `ambilMenu` seperti ini:
```js
async function ambilMenu() {
  const res = await fetch("/api/menu");
  if (!res.ok) throw new Error(`server menjawab ${res.status}`);
  return res.json();
}
```
`fetch` **tidak** menganggap jawaban 404 atau 500 sebagai kegagalan. Karena itu `res.ok` harus diperiksa sendiri.
### Jawaban yang datang terlambat
Pengguna mengetik “ko”, lalu “kopi”. Jawaban untuk “ko” bisa datang **setelah** “kopi”, dan menimpa hasil yang benar. Batalkan permintaan lama sebelum mengirim yang baru.
```js
let kendali;

async function cari(kata) {
  kendali?.abort();
  kendali = new AbortController();
  const res = await fetch(`/api/menu?cari=${encodeURIComponent(kata)}`, { signal: kendali.signal });
  return res.json();
}
```
`encodeURIComponent` membuat spasi dan tanda `&` aman di dalam alamat.
### Menyimpan pilihan pengguna
```live
<label><input type="checkbox" id="hemat"> Mode hemat</label>
<p id="ket"></p>
---
const kunci = "hemat";
const baca = () => { try { return localStorage.getItem(kunci) === "ya"; } catch { return false; } };
const simpan = (nilai) => { try { localStorage.setItem(kunci, nilai ? "ya" : "tidak"); } catch { /* penyimpanan ditolak */ } };

const state = { hemat: baca() };
const kotak = document.querySelector("#hemat");
function render() {
  kotak.checked = state.hemat;
  document.querySelector("#ket").textContent = state.hemat ? "Gambar tidak dimuat." : "Gambar dimuat.";
}
kotak.addEventListener("change", () => { state.hemat = kotak.checked; simpan(state.hemat); render(); });
render();
```
Contoh ini berjalan di kotak terpisah yang tidak boleh memakai penyimpanan, jadi `try` di sini benar-benar terpakai. Di browser biasa pilihannya akan tersimpan.
> Jangan menyimpan kata sandi atau token rahasia di `localStorage`. Setiap skrip di halaman itu bisa membacanya.
### Bisa dipakai semua orang
- Pakai `<button>` untuk tombol, bukan `<div>` yang diberi `onclick`.
- Setiap isian punya `<label>`.
- Perubahan penting berada di dalam elemen dengan `role="status"`, supaya dibacakan.
- Area sentuh sebaiknya minimal 44px.
- Jangan menghapus garis fokus tanpa menggantinya.
### Terasa cepat
Kecepatan tampilan diukur dengan tiga angka, disebut **Core Web Vitals**.
: LCP :: Lama sampai isi terbesar tampil. Baik kalau 2,5 detik atau kurang.
: INP :: Lama sampai layar bereaksi setelah disentuh. Baik kalau 200 milidetik atau kurang.
: CLS :: Seberapa banyak isi bergeser sendiri. Baik kalau 0,1 atau kurang.
Tiga perbaikan paling berpengaruh: perkecil gambar, tulis `width` dan `height` pada gambar, dan kurangi JavaScript.
### Kapan butuh framework?
Halaman dengan sedikit interaksi cukup memakai JavaScript biasa. Kalau `render()` milikmu mulai menggambar ulang puluhan bagian, isian kehilangan fokus, atau beberapa halaman memakai potongan yang sama, saatnya memakai React atau sejenisnya. Polanya tetap: state, render, event.
### Ringkasan
- Simpan data di satu tempat, lalu gambar tampilan dari sana.
- Pisahkan fungsi yang menghitung dari fungsi yang menggambar.
- Rancang keempat keadaan: memuat, gagal, kosong, berisi.
- Tulisan dari pengguna selalu lewat `textContent`.
! Daftar berlipat ganda setiap kali diperbarui | Baris lama tidak dihapus. | Memakai `append` tanpa mengosongkan. | Pakai `replaceChildren`.
! [object Promise] tampil di layar | Hasilnya belum ditunggu. | Lupa `await`. | Tulis `await` di depan pemanggilannya.
! Cannot set properties of null | Elemennya tidak ditemukan. | Salah tulis selector, atau skrip berjalan sebelum HTML-nya ada. | Periksa `id`, dan muat skrip dengan `defer`.
?? fe-data-cocok | tulis | Penyaring menu | 30
Tulis `saring(daftar, kata)`. Kembalikan menu yang namanya mengandung `kata`, tanpa membedakan huruf besar dan kecil, dan abaikan spasi di tepi `kata`.
```solve
function saring(daftar, kata) {
  const k = kata.trim().toLowerCase();
  return daftar.filter((m) => m.nama.toLowerCase().includes(k));
}
```
= saring([{ nama: "Kopi" }, { nama: "Teh" }], " KO ") ==> [{"nama":"Kopi"}] :: Huruf besar dan spasi diabaikan
= saring([{ nama: "Kopi" }], "") ==> [{"nama":"Kopi"}] :: Kata kosong menampilkan semua
= saring([{ nama: "Kopi" }], "roti") ==> [] :: Tidak ada yang cocok
* Ubah keduanya ke huruf kecil sebelum dibandingkan.
?? fe-data-gambar | tulis | Gambar daftar | 40
Tulis `gambar(menu)` yang mengisi `#daftar` dengan satu `<li>` untuk setiap nama. Dipanggil dua kali, hasilnya tidak boleh menumpuk.
```page
<ul id="daftar"></ul>
```
```solve
function gambar(menu) {
  const isi = menu.map((nama) => {
    const li = document.createElement("li");
    li.textContent = nama;
    return li;
  });
  document.querySelector("#daftar").replaceChildren(...isi);
}
```
= (() => { gambar(["Kopi", "Teh"]); gambar(["Roti", "Susu"]); return [...document.querySelectorAll("#daftar li")].map((x) => x.textContent); })() ==> ["Roti","Susu"] :: Menggambar ulang tanpa menumpuk
= (() => { gambar(["<b>x</b>"]); return document.querySelectorAll("#daftar b").length; })() ==> 0 :: Tulisan pengguna tidak menjadi tag
* `replaceChildren` menerima beberapa elemen sekaligus.
?? fe-data-keadaan | tulis | Empat keadaan | 35
Tulis `pesan(state)`. Hasilnya `"Memuat…"` kalau `status` adalah `"memuat"`, `"Gagal: "` ditambah `galat` kalau `"gagal"`, `"Belum ada menu"` kalau `menu` kosong, dan `"3 menu"` (sesuai jumlah) kalau berisi.
```solve
function pesan(state) {
  if (state.status === "memuat") return "Memuat…";
  if (state.status === "gagal") return `Gagal: ${state.galat}`;
  if (state.menu.length === 0) return "Belum ada menu";
  return `${state.menu.length} menu`;
}
```
= pesan({ status: "memuat", menu: [] }) ==> "Memuat…"
= pesan({ status: "gagal", galat: "server sibuk", menu: [] }) ==> "Gagal: server sibuk"
= pesan({ status: "berisi", menu: [] }) ==> "Belum ada menu"
= pesan({ status: "berisi", menu: ["a", "b", "c"] }) ==> "3 menu"
* Periksa memuat dan gagal sebelum melihat isi menu.
?? fe-data-putar | perbaiki | Angka yang tidak berubah | 25
Datanya sudah berubah, tetapi layarnya tidak. Perbaiki tombolnya.
```page
<p id="angka"></p><button id="tambah">Tambah</button>
```
```start
const state = { jumlah: 0 };
function render() {
  document.querySelector("#angka").textContent = state.jumlah;
}
document.querySelector("#tambah").addEventListener("click", () => {
  state.jumlah += 1;
});
render();
```
```solve
const state = { jumlah: 0 };
function render() {
  document.querySelector("#angka").textContent = state.jumlah;
}
document.querySelector("#tambah").addEventListener("click", () => {
  state.jumlah += 1;
  render();
});
render();
```
= (() => { document.querySelector("#tambah").click(); document.querySelector("#tambah").click(); return document.querySelector("#angka").textContent; })() ==> "2" :: Layar mengikuti data
* Setelah state berubah, apa yang harus dipanggil?
