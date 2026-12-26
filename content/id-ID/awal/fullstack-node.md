# Mulai dari sini
## fn-dasar | Aplikasi lengkap dengan Node.js | HTML, CSS, JavaScript, Express, dan database. | 35 | ex-routing,ex-static,ex-errors,ex-security,mysql2,mdn-fetch,mdn-status,nd-test
Dengan Node.js, browser dan server memakai **bahasa yang sama**. Di sini kamu membuat **buku tamu**: pengunjung menulis pesan, server memeriksanya, database menyimpannya, dan semua orang bisa membacanya.
> Kamu perlu dasar JavaScript, Node.js, dan SQL.
### Gambaran besarnya
1. Browser memuat `index.html`, `app.js`, dan `gaya.css` dari folder `public`.
2. `app.js` meminta data ke `/api/pesan` dengan `fetch`.
3. **Express** mencocokkan alamat itu dengan fungsi yang menjawabnya.
4. Fungsi itu memeriksa data, lalu memakai `mysql2` untuk berbicara dengan MySQL.
5. Jawabannya dikirim sebagai JSON, dan `app.js` memperbarui layar.
### Memulai
```bash
mkdir buku-tamu
cd buku-tamu
npm init -y
npm pkg set type=module scripts.dev="node --watch --env-file=.env server.js" scripts.test="node --test"
npm install express mysql2
```
```text
buku-tamu/
  .env            rahasia, tidak masuk Git
  server.js       menyalakan server
  src/aplikasi.js rute dan aturan
  src/simpanan.js semua SQL
  public/         yang dibuka pengunjung
```
### 1. Tabel
```sql
CREATE TABLE pesan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(60) NOT NULL,
  isi VARCHAR(500) NOT NULL,
  dibuat TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```
### 2. Berbicara dengan database
```js
// src/simpanan.js
import mysql from "mysql2/promise";

const kolam = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

export const simpanan = {
  async semua() {
    const [baris] = await kolam.execute("SELECT id, nama, isi, dibuat FROM pesan ORDER BY id DESC LIMIT 50");
    return baris;
  },
  async tambah({ nama, isi }) {
    const [hasil] = await kolam.execute("INSERT INTO pesan (nama, isi) VALUES (?, ?)", [nama, isi]);
    return { id: hasil.insertId, nama, isi };
  },
  async hapus(id) {
    const [hasil] = await kolam.execute("DELETE FROM pesan WHERE id = ?", [id]);
    return hasil.affectedRows === 1;
  },
};
```
: createPool :: Kumpulan sambungan yang dipakai bergantian. Membuka sambungan baru untuk setiap permintaan itu lambat.
: execute(sql, [nilai]) :: Prepared statement. Nilainya dikirim terpisah.
: const [baris] :: `mysql2` mengembalikan dua hal. Yang pertama adalah isinya.
### 3. Rute dan aturan
```js
// src/aplikasi.js
import express from "express";

export function periksa(data) {
  const nama = typeof data?.nama === "string" ? data.nama.trim() : "";
  const isi = typeof data?.isi === "string" ? data.isi.trim() : "";
  const galat = {};
  if (!nama || nama.length > 60) galat.nama = "Nama wajib diisi, paling panjang 60 huruf.";
  if (!isi || isi.length > 500) galat.isi = "Pesan wajib diisi, paling panjang 500 huruf.";
  return Object.keys(galat).length ? { galat } : { nilai: { nama, isi } };
}

export function buatAplikasi(simpanan) {
  const app = express();
  app.use(express.json({ limit: "10kb" }));
  app.use(express.static("public"));

  app.get("/api/pesan", async (req, res) => {
    res.json(await simpanan.semua());
  });

  app.post("/api/pesan", async (req, res) => {
    const { galat, nilai } = periksa(req.body);
    if (galat) return res.status(422).json({ galat });
    res.status(201).json(await simpanan.tambah(nilai));
  });

  app.delete("/api/pesan/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || !(await simpanan.hapus(id))) return res.status(404).json({ galat: "Pesan tidak ada" });
    res.status(204).end();
  });

  app.use("/api", (req, res) => res.status(404).json({ galat: "Alamat tidak ada" }));

  app.use((err, req, res, next) => {
    if (err.status && err.status < 500) return res.status(err.status).json({ galat: "Permintaan tidak bisa dibaca" });
    console.error(err);
    res.status(500).json({ galat: "Terjadi kesalahan di server" });
  });
  return app;
}
```
: express.json() :: Membaca isi JSON ke `req.body`, dengan batas ukuran.
: express.static("public") :: Mengirim file di folder `public`. Jangan memakai folder proyek, karena file rahasia bisa ikut terbuka.
: req.params.id :: Bagian `:id` dari alamat. Selalu berupa teks.
: (err, req, res, next) :: Empat parameter menandakan penangan kesalahan. Letaknya paling akhir.
Di Express 5, kesalahan dari fungsi `async` otomatis sampai ke penangan itu. Di Express 4, kamu harus menulis `try` dan `catch` sendiri.
`return` sebelum `res.status(422)` penting. Tanpa itu, kode di bawahnya tetap berjalan dan mencoba menjawab dua kali.
> Di contoh ini siapa pun bisa menghapus pesan. Sebelum ditayangkan, lindungi rute hapus dengan login.
### 4. Menyalakan server
```js
// server.js
import { buatAplikasi } from "./src/aplikasi.js";
import { simpanan } from "./src/simpanan.js";

const port = Number(process.env.PORT ?? 3000);
buatAplikasi(simpanan).listen(port, () => console.log(`Siap di http://localhost:${port}`));
```
### Mengapa simpanan dikirim sebagai masukan?
Karena `buatAplikasi` tidak tahu dari mana datanya berasal, kamu bisa memberinya penyimpanan tiruan saat menguji. Tidak perlu menyalakan MySQL.
```js
// aplikasi.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { buatAplikasi } from "./src/aplikasi.js";

