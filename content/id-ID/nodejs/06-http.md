# Server HTTP
## nd-http | Server pertama | createServer, port, dan satu jawaban. | 8 | api-http,learn-http
```js
// server.js
import { createServer } from "node:http";

const server = createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Selamat datang di Kedai Sabrina");
});

server.listen(3000, () => console.log("Siap di http://localhost:3000"));
```
Jalankan `node --watch server.js`, lalu buka alamat itu di browser.
: createServer(fungsi) :: Fungsinya dipanggil untuk **setiap** permintaan.
: req :: Permintaan dari pengunjung.
: res :: Jawaban darimu.
: writeHead(200, …) :: Status dan header.
: end(…) :: Isi terakhir. Kalau lupa, browser menunggu terus.
: listen(3000) :: Mulai menerima tamu di pintu 3000.
### Mencobanya di aplikasi ini
Contoh berikut menyalakan server, mengirim permintaan ke dirinya sendiri, lalu menutup server.
```node
import { createServer } from "node:http";
import { once } from "node:events";

const server = createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(`Kamu membuka ${req.url}`);
});
server.listen(3000);
await once(server, "listening");

const jawaban = await fetch("http://localhost:3000/menu");
console.log(jawaban.status, await jawaban.text());
server.close();
```
### Port
Port adalah nomor pintu. Satu pintu hanya bisa dipakai satu program.
```js
const port = Number(process.env.PORT ?? 3000);
server.listen(port);
```
Penyedia hosting biasanya menentukan port lewat `PORT`, jadi jangan ditulis mati.
### Mencoba dari terminal
```bash
curl -i http://localhost:3000/menu
```
`-i` ikut menampilkan status dan header.
### Dari HP lain di Wi-Fi yang sama
Cari alamat komputermu, misalnya `192.168.1.5`, lalu buka `http://192.168.1.5:3000`. `localhost` di HP berarti HP itu sendiri.
! EADDRINUSE: address already in use :::3000 | Pintu 3000 sedang dipakai. | Server lama masih berjalan. | Hentikan dengan Ctrl+C, atau pakai port lain.
?? nd-http-selesai | perbaiki | Browser yang menunggu terus | 25
Server ini tidak pernah selesai menjawab. Lengkapi supaya mengirim JSON `{ "siap": true }`.
```start
import { createServer } from "node:http";

const server = createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
});
server.listen(3000);
```
```solve
import { createServer } from "node:http";

const server = createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ siap: true }));
});
server.listen(3000);
```
= fetch("http://localhost:3000", { signal: AbortSignal.timeout(400) }).then((r) => r.json()) ==> {"siap":true}
* `writeHead` hanya mengirim status dan header.
## nd-permintaan | Membaca permintaan | Metode, alamat, parameter, dan header. | 7 | api-http,api-url
```node
import { createServer } from "node:http";
import { once } from "node:events";

const server = createServer((req, res) => {
  const { pathname, searchParams } = new URL(req.url, "http://localhost");
  console.log(req.method, pathname);
  console.log("cari:", searchParams.get("q"));
  console.log("bahasa:", req.headers["accept-language"]);
  res.end();
});
server.listen(3000);
await once(server, "listening");

await fetch("http://localhost:3000/menu?q=kopi%20susu", { headers: { "Accept-Language": "id" } });
server.close();
```
: req.method :: `GET`, `POST`, `PUT`, `PATCH`, atau `DELETE`.
: req.url :: Alamat **tanpa** nama situs, termasuk tanda tanya.
: req.headers :: Semua nama header ditulis dengan huruf kecil.
: req.socket.remoteAddress :: Alamat IP pengirim.
### Mengapa new URL butuh alamat dasar?
`req.url` hanya berisi `/menu?q=kopi`. `URL` membutuhkan alamat lengkap, jadi kita beri dasar apa saja. Bagian dasarnya tidak dipakai.
```banding js
if (req.url === "/menu") …
---
const { pathname } = new URL(req.url, "http://localhost");
if (pathname === "/menu") …
---
`/menu?hal=2` tidak sama dengan `/menu`. Pisahkan parameternya dulu.
```
### Header yang sering dibaca
: content-type :: Bentuk isi yang dikirim, misalnya `application/json`.
: authorization :: Kunci atau token pengguna.
: cookie :: Semua cookie, dalam satu teks.
: user-agent :: Nama browser. Mudah dipalsukan, jadi jangan dipakai untuk keamanan.
> Semua isi permintaan berasal dari luar dan **bisa dipalsukan**. Periksa dulu sebelum dipakai.
?? nd-permintaan-cari | tulis | Parameter pencarian | 35
Tulis `bacaCari(alamat)` untuk `req.url` seperti `/menu?q=kopi&hal=2`. Kembalikan `{ q, hal }`. Bawaannya `q` teks kosong dan `hal` angka `1`. `hal` yang bukan bilangan bulat positif juga menjadi `1`.
```solve
function bacaCari(alamat) {
  const { searchParams } = new URL(alamat, "http://localhost");
  const hal = Number(searchParams.get("hal"));
  return { q: searchParams.get("q") ?? "", hal: Number.isInteger(hal) && hal > 0 ? hal : 1 };
}
```
= bacaCari("/menu?q=kopi&hal=2") ==> {"q":"kopi","hal":2}
= bacaCari("/menu") ==> {"q":"","hal":1}
= bacaCari("/menu?hal=-5&q=a%20b") ==> {"q":"a b","hal":1}
* `Number(null)` menghasilkan `0`, jadi ikut tersaring oleh `hal > 0`.
## nd-jawaban | Menyusun jawaban | Status, header, JSON, dan pengalihan. | 7 | api-http,mdn-status
```node
import { createServer } from "node:http";
import { once } from "node:events";

const kirim = (res, status, data) => {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
};

const server = createServer((req, res) => {
  if (req.url === "/menu") return kirim(res, 200, [{ nama: "Kopi" }]);
  if (req.url === "/lama") {
    res.writeHead(301, { Location: "/menu" });
    return res.end();
  }
  kirim(res, 404, { galat: "Alamat tidak ada" });
});
server.listen(3000);
await once(server, "listening");

for (const alamat of ["/menu", "/lama", "/tak-ada"]) {
  const r = await fetch(`http://localhost:3000${alamat}`);
  console.log(alamat, r.status, await r.text());
}
server.close();
```
`fetch` mengikuti pengalihan sendiri, jadi `/lama` berakhir di `/menu`.
### Status yang sering dipakai
: 200 OK :: Berhasil.
: 201 Created :: Data baru dibuat.
: 204 No Content :: Berhasil, tanpa isi. Cocok untuk hapus.
: 301, 302 :: Pindah selamanya, atau sementara.
: 400 Bad Request :: Permintaannya salah.
: 401, 403 :: Belum masuk, atau tidak berhak.
: 404 Not Found :: Tidak ada.
: 409 Conflict :: Bentrok, misalnya email sudah dipakai.
: 422 Unprocessable Content :: Bentuknya benar, isinya tidak lolos pemeriksaan.
: 429 Too Many Requests :: Terlalu sering meminta.
: 500 Internal Server Error :: Servernya yang salah.
### Satu permintaan, satu jawaban
```banding js
if (!menu) kirim(res, 404, { galat: "Tidak ada" });
kirim(res, 200, menu);
---
if (!menu) return kirim(res, 404, { galat: "Tidak ada" });
kirim(res, 200, menu);
---
Tanpa `return`, kode berlanjut dan mencoba menjawab dua kali.
```
> Jangan mengirim pesan galat asli ke pengunjung. Isinya bisa memuat nama tabel atau alamat file. Catat di server, lalu kirim pesan yang umum.
! ERR_HTTP_HEADERS_SENT: Cannot set headers after they are sent to the client | Jawabannya sudah dikirim, lalu dikirim lagi. | Lupa `return` sesudah jawaban pertama. | Tambahkan `return`.
?? nd-jawaban-return | perbaiki | Menjawab dua kali | 25
Alamat `/tak-ada` membuat server gagal karena menjawab dua kali. Perbaiki.
```start
import { createServer } from "node:http";

