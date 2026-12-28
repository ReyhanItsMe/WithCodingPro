# Data dan akun

## fn-data | Repository dan skema SQLite | Satu pintu ke database: migrasi, prepared statement, peta baris. | 15 | nd-sqlite,ex-db
Untuk satu server, SQLite bawaan Node.js lebih dari cukup: satu berkas, nol proses tambahan, dan tes bisa memakai basis data di memori. Aturan besarnya tetap sama di MySQL: semua SQL tinggal di repository.
```js
import { Database } from "node:sqlite";

const db = new Database("kedai.db");
db.exec(`
  CREATE TABLE IF NOT EXISTS menu (
    id INTEGER PRIMARY KEY,
    nama TEXT NOT NULL UNIQUE,
    harga INTEGER NOT NULL CHECK (harga > 0)
  ) STRICT;
`);

export const simpanan = {
  tambah(nama, harga) {
    const info = db.prepare("INSERT INTO menu (nama, harga) VALUES (?, ?)").run(nama, harga);
    return info.lastInsertRowid;
  },
  cari(id) {
    const baris = db.prepare("SELECT id, nama, harga FROM menu WHERE id = ?").get(id);
    return baris ?? null;
  },
};
```
: CREATE TABLE IF NOT EXISTS :: Migrasi kecil yang aman dijalankan setiap server menyala. Proyek besar memakai berkas migrasi bernomor.
: prepare dan tanda tanya :: Nilai dikirim terpisah dari SQL. Inilah penangkal injeksi SQL, bukan membersihkan teks.
: STRICT :: Jenis kolom benar-benar diperiksa database. Teks yang masuk ke kolom harga ditolak di sana.
: repository :: Rute memanggil `simpanan.tambah`, tidak menulis SQL. Ganti database berarti mengubah satu berkas ini.
> Pindah ke MySQL atau PostgreSQL bukan karena SQLite jelek, melainkan saat aplikasimu berjalan di banyak mesin yang tidak bisa berbagi satu berkas.

?? fn-data-peta | tulis | Memetakan baris database | 20
Tulis `menuDariBaris(baris)`. Hasilnya `{ id, nama, harga, kategoriId }`, dengan `kategoriId` dari kolom `kategori_id`, atau `null` bila kolomnya tidak ada.
```solve
function menuDariBaris(baris) {
  return {
    id: baris.id,
    nama: baris.nama,
    harga: baris.harga,
    kategoriId: baris.kategori_id ?? null,
  };
}
```
= menuDariBaris({ id: 1, nama: "Kopi", harga: 18000, kategori_id: 4 }) ==> {"id":1,"nama":"Kopi","harga":18000,"kategoriId":4}
= menuDariBaris({ id: 2, nama: "Teh", harga: 10000 }) ==> {"id":2,"nama":"Teh","harga":10000,"kategoriId":null}
* Baris database memakai snake_case, API-mu tidak harus ikut.
?? fn-data-urut | perbaiki | Urutan yang diizinkan | 25
`urutanSql(kunci)` hanya boleh menghasilkan tiga SQL urutan dari daftar. Kunci asing apa pun jatuh ke urutan nama, tidak pernah ditempel.
```start
function urutanSql(kunci) {
  return `ORDER BY ${kunci}`;
}
```
```solve
function urutanSql(kunci) {
  const daftar = {
    termurah: "ORDER BY harga ASC, id",
    termahal: "ORDER BY harga DESC, id",
    nama: "ORDER BY nama ASC, id",
  };
  return daftar[kunci] ?? daftar.nama;
}
```
= urutanSql("termurah") ==> "ORDER BY harga ASC, id"
= urutanSql("harga; DROP TABLE menu") ==> "ORDER BY nama ASC, id" :: Masukan asing tidak ikut
* Pengguna memilih kunci, bukan menulis SQL.