function tiruan() {
  const isi = [];
  return {
    semua: async () => isi,
    tambah: async (p) => { const baru = { id: isi.length + 1, ...p }; isi.push(baru); return baru; },
    hapus: async () => false,
  };
}

test("menyimpan lalu menampilkan pesan", async (t) => {
  const server = buatAplikasi(tiruan()).listen(0);
  t.after(() => server.close());
  await new Promise((r) => server.once("listening", r));
  const alamat = `http://localhost:${server.address().port}/api/pesan`;
  const kirim = (data) => fetch(alamat, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });

  assert.equal((await kirim({ nama: " Sabrina ", isi: "Enak!" })).status, 201);
  assert.equal((await kirim({ nama: "", isi: "x" })).status, 422);
  assert.deepEqual(await (await fetch(alamat)).json(), [{ id: 1, nama: "Sabrina", isi: "Enak!" }]);
});
```
`listen(0)` meminta pintu kosong mana pun, supaya tidak bentrok dengan server yang sedang berjalan.
### 5. Tampilan
```live
<h1>Buku tamu</h1>
<form id="f" novalidate>
  <label for="nama">Nama</label>
  <input id="nama" name="nama" autocomplete="name" aria-describedby="g-nama">
  <p class="galat" id="g-nama"></p>
  <label for="isi">Pesan</label>
  <textarea id="isi" name="isi" rows="2" aria-describedby="g-isi"></textarea>
  <p class="galat" id="g-isi"></p>
  <button>Kirim</button>
