# Menangani galat
## ej-tangkap | Yang tertangkap dan yang lolos | throw, promise, callback, dan stream. | 8 | ex-galat,nd-galat
Express 5 menangkap galat dari fungsi biasa dan fungsi `async`. Tetapi tidak semuanya.
```node
import express from "express";
import { once } from "node:events";

const app = express();
app.get("/langsung", () => { throw new Error("langsung"); });
app.get("/async", async () => { await null; throw new Error("async"); });
app.get("/callback", (req, res, next) => {
  setTimeout(() => {
    try { JSON.parse("{"); } catch (e) { next(new Error("callback", { cause: e })); }
  }, 5);
});
app.use((err, req, res, next) => res.status(500).send(`tertangkap: ${err.message}`));

const server = app.listen(3000);
await once(server, "listening");
for (const alamat of ["/langsung", "/async", "/callback"]) console.log(await (await fetch(`http://localhost:3000${alamat}`)).text());
server.close();
```
: throw di fungsi rute :: Tertangkap.
: throw di fungsi async, atau promise yang ditunggu :: Tertangkap.
: throw di dalam setTimeout atau callback :: **Tidak** tertangkap. Panggil `next(galat)` sendiri.
: Kejadian error di stream :: **Tidak** tertangkap. Pakai `pipeline` dengan `await`.
: Promise yang tidak ditunggu :: **Tidak** tertangkap.
### Promise yang terlupa
```banding js
app.post("/pesan", async (req, res) => {
  kirimEmail(req.body);
  res.sendStatus(202);
});
---
app.post("/pesan", async (req, res) => {
  kirimEmail(req.body).catch((e) => log.error(e, "email gagal"));
  res.sendStatus(202);
});
---
Tanpa `await` dan tanpa `catch`, satu email yang gagal menghentikan seluruh server.
```
```js
// lolos.js
import express from "express";

const app = express();
app.get("/", (req, res) => {
  Promise.reject(new Error("email gagal"));
  res.send("ok");
});
app.listen(3000);
```
```bash
curl http://localhost:3000/; echo
sleep 0.3
curl http://localhost:3000/ || echo "server sudah mati"
```
```out
ok
server sudah mati
```
Permintaan pertama dijawab, lalu programnya berhenti. Semua pengunjung lain ikut terputus.
### Tidak menjawab bukan galat
Kalau fungsimu selesai tanpa menjawab dan tanpa `next()`, tidak ada galat apa pun. Permintaannya hanya menggantung.
?? ej-tangkap-callback | perbaiki | Galat di dalam callback | 30
`ambil` memakai callback. Saat gagal, galatnya dilempar dan menghentikan server. Serahkan ke penangan galat.
```start
import express from "express";

const ambil = (id, selesai) => setTimeout(() => (id === "1" ? selesai(null, "Kopi") : selesai(new Error("tidak ada"))), 5);

const app = express();
app.get("/menu/:id", (req, res, next) => {
  ambil(req.params.id, (err, menu) => {
    if (err) throw err;
    res.send(menu);
  });
});
app.use((err, req, res, next) => res.status(404).send(err.message));
app.listen(3000);
```
```solve
import express from "express";

const ambil = (id, selesai) => setTimeout(() => (id === "1" ? selesai(null, "Kopi") : selesai(new Error("tidak ada"))), 5);

