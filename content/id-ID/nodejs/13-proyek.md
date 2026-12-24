# Proyek akhir
## nd-akhir-rencana | Merancang API kedai | Alamat, tabel, dan pembagian file. | 6 | api-sqlite,ex-routing
Di bab ini kamu membangun API kedai yang lengkap: menu, pesanan, stok, pemeriksaan data, galat terpusat, dan tes. Semuanya hanya memakai Express, Zod, dan modul bawaan.
### Yang harus bisa dilakukan
: GET /api/menu :: Daftar menu.
: POST /api/menu :: Menambah menu.
: POST /api/pesanan :: Memesan. Stok berkurang, dan ditolak kalau tidak cukup.
: GET /api/pesanan/:id :: Melihat satu pesanan.
### Susunan file
```text
kedai/
  package.json
  src/
    db.js       membuka database dan membuat tabel
    gudang.js   semua SQL
    app.js      rute, pemeriksaan data, dan galat
    server.js   menyalakan dan mematikan server
  test/
    api.test.js
```
```bash
mkdir kedai && cd kedai
npm init -y
npm pkg set type=module scripts.dev="node --watch src/server.js" scripts.test="node --test"
npm install express zod
```
### Tabelnya
```js
// src/db.js
import { Database } from "node:sqlite";

export function bukaDb(alamat) {
  const db = new Database(alamat, { timeout: 5000 });
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS menu (
      id INTEGER PRIMARY KEY,
      nama TEXT NOT NULL UNIQUE,
      harga INTEGER NOT NULL CHECK (harga > 0),
      stok INTEGER NOT NULL DEFAULT 0 CHECK (stok >= 0)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS pesanan (
      id INTEGER PRIMARY KEY,
      menu_id INTEGER NOT NULL REFERENCES menu(id),
      jumlah INTEGER NOT NULL CHECK (jumlah > 0),
      harga INTEGER NOT NULL,
      dibuat TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) STRICT;
  `);
  return db;
}
```
Harga ikut disalin ke `pesanan`. Kalau harga menu naik besok, nota lama tidak ikut berubah.
> Uang disimpan sebagai bilangan bulat rupiah. Pecahan seperti `0.1 + 0.2` tidak pernah tepat di komputer.
?? nd-akhir-rencana-total | tulis | Total pesanan | 35
Tulis `total(pesanan)`. `pesanan` berupa array `{ harga, jumlah }`. Kembalikan jumlah seluruhnya. Kalau ada `harga` atau `jumlah` yang bukan bilangan bulat, lempar `TypeError`.
```solve
function total(pesanan) {
  return pesanan.reduce((n, { harga, jumlah }) => {
    if (!Number.isInteger(harga) || !Number.isInteger(jumlah)) throw new TypeError("Harus bilangan bulat");
    return n + harga * jumlah;
  }, 0);
}
```
= total([{ harga: 18000, jumlah: 2 }, { harga: 10000, jumlah: 1 }]) ==> 46000
= total([]) ==> 0
= (() => { try { total([{ harga: "18000", jumlah: 1 }]); } catch (e) { return e.name; } })() ==> "TypeError" :: Harga berupa teks ditolak
* `Number.isInteger("5")` menghasilkan `false`.
## nd-akhir-data | Lapisan data | Semua SQL di satu file. | 7 | api-sqlite
```js
// src/gudang.js
export class StokHabis extends Error {
  status = 409;
}

