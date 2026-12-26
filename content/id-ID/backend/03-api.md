# Merancang API
## be-rest | Alamat yang mudah ditebak | Sumber daya, kata benda, dan method. | 7 | az-api,mdn-metode
API yang baik bisa ditebak. Kalau `GET /menu` memberi daftar menu, orang akan menduga `GET /menu/7` memberi satu menu.
### Kata benda di alamat, kata kerja di method
```banding text
POST /buatPesanan
GET  /ambilPesanan?id=7
POST /hapusPesanan/7
---
POST   /pesanan
GET    /pesanan/7
DELETE /pesanan/7
---
Method sudah menyebutkan tindakannya, jadi alamatnya cukup menyebutkan bendanya.
```
### Hubungan antardata
: GET /pesanan/7/barang :: Barang di dalam pesanan 7.
: POST /pesanan/7/barang :: Menambah barang ke pesanan 7.
: GET /pelanggan/3/pesanan :: Pesanan milik pelanggan 3.
Cukup satu tingkat. `/pelanggan/3/pesanan/7/barang/2` sulit dipakai, padahal `/barang/2` sudah menunjuk satu benda.
### Tindakan yang bukan data
Membatalkan pesanan bukan sekadar mengubah satu kolom: stok kembali dan uang dikembalikan. Alamat seperti ini wajar:
```text
POST /pesanan/7/pembatalan
```
### Bentuk yang konsisten
- Pilih satu gaya nama, misalnya `camelCase`, dan pakai di semua tempat.
- Tanggal memakai ISO 8601 dalam UTC: `2026-12-23T07:00:00Z`.
- Uang berupa bilangan bulat, ditemani mata uangnya kalau lebih dari satu.
- Daftar dibungkus objek supaya bisa ditambah keterangan.
```json
{ "data": [{ "id": 7, "nama": "Kopi" }], "berikutnya": "eyJpZCI6N30" }
```
### Jangan kirim baris database apa adanya
```node
const baris = { id: 3, nama: "Sabrina", email: "sabrina@contoh.id", sandi_hash: "scrypt$…", dibuat_pada: "2026-12-23" };

const keluar = ({ id, nama, dibuat_pada }) => ({ id, nama, dibuatPada: dibuat_pada });
console.log(keluar(baris));
```
Pilih kolom yang **boleh** keluar. Kalau yang kamu buang satu per satu adalah kolom rahasia, kolom baru akan bocor sendiri saat lupa ditambahkan ke daftar.
?? be-rest-keluar | perbaiki | Kolom yang ikut terkirim | 30
Fungsi ini mengirim semua kolom. Perbaiki supaya hanya `id` dan `nama` yang keluar.
```start
function keluar(pengguna) {
  return { ...pengguna };
}
```
```solve
function keluar(pengguna) {
  return { id: pengguna.id, nama: pengguna.nama };
}
```
= keluar({ id: 1, nama: "Sabrina", sandiHash: "x", token: "y" }) ==> {"id":1,"nama":"Sabrina"}
* Tulis kolom yang boleh keluar satu per satu.
## be-status | Memilih kode status | Membedakan 400, 401, 403, 404, 409, dan 422. | 7 | mdn-status,rfc-http
Kode status dibaca mesin. Klien memutuskan apakah harus mencoba lagi, meminta login, atau menampilkan pesan.
### Berhasil
: 200 :: Ada isi jawabannya.
: 201 :: Data dibuat. Sertakan header `Location` berisi alamatnya.
: 202 :: Diterima, tetapi dikerjakan nanti.
: 204 :: Berhasil tanpa isi, misalnya setelah menghapus.
### Kesalahan klien
: 400 :: Permintaannya tidak bisa dipahami, misalnya JSON rusak.
: 401 :: Belum login, atau login sudah tidak berlaku.
: 403 :: Sudah login, tetapi tidak berhak.
: 404 :: Tidak ada.
: 409 :: Bertabrakan dengan keadaan sekarang, misalnya stok habis atau email sudah dipakai.
: 422 :: JSON-nya sah, tetapi isinya melanggar aturan.
: 429 :: Terlalu banyak permintaan.
Banyak API memakai `400` untuk semua kesalahan isi. Itu boleh, asal konsisten.
### Kesalahan server
: 500 :: Galat yang tidak terduga.
: 502 :: Perantara mendapat jawaban rusak dari server di belakangnya.
: 503 :: Sedang tidak bisa melayani. Sertakan `Retry-After`.
: 504 :: Server di belakang terlalu lama menjawab.
### Mana yang boleh dicoba lagi?
```node
const bolehUlang = (status) => [408, 429, 502, 503, 504].includes(status);
for (const s of [400, 409, 429, 503]) console.log(s, bolehUlang(s));
```
Mengulang `400` tidak ada gunanya, karena jawabannya akan sama.
### 403 atau 404?
Kalau Raihan membuka pesanan Sabrina, `403` memberi tahu bahwa pesanan itu ada. Untuk data pribadi, `404` lebih aman karena tidak membocorkan apa pun.
```banding json
{ "status": 200, "error": "Menu tidak ditemukan" }
---
{ "title": "Menu tidak ditemukan", "status": 404 }
---
Jawaban gagal harus dikirim dengan status HTTP gagal. Kalau statusnya 200, klien dan alat pemantau mengira semuanya baik.
```
?? be-status-pilih | tulis | Dari kejadian ke status | 35
Tulis `status(kejadian)` untuk: `"dibuat"` 201, `"dihapus"` 204, `"belum-login"` 401, `"dilarang"` 403, `"bentrok"` 409. Selain itu 500.
```solve
const STATUS = { dibuat: 201, dihapus: 204, "belum-login": 401, dilarang: 403, bentrok: 409 };

function status(kejadian) {
  return STATUS[kejadian] ?? 500;
}
```
= ["dibuat", "dihapus", "belum-login"].map(status) ==> [201,204,401]
= ["dilarang", "bentrok", "aneh"].map(status) ==> [403,409,500]
* Objek sebagai tabel lebih ringkas daripada banyak `if`.
## be-validasi | Jangan percaya input | Memeriksa data sebelum diproses. | 9 | owasp-input,owasp-rest
Siapa pun bisa mengirim data apa pun ke server. Karena itu server harus memeriksa sendiri, walaupun formulir di aplikasi sudah memeriksanya.
```js
function cekNama(nama) {
  if (typeof nama !== "string") return "Nama harus teks";
  if (nama.trim() === "") return "Nama wajib diisi";
  return null;
}
```
`trim()` membuang spasi di awal dan akhir, sehingga nama yang isinya hanya spasi tetap ditolak.
```banding js
"Terjadi kesalahan"
---
"Umur harus angka 13 atau lebih"
---
Pesan yang jelas memberi tahu pengguna apa yang perlu diperbaiki.
```
### Yang diperiksa
: Jenis :: Teks, angka, atau array?
: Wajib :: Apakah ada?
: Batas :: Panjang teks, nilai angka, dan jumlah isi array.
: Pilihan :: Hanya nilai yang ada di daftar.
: Hubungan :: Tanggal selesai setelah tanggal mulai.
### Kumpulkan semua kesalahan
```node
function periksaMenu(isi) {
  const galat = {};
  if (isi === null || typeof isi !== "object") return { galat: { isi: "Harus objek" } };
  const nama = typeof isi.nama === "string" ? isi.nama.trim() : "";
  if (nama.length < 1 || nama.length > 60) galat.nama = "1 sampai 60 huruf";
  if (!Number.isInteger(isi.harga) || isi.harga < 1) galat.harga = "Bilangan bulat lebih dari 0";
  if (Object.keys(galat).length) return { galat };
  return { data: { nama, harga: isi.harga } };
}
console.log(periksaMenu({ nama: " Kopi ", harga: 18000, gratis: true }));
console.log(periksaMenu({ nama: "", harga: "18000" }));
```
Pengguna memperbaiki semuanya sekali jalan, bukan satu per satu. Perhatikan juga bahwa `gratis` tidak ikut keluar: hanya kolom yang dikenal yang diteruskan.
### Kolom yang seharusnya tidak bisa diisi
```banding js
await db.ubah(id, req.body);
---
const { nama, telepon } = req.body;
await db.ubah(id, { nama, telepon });
---
Tanpa daftar, orang bisa mengirim `{ "peran": "admin" }` dan mengangkat dirinya sendiri. Serangan ini disebut mass assignment.
```
### Pakai pustaka untuk data yang rumit
Zod di JavaScript, Form Request di Laravel, dan Bean Validation di Java menulis aturan yang sama dengan lebih ringkas.
> Memeriksa bentuk email cukup sederhana saja. Bukti bahwa alamatnya benar hanya didapat dengan mengirim email ke sana.
! TypeError: nama.trim is not a function | `nama` bukan teks. | Klien mengirim angka, objek, atau null. | Periksa `typeof` sebelum memanggil method milik teks.
?? be-ganti-dan | ganti | Email dan sandi wajib ada | 20
Login hanya boleh lanjut jika keduanya terisi. Ganti operator yang salah.
```start
function bolehLogin(email, sandi) {
  return email !== "" || sandi !== "";
}
```
```solve
function bolehLogin(email, sandi) {
  return email !== "" && sandi !== "";
}
```
= bolehLogin("a@b.id", "rahasia") ==> true :: Keduanya terisi: boleh
= bolehLogin("a@b.id", "") ==> false :: Sandi kosong: ditolak
= bolehLogin("", "rahasia") ==> false :: Email kosong: ditolak
* `||` berarti “atau”.
* Kamu butuh operator “dan”.
?? be-hapus-log | hapus | Sandi bocor ke log | 20
Hapus baris yang mencatat kata sandi pengguna.
```start
function daftar(user) {
  console.log("Daftar:", user.email);
  console.log("Sandi:", user.sandi);
  return { ok: true };
}
daftar({ email: "a@b.id", sandi: "rahasia" });
```
```solve
function daftar(user) {
  console.log("Daftar:", user.email);
  return { ok: true };
}
daftar({ email: "a@b.id", sandi: "rahasia" });
```
$ Daftar: a@b.id
* Log sering dibaca banyak orang. Data apa yang tidak boleh ada di sana?
## be-galat | Bentuk jawaban gagal | Satu format untuk semua kesalahan. | 6 | rfc-galat,owasp-rest
Kalau setiap rute punya bentuk galat sendiri, frontend harus menebak. RFC 9457 menetapkan bentuk bersama yang disebut *problem details*.
```json
{
  "type": "https://kedai.id/galat/stok-habis",
  "title": "Stok tidak cukup",
  "status": 409,
  "detail": "Sisa Kopi tinggal 1",
  "instance": "/pesanan"
}
```
: type :: Alamat yang menjadi pengenal jenis galat. Klien membandingkan bagian ini.
: title :: Penjelasan singkat yang tetap untuk jenis itu.
: status :: Sama dengan kode status HTTP-nya.
: detail :: Penjelasan untuk kejadian ini.
: instance :: Kejadian yang mana.
Header-nya `Content-Type: application/problem+json`. Kamu boleh menambah kolom sendiri, misalnya `errors` untuk kesalahan setiap isian.
```node
class Galat extends Error {
  constructor(status, kode, detail, tambahan = {}) {
    super(detail);
    Object.assign(this, { status, kode, tambahan });
  }
}
const JUDUL = { "stok-habis": "Stok tidak cukup", "isi-salah": "Isi tidak sesuai aturan" };

function keProblem(e) {
  if (!(e instanceof Galat)) return { type: "about:blank", title: "Kesalahan server", status: 500 };
  return { type: `https://kedai.id/galat/${e.kode}`, title: JUDUL[e.kode], status: e.status, detail: e.message, ...e.tambahan };
}
console.log(keProblem(new Galat(409, "stok-habis", "Sisa Kopi tinggal 1")));
console.log(keProblem(new Error("connect ECONNREFUSED 10.0.0.5:5432")));
```
Alamat database di galat kedua tidak ikut terkirim. Tulis ke log bersama nomor permintaan, lalu berikan nomor itu ke pengguna supaya mudah dicari.
```banding js
if (galat.detail.includes("Stok")) tampilkanStokHabis();
---
if (galat.type.endsWith("/stok-habis")) tampilkanStokHabis();
---
Kalimat untuk manusia bisa berubah atau diterjemahkan. Kode tidak boleh berubah.
```
?? be-galat-susun | tulis | Jawaban galat yang aman | 35
Tulis `jawaban(e)`. Kalau `e.status` ada, kembalikan `{ status: e.status, title: e.message }`. Kalau tidak, kembalikan status `500` dengan title `"Kesalahan server"`.
```solve
function jawaban(e) {
  if (e.status) return { status: e.status, title: e.message };
  return { status: 500, title: "Kesalahan server" };
}
```
= jawaban(Object.assign(new Error("Menu tidak ada"), { status: 404 })) ==> {"status":404,"title":"Menu tidak ada"}
= jawaban(new Error("password salah untuk user postgres")) ==> {"status":500,"title":"Kesalahan server"} :: Pesan asli tidak bocor
* Galat tanpa `status` berarti tidak kamu rencanakan.
## be-halaman | Membagi daftar | Nomor halaman atau penanda. | 8 | luke,pg-indeks
Mengirim 100.000 pesanan sekaligus membuat server, jaringan, dan HP pengguna kewalahan. Kirim sebagian saja, dan selalu pasang batas atas.
### Cara 1: lompat sejumlah baris
```sql
SELECT id, nama FROM menu ORDER BY id LIMIT 20 OFFSET 40;
```
Mudah, dan pengguna bisa langsung ke halaman 3. Kekurangannya dua:
- Database tetap membaca baris yang dilompati. Halaman ke-5000 menjadi lambat.
- Kalau ada data baru di depan, sebagian baris muncul dua kali di halaman berikutnya.
### Cara 2: lanjut dari yang terakhir
```sql
SELECT id, nama FROM menu WHERE id > 40 ORDER BY id LIMIT 21;
```
Klien membawa **cursor**, yaitu penanda baris terakhir. Dengan indeks di `id`, halaman mana pun sama cepatnya.
```node
const semua = Array.from({ length: 5 }, (_, i) => ({ id: i + 1 }));
const buat = (id) => Buffer.from(JSON.stringify({ id })).toString("base64url");
const baca = (teks) => JSON.parse(Buffer.from(teks, "base64url").toString()).id;

