# Express
## nd-express | Mengenal Express | Kerangka server yang paling banyak dipakai. | 7 | ex-hello,ex-routing
Express membungkus `node:http`, sehingga rute, isi JSON, dan galat jauh lebih ringkas.
```bash
npm install express
```
```js
// server.js
import express from "express";

const app = express();

app.get("/", (req, res) => {
  res.send("Kedai Sabrina");
});

app.listen(process.env.PORT ?? 3000, (galat) => {
  if (galat) throw galat;
  console.log("Siap");
});
```
### Mencobanya di aplikasi ini
Express yang asli ikut di dalam aplikasi, jadi contoh berikut bisa diubah dan dijalankan.
```node
import express from "express";
import { once } from "node:events";

const app = express();
const menu = [{ id: 1, nama: "Kopi" }, { id: 2, nama: "Teh" }];

app.get("/api/menu", (req, res) => res.json(menu));
app.get("/api/menu/:id", (req, res) => {
  const satu = menu.find((m) => m.id === Number(req.params.id));
  if (!satu) return res.status(404).json({ galat: "Menu tidak ada" });
  res.json(satu);
});

const server = app.listen(3000);
await once(server, "listening");
for (const alamat of ["/api/menu", "/api/menu/2", "/api/menu/9"]) {
  const r = await fetch(`http://localhost:3000${alamat}`);
  console.log(r.status, await r.text());
}
server.close();
```
: res.json(data) :: Mengirim JSON beserta header yang tepat.
: res.send(teks) :: Mengirim teks atau HTML.
: res.status(404) :: Mengatur status. Bisa disambung.
: res.sendStatus(204) :: Status saja, tanpa isi.
: res.redirect("/masuk") :: Mengalihkan ke alamat lain.
### Dibandingkan server mentah
Rute yang cocok dicari otomatis, alamat yang tidak ada mendapat 404, dan promise yang gagal ditangkap. Semuanya tadi kamu tulis sendiri di bab HTTP.
> Materi ini memakai **Express 5**. Banyak tutorial di internet masih memakai versi 4. Bedanya dibahas di materi Menangani galat.
! Cannot GET /menu | Tidak ada rute yang cocok. | Alamat atau metodenya berbeda. | Periksa ejaan rutenya, dan pastikan memakai `app.get`.
?? nd-express-pertama | tulis | API pertama | 35
Buat aplikasi Express di port 3000. GET `/api/kopi` menjawab JSON `{ "nama": "Kopi", "harga": 18000 }`.
```solve
import express from "express";

const app = express();

app.get("/api/kopi", (req, res) => {
  res.json({ nama: "Kopi", harga: 18000 });
});

app.listen(3000);
```
= fetch("http://localhost:3000/api/kopi").then((r) => r.json()) ==> {"nama":"Kopi","harga":18000}
= fetch("http://localhost:3000/lain").then((r) => r.status) ==> 404 :: Alamat lain tetap 404
* Mulai dengan `const app = express();`.
## nd-ex-rute | Rute dan parameter | params, query, dan pola alamat. | 7 | ex-routing,ex-pindah5
```node
import express from "express";
import { once } from "node:events";

const app = express();
app.get("/kategori/:jenis/menu/:id", (req, res) => {
  res.json({ params: req.params, query: req.query });
});
app.get("/berkas/*alamat", (req, res) => res.json(req.params.alamat));

