# Ringkasan
## ej-dasar | Ringkasan dan latihan campuran | Semua yang penting di satu halaman, untuk mengulang. | 45 | ex-pasang,ex-routing,ex-mw,ex-pakai,ex-galat,ex-aman
**Express** adalah kerangka server paling populer di Node.js. Isinya sedikit dan mudah dipahami: permintaan datang, melewati beberapa fungsi, lalu dijawab.
Halaman ini mengulang bagian terpenting sambil membangun API Kedai Sabrina. Express yang asli ikut di dalam aplikasi, jadi hampir semua contoh bisa diubah dan dijalankan tanpa internet.
### Memasang
```bash
mkdir kedai
cd kedai
npm init -y
npm pkg set type=module
npm install express
node --watch server.js
```
: type=module :: Supaya bisa memakai `import`.
: --watch :: Server dimulai ulang setiap kali file disimpan.
Materi ini memakai **Express 5**. Tutorial lama sering memakai versi 4, dan beberapa hal di dalamnya sudah berubah.
### Server pertama
```node
import express from "express";
import { once } from "node:events";

const app = express();

app.get("/", (req, res) => {
  res.send("Kedai Sabrina buka");
});

const server = app.listen(3000);
await once(server, "listening");

const jawaban = await fetch("http://localhost:3000/");
console.log(jawaban.status, await jawaban.text());
server.close();
```
: app.get(alamat, fungsi) :: Kalau ada GET ke alamat ini, jalankan fungsinya.
: req :: Permintaan: alamat, header, dan isinya.
: res :: Jawaban yang kamu kirim.
Empat baris terakhir hanya untuk mencoba di sini. Di proyek sungguhan, server dibiarkan menyala dan kamu membukanya di browser.
### Tiga cara menerima data
```node
import express from "express";
import { once } from "node:events";

const app = express();
app.use(express.json());

app.get("/menu/:id", (req, res) => res.json({ dari: "params", id: req.params.id }));
app.get("/cari", (req, res) => res.json({ dari: "query", kata: req.query.kata ?? "" }));
app.post("/menu", (req, res) => res.status(201).json({ dari: "body", nama: req.body.nama }));

const server = app.listen(3000);
await once(server, "listening");
const coba = async (alamat, pilihan) => {
  const r = await fetch(`http://localhost:3000${alamat}`, pilihan);
  console.log(r.status, await r.text());
};
await coba("/menu/7");
await coba("/cari?kata=kopi");
await coba("/menu", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nama: "Kopi" }) });
server.close();
```
: req.params :: Bagian dari alamat. Untuk **satu benda** tertentu.
: req.query :: Setelah tanda `?`. Untuk mencari, menyaring, dan mengurutkan.
: req.body :: Isi kiriman. Untuk data baru atau perubahan.
Isi `params` dan `query` datang sebagai teks. Ubah dengan `Number(...)` sebelum dihitung.
Tanpa `express.json()`, `req.body` bernilai `undefined`.
### Middleware
**Middleware** adalah fungsi yang dilewati permintaan sebelum sampai ke jawabannya. Bayangkan pos pemeriksaan: periksa, lalu persilakan lanjut dengan `next()`.
```node
import express from "express";
import { once } from "node:events";

const app = express();

app.use((req, res, next) => {
  console.log("1. dicatat:", req.method, req.url);
  next();
});

function wajibMasuk(req, res, next) {
  if (req.get("X-Kunci") !== "rahasia") return res.status(401).json({ galat: "Masuk dulu" });
  req.pengguna = "Sabrina";
  next();
}

app.get("/laporan", wajibMasuk, (req, res) => {
  console.log("2. menjawab");
  res.json({ halo: req.pengguna });
});

const server = app.listen(3000);
await once(server, "listening");
for (const kunci of ["salah", "rahasia"]) {
  const r = await fetch("http://localhost:3000/laporan", { headers: { "X-Kunci": kunci } });
  console.log(r.status, await r.text());
}
server.close();
```
: app.use(fungsi) :: Berlaku untuk semua rute **di bawahnya**.
: app.get(alamat, fungsi, jawaban) :: Hanya untuk rute itu.
Setiap middleware harus menjawab atau memanggil `next()`. Kalau tidak keduanya, permintaannya menggantung selamanya.
> Urutan penulisan adalah urutan berjalan. Middleware yang ditulis di bawah rute tidak akan dilewati rute itu.
### Memecah dengan Router
Kalau rutenya bertambah, kumpulkan yang sejenis di file sendiri.
```js
// rute/menu.js
import { Router } from "express";

