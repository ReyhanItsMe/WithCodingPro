# Pengujian dan TypeScript
## nd-tes | Tes dengan node:test | Memeriksa kode secara otomatis. | 8 | api-test,api-assert,learn-test
Tes adalah kode yang memeriksa kode lain. Node.js sudah membawa alatnya, jadi tidak perlu memasang apa pun.
```node
import { describe, it } from "node:test";
import assert from "node:assert/strict";

function total(isi, diskon = 0) {
  if (diskon < 0 || diskon > 100) throw new RangeError("Diskon harus 0 sampai 100");
  const jumlah = isi.reduce((n, x) => n + x.harga * x.jumlah, 0);
  return Math.round(jumlah * (1 - diskon / 100));
}

describe("total", () => {
  it("menjumlahkan semua isi", () => {
    assert.equal(total([{ harga: 10000, jumlah: 2 }, { harga: 5000, jumlah: 1 }]), 25000);
  });
  it("memotong diskon", () => {
    assert.equal(total([{ harga: 10000, jumlah: 1 }], 25), 7500);
  });
  it("menolak diskon yang aneh", () => {
    assert.throws(() => total([], 150), RangeError);
  });
});
```
Coba ubah `7500` menjadi `8000`, lalu jalankan lagi untuk melihat tes yang gagal.
### Menjalankan di komputer
Simpan tes di file berakhiran `.test.js`, lalu:
```bash
node --test
node --test --watch
node --test --test-name-pattern="diskon"
```
Tidak ada file yang perlu didaftarkan. Node.js mencari semua `*.test.js` dan isi folder `test`.
### Pemeriksaan yang sering dipakai
: assert.equal(a, b) :: Sama persis, seperti `===`.
: assert.deepEqual(a, b) :: Isi objek atau array sama.
: assert.throws(f, Jenis) :: Fungsinya melempar galat.
: assert.rejects(janji, Jenis) :: Promise-nya gagal. Jangan lupa `await`.
: assert.match(teks, /pola/) :: Teksnya cocok dengan pola.
> Impor dari `node:assert/strict`. Tanpa `/strict`, `assert.equal(1, "1")` dianggap lulus.
### Apa yang layak diuji?
Mulai dari aturan yang kalau salah merugikan orang: harga, stok, dan hak akses. Uji juga pinggirannya: daftar kosong, nol, dan masukan yang salah. Setiap kali menemukan bug, tulis tesnya dulu, baru perbaiki.
### Tes async
```banding js
it("menyimpan", () => {
  assert.rejects(simpan({}));
});
---
it("menyimpan", async () => {
  await assert.rejects(simpan({}));
});
---
Tanpa `await`, tes selesai sebelum pemeriksaannya. Tes itu selalu lulus, walaupun kodenya salah.
```
?? nd-tes-pertama | tulis | Menulis tes | 45
Tulis **dua tes** untuk `ongkir`: berat 1 kg menghasilkan 9000, dan berat 0 melempar `RangeError`.
```start
import test from "node:test";
import assert from "node:assert/strict";

function ongkir(kg) {
  if (!(kg > 0)) throw new RangeError("Berat harus lebih dari 0");
  return Math.ceil(kg) * 9000;
}

// Tulis dua tes di sini
```
```solve
import test from "node:test";
import assert from "node:assert/strict";

function ongkir(kg) {
  if (!(kg > 0)) throw new RangeError("Berat harus lebih dari 0");
  return Math.ceil(kg) * 9000;
}

test("1 kg", () => {
  assert.equal(ongkir(1), 9000);
});
test("menolak berat 0", () => {
  assert.throws(() => ongkir(0), RangeError);
});
```
= hasilTes() ==> {"lulus":2,"gagal":0} :: Dua tes lulus
~ assert.throws( :: Galatnya ikut diuji
* `assert.throws` menerima **fungsi**, bukan hasil pemanggilannya.
?? nd-tes-bug | perbaiki | Tes yang menemukan bug | 40
Tesnya sudah benar, tetapi satu gagal. Perbaiki `rataRata`, jangan ubah tesnya.
```start
import test from "node:test";
import assert from "node:assert/strict";

function rataRata(angka) {
  return angka.reduce((a, b) => a + b) / angka.length;
}

test("menghitung", () => assert.equal(rataRata([2, 4]), 3));
test("daftar kosong bernilai 0", () => assert.equal(rataRata([]), 0));
```
```solve
import test from "node:test";
import assert from "node:assert/strict";

function rataRata(angka) {
  if (angka.length === 0) return 0;
  return angka.reduce((a, b) => a + b) / angka.length;
}

test("menghitung", () => assert.equal(rataRata([2, 4]), 3));
test("daftar kosong bernilai 0", () => assert.equal(rataRata([]), 0));
```
= hasilTes() ==> {"lulus":2,"gagal":0}
= rataRata([]) ==> 0
* Tangani daftar kosong sebelum membagi.
## nd-tiruan | Fungsi dan waktu tiruan | mock.fn, mock.method, dan mock.timers. | 7 | api-test,learn-mock
Tes tidak boleh benar-benar mengirim email atau menunggu satu jam. Ganti bagian itu dengan tiruan.
```node
import test from "node:test";
import assert from "node:assert/strict";

async function daftar(email, { kirim }) {
  if (!email.includes("@")) throw new Error("Email salah");
  await kirim(email, "Selamat datang");
  return { email };
}

test("mengirim satu email sambutan", async (t) => {
  const kirim = t.mock.fn(async () => {});
  await daftar("sabrina@contoh.id", { kirim });
  assert.equal(kirim.mock.callCount(), 1);
  assert.deepEqual(kirim.mock.calls[0].arguments, ["sabrina@contoh.id", "Selamat datang"]);
});

test("email yang salah tidak dikirimi", async (t) => {
  const kirim = t.mock.fn();
  await assert.rejects(daftar("sabrina", { kirim }));
  assert.equal(kirim.mock.callCount(), 0);
});
```
: t.mock.fn(isi) :: Fungsi yang mencatat semua pemanggilannya.
: t.mock.method(objek, "nama", isi) :: Mengganti satu fungsi milik objek. Dikembalikan otomatis sesudah tes.
: mock.calls :: Daftar pemanggilan beserta masukannya.
### Memajukan waktu
```node
import test from "node:test";
import assert from "node:assert/strict";

function ingatkan(kabar) {
  setTimeout(() => kabar("Pesanan sudah 1 jam"), 3_600_000);
}

test("mengingatkan sesudah satu jam", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const kabar = t.mock.fn();
  ingatkan(kabar);
  t.mock.timers.tick(3_599_999);
  assert.equal(kabar.mock.callCount(), 0);
  t.mock.timers.tick(1);
  assert.equal(kabar.mock.callCount(), 1);
});
```
Satu jam terlewati dalam sekejap.
### Jangan berlebihan
Kalau semuanya tiruan, yang diuji hanya tiruannya. Tiru yang di luar kendalimu: email, pembayaran, waktu. Untuk database, pakai SQLite `":memory:"` yang sungguhan.
> Fungsi seperti `daftar` mudah diuji karena `kirim` **diberikan dari luar**. Kalau ia mengimpor pengirim email sendiri, menggantinya jauh lebih sulit.
?? nd-tiruan-panggil | isi | Memeriksa pemanggilan | 35
Lengkapi tes supaya memastikan `catat` dipanggil satu kali dengan `"Kopi"`.
```start
import test from "node:test";
import assert from "node:assert/strict";

function pesan(menu, catat) {
  catat(menu.trim());
}

test("mencatat nama yang rapi", (t) => {
  const catat = t.mock.___();
  pesan("  Kopi ", catat);
  assert.equal(catat.mock.___(), 1);
  assert.deepEqual(catat.mock.calls[0].___, ["Kopi"]);
});
```
```solve
import test from "node:test";
import assert from "node:assert/strict";

function pesan(menu, catat) {
  catat(menu.trim());
}

test("mencatat nama yang rapi", (t) => {
  const catat = t.mock.fn();
  pesan("  Kopi ", catat);
  assert.equal(catat.mock.callCount(), 1);
  assert.deepEqual(catat.mock.calls[0].arguments, ["Kopi"]);
});
```
= hasilTes() ==> {"lulus":1,"gagal":0}
~ callCount() :: Jumlah pemanggilan diperiksa
* Masukan setiap pemanggilan ada di `arguments`.
## nd-uji-api | Menguji API | Server sungguhan di port acak. | 8 | api-test,ex-routing
Cara paling meyakinkan untuk menguji API adalah memanggilnya seperti pemakai biasa.
```node
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";

function buatApp() {
  const menu = [];
  const app = express();
  app.use(express.json());
  app.get("/api/menu", (req, res) => res.json(menu));
  app.post("/api/menu", (req, res) => {
    if (!req.body?.nama) return res.status(422).json({ galat: "Nama wajib diisi" });
    menu.push({ id: menu.length + 1, nama: req.body.nama });
    res.status(201).json(menu.at(-1));
  });
  return app;
}

let server;
let url;
before(async () => {
  server = buatApp().listen(0);
  await once(server, "listening");
  url = `http://localhost:${server.address().port}/api/menu`;
});
after(() => server.close());

