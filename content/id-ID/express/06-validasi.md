# Memeriksa data
## ej-skema | Satu pemeriksa untuk semua bagian | body, params, dan query sekaligus. | 8 | zod,zod-api
Di materi Node.js kamu memeriksa `req.body` dengan Zod. Sekarang buat satu middleware untuk ketiga sumber data.
```node
import express from "express";
import { once } from "node:events";
import { z } from "zod";

const periksa = (skema) => (req, res, next) => {
  const bersih = {}, galat = {};
  for (const [bagian, bentuk] of Object.entries(skema)) {
    const hasil = bentuk.safeParse(req[bagian]);
    if (hasil.success) bersih[bagian] = hasil.data;
    else galat[bagian] = z.flattenError(hasil.error).fieldErrors;
  }
  if (Object.keys(galat).length) return res.status(422).json({ kode: "DATA_SALAH", galat });
  req.bersih = bersih;
  next();
};

const app = express();
app.use(express.json());
app.get("/menu", periksa({
  query: z.object({
    kata: z.string().trim().max(50).default(""),
    halaman: z.coerce.number().int().min(1).default(1),
    urut: z.enum(["nama", "harga"]).default("nama"),
  }),
}), (req, res) => res.json(req.bersih.query));

app.put("/menu/:id", periksa({
  params: z.object({ id: z.coerce.number().int().positive() }),
  body: z.object({ nama: z.string().trim().min(1), harga: z.number().int().min(0) }),
}), (req, res) => res.json(req.bersih));

const server = app.listen(3000);
await once(server, "listening");
const kirim = async (method, alamat, isi) => {
  const r = await fetch(`http://localhost:3000${alamat}`, { method, headers: { "Content-Type": "application/json" }, body: isi && JSON.stringify(isi) });
  console.log(r.status, await r.text());
};
await kirim("GET", "/menu?kata=+kopi+&halaman=2");
await kirim("GET", "/menu?urut=sandi");
await kirim("PUT", "/menu/3", { nama: "Kopi", harga: 18000, admin: true });
await kirim("PUT", "/menu/abc", { nama: "" });
server.close();
```
: req.bersih :: Hasil yang sudah diperiksa. `req.query` tidak bisa diganti di Express 5, jadi simpan di tempat lain.
: z.coerce.number() :: Teks dari alamat diubah menjadi angka dulu.
: default(…) :: Dipakai kalau isiannya tidak dikirim.
Rutenya hanya membaca `req.bersih`. Kalau ada yang memakai `req.body` langsung, itu tanda pemeriksaannya terlewat.
### 400 atau 422
Keduanya dipakai orang. Yang umum: 400 untuk JSON yang rusak, 422 untuk JSON yang sah dengan nilai yang salah. Pilih satu cara, lalu konsisten.
! ZodError tidak tertangkap | `parse` melempar galat. | Memakai `parse` tanpa penangan galat yang mengenal Zod. | Pakai `safeParse`, atau terjemahkan `ZodError` di penangan galat.
?? ej-skema-query | tulis | Skema pencarian | 35
Buat skema `Cari` dengan Zod: `kata` teks yang dirapikan spasinya dengan bawaan `""`, dan `batas` bilangan bulat 1 sampai 50 yang datang sebagai teks, dengan bawaan 10.
```solve
import { z } from "zod";

const Cari = z.object({
  kata: z.string().trim().default(""),
  batas: z.coerce.number().int().min(1).max(50).default(10),
});
```
= Cari.parse({}) ==> {"kata":"","batas":10}
= Cari.parse({ kata: " teh ", batas: "5" }) ==> {"kata":"teh","batas":5}
= ["0", "51", "abc", "2.5"].map((batas) => Cari.safeParse({ batas }).success) ==> [false,false,false,false]
* Angka dari alamat datang sebagai teks. Pakai `z.coerce`.
## ej-pesan | Pesan yang membantu | Bahasa Indonesia, dan aturan antar-isian. | 7 | zod-pesan,zod-format
Tulis pesan yang memberi tahu cara memperbaikinya.
```node
import { z } from "zod";