function halaman(cursor, batas = 2) {
  const setelah = cursor ? baca(cursor) : 0;
  const baris = semua.filter((x) => x.id > setelah).slice(0, batas + 1);
  const data = baris.slice(0, batas);
  return { data, berikutnya: baris.length > batas ? buat(data.at(-1).id) : null };
}
let h = halaman();
while (h) {
  console.log(h.data.map((x) => x.id), h.berikutnya);
  h = h.berikutnya && halaman(h.berikutnya);
}
```
Ambil **satu baris lebih** dari yang diminta. Kalau baris tambahan itu ada, berarti masih ada halaman berikutnya, tanpa perlu menghitung semuanya.
### Urutan harus pasti
Kalau diurutkan menurut `harga`, dua menu berharga sama bisa bertukar tempat. Tambahkan `id` sebagai penentu:
```sql
SELECT id, harga FROM menu
WHERE (harga, id) > (18000, 7)
ORDER BY harga, id LIMIT 21;
```
> Cursor bisa diubah oleh klien, jadi periksa isinya seperti masukan lain.
?? be-halaman-batas | tulis | Batas yang wajar | 30
Tulis `batas(teks)`. Kembalikan angka dari `teks`, paling kecil 1 dan paling besar 100. Kalau kosong atau bukan bilangan bulat, kembalikan 20.
```solve
function batas(teks) {
  const n = Number(teks);
  if (!teks || !Number.isInteger(n)) return 20;
  return Math.min(100, Math.max(1, n));
}
```
= [batas("50"), batas("100000"), batas("-5")] ==> [50,100,1] :: Nilai dijaga di antara 1 dan 100
= [batas(undefined), batas("abc"), batas("2.5")] ==> [20,20,20] :: Selain itu memakai 20
* `Math.min(100, Math.max(1, n))` menjaga kedua ujungnya.
## be-saring | Menyaring, mengurutkan, dan mencari | Parameter alamat yang aman menjadi SQL. | 7 | az-api,owasp-sql
```text
GET /menu?jenis=minuman&hargaMaks=20000&urut=-harga&q=susu
```
Tanda minus di `urut=-harga` berarti dari yang terbesar. Gaya ini umum dipakai, tetapi bukan aturan baku.
### Menyusun SQL tanpa menempel masukan
```node
const KOLOM = { harga: "harga", nama: "nama", terbaru: "dibuat_pada" };