</form>
<p id="info" role="status"></p>
<ul id="daftar"></ul>
---
// Tiruan server supaya bisa dicoba di sini. Di proyek asli, isi fungsinya memakai fetch.
const simpanan = [{ id: 1, nama: "Budi", isi: "Kopinya enak!" }];
async function kirimKeServer(data) {
  await new Promise((r) => setTimeout(r, 300));
  const galat = {};
  if (!data.nama.trim()) galat.nama = "Nama wajib diisi, paling panjang 60 huruf.";
  if (!data.isi.trim()) galat.isi = "Pesan wajib diisi, paling panjang 500 huruf.";
  if (Object.keys(galat).length) return { ok: false, data: { galat } };
  const baru = { id: simpanan.length + 1, ...data };
  simpanan.unshift(baru);
  return { ok: true, data: baru };
}

const f = document.querySelector("#f");
const tombol = f.querySelector("button");

function gambar() {
  document.querySelector("#daftar").replaceChildren(...simpanan.map((p) => {
    const li = document.createElement("li");
    const nama = document.createElement("strong");
    nama.textContent = p.nama;
    li.append(nama, `: ${p.isi}`);
    return li;
  }));
}

function tampilkanGalat(galat = {}) {
  for (const kolom of ["nama", "isi"]) {
    document.querySelector(`#g-${kolom}`).textContent = galat[kolom] ?? "";
    f.elements[kolom].setAttribute("aria-invalid", String(kolom in galat));
  }
}