export function buatGudang(db) {
  const satuMenu = db.prepare("SELECT * FROM menu WHERE id = ?");
  const semuaMenu = db.prepare("SELECT * FROM menu ORDER BY nama LIMIT ? OFFSET ?");
  const tambahMenu = db.prepare("INSERT INTO menu (nama, harga, stok) VALUES (:nama, :harga, :stok)");
  const kurangi = db.prepare("UPDATE menu SET stok = stok - :jumlah WHERE id = :menuId AND stok >= :jumlah");
  const tambahPesanan = db.prepare("INSERT INTO pesanan (menu_id, jumlah, harga) VALUES (?, ?, ?)");
  const satuPesanan = db.prepare(`
    SELECT p.id, m.nama AS menu, p.jumlah, p.harga * p.jumlah AS total
    FROM pesanan p JOIN menu m ON m.id = p.menu_id WHERE p.id = ?
  `);

  return {
    menu: (hal = 1, per = 20) => semuaMenu.all(per, (hal - 1) * per),
    tambahMenu: (data) => satuMenu.get(tambahMenu.run(data).lastInsertRowid),
    pesanan: (id) => satuPesanan.get(id),
    pesan({ menuId, jumlah }) {
      db.exec("BEGIN IMMEDIATE");
      try {
        const menu = satuMenu.get(menuId);
        if (!menu) throw Object.assign(new Error("Menu tidak ada"), { status: 404 });
        if (kurangi.run({ menuId, jumlah }).changes === 0) throw new StokHabis(`Sisa ${menu.nama}: ${menu.stok}`);
        const { lastInsertRowid } = tambahPesanan.run(menuId, jumlah, menu.harga);
        db.exec("COMMIT");
        return satuPesanan.get(lastInsertRowid);
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
    },
  };
}
```
```js
// coba.js
import { bukaDb } from "./src/db.js";
import { buatGudang } from "./src/gudang.js";

const gudang = buatGudang(bukaDb(":memory:"));
gudang.tambahMenu({ nama: "Kopi", harga: 18000, stok: 3 });
console.log({ ...gudang.pesan({ menuId: 1, jumlah: 2 }) });
try {
  gudang.pesan({ menuId: 1, jumlah: 2 });
} catch (e) {
  console.log(e.status, e.message);
}
console.log({ ...gudang.menu()[0] });
```
```out
{ id: 1, menu: 'Kopi', jumlah: 2, total: 36000 }
409 Sisa Kopi: 1
{ id: 1, nama: 'Kopi', harga: 18000, stok: 1 }
```
Perhatikan `WHERE … AND stok >= :jumlah`. Pemeriksaan dan pengurangan terjadi dalam **satu perintah**, sehingga dua pembeli tidak bisa mengambil kopi terakhir bersamaan.
### Mengapa disiapkan di awal?
`prepare` membaca dan menyusun rencana SQL. Kalau dilakukan sekali di awal, setiap permintaan tinggal menjalankannya. Salah ketik SQL juga langsung ketahuan saat server menyala.
?? nd-akhir-data-gudang | tulis | Gudang di memori | 50
Tulis `buatGudang()` versi memori untuk tes. `tambah({ nama, stok })` mengembalikan menu dengan `id` mulai dari 1. `ambil(id, jumlah)` mengurangi stok dan mengembalikan sisanya, atau melempar `Error("Stok habis")` tanpa mengubah apa pun.
```solve
function buatGudang() {
  const menu = new Map();
  return {
    tambah(data) {
      const baru = { id: menu.size + 1, ...data };
      menu.set(baru.id, baru);
      return baru;
    },
    ambil(id, jumlah) {
      const m = menu.get(id);
      if (!m || m.stok < jumlah) throw new Error("Stok habis");
      m.stok -= jumlah;
      return m.stok;
    },
  };
}
```
= buatGudang().tambah({ nama: "Kopi", stok: 3 }) ==> {"id":1,"nama":"Kopi","stok":3}
= (() => { const g = buatGudang(); g.tambah({ nama: "Kopi", stok: 3 }); const a = g.ambil(1, 2); let p; try { g.ambil(1, 2); } catch (e) { p = e.message; } return [a, p, g.ambil(1, 1)]; })() ==> [1,"Stok habis",0] :: Yang gagal tidak mengurangi stok
* Periksa stok **sebelum** menguranginya.
## nd-akhir-api | Lapisan HTTP | Rute, pemeriksaan, dan galat. | 8 | ex-routing,zod
```js
// src/app.js
import express from "express";
import { z } from "zod";

const id = z.coerce.number().int().positive();
const MenuBaru = z.object({
  nama: z.string("Nama wajib diisi").trim().min(1, "Nama wajib diisi").max(60),
  harga: z.number().int().positive("Harga harus lebih dari 0"),
  stok: z.number().int().min(0).default(0),
});
const PesananBaru = z.object({ menuId: id, jumlah: z.number().int().min(1).max(50) });

export function buatApp(gudang, { catat = console.error } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "20kb" }));

  app.get("/sehat", (req, res) => res.send("ok"));
  app.get("/api/menu", (req, res) => res.json(gudang.menu(id.catch(1).parse(req.query.hal))));
  app.post("/api/menu", (req, res) => res.status(201).json(gudang.tambahMenu(MenuBaru.parse(req.body))));
  app.post("/api/pesanan", (req, res) => {
    const baru = gudang.pesan(PesananBaru.parse(req.body));
    res.status(201).location(`/api/pesanan/${baru.id}`).json(baru);
  });
  app.get("/api/pesanan/:id", (req, res) => {
    const satu = gudang.pesanan(id.parse(req.params.id));
    if (!satu) return res.status(404).json({ galat: "Pesanan tidak ada" });
    res.json(satu);
  });

  app.use((req, res) => res.status(404).json({ galat: "Alamat tidak ada" }));
  app.use((e, req, res, next) => {
    if (res.headersSent) return next(e);
    if (e instanceof z.ZodError) return res.status(422).json({ galat: "Data belum benar", rincian: z.flattenError(e).fieldErrors });
    if (e.message?.startsWith("UNIQUE constraint")) return res.status(409).json({ galat: "Nama sudah dipakai" });
    const status = e.status ?? 500;
    if (status >= 500) catat(e);
    res.status(status).json({ galat: status >= 500 ? "Server bermasalah" : e.message });
  });
  return app;
}
```
```js
// src/server.js
import { once } from "node:events";
import { bukaDb } from "./db.js";
import { buatGudang } from "./gudang.js";
import { buatApp } from "./app.js";

