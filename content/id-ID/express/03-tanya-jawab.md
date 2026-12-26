# Permintaan dan jawaban
## ej-req | Membaca permintaan | Header, alamat asal, dan jenis isi. | 7 | api-req
```node
import express from "express";
import { once } from "node:events";

const app = express();
app.post("/api/pesan", (req, res) => {
  res.json({
    metode: req.method,
    alamat: req.path,
    host: req.host,
    kunci: req.get("x-kunci"),
    isinyaJson: Boolean(req.is("json")),
    bahasa: req.acceptsLanguages("id", "en"),
  });
});

const server = app.listen(3000);
await once(server, "listening");
const r = await fetch("http://localhost:3000/api/pesan?a=1", {
  method: "POST",
  headers: { "Content-Type": "application/json", "X-Kunci": "abc", "Accept-Language": "id-ID,id;q=0.9" },
  body: "{}",
});
console.log(await r.json());
server.close();
```
: req.get(nama) :: Isi header. Huruf besar kecil tidak berpengaruh.
: req.path :: Alamat tanpa query.
: req.originalUrl :: Alamat lengkap, tidak dipotong router.
: req.host :: Nama host beserta port-nya. `req.hostname` tanpa port.
: req.is(jenis) :: Apakah isi kirimannya berjenis itu?
: req.ip :: Alamat pengirim. Di belakang Nginx, baca dulu bab Keamanan.
: req.protocol :: `http` atau `https`.
### Header bisa dipalsukan
Pengirim bebas mengisi `User-Agent`, `Referer`, `X-Forwarded-For`, bahkan `Host`. Jangan memakainya untuk memutuskan hak akses.
```banding js
const tautan = `https://${req.host}/atur-ulang?token=${token}`;
---
const tautan = `${process.env.ALAMAT_SITUS}/atur-ulang?token=${token}`;
---
Kalau `Host` dipalsukan, tautan di email akan mengarah ke situs penyerang. Ambil alamat situsmu dari pengaturan.
```
?? ej-req-kunci | tulis | Hanya menerima JSON | 30
Tulis middleware `wajibJson`. Kalau jenis isi kirimannya bukan JSON, jawab status 415. Kalau benar, lanjutkan.
```start
import express from "express";

// Tulis wajibJson di sini

const app = express();
app.post("/data", wajibJson, express.json(), (req, res) => res.json(req.body));
app.listen(3000);
```
```solve
import express from "express";

function wajibJson(req, res, next) {
  if (!req.is("json")) return res.sendStatus(415);
  next();
}

const app = express();
app.post("/data", wajibJson, express.json(), (req, res) => res.json(req.body));
app.listen(3000);
```
= fetch("http://localhost:3000/data", { method: "POST", headers: { "Content-Type": "text/plain" }, body: "halo" }).then((r) => r.status) ==> 415
= fetch("http://localhost:3000/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: '{"a":1}' }).then((r) => r.json()) ==> {"a":1}
* `req.is("json")` bernilai `false` kalau jenisnya lain.
## ej-isi | Membaca isi kiriman | JSON, formulir, teks, dan data mentah. | 8 | api-express,mw-body
`req.body` kosong sampai ada yang membacanya. Express membawa empat pembaca.
: express.json() :: Untuk `application/json`.
: express.urlencoded() :: Untuk formulir HTML biasa.
: express.text() :: Untuk `text/plain`.
: express.raw() :: Byte mentah. Dipakai untuk memeriksa tanda tangan webhook.
File unggahan (`multipart/form-data`) tidak dibaca oleh keempatnya. Itu tugas Multer.
```node
import express from "express";
import { once } from "node:events";

const app = express();
app.use(express.json({ limit: "1kb" }));
app.use(express.urlencoded());
app.post("/", (req, res) => res.json(req.body ?? "tidak terbaca"));
app.use((err, req, res, next) => res.status(err.status).json({ jenis: err.type }));