const server = app.listen(3000);
await once(server, "listening");
const buka = async (x) => console.log(await (await fetch(`http://localhost:3000${x}`)).text());
await buka("/kategori/minuman/menu/7?ukuran=besar&es=1");
await buka("/berkas/foto/2026/kopi.png");
server.close();
```
: req.params :: Bagian alamat yang ditandai `:nama`. Selalu teks.
: req.query :: Isi sesudah tanda tanya. Teks, atau array kalau ditulis dua kali.
: *alamat :: Sisa alamat. Di Express 5, tanda bintang harus diberi nama.
### Query bisa berbentuk apa saja
`?tag=a&tag=b` menghasilkan array, bukan teks. Kalau kamu langsung memanggil `req.query.tag.toLowerCase()`, server gagal. Periksa dulu bentuknya.
```node
const q = { tag: ["a", "b"], hal: "2" };
const tag = [q.tag ?? []].flat();
const hal = Math.max(1, Number.parseInt(q.hal, 10) || 1);
console.log(tag, hal);
```
### Urutan rute itu penting
```banding js
app.get("/menu/:id", satuMenu);
app.get("/menu/terlaris", terlaris);
---
app.get("/menu/terlaris", terlaris);
app.get("/menu/:id", satuMenu);
---
Express memakai rute **pertama** yang cocok. `terlaris` dianggap sebagai `:id` kalau rutenya ditulis belakangan.
```
### Beberapa metode untuk satu alamat
```js
app.route("/api/menu")
  .get(daftar)
  .post(tambah);
```
! Missing parameter name | Pola alamatnya memakai bentuk lama. | `app.get("*", …)` hanya berlaku di Express 4. | Tulis `app.get("/*sisa", …)`, atau pakai `app.use(…)` tanpa alamat.
?? nd-ex-rute-urut | perbaiki | Rute yang tertutup | 25
`/menu/terlaris` menjawab `satu: terlaris`. Perbaiki urutannya supaya menjawab `terlaris!`.
```start
import express from "express";

const app = express();
app.get("/menu/:id", (req, res) => res.send(`satu: ${req.params.id}`));
app.get("/menu/terlaris", (req, res) => res.send("terlaris!"));
app.listen(3000);
```
```solve
import express from "express";

const app = express();
app.get("/menu/terlaris", (req, res) => res.send("terlaris!"));
app.get("/menu/:id", (req, res) => res.send(`satu: ${req.params.id}`));
app.listen(3000);
```
= fetch("http://localhost:3000/menu/terlaris").then((r) => r.text()) ==> "terlaris!"
= fetch("http://localhost:3000/menu/5").then((r) => r.text()) ==> "satu: 5"
* Rute yang lebih khusus ditulis lebih dulu.
## nd-middleware | Middleware | Fungsi yang dilewati setiap permintaan. | 8 | ex-middleware
**Middleware** adalah fungsi di antara permintaan dan jawaban. Bayangkan ban berjalan: setiap petugas memeriksa, lalu meneruskan ke petugas berikutnya dengan `next()`.
```node
import express from "express";
import { once } from "node:events";

const app = express();

app.use((req, res, next) => {
  res.on("finish", () => console.log(req.method, req.originalUrl, res.statusCode));
  next();
});
app.use(express.json());

const wajibMasuk = (req, res, next) => {
  if (req.get("Authorization") !== "Bearer rahasia") return res.status(401).json({ galat: "Masuk dulu" });
  req.pengguna = { nama: "Sabrina" };
  next();
};

app.get("/", (req, res) => res.send("halo"));
app.get("/profil", wajibMasuk, (req, res) => res.json(req.pengguna));

const server = app.listen(3000);
await once(server, "listening");
await fetch("http://localhost:3000/");
await fetch("http://localhost:3000/profil");
const r = await fetch("http://localhost:3000/profil", { headers: { Authorization: "Bearer rahasia" } });
console.log(await r.text());
server.close();
```
: app.use(f) :: Untuk semua permintaan sesudah baris ini.
: app.use("/admin", f) :: Hanya untuk alamat yang diawali `/admin`.
: app.get(alamat, f, tangani) :: Hanya untuk satu rute.
: next() :: Lanjut ke berikutnya.
: next(galat) :: Langsung ke penangan galat.
### Setiap middleware harus memilih
Panggil `next()`, atau kirim jawaban. Kalau tidak satu pun, permintaannya menggantung. Kalau dua-duanya, muncul galat “headers already sent”.
### Yang sudah tersedia
: express.json() :: Mengisi `req.body` dari JSON.
: express.urlencoded() :: Mengisi `req.body` dari formulir HTML.
: express.static("umum") :: Mengirim file dari folder.
### Urutan menentukan hasil
`express.json()` harus ada **sebelum** rute yang membaca `req.body`. Catatan harus paling atas. Penangan galat harus paling bawah.
! Cannot destructure property 'nama' of 'req.body' as it is undefined | Isinya belum dibaca. | Lupa `express.json()`, atau pengirim lupa header `Content-Type: application/json`. | Tambahkan `app.use(express.json())` di atas rute.
?? nd-middleware-kunci | tulis | Pemeriksa kunci | 40
Tulis middleware `periksaKunci`. Kalau header `X-Kunci` bukan `rahasia`, jawab status 401 dengan JSON `{ "galat": "Kunci salah" }`. Kalau benar, lanjutkan.
```start
import express from "express";