const db = bukaDb(process.env.DB ?? "kedai.db");
const server = buatApp(buatGudang(db)).listen(process.env.PORT ?? 3000);
await once(server, "listening");
console.log("Kedai buka");

for (const sinyal of ["SIGINT", "SIGTERM"]) {
  process.once(sinyal, () => {
    setTimeout(() => process.exit(1), 10_000).unref();
    server.close(() => db.close());
  });
}
```
Setiap rute hanya dua atau tiga baris. Pemeriksaan ada di bentuk Zod, aturan stok ada di gudang, dan status galat ada di satu tempat.
### Mencobanya
```bash
DB=:memory: PORT=3123 timeout 2 node src/server.js &
sleep 1
curl -s -X POST localhost:3123/api/menu -H 'Content-Type: application/json' -d '{"nama":"Kopi","harga":18000,"stok":3}'; echo
curl -s -X POST localhost:3123/api/pesanan -H 'Content-Type: application/json' -d '{"menuId":1,"jumlah":9}'; echo
curl -s -X POST localhost:3123/api/menu -H 'Content-Type: application/json' -d '{"harga":-1}'; echo
wait
```
```out
Kedai buka
{"id":1,"nama":"Kopi","harga":18000,"stok":3}
{"galat":"Sisa Kopi: 3"}
{"galat":"Data belum benar","rincian":{"nama":["Nama wajib diisi"],"harga":["Harga harus lebih dari 0"]}}
```
?? nd-akhir-api-lengkap | tulis | API kedai kecil | 60
Buat API Express di port 3000 dengan data di memori. POST `/api/menu` memeriksa bahwa `nama` teks tidak kosong dan `harga` bilangan bulat positif: jawab 422 kalau salah, atau 201 dengan `{ id, nama, harga }`. `id` mulai dari 1. GET `/api/menu/:id` menjawab menunya, atau 404.
```solve
import express from "express";
import { z } from "zod";

const Menu = z.object({ nama: z.string().trim().min(1), harga: z.number().int().positive() });
const menu = [];

const app = express();
app.use(express.json());

app.post("/api/menu", (req, res) => {
  const hasil = Menu.safeParse(req.body);
  if (!hasil.success) return res.status(422).json({ galat: z.flattenError(hasil.error).fieldErrors });
  const baru = { id: menu.length + 1, ...hasil.data };
  menu.push(baru);
  res.status(201).json(baru);
});

app.get("/api/menu/:id", (req, res) => {
  const satu = menu.find((m) => m.id === Number(req.params.id));
  if (!satu) return res.status(404).json({ galat: "Menu tidak ada" });
  res.json(satu);
});

app.listen(3000);
```
= fetch("http://localhost:3000/api/menu", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nama: "Kopi", harga: 18000 }) }).then(async (r) => [r.status, await r.json()]) ==> [201,{"id":1,"nama":"Kopi","harga":18000}] :: Menu tersimpan
= fetch("http://localhost:3000/api/menu", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nama: "", harga: 5 }) }).then((r) => r.status) ==> 422 :: Nama kosong ditolak
= fetch("http://localhost:3000/api/menu", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nama: "Teh", harga: -5 }) }).then((r) => r.status) ==> 422 :: Harga negatif ditolak
= fetch("http://localhost:3000/api/menu/1").then((r) => r.json()) ==> {"id":1,"nama":"Kopi","harga":18000}
= fetch("http://localhost:3000/api/menu/9").then((r) => r.status) ==> 404
* Jangan lupa `express.json()` sebelum rutenya.
## nd-akhir-uji | Menguji dan memperluas | Tes menyeluruh, lalu tantangan sendiri. | 7 | api-test
```js
// test/api.test.js
import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { bukaDb } from "../src/db.js";
import { buatGudang } from "../src/gudang.js";
import { buatApp } from "../src/app.js";

