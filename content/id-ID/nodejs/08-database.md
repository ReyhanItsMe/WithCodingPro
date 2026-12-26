# Database
## nd-sqlite | SQLite bawaan Node.js | Database satu file tanpa memasang server. | 8 | api-sqlite
**SQLite** menyimpan seluruh database di satu file. Node.js sudah membawanya, jadi tidak ada yang perlu dipasang.
```js
// menu.mjs
import { Database } from "node:sqlite";

const db = new Database(":memory:");
db.exec(`
  CREATE TABLE menu (
    id    INTEGER PRIMARY KEY,
    nama  TEXT NOT NULL UNIQUE,
    harga INTEGER NOT NULL CHECK (harga > 0)
  ) STRICT
`);

const tambah = db.prepare("INSERT INTO menu (nama, harga) VALUES (?, ?)");
tambah.run("Kopi", 18000);
const hasil = tambah.run("Teh", 10000);
console.log("id baru:", hasil.lastInsertRowid);

console.log(db.prepare("SELECT nama, harga FROM menu ORDER BY harga").all());
console.log(db.prepare("SELECT nama FROM menu WHERE id = ?").get(1));
console.log(db.prepare("SELECT nama FROM menu WHERE id = ?").get(99));
db.close();
```
```out
id baru: 2
[
  [Object: null prototype] { nama: 'Teh', harga: 10000 },
  [Object: null prototype] { nama: 'Kopi', harga: 18000 }
]
[Object: null prototype] { nama: 'Kopi' }
undefined
```
: new Database("kedai.db") :: Membuka atau membuat file. `":memory:"` hanya di memori.
: exec(sql) :: Menjalankan perintah tanpa hasil, misalnya membuat tabel.
: prepare(sql) :: Menyiapkan perintah dengan tanda tanya sebagai isian.
: run(…) :: Menjalankan `INSERT`, `UPDATE`, atau `DELETE`.
: get(…) :: Satu baris, atau `undefined`.
: all(…) :: Semua baris dalam array.
: STRICT :: Jenis kolom benar-benar diperiksa.