function susun(q) {
  const syarat = [], isi = [];
  const pasang = (sql, nilai) => { isi.push(nilai); syarat.push(sql.replace("?", `$${isi.length}`)); };
  if (q.jenis) pasang("jenis = ?", q.jenis);
  if (q.hargaMaks) pasang("harga <= ?", Number(q.hargaMaks));
  const turun = q.urut?.startsWith("-");
  const kolom = KOLOM[q.urut?.replace("-", "")] ?? "nama";
  const where = syarat.length ? ` WHERE ${syarat.join(" AND ")}` : "";
  return { sql: `SELECT id, nama, harga FROM menu${where} ORDER BY ${kolom} ${turun ? "DESC" : "ASC"}, id`, isi };
}
console.log(susun({ jenis: "minuman", hargaMaks: "20000", urut: "-harga" }));
console.log(susun({ urut: "id; DROP TABLE menu" }));
```
: Nilai :: Selalu lewat `$1`, `$2`, dan seterusnya.
: Nama kolom :: Dipilih dari daftar `KOLOM`, tidak pernah ditempel.
### Tolak parameter yang tidak dikenal
Kalau orang menulis `hargaMax` dan server diam saja, ia mendapat semua menu dan mengira penyaringnya rusak. Membalas `400` dengan nama parameter yang salah lebih membantu.
### Pencarian teks
`WHERE nama ILIKE '%susu%'` cukup untuk ribuan baris. Untuk pencarian yang lebih pintar, pakai *full-text search* milik PostgreSQL. Mesin khusus seperti Elasticsearch atau Meilisearch baru perlu kalau itu pun tidak cukup.
?? be-saring-urut | tulis | Membaca parameter urut | 35
Tulis `urutan(teks)` yang mengembalikan `{ kolom, arah }`. Kolom yang boleh: `nama` dan `harga`. Awalan `-` berarti `"DESC"`, selain itu `"ASC"`. Kolom lain atau kosong menjadi `{ kolom: "nama", arah: "ASC" }`.
```solve
function urutan(teks = "") {
  const turun = teks.startsWith("-");
  const kolom = turun ? teks.slice(1) : teks;
  if (!["nama", "harga"].includes(kolom)) return { kolom: "nama", arah: "ASC" };
  return { kolom, arah: turun ? "DESC" : "ASC" };
}
```
= urutan("-harga") ==> {"kolom":"harga","arah":"DESC"}
= urutan("harga") ==> {"kolom":"harga","arah":"ASC"}
= [urutan("-sandi"), urutan()] ==> [{"kolom":"nama","arah":"ASC"},{"kolom":"nama","arah":"ASC"}] :: Kolom asing diganti bawaan
* Periksa kolomnya dengan `includes` pada daftar yang diizinkan.
## be-idempoten | Tombol bayar yang ditekan dua kali | Kunci idempotensi untuk POST. | 8 | stripe,rfc-http
Sabrina menekan **Bayar**, lalu sinyalnya hilang. Apakah pembayarannya berhasil? Ia menekan lagi. Tanpa perlindungan, ia membayar dua kali.
### Klien mengirim kunci unik
```text
POST /pembayaran
Idempotency-Key: 8b1f6c2e-3f0a-4a53-9a0e-7b1d2c9f4e11

