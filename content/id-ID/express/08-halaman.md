# Halaman dan file
## ej-statis | File statis | Umur cache, file tersembunyi, dan aplikasi satu halaman. | 7 | ex-static,api-express
```js
// server.js
import express from "express";

const app = express();
app.use("/aset", express.static("dist/aset", { immutable: true, maxAge: "1y" }));
app.use(express.static("dist", { maxAge: 0 }));
app.get("/api/menu", (req, res) => res.json(["Kopi"]));
app.use("/api", (req, res) => res.status(404).json({ galat: "Alamat tidak ada" }));
app.get("/{*sisa}", (req, res) => res.sendFile("index.html", { root: "dist" }));
app.listen(3000);
```
```bash
for alamat in /aset/gaya-a1b2.css / /menu/7 /api/entah /.env; do
  curl -o /dev/null -w "$alamat %{http_code} %{content_type} [%header{cache-control}]\n" http://localhost:3000$alamat
done
```
```out
/aset/gaya-a1b2.css 200 text/css; charset=utf-8 [public, max-age=31536000, immutable]
/ 200 text/html; charset=utf-8 [public, max-age=0]
/menu/7 200 text/html; charset=utf-8 [public, max-age=0]
/api/entah 404 application/json; charset=utf-8 []
/.env 200 text/html; charset=utf-8 [public, max-age=0]
```
: express.static(folder) :: Mengirim isi folder, dan melanjutkan kalau filenya tidak ada.
: immutable, maxAge: "1y" :: Untuk nama file yang memuat sidik jari, seperti hasil Vite.
: "/{*sisa}" :: Aplikasi satu halaman: semua alamat lain mendapat `index.html`, lalu React Router yang mengaturnya.
Perhatikan `/api/entah` tetap mendapat 404 berbentuk JSON. Tanpa baris `/api` itu, frontend menerima HTML dan gagal membaca JSON.
Permintaan `/.env` mendapat `index.html`, bukan isi filenya. File yang diawali titik diabaikan. Untuk folder `.well-known`, izinkan secara khusus:
```js
app.use("/.well-known", express.static("dist/.well-known", { dotfiles: "allow" }));
```
### Letaknya
Pasang file statis sebelum sesi dan pembaca isi, supaya gambar tidak ikut membaca database sesi. Di situs yang ramai, biarkan Nginx atau CDN yang mengirimnya.
```banding js
app.use(express.static("."));
---
app.use(express.static("publik"));
---
Titik berarti seluruh folder proyek, termasuk kode server dan `package.json`. Sediakan folder khusus yang isinya memang untuk umum.
```
?? ej-statis-api | perbaiki | API yang menjawab HTML | 25
`/api/entah` menjawab halaman HTML. Buat supaya semua alamat `/api` yang tidak ada mendapat 404 dengan JSON `{ "galat": "Alamat tidak ada" }`.
```start
import express from "express";

const app = express();
app.get("/api/menu", (req, res) => res.json(["Kopi"]));
app.get("/{*sisa}", (req, res) => res.send("<div id=\"root\"></div>"));
app.listen(3000);
```
```solve
import express from "express";

const app = express();
app.get("/api/menu", (req, res) => res.json(["Kopi"]));
app.use("/api", (req, res) => res.status(404).json({ galat: "Alamat tidak ada" }));
app.get("/{*sisa}", (req, res) => res.send("<div id=\"root\"></div>"));
app.listen(3000);
```
= fetch("http://localhost:3000/api/entah").then(async (r) => [r.status, await r.text()]) ==> [404,"{\"galat\":\"Alamat tidak ada\"}"]
= fetch("http://localhost:3000/menu/2").then((r) => r.text()) ==> "<div id=\"root\"></div>"
* Letakkan di antara rute API dan rute penangkap semua.
## ej-templat | Halaman dengan EJS | HTML yang disusun di server. | 8 | ex-templat,ejs
Tidak semua situs butuh React. Untuk halaman admin atau blog, server bisa menyusun HTML-nya langsung.
```bash
npm install ejs
```
```html
<!-- views/menu.ejs -->
<%- include("atas", { judul: "Menu" }) %>
<ul>
<% for (const m of menu) { -%>
  <li><%= m.nama %>: Rp<%= rupiah(m.harga) %></li>
<% } -%>
</ul>
<% if (!menu.length) { %><p>Belum ada menu.</p><% } %>
```
```html
<!-- views/atas.ejs -->
<!doctype html>
<html lang="id">
<title><%= judul %> - <%= kedai %></title>
```
```js
// server.js
import express from "express";

const app = express();
app.set("view engine", "ejs");
app.locals.kedai = "Kedai Sabrina";
app.locals.rupiah = (n) => n.toLocaleString("id-ID");

app.get("/", (req, res) => {
  res.render("menu", { menu: [{ nama: "Kopi", harga: 18000 }, { nama: "<b>Teh</b>", harga: 10000 }] });
});
app.listen(3000);
```
```bash
curl http://localhost:3000/
```
```out
<!doctype html>
<html lang="id">
<title>Menu - Kedai Sabrina</title>

<ul>
  <li>Kopi: Rp18.000</li>
  <li>&lt;b&gt;Teh&lt;/b&gt;: Rp10.000</li>
</ul>
```
: <%= nilai %> :: Ditulis dengan aman. Tanda `<` diubah, jadi tidak menjadi HTML.
: <%- nilai %> :: Ditulis apa adanya. Hanya untuk `include` dan HTML buatanmu sendiri.
: <% kode %> :: JavaScript biasa, tanpa keluaran.
: -%> :: Membuang baris kosong setelahnya.
: res.render(nama, data) :: Mencari `views/nama.ejs`, mengisi datanya, lalu mengirim.
```banding js
res.render("menu", req.query);
---
res.render("menu", { kata: String(req.query.kata ?? "") });
---
Isi yang dikirim ke `render` juga bisa memuat pengaturan EJS. Mengirim `req.query` mentah memberi pengguna jalan untuk menjalankan kode di servermu.
```
Template menjalankan JavaScript, jadi jangan pernah membuat template dari tulisan pengguna.
! Error: Failed to lookup view "menu" in views directory "/home/sabrina/kedai/views" | Template tidak ditemukan. | Nama filenya berbeda, atau server dijalankan dari folder lain. | Atur `app.set("views", path.join(import.meta.dirname, "views"))`.
! ReferenceError: menu is not defined | Templatenya memakai nama yang tidak dikirim. | Isian itu lupa disertakan di `res.render`. | Kirim datanya, atau pakai `locals.menu` untuk memeriksa ada tidaknya.
?? ej-templat-aman | perbaiki | Komentar yang berbahaya | 25 | html
Komentar pengunjung ditulis apa adanya, sehingga `<script>` ikut berjalan. Perbaiki tanda EJS-nya.
```start
<h1><%= judul %></h1>
<% for (const k of komentar) { %>
  <p><%- k.isi %></p>
<% } %>
```
```solve
<h1><%= judul %></h1>
<% for (const k of komentar) { %>
  <p><%= k.isi %></p>
<% } %>
```
~ <%= k.isi %> :: Komentar ditulis dengan aman
!~ <%- :: Tidak ada lagi tulisan yang mentah
* Yang aman memakai tanda sama dengan.
## ej-formulir | Formulir HTML | Tampilkan lagi, simpan, lalu alihkan. | 7 | api-res,mw-body
Pola yang dipakai hampir semua situs: **kirim, alihkan, tampilkan**.
```node
import express from "express";
import { once } from "node:events";

const app = express();
app.use(express.urlencoded());
const pesanan = [];
const aman = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const formulir = ({ nama = "", galat } = {}) =>
  `${galat ? `<p role="alert">${galat}</p>` : ""}<form method="post"><input name="nama" value="${aman(nama)}"><button>Pesan</button></form>`;

app.get("/pesan", (req, res) => res.send(formulir()));
app.post("/pesan", (req, res) => {
  const nama = (req.body.nama ?? "").trim();
  if (nama.length < 2) return res.status(422).send(formulir({ nama, galat: "Nama terlalu pendek" }));
  pesanan.push(nama);
  res.redirect(303, "/terima-kasih");
});

const server = app.listen(3000);
await once(server, "listening");
for (const nama of ["<", "Sabrina"]) {
  const r = await fetch("http://localhost:3000/pesan", { method: "POST", body: new URLSearchParams({ nama }), redirect: "manual" });
  console.log(r.status, r.headers.get("location") ?? await r.text());
}
console.log(pesanan);
server.close();
```
1. Kalau salah, tampilkan formulirnya lagi beserta isian dan pesannya. Statusnya 422.
2. Kalau benar, simpan lalu alihkan dengan 303.
3. Halaman tujuan dibuka dengan GET, jadi menekan muat ulang tidak mengirim pesanan kedua.
### PUT dan DELETE dari formulir
Formulir HTML hanya bisa GET dan POST. Buat alamat tindakan seperti `POST /menu/3/hapus`, atau kirim lewat `fetch`.
### Menekan tombol dua kali
Pengalihan tidak mencegah klik ganda. Sertakan nomor acak tersembunyi di formulir, lalu simpan di kolom yang unik. Kiriman kedua dengan nomor yang sama ditolak database.
?? ej-formulir-alih | perbaiki | Pesanan ganda | 25
Setelah berhasil, rute ini langsung mengirim HTML, sehingga memuat ulang halaman membuat pesanan kedua. Alihkan ke `/pesan/selesai` dengan status 303.
```start
import express from "express";

const app = express();
const pesanan = [];
app.use(express.urlencoded());
app.post("/pesan", (req, res) => {
  pesanan.push(req.body.menu);
  res.send("<h1>Terima kasih</h1>");
});
app.listen(3000);
```
```solve
import express from "express";

const app = express();
const pesanan = [];
app.use(express.urlencoded());
app.post("/pesan", (req, res) => {
  pesanan.push(req.body.menu);
  res.redirect(303, "/pesan/selesai");
});
app.listen(3000);
```
= fetch("http://localhost:3000/pesan", { method: "POST", body: "menu=Kopi", headers: { "Content-Type": "application/x-www-form-urlencoded" }, redirect: "manual" }).then((r) => [r.status, r.headers.get("location"), pesanan]) ==> [303,"/pesan/selesai",["Kopi"]]
* `res.redirect(303, alamat)`.
## ej-unggah | Menerima unggahan | Multer, batas, dan memeriksa isi file. | 8 | mw-multer,owasp-unggah
```bash
npm install multer
```
```js
// server.js
import express from "express";
import multer from "multer";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";

const app = express();
const unggah = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50_000, files: 1, fields: 5 } });

const JENIS = [
  { akhiran: "png", cocok: (b) => b.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")) },
  { akhiran: "jpg", cocok: (b) => b.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex")) },
  { akhiran: "webp", cocok: (b) => b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP" },
];
await mkdir("unggahan", { recursive: true });

app.post("/foto", unggah.single("foto"), async (req, res) => {
  if (!req.file) return res.status(422).json({ galat: "Pilih satu foto" });
  const jenis = JENIS.find((j) => j.cocok(req.file.buffer));
  if (!jenis) return res.status(415).json({ galat: "Hanya PNG, JPG, atau WebP" });
  const nama = `${randomUUID()}.${jenis.akhiran}`;
  await writeFile(`unggahan/${nama}`, req.file.buffer);
  res.status(201).json({ jenis: jenis.akhiran, byte: req.file.size, keterangan: req.body.keterangan });
});

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) return res.status(err.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({ galat: err.code });
  next(err);
});
app.listen(3000);
```
```bash
for file in kopi palsu besar; do
  curl -F "foto=@$file.png" -F 'keterangan=Kopi pagi' http://localhost:3000/foto; echo
done
curl -F 'lain=@kopi.png' http://localhost:3000/foto
```
```out
{"jenis":"png","byte":11,"keterangan":"Kopi pagi"}
{"galat":"Hanya PNG, JPG, atau WebP"}
{"galat":"LIMIT_FILE_SIZE"}
{"galat":"LIMIT_UNEXPECTED_FILE"}
```
: unggah.single("foto") :: Satu file dari isian bernama `foto`. Hasilnya di `req.file`.
: unggah.array("foto", 5) :: Beberapa file, di `req.files`.
: limits :: Wajib. Tanpa batas, satu orang bisa menghabiskan memori atau diskmu.
: memoryStorage :: Isinya di memori, jadi bisa diperiksa sebelum disimpan. Untuk file besar, pakai `diskStorage`.
`palsu.png` ditolak walaupun akhirannya benar. Yang diperiksa adalah **byte pertama** filenya, karena nama dan `mimetype` ditulis oleh pengirim.
### Menyimpan dengan aman
- Beri nama baru. Jangan memakai `originalname` sebagai alamat file.
- Simpan di luar folder kode dan folder publik.
- Jangan menerima SVG dari umum, karena bisa berisi skrip.
- Pasang Multer hanya di rute yang butuh, setelah pemeriksaan login.
Kalau server lebih dari satu, simpan ke penyimpanan objek seperti S3 atau R2. Browser bahkan bisa mengunggah langsung ke sana dengan alamat bertanda tangan, tanpa melewati servermu.
! MulterError: Unexpected field | Nama isiannya berbeda. | `single("foto")` menerima isian bernama lain. | Samakan dengan `name` di formulirnya.
! req.file bernilai undefined | Filenya tidak terbaca. | Formulirnya tidak memakai `enctype="multipart/form-data"`. | Tambahkan `enctype`, atau kirim `FormData` tanpa mengisi `Content-Type` sendiri.
?? ej-unggah-batas | perbaiki | Unggahan tanpa batas | 30
Lengkapi supaya ukuran file paling besar 2 MB, hanya satu file, dan nama file di penyimpanan memakai `randomUUID()`, bukan nama dari pengirim.
```start
import express from "express";
import multer from "multer";
import { randomUUID } from "node:crypto";

const unggah = multer({
  storage: multer.diskStorage({
    destination: "unggahan",
    filename: (req, file, selesai) => selesai(null, file.originalname),
  }),
});
```
```solve
import express from "express";
import multer from "multer";
import { randomUUID } from "node:crypto";

const unggah = multer({
  storage: multer.diskStorage({
    destination: "unggahan",
    filename: (req, file, selesai) => selesai(null, randomUUID()),
  }),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
});
```
~ fileSize: 2 * 1024 * 1024 :: Ukurannya dibatasi 2 MB
~ files: 1 :: Hanya satu file
~ selesai(null, randomUUID()) :: Namanya dibuat sendiri
!~ file.originalname :: Nama dari pengirim tidak dipakai
* `limits` sejajar dengan `storage`.
## ej-react | Express bersama React | Proxy saat mengembangkan, satu server saat rilis. | 6 | vite-server,ex-static
Saat mengembangkan, Vite dan Express berjalan di dua port. Supaya tidak perlu CORS, teruskan `/api` dari Vite:
```js
// vite.config.js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": "http://localhost:3000" } },
});
```
Di React, tulis alamat tanpa nama server:
```js
const menu = await fetch("/api/menu").then((r) => r.json());
```
Kode yang sama berjalan di laptop maupun di server.
### Menyalakan keduanya
```json
{
  "scripts": {
    "dev:api": "node --watch --env-file-if-exists=.env src/server.js",
    "dev:web": "vite",
    "build": "vite build",
    "start": "NODE_ENV=production node src/server.js"
  }
}
```
Jalankan `dev:api` dan `dev:web` di dua terminal. Di Windows, isi `NODE_ENV` lewat `.env` atau pengaturan layanan, karena bentuk `NAMA=nilai perintah` tidak dikenal cmd.
### Satu server atau dua
: Satu server :: Express mengirim hasil `vite build`. Paling sederhana, cookie langsung bekerja, tanpa CORS.
: Dua alamat :: Frontend di CDN, API di `api.situs.com`. Cepat dan bisa dirilis terpisah, tetapi butuh CORS dan pengaturan cookie.
Untuk proyek pertama, pilih satu server.
! SyntaxError: Unexpected token '<', "<!doctype "... is not valid JSON | Yang diterima halaman HTML, bukan JSON. | Alamat API-nya salah, atau proxy belum diatur sehingga Vite mengirim `index.html`. | Buka alamat itu di tab Network dan lihat siapa yang menjawab.
?? ej-react-proxy | tulis | Proxy untuk API | 20
Lengkapi pengaturan Vite supaya `/api` dan `/foto` diteruskan ke `http://localhost:3000`.
```start
export const pengaturan = {
  server: {
    // Tulis proxy di sini
  },
};
```
```solve
export const pengaturan = {
  server: {
    proxy: {
      "/api": "http://localhost:3000",
      "/foto": "http://localhost:3000",
    },
  },
};
```
= pengaturan.server.proxy ==> {"/api":"http://localhost:3000","/foto":"http://localhost:3000"}
* `proxy` adalah objek: awalan alamat ke alamat server.