const menu = { "/kopi": 18000 };
const server = createServer((req, res) => {
  const harga = menu[req.url];
  if (!harga) {
    res.writeHead(404);
    res.end("tidak ada");
  }
  res.writeHead(200);
  res.end(String(harga));
});
server.listen(3000);
```
```solve
import { createServer } from "node:http";

const menu = { "/kopi": 18000 };
const server = createServer((req, res) => {
  const harga = menu[req.url];
  if (!harga) {
    res.writeHead(404);
    return res.end("tidak ada");
  }
  res.writeHead(200);
  res.end(String(harga));
});
server.listen(3000);
```
= fetch("http://localhost:3000/kopi").then((r) => r.text()) ==> "18000"
= fetch("http://localhost:3000/teh").then(async (r) => [r.status, await r.text()]) ==> [404,"tidak ada"]
~ return res.end("tidak ada") :: Berhenti sesudah menjawab 404
* Fungsinya harus berhenti sesudah jawaban pertama.
## nd-rute | Rute tanpa kerangka | Mencocokkan metode dan alamat. | 7 | api-http,api-url
**Rute** menghubungkan metode dan alamat dengan fungsi yang menanganinya.
```node
import { createServer } from "node:http";
import { once } from "node:events";

const menu = [{ id: 1, nama: "Kopi" }, { id: 2, nama: "Teh" }];
const kirim = (res, status, data) => {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
};

