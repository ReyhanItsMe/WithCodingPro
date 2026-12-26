# Mengelola database
## db-view | View | Menyimpan pertanyaan dengan nama. | 7 | view,createview,generated
**View** adalah pertanyaan yang diberi nama. Dipakai seperti tabel, tetapi tidak menyimpan data.
```sql
CREATE VIEW ringkasan_pesanan AS
SELECT p.id, COALESCE(c.nama, 'Tamu') AS pembeli, p.status, SUM(i.jumlah * i.harga_satuan) AS total
FROM pesanan AS p
LEFT JOIN pelanggan AS c ON c.id = p.pelanggan_id
JOIN pesanan_item AS i ON i.pesanan_id = p.id
GROUP BY p.id, c.nama, p.status;

SELECT * FROM ringkasan_pesanan WHERE status = 'baru';
```
```out
id | pembeli | status | total
7  | Sari    | baru   | 44000
8  | Tamu    | baru   | 18000
```
Isinya selalu terbaru, karena pertanyaannya dijalankan setiap kali view dibaca.
### Gunanya
- Pertanyaan panjang cukup ditulis sekali.
- Menyembunyikan kolom rahasia. Beri pengguna laporan akses ke view saja.
- Aturan seperti `dihapus_pada IS NULL` tidak akan terlupa.
View tidak membuat pertanyaan menjadi lebih cepat. View yang memakai view lain malah mudah menjadi lambat.
### Mengganti dan membuang
```sql
CREATE OR REPLACE VIEW menu_tersedia AS
SELECT id, nama, harga FROM menu WHERE stok > 0;
SELECT COUNT(*) AS tersedia FROM menu_tersedia;
DROP VIEW menu_tersedia;
```
```out
tersedia
7
```
### Kolom yang dihitung sendiri
Kalau yang kamu butuhkan hanya satu kolom, pakai *generated column*:
```sql
ALTER TABLE pesanan_item ADD COLUMN subtotal INT AS (jumlah * harga_satuan) STORED;
SELECT * FROM pesanan_item WHERE subtotal > 35000;
```
```out
pesanan_id | menu_id | jumlah | harga_satuan | subtotal
1          | 1       | 2      | 18000        | 36000
4          | 5       | 2      | 20000        | 40000
5          | 7       | 3      | 12000        | 36000
```
: STORED :: Disimpan, dihitung saat barisnya berubah.
: VIRTUAL :: Dihitung saat dibaca. Tidak memakan tempat.
Kolom ini bisa diberi index, dan tidak bisa diisi langsung.
?? db-view-buat | tulis | View menu murah | 25
Buat view `menu_murah` yang berisi `nama` dan `harga` dari `menu` dengan `harga` di bawah 15000.
```solve
CREATE VIEW menu_murah AS
SELECT nama, harga FROM menu WHERE harga < 15000;
```
~ create view menu_murah as :: View-nya diberi nama
~ select nama , harga from menu where harga < 15000 :: Isinya menu di bawah 15000
* Setelah `AS`, tulis `SELECT` biasa.
## db-prosedur | Prosedur dan trigger | Kode yang disimpan di dalam database. | 9 | routines,trigger,delimiter
### Trigger
Dijalankan sendiri saat data berubah. Contohnya mencatat riwayat harga:
```sql
CREATE TABLE riwayat_harga (
  id INT AUTO_INCREMENT PRIMARY KEY,
  menu_id INT NOT NULL,
  lama INT NOT NULL,
  baru INT NOT NULL
);

DELIMITER //
CREATE TRIGGER catat_harga AFTER UPDATE ON menu
FOR EACH ROW
BEGIN
  IF NEW.harga <> OLD.harga THEN
    INSERT INTO riwayat_harga (menu_id, lama, baru) VALUES (NEW.id, OLD.harga, NEW.harga);
  END IF;
END//
DELIMITER ;

UPDATE menu SET harga = harga + 1000 WHERE kategori_id = 2;
UPDATE menu SET stok = 50 WHERE id = 1;
SELECT * FROM riwayat_harga;
```
```out
id | menu_id | lama  | baru
1  | 4       | 25000 | 26000
2  | 5       | 20000 | 21000
```
: DELIMITER // :: Mengganti tanda akhir sementara, supaya `;` di dalam tidak dianggap akhir. Ini perintah terminal, bukan SQL.
: OLD dan NEW :: Isi sebelum dan sesudah.
: FOR EACH ROW :: Dijalankan untuk setiap baris yang berubah.
Mengubah stok tidak menambah catatan, karena harganya tetap.
### Prosedur
```sql
DELIMITER //
CREATE PROCEDURE isi_stok(IN p_menu INT, IN p_jumlah INT)
BEGIN
  IF p_jumlah <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Jumlah harus lebih dari 0';
  END IF;
  UPDATE menu SET stok = stok + p_jumlah WHERE id = p_menu;
END//
DELIMITER ;

CALL isi_stok(3, 24);
SELECT nama, stok FROM menu WHERE id = 3;
CALL isi_stok(3, -5);
```
```out
nama     | stok
Es jeruk | 24

ERROR 1644 (45000): Jumlah harus lebih dari 0
```
: IN p_menu INT :: Masukan. Beri awalan supaya tidak tertukar dengan nama kolom.
: SIGNAL :: Membuat kesalahan sendiri.
: CALL :: Menjalankannya.
### Perlu atau tidak?
Kebanyakan aplikasi web menaruh logika di programnya, karena lebih mudah diuji, dicari, dan disimpan di Git. Trigger bekerja diam-diam, sehingga pembaca kode bisa bingung mengapa data berubah.
Pakai kalau aturannya harus berlaku untuk **semua** program yang memakai database itu, seperti catatan perubahan.
! You have an error in your SQL syntax … near '' at line 5 | MySQL berhenti di titik koma pertama. | `DELIMITER` belum diganti. | Bungkus dengan `DELIMITER //` dan `DELIMITER ;`.
?? db-prosedur-panggil | tulis | Memanggil prosedur | 15
Jalankan prosedur `isi_stok` untuk menu 5 sebanyak 10.
```solve
CALL isi_stok(5, 10);
```
~ call isi_stok( 5 , 10 ) :: Prosedurnya dijalankan
* Kata perintahnya berarti “panggil”.
## db-pengguna | Pengguna dan hak akses | Setiap program hanya mendapat yang dibutuhkan. | 8 | createuser,grant,privileges
Pengguna `root` bisa melakukan apa saja, termasuk membuang semua database. Kalau programmu memakai `root` dan ada celah, semuanya hilang. Buat pengguna khusus.
```sql
CREATE USER IF NOT EXISTS 'kedai_app'@'localhost' IDENTIFIED BY 'Ganti-Sandi-Ini-9';
GRANT SELECT, INSERT, UPDATE, DELETE ON kedai.* TO 'kedai_app'@'localhost';
SHOW GRANTS FOR 'kedai_app'@'localhost';
```
```out
Grants for kedai_app@localhost
GRANT USAGE ON *.* TO `kedai_app`@`localhost`
GRANT SELECT, INSERT, UPDATE, DELETE ON `kedai`.* TO `kedai_app`@`localhost`
```
: 'kedai_app'@'localhost' :: Nama, dan **dari mana** boleh masuk. `'%'` berarti dari mana saja.
: ON kedai.* :: Semua tabel di database `kedai`.
: USAGE :: Boleh masuk, tanpa hak lain.
Pengguna ini tidak bisa membuang tabel, dan tidak bisa membaca database lain.
### Beberapa peran
: Aplikasi :: `SELECT, INSERT, UPDATE, DELETE`.
: Migrasi :: Ditambah `CREATE, ALTER, DROP, INDEX, REFERENCES`.
: Laporan :: Hanya `SELECT`, sebaiknya pada view.
### Mencabut dan membuang
```sql
REVOKE DELETE ON kedai.* FROM 'kedai_app'@'localhost';
SHOW GRANTS FOR 'kedai_app'@'localhost';
DROP USER 'kedai_app'@'localhost';
```
```out
Grants for kedai_app@localhost
GRANT USAGE ON *.* TO `kedai_app`@`localhost`
GRANT SELECT, INSERT, UPDATE ON `kedai`.* TO `kedai_app`@`localhost`
```
### Menjaga pintu
- Jangan membuka pintu 3306 ke internet. Program dan database cukup berbicara di jaringan dalam.
- Simpan sandi di luar kode, dan jangan masuk ke Git.
- Dari komputermu ke server, lewat SSH: `ssh -L 3307:127.0.0.1:3306 kamu@server`.
- Ganti sandi dengan `ALTER USER 'kedai_app'@'localhost' IDENTIFIED BY 'baru';`.
! Host '…' is not allowed to connect to this MySQL server | Pengguna itu tidak boleh masuk dari komputer ini. | Dibuat dengan `@'localhost'`, tetapi masuk dari tempat lain. | Buat untuk alamat yang tepat, jangan langsung `'%'`.
! Plugin 'mysql_native_password' is not loaded | Akunnya memakai cara lama. | Cara itu dihapus sejak MySQL 9.0. | Jalankan `ALTER USER … IDENTIFIED WITH caching_sha2_password BY '…'`.
?? db-pengguna-hak | tulis | Pengguna laporan | 25
Beri `'laporan'@'localhost'` hak `SELECT` saja untuk semua tabel di database `kedai`.
```solve
GRANT SELECT ON kedai.* TO 'laporan'@'localhost';
```
~ grant select on kedai.* to 'laporan'@'localhost' :: Hanya boleh membaca
* Semua tabel ditulis dengan tanda bintang.
## db-cadangan | Cadangan | Menyimpan salinan dan membuktikan bisa dikembalikan. | 8 | mysqldump,backup,pitr
Disk rusak, perintah salah ketik, atau server diretas. Yang menyelamatkanmu hanya cadangan.
### Membuat
```bash
mysqldump -u root -p --single-transaction --routines --triggers kedai > kedai-2026-12-24.sql
```
: --single-transaction :: Mengambil keadaan pada satu saat, tanpa menghentikan orang yang sedang memakai.
: --routines :: Ikut menyimpan prosedur.
: --triggers :: Ikut menyimpan trigger.
Hasilnya berkas SQL biasa. Buka saja, isinya `CREATE TABLE` dan `INSERT`.
Untuk memadatkannya langsung:
```bash
mysqldump -u root -p --single-transaction kedai | gzip > kedai.sql.gz
```
### Mengembalikan
Kembalikan ke database **lain** dulu, lalu periksa:
```bash
mysql -u root -p -e "CREATE DATABASE kedai_uji"
mysql -u root -p kedai_uji < kedai-2026-12-24.sql
mysql -u root -p -e "SELECT COUNT(*) FROM kedai_uji.pesanan"
```
Cadangan yang belum pernah dicoba belum bisa dipercaya. Lakukan ini sebulan sekali.
### Aturan 3-2-1
- **3** salinan data.
- Di **2** jenis penyimpanan.
- **1** di tempat lain, bukan di server yang sama.
### Otomatis setiap malam
Taruh sandi di berkas yang hanya bisa dibaca olehmu, bukan di perintahnya:
```text
# ~/.my.cnf, lalu jalankan chmod 600 ~/.my.cnf
[client]
user=cadangan
password=sandi-panjang
```
```bash
# crontab -e
0 2 * * * mysqldump --single-transaction kedai | gzip > /cadangan/kedai-$(date +\%F).sql.gz
```
Tanda `%` di crontab harus ditulis `\%`. Hapus yang lebih lama dari 30 hari, dan pastikan ada pemberitahuan kalau gagal.
### Kembali ke menit sebelum salah
Cadangan malam kehilangan pekerjaan hari ini. MySQL mencatat semua perubahan di *binary log*. Dengan cadangan dan catatan itu, kamu bisa kembali ke detik sebelum `DELETE` yang salah.
> Berkas cadangan berisi semua data pengguna. Simpan terkunci, dan jangan pernah menaruhnya di folder `public`.
! Access denied; you need (at least one of) the PROCESS privilege(s) | Penggunanya kurang hak. | `mysqldump` ingin membaca keterangan ruang penyimpanan. | Tambahkan `--no-tablespaces`.
?? db-cadangan-buat | isi | Cadangan tanpa mengganggu | 20 | bash
Lengkapi supaya cadangannya diambil pada satu saat dan disimpan ke `kedai.sql`.
```start
mysqldump -u root -p ___ kedai ___ kedai.sql
```
```solve
mysqldump -u root -p --single-transaction kedai > kedai.sql
```
~ mysqldump -u root -p --single-transaction kedai :: Diambil dalam satu transaksi
~ kedai > kedai.sql :: Hasilnya disimpan ke berkas
* Tanda `>` mengalirkan hasil ke berkas.
## db-aman | Keamanan data | SQL injection, data pribadi, dan kata sandi. | 8 | owaspsqli,owaspdb,grant
### SQL injection
Program menyusun perintah dari isian pengguna:
```banding js
db.query("SELECT id FROM pengguna WHERE email = '" + email + "'");
---
db.execute("SELECT id FROM pengguna WHERE email = ?", [email]);
---
Isian `' OR '1'='1` mengubah arti perintahnya, dan semua pengguna ikut tampil. Tanda `?` mengirim nilainya terpisah, jadi tidak pernah dibaca sebagai perintah.
```
Inilah yang terjadi di dalam MySQL:
```sql
SELECT nama FROM pelanggan WHERE email = '' OR '1'='1';
```
```out
nama
Sabrina
Budi
Sari
Dewi
Eko
```
### Prepared statement
```sql
PREPARE cari FROM 'SELECT nama FROM pelanggan WHERE email = ?';
SET @isian = ''' OR ''1''=''1';
EXECUTE cari USING @isian;
SET @isian = 'budi@contoh.id';
EXECUTE cari USING @isian;
DEALLOCATE PREPARE cari;
```
```out
Empty set

nama
Budi
```
Yang pertama tidak menemukan apa-apa, karena seluruh isian dianggap sebagai email. Di programmu, driver database melakukan ini lewat `?`.
> `?` hanya untuk nilai. Nama kolom atau `DESC` yang dipilih pengguna harus dicocokkan dengan daftar yang kamu tentukan.
### Kata sandi
Simpan hasil `password_hash` di PHP atau `argon2` di Node.js, dengan `VARCHAR(255)`. Jangan memakai `MD5()` atau `SHA1()`. Di MySQL 9.7 keduanya bahkan tidak lagi tersedia sejak awal.
### Data pribadi
- Simpan hanya yang dibutuhkan. Data yang tidak ada tidak bisa bocor.
- Jangan memakai data asli untuk mencoba program. Samarkan dulu:
```sql
UPDATE pelanggan SET nama = CONCAT('Pelanggan ', id), email = CONCAT('uji', id, '@contoh.id');
SELECT nama, email FROM pelanggan LIMIT 2;
```
```out
nama        | email
Pelanggan 1 | uji1@contoh.id
Pelanggan 2 | uji2@contoh.id
```
- Tentukan kapan data lama dihapus.
- Di Indonesia, **UU Pelindungan Data Pribadi** mengatur hak pengguna, termasuk meminta datanya dihapus.
### Daftar periksa
1. Semua nilai lewat `?`.
2. Aplikasi tidak memakai `root`.
3. Pintu 3306 tidak terbuka untuk umum.
4. Pesan kesalahan MySQL tidak ditampilkan ke pengunjung.
5. Cadangan ada, terkunci, dan pernah dicoba.
?? db-aman-tanda | perbaiki | Menutup celah | 25 | javascript
Ubah menjadi `db.execute` dengan satu tanda `?` dan nilai `id` di dalam array.
```start
const [baris] = await db.query("SELECT nama FROM menu WHERE id = " + id);
```
```solve
const [baris] = await db.execute("SELECT nama FROM menu WHERE id = ?", [id]);
```
~ db.execute( "SELECT nama FROM menu WHERE id = ?" , [ id ] ) :: Nilainya dikirim terpisah
!~ + id :: Nilai tidak lagi ditempel
* Tanda tanya berada di dalam teks, nilainya di luar.
## db-lain | MySQL, MariaDB, PostgreSQL, SQLite | Memilih database yang tepat. | 7 | mariadb,postgres,sqlite,lts
Dasar SQL yang kamu pelajari berlaku di semuanya. Bedanya ada di rincian.
: MySQL :: Paling umum di hosting. Didukung WordPress dan Laravel.
: MariaDB :: Turunan MySQL yang berkembang sendiri. Sering dipasang di hosting dan Linux dengan nama `mysql`.
: PostgreSQL :: Paling lengkap dan ketat. Banyak dipilih untuk aplikasi baru.
: SQLite :: Satu berkas, tanpa server. Cocok untuk aplikasi HP, program desktop, dan pengujian.
### Hal yang sama, tulisan berbeda
: Nomor otomatis :: MySQL `AUTO_INCREMENT`. PostgreSQL `GENERATED ALWAYS AS IDENTITY`. SQLite `INTEGER PRIMARY KEY`.
: Menyambung teks :: MySQL `CONCAT(a, b)`. PostgreSQL dan SQLite `a || b`.
: Tambah atau ubah :: MySQL `ON DUPLICATE KEY UPDATE`. PostgreSQL dan SQLite `ON CONFLICT … DO UPDATE`.
: Kutip untuk nama :: MySQL kutip miring. PostgreSQL kutip dua.
: Huruf besar dan kecil :: MySQL menganggapnya sama saat membandingkan. PostgreSQL membedakan.
### Mengetahui yang sedang dipakai
```sql
SELECT VERSION() AS versi;
```
```out
versi
9.7.4
```
Kalau ada tulisan `MariaDB`, itu yang kamu pakai.
### MySQL dan MariaDB
Perintah sehari-hari sama. Yang berbeda antara lain:
- `->` dan `->>` untuk JSON hanya ada di MySQL.
- `INSERT … AS baru ON DUPLICATE KEY` hanya ada di MySQL.
- `INSERT … RETURNING` hanya ada di MariaDB.
Coba di versi yang sama dengan servermu, jangan yang mirip.
### Database tanpa SQL
: Redis :: Menyimpan pasangan kunci dan nilai di memori. Untuk data sementara dan antrean.
: MongoDB :: Menyimpan dokumen mirip JSON.
Untuk hampir semua aplikasi web, mulai dari database relasional. Tambahkan yang lain setelah benar-benar perlu.
### Versi MySQL
- **9.7** adalah LTS terbaru, rilis April 2026.
- **8.4** adalah LTS sebelumnya dan masih didukung.
- **8.0** berhenti didukung April 2026. Rencanakan pindah.
Dari 8.0, naik ke 8.4 dulu, baru 9.7.
?? db-lain-versi | tulis | Memeriksa versi | 15
Tulis perintah yang menampilkan versi database dengan nama kolom `versi`.
```solve
SELECT VERSION() AS versi;
```
~ select version( ) as versi :: Versinya ditampilkan
* Namanya fungsi, jadi diakhiri kurung.
# Proyek dan rangkuman
## db-proyek | Proyek: perpustakaan kelas | Dari kebutuhan sampai laporan. | 16 | create,fktut,windowfunc,transaction
Kelasmu punya rak buku. Kamu ingin tahu siapa meminjam apa, dan siapa yang terlambat. Rancang databasenya dari awal.
### Langkah 1: tulis kebutuhannya
- Satu judul bisa punya beberapa **eksemplar**.
- Satu eksemplar hanya bisa dipinjam satu orang pada satu waktu.
- Lama pinjam 7 hari. Terlambat dikenai Rp1.000 per hari.
### Langkah 2: temukan benda dan hubungannya
- Buku punya banyak eksemplar.
- Anggota punya banyak pinjaman.
- Pinjaman menunjuk satu eksemplar dan satu anggota.
```text
buku ──< eksemplar ──< pinjaman >── anggota
```
### Langkah 3: buat tabelnya
```sql
CREATE TABLE buku (
  id INT AUTO_INCREMENT PRIMARY KEY,
  judul VARCHAR(200) NOT NULL,
  penulis VARCHAR(100) NOT NULL,
  UNIQUE KEY judul_penulis (judul, penulis)
);
CREATE TABLE eksemplar (
  id INT AUTO_INCREMENT PRIMARY KEY,
  buku_id INT NOT NULL,
  FOREIGN KEY (buku_id) REFERENCES buku(id)
);
CREATE TABLE anggota (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL
);
CREATE TABLE pinjaman (
  id INT AUTO_INCREMENT PRIMARY KEY,
  eksemplar_id INT NOT NULL,
  anggota_id INT NOT NULL,
  dipinjam DATE NOT NULL,
  tempo DATE AS (dipinjam + INTERVAL 7 DAY) STORED,
  kembali DATE NULL,
  masih_dipinjam INT AS (IF(kembali IS NULL, eksemplar_id, NULL)) STORED,
  UNIQUE KEY satu_peminjam (masih_dipinjam),
  FOREIGN KEY (eksemplar_id) REFERENCES eksemplar(id),
  FOREIGN KEY (anggota_id) REFERENCES anggota(id),
  CHECK (kembali >= dipinjam)
);
```
: tempo :: Dihitung sendiri, jadi tidak mungkin keliru.
: masih_dipinjam :: Berisi nomor eksemplar selama belum kembali, lalu menjadi `NULL`. Karena `UNIQUE` mengabaikan `NULL`, satu eksemplar hanya bisa punya **satu** pinjaman yang belum kembali.
### Langkah 4: isi datanya
```sql
INSERT INTO buku (judul, penulis) VALUES
  ('Belajar SQL', 'A. Pratama'), ('Kopi Nusantara', 'S. Lestari'), ('Sejarah Kota', 'D. Hakim');
INSERT INTO eksemplar (buku_id) VALUES (1), (1), (2), (3);
INSERT INTO anggota (nama) VALUES ('Sabrina'), ('Budi'), ('Sari');
INSERT INTO pinjaman (eksemplar_id, anggota_id, dipinjam, kembali) VALUES
  (1, 1, '2026-12-01', '2026-12-06'),
  (3, 2, '2026-12-02', '2026-12-12'),
  (1, 2, '2026-12-10', NULL),
  (2, 3, '2026-12-20', NULL);
```
### Langkah 5: uji aturannya
```sql
INSERT INTO pinjaman (eksemplar_id, anggota_id, dipinjam) VALUES (1, 3, '2026-12-21');
INSERT INTO pinjaman (eksemplar_id, anggota_id, dipinjam, kembali) VALUES (4, 3, '2026-12-21', '2026-12-01');
```
```out
ERROR 1062 (23000): Duplicate entry '1' for key 'pinjaman.satu_peminjam'

ERROR 3819 (HY000): Check constraint 'pinjaman_chk_1' is violated.
```
Keduanya ditolak: eksemplar 1 masih dibawa Budi, dan tanggal kembali tidak mungkin sebelum dipinjam.
### Langkah 6: jawab pertanyaannya
Berapa eksemplar yang tersedia?
```sql
SELECT b.judul, COUNT(e.id) AS punya, COUNT(e.id) - COUNT(p.id) AS tersedia
FROM buku AS b
JOIN eksemplar AS e ON e.buku_id = b.id
LEFT JOIN pinjaman AS p ON p.eksemplar_id = e.id AND p.kembali IS NULL
GROUP BY b.id, b.judul;
```
```out
judul          | punya | tersedia
Belajar SQL    | 2     | 0
Kopi Nusantara | 1     | 1
Sejarah Kota   | 1     | 1
```
Siapa yang terlambat per 24 Desember 2026, dan berapa dendanya?
```sql
SET @hari_ini = '2026-12-24';
SELECT a.nama, b.judul, DATEDIFF(@hari_ini, p.tempo) AS telat, DATEDIFF(@hari_ini, p.tempo) * 1000 AS denda
FROM pinjaman AS p
JOIN anggota AS a ON a.id = p.anggota_id
JOIN eksemplar AS e ON e.id = p.eksemplar_id
JOIN buku AS b ON b.id = e.buku_id
WHERE p.kembali IS NULL AND p.tempo < @hari_ini;
```
```out
nama | judul       | telat | denda
Budi | Belajar SQL | 7     | 7000
```
Buku apa yang paling sering dipinjam?
```sql
SELECT b.judul, COUNT(p.id) AS dipinjam, RANK() OVER (ORDER BY COUNT(p.id) DESC) AS peringkat
FROM buku AS b
JOIN eksemplar AS e ON e.buku_id = b.id
LEFT JOIN pinjaman AS p ON p.eksemplar_id = e.id
GROUP BY b.id, b.judul
ORDER BY peringkat, b.judul;
```
```out
judul          | dipinjam | peringkat
Belajar SQL    | 3        | 1
Kopi Nusantara | 1        | 2
Sejarah Kota   | 0        | 3
```
### Langkah 7: percepat
Pertanyaan pinjaman satu anggota sudah punya index dari `FOREIGN KEY`. Daftar yang terlambat menyaring `kembali` dan `tempo`, jadi tambahkan:
```sql
CREATE INDEX belum_kembali ON pinjaman (kembali, tempo);
```
### Mengembangkannya
1. Batasi paling banyak tiga pinjaman per anggota. Hitung di dalam transaksi dengan `FOR UPDATE`.
2. Tambahkan perpanjangan pinjaman.
3. Buat view `buku_tersedia`.
4. Buat halamannya dengan PHP. Caranya ada di kategori **Database dengan PHP**.
?? db-proyek-kembali | tulis | Mengembalikan buku | 30
Isi `kembali` dengan `'2026-12-24'` untuk pinjaman dengan `id` 3, hanya kalau memang belum dikembalikan. Tulis syarat `id` lebih dulu.
```solve
UPDATE pinjaman SET kembali = '2026-12-24' WHERE id = 3 AND kembali IS NULL;
```
~ update pinjaman set kembali = '2026-12-24' :: Tanggal kembali diisi
~ where id = 3 and kembali is null :: Hanya yang belum kembali
* Belum dikembalikan berarti isinya NULL.
?? db-proyek-riwayat | tulis | Riwayat satu anggota | 35
Dari `pinjaman AS p`, tampilkan `b.judul` dan `p.dipinjam` untuk `p.anggota_id = 2`. Gabungkan `eksemplar AS e` (`e.id = p.eksemplar_id`), lalu `buku AS b` (`b.id = e.buku_id`).
```solve
SELECT b.judul, p.dipinjam
FROM pinjaman AS p
JOIN eksemplar AS e ON e.id = p.eksemplar_id
JOIN buku AS b ON b.id = e.buku_id
WHERE p.anggota_id = 2;
```
~ select b.judul , p.dipinjam from pinjaman as p :: Dimulai dari pinjaman
~ join eksemplar as e on e.id = p.eksemplar_id :: Eksemplarnya digabungkan
~ join buku as b on b.id = e.buku_id :: Bukunya digabungkan
~ where p.anggota_id = 2 :: Hanya milik anggota 2
* Untuk sampai ke judul, kamu harus melewati eksemplar.
## db-dasar | Rangkuman SQL | Semua yang penting dalam satu halaman, untuk mengulang. | 20 | intro,create,types,select,join,groupby,indexes,transaction,foreignkey,explain
Pakai halaman ini untuk mengulang atau mencari contoh dengan cepat. Tabelnya lebih sederhana dari data latihan kedai, jadi buat di database baru.
**Database** menyimpan data dengan rapi dan aman, walaupun ribuan orang memakainya bersamaan. **MySQL** adalah salah satu program database. **SQL** adalah bahasa untuk berbicara dengannya.
: Tabel :: Seperti lembar kerja, misalnya `menu`.
: Baris :: Satu data, misalnya satu menu.
: Kolom :: Satu jenis keterangan, misalnya `harga`. Setiap kolom punya jenis tetap.
### Memasang
Pasang MySQL 8.4 atau 9.7, keduanya LTS. Pilihan yang mudah: Laragon di Windows, atau Docker.
```bash
docker run --name kedai-db -e MYSQL_ROOT_PASSWORD=belajar -p 3306:3306 -d mysql:9.7
docker exec -it kedai-db mysql -uroot -p
```
Setelah masuk, buat tempat untuk tabelmu:
```sql
CREATE DATABASE kedai_ringkas CHARACTER SET utf8mb4;
USE kedai_ringkas;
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
EXPLAIN FORMAT=TRADITIONAL SELECT nama FROM menu WHERE jenis = 'minuman' ORDER BY harga;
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
mysqldump -uroot -p kedai_ringkas > kedai.sql
mysql -uroot -p kedai_ringkas < kedai.sql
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