let server;
let kirim;
beforeEach(async () => {
  server = buatApp(buatGudang(bukaDb(":memory:"))).listen(0);
  await once(server, "listening");
  kirim = async (method, alamat, isi) => {
    const r = await fetch(`http://localhost:${server.address().port}${alamat}`, { method, headers: { "Content-Type": "application/json" }, body: isi && JSON.stringify(isi) });
    return { status: r.status, isi: await r.json() };
  };
  await kirim("POST", "/api/menu", { nama: "Kopi", harga: 18000, stok: 3 });
});
afterEach(() => server.close());

test("memesan mengurangi stok", async () => {
  const r = await kirim("POST", "/api/pesanan", { menuId: 1, jumlah: 2 });
  assert.equal(r.status, 201);
  assert.equal(r.isi.total, 36000);
  assert.equal((await kirim("GET", "/api/menu")).isi[0].stok, 1);
});

test("stok tidak cukup menjawab 409 dan tidak mengubah apa pun", async () => {
  assert.equal((await kirim("POST", "/api/pesanan", { menuId: 1, jumlah: 9 })).status, 409);
  assert.equal((await kirim("GET", "/api/menu")).isi[0].stok, 3);
});

test("sepuluh pembeli berebut tiga kopi", async () => {
  const semua = await Promise.all(Array.from({ length: 10 }, () => kirim("POST", "/api/pesanan", { menuId: 1, jumlah: 1 })));
  assert.equal(semua.filter((r) => r.status === 201).length, 3);
});

test("nama ganda ditolak", async () => {
  assert.equal((await kirim("POST", "/api/menu", { nama: "Kopi", harga: 1 })).status, 409);
});
```
```bash
node --test --test-reporter=dot
```
```out
....
```
Empat titik berarti empat tes lulus. Tanpa `--test-reporter=dot`, setiap nama tes ditampilkan.
### Tantangan sendiri
1. Tambahkan `PATCH /api/menu/:id` untuk mengubah harga dan stok.
2. Tambahkan akun kasir dengan `scrypt` dan sesi. Hanya kasir yang boleh menambah menu.
3. Tambahkan laporan penjualan per hari dengan `GROUP BY`.
4. Kirim pesanan baru ke layar dapur dengan Server-Sent Events.
5. Bungkus dengan Docker, lalu pasang di server.
Mulailah dari nomor satu, dan tulis tesnya lebih dulu.
?? nd-akhir-uji-stok | tulis | Tes untuk stok | 45
Tulis dua tes untuk `ambil`: mengambil 2 dari stok 3 menyisakan 1, dan mengambil 5 dari stok 3 melempar galat.
```start
import test from "node:test";
import assert from "node:assert/strict";

function ambil(menu, jumlah) {
  if (menu.stok < jumlah) throw new Error("Stok habis");
  menu.stok -= jumlah;
  return menu.stok;
}

// Tulis dua tes di sini
```
```solve
import test from "node:test";
import assert from "node:assert/strict";

function ambil(menu, jumlah) {
  if (menu.stok < jumlah) throw new Error("Stok habis");
  menu.stok -= jumlah;
  return menu.stok;
}

test("stok berkurang", () => {
  assert.equal(ambil({ stok: 3 }, 2), 1);
});
test("stok tidak cukup", () => {
  assert.throws(() => ambil({ stok: 3 }, 5), /Stok habis/);
});
```
= hasilTes() ==> {"lulus":2,"gagal":0}
~ assert.throws( :: Galatnya ikut diuji
* Bungkus pemanggilan yang gagal dengan `() =>`.
## nd-dasar | Ringkasan dan latihan campuran | Semua yang penting di satu halaman. | 8 | api-globals,learn-intro
### Perintah
: node app.js :: Menjalankan.
: node --watch app.js :: Menjalankan lagi setiap kali filenya berubah.
: node --env-file=.env app.js :: Membaca pengaturan.
: node --test :: Menjalankan semua tes.
: npm install / npm ci :: Memasang untuk mengembangkan / memasang persis menurut file kunci.
### Modul bawaan
: node:fs/promises :: File dan folder.
: node:path :: Menyusun alamat file.
: node:http :: Server mentah.
: node:crypto :: Hash, nomor acak, dan tanda tangan.
: node:sqlite :: Database satu file.
: node:test, node:assert/strict :: Tes.
: node:worker_threads :: Hitungan berat.
### Pegangan
1. Selalu tunggu promise, atau tangani galatnya.
2. Jangan memakai fungsi `…Sync` di dalam server.
3. Periksa semua data dari luar dengan Zod.
4. SQL selalu memakai isian, tidak pernah ditempel.
5. Rahasia ada di `.env`, dan `.env` ada di `.gitignore`.
6. Kata sandi di-hash dengan scrypt atau Argon2.
7. Pengunjung melihat pesan umum, server mencatat yang lengkap.
8. Tangani SIGTERM supaya tidak ada pesanan yang hilang.
### Selanjutnya
Sambungkan API ini dengan tampilan di kategori **Fullstack Node.js**, atau perdalam SQL di kategori **Database**.
! Cannot use import statement outside a module | Filenya dianggap modul gaya lama. | `"type": "module"` belum ada. | Tambahkan di `package.json`, atau beri nama `.mjs`.
! ERR_MODULE_NOT_FOUND | Filenya tidak ditemukan. | Lupa `.js` atau `./` di alamat impor. | Tulis `./harga.js` lengkap.
! EADDRINUSE: address already in use :::3000 | Port 3000 sedang dipakai. | Server lama masih berjalan. | Hentikan dengan Ctrl+C, atau pakai port lain.
! document is not defined | Tidak ada halaman di Node.js. | Memakai kode khusus browser. | Pindahkan kode itu ke sisi browser.
?? nd-dasar-berkas | isi | Membaca daftar menu | 25
Lengkapi supaya `menu.json` dibaca sebagai teks, lalu diubah menjadi data.
```start
import { readFile } from "node:fs/promises";