const rute = [
  ["GET", /^\/api\/menu$/, (req, res) => kirim(res, 200, menu)],
  ["GET", /^\/api\/menu\/(?<id>\d+)$/, (req, res, { id }) => {
    const satu = menu.find((m) => m.id === Number(id));
    return satu ? kirim(res, 200, satu) : kirim(res, 404, { galat: "Menu tidak ada" });
  }],
];

const server = createServer((req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  let adaAlamat = false;
  for (const [metode, pola, jalankan] of rute) {
    const cocok = pola.exec(pathname);
    if (!cocok) continue;
    adaAlamat = true;
    if (metode === req.method) return jalankan(req, res, cocok.groups ?? {});
  }
  kirim(res, adaAlamat ? 405 : 404, { galat: adaAlamat ? "Metode tidak didukung" : "Alamat tidak ada" });
});
server.listen(3000);
await once(server, "listening");

for (const [metode, alamat] of [["GET", "/api/menu/2"], ["GET", "/api/menu/9"], ["DELETE", "/api/menu"], ["GET", "/x"]]) {
  const r = await fetch(`http://localhost:3000${alamat}`, { method: metode });
  console.log(metode, alamat, r.status, await r.text());
}
server.close();
```
: (?<id>\d+) :: Satu angka atau lebih, disimpan dengan nama `id`.
: cocok.groups :: Isi semua nama tadi. Nilainya selalu teks.
: 405 :: Alamatnya ada, tetapi metodenya tidak didukung.
### Cara lain: URLPattern
```js
const pola = new URLPattern({ pathname: "/api/menu/:id" });
console.log(pola.exec("http://localhost/api/menu/7").pathname.groups.id);
```
Bentuknya lebih mudah dibaca daripada regex. `URLPattern` tersedia langsung di Node.js.
### Metode dan artinya
: GET :: Membaca. Tidak boleh mengubah data.
: POST :: Membuat data baru.
: PUT :: Mengganti seluruh data.
: PATCH :: Mengubah sebagian.
: DELETE :: Menghapus.
> Menulis perute sendiri bagus untuk belajar. Setelah rutenya banyak, pakai kerangka seperti Express atau Fastify.
?? nd-rute-pilih | tulis | Pemilih rute | 40
Tulis `rute(metode, alamat)`. Kembalikan `"daftar"` untuk GET `/api/menu`, `"tambah"` untuk POST `/api/menu`, `"satu:7"` untuk GET `/api/menu/7` (sesuai angkanya), dan `"404"` untuk lainnya.
```solve
function rute(metode, alamat) {
  if (alamat === "/api/menu") {
    if (metode === "GET") return "daftar";
    if (metode === "POST") return "tambah";
  }
  const cocok = alamat.match(/^\/api\/menu\/(\d+)$/);
  if (metode === "GET" && cocok) return `satu:${cocok[1]}`;
  return "404";
}
```
= rute("GET", "/api/menu") ==> "daftar"
= rute("POST", "/api/menu") ==> "tambah"
= rute("GET", "/api/menu/7") ==> "satu:7"
= rute("GET", "/api/menu/abc") ==> "404" :: Id harus angka
= rute("DELETE", "/api/menu") ==> "404"
* `\d+` berarti satu angka atau lebih.
## nd-isi | Menerima data kiriman | Mengumpulkan isi, membatasi ukuran, dan membaca JSON. | 8 | api-http,api-stream
Isi permintaan datang sepotong-sepotong, karena `req` adalah stream. Kumpulkan dulu, baru dibaca.
```node
import { createServer } from "node:http";
import { once } from "node:events";