Tulisan `[Object: null prototype]` hanya berarti objeknya benar-benar polos. Isinya tetap dibaca dengan `baris.nama`, dan hilang saat dijadikan JSON.
> Di Node.js 24, kelas ini bernama `DatabaseSync`. Nama lama masih berlaku di versi 26, tetapi sudah ditinggalkan. Modulnya sendiri berstatus *release candidate*, artinya hampir stabil.
### Fungsinya tidak async
SQLite membaca file di komputer yang sama, jadi satu pencarian biasanya selesai dalam hitungan mikrodetik. Karena itu fungsinya langsung mengembalikan hasil. Untuk laporan yang berat, pindahkan ke worker.
### Tiga pengaturan yang sebaiknya dipasang
```js
const db = new Database("kedai.db", { timeout: 5000 });
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA synchronous = NORMAL");
```
: WAL :: Pembaca dan penulis tidak saling menunggu.
: timeout :: Menunggu 5 detik kalau file sedang dikunci, bukan langsung gagal.
### Kapan SQLite cukup?
Untuk satu server dengan pengunjung yang tidak luar biasa banyak, SQLite lebih dari cukup. Pindah ke MySQL atau PostgreSQL kalau aplikasimu berjalan di beberapa mesin sekaligus.
! UNIQUE constraint failed: menu.nama | Nama itu sudah ada. | Data ganda. | Tangkap galatnya lalu jawab 409, atau pakai `ON CONFLICT`.
! database is locked | Program lain sedang menulis. | Dua penulis bersamaan tanpa `timeout`. | Pasang `timeout` dan mode WAL.
?? nd-sqlite-tambah | isi | Menyimpan dan mengambil | 25
Lengkapi supaya menu disimpan dengan isian aman, dan satu menu diambil menurut `id`. Latihan ini memeriksa tulisan kodenya.
```start
import { Database } from "node:sqlite";

const db = new Database("kedai.db");

export function tambah(nama, harga) {
  return db.___("INSERT INTO menu (nama, harga) VALUES (___, ___)").___(nama, harga).lastInsertRowid;
}
export function satu(id) {
  return db.prepare("SELECT * FROM menu WHERE id = ?").___(id);
}
```
```solve
import { Database } from "node:sqlite";

const db = new Database("kedai.db");

export function tambah(nama, harga) {
  return db.prepare("INSERT INTO menu (nama, harga) VALUES (?, ?)").run(nama, harga).lastInsertRowid;
}
export function satu(id) {
  return db.prepare("SELECT * FROM menu WHERE id = ?").get(id);
}
```
~ VALUES (?, ?)").run(nama, harga) :: Isian memakai tanda tanya
~ WHERE id = ?").get(id) :: Satu baris diambil dengan get
* `run` untuk menulis, `get` untuk satu baris, `all` untuk semuanya.
## nd-sql-aman | Mencegah SQL injection | Isian yang aman dan nama kolom dinamis. | 7 | api-sqlite,owasp-node
```js
// bocor.mjs
import { Database } from "node:sqlite";

const db = new Database(":memory:");
db.exec("CREATE TABLE pengguna (nama TEXT, sandi TEXT)");
db.exec("INSERT INTO pengguna VALUES ('sabrina', 'x'), ('admin', 'y')");

const masukan = "' OR '1'='1";
console.log("ditempel:", db.prepare(`SELECT nama FROM pengguna WHERE nama = '${masukan}'`).all().length, "baris");
console.log("isian   :", db.prepare("SELECT nama FROM pengguna WHERE nama = ?").all(masukan).length, "baris");
```
```out
ditempel: 2 baris
isian   : 0 baris
```
Teks yang ditempel berubah menjadi **bagian dari perintah**, sehingga semua baris terbuka. Dengan tanda tanya, database menganggapnya nilai biasa.
### Isian bernama
```js
db.prepare("UPDATE menu SET harga = :harga WHERE id = :id").run({ id: 1, harga: 20000 });
```
Lebih mudah dibaca kalau isiannya banyak.
### Yang tidak bisa memakai tanda tanya
Nama tabel, nama kolom, dan `ASC` atau `DESC` bukan nilai. Cocokkan dengan daftar yang kamu izinkan.
```node
const URUTAN = { termurah: "harga ASC", termahal: "harga DESC", nama: "nama ASC" };

function sqlMenu(urut) {
  return `SELECT * FROM menu ORDER BY ${URUTAN[urut] ?? URUTAN.nama}`;
}
console.log(sqlMenu("termurah"));
console.log(sqlMenu("harga; DROP TABLE menu"));
```
Masukan pengguna hanya dipakai untuk **memilih**, tidak pernah ditempel.
### Daftar isi untuk IN
```node
const id = [3, 5, 8];
const sql = `SELECT * FROM menu WHERE id IN (${id.map(() => "?").join(", ")})`;
console.log(sql);
```
Lalu jalankan dengan `db.prepare(sql).all(...id)`. Jangan lupa menangani daftar kosong, karena `IN ()` tidak berlaku di banyak database.
### Pencarian dengan LIKE
```js
const pola = `%${kata.replace(/[\\%_]/g, "\\$&")}%`;
db.prepare("SELECT * FROM menu WHERE nama LIKE ? ESCAPE '\\'").all(pola);
```
Tanpa penggantian itu, pencarian `%` akan cocok dengan semua baris.
?? nd-sql-aman-ganti | ganti | Menutup celah | 30
Ubah pencarian ini supaya memakai isian. Latihan ini memeriksa tulisan kodenya.
```start
export function cari(db, email) {
  return db.prepare(`SELECT id FROM pengguna WHERE email = '${email}'`).get();
}
```
```solve
export function cari(db, email) {
  return db.prepare("SELECT id FROM pengguna WHERE email = ?").get(email);
}
```
~ email = ? :: Memakai tanda tanya
~ .get(email) :: Nilainya diberikan ke get
!~ ${email} :: Tidak ada masukan yang ditempel
* Tanda tanya ditulis **tanpa** kutip di sekitarnya.
?? nd-sql-aman-urut | tulis | Urutan yang diizinkan | 30
Tulis `urutan(kolom, arah)`. `kolom` hanya boleh `nama` atau `harga`, selain itu pakai `nama`. `arah` hanya boleh `desc`, selain itu `ASC`. Hasilnya seperti `"harga DESC"`.
```solve
function urutan(kolom, arah) {
  const k = ["nama", "harga"].includes(kolom) ? kolom : "nama";
  return `${k} ${arah === "desc" ? "DESC" : "ASC"}`;
}
```
= urutan("harga", "desc") ==> "harga DESC"
= urutan("nama", "asc") ==> "nama ASC"
= urutan("id; DROP TABLE menu", "x") ==> "nama ASC" :: Masukan aneh tidak ikut
* Bandingkan dengan daftar, jangan membersihkan teksnya.
## nd-transaksi | Transaksi | Semua berhasil, atau tidak sama sekali. | 7 | api-sqlite
Mencatat pesanan berarti dua perubahan: menambah nota dan mengurangi stok. Kalau yang kedua gagal, yang pertama harus dibatalkan.
```js
// transaksi.mjs
import { Database } from "node:sqlite";

const db = new Database(":memory:");
db.exec(`
  CREATE TABLE menu (id INTEGER PRIMARY KEY, nama TEXT, stok INTEGER CHECK (stok >= 0)) STRICT;
  CREATE TABLE nota (id INTEGER PRIMARY KEY, menu_id INTEGER, jumlah INTEGER) STRICT;
  INSERT INTO menu VALUES (1, 'Kopi', 5);
