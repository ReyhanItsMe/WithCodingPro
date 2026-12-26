# Keamanan
## ej-helmet | Header pengaman | Helmet 9 dan Content Security Policy. | 7 | helmet,ex-aman
Browser bisa membantu menjaga penggunamu, asalkan server memintanya lewat header.
```bash
npm install helmet
```
```js
// server.js
import express from "express";
import helmet from "helmet";

const app = express();
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      "img-src": ["'self'", "data:", "https://foto.kedai.id"],
      "connect-src": ["'self'"],
    },
  },
}));
app.get("/", (req, res) => res.send("<h1>Kedai Sabrina</h1>"));
app.listen(3000);
```
```bash
curl -s -D - -o /dev/null http://localhost:3000/ | grep -iE '^(content-sec|strict|x-|referrer)' | cut -c1-110
```
```out
Content-Security-Policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';fr
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-DNS-Prefetch-Control: off
X-Download-Options: noopen
X-Frame-Options: SAMEORIGIN
X-Permitted-Cross-Domain-Policies: none
X-XSS-Protection: 0
```
: Content-Security-Policy :: Daftar asal skrip, gambar, dan lainnya yang boleh dimuat. Pertahanan terbaik kedua terhadap XSS.
: Strict-Transport-Security :: Browser hanya memakai HTTPS untuk situs ini.
: X-Content-Type-Options :: Browser tidak menebak jenis file.
: X-Frame-Options :: Situsmu tidak bisa dibingkai situs lain.
Header `X-Powered-By` juga ikut dihapus. Helmet 9 membutuhkan Node.js 22 ke atas.
### Memasang CSP tanpa merusak situs
1. Mulai dengan `reportOnly: true`. Pelanggaran hanya dilaporkan di konsol browser.
2. Tambahkan asal yang memang kamu pakai, satu per satu.
3. Setelah konsolnya bersih, hapus `reportOnly`.
```banding js
"script-src": ["'self'", "'unsafe-inline'"]
---
"script-src": ["'self'", (req, res) => `'nonce-${res.locals.nonce}'`]
---
`unsafe-inline` mengizinkan skrip titipan, jadi CSP-nya tidak lagi melindungi. Kalau butuh skrip di dalam HTML, beri nonce acak yang baru di setiap permintaan.
```
Untuk API yang hanya mengirim JSON, `helmet()` tanpa pengaturan sudah cukup.
! Refused to load the image because it violates the Content Security Policy | Asal gambarnya belum diizinkan. | CSP bawaan hanya mengizinkan situs sendiri dan `data:`. | Tambahkan asalnya di `img-src`.
?? ej-helmet-csp | tulis | Izinkan satu asal | 25
Pasang Helmet dengan CSP yang mengizinkan gambar dari situs sendiri dan `https://cdn.kedai.id`.
```start
import express from "express";
import helmet from "helmet";

const app = express();

// Pasang helmet di sini
```
```solve
import express from "express";
import helmet from "helmet";

const app = express();

app.use(helmet({
  contentSecurityPolicy: {
    directives: { "img-src": ["'self'", "https://cdn.kedai.id"] },
  },
}));
```
~ app.use(helmet({ :: Helmet dipasang dengan pengaturan
~ contentSecurityPolicy: { :: Mengatur CSP
~ "img-src": ["'self'", "https://cdn.kedai.id"] :: Dua asal gambar
* Kata `'self'` ditulis dengan kutip tunggal di dalam kutip ganda.
## ej-cors | CORS | Mengizinkan frontend di alamat lain. | 7 | mw-cors,mdn-cors
Browser melarang halaman di `kedai.id` membaca jawaban dari `api.kedai.id`, kecuali API-nya mengizinkan lewat header. Aturan ini hanya ada di browser; `curl` tidak terpengaruh.
```bash
npm install cors
```
```js
// server.js
import cors from "cors";
import express from "express";

const BOLEH = new Set(["https://kedai.id", "http://localhost:5173"]);
const app = express();
app.use("/api", cors({
  origin: (asal, selesai) => selesai(null, !asal || BOLEH.has(asal)),
  credentials: true,
  maxAge: 600,
}));
app.get("/api/menu", (req, res) => res.json(["Kopi"]));
app.listen(3000);
```
```bash
for asal in https://kedai.id https://jahat.com; do
  echo "== $asal"
  curl -D - -o /dev/null -H "Origin: $asal" http://localhost:3000/api/menu | grep -iE '^(HTTP|access|vary)'
done
echo "== preflight"
curl -D - -o /dev/null -X OPTIONS -H 'Origin: https://kedai.id' -H 'Access-Control-Request-Method: DELETE' http://localhost:3000/api/menu | grep -iE '^(HTTP|access)'
```
```out
== https://kedai.id
HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://kedai.id
Vary: Origin
Access-Control-Allow-Credentials: true
== https://jahat.com
HTTP/1.1 200 OK
== preflight
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://kedai.id
Access-Control-Allow-Credentials: true
Access-Control-Allow-Methods: GET,HEAD,PUT,PATCH,POST,DELETE
Access-Control-Max-Age: 600
```
Situs lain tetap mendapat status 200, hanya tanpa header izin. Browser-nya yang menolak memberikan jawaban itu ke halaman.
: origin :: Asal yang diizinkan. Harus persis, termasuk `https://` dan port-nya.
: credentials :: Mengizinkan cookie. Tidak bisa digabung dengan `*`.
: maxAge :: Berapa detik browser mengingat izinnya.
**Preflight** adalah permintaan `OPTIONS` yang dikirim browser lebih dulu untuk metode seperti DELETE, atau kiriman JSON.
```banding js
app.use(cors({ origin: true, credentials: true }));
---
app.use(cors({ origin: ["https://kedai.id"], credentials: true }));
---
`origin: true` memantulkan asal siapa pun. Ditambah `credentials`, semua situs bisa membaca data penggunamu yang sedang masuk.
```
CORS bukan pengaman API. Yang menjaga data tetap login dan izin.
! blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present | Asal halamannya belum diizinkan. | Alamatnya tidak ada di daftar, atau server gagal sebelum sampai ke `cors`. | Samakan asalnya, dan pasang `cors` di atas rute dan sesi.
?? ej-cors-manual | tulis | CORS dengan tangan | 35
Tulis middleware tanpa paket. Kalau `Origin` adalah `https://kedai.id`, pasang `Access-Control-Allow-Origin` berisi asal itu. Selalu tambahkan `Origin` ke header `Vary`, lalu teruskan.
```start
import express from "express";

const app = express();

// Tulis middlewarenya di sini

app.get("/", (req, res) => res.send("ok"));
app.listen(3000);
```
```solve
import express from "express";

const app = express();

app.use((req, res, next) => {
  const asal = req.get("Origin");
  if (asal === "https://kedai.id") res.set("Access-Control-Allow-Origin", asal);
  res.vary("Origin");
  next();
});

app.get("/", (req, res) => res.send("ok"));
app.listen(3000);
```
= (async () => { const hasil = []; for (const asal of ["https://kedai.id", "https://jahat.com"]) { const r = await fetch("http://localhost:3000/", { headers: { Origin: asal }, signal: AbortSignal.timeout(400) }); hasil.push([r.headers.get("access-control-allow-origin"), r.headers.get("vary")]); } return hasil; })() ==> [["https://kedai.id","Origin"],[null,"Origin"]]
* `res.vary("Origin")` mencegah cache memberikan jawaban untuk asal yang salah.
## ej-pembatas | Membatasi permintaan | express-rate-limit untuk login dan API. | 7 | rate,owasp-api4
```bash
npm install express-rate-limit
```
```js
// server.js
import express from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";

const app = express();
app.use(express.json());

const batasMasuk = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${ipKeyGenerator(req.ip)}|${String(req.body?.email).toLowerCase()}`,
  handler: (req, res) => res.status(429).json({ galat: "Terlalu banyak percobaan. Coba lagi 15 menit lagi." }),
});
app.post("/masuk", batasMasuk, (req, res) => res.status(401).json({ galat: "Email atau sandi salah" }));
app.listen(3000);
```
```bash
for i in 1 2 3 4; do curl -w ' %{http_code}\n' --json '{"email":"sabrina@contoh.id"}' http://localhost:3000/masuk; done
curl -D - -o /dev/null --json '{"email":"budi@contoh.id"}' http://localhost:3000/masuk | grep -i ratelimit
```
```out
{"galat":"Email atau sandi salah"} 401
{"galat":"Email atau sandi salah"} 401
{"galat":"Email atau sandi salah"} 401
{"galat":"Terlalu banyak percobaan. Coba lagi 15 menit lagi."} 429
RateLimit: "3-in-15min"; r=2; t=900
RateLimit-Policy: "3-in-15min"; q=3; w=900; pk=:YTkyNGNkMTI5MDEx:
```
: windowMs dan limit :: Paling banyak 3 kali dalam 15 menit.
: skipSuccessfulRequests :: Yang berhasil masuk tidak dihitung.
: keyGenerator :: Dihitung per apa. `ipKeyGenerator` mengelompokkan IPv6, karena satu orang bisa punya jutaan alamat IPv6.
: standardHeaders :: Memberi tahu sisa jatahnya lewat header baku.
Batas untuk masuk dibuat ketat. Untuk seluruh API, pasang yang longgar, misalnya 300 per menit.
### Lebih dari satu server
Hitungannya disimpan di memori proses itu. Kalau ada empat proses, batasnya menjadi empat kali lipat. Pasang `store` Redis dengan `rate-limit-redis` supaya hitungannya satu.
### Satu lapis saja tidak cukup
Penyerang bisa memakai ribuan alamat. Tambahkan batas per akun, dan kirim email saat ada masuk dari perangkat baru.
! ValidationError: The 'X-Forwarded-For' header is set but the Express 'trust proxy' setting is false | Semua pengunjung terlihat beralamat sama. | Server di belakang proxy, tetapi Express belum diberi tahu. | Atur `trust proxy`. Lihat materi berikutnya.
?? ej-pembatas-sendiri | tulis | Pembatas kecil | 40
Tulis `batasi(limit)` yang mengembalikan middleware. Hitung permintaan per `req.get("X-Nama")`. Yang melewati `limit` mendapat status 429.
```start
import express from "express";

// Tulis batasi di sini

const app = express();
app.get("/", batasi(2), (req, res) => res.send("ok"));
app.listen(3000);
```
```solve
import express from "express";

function batasi(limit) {
  const hitungan = new Map();
  return (req, res, next) => {
    const kunci = req.get("X-Nama");
    const jumlah = (hitungan.get(kunci) ?? 0) + 1;
    hitungan.set(kunci, jumlah);
    if (jumlah > limit) return res.sendStatus(429);
    next();
  };
}

const app = express();
app.get("/", batasi(2), (req, res) => res.send("ok"));
app.listen(3000);
```
= (async () => { const hasil = []; for (const nama of ["a", "a", "a", "b"]) hasil.push((await fetch("http://localhost:3000/", { headers: { "X-Nama": nama }, signal: AbortSignal.timeout(400) })).status); return hasil; })() ==> [200,200,429,200]
* Simpan hitungan di `Map` yang dibuat di fungsi luar.
## ej-proxy | Di belakang proxy | trust proxy, alamat asli, dan HTTPS. | 7 | ex-proxy
Di server sungguhan, pengunjung biasanya melewati Nginx atau CDN lebih dulu. Dari sudut pandang Express, semua permintaan datang dari `127.0.0.1`.
```js
// server.js
import express from "express";

const app = express();
app.set("trust proxy", Number(process.env.JUMLAH_PROXY ?? 0));
app.get("/", (req, res) => res.json({ ip: req.ip, protocol: req.protocol, secure: req.secure }));
app.listen(3000);
```
```bash
curl -4 -H 'X-Forwarded-For: 9.9.9.9, 36.80.1.2' -H 'X-Forwarded-Proto: https' http://127.0.0.1:3000/
```
```out
{"ip":"::ffff:127.0.0.1","protocol":"http","secure":false}
```
Dengan satu proxy yang dipercaya:
```bash
curl -4 -H 'X-Forwarded-For: 9.9.9.9, 36.80.1.2' -H 'X-Forwarded-Proto: https' http://127.0.0.1:3000/
```
```out
{"ip":"36.80.1.2","protocol":"https","secure":true}
```
Setiap proxy menambahkan alamat pengirimnya di **kanan**. Dengan angka 1, Express percaya satu loncatan saja, jadi alamat `9.9.9.9` yang ditulis sendiri oleh pengunjung diabaikan.
: false :: Tidak percaya siapa pun. Benar kalau server langsung menghadap internet.
: 1 :: Satu proxy di depan, misalnya Nginx. Untuk Cloudflare lalu Nginx, pakai 2.
: "loopback" :: Percaya proxy di mesin yang sama.
: true :: Percaya semuanya. Hampir selalu salah.
```banding js
app.set("trust proxy", true);
---
app.set("trust proxy", 1);
---
Dengan `true`, pengunjung cukup mengirim header palsu untuk berganti alamat. Pembatas permintaan dan catatanmu tidak lagi bisa dipercaya.
```
Yang bergantung pada pengaturan ini: `req.ip`, `req.protocol`, `req.host`, cookie `secure` dari `express-session`, dan pembatas permintaan.
Pastikan juga server Express tidak bisa dibuka langsung dari luar, misalnya dengan `app.listen(3000, "127.0.0.1")`.
?? ej-proxy-satu | tulis | Satu proxy di depan | 25
Buat aplikasi yang memercayai tepat satu proxy. GET `/` menjawab JSON berisi `req.protocol`.
```solve
import express from "express";

const app = express();
app.set("trust proxy", 1);

app.get("/", (req, res) => res.json(req.protocol));

app.listen(3000);
```
= fetch("http://localhost:3000/", { headers: { "X-Forwarded-Proto": "https" } }).then((r) => r.json()) ==> "https"
= app.get("trust proxy") ==> 1
* `app.set("trust proxy", ...)` ditulis sebelum rute.
## ej-celah | Celah yang sering di Express | Enam kebiasaan yang membuka pintu. | 8 | ex-aman,owasp-node
### 1. Menyimpan seluruh req.body
```node
const pengguna = { id: 1, nama: "Sabrina", peran: "pembeli" };
const kiriman = JSON.parse('{ "nama": "Sabrina A.", "peran": "admin" }');

console.log(Object.assign({ ...pengguna }, kiriman));
console.log({ ...pengguna, nama: String(kiriman.nama) });
```
Baris pertama membuat pembeli menjadi admin. Ambil isian yang kamu kenal saja.
### 2. Menggabung objek sampai dalam
```node
function gabung(tujuan, asal) {
  for (const k of Object.keys(asal)) {
    if (typeof asal[k] === "object" && asal[k]) gabung(tujuan[k] ??= {}, asal[k]);
    else tujuan[k] = asal[k];
  }
}
gabung({}, JSON.parse('{ "__proto__": { "admin": true } }'));
console.log("objek kosong punya admin:", {}.admin);
delete Object.prototype.admin;
```
Ini **prototype pollution**: satu kiriman mengubah semua objek di programmu. Pakai skema Zod, `structuredClone`, atau `Map`. Tolak kunci `__proto__`, `constructor`, dan `prototype`.
### 3. Alamat file dari pengguna
Selalu pakai `{ root }` di `res.sendFile`. Lihat materi Mengirim file.
### 4. Server yang mengambil alamat dari pengguna
`fetch(req.body.url)` bisa diarahkan ke jaringan dalam atau alamat rahasia milik penyedia cloud. Izinkan beberapa nama host saja, dan larang pengalihan dengan `redirect: "error"`.
### 5. Pola regex yang lambat
```js
const lambat = /^(\w+\s?)*$/;
for (const panjang of [20, 24, 28]) {
  const mulai = performance.now();
  lambat.test("a".repeat(panjang) + "!");
  console.log(panjang, "huruf:", Math.round(performance.now() - mulai), "ms");
}
```
```out
20 huruf: 70 ms
24 huruf: 133 ms
28 huruf: 2106 ms
```
Pola dengan pengulangan di dalam pengulangan waktunya berlipat setiap kali teksnya bertambah satu huruf. Satu permintaan bisa menghentikan seluruh server. Batasi panjang teksnya dulu, dan sederhanakan polanya.
### 6. Paket yang ketinggalan
```bash
npm audit --omit=dev
npm outdated
```
Aktifkan Dependabot di GitHub. Pada Oktober 2026, Express 5.3 memperbaiki tiga celah di pembaca query dan satu di pembaca isi. Memperbarui adalah pertahanan paling murah.
### Daftar periksa
- Helmet, CORS dengan daftar, dan pembatas untuk masuk.
- Batas ukuran di `express.json()` dan Multer.
- Skema untuk setiap `body`, `params`, dan `query`.
- `NODE_ENV=production`, dan program berjalan sebagai pengguna biasa, bukan root.
?? ej-celah-massal | perbaiki | Kolom titipan | 30
Pembeli bisa menaikkan perannya sendiri. Ubah supaya hanya `nama` dan `telepon` yang bisa diganti, dan isian yang tidak dikirim tidak berubah.
```start
import express from "express";

const app = express();
app.use(express.json());
const profil = { nama: "Sabrina", telepon: "0811", peran: "pembeli" };
app.patch("/profil", (req, res) => {
  Object.assign(profil, req.body);
  res.json(profil);
});
app.listen(3000);
```
```solve
import express from "express";

const app = express();
app.use(express.json());
const profil = { nama: "Sabrina", telepon: "0811", peran: "pembeli" };
app.patch("/profil", (req, res) => {
  const { nama = profil.nama, telepon = profil.telepon } = req.body;
  Object.assign(profil, { nama, telepon });
  res.json(profil);
});
app.listen(3000);
```
= fetch("http://localhost:3000/profil", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: '{"nama":"Sabrina A.","peran":"admin"}' }).then((r) => r.json()) ==> {"nama":"Sabrina A.","telepon":"0811","peran":"pembeli"}
* Ambil dua isian itu saja dari `req.body`.