const Reservasi = z.object({
  nama: z.string("Nama wajib diisi").trim().min(2, "Nama paling sedikit 2 huruf"),
  orang: z.number("Jumlah orang harus angka").int().min(1, "Paling sedikit 1 orang").max(20, "Paling banyak 20 orang"),
  mulai: z.iso.time("Jam ditulis seperti 18:30"),
  selesai: z.iso.time("Jam ditulis seperti 18:30"),
}).refine((r) => r.selesai > r.mulai, { path: ["selesai"], error: "Jam selesai harus setelah jam mulai" });

const contoh = [
  { nama: "R", orang: "dua", mulai: "18.30", selesai: "20:00" },
  { nama: "Sabrina", orang: 4, mulai: "20:00", selesai: "18:30" },
];
for (const isi of contoh) console.log(z.flattenError(Reservasi.safeParse(isi).error).fieldErrors);
```
: refine :: Aturan yang melibatkan beberapa isian. Baru berjalan kalau setiap isiannya sudah benar.
: path :: Isian mana yang mendapat pesannya.
### Pesan bawaan dalam bahasa Indonesia
```node
import { z } from "zod";

z.config(z.locales.id());
const hasil = z.object({ harga: z.number().min(1000), jenis: z.enum(["es", "panas"]) }).safeParse({ harga: 5, jenis: "hangat" });
for (const masalah of hasil.error.issues) console.log(masalah.path.join("."), "=>", masalah.message);
```
Cukup sekali di awal program. Pesan yang kamu tulis sendiri tetap didahulukan.
### Semua kesalahan sekaligus
Kirim seluruh pesan dalam satu jawaban, dikelompokkan per isian. Pengguna tidak perlu menekan "Kirim" lima kali untuk menemukan lima kesalahan.
?? ej-pesan-sandi | tulis | Sandi yang diulang | 35
Buat skema `Daftar`: `sandi` paling sedikit 12 huruf, dan `ulangi` harus sama. Kalau berbeda, pesannya `Sandi tidak sama` di isian `ulangi`.
```solve
import { z } from "zod";

const Daftar = z.object({
  sandi: z.string().min(12),
  ulangi: z.string(),
}).refine((d) => d.sandi === d.ulangi, { path: ["ulangi"], error: "Sandi tidak sama" });
```
= Daftar.safeParse({ sandi: "kopi-susu-gula", ulangi: "kopi-susu-gula" }).success ==> true
= Daftar.safeParse({ sandi: "kopi-susu-gula", ulangi: "beda" }).error.issues.map((x) => [x.path[0], x.message]) ==> [["ulangi","Sandi tidak sama"]]
= Daftar.safeParse({ sandi: "pendek", ulangi: "pendek" }).success ==> false
* `refine` dipasang setelah `z.object({...})`.
## ej-ubah-sebagian | Mengubah sebagian | PATCH, isian tak dikenal, dan nilai kosong. | 7 | zod-api
PATCH hanya membawa isian yang berubah. Bedakan tiga keadaan: tidak dikirim, dikirim `null`, dan dikirim nilainya.
```node
import { z } from "zod";

const Menu = z.object({
  nama: z.string().trim().min(1),
  harga: z.number().int().min(0),
  catatan: z.string().max(200).nullable(),
});
const UbahMenu = Menu.partial().strict().refine((x) => Object.keys(x).length > 0, "Tidak ada yang diubah");

