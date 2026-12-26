# Login dan hak akses
## be-sandi | Menyimpan kata sandi | Hash lambat dengan garam. | 7 | owasp-sandi,node-crypto
Database bisa bocor. Kalau sandinya disimpan apa adanya, semua akun terbuka, termasuk akun lain milik orang yang memakai sandi yang sama.
Simpan **hash**, yaitu hasil perhitungan satu arah. Saat login, sandi yang diketik dihitung lagi lalu dibandingkan.
```node
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

function buatHash(sandi) {
  const garam = randomBytes(16);
  return `${garam.toString("base64")}.${scryptSync(sandi, garam, 32).toString("base64")}`;
}
function cocok(sandi, tersimpan) {
  const [garam, hash] = tersimpan.split(".").map((x) => Buffer.from(x, "base64"));
  return timingSafeEqual(hash, scryptSync(sandi, garam, 32));
}
const a = buatHash("kopi-susu-gula");
const b = buatHash("kopi-susu-gula");
console.log("sama?", a === b);
console.log(cocok("kopi-susu-gula", a), cocok("salah", a));
```
: Garam :: Nilai acak untuk setiap sandi. Dua orang dengan sandi sama mendapat hash berbeda.
: scrypt :: Sengaja lambat dan memakan memori, supaya menebak jutaan sandi menjadi mahal.
: timingSafeEqual :: Membandingkan dengan waktu yang tetap, sehingga lamanya tidak membocorkan apa pun.
Contoh ini memakai versi `Sync` supaya ringkas. Di server, pakai versi async agar permintaan lain tidak ikut menunggu.
```banding text
sha256(sandi)
---
argon2id, scrypt, atau bcrypt
---
SHA-256 dibuat untuk cepat. Kartu grafis bisa mencoba miliaran tebakan per detik.
```
OWASP menyarankan **Argon2id** sebagai pilihan pertama, lalu scrypt.
### Aturan sandi yang masuk akal
- Minimal 8 huruf kalau ada verifikasi dua langkah, 15 kalau tidak ada.
- Izinkan sandi panjang, spasi, dan semua karakter.
- Tolak sandi yang pernah bocor, tanpa memaksa simbol atau penggantian berkala.
### Pesan gagal yang sama
Balas *“Email atau sandi salah”* untuk keduanya. Pesan *“Email tidak terdaftar”* memberi tahu siapa saja yang punya akun.
?? be-sandi-cocok | isi | Memeriksa sandi | 35
Lengkapi `cocok` supaya menghitung hash dengan garam yang sama, lalu membandingkannya dengan aman.
```start
import { scryptSync, timingSafeEqual } from "node:crypto";

const TERSIMPAN = scryptSync("kopi", "g1", 32);

function cocok(sandi, garam, hash) {
  const hitung = ___(sandi, ___, 32);
  return ___(hash, hitung);
}
```
```solve
import { scryptSync, timingSafeEqual } from "node:crypto";

const TERSIMPAN = scryptSync("kopi", "g1", 32);

function cocok(sandi, garam, hash) {
  const hitung = scryptSync(sandi, garam, 32);
  return timingSafeEqual(hash, hitung);
}
```
= cocok("kopi", "g1", TERSIMPAN) ==> true :: Sandi benar diterima
= cocok("teh", "g1", TERSIMPAN) ==> false :: Sandi salah ditolak
* Kedua fungsinya sudah diimpor di baris pertama.
## be-sesi | Sesi | Cookie berisi nomor acak. | 7 | owasp-sesi,mdn-cookie
Setelah login, browser harus membawa bukti di setiap permintaan. Dengan **sesi**, buktinya adalah nomor acak yang datanya disimpan di server.
1. Sandi benar, server membuat nomor acak dan menyimpannya bersama id pengguna.
2. Nomor itu dikirim sebagai cookie.
3. Browser mengirimnya kembali dengan sendirinya.
4. Server mencari nomor itu untuk mengetahui siapa penggunanya.
```node
import { createHash, randomBytes } from "node:crypto";

const sesi = new Map();
const sidik = (token) => createHash("sha256").update(token).digest("hex");

function mulai(penggunaId, sekarang = Date.now()) {
  const token = randomBytes(32).toString("base64url");
  sesi.set(sidik(token), { penggunaId, habis: sekarang + 7 * 86_400_000 });
  return token;
}
function siapa(token, sekarang = Date.now()) {
  const s = sesi.get(sidik(token));
  return s && s.habis > sekarang ? s.penggunaId : null;
}
const token = mulai(3);
console.log(token.length, siapa(token), siapa("ngarang"));
console.log("minggu depan:", siapa(token, Date.now() + 8 * 86_400_000));
```
Yang disimpan hanya **sidiknya**. Kalau tabel sesi bocor, isinya tidak bisa dipakai untuk masuk.
### Cookie yang aman
```text
Set-Cookie: __Host-sesi=8fK…; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=604800
```
: HttpOnly :: JavaScript tidak bisa membacanya, jadi sulit dicuri lewat skrip jahat.
: Secure :: Hanya dikirim lewat HTTPS.
: SameSite=Lax :: Tidak ikut dikirim pada `POST` dari situs lain.
: __Host- :: Awalan yang membuat browser menolak cookie dari subdomain lain.
### Hal yang sering terlupa
- Buat nomor **baru** setelah login, supaya nomor yang ditanam penyerang sebelumnya tidak berlaku.
- Tombol keluar menghapus sesi di server, tidak hanya cookie-nya.
- Mengganti sandi mengakhiri semua sesi lain.
?? be-sesi-kedaluwarsa | perbaiki | Sesi yang tidak pernah habis | 30
Sesi lama masih diterima. Perbaiki `siapa` supaya sesi yang `habis`-nya sudah lewat, atau tidak ada, menghasilkan `null`.
```start
const sesi = new Map([["a", { penggunaId: 1, habis: 1000 }]]);

function siapa(nomor, sekarang) {
  return sesi.get(nomor).penggunaId;
}
```
```solve
const sesi = new Map([["a", { penggunaId: 1, habis: 1000 }]]);

function siapa(nomor, sekarang) {
  const s = sesi.get(nomor);
  return s && s.habis > sekarang ? s.penggunaId : null;
}
```
= [siapa("a", 500), siapa("a", 2000), siapa("x", 500)] ==> [1,null,null]
* `Map.get` menghasilkan `undefined` kalau kuncinya tidak ada.
## be-token | Token dan JWT | Bukti yang ditandatangani. | 8 | rfc-jwt,rfc-jwt-aman
**JWT** berisi data yang ditandatangani server. Siapa pun bisa membacanya, tetapi tidak bisa mengubahnya tanpa merusak tanda tangannya.
```node
import { createHmac, timingSafeEqual } from "node:crypto";

const RAHASIA = "contoh-saja-jangan-dipakai";
const kode = (x) => Buffer.from(JSON.stringify(x)).toString("base64url");
const tanda = (teks) => createHmac("sha256", RAHASIA).update(teks).digest();

function buat(isi) {
  const badan = `${kode({ alg: "HS256", typ: "JWT" })}.${kode(isi)}`;
  return `${badan}.${tanda(badan).toString("base64url")}`;
}
function baca(token, sekarang) {
  const [h, p, t] = token.split(".");
  const asli = Buffer.from(t ?? "", "base64url"), harus = tanda(`${h}.${p}`);
  if (asli.length !== harus.length || !timingSafeEqual(asli, harus)) return null;
  const isi = JSON.parse(Buffer.from(p, "base64url").toString());
  return isi.exp > sekarang ? isi : null;
}
const token = buat({ sub: "3", peran: "kasir", exp: 2000 });
console.log(baca(token, 1000));

const [h, , t] = token.split(".");
console.log("diubah:", baca(`${h}.${kode({ sub: "3", peran: "admin", exp: 2000 })}.${t}`, 1000));
console.log("lewat waktu:", baca(token, 3000));
```
: sub :: Siapa pemiliknya.
: exp :: Kapan berakhir, dalam **detik** sejak 1970.
: iss dan aud :: Siapa pembuatnya dan untuk siapa. Periksa keduanya.
Kode di atas menunjukkan cara kerjanya. Untuk aplikasi sungguhan, pakai pustaka seperti `jose`, dan tentukan algoritma yang diterima.
> Isi JWT tidak dirahasiakan. Jangan memasukkan sandi atau data pribadi.
### Sesi atau JWT?
: Sesi :: Mudah dicabut kapan saja. Butuh satu pencarian setiap permintaan.
: JWT :: Bisa diperiksa tanpa database, cocok antarlayanan. Sulit dicabut sebelum `exp`.
Untuk situs biasa, sesi dengan cookie lebih sederhana dan lebih aman. Kalau memakai JWT, buat umurnya pendek, misalnya 15 menit, lalu perpanjang dengan **refresh token** yang disimpan dan bisa dicabut di server.
### Kunci API
Untuk program milik pelanggan, beri kunci acak yang panjang. Tampilkan sekali, simpan sidiknya, dan beri awalan seperti `kedai_live_` supaya mudah dikenali kalau bocor.
?? be-token-berlaku | tulis | Memeriksa isi token | 35
Tanda tangannya sudah diperiksa. Tulis `berlaku(isi, sekarangMs)`: benar kalau `isi.aud` adalah `"kedai"` dan `isi.exp` (detik) belum lewat dari `sekarangMs` (milidetik).
```solve
function berlaku(isi, sekarangMs) {
  return isi.aud === "kedai" && isi.exp * 1000 > sekarangMs;
}
```
= berlaku({ aud: "kedai", exp: 2000 }, 1_999_000) ==> true
= berlaku({ aud: "kedai", exp: 2000 }, 2_001_000) ==> false :: Sudah lewat
= berlaku({ aud: "toko", exp: 2000 }, 1_000) ==> false :: Token untuk layanan lain
* Kalikan `exp` dengan 1000 supaya satuannya sama.
## be-oauth | Masuk dengan akun lain | OAuth 2.0 dan OpenID Connect. | 8 | rfc-oauth,oidc
Tombol *Masuk dengan Google* memakai dua standar. **OAuth 2.0** memberi izin mengakses sesuatu. **OpenID Connect** menambahkan keterangan siapa orangnya.
### Alurnya
1. Aplikasimu mengarahkan browser ke halaman Google.
2. Pengguna masuk dan menyetujui di sana. Aplikasimu tidak pernah melihat sandinya.
3. Google mengembalikan browser ke alamatmu bersama **kode** sekali pakai.
4. Servermu menukar kode itu dengan token, langsung ke Google.
5. Kamu membaca `sub` dari *ID token*, lalu membuat sesi seperti biasa.
```text
https://accounts.google.com/o/oauth2/v2/auth
  ?response_type=code
  &client_id=…
  &redirect_uri=https://kedai.id/masuk/google
  &scope=openid email
  &state=…
  &code_challenge=…
  &code_challenge_method=S256
```
: state :: Nilai acak untuk memastikan jawabannya berasal dari permintaanmu.
: PKCE :: Bukti bahwa yang menukar kode adalah yang memintanya. Sekarang dianjurkan untuk semua aplikasi.
: redirect_uri :: Harus sama persis dengan yang didaftarkan.
```node
import { createHash, randomBytes } from "node:crypto";

const verifier = randomBytes(32).toString("base64url");
const challenge = createHash("sha256").update(verifier).digest("base64url");
console.log(verifier.length, challenge.length, /^[\w-]+$/.test(challenge));
```
`challenge` dikirim di awal. `verifier` disimpan, lalu dikirim saat menukar kode.
### Kenali pengguna lewat sub
```banding js
const pengguna = await cariLewatEmail(token.email);
---
const pengguna = await cariAkun({ penyedia: token.iss, sub: token.sub });
---
Email bisa berganti pemilik. `sub` tetap untuk satu akun di satu penyedia.
```
Menyambungkan ke akun lama lewat email hanya aman kalau penyedianya menyatakan `email_verified`, dan pemilik akun lama mengonfirmasi.
> Pakai pustaka yang sudah teruji atau layanan identitas. Banyak langkah kecil di sini, dan melewatkan satu saja bisa membuka semua akun.
! redirect_uri_mismatch | Alamat kembali tidak terdaftar. | Berbeda satu huruf, garis miring, atau http dan https. | Samakan persis dengan yang ada di konsol penyedia.
?? be-oauth-state | tulis | Menerima jawaban | 35
Tulis `terima(query, tersimpan)`. Kalau `query.state` kosong atau berbeda dari `tersimpan.state`, lempar galat `"state tidak cocok"`. Kalau cocok, kembalikan `query.code`.
```solve
function terima(query, tersimpan) {
  if (!query.state || query.state !== tersimpan.state) throw new Error("state tidak cocok");
  return query.code;
}
```
= terima({ state: "a", code: "K" }, { state: "a" }) ==> "K"
= (() => { try { return terima({ state: "b", code: "K" }, { state: "a" }); } catch (e) { return e.message; } })() ==> "state tidak cocok"
= (() => { try { return terima({ code: "K" }, {}); } catch (e) { return e.message; } })() ==> "state tidak cocok" :: State kosong juga ditolak
* `undefined === undefined` itu benar, jadi periksa dulu apakah `state` ada.
## be-izin | Siapa boleh apa | Peran, kepemilikan, dan menolak secara bawaan. | 8 | owasp-izin,owasp-api
**Autentikasi** menjawab *siapa kamu*. **Otorisasi** menjawab *kamu boleh apa*. Lupa yang kedua adalah celah nomor satu di daftar keamanan API milik OWASP.
### Celah yang paling umum
```banding js
// GET /pesanan/7: siapa pun yang login bisa melihat pesanan siapa pun
return db.query("SELECT * FROM pesanan WHERE id = $1", [id]);
---
return db.query("SELECT * FROM pesanan WHERE id = $1 AND pelanggan_id = $2", [id, req.pengguna.id]);
---
Tinggal mengganti angka di alamat, data orang lain terbuka. Masukkan kepemilikan ke dalam query.
```
### Peran
```node
const IZIN = {
  pelanggan: ["pesanan:lihat-sendiri", "pesanan:buat"],
  kasir: ["pesanan:lihat-semua", "pesanan:bayar"],
  admin: ["pesanan:lihat-semua", "pesanan:bayar", "menu:ubah"],
};
const boleh = (pengguna, izin) => IZIN[pengguna?.peran]?.includes(izin) ?? false;

function lihatPesanan(pengguna, pesanan) {
  if (boleh(pengguna, "pesanan:lihat-semua")) return true;
  return boleh(pengguna, "pesanan:lihat-sendiri") && pesanan.pelangganId === pengguna.id;
}
const pesanan = { id: 7, pelangganId: 3 };
console.log(lihatPesanan({ id: 3, peran: "pelanggan" }, pesanan));
console.log(lihatPesanan({ id: 4, peran: "pelanggan" }, pesanan));
console.log(lihatPesanan({ id: 9, peran: "kasir" }, pesanan));
console.log(lihatPesanan(undefined, pesanan));
```
: RBAC :: Izin ditentukan oleh peran.
: ABAC :: Izin ditentukan oleh keadaan, misalnya pemilik, cabang, atau jam kerja.
Kebanyakan aplikasi memakai gabungan: peran ditambah kepemilikan.
### Prinsipnya
- **Tolak secara bawaan.** Yang tidak disebut berarti tidak boleh.
- Periksa di server, untuk setiap permintaan. Menyembunyikan tombol bukan pengamanan.
- Letakkan aturan di satu tempat, jangan tersebar di banyak `if`.
- Tulis tes untuk yang **tidak** boleh, tidak hanya yang boleh.
### Aplikasi untuk banyak toko
Kalau satu database dipakai banyak toko, hampir setiap tabel punya `toko_id` dan setiap query harus menyaringnya. PostgreSQL bisa menjaganya dengan **Row Level Security**, sebagai lapis kedua.
?? be-izin-hapus | tulis | Menghapus komentar | 40
Tulis `bolehHapus(pengguna, komentar)`. Boleh kalau perannya `"admin"`, atau dia pemilik komentar (`komentar.penulisId`). Pengunjung tanpa akun (`undefined`) tidak boleh.
```solve
function bolehHapus(pengguna, komentar) {
  if (!pengguna) return false;
  return pengguna.peran === "admin" || pengguna.id === komentar.penulisId;
}
```
= [bolehHapus({ id: 1, peran: "admin" }, { penulisId: 5 }), bolehHapus({ id: 5, peran: "anggota" }, { penulisId: 5 })] ==> [true,true]
= [bolehHapus({ id: 2, peran: "anggota" }, { penulisId: 5 }), bolehHapus(undefined, { penulisId: 5 })] ==> [false,false] :: Orang lain dan pengunjung ditolak
* Tangani pengunjung tanpa akun lebih dulu.
## be-pulih | Lupa sandi dan verifikasi email | Tautan sekali pakai. | 7 | owasp-lupa,owasp-login
Tautan ganti sandi sama kuatnya dengan sandi itu sendiri. Siapa pun yang memegangnya bisa masuk.
### Alurnya
1. Pengguna mengisi email. Jawabannya selalu sama: *“Kalau akunnya ada, kami sudah mengirim email.”*
2. Server membuat token acak dan menyimpan **sidiknya** dengan batas waktu, misalnya 30 menit.
3. Email berisi `https://kedai.id/sandi-baru?token=…`.
4. Token diperiksa, sandi diganti, token dihapus, dan semua sesi diakhiri.
```node
import { createHash, randomBytes } from "node:crypto";

const daftar = new Map();
const sidik = (t) => createHash("sha256").update(t).digest("hex");

function minta(penggunaId, sekarang) {
  const token = randomBytes(32).toString("base64url");
  daftar.set(sidik(token), { penggunaId, habis: sekarang + 30 * 60_000 });
  return token;
}
function pakai(token, sekarang) {
  const kunci = sidik(token), data = daftar.get(kunci);
  daftar.delete(kunci);
  return data && data.habis > sekarang ? data.penggunaId : null;
}
const token = minta(3, 0);
console.log("pertama:", pakai(token, 1000));
console.log("kedua:", pakai(token, 1000));
```
Di database, hapus dan ambil dalam satu perintah supaya dua permintaan bersamaan tidak sama-sama berhasil:
```sql
DELETE FROM token_sandi WHERE sidik = $1 AND habis > now() RETURNING pengguna_id;
```
### Jaga juga
- Batasi jumlah permintaan per email dan per alamat IP.
- Jangan membentuk tautan dari header `Host`, karena bisa dipalsukan. Pakai alamat dari pengaturan.
- Beri tahu lewat email setiap kali sandi berubah.
### Verifikasi dua langkah
Kode **TOTP** dari aplikasi autentikator jauh lebih aman daripada SMS. **Passkey** lebih baik lagi, karena tidak bisa diketik di situs palsu.
?? be-pulih-sama | perbaiki | Jawaban yang membocorkan akun | 30
Jawaban ini memberi tahu apakah sebuah email terdaftar. Perbaiki supaya jawabannya selalu `{ status: 200, pesan: "Periksa emailmu" }`, tetapi email hanya dikirim kalau akunnya ada.
```start
const akun = ["sabrina@contoh.id"];
const terkirim = [];

function lupaSandi(email) {
  if (!akun.includes(email)) return { status: 404, pesan: "Email tidak terdaftar" };
  terkirim.push(email);
  return { status: 200, pesan: "Periksa emailmu" };
}
```
```solve
const akun = ["sabrina@contoh.id"];
const terkirim = [];

function lupaSandi(email) {
  if (akun.includes(email)) terkirim.push(email);
  return { status: 200, pesan: "Periksa emailmu" };
}
```
= [lupaSandi("sabrina@contoh.id"), lupaSandi("x@contoh.id")] ==> [{"status":200,"pesan":"Periksa emailmu"},{"status":200,"pesan":"Periksa emailmu"}]
= (() => { terkirim.length = 0; lupaSandi("sabrina@contoh.id"); lupaSandi("x@contoh.id"); return terkirim; })() ==> ["sabrina@contoh.id"] :: Hanya akun yang ada menerima email
* Balik syaratnya, lalu sisakan satu `return`.