// Tulis periksaKunci di sini

const app = express();
app.get("/data", periksaKunci, (req, res) => res.json([1, 2, 3]));
app.listen(3000);
```
```solve
import express from "express";

function periksaKunci(req, res, next) {
  if (req.get("X-Kunci") !== "rahasia") return res.status(401).json({ galat: "Kunci salah" });
  next();
}

const app = express();
app.get("/data", periksaKunci, (req, res) => res.json([1, 2, 3]));
app.listen(3000);
```
= fetch("http://localhost:3000/data").then(async (r) => [r.status, await r.json()]) ==> [401,{"galat":"Kunci salah"}] :: Tanpa kunci ditolak
= fetch("http://localhost:3000/data", { headers: { "X-Kunci": "rahasia" }, signal: AbortSignal.timeout(400) }).then((r) => r.json()) ==> [1,2,3] :: Kunci yang benar diteruskan
* Parameternya `(req, res, next)`.
## nd-ex-isi | Memeriksa data kiriman | Validasi dengan Zod. | 8 | zod,ex-routing
Jangan percaya `req.body`. Orang bisa mengirim apa saja, termasuk harga negatif atau kolom tambahan seperti `admin: true`.
**Zod** menuliskan bentuk data yang benar, lalu memeriksanya.
```node
import { z } from "zod";

const MenuBaru = z.object({
  nama: z.string().trim().min(1, "Nama wajib diisi").max(50),
  harga: z.number().int().positive("Harga harus lebih dari 0"),
  pedas: z.boolean().default(false),
});

console.log(MenuBaru.parse({ nama: " Seblak ", harga: 15000, admin: true }));

const hasil = MenuBaru.safeParse({ nama: "", harga: -5 });
console.log(hasil.success);
console.log(z.flattenError(hasil.error).fieldErrors);
```
Perhatikan: spasinya dirapikan, `pedas` diisi nilai bawaan, dan `admin` dibuang.
: parse :: Mengembalikan data bersih, atau melempar galat.
: safeParse :: Mengembalikan `{ success, data }` atau `{ success, error }`.
: z.coerce.number() :: Mengubah teks menjadi angka dulu. Cocok untuk `req.query`.
: z.enum(["kecil", "besar"]) :: Hanya salah satu dari pilihan.
### Dipakai di Express
```node
import express from "express";
import { z } from "zod";
import { once } from "node:events";

const periksa = (bentuk) => (req, res, next) => {
  const hasil = bentuk.safeParse(req.body);
  if (!hasil.success) return res.status(422).json({ galat: z.flattenError(hasil.error).fieldErrors });
  req.body = hasil.data;
  next();
};

const app = express();
app.use(express.json());
app.post("/api/menu", periksa(z.object({ nama: z.string().min(1, "Nama wajib diisi"), harga: z.number("Harga harus angka") })), (req, res) => {
  res.status(201).json({ id: 1, ...req.body });
});

const server = app.listen(3000);
await once(server, "listening");
for (const isi of [{ nama: "Kopi", harga: 18000 }, { nama: "", harga: "mahal" }]) {
  const r = await fetch("http://localhost:3000/api/menu", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(isi) });
  console.log(r.status, await r.text());
}
server.close();
```
> Pemeriksaan di browser hanya untuk kenyamanan. Pemeriksaan di server yang menjaga datamu, karena orang bisa mengirim permintaan tanpa membuka halamanmu.
?? nd-ex-isi-bentuk | tulis | Bentuk pesanan | 40
Buat `Pesanan` dengan Zod: `menu` teks yang tidak kosong, `jumlah` bilangan bulat 1 sampai 20, dan `catatan` teks yang boleh tidak ada.
```solve
import { z } from "zod";

