# Data dan alamat
## fe-url | Menyimpan keadaan di alamat | Pencarian yang bisa dibagikan dan tombol kembali yang benar. | 16 | urlsearchparams,history,popstate
Pengguna mencari “kopi”, menyaring harga, lalu mengirim tautannya ke teman. Temannya melihat daftar kosong tanpa saringan. Penyebabnya: keadaan itu hanya ada di memori.
Simpan di **alamat** apa yang ingin tetap ada saat dibagikan atau dimuat ulang: kata pencarian, saringan, urutan, dan nomor halaman.
```run
const url = new URL("https://kedai.example/menu?cari=kopi+susu&maks=20000");
console.log(url.searchParams.get("cari"));
console.log(url.searchParams.get("urut"));

url.searchParams.set("cari", "teh & roti");
url.searchParams.delete("maks");
console.log(url.href);
```
`URLSearchParams` mengurus spasi dan tanda `&` untukmu. Jangan merangkai alamat dengan `+`.
### Dua fungsi yang berpasangan
```live
<p class="alamat" id="alamat" aria-label="Alamat halaman"></p>
<label>Cari <input id="cari"></label>
<label><input type="checkbox" id="sedia"> Hanya yang tersedia</label>
<ul id="hasil"></ul>
---
const MENU = [{ nama: "Kopi susu", sedia: true }, { nama: "Kopi hitam", sedia: false }, { nama: "Teh melati", sedia: true }];
const AWAL = { cari: "", sedia: false };

function keAlamat(state) {
  const p = new URLSearchParams();
  if (state.cari) p.set("cari", state.cari);
  if (state.sedia) p.set("sedia", "1");
  return p.size ? `?${p}` : "";
}
function dariAlamat(teks) {
  const p = new URLSearchParams(teks);
  return { ...AWAL, cari: p.get("cari") ?? "", sedia: p.get("sedia") === "1" };
}

let state = dariAlamat("?cari=kopi");

function gambar() {
  document.querySelector("#cari").value = state.cari;
  document.querySelector("#sedia").checked = state.sedia;
  document.querySelector("#alamat").textContent = `/menu${keAlamat(state)}`;
  const cocok = MENU.filter((m) => m.nama.toLowerCase().includes(state.cari.toLowerCase()) && (!state.sedia || m.sedia));
  document.querySelector("#hasil").replaceChildren(...cocok.map((m) => Object.assign(document.createElement("li"), { textContent: m.nama })));
}
document.querySelector("#cari").addEventListener("input", (e) => { state = { ...state, cari: e.target.value }; gambar(); });
document.querySelector("#sedia").addEventListener("change", (e) => { state = { ...state, sedia: e.target.checked }; gambar(); });
gambar();
---
.alamat { padding: 8px 12px; border-radius: 99px; background: #e2e8f0; font-family: monospace; overflow-wrap: anywhere; }
label { display: block; margin-bottom: 8px; }
#cari { min-height: 44px; font: inherit; max-width: 100%; }
```
Contoh ini berjalan di kotak terpisah, jadi alamatnya hanya ditulis di layar. Di halaman sungguhan, tambahkan:
```js
history.replaceState(null, "", location.pathname + keAlamat(state));

addEventListener("popstate", () => {
  state = dariAlamat(location.search);
  gambar();
});
```
: replaceState :: Mengganti alamat tanpa menambah riwayat. Cocok saat mengetik.
: pushState :: Menambah satu langkah riwayat. Cocok saat membuka halaman atau rincian.
: popstate :: Terjadi saat tombol kembali atau maju ditekan.
```banding js
history.pushState(null, "", `?cari=${kata}`);
---
history.replaceState(null, "", keAlamat({ cari: kata }));
---
Dengan `pushState` di setiap ketikan, pengguna harus menekan tombol kembali enam kali untuk meninggalkan halaman.
```
### Alamat adalah masukan pengguna
Siapa pun bisa mengetik `?halaman=-5` atau `?urut=ngawur`. Periksa, lalu pakai nilai bawaan kalau tidak masuk akal.
> Jangan menaruh data pribadi atau token di alamat. Alamat tersimpan di riwayat dan catatan server.
### Ringkasan
- Alamat menyimpan apa yang layak dibagikan.
- Nilai bawaan tidak perlu ditulis, supaya alamatnya pendek.
- `replaceState` saat mengetik, `pushState` saat berpindah.
?? fe-url-baca | tulis | Membaca alamat dengan aman | 45
Tulis `baca(teks)` yang mengembalikan `{ cari, halaman, urut }`. `cari` bawaan `""`. `halaman` bilangan bulat minimal 1, bawaan 1. `urut` hanya `"nama"` atau `"harga"`, bawaan `"nama"`.
```solve
function baca(teks) {
  const p = new URLSearchParams(teks);
  const halaman = Number(p.get("halaman"));
  const urut = p.get("urut");
  return {
    cari: p.get("cari") ?? "",
    halaman: Number.isInteger(halaman) && halaman >= 1 ? halaman : 1,
    urut: ["nama", "harga"].includes(urut) ? urut : "nama",
  };
}
```
= baca("?cari=kopi+susu&halaman=3&urut=harga") ==> {"cari":"kopi susu","halaman":3,"urut":"harga"}
= baca("") ==> {"cari":"","halaman":1,"urut":"nama"}
= baca("?halaman=-5&urut=ngawur") ==> {"cari":"","halaman":1,"urut":"nama"} :: Nilai aneh diganti bawaan
* `Number(null)` adalah 0, jadi sudah tertangkap pemeriksaan minimal 1.
?? fe-url-tulis | tulis | Menulis alamat pendek | 40
Tulis `tulis({ cari, halaman })` yang menghasilkan `"?cari=…&halaman=…"`. Lewati `cari` yang kosong dan `halaman` 1. Kalau keduanya dilewati, kembalikan `""`.
```solve
function tulis({ cari, halaman }) {
  const p = new URLSearchParams();
  if (cari) p.set("cari", cari);
  if (halaman > 1) p.set("halaman", halaman);
  const teks = p.toString();
  return teks ? `?${teks}` : "";
}
```
= tulis({ cari: "teh & roti", halaman: 2 }) ==> "?cari=teh+%26+roti&halaman=2"
= tulis({ cari: "kopi", halaman: 1 }) ==> "?cari=kopi"
= tulis({ cari: "", halaman: 1 }) ==> ""
* Tanda tanya hanya ditambahkan kalau ada isinya.
## fe-rute | Beberapa halaman tanpa muat ulang | Router kecil buatan sendiri, dan kapan tidak membutuhkannya. | 17 | history,popstate,urlpattern,anchor-el
Situs biasa memuat ulang seluruh halaman setiap kali tautan ditekan. **Aplikasi satu halaman** (SPA) hanya mengganti isinya.
> Untuk blog, profil usaha, atau toko kecil, beberapa file HTML biasa lebih cepat dibuat, lebih mudah ditemukan mesin pencari, dan tidak bisa rusak dengan cara yang aneh. Pakai router kalau aplikasinya memang penuh interaksi.
```live
<nav aria-label="Utama">
  <a href="/">Beranda</a>
  <a href="/menu">Menu</a>
  <a href="/menu/7">Kopi</a>
  <a href="/salah">Tidak ada</a>
</nav>
<main id="isi" tabindex="-1"></main>
---
const RUTE = [
  [/^\/$/, () => ["Beranda", "Selamat datang di Kedai Sabrina."]],
  [/^\/menu$/, () => ["Menu", "Kopi, teh, dan roti."]],
  [/^\/menu\/(\d+)$/, (id) => ["Rincian", `Menu nomor ${id}.`]],
];
const isi = document.querySelector("#isi");

function buka(alamat) {
  let hasil = ["Halaman tidak ada", "Periksa alamatnya, atau kembali ke beranda."];
  for (const [pola, halaman] of RUTE) {
    const cocok = alamat.match(pola);
    if (cocok) { hasil = halaman(...cocok.slice(1)); break; }
  }
  const h1 = Object.assign(document.createElement("h1"), { textContent: hasil[0] });
  const p = Object.assign(document.createElement("p"), { textContent: hasil[1] });
  isi.replaceChildren(h1, p);
  document.title = `${hasil[0]} | Kedai Sabrina`;
  for (const a of document.querySelectorAll("nav a")) {
    if (a.getAttribute("href") === alamat) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
}

document.querySelector("nav").addEventListener("click", (e) => {
  const a = e.target.closest("a");
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  buka(a.getAttribute("href"));
  isi.focus();
});
buka("/");
---
nav { display: flex; flex-wrap: wrap; gap: 4px 16px; }
nav a { padding: 10px 0; color: #92400e; }
nav a[aria-current] { font-weight: 700; color: #0f172a; }
main { outline: none; }
h1 { font-size: 1.4rem; }
```
### Yang harus kamu gantikan sendiri
Browser biasanya mengurus semua ini. Begitu kamu mengambil alih, semuanya menjadi tugasmu:
1. **Alamat**: panggil `history.pushState(null, "", alamat)` sebelum `buka`.
2. **Tombol kembali**: dengarkan `popstate`, lalu `buka(location.pathname)`.
3. **Judul**: perbarui `document.title`.
4. **Fokus**: pindahkan ke isi baru, supaya pembaca layar tahu halamannya berganti.
5. **Posisi gulir**: kembali ke atas untuk halaman baru.
6. **Buka di tab baru**: biarkan Ctrl atau Cmd ditambah klik bekerja seperti biasa.
### Server juga harus tahu
Pengguna membuka `/menu/7` langsung dari tautan. Server mencari file itu, tidak ada, lalu menjawab 404. Atur supaya alamat yang bukan file selalu dijawab dengan `index.html`.
Kalau kamu tidak bisa mengatur server, pakai alamat dengan tanda pagar, misalnya `/#/menu/7`. Bagian setelah `#` tidak pernah dikirim ke server.
### Ringkasan
- Pakai halaman HTML biasa kalau cukup.
- Router: cocokkan alamat, gambar, perbarui judul dan fokus.
?? fe-rute-cocok | tulis | Mencocokkan alamat | 50
Tulis `cocokkan(pola, alamat)`. Pola seperti `"/menu/:id"`. Kembalikan objek isi bagiannya, `{ id: "7" }`, atau `null` kalau tidak cocok. Isinya diurai dengan `decodeURIComponent`.
```solve
function cocokkan(pola, alamat) {
  const a = pola.split("/");
  const b = alamat.split("/");
  if (a.length !== b.length) return null;
  const hasil = {};
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(":")) hasil[a[i].slice(1)] = decodeURIComponent(b[i]);
    else if (a[i] !== b[i]) return null;
  }
  return hasil;
}
```
= cocokkan("/menu/:id", "/menu/7") ==> {"id":"7"}
= cocokkan("/menu", "/menu") ==> {} :: Tanpa bagian yang berubah
= cocokkan("/menu/:id", "/menu") ==> null
= cocokkan("/kota/:nama/menu", "/kota/Banda%20Aceh/menu") ==> {"nama":"Banda Aceh"}
= cocokkan("/menu/:id", "/teh/7") ==> null
* Pecah keduanya dengan `split("/")`, lalu bandingkan satu per satu.
?? fe-rute-klik | perbaiki | Tab baru yang rusak | 35
Ctrl ditambah klik seharusnya membuka tab baru, tetapi dibajak router. Perbaiki supaya klik dengan `ctrlKey` atau `metaKey` dibiarkan.
```page
<a id="t" href="/menu">Menu</a>
```
```start
let dibuka = [];
document.querySelector("#t").addEventListener("click", (e) => {
  e.preventDefault();
  dibuka.push(e.currentTarget.getAttribute("href"));
});
```
```solve
let dibuka = [];
document.querySelector("#t").addEventListener("click", (e) => {
  if (e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  dibuka.push(e.currentTarget.getAttribute("href"));
});
```
= (() => { dibuka = []; const a = document.querySelector("#t"); const klik = (x) => { const e = new MouseEvent("click", { bubbles: true, cancelable: true, ...x }); a.addEventListener("click", (k) => { klik.asli = !k.defaultPrevented; k.preventDefault(); }, { once: true }); a.dispatchEvent(e); return klik.asli; }; return [klik({}), klik({ ctrlKey: true }), klik({ metaKey: true }), dibuka]; })() ==> [false,true,true,["/menu"]] :: Klik biasa ditangani, yang lain dibiarkan
* Keluar dari fungsi sebelum `preventDefault`.
## fe-optimis | Terasa seketika | Memperbarui layar sebelum server menjawab, lalu mundur kalau gagal. | 16 | using-fetch,promise
Tombol suka yang menunggu server setengah detik terasa lambat. **Pembaruan optimis** mengubah layar lebih dulu, karena hampir selalu berhasil.
```live
<button id="suka" aria-pressed="false">Suka <span id="jumlah">12</span></button>
<label><input type="checkbox" id="gagal"> Server gagal</label>
<p id="info" role="status"></p>
---
let state = { suka: false, jumlah: 12 };
let sibuk = false;
const tombol = document.querySelector("#suka");

function gambar() {
  tombol.setAttribute("aria-pressed", String(state.suka));
  document.querySelector("#jumlah").textContent = state.jumlah;
}
async function server() {
  await new Promise((r) => setTimeout(r, 900));
  if (document.querySelector("#gagal").checked) throw new Error();
}

tombol.addEventListener("click", async () => {
  if (sibuk) return;
  sibuk = true;
  const lama = state;
  state = { suka: !lama.suka, jumlah: lama.jumlah + (lama.suka ? -1 : 1) };
  document.querySelector("#info").textContent = "";
  gambar();
  try {
    await server(state.suka);
  } catch {
    state = lama;
    gambar();
    document.querySelector("#info").textContent = "Belum tersimpan. Coba lagi.";
  } finally {
    sibuk = false;
  }
});
gambar();
---
#suka { min-height: 48px; padding: 0 20px; border: 2px solid #be123c; border-radius: 99px; background: white; font: inherit; }
#suka[aria-pressed="true"] { background: #be123c; color: white; }
label { display: block; margin-top: 12px; }
```
Tekan dengan centang “Server gagal”: angkanya naik, lalu kembali disertai pesan.
### Resepnya
1. Simpan keadaan lama.
2. Ubah state dan gambar sekarang juga.
3. Kirim ke server.
4. Gagal? Pasang keadaan lama, gambar, lalu **beri tahu**.
Kuncinya ada di langkah pertama. Ini hanya bekerja kalau state diganti dengan objek baru. Kalau diubah di tempat, `lama` ikut berubah.
```banding js
const lama = state;
state.jumlah += 1;
---
const lama = state;
state = { ...state, jumlah: state.jumlah + 1 };
---
Versi pertama tidak punya jalan pulang, karena `lama` dan `state` adalah objek yang sama.
```
### Kapan jangan dipakai
: Cocok :: Suka, menandai selesai, mengurutkan, mengarsipkan.
: Jangan :: Pembayaran, mengirim pesan penting, menghapus permanen. Tunggu jawaban server.
### Kerangka isi
Untuk data yang memang harus ditunggu, tampilkan kotak kelabu seukuran isinya. Halaman tidak melompat saat datanya tiba.
```css
.kerangka { height: 1.2em; border-radius: 6px; background: #e2e8f0; animation: kedip 1.4s infinite alternate; }
@keyframes kedip { to { opacity: .5; } }
```
Beri `aria-busy="true"` pada wadahnya selama memuat.
### Ringkasan
- Simpan, ubah, kirim, dan mundur kalau gagal.
- Kegagalan tidak boleh diam-diam.
?? fe-optimis-mundur | tulis | Mundur saat gagal | 50
Tulis `async ubah(ambil, pasang, baru, kirim)`. Panggil `pasang(baru)`, lalu `await kirim(baru)`. Kalau gagal, pasang kembali nilai lama dari `ambil()` dan kembalikan `false`. Kalau berhasil, kembalikan `true`.
```solve
async function ubah(ambil, pasang, baru, kirim) {
  const lama = ambil();
  pasang(baru);
  try {
    await kirim(baru);
    return true;
  } catch {
    pasang(lama);
    return false;
  }
}
```
= (async () => { let s = 1; const jejak = []; const r = await ubah(() => s, (x) => { s = x; jejak.push(x); }, 2, async () => {}); return [r, s, jejak]; })() ==> [true,2,[2]]
= (async () => { let s = 1; const jejak = []; const r = await ubah(() => s, (x) => { s = x; jejak.push(x); }, 2, async () => { throw new Error("x"); }); return [r, s, jejak]; })() ==> [false,1,[2,1]] :: Tampil dulu, lalu mundur
* Ambil nilai lama sebelum memasang yang baru.
?? fe-optimis-salin | perbaiki | Tidak bisa mundur | 30
`balik()` seharusnya mengembalikan jumlah semula. Perbaiki `tambah`.
```start
let state = { jumlah: 1 };
let lama;
function tambah() {
  lama = state;
  state.jumlah += 1;
}
function balik() {
  state = lama;
}
```
```solve
let state = { jumlah: 1 };
let lama;
function tambah() {
  lama = state;
  state = { ...state, jumlah: state.jumlah + 1 };
}
function balik() {
  state = lama;
}
```
= (() => { state = { jumlah: 1 }; tambah(); const a = state.jumlah; balik(); return [a, state.jumlah]; })() ==> [2,1]
* Buat objek baru dengan `{ ...state }`.
## fe-muat-lagi | Memuat bertahap | Tombol “Muat lagi” dan gulir tanpa ujung. | 16 | intersection,append
Seribu baris sekaligus membuat halaman berat. Ambil sepotong, lalu sisanya kalau diminta.
```live
<ul id="daftar"></ul>
<button id="lagi">Muat lagi</button>
<p id="info" role="status"></p>
---
const SEMUA = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, nama: `Pesanan ${i + 1}` }));

// Pengganti server: mengembalikan isi sesudah `kursor`.
async function ambil(kursor, banyak = 5) {
  await new Promise((r) => setTimeout(r, 400));
  const isi = SEMUA.filter((x) => x.id > kursor).slice(0, banyak);
  const akhir = isi.at(-1)?.id ?? kursor;
  return { isi, berikut: akhir < SEMUA.length ? akhir : null };
}

const daftar = document.querySelector("#daftar");
const lagi = document.querySelector("#lagi");
let kursor = 0;
let sibuk = false;

async function muat() {
  if (sibuk || kursor === null) return;
  sibuk = true;
  lagi.textContent = "Memuat…";
  try {
    const { isi, berikut } = await ambil(kursor);
    daftar.append(...isi.map((x) => Object.assign(document.createElement("li"), { textContent: x.nama })));
    kursor = berikut;
    document.querySelector("#info").textContent = `${daftar.children.length} pesanan ditampilkan`;
    lagi.hidden = kursor === null;
  } catch {
    document.querySelector("#info").textContent = "Gagal memuat. Coba lagi.";
  } finally {
    sibuk = false;
    lagi.textContent = "Muat lagi";
  }
}
lagi.addEventListener("click", muat);
muat();
---
#daftar { max-height: 240px; overflow: auto; }
#daftar li { padding: 10px 0; }
button { min-height: 48px; padding: 0 20px; }
```
: append :: Menambah tanpa menggambar ulang, jadi posisi gulir tidak berubah.
: kursor :: Penanda tempat terakhir. Lebih aman daripada nomor halaman, karena data baru tidak membuat baris ganda.
: berikut: null :: Tanda bahwa sudah habis. Tombolnya disembunyikan.
### Memuat otomatis
```js
const pengintip = new IntersectionObserver(([e]) => { if (e.isIntersecting) muat(); }, { rootMargin: "300px" });
pengintip.observe(lagi);
```
Data mulai diambil 300 piksel sebelum tombolnya terlihat. Karena tombolnya tetap ada, orang masih bisa menekannya kalau otomatisnya gagal.
### Tombol, halaman, atau gulir tanpa ujung?
: Nomor halaman :: Mencari sesuatu yang pernah dilihat. Laporan dan hasil pencarian.
: Tombol muat lagi :: Daftar produk. Pengguna tetap memegang kendali, dan kaki halaman bisa dicapai.
: Tanpa ujung :: Linimasa yang dilihat sambil lalu.
### Membuka rincian lalu kembali
Pengguna sudah memuat 60 barang, membuka satu, lalu menekan kembali. Kalau daftarnya mulai dari awal, ia kesal. Simpan jumlah yang sudah dimuat di alamat, atau buka rincian di dalam dialog.
### Ringkasan
- Tambahkan di akhir, jangan gambar ulang semuanya.
- Jaga supaya tidak memuat dua kali bersamaan.
- Selalu sediakan tombol.
?? fe-muat-lagi-gabung | tulis | Tanpa baris ganda | 40
Tulis `gabung(lama, baru)` yang menambahkan `baru` di akhir, tetapi melewati `id` yang sudah ada.
```solve
function gabung(lama, baru) {
  const ada = new Set(lama.map((x) => x.id));
  return [...lama, ...baru.filter((x) => !ada.has(x.id))];
}
```
= gabung([{ id: 1 }, { id: 2 }], [{ id: 2 }, { id: 3 }]).map((x) => x.id) ==> [1,2,3]
= gabung([], [{ id: 5 }]).map((x) => x.id) ==> [5]
* `Set` mempercepat pemeriksaan.
?? fe-muat-lagi-kursor | tulis | Potongan dengan kursor | 45
Tulis `potong(semua, kursor, banyak)` untuk data yang urut menurut `id`. Kembalikan `{ isi, berikut }`. `berikut` adalah `id` terakhir, atau `null` kalau tidak ada lagi sesudahnya.
```solve
function potong(semua, kursor, banyak) {
  const sisa = semua.filter((x) => x.id > kursor);
  const isi = sisa.slice(0, banyak);
  return { isi, berikut: sisa.length > banyak ? isi.at(-1).id : null };
}
```
= potong([{ id: 1 }, { id: 4 }, { id: 9 }], 0, 2) ==> {"isi":[{"id":1},{"id":4}],"berikut":4}
= potong([{ id: 1 }, { id: 4 }, { id: 9 }], 4, 2) ==> {"isi":[{"id":9}],"berikut":null}
= potong([{ id: 1 }, { id: 4 }], 0, 2).berikut ==> null :: Pas habis, jadi tidak ada lagi
* Hitung sisanya dulu, lalu bandingkan dengan `banyak`.
