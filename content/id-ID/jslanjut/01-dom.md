# DOM: mengubah halaman
## jl-dom | Pohon DOM | Bagaimana browser melihat HTML-mu. | 9 | dom,domTree
Browser membaca HTML lalu menyusunnya menjadi pohon objek bernama **DOM**, singkatan dari *Document Object Model*. JavaScript tidak mengubah file HTML. Ia mengubah pohon ini, dan layar langsung mengikuti.
```live
<main id="isi">
  <h1>Kedai Sabrina</h1>
  <p>Buka setiap hari.</p>
</main>
---
const isi = document.querySelector("#isi");

console.log(isi.children.length);
console.log(isi.firstElementChild);
console.log(isi.lastElementChild.textContent);
console.log(isi.parentElement);
```
: document :: Pintu masuk ke seluruh halaman.
: children :: Anak yang berupa elemen.
: firstElementChild, lastElementChild :: Anak elemen pertama dan terakhir.
: parentElement :: Induknya.
: nextElementSibling, previousElementSibling :: Saudara setelah dan sebelumnya.
### Elemen bukan satu-satunya simpul
```live
<ul id="menu">
  <li>Kopi</li>
  <li>Teh</li>
</ul>
---
const menu = document.querySelector("#menu");
console.log(menu.children.length);
console.log(menu.childNodes.length);
console.log(menu.childNodes[0].nodeName);
```
`childNodes` menghitung spasi dan pindah baris sebagai **simpul teks**. Hampir selalu yang kamu inginkan adalah `children`.
### Kapan DOM siap
Skrip dengan `defer` atau `type="module"` berjalan setelah DOM selesai disusun. Kalau skripmu tidak begitu, tunggu peristiwa `DOMContentLoaded`.
> DOM bukan bagian dari bahasa JavaScript. Browser yang menyediakannya. Karena itu `document` tidak ada di Node.js.
! ReferenceError: document is not defined | Tidak ada halaman di sini. | Kode dijalankan di Node.js atau di dalam Web Worker. | Jalankan di halaman web.
?? jl-dom-hitung | tulis | Menjelajah pohon | 25
Simpan jumlah butir di dalam `#menu` ke `const jumlah`, dan teks butir terakhir ke `const terakhir`.
```page
<ul id="menu">
  <li>Kopi</li>
  <li>Teh</li>
  <li>Roti</li>
</ul>
```
```solve
const menu = document.querySelector("#menu");
const jumlah = menu.children.length;
const terakhir = menu.lastElementChild.textContent;
```
= jumlah ==> 3
= terakhir ==> "Roti"
* Pakai `children`, bukan `childNodes`.

## jl-pilih | Mencari elemen | querySelector, closest, dan matches. | 9 | searching,dom
```live
<ul>
  <li class="menu habis">Kopi</li>
  <li class="menu">Teh</li>
  <li class="menu">Roti</li>
</ul>
---
const pertama = document.querySelector(".menu");
const semua = document.querySelectorAll(".menu");

console.log(pertama.textContent);
console.log(semua.length);

for (const el of semua) {
  if (!el.matches(".habis")) el.style.color = "teal";
}
```
: querySelector(css) :: Elemen **pertama** yang cocok, atau `null`. Selectornya sama dengan CSS.
: querySelectorAll(css) :: Semua yang cocok, berupa **NodeList**.
: matches(css) :: Apakah elemen ini cocok?
: closest(css) :: Naik ke atas sampai menemukan yang cocok. Dimulai dari dirinya sendiri.
: getElementById(id) :: Khusus `id`, tanpa tanda `#`.
### NodeList bukan array
```live
<p>a</p><p>b</p>
---
const semua = document.querySelectorAll("p");
console.log(typeof semua.map);
console.log([...semua].map((el) => el.textContent));
```
`forEach` dan `for…of` bisa langsung dipakai. Untuk `map` dan `filter`, ubah dulu dengan `[...semua]`.
### Hidup atau diam
```live
<ul id="u"><li class="x">1</li></ul>
---
const hidup = document.getElementsByClassName("x");
const diam = document.querySelectorAll(".x");

const baru = document.createElement("li");
baru.className = "x";
document.querySelector("#u").append(baru);

console.log(hidup.length, diam.length);
```
Hasil `getElementsBy…` ikut berubah saat halaman berubah. Hasil `querySelectorAll` adalah potret sesaat. Menghapus elemen sambil menelusuri koleksi yang hidup sering melewatkan isi, jadi pilih `querySelectorAll`.
### Mencari di dalam elemen
`kartu.querySelector("h3")` hanya mencari di dalam `kartu`. Ini lebih aman daripada mencari di seluruh halaman.
! TypeError: Cannot set properties of null | Elemen tidak ditemukan. | Selector salah, tanda `#` atau titik tertinggal, atau skrip berjalan terlalu awal. | Tampilkan hasil `querySelector` sebelum memakainya.
?? jl-pilih-semua | perbaiki | Baru satu yang berubah | 25
Semua `.harga` seharusnya mendapat class `tebal`, tetapi hanya yang pertama yang berubah.
```page
<p class="harga">18000</p>
<p class="harga">10000</p>
```
```start
const harga = document.querySelector(".harga");
harga.classList.add("tebal");
```
```solve
const harga = document.querySelectorAll(".harga");
for (const el of harga) el.classList.add("tebal");
```
= document.querySelectorAll(".harga.tebal").length ==> 2
* Pakai `querySelectorAll`, lalu telusuri dengan `for…of`.
?? jl-pilih-induk | tulis | Naik ke kartu | 25
Tulis fungsi `kartuDari(el)` yang mengembalikan `id` dari `.kartu` terdekat di atas `el`, atau `null`.
```page
<article class="kartu" id="kopi"><p><button>Pesan</button></p></article>
<button id="lepas">Lain</button>
```
```solve
const kartuDari = (el) => el.closest(".kartu")?.id ?? null;
```
= kartuDari(document.querySelector("#kopi button")) ==> "kopi"
= kartuDari(document.querySelector("#lepas")) ==> null
* `closest` mengembalikan `null` kalau tidak ada.

