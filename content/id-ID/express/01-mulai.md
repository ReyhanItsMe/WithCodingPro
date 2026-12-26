# Mulai
## ej-apa | Apa yang dikerjakan Express | Daftar fungsi yang dilewati setiap permintaan. | 7 | ex-hello,ex-pakai
Express adalah kerangka server untuk Node.js. Tugasnya satu: menerima permintaan, lalu mengantarnya melewati daftar fungsi sampai ada yang menjawab.
Kamu sudah mengenalnya sekilas di materi Node.js. Di sini kamu mempelajarinya sampai bisa membangun dan merawat API sungguhan.
```node
import express from "express";
import { once } from "node:events";

const app = express();

app.use((req, res, next) => {
  console.log("1. lewat:", req.method, req.url);
  next();
});
app.get("/menu", (req, res) => {
  console.log("2. menjawab");
  res.json(["Kopi", "Teh"]);
});

const server = app.listen(3000);
await once(server, "listening");
const r = await fetch("http://localhost:3000/menu");
console.log("3. diterima:", r.status, await r.text());
server.close();
```
: express() :: Membuat aplikasi, yaitu daftar fungsi yang masih kosong.
: app.use(fungsi) :: Menambah fungsi untuk semua permintaan.
: app.get(alamat, fungsi) :: Menambah fungsi untuk satu alamat dan metode.
: next() :: Serahkan ke fungsi berikutnya.
Baris dari `once` sampai `server.close()` hanya untuk mencoba di sini. Di proyekmu, server dibiarkan menyala.
### Aplikasinya juga sebuah fungsi
`app` bisa dipasang langsung ke server bawaan Node.js. Ini berguna saat server yang sama juga dipakai WebSocket.
```node
import express from "express";
import { createServer } from "node:http";

const app = express();
console.log(typeof app, app.length);
console.log(typeof createServer(app).listen);
```
### Yang tidak disediakan
Express sengaja kecil. Database, pemeriksaan data, dan login kamu pilih sendiri. Kebebasan itu enak, tetapi susunan proyek menjadi tanggung jawabmu.
> Materi ini memakai **Express 5**. Tutorial lama sering memakai versi 4. Perbedaannya dikumpulkan di bab Produksi.
?? ej-apa-urut | tulis | Dua fungsi, satu jawaban | 25
Buat aplikasi di port 3000. Sebuah `app.use` mengisi `req.kedai = "Kedai Sabrina"` lalu meneruskan. GET `/` menjawab teks dari `req.kedai`.
```solve
import express from "express";

const app = express();

app.use((req, res, next) => {
  req.kedai = "Kedai Sabrina";
  next();
});
app.get("/", (req, res) => res.send(req.kedai));

app.listen(3000);
```
= fetch("http://localhost:3000/", { signal: AbortSignal.timeout(400) }).then((r) => r.text()) ==> "Kedai Sabrina"
* Tulis `app.use` di atas `app.get`.
* Jangan lupa memanggil `next()`.
## ej-proyek | Menyiapkan proyek | Dari folder kosong sampai server menyala. | 8 | ex-pasang,api-app
```bash
mkdir kedai
cd kedai
npm init -y
npm pkg set type=module
npm pkg set scripts.dev="node --watch --env-file-if-exists=.env src/server.js"
npm pkg set scripts.start="node src/server.js"
npm install express
```
: type=module :: Supaya bisa memakai `import`.
: --watch :: Server dimulai ulang setiap file disimpan. Tidak perlu `nodemon`.
: --env-file-if-exists :: Membaca `.env` kalau ada.
Express 5 membutuhkan Node.js 18 ke atas. Beberapa paket pendampingnya butuh yang lebih baru, jadi pakai versi LTS.
### Pisahkan aplikasi dari server
Satu file membuat aplikasinya, satu file menyalakannya.
```js
// src/app.js
import express from "express";

export function buatApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json());

  app.get("/sehat", (req, res) => res.json({ siap: true }));
  return app;
}
```
```js
// src/server.js
import { buatApp } from "./app.js";

const port = Number(process.env.PORT ?? 3000);

buatApp().listen(port, (galat) => {
  if (galat) throw galat;
  console.log(`Siap di http://localhost:${port}`);
});
```
Tes nanti memakai `buatApp()` tanpa menyalakan server di port tetap. Setiap tes juga mendapat aplikasi yang masih bersih.
```bash
npm run dev
```
Buka terminal kedua, lalu coba:
```bash
curl -i http://localhost:3000/sehat
```
```out
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 13
ETag: W/"d-FNezxinKSPhwOEHwC2eOIs71x8w"