const teks = ___ readFile("menu.json", ___);
const menu = ___(teks);
```
```solve
import { readFile } from "node:fs/promises";

const teks = await readFile("menu.json", "utf8");
const menu = JSON.parse(teks);
```
~ await readFile("menu.json", "utf8") :: File dibaca sebagai teks dan ditunggu
~ JSON.parse(teks) :: Teks diubah menjadi data
* Tanpa jenis huruf, hasilnya Buffer.
?? nd-dasar-impor | perbaiki | Modul yang tidak ditemukan | 20
Kedua impor ini gagal. Yang pertama file milikmu, yang kedua modul bawaan Node.js.
```start
import { rupiah } from "harga";
import { join } from "node/path";
```
```solve
import { rupiah } from "./harga.js";
import { join } from "node:path";
```
~ from "./harga.js" :: File sendiri memakai ./ dan .js
~ from "node:path" :: Modul bawaan memakai node:
* Alamat file harus lengkap.
?? nd-dasar-rute | tulis | Pemilih rute | 40
Tulis `rute(method, alamat)`. Kembalikan `"daftar"` untuk GET `/api/menu`, `"tambah"` untuk POST `/api/menu`, `"satu:7"` untuk GET `/api/menu/7` (angkanya sesuai alamat), dan `"404"` untuk lainnya.
```solve
function rute(method, alamat) {
  if (alamat === "/api/menu") {
    if (method === "GET") return "daftar";
    if (method === "POST") return "tambah";
  }
  const cocok = alamat.match(/^\/api\/menu\/(\d+)$/);
  if (method === "GET" && cocok) return `satu:${cocok[1]}`;
  return "404";
}
```
= rute("GET", "/api/menu") ==> "daftar"
= rute("POST", "/api/menu") ==> "tambah"
= rute("GET", "/api/menu/7") ==> "satu:7"
= rute("GET", "/api/menu/abc") ==> "404" :: Id harus angka
= rute("DELETE", "/api/menu") ==> "404"
* `\d+` berarti satu angka atau lebih.
?? nd-dasar-port | tulis | Membaca pengaturan | 30
Tulis `ambilPort(env)`. Kembalikan `env.PORT` sebagai angka. Kalau tidak ada atau bukan bilangan bulat 1 sampai 65535, kembalikan `3000`.
```solve
function ambilPort(env) {
  const port = Number(env.PORT);
  return Number.isInteger(port) && port >= 1 && port <= 65535 ? port : 3000;
}
```
= ambilPort({ PORT: "4000" }) ==> 4000
= ambilPort({}) ==> 3000
= ambilPort({ PORT: "abc" }) ==> 3000
= ambilPort({ PORT: "99999" }) ==> 3000
* `Number(undefined)` menghasilkan `NaN`.
?? nd-dasar-jawab | perbaiki | Browser yang menunggu terus | 25
Permintaan ke server ini tidak pernah selesai. Tambahkan baris yang mengirim `{ siap: true }` sebagai JSON dan menutup jawaban.
```start
createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
});
```
```solve
createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ siap: true }));
});
```
~ res.end( JSON.stringify( { siap : true } ) ) :: Jawaban dikirim dan ditutup
* `writeHead` hanya mengirim status dan header.