const kirim = (isi) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(isi) });

test("menyimpan menu baru", async () => {
  const r = await kirim({ nama: "Kopi" });
  assert.equal(r.status, 201);
  assert.deepEqual(await (await fetch(url)).json(), [{ id: 1, nama: "Kopi" }]);
});

test("menolak menu tanpa nama", async () => {
  assert.equal((await kirim({})).status, 422);
});
```
: listen(0) :: Sistem memilih port yang kosong, jadi tes bisa berjalan bersamaan.
: before :: Berjalan sekali sebelum semua tes.
: after :: Berjalan sekali sesudahnya. Kalau server tidak ditutup, `node --test` tidak selesai.
### supertest
Paket `supertest` menyalakan dan mematikan server otomatis:
```js
import request from "supertest";
await request(app).post("/api/menu").send({ nama: "Kopi" }).expect(201);
```
### Database untuk tes
Beri setiap tes database baru dengan `new Database(":memory:")`, lalu jalankan migrasi di dalamnya. Tes tidak saling mengganggu, dan data aslimu tidak tersentuh.
### Tes otomatis di GitHub
```yaml
# .github/workflows/tes.yml
on: [push, pull_request]
jobs:
  tes:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with: { node-version: 26, cache: npm }
      - run: npm ci
      - run: node --test