`);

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

const pesan = (menuId, jumlah) => transaksi(() => {
  db.prepare("INSERT INTO nota (menu_id, jumlah) VALUES (?, ?)").run(menuId, jumlah);
  db.prepare("UPDATE menu SET stok = stok - ? WHERE id = ?").run(jumlah, menuId);
});

pesan(1, 2);
try {
  pesan(1, 10);
} catch (e) {
  console.log("ditolak:", e.message);
}
console.log(db.prepare("SELECT stok FROM menu").get(), db.prepare("SELECT count(*) AS n FROM nota").get());
```
```out
ditolak: CHECK constraint failed: stok >= 0
[Object: null prototype] { stok: 3 } [Object: null prototype] { n: 1 }
```
Pesanan kedua sempat menambah nota, tetapi stoknya tidak cukup. `ROLLBACK` menghapus nota itu lagi.
: BEGIN IMMEDIATE :: Mulai, dan langsung meminta giliran menulis.
: COMMIT :: Simpan semuanya.
: ROLLBACK :: Batalkan semuanya.
### Biarkan database yang menjaga
`CHECK (stok >= 0)` membuat stok minus tidak mungkin terjadi, dari kode mana pun. Aturan di JavaScript bisa terlewat, aturan di tabel tidak.
### Menambah banyak baris
Seribu `INSERT` di dalam satu transaksi jauh lebih cepat daripada satu per satu, karena disk hanya disinkronkan sekali.
> Jangan menunggu `fetch` atau pekerjaan lama di dalam transaksi. Selama transaksi terbuka, penulis lain ikut menunggu.
?? nd-transaksi-bungkus | isi | Pembungkus transaksi | 35
Lengkapi `transaksi` supaya menyimpan kalau berhasil, membatalkan kalau gagal, dan tetap melempar galatnya.
```start
function transaksi(db, kerja) {
  db.exec("BEGIN");
  try {
    const hasil = kerja();
    db.exec("___");
    return hasil;
  } catch (e) {
    db.exec("___");
    ___ e;
  }
}
```
```solve
function transaksi(db, kerja) {
  db.exec("BEGIN");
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
= (() => { const isi = []; transaksi({ exec: (x) => isi.push(x) }, () => 1); return isi; })() ==> ["BEGIN","COMMIT"] :: Berhasil berarti disimpan
= (() => { const isi = []; try { transaksi({ exec: (x) => isi.push(x) }, () => { throw new Error("x"); }); } catch { isi.push("dilempar"); } return isi; })() ==> ["BEGIN","ROLLBACK","dilempar"] :: Gagal berarti dibatalkan
* Tanpa `throw`, pemanggil mengira semuanya berhasil.
## nd-mysql | MySQL dengan mysql2 | Kumpulan koneksi dan pencarian async. | 7 | mysql2
MySQL adalah program terpisah, jadi setiap pencarian melewati jaringan dan harus ditunggu.
```bash
npm install mysql2
```
```js
import mysql from "mysql2/promise";