f.addEventListener("submit", async (e) => {
  e.preventDefault();
  tombol.disabled = true;
  try {
    const { ok, data } = await kirimKeServer(Object.fromEntries(new FormData(f)));
    tampilkanGalat(data.galat);
    if (ok) { f.reset(); gambar(); document.querySelector("#info").textContent = "Pesan terkirim."; }
  } finally {
    tombol.disabled = false;
  }
});
gambar();
---
body { font-family: system-ui, sans-serif; }
input, textarea { display: block; width: 100%; padding: 8px; box-sizing: border-box; font: inherit; }
.galat { min-height: 1.3em; margin: 2px 0 8px; color: #b91c1c; font-size: .9rem; }
button { min-height: 44px; padding: 0 16px; }
```
Fungsi aslinya untuk proyekmu:
```js
async function kirimKeServer(data) {
  const res = await fetch("/api/pesan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return { ok: res.ok, data: await res.json() };
}
```
1. `FormData` mengumpulkan isian menurut `name`.
2. Tombol dimatikan selama mengirim, dan `finally` menghidupkannya lagi walaupun gagal.
3. Kesalahan ditampilkan di bawah isian yang bersangkutan, dari jawaban server.
### Satu aturan, dua tempat
Pemeriksaan di browser membuat pengguna nyaman, tetapi bisa dilewati dengan `curl`. Pemeriksaan di server menjaga datamu. Karena bahasanya sama, fungsi `periksa` bisa dipakai di keduanya kalau diletakkan di file terpisah yang tidak mengimpor Express.
### CORS
Kalau halaman dan API berada di alamat berbeda, browser menolak membacakan jawabannya. Cara paling sederhana adalah menyajikan keduanya dari **satu server** seperti di atas. Kalau harus terpisah, izinkan hanya alamat halamanmu dengan paket `cors`, jangan semua alamat.
### Menayangkan
- Atur `NODE_ENV=production`, supaya Express tidak menampilkan rincian kesalahan.
- Pasang HTTPS di depan server, lewat Nginx atau penyedia hosting.
- Pakai paket `helmet` untuk header keamanan, dan `express-rate-limit` untuk membatasi kiriman beruntun.
- Jalankan dengan pengelola proses, supaya hidup lagi kalau berhenti.
### Ringkasan
- Express mencocokkan alamat dengan fungsi. Urutan `app.use` menentukan urutan jalannya.
- Pisahkan rute, aturan, dan penyimpanan.
- Penyimpanan yang dikirim sebagai masukan membuat pengujian mudah.
! Cannot set headers after they are sent to the client | Jawaban dikirim dua kali. | Lupa `return` setelah menjawab kesalahan. | Tulis `return res.status(…)…`.
! req.body bernilai undefined | Isi JSON belum dibaca. | `express.json()` belum dipasang, atau `Content-Type` salah. | Pasang sebelum rute, dan kirim `application/json`.
! blocked by CORS policy | Halaman dan API berbeda alamat. | Halaman dibuka dari server lain atau dari file. | Buka halamannya lewat server yang sama.
! ER_ACCESS_DENIED_ERROR | MySQL menolak masuk. | `.env` tidak terbaca atau sandinya salah. | Jalankan dengan `--env-file=.env`.
?? fn-dasar-periksa | tulis | Pemeriksa pesan | 40 | javascript
Tulis `periksa(data)`. Kembalikan `{ galat: "Nama wajib diisi" }` kalau `nama` bukan teks atau kosong setelah dirapikan. Selain itu, kembalikan `{ nilai: { nama } }` dengan spasi tepi dibuang. `data` boleh `undefined`.
```solve
function periksa(data) {
  const nama = typeof data?.nama === "string" ? data.nama.trim() : "";
  if (!nama) return { galat: "Nama wajib diisi" };
  return { nilai: { nama } };
}
```
= periksa({ nama: " Sabrina " }) ==> {"nilai":{"nama":"Sabrina"}}
= periksa({ nama: "  " }) ==> {"galat":"Nama wajib diisi"}
= periksa({ nama: 5 }) ==> {"galat":"Nama wajib diisi"} :: Angka ditolak
= periksa(undefined) ==> {"galat":"Nama wajib diisi"} :: Tanpa data tidak membuat program berhenti
* `data?.nama` aman walaupun `data` kosong.
?? fn-dasar-dua | perbaiki | Menjawab dua kali | 30 | javascript
Kalau pesannya tidak ada, server ini menjawab dua kali. Perbaiki.
```start
function detail(pesan, res) {
  if (!pesan) res.status(404).json({ galat: "Tidak ada" });
  res.json(pesan);
}
```
```solve
function detail(pesan, res) {
  if (!pesan) return res.status(404).json({ galat: "Tidak ada" });
  res.json(pesan);
}
```
= (() => { const c = []; const res = { status(s) { c.push(s); return this; }, json(d) { c.push(d); return this; } }; detail(undefined, res); return c; })() ==> [404,{"galat":"Tidak ada"}] :: Hanya satu jawaban
= (() => { const c = []; const res = { status(s) { c.push(s); return this; }, json(d) { c.push(d); return this; } }; detail({ id: 1 }, res); return c; })() ==> [{"id":1}] :: Pesan yang ada tetap dikirim
* Hentikan fungsinya setelah menjawab.
?? fn-dasar-aman | perbaiki | SQL yang disambung | 35 | javascript
Ubah pencarian ini memakai `?`, dan kirim `nama` lewat array.
```start
const cari = (db, nama) => db.execute(`SELECT id FROM pesan WHERE nama = '${nama}'`);
```
```solve
const cari = (db, nama) => db.execute("SELECT id FROM pesan WHERE nama = ?", [nama]);
```
= (() => { let lihat; cari({ execute: (...a) => { lihat = a; } }, "x' OR '1'='1"); return lihat; })() ==> ["SELECT id FROM pesan WHERE nama = ?",["x' OR '1'='1"]] :: Nilai dikirim terpisah
* Tidak ada kutip di sekitar `?`.
?? fn-dasar-rute | isi | Rute hapus | 30 | javascript
Lengkapi rute hapus. Ambil `id` dari alamat, lalu jawab 204 tanpa isi.
```start
app.___("/api/pesan/:id", async (req, res) => {
  await simpanan.hapus(Number(req.___.id));
  res.status(___).end();
});
```
```solve
app.delete("/api/pesan/:id", async (req, res) => {
  await simpanan.hapus(Number(req.params.id));
  res.status(204).end();
});
```
~ app.delete( "/api/pesan/:id" :: Rute memakai DELETE
~ Number( req.params.id ) :: id diambil dari alamat
~ res.status( 204 ).end() :: Menjawab tanpa isi
* Bagian alamat yang diawali `:` ada di `req.params`.
