# Mulai dari sini
## nd-dasar | Node.js dari nol | Menjalankan JavaScript di komputer dan membuat server. | 30 | nd-learn,nd-esm,nd-fs,nd-http,nd-cli,nd-test,nd-npm,nd-releases
**Node.js** menjalankan JavaScript di luar browser. Dengan Node.js kamu bisa membaca file, membuat server, dan menulis alat untuk terminal.
: Browser :: Punya `document` dan `window`. Tidak boleh menyentuh file di komputer.
: Node.js :: Punya akses ke file, jaringan, dan sistem. Tidak punya `document`.
### Memasang
Unduh versi **LTS** dari nodejs.org. LTS berarti versi yang dirawat lama. Pada Desember 2026, versinya 26. Lalu periksa di terminal:
```bash
node --version
npm --version
```
### Program pertama
Buat file `halo.mjs`, lalu jalankan dengan `node halo.mjs`.
```js
const nama = process.argv[2] ?? "teman";
console.log(`Halo, ${nama}!`);
```
```out
Halo, teman!
```
`process.argv` berisi kata-kata yang ditulis setelah `node`. Dua yang pertama adalah alamat Node dan alamat file, jadi masukan pertamamu ada di urutan `2`. Coba `node halo.mjs Rani`.
### Proyek dan package.json
```bash
mkdir kedai
cd kedai
npm init -y
npm pkg set type=module
```
`package.json` adalah kartu identitas proyek. `"type": "module"` membuat semua file `.js` boleh memakai `import`.
```json
{
  "name": "kedai",
  "type": "module",
  "scripts": {
    "start": "node server.js",
    "dev": "node --watch server.js",
    "test": "node --test"
  }
}
```
Jalankan dengan `npm run dev`. `--watch` memulai ulang program setiap kali file disimpan.
: npm install nama :: Memasang paket yang dibutuhkan program.
: npm install -D nama :: Memasang alat yang hanya dipakai saat membuat program.
: package-lock.json :: Mencatat versi persisnya. Ikutkan ke Git.
: node_modules :: Isi paketnya. **Jangan** ikutkan ke Git, karena bisa dibuat ulang dengan `npm install`.
### Membagi kode menjadi modul
```js
// harga.js
export function rupiah(angka) {
  return `Rp${angka.toLocaleString("id-ID")}`;
}
```
```js
// index.js
import { rupiah } from "./harga.js";
import { basename } from "node:path";

console.log(rupiah(18000), basename("/data/menu.json"));
```
```out
Rp18.000 menu.json
```
: "./harga.js" :: File milikmu. Diawali `./`, dan akhiran `.js` wajib ditulis.
: "node:path" :: Bawaan Node.js. Diawali `node:`.
: "express" :: Paket dari npm. Tanpa awalan.
### Membaca dan menulis file
```js
import { readFile, writeFile } from "node:fs/promises";

await writeFile("menu.json", JSON.stringify([{ nama: "Kopi", harga: 18000 }], null, 2));

const menu = JSON.parse(await readFile("menu.json", "utf8"));
menu.push({ nama: "Teh", harga: 10000 });
await writeFile("menu.json", JSON.stringify(menu, null, 2));

console.log(menu.length, "menu tersimpan");
```
```out
2 menu tersimpan
```
Tanpa `"utf8"`, hasilnya berupa `Buffer` (angka mentah), bukan teks. Angka `2` di `JSON.stringify` merapikan isi file supaya mudah dibaca.
### Kalau filenya tidak ada
```js
import { readFile } from "node:fs/promises";

async function bacaMenu(alamat) {
  try {
    return JSON.parse(await readFile(alamat, "utf8"));
  } catch (e) {
    if (e.code === "ENOENT") return [];
    throw e;
  }
}

console.log(await bacaMenu("belum-ada.json"));
```
```out
[]
```
Hanya kesalahan “file tidak ada” yang ditangani. Kesalahan lain, misalnya JSON rusak, dilempar lagi supaya tidak tersembunyi.
### Mengapa semuanya async?
Node.js menjalankan JavaScript-mu di **satu jalur**. Selama menunggu file atau database, jalur itu melayani pengguna lain. Kalau kamu memakai `readFileSync` di dalam server, semua pengguna ikut menunggu.
```banding js
const data = readFileSync("besar.json");
---
const data = await readFile("besar.json");
---
Versi `Sync` boleh untuk skrip kecil yang berjalan sekali. Di server, pakai versi async.
```
### Server pertama
```js
// server.js
import { createServer } from "node:http";

const menu = [
  { id: 1, nama: "Kopi", harga: 18000 },
  { id: 2, nama: "Teh", harga: 10000 },
];

const kirim = (res, status, data) => {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
};

const server = createServer((req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  if (req.method === "GET" && pathname === "/api/menu") return kirim(res, 200, menu);
  const cocok = pathname.match(/^\/api\/menu\/(\d+)$/);
  if (req.method === "GET" && cocok) {
    const item = menu.find((m) => m.id === Number(cocok[1]));
    return item ? kirim(res, 200, item) : kirim(res, 404, { galat: "Menu tidak ada" });
  }
  kirim(res, 404, { galat: "Alamat tidak ada" });
});

const port = Number(process.env.PORT ?? 3000);
server.listen(port, () => console.log(`Siap di http://localhost:${port}`));
```
Coba dari terminal lain:
```bash
curl -i http://localhost:3000/api/menu/1
```
```out
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"id":1,"nama":"Kopi","harga":18000}
```
: req :: Permintaan: `method`, `url`, `headers`, dan isinya.
: res :: Jawaban: status, header, dan isi.
: writeHead(200, …) :: Status dan header, dikirim lebih dulu.
: end(…) :: Isi terakhir. Kalau lupa, browser menunggu terus.
: listen(3000) :: Mulai menerima permintaan di pintu 3000.
### Menerima data
```js
async function bacaIsi(req, batas = 100_000) {
  let teks = "";
  for await (const potongan of req.setEncoding("utf8")) {
    teks += potongan;
    if (teks.length > batas) throw Object.assign(new Error("Isi terlalu besar"), { status: 413 });
  }
  try {
    return JSON.parse(teks);
  } catch {
    throw Object.assign(new Error("Isi harus JSON"), { status: 400 });
  }
}
```
Data datang sepotong-sepotong, jadi dikumpulkan dulu. Batas ukuran mencegah orang memenuhi memori servermu.
> Server mentah seperti ini bagus untuk belajar. Untuk proyek sungguhan, pakai kerangka seperti **Express** atau **Fastify**. Contohnya ada di materi Fullstack Node.js.
### Pengaturan dan rahasia
Alamat database dan kata sandi tidak boleh ditulis di kode. Simpan di file `.env`, dan masukkan nama file itu ke `.gitignore`.
```bash
# .env
PORT=4000
DB_PASSWORD=ganti-ini
```
```bash
node --env-file=.env server.js
```
Nilainya terbaca lewat `process.env.PORT`, dan selalu berupa **teks**. Ubah dengan `Number(…)` kalau membutuhkan angka.
### Menguji tanpa paket tambahan
```js
// total.test.js
import test from "node:test";
import assert from "node:assert/strict";

