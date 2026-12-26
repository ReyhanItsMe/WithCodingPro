# Masuk dan hak akses
## ej-sesi | Sesi | express-session dan pengaturannya. | 8 | mw-sesi,owasp-sesi
**Sesi** menyimpan siapa yang sedang masuk. Browser hanya memegang nomornya di cookie, sedangkan datanya di server.
```bash
npm install express-session
```
```js
// server.js
import express from "express";
import session from "express-session";

const app = express();
app.use(express.json());
app.use(session({
  name: "sesi",
  secret: process.env.KUNCI_SESI,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 7 * 24 * 3600 * 1000 },
}));

app.post("/masuk", (req, res, next) => {
  if (req.body.nama !== "sabrina") return res.sendStatus(401);
  req.session.regenerate((galat) => {
    if (galat) return next(galat);
    req.session.pengguna = { id: 1, nama: "sabrina" };
    res.json({ masuk: true });
  });
});
app.get("/saya", (req, res) => {
  if (!req.session.pengguna) return res.sendStatus(401);
  res.json(req.session.pengguna);
});
app.post("/keluar", (req, res, next) => {
  req.session.destroy((galat) => {
    if (galat) return next(galat);
    res.clearCookie("sesi").sendStatus(204);
  });
});
app.listen(3000);
```
```bash
curl -w ' %{http_code}\n' http://localhost:3000/saya
curl -c kue.txt --json '{"nama":"sabrina"}' http://localhost:3000/masuk; echo
curl -b kue.txt http://localhost:3000/saya; echo
curl -b kue.txt -X POST -w '%{http_code}\n' http://localhost:3000/keluar
curl -b kue.txt -w ' %{http_code}\n' http://localhost:3000/saya
```
```out
Unauthorized 401
{"masuk":true}
{"id":1,"nama":"sabrina"}
204
Unauthorized 401
```
: secret :: Kunci tanda tangan cookie. Acak, panjang, dan dari `.env`.
: resave: false :: Jangan menyimpan sesi yang tidak berubah.
: saveUninitialized: false :: Pengunjung yang belum masuk tidak mendapat cookie.
: regenerate :: Nomor baru setelah masuk. Tanpa ini, penyerang bisa menitipkan nomor sesi yang sudah ia tahu (*session fixation*).
: destroy :: Keluar yang sesungguhnya. Menghapus cookie saja tidak cukup, karena sesinya masih berlaku.
### Jangan memakai penyimpanan bawaan
Bawaannya menyimpan sesi di memori. Semua orang keluar setiap kali server dimulai ulang, dan memorinya terus bertambah. Di produksi, pasang penyimpanan seperti `connect-redis` atau `express-mysql-session` lewat pilihan `store`.
### Di belakang Nginx
Dengan `secure: true` dan server di belakang proxy, cookie tidak akan terkirim sampai `app.set("trust proxy", 1)` dipasang. Express harus tahu bahwa koneksi aslinya HTTPS.
! Sesi selalu kosong di permintaan berikutnya | Cookienya tidak tersimpan atau tidak dikirim. | `secure: true` tanpa HTTPS, atau `fetch` ke domain lain tanpa `credentials: "include"`. | Periksa tab Application > Cookies di browser.
?? ej-sesi-masuk | perbaiki | Nomor sesi yang tidak berganti | 30
Setelah masuk, nomor sesinya masih yang lama. Buat nomor baru dengan `regenerate`, dan teruskan galatnya ke `next`.
```start
app.post("/masuk", periksaSandi, (req, res, next) => {
  req.session.penggunaId = req.pengguna.id;
  res.json({ masuk: true });
});
```
```solve
app.post("/masuk", periksaSandi, (req, res, next) => {
  req.session.regenerate((galat) => {
    if (galat) return next(galat);
    req.session.penggunaId = req.pengguna.id;
    res.json({ masuk: true });
  });
});
```
~ req.session.regenerate( :: Nomor sesi diganti
~ return next(galat) :: Galatnya diteruskan
* Isi sesi di dalam fungsi yang diberikan ke `regenerate`.
## ej-daftar | Mendaftar dan masuk | Hash sandi, dan jawaban yang tidak membocorkan. | 8 | owasp-sandi,nd-crypto
```node
import express from "express";
import { once } from "node:events";
import { randomBytes, scrypt as scryptLama, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptLama);
async function hash(sandi) {
  const garam = randomBytes(16);
  return `${garam.toString("base64url")}.${(await scrypt(sandi, garam, 32)).toString("base64url")}`;
}
async function cocok(sandi, tersimpan) {
  const [garam, isi] = tersimpan.split(".").map((x) => Buffer.from(x, "base64url"));
  return timingSafeEqual(isi, await scrypt(sandi, garam, 32));
}

const app = express();
const pengguna = new Map();
const HASH_KOSONG = await hash("tidak dipakai siapa pun");
app.use(express.json());

app.post("/daftar", async (req, res) => {
  const { email, sandi } = req.body ?? {};
  if (typeof email !== "string" || typeof sandi !== "string" || sandi.length < 12) return res.status(422).json({ galat: "Sandi paling sedikit 12 huruf" });
  const kunci = email.trim().toLowerCase();
  const baru = await hash(sandi);
  if (!pengguna.has(kunci)) pengguna.set(kunci, baru);
  res.status(202).json({ pesan: "Periksa emailmu untuk melanjutkan" });
});
app.post("/masuk", async (req, res) => {
  const { email = "", sandi = "" } = req.body ?? {};
  const tersimpan = pengguna.get(String(email).trim().toLowerCase());
  const benar = await cocok(String(sandi), tersimpan ?? HASH_KOSONG);
  if (!tersimpan || !benar) return res.status(401).json({ galat: "Email atau sandi salah" });
  res.json({ masuk: true });
});

const server = app.listen(3000);
await once(server, "listening");
const kirim = async (alamat, isi) => {
  const r = await fetch(`http://localhost:3000${alamat}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(isi) });
  console.log(r.status, await r.text());
};
await kirim("/daftar", { email: "Sabrina@contoh.id", sandi: "kopi-susu-gula-aren" });
await kirim("/masuk", { email: "sabrina@contoh.id", sandi: "kopi-susu-gula-aren" });
await kirim("/masuk", { email: "sabrina@contoh.id", sandi: "salah" });
await kirim("/masuk", { email: "siapa@contoh.id", sandi: "salah" });
server.close();
```
: scrypt :: Hash yang sengaja lambat, sudah ada di Node.js. Pilihan lain yang baik adalah Argon2id.
: garam :: Acak untuk setiap orang, sehingga dua sandi yang sama menghasilkan hash berbeda.
: timingSafeEqual :: Membandingkan tanpa membocorkan bagian mana yang sudah benar.
: HASH_KOSONG :: Tetap menghitung hash walaupun emailnya tidak ada. Tanpa ini, jawabannya lebih cepat dan orang bisa menebak email mana yang terdaftar.
Di produksi, naikkan biayanya: `scrypt(sandi, garam, 32, { N: 2 ** 17, maxmem: 256 * 1024 * 1024 })`. Contoh di atas memakai bawaannya supaya ringan di HP.
Pesannya sama untuk email yang tidak ada dan sandi yang salah. Begitu juga saat mendaftar: jangan memberi tahu bahwa sebuah email sudah terpakai. Kirim penjelasannya lewat email.
### Yang masih kurang
- Pembatas percobaan masuk. Lihat bab Keamanan.
- Verifikasi email dan atur ulang sandi. Polanya ada di kategori Backend.
- Menolak sandi yang pernah bocor, misalnya lewat Have I Been Pwned.
> Kalau tidak ada alasan khusus, pertimbangkan pustaka login yang dirawat orang, seperti **Better Auth**, atau masuk dengan Google.
?? ej-daftar-pesan | perbaiki | Pesan yang terlalu jujur | 30
Jawaban masuk memberi tahu email mana yang terdaftar. Buat kedua kegagalan menjawab 401 dengan JSON `{ "galat": "Email atau sandi salah" }`.
```start
import express from "express";