export const pool = mysql.createPool({
  uri: process.env.DATABASE_URL,
  connectionLimit: 10,
  timezone: "Z",
});

const [menu] = await pool.execute("SELECT id, nama, harga FROM menu WHERE harga < ?", [20000]);
const [hasil] = await pool.execute("INSERT INTO menu (nama, harga) VALUES (?, ?)", ["Teh", 10000]);
console.log(menu.length, hasil.insertId, hasil.affectedRows);
```
: createPool :: Menyiapkan beberapa koneksi yang dipakai bergantian. Buat **sekali** untuk seluruh program.
: execute(sql, [isi]) :: Menjalankan dengan isian yang aman.
: [menu] :: Hasilnya array dua isi: baris dan keterangan kolom. Ambil yang pertama.
: insertId :: Id baris yang baru dibuat.
### Transaksi harus di satu koneksi
```js
const koneksi = await pool.getConnection();
try {
  await koneksi.beginTransaction();
  await koneksi.execute("INSERT INTO nota (menu_id, jumlah) VALUES (?, ?)", [1, 2]);
  const [r] = await koneksi.execute("UPDATE menu SET stok = stok - ? WHERE id = ? AND stok >= ?", [2, 1, 2]);
  if (r.affectedRows === 0) throw new Error("Stok tidak cukup");
  await koneksi.commit();
} catch (e) {
  await koneksi.rollback();
  throw e;
} finally {
  koneksi.release();
}
```
`pool.execute` bisa memakai koneksi berbeda setiap kali, sehingga transaksinya tidak berlaku. `release()` di `finally` wajib, supaya koneksinya kembali.
### PostgreSQL
Paketnya `pg`, dan isiannya memakai `$1`, `$2`:
```js
const { rows } = await pool.query("SELECT * FROM menu WHERE harga < $1", [20000]);
```
### Masalah N+1
```banding js
const [nota] = await pool.execute("SELECT * FROM nota");
for (const n of nota) {
  const [m] = await pool.execute("SELECT nama FROM menu WHERE id = ?", [n.menu_id]);
  n.menu = m[0].nama;
}
---
const [nota] = await pool.execute(
  "SELECT nota.*, menu.nama AS menu FROM nota JOIN menu ON menu.id = nota.menu_id",
);
---
Seratus nota berarti 101 perjalanan ke database. Dengan `JOIN`, cukup satu.
```
### Perlu ORM?
**Prisma** dan **Drizzle** memberi tipe TypeScript dan migrasi. Keduanya membantu di proyek besar. Belajar SQL dulu tetap berguna, karena saat lambat, yang diperiksa adalah SQL-nya. Dasarnya ada di kategori Database.
! ECONNREFUSED 127.0.0.1:3306 | Tidak ada MySQL yang menjawab. | MySQL belum menyala, atau portnya berbeda. | Nyalakan MySQL, lalu periksa `DATABASE_URL`.
! ER_ACCESS_DENIED_ERROR | Nama atau kata sandinya salah. | Salah ketik di `.env`. | Coba masuk dengan perintah `mysql` memakai data yang sama.
?? nd-mysql-lepas | perbaiki | Koneksi yang tidak kembali | 35
Kalau `kerja` gagal, koneksinya tidak pernah dilepas, dan lama-lama habis. Perbaiki supaya `release` **selalu** dipanggil.
```start
async function dengan(pool, kerja) {
  const koneksi = await pool.getConnection();
  const hasil = await kerja(koneksi);
  koneksi.release();
  return hasil;
}
```
```solve
async function dengan(pool, kerja) {
  const koneksi = await pool.getConnection();
  try {
    return await kerja(koneksi);
  } finally {
    koneksi.release();
  }
}
```
= (async () => { let n = 0; const pool = { getConnection: async () => ({ release: () => n++ }) }; const h = await dengan(pool, async () => "ok"); return [h, n]; })() ==> ["ok",1]
= (async () => { let n = 0; const pool = { getConnection: async () => ({ release: () => n++ }) }; await dengan(pool, async () => { throw new Error("x"); }).catch(() => {}); return n; })() ==> 1 :: Dilepas walaupun gagal
* `finally` berjalan dalam keadaan berhasil maupun gagal.
## nd-migrasi | Migrasi | Mengubah susunan tabel dengan catatan. | 7 | api-sqlite,api-fs
Susunan tabel ikut berubah seiring aplikasi. **Migrasi** adalah file SQL bernomor, dijalankan berurutan, dan masing-masing hanya **sekali**.
```sql
-- migrasi/001-menu.sql
CREATE TABLE menu (id INTEGER PRIMARY KEY, nama TEXT NOT NULL) STRICT;
```
```sql
-- migrasi/002-harga.sql
ALTER TABLE menu ADD COLUMN harga INTEGER NOT NULL DEFAULT 0;
```
```js
// migrasi.mjs
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { Database } from "node:sqlite";