const Pesanan = z.object({
  menu: z.string().min(1),
  jumlah: z.number().int().min(1).max(20),
  catatan: z.string().optional(),
});
```
= Pesanan.safeParse({ menu: "Kopi", jumlah: 2 }).success ==> true
= Pesanan.safeParse({ menu: "Kopi", jumlah: 2, catatan: "tanpa gula" }).success ==> true
= Pesanan.safeParse({ menu: "", jumlah: 2 }).success ==> false :: Nama kosong ditolak
= [0, 21, 1.5, "2"].map((jumlah) => Pesanan.safeParse({ menu: "Kopi", jumlah }).success) ==> [false,false,false,false] :: Jumlah yang salah ditolak
* Bilangan bulat ditulis `z.number().int()`.
## nd-ex-galat | Menangani galat | Satu tempat untuk semua galat. | 7 | ex-galat,ex-pindah5
Penangan galat adalah middleware dengan **empat** parameter, ditulis paling akhir.
```node
import express from "express";
import { once } from "node:events";

class GalatHttp extends Error {
  constructor(status, pesan) { super(pesan); this.status = status; }
}

const app = express();
app.use(express.json());

app.get("/menu/:id", async (req) => {
  if (req.params.id === "9") throw new GalatHttp(404, "Menu tidak ada");
  throw new Error("kata sandi database salah");
});
app.post("/menu", (req, res) => res.json(req.body));

app.use((req, res) => res.status(404).json({ galat: "Alamat tidak ada" }));
app.use((galat, req, res, next) => {
  if (res.headersSent) return next(galat);
  const status = galat.status ?? 500;
  if (status >= 500) console.log("[catat di server]", galat.message);
  res.status(status).json({ galat: status >= 500 ? "Server bermasalah" : galat.message });
});

const server = app.listen(3000);
await once(server, "listening");
for (const alamat of ["/menu/9", "/menu/1", "/apa"]) {
  const r = await fetch(`http://localhost:3000${alamat}`);
  console.log(alamat, r.status, await r.text());
}
server.close();
```
1. Rute melempar galat, dan tidak mengurus jawabannya.
2. Middleware 404 menangkap alamat yang tidak cocok dengan rute mana pun.
3. Penangan galat memutuskan status dan pesannya.
Pengunjung hanya melihat “Server bermasalah”. Pesan aslinya tetap tercatat di server.
### Yang berubah di Express 5
: Fungsi async :: Promise yang gagal **otomatis** sampai ke penangan galat. Di versi 4 kamu harus menulis `try` dan `next(e)`.
: req.query :: Hanya bisa dibaca, tidak bisa diganti.
: req.body :: `undefined` kalau tidak dibaca. Dulu `{}`.
: app.listen(port, (galat) => …) :: Galat seperti port terpakai diberikan ke fungsi ini.
```banding js
app.use((galat, req, res) => {
  res.status(500).json({ galat: "…" });
});
---
app.use((galat, req, res, next) => {
  res.status(500).json({ galat: "…" });
});
---
Express mengenali penangan galat dari **jumlah** parameternya. Dengan tiga parameter, ia dianggap middleware biasa.
```
?? nd-ex-galat-pusat | tulis | Penangan galat terpusat | 40
Tambahkan penangan galat di akhir. Pakai `galat.status` kalau ada, atau 500. Isinya JSON `{ "galat": pesan }`. Untuk 500, pesannya harus `"Server bermasalah"`, bukan pesan asli.
```start
import express from "express";

const app = express();
app.get("/hilang", () => {
  throw Object.assign(new Error("Tidak ada"), { status: 404 });
});
app.get("/rusak", async () => {
  throw new Error("sandi database: 123");
});

// Tulis penangan galat di sini

app.listen(3000);
```
```solve
import express from "express";

const app = express();
app.get("/hilang", () => {
  throw Object.assign(new Error("Tidak ada"), { status: 404 });
});
app.get("/rusak", async () => {
  throw new Error("sandi database: 123");
});