const app = express();
app.use(express.json());
const pengguna = new Map([["sabrina@contoh.id", "rahasia"]]);

app.post("/masuk", (req, res) => {
  const sandi = pengguna.get(req.body.email);
  if (!sandi) return res.status(404).json({ galat: "Email tidak terdaftar" });
  if (sandi !== req.body.sandi) return res.status(401).json({ galat: "Sandi salah" });
  res.json({ masuk: true });
});
app.listen(3000);
```
```solve
import express from "express";

const app = express();
app.use(express.json());
const pengguna = new Map([["sabrina@contoh.id", "rahasia"]]);

app.post("/masuk", (req, res) => {
  const sandi = pengguna.get(req.body.email);
  if (!sandi || sandi !== req.body.sandi) return res.status(401).json({ galat: "Email atau sandi salah" });
  res.json({ masuk: true });
});
app.listen(3000);
```
= Promise.all([["x@y.id", "a"], ["sabrina@contoh.id", "a"], ["sabrina@contoh.id", "rahasia"]].map(([email, sandi]) => fetch("http://localhost:3000/masuk", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, sandi }) }).then(async (r) => [r.status, (await r.json()).galat ?? "ok"]))) ==> [[401,"Email atau sandi salah"],[401,"Email atau sandi salah"],[200,"ok"]]
* Gabungkan kedua syaratnya dengan `||`.
## ej-token | Token untuk aplikasi HP | JWT dengan jose, dan kapan memakainya. | 7 | jose,nd-konteks
Untuk situs web, sesi dengan cookie lebih sederhana dan lebih aman. Token dipakai kalau pemanggilnya aplikasi HP atau layanan lain yang tidak menyimpan cookie.
```bash
npm install jose
```
```js
// server.js
import express from "express";
import { errors, jwtVerify, SignJWT } from "jose";