const total = (isi) => isi.reduce((n, x) => n + x.harga * x.jumlah, 0);

test("menjumlahkan semua isi", () => {
  assert.equal(total([{ harga: 10000, jumlah: 2 }, { harga: 5000, jumlah: 1 }]), 25000);
});

test("keranjang kosong bernilai 0", () => {
  assert.equal(total([]), 0);
});
```
Jalankan dengan `node --test`. Node mencari semua file berakhiran `.test.js`.
### Menangani kesalahan
```js
process.on("unhandledRejection", (sebab) => {
  console.error("Ada promise gagal yang tidak ditangani:", sebab);
  process.exit(1);
});
```
Kalau program sudah dalam keadaan yang tidak diketahui, lebih aman berhenti dan dijalankan ulang oleh pengelola server daripada terus berjalan dengan data yang salah.
### Ringkasan
- Node.js adalah JavaScript dengan akses ke file, jaringan, dan sistem.
- Pakai modul `import`, dan versi async untuk file dan jaringan.
- Rahasia disimpan di `.env`, tidak di kode.
- `node --watch` untuk mengembangkan, `node --test` untuk menguji.
! Cannot use import statement outside a module | Filenya dianggap modul gaya lama. | `"type": "module"` belum ada. | Tambahkan di `package.json`, atau beri nama `.mjs`.
! ERR_MODULE_NOT_FOUND | Filenya tidak ditemukan. | Lupa `.js` atau `./` di alamat impor. | Tulis `./harga.js` lengkap.
! EADDRINUSE: address already in use :::3000 | Pintu 3000 sedang dipakai. | Server lama masih berjalan. | Hentikan dengan Ctrl+C, atau pakai pintu lain.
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
