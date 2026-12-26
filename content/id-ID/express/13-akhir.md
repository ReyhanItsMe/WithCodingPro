# Proyek akhir
## ej-akhir-rancang | Merancang API pesan antar | Kebutuhan, tabel, dan daftar rute. | 8 | nd-sqlite,ex-routing
Sekarang semuanya digabung menjadi satu API utuh untuk Kedai Sabrina: pembeli mendaftar, memesan, dan melihat pesanannya. Admin mengatur menu dan mengubah status pesanan.
### Kebutuhan
- Siapa pun boleh melihat menu.
- Memesan harus masuk dulu, dan stok berkurang dengan benar.
- Pembeli hanya melihat pesanannya sendiri.
- Hanya admin yang mengubah menu dan status.
### Daftar rute
: POST /api/akun/daftar :: Membuat akun.
: POST /api/akun/masuk :: Masuk.
: POST /api/akun/keluar :: Keluar.
: GET /api/menu :: Daftar menu, dengan pencarian.
: POST /api/menu, PATCH /api/menu/:id :: Khusus admin.
: POST /api/pesanan :: Memesan beberapa menu.
: GET /api/pesanan, GET /api/pesanan/:id :: Milik sendiri.
: PATCH /api/pesanan/:id/status :: Khusus admin.
### Menyiapkan
```bash
npm init -y
npm pkg set type=module scripts.dev="node --watch src/server.js" scripts.test="node --test"
npm install express express-session express-rate-limit helmet zod
npm install --save-dev supertest
```
```js
// src/bersama/db.js
import { DatabaseSync } from "node:sqlite";

export function bukaDb(berkas) {
  const db = new DatabaseSync(berkas);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS pengguna (
      id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, sandi TEXT NOT NULL,
      peran TEXT NOT NULL DEFAULT 'pembeli' CHECK (peran IN ('pembeli', 'admin'))
    ) STRICT;
    CREATE TABLE IF NOT EXISTS menu (
      id INTEGER PRIMARY KEY, nama TEXT NOT NULL UNIQUE,
      harga INTEGER NOT NULL CHECK (harga >= 0), stok INTEGER NOT NULL CHECK (stok >= 0)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS pesanan (
      id INTEGER PRIMARY KEY, pengguna_id INTEGER NOT NULL REFERENCES pengguna (id),
      status TEXT NOT NULL DEFAULT 'baru', total INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS pesanan_pemilik ON pesanan (pengguna_id, id);
    CREATE TABLE IF NOT EXISTS isi_pesanan (
      pesanan_id INTEGER NOT NULL REFERENCES pesanan (id), menu_id INTEGER NOT NULL REFERENCES menu (id),
      jumlah INTEGER NOT NULL CHECK (jumlah > 0), harga INTEGER NOT NULL, PRIMARY KEY (pesanan_id, menu_id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS sesi (id TEXT PRIMARY KEY, isi TEXT NOT NULL, habis INTEGER NOT NULL) STRICT;
  `);
  db.transaksi = (kerja) => {
    db.exec("BEGIN IMMEDIATE");
    try {
      const hasil = kerja();
      db.exec("COMMIT");
      return hasil;
    } catch (galat) {
      db.exec("ROLLBACK");
      throw galat;
    }
  };
  return db;
}
```
: harga di isi_pesanan :: Harga saat memesan. Kalau harga menu naik besok, pesanan lama tidak ikut berubah.
: CHECK :: Penjaga terakhir kalau kodenya keliru.
: WAL :: Pembaca tidak menunggu penulis.
SQLite cukup untuk satu server. Kalau nanti pindah ke MySQL atau PostgreSQL, yang berubah hanya file gudang dan `transaksi`.
?? ej-akhir-rancang-total | tulis | Hitung total | 30
Tulis `hitungTotal(isi, menu)`. `isi` berupa array `{ menuId, jumlah }`, `menu` berupa `Map` dari id ke `{ harga }`. Kembalikan jumlah seluruh harga.
```solve
function hitungTotal(isi, menu) {
  return isi.reduce((total, x) => total + menu.get(x.menuId).harga * x.jumlah, 0);
}
```
= hitungTotal([{ menuId: 1, jumlah: 2 }, { menuId: 2, jumlah: 1 }], new Map([[1, { harga: 18000 }], [2, { harga: 10000 }]])) ==> 46000
= hitungTotal([], new Map()) ==> 0
* `reduce` dengan nilai awal 0.
## ej-akhir-rangka | Rangka aplikasi | Galat, pemeriksa, dan urutan middleware. | 8 | ex-galat,zod
```js
// src/bersama/galat.js
import { ZodError, flattenError } from "zod";

