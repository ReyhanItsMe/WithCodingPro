# Mulai dari sini
## fe-data | Dari data ke layar | Pola yang dipakai semua aplikasi frontend. | 25 | mdn-dom,mdn-text,mdn-fetch,mdn-replace,mdn-status,webdev-inp
**Frontend** adalah bagian aplikasi yang dilihat dan disentuh pengguna. Kamu sudah belajar HTML, CSS, dan JavaScript secara terpisah. Di sini kamu belajar menyatukannya dengan pola yang juga dipakai React, Vue, dan Svelte.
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