## fn-transaksi | Transaksi dan idempotency | Semua berhasil atau tidak sama sekali, kiriman ganda tidak menjadi dua. | 15 | nd-sqlite,mdn-idempoten
Memesan berarti menambah pesanan **dan** mengurangi stok. Kalau yang kedua gagal, yang pertama harus dibatalkan. Transaksi memberi jaminan itu.
```js
function transaksi(kerja) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const hasil = kerja();
    db.exec("COMMIT");
    return hasil;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
```
```js
// Kunci yang sama tidak pernah membuat pesanan kedua.
await db.prepare(
  "INSERT INTO kiriman (kunci, pesanan_id) VALUES (?, ?)"
).run(kunciIdempotency, pesananId);
```
: BEGIN IMMEDIATE :: Mulai transaksi dan langsung meminta giliran menulis, supaya dua pesanan tidak merebut stok yang sama.
: ROLLBACK :: Membatalkan semuanya. Pesanan setengah jadi tidak ada di database mana pun.
: kunci idempotency :: Klien mengirim satu kunci per niat. Kiriman ulang dengan kunci sama dibalas jawaban lama, bukan pesanan baru.
: unik di tabel :: Kolom kunci diberi UNIQUE. Jaminan terakhir selalu di database, bukan di ingatan server.
> Kerja jaringan dan email jangan ditunggu di dalam transaksi. Transaksi yang terbuka lama membuat penulis lain ikut menunggu.

?? fn-transaksi-stok | tulis | Mengurangi stok dengan aman | 20
Tulis `kurangiStok(stok, jumlah)`. Kembalikan stok sesudah dikurang bila keduanya bilangan bulat, jumlah lebih dari 0, dan stok cukup. Selainnya `null`.
```solve
function kurangiStok(stok, jumlah) {
  if (!Number.isInteger(stok) || !Number.isInteger(jumlah)) return null;
  if (jumlah < 1 || stok < jumlah) return null;
  return stok - jumlah;
}
```
= kurangiStok(5, 2) ==> 3
= kurangiStok(2, 5) ==> null :: Stok tidak cukup
= kurangiStok(5, 0) ==> null
= kurangiStok(5, "2") ==> null :: Teks ditolak
* Stok minus tidak pernah menjadi jawaban yang sah.
?? fn-transaksi-kunci | perbaiki | Kunci yang dipakai sekali | 25
`simpanSekali` harus menolak nilai kedua untuk kunci yang sama dan mengembalikan nilai pertama. Perbaiki supaya kiriman ganda tidak menimpa.
```start
function simpanSekali(peta, kunci, nilai) {
  peta.set(kunci, nilai);
  return nilai;
}
```
```solve
function simpanSekali(peta, kunci, nilai) {
  if (peta.has(kunci)) return peta.get(kunci);
  peta.set(kunci, nilai);
  return nilai;
}
```
= (() => { const p = new Map(); simpanSekali(p, "k1", 7); return simpanSekali(p, "k1", 9); })() ==> 7 :: Nilai pertama dipertahankan
= (() => { const p = new Map(); simpanSekali(p, "k1", 7); return simpanSekali(p, "k2", 9); })() ==> 9
* Kiriman ulang dibalas jawaban lama.

## fn-akun | Register dan login yang aman | Sandi di-hash dengan garam, pesan galat tidak membocorkan akun. | 15 | owasp-password,owasp-auth,nd-crypto
Sandi tidak pernah disimpan. Yang disimpan adalah hasil hash dengan garam acak, sehingga database yang bocor tidak langsung memberi sandi yang bisa dipakai orang.
```js
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

function hashSandi(sandi) {
  const garam = randomBytes(16).toString("hex");
  const hash = scryptSync(sandi, garam, 64).toString("hex");
  return `scrypt:${garam}:${hash}`;
}

function cocokSandi(sandi, tersimpan) {
  const [skema, garam, hash] = tersimpan.split(":");
  if (skema !== "scrypt") return false;
  const a = Buffer.from(hash, "hex");
  const b = scryptSync(sandi, garam, a.length);
  return a.length === b.length && timingSafeEqual(a, b);
}
```
: garam per sandi :: Dua pengguna dengan sandi sama menghasilkan hash berbeda. Tabel pelangi tidak berguna.
: scrypt :: Fungsi hash yang sengaja lambat untuk manusia menebak jutaan sandi. Lambat di sini adalah fitur.
: timingSafeEqual :: Membandingkan tanpa bocor lewat waktu. Perbandingan biasa berhenti di huruf pertama yang beda.
: galat yang sama :: Akun tidak ada dan sandi salah dijawab dengan satu pesan yang sama. Kalau dibedakan, penyerang bisa memeriksa akun mana yang hidup.
> Sandi yang terlalu pendek tetap sah dicoba berkali-kali. Batasi percobaan login per alamat dan akun, dan pakai hash asli seperti di atas, bukan MD5 atau SHA polos.