export class GalatApi extends Error {
  constructor(status, kode, pesan) {
    super(pesan);
    Object.assign(this, { status, kode });
  }
}

export function tidakAda(req, res) {
  res.status(404).json({ kode: "TIDAK_ADA", pesan: "Alamat tidak ada" });
}

export function penangan(catat) {
  return (err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err instanceof ZodError) return res.status(422).json({ kode: "DATA_SALAH", pesan: "Periksa lagi isianmu", rincian: flattenError(err).fieldErrors });
    if (err instanceof GalatApi) return res.status(err.status).json({ kode: err.kode, pesan: err.message });
    if (err.expose && err.status) return res.status(err.status).json({ kode: "PERMINTAAN_SALAH", pesan: "Permintaan tidak bisa dibaca" });
    catat(err);
    res.status(500).json({ kode: "SERVER", pesan: "Ada masalah di server" });
  };
}
```
```js
// src/bersama/jaga.js
import { GalatApi } from "./galat.js";

export function jagaAsal(req, res, next) {
  const situs = req.get("Sec-Fetch-Site");
  const aman = ["GET", "HEAD", "OPTIONS"].includes(req.method);
  if (aman || situs === undefined || situs === "same-origin") return next();
  throw new GalatApi(403, "ASAL_LAIN", "Permintaan dari situs lain ditolak");
}

export function wajibMasuk(req, res, next) {
  if (!req.session.pengguna) throw new GalatApi(401, "BELUM_MASUK", "Masuk dulu");
  next();
}

export function wajibAdmin(req, res, next) {
  if (req.session.pengguna?.peran !== "admin") throw new GalatApi(403, "TIDAK_BERHAK", "Khusus admin");
  next();
}
```
```js
// src/app.js
import express from "express";
import helmet from "helmet";
import { ruteAkun } from "./akun/rute.js";
import { penangan, tidakAda } from "./bersama/galat.js";
import { jagaAsal } from "./bersama/jaga.js";
import { buatSesi } from "./bersama/sesi.js";
import { ruteMenu } from "./menu/rute.js";
import { rutePesanan } from "./pesanan/rute.js";

export function buatApp({ db, kunciSesi, produksi = false, catat = console.error }) {
  const app = express();
  app.set("trust proxy", produksi ? 1 : false);
  app.use(helmet());
  app.get("/siap", (req, res) => res.json({ siap: Boolean(db.prepare("SELECT 1").get()) }));

  app.use(express.json({ limit: "20kb" }));
  app.use(jagaAsal);
  app.use(buatSesi({ db, kunciSesi, produksi }));

  app.use("/api/akun", ruteAkun(db));
  app.use("/api/menu", ruteMenu(db));
  app.use("/api/pesanan", rutePesanan(db));

  app.use(tidakAda);
  app.use(penangan(catat));
  return app;
}
```
Baca `app.js` dari atas ke bawah. Itulah perjalanan setiap permintaan, sekaligus daftar isi proyekmu.
Rutenya memakai `parse`, bukan `safeParse`. Kalau datanya salah, `ZodError` dilempar dan diurus satu kali di `penangan`.
?? ej-akhir-rangka-admin | tulis | Penjaga admin | 30
Tulis middleware `wajibAdmin`: tanpa `req.pengguna` jawab 401, bukan admin jawab 403, selain itu lanjut.
```start
import express from "express";

const app = express();
app.use((req, res, next) => {
  const peran = req.get("X-Peran");
  if (peran) req.pengguna = { peran };
  next();
});

// Tulis wajibAdmin di sini

app.get("/laporan", wajibAdmin, (req, res) => res.send("ok"));
app.listen(3000);
```
```solve
import express from "express";

const app = express();
app.use((req, res, next) => {
  const peran = req.get("X-Peran");
  if (peran) req.pengguna = { peran };
  next();
});

