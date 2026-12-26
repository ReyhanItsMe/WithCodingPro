# Merancang tabel
## db-buat-tabel | Membuat tabel | CREATE TABLE dari awal. | 8 | create,autoinc,charset
```sql
CREATE TABLE karyawan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  mulai_kerja DATE NOT NULL,
  aktif BOOLEAN NOT NULL DEFAULT TRUE
);
DESCRIBE karyawan;
```
```out
Field       | Type         | Null | Key | Default | Extra
id          | int          | NO   | PRI | NULL    | auto_increment
nama        | varchar(100) | NO   |     | NULL    | 
mulai_kerja | date         | NO   |     | NULL    | 
aktif       | tinyint(1)   | NO   |     | 1       | 
```
Setiap baris berisi nama kolom, jenisnya, lalu aturannya. Pisahkan dengan koma, dan jangan beri koma di baris terakhir. `BOOLEAN` disimpan sebagai `TINYINT(1)`, jadi `TRUE` tampil sebagai 1.
### Memilih nama
- Huruf kecil dengan garis bawah: `mulai_kerja`.
- Jelas dan konsisten. Pilih satu bahasa.
- Kolom penghubung memakai nama tabel ditambah `_id`: `kategori_id`.
- Hindari kata SQL seperti `order`, `group`, `rank`, dan `key`.
### Primary key
Setiap tabel butuh pengenal yang tidak pernah berubah.
: INT AUTO_INCREMENT :: Kecil dan cepat. Cukup sampai 2,1 miliar baris.
: BIGINT UNSIGNED AUTO_INCREMENT :: Untuk tabel yang bisa sangat besar, seperti catatan kejadian.
: UUID :: Nomor acak yang bisa dibuat di mana saja dan tidak bisa ditebak, tetapi lebih besar dan lebih lambat.
Jangan memakai email atau nomor telepon. Keduanya bisa berganti.
### Kalau tabelnya sudah ada
```sql
CREATE TABLE menu (id INT PRIMARY KEY);
```
```out
ERROR 1050 (42S01): Table 'menu' already exists
```
```sql
CREATE TABLE IF NOT EXISTS menu (id INT PRIMARY KEY);
SELECT COUNT(*) AS isi_lama_tetap FROM menu;
```
```out
isi_lama_tetap
8
```
`IF NOT EXISTS` hanya melewati. Susunan tabel yang lama **tidak** disesuaikan.
### Melihat kembali perintahnya
```sql
SHOW CREATE TABLE kategori;
```
```out
kategori
CREATE TABLE `kategori` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nama` varchar(50) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nama` (`nama`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
```
: ENGINE=InnoDB :: Mesin penyimpanan bawaan. Mendukung transaksi dan `FOREIGN KEY`.
: utf8mb4 :: Semua huruf dan emoji. Yang lama bernama `utf8` hanya mendukung sebagian, jadi hindari.
### Membuang tabel
`DROP TABLE karyawan;` membuang tabel beserta isinya, tanpa pertanyaan. Tambahkan `IF EXISTS` di berkas yang dijalankan berulang.
! You have an error in your SQL syntax … near ')' at line 4 | Ada yang salah tepat **sebelum** tanda itu. | Biasanya koma berlebih di kolom terakhir. | Hapus koma sebelum kurung tutup.
?? db-buat-tabel-meja | tulis | Tabel meja | 25
Buat tabel `meja` berisi `id` (INT, bertambah otomatis, primary key), `nama` (VARCHAR(20), wajib), dan `kursi` (INT, wajib, bawaan 4).
```solve
CREATE TABLE meja (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(20) NOT NULL,
  kursi INT NOT NULL DEFAULT 4
);
```
~ create table meja ( id int auto_increment primary key , :: id otomatis dan menjadi primary key
~ nama varchar( 20 ) not null , :: nama wajib diisi
~ kursi int not null default 4 ) :: kursi bawaannya 4
* Urutan aturannya: jenis, `NOT NULL`, lalu `DEFAULT`.
## db-tipe | Memilih jenis kolom | Angka, uang, teks, waktu, dan pilihan. | 10 | types,integer,decimal,varchar,datetypes,enum
Jenis yang tepat membuat data benar, hemat, dan cepat.
### Angka
: TINYINT :: -128 sampai 127.
: INT :: Sampai sekitar 2,1 miliar.
: BIGINT :: Sangat besar.
: UNSIGNED :: Tidak menerima minus, sehingga batas atasnya dua kali lipat.
: DECIMAL(12, 2) :: Pecahan **tepat**. 12 angka, 2 di antaranya di belakang koma.
: DOUBLE :: Pecahan perkiraan. Untuk pengukuran, bukan uang.
### Mengapa uang tidak boleh DOUBLE?
```sql
CREATE TABLE uji_uang (perkiraan DOUBLE, tepat DECIMAL(12, 2));
INSERT INTO uji_uang VALUES (0.1, 0.1), (0.2, 0.2);
SELECT SUM(perkiraan) AS perkiraan, SUM(tepat) AS tepat,
       SUM(perkiraan) = 0.3 AS cocok_1, SUM(tepat) = 0.3 AS cocok_2
FROM uji_uang;
```
```out
perkiraan           | tepat | cocok_1 | cocok_2
0.30000000000000004 | 0.30  | 0       | 1
```
Selisihnya kecil, tetapi laporan keuangan tidak akan pernah cocok. Untuk rupiah tanpa sen, `INT` atau `BIGINT` paling sederhana.
### Teks
: VARCHAR(100) :: Paling panjang 100 huruf. Pilihan utama untuk nama, email, dan judul.
: CHAR(2) :: Panjang tetap, seperti kode negara.
: TEXT :: Tulisan panjang, sampai 65.535 byte. `MEDIUMTEXT` sampai 16 MB.
Nomor telepon dan kode pos adalah **teks**. Kalau disimpan sebagai angka, nol di depannya hilang.
```sql
CREATE TABLE uji_teks (kode VARCHAR(3));
INSERT INTO uji_teks VALUES ('ABCD');
```
```out
ERROR 1406 (22001): Data too long for column 'kode' at row 1
```
Teks yang terlalu panjang ditolak. Di MySQL lama teksnya dipotong diam-diam.
### Waktu
: DATE :: Tanggal saja, seperti tanggal lahir.
: DATETIME :: Tanggal dan jam, disimpan apa adanya.
: TIMESTAMP :: Disimpan dalam UTC dan ditampilkan menurut zona sambungan. Hanya sampai Januari 2038.
Untuk aplikasi baru, `DATETIME` berisi UTC adalah pilihan yang aman.
```sql
CREATE TABLE catatan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  isi TEXT NOT NULL,
  dibuat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  diubah DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```