class GalatIsi extends Error {
  constructor(status, pesan) { super(pesan); this.status = status; }
}

async function bacaJson(req, batas = 1000) {
  if (!req.headers["content-type"]?.startsWith("application/json")) throw new GalatIsi(415, "Kirim sebagai JSON");
  const potongan = [];
  let ukuran = 0;
  for await (const isi of req) {
    ukuran += isi.length;
    if (ukuran > batas) throw new GalatIsi(413, "Isinya terlalu besar");
    potongan.push(isi);
  }
  try {
    return JSON.parse(Buffer.concat(potongan).toString("utf8"));
  } catch {
    throw new GalatIsi(400, "JSON tidak bisa dibaca");
  }
}

const server = createServer(async (req, res) => {
  try {
    const data = await bacaJson(req);
    res.writeHead(201).end(JSON.stringify({ diterima: data.nama }));
  } catch (e) {
    res.writeHead(e.status ?? 500).end(JSON.stringify({ galat: e.status ? e.message : "Server bermasalah" }));
  }
});
server.listen(3000);
await once(server, "listening");

const coba = async (body, tipe = "application/json") => {
  const r = await fetch("http://localhost:3000", { method: "POST", headers: { "Content-Type": tipe }, body });
  console.log(r.status, await r.text());
};
await coba('{"nama":"Kopi"}');
await coba("{rusak");
await coba("nama=Kopi", "text/plain");
server.close();
```
### Mengapa dikumpulkan sebagai Buffer?
Satu huruf seperti `é` atau emoji terdiri dari beberapa byte, dan bisa terpotong di tengah. Kalau setiap potongan langsung diubah menjadi teks, hurufnya rusak. Gabungkan dulu, baru ubah.
### Batas ukuran itu wajib
Tanpa batas, satu orang bisa mengirim 10 GB dan membuat memori servermu habis. Express memakai batas 100 KB untuk JSON.
### Formulir biasa
Formulir HTML mengirim `application/x-www-form-urlencoded`. Bacalah dengan `URLSearchParams`.
```node
const isi = new URLSearchParams("nama=Kopi+susu&harga=18000");
console.log(isi.get("nama"), Number(isi.get("harga")));
console.log(Object.fromEntries(isi));
```
Formulir yang mengunggah file memakai `multipart/form-data`. Bentuknya rumit, jadi pakai paket. Contohnya ada di materi File statis dan unggahan.
### Jangan lupa menangkap galat
Fungsi async yang gagal di dalam `createServer` menjadi promise yang tidak tertangani, dan **mematikan server**. Karena itu seluruh isinya dibungkus `try`.
?? nd-isi-baca | isi | Mengumpulkan isi | 30
Lengkapi `bacaTeks` supaya semua potongan digabung, dan melempar galat kalau lebih dari `batas` byte.
```start
async function bacaTeks(req, batas) {
  const potongan = [];
  let ukuran = 0;
  for ___ (const isi of req) {
    ukuran += isi.length;
    if (ukuran ___ batas) throw new Error("terlalu besar");
    potongan.push(isi);
  }
  return Buffer.___(potongan).toString("utf8");
}
```
```solve
async function bacaTeks(req, batas) {
  const potongan = [];
  let ukuran = 0;
  for await (const isi of req) {
    ukuran += isi.length;
    if (ukuran > batas) throw new Error("terlalu besar");
    potongan.push(isi);
  }
  return Buffer.concat(potongan).toString("utf8");
}
```
= bacaTeks([Buffer.from([0xe2, 0x98]), Buffer.from([0x95])], 10) ==> "☕" :: Emoji yang terpotong tetap utuh
= bacaTeks([Buffer.from("12345"), Buffer.from("67890")], 10) ==> "1234567890" :: Tepat di batas masih boleh
= bacaTeks([Buffer.from("12345"), Buffer.from("678901")], 10).catch((e) => e.message) ==> "terlalu besar"
* `for await` bisa membaca array biasa juga.
## nd-statis | Mengirim file | HTML, gambar, dan jebakan alamat. | 7 | api-fs,api-stream,learn-security
```node
import { createServer } from "node:http";
import { createReadStream, mkdirSync, writeFileSync } from "node:fs";
import { stat } from "node:fs/promises";
import { once } from "node:events";
import { extname, resolve, sep } from "node:path";
import { pipeline } from "node:stream/promises";

