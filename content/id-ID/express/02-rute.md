# Rute
## ej-cocok | Cara alamat dicocokkan | Urutan, huruf besar, dan garis miring di ujung. | 7 | ex-routing,api-app
Express memeriksa rute dari atas ke bawah dan memakai yang pertama cocok.
```node
import express from "express";
import { once } from "node:events";

const app = express();
app.get("/menu", (req, res) => res.send("daftar"));
app.get("/menu/baru", (req, res) => res.send("formulir"));
app.get("/menu/:id", (req, res) => res.send(`menu ${req.params.id}`));

const server = app.listen(3000);
await once(server, "listening");
for (const alamat of ["/menu", "/MENU/", "/menu/baru", "/menu/7", "/menu/7/foto"]) {
  const r = await fetch(`http://localhost:3000${alamat}`);
  console.log(alamat, r.status, r.ok ? await r.text() : "");
}
server.close();
```
Dari hasilnya terlihat tiga aturan:
- Huruf besar dan kecil dianggap sama.
- Garis miring di ujung diabaikan.
- `app.get` mencocokkan **seluruh** alamat, jadi `/menu/7/foto` tidak cocok dengan `/menu/:id`.
### app.use mencocokkan awalan
`app.use("/menu", f)` berlaku untuk `/menu`, `/menu/7`, dan `/menu/7/foto`. Di dalamnya, `req.url` sudah dipotong.
```node
import express from "express";
import { once } from "node:events";

const app = express();
app.use("/menu", (req, res) => res.json({ url: req.url, baseUrl: req.baseUrl, asli: req.originalUrl }));

const server = app.listen(3000);
await once(server, "listening");
for (const alamat of ["/menu", "/menu/7?es=1", "/menuku"]) {
  const r = await fetch(`http://localhost:3000${alamat}`);
  console.log(alamat, r.ok ? await r.text() : r.status);
}
server.close();
```
`/menuku` tidak cocok, karena awalan harus berhenti di garis miring.
### Kalau ingin lebih ketat
: app.set("case sensitive routing", true) :: `/Menu` dan `/menu` berbeda.
: app.set("strict routing", true) :: `/menu/` dan `/menu` berbeda.
: express.Router({ caseSensitive: true, strict: true }) :: Sama, untuk satu router. Router tidak mewarisi pengaturan aplikasi.
Kebanyakan proyek cukup memakai bawaannya.
?? ej-cocok-urut | perbaiki | Rute yang tidak pernah dipanggil | 25
`/api/menu/acak` selalu menjawab 404, karena `acak` dianggap id. Perbaiki urutannya.
```start
import express from "express";

const app = express();
const menu = ["Kopi", "Teh"];
app.get("/api/menu/:id", (req, res) => {
  const satu = menu[req.params.id];
  if (!satu) return res.sendStatus(404);
  res.json(satu);
});
app.get("/api/menu/acak", (req, res) => res.json("pilihan hari ini"));
app.listen(3000);
```
```solve
import express from "express";

const app = express();
const menu = ["Kopi", "Teh"];
app.get("/api/menu/acak", (req, res) => res.json("pilihan hari ini"));
app.get("/api/menu/:id", (req, res) => {
  const satu = menu[req.params.id];
  if (!satu) return res.sendStatus(404);
  res.json(satu);
});
app.listen(3000);
```
= fetch("http://localhost:3000/api/menu/acak").then((r) => r.json()) ==> "pilihan hari ini"
= fetch("http://localhost:3000/api/menu/1").then((r) => r.json()) ==> "Teh"
* Alamat yang pasti ditulis di atas alamat yang memakai `:id`.
## ej-pola | Pola alamat di Express 5 | Bagian opsional, sisa alamat, dan banyak alamat. | 8 | ex-routing,ptr,ex-pindah5
```node
import express from "express";
import { once } from "node:events";

const app = express();
const lihat = (nama) => (req, res) => res.json({ rute: nama, ...req.params });
app.get("/laporan/:tahun{/:bulan}", lihat("opsional"));
app.get("/foto/:nama.:jenis", lihat("dua bagian"));
app.get("/berkas/*sisa", lihat("sisa"));
app.get(["/tentang", "/about"], lihat("dua alamat"));

