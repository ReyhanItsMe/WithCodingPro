# Middleware
## ej-urutan | Urutan dan jalan pulang | Kode yang berjalan sesudah jawaban terkirim. | 7 | ex-pakai,ex-mw
Middleware berjalan sesuai urutan penulisannya. Tetapi banyak pekerjaan baru bisa dilakukan **setelah** jawabannya selesai, misalnya mencatat lama waktunya.
```node
import express from "express";
import { once } from "node:events";
import { setTimeout as tunggu } from "node:timers/promises";

const app = express();
app.use((req, res, next) => {
  const mulai = performance.now();
  res.on("finish", () => {
    const lama = performance.now() - mulai;
    console.log(req.method, req.originalUrl, res.statusCode, lama >= 250 ? "lambat" : "cepat");
  });
  next();
});
app.get("/menu", (req, res) => res.json([]));
app.get("/laporan", async (req, res) => {
  await tunggu(300);
  res.json({ total: 0 });
});

const server = app.listen(3000);
await once(server, "listening");
for (const alamat of ["/menu", "/laporan", "/entah"]) await (await fetch(`http://localhost:3000${alamat}`)).text();
await tunggu(20);
server.close();
```
: finish :: Jawaban selesai dikirim.
: close :: Koneksi ditutup. Juga terjadi kalau pengunjung pergi sebelum selesai.
### Kode setelah next()
```node
import express from "express";
import { once } from "node:events";

const app = express();
const tunggu = (ms) => new Promise((selesai) => setTimeout(selesai, ms));
app.use(async (req, res, next) => {
  console.log("a: masuk");
  await next();
  console.log("a: sesudah next");
});
app.get("/", async (req, res) => {
  await tunggu(10);
  console.log("b: menjawab");
  res.send("ok");
});

const server = app.listen(3000);
await once(server, "listening");
await fetch("http://localhost:3000/");
server.close();
```
`next()` **tidak menunggu** rute yang async. Kalau kamu pernah memakai Koa atau Hono, kebiasaan `await next()` tidak berlaku di sini. Pakai kejadian `finish`.
### Urutan yang umum
1. Nomor permintaan dan catatan.
2. Header keamanan dan CORS.
3. File statis.
4. Pembaca isi, lalu sesi.
5. Rute.
6. Jawaban 404.
7. Penangan galat.
?? ej-urutan-catat | tulis | Catatan setelah selesai | 30
Tulis middleware yang menambahkan teks seperti `GET /menu 200` ke array `catatan` setelah jawabannya selesai dikirim.
```start
import express from "express";

const catatan = [];
const app = express();

// Tulis middleware di sini

app.get("/menu", (req, res) => res.json([]));
app.listen(3000);
```
```solve
import express from "express";

const catatan = [];
const app = express();

app.use((req, res, next) => {
  res.on("finish", () => catatan.push(`${req.method} ${req.originalUrl} ${res.statusCode}`));
  next();
});

app.get("/menu", (req, res) => res.json([]));
app.listen(3000);
```
= (async () => { for (const x of ["/menu", "/entah"]) await (await fetch(`http://localhost:3000${x}`, { signal: AbortSignal.timeout(400) })).text(); await new Promise((r) => setTimeout(r, 30)); return catatan; })() ==> ["GET /menu 200","GET /entah 404"]
* Statusnya baru pasti di dalam `res.on("finish", ...)`.
## ej-pabrik | Middleware dengan pilihan | Fungsi yang menghasilkan middleware. | 7 | ex-mw
Middleware yang baik bisa dipakai di banyak tempat dengan pengaturan berbeda. Caranya: buat fungsi yang **mengembalikan** middleware.
```node
import express from "express";
import { once } from "node:events";

function batasiWaktu({ buka, tutup, jam = () => new Date().getHours() }) {
  return (req, res, next) => {
    const j = jam();
    if (j >= buka && j < tutup) return next();
    res.set("Retry-After", "3600").status(503).json({ galat: `Buka pukul ${buka} sampai ${tutup}` });
  };
}

const app = express();
app.get("/pesan", batasiWaktu({ buka: 8, tutup: 21, jam: () => 10 }), (req, res) => res.send("diterima"));
app.get("/sarapan", batasiWaktu({ buka: 6, tutup: 10, jam: () => 10 }), (req, res) => res.send("diterima"));

const server = app.listen(3000);
await once(server, "listening");
for (const alamat of ["/pesan", "/sarapan"]) {
  const r = await fetch(`http://localhost:3000${alamat}`);
  console.log(alamat, r.status, await r.text());
}
server.close();
```
Bagian luar berjalan satu kali saat aplikasi dibuat. Bagian dalam berjalan untuk setiap permintaan. `jam` dijadikan pilihan supaya mudah diuji tanpa menunggu malam.
### Simpan pekerjaan berat di luar
```banding js
const periksa = (nama) => (req, res, next) => {
  const pola = new RegExp(bacaPolaDariFile(nama));
  pola.test(req.body.kode) ? next() : res.sendStatus(400);
};
---
const periksa = (nama) => {
  const pola = new RegExp(bacaPolaDariFile(nama));
  return (req, res, next) => (pola.test(req.body.kode) ? next() : res.sendStatus(400));
};
---
Yang kiri membaca file di setiap permintaan. Yang kanan membacanya sekali saja.
```
### Data yang tersimpan di luar dipakai bersama
Variabel di bagian luar sama untuk **semua** pengunjung. Jangan menyimpan data satu pengguna di sana.
! Cannot GET / setelah memasang middleware | Permintaan tidak sampai ke rutenya. | `app.use(batasi)` ditulis tanpa memanggilnya, padahal `batasi` adalah pembuat middleware. | Tulis `app.use(batasi({ … }))`.
?? ej-pabrik-peran | tulis | Wajib peran tertentu | 35
Tulis `wajibPeran(...boleh)` yang mengembalikan middleware. Kalau `req.get("X-Peran")` tidak ada di daftar, jawab 403.
```start
import express from "express";