mkdirSync("umum", { recursive: true });
writeFileSync("umum/index.html", "<h1>Kedai Sabrina</h1>");
writeFileSync("rahasia.txt", "kata sandi");

const AKAR = resolve("umum");
const JENIS = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml" };

const server = createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, "http://localhost");
    const alamat = resolve(AKAR, `.${decodeURIComponent(pathname)}`, pathname.endsWith("/") ? "index.html" : "");
    if (!alamat.startsWith(AKAR + sep)) return res.writeHead(403).end("Dilarang");
    const info = await stat(alamat);
    if (!info.isFile()) return res.writeHead(404).end("Tidak ada");
    res.writeHead(200, { "Content-Type": JENIS[extname(alamat)] ?? "application/octet-stream", "Content-Length": info.size });
    await pipeline(createReadStream(alamat), res);
  } catch (e) {
    if (!res.headersSent) res.writeHead(e.code === "ENOENT" ? 404 : 500).end("Tidak ada");
  }
});
server.listen(3000);
await once(server, "listening");

for (const alamat of ["/", "/..%2frahasia.txt", "/tak-ada.css"]) {
  const r = await fetch(`http://localhost:3000${alamat}`);
  console.log(alamat, r.status, r.headers.get("content-type"), await r.text());
}
server.close();
```
### Tiga hal yang dijaga
1. **Alamat keluar folder**. `..%2f` berubah menjadi `../` sesudah dibuka. Karena itu alamat diperiksa **setelah** `resolve`.
2. **Jenis isi**. Tanpa `Content-Type` yang benar, browser menolak menjalankan CSS dan JavaScript.
3. **Memori**. File dialirkan dengan `pipeline`, tidak dimuat seluruhnya.
### Di dunia nyata
Untuk situs sungguhan, file statis biasanya dikirim oleh Nginx, CDN, atau `express.static`. Semuanya sudah mengurus cache, potongan video, dan kompresi.
! Refused to apply style because its MIME type ('text/plain') is not a supported stylesheet MIME type | Browser menolak CSS. | `Content-Type` salah. | Kirim `text/css` untuk file `.css`.
?? nd-statis-jenis | tulis | Jenis isi | 25
Tulis `jenis(alamat)` memakai `extname`. `.html` menjadi `"text/html"`, `.css` menjadi `"text/css"`, `.js` menjadi `"text/javascript"`, selain itu `"application/octet-stream"`. Huruf besar juga harus dikenali.
```solve
import { extname } from "node:path";

const JENIS = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };

function jenis(alamat) {
  return JENIS[extname(alamat).toLowerCase()] ?? "application/octet-stream";
}
```
= jenis("/umum/index.html") ==> "text/html"
= jenis("gaya.min.css") ==> "text/css"
= jenis("APP.JS") ==> "text/javascript"
= jenis("data.bin") ==> "application/octet-stream"
* Simpan pasangannya di sebuah objek.
## nd-fetch | Memanggil layanan lain | fetch di sisi server, dengan batas waktu dan pemeriksaan. | 7 | learn-fetch,api-globals
`fetch` di Node.js sama dengan di browser. Bedanya, tidak ada aturan CORS, dan kunci rahasia aman karena tidak dikirim ke pengunjung.
```node
import { createServer } from "node:http";
import { once } from "node:events";

const cuaca = createServer((req, res) => {
  if (req.headers.authorization !== "Bearer kunci-123") return res.writeHead(401).end();
  res.writeHead(200, { "Content-Type": "application/json" }).end('{"suhu":24}');
}).listen(3000);
await once(cuaca, "listening");

async function ambilJson(alamat, pilihan = {}) {
  const res = await fetch(alamat, { signal: AbortSignal.timeout(3000), ...pilihan });
  if (!res.ok) {
    await res.body?.cancel();
    throw new Error(`${alamat} menjawab ${res.status}`);
  }
  return res.json();
}