const app = express();
app.get("/menu/:id", (req, res, next) => {
  ambil(req.params.id, (err, menu) => {
    if (err) return next(err);
    res.send(menu);
  });
});
app.use((err, req, res, next) => res.status(404).send(err.message));
app.listen(3000);
```
= Promise.all(["1", "2"].map((x) => fetch(`http://localhost:3000/menu/${x}`, { signal: AbortSignal.timeout(500) }).then(async (r) => [r.status, await r.text()]))) ==> [[200,"Kopi"],[404,"tidak ada"]]
* Jangan lupa `return`, supaya `res.send` tidak ikut berjalan.
## ej-kelas | Galat yang punya status | Kelas sendiri, dan paket http-errors. | 7 | ex-galat,he-doc
Bedakan dua jenis galat:
- **Galat yang diharapkan**: menu tidak ada, stok habis, sandi salah. Penggunanya perlu tahu.
- **Bug atau gangguan**: database mati, variabel kosong. Pengguna cukup tahu ada masalah.
```node
import express from "express";
import { once } from "node:events";

class GalatApi extends Error {
  constructor(status, kode, pesan) {
    super(pesan);
    this.name = "GalatApi";
    this.status = status;
    this.kode = kode;
  }
}
const tidakAda = (apa) => new GalatApi(404, "TIDAK_ADA", `${apa} tidak ditemukan`);

const app = express();
app.get("/menu/:id", (req) => { throw tidakAda("Menu"); });
app.get("/pesan", () => { throw new GalatApi(409, "STOK_HABIS", "Stok Kopi habis"); });
app.get("/bug", () => { null.nama; });

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err instanceof GalatApi) return res.status(err.status).json({ kode: err.kode, pesan: err.message });
  console.log("[dicatat]", err.message);
  res.status(500).json({ kode: "SERVER", pesan: "Ada masalah di server" });
});

const server = app.listen(3000);
await once(server, "listening");
for (const alamat of ["/menu/9", "/pesan", "/bug"]) {
  const r = await fetch(`http://localhost:3000${alamat}`);
  console.log(r.status, await r.text());
}
server.close();
```
`kode` untuk program, `pesan` untuk manusia. Frontend memeriksa `kode`, jadi pesannya bebas diperbaiki kapan saja.
### Galat dari Express sendiri
`express.json()` melempar galat yang sudah punya `status` dan `expose`. Kalau `expose` bernilai `true`, pesannya aman ditampilkan. Paket `http-errors` memakai aturan yang sama:
```js
import createError from "http-errors";

for (const e of [createError(404, "Menu tidak ada"), createError(500, "sandi salah")])
  console.log(e.status, e.expose, e.message);
```
```out
404 true Menu tidak ada
500 false sandi salah
```
Kalau proyekmu kecil, `http-errors` sudah cukup tanpa kelas sendiri.
?? ej-kelas-stok | tulis | Galat stok habis | 30
Buat kelas `GalatApi` dengan `status` dan pesan. GET `/pesan` melemparnya dengan status 409 dan pesan `Stok habis`. Penangan galat menjawab JSON `{ "pesan": ... }`.
```solve
import express from "express";

class GalatApi extends Error {
  constructor(status, pesan) {
    super(pesan);
    this.status = status;
  }
}

const app = express();
app.get("/pesan", () => { throw new GalatApi(409, "Stok habis"); });
app.use((err, req, res, next) => {
  res.status(err.status ?? 500).json({ pesan: err.message });
});
app.listen(3000);
```
= fetch("http://localhost:3000/pesan").then(async (r) => [r.status, await r.json()]) ==> [409,{"pesan":"Stok habis"}]
= new GalatApi(404, "x") instanceof Error ==> true
* Panggil `super(pesan)` di awal constructor.
## ej-terjemah | Menerjemahkan galat | Dari database dan pustaka menjadi jawaban yang jelas. | 7 | ex-galat,zod-format
Galat datang dari banyak tempat dengan bentuk berbeda. Terjemahkan semuanya di satu fungsi, sehingga penangan galatnya tetap pendek.
```node
import { z } from "zod";

function terjemahkan(err) {
  if (err instanceof z.ZodError) return { status: 422, kode: "DATA_SALAH", rincian: z.flattenError(err).fieldErrors };
  if (err.code === "ER_DUP_ENTRY" || err.code === "23505") return { status: 409, kode: "SUDAH_ADA" };
  if (err.code === "ECONNREFUSED") return { status: 503, kode: "SEDANG_GANGGUAN" };
  if (err.type === "entity.parse.failed") return { status: 400, kode: "JSON_RUSAK" };
  if (err.type === "entity.too.large") return { status: 413, kode: "TERLALU_BESAR" };
  if (err.expose && err.status) return { status: err.status, kode: err.kode ?? "PERMINTAAN_SALAH", pesan: err.message };
  return { status: 500, kode: "SERVER" };
}