const lama = { id: 1, nama: "Kopi", harga: 18000, catatan: "tanpa gula" };
for (const isi of [{ harga: 20000 }, { catatan: null }, {}, { hargaa: 1 }]) {
  const hasil = UbahMenu.safeParse(isi);
  console.log(hasil.success ? { ...lama, ...hasil.data } : hasil.error.issues[0].message);
}
```
: partial() :: Semua isian boleh tidak ada.
: strict() :: Isian yang tidak dikenal ditolak. Salah ketik jadi langsung ketahuan.
: nullable() :: Boleh `null`, artinya dikosongkan dengan sengaja.
Tanpa `strict()`, isian asing hanya dibuang diam-diam.
### Jebakan default di PATCH
```banding js
const Menu = z.object({ nama: z.string(), tersedia: z.boolean().default(true) });
const Ubah = Menu.partial();
---
const Menu = z.object({ nama: z.string(), tersedia: z.boolean() });
const Baru = Menu.extend({ tersedia: z.boolean().default(true) });
const Ubah = Menu.partial();
---
Di skema kiri, mengirim `{ nama }` saja ikut mengisi `tersedia: true`. Menu yang sengaja disembunyikan menjadi tampil lagi. Taruh `default` di skema untuk data baru saja.
```
```node
import { z } from "zod";
const Ubah = z.object({ nama: z.string(), tersedia: z.boolean().default(true) }).partial();
console.log(Ubah.parse({ nama: "Kopi" }));
```
?? ej-ubah-sebagian-patch | tulis | Rute PATCH | 35
Lengkapi PATCH `/menu`. Terima hanya `nama` (teks tidak kosong) dan `harga` (bilangan bulat, paling kecil 0), keduanya boleh tidak ada, dan isian lain ditolak dengan 422. Kalau benar, gabungkan ke `menu` dan kirim hasilnya.
```start
import express from "express";
import { z } from "zod";

const app = express();
app.use(express.json());
const menu = { id: 1, nama: "Kopi", harga: 18000 };

// Tulis skema dan rutenya di sini

app.listen(3000);
```
```solve
import express from "express";
import { z } from "zod";

const app = express();
app.use(express.json());
const menu = { id: 1, nama: "Kopi", harga: 18000 };

const Ubah = z.object({ nama: z.string().min(1), harga: z.number().int().min(0) }).partial().strict();
app.patch("/menu", (req, res) => {
  const hasil = Ubah.safeParse(req.body);
  if (!hasil.success) return res.status(422).json({ galat: hasil.error.issues[0].message });
  res.json(Object.assign(menu, hasil.data));
});

app.listen(3000);
```
= (async () => { const kirim = (isi) => fetch("http://localhost:3000/menu", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(isi) }); const a = await kirim({ harga: 20000 }); const b = await kirim({ id: 9 }); const c = await kirim({ harga: -1 }); return [await a.json(), b.status, c.status]; })() ==> [{"id":1,"nama":"Kopi","harga":20000},422,422]
* `.partial()` lalu `.strict()`.
## ej-keluar | Memilih yang dikirim | Kolom rahasia, dan bentuk yang tetap. | 6 | zod-api,owasp-api3
Pemeriksaan tidak hanya untuk data masuk. `SELECT *` lalu `res.json(pengguna)` mengirim **semua** kolom, termasuk sandi dan catatan internal.
```node
import { z } from "zod";

const PenggunaUmum = z.object({ id: z.number(), nama: z.string(), bergabung: z.date().transform((t) => t.toISOString().slice(0, 10)) });
const dariDatabase = { id: 1, nama: "Sabrina", email: "sabrina@contoh.id", sandi: "scrypt$…", bergabung: new Date("2026-01-05T00:00:00Z") };

console.log(PenggunaUmum.parse(dariDatabase));
console.log(z.array(PenggunaUmum).parse([dariDatabase]).length);
```
Skema ini bekerja sebagai **saringan**. Kolom baru di tabel tidak ikut terkirim sampai kamu menambahkannya dengan sengaja.
Tanpa Zod pun bisa, dengan fungsi kecil:
```js
const penggunaUmum = ({ id, nama }) => ({ id, nama });
res.json(daftar.map(penggunaUmum));
```
### Bentuk berbeda untuk pembaca berbeda
: Pengunjung lain :: `id` dan `nama`.
: Pemilik akun :: Ditambah `email`.
: Admin :: Ditambah peran dan waktu masuk terakhir.
Buat satu skema atau fungsi untuk masing-masing. Jangan mengirim semuanya lalu menyembunyikan di frontend, karena siapa pun bisa membuka tab Network.
?? ej-keluar-saring | tulis | Saring sebelum dikirim | 25
GET `/pengguna` mengirim semua kolom. Kirim hanya `id` dan `nama` untuk setiap orang.
```start
import express from "express";