const db = new Database("kedai.db");
const folder = join(import.meta.dirname, "migrasi");

db.exec("CREATE TABLE IF NOT EXISTS migrasi (nama TEXT PRIMARY KEY) STRICT");
const sudah = new Set(db.prepare("SELECT nama FROM migrasi").all().map((x) => x.nama));

let jumlah = 0;
for (const nama of readdirSync(folder).filter((x) => x.endsWith(".sql")).toSorted()) {
  if (sudah.has(nama)) continue;
  db.exec("BEGIN");
  try {
    db.exec(readFileSync(join(folder, nama), "utf8"));
    db.prepare("INSERT INTO migrasi VALUES (?)").run(nama);
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw new Error(`Migrasi ${nama} gagal`, { cause: e });
  }
  console.log("dijalankan:", nama);
  jumlah++;
}
console.log(jumlah ? "selesai" : "sudah yang terbaru");
```
```bash
node migrasi.mjs
node migrasi.mjs
```
```out
dijalankan: 001-menu.sql
dijalankan: 002-harga.sql
selesai
sudah yang terbaru
```
Yang kedua kali, tidak ada yang dijalankan lagi.
### Aturan migrasi
1. File yang sudah dijalankan di server **tidak boleh diubah**. Buat file baru.
2. Jalankan sebelum versi baru aplikasi dinyalakan.
3. Menghapus kolom dilakukan dalam dua rilis: berhenti memakainya dulu, hapus belakangan.
4. Cadangkan database sebelum perubahan besar.
> MySQL menyimpan perubahan tabel saat itu juga, jadi `ROLLBACK` tidak membatalkannya. SQLite dan PostgreSQL bisa membatalkan.
?? nd-migrasi-sisa | tulis | Yang belum dijalankan | 30
Tulis `belum(semua, sudah)`. Keduanya array nama file. Kembalikan file `.sql` yang belum dijalankan, terurut menurut nama.
```solve
function belum(semua, sudah) {
  return semua.filter((x) => x.endsWith(".sql") && !sudah.includes(x)).toSorted();
}
```
= belum(["003-c.sql", "001-a.sql", "002-b.sql"], ["001-a.sql"]) ==> ["002-b.sql","003-c.sql"]
= belum(["001-a.sql", "catatan.md"], []) ==> ["001-a.sql"] :: Hanya file .sql
= belum(["001-a.sql"], ["001-a.sql"]) ==> []
* `toSorted()` mengurutkan tanpa mengubah array aslinya.