{ "pesananId": 7, "jumlah": 36000 }
```
Kuncinya dibuat **sekali** untuk satu niat membayar. Saat mencoba lagi, kunci yang sama dikirim lagi.
```node
const tersimpan = new Map();
let nomor = 0;

async function bayar(kunci, isi) {
  const sidik = JSON.stringify(isi);
  const lama = tersimpan.get(kunci);
  if (lama && lama.sidik !== sidik) return { status: 422, pesan: "Kunci sudah dipakai untuk isi lain" };
  if (lama) return lama.hasil;
  const hasil = (async () => ({ status: 201, id: ++nomor }))();
  tersimpan.set(kunci, { sidik, hasil });
  return hasil;
}
console.log(await Promise.all([bayar("k1", { jumlah: 5 }), bayar("k1", { jumlah: 5 })]));
console.log(await bayar("k2", { jumlah: 5 }));
console.log(await bayar("k1", { jumlah: 9 }));
```
Dua permintaan pertama datang bersamaan, tetapi pembayarannya hanya satu.
### Di database
```sql
CREATE TABLE kunci_idempoten (
  pengguna_id bigint NOT NULL,
  kunci       text NOT NULL,
  sidik       text NOT NULL,
  status      int,
  isi         jsonb,
  dibuat_pada timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (pengguna_id, kunci)
);
```
Kunci utamanya menjamin hanya satu permintaan yang berhasil menyisipkan baris. Simpan kunci, hasil, dan perubahan datanya di **transaksi yang sama**. Hapus kunci lama secara berkala, misalnya setelah 24 jam.
> Mematikan tombol setelah ditekan itu baik untuk tampilan, tetapi tidak cukup. Jaringan dan aplikasi HP juga bisa mengulang permintaan.
?? be-idempoten-sekali | perbaiki | Pembayaran ganda | 40
Kunci yang sama harus menghasilkan jawaban yang sama tanpa memanggil `proses` lagi. Lengkapi `sekali`.
```start
const hasil = new Map();