app.use((galat, req, res, next) => {
  const status = galat.status ?? 500;
  res.status(status).json({ galat: status === 500 ? "Server bermasalah" : galat.message });
});

app.listen(3000);
```
= fetch("http://localhost:3000/hilang").then(async (r) => [r.status, await r.text()]) ==> [404,"{\"galat\":\"Tidak ada\"}"]
= fetch("http://localhost:3000/rusak").then(async (r) => [r.status, await r.text()]) ==> [500,"{\"galat\":\"Server bermasalah\"}"] :: Pesan rahasia tidak bocor
* Harus ada empat parameter, walaupun `next` tidak dipakai.
## nd-ex-susun | Menyusun proyek | Router dan pembagian lapisan. | 8 | ex-routing,ex-kinerja
Saat rutenya puluhan, satu file tidak lagi nyaman. `express.Router` memecahnya per topik.
```text
src/
  app.js            merakit middleware dan rute
  server.js         menyalakan server
  menu/
    menu.rute.js    alamat dan status HTTP
    menu.layanan.js aturan kedai
    menu.data.js    membaca dan menulis database
```
```js
// src/menu/menu.rute.js
import { Router } from "express";
import * as layanan from "./menu.layanan.js";

export const ruteMenu = Router();
ruteMenu.get("/", async (req, res) => res.json(await layanan.daftar()));
ruteMenu.post("/", async (req, res) => res.status(201).json(await layanan.tambah(req.body)));
```
```js
// src/app.js
import express from "express";
import { ruteMenu } from "./menu/menu.rute.js";

export const app = express();
app.use(express.json());
app.use("/api/menu", ruteMenu);
```
```js
// src/server.js
import { app } from "./app.js";
app.listen(process.env.PORT ?? 3000);
```
### Mengapa app dan server dipisah?
Tes mengimpor `app` tanpa menyalakan port 3000. Cara mengujinya ada di materi Menguji API.
### Tugas setiap lapisan
: Rute :: Hanya tahu HTTP. Membaca `req`, memanggil layanan, memilih status.
: Layanan :: Aturan kedai, misalnya “harga tidak boleh turun lebih dari 50%”. Tidak tahu `req` dan `res`.
: Data :: Hanya tahu SQL. Mudah diganti kalau pindah database.
### Merakit dengan bahan dari luar
```node
import express, { Router } from "express";
import { once } from "node:events";

function buatRuteMenu(gudang) {
  const rute = Router();
  rute.get("/", async (req, res) => res.json(await gudang.semua()));
  return rute;
}

function buatApp({ gudang }) {
  const app = express();
  app.use("/api/menu", buatRuteMenu(gudang));
  return app;
}

const palsu = { semua: async () => [{ nama: "Kopi" }] };
const server = buatApp({ gudang: palsu }).listen(3000);
await once(server, "listening");
console.log(await (await fetch("http://localhost:3000/api/menu")).json());
server.close();
```
Gudang diberikan dari luar. Di tes, kamu memberi gudang palsu. Di server, gudang sungguhan.
> Untuk proyek kecil, satu file 150 baris lebih mudah dibaca daripada sepuluh folder. Pecah saat memang sudah terasa sesak.
?? nd-ex-susun-router | isi | Memasang router | 30
Lengkapi supaya GET `/api/pesanan/` dan `/api/pesanan/7` dijawab oleh router.
```start
import express, { ___ } from "express";

const pesanan = ___();
pesanan.get("___", (req, res) => res.json([]));
pesanan.get("/:id", (req, res) => res.json({ id: Number(req.params.id) }));

const app = express();
app.___("/api/pesanan", pesanan);
app.listen(3000);
```
```solve
import express, { Router } from "express";

const pesanan = Router();
pesanan.get("/", (req, res) => res.json([]));
pesanan.get("/:id", (req, res) => res.json({ id: Number(req.params.id) }));