console.log(await ambilJson("http://localhost:3000", { headers: { Authorization: "Bearer kunci-123" } }));
await ambilJson("http://localhost:3000").catch((e) => console.log(e.message));
cuaca.close();
```
: res.ok :: `true` untuk status 200 sampai 299. `fetch` **tidak** gagal untuk 404 atau 500.
: AbortSignal.timeout(3000) :: Berhenti menunggu setelah 3 detik.
: res.body?.cancel() :: Membuang isi yang tidak dibaca, supaya koneksinya bisa dipakai lagi.
### Kalau tidak tersambung
```node
try {
  await fetch("http://localhost:3999");
} catch (e) {
  console.log(e.message);
  console.log(e.cause.code);
}
```
Pesan `fetch failed` tidak banyak membantu. Sebab aslinya ada di `e.cause`.
### Mengirim data
```js
await fetch("https://api.contoh.id/pesanan", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ menu: "Kopi", jumlah: 2 }),
});
```
### Menyimpan ke file tanpa memuat semua
```js
import { createWriteStream } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const res = await fetch("https://contoh.id/besar.zip");
await pipeline(Readable.fromWeb(res.body), createWriteStream("besar.zip"));
```
> Jangan pernah memakai `fetch` ke alamat yang ditentukan pengguna tanpa pemeriksaan. Ia bisa menyuruh servermu membuka alamat jaringan dalam. Serangan ini disebut **SSRF**.
! TypeError: fetch failed | Permintaan tidak sampai. | Alamat salah, server mati, atau tidak ada internet. | Periksa `e.cause.code`.
?? nd-fetch-ok | perbaiki | Galat yang dianggap data | 30
`ambilMenu` mengembalikan isi galat seolah-olah itu menu. Lempar `Error("Gagal: 404")` sesuai statusnya kalau jawabannya tidak berhasil.
```start
import { createServer } from "node:http";

createServer((req, res) => {
  const ada = req.url === "/menu";
  res.writeHead(ada ? 200 : 404).end(ada ? '["Kopi"]' : '{"galat":"tidak ada"}');
}).listen(3000);

async function ambilMenu(alamat) {
  const res = await fetch(`http://localhost:3000${alamat}`);
  return res.json();
}
```
```solve
import { createServer } from "node:http";

createServer((req, res) => {
  const ada = req.url === "/menu";
  res.writeHead(ada ? 200 : 404).end(ada ? '["Kopi"]' : '{"galat":"tidak ada"}');
}).listen(3000);

async function ambilMenu(alamat) {
  const res = await fetch(`http://localhost:3000${alamat}`);
  if (!res.ok) throw new Error(`Gagal: ${res.status}`);
  return res.json();
}
```
= ambilMenu("/menu") ==> ["Kopi"]
= ambilMenu("/salah").then(() => "diam", (e) => e.message) ==> "Gagal: 404"
* Periksa `res.ok` sebelum membaca isinya.
## nd-sse | Kabar langsung ke browser | Server-Sent Events. | 7 | mdn-sse,api-http
Pesanan baru muncul di layar dapur tanpa halaman dimuat ulang. Cara termudahnya **Server-Sent Events** (SSE): satu jawaban yang tidak pernah selesai.
```node
import { createServer } from "node:http";
import { once } from "node:events";

const layar = new Set();
const kabari = (jenis, data) => {
  for (const res of layar) res.write(`event: ${jenis}\ndata: ${JSON.stringify(data)}\n\n`);
};

const server = createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
  res.write("retry: 3000\n\n");
  layar.add(res);
  res.on("close", () => layar.delete(res));
});
server.listen(3000);
await once(server, "listening");

const batal = new AbortController();
const r = await fetch("http://localhost:3000", { signal: batal.signal });
const baca = r.body.pipeThrough(new TextDecoderStream()).getReader();
await baca.read();
kabari("pesanan", { menu: "Kopi", meja: 4 });
console.log((await baca.read()).value.trim());

