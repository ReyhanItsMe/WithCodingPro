# Keamanan
## nd-sandi | Menyimpan kata sandi | Hash lambat dengan scrypt. | 8 | api-crypto,owasp-sandi
Kata sandi **tidak boleh** disimpan apa adanya. Kalau database bocor, semua akun ikut terbuka. Yang disimpan adalah hasil hash-nya, yang tidak bisa dibalik.
```node
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const kunci = promisify(scrypt);
const ATUR = { N: 2 ** 14, r: 8, p: 5 };

async function acak(sandi) {
  const garam = randomBytes(16);
  const hasil = await kunci(sandi, garam, 64, ATUR);
  return `${garam.toString("hex")}:${hasil.toString("hex")}`;
}

async function cocok(sandi, tersimpan) {
  const [garam, hasil] = tersimpan.split(":").map((x) => Buffer.from(x, "hex"));
  return timingSafeEqual(hasil, await kunci(sandi, garam, hasil.length, ATUR));
}

const a = await acak("kopi-susu-hujan");
const b = await acak("kopi-susu-hujan");
console.log("panjang:", a.length, "| sama persis:", a === b);
console.log(await cocok("kopi-susu-hujan", a), await cocok("tebakan", a));
```
: garam :: Data acak yang berbeda untuk tiap orang. Dua orang dengan sandi sama tetap punya hash berbeda.
: scrypt :: Sengaja lambat dan boros memori, supaya menebak miliaran sandi menjadi mahal.
: timingSafeEqual :: Membandingkan tanpa membocorkan berapa huruf yang sudah benar.
### Mengapa bukan SHA-256?
SHA-256 dibuat supaya **cepat**. Kartu grafis bisa mencoba miliaran sandi per detik. SHA-256 cocok untuk memeriksa keutuhan file, bukan untuk kata sandi.
```node
import { createHash, hash } from "node:crypto";
console.log(createHash("sha256").update("isi file").digest("hex").slice(0, 16));
console.log(hash("sha256", "isi file").slice(0, 16));
```
### Pilihan lain
**Argon2id** adalah saran pertama OWASP, tersedia lewat paket `argon2`. **bcrypt** masih banyak dipakai, tetapi hanya membaca 72 byte pertama dari sandinya.
### Aturan untuk pengguna
1. Paling sedikit 8 huruf kalau ada verifikasi dua langkah, 15 kalau tidak ada.
2. Izinkan kata sandi panjang, spasi, dan semua karakter.
3. Jangan mewajibkan ganti sandi berkala, kecuali ada tanda bocor.
> Pesan saat gagal masuk harus sama: “Email atau kata sandi salah”. Kalau dibedakan, orang bisa mencari tahu email siapa saja yang terdaftar.
?? nd-sandi-cek | tulis | Memeriksa kata sandi | 45
Tulis `cocok(sandi, garam, tersimpan)`. `garam` teks, `tersimpan` hash hex dari `scryptSync(sandi, garam, 32)`. Bandingkan dengan `timingSafeEqual`, lalu kembalikan `true` atau `false`.
```solve
import { scryptSync, timingSafeEqual } from "node:crypto";

function cocok(sandi, garam, tersimpan) {
  const hasil = scryptSync(sandi, garam, 32);
  return timingSafeEqual(hasil, Buffer.from(tersimpan, "hex"));
}
```
= cocok("rahasia", "g1", require("node:crypto").scryptSync("rahasia", "g1", 32).toString("hex")) ==> true
= cocok("salah", "g1", require("node:crypto").scryptSync("rahasia", "g1", 32).toString("hex")) ==> false
~ timingSafeEqual( :: Memakai perbandingan yang aman
* Kedua masukan `timingSafeEqual` harus Buffer dengan panjang sama.
## nd-sesi | Masuk dengan sesi | Cookie, sesi, dan halaman yang dijaga. | 9 | owasp-sesi,mdn-cookie
HTTP tidak mengingat siapa pengirimnya. **Sesi** mengatasinya: server menyimpan data masuk, dan browser hanya memegang nomor acaknya di cookie.
1. Pengguna mengirim email dan kata sandi.
2. Server membuat nomor acak, lalu menyimpan `nomor → pengguna`.
3. Nomor dikirim lewat `Set-Cookie`.
4. Browser menyertakan cookie itu di setiap permintaan berikutnya.
```node
import express from "express";
import { randomBytes } from "node:crypto";
import { once } from "node:events";

const sesi = new Map();
const app = express();
app.use(express.json());

const ambilCookie = (req, nama) => (req.get("cookie") ?? "").split("; ").find((x) => x.startsWith(`${nama}=`))?.slice(nama.length + 1);
app.use((req, res, next) => {
  const s = sesi.get(ambilCookie(req, "sid"));
  if (s && s.habis > Date.now()) req.pengguna = s.pengguna;
  next();
});

app.post("/masuk", (req, res) => {
  if (req.body.sandi !== "contoh-saja") return res.status(401).json({ galat: "Email atau kata sandi salah" });
  const sid = randomBytes(32).toString("base64url");
  sesi.set(sid, { pengguna: { nama: "Sabrina" }, habis: Date.now() + 86_400_000 });
  res.cookie("sid", sid, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 86_400_000 });
  res.json({ nama: "Sabrina" });
});
app.get("/saya", (req, res) => (req.pengguna ? res.json(req.pengguna) : res.sendStatus(401)));
app.post("/keluar", (req, res) => {
  sesi.delete(ambilCookie(req, "sid"));
  res.clearCookie("sid").sendStatus(204);
});

const server = app.listen(3000);
await once(server, "listening");
const url = "http://localhost:3000";
console.log("tanpa cookie:", (await fetch(`${url}/saya`)).status);
const masuk = await fetch(`${url}/masuk`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sandi: "contoh-saja" }) });
const cookie = masuk.headers.get("set-cookie");
console.log(cookie.replace(/sid=[^;]+/, "sid=…").replace(/Expires=[^;]+/, "Expires=…"));
const kepala = { Cookie: cookie.split(";")[0] };
console.log("dengan cookie:", await (await fetch(`${url}/saya`, { headers: kepala })).text());
await fetch(`${url}/keluar`, { method: "POST", headers: kepala });
console.log("setelah keluar:", (await fetch(`${url}/saya`, { headers: kepala })).status);
server.close();
```
: httpOnly :: JavaScript di halaman tidak bisa membacanya, jadi lebih aman dari XSS.
: secure :: Hanya dikirim lewat HTTPS. `localhost` biasanya dikecualikan browser.
: sameSite: "lax" :: Tidak ikut terkirim saat formulir dikirim dari situs lain. Ini menahan sebagian besar CSRF.
: maxAge :: Umur cookie dalam milidetik.
### Untuk server sungguhan
`Map` hilang saat server dinyalakan ulang. Simpan sesi di database atau Redis, atau pakai paket `express-session` dengan penyimpanan yang tepat.
### Buat nomor baru saat masuk
Jangan meneruskan nomor sesi dari sebelum masuk. Orang bisa menanam nomor yang ia ketahui lebih dulu.
### Masuk belum berarti boleh
```banding js
app.get("/nota/:id", wajibMasuk, async (req, res) => {
  res.json(await ambilNota(req.params.id));
});
---
app.get("/nota/:id", wajibMasuk, async (req, res) => {
  const nota = await ambilNota(req.params.id);
  if (nota?.pemilik !== req.pengguna.id) return res.sendStatus(404);
  res.json(nota);
});
---
Tanpa pemeriksaan pemilik, siapa pun yang masuk bisa membuka nota orang lain dengan mengganti angkanya. Celah ini sangat sering ditemukan.
```
?? nd-sesi-peran | tulis | Pemeriksa peran | 40
Tulis `wajibPeran(peran)` yang mengembalikan middleware. Tanpa `req.pengguna`, kirim status 401. Kalau `req.pengguna.peran` berbeda, kirim 403. Selain itu panggil `next()`.
```start
import express from "express";

// Tulis wajibPeran di sini

const app = express();
app.use((req, res, next) => {
  const peran = req.get("X-Peran");
  if (peran) req.pengguna = { peran };
  next();
});
app.get("/admin", wajibPeran("admin"), (req, res) => res.send("ok"));
app.listen(3000);
```
```solve
import express from "express";

function wajibPeran(peran) {
  return (req, res, next) => {
    if (!req.pengguna) return res.sendStatus(401);
    if (req.pengguna.peran !== peran) return res.sendStatus(403);
    next();
  };
}

const app = express();
app.use((req, res, next) => {
  const peran = req.get("X-Peran");
  if (peran) req.pengguna = { peran };
  next();
});
app.get("/admin", wajibPeran("admin"), (req, res) => res.send("ok"));
app.listen(3000);
```
= fetch("http://localhost:3000/admin").then((r) => r.status) ==> 401 :: Belum masuk
= fetch("http://localhost:3000/admin", { headers: { "X-Peran": "kasir" } }).then((r) => r.status) ==> 403 :: Perannya salah
= fetch("http://localhost:3000/admin", { headers: { "X-Peran": "admin" } }).then((r) => r.status) ==> 200
* Fungsi luar menerima `peran`, fungsi dalam menerima `(req, res, next)`.
## nd-jwt | Token JWT | Token bertanda tangan untuk API. | 7 | jose,api-crypto
**JWT** adalah teks tiga bagian: kepala, isi, dan tanda tangan. Server tidak perlu menyimpan apa pun, karena tanda tangannya membuktikan isinya tidak diubah.
```bash
npm install jose
```
```js
// jwt.mjs
import { SignJWT, jwtVerify } from "jose";

const kunci = new TextEncoder().encode("ganti-dengan-32-byte-acak-dari-env");

const token = await new SignJWT({ peran: "kasir" })
  .setProtectedHeader({ alg: "HS256" })
  .setSubject("7")
  .setIssuer("kedai")
  .setExpirationTime("15m")
  .sign(kunci);
console.log("bagian:", token.split(".").length);

const { payload } = await jwtVerify(token, kunci, { issuer: "kedai", algorithms: ["HS256"] });
console.log(payload.sub, payload.peran);

const [kepala, , tanda] = token.split(".");
const palsu = Buffer.from(JSON.stringify({ sub: "7", peran: "admin" })).toString("base64url");
await jwtVerify(`${kepala}.${palsu}.${tanda}`, kunci).catch((e) => console.log(e.code));
```
```out
bagian: 3
7 kasir
ERR_JWS_SIGNATURE_VERIFICATION_FAILED
```
### Isinya tidak rahasia
```node
const isi = "eyJzdWIiOiI3IiwicGVyYW4iOiJrYXNpciJ9";
console.log(Buffer.from(isi, "base64url").toString());
```
Siapa pun bisa membaca isi JWT. Tanda tangan hanya mencegahnya **diubah**. Jangan menaruh kata sandi atau data pribadi di dalamnya.
### Sesi atau JWT?
: Sesi :: Bisa dicabut kapan saja. Pilihan terbaik untuk situs web biasa.
: JWT :: Tidak perlu database untuk memeriksa. Cocok untuk komunikasi antar layanan dan aplikasi HP.
JWT yang sudah dikirim tetap berlaku sampai habis masanya, walaupun pengguna sudah keluar. Karena itu umurnya dibuat pendek, misalnya 15 menit, dan diperbarui dengan token lain yang tersimpan di server.
> Jangan menyimpan token di `localStorage` kalau bisa memakai cookie `httpOnly`. Satu celah XSS cukup untuk membaca seluruh isi `localStorage`.
?? nd-jwt-tanda | tulis | Tanda tangan sendiri | 45
Tulis `buat(isi, kunci)` yang mengembalikan `"<data>.<tanda>"`. `data` adalah JSON dalam base64url. `tanda` adalah HMAC SHA-256 dari `data` dalam base64url. Tulis juga `baca(token, kunci)` yang mengembalikan isinya, atau `null` kalau tandanya salah.
```solve
import { createHmac, timingSafeEqual } from "node:crypto";

const tandai = (data, kunci) => createHmac("sha256", kunci).update(data).digest("base64url");

function buat(isi, kunci) {
  const data = Buffer.from(JSON.stringify(isi)).toString("base64url");
  return `${data}.${tandai(data, kunci)}`;
}

function baca(token, kunci) {
  const [data, tanda = ""] = token.split(".");
  const a = Buffer.from(tanda);
  const b = Buffer.from(tandai(data, kunci));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return JSON.parse(Buffer.from(data, "base64url").toString());
}
```
= baca(buat({ id: 7 }, "k"), "k") ==> {"id":7}
= baca(buat({ id: 7 }, "k"), "lain") ==> null :: Kunci lain ditolak
= baca(Buffer.from('{"id":1}').toString("base64url") + "." + buat({ id: 7 }, "k").split(".")[1], "k") ==> null :: Isi yang diubah ditolak
= baca("ngawur", "k") ==> null
* `timingSafeEqual` melempar galat kalau panjangnya berbeda, jadi periksa panjangnya dulu.
## nd-perisai | Helmet, CORS, dan pembatas | Tiga middleware pelindung. | 8 | helmet,mdn-cors,ex-aman
```bash
npm install helmet cors express-rate-limit
```
```js
// perisai.mjs
import express from "express";
import helmet from "helmet";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import { once } from "node:events";

const app = express();
app.use(helmet());
app.use(cors({ origin: ["https://kedai.example"], credentials: true }));
app.use("/masuk", rateLimit({ windowMs: 15 * 60_000, limit: 3, standardHeaders: "draft-8", legacyHeaders: false }));
app.post("/masuk", (req, res) => res.sendStatus(401));

const server = app.listen(3000);
await once(server, "listening");
for (let i = 1; i <= 4; i++) {
  const r = await fetch("http://localhost:3000/masuk", { method: "POST", headers: { Origin: "https://kedai.example" } });
  console.log(i, r.status, r.headers.get("access-control-allow-origin"), r.headers.get("x-content-type-options"), r.headers.get("x-powered-by"));
}
server.close();
```
```out
1 401 https://kedai.example nosniff null
2 401 https://kedai.example nosniff null
3 401 https://kedai.example nosniff null
4 429 https://kedai.example nosniff null
```
: helmet :: Memasang header keamanan, termasuk Content-Security-Policy, dan menghapus `X-Powered-By`.
: cors :: Mengizinkan halaman dari alamat lain membaca jawabanmu.
: rateLimit :: Membatasi jumlah permintaan. Percobaan keempat ditolak dengan status 429.
### Salah paham tentang CORS
CORS **bukan** pengaman server. Ia hanya aturan di browser. `curl` dan server lain tetap bisa memanggil API-mu. Data tetap dijaga dengan masuk dan pemeriksaan hak.
```banding js
app.use(cors({ origin: true, credentials: true }));
---
app.use(cors({ origin: ["https://kedai.example"], credentials: true }));
---
`origin: true` menerima semua alamat. Bersama `credentials`, situs mana pun bisa membaca data pengguna yang sedang masuk.
```
### Di belakang Nginx
Semua permintaan tampak datang dari alamat Nginx, sehingga satu orang nakal bisa membuat semua orang dibatasi. Beri tahu Express jumlah proxy yang kamu percaya:
```js
app.set("trust proxy", 1);
```
! has been blocked by CORS policy | Server tidak mengizinkan alamat halamanmu. | `cors` belum dipasang, atau alamatnya tidak ada di daftar. | Tambahkan alamat lengkapnya, termasuk `https://` dan port.
?? nd-perisai-batas | tulis | Pembatas sederhana | 50
Tulis `pembatas(batas, jendela)` yang mengembalikan fungsi `boleh(ip, waktu)`. Setiap `ip` boleh `batas` kali dalam `jendela` milidetik sejak permintaan pertamanya. Sesudah jendela lewat, hitungannya mulai lagi.
```solve
function pembatas(batas, jendela) {
  const catatan = new Map();
  return (ip, waktu) => {
    let c = catatan.get(ip);
    if (!c || waktu - c.mulai >= jendela) catatan.set(ip, (c = { mulai: waktu, n: 0 }));
    return ++c.n <= batas;
  };
}
```
= (() => { const b = pembatas(2, 1000); return [b("a", 0), b("a", 10), b("a", 20)]; })() ==> [true,true,false]
= (() => { const b = pembatas(1, 1000); return [b("a", 0), b("b", 0)]; })() ==> [true,true] :: Tiap alamat dihitung sendiri
= (() => { const b = pembatas(1, 1000); return [b("a", 0), b("a", 999), b("a", 1000)]; })() ==> [true,false,true] :: Mulai lagi sesudah jendela lewat
* Simpan `{ mulai, n }` untuk setiap alamat di `Map`.
## nd-celah | Celah yang sering terjadi | Perintah sistem, alamat, regex, dan paket. | 8 | learn-security,owasp-node,owasp-npm
### Menyisipkan perintah
```banding js
exec(`convert ${namaFile} hasil.png`);
---
execFile("convert", [namaFile, "hasil.png"]);
---
Nama file `x; rm -rf ~` akan dijalankan sebagai dua perintah oleh `exec`. `execFile` menganggapnya satu teks.
```
### Mengambil alamat dari pengguna
Kalau server mengambil alamat yang ditulis pengunjung, ia bisa disuruh membuka layanan dalam, misalnya `http://169.254.169.254`. Serangan ini bernama **SSRF**. Terima hanya host yang kamu daftarkan.
```node
const HOST = new Set(["images.example.com"]);
function bolehDiambil(alamat) {
  const u = URL.parse(alamat);
  return u?.protocol === "https:" && HOST.has(u.hostname);
}
console.log(bolehDiambil("https://images.example.com/a.png"));
console.log(bolehDiambil("http://localhost:3306"));
console.log(bolehDiambil("https://images.example.com.jahat.id/a.png"));
```
### Regex yang macet
Pola seperti `/^(a+)+$/` bisa berjalan bermenit-menit untuk masukan 30 huruf, dan selama itu server tidak menjawab siapa pun. Hindari pengulangan di dalam pengulangan, dan batasi panjang masukan.
### Menggabung objek dari luar
```node
function gabung(tujuan, sumber) {
  for (const k of Object.keys(sumber)) {
    if (typeof sumber[k] === "object" && sumber[k]) gabung((tujuan[k] ??= {}), sumber[k]);
    else tujuan[k] = sumber[k];
  }
}
gabung({}, JSON.parse('{"__proto__": {"admin": true}}'));
console.log("objek kosong punya admin:", {}.admin);
delete Object.prototype.admin;
```
Ini **prototype pollution**: satu JSON mengubah semua objek di program. Pakai Zod untuk membuang kunci yang tidak dikenal, atau `Map` untuk data dengan kunci bebas.
### Paket dari luar
1. Pasang dengan `npm ci` di server, supaya versinya persis sama.
2. Jalankan `npm audit` secara berkala.
3. Periksa ejaan nama paket. Paket tiruan dengan nama mirip sering muncul.
4. Matikan skrip pemasangan kalau tidak dibutuhkan: `npm ci --ignore-scripts`.
5. Tunggu beberapa hari sebelum memasang versi yang baru terbit. Paket yang dibajak biasanya cepat ketahuan.
?? nd-celah-kembali | tulis | Pengalihan yang aman | 35
Tulis `tujuan(kembali)` untuk halaman sesudah masuk. Kembalikan `kembali` hanya kalau berupa alamat di situs sendiri, yaitu diawali satu `/`. Alamat `//jahat.id`, `/\jahat.id`, dan `https://…` harus menghasilkan `"/"`.
```solve
function tujuan(kembali) {
  return typeof kembali === "string" && /^\/(?![/\\])/.test(kembali) ? kembali : "/";
}
```
= tujuan("/nota/7") ==> "/nota/7"
= tujuan("https://jahat.id") ==> "/"
= tujuan("//jahat.id") ==> "/" :: Dua garis miring menuju situs lain
= tujuan("/\\jahat.id") ==> "/" :: Browser menganggap \ sama dengan /
= tujuan(undefined) ==> "/"
* Periksa huruf pertama dan huruf kedua.
## nd-izin | Model izin Node.js | Membatasi file, jaringan, dan proses. | 6 | api-permissions
Biasanya program Node.js boleh melakukan apa saja yang boleh dilakukan akunmu. Dengan `--permission`, semuanya ditutup, lalu dibuka satu per satu.
```js
// izin.mjs
import { readFileSync, writeFileSync } from "node:fs";

console.log("baca:", process.permission.has("fs.read", import.meta.filename));
console.log("tulis:", process.permission.has("fs.write", "/tmp/x.txt"));
try {
  writeFileSync("/tmp/x.txt", "halo");
} catch (e) {
  console.log(e.code, e.permission);
}
console.log(readFileSync(import.meta.filename, "utf8").length > 0);
```
```bash
node --permission --allow-fs-read=. izin.mjs
```
```out
baca: true
tulis: false
ERR_ACCESS_DENIED FileSystemWrite
true
```
: --allow-fs-read=. :: Boleh membaca folder ini.
: --allow-fs-write=./unggahan :: Boleh menulis di satu folder.
: --allow-net :: Boleh memakai jaringan. Server wajib memakainya.
: --allow-child-process :: Boleh menjalankan program lain.
: --allow-worker :: Boleh membuat worker.
: --permission-audit :: Hanya memberi peringatan, tidak menolak. Cocok untuk mencari izin yang dibutuhkan.
> Model ini menjaga dari **kesalahan** kode yang kamu percaya. Dokumentasi Node.js menegaskan bahwa ini bukan kurungan untuk kode jahat. Untuk itu, pakai kontainer atau mesin terpisah.
! ERR_ACCESS_DENIED | Program meminta sesuatu yang belum diizinkan. | Izinnya belum ditulis di perintah. | Baca `e.permission` dan `e.resource`, lalu buka seperlunya.
?? nd-izin-perintah | isi | Izin untuk server | 25 | bash
Lengkapi perintah supaya server boleh membaca folder proyek, menulis hanya di `./data`, dan memakai jaringan.
```start
node --___ --allow-fs-read=. --allow-fs-___=./data --allow-___ server.js
```
```solve
node --permission --allow-fs-read=. --allow-fs-write=./data --allow-net server.js
```
~ --permission --allow-fs-read=. :: Model izin dinyalakan
~ --allow-fs-write=./data :: Hanya boleh menulis di data
~ --allow-net :: Jaringan dibuka
* Kata kuncinya `permission`, `write`, dan `net`.