const app = express();
app.use("/api/pesanan", pesanan);
app.listen(3000);
```
= fetch("http://localhost:3000/api/pesanan").then((r) => r.json()) ==> []
= fetch("http://localhost:3000/api/pesanan/7").then((r) => r.json()) ==> {"id":7}
* Alamat di dalam router dihitung sesudah `/api/pesanan`.
## nd-rest | Merancang API | Alamat, status, dan pembagian halaman. | 8 | mdn-status,ex-routing
API yang rapi bisa ditebak pemakainya. Aturannya sederhana: alamat adalah **benda**, metode adalah **kerja**.
: GET /api/menu :: Daftar menu.
: POST /api/menu :: Membuat menu. Jawab 201 dan header `Location`.
: GET /api/menu/7 :: Satu menu. 404 kalau tidak ada.
: PATCH /api/menu/7 :: Mengubah sebagian.
: DELETE /api/menu/7 :: Menghapus. Jawab 204 tanpa isi.
: GET /api/menu/7/ulasan :: Ulasan milik menu 7.
```banding text
POST /api/hapusMenu?id=7
GET  /api/getAllMenu
---
DELETE /api/menu/7
GET    /api/menu
---
Kata kerjanya sudah ada di metode, jadi tidak perlu diulang di alamat.
```
### CRUD lengkap
```node
import express from "express";
import { once } from "node:events";

const app = express();
app.use(express.json());
const menu = new Map([[1, { id: 1, nama: "Kopi", harga: 18000 }]]);
let nomor = 1;

app.param("id", (req, res, next, id) => {
  req.menu = menu.get(Number(id));
  if (!req.menu) return res.status(404).json({ galat: "Menu tidak ada" });
  next();
});
app.get("/api/menu", (req, res) => res.json([...menu.values()]));
app.post("/api/menu", (req, res) => {
  const baru = { id: ++nomor, nama: req.body.nama, harga: req.body.harga };
  menu.set(baru.id, baru);
  res.status(201).location(`/api/menu/${baru.id}`).json(baru);
});
app.patch("/api/menu/:id", (req, res) => {
  if (req.body.harga !== undefined) req.menu.harga = req.body.harga;
  res.json(req.menu);
});
app.delete("/api/menu/:id", (req, res) => {
  menu.delete(req.menu.id);
  res.sendStatus(204);
});

const server = app.listen(3000);
await once(server, "listening");
const kirim = async (method, alamat, isi) => {
  const r = await fetch(`http://localhost:3000/api/menu${alamat}`, { method, headers: { "Content-Type": "application/json" }, body: isi && JSON.stringify(isi) });
  console.log(method, r.status, await r.text());
};
await kirim("POST", "", { nama: "Teh", harga: 10000 });
await kirim("PATCH", "/2", { harga: 12000 });
await kirim("DELETE", "/1");
await kirim("GET", "/1");
await kirim("GET", "");
server.close();
```
### Jangan mengirim semuanya sekaligus
Daftar yang terus bertambah harus dibagi per halaman, dan ukurannya dibatasi.
```node
function halaman(daftar, { hal = "1", ukuran = "10" }) {
  const n = Math.max(1, Number.parseInt(hal, 10) || 1);
  const per = Math.min(100, Math.max(1, Number.parseInt(ukuran, 10) || 10));
  return { data: daftar.slice((n - 1) * per, n * per), hal: n, total: daftar.length, jumlahHalaman: Math.ceil(daftar.length / per) };
}

const daftar = Array.from({ length: 25 }, (_, i) => i + 1);
console.log(halaman(daftar, { hal: "3" }));
console.log(halaman(daftar, { ukuran: "999999" }).data.length);
```
### Bentuk galat yang seragam
Pilih satu bentuk, misalnya `{ "galat": { "kode": "…", "pesan": "…" } }`, lalu pakai di mana saja. Pemakai API cukup menulis satu penangan.
?? nd-rest-hapus | tulis | Menghapus dengan benar | 40
Tambahkan rute DELETE `/api/menu/:id`. Kalau ada, hapus dari `menu` dan jawab 204 tanpa isi. Kalau tidak ada, jawab 404.
```start
import express from "express";

const menu = new Map([[1, "Kopi"], [2, "Teh"]]);
const app = express();
app.get("/api/menu", (req, res) => res.json([...menu.values()]));

// Tulis rute hapus di sini

app.listen(3000);
```
```solve
import express from "express";