export const ruteMenu = Router();

ruteMenu.get("/", (req, res) => res.json([]));
ruteMenu.get("/:id", (req, res) => res.json({ id: Number(req.params.id) }));
```
```js
// server.js
import express from "express";
import { ruteMenu } from "./rute/menu.js";

const app = express();
app.use("/api/menu", ruteMenu);
app.listen(3000);
```
Awalan `/api/menu` cukup ditulis sekali. Di dalam router, `/` berarti `/api/menu`.
### Memeriksa kiriman
Jangan percaya data dari luar, walaupun formulirmu sudah memeriksanya. Siapa pun bisa mengirim permintaan langsung ke server.
```node
function periksaMenu(isi) {
  const galat = {};
  const nama = typeof isi?.nama === "string" ? isi.nama.trim() : "";
  if (nama.length < 2 || nama.length > 50) galat.nama = "Nama 2 sampai 50 huruf";
  if (!Number.isInteger(isi?.harga) || isi.harga < 0) galat.harga = "Harga harus bilangan bulat";
  return Object.keys(galat).length ? { galat } : { data: { nama, harga: isi.harga } };
}

console.log(periksaMenu({ nama: " Kopi ", harga: 18000, admin: true }));
console.log(periksaMenu({ nama: "K", harga: "gratis" }));
console.log(periksaMenu(undefined));
```
Perhatikan bahwa `admin: true` tidak ikut. Ambil isian yang kamu kenal saja, jangan menyimpan `req.body` mentah-mentah. Kalau aturannya banyak, pakai pustaka seperti Zod.
### Satu tempat untuk semua galat
```node
import express from "express";
import { once } from "node:events";

class GalatApi extends Error {
  constructor(status, pesan) {
    super(pesan);
    this.status = status;
  }
}

const app = express();
app.use(express.json());

app.get("/menu/:id", async (req, res) => {
  if (req.params.id !== "1") throw new GalatApi(404, "Menu tidak ada");
  res.json({ id: 1 });
});
app.get("/rusak", async () => {
  throw new Error("sandi database: 12345");
});
app.post("/menu", (req, res) => res.sendStatus(204));

app.use((req, res) => res.status(404).json({ galat: "Alamat tidak ada" }));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status ?? 500;
  res.status(status).json({ galat: status < 500 ? err.message : "Ada masalah di server" });
});

const server = app.listen(3000);
await once(server, "listening");
const coba = async (alamat, pilihan) => {
  const r = await fetch(`http://localhost:3000${alamat}`, pilihan);
  console.log(r.status, await r.text());
};
await coba("/menu/9");
await coba("/rusak");
await coba("/entah");
server.close();
```
: Empat parameter :: `(err, req, res, next)` membuat Express mengenalinya sebagai penangan galat. Semua harus ditulis walaupun tidak dipakai.
: throw di fungsi async :: Di Express 5 otomatis diteruskan ke penangan galat. Di Express 4 harus memakai `next(err)`.
: status < 500 :: Hanya pesan yang memang untuk pengguna yang dikirim. Detail galat server cukup dicatat, jangan ditampilkan.
Keduanya ditulis **paling bawah**, setelah semua rute.
### API yang utuh
Sekarang semuanya digabung: daftar, ambil satu, tambah, ubah, dan hapus.
```node
import express from "express";
import { once } from "node:events";

