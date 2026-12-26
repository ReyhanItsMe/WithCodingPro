# Proyek
## fe-landas | Proyek: halaman usaha | Halaman lengkap untuk kedai, responsif dan siap dirilis. | 24 | grid,clamp,html-ref,color-scheme
Proyek pertama tidak memakai JavaScript. Tujuannya satu halaman yang menjawab tiga pertanyaan pengunjung: ini apa, ada apa saja, dan bagaimana ke sana.
### Rencana
1. Kepala dengan nama dan navigasi.
2. Pembuka: satu kalimat, satu tombol.
3. Menu andalan.
4. Jam buka dan alamat.
5. Kaki halaman.
### Hasilnya
```demo 340,820
<header class="kepala"><a class="merek" href="#atas">Kedai Sabrina</a><nav aria-label="Utama"><a href="#menu">Menu</a><a href="#lokasi">Lokasi</a></nav></header>
<main id="atas">
  <section class="pembuka">
    <div><h1>Kopi pagi, lima langkah dari stasiun.</h1><p>Disangrai sendiri di Bandung sejak 2019. Buka setiap hari.</p><a class="tombol" href="#menu">Lihat menu</a></div>
    <img src="kedai.webp" alt="Suasana kedai pagi hari" width="560" height="380">
  </section>
  <section id="menu"><h2>Yang paling dicari</h2>
    <ul class="menu">
      <li><h3>Kopi susu aren</h3><p>Dingin, manisnya bisa diatur.</p><strong>Rp18.000</strong></li>
      <li><h3>Tubruk Garut</h3><p>Giling kasar, diseduh di gelas.</p><strong>Rp12.000</strong></li>
      <li><h3>Roti srikaya</h3><p>Dipanggang saat dipesan.</p><strong>Rp15.000</strong></li>
    </ul>
  </section>
  <section id="lokasi"><h2>Mampir</h2><address>Jalan Contoh 12, Bandung</address><dl><dt>Senin sampai Jumat</dt><dd>06.00 sampai 21.00</dd><dt>Akhir pekan</dt><dd>07.00 sampai 22.00</dd></dl></section>
</main>
<footer>© 2026 Kedai Sabrina</footer>
---
:root { --latar: #fbf7f0; --kertas: #fff; --tinta: #2a1d14; --redup: #6b5647; --utama: #9a3412; }
* { box-sizing: border-box; margin: 0; }
html { scroll-behavior: smooth; }
body { background: var(--latar); color: var(--tinta); font: 1rem/1.6 system-ui, sans-serif; }
.kepala, main, footer { max-width: 1040px; margin: auto; padding: 16px 20px; }
.kepala { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0 20px; }
.kepala nav { display: flex; gap: 20px; }
.kepala a { color: inherit; padding: 10px 0; }
.merek { font-weight: 800; text-decoration: none; }
section { padding: 32px 0; }
.pembuka { display: grid; gap: 28px; align-items: center; }
h1 { font-size: clamp(1.8rem, 1.2rem + 3vw, 3.2rem); line-height: 1.15; text-wrap: balance; }
h2 { font-size: 1.5rem; margin-bottom: 16px; }
.pembuka p { margin: 14px 0 22px; color: var(--redup); max-width: 46ch; }
.pembuka img { width: 100%; height: auto; border-radius: 20px; }
.tombol { display: inline-block; padding: 14px 24px; border-radius: 99px; background: var(--utama); color: white; font-weight: 700; text-decoration: none; }
.menu { list-style: none; padding: 0; display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); }
.menu li { display: flex; flex-direction: column; gap: 4px; padding: 20px; border-radius: 16px; background: var(--kertas); }
.menu p, dt { color: var(--redup); }
.menu strong { margin-top: auto; padding-top: 10px; color: var(--utama); }
address { font-style: normal; font-weight: 600; margin-bottom: 14px; }
dd { margin: 0 0 8px; font-weight: 600; }
footer { color: var(--redup); }
@media (min-width: 720px) { .pembuka { grid-template-columns: 1.1fr 1fr; } }
```
### Keputusan yang diambil
: Satu tombol utama :: Dua tombol sama kuat membuat orang ragu.
: text-wrap: balance :: Baris judul dibagi seimbang, tidak menyisakan satu kata.
: max-width: 46ch :: Kalimat yang terlalu panjang melelahkan dibaca.
: address dan dl :: Alamat, dan pasangan hari dengan jam, punya elemennya sendiri.
: Satu media query :: Sisanya menyesuaikan sendiri lewat `clamp` dan `auto-fit`.
### Isi `<head>`
```html
<title>Kedai Sabrina, kopi pagi dekat Stasiun Bandung</title>
<meta name="description" content="Kopi sangrai sendiri, roti srikaya, dan sarapan. Buka setiap hari.">
<meta property="og:title" content="Kedai Sabrina">
<meta property="og:image" content="https://kedai.example/bagikan.jpg">
<link rel="icon" href="ikon.svg" type="image/svg+xml">
```
### Hindari tampilan yang seragam
Tulis hal yang hanya benar untuk usaha itu: “lima langkah dari stasiun”, bukan “solusi kopi terbaik”. Pakai foto sungguhan. Tidak semua bagian perlu ikon di atas judul.
### Tambahan untukmu
1. Status “Buka sekarang”, dihitung dari jam buka.
2. Tema gelap dengan `light-dark()`.
3. Tombol WhatsApp: `https://wa.me/` diikuti nomor dengan kode negara.
?? fe-landas-buka | tulis | Buka sekarang? | 45
Tulis `buka(tanggal)`. Senin sampai Jumat 06.00 sampai 21.00, akhir pekan 07.00 sampai 22.00. Tepat pada jam tutup dianggap tutup.
```solve
function buka(tanggal) {
  const akhirPekan = [0, 6].includes(tanggal.getDay());
  const [mulai, tutup] = akhirPekan ? [7, 22] : [6, 21];
  return tanggal.getHours() >= mulai && tanggal.getHours() < tutup;
}
```
= buka(new Date(2026, 11, 23, 6, 0)) ==> true :: Rabu pukul 06.00
= buka(new Date(2026, 11, 23, 21, 0)) ==> false :: Tepat jam tutup
= buka(new Date(2026, 11, 26, 6, 30)) ==> false :: Sabtu belum buka
= buka(new Date(2026, 11, 27, 21, 59)) ==> true :: Minggu malam
* `getDay()` memberi 0 untuk Minggu dan 6 untuk Sabtu.
?? fe-landas-head | tulis | Isi head | 35 | html
Tulis judul “Kedai Sabrina”, keterangan halaman “Kopi pagi di Bandung”, dan gambar `og:image` ke `https://kedai.example/bagikan.jpg`.
```solve
<title>Kedai Sabrina</title>
<meta name="description" content="Kopi pagi di Bandung">
<meta property="og:image" content="https://kedai.example/bagikan.jpg">
```
~ <title>Kedai Sabrina</title> :: Judulnya ada
~ name="description" content="Kopi pagi di Bandung" :: Keterangan untuk mesin pencari
~ property="og:image" content="https://kedai.example/bagikan.jpg" :: Gambar saat dibagikan
* `description` memakai `name`, sedangkan `og:` memakai `property`.
## fe-toko | Proyek: katalog dan keranjang | Pencarian, saringan, dan keranjang dari satu sumber data. | 26 | mdn-dom,replace,intl-number,storage
Proyek ini memakai semua yang sudah kamu pelajari: state, komponen, delegasi, dan pesan status.
### Rancang datanya dulu
```js
const state = { cari: "", jenis: "semua", keranjang: {} };
```
`keranjang` berbentuk `{ id: jumlah }`. Nama dan harga **tidak** disalin ke sana, karena sudah ada di daftar menu. Total pun tidak disimpan, melainkan dihitung.
### Aplikasinya
```live
<div class="alat">
  <label>Cari <input id="cari" type="search"></label>
  <label>Jenis <select id="jenis"><option value="semua">Semua</option><option value="minum">Minuman</option><option value="makan">Makanan</option></select></label>
</div>
<ul id="menu" class="menu"></ul>
<section class="keranjang" aria-labelledby="jk">
  <h2 id="jk">Keranjang</h2>
  <ul id="isi"></ul>
  <p id="total" role="status"></p>
</section>
---
const MENU = [
  { id: "k1", nama: "Kopi susu", harga: 18000, jenis: "minum" },
  { id: "k2", nama: "Teh melati", harga: 10000, jenis: "minum" },
  { id: "m1", nama: "Roti bakar", harga: 15000, jenis: "makan" },
];
let state = { cari: "", jenis: "semua", keranjang: {} };
const $ = (s) => document.querySelector(s);
const rupiah = (n) => `Rp${n.toLocaleString("id-ID")}`;

// Hitungan: tidak menyentuh halaman.
const cocok = ({ cari, jenis }) => MENU.filter((m) => (jenis === "semua" || m.jenis === jenis) && m.nama.toLowerCase().includes(cari.trim().toLowerCase()));
const isiKeranjang = (k) => MENU.filter((m) => k[m.id]).map((m) => ({ ...m, jumlah: k[m.id] }));
function ubahJumlah(k, id, selisih) {
  const { [id]: lama = 0, ...lain } = k;
  const baru = lama + selisih;
  return baru > 0 ? { ...lain, [id]: baru } : lain;
}

// Tampilan: data masuk, elemen keluar.
function el(tag, props, ...anak) {
  const { data, ...lain } = props;
  const e = Object.assign(document.createElement(tag), lain);
  Object.assign(e.dataset, data);
  e.append(...anak);
  return e;
}
const tombol = (tulisan, nama, id, selisih) => el("button", { type: "button", textContent: tulisan, ariaLabel: nama, data: { id, selisih } });
const Barang = (m) => el("li", {}, el("div", {}, el("strong", { textContent: m.nama }), el("span", { textContent: rupiah(m.harga) })), tombol("Tambah", `Tambah ${m.nama}`, m.id, 1));
const Baris = (m) => el("li", {}, el("span", { textContent: `${m.nama} × ${m.jumlah}` }), el("div", {}, tombol("−", `Kurangi ${m.nama}`, m.id, -1), tombol("+", `Tambah lagi ${m.nama}`, m.id, 1)));

function gambar() {
  const hasil = cocok(state);
  $("#menu").replaceChildren(...(hasil.length ? hasil.map(Barang) : [el("li", { textContent: "Tidak ada menu yang cocok." })]));
  const isi = isiKeranjang(state.keranjang);
  $("#isi").replaceChildren(...isi.map(Baris));
  const jumlah = isi.reduce((a, b) => a + b.jumlah, 0);
  $("#total").textContent = jumlah ? `${jumlah} barang, ${rupiah(isi.reduce((a, b) => a + b.jumlah * b.harga, 0))}` : "Keranjang masih kosong.";
}
function ubah(bagian) { state = { ...state, ...bagian }; gambar(); }

$("#cari").addEventListener("input", (e) => ubah({ cari: e.target.value }));
$("#jenis").addEventListener("change", (e) => ubah({ jenis: e.target.value }));
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-selisih]");
  if (!b) return;
  const nama = b.ariaLabel;
  ubah({ keranjang: ubahJumlah(state.keranjang, b.dataset.id, Number(b.dataset.selisih)) });
  // Tombol lama sudah diganti, jadi cari yang namanya sama.
  [...document.querySelectorAll("button")].find((x) => x.ariaLabel === nama)?.focus();
});
gambar();
---
.alat { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; }
.alat input, .alat select { display: block; width: 100%; box-sizing: border-box; min-height: 46px; font: inherit; }
ul { list-style: none; padding: 0; }
li { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 10px 14px; margin-bottom: 8px; background: white; border-radius: 12px; }
.menu li > div { display: grid; }
button { min-width: 44px; min-height: 44px; font: inherit; }
.keranjang { padding: 4px 14px 14px; border: 2px solid #b45309; border-radius: 16px; }
.keranjang h2 { font-size: 1.1rem; }
.keranjang li { padding: 6px 0; background: none; }
#total { font-weight: 700; }
```
### Yang patut diperhatikan
: ubahJumlah :: Barang yang jumlahnya nol dibuang dari objek, sehingga keranjang tidak menyimpan sisa.
: { [id]: lama = 0, ...lain } :: Mengambil satu kunci, dan menyimpan sisanya.
: Satu pendengar klik :: Menangani semua tombol, juga yang baru dibuat.
: focus() di akhir :: Tombol yang ditekan ikut diganti saat menggambar ulang, jadi fokusnya dikembalikan.
### Menyimpan keranjang
```js
const KUNCI = "keranjang-v1";
const simpan = (k) => { try { localStorage.setItem(KUNCI, JSON.stringify(k)); } catch {} };
function muat() {
  try {
    const data = JSON.parse(localStorage.getItem(KUNCI)) ?? {};
    return Object.fromEntries(MENU.filter((m) => Number.isInteger(data[m.id]) && data[m.id] > 0).map((m) => [m.id, data[m.id]]));
  } catch { return {}; }
}
```
`muat` hanya menerima barang yang masih dijual. Menu yang sudah dihapus tidak membuat aplikasi rusak.
> Harga di browser bisa diubah siapa pun. Saat memesan, kirim hanya `id` dan jumlahnya, lalu server menghitung totalnya sendiri.
### Tambahan untukmu
1. Pindahkan `cari` dan `jenis` ke alamat halaman.
2. Tampilkan keranjang di `<dialog>` untuk layar kecil.
3. Ambil `MENU` dengan `fetch`, lengkap dengan keadaan memuat dan gagal.
?? fe-toko-jumlah | tulis | Mengubah isi keranjang | 50
Tulis `ubahJumlah(keranjang, id, selisih)` tanpa mengubah objek aslinya. Barang yang jumlahnya nol atau kurang dibuang.
```solve
function ubahJumlah(keranjang, id, selisih) {
  const { [id]: lama = 0, ...lain } = keranjang;
  const baru = lama + selisih;
  return baru > 0 ? { ...lain, [id]: baru } : lain;
}
```
= ubahJumlah({}, "k1", 1) ==> {"k1":1}
= ubahJumlah({ k1: 1, k2: 3 }, "k1", -1) ==> {"k2":3} :: Yang habis dibuang
= (() => { const k = { k1: 1 }; ubahJumlah(k, "k1", 5); return k.k1; })() ==> 1 :: Keranjang asli tidak berubah
* Hitung jumlah barunya, lalu putuskan disimpan atau dibuang.
?? fe-toko-total | tulis | Menghitung total | 45
Tulis `total(menu, keranjang)`. Abaikan `id` di keranjang yang tidak ada di menu.
```solve
function total(menu, keranjang) {
  return menu.reduce((jumlah, m) => jumlah + m.harga * (keranjang[m.id] ?? 0), 0);
}
```
= total([{ id: "a", harga: 100 }, { id: "b", harga: 30 }], { a: 2, b: 1 }) ==> 230
= total([{ id: "a", harga: 100 }], { a: 1, hilang: 9 }) ==> 100 :: Barang yang sudah tidak dijual diabaikan
= total([], {}) ==> 0
* Putari menunya, bukan keranjangnya.
## fe-dasbor | Proyek: dasbor penjualan | Angka ringkas dan grafik SVG buatan sendiri. | 24 | svg,svg-text,intl-number,create-ns
Dasbor menjawab satu pertanyaan: **apakah hari ini baik-baik saja?** Mulailah dari angka terpenting, lalu grafiknya.
```live
<label>Rentang <select id="rentang"><option value="7">7 hari</option><option value="3">3 hari</option></select></label>
<dl id="angka" class="angka"></dl>
<figure>
  <figcaption id="judul"></figcaption>
  <div id="grafik"></div>
</figure>
<details><summary>Lihat sebagai tabel</summary><table><thead><tr><th scope="col">Hari</th><th scope="col">Penjualan</th></tr></thead><tbody id="tabel"></tbody></table></details>
---
const DATA = [["Sen", 420], ["Sel", 510], ["Rab", 380], ["Kam", 640], ["Jum", 890], ["Sab", 1120], ["Min", 960]].map(([hari, nilai]) => ({ hari, nilai: nilai * 1000 }));
const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const $ = (s) => document.querySelector(s);

function svg(tag, atribut, teks) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(atribut)) e.setAttribute(k, v);
  if (teks !== undefined) e.textContent = teks;
  return e;
}
function Batang(data) {
  const L = 320, T = 180, dasar = 150, puncak = Math.max(...data.map((d) => d.nilai), 1);
  const langkah = L / data.length;
  const g = svg("svg", { viewBox: `0 0 ${L} ${T}`, role: "img", "aria-labelledby": "judul" });
  data.forEach((d, i) => {
    const tinggi = (d.nilai / puncak) * 120;
    const x = i * langkah + langkah * 0.15, tengah = i * langkah + langkah / 2;
    g.append(
      svg("rect", { x, y: dasar - tinggi, width: langkah * 0.7, height: tinggi, rx: 4, class: d.nilai === puncak ? "puncak" : "" }),
      svg("text", { x: tengah, y: dasar - tinggi - 6, "text-anchor": "middle" }, d.nilai / 1000),
      svg("text", { x: tengah, y: dasar + 18, "text-anchor": "middle" }, d.hari),
    );
  });
  return g;
}

function gambar() {
  const data = DATA.slice(-Number($("#rentang").value));
  const total = data.reduce((a, b) => a + b.nilai, 0);
  const terbaik = data.reduce((a, b) => (b.nilai > a.nilai ? b : a));
  $("#angka").replaceChildren(...[["Total", rupiah.format(total)], ["Rata-rata", rupiah.format(Math.round(total / data.length))], ["Terbaik", terbaik.hari]].map(([nama, nilai]) => {
    const div = document.createElement("div");
    div.append(Object.assign(document.createElement("dt"), { textContent: nama }), Object.assign(document.createElement("dd"), { textContent: nilai }));
    return div;
  }));
  $("#judul").textContent = `Penjualan ${data.length} hari terakhir, dalam ribu rupiah. Tertinggi hari ${terbaik.hari}.`;
  $("#grafik").replaceChildren(Batang(data));
  $("#tabel").replaceChildren(...data.map((d) => {
    const tr = document.createElement("tr");
    tr.insertCell().textContent = d.hari;
    tr.insertCell().textContent = rupiah.format(d.nilai);
    return tr;
  }));
}
$("#rentang").addEventListener("change", gambar);
gambar();
---
select { min-height: 44px; font: inherit; }
.angka { display: grid; gap: 10px; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
.angka div { padding: 12px; background: white; border-radius: 12px; }
dt { color: #475569; font-size: .9rem; }
dd { margin: 0; font-size: 1.05rem; font-weight: 800; }
figure { margin: 0 0 12px; padding: 14px; background: white; border-radius: 12px; }
svg { display: block; width: 100%; max-width: 560px; height: auto; margin: auto; }
rect { fill: #94a3b8; }
rect.puncak { fill: #b45309; }
text { font: 12px system-ui, sans-serif; fill: #0f172a; }
summary { min-height: 44px; display: flex; align-items: center; cursor: pointer; }
td, th { padding: 6px 16px 6px 0; text-align: left; }
```
### Cara kerja grafiknya
: createElementNS :: Elemen SVG harus dibuat dengan alamat ruang namanya. `createElement("rect")` tidak akan tampil.
: viewBox :: Koordinatnya selalu 320 kali 180, lalu dibesarkan mengikuti lebar layar.
: nilai / puncak * 120 :: Batang tertinggi 120 satuan, dan yang lain mengikuti perbandingannya.
: Math.max(…, 1) :: Kalau semua nilainya nol, pembagian dengan nol dihindari.
### Grafik yang jujur
- Batang selalu mulai dari **nol**. Kalau dipotong, perbedaan kecil terlihat besar.
- Beri satu warna mencolok untuk yang ingin disampaikan.
- Tulis kesimpulannya di judul: “Tertinggi hari Sab”.
- Sediakan tabel bagi yang tidak bisa melihat grafiknya.
: Batang :: Membandingkan jumlah.
: Garis :: Perubahan dari waktu ke waktu.
: Lingkaran :: Paling banyak tiga atau empat bagian. Lebih dari itu, pakai batang.
### Tambahan untukmu
1. Bandingkan dengan minggu lalu: “naik 12%”.
2. Unduh data sebagai CSV dengan `Blob`.
3. Perbarui setiap menit, dan berhenti saat tab tidak terlihat.
! Grafiknya kosong, tetapi elemennya ada | Elemen SVG dibuat sebagai HTML. | Memakai `createElement`. | Pakai `createElementNS` dengan alamat SVG.
?? fe-dasbor-skala | tulis | Tinggi batang | 45
Tulis `skala(nilai, tinggi)` yang mengubah array angka menjadi tinggi batang dibulatkan, dengan nilai terbesar setinggi `tinggi`. Kalau semuanya nol, hasilnya nol semua.
```solve
function skala(nilai, tinggi) {
  const puncak = Math.max(...nilai) || 1;
  return nilai.map((n) => Math.round((n / puncak) * tinggi));
}
```
= skala([50, 100, 25], 120) ==> [60,120,30]
= skala([0, 0], 120) ==> [0,0] :: Tidak ada NaN
* Bagi dengan nilai terbesar, dan cegah pembagian dengan nol.
?? fe-dasbor-ubah | tulis | Naik atau turun | 40
Tulis `perubahan(kini, lalu)`. Hasilnya `"naik 12%"`, `"turun 5%"`, atau `"tetap"`. Kalau `lalu` 0, kembalikan `"belum ada pembanding"`. Bulatkan persennya.
```solve
function perubahan(kini, lalu) {
  if (lalu === 0) return "belum ada pembanding";
  const persen = Math.round(((kini - lalu) / lalu) * 100);
  if (persen === 0) return "tetap";
  return `${persen > 0 ? "naik" : "turun"} ${Math.abs(persen)}%`;
}
```
= perubahan(112, 100) ==> "naik 12%"
= perubahan(95, 100) ==> "turun 5%"
= perubahan(100, 100) ==> "tetap"
= perubahan(50, 0) ==> "belum ada pembanding"
* Persennya adalah selisih dibagi nilai lama.
## fe-papan | Proyek: papan tugas | Memindahkan kartu dengan seretan, tombol, dan keyboard. | 25 | dnd,dataset,storage,wcag-drag
Papan dengan kolom **Rencana**, **Dikerjakan**, dan **Selesai**. Tantangannya: memindahkan kartu harus bisa dilakukan **tanpa** menyeret.
```live
<form id="f"><label>Tugas baru <input name="judul" required maxlength="60"></label><button>Tambah</button></form>
<div id="papan" class="papan"></div>
<p id="info" role="status"></p>
---
const KOLOM = [["rencana", "Rencana"], ["proses", "Dikerjakan"], ["selesai", "Selesai"]];
let tugas = [
  { id: 1, judul: "Foto menu baru", kolom: "rencana" },
  { id: 2, judul: "Perbaiki alamat", kolom: "proses" },
];
let nomor = 3;
const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...anak) => { const e = Object.assign(document.createElement(tag), props); e.append(...anak); return e; };

function pindah(daftar, id, kolom) {
  return daftar.map((t) => (t.id === id ? { ...t, kolom } : t));
}

function Kartu(t) {
  const i = KOLOM.findIndex(([id]) => id === t.kolom);
  const li = el("li", { draggable: true, className: "kartu" }, el("span", { textContent: t.judul }));
  li.dataset.id = t.id;
  const aksi = el("div");
  for (const [arah, tulisan] of [[-1, "←"], [1, "→"]]) {
    const tujuan = KOLOM[i + arah];
    if (!tujuan) continue;
    const b = el("button", { type: "button", textContent: tulisan, ariaLabel: `Pindahkan ${t.judul} ke ${tujuan[1]}` });
    b.dataset.ke = tujuan[0];
    aksi.append(b);
  }
  li.append(aksi);
  return li;
}
function gambar() {
  $("#papan").replaceChildren(...KOLOM.map(([id, nama]) => {
    const isi = tugas.filter((t) => t.kolom === id);
    const kolom = el("section", { ariaLabel: nama }, el("h3", { textContent: `${nama} (${isi.length})` }), el("ul", {}, ...isi.map(Kartu)));
    kolom.dataset.kolom = id;
    return kolom;
  }));
}
function pindahkan(id, kolom) {
  const t = tugas.find((x) => x.id === id);
  if (!t || t.kolom === kolom) return;
  tugas = pindah(tugas, id, kolom);
  gambar();
  $("#info").textContent = `${t.judul} pindah ke ${KOLOM.find(([k]) => k === kolom)[1]}`;
  $(`[data-id="${id}"] button`)?.focus();
}

$("#f").addEventListener("submit", (e) => {
  e.preventDefault();
  const judul = e.target.elements.judul.value.trim();
  if (!judul) return;
  tugas = [...tugas, { id: nomor++, judul, kolom: "rencana" }];
  e.target.reset();
  gambar();
});
const papan = $("#papan");
papan.addEventListener("click", (e) => {
  const b = e.target.closest("[data-ke]");
  if (b) pindahkan(Number(b.closest("li").dataset.id), b.dataset.ke);
});
papan.addEventListener("dragstart", (e) => e.dataTransfer.setData("text/plain", e.target.dataset.id));
papan.addEventListener("dragover", (e) => { if (e.target.closest("[data-kolom]")) e.preventDefault(); });
papan.addEventListener("drop", (e) => {
  const kolom = e.target.closest("[data-kolom]");
  if (!kolom) return;
  e.preventDefault();
  pindahkan(Number(e.dataTransfer.getData("text/plain")), kolom.dataset.kolom);
});
gambar();
---
form { display: flex; flex-wrap: wrap; gap: 8px; align-items: end; margin-bottom: 14px; }
input { display: block; min-height: 46px; box-sizing: border-box; max-width: 100%; font: inherit; }
button { min-width: 44px; min-height: 44px; font: inherit; }
.papan { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); }
section { padding: 12px; border-radius: 14px; background: #e2e8f0; }
h3 { margin: 0 0 8px; font-size: 1rem; }
ul { list-style: none; margin: 0; padding: 0; min-height: 40px; }
.kartu { display: grid; gap: 8px; padding: 12px; margin-bottom: 8px; border-radius: 10px; background: white; cursor: grab; overflow-wrap: anywhere; }
.kartu div { display: flex; gap: 6px; }
```
### Mengapa ada tombol panah?
Seret dan lepas bawaan browser tidak bekerja di banyak layar sentuh, dan tidak bisa dipakai lewat keyboard. WCAG 2.2 meminta cara lain tanpa menyeret. Bagi banyak orang, tombol itulah jalan utamanya.
### Satu pintu untuk perubahan
Seretan dan tombol sama-sama memanggil `pindahkan`. Kalau nanti datanya disimpan ke server, kamu hanya menambahkannya di satu tempat.
: dataTransfer.setData :: Menitipkan `id` kartu selama diseret.
: dragover + preventDefault :: Menandai kolom boleh menerima. Tanpa ini, `drop` tidak pernah terjadi.
: role="status" :: Perpindahan diumumkan, karena pengguna pembaca layar tidak melihat kartunya bergerak.
### Menyimpan dan pindah versi
```js
const muat = () => {
  try {
    const { versi, tugas } = JSON.parse(localStorage.getItem("papan"));
    if (versi === 1) return tugas;
  } catch {}
  return [];
};
const simpan = () => localStorage.setItem("papan", JSON.stringify({ versi: 1, tugas }));
```
Dengan nomor versi, kamu bisa mengubah bentuk datanya nanti tanpa merusak milik pengguna lama.
### Tambahan untukmu
1. Urutan kartu di dalam satu kolom.
2. Hapus dengan tombol Urungkan.
3. Batas tiga kartu di kolom **Dikerjakan**.
### Sesudah ini
Kamu sudah bisa membuat antarmuka lengkap tanpa framework. Kalau `gambar()` mulai terasa berat atau fokus sering hilang, itulah masalah yang dibantu React. Lanjutkan ke kategori React, atau rilis dulu salah satu proyek ini.
! drop tidak pernah terjadi | Browser menolak tempat jatuhnya. | `dragover` tidak memanggil `preventDefault`. | Tambahkan di kolom tujuannya.
?? fe-papan-pindah | tulis | Memindahkan kartu | 45
Tulis `pindah(daftar, id, kolom)` yang memindahkan tugas dan menaruhnya di **akhir** daftar. Jangan mengubah data asli. Kalau `id` tidak ada, kembalikan daftar yang sama.
```solve
function pindah(daftar, id, kolom) {
  const tugas = daftar.find((t) => t.id === id);
  if (!tugas) return daftar;
  return [...daftar.filter((t) => t.id !== id), { ...tugas, kolom }];
}
```
= pindah([{ id: 1, kolom: "a" }, { id: 2, kolom: "a" }], 1, "b") ==> [{"id":2,"kolom":"a"},{"id":1,"kolom":"b"}]
= (() => { const d = [{ id: 1, kolom: "a" }]; pindah(d, 1, "b"); return d[0].kolom; })() ==> "a" :: Data asli tidak berubah
= (() => { const d = [{ id: 1, kolom: "a" }]; return pindah(d, 9, "b") === d; })() ==> true
* Buang dulu, lalu tambahkan salinannya di akhir.
?? fe-papan-batas | tulis | Batas pekerjaan | 45
Tulis `bolehMasuk(daftar, kolom, batas)`. `batas` berupa objek seperti `{ proses: 3 }`. Kembalikan `false` kalau kolomnya sudah penuh. Kolom tanpa batas selalu boleh.
```solve
function bolehMasuk(daftar, kolom, batas) {
  const isi = daftar.filter((t) => t.kolom === kolom).length;
  return isi < (batas[kolom] ?? Infinity);
}
```
= bolehMasuk([{ kolom: "proses" }, { kolom: "proses" }], "proses", { proses: 2 }) ==> false
= bolehMasuk([{ kolom: "proses" }], "proses", { proses: 2 }) ==> true
= bolehMasuk([{ kolom: "selesai" }], "selesai", { proses: 2 }) ==> true :: Tanpa batas selalu boleh
= bolehMasuk([], "proses", { proses: 0 }) ==> false :: Batas nol tetap dihormati
* `??` membedakan 0 dari tidak ada, sedangkan `||` tidak.