// Tulis wajibPeran di sini

const app = express();
app.get("/dapur", wajibPeran("koki", "admin"), (req, res) => res.send("ok"));
app.get("/kasir", wajibPeran("kasir"), (req, res) => res.send("ok"));
app.listen(3000);
```
```solve
import express from "express";

function wajibPeran(...boleh) {
  return (req, res, next) => {
    if (!boleh.includes(req.get("X-Peran"))) return res.sendStatus(403);
    next();
  };
}

const app = express();
app.get("/dapur", wajibPeran("koki", "admin"), (req, res) => res.send("ok"));
app.get("/kasir", wajibPeran("kasir"), (req, res) => res.send("ok"));
app.listen(3000);
```
= Promise.all([["/dapur", "admin"], ["/dapur", "kasir"], ["/kasir", "kasir"]].map(([x, p]) => fetch(`http://localhost:3000${x}`, { headers: { "X-Peran": p }, signal: AbortSignal.timeout(400) }).then((r) => r.status))) ==> [200,403,200]
* `...boleh` mengumpulkan semua parameter menjadi array.
## ej-titipan | Menitipkan data | req, res.locals, dan app.locals. | 6 | api-res,api-app
Middleware sering menemukan sesuatu yang dibutuhkan fungsi setelahnya. Titipkan di tempat yang tepat.
: res.locals :: Untuk satu permintaan. Juga terbaca oleh template.
: req.pengguna :: Untuk satu permintaan. Kebiasaan umum untuk data login.
: app.locals :: Untuk seluruh umur aplikasi.
```node
import express from "express";
import { once } from "node:events";

const app = express();
app.locals.mulai = "24 Desember";

app.use((req, res, next) => {
  res.locals.nama = req.query.nama ?? "tamu";
  next();
});
app.get("/", (req, res) => res.json({ halo: res.locals.nama, sejak: req.app.locals.mulai }));

const server = app.listen(3000);
await once(server, "listening");
const hasil = await Promise.all(["Sabrina", "Raihan"].map((n) => fetch(`http://localhost:3000/?nama=${n}`).then((r) => r.text())));
console.log(hasil.join("\n"));
server.close();
```
### Jangan memakai variabel global
```banding js
let penggunaSekarang;
app.use((req, res, next) => {
  penggunaSekarang = cariPengguna(req);
  next();
});
---
app.use(async (req, res, next) => {
  req.pengguna = await cariPengguna(req);
  next();
});
---
Banyak permintaan berjalan bergantian di program yang sama. Dengan variabel global, Raihan bisa melihat data Sabrina saat keduanya datang bersamaan.
```
Kebocoran seperti ini jarang terlihat saat mencoba sendirian, dan baru muncul ketika situsnya ramai.
?? ej-titipan-bahasa | tulis | Titip bahasa | 25
Tulis middleware yang mengisi `res.locals.bahasa` dengan `en` kalau `?bahasa=en`, selain itu `id`. GET `/` menjawab isinya.
```solve
import express from "express";

const app = express();

app.use((req, res, next) => {
  res.locals.bahasa = req.query.bahasa === "en" ? "en" : "id";
  next();
});
app.get("/", (req, res) => res.send(res.locals.bahasa));

