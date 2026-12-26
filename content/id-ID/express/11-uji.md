# Pengujian dan TypeScript
## ej-supertest | Menguji rute | node:test, supertest, dan aplikasi tanpa port. | 8 | supertest,nd-tes
**Supertest** mengirim permintaan ke aplikasimu tanpa perlu menyalakannya di port tertentu.
```bash
npm install --save-dev supertest
```
```js
// app.js
import express from "express";

export function buatApp({ gudang }) {
  const app = express();
  app.use(express.json());
  app.get("/api/menu/:id", async (req, res) => {
    const menu = await gudang.cari(Number(req.params.id));
    if (!menu) return res.status(404).json({ galat: "Menu tidak ada" });
    res.json(menu);
  });
  app.post("/api/menu", async (req, res) => {
    if (typeof req.body?.nama !== "string") return res.status(422).json({ galat: "Nama wajib diisi" });
    res.status(201).json(await gudang.tambah({ nama: req.body.nama }));
  });
  app.use((err, req, res, next) => res.status(err.status ?? 500).json({ galat: err.status ? err.message : "Ada masalah di server" }));
  return app;
}
```
```js
// app.test.js
import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import request from "supertest";
import { buatApp } from "./app.js";

describe("menu", () => {
  let app, data;
  beforeEach(() => {
    data = [{ id: 1, nama: "Kopi" }];
    app = buatApp({ gudang: {
      cari: async (id) => data.find((m) => m.id === id),
      tambah: async (m) => { const baru = { id: data.length + 1, ...m }; data.push(baru); return baru; },
    } });
  });

  it("mengambil satu menu", () => request(app).get("/api/menu/1").expect(200, { id: 1, nama: "Kopi" }));
  it("menjawab 404 untuk yang tidak ada", () => request(app).get("/api/menu/9").expect(404));
  it("menambah menu", async () => {
    const r = await request(app).post("/api/menu").send({ nama: "Teh" }).expect(201).expect("Content-Type", /json/);
    assert.equal(r.body.id, 2);
    assert.equal(data.length, 2);
  });
  it("menolak tanpa nama", async () => {
    await request(app).post("/api/menu").send({}).expect(422);
    assert.equal(data.length, 1);
  });
  it("tidak membocorkan galat dalam", async () => {
    app = buatApp({ gudang: { cari: async () => { throw new Error("sandi: 123"); } } });
    const r = await request(app).get("/api/menu/1").expect(500);
    assert.doesNotMatch(r.text, /123/);
  });
});
```
```bash
node --test --test-reporter=spec | grep -vE 'duration_ms|^$' | sed -E 's/ \([0-9.]+ms\)//'
```
```out
▶ menu
  ✔ mengambil satu menu
  ✔ menjawab 404 untuk yang tidak ada
  ✔ menambah menu
  ✔ menolak tanpa nama
  ✔ tidak membocorkan galat dalam
✔ menu
ℹ tests 5
ℹ suites 1
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```
: request(app) :: Menerima aplikasinya, bukan alamatnya.
: expect(200, isi) :: Memeriksa status dan isi sekaligus.
: beforeEach :: Data dan aplikasi baru untuk setiap tes, jadi urutannya tidak berpengaruh.
### Yang wajib dites
- Jalan yang benar, dan setiap jawaban gagal.
- Yang **tidak** boleh terjadi: data tidak bertambah, rahasia tidak ikut terkirim.
- Izin: orang lain mendapat 404 atau 403.
Tanpa Supertest pun bisa: `app.listen(0)` memberi port kosong, lalu pakai `fetch`. Caranya ada di materi Node.js.
?? ej-supertest-tulis | tulis | Tes untuk rute | 30
Tulis satu tes bernama `menu yang tidak ada` dengan `it`: GET `/api/menu/99` harus menjawab 404.
```start
import { it } from "node:test";
import request from "supertest";
import { buatApp } from "./app.js";

const app = buatApp();

// Tulis tesnya di sini
```
```solve
import { it } from "node:test";
import request from "supertest";
import { buatApp } from "./app.js";

const app = buatApp();

it("menu yang tidak ada", () => request(app).get("/api/menu/99").expect(404));
```
~ it("menu yang tidak ada" :: Nama tesnya sesuai
~ request(app).get("/api/menu/99") :: Mengirim GET
~ .expect(404) :: Memeriksa status
* Kembalikan promisenya, atau pakai `await` di fungsi async.
## ej-uji-sesi | Menguji login dan database | Agen yang mengingat cookie, dan database sementara. | 7 | supertest,nd-sqlite
`request.agent(app)` menyimpan cookie antarpermintaan, seperti browser.
```js
// app.js
import express from "express";
import session from "express-session";
import { DatabaseSync } from "node:sqlite";

export function buatApp() {
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE pesanan (id INTEGER PRIMARY KEY, pemilik TEXT, menu TEXT)");
  const app = express();
  app.use(express.json(), session({ secret: "khusus-tes", resave: false, saveUninitialized: false }));
  app.post("/masuk", (req, res) => { req.session.nama = req.body.nama; res.sendStatus(204); });
  app.use((req, res, next) => (req.session.nama ? next() : res.sendStatus(401)));
  app.post("/pesanan", (req, res) => res.status(201).json(db.prepare("INSERT INTO pesanan (pemilik, menu) VALUES (?, ?) RETURNING id").get(req.session.nama, req.body.menu)));
  app.get("/pesanan/:id", (req, res) => {
    const p = db.prepare("SELECT id, menu FROM pesanan WHERE id = ? AND pemilik = ?").get(req.params.id, req.session.nama);
    p ? res.json(p) : res.sendStatus(404);
  });
  return app;
}
```
```js
// pesanan.test.js
import { it } from "node:test";
import request from "supertest";
import { buatApp } from "./app.js";

const masuk = async (app, nama) => {
  const agen = request.agent(app);
  await agen.post("/masuk").send({ nama }).expect(204);
  return agen;
};

it("tanpa masuk ditolak", () => request(buatApp()).get("/pesanan/1").expect(401));
it("pesanan hanya terlihat oleh pemiliknya", async () => {
  const app = buatApp();
  const sabrina = await masuk(app, "sabrina"), raihan = await masuk(app, "raihan");
  const { body } = await sabrina.post("/pesanan").send({ menu: "Kopi" }).expect(201);
  await sabrina.get(`/pesanan/${body.id}`).expect(200, { id: body.id, menu: "Kopi" });
  await raihan.get(`/pesanan/${body.id}`).expect(404);
});
```
```bash
node --test --test-reporter=spec | grep -vE 'duration_ms|^$' | sed -E 's/ \([0-9.]+ms\)//'
```
```out
✔ tanpa masuk ditolak
✔ pesanan hanya terlihat oleh pemiliknya
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```
Tes kedua inilah yang menemukan celah paling mahal. Tulis satu untuk setiap data yang punya pemilik.
### Database untuk tes
: SQLite di memori :: Cepat, cocok kalau produksinya juga SQLite.
: Database sungguhan :: Untuk MySQL dan PostgreSQL, pakai jenis yang sama. Perilakunya berbeda dari SQLite.
Jalankan database itu dengan Docker, buat tabelnya dari migrasi, lalu kosongkan sebelum setiap tes. Pustaka **Testcontainers** bisa mengurusnya otomatis.
> Jangan pernah mengarahkan tes ke database produksi. Hentikan tesnya kalau nama database tidak berakhiran `_tes`.
?? ej-uji-sesi-agen | isi | Dua orang berbeda | 25
Lengkapi supaya setiap orang punya cookie sendiri, dan Raihan mendapat 404 untuk catatan Sabrina.
```start
const sabrina = request.___(app);
const raihan = request.___(app);
await sabrina.post("/masuk").send({ nama: "sabrina" });
await raihan.post("/masuk").send({ nama: "raihan" });
const { body } = await sabrina.post("/catatan").send({ isi: "rahasia" });
await ___.get(`/catatan/${body.id}`).expect(___);
```
```solve
const sabrina = request.agent(app);
const raihan = request.agent(app);
await sabrina.post("/masuk").send({ nama: "sabrina" });
await raihan.post("/masuk").send({ nama: "raihan" });
const { body } = await sabrina.post("/catatan").send({ isi: "rahasia" });
await raihan.get(`/catatan/${body.id}`).expect(404);
```
~ const sabrina = request.agent(app) :: Sabrina punya agen sendiri
~ const raihan = request.agent(app) :: Raihan punya agen sendiri
~ await raihan.get(`/catatan/${body.id}`).expect(404) :: Raihan ditolak
* Yang mengingat cookie bernama `agent`.
## ej-ts | Express dengan TypeScript | Tipe untuk req, res, dan titipanmu. | 8 | nd-ts,ex-types
```bash
npm install --save-dev typescript @types/node @types/express
```
```json
{
  "compilerOptions": {
    "target": "es2024",
    "module": "nodenext",
    "strict": true,
    "noEmit": true,
    "types": ["node"],
    "skipLibCheck": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "allowImportingTsExtensions": true
  }
}
```
Node.js menjalankan `.ts` langsung dengan membuang tipenya. TypeScript hanya bertugas memeriksa. `erasableSyntaxOnly` melarang bentuk yang tidak bisa dibuang, seperti `enum`.
```tsx
// src/server.ts
import express, { type NextFunction, type Request, type Response } from "express";

interface Pengguna { id: number; peran: "pembeli" | "admin" }

declare global {
  namespace Express {
    interface Request { pengguna?: Pengguna }
  }
}

function wajibMasuk(req: Request, res: Response, next: NextFunction) {
  if (!req.get("X-Sesi")) return res.status(401).json({ galat: "Masuk dulu" });
  req.pengguna = { id: 1, peran: "pembeli" };
  next();
}

const app = express();
app.use(wajibMasuk);
app.get("/saya/:bagian", (req, res) => {
  res.json({ id: req.pengguna?.id, bagian: req.params.bagian });
});
app.listen(3000);
```
```bash
npx tsc && echo "tipe aman"
```
```out
tipe aman
```
: declare global … Express.Request :: Menambahkan `pengguna` ke tipe `req` di seluruh proyek.
: req.params.bagian :: Tipenya diketahui dari pola alamatnya.
: Request, Response, NextFunction :: Dibutuhkan kalau fungsinya ditulis terpisah. Di dalam `app.get`, tipenya sudah ditebak.
Kalau `wajibMasuk` ditulis langsung di `app.get`, tipe umum `Request` miliknya menghapus pengetahuan tentang `:bagian`. Karena itu ia dipasang dengan `app.use`.
Salah ketik nama parameter langsung ketahuan:
```bash
npx tsc --pretty false
```
```out
src/server.ts(20,55): error TS2551: Property 'bagain' does not exist on type '{ bagian: string; }'. Did you mean 'bagian'?
```
### req.body bertipe any
TypeScript tidak tahu isi kiriman orang. Menulis `req.body as MenuBaru` hanya membungkam pemeriksa, tanpa memeriksa apa pun. Materi berikutnya menyelesaikannya.
! TS7016: Could not find a declaration file for module 'express' | Paket tipenya belum ada. | Express tidak membawa tipe sendiri. | `npm install --save-dev @types/express`.
?? ej-ts-tipe | tulis | Middleware bertipe | 30 | tsx
Beri tipe pada ketiga parameter fungsi `catat`. Impor tipenya dari `express`.
```start
import express from "express";

function catat(req, res, next) {
  console.log(req.method);
  next();
}
```
```solve
import express, { type NextFunction, type Request, type Response } from "express";

function catat(req: Request, res: Response, next: NextFunction) {
  console.log(req.method);
  next();
}
```
~ req: Request :: Tipe permintaan
~ res: Response :: Tipe jawaban
~ next: NextFunction :: Tipe penerus
~ type Request :: Diimpor sebagai tipe
* `import express, { type NextFunction, ... } from "express"`.
## ej-ts-zod | Tipe dari skema | Satu skema untuk pemeriksaan dan tipe. | 7 | zod,ex-types
Zod memberi tipenya sekaligus. Kalau skemanya berubah, tipenya ikut berubah.
```json
{ "compilerOptions": { "target": "es2024", "module": "nodenext", "strict": true, "noEmit": true, "types": ["node"], "skipLibCheck": true, "erasableSyntaxOnly": true } }
```
```tsx
// server.ts
import express, { type RequestHandler } from "express";
import { z, type ZodType } from "zod";

/** Memeriksa `body`, lalu menjalankan `kerja` dengan data yang sudah bertipe. */
function denganBody<T>(skema: ZodType<T>, kerja: (data: T, ...sisa: Parameters<RequestHandler>) => unknown): RequestHandler {
  return async (req, res, next) => {
    const hasil = skema.safeParse(req.body);
    if (!hasil.success) return void res.status(422).json(z.flattenError(hasil.error).fieldErrors);
    await kerja(hasil.data, req, res, next);
  };
}

const MenuBaru = z.object({ nama: z.string().min(1), harga: z.number().int() });
type MenuBaru = z.infer<typeof MenuBaru>;

const denganPajak = (menu: MenuBaru) => ({ ...menu, total: Math.round(menu.harga * 1.11) });

const app = express();
app.use(express.json());
app.post("/menu", denganBody(MenuBaru, (menu, req, res) => {
  res.status(201).json(denganPajak(menu));
}));
app.listen(3000);
```
```bash
npx tsc && echo "tipe aman"
curl --json '{"nama":"Kopi","harga":18000}' http://localhost:3000/menu; echo
curl --json '{"nama":"Kopi","harga":"mahal"}' http://localhost:3000/menu
```
```out
tipe aman
{"nama":"Kopi","harga":18000,"total":19980}
{"harga":["Invalid input: expected number, received string"]}
```
: z.infer :: Mengambil tipe dari skema. Tidak perlu menulis `interface` yang sama dua kali.
: denganBody :: Pembungkus kecil. Di dalamnya, `menu` sudah pasti berisi `nama` dan `harga` yang benar.
### Memeriksa di CI
```json
{
  "scripts": {
    "cek": "tsc",
    "test": "node --test",
    "start": "node src/server.ts"
  }
}
```
Karena Node.js tidak memeriksa tipe, jalankan `npm run cek` di GitHub Actions sebelum merilis.
?? ej-ts-zod-infer | tulis | Tipe dari skema | 25 | tsx
Buat skema `Pesanan` (`menuId` angka, `jumlah` angka) dan tipe dengan nama yang sama memakai `z.infer`.
```solve
import { z } from "zod";

const Pesanan = z.object({ menuId: z.number(), jumlah: z.number() });
type Pesanan = z.infer<typeof Pesanan>;
```
~ const Pesanan = z.object( :: Skemanya ada
~ type Pesanan = z.infer<typeof Pesanan> :: Tipenya diambil dari skema
* Nilai dan tipe boleh memakai nama yang sama.