function wajibAdmin(req, res, next) {
  if (!req.pengguna) return res.sendStatus(401);
  if (req.pengguna.peran !== "admin") return res.sendStatus(403);
  next();
}

app.get("/laporan", wajibAdmin, (req, res) => res.send("ok"));
app.listen(3000);
```
= Promise.all([{}, { "X-Peran": "pembeli" }, { "X-Peran": "admin" }].map((headers) => fetch("http://localhost:3000/laporan", { headers, signal: AbortSignal.timeout(400) }).then((r) => r.status))) ==> [401,403,200]
* Periksa yang belum masuk lebih dulu.
## ej-akhir-akun | Akun dan sesi | Penyimpanan sesi sendiri di SQLite. | 8 | mw-sesi,owasp-sandi
`express-session` menerima penyimpanan apa pun yang punya `get`, `set`, dan `destroy`. Yang ini memakai tabel `sesi`, jadi pengguna tetap masuk walaupun server dimulai ulang.
```js
// src/bersama/sesi.js
import session from "express-session";

class SimpananSesi extends session.Store {
  constructor(db) {
    super();
    this.db = db;
    db.prepare("DELETE FROM sesi WHERE habis < ?").run(Date.now());
  }
  coba(kerja, selesai) {
    let hasil;
    try { hasil = kerja(); } catch (galat) { return selesai?.(galat); }
    selesai?.(null, hasil);
  }
  get(id, selesai) {
    this.coba(() => {
      const baris = this.db.prepare("SELECT isi FROM sesi WHERE id = ? AND habis > ?").get(id, Date.now());
      return baris ? JSON.parse(baris.isi) : null;
    }, selesai);
  }
  set(id, isi, selesai) {
    const habis = Date.now() + (isi.cookie.originalMaxAge ?? 86_400_000);
    this.coba(() => this.db.prepare("INSERT INTO sesi VALUES (?, ?, ?) ON CONFLICT (id) DO UPDATE SET isi = excluded.isi, habis = excluded.habis").run(id, JSON.stringify(isi), habis), selesai);
  }
  destroy(id, selesai) {
    this.coba(() => this.db.prepare("DELETE FROM sesi WHERE id = ?").run(id), selesai);
  }
}

export const buatSesi = ({ db, kunciSesi, produksi }) => session({
  name: "sesi", secret: kunciSesi, store: new SimpananSesi(db), resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", secure: produksi, maxAge: 7 * 86_400_000 },
});
```
```js
// src/akun/sandi.js
import { randomBytes, scrypt as scryptLama, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptLama);
const BIAYA = { N: 2 ** 17, maxmem: 256 * 1024 * 1024 };

export async function hash(sandi) {
  const garam = randomBytes(16);
  return `${garam.toString("base64url")}.${(await scrypt(sandi, garam, 32, BIAYA)).toString("base64url")}`;
}
export async function cocok(sandi, tersimpan) {
  const [garam, isi] = tersimpan.split(".").map((x) => Buffer.from(x, "base64url"));
  return timingSafeEqual(isi, await scrypt(sandi, garam, 32, BIAYA));
}
export const HASH_KOSONG = await hash(randomBytes(16).toString("hex"));
```
```js
// src/akun/rute.js
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { promisify } from "node:util";
import { z } from "zod";
import { GalatApi } from "../bersama/galat.js";
import { cocok, hash, HASH_KOSONG } from "./sandi.js";

const Akun = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Email tidak sah")),
  sandi: z.string("Sandi wajib diisi").min(12, "Sandi paling sedikit 12 huruf").max(200),
});