const contoh = [
  z.object({ harga: z.number("Harga harus angka") }).safeParse({ harga: "x" }).error,
  Object.assign(new Error("Duplicate entry"), { code: "ER_DUP_ENTRY" }),
  Object.assign(new Error("connect ECONNREFUSED"), { code: "ECONNREFUSED" }),
  new Error("undefined is not a function"),
];
for (const err of contoh) console.log(JSON.stringify(terjemahkan(err)));
```
: ER_DUP_ENTRY :: Data ganda di MySQL. Di PostgreSQL kodenya `23505`.
: 503 :: Sedang tidak bisa melayani. Boleh dicoba lagi nanti.
Pesan asli dari database tidak pernah dikirim. Isinya bisa memuat nama tabel dan potongan perintah SQL.
### Beberapa penangan galat
Penangan galat juga bisa berantai. `next(err)` meneruskannya ke penangan berikutnya.
```js
app.use(catatGalat);
app.use("/api", jawabJson);
app.use(halamanGalat);
```
Dengan begitu, `/api/…` mendapat JSON dan alamat lain mendapat halaman HTML.
?? ej-terjemah-ganda | tulis | Email yang sudah terdaftar | 35
Lengkapi penangan galat: `err.code` bernilai `ER_DUP_ENTRY` menjadi 409 dengan `{ "pesan": "Email sudah terdaftar" }`. Galat lain menjadi 500 dengan `{ "pesan": "Ada masalah di server" }`.
```start
import express from "express";

const app = express();
app.post("/daftar", async () => { throw Object.assign(new Error("Duplicate entry 'a@b.id' for key 'users.email'"), { code: "ER_DUP_ENTRY" }); });
app.get("/bug", async () => { throw new Error("rahasia"); });

// Tulis penangan galat di sini

app.listen(3000);
```
```solve
import express from "express";

const app = express();
app.post("/daftar", async () => { throw Object.assign(new Error("Duplicate entry 'a@b.id' for key 'users.email'"), { code: "ER_DUP_ENTRY" }); });
app.get("/bug", async () => { throw new Error("rahasia"); });

app.use((err, req, res, next) => {
  if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ pesan: "Email sudah terdaftar" });
  res.status(500).json({ pesan: "Ada masalah di server" });
});

app.listen(3000);
```
= fetch("http://localhost:3000/daftar", { method: "POST" }).then(async (r) => [r.status, await r.json()]) ==> [409,{"pesan":"Email sudah terdaftar"}]
= fetch("http://localhost:3000/bug").then(async (r) => [r.status, await r.json()]) ==> [500,{"pesan":"Ada masalah di server"}]
* Periksa `err.code`, bukan isi pesannya.
## ej-problem | Bentuk galat yang seragam | Standar RFC 9457. | 6 | rfc9457
Daripada merancang bentuk sendiri, kamu bisa memakai standar **Problem Details**. Banyak alat sudah mengenalnya.
```node
import express from "express";
import { once } from "node:events";

const app = express();
app.use(express.json());
const masalah = (res, status, title, lain = {}) =>
  res.status(status).type("application/problem+json").send(JSON.stringify({ type: "about:blank", title, status, ...lain }));

app.post("/pesanan", (req, res) => {
  masalah(res, 422, "Data pesanan salah", {
    instance: req.originalUrl,
    errors: [{ pointer: "#/jumlah", detail: "Paling sedikit 1" }],
  });
});

const server = app.listen(3000);
await once(server, "listening");
const r = await fetch("http://localhost:3000/pesanan", { method: "POST" });
console.log(r.headers.get("content-type"));
console.log(JSON.stringify(await r.json(), null, 2));
server.close();
```
: type :: Alamat yang menjelaskan jenis masalahnya. `about:blank` kalau tidak ada.
: title :: Ringkasan. Sama untuk setiap kejadian sejenis.
: status :: Sama dengan status HTTP-nya.
: detail :: Penjelasan untuk kejadian ini.
: instance :: Alamat atau nomor kejadiannya.
Kamu boleh menambah isian sendiri, seperti `errors`.
> Standar atau buatan sendiri, yang terpenting **sama** di seluruh API. Frontend cukup menulis satu fungsi untuk menampilkan semua galat.
?? ej-problem-404 | tulis | Masalah untuk alamat hilang | 30
Untuk alamat yang tidak ada, jawab 404 berjenis `application/problem+json` dengan isian `type`, `title` ("Alamat tidak ada"), dan `status`.
```start
import express from "express";

