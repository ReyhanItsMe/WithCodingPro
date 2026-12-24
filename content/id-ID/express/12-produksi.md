# Produksi
## ej-log | Catatan yang bisa dicari | pino-http, nomor permintaan, dan data rahasia. | 7 | pino-http,nd-konteks
`console.log` cukup saat belajar. Di server, catatan perlu berbentuk data supaya bisa disaring.
```bash
npm install pino pino-http
```
```js
// server.js
import express from "express";
import { randomUUID } from "node:crypto";
import { pinoHttp } from "pino-http";

const app = express();
app.use(pinoHttp({
  genReqId: (req, res) => {
    const nomor = randomUUID().slice(0, 8);
    res.setHeader("X-Request-Id", nomor);
    return nomor;
  },
  redact: ["req.headers.authorization", "req.headers.cookie"],
  customLogLevel: (req, res, galat) => (galat || res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info"),
  serializers: { req: (r) => ({ id: r.id, method: r.method, url: r.url, headers: { authorization: r.headers.authorization } }), res: (r) => ({ status: r.statusCode }) },
  autoLogging: { ignore: (req) => req.url === "/sehat" },
}));

app.get("/sehat", (req, res) => res.send("ok"));
app.get("/menu/:id", (req, res) => {
  req.log.info({ menuId: req.params.id }, "mencari menu");
  res.sendStatus(404);
});
app.listen(3000);
```
```bash
cat log.txt
```
```out
{"level":30,"time":1798136816457,"pid":28884,"hostname":"kedai","req":{"id":"a8d0c33f","method":"GET","url":"/menu/9","headers":{"authorization":"[Redacted]"}},"menuId":"9","msg":"mencari menu"}
{"level":40,"time":1798136816459,"pid":28884,"hostname":"kedai","req":{"id":"a8d0c33f","method":"GET","url":"/menu/9","headers":{"authorization":"[Redacted]"}},"res":{"status":404},"responseTime":3,"msg":"request completed"}
```
: req.log :: Pencatat yang sudah membawa nomor permintaan ini.
: redact :: Mengganti isi rahasia dengan `[Redacted]`.
: autoLogging.ignore :: Pemeriksaan kesehatan tidak perlu memenuhi catatan.
: level :: 30 info, 40 peringatan, 50 galat.
Saat mengembangkan, `node server.js | npx pino-pretty` menampilkannya lebih enak dibaca.
### Yang tidak boleh dicatat
Sandi, token, isi kartu, dan seluruh `req.body`. Catatan sering dikirim ke layanan lain dan dibaca banyak orang.
Tulis ke layar saja, bukan ke file. Docker, systemd, atau penyedia hosting yang menyimpannya.
?? ej-log-rahasia | tulis | Catatan yang aman | 25
Pasang `pinoHttp` yang menyembunyikan header `authorization` dan `cookie`.
```start
import express from "express";
import { pinoHttp } from "pino-http";

const app = express();

// Pasang pinoHttp di sini
```
```solve
import express from "express";
import { pinoHttp } from "pino-http";

const app = express();

app.use(pinoHttp({ redact: ["req.headers.authorization", "req.headers.cookie"] }));
```
~ app.use(pinoHttp( :: Dipasang sebagai middleware
~ redact: [ :: Memakai redact
~ "req.headers.authorization" :: Header login disembunyikan
~ "req.headers.cookie" :: Cookie disembunyikan
* `redact` berisi array alamat isian.
## ej-kinerja | Membuatnya cepat | Yang berpengaruh, dan yang tidak. | 7 | ex-kinerja,mw-compression
Urutan yang biasanya paling berpengaruh:
1. **Database**: indeks, dan tidak mengambil data di dalam perulangan.
2. **Bersamaan**: pekerjaan yang tidak saling menunggu dijalankan bersama.
3. **Cache** untuk hasil yang sering diminta.
4. Beberapa proses untuk memakai semua inti prosesor.
```node
import express from "express";
import { once } from "node:events";
import { setTimeout as tunggu } from "node:timers/promises";

const app = express();
const ambil = async (nama) => { await tunggu(100); return nama; };
app.get("/berurutan", async (req, res) => {
  const menu = await ambil("menu");
  const promo = await ambil("promo");
  const ulasan = await ambil("ulasan");
  res.json([menu, promo, ulasan]);
});
app.get("/bersamaan", async (req, res) => res.json(await Promise.all(["menu", "promo", "ulasan"].map(ambil))));

const server = app.listen(3000);
await once(server, "listening");
const lama = {};
for (const alamat of ["berurutan", "bersamaan"]) {
  const mulai = performance.now();
  await (await fetch(`http://localhost:3000/${alamat}`)).text();
  lama[alamat] = performance.now() - mulai;
}
console.log("bersamaan lebih cepat:", lama.bersamaan < lama.berurutan * 0.7);
server.close();
```
### Jangan menahan jalur utama
Node.js mengerjakan satu hal dalam satu waktu. `readFileSync`, `scryptSync`, atau perulangan sejuta kali membuat **semua** pengunjung menunggu. Pakai versi async, atau pindahkan ke worker.
### NODE_ENV=production
Template disimpan di memori, dan halaman galat menjadi lebih ringkas. Untuk API berisi JSON saja, pengaruhnya kecil, tetapi tetap pasang.
### Ukur dulu
```bash
npx autocannon -c 50 -d 10 http://localhost:3000/api/menu
```
: -c 50 :: 50 koneksi bersamaan.
: -d 10 :: Selama 10 detik.
Lihat angka persentil 99, bukan rata-ratanya. Kalau 1 dari 100 permintaan butuh 3 detik, rata-ratanya bisa tetap terlihat bagus. Jalankan ke salinan server, bukan ke situs yang sedang dipakai orang.
?? ej-kinerja-bersamaan | ganti | Ambil bersamaan | 25
Ketiga data tidak saling bergantung. Ambil bersamaan dengan `Promise.all`.
```start
import express from "express";

const jeda = (x) => new Promise((r) => setTimeout(() => r(x), 100));
const app = express();
app.get("/beranda", async (req, res) => {
  const menu = await jeda("menu");
  const promo = await jeda("promo");
  const ulasan = await jeda("ulasan");
  res.json({ menu, promo, ulasan });
});
app.listen(3000);
```
```solve
import express from "express";

const jeda = (x) => new Promise((r) => setTimeout(() => r(x), 100));
const app = express();
app.get("/beranda", async (req, res) => {
  const [menu, promo, ulasan] = await Promise.all([jeda("menu"), jeda("promo"), jeda("ulasan")]);
  res.json({ menu, promo, ulasan });
});
app.listen(3000);
```
= fetch("http://localhost:3000/beranda").then((r) => r.json()) ==> {"menu":"menu","promo":"promo","ulasan":"ulasan"}
~ await Promise.all([ :: Ketiganya berjalan bersamaan
* `const [a, b, c] = await Promise.all([...])`.
## ej-waktu | Batas waktu | Permintaan yang tidak boleh menggantung. | 7 | nd-http,ex-tutup
Layanan lain bisa lambat. Tanpa batas waktu, permintaan menumpuk dan servermu ikut berhenti.
```node
import express from "express";
import { once } from "node:events";

const app = express();
function batasWaktu(ms) {
  return (req, res, next) => {
    const pengendali = new AbortController();
    const jam = setTimeout(() => {
      pengendali.abort();
      if (!res.headersSent) res.status(503).json({ galat: "Terlalu lama, coba lagi" });
    }, ms);
    res.on("close", () => { clearTimeout(jam); pengendali.abort(); });
    req.batal = pengendali.signal;
    next();
  };
}
const layananLambat = (ms, batal) => new Promise((selesai, gagal) => {
  const jam = setTimeout(() => selesai("ongkir 9000"), ms);
  batal.addEventListener("abort", () => { clearTimeout(jam); gagal(new Error("dibatalkan")); });
});

app.use(batasWaktu(100));
app.get("/ongkir/:ms", async (req, res) => {
  const hasil = await layananLambat(Number(req.params.ms), req.batal);
  res.json(hasil);
});
app.use((err, req, res, next) => { if (!res.headersSent) res.status(500).json({ galat: "Ada masalah" }); });

const server = app.listen(3000);
await once(server, "listening");
for (const ms of [10, 400]) {
  const r = await fetch(`http://localhost:3000/ongkir/${ms}`);
  console.log(r.status, await r.text());
}
server.close();
```
: req.batal :: Teruskan ke `fetch(alamat, { signal: req.batal })` supaya pekerjaannya ikut berhenti.
: close :: Pengunjung pergi. Tidak ada gunanya melanjutkan.
Menjawab 503 saja tidak menghentikan pekerjaan di belakangnya. Karena itu ada `AbortController`.
### Batas milik server
```js
const server = app.listen(3000);
server.requestTimeout = 30_000;
server.headersTimeout = 15_000;
server.keepAliveTimeout = 65_000;
```
: requestTimeout :: Waktu paling lama untuk menerima seluruh permintaan. Menahan orang yang mengirim sangat pelan dengan sengaja.
: keepAliveTimeout :: Buat **lebih lama** dari proxy di depannya. Kalau lebih pendek, proxy sesekali mendapat koneksi yang baru saja ditutup dan pengunjung melihat 502.
?? ej-waktu-fetch | perbaiki | Panggilan tanpa batas | 30
Tambahkan batas 200 ms dengan `AbortSignal.timeout`. Kalau gagal, jawab status 504.
```start
import express from "express";

const app = express();
const panggil = (sinyal) => new Promise((selesai, gagal) => {
  setTimeout(() => selesai(9000), 900);
  sinyal?.addEventListener("abort", () => gagal(new Error("habis waktu")));
});

app.get("/ongkir", async (req, res) => {
  res.json(await panggil());
});
app.listen(3000);
```
```solve
import express from "express";

const app = express();
const panggil = (sinyal) => new Promise((selesai, gagal) => {
  setTimeout(() => selesai(9000), 900);
  sinyal?.addEventListener("abort", () => gagal(new Error("habis waktu")));
});

app.get("/ongkir", async (req, res) => {
  try {
    res.json(await panggil(AbortSignal.timeout(200)));
  } catch {
    res.sendStatus(504);
  }
});
app.listen(3000);
```
= fetch("http://localhost:3000/ongkir", { signal: AbortSignal.timeout(600) }).then((r) => r.status) ==> 504
* Berikan sinyalnya sebagai parameter `panggil`.
## ej-tutup | Berhenti dengan rapi | SIGTERM, pemeriksaan kesehatan, dan sisa pekerjaan. | 7 | ex-tutup,nd-http
Setiap rilis menghentikan server lama. Kalau langsung mati, pesanan yang sedang diproses ikut putus.
```js
// server.js
import express from "express";
import { setTimeout as tunggu } from "node:timers/promises";

const app = express();
let berhenti = false;
app.get("/siap", (req, res) => res.sendStatus(berhenti ? 503 : 200));
app.get("/bayar", async (req, res) => {
  await tunggu(1000);
  res.send("lunas");
});

const server = app.listen(3000);
async function tutup(sinyal) {
  if (berhenti) return;
  berhenti = true;
  console.log(sinyal, "diterima, menyelesaikan yang tersisa");
  setTimeout(() => process.exit(1), 10_000).unref();
  await new Promise((selesai) => server.close(selesai));
  // await kolam.end();
  console.log("semua selesai");
}
process.on("SIGTERM", tutup);
process.on("SIGINT", tutup);
```
```bash
curl http://localhost:3000/bayar > hasil.txt &
sleep 0.3
kill -TERM $PID
sleep 1.2
cat hasil.txt; echo
cat log.txt
```
```out
lunas
SIGTERM diterima, menyelesaikan yang tersisa
semua selesai
```
Pembayaran yang sedang berjalan tetap selesai, walaupun server sudah diminta berhenti.
: SIGTERM :: Permintaan berhenti dari Docker, systemd, dan penyedia hosting.
: server.close :: Berhenti menerima yang baru, menunggu yang lama, dan menutup koneksi yang menganggur.
: unref :: Pengatur waktu cadangan ini tidak menahan program tetap hidup.
Koneksi SSE dan WebSocket tidak selesai sendiri. Tutup dari sisi server, atau panggil `server.closeAllConnections()` setelah beberapa detik.
### Dua pemeriksaan kesehatan
: /hidup :: Apakah prosesnya masih menjawab? Jangan memeriksa database di sini, supaya server tidak dimulai ulang hanya karena database lambat.
: /siap :: Bolehkah menerima pengunjung? Boleh memeriksa database. Menjawab 503 saat sedang berhenti.
Di Docker, jalankan `node server.js` langsung. Kalau lewat `npm start`, sinyalnya sering tidak sampai.
?? ej-tutup-siap | tulis | Pemeriksaan siap | 25
GET `/siap` menjawab 200 selama `berhenti` bernilai `false`, dan 503 setelah `mulaiBerhenti()` dipanggil.
```start
import express from "express";

const app = express();
let berhenti = false;

// Tulis mulaiBerhenti dan rutenya di sini

app.listen(3000);
```
```solve
import express from "express";

const app = express();
let berhenti = false;

function mulaiBerhenti() {
  berhenti = true;
}
app.get("/siap", (req, res) => res.sendStatus(berhenti ? 503 : 200));

app.listen(3000);
```
= (async () => { const a = await fetch("http://localhost:3000/siap"); mulaiBerhenti(); const b = await fetch("http://localhost:3000/siap"); return [a.status, b.status]; })() ==> [200,503]
* `res.sendStatus(berhenti ? 503 : 200)`.
## ej-socket | Kabar dua arah | Socket.IO di server yang sama. | 7 | socketio
SSE cukup kalau hanya server yang mengirim. Untuk obrolan atau layar dapur yang saling berbalas, pakai WebSocket. **Socket.IO** menambahkan sambung ulang otomatis dan ruangan.
```bash
npm install socket.io
```
```js
// server.js
import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";

const app = express();
const server = createServer(app);
const io = new Server(server);
app.use(express.json());

io.use((soket, next) => {
  if (soket.handshake.auth.kunci !== "dapur-1") return next(new Error("Tidak diizinkan"));
  next();
});
io.on("connection", (soket) => {
  soket.join("dapur");
  soket.on("selesai", (id, balas) => {
    io.to("dapur").emit("pesanan:selesai", id);
    balas({ diterima: true });
  });
});

app.post("/api/pesanan", (req, res) => {
  io.to("dapur").emit("pesanan:baru", req.body);
  res.sendStatus(201);
});
server.listen(3000);
```
```js
// layar.js
import { io } from "socket.io-client";

const soket = io("http://localhost:3000", { auth: { kunci: "dapur-1" } });
soket.on("connect", async () => {
  console.log("tersambung");
  await fetch("http://localhost:3000/api/pesanan", { method: "POST", headers: { "Content-Type": "application/json" }, body: '{"id":12,"menu":"Kopi"}' });
});
soket.on("pesanan:baru", async (p) => {
  console.log("pesanan baru:", p);
  console.log("balasan:", await soket.emitWithAck("selesai", p.id));
});
soket.on("pesanan:selesai", (id) => {
  console.log("selesai:", id);
  setTimeout(() => soket.close(), 100);
});
```
```bash
node layar.js
```
```out
tersambung
pesanan baru: { id: 12, menu: 'Kopi' }
selesai: 12
balasan: { diterima: true }
```
: createServer(app) :: Express dan Socket.IO berbagi satu server. Karena itu yang dipanggil `server.listen`, bukan `app.listen`.
: io.use :: Pemeriksaan saat menyambung. Wajib, karena middleware Express tidak berlaku untuk soket.
: join dan to :: Mengirim ke satu ruangan saja.
: emitWithAck :: Menunggu balasan.
Periksa data dari soket sama seperti `req.body`. Klien Socket.IO tidak bisa tersambung ke server WebSocket biasa, dan sebaliknya.
### Lebih dari satu server
Pesan dari server A tidak sampai ke layar yang tersambung di server B. Pasang adaptor Redis, dan atur penyeimbang beban supaya satu pengunjung tetap di server yang sama.
! 404 di /socket.io/ | Socket.IO tidak ikut menyala. | Yang dipanggil `app.listen`, jadi server buatanmu tidak dipakai. | Ganti dengan `server.listen(3000)`.
?? ej-socket-listen | perbaiki | Soket yang tidak menyambung | 25
Layar dapur selalu mendapat 404. Perbaiki baris terakhirnya.
```start
import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";

const app = express();
const server = createServer(app);
const io = new Server(server);

app.listen(3000);
```
```solve
import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";

const app = express();
const server = createServer(app);
const io = new Server(server);

server.listen(3000);
```
~ server.listen(3000) :: Server yang memuat Socket.IO dinyalakan
!~ app.listen( :: Tidak membuat server kedua
* Socket.IO menempel di `server`, bukan di `app`.
## ej-rilis | Menaruh di server | Docker, Nginx, dan daftar periksa. | 7 | docker,ex-aman
```dockerfile
FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]
```
: npm ci :: Memasang persis menurut `package-lock.json`.
: USER node :: Tidak berjalan sebagai root.
: CMD tanpa npm :: Supaya `SIGTERM` sampai ke programmu.
Tambahkan `.dockerignore` berisi `node_modules`, `.env`, dan `.git`.
### Nginx di depan
```nginx
server {
  listen 443 ssl;
  server_name kedai.id;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
  }
}
```
Dua baris terakhir untuk WebSocket. Di Express, pasang `app.set("trust proxy", 1)`.
### Tanpa mengurus server
Railway, Render, dan Fly.io menjalankan proyek Express dari repo GitHub. Mereka menentukan port lewat `process.env.PORT`, jadi jangan menulis 3000 sebagai harga mati.
Cloudflare Workers dan Vercel juga bisa menjalankan Express, dengan batasan: programnya tidak selalu hidup, jadi data di memori dan pekerjaan berkala tidak bisa diandalkan.
### Daftar periksa rilis
- `NODE_ENV=production`, dan semua rahasia ada di pengaturan server.
- `/siap` dan `/hidup` menjawab, dan `SIGTERM` ditangani.
- `trust proxy` sesuai jumlah proxy.
- Migrasi database dijalankan sebelum versi baru menerima pengunjung.
- Cadangan database pernah dicoba dipulihkan.
- Ada yang memberi tahu kalau jawaban 500 meningkat.
?? ej-rilis-docker | perbaiki | Dockerfile yang berisiko | 30 | dockerfile
Perbaiki dua hal: pasang paket persis menurut file kuncinya tanpa paket pengembangan, dan jalankan sebagai pengguna `node` langsung tanpa npm.
```start
FROM node:24-slim
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY src ./src
CMD npm start
```
```solve
FROM node:24-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
USER node
CMD ["node", "src/server.js"]
```
~ RUN npm ci --omit=dev :: Pemasangan yang pasti
~ USER node :: Bukan root
~ CMD ["node", "src/server.js"] :: Dijalankan langsung
* `CMD` memakai bentuk array.
## ej-pindah | Dari Express 4 ke 5 | Yang berubah, dan cara memindahkannya. | 7 | ex-pindah5,ex-dukung
Banyak proyek lama dan jawaban di internet masih memakai Express 4. Versi itu masih mendapat perbaikan, tetapi proyek baru sebaiknya langsung memakai 5.
### Tanda kode Express 4
: app.get("*", …) :: Bintang sekarang harus diberi nama: `/{*sisa}`.
: "/menu/:id?" :: Bagian opsional sekarang `/menu{/:id}`.
: "/menu/:id(\\d+)" :: Regex di alamat tidak ada lagi. Periksa di middleware.
: res.json(data, 201) :: Sekarang `res.status(201).json(data)`.
: res.send(404) :: Sekarang `res.sendStatus(404)`.
: res.redirect("back") :: Sekarang `res.redirect(req.get("Referrer") || "/")`.
: req.param("id") :: Sekarang `req.params.id`, `req.body.id`, atau `req.query.id`.
: app.del(…) :: Sekarang `app.delete(…)`.
: require("body-parser") :: Sudah ada di dalam Express.
### Perubahan yang diam-diam
Yang ini tidak menghasilkan galat saat dimulai, jadi lebih berbahaya:
- `res.send(404)` mengirim tulisan "404" dengan status **200**. Begitu juga `res.json(data, 201)`: angkanya diabaikan.
- `res.redirect("back")` mengalihkan ke alamat bernama `back`.
- `req.body` bernilai `undefined` kalau tidak dibaca. Dulu `{}`.
- `?a[b]=1` tidak lagi menjadi objek.
- `express.urlencoded()` memakai `extended: false`.
- Isi `*sisa` berupa array, bukan teks.
- File yang diawali titik tidak dikirim oleh `express.static`.
- Galat port terpakai masuk ke parameter `app.listen`.
### Langkah memindahkan
```bash
npx codemod@latest @expressjs/v5-migration-recipe
npm install express@5
npm install --save-dev @types/express@5
npm test
```
1. Pastikan tesnya lulus di versi 4 dulu.
2. Jalankan pengubah otomatis, lalu baca semua perubahannya di Git.
3. Pasang versi 5 dan jalankan tes lagi.
4. Hapus `express-async-errors` dan pembungkus `asyncHandler`.
5. Cari `req.body.` dan `req.query` yang bergantung pada perilaku lama.
?? ej-pindah-lima | ganti | Pindahkan ke Express 5 | 40
Ubah semua bentuk lama supaya berjalan di Express 5 dengan perilaku yang sama.
```start
import express from "express";

const app = express();
app.get("/menu/:id?", (req, res) => {
  if (req.params.id === "0") return res.send(404);
  res.json({ id: req.params.id ?? null }, 200);
});
app.del("/menu/:id", (req, res) => res.sendStatus(204));
app.get("*", (req, res) => res.status(404).send("tidak ada"));
app.listen(3000);
```
```solve
import express from "express";

const app = express();
app.get("/menu{/:id}", (req, res) => {
  if (req.params.id === "0") return res.sendStatus(404);
  res.json({ id: req.params.id ?? null });
});
app.delete("/menu/:id", (req, res) => res.sendStatus(204));
app.get("/{*sisa}", (req, res) => res.status(404).send("tidak ada"));
app.listen(3000);
```
= Promise.all(["/menu", "/menu/3", "/menu/0", "/x/y"].map((x) => fetch(`http://localhost:3000${x}`).then(async (r) => [r.status, await r.text()]))) ==> [[200,"{\"id\":null}"],[200,"{\"id\":\"3\"}"],[404,"Not Found"],[404,"tidak ada"]]
= fetch("http://localhost:3000/menu/3", { method: "DELETE" }).then((r) => r.status) ==> 204
* Ada empat bentuk lama: opsional, `send(404)`, `del`, dan bintang.