export function ruteAkun(db) {
  const rute = Router();
  const batas = rateLimit({
    windowMs: 15 * 60_000, limit: 10, skipSuccessfulRequests: true, standardHeaders: "draft-8", legacyHeaders: false,
    handler: (req, res, next) => next(new GalatApi(429, "TERLALU_SERING", "Coba lagi 15 menit lagi")),
  });
  const mulaiSesi = async (req, { id, peran }) => {
    await promisify(req.session.regenerate).call(req.session);
    req.session.pengguna = { id, peran };
  };

  rute.post("/daftar", batas, async (req, res) => {
    const { email, sandi } = Akun.parse(req.body);
    const baru = db.prepare("INSERT INTO pengguna (email, sandi) VALUES (?, ?) ON CONFLICT DO NOTHING RETURNING id, peran").get(email, await hash(sandi));
    if (!baru) throw new GalatApi(409, "SUDAH_ADA", "Akun tidak bisa dibuat dengan email ini");
    await mulaiSesi(req, baru);
    res.status(201).json(baru);
  });
  rute.post("/masuk", batas, async (req, res) => {
    const { email, sandi } = Akun.parse(req.body);
    const orang = db.prepare("SELECT id, peran, sandi FROM pengguna WHERE email = ?").get(email);
    const benar = await cocok(sandi, orang?.sandi ?? HASH_KOSONG);
    if (!orang || !benar) throw new GalatApi(401, "MASUK_GAGAL", "Email atau sandi salah");
    await mulaiSesi(req, orang);
    res.json({ id: orang.id, peran: orang.peran });
  });
  rute.post("/keluar", async (req, res) => {
    await promisify(req.session.destroy).call(req.session);
    res.clearCookie("sesi").sendStatus(204);
  });
  return rute;
}
```
Pendaftaran di sini masih memberi tahu bahwa email sudah dipakai. Setelah punya pengirim email, ganti dengan jawaban yang selalu sama, seperti di bab Masuk.
: promisify(…).call(req.session) :: `regenerate` memakai callback. Diubah menjadi promise supaya galatnya otomatis tertangkap.
?? ej-akhir-akun-email | tulis | Merapikan email | 30
Buat skema `Email` dengan Zod yang membuang spasi di ujung, mengubah menjadi huruf kecil, lalu memeriksa bentuk emailnya.
```solve
import { z } from "zod";

const Email = z.string().trim().toLowerCase().pipe(z.email());
```
= Email.parse("  Sabrina@Contoh.ID ") ==> "sabrina@contoh.id"
= ["sabrina", "", "a@b"].map((x) => Email.safeParse(x).success) ==> [false,false,false]
* `pipe` menyambungkan hasilnya ke `z.email()`.
## ej-akhir-pesanan | Menu dan pesanan | Transaksi, kepemilikan, dan perubahan status. | 9 | nd-sqlite,owasp-izin
```js
// src/menu/rute.js
import { Router } from "express";
import { z } from "zod";
import { GalatApi } from "../bersama/galat.js";
import { wajibAdmin } from "../bersama/jaga.js";

export const Id = z.coerce.number().int().positive();
const Menu = z.object({ nama: z.string().trim().min(1).max(50), harga: z.number().int().min(0), stok: z.number().int().min(0) });
const Cari = z.object({ kata: z.string().trim().max(50).default("") });

export function ruteMenu(db) {
  const rute = Router();
  rute.get("/", (req, res) => {
    const { kata } = Cari.parse(req.query);
    res.json(db.prepare("SELECT id, nama, harga, stok > 0 AS tersedia FROM menu WHERE instr(lower(nama), lower(?)) > 0 ORDER BY nama").all(kata)
      .map((m) => ({ ...m, tersedia: Boolean(m.tersedia) })));
  });
  rute.post("/", wajibAdmin, (req, res) => {
    const { nama, harga, stok } = Menu.parse(req.body);
    const baru = db.prepare("INSERT INTO menu (nama, harga, stok) VALUES (?, ?, ?) ON CONFLICT DO NOTHING RETURNING *").get(nama, harga, stok);
    if (!baru) throw new GalatApi(409, "SUDAH_ADA", "Nama menu sudah dipakai");
    res.status(201).location(`${req.baseUrl}/${baru.id}`).json(baru);
  });
  rute.patch("/:id", wajibAdmin, (req, res) => {
    const id = Id.parse(req.params.id);
    const { nama = null, harga = null, stok = null } = Menu.partial().strict().parse(req.body);
    const hasil = db.prepare("UPDATE menu SET nama = coalesce(?, nama), harga = coalesce(?, harga), stok = coalesce(?, stok) WHERE id = ? RETURNING *").get(nama, harga, stok, id);
    if (!hasil) throw new GalatApi(404, "TIDAK_ADA", "Menu tidak ada");
    res.json(hasil);
  });
  return rute;
}
```
```js
// src/pesanan/layanan.js
import { GalatApi } from "../bersama/galat.js";

const LANJUT = { baru: ["diproses", "batal"], diproses: ["diantar"], diantar: ["selesai"], selesai: [], batal: [] };