## jl-ubah | Mengubah isi dan tampilan | Teks, class, atribut, dan data. | 11 | attributes,modifying
### Teks
```live
<p id="a">Lama</p>
<p id="b">Lama</p>
---
const isi = "<b>Tebal?</b>";
document.querySelector("#a").textContent = isi;
document.querySelector("#b").innerHTML = isi;
```
: textContent :: Memasukkan teks apa adanya. **Aman** untuk isian pengguna.
: innerHTML :: Membaca teks sebagai HTML. **Berbahaya** untuk data dari luar, karena bisa membawa kode jahat.
### Class
```live
<button id="t">Ganti tema</button>
---
const t = document.querySelector("#t");
t.addEventListener("click", () => {
  const gelap = document.body.classList.toggle("gelap");
  t.textContent = gelap ? "Mode terang" : "Mode gelap";
});
---
.gelap { background: #1f2937; }
```
`classList` punya `add`, `remove`, `toggle`, dan `contains`. Taruh gayanya di CSS, dan biarkan JavaScript hanya menyalakan class.
### Atribut dan properti
```live
<input id="i" value="awal">
---
const i = document.querySelector("#i");
i.value = "diubah";
console.log(i.value);
console.log(i.getAttribute("value"));
i.disabled = true;
i.setAttribute("aria-label", "Nama");
console.log(i.outerHTML);
```
**Atribut** tertulis di HTML dan selalu berupa teks. **Properti** dimiliki objek DOM dan bisa berupa tipe apa saja. Untuk `value`, atribut adalah nilai awal, sedangkan properti adalah isi saat ini.
### Data milikmu sendiri
```live
<li id="k" data-menu-id="7" data-harga="18000">Kopi</li>
---
const { menuId, harga } = document.querySelector("#k").dataset;
console.log(menuId, Number(harga) + 1000);
```
`data-menu-id` dibaca sebagai `dataset.menuId`. Isinya selalu teks.
### Gaya langsung
```live
<p id="p">Warna</p>
---
const p = document.querySelector("#p");
p.style.backgroundColor = "gold";
p.style.setProperty("--jarak", "8px");
console.log(getComputedStyle(p).backgroundColor);
```
`style` hanya membaca gaya yang ditulis langsung di elemen. Untuk hasil akhir dari semua CSS, pakai `getComputedStyle`.
! Tag HTML muncul sebagai tulisan | Isinya dimasukkan sebagai teks. | Memakai `textContent` untuk HTML. | Buat elemennya dengan `createElement`.
! dataset.menu-id menghasilkan NaN | Tanda hubung dibaca sebagai pengurangan. | Nama data ditulis seperti di HTML. | Pakai `dataset.menuId`.
?? jl-ubah-status | tulis | Tandai habis | 25
Pada `#kopi`, tambahkan class `habis` dan ganti teksnya menjadi `Kopi (habis)`.
```page
<p id="kopi">Kopi</p>
```
```solve
const kopi = document.querySelector("#kopi");
kopi.classList.add("habis");
kopi.textContent = "Kopi (habis)";
```
= document.querySelector("#kopi").classList.contains("habis") ==> true
= document.querySelector("#kopi").textContent ==> "Kopi (habis)"
* Simpan elemennya dulu ke variabel.
?? jl-ubah-aman | ganti | Isian yang berbahaya | 30
Nama dari pengguna dimasukkan sebagai HTML. Ganti dengan cara yang aman.
```page
<p id="halo"></p>
```
```start
function sapa(nama) {
  document.querySelector("#halo").innerHTML = "Halo " + nama;
}
```
```solve
function sapa(nama) {
  document.querySelector("#halo").textContent = "Halo " + nama;
}
```
= (sapa("<b>x</b>"), document.querySelector("#halo").children.length) ==> 0 :: Tag dari pengguna tidak menjadi elemen
= (sapa("Sabrina"), document.querySelector("#halo").textContent) ==> "Halo Sabrina"
* Pakai properti yang memperlakukan isinya sebagai teks.