{"siap":true}
```
### Kenapa galat diperiksa di listen
Di Express 5, port yang sudah terpakai dilaporkan lewat parameter fungsi itu. Kalau parameternya diabaikan, program menulis "Siap" padahal tidak menyala.
! Error: listen EADDRINUSE: address already in use :::3000 | Port 3000 sedang dipakai program lain. | Server lama masih berjalan di terminal lain. | Hentikan dengan Ctrl+C, atau jalankan dengan `PORT=3001`.
! Cannot use import statement outside a module | File dibaca sebagai CommonJS. | `type` di `package.json` belum `module`. | Jalankan `npm pkg set type=module`.
?? ej-proyek-pabrik | ganti | Fungsi pembuat aplikasi | 25
Aplikasinya dibuat satu kali untuk semua. Ubah menjadi fungsi `buatApp()` yang selalu membuat aplikasi baru, dengan hitungan mulai dari 0.
```start
import express from "express";

const app = express();
let jumlah = 0;
app.get("/hitung", (req, res) => res.json(++jumlah));
```
```solve
import express from "express";

function buatApp() {
  const app = express();
  let jumlah = 0;
  app.get("/hitung", (req, res) => res.json(++jumlah));
  return app;
}
```
= buatApp() !== buatApp() ==> true :: Setiap panggilan membuat aplikasi baru
= (async () => { const hasil = []; for (const port of [4001, 4002]) { buatApp().listen(port); const r = await fetch(`http://localhost:${port}/hitung`); hasil.push(await r.json()); } return hasil; })() ==> [1,1] :: Hitungannya tidak terbagi
* Pindahkan `app` dan `jumlah` ke dalam fungsi, lalu `return app`.
## ej-coba | Mencoba API | curl, file .http, dan alat bergambar. | 6 | cu-doc,ex-debug
Browser hanya mudah dipakai untuk GET. Untuk metode lain, kamu butuh alat.
```js
// server.js
import express from "express";

const app = express();
const menu = [{ id: 1, nama: "Kopi", harga: 18000 }];
app.use(express.json());

app.get("/api/menu", (req, res) => res.json(menu));
app.post("/api/menu", (req, res) => {
  const baru = { id: menu.length + 1, ...req.body };
  menu.push(baru);
  res.status(201).location(`/api/menu/${baru.id}`).json(baru);
});
app.listen(3000);
```
```bash
curl -i -X POST http://localhost:3000/api/menu \
  -H 'Content-Type: application/json' \
  -d '{"nama":"Teh","harga":10000}'
```
```out
HTTP/1.1 201 Created
X-Powered-By: Express
Location: /api/menu/2
Content-Type: application/json; charset=utf-8
Content-Length: 35
ETag: W/"23-UFDzuGIYi3v4ponSNJ54JXtekk8"

{"id":2,"nama":"Teh","harga":10000}
```
: -i :: Tampilkan juga status dan header.
: -X POST :: Metodenya.
: -H :: Tambah header.
: -d :: Isi kiriman.
Kalau `curl` diberi `--json '{…}'`, header dan metodenya terisi sendiri.
### Simpan permintaanmu di proyek
Ekstensi **REST Client** di VS Code membaca file `.http`. Klik "Send Request" di atasnya. File ini ikut masuk Git, jadi satu tim memakai permintaan yang sama.
```text
### Daftar menu
GET http://localhost:3000/api/menu

### Tambah menu
POST http://localhost:3000/api/menu
Content-Type: application/json

{ "nama": "Teh", "harga": 10000 }
```
Kalau lebih suka alat bergambar, coba **Bruno** atau **Postman**.
### Melihat isi kepala Express
Kalau sebuah rute tidak terpanggil, nyalakan catatan dalamnya:
```bash
DEBUG=router:* node server.js
```
Setiap pencocokan alamat akan ditulis di terminal.
! curl: (7) Failed to connect to localhost port 3000 | Tidak ada server di port itu. | Server belum menyala atau berhenti karena galat. | Lihat terminal servernya dulu.
?? ej-coba-buat | tulis | Jawaban untuk data baru | 30
Lengkapi POST `/api/pesanan`: simpan isi kiriman dengan `id` mulai dari 1, jawab status 201, header `Location` berisi `/api/pesanan/<id>`, dan datanya sebagai JSON.
```start
import express from "express";

const app = express();
const pesanan = [];
app.use(express.json());

// Tulis rutenya di sini

app.listen(3000);
```
```solve
import express from "express";

const app = express();
const pesanan = [];
app.use(express.json());

app.post("/api/pesanan", (req, res) => {
  const baru = { id: pesanan.length + 1, ...req.body };
  pesanan.push(baru);
  res.status(201).location(`/api/pesanan/${baru.id}`).json(baru);
});

app.listen(3000);
```
= fetch("http://localhost:3000/api/pesanan", { method: "POST", headers: { "Content-Type": "application/json" }, body: '{"menu":"Kopi"}' }).then(async (r) => [r.status, r.headers.get("location"), await r.json()]) ==> [201,"/api/pesanan/1",{"id":1,"menu":"Kopi"}]
* `res.status(201).location(...).json(...)` bisa disambung.
## ej-pengaturan | Pengaturan aplikasi | app.set, app.enable, dan nilai bersama. | 6 | api-app,ex-kinerja
Sifat Express diatur dengan `app.set`. Beberapa di antaranya mengubah cara rute bekerja, jadi tulis paling atas, sebelum rute.
```node
import express from "express";

const app = express();
for (const nama of ["x-powered-by", "etag", "query parser", "trust proxy", "case sensitive routing", "json spaces"])
  console.log(nama, "=", app.get(nama));

app.disable("x-powered-by");
app.set("json spaces", 2);
app.locals.namaKedai = "Kedai Sabrina";
console.log(app.enabled("x-powered-by"), app.get("json spaces"), app.locals.namaKedai);
```
: x-powered-by :: Header yang mengumumkan server ini memakai Express. Matikan saja.
: json spaces :: JSON ditulis rapi. Berguna saat belajar, boros saat produksi.
: query parser :: Cara membaca bagian setelah `?`. Dibahas di bab Rute.
: trust proxy :: Wajib diatur kalau ada Nginx atau CDN di depan. Dibahas di bab Keamanan.
: app.locals :: Tempat nilai yang dipakai semua halaman template.
### NODE_ENV
Nilai `env` berasal dari `NODE_ENV`. Kalau `production`, Express menyimpan template di memori dan tidak mengirim jejak galat ke pengunjung. Isi variabel ini di server, bukan di dalam kode.
> `app.get("nama")` dengan satu parameter membaca pengaturan. Dengan dua parameter atau lebih, ia membuat rute. Namanya sama, tugasnya berbeda.
?? ej-pengaturan-aman | isi | Pengaturan awal | 20
Matikan header `X-Powered-By`, dan simpan nama kedai di `app.locals.nama`.
```start
import express from "express";

const app = express();
app.___("x-powered-by");
app.___.nama = "Kedai Sabrina";
app.get("/", (req, res) => res.send(req.app.locals.nama));
app.listen(3000);
```
```solve
import express from "express";

const app = express();
app.disable("x-powered-by");
app.locals.nama = "Kedai Sabrina";
app.get("/", (req, res) => res.send(req.app.locals.nama));
app.listen(3000);
```
= fetch("http://localhost:3000/").then(async (r) => [r.headers.has("x-powered-by"), await r.text()]) ==> [false,"Kedai Sabrina"]
* Lawan dari `app.enable` adalah `app.disable`.