export function layananPesanan(db) {
  const ambilIsi = (id) => db.prepare("SELECT m.nama, i.jumlah, i.harga FROM isi_pesanan i JOIN menu m ON m.id = i.menu_id WHERE i.pesanan_id = ? ORDER BY m.nama").all(id);
  return {
    buat: (penggunaId, isi) => db.transaksi(() => {
      let total = 0;
      const { id } = db.prepare("INSERT INTO pesanan (pengguna_id, total) VALUES (?, 0) RETURNING id").get(penggunaId);
      for (const { menuId, jumlah } of isi) {
        const menu = db.prepare("UPDATE menu SET stok = stok - ? WHERE id = ? AND stok >= ? RETURNING harga").get(jumlah, menuId, jumlah);
        if (!menu) throw new GalatApi(409, "STOK_HABIS", `Menu nomor ${menuId} tidak cukup`);
        db.prepare("INSERT INTO isi_pesanan VALUES (?, ?, ?, ?)").run(id, menuId, jumlah, menu.harga);
        total += menu.harga * jumlah;
      }
      return db.prepare("UPDATE pesanan SET total = ? WHERE id = ? RETURNING id, status, total").get(total, id);
    }),
    milik: (penggunaId, { sebelum, batas }) =>
      db.prepare("SELECT id, status, total FROM pesanan WHERE pengguna_id = ? AND id < ? ORDER BY id DESC LIMIT ?").all(penggunaId, sebelum, batas),
    satu(id, penggunaId) {
      const pesanan = db.prepare("SELECT id, status, total FROM pesanan WHERE id = ? AND pengguna_id = ?").get(id, penggunaId);
      if (!pesanan) throw new GalatApi(404, "TIDAK_ADA", "Pesanan tidak ada");
      return { ...pesanan, isi: ambilIsi(id) };
    },
    ubahStatus: (id, status) => db.transaksi(() => {
      const lama = db.prepare("SELECT status FROM pesanan WHERE id = ?").get(id);
      if (!lama) throw new GalatApi(404, "TIDAK_ADA", "Pesanan tidak ada");
      if (!LANJUT[lama.status].includes(status)) throw new GalatApi(409, "STATUS_SALAH", `Tidak bisa dari ${lama.status} ke ${status}`);
      if (status === "batal") db.prepare("UPDATE menu SET stok = stok + i.jumlah FROM isi_pesanan i WHERE i.menu_id = menu.id AND i.pesanan_id = ?").run(id);
      return db.prepare("UPDATE pesanan SET status = ? WHERE id = ? RETURNING id, status, total").get(status, id);
    }),
  };
}
```
```js
// src/pesanan/rute.js
import { Router } from "express";
import { z } from "zod";
import { wajibAdmin, wajibMasuk } from "../bersama/jaga.js";
import { Id } from "../menu/rute.js";
import { layananPesanan } from "./layanan.js";

const Baru = z.object({
  isi: z.array(z.object({ menuId: z.number().int().positive(), jumlah: z.number().int().min(1).max(50) })).min(1).max(20)
    .refine((isi) => new Set(isi.map((x) => x.menuId)).size === isi.length, "Menu yang sama ditulis dua kali"),
});
const Halaman = z.object({ sebelum: z.coerce.number().int().positive().default(Number.MAX_SAFE_INTEGER), batas: z.coerce.number().int().min(1).max(50).default(20) });
const Status = z.object({ status: z.enum(["diproses", "diantar", "selesai", "batal"]) });

