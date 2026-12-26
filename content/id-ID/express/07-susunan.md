# Menyusun proyek
## ej-lapisan | Membagi kode | Rute, layanan, dan gudang data. | 8 | ex-faq,ex-routing
Express tidak menentukan susunan folder. Untuk proyek yang tumbuh, kelompokkan menurut **fitur**, bukan menurut jenis file.
```text
src/
  app.js            merangkai semuanya
  server.js         menyalakan
  konfig.js         membaca dan memeriksa .env
  bersama/          galat, periksa, catat
  menu/
    rute.js         alamat dan jawaban HTTP
    layanan.js      aturan kedai
    gudang.js       SQL
    skema.js        bentuk data
  pesanan/
    rute.js
    ...
```
Untuk mengubah fitur menu, kamu cukup membuka satu folder.
### Tiga lapisan, tiga tugas
```js
// src/pesanan/layanan.js
import { GalatApi } from "../bersama/galat.js";

export function buatLayananPesanan({ gudangMenu, gudangPesanan }) {
  return {
    async buat({ menuId, jumlah }) {
      const menu = await gudangMenu.cari(menuId);
      if (!menu) throw new GalatApi(404, "Menu tidak ada");
      if (menu.stok < jumlah) throw new GalatApi(409, `Stok ${menu.nama} tinggal ${menu.stok}`);
      return gudangPesanan.simpan({ menuId, jumlah, total: menu.harga * jumlah });
    },
  };
}
```
```js
// src/pesanan/rute.js
import { Router } from "express";

export function rutePesanan(layanan) {
  const rute = Router();
  rute.post("/", async (req, res) => {
    const pesanan = await layanan.buat(req.body);
    res.status(201).location(`${req.baseUrl}/${pesanan.id}`).json(pesanan);
  });
  return rute;
}
```
: Rute :: Membaca permintaan, memilih status. Tidak tahu aturan kedai.
: Layanan :: Aturan kedai. Tidak tahu `req` dan `res`.
: Gudang :: Menyimpan dan mengambil. Tidak tahu alasannya.
Aturannya bisa dites tanpa server, dan dipakai ulang oleh perintah terminal atau jadwal harian.
### Jangan berlebihan
Untuk rute yang hanya membaca satu tabel, rute boleh memanggil gudang langsung. Lapisan yang isinya hanya meneruskan panggilan tidak membantu siapa pun.
?? ej-lapisan-pisah | ganti | Keluarkan aturannya | 35
Aturan diskon tercampur di rute. Pindahkan ke fungsi `hitungTotal(harga, jumlah)`: potong 10% kalau jumlahnya 5 atau lebih. Rutenya memanggil fungsi itu.
```start
import express from "express";

const app = express();
app.get("/total", (req, res) => {
  const harga = Number(req.query.harga);
  const jumlah = Number(req.query.jumlah);
  let total = harga * jumlah;
  if (jumlah >= 5) total = total * 0.9;
  res.json({ total });
});
app.listen(3000);
```
```solve
import express from "express";

function hitungTotal(harga, jumlah) {
  const total = harga * jumlah;
  return jumlah >= 5 ? total * 0.9 : total;
}

const app = express();
app.get("/total", (req, res) => {
  res.json({ total: hitungTotal(Number(req.query.harga), Number(req.query.jumlah)) });
});
app.listen(3000);
```
= [hitungTotal(10000, 1), hitungTotal(10000, 5)] ==> [10000,45000]
= fetch("http://localhost:3000/total?harga=10000&jumlah=5").then((r) => r.json()) ==> {"total":45000}
* Fungsinya tidak boleh menyentuh `req` maupun `res`.
## ej-suntik | Menyuntikkan kebutuhan | Bagian yang bisa ditukar saat menguji. | 7 | ex-faq,nd-tes
Kalau `layanan.js` mengimpor database langsung, tesnya juga butuh database. Berikan kebutuhannya dari luar.
```node
import express from "express";
import { once } from "node:events";

function buatApp({ gudang, jam = () => new Date() }) {
  const app = express();
  app.get("/menu", async (req, res) => res.json(await gudang.semua()));
  app.get("/salam", (req, res) => res.send(jam().getHours() < 11 ? "Selamat pagi" : "Selamat datang"));
  return app;
}

const gudangTiruan = { semua: async () => [{ id: 1, nama: "Kopi" }] };
const server = buatApp({ gudang: gudangTiruan, jam: () => new Date(2026, 11, 24, 7) }).listen(3000);
await once(server, "listening");
console.log(await (await fetch("http://localhost:3000/menu")).text());
console.log(await (await fetch("http://localhost:3000/salam")).text());
server.close();
```
### Satu tempat merangkai
Hanya `server.js` yang tahu bagian aslinya:
```js
const kolam = mysql.createPool(konfig.database);
const gudangMenu = buatGudangMenu(kolam);
const app = buatApp({ gudang: gudangMenu });
app.listen(konfig.port);
```
Kamu tidak butuh pustaka khusus untuk ini. Parameter fungsi sudah cukup.
### Apa yang pantas disuntikkan
- Database, pengirim email, dan layanan pembayaran.
- Jam dan angka acak, karena hasilnya berubah-ubah.
- **Bukan** fungsi biasa seperti `hitungTotal`. Itu cukup diimpor.
?? ej-suntik-email | ganti | Pengirim email dari luar | 30
`kirimEmail` tidak bisa ditukar saat dites. Ubah menjadi `buatApp({ kirimEmail })`.
```start
import express from "express";

const kirimEmail = async (ke) => { throw new Error("belum ada server email"); };

function buatApp() {
  const app = express();
  app.post("/daftar", async (req, res) => {
    await kirimEmail("sabrina@contoh.id");
    res.sendStatus(201);
  });
  return app;
}
```
```solve
import express from "express";

function buatApp({ kirimEmail }) {
  const app = express();
  app.post("/daftar", async (req, res) => {
    await kirimEmail("sabrina@contoh.id");
    res.sendStatus(201);
  });
  return app;
}
```
= (async () => { const terkirim = []; buatApp({ kirimEmail: async (ke) => terkirim.push(ke) }).listen(3000); const r = await fetch("http://localhost:3000/daftar", { method: "POST" }); return [r.status, terkirim]; })() ==> [201,["sabrina@contoh.id"]]
* Ambil `kirimEmail` dari parameter dengan `{ }`.
## ej-konfig | Pengaturan yang diperiksa | Berhenti di awal, bukan di tengah malam. | 6 | zod,nd-env
Semua isi `process.env` adalah teks, dan bisa tidak ada. Periksa sekali saat program dimulai.
```js
// konfig.js
import { z } from "zod";

const Bentuk = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.url("DATABASE_URL harus alamat lengkap"),
  KUNCI_SESI: z.string("KUNCI_SESI belum diisi").min(32, "KUNCI_SESI paling sedikit 32 huruf"),
  PAKAI_PROXY: z.stringbool().default(false),
});

const hasil = Bentuk.safeParse(process.env);
if (!hasil.success) {
  console.error("Pengaturan salah:\n" + z.prettifyError(hasil.error));
  process.exit(1);
}
export const konfig = Object.freeze(hasil.data);
```
```bash
DATABASE_URL=kedai node konfig.js; echo "kode keluar: $?"
```
```out
Pengaturan salah:
✖ DATABASE_URL harus alamat lengkap
  → at DATABASE_URL
✖ KUNCI_SESI belum diisi
  → at KUNCI_SESI
kode keluar: 1
```
: z.stringbool() :: Mengubah `true`, `1`, `yes`, dan lawannya menjadi benar atau salah.
: Object.freeze :: Pengaturan tidak bisa berubah saat program berjalan.
```banding js
if (process.env.PAKAI_PROXY) app.set("trust proxy", 1);
---
if (konfig.PAKAI_PROXY) app.set("trust proxy", 1);
---
Teks `"false"` dianggap benar oleh JavaScript, karena tidak kosong. Yang kiri tetap menyala walaupun diisi `false`.
```
Impor `konfig` dari file ini saja, dan jangan membaca `process.env` di tempat lain.
> Commit file `.env.contoh` yang berisi nama-nama variabelnya tanpa nilai. File `.env` sendiri tidak pernah masuk Git.
?? ej-konfig-boolean | tulis | Baca pengaturan | 30
Buat fungsi `baca(env)` dengan Zod yang mengembalikan `PORT` (angka, bawaan 3000) dan `MODE_UJI` (benar atau salah dari teks, bawaan `false`).
```solve
import { z } from "zod";

const Bentuk = z.object({
  PORT: z.coerce.number().default(3000),
  MODE_UJI: z.stringbool().default(false),
});
const baca = (env) => Bentuk.parse(env);
```
= baca({}) ==> {"PORT":3000,"MODE_UJI":false}
= baca({ PORT: "8080", MODE_UJI: "true" }) ==> {"PORT":8080,"MODE_UJI":true}
= baca({ MODE_UJI: "false" }).MODE_UJI ==> false :: Teks false dibaca sebagai salah
* `z.coerce.boolean()` menganggap teks "false" sebagai benar. Pakai yang lain.
## ej-gudang | Menyambungkan database | Kolam koneksi, gudang, dan nilai kembalian. | 8 | ex-db,nd-sqlite,mysql2
Contoh ini memakai SQLite bawaan Node.js supaya bisa langsung dicoba. Pola yang sama berlaku untuk MySQL dan PostgreSQL.
```js
// src/menu/gudang.js
export function buatGudangMenu(db) {
  const kolom = "id, nama, harga, stok";
  return {
    semua: ({ kata = "", batas = 10, lewati = 0 } = {}) =>
      db.prepare(`SELECT ${kolom} FROM menu WHERE nama LIKE ? ESCAPE '!' ORDER BY nama LIMIT ? OFFSET ?`)
        .all(`%${kata.replace(/[!%_]/g, "!$&")}%`, batas, lewati),
    cari: (id) => db.prepare(`SELECT ${kolom} FROM menu WHERE id = ?`).get(id),
    tambah: ({ nama, harga, stok = 0 }) =>
      db.prepare(`INSERT INTO menu (nama, harga, stok) VALUES (?, ?, ?) RETURNING ${kolom}`).get(nama, harga, stok),
    hapus: (id) => db.prepare("DELETE FROM menu WHERE id = ?").run(id).changes > 0,
  };
}
```
```js
// src/server.js
import express from "express";
import { DatabaseSync } from "node:sqlite";
import { buatGudangMenu } from "./menu/gudang.js";

const db = new DatabaseSync(process.env.BERKAS_DB ?? ":memory:");
db.exec("CREATE TABLE IF NOT EXISTS menu (id INTEGER PRIMARY KEY, nama TEXT NOT NULL UNIQUE, harga INTEGER NOT NULL, stok INTEGER NOT NULL) STRICT");
const gudang = buatGudangMenu(db);

const app = express();
app.use(express.json());
app.get("/api/menu", (req, res) => res.json(gudang.semua({ kata: String(req.query.kata ?? "") })));
app.post("/api/menu", (req, res) => res.status(201).json(gudang.tambah(req.body)));
app.delete("/api/menu/:id", (req, res) => res.sendStatus(gudang.hapus(Number(req.params.id)) ? 204 : 404));
app.listen(3000);
```
```bash
curl --json '{"nama":"Kopi 100%","harga":18000}' http://localhost:3000/api/menu; echo
curl --json '{"nama":"Teh","harga":10000,"stok":5}' http://localhost:3000/api/menu; echo
curl 'http://localhost:3000/api/menu?kata=%25'; echo
curl -X DELETE -o /dev/null -w '%{http_code}\n' http://localhost:3000/api/menu/9
```
```out
{"id":1,"nama":"Kopi 100%","harga":18000,"stok":0}
{"id":2,"nama":"Teh","harga":10000,"stok":5}
[{"id":1,"nama":"Kopi 100%","harga":18000,"stok":0}]
404
```
: Tanda tanya :: Nilai dikirim terpisah dari perintahnya. Tidak ada celah SQL injection.
: ESCAPE :: Tanda `%` dari pengguna dicari sebagai tanda biasa.
: RETURNING :: Baris yang baru dibuat langsung dikembalikan. MySQL tidak punya ini, jadi pakai `insertId` lalu ambil lagi.
### Dengan MySQL
```js
import mysql from "mysql2/promise";

const kolam = mysql.createPool({ uri: konfig.DATABASE_URL, connectionLimit: 10 });
const cari = async (id) => {
  const [baris] = await kolam.execute("SELECT id, nama FROM menu WHERE id = ?", [id]);
  return baris[0];
};
```
Buat kolamnya **sekali** saat program mulai. Membuat koneksi di setiap permintaan lambat, dan bisa menghabiskan jatah koneksi database.
?? ej-gudang-aman | perbaiki | Pencarian yang bocor | 30
Kata pencarian disambung langsung ke SQL. Kirim nilainya terpisah dengan tanda tanya, tetap dengan `%` di kedua sisi.
```start
import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(":memory:");
function cari(kata) {
  return db.prepare(`SELECT nama FROM menu WHERE nama LIKE '%${kata}%'`).all();
}
```
```solve
import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(":memory:");
function cari(kata) {
  return db.prepare("SELECT nama FROM menu WHERE nama LIKE ?").all(`%${kata}%`);
}
```
~ LIKE ? :: Nilainya digantikan tanda tanya
~ .all(`%${kata}%`) :: Kata dikirim sebagai parameter
!~ '%${kata}%' :: Kata tidak lagi menempel di SQL
* Tanda `%` masuk ke parameternya, bukan ke SQL-nya.
## ej-transaksi | Transaksi dalam satu permintaan | Pesanan dan stok berubah bersama. | 7 | nd-sqlite,mysql2
Membuat pesanan berarti mengurangi stok **dan** menyimpan pesanan. Kalau yang kedua gagal, yang pertama harus dibatalkan.
```js
// transaksi.js
import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(":memory:");
db.exec(`CREATE TABLE menu (id INTEGER PRIMARY KEY, nama TEXT, harga INTEGER, stok INTEGER CHECK (stok >= 0));
CREATE TABLE pesanan (id INTEGER PRIMARY KEY, menu_id INTEGER, jumlah INTEGER, total INTEGER);
INSERT INTO menu VALUES (1, 'Kopi', 18000, 3);`);

function transaksi(kerja) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const hasil = kerja();
    db.exec("COMMIT");
    return hasil;
  } catch (galat) {
    db.exec("ROLLBACK");
    throw galat;
  }
}

const pesan = (menuId, jumlah) => transaksi(() => {
  const menu = db.prepare("UPDATE menu SET stok = stok - ? WHERE id = ? AND stok >= ? RETURNING harga").get(jumlah, menuId, jumlah);
  if (!menu) throw new Error("Stok tidak cukup");
  return db.prepare("INSERT INTO pesanan (menu_id, jumlah, total) VALUES (?, ?, ?) RETURNING id, total").get(menuId, jumlah, menu.harga * jumlah);
});

for (const jumlah of [2, 2]) {
  try { console.log({ ...pesan(1, jumlah) }); } catch (e) { console.log(e.message); }
}
console.log("sisa:", db.prepare("SELECT stok FROM menu").get().stok);
```
```bash
node transaksi.js
```
```out
{ id: 1, total: 36000 }
Stok tidak cukup
sisa: 1
```
Pemeriksaan stok dan pengurangannya terjadi dalam **satu** perintah. Kalau dibaca dulu baru dikurangi, dua pembeli yang datang bersamaan bisa sama-sama lolos.
### Dengan MySQL
```js
export async function transaksi(kolam, kerja) {
  const koneksi = await kolam.getConnection();
  try {
    await koneksi.beginTransaction();
    const hasil = await kerja(koneksi);
    await koneksi.commit();
    return hasil;
  } catch (galat) {
    await koneksi.rollback();
    throw galat;
  } finally {
    koneksi.release();
  }
}
```
MySQL tidak punya `RETURNING`. Kurangi stok dengan `UPDATE … WHERE stok >= ?`, lalu periksa apakah `affectedRows` bernilai 1.
Semua perintah di dalamnya harus memakai `koneksi` yang sama, bukan `kolam`. Kalau `release()` terlupa, kolamnya habis dan server berhenti menjawab.
### Yang tidak boleh di dalam transaksi
Mengirim email dan memanggil layanan pembayaran. Keduanya lambat dan tidak bisa dibatalkan. Kerjakan setelah `commit`.
?? ej-transaksi-urut | perbaiki | Email yang terlalu cepat | 30
Email terkirim sebelum pesanannya pasti tersimpan. Pindahkan supaya dikirim setelah transaksi berhasil.
```start
const jejak = [];
const transaksi = async (kerja) => { jejak.push("mulai"); const h = await kerja(); jejak.push("simpan"); return h; };
const kirimEmail = async () => { jejak.push("email"); };

async function pesan() {
  return transaksi(async () => {
    const pesanan = { id: 1 };
    await kirimEmail(pesanan);
    return pesanan;
  });
}
```
```solve
const jejak = [];
const transaksi = async (kerja) => { jejak.push("mulai"); const h = await kerja(); jejak.push("simpan"); return h; };
const kirimEmail = async () => { jejak.push("email"); };

async function pesan() {
  const pesanan = await transaksi(async () => ({ id: 1 }));
  await kirimEmail(pesanan);
  return pesanan;
}
```
= pesan().then((p) => [p.id, jejak]) ==> [1,["mulai","simpan","email"]]
* Simpan hasil `transaksi` dulu, baru kirim email.
## ej-halaman | Membagi halaman | Penanda, header Link, dan batas yang aman. | 7 | api-res,rfc8288
`OFFSET` mudah, tetapi makin lambat di halaman jauh, dan datanya bisa terlewat kalau ada baris baru. **Penanda** mengingat baris terakhir yang sudah dikirim.
```node
import express from "express";
import { once } from "node:events";

const app = express();
const menu = Array.from({ length: 7 }, (_, i) => ({ id: i + 1, nama: `Menu ${i + 1}` }));
const kode = { buat: (id) => Buffer.from(String(id)).toString("base64url"), baca: (t) => Number(Buffer.from(String(t), "base64url").toString()) };

app.get("/api/menu", (req, res) => {
  const batas = Math.min(50, Math.max(1, Number.parseInt(req.query.batas, 10) || 3));
  const setelah = req.query.setelah === undefined ? 0 : kode.baca(req.query.setelah);
  if (!Number.isInteger(setelah)) return res.status(400).json({ galat: "Penanda tidak dikenal" });

  const isi = menu.filter((m) => m.id > setelah).slice(0, batas + 1);
  const adaLagi = isi.length > batas;
  const data = isi.slice(0, batas);
  const berikutnya = adaLagi ? kode.buat(data.at(-1).id) : null;
  if (adaLagi) res.links({ next: `${req.baseUrl}${req.path}?batas=${batas}&setelah=${berikutnya}` });
  res.json({ data: data.map((m) => m.id), berikutnya });
});

const server = app.listen(3000);
await once(server, "listening");
let penanda = "";
do {
  const r = await fetch(`http://localhost:3000/api/menu${penanda && `?setelah=${penanda}`}`);
  const isi = await r.json();
  console.log(isi.data, r.headers.get("link"));
  penanda = isi.berikutnya;
} while (penanda);
server.close();
```
: batas + 1 :: Ambil satu lebih banyak. Kalau ada, berarti masih ada halaman berikutnya, tanpa menghitung seluruh tabel.
: res.links :: Mengisi header `Link`, tempat baku untuk alamat halaman berikutnya.
: base64url :: Supaya pemakai API tidak menebak-nebak isinya. Ini bukan pengaman.
Di SQL menjadi `WHERE id > ? ORDER BY id LIMIT ?`. Kolom urutnya harus unik. Kalau mengurutkan menurut harga, tambahkan `id` sebagai urutan kedua.
### Kapan memakai nomor halaman
Kalau pengguna perlu melompat ke halaman 7, dan datanya hanya beberapa ribu baris, `OFFSET` masih baik-baik saja.
?? ej-halaman-lagi | tulis | Masih ada lagi? | 35
Tulis `potong(baris, batas)`. `baris` sudah diambil sebanyak `batas + 1`. Kembalikan `{ data, berikutnya }`: data paling banyak `batas`, dan `berikutnya` berisi `id` terakhir di data, atau `null` kalau tidak ada lagi.
```solve
function potong(baris, batas) {
  const data = baris.slice(0, batas);
  return { data, berikutnya: baris.length > batas ? data.at(-1).id : null };
}
```
= potong([{ id: 1 }, { id: 2 }, { id: 3 }], 2) ==> {"data":[{"id":1},{"id":2}],"berikutnya":2}
= potong([{ id: 4 }, { id: 5 }], 2) ==> {"data":[{"id":4},{"id":5}],"berikutnya":null}
= potong([], 2) ==> {"data":[],"berikutnya":null}
* `baris.length > batas` berarti masih ada.