async function sekali(kunci, proses) {
  return proses();
}
```
```solve
const hasil = new Map();

async function sekali(kunci, proses) {
  if (!hasil.has(kunci)) hasil.set(kunci, proses());
  return hasil.get(kunci);
}
```
= (async () => { let n = 0; const p = async () => ++n; return [await sekali("a", p), await sekali("a", p), await sekali("b", p)]; })() ==> [1,1,2]
= (async () => { let n = 0; const p = async () => { await null; return ++n; }; await Promise.all([sekali("c", p), sekali("c", p)]); return n; })() ==> 1 :: Dua permintaan bersamaan tetap sekali
* Simpan **janjinya**, bukan hasilnya, supaya permintaan kedua ikut menunggu yang pertama.
## be-versi | Mengubah API tanpa merusak | Perubahan yang aman dan versi. | 6 | az-api,mf-paralel
Aplikasi di HP pengguna tidak ikut diperbarui saat kamu merilis server. Versi lama bisa bertahan berbulan-bulan.
### Aman
- Menambah rute baru.
- Menambah kolom di jawaban.
- Menambah parameter yang tidak wajib.
### Merusak
- Menghapus atau mengganti nama kolom.
- Mengubah jenis, misalnya angka menjadi teks.
- Mewajibkan isian yang tadinya boleh kosong.
- Mengubah arti nilai yang sudah ada.
Agar penambahan benar-benar aman, klien harus mengabaikan kolom yang tidak dikenalnya.
### Tambah dulu, hapus belakangan
Untuk mengganti `harga` menjadi `hargaSatuan`:
1. Kirim keduanya.
2. Pindahkan semua klien ke `hargaSatuan`.
3. Lihat log sampai tidak ada lagi yang memakai versi lama.
4. Hapus `harga`.
```json
{ "id": 7, "harga": 18000, "hargaSatuan": 18000 }
```
### Kalau terpaksa merusak
```text
GET /v1/menu
GET /v2/menu
```
Versi di alamat paling mudah dilihat dan dicoba. Pilihan lain adalah header. Beri tahu tanggal penutupan `v1` jauh hari, dan ingat bahwa setiap versi harus kamu rawat.
?? be-versi-periksa | tulis | Apakah perubahan ini merusak? | 40
`lama` dan `baru` berisi `{ namaKolom: jenis }`. Tulis `merusak(lama, baru)` yang mengembalikan daftar kolom lama yang hilang atau berubah jenis.
```solve
function merusak(lama, baru) {
  return Object.keys(lama).filter((kolom) => lama[kolom] !== baru[kolom]);
}
```
= merusak({ id: "number", harga: "number" }, { id: "string", nama: "string" }) ==> ["id","harga"]
= merusak({ id: "number" }, { id: "number", nama: "string" }) ==> [] :: Menambah kolom tidak merusak
* Kolom yang hilang bernilai `undefined`, jadi pasti berbeda.
## be-openapi | Dokumentasi yang dibaca mesin | Menjelaskan API dengan OpenAPI. | 7 | openapi,openapi-belajar
**OpenAPI** adalah format untuk menuliskan seluruh isi API. Dari satu file, alat lain membuat halaman dokumentasi, kode klien, dan tes.
```yaml
openapi: 3.1.0
info:
  title: Kedai API
  version: 1.0.0