const server = app.listen(3000);
await once(server, "listening");
const kirim = async (jenis, body) => {
  const r = await fetch("http://localhost:3000/", { method: "POST", headers: { "Content-Type": jenis }, body });
  console.log(r.status, await r.text());
};
await kirim("application/json", '{"nama":"Kopi"}');
await kirim("application/x-www-form-urlencoded", "nama=Es+Teh&harga=5000");
await kirim("text/plain", "halo");
await kirim("application/json", '{"nama":');
await kirim("application/json", JSON.stringify({ x: "a".repeat(2000) }));
server.close();
```
Isi formulir selalu teks, jadi `harga` di atas adalah `"5000"`. Dari JSON, angkanya tetap angka.
: limit :: Ukuran terbesar. Bawaannya 100 KB. Perkecil kalau datanya memang kecil.
: entity.parse.failed :: JSON-nya rusak. Statusnya 400.
: entity.too.large :: Terlalu besar. Statusnya 413.
### Pasang seperlunya
Pembaca bisa dipasang untuk satu rute saja, dengan batasnya sendiri.
```js
app.post("/api/webhook", express.raw({ type: "application/json", limit: "200kb" }), terimaWebhook);
app.use(express.json({ limit: "20kb" }));
```
Webhook ditulis **di atas** `express.json()`. Kalau sudah dibaca sebagai JSON, byte aslinya hilang dan tanda tangannya tidak bisa diperiksa.
! PayloadTooLargeError: request entity too large | Isinya melewati `limit`. | Data besar atau gambar dikirim sebagai JSON. | Naikkan batas untuk rute itu saja, atau kirim filenya lewat unggahan.
! SyntaxError: Expected property name or '}' in JSON at position 1 | Isinya bukan JSON yang sah. | Biasanya kutip tunggal atau koma berlebih. | Kirim hasil `JSON.stringify`, dan jawab 400 di penangan galat.
?? ej-isi-formulir | tulis | Terima formulir | 25
Lengkapi supaya formulir HTML bisa diterima, dan POST `/pesan` menjawab JSON `{ "menu": teks, "jumlah": angka }`.
```start
import express from "express";

const app = express();

// Pasang pembaca formulir dan tulis rutenya

app.listen(3000);
```
```solve
import express from "express";

const app = express();
app.use(express.urlencoded());

app.post("/pesan", (req, res) => {
  res.json({ menu: req.body.menu, jumlah: Number(req.body.jumlah) });
});

app.listen(3000);
```
= fetch("http://localhost:3000/pesan", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "menu=Es+Kopi&jumlah=2" }).then((r) => r.json()) ==> {"menu":"Es Kopi","jumlah":2}
* Isi formulir selalu teks. Ubah `jumlah` dengan `Number`.
## ej-jawab | Mengirim jawaban | send, json, dan yang ikut terkirim. | 7 | api-res
```node
import express from "express";
import { once } from "node:events";

const app = express();
app.get("/teks", (req, res) => res.send("halo"));
app.get("/objek", (req, res) => res.send({ a: 1 }));
app.get("/byte", (req, res) => res.send(Buffer.from("halo")));
app.get("/csv", (req, res) => res.type("csv").send("nama,harga\nKopi,18000"));
app.get("/angka", (req, res) => res.json(7));

const server = app.listen(3000);
await once(server, "listening");
for (const alamat of ["/teks", "/objek", "/byte", "/csv", "/angka"]) {
  const r = await fetch(`http://localhost:3000${alamat}`);
  console.log(alamat, r.headers.get("content-type"));
}
server.close();
```
: res.send(isi) :: Menebak jenisnya. Teks dianggap **HTML**.
: res.json(data) :: Selalu JSON. Pakai ini untuk API.
: res.type("csv") :: Mengisi `Content-Type` dari nama pendek.
: res.set(nama, isi) :: Header lain.
: res.append(nama, isi) :: Menambah, tanpa menghapus yang sudah ada.
Karena teks dianggap HTML, `res.send(req.query.nama)` membuka celah XSS. Untuk teks dari pengguna, pakai `res.type("text")` atau kirim sebagai JSON.
### Apa yang hilang di JSON
```node
import express from "express";
import { once } from "node:events";

const app = express();
app.get("/", (req, res) => res.json({ dibuat: new Date(0), kosong: undefined, tag: new Set(["es"]), fungsi() {}, nihil: null }));
const server = app.listen(3000);
await once(server, "listening");
console.log(await (await fetch("http://localhost:3000/")).text());
server.close();
```
Tanggal menjadi teks, `undefined` dan fungsi hilang, `Set` menjadi `{}`. `BigInt` malah menghasilkan galat. Ubah dulu ke bentuk yang jelas.
### Status yang salah menjadi galat
`res.status(0)` atau `res.status("oke")` melempar galat di Express 5. Statusnya harus bilangan bulat 100 sampai 999.
?? ej-jawab-xss | perbaiki | Teks yang dianggap HTML | 25
`/cari?q=<b>x</b>` dikirim sebagai HTML. Ubah supaya jawabannya berjenis teks biasa, dengan isi yang sama.
```start
import express from "express";