## jl-buat | Membuat dan menghapus elemen | createElement, append, template, dan remove. | 10 | modifying,dom
```live
<ul id="menu"><li>Kopi</li></ul>
<button id="tambah">Tambah teh</button>
---
const menu = document.querySelector("#menu");

document.querySelector("#tambah").addEventListener("click", () => {
  const li = document.createElement("li");
  li.textContent = "Teh";
  menu.append(li);
});
```
1. Buat elemennya. Ia belum terlihat.
2. Isi teks, class, dan atributnya.
3. Pasang ke halaman.
### Letak pemasangan
: induk.append(x) :: Di akhir, di dalam induk.
: induk.prepend(x) :: Di awal, di dalam induk.
: el.before(x), el.after(x) :: Di luar, sebelum atau setelah `el`.
: el.replaceWith(x) :: Menggantikan `el`.
: el.remove() :: Menghapus `el`.
: induk.replaceChildren(...x) :: Mengganti seluruh isi. Tanpa argumen, mengosongkan.
Memasang elemen yang sudah ada di halaman akan **memindahkannya**, bukan menyalinnya. Untuk menyalin, pakai `el.cloneNode(true)`.
### Dari data menjadi daftar
```live
<ul id="daftar"></ul>
---
const data = [{ nama: "Kopi", harga: 18000 }, { nama: "Teh", harga: 10000 }];

const baris = data.map(({ nama, harga }) => {
  const li = document.createElement("li");
  li.textContent = `${nama} - Rp${harga}`;
  return li;
});
document.querySelector("#daftar").replaceChildren(...baris);
```
Semua baris dibuat dulu, lalu dipasang sekali. Browser cukup menggambar satu kali.
### Cetakan dengan template
```live
<template id="cetak"><article class="kartu"><h3></h3><p></p></article></template>
<div id="wadah"></div>
---
const cetak = document.querySelector("#cetak");
for (const nama of ["Kopi", "Teh"]) {
  const salinan = cetak.content.cloneNode(true);
  salinan.querySelector("h3").textContent = nama;
  salinan.querySelector("p").textContent = "Tersedia";
  document.querySelector("#wadah").append(salinan);
}
```
Isi `<template>` tidak ditampilkan sampai disalin. Cocok untuk struktur yang panjang.
! [object HTMLLIElement] muncul di halaman | Elemen dijadikan teks. | Elemen disambung dengan `+=` ke `innerHTML`. | Pakai `append(li)`.
! Tombol di dalam daftar berhenti bekerja | Elemen lamanya diganti yang baru. | `innerHTML +=` membuat ulang seluruh isi. | Pakai `append`, atau event delegation.
?? jl-buat-daftar | tulis | Tampilkan daftar | 35
Tulis fungsi `tampilkan(nama)` yang mengganti isi `#menu` dengan satu `<li>` untuk setiap nama di array.
```page
<ul id="menu"><li>Memuat…</li></ul>
```
```solve
function tampilkan(nama) {
  const baris = nama.map((x) => {
    const li = document.createElement("li");
    li.textContent = x;
    return li;
  });
  document.querySelector("#menu").replaceChildren(...baris);
}
```
= (tampilkan(["Kopi", "Teh"]), [...document.querySelectorAll("#menu li")].map((x) => x.textContent)) ==> ["Kopi","Teh"]
= (tampilkan([]), document.querySelector("#menu").children.length) ==> 0 :: Daftar kosong mengosongkan isi
= (tampilkan(["<i>x</i>"]), document.querySelector("#menu i")) ==> null :: Nama tidak dibaca sebagai HTML
* Buat array elemen dengan `map`.
* Pasang dengan `replaceChildren(...baris)`.
?? jl-buat-hapus | tulis | Bersihkan yang habis | 25
Hapus semua elemen `.habis` dari halaman.
```page
<p class="habis">Kopi</p><p>Teh</p><p class="habis">Roti</p>
```
```solve
for (const el of document.querySelectorAll(".habis")) el.remove();
```
= document.querySelectorAll(".habis").length ==> 0
= document.querySelectorAll("p").length ==> 1
* Telusuri `querySelectorAll`, lalu panggil `remove()`.