const app = express();
app.get("/menu", (req, res) => res.json([]));

// Tulis penangan 404 di sini

app.listen(3000);
```
```solve
import express from "express";

const app = express();
app.get("/menu", (req, res) => res.json([]));

app.use((req, res) => {
  res.status(404).type("application/problem+json").send(JSON.stringify({ type: "about:blank", title: "Alamat tidak ada", status: 404 }));
});

app.listen(3000);
```
= fetch("http://localhost:3000/x").then(async (r) => [r.status, r.headers.get("content-type").split(";")[0], await r.json()]) ==> [404,"application/problem+json",{"type":"about:blank","title":"Alamat tidak ada","status":404}]
* `res.type(...)` menerima nama jenis yang lengkap.
## ej-proses | Saat server harus berhenti | Galat yang tidak tertangkap, dan penjaga proses. | 6 | nd-proses,ex-galat
Kalau tidak ada penangan galat buatanmu, Express memakai bawaannya.
```js
// server.js
import express from "express";

const app = express();
app.get("/", () => { throw new Error("sandi database: 12345"); });
app.listen(3000);
```
```bash
curl -i http://localhost:3000/
```
```out
HTTP/1.1 500 Internal Server Error
X-Powered-By: Express
Content-Security-Policy: default-src 'none'
X-Content-Type-Options: nosniff
Content-Type: text/html; charset=utf-8
Content-Length: 148

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Error</title>
</head>
<body>
<pre>Internal Server Error</pre>
</body>
</html>
```
Dengan `NODE_ENV=production`, isinya hanya nama statusnya. Tanpa itu, seluruh jejak galat ikut terkirim ke pengunjung.
### Galat di luar Express
Sebagian galat tidak melewati Express sama sekali. Untuk itu, catat lalu **berhenti**.
```js
process.on("uncaughtException", (galat) => {
  log.fatal(galat, "berhenti karena galat tak tertangkap");
  server.close(() => process.exit(1));
  setTimeout(() => process.exit(1), 5000).unref();
});
```
Jangan mencatat lalu melanjutkan. Setelah galat seperti itu, isi program tidak bisa dipastikan lagi. Biarkan penjaganya menyalakan yang baru:
: systemd :: `Restart=always`.
: Docker :: `restart: unless-stopped`.
: Railway, Render, Fly.io :: Sudah otomatis.
Di Node.js, promise gagal yang tidak ditangani juga berakhir di `uncaughtException`.
### Daftar periksa galat
- Semua alamat tak dikenal mendapat 404 dengan bentuk yang sama.
- Detail 500 dicatat bersama nomor permintaannya, dan tidak dikirim.
- Tidak ada `catch` kosong.
- Ada tes yang memastikan pesan rahasia tidak ikut terkirim.
?? ej-proses-bocor | perbaiki | Detail yang bocor | 25
Penangan galat ini mengirim jejak galat ke pengunjung. Ubah jawabannya menjadi JSON `{ "pesan": "Ada masalah di server" }`, dan tetap simpan galatnya di `catatan`.
```start
import express from "express";

const catatan = [];
const app = express();
app.get("/", () => { throw new Error("sandi: 123"); });
app.use((err, req, res, next) => {
  catatan.push(err.message);
  res.status(500).send(err.stack);
});
app.listen(3000);
```
```solve
import express from "express";

const catatan = [];
const app = express();
app.get("/", () => { throw new Error("sandi: 123"); });
app.use((err, req, res, next) => {
  catatan.push(err.message);
  res.status(500).json({ pesan: "Ada masalah di server" });
});
app.listen(3000);
```
= fetch("http://localhost:3000/").then(async (r) => [await r.json(), catatan]) ==> [{"pesan":"Ada masalah di server"},["sandi: 123"]]
* Yang dikirim ke pengunjung cukup satu kalimat umum.