const server = app.listen(3000);
await once(server, "listening");
for (const alamat of ["/laporan/2026", "/laporan/2026/12", "/foto/kopi.jpg", "/berkas/a/b/c.txt", "/about"]) {
  console.log(await (await fetch(`http://localhost:3000${alamat}`)).text());
}
server.close();
```
: {/:bulan} :: Bagian dalam kurung kurawal boleh tidak ada.
: :nama.:jenis :: Titik dan tanda hubung memisahkan dua parameter.
: *sisa :: Semua bagian setelahnya, sebagai **array**. Harus diberi nama.
: [a, b] :: Dua alamat untuk satu fungsi.
`/*sisa` tidak cocok dengan `/`. Kalau ingin keduanya, tulis `/{*sisa}`.
### Pola lama yang tidak berlaku lagi
```banding js
app.get("/laporan/:tahun/:bulan?", tampil);
app.get("*", tidakAda);
app.get("/menu/:id(\\d+)", satu);
---
app.get("/laporan/:tahun{/:bulan}", tampil);
app.get("/{*sisa}", tidakAda);
app.get("/menu/:id", periksaAngka, satu);
---
Tanda tanya, bintang tanpa nama, dan regex di dalam alamat hanya ada di Express 4. Bentuk isinya sekarang diperiksa oleh middleware.
```
Tanda `( ) [ ] ? + !` dicadangkan. Kalau alamatnya memang memakai salah satunya, beri garis miring terbalik di depannya.
> Jangan menyusun pola alamat dari masukan pengguna. Pola buatan orang lain bisa membuat pencocokannya sangat lambat.
! TypeError: Missing parameter name at index 1: * | Bintangnya tidak bernama. | Pola gaya Express 4. | Tulis `/{*sisa}`.
! TypeError: Unexpected ? at index 14: /laporan/:a/:b? | Tanda tanya tidak lagi berarti opsional. | Pola gaya Express 4. | Bungkus bagian opsionalnya dengan `{ }`.
?? ej-pola-opsional | ganti | Pindah ke pola Express 5 | 25
Kedua rute memakai pola Express 4. Ubah supaya `/jadwal`, `/jadwal/senin`, dan alamat lain yang tidak ada semuanya terjawab.
```start
import express from "express";

const app = express();
app.get("/jadwal/:hari?", (req, res) => res.send(req.params.hari ?? "semua hari"));
app.get("*", (req, res) => res.status(404).send("Tidak ada"));
app.listen(3000);
```
```solve
import express from "express";

const app = express();
app.get("/jadwal{/:hari}", (req, res) => res.send(req.params.hari ?? "semua hari"));
app.get("/{*sisa}", (req, res) => res.status(404).send("Tidak ada"));
app.listen(3000);
```
= Promise.all(["/jadwal", "/jadwal/senin", "/", "/a/b"].map((x) => fetch(`http://localhost:3000${x}`).then((r) => r.text()))) ==> ["semua hari","senin","Tidak ada","Tidak ada"]
* Garis miringnya ikut masuk ke dalam kurung kurawal.
## ej-params | Parameter dan app.param | Memeriksa dan mencari data satu kali saja. | 7 | ex-routing,api-app
Isi `req.params` selalu teks, dan bisa berisi apa saja. `/menu/abc` tetap cocok dengan `/menu/:id`.
`app.param` berjalan sekali untuk setiap permintaan yang memiliki parameter itu, sebelum fungsi rutenya.
```node
import express from "express";
import { once } from "node:events";

const app = express();
const menu = new Map([[1, { id: 1, nama: "Kopi" }]]);

app.param("id", (req, res, next, isi) => {
  if (!/^[1-9]\d{0,9}$/.test(isi)) return res.status(400).json({ galat: "Id harus angka" });
  req.menu = menu.get(Number(isi));
  if (!req.menu) return res.status(404).json({ galat: "Menu tidak ada" });
  next();
});

app.get("/menu/:id", (req, res) => res.json(req.menu));
app.delete("/menu/:id", (req, res) => {
  menu.delete(req.menu.id);
  res.sendStatus(204);
});

const server = app.listen(3000);
await once(server, "listening");
for (const [method, alamat] of [["GET", "/menu/1"], ["GET", "/menu/abc"], ["DELETE", "/menu/1"], ["GET", "/menu/1"]]) {
  const r = await fetch(`http://localhost:3000${alamat}`, { method });
  console.log(method, alamat, r.status, await r.text());
}
server.close();
```
Kedua rutenya kini pendek, dan tidak ada yang bisa lupa memeriksa id.
### Yang perlu diingat
- Regex di atas membatasi panjangnya. `Number("99999999999999999999")` menghasilkan angka yang sudah dibulatkan.
- `app.param` tidak berlaku di dalam router lain. Router punya `router.param` sendiri.
- Kalau pencariannya lewat database, buat fungsinya `async`. Galatnya otomatis diteruskan.
> Kalau hanya satu rute yang membutuhkannya, middleware biasa lebih mudah dilihat daripada `app.param`.
?? ej-params-id | tulis | Penjaga nomor meja | 30
Dengan `app.param`, terima `nomor` hanya kalau berupa angka 1 sampai 20, lalu simpan sebagai angka di `req.meja`. Selain itu jawab status 400.
```start
import express from "express";

const app = express();

// Tulis app.param di sini

app.get("/meja/:nomor", (req, res) => res.json({ meja: req.meja }));
app.listen(3000);
```
```solve
import express from "express";

const app = express();

app.param("nomor", (req, res, next, isi) => {
  const nomor = Number(isi);
  if (!Number.isInteger(nomor) || nomor < 1 || nomor > 20) return res.sendStatus(400);
  req.meja = nomor;
  next();
});

app.get("/meja/:nomor", (req, res) => res.json({ meja: req.meja }));
app.listen(3000);
```
= fetch("http://localhost:3000/meja/7", { signal: AbortSignal.timeout(400) }).then((r) => r.json()) ==> {"meja":7}
= Promise.all(["0", "21", "abc", "1.5"].map((x) => fetch(`http://localhost:3000/meja/${x}`).then((r) => r.status))) ==> [400,400,400,400] :: Nomor yang salah ditolak
* Parameter keempat berisi teks dari alamatnya.
## ej-query | Query string | Dua cara membacanya, dan bentuk yang tak terduga. | 7 | api-req,api-app
Bagian setelah `?` ada di `req.query`. Di Express 5, pembacanya sederhana: setiap nama menjadi teks, atau array kalau ditulis lebih dari sekali.
```node
import express from "express";
import { once } from "node:events";

const coba = async (jenis, port) => {
  const app = express();
  app.set("query parser", jenis);
  app.get("/", (req, res) => res.json(req.query));
  const server = app.listen(port);
  await once(server, "listening");
  const r = await fetch(`http://localhost:${port}/?q=kopi&tag=a&tag=b&harga[min]=5000`);
  console.log(jenis, await r.text());
  server.close();
};
await coba("simple", 3000);
await coba("extended", 3001);
```
: simple :: Bawaan Express 5. Tanda kurung siku dianggap bagian dari nama.
: extended :: Bawaan Express 4. Kurung siku menjadi objek.
Tetaplah memakai `simple`. Objek dari alamat membuka celah: `?sandi[$ne]=x` bisa berubah menjadi perintah pencarian di MongoDB.
### Periksa bentuknya
```node
const bacaQuery = (q) => ({
  kata: typeof q.kata === "string" ? q.kata.trim().slice(0, 50) : "",
  tag: [q.tag ?? []].flat(),
  halaman: Math.max(1, Number.parseInt(q.halaman, 10) || 1),
});
console.log(bacaQuery({ kata: " kopi ", tag: "es", halaman: "3" }));
console.log(bacaQuery({ kata: ["a", "b"], halaman: "-9" }));
```
Kalau `kata` dikirim dua kali, nilainya array dan `trim` akan gagal. Bab Memeriksa data memakai Zod untuk pekerjaan ini.
### req.query hanya bisa dibaca
Di Express 5, `req.query = …` gagal dengan `Cannot set property query`. Simpan hasil yang sudah bersih di tempat lain, misalnya `req.bersih` atau `res.locals`.
! TypeError: req.query.kata.trim is not a function | `kata` bukan teks. | Alamatnya memuat `kata` dua kali. | Periksa dengan `typeof` atau skema sebelum dipakai.
?? ej-query-batas | tulis | Jumlah per halaman | 30
GET `/daftar` menjawab JSON `{ "batas": angka }` dari `?batas=`. Bawaannya 10, paling kecil 1, dan paling besar 50.
```start
import express from "express";

const app = express();

// Tulis rutenya di sini

app.listen(3000);
```
```solve
import express from "express";

const app = express();

app.get("/daftar", (req, res) => {
  const angka = Number.parseInt(req.query.batas, 10);
  const batas = Number.isNaN(angka) ? 10 : Math.min(50, Math.max(1, angka));
  res.json({ batas });
});

app.listen(3000);
```
= Promise.all(["", "?batas=5", "?batas=999", "?batas=-3", "?batas=abc"].map((x) => fetch(`http://localhost:3000/daftar${x}`).then((r) => r.json()).then((d) => d.batas))) ==> [10,5,50,1,10]
* `Number.parseInt` menghasilkan `NaN` kalau teksnya bukan angka.
## ej-router | Router bersarang | Kelompok rute di file sendiri, dan parameter induk. | 8 | ex-routing,api-router
`express.Router()` adalah aplikasi mini. Ia punya middleware dan rute sendiri, lalu dipasang di sebuah awalan.
```node
import express, { Router } from "express";
import { once } from "node:events";

const ruteUlasan = Router({ mergeParams: true });
ruteUlasan.get("/", (req, res) => res.json({ ulasanUntuk: req.params.menuId }));

const ruteMenu = Router();
ruteMenu.get("/", (req, res) => res.json("daftar menu"));
ruteMenu.get("/:menuId", (req, res) => res.json({ menu: req.params.menuId }));
ruteMenu.use("/:menuId/ulasan", ruteUlasan);

const app = express();
app.use("/api/menu", ruteMenu);

const server = app.listen(3000);
await once(server, "listening");
for (const alamat of ["/api/menu", "/api/menu/3", "/api/menu/3/ulasan"])
  console.log(alamat, await (await fetch(`http://localhost:3000${alamat}`)).text());
server.close();
```
: Router({ mergeParams: true }) :: Router anak ikut melihat parameter induknya. Tanpa ini, `menuId` tidak ada.
: ruteMenu.use(…) :: Router bisa berada di dalam router.
### Middleware milik satu router
```js
const ruteAdmin = Router();
ruteAdmin.use(wajibMasuk, wajibAdmin);
ruteAdmin.get("/laporan", laporan);
ruteAdmin.delete("/menu/:id", hapusMenu);

app.use("/api/admin", ruteAdmin);
```
Semua rute admin terjaga oleh satu baris. Rute baru yang ditambahkan nanti juga otomatis terjaga.
### Jebakan awalan yang sama
Kalau `ruteAdmin` dipasang di `/api` tanpa `/admin`, penjaganya ikut berjalan untuk **semua** alamat `/api/…` yang belum terjawab. Beri setiap router awalannya sendiri.
### Versi API
```js
app.use("/api/v1", ruteV1);
app.use("/api/v2", ruteV2);
```
Rute yang tidak berubah cukup dipasang di kedua router.
?? ej-router-gabung | perbaiki | Parameter yang hilang | 25
`/meja/5/pesanan` menjawab `{}` karena router anak tidak melihat `nomor`. Perbaiki.
```start
import express, { Router } from "express";

const pesanan = Router();
pesanan.get("/", (req, res) => res.json({ meja: req.params.nomor }));

const app = express();
app.use("/meja/:nomor/pesanan", pesanan);
app.listen(3000);
```
```solve
import express, { Router } from "express";

const pesanan = Router({ mergeParams: true });
pesanan.get("/", (req, res) => res.json({ meja: req.params.nomor }));

const app = express();
app.use("/meja/:nomor/pesanan", pesanan);
app.listen(3000);
```
= fetch("http://localhost:3000/meja/5/pesanan").then((r) => r.json()) ==> {"meja":"5"}
* Ada pilihan untuk `Router()` yang menggabungkan parameter induk.
## ej-metode | Metode dan jawaban 405 | HEAD, OPTIONS, dan metode yang tidak didukung. | 6 | api-app,mdn-405
```node
import express from "express";
import { once } from "node:events";

const app = express();
const tolak = (...boleh) => (req, res) => res.set("Allow", boleh.join(", ")).status(405).json({ galat: `${req.method} tidak didukung` });

app.route("/menu")
  .get((req, res) => res.json(["Kopi"]))
  .post((req, res) => res.sendStatus(201))
  .all(tolak("GET", "HEAD", "POST"));

const server = app.listen(3000);
await once(server, "listening");
for (const method of ["GET", "HEAD", "POST", "DELETE"]) {
  const r = await fetch("http://localhost:3000/menu", { method });
  console.log(method, r.status, r.headers.get("allow"), await r.text());
}
server.close();
```
: app.route(alamat) :: Beberapa metode untuk satu alamat, ditulis sekali.
: .all(fungsi) :: Semua metode. Diletakkan terakhir, ia menangkap yang tersisa.
: Allow :: Header yang wajib menyertai 405.
**HEAD** dijawab otomatis oleh rute GET, hanya tanpa isi. Karena itu rute GET tidak boleh mengubah data.
Tanpa `.all`, metode yang salah mendapat 404. Itu membingungkan, sebab alamatnya sebenarnya ada.
### Memilih metode
: GET :: Membaca. Aman diulang.
: POST :: Membuat data atau menjalankan tindakan. Mengulangnya bisa membuat dua data.
: PUT :: Mengganti seluruh data. Mengulangnya tidak menambah apa-apa.
: PATCH :: Mengubah sebagian.
: DELETE :: Menghapus.
?? ej-metode-405 | tulis | Tolak dengan benar | 30
Pada alamat `/sehat`, GET menjawab teks `ok`. Metode lain mendapat status 405 dengan header `Allow` berisi `GET`.
```solve
import express from "express";

const app = express();

app.route("/sehat")
  .get((req, res) => res.send("ok"))
  .all((req, res) => res.set("Allow", "GET").sendStatus(405));

app.listen(3000);
```
= fetch("http://localhost:3000/sehat").then((r) => r.text()) ==> "ok"
= fetch("http://localhost:3000/sehat", { method: "POST" }).then((r) => [r.status, r.headers.get("allow")]) ==> [405,"GET"]
* Pakai `app.route("/sehat")`, lalu `.get(...)` dan `.all(...)`.
## ej-lompat | Melompati fungsi | next('route'), next('router'), dan banyak penangan. | 6 | ex-routing,ex-pakai
Satu rute boleh punya beberapa fungsi. `next()` maju satu langkah, sedangkan `next("route")` melompati sisa fungsi di rute itu.
```node
import express from "express";
import { once } from "node:events";

const app = express();

app.get("/menu",
  (req, res, next) => (req.query.untuk === "dapur" ? next() : next("route")),
  (req, res) => res.send("dengan resep"),
);
app.get("/menu", (req, res) => res.send("untuk pembeli"));

const server = app.listen(3000);
await once(server, "listening");
for (const alamat of ["/menu", "/menu?untuk=dapur"])
  console.log(alamat, "=>", await (await fetch(`http://localhost:3000${alamat}`)).text());
server.close();
```
: next() :: Fungsi berikutnya.
: next("route") :: Rute berikutnya yang cocok.
: next("router") :: Keluar dari router ini.
: next(galat) :: Langsung ke penangan galat. Semua nilai selain `"route"` dan `"router"` dianggap galat.
### Rangkaian yang dipakai ulang
Daftar fungsi boleh berupa array, jadi satu rangkaian bisa diberi nama.
```js
const khususAdmin = [wajibMasuk, wajibAdmin, catatAksi];

app.delete("/api/menu/:id", khususAdmin, hapusMenu);
app.put("/api/menu/:id", khususAdmin, periksaMenu, ubahMenu);
```
> `next("route")` jarang dibutuhkan. Kalau dua rutenya makin rumit, satu fungsi dengan `if` lebih mudah dibaca.
! Error [ERR_HTTP_HEADERS_SENT]: Cannot set headers after they are sent to the client | Ada dua jawaban untuk satu permintaan. | `next()` dipanggil setelah menjawab, atau `return` terlupa. | Pilih salah satu: menjawab, atau meneruskan.
?? ej-lompat-rangkai | tulis | Rangkaian bernama | 30
Buat array `khususStaf` berisi dua fungsi: yang pertama menolak dengan 401 kalau header `X-Nama` kosong, yang kedua menolak dengan 403 kalau isinya bukan `sabrina`. Pasang di GET `/dapur` yang menjawab `selamat datang`.
```start
import express from "express";

const app = express();

// Tulis khususStaf dan rutenya di sini

app.listen(3000);
```
```solve
import express from "express";

const app = express();

const khususStaf = [
  (req, res, next) => (req.get("X-Nama") ? next() : res.sendStatus(401)),
  (req, res, next) => (req.get("X-Nama") === "sabrina" ? next() : res.sendStatus(403)),
];
app.get("/dapur", khususStaf, (req, res) => res.send("selamat datang"));

app.listen(3000);
```
= khususStaf.length ==> 2
= Promise.all([{}, { "X-Nama": "budi" }, { "X-Nama": "sabrina" }].map((headers) => fetch("http://localhost:3000/dapur", { headers }).then((r) => r.status))) ==> [401,403,200]
* Setiap fungsi memilih: `next()` atau menjawab.