const app = express();
app.get("/cari", (req, res) => {
  res.send(`Hasil untuk ${req.query.q}`);
});
app.listen(3000);
```
```solve
import express from "express";

const app = express();
app.get("/cari", (req, res) => {
  res.type("text").send(`Hasil untuk ${req.query.q}`);
});
app.listen(3000);
```
= fetch("http://localhost:3000/cari?q=%3Cb%3Ex%3C/b%3E").then(async (r) => [r.headers.get("content-type").split(";")[0], await r.text()]) ==> ["text/plain","Hasil untuk <b>x</b>"]
* `res.type(...)` bisa disambung dengan `send`.
## ej-arah | Mengalihkan dan memilih bentuk | redirect, location, dan format. | 6 | api-res
```node
import express from "express";
import { once } from "node:events";

const app = express();
app.get("/lama", (req, res) => res.redirect(301, "/menu"));
app.post("/pesan", (req, res) => res.redirect(303, "/terima-kasih"));
app.get("/menu", (req, res) => {
  const menu = [{ nama: "Kopi", harga: 18000 }];
  res.format({
    json: () => res.json(menu),
    html: () => res.send(menu.map((m) => `<li>${m.nama}</li>`).join("")),
    default: () => res.sendStatus(406),
  });
});

const server = app.listen(3000);
await once(server, "listening");
for (const [method, alamat] of [["GET", "/lama"], ["POST", "/pesan"]]) {
  const r = await fetch(`http://localhost:3000${alamat}`, { method, redirect: "manual" });
  console.log(r.status, r.headers.get("location"));
}
for (const Accept of ["application/json", "text/html", "image/png"]) {
  const r = await fetch("http://localhost:3000/menu", { headers: { Accept } });
  console.log(r.status, r.headers.get("vary"), await r.text());
}
server.close();
```
: 301 :: Pindah selamanya. Browser mengingatnya, jadi jangan dipakai coba-coba.
: 302 :: Pindah sementara. Ini bawaan `res.redirect(alamat)`.
: 303 :: Buka dengan GET. Dipakai setelah formulir berhasil.
: 308 :: Pindah selamanya dengan metode yang sama.
`res.format` memilih jawaban menurut header `Accept`, dan mengisi `Vary` supaya cache tidak menukar keduanya.
### Pengalihan dari masukan
```banding js
res.redirect(req.query.lanjut);
---
const lanjut = String(req.query.lanjut ?? "");
res.redirect(/^\/(?![/\\])/.test(lanjut) ? lanjut : "/");
---
Tanpa pemeriksaan, `?lanjut=https://situs-palsu.com` membuat situsmu mengantar pengunjung ke penipu. Terima alamat dalam situs saja. `//situs.com` juga ditolak, karena browser membacanya sebagai situs lain.
```
> `res.redirect("back")` tidak ada lagi di Express 5. Pakai `req.get("Referrer") || "/"`, atau tentukan sendiri tujuannya.
?? ej-arah-selesai | tulis | Setelah formulir | 25
POST `/pesan` harus mengalihkan ke `/selesai` dengan status yang membuat browser membukanya dengan GET.
```solve
import express from "express";

const app = express();

app.post("/pesan", (req, res) => res.redirect(303, "/selesai"));

app.listen(3000);
```
= fetch("http://localhost:3000/pesan", { method: "POST", redirect: "manual" }).then((r) => [r.status, r.headers.get("location")]) ==> [303,"/selesai"]
* Status itu ditulis sebagai parameter pertama `res.redirect`.
## ej-cookie | Cookie | Mengirim, membaca, dan menandatangani. | 7 | api-res,mw-cookie,mdn-cookie
**Cookie** adalah catatan kecil yang disimpan browser dan dikirim kembali di setiap permintaan ke situsmu.
```node
import express from "express";
import { once } from "node:events";