paths:
  /menu/{id}:
    get:
      summary: Satu menu
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: integer }
      responses:
        "200":
          description: Menu ditemukan
          content:
            application/json:
              schema: { $ref: "#/components/schemas/Menu" }
        "404":
          description: Menu tidak ada
components:
  schemas:
    Menu:
      type: object
      required: [id, nama, harga]
      properties:
        id: { type: integer }
        nama: { type: string }
        harga: { type: integer, minimum: 1 }
```
: paths :: Semua alamat dan method-nya.
: parameters :: Isian di alamat, query, atau header.
: responses :: Jawaban menurut kode status.
: components :: Bentuk data yang dipakai berulang lewat `$ref`.
### Alat yang membacanya
: Swagger UI, Scalar, Redoc :: Halaman dokumentasi yang bisa dicoba.
: openapi-typescript :: Tipe TypeScript untuk frontend.
: Schemathesis :: Mengirim data aneh untuk mencari jawaban yang melanggar dokumen.
### Dokumen dulu atau kode dulu?
Kalau frontend dan backend dikerjakan dua orang, sepakati dokumennya dulu. Frontend bisa mulai dengan server palsu. Kalau kamu sendirian, membuat dokumen dari kode lebih praktis dan tidak mudah ketinggalan zaman.
> Tulis juga contoh gagal, batas permintaan, dan cara login. Itulah yang paling sering dicari orang.
?? be-openapi-lengkap | isi | Mendokumentasikan daftar menu | 25 | yaml
Lengkapi rute `GET /menu` yang membalas 200, dan parameter `hal` yang berasal dari query.
```start
paths:
  /menu:
    ___:
      parameters:
        - name: hal
          in: ___
          schema: { type: ___ }
      responses:
        "___":
          description: Daftar menu
```
```solve
paths:
  /menu:
    get:
      parameters:
        - name: hal
          in: query
          schema: { type: integer }
      responses:
        "200":
          description: Daftar menu
```
~ get: :: Method-nya get
~ in: query :: Parameter berasal dari query
~ type: integer :: Halaman berupa bilangan bulat
~ "200": :: Ada jawaban berhasil
* Parameter setelah tanda tanya di alamat disebut query.
