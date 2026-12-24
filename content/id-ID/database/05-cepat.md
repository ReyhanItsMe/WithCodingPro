# Database yang cepat
## db-index | Index | Menemukan data tanpa membaca seluruh tabel. | 11 | indexes,multicol,createindex
Bayangkan mencari kata di buku tebal. Tanpa daftar istilah, kamu membaca semua halaman. Dengan daftar itu, kamu langsung ke halamannya. **Index** adalah daftar istilah untuk tabel.
### Membuat tabel yang cukup besar
Delapan menu terlalu sedikit untuk melihat bedanya. Buat 20.000 catatan kunjungan:
```sql
CREATE TABLE kunjungan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kota VARCHAR(20) NOT NULL,
  waktu DATETIME NOT NULL,
  belanja INT NOT NULL
);
SET cte_max_recursion_depth = 20000;
INSERT INTO kunjungan (kota, waktu, belanja)
WITH RECURSIVE n AS (SELECT 1 AS i UNION ALL SELECT i + 1 FROM n WHERE i < 20000)
SELECT ELT(1 + i % 20, 'Bandung', 'Jakarta', 'Bogor', 'Depok', 'Bekasi', 'Cimahi', 'Garut', 'Cirebon', 'Solo', 'Yogya',
           'Semarang', 'Kudus', 'Tegal', 'Malang', 'Surabaya', 'Kediri', 'Madiun', 'Medan', 'Padang', 'Palembang'),
       '2026-01-01' + INTERVAL i * 20 MINUTE, 10000 + (i * 7919) % 90000
FROM n;
ANALYZE TABLE kunjungan;
SELECT COUNT(*) AS baris, COUNT(DISTINCT kota) AS kota FROM kunjungan;
```
```out
Table           | Op      | Msg_type | Msg_text
kedai.kunjungan | analyze | status   | OK

baris | kota
20000 | 20
```
### Sebelum dan sesudah
```sql
EXPLAIN FORMAT=TRADITIONAL SELECT SUM(belanja) FROM kunjungan WHERE kota = 'Garut';
```
```out
id | select_type | table     | partitions | type | possible_keys | key  | key_len | ref  | rows  | filtered | Extra
1  | SIMPLE      | kunjungan | NULL       | ALL  | NULL          | NULL | NULL    | NULL | 19635 | 10.00    | Using where
```
```sql
CREATE INDEX kota_waktu ON kunjungan (kota, waktu);
EXPLAIN FORMAT=TRADITIONAL SELECT SUM(belanja) FROM kunjungan WHERE kota = 'Garut';
```
```out
id | select_type | table     | partitions | type | possible_keys | key        | key_len | ref   | rows | filtered | Extra
1  | SIMPLE      | kunjungan | NULL       | ref  | kota_waktu    | kota_waktu | 82      | const | 1000 | 100.00   | NULL
```
Perhatikan kolom `rows`, yaitu perkiraan baris yang harus dibaca. Turun dari sekitar 20.000 menjadi 1.000, tepat sebanyak kunjungan dari Garut.
### Urutan kolom itu penting
Index `(kota, waktu)` seperti buku telepon yang diurutkan menurut nama keluarga, lalu nama depan.
: WHERE kota = 'Garut' :: Terpakai.
: WHERE kota = 'Garut' AND waktu >= '2026-06-01' :: Terpakai seluruhnya.
: WHERE kota = 'Garut' ORDER BY waktu :: Terpakai. Tidak perlu mengurutkan lagi.
: WHERE waktu >= '2026-06-01' :: **Tidak** terpakai dengan baik, karena `kota` dilewati.
Taruh kolom yang dibandingkan dengan `=` lebih dulu, baru yang memakai rentang atau urutan.
### Yang membuat index tidak terpakai
```banding sql
SELECT id FROM kunjungan
WHERE YEAR(waktu) = 2026 AND kota = 'Garut';
---
SELECT id FROM kunjungan
WHERE kota = 'Garut'
  AND waktu >= '2026-01-01' AND waktu < '2027-01-01';
---
Fungsi pada `waktu` membuat bagian kedua index tidak terpakai, jadi semua kunjungan dari Garut harus dihitung. Biarkan kolomnya sendirian di satu sisi.
```
- `LIKE '%garut'`: awalnya tidak diketahui. `LIKE 'gar%'` masih bisa.
- Membandingkan kolom teks dengan angka: `WHERE telepon = 812`.
- Tabelnya kecil. Membaca semuanya memang lebih cepat.
### Yang sudah punya index
`PRIMARY KEY`, `UNIQUE`, dan `FOREIGN KEY` otomatis punya index di MySQL.
### Jangan berlebihan
Setiap index harus diperbarui saat ada `INSERT`, `UPDATE`, dan `DELETE`, dan memakan tempat. Buat untuk pertanyaan yang **benar-benar** sering dijalankan. Lihat daftarnya dengan `SHOW INDEX FROM kunjungan;`, dan buang dengan `DROP INDEX kota_waktu ON kunjungan;`.
Sudah punya `(kota, waktu)`? Index `(kota)` saja tidak diperlukan lagi.
### Mencari kata di tulisan panjang
Untuk pencarian artikel, pakai `FULLTEXT`:
```sql
CREATE TABLE artikel (id INT PRIMARY KEY, judul VARCHAR(100), isi TEXT, FULLTEXT KEY cari (judul, isi));
INSERT INTO artikel VALUES (1, 'Kopi gunung', 'Rasa kopi dari dataran tinggi'), (2, 'Teh hijau', 'Teh segar dari kebun');
SELECT id, judul FROM artikel WHERE MATCH(judul, isi) AGAINST ('kopi');
```
```out
id | judul
1  | Kopi gunung
```
?? db-index-buat | tulis | Mempercepat riwayat | 25
Halaman riwayat menjalankan `WHERE pelanggan_id = ? ORDER BY dibuat`. Buat index bernama `riwayat` di tabel `pesanan` untuk kedua kolom itu, dengan urutan yang tepat.
```solve
CREATE INDEX riwayat ON pesanan (pelanggan_id, dibuat);
```
~ create index riwayat on pesanan ( pelanggan_id , dibuat ) :: Kolom yang memakai = ditulis lebih dulu
* Saring dulu, baru urutkan.
?? db-index-fungsi | perbaiki | Index yang tidak terpakai | 30
Ada index di kolom `dibuat`, tetapi tidak terpakai karena fungsi `DATE`. Ganti dengan `>= '2026-12-08'` dan `< '2026-12-09'`.
```start
SELECT id FROM pesanan
WHERE DATE(dibuat) = '2026-12-08';
```
```solve
SELECT id FROM pesanan
WHERE dibuat >= '2026-12-08' AND dibuat < '2026-12-09';
```
~ dibuat >= '2026-12-08' and dibuat < '2026-12-09' :: Kolomnya dibandingkan langsung
!~ date( :: Tanpa fungsi pada kolom
* Satu hari adalah rentang waktu.
## db-explain | Membaca rencana MySQL | Menemukan penyebab perintah yang lambat. | 9 | explain,explainanalyze,slowlog
`EXPLAIN` menunjukkan rencana MySQL tanpa menjalankan perintahnya.
```sql
EXPLAIN FORMAT=TRADITIONAL
SELECT m.nama, SUM(i.jumlah) AS terjual
FROM menu AS m JOIN pesanan_item AS i ON i.menu_id = m.id
WHERE m.kategori_id = 1
GROUP BY m.id;
```
```out
id | select_type | table | partitions | type | possible_keys            | key         | key_len | ref   | rows | filtered | Extra
1  | SIMPLE      | m     | NULL       | ref  | PRIMARY,nama,kategori_id | kategori_id | 4       | const | 4    | 100.00   | Using temporary
1  | SIMPLE      | i     | NULL       | ALL  | menu_id                  | NULL        | NULL    | NULL  | 13   | 100.00   | Using where; Using join buffer (hash join)
```
Tabel `i` dibaca seluruhnya (`ALL`) karena isinya hanya 13 baris. Itu lebih murah daripada bolak-balik ke index.
: table :: Tabel yang dibaca, menurut urutan pengerjaan.
: type :: Cara membacanya.
: key :: Index yang dipakai. `NULL` berarti tidak ada.
: rows :: Perkiraan baris yang dibaca.
: Extra :: Keterangan tambahan.
### Arti type, dari yang terbaik
: const, eq_ref :: Langsung menemukan satu baris lewat kunci unik.
: ref :: Lewat index, beberapa baris.
: range :: Lewat index, sebuah rentang.
: index :: Membaca seluruh index.
: ALL :: Membaca **seluruh tabel**. Wajar untuk tabel kecil, masalah untuk tabel besar.
### Arti Extra yang penting
: Using index :: Semua yang dibutuhkan ada di index. Sangat cepat.
: Using filesort :: Harus mengurutkan sendiri. Pertimbangkan index yang sudah urut.
: Using temporary :: Membuat tabel sementara, biasanya karena `GROUP BY`.
### Bentuk pohon
Di MySQL 9.7, `EXPLAIN` tanpa `FORMAT` menampilkan bentuk pohon. Di 8.4, tulis `FORMAT=TREE`.
```sql
EXPLAIN FORMAT=TREE SELECT nama FROM menu WHERE kategori_id = 1 ORDER BY harga;
```
```out
-> Sort: menu.harga  (cost=0.9 rows=4)
    -> Index lookup on menu using kategori_id (kategori_id = 1)  (cost=0.9 rows=4)
```
Bacalah dari yang paling dalam ke luar. `cost` adalah perkiraan beban, berguna untuk membandingkan dua cara.
### Mengukur sungguhan
`EXPLAIN ANALYZE` **menjalankan** perintahnya lalu menunjukkan waktu setiap langkah. Kalau `rows` perkiraan jauh berbeda dari yang sebenarnya, jalankan `ANALYZE TABLE nama_tabel;` supaya MySQL memperbarui catatannya.
### Menemukan yang lambat
Nyalakan catatan perintah lambat, lalu perbaiki dari yang paling sering muncul:
```sql
SET GLOBAL slow_query_log = ON;
SET GLOBAL long_query_time = 0.5;
```
Perintah yang lebih lama dari setengah detik dicatat di berkas.
### Penyebab yang paling sering
1. Tidak ada index untuk `WHERE` atau `JOIN`.
2. Perintah di dalam perulangan. Seratus perintah kecil lebih lambat dari satu `JOIN`.
3. Mengambil ribuan baris padahal yang tampil dua puluh.
4. `SELECT *` pada tabel dengan kolom `TEXT` besar.
?? db-explain-jalan | tulis | Melihat rencana | 20
Tampilkan rencana MySQL dalam bentuk tabel (`FORMAT=TRADITIONAL`) untuk `SELECT nama FROM menu WHERE id = 1`.
```solve
EXPLAIN FORMAT=TRADITIONAL SELECT nama FROM menu WHERE id = 1;
```
~ explain format = traditional select nama from menu where id = 1 :: Rencananya ditampilkan sebagai tabel
* Tulis `EXPLAIN` di depan perintahnya.
## db-halaman | Data halaman demi halaman | OFFSET, keyset, dan jumlah total. | 7 | limitopt,limit
```sql
SELECT id, nama FROM menu ORDER BY id LIMIT 3 OFFSET 3;
```
```out
id | nama
4  | Nasi goreng
5  | Mi ayam
6  | Roti bakar
```
Rumusnya: `OFFSET = (halaman - 1) × isi per halaman`.
### Masalah OFFSET besar
`LIMIT 20 OFFSET 100000` tetap membaca 100.020 baris, lalu membuang 100.000 di antaranya. Selain itu, kalau ada data baru di halaman pertama, isi halaman berikutnya bergeser dan ada yang tampil dua kali.
### Keyset: lanjut dari yang terakhir
Ingat `id` terakhir, lalu ambil sesudahnya:
```sql
SELECT id, nama FROM menu WHERE id > 3 ORDER BY id LIMIT 3;
```
```out
id | nama
4  | Nasi goreng
5  | Mi ayam
6  | Roti bakar
```
Langsung melompat lewat index, jadi secepat halaman pertama. Cocok untuk tombol “Muat lagi”. Kekurangannya, tidak bisa langsung ke halaman 57.
### Kalau urutannya bukan id
Tambahkan `id` sebagai penentu, supaya urutannya selalu pasti:
```sql
SELECT id, nama, harga FROM menu
WHERE (harga, id) > (12000, 3)
ORDER BY harga, id
LIMIT 3;
```
```out
id | nama          | harga
7  | Pisang goreng | 12000
6  | Roti bakar    | 15000
1  | Kopi susu     | 18000
```
Artinya: lanjutkan setelah baris dengan harga 12.000 dan `id` 3. Pisang goreng yang harganya sama tidak terlewat.
### Ada halaman berikutnya?
Ambil satu lebih banyak dari yang ditampilkan. Kalau butuh 20, minta 21. Kalau dapat 21, berarti masih ada, dan yang terakhir jangan ditampilkan. Ini lebih murah daripada `COUNT(*)`.
Tutorial lama memakai `SQL_CALC_FOUND_ROWS`. Cara itu sudah tidak disarankan.
?? db-halaman-lanjut | perbaiki | Muat lagi yang lambat | 25
Ganti `OFFSET` dengan syarat `id > 100000`.
```start
SELECT id, kota FROM kunjungan
ORDER BY id
LIMIT 20 OFFSET 100000;
```
```solve
SELECT id, kota FROM kunjungan
WHERE id > 100000
ORDER BY id
LIMIT 20;
```
~ where id > 100000 order by id limit 20 :: Dilanjutkan dari id terakhir
!~ offset :: OFFSET tidak dipakai lagi
* `WHERE` ditulis sebelum `ORDER BY`.