const menu = new Map([[1, "Kopi"], [2, "Teh"]]);
const app = express();
app.get("/api/menu", (req, res) => res.json([...menu.values()]));

app.delete("/api/menu/:id", (req, res) => {
  const ada = menu.delete(Number(req.params.id));
  res.sendStatus(ada ? 204 : 404);
});

app.listen(3000);
```
= fetch("http://localhost:3000/api/menu/1", { method: "DELETE" }).then((r) => r.status) ==> 204
= fetch("http://localhost:3000/api/menu/1", { method: "DELETE" }).then((r) => r.status) ==> 404 :: Menghapus lagi menghasilkan 404
= fetch("http://localhost:3000/api/menu").then((r) => r.json()) ==> ["Teh"]
* `Map.delete` mengembalikan `true` kalau isinya memang ada.
?? nd-rest-halaman | tulis | Membagi halaman | 40
Tulis `potong(daftar, hal, per)` yang mengembalikan isi halaman ke-`hal` (mulai dari 1). `per` tidak boleh lebih dari 50.
```solve
function potong(daftar, hal, per) {
  const n = Math.min(per, 50);
  return daftar.slice((hal - 1) * n, hal * n);
}
```
= potong([1, 2, 3, 4, 5], 2, 2) ==> [3,4]
= potong([1, 2, 3, 4, 5], 3, 2) ==> [5]
= potong(Array.from({ length: 200 }, (_, i) => i), 1, 1000).length ==> 50 :: Dibatasi 50
* `slice(mulai, sampai)` tidak ikut mengambil `sampai`.
## nd-unggah | File statis dan unggahan | express.static dan multer. | 7 | ex-statis,multer
### Mengirim file dari folder
```node
import express from "express";
import { mkdirSync, writeFileSync } from "node:fs";
import { once } from "node:events";

mkdirSync("umum", { recursive: true });
writeFileSync("umum/gaya.css", "body { margin: 0 }");

const app = express();
app.use("/aset", express.static("umum", { maxAge: "1d" }));

const server = app.listen(3000);
await once(server, "listening");
const r = await fetch("http://localhost:3000/aset/gaya.css");
console.log(r.status, r.headers.get("content-type"), r.headers.get("cache-control"));
console.log((await fetch("http://localhost:3000/aset/..%2fpackage.json")).status);
server.close();
```
Jenis isi, cache, dan pemeriksaan alamat sudah diurus. Jangan pernah membagikan folder proyekmu, karena di dalamnya ada `.env`.
### Menerima unggahan
Formulir dengan file memakai `multipart/form-data`. Paket `multer` membacanya.
```bash
npm install multer
```
```js
// unggah.mjs
import express from "express";
import multer from "multer";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { once } from "node:events";

const terima = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2_000_000, files: 1 } });
const PNG = Buffer.from("89504e470d0a1a0a", "hex");
await mkdir("unggahan", { recursive: true });

const app = express();
app.post("/foto", terima.single("foto"), async (req, res) => {
  if (!req.file) return res.status(400).json({ galat: "Pilih satu foto" });
  if (!req.file.buffer.subarray(0, 8).equals(PNG)) return res.status(415).json({ galat: "Hanya PNG" });
  const nama = `${randomUUID()}.png`;
  await writeFile(`unggahan/${nama}`, req.file.buffer);
  res.status(201).json({ ukuran: req.file.size });
});

const server = app.listen(3000);
await once(server, "listening");
for (const isi of [Buffer.concat([PNG, Buffer.alloc(92)]), "bukan gambar"]) {
  const data = new FormData();
  data.append("foto", new Blob([isi]), "../../jahat.png");
  const r = await fetch("http://localhost:3000/foto", { method: "POST", body: data });
  console.log(r.status, await r.text());
}
server.close();
```
```out
201 {"ukuran":100}
415 {"galat":"Hanya PNG"}
```
### Aturan unggahan yang aman
1. Batasi ukuran dan jumlah file.
2. Buat **nama baru** sendiri. Jangan memakai nama dari pengunjung.
3. Periksa isinya, bukan akhirannya.
4. Simpan di luar folder yang dibagikan, atau di penyimpanan objek seperti S3.
5. Jangan pernah menjalankan file yang diunggah.
! MulterError: File too large | Filenya melewati `fileSize`. | Batasnya terlalu kecil, atau filenya memang besar. | Tangkap di penangan galat, lalu jawab 413.
?? nd-unggah-png | tulis | Benarkah ini PNG? | 30
Tulis `iniPng(data)`. `data` berupa Buffer. Kembalikan `true` kalau delapan byte pertamanya `89504e470d0a1a0a` (hex).
```solve
const TANDA = Buffer.from("89504e470d0a1a0a", "hex");

