# Mengenal database
## db-apa | Apa itu database? | Tabel, baris, kolom, dan alasan memakainya. | 8 | intro,whatis,sqlglos
Bayangkan kamu mencatat pesanan warung di buku. Saat pesanan baru sepuluh, mudah dicari. Saat sudah sepuluh ribu, kamu kewalahan. **Database** menyimpan data dengan rapi supaya bisa dicari, diubah, dan dihitung dengan cepat.
### Mengapa tidak memakai berkas atau Excel saja?
- Banyak orang bisa menulis bersamaan tanpa saling menimpa.
- Aturan data dijaga, misalnya harga tidak boleh minus.
- Mencari satu data di antara jutaan tetap cepat.
- Kalau listrik mati di tengah proses, data tidak setengah jadi.
### Isi sebuah database
: Database :: Satu wadah untuk satu aplikasi, misalnya `kedai`.
: Tabel :: Seperti satu lembar kerja, misalnya `menu`.
: Kolom :: Satu jenis keterangan, misalnya `harga`. Jenis isinya tetap.
: Baris :: Satu data, misalnya satu menu.
: Primary key :: Pengenal unik setiap baris, biasanya kolom `id`.
Contoh tabel `menu`:
```text
id | nama       | harga | stok
1  | Kopi susu  | 18000 | 20
2  | Teh melati | 10000 | 35
```
### Tabel yang saling terhubung
Tabel `pesanan` tidak menulis nama pembelinya. Yang disimpan hanya nomornya, lalu nomor itu dicari di tabel `pelanggan`. Karena itu database jenis ini disebut **relasional**.
```text
pesanan                       pelanggan
id | pelanggan_id | status    id | nama
1  | 1            | selesai   1  | Sabrina
3  | 1            | selesai   2  | Budi
```
Kalau Sabrina mengganti namanya, cukup satu baris yang diubah.
### MySQL dan SQL
: MySQL :: Program yang menyimpan datanya. Berjalan di latar belakang dan menunggu perintah.
: SQL :: Bahasa untuk memberi perintah.
Ini contoh perintah SQL. Bacanya hampir seperti kalimat: ambil nama dan harga, dari menu, yang harganya di bawah 15.000.
```sql
SELECT nama, harga FROM menu WHERE harga < 15000;
```
### Jenis perintah
: SELECT :: Membaca data.
: INSERT, UPDATE, DELETE :: Menambah, mengubah, dan menghapus data.
: CREATE, ALTER, DROP :: Membuat, mengubah, dan membuang tabel.
: START TRANSACTION, COMMIT, ROLLBACK :: Menyatukan beberapa perubahan.
: GRANT, REVOKE :: Mengatur hak pengguna.
Kamu menyebutkan **apa** yang diinginkan, bukan caranya. MySQL yang memilih jalan tercepat.
### Versi yang dipakai
Materi ini memakai **MySQL 9.7**, versi dukungan panjang (LTS) terbaru. Semua keluaran contoh berasal dari MySQL 9.7.4. Hampir semuanya juga berlaku di MySQL 8.4 dan 8.0, dan bagian yang berbeda selalu disebutkan.
?? db-apa-pilih | isi | Perintah pertama | 15
Lengkapi supaya `nama` diambil dari tabel `menu`.
```start
___ nama ___ menu;
```
```solve
SELECT nama FROM menu;
```
~ select nama from menu :: Kolom nama dibaca dari tabel menu
* Kata pertama berarti “pilih”, kata kedua berarti “dari”.
## db-pasang | Memasang MySQL | Di Windows, Linux, HP, atau tanpa memasang. | 10 | install,client,docker
Pilih satu cara. Semuanya memberi hasil yang sama.
### Windows: Laragon
Laragon memasang MySQL, PHP, dan alat lain sekaligus. Setelah dipasang, tekan **Start All**, lalu buka **Terminal** dan ketik:
```bash
mysql -u root
```
### Linux
```bash
sudo apt install mysql-server
sudo mysql
```
Di Debian, paket yang tersedia adalah `mariadb-server`. MariaDB sangat mirip MySQL dan cocok untuk belajar. Perbedaannya dibahas di akhir kategori ini.
### Docker
Cocok kalau kamu sudah memakai Docker, dan mudah dihapus.
```bash
docker run --name kedai-db -e MYSQL_ROOT_PASSWORD=belajar -p 3306:3306 -d mysql:9.7
docker exec -it kedai-db mysql -uroot -p
```
### HP Android: Termux
```bash
pkg install mariadb
mysqld_safe &
mysql
```
### Tanpa memasang
Cari **DB Fiddle** di browser, lalu pilih MySQL. Tulis pembuatan tabel di kiri dan pertanyaannya di kanan. Datanya hilang kalau tidak disimpan, tetapi cukup untuk berlatih.
### Memakai terminal MySQL
Setelah masuk, tampil tanda `mysql>`. Coba:
```sql
SELECT 'Halo, database!' AS pesan, 2 + 3 AS hasil;
```
```out
pesan           | hasil
Halo, database! | 5
```
- Setiap perintah diakhiri **titik koma**. Kalau lupa, MySQL menunggu dengan tanda `->`. Ketik `;` lalu Enter.
- Kalau terjebak karena kutip belum ditutup, ketik `'` lalu `\c` untuk membatalkan.
- `exit` untuk keluar.
: SHOW DATABASES; :: Daftar database.
: USE kedai; :: Memilih database.
: SHOW TABLES; :: Daftar tabel.
: DESCRIBE menu; :: Kolom sebuah tabel.
### Alat dengan tampilan
Kalau lebih suka mengeklik, pakai **DBeaver**, **HeidiSQL** (Windows), atau **phpMyAdmin**. Tetap pelajari perintahnya, karena itulah yang ditulis di program.
### Huruf besar atau kecil?
`select` dan `SELECT` sama saja. Kebiasaannya, kata SQL ditulis besar supaya mudah dibedakan dari nama tabel. Nama tabel sebaiknya huruf kecil dengan garis bawah, karena di Linux `Menu` dan `menu` dianggap berbeda.
! Can't connect to MySQL server on '127.0.0.1:3306' | MySQL tidak menjawab. | Layanannya belum dinyalakan, atau pintunya bukan 3306. | Nyalakan layanannya, lalu periksa pengaturan pintu.
! Access denied for user 'root'@'localhost' | Kata sandinya salah atau belum ditulis. | Di Linux, root hanya bisa masuk lewat `sudo`. | Coba `sudo mysql`, atau tambahkan `-p`.
! No database selected | MySQL tidak tahu database mana yang dimaksud. | Belum menjalankan `USE`. | Jalankan `USE kedai;` lebih dulu.
?? db-pasang-pilih | tulis | Memilih database | 15
Tulis dua perintah: pilih database `kedai`, lalu tampilkan semua tabelnya.
```solve
USE kedai;
SHOW TABLES;
```
~ use kedai ; :: Database kedai dipilih
~ show tables :: Daftar tabel ditampilkan
* Setiap perintah diakhiri titik koma.
## db-data | Data latihan kedai | Lima tabel yang dipakai di semua materi. | 9 | create,insert,source
Semua contoh memakai data sebuah kedai. Salin perintah di bawah, simpan sebagai `kedai.sql`, lalu jalankan. Kamu belum perlu memahami semuanya, karena cara membuat tabel dibahas di bab tersendiri.
```sql
DROP DATABASE IF EXISTS kedai;
CREATE DATABASE kedai CHARACTER SET utf8mb4;
USE kedai;

CREATE TABLE kategori (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE menu (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kategori_id INT NOT NULL,
  nama VARCHAR(100) NOT NULL UNIQUE,
  harga INT NOT NULL CHECK (harga >= 0),
  stok INT NOT NULL DEFAULT 0 CHECK (stok >= 0),
  FOREIGN KEY (kategori_id) REFERENCES kategori(id)
);

CREATE TABLE pelanggan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE,
  kota VARCHAR(50)
);

CREATE TABLE pesanan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pelanggan_id INT,
  status ENUM('baru', 'selesai', 'batal') NOT NULL DEFAULT 'baru',
  dibuat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (pelanggan_id) REFERENCES pelanggan(id)
);

CREATE TABLE pesanan_item (
  pesanan_id INT NOT NULL,
  menu_id INT NOT NULL,
  jumlah INT NOT NULL CHECK (jumlah > 0),
  harga_satuan INT NOT NULL,
  PRIMARY KEY (pesanan_id, menu_id),
  FOREIGN KEY (pesanan_id) REFERENCES pesanan(id) ON DELETE CASCADE,
  FOREIGN KEY (menu_id) REFERENCES menu(id)
);

INSERT INTO kategori (nama) VALUES ('Minuman'), ('Makanan'), ('Camilan'), ('Paket');

INSERT INTO menu (kategori_id, nama, harga, stok) VALUES
  (1, 'Kopi susu', 18000, 20),
  (1, 'Teh melati', 10000, 35),
  (1, 'Es jeruk', 12000, 0),
  (2, 'Nasi goreng', 25000, 12),
  (2, 'Mi ayam', 20000, 9),
  (3, 'Roti bakar', 15000, 6),
  (3, 'Pisang goreng', 12000, 15),
  (1, 'Matcha latte', 28000, 5);

INSERT INTO pelanggan (nama, email, kota) VALUES
  ('Sabrina', 'sabrina@contoh.id', 'Bandung'),
  ('Budi', 'budi@contoh.id', 'Jakarta'),
  ('Sari', 'sari@contoh.id', 'Bandung'),
  ('Dewi', NULL, NULL),
  ('Eko', 'eko@contoh.id', 'Surabaya');

INSERT INTO pesanan (pelanggan_id, status, dibuat) VALUES
  (1, 'selesai', '2026-12-01 09:15:00'),
  (2, 'selesai', '2026-12-01 12:30:00'),
  (1, 'selesai', '2026-12-02 10:05:00'),
  (3, 'batal', '2026-12-03 16:40:00'),
  (4, 'selesai', '2026-12-05 11:20:00'),
  (1, 'selesai', '2026-12-08 08:50:00'),
  (3, 'baru', '2026-12-08 13:10:00'),
  (NULL, 'baru', '2026-12-09 09:00:00');

INSERT INTO pesanan_item (pesanan_id, menu_id, jumlah, harga_satuan) VALUES
  (1, 1, 2, 18000), (1, 6, 1, 15000),
  (2, 4, 1, 25000), (2, 2, 1, 10000),
  (3, 1, 1, 18000),
  (4, 5, 2, 20000),
  (5, 7, 3, 12000), (5, 2, 2, 10000),
  (6, 1, 1, 18000), (6, 4, 1, 25000),
  (7, 5, 1, 20000), (7, 3, 2, 12000),
  (8, 1, 1, 18000);
```
### Menjalankannya
```bash
mysql -u root -p < kedai.sql
```
Di DBeaver atau phpMyAdmin, tempel di jendela SQL lalu jalankan. Di DB Fiddle, hapus tiga baris pertama.
> Setiap materi dimulai dari data awal ini. Kalau hasilmu berbeda, kemungkinan datanya sudah berubah. Jalankan `kedai.sql` lagi. Perintah `DROP DATABASE` di baris pertama membuang isi lama, jadi pakai hanya untuk latihan.
### Isinya
: kategori :: Kelompok menu. Kategori Paket sengaja belum punya menu.
: menu :: Yang dijual, lengkap dengan harga dan stok.
: pelanggan :: Dewi tidak memberi email dan kota. Eko belum pernah memesan.
: pesanan :: Siapa, kapan, dan statusnya. Pesanan 8 dari tamu tanpa akun.
: pesanan_item :: Isi setiap pesanan. Satu pesanan bisa berisi beberapa menu.
### Memeriksa
```sql
SHOW TABLES;
```
```out
Tables_in_kedai
kategori
menu
pelanggan
pesanan
pesanan_item
```
```sql
DESCRIBE menu;
```
```out
Field       | Type         | Null | Key | Default | Extra
id          | int          | NO   | PRI | NULL    | auto_increment
kategori_id | int          | NO   | MUL | NULL    | 
nama        | varchar(100) | NO   | UNI | NULL    | 
harga       | int          | NO   |     | NULL    | 
stok        | int          | NO   |     | 0       | 
```
: Key PRI, UNI, MUL :: Primary key, unik, dan kolom berindex yang boleh berulang.
: Null NO :: Wajib diisi.
: auto_increment :: Nomor diisi otomatis.
?? db-data-lihat | tulis | Mengenal tabel pesanan | 15
Tulis perintah untuk melihat kolom apa saja yang ada di tabel `pesanan`.
```solve
DESCRIBE pesanan;
```
~ describe pesanan :: Susunan tabel pesanan ditampilkan
* Perintahnya berarti “jelaskan”.