export function rutePesanan(db) {
  const layanan = layananPesanan(db);
  const rute = Router();
  rute.use(wajibMasuk);
  rute.post("/", (req, res) => {
    const pesanan = layanan.buat(req.session.pengguna.id, Baru.parse(req.body).isi);
    res.status(201).location(`${req.baseUrl}/${pesanan.id}`).json(pesanan);
  });
  rute.get("/", (req, res) => res.json(layanan.milik(req.session.pengguna.id, Halaman.parse(req.query))));
  rute.get("/:id", (req, res) => res.json(layanan.satu(Id.parse(req.params.id), req.session.pengguna.id)));
  rute.patch("/:id/status", wajibAdmin, (req, res) => res.json(layanan.ubahStatus(Id.parse(req.params.id), Status.parse(req.body).status)));
  return rute;
}
```
: LANJUT :: Peta status. Pesanan yang sudah selesai tidak bisa kembali menjadi baru.
: batal :: Stoknya dikembalikan di transaksi yang sama.
: Harga :: Selalu dari database, tidak pernah dari kiriman pembeli.
`transaksi` di sini tidak async, dan SQLite bawaan Node.js juga tidak. Jangan menaruh `await` di dalamnya.
?? ej-akhir-pesanan-status | tulis | Peta status | 35
Tulis `bolehPindah(dari, ke)` memakai peta: `baru` ke `diproses` atau `batal`, `diproses` ke `diantar`, `diantar` ke `selesai`. Selain itu `false`, termasuk status yang tidak dikenal.
```solve
const LANJUT = { baru: ["diproses", "batal"], diproses: ["diantar"], diantar: ["selesai"] };

function bolehPindah(dari, ke) {
  return LANJUT[dari]?.includes(ke) ?? false;
}
```
= [bolehPindah("baru", "diproses"), bolehPindah("baru", "batal"), bolehPindah("diantar", "selesai")] ==> [true,true,true]
= [bolehPindah("selesai", "baru"), bolehPindah("diproses", "batal"), bolehPindah("entah", "baru")] ==> [false,false,false]
* `?.` dan `??` mengurus status yang tidak ada di peta.
## ej-akhir-uji | Menjalankan dan menguji | Tes menyeluruh, lalu mencobanya dengan curl. | 9 | supertest,ex-tutup
```js
// src/server.js
import { bukaDb } from "./bersama/db.js";
import { buatApp } from "./app.js";

const { PORT = "3000", KUNCI_SESI, BERKAS_DB = "kedai.db", NODE_ENV } = process.env;
if (!KUNCI_SESI || KUNCI_SESI.length < 32) throw new Error("KUNCI_SESI paling sedikit 32 huruf");

const db = bukaDb(BERKAS_DB);
const app = buatApp({ db, kunciSesi: KUNCI_SESI, produksi: NODE_ENV === "production" });
const server = app.listen(Number(PORT), (galat) => {
  if (galat) throw galat;
  console.log(`Siap di port ${PORT}`);
});
for (const sinyal of ["SIGTERM", "SIGINT"])
  process.once(sinyal, () => server.close(() => { db.close(); }));
```
```js
// tes/api.test.js
import assert from "node:assert/strict";
import { beforeEach, it } from "node:test";
import request from "supertest";
import { buatApp } from "../src/app.js";
import { bukaDb } from "../src/bersama/db.js";

const SANDI = "kopi-susu-gula-aren";
let app, db;
beforeEach(() => {
  db = bukaDb(":memory:");
  app = buatApp({ db, kunciSesi: "kunci-khusus-tes-yang-cukup-panjang" });
  db.exec("INSERT INTO menu (nama, harga, stok) VALUES ('Kopi', 18000, 3), ('Teh', 10000, 10)");
});
async function akun(email, peran = "pembeli") {
  const agen = request.agent(app);
  await agen.post("/api/akun/daftar").send({ email, sandi: SANDI }).expect(201);
  if (peran === "admin") {
    db.prepare("UPDATE pengguna SET peran = 'admin' WHERE email = ?").run(email);
    await agen.post("/api/akun/masuk").send({ email, sandi: SANDI }).expect(200);
  }
  return agen;
}
const stok = () => db.prepare("SELECT stok FROM menu ORDER BY id").all().map((m) => m.stok);