const app = express();
app.get("/", (req, res) => {
  res.cookie("tema", "gelap", { maxAge: 30 * 24 * 3600 * 1000, sameSite: "lax" });
  res.cookie("sesi", "abc123", { httpOnly: true, secure: true, sameSite: "lax", path: "/" });
  res.send("ok");
});
app.get("/keluar", (req, res) => res.clearCookie("sesi", { path: "/" }).send("ok"));

const server = app.listen(3000);
await once(server, "listening");
for (const alamat of ["/", "/keluar"])
  for (const baris of (await fetch(`http://localhost:3000${alamat}`)).headers.getSetCookie())
    console.log(baris.replace(/Expires=(?!Thu, 01 Jan 1970)[^;]+/, "Expires=…"));
server.close();
```
: httpOnly :: JavaScript di halaman tidak bisa membacanya. Wajib untuk cookie sesi.
: secure :: Hanya dikirim lewat HTTPS. `localhost` dikecualikan oleh kebanyakan browser.
: sameSite :: `lax` mencegah situs lain mengirim formulir atas nama pengguna.
: maxAge :: Umur dalam **milidetik**. Tanpa ini, cookie hilang saat browser ditutup.
`clearCookie` harus memakai `path` dan `domain` yang sama. Kalau berbeda, cookie lamanya tetap ada.
### Membaca dengan cookie-parser
```bash
npm install cookie-parser
```
```js
// server.js
import cookieParser from "cookie-parser";
import express from "express";

const app = express();
app.use(cookieParser(process.env.KUNCI_COOKIE));

app.get("/pilih", (req, res) => res.cookie("meja", "7", { signed: true, httpOnly: true }).send("tersimpan"));
app.get("/", (req, res) => res.json({ biasa: req.cookies, bertanda: req.signedCookies }));
app.listen(3000);
```
```bash
curl -c kue.txt http://localhost:3000/pilih; echo
curl -b kue.txt http://localhost:3000/; echo
curl -H 'Cookie: meja=s%3A99.palsu; tema=gelap' http://localhost:3000/
```
```out
tersimpan
{"biasa":{},"bertanda":{"meja":"7"}}
{"biasa":{"tema":"gelap"},"bertanda":{"meja":false}}
```
Cookie bertanda tangan **bisa dibaca** pengguna, hanya tidak bisa diubah tanpa ketahuan. Nilai yang dipalsukan menjadi `false`. Jangan menaruh rahasia di dalamnya.
> Cookie dikirim di setiap permintaan, jadi buatlah kecil. Batasnya sekitar 4 KB.
?? ej-cookie-aman | isi | Cookie sesi yang aman | 25
Lengkapi pilihannya: tidak terbaca JavaScript, hanya lewat HTTPS, dan berlaku satu jam.
```start
import express from "express";

const app = express();
app.get("/masuk", (req, res) => {
  res.cookie("sesi", "x1", { ___: true, ___: true, sameSite: "lax", maxAge: ___ });
  res.send("ok");
});
app.listen(3000);
```
```solve
import express from "express";

const app = express();
app.get("/masuk", (req, res) => {
  res.cookie("sesi", "x1", { httpOnly: true, secure: true, sameSite: "lax", maxAge: 60 * 60 * 1000 });
  res.send("ok");
});
app.listen(3000);
```
= fetch("http://localhost:3000/masuk").then((r) => { const c = r.headers.getSetCookie()[0]; return ["HttpOnly", "Secure", "SameSite=Lax", "Max-Age=3600;"].map((x) => c.includes(x)); }) ==> [true,true,true,true]
* `maxAge` memakai milidetik.
## ej-cache | Cache dan jawaban 304 | ETag, Cache-Control, dan data pribadi. | 7 | api-req,mdn-cache
Express menghitung **ETag**, sidik jari dari isi jawaban. Kalau browser mengirimnya kembali dan isinya belum berubah, Express menjawab 304 tanpa isi.
```js
// server.js
import express from "express";

const app = express();
app.get("/menu", (req, res) => res.set("Cache-Control", "no-cache").json(["Kopi", "Teh"]));
app.listen(3000);
```
```bash
curl -s -D - -o /dev/null http://localhost:3000/menu
curl -s -i http://localhost:3000/menu -H 'If-None-Match: W/"e-Q0uvfULBTwIXAp90knMJz8Z8PW4"'
```
```out
HTTP/1.1 200 OK
X-Powered-By: Express
Cache-Control: no-cache
Content-Type: application/json; charset=utf-8
Content-Length: 14
ETag: W/"e-Q0uvfULBTwIXAp90knMJz8Z8PW4"