const kunci = new TextEncoder().encode(process.env.KUNCI_TOKEN);
const PENERBIT = "kedai-sabrina", UNTUK = "aplikasi-kasir";

const buatToken = (pengguna) =>
  new SignJWT({ peran: pengguna.peran })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(pengguna.id)).setIssuer(PENERBIT).setAudience(UNTUK)
    .setIssuedAt().setExpirationTime("15m").sign(kunci);

async function wajibToken(req, res, next) {
  const [jenis, token] = (req.get("Authorization") ?? "").split(" ");
  if (jenis !== "Bearer" || !token) return res.set("WWW-Authenticate", "Bearer").status(401).json({ galat: "Token tidak ada" });
  try {
    const { payload } = await jwtVerify(token, kunci, { issuer: PENERBIT, audience: UNTUK, algorithms: ["HS256"] });
    req.pengguna = { id: Number(payload.sub), peran: payload.peran };
  } catch (galat) {
    const habis = galat instanceof errors.JWTExpired;
    return res.set("WWW-Authenticate", 'Bearer error="invalid_token"').status(401).json({ galat: habis ? "Token kedaluwarsa" : "Token tidak sah" });
  }
  next();
}

const app = express();
app.post("/token", async (req, res) => res.json({ token: await buatToken({ id: 7, peran: "kasir" }) }));
app.get("/saya", wajibToken, (req, res) => res.json(req.pengguna));
app.listen(3000);
```
```bash
TOKEN=$(curl -X POST http://localhost:3000/token | node -p 'JSON.parse(fs.readFileSync(0)).token')
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/saya; echo
curl -H "Authorization: Bearer ${TOKEN}x" http://localhost:3000/saya; echo
curl http://localhost:3000/saya
```
```out
{"id":7,"peran":"kasir"}
{"galat":"Token tidak sah"}
{"galat":"Token tidak ada"}
```
: algorithms :: Tentukan sendiri. Jangan percaya algoritma yang tertulis di token.
: issuer dan audience :: Token untuk aplikasi lain tidak berlaku di sini.
: 15m :: Umur pendek, karena token yang sudah terbit tidak bisa ditarik kembali.
Isi token bisa dibaca siapa saja yang memegangnya. Jangan menaruh rahasia di dalamnya.
### Token penyegar
Aplikasi HP memegang token penyegar berumur panjang untuk meminta token baru. Simpan hash-nya di database, ganti setiap kali dipakai, dan batalkan semuanya kalau token yang lama dipakai lagi.
### Jangan simpan di localStorage
Satu celah XSS cukup untuk mencurinya. Di browser, pakai cookie `httpOnly`.
?? ej-token-baca | tulis | Mengambil token dari header | 30
Tulis `ambilToken(header)`. Kembalikan tokennya kalau bentuknya `Bearer <token>` (huruf besar kecil pada kata Bearer diabaikan), selain itu `null`.
```solve
function ambilToken(header) {
  const cocok = /^Bearer (\S+)$/i.exec(header ?? "");
  return cocok ? cocok[1] : null;
}
```
= [ambilToken("Bearer abc.def"), ambilToken("bearer x"), ambilToken("Basic abc"), ambilToken("Bearer "), ambilToken(undefined)] ==> ["abc.def","x",null,null,null]
* `header` bisa `undefined`.
## ej-izin | Siapa boleh apa | Peran, kepemilikan, dan menolak sejak awal. | 7 | owasp-izin,ex-mw
**Masuk** menjawab "kamu siapa". **Izin** menjawab "kamu boleh apa". Keduanya diperiksa terpisah.
```node
import express from "express";
import { once } from "node:events";

const pengguna = { a: { id: 1, peran: "admin" }, r: { id: 2, peran: "pembeli" }, b: { id: 3, peran: "pembeli" } };
const pesanan = new Map([[10, { id: 10, pemilik: 2, menu: "Kopi" }]]);

const app = express();
app.use((req, res, next) => {
  req.pengguna = pengguna[req.get("X-Sesi")];
  if (!req.pengguna) return res.status(401).json({ galat: "Masuk dulu" });
  next();
});
const wajibPeran = (...boleh) => (req, res, next) => (boleh.includes(req.pengguna.peran) ? next() : res.status(403).json({ galat: "Tidak diizinkan" }));

app.get("/pesanan/:id", (req, res) => {
  const p = pesanan.get(Number(req.params.id));
  const boleh = p && (p.pemilik === req.pengguna.id || req.pengguna.peran === "admin");
  if (!boleh) return res.status(404).json({ galat: "Pesanan tidak ada" });
  res.json(p);
});
app.get("/laporan", wajibPeran("admin"), (req, res) => res.json({ total: 18000 }));

const server = app.listen(3000);
await once(server, "listening");
for (const [sesi, alamat] of [["r", "/pesanan/10"], ["b", "/pesanan/10"], ["a", "/pesanan/10"], ["b", "/laporan"], ["", "/laporan"]]) {
  const r = await fetch(`http://localhost:3000${alamat}`, { headers: { "X-Sesi": sesi } });
  console.log(sesi || "-", alamat, r.status, await r.text());
}
server.close();
```
: 401 :: Belum masuk.
: 403 :: Sudah masuk, tetapi tidak berhak.
: 404 untuk milik orang lain :: Supaya orang tidak tahu bahwa nomor itu memang ada.
Pemeriksaan **kepemilikan** paling sering terlupa. Mengganti angka di alamat adalah serangan API yang paling umum. Cara termudah: masukkan pemiliknya ke pencarian.
```js
const pesanan = await gudang.cariMilik(req.params.id, req.pengguna.id);
// SELECT … FROM pesanan WHERE id = ? AND pemilik = ?
```
### Tolak dulu, buka kemudian
```js
app.use("/api/umum", ruteUmum);
app.use("/api", wajibMasuk);
app.use("/api/pesanan", rutePesanan);
app.use("/api/admin", wajibPeran("admin"), ruteAdmin);
```
Rute baru di bawah `wajibMasuk` otomatis terjaga. Kalau dibalik, setiap rute yang lupa dijaga menjadi terbuka.
### Peran dari database
Baca peran dari sesi atau database, tidak pernah dari `req.body`. Kalau perannya dicabut, hentikan juga sesinya.
?? ej-izin-milik | perbaiki | Pesanan milik orang lain | 35
Siapa pun yang masuk bisa membaca pesanan orang lain. Jawab 404 kalau pesanannya tidak ada atau bukan miliknya.
```start
import express from "express";

const app = express();
const pesanan = [{ id: 1, pemilik: "sabrina" }, { id: 2, pemilik: "budi" }];
app.use((req, res, next) => { req.pengguna = req.get("X-Nama"); next(); });

app.get("/pesanan/:id", (req, res) => {
  const p = pesanan.find((x) => x.id === Number(req.params.id));
  if (!p) return res.sendStatus(404);
  res.json(p);
});
app.listen(3000);
```
```solve
import express from "express";

const app = express();
const pesanan = [{ id: 1, pemilik: "sabrina" }, { id: 2, pemilik: "budi" }];
app.use((req, res, next) => { req.pengguna = req.get("X-Nama"); next(); });

app.get("/pesanan/:id", (req, res) => {
  const p = pesanan.find((x) => x.id === Number(req.params.id) && x.pemilik === req.pengguna);
  if (!p) return res.sendStatus(404);
  res.json(p);
});
app.listen(3000);
```
= Promise.all([1, 2, 3].map((id) => fetch(`http://localhost:3000/pesanan/${id}`, { headers: { "X-Nama": "sabrina" } }).then((r) => r.status))) ==> [200,404,404]
* Tambahkan pemiliknya sebagai syarat pencarian.
## ej-csrf | Mencegah CSRF | Situs lain yang mengirim atas namamu. | 7 | owasp-csrf,mdn-fetch-site
Browser menyertakan cookie secara otomatis. Situs jahat bisa memasang formulir yang mengirim ke `kedai.id/hapus-akun`, dan cookie-mu ikut terkirim. Inilah **CSRF**.
`sameSite: "lax"` sudah menahan sebagian besar. Tambahkan satu lapis lagi dengan memeriksa asal permintaan:
```node
const ALAMAT = "https://kedai.id";
function jagaAsal(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const situs = req.get("Sec-Fetch-Site");
  const asal = req.get("Origin");
  if (situs === "same-origin" || (situs === undefined && (asal === undefined || asal === ALAMAT))) return next();
  res.status(403).json({ galat: "Permintaan dari situs lain ditolak" });
}

const coba = (nama, judul) => {
  let hasil;
  const req = { method: "POST", get: (h) => judul[h] };
  jagaAsal(req, { status: (s) => { hasil = s; return { json() {} }; } }, () => { hasil = "lolos"; });
  console.log(nama, "=>", hasil);
};
coba("dari halaman sendiri", { "Sec-Fetch-Site": "same-origin", Origin: ALAMAT });
coba("dari situs lain", { "Sec-Fetch-Site": "cross-site", Origin: "https://jahat.com" });
coba("browser lama, situs lain", { Origin: "https://jahat.com" });
coba("curl atau aplikasi HP", {});
```
Di aplikasimu, pasang dengan `app.use(jagaAsal)` sebelum semua rute.
: Sec-Fetch-Site :: Diisi oleh browser. Skrip di halaman tidak bisa mengubahnya.
: Origin :: Cadangan untuk browser lama.
: Tanpa keduanya :: Bukan browser, jadi tidak ada cookie yang terkirim diam-diam.
### Kapan perlu token CSRF
Kalau harus mendukung browser lama, atau subdomain yang tidak sepenuhnya kamu percaya. Sisipkan token acak di formulir, lalu cocokkan dengan yang tersimpan di sesi. Paket lama `csurf` sudah tidak dirawat. Pilihan yang masih dirawat misalnya `csrf-csrf`.
### Yang tidak rentan
API yang memakai header `Authorization` tidak terkena CSRF, karena browser tidak mengisinya sendiri.
Dan pastikan GET tidak pernah mengubah data. Cukup sebuah `<img src="/hapus?id=1">` untuk memanggilnya.
?? ej-csrf-get | perbaiki | Tautan yang menghapus | 25
Menghapus lewat GET bisa dipicu oleh gambar di situs lain. Ubah menjadi metode DELETE dengan alamat `/menu/:id`.
```start
import express from "express";

const app = express();
const menu = new Map([[1, "Kopi"], [2, "Teh"]]);
app.get("/menu/:id/hapus", (req, res) => {
  menu.delete(Number(req.params.id));
  res.sendStatus(204);
});
app.listen(3000);
```
```solve
import express from "express";

const app = express();
const menu = new Map([[1, "Kopi"], [2, "Teh"]]);
app.delete("/menu/:id", (req, res) => {
  menu.delete(Number(req.params.id));
  res.sendStatus(204);
});
app.listen(3000);
```
= (async () => { const a = await fetch("http://localhost:3000/menu/1/hapus"); const b = await fetch("http://localhost:3000/menu/2", { method: "DELETE" }); return [a.status, b.status, menu.size]; })() ==> [404,204,1]
* Pakai `app.delete`.