app.listen(3000);
```
= Promise.all(["", "?bahasa=en", "?bahasa=xx"].map((x) => fetch(`http://localhost:3000/${x}`, { signal: AbortSignal.timeout(400) }).then((r) => r.text()))) ==> ["id","en","id"]
~ res.locals.bahasa :: Dititipkan di res.locals
* Hanya terima nilai yang kamu kenal.
## ej-ubah-jawaban | Mengubah jawaban | Membungkus res.json dan menambah fungsi sendiri. | 7 | ex-override,api-res
Kadang semua jawaban perlu dibungkus dengan bentuk yang sama. Ada dua cara.
### Menambah fungsi sendiri
```node
import express from "express";
import { once } from "node:events";

const app = express();
app.response.berhasil = function (data, meta) {
  return this.json({ data, ...(meta && { meta }) });
};
app.get("/menu", (req, res) => res.berhasil(["Kopi", "Teh"], { total: 2 }));
app.get("/menu/1", (req, res) => res.berhasil("Kopi"));

const server = app.listen(3000);
await once(server, "listening");
for (const alamat of ["/menu", "/menu/1"]) console.log(await (await fetch(`http://localhost:3000${alamat}`)).text());
server.close();
```
: app.response :: Benda induk semua `res` di aplikasi ini.
: app.request :: Sama, untuk `req`.
Pakai `function`, bukan panah, supaya `this` menunjuk `res`.
### Membungkus fungsi yang ada
```node
import express from "express";
import { once } from "node:events";

const app = express();
const RAHASIA = new Set(["sandi", "token"]);
app.use((req, res, next) => {
  const asli = res.json;
  res.json = function (isi) {
    return asli.call(this, JSON.parse(JSON.stringify(isi, (k, v) => (RAHASIA.has(k) ? undefined : v))));
  };
  next();
});
app.get("/", (req, res) => res.json({ nama: "Sabrina", sandi: "x", akun: [{ token: "y", id: 1 }] }));

const server = app.listen(3000);
await once(server, "listening");
console.log(await (await fetch("http://localhost:3000/")).text());
server.close();
```
Cara ini hanya jaring pengaman. Yang utama tetap memilih kolom yang dikirim, seperti di bab Memeriksa data.
### Header harus sebelum jawaban
Di dalam `finish`, header sudah terkirim. Kalau butuh memasang header di saat terakhir, paket `on-headers` menyediakan tempatnya.
> Semakin banyak yang diubah diam-diam, semakin bingung orang yang membaca kodemu. Pakai hanya untuk aturan yang berlaku di seluruh API.
?? ej-ubah-jawaban-gagal | tulis | Fungsi res.gagal | 30
Tambahkan `res.gagal(status, pesan)` ke seluruh aplikasi. Jawabannya JSON `{ "galat": pesan }` dengan status itu.
```start
import express from "express";

const app = express();

// Tambahkan res.gagal di sini

app.get("/", (req, res) => res.gagal(404, "Menu tidak ada"));
app.listen(3000);
```
```solve
import express from "express";

const app = express();

app.response.gagal = function (status, pesan) {
  return this.status(status).json({ galat: pesan });
};

app.get("/", (req, res) => res.gagal(404, "Menu tidak ada"));
app.listen(3000);
```
= fetch("http://localhost:3000/").then(async (r) => [r.status, await r.json()]) ==> [404,{"galat":"Menu tidak ada"}]
* Pakai `function` biasa, lalu `this.status(...).json(...)`.
## ej-nomor | Nomor permintaan | Satu nomor dari pintu sampai database. | 7 | nd-konteks,ex-mw
Kalau seribu permintaan berjalan bersamaan, catatannya bercampur. Nomor permintaan membuatmu bisa mengikuti satu saja.
```js
// nomor.js
import express from "express";
import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import { once } from "node:events";

const konteks = new AsyncLocalStorage();
const catat = (pesan) => console.log(`[${konteks.getStore()?.nomor ?? "-"}] ${pesan}`);

const app = express();
app.use((req, res, next) => {
  const kiriman = req.get("X-Request-Id") ?? "";
  const nomor = /^[\w-]{1,64}$/.test(kiriman) ? kiriman : randomUUID();
  res.set("X-Request-Id", nomor);
  konteks.run({ nomor }, next);
});

async function cariMenu() {
  await null;
  catat("mencari di database");
  return ["Kopi"];
}
app.get("/menu", async (req, res) => res.json(await cariMenu()));

