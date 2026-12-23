# Mulai dari sini
## db-dasar | SQL dan MySQL dari nol | Membuat tabel, menyimpan, mencari, dan menggabungkan data. | 35 | my-tutorial,my-create,my-types,my-select,my-join,my-group,my-index,my-transaction,my-fk,my-explain
**Database** menyimpan data dengan rapi dan aman, walaupun ribuan orang memakainya bersamaan. **MySQL** adalah salah satu program database. **SQL** adalah bahasa untuk berbicara dengannya.
: Tabel :: Seperti lembar kerja, misalnya `menu`.
: Baris :: Satu data, misalnya satu menu.
: Kolom :: Satu jenis keterangan, misalnya `harga`. Setiap kolom punya jenis tetap.
### Memasang
Pasang MySQL 8.4 atau 9.7, keduanya LTS. Pilihan yang mudah: Laragon di Windows, atau Docker.
```bash
docker run --name kedai-db -e MYSQL_ROOT_PASSWORD=belajar -p 3306:3306 -d mysql:8.4
docker exec -it kedai-db mysql -uroot -p
```
Setelah masuk, buat tempat untuk tabelmu:
```sql
CREATE DATABASE kedai CHARACTER SET utf8mb4;
USE kedai;
```
`utf8mb4` mendukung semua huruf, termasuk emoji.
### Membuat tabel
```sql
CREATE TABLE menu (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL UNIQUE,
  jenis VARCHAR(20) NOT NULL,
  harga INT NOT NULL CHECK (harga >= 0),
  stok INT NOT NULL DEFAULT 0
);
```
: INT :: Bilangan bulat. Cocok untuk harga dalam rupiah.
: VARCHAR(100) :: Teks paling panjang 100 huruf.
: PRIMARY KEY :: Pengenal unik setiap baris.
: AUTO_INCREMENT :: Nomornya diisi otomatis.
: NOT NULL :: Wajib diisi.
: UNIQUE :: Tidak boleh ada yang sama.
: CHECK :: Nilainya harus memenuhi syarat.
: DEFAULT 0 :: Nilai kalau tidak diisi.
Jenis lain yang sering dipakai: `DECIMAL(12,2)` untuk uang dengan sen, `DATETIME` untuk waktu, `TEXT` untuk tulisan panjang, dan `BOOLEAN` untuk ya atau tidak.
> Jangan memakai `FLOAT` atau `DOUBLE` untuk uang. Keduanya menyimpan nilai perkiraan, sehingga jumlahnya bisa meleset.
### Menambah data
```sql
INSERT INTO menu (nama, jenis, harga, stok) VALUES
  ('Kopi susu', 'minuman', 18000, 20),
  ('Teh melati', 'minuman', 10000, 35),
  ('Roti bakar', 'makanan', 15000, 0),
  ('Pisang goreng', 'makanan', 12000, 8);
```
Teks memakai kutip **satu**. Kolom `id` tidak ditulis karena diisi otomatis.
### Membaca data
```sql
SELECT nama, harga FROM menu WHERE stok > 0 ORDER BY harga DESC;
```
```out
nama          | harga
Kopi susu     | 18000
Pisang goreng | 12000
Teh melati    | 10000
```
: SELECT nama, harga :: Kolom yang ditampilkan.
: FROM menu :: Dari tabel mana.
: WHERE stok > 0 :: Baris mana saja.
: ORDER BY harga DESC :: Urutan. `ASC` naik, `DESC` turun.
Tanpa `ORDER BY`, urutannya tidak dijamin, walaupun kelihatannya selalu sama. `SELECT *` mengambil semua kolom. Itu berguna saat mencoba, tetapi di program tulis kolom yang dibutuhkan saja.
### Syarat pencarian
```sql
SELECT nama FROM menu
WHERE jenis = 'minuman' AND harga BETWEEN 5000 AND 15000;
```
```out
nama
Teh melati
```
```sql
SELECT nama FROM menu WHERE nama LIKE '%goreng%' OR nama IN ('Kopi susu') ORDER BY nama;
```
```out
nama
Kopi susu
Pisang goreng
```
: = :: Sama dengan. Bukan `==`.
: <> :: Tidak sama dengan.
: LIKE '%kopi%' :: Mengandung “kopi”. `%` berarti apa saja.
: IN (1, 2) :: Salah satu dari daftar.
: IS NULL :: Kosong. `= NULL` tidak pernah benar.
### Mengubah dan menghapus
```sql
UPDATE menu SET stok = stok - 1 WHERE id = 1;
DELETE FROM menu WHERE id = 3;
SELECT id, nama, stok FROM menu ORDER BY id;
```
```out
id | nama          | stok
1  | Kopi susu     | 19
2  | Teh melati    | 35
4  | Pisang goreng | 8
```
Nomor 3 tidak dipakai ulang, dan itu normal.
> `UPDATE` dan `DELETE` tanpa `WHERE` mengenai **semua** baris. Jalankan dulu `SELECT` dengan `WHERE` yang sama, baru ganti perintahnya.
### Menghubungkan dua tabel
Jangan menulis nama menu di setiap pesanan. Simpan `id`-nya saja, supaya nama hanya ada di satu tempat.
```sql
CREATE TABLE pesanan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  menu_id INT NOT NULL,
  jumlah INT NOT NULL,
  harga_satuan INT NOT NULL,
  FOREIGN KEY (menu_id) REFERENCES menu(id)
);
INSERT INTO pesanan (menu_id, jumlah, harga_satuan) VALUES (1, 2, 18000), (4, 3, 12000), (1, 1, 18000);
```
`FOREIGN KEY` menjamin `menu_id` selalu menunjuk menu yang ada. Menu yang pernah dipesan juga tidak bisa dihapus begitu saja.
`harga_satuan` sengaja disalin. Kalau harga menu naik besok, catatan pesanan hari ini tidak boleh ikut berubah.
### JOIN
```sql
SELECT p.id, m.nama, p.jumlah * p.harga_satuan AS subtotal
FROM pesanan AS p
JOIN menu AS m ON m.id = p.menu_id
ORDER BY p.id;
```
```out
id | nama          | subtotal
1  | Kopi susu     | 36000
2  | Pisang goreng | 36000
3  | Kopi susu     | 18000
```
: AS p :: Nama pendek untuk tabel.
: ON m.id = p.menu_id :: Aturan mencocokkan baris.
: JOIN :: Hanya baris yang punya pasangan.
: LEFT JOIN :: Semua baris tabel kiri. Yang tidak punya pasangan diisi `NULL`.
### Merangkum
```sql
SELECT m.nama, COALESCE(SUM(p.jumlah), 0) AS terjual
FROM menu AS m
LEFT JOIN pesanan AS p ON p.menu_id = m.id
GROUP BY m.id, m.nama
ORDER BY terjual DESC, m.nama;
```
```out
nama          | terjual
Kopi susu     | 3
Pisang goreng | 3
Teh melati    | 0
```
`GROUP BY` mengumpulkan baris yang sama, lalu `SUM`, `COUNT`, `AVG`, `MIN`, atau `MAX` menghitung setiap kelompok. `COALESCE` mengganti `NULL` dengan 0.
```sql
SELECT menu_id, COUNT(*) AS kali FROM pesanan GROUP BY menu_id HAVING COUNT(*) > 1;
```
```out
menu_id | kali
1       | 2
```
`WHERE` menyaring baris **sebelum** dikelompokkan. `HAVING` menyaring kelompoknya **setelah** itu.
### Transaksi: semua atau tidak sama sekali
Menyimpan pesanan dan mengurangi stok adalah satu kesatuan. Kalau yang kedua gagal, yang pertama harus batal.
```sql
START TRANSACTION;
UPDATE menu SET stok = stok - 2 WHERE id = 4 AND stok >= 2;
INSERT INTO pesanan (menu_id, jumlah, harga_satuan) VALUES (4, 2, 12000);
COMMIT;
SELECT stok FROM menu WHERE id = 4;
```
```out
stok
6
```
Pakai `ROLLBACK` untuk membatalkan. Syarat `stok >= 2` mencegah stok menjadi minus. Programmu harus memeriksa apakah `UPDATE` itu benar-benar mengubah satu baris. Kalau tidak, batalkan.
### Index: mencari lebih cepat
Tanpa index, MySQL membaca seluruh tabel. Dengan index, MySQL langsung melompat ke tempatnya, seperti daftar istilah di akhir buku.
```sql
CREATE INDEX menu_jenis_harga ON menu (jenis, harga);
```
```sql
EXPLAIN SELECT nama FROM menu WHERE jenis = 'minuman' ORDER BY harga;
```
Kalau kolom `type` pada hasilnya `ALL`, seluruh tabel dibaca. Kalau `ref` atau `range`, index dipakai.
- `PRIMARY KEY` dan `UNIQUE` sudah otomatis punya index.
- Buat index untuk kolom yang sering ada di `WHERE`, `JOIN`, dan `ORDER BY`.
- Jangan membuat index untuk semua kolom. Setiap index memperlambat penyimpanan.
- `LIKE '%kopi'` tidak bisa memakai index, karena awalnya tidak diketahui.
### Halaman per halaman
```sql
SELECT nama FROM menu ORDER BY id LIMIT 2 OFFSET 1;
```
```out
nama
Teh melati
Pisang goreng
```
Untuk data yang sangat banyak, `WHERE id > 100 ORDER BY id LIMIT 20` lebih cepat daripada `OFFSET` besar.
### Aman dari SQL injection
```banding js
db.query("SELECT * FROM menu WHERE nama = '" + nama + "'");
---
db.execute("SELECT * FROM menu WHERE nama = ?", [nama]);
---
Kalau `nama` berisi `' OR '1'='1`, versi pertama menampilkan semua data. Tanda `?` mengirim nilai secara terpisah, sehingga tidak pernah dibaca sebagai perintah.
```
### Cadangan
```bash
mysqldump -uroot -p kedai > kedai.sql
mysql -uroot -p kedai < kedai.sql
```
Cadangan baru bisa dipercaya setelah kamu pernah mencoba mengembalikannya.
### Ringkasan
- Satu tabel untuk satu jenis benda, dan hubungkan dengan `id`.
- Jaga data dengan `NOT NULL`, `UNIQUE`, `CHECK`, dan `FOREIGN KEY`.
- `SELECT`, `WHERE`, `JOIN`, `GROUP BY`, dan `ORDER BY` menyelesaikan sebagian besar kebutuhan.
- Nilai dari pengguna selalu dikirim lewat `?`.
! You have an error in your SQL syntax … near '…' | MySQL bingung mulai dari tulisan yang disebut. | Koma berlebih, atau kutip yang tidak ditutup. | Periksa tepat **sebelum** tulisan itu.
! Duplicate entry 'Kopi susu' for key | Nilai itu sudah ada. | Kolomnya `UNIQUE`. | Ubah data lamanya, atau pakai nama lain.
! Cannot add or update a child row: a foreign key constraint fails | Pasangannya tidak ada. | `menu_id` menunjuk menu yang tidak ada. | Tambahkan menunya lebih dulu.
! Hasil JOIN berlipat ganda | Satu baris punya beberapa pasangan. | Syarat `ON` kurang lengkap. | Periksa kolom yang dicocokkan.
?? db-dasar-tabel | tulis | Tabel pelanggan | 35
Buat tabel `pelanggan` dengan kolom `id` (INT, bertambah otomatis, primary key), `nama` (VARCHAR(100), wajib), dan `email` (VARCHAR(255), wajib, unik). Tulis kata kuncinya dengan urutan seperti di contoh.
```solve
CREATE TABLE pelanggan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE
);
```
~ create table pelanggan ( :: Tabelnya dibuat
~ id int auto_increment primary key :: id otomatis dan menjadi primary key
~ nama varchar( 100 ) not null :: nama wajib diisi
~ email varchar( 255 ) not null unique :: email wajib dan unik
* Pisahkan kolom dengan koma, dan jangan beri koma di akhir.
?? db-dasar-cari | tulis | Menu murah yang tersedia | 30
Tampilkan `nama` dan `harga` dari `menu` yang `stok`-nya lebih dari 0 dan `harga`-nya paling tinggi 15000. Urutkan dari yang termurah.
```solve
SELECT nama, harga FROM menu
WHERE stok > 0 AND harga <= 15000
ORDER BY harga;
```
~ select nama , harga from menu :: Mengambil dua kolom
~ stok > 0 :: Hanya yang tersedia
~ harga <= 15000 :: Paling tinggi 15000
~ order by harga :: Diurutkan menurut harga
!~ harga desc :: Urutannya dari yang termurah
* Gabungkan dua syarat dengan `AND`.
?? db-dasar-bahaya | perbaiki | Semua harga berubah | 30
Perintah ini mengubah harga **seluruh** menu. Batasi hanya untuk menu dengan `id` 2.
```start
UPDATE menu SET harga = 11000;
```
```solve
UPDATE menu SET harga = 11000 WHERE id = 2;
```
~ update menu set harga = 11000 where id = 2 :: Hanya menu nomor 2 yang berubah
* Tambahkan `WHERE` sebelum titik koma.
?? db-dasar-gabung | isi | Pesanan dan namanya | 35
Lengkapi supaya setiap pesanan tampil bersama nama menunya.
```start
SELECT p.id, m.nama
FROM pesanan AS p
___ menu AS m ___ m.id = p.___;
```
```solve
SELECT p.id, m.nama
FROM pesanan AS p
JOIN menu AS m ON m.id = p.menu_id;
```
~ join menu as m on m.id = p.menu_id :: Tabel digabung lewat menu_id
!~ left join :: Memakai JOIN biasa
* Aturan pencocokan ditulis setelah `ON`.
?? db-dasar-rangkum | tulis | Jumlah menu per jenis | 35
Dari tabel `menu`, tampilkan `jenis` dan `COUNT(*) AS banyak`, satu baris untuk setiap jenis.
```solve
SELECT jenis, COUNT(*) AS banyak FROM menu GROUP BY jenis;
```
~ select jenis , count( * ) as banyak from menu :: Menghitung menu
~ group by jenis :: Dikelompokkan menurut jenis
* Kelompoknya mengikuti kolom yang ditampilkan.