HTTP/1.1 304 Not Modified
X-Powered-By: Express
Cache-Control: no-cache
ETag: W/"e-Q0uvfULBTwIXAp90knMJz8Z8PW4"
```
Yang dihemat adalah **pengiriman**, bukan pekerjaan server. Fungsimu tetap berjalan sampai selesai.
### Cache-Control
: no-cache :: Boleh disimpan, tetapi tanyakan dulu ke server.
: no-store :: Jangan disimpan sama sekali. Untuk data rahasia.
: private, max-age=60 :: Boleh di browser selama 60 detik, tidak di CDN.
: public, max-age=300 :: Boleh di mana saja selama 5 menit.
: public, max-age=31536000, immutable :: Untuk file yang namanya memuat sidik jari.
### Jangan membagikan data orang
Kalau jawaban berisi data pengguna yang sedang masuk, jangan memakai `public`. CDN akan menyimpannya dan memberikannya kepada orang lain.
```js
app.use("/api/akun", (req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});
```
?? ej-cache-pribadi | tulis | Data pribadi | 25
Buat middleware untuk semua alamat `/akun` yang memasang `Cache-Control: private, no-store`, lalu meneruskan.
```start
import express from "express";

const app = express();

// Tulis middlewarenya di sini

app.get("/akun/profil", (req, res) => res.json({ nama: "Sabrina" }));
app.get("/menu", (req, res) => res.json(["Kopi"]));
app.listen(3000);
```
```solve
import express from "express";

const app = express();

app.use("/akun", (req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});