export function buatApp() {
  const app = express();
  const menu = new Map([[1, { id: 1, nama: "Kopi", harga: 18000 }]]);
  let nomor = 1;

  app.disable("x-powered-by");
  app.use(express.json({ limit: "10kb" }));

  app.param("id", (req, res, next, id) => {
    req.menu = menu.get(Number(id));
    if (!req.menu) return res.status(404).json({ galat: "Menu tidak ada" });
    next();
  });
  const periksa = (req, res, next) => {
    const { nama, harga } = req.body ?? {};
    if (typeof nama !== "string" || !nama.trim() || !Number.isInteger(harga) || harga < 0)
      return res.status(400).json({ galat: "Nama atau harga salah" });
    req.isi = { nama: nama.trim(), harga };
    next();
  };

  app.get("/api/menu", (req, res) => {
    const kata = String(req.query.kata ?? "").toLowerCase();
    res.json([...menu.values()].filter((m) => m.nama.toLowerCase().includes(kata)));
  });
  app.get("/api/menu/:id", (req, res) => res.json(req.menu));
  app.post("/api/menu", periksa, (req, res) => {
    const baru = { id: ++nomor, ...req.isi };
    menu.set(baru.id, baru);
    res.status(201).location(`/api/menu/${baru.id}`).json(baru);
  });
  app.put("/api/menu/:id", periksa, (req, res) => res.json(Object.assign(req.menu, req.isi)));
  app.delete("/api/menu/:id", (req, res) => {
    menu.delete(req.menu.id);
    res.sendStatus(204);
  });
  return app;
}

const server = buatApp().listen(3000);
await once(server, "listening");
const kirim = async (method, alamat, isi) => {
  const r = await fetch(`http://localhost:3000/api/menu${alamat}`, { method, headers: { "Content-Type": "application/json" }, body: isi && JSON.stringify(isi) });
  console.log(method, r.status, await r.text());
};
await kirim("POST", "", { nama: "Teh", harga: 10000 });
await kirim("POST", "", { nama: "", harga: 1 });
await kirim("PUT", "/2", { nama: "Teh Tarik", harga: 14000 });
await kirim("GET", "?kata=teh");
await kirim("DELETE", "/1");
await kirim("GET", "/1");
server.close();
```
: app.param :: Dijalankan untuk setiap rute yang punya `:id`. Pencarian dan jawaban 404 cukup ditulis sekali.
: limit :: Menolak kiriman yang terlalu besar.
: location :: Memberi tahu alamat data yang baru dibuat.
: buatApp() :: Aplikasinya dibuat oleh fungsi, sehingga setiap tes bisa mendapat yang masih bersih.
Datanya di memori, jadi hilang saat server dimulai ulang. Di proyek sungguhan, `Map` diganti dengan database, dan rutenya tidak perlu berubah.
### Status yang tepat
: 200 :: Berhasil.
: 201 :: Data baru berhasil dibuat.
: 204 :: Berhasil, tanpa isi.
: 400 :: Kirimannya salah.
: 401 :: Belum masuk.
: 403 :: Sudah masuk, tetapi tidak berhak.
: 404 :: Tidak ada.
: 429 :: Terlalu sering meminta.
: 500 :: Kesalahan di server.
### Sebelum dibuka untuk umum
```bash
npm install helmet express-rate-limit
```
```js
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";

app.use(helmet());
app.use("/api/masuk", rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 }));
```
- **helmet** memasang header keamanan yang umum.
- **rate limit** membatasi percobaan masuk supaya sandi tidak bisa ditebak terus-menerus.
- Jalankan dengan `NODE_ENV=production`. Detail galat tidak lagi ikut terkirim ke pengunjung.
- Simpan kunci dan sandi di variabel lingkungan, jangan di dalam kode.
- Pakai HTTPS, dan jalankan `npm audit` secara berkala.
### Jebakan yang sering terjadi
```banding js
app.get("/menu/:id", (req, res) => {
  if (!menu.has(req.params.id)) res.status(404).json({ galat: "Tidak ada" });
  res.json(menu.get(req.params.id));
});
---
app.get("/menu/:id", (req, res) => {
  const satu = menu.get(Number(req.params.id));
  if (!satu) return res.status(404).json({ galat: "Tidak ada" });
  res.json(satu);
});
---
Tanpa `return`, kode di bawahnya tetap berjalan dan mencoba menjawab dua kali. Selain itu `params.id` adalah teks, sedangkan kuncinya angka.
```
### Ringkasan
- Rute memilih fungsi menurut metode dan alamat.
- Middleware berjalan berurutan. Jawab, atau panggil `next()`.
- Periksa setiap kiriman, dan ambil isian yang dikenal saja.
- Letakkan penangan 404 dan galat di paling bawah.
! Cannot set headers after they are sent to the client | Kamu menjawab dua kali. | Ada `return` yang kurang sebelum jawaban pertama. | Tulis `return res.status(...)...`.
! Cannot destructure property 'nama' of 'req.body' as it is undefined. | Isi kirimannya belum dibaca. | `express.json()` belum dipasang, atau header `Content-Type`-nya salah. | Pasang `app.use(express.json())` di atas rute.
! Error: listen EADDRINUSE: address already in use :::3000 | Port 3000 sedang dipakai. | Server lama masih menyala. | Hentikan dengan Ctrl+C, atau pakai port lain.
! TypeError: Missing parameter name at index 1: * | Pola alamatnya bergaya Express 4. | Memakai `*` tanpa nama. | Beri nama, misalnya `/{*sisa}`.
?? ej-dasar-pertama | tulis | Info kedai | 25
Buat aplikasi Express di port 3000. GET `/api/info` menjawab JSON `{ "nama": "Kedai Sabrina", "buka": true }`.
```solve
import express from "express";