# Event
## jl-event | Mendengarkan peristiwa | addEventListener dan jenis-jenis event. | 10 | events,listener
**Event** adalah kabar dari browser bahwa sesuatu terjadi: tombol ditekan, isian berubah, atau halaman digulir.
```live
<button id="b">Ditekan 0 kali</button>
---
const b = document.querySelector("#b");
let jumlah = 0;

b.addEventListener("click", () => {
  jumlah++;
  b.textContent = `Ditekan ${jumlah} kali`;
});
```
: b.addEventListener :: Mendaftarkan pendengar pada elemen `b`.
: "click" :: Nama event, tanpa awalan `on`.
: () => { … } :: Fungsi yang dijalankan **setiap kali** event terjadi.
### Event yang sering dipakai
: click :: Ditekan dengan mouse, jari, atau Enter pada tombol.
: input :: Isian berubah, di setiap ketikan.
: change :: Isian selesai diubah, atau pilihan diganti.
: submit :: Formulir dikirim. Dipasang di `<form>`.
: keydown :: Tombol keyboard ditekan.
: focusin, focusout :: Fokus masuk dan keluar.
: pointerdown, pointermove, pointerup :: Gerakan mouse, jari, dan pena sekaligus.
: load, error :: Gambar atau file berhasil atau gagal dimuat.
### Pilihan tambahan
```live
<button id="sekali">Hanya sekali</button>
---
document.querySelector("#sekali").addEventListener("click", (e) => {
  e.currentTarget.textContent = "Sudah";
  console.log("berjalan");
}, { once: true });
```
: once: true :: Lepas otomatis setelah satu kali.
: passive: true :: Berjanji tidak membatalkan guliran, sehingga gerakannya lebih lancar.
: signal :: Melepas banyak pendengar sekaligus dengan `AbortController`.
### Melepas pendengar
```live
<button id="x">Tekan dua kali</button>
---
const kendali = new AbortController();
const x = document.querySelector("#x");
let n = 0;
x.addEventListener("click", () => {
  console.log(++n);
  if (n === 2) kendali.abort();
}, { signal: kendali.signal });
```
`removeEventListener` membutuhkan fungsi yang **sama persis**. Fungsi panah yang ditulis ulang adalah fungsi lain, jadi tidak akan terlepas.
> Pakai `<button>` untuk hal yang bisa ditekan. `<div>` dengan `click` tidak bisa dijangkau keyboard.
! Fungsi langsung berjalan saat halaman dibuka | Fungsinya dipanggil, bukan dikirim. | Menulis `addEventListener("click", simpan())`. | Hapus kurungnya: `simpan`.
! Satu klik berjalan berkali-kali | Pendengar yang sama terpasang berulang. | `addEventListener` berada di dalam fungsi yang dipanggil terus. | Pasang sekali saja di luar.
?? jl-event-hitung | tulis | Penghitung | 30
Setiap kali `#tambah` ditekan, angka di `#angka` bertambah satu.
```page
<button id="tambah">Tambah</button>
<output id="angka">0</output>
```
```solve
const angka = document.querySelector("#angka");
let n = 0;
document.querySelector("#tambah").addEventListener("click", () => {
  n++;
  angka.textContent = n;
});
```
= document.querySelector("#angka").textContent ==> "0" :: Awalnya 0
= (document.querySelector("#tambah").click(), document.querySelector("#tambah").click(), document.querySelector("#angka").textContent) ==> "2" :: Dua kali tekan menjadi 2
* Simpan hitungannya di variabel di luar pendengar.
?? jl-event-langsung | perbaiki | Berjalan sendiri | 20
Pesan muncul sebelum tombol ditekan. Perbaiki pemasangannya.
```page
<button id="b">Simpan</button><p id="p"></p>
```
```start
function simpan() {
  document.querySelector("#p").textContent = "Tersimpan";
}
document.querySelector("#b").addEventListener("click", simpan());
```
```solve
function simpan() {
  document.querySelector("#p").textContent = "Tersimpan";
}
document.querySelector("#b").addEventListener("click", simpan);
```
= document.querySelector("#p").textContent ==> "" :: Belum ada pesan sebelum ditekan
= (document.querySelector("#b").click(), document.querySelector("#p").textContent) ==> "Tersimpan"
* Kirim fungsinya, jangan hasilnya.