app.get("/akun/profil", (req, res) => res.json({ nama: "Sabrina" }));
app.get("/menu", (req, res) => res.json(["Kopi"]));
app.listen(3000);
```
= Promise.all(["/akun/profil", "/menu"].map((x) => fetch(`http://localhost:3000${x}`, { signal: AbortSignal.timeout(400) }).then((r) => r.headers.get("cache-control")))) ==> ["private, no-store",null]
* `app.use("/akun", ...)` berlaku untuk semua alamat di bawahnya.
## ej-berkas | Mengirim file | sendFile, download, dan alamat yang aman. | 6 | api-res
```js
// server.js
import express from "express";
import path from "node:path";

const app = express();
const FOLDER = path.resolve("struk");

app.get("/struk/:nama", (req, res) => {
  res.download(req.params.nama, `struk-${req.params.nama}`, { root: FOLDER });
});
app.use((err, req, res, next) => res.status(err.status ?? 500).json({ galat: err.message }));
app.listen(3000);
```
```bash
curl -i http://localhost:3000/struk/1.txt
curl http://localhost:3000/struk/..%2f.env; echo
curl http://localhost:3000/struk/9.txt
```
```out
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Disposition: attachment; filename=struk-1.txt
Accept-Ranges: bytes
Cache-Control: public, max-age=0
Last-Modified: Thu, 24 Dec 2026 18:26:23 GMT
ETag: W/"c-1a2a94de444"
Content-Type: text/plain; charset=utf-8
Content-Length: 12

Kopi  18000
{"galat":"Forbidden"}
{"galat":"ENOENT: no such file or directory, stat '/home/sabrina/kedai/struk/9.txt'"}
```
: res.sendFile(nama, { root }) :: Ditampilkan di browser.
: res.download(nama, namaBaru, { root }) :: Disimpan sebagai unduhan.
: res.attachment(nama) :: Hanya memasang header unduhan, untuk isi yang kamu buat sendiri.
`root` membuat alamat seperti `../.env` ditolak. Tanpa `root`, alamatnya harus lengkap dan pemeriksaannya menjadi tugasmu.
Pesan bawaan untuk file yang tidak ada memuat alamat folder di server. Untuk pengunjung, ganti dengan pesan sendiri.
### Unduhan yang dibuat saat itu juga
```js
app.get("/laporan.csv", (req, res) => {
  res.attachment("laporan-desember.csv").type("csv").send(buatCsv());
});
```
! TypeError: path must be absolute or specify root to res.sendFile | Alamat filenya tidak lengkap. | `sendFile("a.html")` tanpa `root`. | Tambahkan `{ root: folder }`.
?? ej-berkas-aman | perbaiki | Folder yang terkunci | 30
Alamat filenya disusun dari masukan pengguna. Ubah supaya memakai pilihan `root`.
```start
import express from "express";

const app = express();
const FOLDER = "/srv/foto";
app.get("/foto/:nama", (req, res) => {
  res.sendFile(FOLDER + "/" + req.params.nama);
});
app.listen(3000);
```
```solve
import express from "express";

const app = express();
const FOLDER = "/srv/foto";
app.get("/foto/:nama", (req, res) => {
  res.sendFile(req.params.nama, { root: FOLDER });
});
app.listen(3000);
```
~ res.sendFile(req.params.nama, { root: FOLDER }) :: Nama file dan foldernya dipisah
!~ FOLDER + :: Alamatnya tidak lagi disambung sendiri
* Parameter pertama hanya nama filenya.
## ej-alir | Jawaban yang mengalir | Data besar dan kabar langsung. | 8 | api-res,nd-stream,mdn-sse
`res` adalah stream Node.js. Data besar bisa dikirim sepotong-sepotong tanpa memenuhi memori.
```node
import express from "express";
import { once } from "node:events";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const app = express();
async function* baris() {
  yield "id,total\n";
  for (let id = 1; id <= 3; id++) yield `${id},${id * 18000}\n`;
}
app.get("/pesanan.csv", async (req, res) => {
  res.attachment("pesanan.csv");
  await pipeline(Readable.from(baris()), res);
});

const server = app.listen(3000);
await once(server, "listening");
const r = await fetch("http://localhost:3000/pesanan.csv");
console.log(r.headers.get("content-disposition"));
console.log(await r.text());
server.close();
```
`pipeline` menunggu kalau penerimanya lambat, dan menutup sumbernya kalau koneksi putus. Di proyek, `baris()` membaca database sedikit demi sedikit.
### Kalau gagal di tengah jalan
Setelah bagian pertama terkirim, statusnya tidak bisa diubah lagi. Penangan galat harus menyerahkannya ke Express, yang akan memutus koneksi:
```js
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  res.status(500).json({ galat: "Ada masalah di server" });
});
```
### Kabar langsung dengan SSE
```js
// server.js
import express from "express";

const app = express();
const pendengar = new Set();

app.get("/kabar", (req, res) => {
  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
  res.flushHeaders();
  pendengar.add(res);
  res.on("close", () => pendengar.delete(res));
});
app.post("/siap/:id", (req, res) => {
  for (const p of pendengar) p.write(`event: siap\ndata: ${JSON.stringify({ id: Number(req.params.id) })}\n\n`);
  res.json({ dikirimKe: pendengar.size });
});
app.listen(3000);
```
```bash
curl -N --max-time 2 http://localhost:3000/kabar &
sleep 1
curl -X POST -o /dev/null http://localhost:3000/siap/12
wait $!
```
```out
event: siap
data: {"id":12}
```
: res.flushHeaders() :: Kirim header sekarang, supaya browser tahu sudah tersambung.
: res.on("close") :: Pembaca pergi. Lepaskan dari daftar supaya memori tidak bocor.
Di browser, pakai `new EventSource("/kabar")`. Paket `compression` menahan potongan kecil, jadi kecualikan alamat ini.
?? ej-alir-csv | tulis | CSV yang mengalir | 35
Lengkapi GET `/menu.csv`: jenis `csv`, isinya dialirkan dari `baris()` dengan `pipeline`.
```start
import express from "express";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const app = express();
async function* baris() {
  yield "nama,harga\n";
  yield "Kopi,18000\n";
  yield "Teh,10000\n";
}

// Tulis rutenya di sini

app.listen(3000);
```
```solve
import express from "express";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const app = express();
async function* baris() {
  yield "nama,harga\n";
  yield "Kopi,18000\n";
  yield "Teh,10000\n";
}

app.get("/menu.csv", async (req, res) => {
  res.type("csv");
  await pipeline(Readable.from(baris()), res);
});

app.listen(3000);
```
= fetch("http://localhost:3000/menu.csv").then(async (r) => [r.headers.get("content-type").split(";")[0], await r.text()]) ==> ["text/csv","nama,harga\nKopi,18000\nTeh,10000\n"]
~ pipeline( :: Memakai pipeline
* `Readable.from(baris())` mengubah generator menjadi stream.
