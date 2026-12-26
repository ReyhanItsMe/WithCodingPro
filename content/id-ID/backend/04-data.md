# Data yang bertahan
## be-db-pilih | Memilih database | Relasional, dokumen, dan kunci-nilai. | 7 | pg-tabel,redis
Database menyimpan data dengan aman walaupun server mati mendadak, dan melayani banyak orang sekaligus.
### Jenis yang umum
: Relasional :: Tabel dengan hubungan dan aturan ketat. PostgreSQL, MySQL, SQLite.
: Dokumen :: Menyimpan objek mirip JSON. MongoDB, Firestore.
: Kunci-nilai :: Mencari satu nilai lewat kunci, sangat cepat. Redis, Valkey.
: Pencarian :: Mencari teks. Elasticsearch, Meilisearch.
: Deret waktu :: Catatan angka menurut waktu. TimescaleDB, Prometheus.
### Mulai dari yang relasional
Kebanyakan aplikasi punya data yang saling berhubungan: pelanggan, pesanan, barang, pembayaran. Database relasional menjaga hubungan itu dan bisa menjawab pertanyaan yang belum terpikir saat tabelnya dibuat.
PostgreSQL juga menyimpan JSON, mencari teks, dan bisa dipakai sebagai antrean kecil. Satu database sering cukup sampai aplikasimu cukup besar.
### Kapan memakai yang lain?
- Data dibaca berulang kali dan boleh sedikit terlambat: tambahkan Redis sebagai cache.
- Bentuk datanya sangat beragam dan selalu diambil utuh: database dokumen cocok.
- Pencarian harus tahan salah ketik: mesin pencarian.
> Setiap database tambahan harus dipasang, dicadangkan, diamankan, dan dipantau. Tambahkan saat ada masalah nyata, bukan untuk berjaga-jaga.
Dasar SQL ada di kategori Database. Bab ini membahas keputusan yang diambil seorang backend. Semua contoh SQL di sini dijalankan di PostgreSQL 17.
?? be-db-pilih-cocok | tulis | Cocokkan kebutuhan | 25
Tulis `pilih(kebutuhan)`: `"transaksi"` menjadi `"relasional"`, `"cache"` menjadi `"kunci-nilai"`, `"cari-teks"` menjadi `"pencarian"`. Selain itu `"relasional"`.
```solve
function pilih(kebutuhan) {
  if (kebutuhan === "cache") return "kunci-nilai";
  if (kebutuhan === "cari-teks") return "pencarian";
  return "relasional";
}
```
= ["transaksi", "cache", "cari-teks"].map(pilih) ==> ["relasional","kunci-nilai","pencarian"]
= pilih("belum tahu") ==> "relasional" :: Kalau ragu, mulai dari relasional
* Jadikan relasional sebagai jawaban terakhir.
## be-db-model | Merancang tabel | Satu fakta di satu tempat. | 9 | pg-aturan
Mulailah dari benda dan hubungannya: *pelanggan membuat pesanan, pesanan berisi beberapa menu*.
```banding text
pesanan: id, nama_pelanggan, telepon, menu1, menu2, menu3
---
pelanggan: id, nama, telepon
pesanan:   id, pelanggan_id
barang:    pesanan_id, menu_id, jumlah, harga
---
Di bentuk pertama, telepon yang berubah harus diperbaiki di semua pesanan, dan pembeli tidak bisa memesan empat menu.
```
Memecah data supaya setiap fakta hanya ada di satu tempat disebut **normalisasi**.
```sql
CREATE TABLE pelanggan (
  id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nama  text NOT NULL,
  email text NOT NULL UNIQUE
);
CREATE TABLE menu (
  id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nama  text NOT NULL,
  harga integer NOT NULL CHECK (harga > 0),
  stok  integer NOT NULL DEFAULT 0 CHECK (stok >= 0)
);
CREATE TABLE pesanan (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pelanggan_id bigint NOT NULL REFERENCES pelanggan (id),
  status       text NOT NULL DEFAULT 'baru' CHECK (status IN ('baru', 'dibayar', 'batal')),
  dibuat_pada  timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE barang (
  pesanan_id bigint NOT NULL REFERENCES pesanan (id) ON DELETE CASCADE,
  menu_id    bigint NOT NULL REFERENCES menu (id),
  jumlah     integer NOT NULL CHECK (jumlah > 0),
  harga      integer NOT NULL,
  PRIMARY KEY (pesanan_id, menu_id)
);
INSERT INTO pesanan (pelanggan_id) VALUES (99);
```
```out
ERROR:  insert or update on table "pesanan" violates foreign key constraint "pesanan_pelanggan_id_fkey"
DETAIL:  Key (pelanggan_id)=(99) is not present in table "pelanggan".
```
Pesanan untuk pelanggan yang tidak ada langsung ditolak, dari kode mana pun datangnya.
### Tiga bentuk hubungan
: Satu ke banyak :: Satu pelanggan, banyak pesanan. Kuncinya di sisi yang banyak.
: Banyak ke banyak :: Pesanan dan menu. Butuh tabel penghubung, di sini `barang`.
: Satu ke satu :: Jarang. Kunci asingnya diberi `UNIQUE`.
### Mengapa harga disalin ke barang?
Harga menu bisa naik besok, sedangkan nota lama tidak boleh berubah. Ini bukan pengulangan: *harga sekarang* dan *harga saat dibeli* adalah dua fakta berbeda.
> Biarkan database menjaga aturan dasar lewat `NOT NULL`, `UNIQUE`, `CHECK`, dan `REFERENCES`. Aturan di kode bisa terlewat, aturan di tabel tidak.
! insert or update on table "pesanan" violates foreign key constraint | Baris yang ditunjuk tidak ada. | Id salah, atau induknya belum dibuat. | Simpan induknya dulu, atau balas 404 atau 409 ke klien.
?? be-db-model-ulasan | isi | Tabel ulasan | 35 | sql
Satu pelanggan hanya boleh memberi satu ulasan untuk satu menu, dengan nilai 1 sampai 5. Lengkapi aturannya.
```start
CREATE TABLE ulasan (
  pelanggan_id bigint NOT NULL ___ pelanggan (id),
  menu_id      bigint NOT NULL ___ menu (id),
  nilai        integer NOT NULL ___ (nilai BETWEEN 1 AND 5),
  ___ (pelanggan_id, menu_id)
);
```
```solve
CREATE TABLE ulasan (
  pelanggan_id bigint NOT NULL REFERENCES pelanggan (id),
  menu_id      bigint NOT NULL REFERENCES menu (id),
  nilai        integer NOT NULL CHECK (nilai BETWEEN 1 AND 5),
  PRIMARY KEY (pelanggan_id, menu_id)
);
```
~ REFERENCES pelanggan (id) :: Terhubung ke pelanggan
~ REFERENCES menu (id) :: Terhubung ke menu
~ CHECK (nilai BETWEEN 1 AND 5) :: Nilainya dijaga
~ PRIMARY KEY (pelanggan_id, menu_id) :: Satu ulasan untuk setiap pasangan
* Kunci utama boleh terdiri dari dua kolom.
## be-db-tipe | Uang, waktu, dan id | Tiga hal yang paling sering salah disimpan. | 7 | pg-tipe
### Uang
```sql
SELECT 0.1::float8 + 0.2::float8 AS pecahan, 0.1::numeric + 0.2::numeric AS tepat;
```
```out
       pecahan       | tepat
---------------------+-------
 0.30000000000000004 |   0.3
(1 row)
```
Simpan rupiah sebagai `integer` atau `bigint`. Kalau butuh angka di belakang koma, pakai `numeric`. Jangan memakai `float` untuk uang.
### Waktu
```sql
SET timezone = 'Asia/Jakarta';
CREATE TABLE catatan (pada timestamptz);
INSERT INTO catatan VALUES ('2026-12-23T07:00:00Z');
SELECT pada FROM catatan;
SET timezone = 'Asia/Makassar';
SELECT pada FROM catatan;
```
```out
          pada
------------------------
 2026-12-23 14:00:00+07
(1 row)

          pada
------------------------
 2026-12-23 15:00:00+08
(1 row)
```
`timestamptz` menyimpan **satu titik waktu**, lalu menampilkannya menurut zona. Kirim lewat API dalam UTC, dan ubah ke waktu setempat di layar pengguna.
Untuk hal yang bukan titik waktu, misalnya tanggal lahir, pakai `date`.
### Id
: Angka berurutan :: Kecil dan cepat. Jumlah datamu mudah ditebak dari nomornya.
: UUID versi 4 :: Acak dan bisa dibuat di mana saja. Letaknya tersebar di indeks.
: UUID versi 7 :: Seperti versi 4, tetapi diawali waktu sehingga berurutan.
PostgreSQL 18 punya fungsi `uuidv7()`. Untuk versi sebelumnya, buat id-nya di aplikasi.
> Id yang sulit ditebak **bukan** pengganti pemeriksaan hak akses. Tautan bisa disalin dan dibagikan.
### Kosong atau tidak tahu?
`NULL` berarti tidak diketahui. `NULL = NULL` hasilnya bukan benar, jadi pakai `IS NULL`. Beri `NOT NULL` pada kolom yang memang selalu harus terisi.
?? be-db-tipe-jenis | isi | Tabel pembayaran | 25 | sql
Isi jenis kolom untuk rupiah bulat yang bisa sangat besar, dan untuk titik waktu lengkap dengan zonanya.
```start
CREATE TABLE pembayaran (
  id        uuid PRIMARY KEY,
  jumlah    ___ NOT NULL,
  dibayar   ___ NOT NULL
);
```
```solve
CREATE TABLE pembayaran (
  id        uuid PRIMARY KEY,
  jumlah    bigint NOT NULL,
  dibayar   timestamptz NOT NULL
);
```
~ jumlah bigint :: Rupiah berupa bilangan bulat besar
~ dibayar timestamptz :: Waktu disimpan bersama zonanya
* `integer` hanya sampai sekitar 2,1 miliar.
## be-db-query | Mengambil data dengan hemat | JOIN, ringkasan, dan masalah N+1. | 8 | pg-query
```sql
CREATE TABLE menu (id int PRIMARY KEY, nama text, harga int);
CREATE TABLE barang (pesanan_id int, menu_id int REFERENCES menu, jumlah int);
INSERT INTO menu VALUES (1, 'Kopi', 18000), (2, 'Teh', 10000), (3, 'Roti', 15000);
INSERT INTO barang VALUES (1, 1, 2), (1, 3, 1), (2, 1, 1);

SELECT b.pesanan_id, sum(m.harga * b.jumlah) AS total
FROM barang b JOIN menu m ON m.id = b.menu_id
GROUP BY b.pesanan_id ORDER BY b.pesanan_id;

SELECT m.nama, coalesce(sum(b.jumlah), 0) AS terjual
FROM menu m LEFT JOIN barang b ON b.menu_id = m.id
GROUP BY m.id ORDER BY terjual DESC, m.nama;
```
```out
 pesanan_id | total
------------+-------
          1 | 51000
          2 | 18000
(2 rows)

 nama | terjual
------+---------
 Kopi |       3
 Roti |       1
 Teh  |       0
(3 rows)
```
: JOIN :: Hanya baris yang punya pasangan.
: LEFT JOIN :: Semua baris kiri, walaupun tanpa pasangan. Teh tetap muncul.
: coalesce :: Mengganti `NULL` dengan nilai lain.
### Masalah N+1
```node
let hitung = 0;
const query = async (sql) => { hitung++; return sql.includes("pesanan") ? [{ id: 1, menuId: 1 }, { id: 2, menuId: 2 }, { id: 3, menuId: 1 }] : [{ id: 1, nama: "Kopi" }, { id: 2, nama: "Teh" }]; };

for (const p of await query("SELECT * FROM pesanan")) await query("SELECT * FROM menu WHERE id = $1");
console.log("satu per satu:", hitung);

hitung = 0;
const pesanan = await query("SELECT * FROM pesanan");
const menu = new Map((await query("SELECT * FROM menu WHERE id = ANY($1)")).map((m) => [m.id, m]));
console.log(pesanan.map((p) => menu.get(p.menuId).nama));
console.log("sekaligus:", hitung);
```
Dengan 100 pesanan, cara pertama butuh 101 perjalanan ke database. Cara kedua tetap 2. ORM sering melakukan cara pertama diam-diam, jadi nyalakan catatan query saat mengembangkan.
### Kebiasaan yang hemat
- Sebutkan kolomnya, jangan `SELECT *`.
- Selalu pasang `LIMIT` untuk daftar.
- Hitung di database, jangan mengambil semua baris lalu menjumlahkannya di kode.
- Pakai `EXISTS` kalau hanya ingin tahu ada atau tidak.
?? be-db-query-gabung | tulis | Menggabungkan sekaligus | 40
`ambilMenu(ids)` mengembalikan array menu. Tulis `async lengkapi(pesanan, ambilMenu)` yang menambahkan `menu` (namanya) ke setiap pesanan dengan **satu** panggilan `ambilMenu`, tanpa id ganda.
```solve
async function lengkapi(pesanan, ambilMenu) {
  const daftar = await ambilMenu([...new Set(pesanan.map((p) => p.menuId))]);
  const nama = new Map(daftar.map((m) => [m.id, m.nama]));
  return pesanan.map((p) => ({ ...p, menu: nama.get(p.menuId) }));
}
```
= lengkapi([{ id: 1, menuId: 5 }, { id: 2, menuId: 5 }], async (ids) => ids.map((id) => ({ id, nama: "Menu " + id }))) ==> [{"id":1,"menuId":5,"menu":"Menu 5"},{"id":2,"menuId":5,"menu":"Menu 5"}]
= (async () => { const panggilan = []; await lengkapi([{ menuId: 1 }, { menuId: 2 }, { menuId: 1 }], async (ids) => { panggilan.push(ids); return []; }); return panggilan; })() ==> [[1,2]] :: Satu panggilan dengan id tanpa ganda
* Kumpulkan id dengan `Set`, lalu buat `Map` dari hasilnya.
## be-db-indeks | Indeks | Mencari tanpa membaca seluruh tabel. | 8 | pg-indeks,pg-explain
Tanpa indeks, database membaca semua baris untuk menemukan satu. Indeks bekerja seperti daftar isi yang sudah diurutkan.
```sql
CREATE TABLE pesanan (id int PRIMARY KEY, pelanggan_id int, status text, dibuat timestamptz);
INSERT INTO pesanan
SELECT n, n % 500, CASE WHEN n % 100 = 0 THEN 'baru' ELSE 'selesai' END, now() - n * interval '1 minute'
FROM generate_series(1, 50000) n;
ANALYZE pesanan;

EXPLAIN (COSTS OFF) SELECT * FROM pesanan WHERE pelanggan_id = 42 ORDER BY dibuat DESC LIMIT 10;
CREATE INDEX pesanan_pelanggan ON pesanan (pelanggan_id, dibuat DESC);
EXPLAIN (COSTS OFF) SELECT * FROM pesanan WHERE pelanggan_id = 42 ORDER BY dibuat DESC LIMIT 10;
```
```out
                QUERY PLAN
-------------------------------------------
 Limit
   ->  Sort
         Sort Key: dibuat DESC
         ->  Seq Scan on pesanan
               Filter: (pelanggan_id = 42)
(5 rows)

                     QUERY PLAN
-----------------------------------------------------
 Limit
   ->  Index Scan using pesanan_pelanggan on pesanan
         Index Cond: (pelanggan_id = 42)
(3 rows)
```
: Seq Scan :: Membaca seluruh tabel. Wajar untuk tabel kecil, lambat untuk tabel besar.
: Index Scan :: Langsung ke baris yang dicari.
: EXPLAIN :: Menampilkan rencana tanpa menjalankan query.
: EXPLAIN ANALYZE :: Menjalankan query, lalu mencatat waktu sebenarnya.
### Urutan kolom
Indeks `(pelanggan_id, dibuat)` membantu pencarian menurut `pelanggan_id`, atau keduanya. Pencarian menurut `dibuat` saja tidak banyak terbantu, seperti mencari nama depan di buku telepon yang diurutkan menurut nama belakang.
Letakkan kolom yang dibandingkan dengan `=` lebih dulu, lalu kolom untuk rentang atau urutan.
### Indeks sebagian
```sql
CREATE INDEX pesanan_baru ON pesanan (dibuat) WHERE status = 'baru';
```
Hanya 1% baris yang masuk indeks, jadi ukurannya kecil.
### Biayanya
Setiap `INSERT` dan `UPDATE` ikut memperbarui indeks. Buat untuk query yang nyata, lalu hapus yang tidak terpakai.
```banding sql
SELECT * FROM pengguna WHERE lower(email) = 'sabrina@contoh.id';
---
CREATE INDEX pengguna_email ON pengguna (lower(email));
SELECT * FROM pengguna WHERE lower(email) = 'sabrina@contoh.id';
---
Indeks biasa di `email` tidak dipakai kalau kolomnya dibungkus fungsi. Buat indeks dengan fungsi yang sama.
```
> Kunci utama dan kolom `UNIQUE` otomatis punya indeks. Kunci asing **tidak**, jadi buat sendiri kalau sering dicari.
?? be-db-indeks-buat | tulis | Indeks untuk riwayat | 35 | sql
Query ini lambat: `SELECT * FROM pesanan WHERE toko_id = 3 AND dibuat > now() - interval '1 day'`. Buat indeks bernama `pesanan_toko` dengan urutan kolom yang tepat.
```solve
CREATE INDEX pesanan_toko ON pesanan (toko_id, dibuat);
```
~ CREATE INDEX pesanan_toko ON pesanan :: Nama dan tabelnya benar
~ (toko_id, dibuat :: Kolom dengan tanda sama dengan lebih dulu
* Kolom yang dibandingkan dengan `=` ditulis di depan kolom rentang.
## be-db-transaksi | Transaksi | Semua berhasil, atau tidak sama sekali. | 7 | pg-transaksi
Memindahkan uang berarti mengurangi satu akun dan menambah akun lain. Kalau server mati di tengahnya, uangnya hilang. **Transaksi** menyatukan keduanya.
```sql
CREATE TABLE akun (nama text PRIMARY KEY, saldo int CHECK (saldo >= 0));
INSERT INTO akun VALUES ('Sabrina', 50000), ('Raihan', 0);

BEGIN;
UPDATE akun SET saldo = saldo + 80000 WHERE nama = 'Raihan';
UPDATE akun SET saldo = saldo - 80000 WHERE nama = 'Sabrina';
ROLLBACK;

SELECT * FROM akun ORDER BY nama;
```
```out
ERROR:  new row for relation "akun" violates check constraint "akun_saldo_check"
DETAIL:  Failing row contains (Sabrina, -30000).
 nama | saldo
------+-------
 Raihan |     0
 Sabrina | 50000
(2 rows)
```
Raihan sempat bertambah, tetapi saldo Sabrina tidak cukup. `ROLLBACK` mengembalikan semuanya.
### ACID
: Atomicity :: Semua atau tidak sama sekali.
: Consistency :: Aturan tabel tetap terpenuhi.
: Isolation :: Transaksi yang bersamaan tidak saling mengganggu, sampai tingkat tertentu.
: Durability :: Setelah `COMMIT`, data tetap ada walaupun listrik mati.
### Di dalam kode
```js
const c = await pool.connect();
try {
  await c.query("BEGIN");
  await c.query("UPDATE akun SET saldo = saldo - $1 WHERE nama = $2", [jumlah, dari]);
  await c.query("UPDATE akun SET saldo = saldo + $1 WHERE nama = $2", [jumlah, ke]);
  await c.query("COMMIT");
} catch (e) {
  await c.query("ROLLBACK");
  throw e;
} finally {
  c.release();
}
```
Semua perintahnya harus lewat **sambungan yang sama**, yaitu `c`.
### Buat transaksi sependek mungkin
```banding text
BEGIN → simpan pesanan → panggil layanan pembayaran (3 detik) → COMMIT
---
BEGIN → simpan pesanan "menunggu" → COMMIT
panggil layanan pembayaran
BEGIN → ubah menjadi "dibayar" → COMMIT
---
Selama transaksi terbuka, baris yang diubah terkunci dan satu sambungan terpakai.
```
> Memanggil API orang lain tidak bisa dibatalkan dengan `ROLLBACK`. Cara menanganinya ada di pelajaran *Outbox*.
! current transaction is aborted, commands ignored until end of transaction block | Perintah sebelumnya di transaksi ini gagal. | Galatnya diabaikan, lalu query lain dijalankan. | Lakukan `ROLLBACK`, lalu baca galat yang pertama.
?? be-db-transaksi-bungkus | perbaiki | Transaksi yang menggantung | 40
Kalau `kerja` gagal, transaksi ini tidak pernah ditutup. Perbaiki: batalkan dengan `ROLLBACK`, lempar lagi galatnya, dan **selalu** panggil `release`.
```start
async function transaksi(c, kerja) {
  await c.query("BEGIN");
  const hasil = await kerja(c);
  await c.query("COMMIT");
  c.release();
  return hasil;
}
```
```solve
async function transaksi(c, kerja) {
  try {
    await c.query("BEGIN");
    const hasil = await kerja(c);
    await c.query("COMMIT");
    return hasil;
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}
```
= (async () => { const isi = []; const c = { query: async (x) => { isi.push(x); }, release: () => isi.push("lepas") }; await transaksi(c, async () => 1); return isi; })() ==> ["BEGIN","COMMIT","lepas"]
= (async () => { const isi = []; const c = { query: async (x) => { isi.push(x); }, release: () => isi.push("lepas") }; await transaksi(c, async () => { throw new Error("x"); }).catch(() => isi.push("dilempar")); return isi; })() ==> ["BEGIN","ROLLBACK","lepas","dilempar"] :: Gagal berarti dibatalkan dan dilepas
* `catch` untuk membatalkan, `finally` untuk melepas.
## be-db-serentak | Dua orang, satu kopi terakhir | Mencegah perubahan yang saling menimpa. | 9 | pg-kunci,pg-isolasi
Stok kopi tinggal 1. Sabrina dan Raihan memesan pada saat yang sama.
```node
let stok = 1;
const jeda = () => new Promise((r) => setTimeout(r, 10));

async function pesan(nama) {
  const sisa = stok;          // membaca
  await jeda();               // yang lain ikut membaca
  if (sisa < 1) return `${nama}: habis`;
  stok = sisa - 1;            // menulis
  return `${nama}: dapat`;
}
console.log(await Promise.all([pesan("Sabrina"), pesan("Raihan")]), "stok:", stok);
```
Keduanya membaca angka 1 sebelum ada yang menulis. Kesalahan seperti ini disebut **race condition**. Ia jarang muncul saat dicoba sendirian, dan sering muncul saat ramai.
### Cara 1: satu perintah bersyarat
```sql
CREATE TABLE menu (id int PRIMARY KEY, nama text, stok int, versi int DEFAULT 1);
INSERT INTO menu VALUES (1, 'Kopi', 1);

UPDATE menu SET stok = stok - 1 WHERE id = 1 AND stok >= 1;
UPDATE menu SET stok = stok - 1 WHERE id = 1 AND stok >= 1;
```
```out
INSERT 0 1
UPDATE 1
UPDATE 0
```
`UPDATE 0` berarti tidak ada baris yang cocok, jadi balas `409`. Database mengerjakan pemeriksaan dan perubahan sebagai satu langkah. Pakai cara ini kalau bisa.
### Cara 2: mengunci baris
```sql
BEGIN;
SELECT stok FROM menu WHERE id = 1 FOR UPDATE;
-- hitung aturan yang rumit di sini
UPDATE menu SET stok = 5 WHERE id = 1;
COMMIT;
```
`FOR UPDATE` membuat transaksi lain menunggu sampai kamu selesai.
### Cara 3: nomor versi
Untuk formulir yang dibuka bermenit-menit, mengunci baris tidak masuk akal. Simpan nomor versinya:
```sql
UPDATE menu SET nama = 'Kopi Susu', versi = versi + 1 WHERE id = 1 AND versi = 1;
UPDATE menu SET nama = 'Kopi Pahit', versi = versi + 1 WHERE id = 1 AND versi = 1;
```
```out
UPDATE 1
UPDATE 0
```
Orang kedua membawa versi lama, jadi perubahannya ditolak dan ia diminta memuat ulang. Cara ini disebut **optimistic locking**.
### Deadlock
Transaksi A mengunci baris 1 lalu menunggu 2, sedangkan B mengunci 2 lalu menunggu 1. Database membatalkan salah satunya. Cegah dengan selalu mengunci menurut urutan yang sama, misalnya id terkecil dulu.
! deadlock detected | Dua transaksi saling menunggu. | Baris dikunci dengan urutan berbeda. | Urutkan id sebelum mengunci, lalu ulangi transaksi yang dibatalkan.
?? be-db-serentak-versi | tulis | Menolak versi lama | 40
Tulis `ubah(data, versi, nama)`. Kalau `versi` sama dengan `data.versi`, ganti `data.nama`, naikkan `data.versi`, dan kembalikan `200`. Kalau berbeda, jangan ubah apa pun dan kembalikan `409`.
```solve
function ubah(data, versi, nama) {
  if (data.versi !== versi) return 409;
  data.nama = nama;
  data.versi += 1;
  return 200;
}
```
= (() => { const d = { nama: "Kopi", versi: 1 }; return [ubah(d, 1, "Kopi Susu"), ubah(d, 1, "Kopi Pahit"), d.nama, d.versi]; })() ==> [200,409,"Kopi Susu",2]
* Tangani versi yang berbeda lebih dulu.
## be-db-migrasi | Mengubah tabel yang sedang dipakai | Migrasi bertahap tanpa mematikan aplikasi. | 7 | mf-paralel,pg-ubah
**Migrasi** adalah file SQL bernomor yang disimpan di Git dan dijalankan berurutan, masing-masing sekali. Semua orang jadi punya susunan tabel yang sama.
### Masalahnya: dua versi berjalan bersamaan
Saat merilis, server lama dan baru hidup berdampingan beberapa menit. Kalau kolom langsung diganti namanya, server lama langsung gagal.
### Luaskan, pindahkan, ciutkan
```sql
CREATE TABLE pengguna (id int PRIMARY KEY, nama text);
INSERT INTO pengguna VALUES (1, 'Sabrina Putri');

-- 1. Luaskan: tambah kolom baru yang boleh kosong
ALTER TABLE pengguna ADD COLUMN nama_lengkap text;

-- 2. Rilis kode yang menulis ke dua kolom, lalu isi data lama
UPDATE pengguna SET nama_lengkap = nama WHERE nama_lengkap IS NULL;

-- 3. Rilis kode yang hanya memakai kolom baru, lalu ciutkan
ALTER TABLE pengguna ALTER COLUMN nama_lengkap SET NOT NULL;
ALTER TABLE pengguna DROP COLUMN nama;
SELECT * FROM pengguna;
```
```out
 id | nama_lengkap
----+--------------
  1 | Sabrina Putri
(1 row)
```
Setiap langkah dirilis terpisah, dan setiap langkah bisa dihentikan tanpa merusak apa pun.
### Yang bisa mengunci tabel besar
```banding sql
CREATE INDEX pesanan_status ON pesanan (status);
---
CREATE INDEX CONCURRENTLY pesanan_status ON pesanan (status);
---
Bentuk pertama menahan semua penulisan sampai selesai. Bentuk kedua lebih lama, tetapi aplikasi tetap berjalan. `CONCURRENTLY` tidak bisa dipakai di dalam transaksi.
```
- Isi data lama sedikit demi sedikit, misalnya 1000 baris sekali jalan.
- Pasang `SET lock_timeout = '5s'` supaya migrasi menyerah daripada membuat semua orang mengantre.
- Coba dulu pada salinan data yang ukurannya mirip produksi.
> Jangan mengubah file migrasi yang sudah dijalankan. Buat file baru.
?? be-db-migrasi-jalan | tulis | Migrasi yang belum jalan | 35
Tulis `sisa(file, sudah)` yang mengembalikan nama file yang belum dijalankan, terurut menurut nama. Jangan mengubah array aslinya.
```solve
function sisa(file, sudah) {
  return file.filter((x) => !sudah.includes(x)).sort();
}
```
= sisa(["003-c.sql", "001-a.sql", "002-b.sql"], ["001-a.sql"]) ==> ["002-b.sql","003-c.sql"]
= (() => { const f = ["2", "1"]; sisa(f, []); return f; })() ==> ["2","1"] :: Array asli tidak berubah
* `filter` sudah membuat array baru, jadi aman diurutkan.