?? fn-akun-kuat | tulis | Sandi yang cukup kuat | 25
Tulis `sandiKuat(sandi)`. Benar bila sandi teks yang panjangnya minimal 10, berisi huruf dan angka.
```solve
function sandiKuat(sandi) {
  return typeof sandi === "string"
    && sandi.length >= 10
    && /[a-zA-Z]/.test(sandi)
    && /\d/.test(sandi);
}
```
= sandiKuat("kopiPagi123") ==> true
= sandiKuat("kopi") ==> false :: Terlalu pendek
= sandiKuat("kopikopikopi") ==> false :: Tanpa angka
= sandiKuat(123456789012) ==> false :: Bukan teks
* Kekuatan minimal ini pagar pertama, bukan jaminan sandi yang baik.
?? fn-akun-hash | isi | Hash dan banding aman | 20
Lengkapi dua panggilan kriptografinya: turunkan hash dengan `scryptSync`, lalu bandingkan dengan `timingSafeEqual`.
```start
const b = ___(sandi, garam, a.length);
return a.length === b.length && ___(a, b);
```
```solve
const b = scryptSync(sandi, garam, a.length);
return a.length === b.length && timingSafeEqual(a, b);
```
~ scryptSync(sandi, garam, a.length) :: Hashnya diturunkan dengan scryptSync
~ timingSafeEqual(a, b) :: Perbandingannya aman waktu
* Panjangnya diperiksa dulu supaya tidak melempar galat.

## fn-sesi | Sesi dan cookie login | Cookie HttpOnly yang berumur, diganti saat login, mati saat keluar. | 13 | owasp-session,mdn-cookie
Setelah login, server perlu ingat siapa yang datang berikutnya. Jawabannya sesi di server dan satu cookie tipis di browser.
```js
function cookieSesi(id, produksi) {
  const bagian = [
    `sesi=${id}`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    "Max-Age=604800",
  ];
  if (produksi) bagian.push("Secure");
  return bagian.join("; ");
}
```
: HttpOnly :: JavaScript tidak bisa membaca cookie. Skrip jahat di halamanmu tidak bisa mencuri sesi lewat `document.cookie`.
: Secure :: Cookie hanya berjalan di HTTPS. Di pengembangan lokal tanpa HTTPS bagian ini dimatikan.
: SameSite=Lax :: Cookie tidak ikut terkirim lintas situs untuk POST. Ini pagar dasar melawan CSRF.
: ganti saat login :: Nomor sesi lama dibuang dan nomor baru diterbitkan. Sesi yang sudah tidak sah tidak dihidupkan lagi.
> Keluar harus mematikan sesi di server, bukan hanya menghapus cookie di browser. Cookie yang tersalin orang lain tetap hidup sampai masa berlakunya habis.

?? fn-sesi-cookie | tulis | Merakit cookie sesi | 25
Tulis `cookieSesi(id, produksi)`. Hasilnya persis: `sesi=<id>; HttpOnly; Path=/; SameSite=Lax; Max-Age=604800`, ditambah `; Secure` bila produksi.
```solve
function cookieSesi(id, produksi) {
  const bagian = [`sesi=${id}`, "HttpOnly", "Path=/", "SameSite=Lax", "Max-Age=604800"];
  if (produksi) bagian.push("Secure");
  return bagian.join("; ");
}
```
= cookieSesi("abc", true) ==> "sesi=abc; HttpOnly; Path=/; SameSite=Lax; Max-Age=604800; Secure"
= cookieSesi("abc", false) ==> "sesi=abc; HttpOnly; Path=/; SameSite=Lax; Max-Age=604800"
* Urutan bagiannya tidak penting bagi browser, tapi tes ini menuntut persis.
?? fn-sesi-umur | perbaiki | Sesi yang kedaluwarsa | 20
`sesiHidup` harus benar hanya bila waktu kedaluwarsa masih di masa depan. Perbaiki yang sekarang selalu menghidupkan sesi.
```start
function sesiHidup(kedaluwarsa, sekarang) {
  return kedaluwarsa !== null;
}
```
```solve
function sesiHidup(kedaluwarsa, sekarang) {
  return kedaluwarsa > sekarang;
}
```
= sesiHidup(200, 100) ==> true
= sesiHidup(50, 100) ==> false :: Sudah lewat
= sesiHidup(100, 100) ==> false :: Tepat habis berarti mati
* Sesi yang kedaluwarsa tidak dihidupkan oleh cookie yang masih ada.