batal.abort();
server.closeAllConnections();
server.close();
```
: event: pesanan :: Nama kabarnya. Boleh tidak ditulis.
: data: … :: Isinya, biasanya JSON dalam satu baris.
: Baris kosong :: Tanda satu kabar selesai. **Wajib**.
: retry: 3000 :: Browser menyambung lagi setelah 3 detik kalau putus.
### Di browser
```js
const sumber = new EventSource("/kabar");
sumber.addEventListener("pesanan", (e) => {
  const { menu, meja } = JSON.parse(e.data);
  tampilkan(`Meja ${meja}: ${menu}`);
});
```
Browser menyambung ulang sendiri kalau internet putus.
### Dua hal yang sering terlupa
- Hapus `res` dari daftar saat koneksinya tutup. Tanpa itu, memori terus bertambah.
- Perantara seperti Nginx bisa menahan data. Matikan dengan header `X-Accel-Buffering: no`.
### SSE atau WebSocket?
: SSE :: Hanya dari server ke browser. Sederhana, dan memakai HTTP biasa. Cocok untuk notifikasi dan status.
: WebSocket :: Dua arah. Cocok untuk obrolan dan permainan.
?? nd-sse-bentuk | tulis | Menyusun satu kabar | 25
Tulis `kabar(jenis, data)` yang mengembalikan teks SSE lengkap: baris `event`, baris `data` berisi JSON, lalu satu baris kosong.
```solve
function kabar(jenis, data) {
  return `event: ${jenis}\ndata: ${JSON.stringify(data)}\n\n`;
}
```
= kabar("pesanan", { meja: 4 }) ==> "event: pesanan\ndata: {\"meja\":4}\n\n"
* Dua `\n` di akhir menghasilkan satu baris kosong.
## nd-ws | WebSocket | Obrolan dua arah dengan paket ws. | 7 | ws,learn-ws
Node.js punya `WebSocket` untuk menjadi **pengunjung**, tetapi belum punya servernya. Untuk server, pasang paket `ws`.
```bash
npm install ws
```
```js
// obrolan.mjs
import { createServer } from "node:http";
import { once } from "node:events";
import { WebSocket as Tamu, WebSocketServer } from "ws";

const server = createServer();
const wss = new WebSocketServer({ server, maxPayload: 10_000 });

wss.on("connection", (soket) => {
  soket.on("error", console.error);
  soket.on("message", (data, biner) => {
    if (biner) return;
    for (const lain of wss.clients) {
      if (lain !== soket && lain.readyState === Tamu.OPEN) lain.send(data.toString());
    }
  });
});
server.listen(3000);
await once(server, "listening");

const sabrina = new WebSocket("ws://localhost:3000");
const raihan = new WebSocket("ws://localhost:3000");
await Promise.all([sabrina, raihan].map((x) => once(x, "open")));

raihan.onmessage = (e) => {
  console.log("Raihan menerima:", e.data);
  sabrina.close();
  raihan.close();
  server.close();
};
sabrina.send("Halo semua");
```
```out
Raihan menerima: Halo semua
```
: wss.clients :: Semua yang sedang tersambung.
: readyState === OPEN :: Masih tersambung. Periksa sebelum mengirim.
: maxPayload :: Batas ukuran satu pesan.
### Mendeteksi yang sudah pergi
HP yang kehilangan sinyal tidak sempat pamit. Kirim `ping` setiap 30 detik, dan putuskan yang tidak membalas.
```js
wss.on("connection", (soket) => {
  soket.hidup = true;
  soket.on("pong", () => { soket.hidup = true; });
});
setInterval(() => {
  for (const soket of wss.clients) {
    if (!soket.hidup) { soket.terminate(); continue; }
    soket.hidup = false;
    soket.ping();
  }
}, 30_000);
```
### Memeriksa siapa yang masuk
Browser tidak menerapkan aturan CORS pada WebSocket. Halaman lain bisa menyambung memakai cookie pengunjungmu. Periksa `req.headers.origin` dan sesinya sebelum menerima sambungan.
> Kalau butuh ruang obrolan, sambung ulang otomatis, dan cadangan untuk jaringan yang memblokir WebSocket, pertimbangkan `socket.io`.
?? nd-ws-siar | isi | Menyiarkan pesan | 25
Lengkapi supaya pesan dikirim ke semua orang **kecuali** pengirimnya, dan hanya kalau masih tersambung (`readyState` bernilai `1`).
```start
function siarkan(semua, pengirim, teks) {
  for (const lain of semua) {
    if (lain ___ pengirim && lain.readyState === ___) lain.___(teks);
  }
}
```
```solve
function siarkan(semua, pengirim, teks) {
  for (const lain of semua) {
    if (lain !== pengirim && lain.readyState === 1) lain.send(teks);
  }
}
```
= (() => { const isi = []; const buat = (n, readyState = 1) => ({ readyState, send: (t) => isi.push(n + ":" + t) }); const a = buat("a"); siarkan([a, buat("b"), buat("c", 3), buat("d")], a, "halo"); return isi; })() ==> ["b:halo","d:halo"]
* Tanda “tidak sama dengan” adalah `!==`.