```
?? nd-uji-api-tulis | tulis | Menguji 404 | 45
Tulis satu tes yang memanggil `/api/menu/99` dan memastikan statusnya 404. Pakai `url` yang sudah tersedia.
```start
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";

const app = express();
app.get("/api/menu/:id", (req, res) => (req.params.id === "1" ? res.json({ id: 1 }) : res.sendStatus(404)));

let server;
let url;
before(async () => {
  server = app.listen(0);
  await once(server, "listening");
  url = `http://localhost:${server.address().port}`;
});
after(() => server.close());

// Tulis tesnya di sini
```
```solve
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";

const app = express();
app.get("/api/menu/:id", (req, res) => (req.params.id === "1" ? res.json({ id: 1 }) : res.sendStatus(404)));

let server;
let url;
before(async () => {
  server = app.listen(0);
  await once(server, "listening");
  url = `http://localhost:${server.address().port}`;
});
after(() => server.close());

test("menu yang tidak ada", async () => {
  const r = await fetch(`${url}/api/menu/99`);
  assert.equal(r.status, 404);
});
```
= hasilTes() ==> {"lulus":1,"gagal":0}
~ /api/menu/99 :: Alamat yang benar dipanggil
~ 404) :: Statusnya diperiksa
* Tesnya harus `async`, dan `fetch` ditunggu.
## nd-ts | TypeScript di Node.js | Menjalankan .ts tanpa langkah tambahan. | 8 | api-typescript,learn-ts
Node.js 26 menjalankan file `.ts` langsung. Tulisan tipenya dibuang, lalu sisanya dijalankan sebagai JavaScript.
```js
// harga.ts
interface Menu {
  nama: string;
  harga: number;
}