## fn-izin | Otorisasi dan kepemilikan | Login membuktikan siapa kamu; izin menentukan boleh apa. Pemilik atau admin yang mengubah. | 15 | owasp-auth,owasp-authz,owasp-idor
Banyak bug fullstack lahir dari satu langkah yang hilang: data sudah diperiksa pemiliknya benar, tetapi rute tidak pernah menanyakan siapa yang meminta.
```js
function bolehUbah(pengguna, pesanan) {
  return Boolean(pengguna && (
    pengguna.peran === "admin" || pengguna.id === pesanan.pemilikId
  ));
}

app.delete("/api/pesanan/:id", wajibMasuk, async (req, res) => {
  const pesanan = await simpanan.cari(req.params.id);
  if (!pesanan || !bolehUbah(req.pengguna, pesanan)) {
    return res.status(404).json({ galat: "Pesanan tidak ada" });
  }
  await simpanan.hapus(pesanan.id);
  return res.status(204).end();
});
```
: wajibMasuk :: Gerbang pertama: belum login dijawab 401. Sesudahnya `req.pengguna` selalu ada.
: bolehUbah :: Gerbang kedua: hanya pemilik atau admin. ID di alamat bisa ditebak siapa pun, jadi pemiliknya wajib diperiksa.
: 404 untuk milik orang lain :: Mengaku "tidak ada" lebih aman daripada membenarkan pesanan itu memang ada. Pilih 403 hanya bila keberadaannya memang boleh diketahui.
: peran di server :: Nilai `peran` diambil dari data akun di server, bukan dari kiriman klien yang bisa diubah sesuka hati.
> Menyembunyikan tombol di browser bukan otorisasi. `curl` tetap bisa memanggil rute hapusmu tanpa pernah melihat halamanmu.

?? fn-izin-ubah | tulis | Pemilik atau admin | 25
Tulis `bolehUbah(pengguna, pesanan)`. Benar bila pengguna ada dan berperan `admin`, atau id pengguna sama dengan `pemilikId` pesanan.
```solve
function bolehUbah(pengguna, pesanan) {
  return Boolean(pengguna && (pengguna.peran === "admin" || pengguna.id === pesanan.pemilikId));
}
```
= bolehUbah({ id: 1, peran: "pelanggan" }, { pemilikId: 1 }) ==> true :: Pemiliknya
= bolehUbah({ id: 1, peran: "admin" }, { pemilikId: 9 }) ==> true :: Admin
= bolehUbah({ id: 2, peran: "pelanggan" }, { pemilikId: 1 }) ==> false :: Milik orang lain
= bolehUbah(null, { pemilikId: 1 }) ==> false :: Belum login
* Peran admin mengalahkan kepemilikan.
?? fn-izin-status | perbaiki | 401 untuk yang belum masuk | 20
`statusAkses` menjawab 401 bila belum login, 404 bila datanya tidak ada, selainnya 200. Perbaiki yang sekarang tertukar antara 401 dan 403.
```start
function statusAkses(pengguna, ada) {
  if (!pengguna) return 403;
  if (!ada) return 404;
  return 200;
}
```
```solve
function statusAkses(pengguna, ada) {
  if (!pengguna) return 401;
  if (!ada) return 404;
  return 200;
}
```
= statusAkses(null, true) ==> 401
= statusAkses({ id: 1 }, false) ==> 404
= statusAkses({ id: 1 }, true) ==> 200
* 401 itu belum masuk, 403 itu sudah masuk tetapi tidak boleh.
