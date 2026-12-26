# Komponen antarmuka
## fe-menu | Menu untuk HP dan desktop | Navigasi yang menutup di layar sempit dan tetap mudah dipakai. | 16 | nav,aria-expanded,media,apg-disclosure
Di layar lebar, tautan navigasi muat berjajar. Di HP tidak, jadi disembunyikan di balik satu tombol.
```live
<header class="kepala">
  <strong>Kedai Sabrina</strong>
  <button id="tombol" class="tombol" aria-expanded="false" aria-controls="nav">Menu</button>
  <nav id="nav" class="nav" aria-label="Utama">
    <a href="#menu" aria-current="page">Menu</a>
    <a href="#lokasi">Lokasi</a>
    <a href="#kontak">Kontak</a>
  </nav>
</header>
---
const tombol = document.querySelector("#tombol");
const nav = document.querySelector("#nav");

function atur(buka) {
  tombol.setAttribute("aria-expanded", String(buka));
}

tombol.addEventListener("click", () => atur(tombol.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", (e) => { if (e.target.closest("a")) atur(false); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && tombol.getAttribute("aria-expanded") === "true") { atur(false); tombol.focus(); }
});
---
.kepala { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding: 12px 16px; background: white; border-radius: 12px; }
.tombol { margin-left: auto; min-height: 44px; padding: 0 16px; }
.nav { display: none; flex-basis: 100%; }
.tombol[aria-expanded="true"] + .nav { display: grid; }
.nav a { padding: 12px 0; color: #0f172a; }
.nav a[aria-current] { font-weight: 700; }
@media (min-width: 640px) {
  .tombol { display: none; }
  .nav, .tombol[aria-expanded="true"] + .nav { display: flex; gap: 20px; flex-basis: auto; margin-left: auto; }
}
```
1. Keadaan buka atau tutup hanya disimpan di `aria-expanded`. CSS membacanya, dan pembaca layar mengucapkannya.
2. `display: none` membuat tautan yang tersembunyi tidak bisa dicapai dengan Tab.
3. Tombol **Escape** menutup menu, lalu fokus kembali ke tombolnya.
### Kesalahan yang sering
```banding css
.nav { opacity: 0; }
---
.nav { display: none; }
---
Dengan `opacity: 0`, tautannya tidak terlihat tetapi masih bisa ditekan dan difokus.
```
```banding html
<div class="burger" onclick="buka()">☰</div>
---
<button aria-expanded="false" aria-controls="nav" aria-label="Menu">☰</button>
---
`<div>` tidak bisa dicapai dengan keyboard. Kalau tombolnya hanya ikon, beri nama lewat `aria-label`.
```
### Kapan tidak perlu disembunyikan?
Kalau tautannya hanya tiga atau empat, tampilkan saja semuanya. Menu yang terlihat selalu lebih sering dipakai daripada yang disembunyikan.
### Ringkasan
- Satu tempat untuk keadaan: `aria-expanded`.
- Sembunyikan dengan `display: none`.
- Escape menutup, fokus kembali ke tombol.
?? fe-menu-buka | tulis | Membuka dan menutup menu | 40
Buat `#tombol` mengganti `aria-expanded`, dan `#nav` memakai properti `hidden` yang berlawanan dengannya.
```page
<button id="tombol" aria-expanded="false">Menu</button>
<nav id="nav" hidden><a href="#a">Menu</a></nav>
```
```solve
const tombol = document.querySelector("#tombol");
const nav = document.querySelector("#nav");
tombol.addEventListener("click", () => {
  const buka = tombol.getAttribute("aria-expanded") !== "true";
  tombol.setAttribute("aria-expanded", String(buka));
  nav.hidden = !buka;
});
```
= (() => { const t = document.querySelector("#tombol"), n = document.querySelector("#nav"); t.click(); const a = [t.getAttribute("aria-expanded"), n.hidden]; t.click(); return [...a, t.getAttribute("aria-expanded"), n.hidden]; })() ==> ["true",false,"false",true]
* Hitung `buka` sekali, lalu pakai di dua tempat.
?? fe-menu-html | perbaiki | Tombol yang bukan tombol | 25 | html
Ubah `<div>` menjadi tombol yang bernama “Buka menu” dan memberi tahu bahwa menunya tertutup.
```start
<div class="burger">☰</div>
<nav id="nav"><a href="/menu">Menu</a></nav>
```
```solve
<button class="burger" aria-label="Buka menu" aria-expanded="false" aria-controls="nav">☰</button>
<nav id="nav"><a href="/menu">Menu</a></nav>
```
@ button[aria-label="Buka menu"] :: Tombolnya punya nama
@ button[aria-expanded="false"] :: Keadaannya disebutkan
@0 div.burger :: Tidak lagi memakai div
* Tiga atribut: `aria-label`, `aria-expanded`, `aria-controls`.
## fe-tab | Tab | Beberapa panel di satu tempat, dengan tombol panah. | 17 | apg-tabs,role-tab,key-event
Tab cocok untuk isi yang **setara** dan jarang dibandingkan, misalnya Deskripsi dan Ulasan.
```live
<div class="tab">
  <div role="tablist" aria-label="Tentang kopi">
    <button role="tab" id="t1" aria-controls="p1" aria-selected="true">Rasa</button>
    <button role="tab" id="t2" aria-controls="p2" aria-selected="false" tabindex="-1">Asal</button>
    <button role="tab" id="t3" aria-controls="p3" aria-selected="false" tabindex="-1">Ulasan</button>
  </div>
  <div role="tabpanel" id="p1" aria-labelledby="t1" tabindex="0">Manis, sedikit asam.</div>
  <div role="tabpanel" id="p2" aria-labelledby="t2" tabindex="0" hidden>Garut, Jawa Barat.</div>
  <div role="tabpanel" id="p3" aria-labelledby="t3" tabindex="0" hidden>4,8 dari 120 orang.</div>
</div>
---
const tab = [...document.querySelectorAll('[role="tab"]')];

function pilih(baru) {
  for (const t of tab) {
    const aktif = t === baru;
    t.setAttribute("aria-selected", String(aktif));
    t.tabIndex = aktif ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !aktif;
  }
}

tab.forEach((t, i) => {
  t.addEventListener("click", () => pilih(t));
  t.addEventListener("keydown", (e) => {
    const tujuan = { ArrowRight: (i + 1) % tab.length, ArrowLeft: (i - 1 + tab.length) % tab.length, Home: 0, End: tab.length - 1 }[e.key];
    if (tujuan === undefined) return;
    e.preventDefault();
    pilih(tab[tujuan]);
    tab[tujuan].focus();
  });
});
---
[role="tablist"] { display: flex; gap: 4px; border-bottom: 1px solid #94a3b8; }
[role="tab"] { min-height: 44px; padding: 0 14px; border: 0; background: none; font: inherit; border-bottom: 3px solid transparent; }
[role="tab"][aria-selected="true"] { border-color: #b45309; font-weight: 700; }
[role="tabpanel"] { padding: 16px 4px; }
```
### Cara kerjanya
: aria-selected :: Tab mana yang aktif. CSS memakainya untuk garis bawah.
: tabindex="-1" :: Tab yang tidak aktif dilewati tombol Tab. Pindah di antaranya memakai panah.
: (i + 1) % tab.length :: Dari tab terakhir, panah kanan kembali ke yang pertama.
: hidden :: Panel lain benar-benar disembunyikan, juga dari pembaca layar.
Pola keyboard ini bukan karangan. Aturannya ada di panduan W3C, dan pengguna pembaca layar sudah terbiasa dengannya.
### Kapan jangan memakai tab
- Pengguna perlu membandingkan isinya. Tampilkan sekaligus.
- Isinya langkah berurutan. Pakai formulir bertahap.
- Setiap bagian adalah halaman sendiri. Pakai tautan biasa di dalam `<nav>`.
> Di HP, tab yang banyak lebih baik bisa digeser: `overflow-x: auto` pada `tablist`.
### Ringkasan
- Satu fungsi `pilih` mengatur semuanya sekaligus.
- Tab masuk ke kelompok, panah berpindah di dalamnya.
?? fe-tab-pilih | tulis | Fungsi pemilih tab | 45
Tulis `pilih(id)`. Tab dengan `id` itu mendapat `aria-selected="true"` dan panelnya (dari `aria-controls`) terlihat. Yang lain kebalikannya.
```page
<div role="tablist"><button role="tab" id="a" aria-controls="pa" aria-selected="true">A</button><button role="tab" id="b" aria-controls="pb" aria-selected="false">B</button></div>
<div id="pa" role="tabpanel">Isi A</div>
<div id="pb" role="tabpanel" hidden>Isi B</div>
```
```solve
function pilih(id) {
  for (const t of document.querySelectorAll('[role="tab"]')) {
    const aktif = t.id === id;
    t.setAttribute("aria-selected", String(aktif));
    document.getElementById(t.getAttribute("aria-controls")).hidden = !aktif;
  }
}
```
= (() => { pilih("b"); return [document.querySelector("#a").ariaSelected ?? document.querySelector("#a").getAttribute("aria-selected"), document.querySelector("#pa").hidden, document.querySelector("#pb").hidden]; })() ==> ["false",true,false]
= (() => { pilih("a"); return [document.querySelectorAll('[aria-selected="true"]').length, document.querySelector("#pb").hidden]; })() ==> [1,true] :: Hanya satu tab yang aktif
* Putari semua tab, dan hitung `aktif` untuk masing-masing.
?? fe-tab-panah | tulis | Panah yang berputar | 30
Tulis `berikut(sekarang, banyak, tombol)`. `"ArrowRight"` maju, `"ArrowLeft"` mundur, dan keduanya berputar di ujung. Tombol lain mengembalikan `sekarang`.
```solve
function berikut(sekarang, banyak, tombol) {
  if (tombol === "ArrowRight") return (sekarang + 1) % banyak;
  if (tombol === "ArrowLeft") return (sekarang - 1 + banyak) % banyak;
  return sekarang;
}
```
= berikut(0, 3, "ArrowRight") ==> 1
= berikut(2, 3, "ArrowRight") ==> 0 :: Dari ujung kembali ke awal
= berikut(0, 3, "ArrowLeft") ==> 2 :: Dari awal ke ujung
= berikut(1, 3, "Enter") ==> 1
* Tambahkan `banyak` sebelum `%`, supaya hasilnya tidak negatif.
## fe-dialog | Dialog dan konfirmasi | Kotak yang menahan perhatian, memakai elemen bawaan. | 16 | dialog,showmodal,dialog-close,apg-dialog
Dulu kotak dialog perlu ratusan baris untuk mengunci fokus. Sekarang `<dialog>` mengerjakannya.
```live
<p id="info" role="status">3 catatan</p>
<button id="hapus">Hapus semua</button>
<dialog id="kotak" aria-labelledby="judul">
  <form method="dialog">
    <h2 id="judul">Hapus 3 catatan?</h2>
    <p>Catatan yang dihapus tidak bisa dikembalikan.</p>
    <div class="aksi">
      <button value="batal" autofocus>Batal</button>
      <button value="hapus" class="bahaya">Hapus</button>
    </div>
  </form>
</dialog>
---
const kotak = document.querySelector("#kotak");

document.querySelector("#hapus").addEventListener("click", () => {
  kotak.returnValue = "";
  kotak.showModal();
});

kotak.addEventListener("close", () => {
  if (kotak.returnValue === "hapus") document.querySelector("#info").textContent = "Semua catatan dihapus";
});

kotak.addEventListener("click", (e) => { if (e.target === kotak) kotak.close(); });
---
button { min-height: 44px; padding: 0 16px; }
body { min-height: 260px; }
dialog { width: min(360px, calc(100% - 32px)); padding: 0; border: 0; border-radius: 16px; }
dialog form { padding: 20px; }
dialog h2 { margin: 0 0 8px; font-size: 1.2rem; }
dialog::backdrop { background: rgb(15 23 42 / .5); }
.aksi { display: flex; gap: 8px; justify-content: flex-end; }
.bahaya { background: #b91c1c; color: white; border: 0; border-radius: 8px; }
```
### Yang kamu dapat gratis dari showModal()
- Halaman di belakangnya tidak bisa disentuh.
- Fokus masuk ke dialog, dan **kembali** ke tombol asalnya setelah ditutup.
- Escape menutup dialog.
- Dialog selalu di lapisan teratas, tanpa urusan `z-index`.
### Bagian lain
: method="dialog" :: Tombol di dalam formulir menutup dialog tanpa mengirim ke server.
: returnValue :: Nilai `value` dari tombol yang ditekan.
: e.target === kotak :: Klik di area gelap mengenai `<dialog>` langsung. Ini berlaku karena `padding`-nya 0.
```banding js
kotak.setAttribute("open", "");
---
kotak.showModal();
---
Atribut `open` hanya menampilkannya. Latar tidak dikunci, fokus tidak dijaga, dan `::backdrop` tidak muncul.
```
### Tulis tombol dengan kata kerja
```banding text
Apakah kamu yakin?   [Tidak]  [Ya]
---
Hapus 3 catatan?   [Batal]  [Hapus]
---
Orang sering hanya membaca tombolnya. “Hapus” menjelaskan apa yang akan terjadi, sedangkan “Ya” tidak.
```
### Lebih baik lagi: tanpa bertanya
Untuk hal yang bisa dibatalkan, langsung kerjakan lalu sediakan tombol **Urungkan**. Dialog yang terlalu sering muncul akan ditekan tanpa dibaca.
### Ringkasan
- `<dialog>` dengan `showModal()`.
- Baca pilihan dari `returnValue` di event `close`.
- Nama tombol menyebut tindakannya.
?? fe-dialog-html | tulis | HTML konfirmasi | 30 | html
Buat `<dialog id="keluar">` berisi formulir `method="dialog"` dengan judul “Keluar dari akun?” dan dua tombol bernilai `batal` dan `keluar`.
```solve
<dialog id="keluar">
  <form method="dialog">
    <h2>Keluar dari akun?</h2>
    <button value="batal">Batal</button>
    <button value="keluar">Keluar</button>
  </form>
</dialog>
```
@ dialog#keluar form[method="dialog"] :: Formulirnya menutup dialog
@ dialog h2 = Keluar dari akun? :: Judulnya jelas
@ dialog button[value="batal"] :: Ada tombol batal
@ dialog button[value="keluar"] :: Ada tombol keluar
* `value` pada tombol menjadi `returnValue`.
?? fe-dialog-hasil | tulis | Menanggapi pilihan | 40
Saat `#kotak` memancarkan event `close`, tulis `Dihapus` ke `#info` kalau `returnValue` adalah `"hapus"`. Selain itu tulis `Dibatalkan`.
```page
<dialog id="kotak"></dialog><p id="info"></p>
```
```solve
const kotak = document.querySelector("#kotak");
kotak.addEventListener("close", () => {
  document.querySelector("#info").textContent = kotak.returnValue === "hapus" ? "Dihapus" : "Dibatalkan";
});
```
= (() => { const k = document.querySelector("#kotak"); k.returnValue = "hapus"; k.dispatchEvent(new Event("close")); return document.querySelector("#info").textContent; })() ==> "Dihapus"
= (() => { const k = document.querySelector("#kotak"); k.returnValue = ""; k.dispatchEvent(new Event("close")); return document.querySelector("#info").textContent; })() ==> "Dibatalkan" :: Escape dianggap batal
* Escape tidak mengisi `returnValue`, jadi anggap batal.
## fe-popover | Menu tarik-turun | Popover bawaan browser dan menutup saat klik di luar. | 15 | popover,popover-api,anchor
Menu profil, pilihan “…”, dan keterangan singkat muncul di atas halaman tanpa menguncinya. Browser punya atribut `popover` untuk ini.
```live
<div class="wadah">
  <button id="buka" popovertarget="opsi">Opsi catatan</button>
  <div id="opsi" popover>
    <button data-aksi="Disalin">Salin</button>
    <button data-aksi="Diarsipkan">Arsipkan</button>
    <button data-aksi="Dihapus">Hapus</button>
  </div>
</div>
<p id="hasil" role="status">Belum ada aksi</p>
---
const opsi = document.querySelector("#opsi");

opsi.addEventListener("click", (e) => {
  const tombol = e.target.closest("[data-aksi]");
  if (!tombol) return;
  document.querySelector("#hasil").textContent = tombol.dataset.aksi;
  opsi.hidePopover();
});

// Letakkan tepat di bawah tombolnya.
opsi.addEventListener("toggle", (e) => {
  if (e.newState !== "open") return;
  const r = document.querySelector("#buka").getBoundingClientRect();
  opsi.style.top = `${r.bottom + 6}px`;
  opsi.style.left = `${Math.min(r.left, innerWidth - opsi.offsetWidth - 8)}px`;
});
---
.wadah { min-height: 190px; }
button { min-height: 44px; padding: 0 16px; font: inherit; }
#opsi { position: fixed; inset: auto; margin: 0; padding: 6px; border: 1px solid #cbd5e1; border-radius: 12px; box-shadow: 0 8px 24px rgb(15 23 42 / .15); }
#opsi button { display: block; width: 100%; border: 0; border-radius: 8px; background: none; text-align: left; }
#opsi button:hover, #opsi button:focus-visible { background: #f1f5f9; }
```
: popovertarget :: Menghubungkan tombol dengan popover. Buka dan tutup tanpa JavaScript.
: popover :: Klik di luar atau Escape menutupnya. Letaknya di lapisan teratas.
: hidePopover() :: Menutup lewat kode, setelah pilihan dibuat.
: toggle :: Event saat keadaannya berubah. `newState` berisi `open` atau `closed`.
### Dialog atau popover?
: Dialog :: Pengguna **harus** memutuskan sebelum melanjutkan.
: Popover :: Pilihan tambahan yang boleh diabaikan.
### Menempel tanpa JavaScript
**Anchor positioning** menempelkan elemen ke elemen lain langsung dari CSS.
```css
#buka { anchor-name: --buka; }
#opsi { position-anchor: --buka; top: anchor(bottom); left: anchor(left); position-try-fallbacks: flip-block; }
```
Fitur ini masih baru. Periksa dukungan browser penggunamu, dan bungkus dengan `@supports (anchor-name: --a)`.
### Tentang tooltip
Keterangan yang hanya muncul saat kursor di atasnya tidak pernah terlihat di layar sentuh. Kalau informasinya penting, tulis saja di halaman.
### Ringkasan
- `popover` ditambah `popovertarget` sudah mencakup buka, tutup, dan Escape.
- Pastikan kotaknya tidak keluar dari tepi layar.
?? fe-popover-html | isi | Menghubungkan tombol | 20 | html
Lengkapi supaya tombol membuka kotak filter.
```start
<button ___="filter">Filter</button>
<div id="filter" ___>Pilih kategori</div>
```
```solve
<button popovertarget="filter">Filter</button>
<div id="filter" popover>Pilih kategori</div>
```
@ button[popovertarget="filter"] :: Tombol menunjuk ke kotaknya
@ #filter[popover] :: Kotaknya menjadi popover
* Isi atribut pertama adalah `id` tujuannya.
?? fe-popover-letak | tulis | Tidak keluar layar | 35
Tulis `letak(kiri, lebar, layar)` yang mengembalikan posisi kiri kotak. Jaga jarak minimal 8 dari kedua tepi layar.
```solve
function letak(kiri, lebar, layar) {
  return Math.max(8, Math.min(kiri, layar - lebar - 8));
}
```
= letak(100, 200, 800) ==> 100 :: Muat, tidak digeser
= letak(700, 200, 800) ==> 592 :: Digeser dari tepi kanan
= letak(2, 200, 800) ==> 8 :: Dijaga dari tepi kiri
= letak(50, 500, 400) ==> 8 :: Layar terlalu sempit
* `Math.min` untuk kanan, `Math.max` untuk kiri.
## fe-akordeon | Akordeon dan tanya jawab | Isi yang dibuka satu per satu, tanpa JavaScript. | 12 | details,interpolate
```demo
<h2>Pertanyaan umum</h2>
<details name="faq" open>
  <summary>Apakah bisa pesan antar?</summary>
  <p>Bisa, sampai 5 km dari kedai.</p>
</details>
<details name="faq">
  <summary>Apakah ada menu tanpa susu?</summary>
  <p>Ada. Pilih susu gandum tanpa biaya tambahan.</p>
</details>
<details name="faq">
  <summary>Bagaimana cara membayar?</summary>
  <p>Tunai atau QRIS.</p>
</details>
---
h2 { font-size: 1.2rem; }
details { border-bottom: 1px solid #cbd5e1; }
summary { display: flex; justify-content: space-between; align-items: center; gap: 12px; min-height: 48px; cursor: pointer; font-weight: 600; list-style: none; }
summary::-webkit-details-marker { display: none; }
summary::after { content: "+"; font-size: 1.4rem; }
details[open] summary::after { content: "−"; }
details p { margin: 0 0 16px; }
```
: name="faq" :: Bagian dengan nama yang sama saling menutup, seperti tombol radio.
: open :: Terbuka sejak awal. Hapus atribut ini untuk menutup.
: summary::after :: Tanda tambah dan kurang, dibuat dari CSS.
### Menambah gerak
```css
@supports (interpolate-size: allow-keywords) {
  :root { interpolate-size: allow-keywords; }
  details::details-content { height: 0; overflow: clip; transition: height .25s, content-visibility .25s allow-discrete; }
  details[open]::details-content { height: auto; }
}
```
Browser yang belum mendukungnya tetap membuka dan menutup, hanya tanpa gerak. Inilah **peningkatan bertahap**: dasar yang selalu berjalan, lalu hiasan bagi yang mampu.
### Membaca keadaannya dari JavaScript
```js
const faq = document.querySelector("details");
faq.addEventListener("toggle", () => console.log(faq.open ? "dibuka" : "ditutup"));
```
### Jangan menyembunyikan yang penting
Harga, syarat, dan jam buka lebih baik langsung terlihat. Akordeon cocok saat setiap orang hanya butuh satu dari banyak jawaban.
?? fe-akordeon-html | tulis | Tanya jawab | 30 | html
Buat dua `<details>` dengan `name="bantuan"`. Pertanyaannya “Jam buka?” dan “Ada wifi?”, masing-masing dengan jawaban di dalam `<p>`. Yang pertama terbuka sejak awal.
```solve
<details name="bantuan" open>
  <summary>Jam buka?</summary>
  <p>08.00 sampai 21.00.</p>
</details>
<details name="bantuan">
  <summary>Ada wifi?</summary>
  <p>Ada, gratis.</p>
</details>
```
@2 details[name="bantuan"] :: Keduanya satu kelompok
@1 details[open] :: Hanya satu yang terbuka
@2 details > p :: Setiap pertanyaan punya jawaban
@ details[open] summary = Jam buka? :: Yang pertama terbuka
* `open` ditulis tanpa nilai.
## fe-toast | Pemberitahuan singkat | Pesan yang muncul, dibacakan, lalu pergi. | 16 | aria-live,role-status,set-timeout
Setelah menyimpan, pengguna perlu tahu bahwa berhasil. Pesan kecil di sudut layar disebut **toast**.
```live
<button id="simpan">Simpan</button>
<button id="hapus">Hapus catatan</button>
<div id="kabar" class="kabar" role="status"></div>
---
const kabar = document.querySelector("#kabar");
let jam;

function beri(teks, { urungkan, lama = 6000 } = {}) {
  clearTimeout(jam);
  const isi = document.createElement("span");
  isi.textContent = teks;
  kabar.replaceChildren(isi);
  if (urungkan) {
    const tombol = Object.assign(document.createElement("button"), { type: "button", textContent: "Urungkan" });
    tombol.addEventListener("click", () => { urungkan(); beri("Dikembalikan"); });
    kabar.append(tombol);
  }
  kabar.classList.add("tampil");
  jam = setTimeout(() => { kabar.classList.remove("tampil"); kabar.replaceChildren(); }, lama);
}

document.querySelector("#simpan").addEventListener("click", () => beri("Perubahan disimpan"));
document.querySelector("#hapus").addEventListener("click", () => beri("Catatan dihapus", { urungkan() {} }));
---
button { min-height: 44px; padding: 0 16px; margin-bottom: 8px; }
.kabar { visibility: hidden; display: flex; flex-wrap: wrap; gap: 12px; align-items: center; min-height: 52px; margin-top: 24px; padding: 4px 16px; border-radius: 12px; background: #0f172a; color: white; transform: translateY(12px); transition: transform .2s; }
.kabar.tampil { visibility: visible; transform: none; }
.kabar button { margin: 0; border: 0; background: none; color: #fcd34d; font: inherit; font-weight: 700; }
```
### Tiga hal yang mudah terlupa
1. **Wadahnya sudah ada sejak awal.** Elemen `role="status"` harus ada di halaman sebelum diisi, supaya pembaca layar memperhatikannya.
2. **`clearTimeout`.** Tanpa itu, jam milik pesan lama menutup pesan baru terlalu cepat.
3. **Waktu yang cukup.** Pesan dengan tombol perlu lebih lama. Hentikan jamnya saat disentuh kalau isinya penting.
Pada halaman sungguhan, letakkan dengan `position: fixed; bottom: 16px`, dan sisakan ruang untuk `env(safe-area-inset-bottom)` di HP.
### status atau alert?
: role="status" :: Menunggu giliran. Untuk “Disimpan”.
: role="alert" :: Menyela saat itu juga. Hanya untuk kegagalan yang mendesak.
> Kesalahan formulir jangan ditaruh di toast. Tulis di samping kolomnya, dan jangan hilang sendiri.
### Hapus dengan urungkan
```js
function hapus(id) {
  const lama = catatan;
  catatan = catatan.filter((c) => c.id !== id);
  gambar();
  beri("Catatan dihapus", { urungkan() { catatan = lama; gambar(); } });
}
```
Karena datanya tidak diubah di tempat, versi lama masih utuh dan bisa dipasang kembali.
?? fe-toast-jam | perbaiki | Pesan yang hilang terlalu cepat | 40
Pesan kedua ikut hilang oleh jam milik pesan pertama. Perbaiki.
```page
<p id="kabar" role="status"></p>
```
```start
function beri(teks, lama) {
  const kabar = document.querySelector("#kabar");
  kabar.textContent = teks;
  setTimeout(() => { kabar.textContent = ""; }, lama);
}
```
```solve
let jam;
function beri(teks, lama) {
  const kabar = document.querySelector("#kabar");
  clearTimeout(jam);
  kabar.textContent = teks;
  jam = setTimeout(() => { kabar.textContent = ""; }, lama);
}
```
= new Promise((ok) => { beri("satu", 60); setTimeout(() => beri("dua", 300), 30); setTimeout(() => ok(document.querySelector("#kabar").textContent), 160); }) ==> "dua" :: Pesan kedua masih terlihat
= new Promise((ok) => { beri("tiga", 20); setTimeout(() => ok(document.querySelector("#kabar").textContent), 120); }) ==> "" :: Tetap hilang setelah waktunya
* Simpan nomor jam di luar fungsi.
?? fe-toast-urung | tulis | Hapus yang bisa diurungkan | 45
Tulis `hapus(daftar, id)` yang mengembalikan `{ baru, urungkan }`. `baru` adalah daftar tanpa barang itu, dan `urungkan()` mengembalikan daftar semula dengan urutan yang sama.
```solve
function hapus(daftar, id) {
  return { baru: daftar.filter((x) => x.id !== id), urungkan: () => daftar };
}
```
= hapus([{ id: 1 }, { id: 2 }, { id: 3 }], 2).baru.map((x) => x.id) ==> [1,3]
= hapus([{ id: 1 }, { id: 2 }, { id: 3 }], 2).urungkan().map((x) => x.id) ==> [1,2,3] :: Urutannya kembali seperti semula
= (() => { const d = [{ id: 1 }]; hapus(d, 1); return d.length; })() ==> 1 :: Daftar asli tidak diubah
* `filter` membuat daftar baru, jadi yang lama tetap ada.
## fe-carousel | Galeri geser | Scroll snap untuk geser yang halus di HP dan desktop. | 15 | scroll-snap,scrollby,apg-carousel
```live
<section aria-label="Foto kedai">
  <div id="rel" class="rel" tabindex="0">
    <figure><div class="foto" style="--w:#fbbf24">1</div><figcaption>Meja depan</figcaption></figure>
    <figure><div class="foto" style="--w:#34d399">2</div><figcaption>Taman</figcaption></figure>
    <figure><div class="foto" style="--w:#60a5fa">3</div><figcaption>Bar kopi</figcaption></figure>
    <figure><div class="foto" style="--w:#f472b6">4</div><figcaption>Lantai dua</figcaption></figure>
  </div>
  <button id="kiri">Sebelumnya</button>
  <button id="kanan">Berikutnya</button>
</section>
---
const rel = document.querySelector("#rel");
const kiri = document.querySelector("#kiri");
const kanan = document.querySelector("#kanan");

function geser(arah) {
  rel.scrollBy({ left: arah * rel.clientWidth * 0.8, behavior: "smooth" });
}
function perbarui() {
  kiri.disabled = rel.scrollLeft <= 1;
  kanan.disabled = rel.scrollLeft + rel.clientWidth >= rel.scrollWidth - 1;
}

kiri.addEventListener("click", () => geser(-1));
kanan.addEventListener("click", () => geser(1));
rel.addEventListener("scroll", perbarui, { passive: true });
perbarui();
---
.rel { display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; overscroll-behavior-x: contain; padding-bottom: 8px; }
.rel figure { flex: 0 0 80%; margin: 0; scroll-snap-align: start; }
.foto { display: grid; place-items: center; aspect-ratio: 16 / 10; border-radius: 12px; background: var(--w); font-size: 2rem; }
button { min-height: 44px; padding: 0 16px; margin-top: 8px; }
```
: scroll-snap-type :: Guliran selalu berhenti pas di salah satu foto.
: flex: 0 0 80% :: Foto berikutnya mengintip sedikit, tanda bahwa masih ada lagi.
: overscroll-behavior-x: contain :: Geseran di ujung tidak memicu tombol kembali browser.
: tabindex="0" :: Area gulir bisa dicapai keyboard, lalu digeser dengan panah.
: scrollWidth - 1 :: Memberi kelonggaran satu piksel, karena posisi gulir bisa pecahan.
Sentuhan, roda, keyboard, dan tombol semuanya memakai guliran yang sama. Tidak ada posisi yang perlu kamu simpan sendiri.
### Jangan berputar sendiri
Galeri otomatis mengganggu orang yang sedang membaca, dan isi setelah yang pertama jarang dilihat. Kalau terpaksa, sediakan tombol jeda dan hormati `prefers-reduced-motion`.
### Ringkasan
- Gerakannya dari CSS, tombolnya dari JavaScript.
- Isi penting jangan hanya ada di foto kedua dan seterusnya.
?? fe-carousel-css | isi | Geser yang pas | 25 | css
Lengkapi supaya guliran mendatar selalu berhenti di awal foto.
```page
<div class="rel"><img alt="A"><img alt="B"></div>
```
```start
.rel {
  display: flex;
  overflow-x: ___;
  scroll-snap-type: ___ mandatory;
}
.rel img {
  flex: 0 0 80%;
  scroll-snap-align: ___;
}
```
```solve
.rel {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
}
.rel img {
  flex: 0 0 80%;
  scroll-snap-align: start;
}
```
~ overflow-x: auto; :: Bisa digulir mendatar
~ scroll-snap-type: x mandatory; :: Berhenti di setiap foto
~ scroll-snap-align: start; :: Berhenti di awal foto
* Arah mendatar adalah sumbu x.
?? fe-carousel-ujung | tulis | Tombol di ujung | 35
Tulis `ujung({ geser, lebar, isi })` yang mengembalikan `{ kiri, kanan }`, bernilai `true` kalau tombolnya harus mati. Beri kelonggaran 1 piksel.
```solve
function ujung({ geser, lebar, isi }) {
  return { kiri: geser <= 1, kanan: geser + lebar >= isi - 1 };
}
```
= ujung({ geser: 0, lebar: 300, isi: 900 }) ==> {"kiri":true,"kanan":false}
= ujung({ geser: 599.5, lebar: 300, isi: 900 }) ==> {"kiri":false,"kanan":true} :: Posisi pecahan tetap dianggap ujung
= ujung({ geser: 0, lebar: 300, isi: 200 }) ==> {"kiri":true,"kanan":true} :: Isi yang muat mematikan keduanya
* Ujung kanan tercapai saat `geser + lebar` mendekati `isi`.
## fe-tabel | Tabel yang bisa diurutkan | Mengurutkan, membagi halaman, dan muat di HP. | 18 | table,aria-sort,localecompare
```live
<div class="gulir" tabindex="0" role="region" aria-labelledby="ket">
<table>
  <caption id="ket">Penjualan hari ini</caption>
  <thead><tr>
    <th scope="col"><button data-urut="nama">Menu</button></th>
    <th scope="col" class="angka"><button data-urut="laku">Laku</button></th>
    <th scope="col" class="angka"><button data-urut="total">Total</button></th>
  </tr></thead>
  <tbody></tbody>
</table>
</div>
---
const data = [
  { nama: "Kopi susu", laku: 42, total: 756000 },
  { nama: "Teh melati", laku: 9, total: 90000 },
  { nama: "Es jeruk", laku: 17, total: 204000 },
];
const state = { kunci: "laku", naik: false };

function urut(daftar, kunci, naik) {
  const hasil = daftar.toSorted((a, b) => typeof a[kunci] === "number" ? a[kunci] - b[kunci] : a[kunci].localeCompare(b[kunci], "id", { numeric: true }));
  return naik ? hasil : hasil.reverse();
}

function gambar() {
  document.querySelector("tbody").replaceChildren(...urut(data, state.kunci, state.naik).map((d) => {
    const tr = document.createElement("tr");
    for (const [isi, kelas] of [[d.nama, ""], [d.laku, "angka"], [d.total.toLocaleString("id-ID"), "angka"]]) {
      const td = tr.insertCell();
      td.textContent = isi;
      td.className = kelas;
    }
    return tr;
  }));
  for (const b of document.querySelectorAll("[data-urut]")) {
    const aktif = b.dataset.urut === state.kunci;
    if (aktif) b.closest("th").setAttribute("aria-sort", state.naik ? "ascending" : "descending");
    else b.closest("th").removeAttribute("aria-sort");
  }
}

document.querySelector("thead").addEventListener("click", (e) => {
  const kunci = e.target.closest("[data-urut]")?.dataset.urut;
  if (!kunci) return;
  state.naik = kunci === state.kunci ? !state.naik : true;
  state.kunci = kunci;
  gambar();
});
gambar();
---
.gulir { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; background: white; }
caption { text-align: left; font-weight: 700; padding: 8px 0; }
th, td { padding: 0 10px; height: 44px; border-bottom: 1px solid #e2e8f0; text-align: left; white-space: nowrap; }
.angka { text-align: right; font-variant-numeric: tabular-nums; }
th button { min-height: 44px; padding: 0; border: 0; background: none; font: inherit; font-weight: 700; }
th[aria-sort="ascending"] button::after { content: " ↑"; }
th[aria-sort="descending"] button::after { content: " ↓"; }
```
### Penjelasan
: toSorted :: Mengembalikan daftar baru. `sort` mengubah data aslinya.
: localeCompare dengan numeric :: “Meja 2” sebelum “Meja 10”. Tanpa itu, urutannya terbalik.
: aria-sort :: Memberi tahu kolom mana yang mengurutkan, dan CSS memakainya untuk panah.
: tabular-nums :: Semua angka sama lebar, sehingga mudah dibandingkan ke bawah.
### Membagi halaman
```run
function halaman(daftar, nomor, perHalaman) {
  const jumlah = Math.max(1, Math.ceil(daftar.length / perHalaman));
  const aman = Math.min(Math.max(1, nomor), jumlah);
  return { isi: daftar.slice((aman - 1) * perHalaman, aman * perHalaman), nomor: aman, jumlah };
}

const angka = Array.from({ length: 23 }, (_, i) => i + 1);
console.log(halaman(angka, 3, 10));
console.log(halaman(angka, 99, 10).nomor);
console.log(halaman([], 1, 10));
```
Urutannya selalu: **saring, urutkan, lalu potong**. Kalau dipotong dulu, yang terurut hanya halaman itu.
Begitu pengguna mengetik di pencarian, kembalikan nomor halaman ke 1. Kalau tidak, ia melihat halaman kosong.
### Tabel di layar kecil
Bungkus dengan area yang bisa digulir mendatar, seperti contoh di atas. Untuk tabel sederhana, setiap baris bisa diubah menjadi kartu lewat media query.
### Ringkasan
- Tombol di dalam `<th>`, bukan `onclick` pada `<th>`.
- Angka rata kanan.
- Data ribuan baris diurutkan di server.
?? fe-tabel-urut | tulis | Mengurutkan data | 45
Tulis `urutkan(daftar, kunci, naik)` tanpa mengubah daftar aslinya. Angka diurutkan sebagai angka, dan teks dengan `localeCompare`.
```solve
function urutkan(daftar, kunci, naik) {
  const arah = naik ? 1 : -1;
  return [...daftar].sort((a, b) => arah * (typeof a[kunci] === "number" ? a[kunci] - b[kunci] : a[kunci].localeCompare(b[kunci], "id")));
}
```
= urutkan([{ n: 10 }, { n: 9 }, { n: 100 }], "n", true).map((x) => x.n) ==> [9,10,100] :: Angka, bukan teks
= urutkan([{ n: 10 }, { n: 9 }, { n: 100 }], "n", false).map((x) => x.n) ==> [100,10,9]
= urutkan([{ n: "teh" }, { n: "Kopi" }, { n: "roti" }], "n", true).map((x) => x.n) ==> ["Kopi","roti","teh"] :: Huruf besar tidak mengacaukan urutan
= (() => { const d = [{ n: 2 }, { n: 1 }]; urutkan(d, "n", true); return d[0].n; })() ==> 2 :: Daftar asli tidak berubah
* Kalikan hasil bandingnya dengan 1 atau -1.
?? fe-tabel-saring | perbaiki | Urutan yang keliru | 35
Pencarian hanya menemukan menu di halaman yang sedang dibuka. Perbaiki urutan langkahnya.
```start
function tampil(daftar, kata, nomor, per) {
  return daftar
    .slice((nomor - 1) * per, nomor * per)
    .filter((x) => x.includes(kata));
}
```
```solve
function tampil(daftar, kata, nomor, per) {
  return daftar
    .filter((x) => x.includes(kata))
    .slice((nomor - 1) * per, nomor * per);
}
```
= tampil(["teh", "roti", "kopi", "kopi susu"], "kopi", 1, 2) ==> ["kopi","kopi susu"]
= tampil(["a1", "a2", "a3"], "a", 2, 2) ==> ["a3"]
* Saring seluruh daftar, baru dipotong.
## fe-saran | Pencarian dengan saran | Kotak isian yang menawarkan pilihan, lengkap dengan keyboard. | 18 | datalist,apg-combobox,clear-timeout
Mulai dari yang paling sederhana. Untuk daftar pendek, HTML sudah cukup.
```html
<label for="kota">Kota</label>
<input id="kota" list="daftar-kota">
<datalist id="daftar-kota">
  <option value="Bandung"></option>
  <option value="Bogor"></option>
</datalist>
```
Buat sendiri kalau kamu perlu mengatur tampilannya, atau sarannya datang dari server.
```live
<label for="kota">Kota</label>
<div class="saran">
  <input id="kota" role="combobox" aria-expanded="false" aria-controls="pilihan" aria-autocomplete="list" autocomplete="off">
  <ul id="pilihan" role="listbox" aria-label="Saran kota" hidden></ul>
</div>
<p id="info" role="status"></p>
---
const KOTA = ["Bandung", "Banda Aceh", "Banjarmasin", "Bogor", "Jakarta", "Surabaya"];
const input = document.querySelector("#kota");
const pilihan = document.querySelector("#pilihan");
let hasil = [];
let aktif = -1;

function gambar() {
  pilihan.replaceChildren(...hasil.map((nama, i) => {
    const li = document.createElement("li");
    li.id = `kota-${i}`;
    li.role = "option";
    li.ariaSelected = String(i === aktif);
    li.textContent = nama;
    return li;
  }));
  pilihan.hidden = hasil.length === 0;
  input.setAttribute("aria-expanded", String(hasil.length > 0));
  if (aktif >= 0) input.setAttribute("aria-activedescendant", `kota-${aktif}`);
  else input.removeAttribute("aria-activedescendant");
}
function pilih(i) {
  input.value = hasil[i];
  document.querySelector("#info").textContent = `Dipilih: ${hasil[i]}`;
  hasil = [];
  aktif = -1;
  gambar();
}

input.addEventListener("input", () => {
  const kata = input.value.trim().toLowerCase();
  hasil = kata ? KOTA.filter((k) => k.toLowerCase().startsWith(kata)) : [];
  aktif = -1;
  gambar();
});
input.addEventListener("keydown", (e) => {
  if (hasil.length === 0) return;
  if (e.key === "ArrowDown") aktif = (aktif + 1) % hasil.length;
  else if (e.key === "ArrowUp") aktif = (aktif <= 0 ? hasil.length : aktif) - 1;
  else if (e.key === "Enter" && aktif >= 0) { e.preventDefault(); return pilih(aktif); }
  else if (e.key === "Escape") hasil = [];
  else return;
  e.preventDefault();
  gambar();
});
pilihan.addEventListener("pointerdown", (e) => e.preventDefault());
pilihan.addEventListener("click", (e) => {
  const li = e.target.closest("li");
  if (li) pilih([...pilihan.children].indexOf(li));
});
input.addEventListener("blur", () => { hasil = []; gambar(); });
---
label { display: block; font-weight: 600; }
.saran { position: relative; min-height: 210px; }
input { width: 100%; box-sizing: border-box; min-height: 48px; padding: 0 12px; font: inherit; }
#pilihan { position: absolute; inset: 52px 0 auto; margin: 0; padding: 4px; list-style: none; background: white; border: 1px solid #cbd5e1; border-radius: 10px; }
#pilihan li { padding: 10px 12px; border-radius: 6px; cursor: pointer; }
#pilihan li[aria-selected="true"], #pilihan li:hover { background: #fef3c7; }
```
Ketik `ba`, lalu pakai panah bawah dan Enter.
### Bagian yang sulit
: aria-activedescendant :: Fokus tetap di kotak isian supaya bisa terus mengetik. Atribut ini menunjukkan pilihan mana yang sedang disorot.
: pointerdown + preventDefault :: Tanpa ini, menekan pilihan memicu `blur` lebih dulu, dan daftarnya hilang sebelum sempat diklik.
: aktif = -1 :: Belum ada yang disorot. Enter tetap mengirim apa yang diketik.
### Menunggu pengguna selesai mengetik
```run
function tunda(fungsi, lama) {
  let jam;
  return (...isi) => {
    clearTimeout(jam);
    jam = setTimeout(() => fungsi(...isi), lama);
  };
}
const cari = tunda((kata) => console.log("mencari", kata), 30);
cari("k");
cari("ko");
cari("kopi");
await new Promise((r) => setTimeout(r, 60));
```
Tiga ketikan, satu permintaan. Untuk server, jeda sekitar 250 milidetik terasa pas.
### Ringkasan
- Coba `<datalist>` dulu.
- Fokus tidak pernah meninggalkan kotak isian.
- Tunda permintaan, dan batalkan yang lama.
?? fe-saran-cocok | tulis | Menyusun saran | 40
Tulis `saran(daftar, kata, banyak)`. Yang **berawalan** `kata` lebih dulu, lalu yang mengandungnya di tengah. Abaikan besar kecil huruf, dan ambil paling banyak `banyak`. Kata kosong menghasilkan `[]`.
```solve
function saran(daftar, kata, banyak) {
  const k = kata.trim().toLowerCase();
  if (!k) return [];
  const awal = daftar.filter((x) => x.toLowerCase().startsWith(k));
  const tengah = daftar.filter((x) => x.toLowerCase().indexOf(k) > 0);
  return [...awal, ...tengah].slice(0, banyak);
}
```
= saran(["Es kopi", "Kopi susu", "Teh", "Kopi hitam"], "kopi", 5) ==> ["Kopi susu","Kopi hitam","Es kopi"]
= saran(["Es kopi", "Kopi susu", "Kopi hitam"], "KO", 2) ==> ["Kopi susu","Kopi hitam"]
= saran(["Teh"], "  ", 5) ==> [] :: Spasi saja tidak menghasilkan saran
* Buat dua daftar, lalu gabungkan.
?? fe-saran-tunda | tulis | Menunda pencarian | 45
Tulis `tunda(fungsi, lama)` yang hanya memanggil `fungsi` setelah tidak ada panggilan baru selama `lama` milidetik, dengan masukan yang terakhir.
```solve
function tunda(fungsi, lama) {
  let jam;
  return (...isi) => {
    clearTimeout(jam);
    jam = setTimeout(() => fungsi(...isi), lama);
  };
}
```
= new Promise((ok) => { const a = []; const f = tunda((x) => a.push(x), 30); f(1); f(2); f(3); setTimeout(() => ok(a), 120); }) ==> [3] :: Hanya yang terakhir
= new Promise((ok) => { const a = []; const f = tunda((x) => a.push(x), 10); f(1); setTimeout(() => f(2), 80); setTimeout(() => ok(a), 200); }) ==> [1,2] :: Yang terpisah jauh tetap jalan
* `clearTimeout` di awal setiap panggilan.