const app = express();

app.get("/api/info", (req, res) => {
  res.json({ nama: "Kedai Sabrina", buka: true });
});

app.listen(3000);
```
= fetch("http://localhost:3000/api/info").then((r) => r.json()) ==> {"nama":"Kedai Sabrina","buka":true}
* `import express from "express"`, lalu `const app = express();`.
* Pakai `res.json(...)`.
?? ej-dasar-urutan | perbaiki | Isi kiriman yang kosong | 20
POST `/salam` seharusnya menjawab `Halo Raihan`, tetapi malah gagal. Perbaiki urutannya.
```start
import express from "express";

const app = express();
app.post("/salam", (req, res) => res.send(`Halo ${req.body.nama}`));
app.use(express.json());
app.listen(3000);
```
```solve
import express from "express";

const app = express();
app.use(express.json());
app.post("/salam", (req, res) => res.send(`Halo ${req.body.nama}`));
app.listen(3000);
```
= fetch("http://localhost:3000/salam", { method: "POST", headers: { "Content-Type": "application/json" }, body: '{"nama":"Raihan"}' }).then((r) => r.text()) ==> "Halo Raihan"
* Middleware hanya berlaku untuk rute di bawahnya.
?? ej-dasar-cari | tulis | Mencari menu | 30
Lengkapi rute `GET /cari` supaya `?kata=te` mengembalikan JSON berisi nama yang mengandung kata itu. Tanpa `kata`, kembalikan semuanya.
```start
import express from "express";

const app = express();
const menu = ["kopi", "teh", "roti", "sate"];

// Tulis rute /cari di sini

app.listen(3000);
```
```solve
import express from "express";

const app = express();
const menu = ["kopi", "teh", "roti", "sate"];

app.get("/cari", (req, res) => {
  const kata = String(req.query.kata ?? "");
  res.json(menu.filter((nama) => nama.includes(kata)));
});

app.listen(3000);
```
= fetch("http://localhost:3000/cari?kata=te").then((r) => r.json()) ==> ["teh","sate"]
= fetch("http://localhost:3000/cari").then((r) => r.json()) ==> ["kopi","teh","roti","sate"]
* Katanya ada di `req.query.kata`.
* Gabungkan `filter` dengan `includes`.
?? ej-dasar-galat | tulis | Penangan galat | 40
Tambahkan penangan galat. Jawab dengan status dari `err.status` (atau 500 kalau tidak ada) dan JSON `{ "galat": pesan }`. Untuk 500, pesannya harus `Ada masalah di server`.
```start
import express from "express";

const app = express();
app.get("/hilang", () => { throw Object.assign(new Error("Menu tidak ada"), { status: 404 }); });
app.get("/rusak", async () => { throw new Error("rahasia"); });

// Tulis penangan galat di sini

app.listen(3000);
```
```solve
import express from "express";

const app = express();
app.get("/hilang", () => { throw Object.assign(new Error("Menu tidak ada"), { status: 404 }); });
app.get("/rusak", async () => { throw new Error("rahasia"); });

app.use((err, req, res, next) => {
  const status = err.status ?? 500;
  res.status(status).json({ galat: status === 500 ? "Ada masalah di server" : err.message });
});

app.listen(3000);
```
= fetch("http://localhost:3000/hilang").then(async (r) => [r.status, await r.json()]) ==> [404,{"galat":"Menu tidak ada"}]
= fetch("http://localhost:3000/rusak").then(async (r) => [r.status, await r.json()]) ==> [500,{"galat":"Ada masalah di server"}]
* Penangan galat punya empat parameter: `err, req, res, next`.
* `err.status ?? 500`.