it("memesan mengurangi stok dan menghitung total", async () => {
  const sabrina = await akun("sabrina@contoh.id");
  const r = await sabrina.post("/api/pesanan").send({ isi: [{ menuId: 1, jumlah: 2 }, { menuId: 2, jumlah: 1 }] }).expect(201);
  assert.equal(r.body.total, 46000);
  assert.deepEqual(stok(), [1, 9]);
});
it("pesanan yang gagal tidak mengubah apa pun", async () => {
  const sabrina = await akun("sabrina@contoh.id");
  await sabrina.post("/api/pesanan").send({ isi: [{ menuId: 2, jumlah: 1 }, { menuId: 1, jumlah: 9 }] }).expect(409);
  assert.deepEqual(stok(), [3, 10]);
  await sabrina.get("/api/pesanan").expect(200, []);
});
it("pesanan orang lain tidak terlihat", async () => {
  const sabrina = await akun("sabrina@contoh.id"), budi = await akun("budi@contoh.id");
  const { body } = await sabrina.post("/api/pesanan").send({ isi: [{ menuId: 1, jumlah: 1 }] });
  await budi.get(`/api/pesanan/${body.id}`).expect(404);
  await request(app).get(`/api/pesanan/${body.id}`).expect(401);
});
it("hanya admin yang mengubah menu dan status", async () => {
  const sabrina = await akun("sabrina@contoh.id"), bos = await akun("bos@contoh.id", "admin");
  await sabrina.post("/api/menu").send({ nama: "Roti", harga: 1, stok: 1 }).expect(403);
  await bos.post("/api/menu").send({ nama: "Roti", harga: 15000, stok: 5 }).expect(201);
  const { body } = await sabrina.post("/api/pesanan").send({ isi: [{ menuId: 1, jumlah: 3 }] });
  await bos.patch(`/api/pesanan/${body.id}/status`).send({ status: "selesai" }).expect(409);
  await bos.patch(`/api/pesanan/${body.id}/status`).send({ status: "batal" }).expect(200);
  assert.deepEqual(stok(), [3, 10, 5]);
});
it("peran tidak bisa dititipkan saat mendaftar", async () => {
  await request(app).post("/api/akun/daftar").send({ email: "x@contoh.id", sandi: SANDI, peran: "admin" }).expect(201);
  assert.equal(db.prepare("SELECT peran FROM pengguna").get().peran, "pembeli");
});
it("menolak kiriman dari situs lain", () =>
  request(app).post("/api/akun/keluar").set("Sec-Fetch-Site", "cross-site").expect(403));
it("keluar benar-benar menghapus sesi", async () => {
  const sabrina = await akun("sabrina@contoh.id");
  await sabrina.post("/api/akun/keluar").expect(204);
  assert.equal(db.prepare("SELECT count(*) AS n FROM sesi").get().n, 0);
});
```
```bash
node --test --test-reporter=spec | grep -vE 'duration_ms|^$' | sed -E 's/ \([0-9.]+ms\)//'
```
```out
✔ memesan mengurangi stok dan menghitung total
✔ pesanan yang gagal tidak mengubah apa pun
✔ pesanan orang lain tidak terlihat
✔ hanya admin yang mengubah menu dan status
✔ peran tidak bisa dititipkan saat mendaftar
✔ menolak kiriman dari situs lain
✔ keluar benar-benar menghapus sesi
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```
### Mencoba dengan curl
```bash
KUNCI_SESI=$(openssl rand -base64 32) npm run dev
```
```bash
A=http://localhost:3000/api
curl -c kue.txt --json '{"email":"sabrina@contoh.id","sandi":"kopi-susu-gula-aren"}' $A/akun/daftar; echo
curl "$A/menu?kata=KOP"; echo
curl -b kue.txt --json '{"isi":[{"menuId":1,"jumlah":2}]}' $A/pesanan; echo
curl -b kue.txt --json '{"isi":[{"menuId":1,"jumlah":2}]}' $A/pesanan; echo
curl -b kue.txt $A/pesanan/1; echo
curl --json '{"email":"sabrina","sandi":"pendek"}' $A/akun/masuk
```
```out
{"id":1,"peran":"pembeli"}
[{"id":1,"nama":"Kopi","harga":18000,"tersedia":true}]
{"id":1,"status":"baru","total":36000}
{"kode":"STOK_HABIS","pesan":"Menu nomor 1 tidak cukup"}
{"id":1,"status":"baru","total":36000,"isi":[{"nama":"Kopi","jumlah":2,"harga":18000}]}
{"kode":"DATA_SALAH","pesan":"Periksa lagi isianmu","rincian":{"email":["Email tidak sah"],"sandi":["Sandi paling sedikit 12 huruf"]}}
```
Contoh `curl` di atas dijalankan dengan dua menu yang sudah diisi. Untuk membuat admin pertama, ubah kolom `peran` langsung di database, bukan lewat API.
?? ej-akhir-uji-gagal | tulis | Tes stok yang tidak berubah | 35
Tulis tes `it("stok kurang", ...)`: kirim POST `/api/pesanan` dengan `{ isi: [{ menuId: 1, jumlah: 99 }] }` memakai `sabrina`, harapkan 409, lalu pastikan `stok()` tetap `3` dengan `assert.equal`.
```start
import assert from "node:assert/strict";
import { it } from "node:test";
import { sabrina, stok } from "./bantu.js";