function iniPng(data) {
  return data.subarray(0, 8).equals(TANDA);
}
```
= iniPng(Buffer.from("89504e470d0a1a0a0000", "hex")) ==> true
= iniPng(Buffer.from("ffd8ffe000104a46", "hex")) ==> false :: Ini JPEG
= iniPng(Buffer.from("PNG")) ==> false
* `Buffer.from(teks, "hex")` membuat tandanya.
## nd-fastify | Fastify dan kerangka lain | Kapan memilih yang bukan Express. | 6 | fastify,ex-hello
Express bukan satu-satunya pilihan. **Fastify** memeriksa data dengan skema, menulis catatan sendiri, dan menyusun JSON lebih cepat.
```bash
npm install fastify
```
```js
// fastify.mjs
import Fastify from "fastify";

const app = Fastify();

app.post("/api/menu", {
  schema: {
    body: {
      type: "object",
      required: ["nama", "harga"],
      properties: { nama: { type: "string", minLength: 1 }, harga: { type: "integer", minimum: 1 } },
    },
  },
}, async (req, reply) => {
  reply.code(201);
  return { id: 1, ...req.body };
});

for (const payload of [{ nama: "Kopi", harga: 18000 }, { nama: "Kopi", harga: 0 }]) {
  const r = await app.inject({ method: "POST", url: "/api/menu", payload });
  console.log(r.statusCode, r.body);
}
```
```out
201 {"id":1,"nama":"Kopi","harga":18000}
400 {"statusCode":400,"code":"FST_ERR_VALIDATION","error":"Bad Request","message":"body/harga must be >= 1"}
```
: schema :: Pemeriksaan data ditulis di rutenya. Yang salah ditolak sebelum fungsimu dipanggil.
: return data :: Hasil fungsi async langsung menjadi jawaban.
: app.inject :: Menguji rute tanpa menyalakan port.
### Perbandingan singkat
: Express :: Paling banyak contoh dan paket. Cocok untuk belajar dan proyek kecil sampai sedang.
: Fastify :: Lebih cepat, validasi dan catatan sudah ada. Cocok untuk API.
: Hono :: Sangat kecil, dan berjalan juga di Bun, Deno, dan Cloudflare Workers.
: NestJS :: Aturannya banyak dan memakai TypeScript. Cocok untuk tim besar.
Konsepnya sama di semuanya: rute, middleware, pemeriksaan data, dan penangan galat. Setelah paham satu, pindah ke yang lain hanya soal membaca dokumentasi.
> Jangan memilih hanya karena angka kecepatan. Di aplikasi sungguhan, yang paling lama hampir selalu database.
?? nd-fastify-skema | isi | Skema pesanan | 25
Lengkapi skema supaya `menu` wajib berupa teks, dan `jumlah` bilangan bulat paling sedikit 1. Latihan ini memeriksa isi skemanya.
```start
const skema = {
  type: "object",
  ___: ["menu", "jumlah"],
  properties: {
    menu: { type: "___" },
    jumlah: { type: "___", ___: 1 },
  },
};
```
```solve
const skema = {
  type: "object",
  required: ["menu", "jumlah"],
  properties: {
    menu: { type: "string" },
    jumlah: { type: "integer", minimum: 1 },
  },
};
```
= skema ==> {"type":"object","required":["menu","jumlah"],"properties":{"menu":{"type":"string"},"jumlah":{"type":"integer","minimum":1}}} :: Skemanya lengkap
* “Wajib” dalam bahasa Inggris adalah `required`.