## jl-objek-event | Objek event | target, tombol keyboard, dan preventDefault. | 9 | events,listener
Setiap pendengar menerima satu objek berisi keterangan tentang kejadiannya.
```live
<input id="cari" placeholder="Ketik, lalu Enter">
<p id="p"></p>
---
const cari = document.querySelector("#cari");
const p = document.querySelector("#p");

cari.addEventListener("input", (e) => {
  p.textContent = `Panjang: ${e.target.value.length}`;
});
cari.addEventListener("keydown", (e) => {
  if (e.key === "Enter") p.textContent = `Mencari ${cari.value}`;
  if (e.key === "Escape") cari.value = "";
});
```
: e.target :: Elemen tempat kejadian itu **bermula**.
: e.currentTarget :: Elemen tempat pendengar ini **dipasang**.
: e.key :: Nama tombolnya, misalnya `"Enter"` atau `"a"`.
: e.ctrlKey, e.shiftKey, e.metaKey :: Apakah tombol bantu sedang ditahan.
: e.clientX, e.clientY :: Letak penunjuk di layar.
### Membatalkan perilaku bawaan
```live
<a id="a" href="https://contoh.id">Tautan yang ditahan</a>
---
document.querySelector("#a").addEventListener("click", (e) => {
  e.preventDefault();
  console.log("Tidak pindah halaman");
});
```
`preventDefault()` menghentikan hal yang biasanya dilakukan browser: pindah halaman, mengirim formulir, atau mencentang kotak.
### Membuat event sendiri
```live
<div id="keranjang"></div>
---
const keranjang = document.querySelector("#keranjang");
keranjang.addEventListener("isi-berubah", (e) => {
  console.log("Jumlah:", e.detail.jumlah);
});
keranjang.dispatchEvent(new CustomEvent("isi-berubah", { detail: { jumlah: 3 } }));
```
Berguna supaya bagian halaman bisa saling memberi kabar tanpa saling mengenal.
! Pintasan keyboard berjalan saat mengetik di isian | Pendengar di `document` menerima semua ketikan. | Asal event tidak diperiksa. | Abaikan kalau `e.target.matches("input, textarea")`.
?? jl-objek-event-enter | tulis | Kirim dengan Enter | 30
Saat Enter ditekan di `#pesan`, pindahkan isinya ke `#hasil` lalu kosongkan isiannya. Tombol lain tidak berpengaruh.
```page
<input id="pesan"><p id="hasil"></p>
```
```solve
const pesan = document.querySelector("#pesan");
pesan.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  document.querySelector("#hasil").textContent = pesan.value;
  pesan.value = "";
});
```
= (() => { const i = document.querySelector("#pesan"); i.value = "Halo"; i.dispatchEvent(new KeyboardEvent("keydown", { key: "a" })); return document.querySelector("#hasil").textContent; })() ==> "" :: Tombol a tidak mengirim
= (() => { const i = document.querySelector("#pesan"); i.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" })); return [document.querySelector("#hasil").textContent, i.value]; })() ==> ["Halo",""] :: Enter mengirim lalu mengosongkan
* Periksa `e.key`.

## jl-bubbling | Bubbling dan delegation | Event naik ke induknya. | 12 | bubbling,delegation
Saat sebuah tombol ditekan, event tidak berhenti di tombol itu. Ia **naik** ke semua induknya.
```live
<div id="luar">Luar
  <button id="dalam">Dalam</button>
</div>
---
document.querySelector("#luar").addEventListener("click", (e) => {
  console.log("luar. target:", e.target.id, "| currentTarget:", e.currentTarget.id);
});
document.querySelector("#dalam").addEventListener("click", () => console.log("dalam"));
---
#luar { background: white; padding: 16px; }
```
### Tiga fase
1. **Capturing**: dari `window` turun ke elemen.
2. **Target**: tiba di elemen yang ditekan.
3. **Bubbling**: naik kembali ke `window`.
Pendengar biasa berjalan di fase naik. Dengan `{ capture: true }`, ia berjalan di fase turun.
```live
<div id="d"><button id="t">Tekan</button></div>
---
const d = document.querySelector("#d");
const t = document.querySelector("#t");
d.addEventListener("click", () => console.log("3. induk, naik"));
d.addEventListener("click", () => console.log("1. induk, turun"), { capture: true });
t.addEventListener("click", () => console.log("2. tombol"));
t.click();
```
### Event delegation
Karena event naik, cukup **satu** pendengar di induk untuk semua anaknya, termasuk anak yang baru ditambahkan nanti.
```live
<ul id="tugas">
  <li>Belajar DOM <button data-hapus>Hapus</button></li>
  <li>Minum kopi <button data-hapus>Hapus</button></li>
</ul>
<button id="baru">Tambah tugas</button>
---
const tugas = document.querySelector("#tugas");

tugas.addEventListener("click", (e) => {
  const tombol = e.target.closest("[data-hapus]");
  if (!tombol) return;
  tombol.closest("li").remove();
});

document.querySelector("#baru").addEventListener("click", () => {
  const li = tugas.lastElementChild?.cloneNode(true);
  if (li) tugas.append(li);
});
```
: e.target.closest("[data-hapus]") :: Mencari tombolnya, walaupun yang tertekan adalah ikon di dalam tombol.
: if (!tombol) return :: Klik di tempat lain diabaikan.
### Menghentikan perjalanan
`e.stopPropagation()` menghentikan event supaya tidak naik. Hindari kalau bisa, karena menu yang menutup saat klik di luar atau pencatat statistik tidak akan menerima event itu. Lebih baik periksa `e.target`.
> Tidak semua event naik. `focus`, `blur`, `mouseenter`, dan `mouseleave` tidak. Untuk fokus, pakai `focusin` dan `focusout`.
! Tombol yang baru ditambahkan tidak bereaksi | Pendengar hanya terpasang pada tombol lama. | `querySelectorAll` dijalankan sebelum tombol itu ada. | Pasang satu pendengar di induknya.
?? jl-bubbling-delegasi | tulis | Satu pendengar untuk semua | 45
Pasang **satu** pendengar di `#menu`. Saat tombol di dalam `<li>` ditekan, tambahkan class `dipilih` ke `<li>`-nya. Menu baru juga harus bekerja.
```page
<ul id="menu">
  <li>Kopi <button><b>Pilih</b></button></li>
  <li>Teh <button><b>Pilih</b></button></li>
</ul>
```
```solve
document.querySelector("#menu").addEventListener("click", (e) => {
  const tombol = e.target.closest("button");
  if (!tombol) return;
  tombol.closest("li").classList.add("dipilih");
});
```
= (document.querySelector("#menu li:nth-child(2) b").click(), [...document.querySelectorAll("#menu li")].map((x) => x.classList.contains("dipilih"))) ==> [false,true] :: Menekan tulisan di dalam tombol tetap bekerja
= (() => { const li = document.createElement("li"); li.innerHTML = "Roti <button>Pilih</button>"; document.querySelector("#menu").append(li); li.querySelector("button").click(); return li.className; })() ==> "dipilih" :: Menu baru ikut bekerja
= (document.querySelector("#menu li").click(), document.querySelector("#menu li").className) ==> "" :: Klik di luar tombol diabaikan
* Cari tombolnya dengan `e.target.closest("button")`.
* Dari tombol, naik ke `closest("li")`.

## jl-formulir | Formulir | FormData, validasi, dan pesan kesalahan. | 11 | forms,formData
```live
<form id="f">
  <label>Nama <input name="nama" required minlength="3"></label>
  <label>Jumlah <input name="jumlah" type="number" min="1" value="1"></label>
  <button>Pesan</button>
</form>
<p id="hasil" role="status"></p>
---
const f = document.querySelector("#f");

f.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(f));
  console.log(data);
  document.querySelector("#hasil").textContent = `Terima kasih, ${data.nama}`;
  f.reset();
});
---
label { display: block; margin-bottom: 8px; }
```
: submit :: Pasang di `<form>`, bukan di tombol. Dengan begitu Enter juga bekerja.
: e.preventDefault() :: Supaya halaman tidak dimuat ulang.
: new FormData(f) :: Mengumpulkan semua isian yang punya `name`.
: Object.fromEntries( ) :: Menjadikannya objek biasa. Semua nilainya teks.
Event `submit` hanya terjadi kalau semua aturan HTML terpenuhi, seperti `required` dan `min`.
### Pesan buatan sendiri
```live
<form id="f">
  <label>Kode promo <input id="kode" name="kode"></label>
  <button>Pakai</button>
</form>
---
const kode = document.querySelector("#kode");
kode.addEventListener("input", () => {
  const benar = kode.value === "" || /^[A-Z]{4}\d{2}$/.test(kode.value);
  kode.setCustomValidity(benar ? "" : "Contoh kode: KOPI10");
  kode.reportValidity();
});
```
: setCustomValidity("pesan") :: Menandai isian ini salah. Teks kosong berarti benar.
: reportValidity() :: Menampilkan pesannya.
: el.validity.valueMissing :: Alasan yang lebih rinci: `typeMismatch`, `tooShort`, `rangeUnderflow`, dan lainnya.
### Nilai yang bersama
```run
const params = new URLSearchParams("rasa=manis&topping=boba&topping=keju");
console.log(params.get("topping"));
console.log(params.getAll("topping"));
```
`FormData` dan `URLSearchParams` boleh punya beberapa nilai dengan nama yang sama, misalnya kotak centang. `Object.fromEntries` hanya menyimpan yang terakhir, jadi pakai `getAll`.
> Pemeriksaan di browser hanya untuk kenyamanan. Siapa pun bisa melewatinya. Server tetap wajib memeriksa ulang.
! Halaman dimuat ulang saat menekan tombol | Formulirnya benar-benar dikirim. | `e.preventDefault()` belum dipanggil. | Tambahkan di baris pertama pendengar `submit`.
! FormData kosong | Isian tidak dikenali. | Atribut `name` belum ditulis. | Tambahkan `name` pada setiap isian.
?? jl-formulir-baca | tulis | Baca pesanan | 40
Saat `#f` dikirim, cegah pemuatan ulang, lalu isi `#hasil` dengan bentuk `2 Kopi`. Teksnya harus memakai isian `jumlah` dan `menu`.
```page
<form id="f">
  <input name="menu" value="Kopi">
  <input name="jumlah" type="number" value="2">
  <button>Pesan</button>
</form>
<p id="hasil"></p>
```
```solve
const f = document.querySelector("#f");
f.addEventListener("submit", (e) => {
  e.preventDefault();
  const { menu, jumlah } = Object.fromEntries(new FormData(f));
  document.querySelector("#hasil").textContent = `${jumlah} ${menu}`;
});
```
= (() => { const e = new Event("submit", { cancelable: true, bubbles: true }); document.querySelector("#f").dispatchEvent(e); return e.defaultPrevented; })() ==> true :: Halaman tidak dimuat ulang
= document.querySelector("#hasil").textContent ==> "2 Kopi"
* Ambil isinya dengan `new FormData(f)`.

# Browser dan data
## jl-simpan | Menyimpan di perangkat | localStorage dan sessionStorage. | 9 | storage
```live
<label>Nama <input id="nama"></label>
<button id="simpan">Simpan</button>
<p id="p"></p>
---
const nama = document.querySelector("#nama");
const p = document.querySelector("#p");
const tampil = () => { p.textContent = `Tersimpan: ${localStorage.getItem("nama") ?? "-"}`; };

document.querySelector("#simpan").addEventListener("click", () => {
  localStorage.setItem("nama", nama.value);
  tampil();
});
tampil();
```
: setItem(kunci, nilai) :: Menyimpan. Nilainya selalu menjadi teks.
: getItem(kunci) :: Membaca, atau `null` kalau tidak ada.
: removeItem(kunci) :: Menghapus satu.
: localStorage :: Bertahan setelah browser ditutup.
: sessionStorage :: Hilang saat tab ditutup.
Di aplikasi ini penyimpanannya tiruan dan kosong lagi setiap contoh dijalankan ulang.
### Menyimpan objek
```live
<p>Lihat konsol</p>
---
function muat(kunci, cadangan) {
  try {
    return JSON.parse(localStorage.getItem(kunci)) ?? cadangan;
  } catch {
    return cadangan;
  }
}
const simpan = (kunci, nilai) => localStorage.setItem(kunci, JSON.stringify(nilai));

console.log(muat("keranjang", []));
simpan("keranjang", ["Kopi", "Teh"]);
console.log(muat("keranjang", []));
localStorage.setItem("keranjang", "{rusak");
console.log(muat("keranjang", []));
```
Data yang tersimpan bisa rusak atau berasal dari versi lama. Selalu siapkan cadangannya.
### Batasnya
- Sekitar 5 MB untuk setiap situs, dan hanya teks.
- Berjalan sinkron, jadi data besar menghambat halaman. Untuk itu ada **IndexedDB**.
- Bisa dibaca skrip apa pun di halaman yang sama. Jangan menyimpan sandi atau token rahasia.
- `setItem` bisa gagal saat penuh atau diblokir.
### Memberi kabar ke tab lain
Event `storage` di `window` terjadi di tab **lain** saat datanya berubah. Berguna untuk menyamakan tema atau status masuk.
! [object Object] tersimpan | Objek diubah menjadi teks begitu saja. | Lupa `JSON.stringify`. | Bungkus sebelum menyimpan, dan `JSON.parse` saat membaca.
?? jl-simpan-hitung | tulis | Jumlah kunjungan | 35
Tulis fungsi `kunjungi()` yang menambah angka di kunci `"kunjungan"` lalu mengembalikan angka barunya. Mulai dari 1.
```page
<p>Kunjungan</p>
```
```solve
function kunjungi() {
  const n = Number(localStorage.getItem("kunjungan") ?? 0) + 1;
  localStorage.setItem("kunjungan", n);
  return n;
}
```
= kunjungi() ==> 1
= kunjungi() ==> 2
= localStorage.getItem("kunjungan") ==> "2"
* Isi yang dibaca berupa teks. Ubah dengan `Number`.

## jl-ukuran | Ukuran, letak, dan guliran | Geometri elemen dan IntersectionObserver. | 9 | sizes,observer
```live
<div id="k">Kotak</div>
---
const k = document.querySelector("#k");
const { width, height, top } = k.getBoundingClientRect();
console.log(Math.round(width), Math.round(height), Math.round(top));
console.log(k.offsetWidth, k.clientWidth, k.scrollHeight);
---
#k { width: 120px; padding: 10px; border: 5px solid teal; }
```
: getBoundingClientRect() :: Ukuran dan letak terhadap **layar**. Berubah saat digulir, dan memperhitungkan transform.
: offsetWidth :: Lebar termasuk garis tepi.
: clientWidth :: Lebar tanpa garis tepi, termasuk padding.
: scrollHeight :: Tinggi seluruh isi, termasuk yang tersembunyi.
: scrollTop :: Seberapa jauh isinya sudah digulir.
### Menggulir ke elemen
`el.scrollIntoView({ behavior: "smooth", block: "center" })` membawa elemen ke tengah layar.
### Tahu kapan elemen terlihat
```live
<div id="g">
  <p>Gulir ke bawah.</p>
  <div class="ruang"></div>
  <p id="akhir">Bagian akhir</p>
</div>
---
const pengamat = new IntersectionObserver((daftar) => {
  for (const x of daftar) {
    if (x.isIntersecting) {
      x.target.classList.add("terlihat");
      console.log("Bagian akhir terlihat");
    }
  }
}, { root: document.querySelector("#g"), threshold: 0.5 });

pengamat.observe(document.querySelector("#akhir"));
---
#g { height: 140px; overflow: auto; background: white; padding: 0 12px; }
.ruang { height: 220px; }
#akhir { padding: 12px; }
.terlihat { background: gold; }
```
Mendengarkan `scroll` lalu mengukur setiap kali itu berat. `IntersectionObserver` hanya memberi kabar saat keadaan berubah. Dipakai untuk memuat gambar belakangan, gulir tanpa akhir, dan menandai menu yang aktif.
: threshold: 0.5 :: Memberi kabar saat separuh elemen terlihat.
: rootMargin: "200px" :: Memberi kabar lebih awal, sebelum elemen masuk.
: unobserve(el), disconnect() :: Berhenti mengamati.
### Pengamat lain
: ResizeObserver :: Ukuran elemen berubah.
: MutationObserver :: Isi atau atribut DOM berubah.
! Ukuran selalu 0 | Elemen belum digambar. | Elemen `display: none` atau belum dipasang ke halaman. | Ukur setelah elemen terlihat.
?? jl-ukuran-sumber | isi | Amati elemen | 25
Lengkapi supaya setiap `.kartu` diamati, dan mendapat class `muncul` saat terlihat.
```start
const pengamat = new ___((daftar) => {
  for (const x of daftar) {
    if (x.___) x.target.classList.add("muncul");
  }
});
for (const el of document.querySelectorAll(".kartu")) pengamat.___(el);
```
```solve
const pengamat = new IntersectionObserver((daftar) => {
  for (const x of daftar) {
    if (x.isIntersecting) x.target.classList.add("muncul");
  }
});
for (const el of document.querySelectorAll(".kartu")) pengamat.observe(el);
```
~ new IntersectionObserver( :: Memakai IntersectionObserver
~ x.isIntersecting :: Memeriksa apakah terlihat
~ pengamat.observe(el) :: Setiap kartu diamati
* Nama kelasnya diawali `Intersection`.

## jl-keadaan | Keadaan dan tampilan | Satu sumber data, satu fungsi render. | 13 | modifying,xss
Halaman yang rumit cepat berantakan kalau data tersebar di DOM. Pola yang dipakai React, Vue, dan Svelte bisa ditulis sendiri: **data → tampilan**.
```live
<form id="f"><input name="nama" placeholder="Tugas baru" required><button>Tambah</button></form>
<ul id="daftar"></ul>
<p id="sisa"></p>
---
let keadaan = { tugas: [{ id: 1, nama: "Belajar DOM", selesai: false }] };

function ubah(bagian) {
  keadaan = { ...keadaan, ...bagian };
  render();
}

function render() {
  const baris = keadaan.tugas.map((t) => {
    const li = document.createElement("li");
    const label = document.createElement("label");
    const cek = Object.assign(document.createElement("input"), { type: "checkbox", checked: t.selesai });
    cek.dataset.id = t.id;
    label.append(cek, ` ${t.nama}`);
    li.append(label);
    return li;
  });
  document.querySelector("#daftar").replaceChildren(...baris);
  document.querySelector("#sisa").textContent = `Sisa: ${keadaan.tugas.filter((t) => !t.selesai).length}`;
}

document.querySelector("#f").addEventListener("submit", (e) => {
  e.preventDefault();
  const nama = new FormData(e.target).get("nama");
  ubah({ tugas: [...keadaan.tugas, { id: Date.now(), nama, selesai: false }] });
  e.target.reset();
});
document.querySelector("#daftar").addEventListener("change", (e) => {
  const id = Number(e.target.dataset.id);
  ubah({ tugas: keadaan.tugas.map((t) => (t.id === id ? { ...t, selesai: e.target.checked } : t)) });
});
render();
```
1. Pengguna melakukan sesuatu.
2. Event mengubah **data**, bukan tampilan.
3. `render` menggambar ulang dari data.
Tidak ada tempat kedua yang menyimpan jumlah tugas, jadi tidak mungkin berbeda.
### Kelemahannya
Menggambar ulang semuanya membuang fokus dan posisi kursor. Pustaka besar mengatasinya dengan mencocokkan elemen lama dan baru, lalu mengubah yang berbeda saja. Di halaman kecil, cara di atas sudah cukup.
### Bahaya XSS
```banding
li.innerHTML = `<b>${komentar.isi}</b>`;
---
const b = document.createElement("b");
b.textContent = komentar.isi;
li.append(b);
---
Komentar berisi `<img src=x onerror="…">` akan menjalankan kode di browser pengunjung lain. Serangan ini bernama **cross-site scripting**.
```
Kalau memang harus menampilkan HTML dari luar, bersihkan dulu dengan pustaka khusus seperti DOMPurify.
! Tampilan dan data berbeda | Ada bagian yang mengubah DOM langsung. | Perubahan tidak melewati satu pintu. | Selalu ubah data, lalu panggil `render`.
?? jl-keadaan-keranjang | tulis | Keranjang kecil | 55
Lengkapi `render()` supaya `#isi` berisi satu `<li>` untuk setiap barang dengan bentuk `Kopi x2`, dan `#total` berisi jumlah `harga * jumlah`.
```page
<ul id="isi"></ul>
<output id="total"></output>
```
```start
let barang = [];

function ubah(baru) {
  barang = baru;
  render();
}

function render() {
  // Lengkapi di sini
}
```
```solve
let barang = [];

function ubah(baru) {
  barang = baru;
  render();
}

function render() {
  const baris = barang.map((b) => {
    const li = document.createElement("li");
    li.textContent = `${b.nama} x${b.jumlah}`;
    return li;
  });
  document.querySelector("#isi").replaceChildren(...baris);
  document.querySelector("#total").textContent = barang.reduce((n, b) => n + b.harga * b.jumlah, 0);
}
```
= (ubah([{ nama: "Kopi", harga: 18000, jumlah: 2 }, { nama: "Teh", harga: 10000, jumlah: 1 }]), [...document.querySelectorAll("#isi li")].map((x) => x.textContent)) ==> ["Kopi x2","Teh x1"]
= document.querySelector("#total").textContent ==> "46000"
= (ubah([]), [document.querySelectorAll("#isi li").length, document.querySelector("#total").textContent]) ==> [0,"0"] :: Keranjang kosong ditampilkan dengan benar
* Pakai `replaceChildren` supaya isi lama hilang.
* Hitung total dengan `reduce`.