export function termurah(menu: Menu[]): Menu | undefined {
  return menu.toSorted((a, b) => a.harga - b.harga)[0];
}

console.log(termurah([{ nama: "Kopi", harga: 18000 }, { nama: "Teh", harga: 10000 }])?.nama);
```
```bash
node harga.ts
```
```out
Teh
```
### Tipenya tidak diperiksa
Node.js hanya **membuang** tipe. Kode dengan tipe yang salah tetap berjalan. Yang memeriksa adalah perintah `tsc`, dan editormu.
```bash
npm install -D typescript @types/node
npx tsc --noEmit
```
### tsconfig.json yang cocok
```json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "strict": true,
    "noEmit": true,
    "types": ["node"],
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "allowImportingTsExtensions": true
  }
}
```
: erasableSyntaxOnly :: Menolak tulisan yang tidak bisa sekadar dibuang, seperti `enum`.
: verbatimModuleSyntax :: Mewajibkan `import type` untuk tipe.
### Tiga aturan yang berbeda
1. Impor memakai akhiran asli: `import { termurah } from "./harga.ts"`.
2. Tipe diimpor dengan `import type`.
3. `enum`, `namespace` berisi kode, dan parameter properti tidak bisa dijalankan.
```banding ts
enum Status { Baru, Selesai }
---
const Status = { Baru: "baru", Selesai: "selesai" } as const;
type Status = (typeof Status)[keyof typeof Status];
---
`enum` menghasilkan kode JavaScript baru, jadi tidak bisa hanya dibuang. Objek dengan `as const` memberi hasil yang sama.
```
> Pembuangan tipe tidak berlaku di dalam `node_modules`. Paket yang diterbitkan tetap harus berisi JavaScript.
### Tipe dari Zod
Bentuk Zod sekaligus menjadi tipe, jadi tidak perlu ditulis dua kali:
```ts
const Menu = z.object({ nama: z.string(), harga: z.number() });
type Menu = z.infer<typeof Menu>;
```
! ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX | Ada tulisan yang tidak bisa dibuang. | Biasanya `enum` atau parameter properti. | Ganti dengan objek `as const`, atau jalankan dengan paket `tsx`.
?? nd-ts-tipe | tulis | Fungsi bertipe | 35
Tulis tipe `Menu` berisi `nama` (teks) dan `harga` (angka). Lalu tulis `totalHarga(menu: Menu[]): number` yang menjumlahkan semua harga.
```solve
interface Menu {
  nama: string;
  harga: number;
}

function totalHarga(menu: Menu[]): number {
  return menu.reduce((n, m) => n + m.harga, 0);
}
```
= totalHarga([{ nama: "Kopi", harga: 18000 }, { nama: "Teh", harga: 10000 }]) ==> 28000
= totalHarga([]) ==> 0
~ : number { :: Hasilnya diberi tipe
~ Menu[] :: Masukannya diberi tipe
* `interface` dan `type` sama-sama boleh.
## nd-rapi | ESLint dan Prettier | Menemukan kesalahan dan merapikan tulisan. | 5 | eslint,prettier
: ESLint :: Mencari kode yang mencurigakan, misalnya variabel yang tidak dipakai.
: Prettier :: Merapikan jarak, kutip, dan panjang baris.
```bash
npm install -D eslint @eslint/js globals prettier
```
```js
// eslint.config.js
import js from "@eslint/js";
import globals from "globals";