const server = app.listen(3000);
await once(server, "listening");
const r = await fetch("http://localhost:3000/menu", { headers: { "X-Request-Id": "kasir-17" } });
console.log(r.headers.get("x-request-id"));
const lain = await fetch("http://localhost:3000/entah", { headers: { "X-Request-Id": "a\tb" } });
console.log(lain.headers.get("x-request-id").length);
server.close();
```
```bash
node nomor.js
```
```out
[kasir-17] mencari di database
kasir-17
36
```
`cariMenu` tidak menerima `req`, tetapi tetap tahu nomornya. Itu kerja `AsyncLocalStorage`.
: Nomor kiriman :: Diterima kalau bentuknya wajar, supaya jejaknya bersambung dari layanan lain.
: Pemeriksaan bentuk :: Tanpa ini, orang bisa menyisipkan baris palsu ke catatanmu.
Kirim nomornya kembali di header, dan tampilkan di halaman galat. Pengguna cukup menyebut nomor itu saat melapor.
> Pakai konteks untuk hal yang benar-benar menyeluruh, seperti nomor permintaan. Data biasa lebih jelas dikirim sebagai parameter.
?? ej-nomor-header | tulis | Nomor di setiap jawaban | 30
Beri setiap permintaan nomor baru dari `randomUUID()`. Simpan di `req.nomor` dan kirim di header `X-Request-Id`.
```start
import express from "express";
import { randomUUID } from "node:crypto";

const app = express();

// Tulis middlewarenya di sini

app.get("/", (req, res) => res.send(req.nomor));
app.listen(3000);
```
```solve
import express from "express";
import { randomUUID } from "node:crypto";

const app = express();

app.use((req, res, next) => {
  req.nomor = randomUUID();
  res.set("X-Request-Id", req.nomor);
  next();
});

app.get("/", (req, res) => res.send(req.nomor));
app.listen(3000);
```
= (async () => { const hasil = []; for (let i = 0; i < 2; i++) { const r = await fetch("http://localhost:3000/", { signal: AbortSignal.timeout(400) }); const isi = await r.text(); hasil.push([isi.length, isi === r.headers.get("x-request-id"), isi]); } return [hasil[0][0], hasil[0][1], hasil[0][2] !== hasil[1][2]]; })() ==> [36,true,true]
* `res.set` dipanggil sebelum `next()`.
## ej-pihak-ketiga | Memakai middleware orang lain | Memilih paket, dan yang sudah tidak perlu. | 6 | ex-daftar-mw,mw-morgan,mw-compression
```bash
npm install morgan compression
```
```js
// server.js
import compression from "compression";
import express from "express";
import morgan from "morgan";

const app = express();
app.use(morgan(":method :url :status :res[content-length] byte"));
app.use(compression());
app.get("/menu", (req, res) => res.json(Array.from({ length: 200 }, (_, id) => ({ id, nama: "Kopi susu" }))));
app.listen(3000);
```
```bash
curl -o /dev/null -w '%{size_download} byte\n' http://localhost:3000/menu
curl -o /dev/null -w '%{size_download} byte\n' -H 'Accept-Encoding: gzip' http://localhost:3000/menu
```
```out
5891 byte
505 byte
```
Ukurannya jauh berkurang. Kalau di depan sudah ada Nginx atau CDN yang memadatkan, biarkan mereka yang mengerjakannya.
### Yang tidak perlu dipasang lagi
: body-parser :: Sudah ada di dalam Express: `express.json()` dan `express.urlencoded()`.
: express-async-errors :: Express 5 menangkap galat async sendiri.
: nodemon dan dotenv :: Node.js punya `--watch` dan `--env-file`.
: uuid :: Node.js punya `crypto.randomUUID()`.
### Sebelum memasang paket
- Kapan rilis terakhirnya, dan adakah yang merawatnya?
- Berapa paket lain yang ikut terpasang? Lihat dengan `npm ls --all`.
- Apakah bisa ditulis sendiri dalam sepuluh baris?
Middleware berjalan dengan hak penuh di servermu. Pada September 2026, tim Express memperbaiki celah di `morgan`, `compression`, dan `multer` sekaligus. Jalankan `npm audit` secara berkala dan perbarui.
?? ej-pihak-ketiga-bersih | hapus | Paket yang berlebih | 25
Buang paket yang sudah tidak diperlukan, dan pakai pembaca JSON bawaan Express.
```start
import bodyParser from "body-parser";
import express from "express";

const app = express();
app.use(bodyParser.json());
app.post("/", (req, res) => res.json(req.body));
app.listen(3000);
```
```solve
import express from "express";

const app = express();
app.use(express.json());
app.post("/", (req, res) => res.json(req.body));
app.listen(3000);
```
!~ body-parser :: Paket lama dihapus
= fetch("http://localhost:3000/", { method: "POST", headers: { "Content-Type": "application/json" }, body: "[1]" }).then((r) => r.json()) ==> [1]
* `express.json()` menggantikan `bodyParser.json()`.