const app = express();
const pengguna = [
  { id: 1, nama: "Sabrina", sandi: "a" },
  { id: 2, nama: "Raihan", sandi: "b" },
];
app.get("/pengguna", (req, res) => res.json(pengguna));
app.listen(3000);
```
```solve
import express from "express";

const app = express();
const pengguna = [
  { id: 1, nama: "Sabrina", sandi: "a" },
  { id: 2, nama: "Raihan", sandi: "b" },
];
app.get("/pengguna", (req, res) => res.json(pengguna.map(({ id, nama }) => ({ id, nama }))));
app.listen(3000);
```
= fetch("http://localhost:3000/pengguna").then((r) => r.json()) ==> [{"id":1,"nama":"Sabrina"},{"id":2,"nama":"Raihan"}]
* Pakai `map` dan ambil dua isian saja.
## ej-openapi | Dokumentasi dari skema | OpenAPI dan Swagger UI. | 7 | zod-json,swagger-ui
Skema yang sudah kamu tulis bisa menjadi dokumentasi. Dengan begitu dokumennya tidak pernah tertinggal dari kodenya.
```node
import { z } from "zod";

const MenuBaru = z.object({
  nama: z.string().min(1).max(50),
  harga: z.number().int().min(0).describe("Dalam rupiah"),
  pedas: z.boolean().default(false),
});
console.log(JSON.stringify(z.toJSONSchema(MenuBaru, { io: "input" }), null, 1));
```
: z.toJSONSchema :: Mengubah skema Zod menjadi JSON Schema, yang dipakai OpenAPI 3.1 dan 3.2.
: io: "input" :: Bentuk sebelum `default` diisi, jadi `pedas` tidak wajib.
Rangkai menjadi satu dokumen, lalu tampilkan:
```bash
npm install swagger-ui-express
```
```js
// server.js
import express from "express";
import swaggerUi from "swagger-ui-express";
import { z } from "zod";

const MenuBaru = z.object({ nama: z.string().min(1), harga: z.number().int().min(0) });
const dokumen = {
  openapi: "3.1.0",
  info: { title: "API Kedai Sabrina", version: "1.0.0" },
  paths: {
    "/api/menu": {
      post: {
        summary: "Menambah menu",
        requestBody: { required: true, content: { "application/json": { schema: z.toJSONSchema(MenuBaru, { io: "input" }) } } },
        responses: { 201: { description: "Berhasil dibuat" }, 422: { description: "Data salah" } },
      },
    },
  },
};

const app = express();
app.get("/openapi.json", (req, res) => res.json(dokumen));
app.use("/dokumen", swaggerUi.serve, swaggerUi.setup(dokumen));
app.listen(3000);
```
```bash
curl http://localhost:3000/openapi.json | head -c 90; echo
curl -o /dev/null -w '%{http_code} %{content_type}\n' http://localhost:3000/dokumen/
```
```out
{"openapi":"3.1.0","info":{"title":"API Kedai Sabrina","version":"1.0.0"},"paths":{"/api/menu
200 text/html; charset=utf-8
```
Buka `/dokumen` di browser. Setiap rute bisa dicoba langsung dari halaman itu.
### Kegunaan lain
Dari `openapi.json`, alat seperti `openapi-typescript` bisa membuat tipe untuk frontend. Kalau nama isian berubah, TypeScript langsung menunjukkan bagian yang harus diperbaiki.
> Kalau API-nya bukan untuk umum, lindungi halaman dokumennya atau matikan di produksi.
?? ej-openapi-wajib | tulis | Skema menjadi JSON Schema | 25
Buat skema `Pesanan` dengan `menuId` (angka) dan `catatan` (teks, boleh tidak ada). Simpan hasil `z.toJSONSchema` di `bentuk`.
```solve
import { z } from "zod";

const Pesanan = z.object({ menuId: z.number(), catatan: z.string().optional() });
const bentuk = z.toJSONSchema(Pesanan);
```
= bentuk.required ==> ["menuId"]
= bentuk.properties.catatan ==> {"type":"string"}
* Isian yang boleh tidak ada memakai `.optional()`.