export default [
  js.configs.recommended,
  { languageOptions: { globals: globals.node } },
];
```
```json
{
  "scripts": {
    "dev": "node --watch --env-file=.env src/server.js",
    "test": "node --test",
    "lint": "eslint .",
    "format": "prettier --write ."
  }
}
```
Pasang juga ekstensi keduanya di editor, supaya kodenya dirapikan setiap kali disimpan.
### Untuk TypeScript
Tambahkan `typescript-eslint`. Aturannya yang paling berguna di Node.js adalah `no-floating-promises`, yang menemukan promise tanpa `await`.
> Jangan memperdebatkan gaya tulisan. Pilih satu pengaturan, biarkan alat yang merapikan, dan pakai waktunya untuk hal lain.
?? nd-rapi-await | perbaiki | Promise yang terlupa | 30
Fungsi ini menjawab “tersimpan” sebelum datanya benar-benar tersimpan, dan galatnya hilang. Perbaiki.
```start
async function tambah(data, simpan) {
  simpan(data);
  return "tersimpan";
}
```
```solve
async function tambah(data, simpan) {
  await simpan(data);
  return "tersimpan";
}
```
= tambah(1, () => ({ then: (_, gagal) => gagal(new Error("penuh")) })).catch((e) => e.message) ==> "penuh" :: Galatnya sampai ke pemanggil
= (async () => { let sudah = false; await tambah(1, async () => { await null; sudah = true; }); return sudah; })() ==> true
* Satu kata kunci saja yang kurang.
## nd-debug | Mencari kesalahan | Inspector, titik henti, dan jejak. | 6 | learn-debug,api-cli
### Titik henti
Tulis `debugger;` di baris yang ingin diperiksa, lalu:
```bash
node --inspect-brk server.js
```
Buka `chrome://inspect` di Chrome. Kamu bisa berjalan baris demi baris dan melihat isi semua variabel. Di VS Code, cukup klik di kiri nomor baris lalu tekan F5.
> Jangan memakai `--inspect=0.0.0.0` di server. Siapa pun yang bisa menjangkau portnya dapat menjalankan kode di komputermu.
### Membaca jejak galat
```js
// jejak.mjs
function hitung(menu) {
  return menu.harga * 2;
}
function tampil() {
  return hitung(undefined);
}
try {
  tampil();
} catch (e) {
  console.log(e.stack.split("\n").slice(0, 3).join("\n").replace(/file:.*\//g, ""));
}
```
```out
TypeError: Cannot read properties of undefined (reading 'harga')
    at hitung (jejak.mjs:3:15)
    at tampil (jejak.mjs:6:10)
```
1. Baris pertama: **apa** yang salah.
2. Baris berikutnya: **di mana**, lengkap dengan nomor baris dan kolom.
3. Seterusnya: siapa yang memanggilnya.
Cari baris paling atas yang merupakan file **milikmu**, bukan `node:internal` atau `node_modules`.
### Alat kecil yang membantu
```node
import { inspect } from "node:util";
const pesanan = { menu: { bahan: { utama: { nama: "kopi" } } } };
console.log(pesanan);
console.log(inspect(pesanan, { depth: null }));
console.log({ jumlah: 3 });
```
: { jumlah } :: Menampilkan nama dan nilainya sekaligus.
: depth: null :: Menampilkan semua tingkat.
: NODE_DEBUG=http :: Menampilkan catatan dari dalam modul Node.js.
: --trace-warnings :: Menunjukkan asal sebuah peringatan.
?? nd-debug-harga | perbaiki | Membaca jejak | 30
`total([{ harga: 1000 }, null])` gagal dengan “Cannot read properties of null (reading 'harga')”. Perbaiki supaya isi yang kosong dilewati.
```start
function total(isi) {
  return isi.reduce((n, x) => n + x.harga, 0);
}
```
```solve
function total(isi) {
  return isi.reduce((n, x) => n + (x?.harga ?? 0), 0);
}
```
= total([{ harga: 1000 }, null]) ==> 1000
= total([undefined, { harga: 500 }, {}]) ==> 500 :: Isi tanpa harga dianggap 0
* `x?.harga` tidak gagal kalau `x` kosong.