`diubah` diisi ulang sendiri setiap kali barisnya berubah.
### Pilihan terbatas
```sql
INSERT INTO pesanan (status) VALUES ('terbang');
```
```out
ERROR 1265 (01000): Data truncated for column 'status' at row 1
```
Pesan `Data truncated` di sini berarti pilihannya tidak ada di daftar.
: ENUM('baru', 'selesai') :: Hanya menerima yang ada di daftar. Menambah pilihan berarti mengubah tabel.
: Tabel tersendiri :: Lebih baik kalau pilihannya sering bertambah atau punya keterangan lain.
### Gambar dan berkas
Simpan berkasnya di folder atau penyimpanan awan. Di database cukup nama berkasnya, dengan `VARCHAR(255)`.
! Data too long for column 'nama' at row 1 | Isinya melebihi batas kolom. | `VARCHAR` terlalu pendek, atau isiannya tidak diperiksa. | Periksa panjangnya di program, atau perbesar kolomnya.
! Out of range value for column 'id' | Angkanya terlalu besar. | Jenis kolomnya terlalu kecil. | Ganti menjadi `BIGINT`.
?? db-tipe-uang | perbaiki | Uang yang meleset | 20
Ganti jenis kolom `total` supaya uang dengan dua angka di belakang koma tersimpan tepat, paling banyak 12 angka.
```start
CREATE TABLE tagihan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  total DOUBLE NOT NULL
);
```
```solve
CREATE TABLE tagihan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  total DECIMAL(12, 2) NOT NULL
);
```
~ total decimal( 12 , 2 ) not null :: Uang disimpan dengan tepat
* Angka pertama jumlah seluruhnya, angka kedua di belakang koma.
?? db-tipe-telepon | perbaiki | Nol yang hilang | 20
Nomor `0812…` tersimpan tanpa nol di depan. Ganti jenisnya menjadi teks paling panjang 20.
```start
CREATE TABLE kontak (
  nama VARCHAR(100) NOT NULL,
  telepon BIGINT NOT NULL
);
```
```solve
CREATE TABLE kontak (
  nama VARCHAR(100) NOT NULL,
  telepon VARCHAR(20) NOT NULL
);
```
~ telepon varchar( 20 ) not null :: Nomor disimpan sebagai teks
* Nomor telepon tidak pernah dijumlahkan.
## db-batasan | Aturan yang menjaga data | NOT NULL, UNIQUE, CHECK, dan DEFAULT. | 8 | constraints,check,unique
Program bisa salah, dan bisa ada dua program yang memakai database yang sama. Aturan di tabel berlaku untuk semuanya.
```sql
CREATE TABLE voucher (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kode VARCHAR(20) NOT NULL UNIQUE,
  persen TINYINT NOT NULL,
  mulai DATE NOT NULL,
  selesai DATE NOT NULL,
  CONSTRAINT persen_wajar CHECK (persen BETWEEN 1 AND 100),
  CONSTRAINT tanggal_urut CHECK (selesai >= mulai)
);
INSERT INTO voucher (kode, persen, mulai, selesai) VALUES ('HEMAT', 10, '2026-12-01', '2026-12-31');
INSERT INTO voucher (kode, persen, mulai, selesai) VALUES ('hemat', 20, '2026-12-01', '2026-12-31');
INSERT INTO voucher (kode, persen, mulai, selesai) VALUES ('GILA', 120, '2026-12-01', '2026-12-31');
INSERT INTO voucher (kode, persen, mulai, selesai) VALUES ('MUNDUR', 10, '2026-12-31', '2026-12-01');
```
```out
ERROR 1062 (23000): Duplicate entry 'hemat' for key 'voucher.kode'

ERROR 3819 (HY000): Check constraint 'persen_wajar' is violated.

ERROR 3819 (HY000): Check constraint 'tanggal_urut' is violated.
```
: UNIQUE :: Tidak boleh sama. `hemat` ditolak karena huruf besar dan kecil dianggap sama.
: CHECK :: Harus memenuhi syarat. Boleh melibatkan beberapa kolom.
: CONSTRAINT nama :: Memberi nama, supaya pesan kesalahannya mudah dikenali.
### Unik untuk gabungan kolom
Satu meja boleh dipesan berkali-kali, asalkan jamnya berbeda.
```sql
CREATE TABLE reservasi (
  id INT AUTO_INCREMENT PRIMARY KEY,
  meja INT NOT NULL,
  jam DATETIME NOT NULL,
  UNIQUE KEY satu_meja_satu_jam (meja, jam)
);
INSERT INTO reservasi (meja, jam) VALUES (1, '2026-12-24 19:00'), (2, '2026-12-24 19:00');
INSERT INTO reservasi (meja, jam) VALUES (1, '2026-12-24 19:00');
```
```out
ERROR 1062 (23000): Duplicate entry '1-2026-12-24 19:00:00' for key 'reservasi.satu_meja_satu_jam'
```
Memeriksa dulu dengan `SELECT` tidak cukup. Dua orang bisa memeriksa bersamaan dan sama-sama melihat meja kosong. `UNIQUE` menolak yang kedua dengan pasti.
### UNIQUE dan NULL
Kolom `UNIQUE` tetap boleh berisi banyak `NULL`, karena yang tidak diketahui tidak pernah dianggap sama. Itu sebabnya beberapa pelanggan boleh tanpa email.
### Aturan di mana?
- **Database**: aturan yang tidak boleh dilanggar dalam keadaan apa pun.
- **Program**: pesan yang ramah, dan aturan yang sering berubah.
Pakai keduanya.
! Check constraint 'persen_wajar' is violated. | Isinya melanggar `CHECK`. | Data dari program tidak diperiksa. | Tangkap kesalahan ini, lalu tampilkan pesan yang jelas.
?? db-batasan-nilai | tulis | Ulasan bintang | 30
Buat tabel `ulasan` berisi `id` (INT, bertambah otomatis, primary key) dan `bintang` (TINYINT, wajib) dengan `CHECK (bintang BETWEEN 1 AND 5)` langsung di kolomnya.
```solve
CREATE TABLE ulasan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bintang TINYINT NOT NULL CHECK (bintang BETWEEN 1 AND 5)
);
```
~ create table ulasan ( id int auto_increment primary key , :: id otomatis
~ bintang tinyint not null check ( bintang between 1 and 5 ) :: Bintang hanya 1 sampai 5
* `CHECK` ditulis setelah `NOT NULL`.
?? db-batasan-unik | isi | Satu ulasan per orang | 25
Lengkapi supaya satu pelanggan hanya bisa menyukai satu menu satu kali.
```start
CREATE TABLE suka (
  pelanggan_id INT NOT NULL,
  menu_id INT NOT NULL,
  ___ KEY sekali_saja (___, ___)
);
```
```solve
CREATE TABLE suka (
  pelanggan_id INT NOT NULL,
  menu_id INT NOT NULL,
  UNIQUE KEY sekali_saja (pelanggan_id, menu_id)
);
```
~ unique key sekali_saja ( pelanggan_id , menu_id ) :: Gabungan keduanya unik
* Tulis kedua kolom di dalam kurung, dengan urutan yang sama seperti di atas.
## db-relasi | Hubungan antartabel | Satu ke banyak, banyak ke banyak, dan satu ke satu. | 11 | foreignkey,fktut,fkactions
### Satu ke banyak
Satu kategori punya banyak menu, dan satu menu hanya punya satu kategori. Simpan `id` di sisi yang **banyak**.
```sql
CREATE TABLE cabang (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(50) NOT NULL
);
CREATE TABLE pegawai (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cabang_id INT NOT NULL,
  nama VARCHAR(100) NOT NULL,
  FOREIGN KEY (cabang_id) REFERENCES cabang(id)
);
INSERT INTO pegawai (cabang_id, nama) VALUES (7, 'Joko');
```
```out
ERROR 1452 (23000): Cannot add or update a child row: a foreign key constraint fails (`kedai`.`pegawai`, CONSTRAINT `pegawai_ibfk_1` FOREIGN KEY (`cabang_id`) REFERENCES `cabang` (`id`))
```
Ditolak, karena cabang nomor 7 tidak ada. `FOREIGN KEY` menjamin tidak ada pegawai tanpa cabang yang benar.
### Banyak ke banyak
Satu pesanan berisi banyak menu, dan satu menu ada di banyak pesanan. Kedua tabel tidak bisa menyimpan `id` satu sama lain. Buat **tabel penghubung**:
```text
pesanan ──< pesanan_item >── menu
```
Itulah gunanya `pesanan_item`. Di sana juga tempat keterangan tentang hubungannya, seperti `jumlah` dan `harga_satuan`.
Primary key-nya gabungan dua kolom, `(pesanan_id, menu_id)`, sehingga satu menu hanya tercatat sekali di setiap pesanan.
### Satu ke satu
Pisahkan keterangan yang jarang dipakai atau rahasia ke tabel lain, dengan `id` yang sama:
```sql
CREATE TABLE pelanggan_alamat (
  pelanggan_id INT PRIMARY KEY,
  alamat TEXT NOT NULL,
  FOREIGN KEY (pelanggan_id) REFERENCES pelanggan(id) ON DELETE CASCADE
);
INSERT INTO pelanggan_alamat VALUES (1, 'Jalan Melati 5');
INSERT INTO pelanggan_alamat VALUES (1, 'Jalan Mawar 9');
```
```out
ERROR 1062 (23000): Duplicate entry '1' for key 'pelanggan_alamat.PRIMARY'
```
### Data bertingkat
Kolom yang menunjuk ke tabelnya sendiri:
```sql
CREATE TABLE komentar (
  id INT PRIMARY KEY,
  induk_id INT NULL,
  isi VARCHAR(100) NOT NULL,
  FOREIGN KEY (induk_id) REFERENCES komentar(id)
);
INSERT INTO komentar VALUES (1, NULL, 'Enak!'), (2, 1, 'Setuju'), (3, 2, 'Sama'), (4, NULL, 'Kapan buka?');
WITH RECURSIVE pohon AS (
  SELECT id, isi, 0 AS tingkat, CAST(LPAD(id, 4, '0') AS CHAR(200)) AS jalur FROM komentar WHERE induk_id IS NULL
  UNION ALL
  SELECT k.id, k.isi, p.tingkat + 1, CONCAT(p.jalur, '/', LPAD(k.id, 4, '0'))
  FROM komentar AS k JOIN pohon AS p ON p.id = k.induk_id
)
SELECT CONCAT(REPEAT('- ', tingkat), isi) AS komentar FROM pohon ORDER BY jalur;
```
```out
komentar
Enak!
- Setuju
- - Sama
Kapan buka?
```
### Menggambar dulu
Sebelum menulis SQL, tulis benda-benda di aplikasimu dan hubungannya dalam kalimat. Setiap “banyak ke banyak” butuh tabel sendiri.
! Failed to add the foreign key constraint | Kedua kolom tidak cocok. | Jenisnya berbeda, misalnya `INT` dan `BIGINT`, atau yang dituju belum punya index. | Samakan jenisnya persis, termasuk `UNSIGNED`.
! Cannot add or update a child row | Yang ditunjuk tidak ada. | Data induknya belum dibuat. | Tambahkan induknya lebih dulu.
?? db-relasi-hubung | isi | Menghubungkan ulasan | 25
Lengkapi supaya `menu_id` selalu menunjuk menu yang ada, dan ulasannya ikut terhapus bersama menunya.
```start
CREATE TABLE ulasan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  menu_id INT NOT NULL,
  isi TEXT NOT NULL,
  ___ (menu_id) ___ menu(id) ON DELETE ___
);
```
```solve
CREATE TABLE ulasan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  menu_id INT NOT NULL,
  isi TEXT NOT NULL,
  FOREIGN KEY (menu_id) REFERENCES menu(id) ON DELETE CASCADE
);
```
~ foreign key ( menu_id ) references menu( id ) :: Terhubung ke tabel menu
~ on delete cascade :: Ikut terhapus
* Ikut terhapus berarti “mengalir ke bawah”.
?? db-relasi-banyak | tulis | Menu dan label | 30
Satu menu bisa punya banyak label, dan satu label dipakai banyak menu. Buat tabel `menu_label` berisi `menu_id` (INT, wajib) dan `label_id` (INT, wajib), dengan primary key gabungan `(menu_id, label_id)`.
```solve
CREATE TABLE menu_label (
  menu_id INT NOT NULL,
  label_id INT NOT NULL,
  PRIMARY KEY (menu_id, label_id)
);
```
~ create table menu_label ( menu_id int not null , label_id int not null , :: Kedua kolom penghubung ada
~ primary key ( menu_id , label_id ) :: Pasangannya hanya boleh sekali
* Primary key gabungan ditulis di baris tersendiri.
## db-normal | Merapikan susunan data | Menghindari data yang berulang. | 9 | normalize,fktut
Ini tabel pertama yang biasa dibuat orang:
```text
pesanan
id | pembeli | email          | menu                | total
1  | Sabrina    | sabrina@contoh.id | Kopi susu, Roti     | 51000
3  | Sabrina    | sabrina@contoh.id | Kopi susu           | 18000
```
Masalahnya:
- Sabrina mengganti email, lalu semua barisnya harus diubah. Satu terlewat, datanya bertentangan.
- “Berapa Roti yang terjual?” tidak bisa dihitung, karena nama menu digabung dalam satu teks.
- Pesanan dihapus, lalu data Sabrina ikut hilang.
Merapikannya disebut **normalisasi**.
### Aturan 1: satu kotak, satu nilai
```banding sql
CREATE TABLE pesanan (
  id INT PRIMARY KEY,
  menu VARCHAR(255) -- 'Kopi susu, Roti'
);
---
CREATE TABLE pesanan_item (
  pesanan_id INT NOT NULL,
  menu_id INT NOT NULL,
  jumlah INT NOT NULL,
  PRIMARY KEY (pesanan_id, menu_id)
);
---
Daftar di dalam satu kolom tidak bisa dihitung, dihubungkan, atau diindex. Kolom `menu1`, `menu2`, dan `menu3` juga sama buruknya.
```
### Aturan 2: bergantung pada seluruh primary key
Di `pesanan_item`, kuncinya `(pesanan_id, menu_id)`. Nama menu hanya bergantung pada `menu_id`, jadi tempatnya di tabel `menu`.
### Aturan 3: tidak bergantung pada kolom biasa
Kalau `pesanan` menyimpan `pelanggan_id` dan `email`, maka `email` bergantung pada pelanggan, bukan pada pesanan. Pindahkan ke `pelanggan`.
Cara mudah mengingatnya: setiap keterangan bergantung pada **kuncinya, seluruh kuncinya, dan hanya kuncinya**.
### Yang sengaja diulang
`harga_satuan` di `pesanan_item` terlihat seperti pengulangan, padahal bukan. Itu harga **saat dibeli**. Coba naikkan harganya:
```sql
UPDATE menu SET harga = 21000 WHERE id = 1;
SELECT m.nama, m.harga AS harga_sekarang, i.harga_satuan AS harga_saat_dibeli
FROM pesanan_item AS i JOIN menu AS m ON m.id = i.menu_id
WHERE i.pesanan_id = 3;
```
```out
nama      | harga_sekarang | harga_saat_dibeli
Kopi susu | 21000          | 18000
```
Struk lama tetap benar. Hal yang sama berlaku untuk alamat pengiriman.
### Boleh melanggar?
Kadang total disimpan supaya laporan cepat. Lakukan setelah terbukti lambat, dan tentukan siapa yang memperbaruinya. Mulailah dari susunan yang rapi.
?? db-normal-pisah | tulis | Memisahkan penerbit | 30
Tabel `buku` mengulang nama dan kota penerbit di setiap baris. Buat tabel `penerbit` berisi `id` (INT, bertambah otomatis, primary key), `nama` (VARCHAR(100), wajib, unik), dan `kota` (VARCHAR(50), boleh kosong).
```solve
CREATE TABLE penerbit (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL UNIQUE,
  kota VARCHAR(50)
);
```
~ create table penerbit ( id int auto_increment primary key , :: Punya id sendiri
~ nama varchar( 100 ) not null unique , :: Nama wajib dan unik
~ kota varchar( 50 ) :: Kota ada
!~ kota varchar( 50 ) not null :: Kota boleh kosong
* Kolom yang boleh kosong tidak perlu aturan tambahan.
## db-alter | Mengubah tabel | Menambah kolom tanpa kehilangan data. | 8 | alter,onlineddl
```sql
ALTER TABLE pelanggan ADD COLUMN poin INT NOT NULL DEFAULT 0 AFTER nama;
SELECT * FROM pelanggan LIMIT 2;
```
```out
id | nama | poin | email          | kota
1  | Sabrina | 0    | sabrina@contoh.id | Bandung
2  | Budi | 0    | budi@contoh.id | Jakarta
```
Baris lama langsung mendapat nilai bawaan. Tanpa `DEFAULT`, kolom `NOT NULL` diisi 0 atau teks kosong.
: ADD COLUMN x … :: Menambah kolom.
: MODIFY COLUMN x … :: Mengubah jenis atau aturannya. Tulis lengkap, karena yang tidak ditulis akan **hilang**.
: RENAME COLUMN a TO b :: Mengganti nama.
: DROP COLUMN x :: Membuang kolom beserta isinya.
: ADD CONSTRAINT, ADD INDEX :: Menambah aturan atau index.
### Jebakan MODIFY
```sql
ALTER TABLE menu MODIFY COLUMN stok BIGINT;
SHOW COLUMNS FROM menu LIKE 'stok';
```
```out
Field | Type   | Null | Key | Default | Extra
stok  | bigint | YES  |     | NULL    | 
```
`NOT NULL` dan `DEFAULT 0` hilang karena tidak ditulis ulang. Yang benar:
```sql
ALTER TABLE menu MODIFY COLUMN stok BIGINT NOT NULL DEFAULT 0;
SHOW COLUMNS FROM menu LIKE 'stok';
```
```out
Field | Type   | Null | Key | Default | Extra
stok  | bigint | NO   |     | 0       | 
```
### Kalau datanya tidak cocok
```sql
ALTER TABLE pelanggan MODIFY COLUMN kota VARCHAR(50) NOT NULL;
```
```out
ERROR 1138 (22004): Invalid use of NULL value
```
Dewi tidak punya kota, jadi ditolak. Isi dulu yang kosong, baru ubah tabelnya.
### Mengubah tabel yang sedang dipakai
Banyak perubahan, seperti menambah kolom, selesai seketika. Mengubah jenis kolom menyalin seluruh tabel dan bisa lama. Untuk mengganti nama kolom tanpa mematikan aplikasi:
1. Tambah kolom baru.
2. Program menulis ke keduanya.
3. Salin isi lama.
4. Program hanya membaca yang baru.
5. Buang kolom lama.
### Simpan setiap perubahan
Jangan mengubah tabel langsung di server. Tulis di berkas bernomor, seperti `003_tambah_poin.sql`, dan simpan di Git. Ini disebut **migrasi**. Komputer temanmu dan server akan punya tabel yang sama persis.
> `ALTER TABLE` tidak bisa dibatalkan dengan `ROLLBACK`. Buat cadangan lebih dulu.
?? db-alter-tambah | tulis | Kolom deskripsi | 20
Tambahkan kolom `deskripsi` berjenis `TEXT` yang boleh kosong (`NULL`) ke tabel `menu`.
```solve
ALTER TABLE menu ADD COLUMN deskripsi TEXT NULL;
```
~ alter table menu add column deskripsi text null :: Kolomnya ditambahkan
* Mengubah tabel diawali `ALTER TABLE`.
?? db-alter-lengkap | perbaiki | Aturan yang hilang | 25
Perintah ini membuang `NOT NULL` dari kolom `nama`. Tambahkan kembali.
```start
ALTER TABLE pelanggan MODIFY COLUMN nama VARCHAR(150);
```
```solve
ALTER TABLE pelanggan MODIFY COLUMN nama VARCHAR(150) NOT NULL;
```
~ modify column nama varchar( 150 ) not null :: Aturannya ditulis ulang
* `MODIFY` menganggap yang tidak ditulis memang tidak diinginkan.
## db-json | Kolom JSON | Data yang bentuknya tidak tetap. | 8 | json,jsonfunc,generated
Kadang setiap barang punya keterangan berbeda. Kopi punya tingkat manis, kaus punya ukuran. Kolom `JSON` menampungnya.
```sql
ALTER TABLE menu ADD COLUMN pilihan JSON NULL;
UPDATE menu SET pilihan = '{"es": true, "gula": ["normal", "sedikit"], "ukuran": "besar"}' WHERE id = 1;
UPDATE menu SET pilihan = JSON_OBJECT('es', FALSE, 'pedas', 3) WHERE id = 4;

SELECT nama, pilihan->>'$.ukuran' AS ukuran, pilihan->>'$.gula[0]' AS gula, pilihan->'$.pedas' AS pedas
FROM menu WHERE pilihan IS NOT NULL;
```
```out
nama        | ukuran | gula   | pedas
Kopi susu   | besar  | normal | NULL
Nasi goreng | NULL   | NULL   | 3
```
: -> :: Mengambil isi dalam bentuk JSON. Teksnya masih berkutip.
: ->> :: Mengambil isi sebagai teks biasa.
: $.gula[0] :: Alamatnya. `$` adalah seluruh isi, dan array dimulai dari 0.
### Bentuknya diperiksa
```sql
UPDATE menu SET pilihan = '{es: true}' WHERE id = 2;
```
```out
ERROR 3140 (22032): Invalid JSON text: "Missing a name for object member." at position 1 in value for column 'menu.pilihan'.
```
### Mengubah sebagian
```sql
UPDATE menu SET pilihan = JSON_SET(pilihan, '$.es', FALSE, '$.kafein', TRUE) WHERE id = 1;
SELECT pilihan FROM menu WHERE id = 1;
```
```out
pilihan
{"es": false, "gula": ["normal", "sedikit"], "kafein": true, "ukuran": "besar"}
```
: JSON_SET :: Mengisi atau menambah.
: JSON_REMOVE :: Membuang.
: JSON_CONTAINS(x, '"normal"', '$.gula') :: Memeriksa isi array.
### Array menjadi baris
```sql
SELECT m.nama, g.pilihan_gula
FROM menu AS m
JOIN JSON_TABLE(m.pilihan, '$.gula[*]' COLUMNS (pilihan_gula VARCHAR(20) PATH '$')) AS g;
```
```out
nama      | pilihan_gula
Kopi susu | normal
Kopi susu | sedikit
```
### Baris menjadi JSON
```sql
SELECT JSON_ARRAYAGG(JSON_OBJECT('id', id, 'nama', nama)) AS hasil FROM kategori WHERE id <= 2;
```
```out
hasil
[{"id": 2, "nama": "Makanan"}, {"id": 1, "nama": "Minuman"}]
```
### Kapan memakainya?
Cocok untuk pengaturan, data dari layanan lain, atau keterangan yang jarang dicari. **Tidak cocok** untuk yang perlu dihubungkan, dijumlahkan, atau dijaga aturannya. Harga, stok, dan status tetap kolom biasa.
Tanda `->` dan `->>` belum ada di MariaDB. Pakai `JSON_VALUE(pilihan, '$.ukuran')` di sana.
?? db-json-ambil | tulis | Mengambil isi JSON | 25
Tabel `menu` punya kolom JSON bernama `pilihan`. Tampilkan `nama` dan isi `$.ukuran` sebagai teks biasa. Beri nama `ukuran`.
```solve
SELECT nama, pilihan->>'$.ukuran' AS ukuran FROM menu;
```
~ select nama , pilihan ->> '$.ukuran' as ukuran from menu :: Isinya diambil sebagai teks
* Panah dengan dua tanda `>` membuang kutipnya.