// Tulis tesnya di sini
```
```solve
import assert from "node:assert/strict";
import { it } from "node:test";
import { sabrina, stok } from "./bantu.js";

it("stok kurang", async () => {
  await sabrina.post("/api/pesanan").send({ isi: [{ menuId: 1, jumlah: 99 }] }).expect(409);
  assert.equal(stok(), 3);
});
```
~ it("stok kurang", async () => { :: Tesnya async
~ await sabrina.post("/api/pesanan") :: Mengirim pesanan
~ .expect(409) :: Harus ditolak
~ assert.equal(stok(), 3) :: Stok tidak berubah
* Kirim isinya dengan `.send({...})`.
## ej-akhir-lanjut | Mengembangkan sendiri | Tantangan, dan ke mana setelah ini. | 5 | ex-aman,ex-kinerja
API-mu sudah punya login, izin, transaksi, dan tes. Cobalah menambahnya sendiri. Tulis tesnya lebih dulu.
### Tantangan
1. **Foto menu** dengan Multer. Periksa byte pertamanya, dan sajikan lewat `express.static`.
2. **Layar dapur**: kirim kabar pesanan baru dengan SSE, khusus admin.
3. **Pesanan ganda**: terima header `Idempotency-Key`, dan kembalikan jawaban yang sama untuk kunci yang sama.
4. **Atur ulang sandi** lewat email, dengan token sekali pakai yang disimpan sebagai hash.
5. **Dokumentasi** OpenAPI dari skema Zod yang sudah ada.
6. **MySQL atau PostgreSQL** sebagai pengganti SQLite, tanpa mengubah rute.
### Kapan memakai yang lain
: Fastify :: Mirip Express, dengan pemeriksaan skema bawaan dan lebih cepat.
: Hono :: Kecil, dan berjalan di Node.js, Bun, Deno, maupun Cloudflare Workers.
: NestJS :: Susunan yang ketat untuk tim besar. Di dalamnya bisa memakai Express.
: Next.js :: Kalau yang dibangun terutama halaman React.
Yang kamu pelajari di sini tetap terpakai: middleware, pemeriksaan data, izin, dan penanganan galat ada di semuanya.
### Setelah ini
Kategori **Fullstack Node.js** menyambungkan API seperti ini dengan React, dan **Next.js** menggabungkan keduanya dalam satu proyek.
?? ej-akhir-lanjut-kunci | tulis | Kiriman yang sama dua kali | 45
POST `/pesanan` membaca header `Idempotency-Key`. Kalau kuncinya sudah pernah dipakai, kirim ulang jawaban yang sama dengan status 201 tanpa membuat pesanan baru. Tanpa kunci, jawab 400.
```start
import express from "express";

const app = express();
const pesanan = [];
const jawaban = new Map();
app.use(express.json());

// Tulis rutenya di sini

app.listen(3000);
```
```solve
import express from "express";

const app = express();
const pesanan = [];
const jawaban = new Map();
app.use(express.json());

app.post("/pesanan", (req, res) => {
  const kunci = req.get("Idempotency-Key");
  if (!kunci) return res.status(400).json({ pesan: "Idempotency-Key wajib ada" });
  if (!jawaban.has(kunci)) {
    const baru = { id: pesanan.length + 1, ...req.body };
    pesanan.push(baru);
    jawaban.set(kunci, baru);
  }
  res.status(201).json(jawaban.get(kunci));
});

app.listen(3000);
```
= (async () => { const hasil = []; for (const k of ["a", "a", "b", ""]) { const r = await fetch("http://localhost:3000/pesanan", { method: "POST", headers: { "Content-Type": "application/json", ...(k && { "Idempotency-Key": k }) }, body: '{"menu":"Kopi"}' }); hasil.push([r.status, (await r.json()).id ?? null]); } return [hasil, pesanan.length]; })() ==> [[[201,1],[201,1],[201,2],[400,null]],2]
* Simpan jawabannya di `Map` dengan kuncinya sebagai nama.
