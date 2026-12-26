# Kinerja
## be-ukur | Mengukur sebelum mempercepat | Persentil, batang waktu, dan sumber lambat. | 7 | sre-pantau,pg-explain
Tebakan soal penyebab lambat sering salah. Ukur dulu, perbaiki yang paling besar, lalu ukur lagi.
### Rata-rata menipu
```node
const waktu = [40, 42, 45, 41, 43, 44, 40, 42, 41, 2000];
const rata = waktu.reduce((a, b) => a + b) / waktu.length;
const urut = waktu.toSorted((a, b) => a - b);
const persentil = (p) => urut[Math.ceil((p / 100) * urut.length) - 1];
console.log("rata-rata:", rata);
console.log("p50:", persentil(50), "p90:", persentil(90), "p99:", persentil(99));
```
: p50 :: Separuh permintaan lebih cepat dari ini. Inilah pengalaman yang biasa.
: p95 :: 5% permintaan lebih lambat dari ini.
: p99 :: Pengalaman satu dari seratus permintaan.
Satu halaman bisa memanggil 20 API, jadi banyak pengunjung akan mengalami p99 setidaknya sekali.
### Di mana waktunya habis?
Biasanya bukan di kodemu, melainkan saat **menunggu**: database, API orang lain, atau disk.
1. Catat lama setiap permintaan.
2. Cari rute yang paling lambat dan paling sering dipakai.
3. Catat lama setiap query di rute itu.
4. Jalankan `EXPLAIN ANALYZE` pada query yang paling lama.
### Kerjakan bersamaan kalau tidak saling bergantung
```node
const ambil = (ms) => new Promise((r) => setTimeout(r, ms));
let mulai = Date.now();
await ambil(60); await ambil(60); await ambil(60);
console.log("bergantian lebih dari 150 ms:", Date.now() - mulai > 150);
mulai = Date.now();
await Promise.all([ambil(60), ambil(60), ambil(60)]);
console.log("bersamaan kurang dari 150 ms:", Date.now() - mulai < 150);
```
### Urutan yang biasanya paling berhasil
1. Hilangkan pekerjaan yang tidak perlu, misalnya N+1 dan kolom yang tidak dipakai.
2. Tambahkan indeks.
3. Pindahkan pekerjaan lama ke belakang layar.
4. Pasang cache.
5. Tambah server.
?? be-ukur-persentil | tulis | Menghitung persentil | 40
Tulis `persentil(data, p)`: urutkan dari kecil, lalu ambil nilai ke `Math.ceil(p / 100 * jumlah)`, dihitung mulai dari 1. Jangan mengubah `data`.
```solve
function persentil(data, p) {
  const urut = [...data].sort((a, b) => a - b);
  return urut[Math.ceil((p / 100) * urut.length) - 1];
}
```
= persentil([30, 10, 20, 100], 50) ==> 20
= persentil([30, 10, 20, 100], 95) ==> 100
= (() => { const d = [3, 1, 2]; persentil(d, 50); return d; })() ==> [3,1,2] :: Data asli tetap
* Tanpa pembanding `(a, b) => a - b`, angka diurutkan sebagai teks.
## be-cache | Cache | Menyimpan hasil yang mahal. | 8 | az-cache,redis
Kalau daftar menu dibaca 1000 kali per menit dan berubah sekali sehari, tidak perlu bertanya ke database setiap kali.
### Cache-aside
1. Cari di cache.
2. Kalau ada, pakai.
3. Kalau tidak, ambil dari database, simpan di cache, lalu pakai.
```node
let query = 0;
const db = async () => { query++; return ["Kopi", "Teh"]; };

const cache = new Map();
async function ambil(kunci, umurMs, muat, sekarang) {
  const ada = cache.get(kunci);
  if (ada && ada.habis > sekarang) return ada.nilai;
  const nilai = await muat();
  cache.set(kunci, { nilai, habis: sekarang + umurMs });
  return nilai;
}
await ambil("menu", 60_000, db, 0);
await ambil("menu", 60_000, db, 1000);
console.log("query:", query);
await ambil("menu", 60_000, db, 61_000);
console.log("setelah kedaluwarsa:", query);
```
### Bagian yang sulit: data basi
: TTL :: Umur simpan. Paling mudah. Datanya boleh terlambat selama itu.
: Hapus saat berubah :: Setelah database diubah, hapus kuncinya. Lebih segar, tetapi mudah ada yang terlewat.
Pakai keduanya: hapus saat berubah, dan pasang TTL sebagai jaring pengaman.
```banding js
await cache.hapus("menu");
await db.ubahMenu(data);
---
await db.ubahMenu(data);
await cache.hapus("menu");
---
Kalau dihapus lebih dulu, permintaan lain bisa menyimpan data lama lagi sebelum database berubah.
```
### Serbuan saat cache habis
Satu kunci populer kedaluwarsa, lalu 500 permintaan menyerbu database bersamaan. Gabungkan permintaan yang sama:
```node
const berjalan = new Map();
function sekali(kunci, muat) {
  if (!berjalan.has(kunci)) berjalan.set(kunci, muat().finally(() => berjalan.delete(kunci)));
  return berjalan.get(kunci);
}
let n = 0;
const lambat = async () => { n++; await new Promise((r) => setTimeout(r, 20)); return "ok"; };
await Promise.all(Array.from({ length: 500 }, () => sekali("menu", lambat)));
console.log("panggilan:", n);
```
### Kunci harus lengkap
Kalau jawabannya tergantung pengguna atau bahasa, keduanya harus ada di kunci: `profil:3:id`. Kunci yang kurang lengkap bisa menampilkan data Sabrina kepada Raihan.
> Jangan menyimpan stok atau saldo di cache untuk mengambil keputusan. Baca langsung dari database.
?? be-cache-hapus | perbaiki | Harga lama masih tampil | 35
Setelah harga diubah, `baca` tetap memberi harga lama. Perbaiki `ubah` supaya cache-nya dihapus setelah database berubah.
```start
const db = new Map([[1, 18000]]);
const cache = new Map();

function baca(id) {
  if (!cache.has(id)) cache.set(id, db.get(id));
  return cache.get(id);
}
function ubah(id, harga) {
  db.set(id, harga);
}
```
```solve
const db = new Map([[1, 18000]]);
const cache = new Map();

function baca(id) {
  if (!cache.has(id)) cache.set(id, db.get(id));
  return cache.get(id);
}
function ubah(id, harga) {
  db.set(id, harga);
  cache.delete(id);
}
```
= (() => { const a = baca(1); ubah(1, 20000); return [a, baca(1)]; })() ==> [18000,20000]
* Cukup satu baris setelah `db.set`.
## be-cache-http | Cache di browser dan CDN | Cache-Control dan ETag. | 7 | mdn-cache,mdn-syarat
Permintaan tercepat adalah yang tidak pernah sampai ke servermu. Header `Cache-Control` memberi tahu browser dan CDN apa yang boleh disimpan.
: public, max-age=3600 :: Siapa pun boleh menyimpan selama satu jam.
: private :: Hanya browser pengguna, bukan CDN.
: no-cache :: Boleh disimpan, tetapi tanyakan dulu sebelum dipakai.
: no-store :: Jangan disimpan sama sekali. Untuk data sangat pribadi.
: immutable :: Isinya tidak akan pernah berubah.
### Menurut jenis isinya
```text
/aset/app.3f9c1b.js   Cache-Control: public, max-age=31536000, immutable
/                     Cache-Control: no-cache
/api/menu             Cache-Control: public, max-age=60, stale-while-revalidate=300
/api/saya             Cache-Control: private, no-store
```
Nama file aset memuat sidik isinya. Kalau isinya berubah, namanya ikut berubah, jadi aman disimpan setahun.
`stale-while-revalidate` mengizinkan jawaban lama dipakai sebentar, sambil mengambil yang baru di belakang layar.
### ETag: masih sama?
```node
import { createHash } from "node:crypto";

function balas(isi, headers) {
  const etag = `"${createHash("sha256").update(isi).digest("base64url").slice(0, 16)}"`;
  if (headers["if-none-match"] === etag) return { status: 304, etag };
  return { status: 200, etag, isi };
}
const pertama = balas('["Kopi"]', {});
console.log(pertama.status);
console.log(balas('["Kopi"]', { "if-none-match": pertama.etag }).status);
console.log(balas('["Kopi","Teh"]', { "if-none-match": pertama.etag }).status);
```
`304` tidak membawa isi, jadi hemat kuota. Banyak framework sudah memasangnya.
ETag juga berguna saat mengubah data. Klien mengirim `If-Match`, dan server membalas `412` kalau datanya sudah diubah orang lain.
> `Vary: Accept-Encoding, Origin` memberi tahu cache bahwa jawabannya bergantung pada header itu. Tanpa `Vary`, orang bisa mendapat jawaban yang bukan untuknya.
?? be-cache-http-pilih | tulis | Header yang tepat | 35
Tulis `cacheControl(path)`: path berawalan `/aset/` menghasilkan `"public, max-age=31536000, immutable"`, path berawalan `/api/saya` menghasilkan `"private, no-store"`, selain itu `"no-cache"`.
```solve
function cacheControl(path) {
  if (path.startsWith("/aset/")) return "public, max-age=31536000, immutable";
  if (path.startsWith("/api/saya")) return "private, no-store";
  return "no-cache";
}
```
= cacheControl("/aset/app.3f9c.js") ==> "public, max-age=31536000, immutable"
= cacheControl("/api/saya/pesanan") ==> "private, no-store" :: Data pribadi tidak disimpan
= cacheControl("/") ==> "no-cache"
* `startsWith` cukup untuk ketiganya.
## be-redis | Redis | Penyimpanan cepat di memori yang dipakai bersama. | 7 | redis
**Redis** menyimpan data di memori, sehingga jawabannya biasanya di bawah satu milidetik. Semua salinan servermu bisa memakainya bersama. **Valkey** adalah turunannya yang perintahnya sama.
```bash
SET menu:1 "Kopi" EX 60
GET menu:1
INCR kunjungan:2026-12-23
EXPIRE kunjungan:2026-12-23 172800
DEL menu:1
```
: SET … EX 60 :: Menyimpan selama 60 detik.
: INCR :: Menambah satu tanpa bentrok, walaupun dipanggil bersamaan.
: EXPIRE :: Memasang umur pada kunci yang sudah ada.
### Bentuk data
: Hash :: Objek dengan beberapa kolom, misalnya sesi.
: List :: Antrean sederhana.
: Set :: Kumpulan tanpa ganda, misalnya siapa saja yang menyukai.
: Sorted set :: Kumpulan berurut menurut nilai, cocok untuk papan peringkat.
: Stream :: Catatan kejadian yang bisa dibaca beberapa kelompok pekerja.
```bash
ZINCRBY peringkat 50 sabrina
ZINCRBY peringkat 80 raihan
ZREVRANGE peringkat 0 9 WITHSCORES
```
### Dari JavaScript
```js
import { createClient } from "redis";

const redis = await createClient({ url: process.env.REDIS_URL }).connect();
await redis.set("menu:1", JSON.stringify(menu), { EX: 60 });
const teks = await redis.get("menu:1");
const data = teks && JSON.parse(teks);
```
### Kalau Redis mati?
Untuk cache, tangkap galatnya lalu ambil dari database. Jangan sampai seluruh aplikasi ikut mati. Pastikan juga database sanggup menerima beban tanpa cache.
> Isi memori bisa penuh. Atur `maxmemory` dan `maxmemory-policy`, misalnya `allkeys-lru` untuk cache. Jangan pakai pengaturan itu kalau Redis yang sama menyimpan antrean, karena pekerjaan bisa ikut terhapus.
?? be-redis-aman | perbaiki | Cache mati, aplikasi ikut mati | 40
Kalau `cache.get` gagal, `baca` ikut gagal. Perbaiki supaya kegagalan cache dianggap sebagai data yang tidak ada, lalu datanya diambil dengan `muat()`.
```start
async function baca(cache, kunci, muat) {
  const ada = await cache.get(kunci);
  return ada ?? muat();
}
```
```solve
async function baca(cache, kunci, muat) {
  const ada = await cache.get(kunci).catch(() => null);
  return ada ?? muat();
}
```
= baca({ get: async () => "dari cache" }, "a", async () => "dari db") ==> "dari cache"
= baca({ get: async () => { throw new Error("mati"); } }, "a", async () => "dari db") ==> "dari db" :: Tetap menjawab saat cache mati
* `.catch(() => null)` mengubah galat menjadi nilai kosong.
## be-kolam | Kumpulan koneksi | Berbagi sambungan database. | 6 | pg-koneksi
Membuka sambungan ke database memakan waktu dan memori. **Connection pool** membuka beberapa di awal, lalu meminjamkannya bergantian.
```node
function buatKolam(jumlah) {
  let bebas = jumlah;
  const antre = [];
  return {
    async pinjam() { if (bebas > 0) bebas--; else await new Promise((r) => antre.push(r)); },
    lepas() { const berikut = antre.shift(); if (berikut) berikut(); else bebas++; },
  };
}
const kolam = buatKolam(2);
let sedang = 0, puncak = 0;
async function query() {
  await kolam.pinjam();
  puncak = Math.max(puncak, ++sedang);
  await new Promise((r) => setTimeout(r, 5));
  sedang--;
  kolam.lepas();
}
await Promise.all(Array.from({ length: 10 }, query));
console.log("paling banyak bersamaan:", puncak);
```
### Berapa ukurannya?
Lebih banyak **tidak** selalu lebih cepat. Database hanya punya beberapa inti prosesor, dan sambungan berlebih saling berebut. Mulai dari 10 untuk setiap server, lalu ukur.
Hitung totalnya: 4 server × 20 sambungan = 80. PostgreSQL secara bawaan menerima 100, termasuk untuk migrasi dan alat pemantau.
### Fungsi serverless
Setiap fungsi bisa membuka sambungan sendiri, sehingga ratusan fungsi menghabiskan jatah database. Pasang perantara seperti **PgBouncer**, atau pakai pooler dari penyedia databasemu.
### Pasang batas waktu
```js
import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  connectionTimeoutMillis: 3000,
  statement_timeout: 5000,
});
```
Lebih baik satu permintaan gagal cepat daripada semuanya ikut mengantre.
! timeout exceeded when trying to connect | Semua sambungan sedang dipinjam. | Ada query lambat, atau koneksi yang lupa dilepas. | Periksa `release()` di `finally`, lalu cari query yang lama.
! FATAL: sorry, too many clients already | Database menolak sambungan baru. | Jumlah server dikali ukuran pool melebihi batasnya. | Kecilkan pool, atau pasang PgBouncer.
?? be-kolam-hitung | tulis | Ukuran pool yang muat | 30
Tulis `ukuranPool(batasDb, cadangan, server)`: sambungan yang tersisa setelah dikurangi cadangan, dibagi rata ke setiap server, dibulatkan ke bawah, dan paling kecil 1.
```solve
function ukuranPool(batasDb, cadangan, server) {
  return Math.max(1, Math.floor((batasDb - cadangan) / server));
}
```
= ukuranPool(100, 10, 4) ==> 22
= ukuranPool(20, 10, 50) ==> 1 :: Paling kecil 1
* `Math.floor` untuk pembulatan, `Math.max` untuk batas bawah.
