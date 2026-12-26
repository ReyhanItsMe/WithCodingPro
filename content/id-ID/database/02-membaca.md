# Membaca data
## db-select | SELECT dan kolom | Memilih kolom, menghitung, dan memberi nama. | 9 | select,selecttut,alias
```sql
SELECT nama, harga FROM menu;
```
```out
nama          | harga
Kopi susu     | 18000
Teh melati    | 10000
Es jeruk      | 12000
Nasi goreng   | 25000
Mi ayam       | 20000
Roti bakar    | 15000
Pisang goreng | 12000
Matcha latte  | 28000
```
: SELECT nama, harga :: Kolom yang ditampilkan, menurut urutan yang kamu tulis.
: FROM menu :: Tabel sumbernya.
### Semua kolom
```sql
SELECT * FROM kategori;
```
```out
id | nama
3  | Camilan
2  | Makanan
1  | Minuman
4  | Paket
```
Perhatikan, `id`-nya tidak berurutan. MySQL membaca lewat daftar nama, dan urutan memang tidak dijamin kalau tidak diminta. Cara memintanya ada di materi mengurutkan.
Tanda `*` berarti semua kolom. Nyaman saat mencoba, tetapi hindari di program. Kalau ada kolom baru yang besar atau rahasia, isinya ikut terkirim tanpa kamu sadari.
### Menghitung
```sql
SELECT nama, stok, harga * stok AS nilai_stok, harga * 1.11 AS dengan_pajak
FROM menu;
```
```out
nama          | stok | nilai_stok | dengan_pajak
Kopi susu     | 20   | 360000     | 19980.00
Teh melati    | 35   | 350000     | 11100.00
Es jeruk      | 0    | 0          | 13320.00
Nasi goreng   | 12   | 300000     | 27750.00
Mi ayam       | 9    | 180000     | 22200.00
Roti bakar    | 6    | 90000      | 16650.00
Pisang goreng | 15   | 180000     | 13320.00
Matcha latte  | 5    | 140000     | 31080.00
```
: AS nilai_stok :: Memberi nama pada hasil hitungan. Nama ini disebut **alias**.
: + - * / :: Tambah, kurang, kali, bagi.
: DIV dan % :: Bagi tanpa pecahan, dan sisanya.
Hasil hitungan tidak disimpan. Tabelnya tetap sama.
```sql
SELECT 7 / 2 AS bagi, 7 DIV 2 AS bulat, 7 % 2 AS sisa, 10 / 0 AS nol;
```
```out
bagi   | bulat | sisa | nol
3.5000 | 3     | 1    | NULL
```
Membagi dengan nol saat `SELECT` menghasilkan `NULL`, bukan kesalahan.
### Tanpa yang berulang
```sql
SELECT DISTINCT status FROM pesanan;
```
```out
status
selesai
batal
baru
```
`DISTINCT` berlaku untuk **seluruh baris** yang ditampilkan, bukan hanya kolom pertama.
### Kutip yang tepat
: 'Kopi susu' :: Kutip satu untuk teks.
: `order` :: Kutip miring untuk nama tabel atau kolom yang bentrok dengan kata SQL. Lebih baik hindari nama seperti itu.
### Komentar
```sql
-- Komentar satu baris, spasi setelah -- wajib
SELECT nama /* di tengah juga bisa */ FROM kategori WHERE id = 1;
```
```out
nama
Minuman
```
! Unknown column 'nma' in 'field list' | Kolom itu tidak ada. | Salah ketik, atau kolomnya ada di tabel lain. | Lihat nama yang benar dengan `DESCRIBE`.
! Hasilnya hanya satu kolom padahal menulis dua | Koma di antara kolom terlupa. | `SELECT nama harga` dibaca sebagai `nama AS harga`. | Tambahkan komanya.
?? db-select-pilih | tulis | Nama dan stok | 15
Tampilkan `nama` dan `stok` dari tabel `menu`, dengan urutan itu.
```solve
SELECT nama, stok FROM menu;
```
~ select nama , stok from menu :: Dua kolom dari tabel menu
* Pisahkan kolom dengan koma.
?? db-select-alias | tulis | Harga setengah | 20
Tampilkan `nama` dan `harga / 2` dari `menu`. Beri nama hasil hitungannya `diskon`.
```solve
SELECT nama, harga / 2 AS diskon FROM menu;
```
~ select nama , harga / 2 as diskon from menu :: Hitungannya diberi nama diskon
* Nama baru ditulis setelah `AS`.
## db-where | Menyaring dengan WHERE | Syarat, gabungan syarat, dan pencarian teks. | 11 | where,comparison,logical,like
```sql
SELECT nama, harga FROM menu WHERE harga <= 15000;
```
```out
nama          | harga
Teh melati    | 10000
Es jeruk      | 12000
Roti bakar    | 15000
Pisang goreng | 12000
```
MySQL memeriksa setiap baris. Hanya yang syaratnya benar yang tampil.
: = :: Sama dengan. Bukan `==`.
: <> atau != :: Tidak sama dengan.
: < <= > >= :: Lebih kecil, lebih besar, dan seterusnya.
### Menggabungkan syarat
```sql
SELECT nama, harga, stok FROM menu
WHERE (kategori_id = 1 OR kategori_id = 3) AND stok > 5;
```
```out
nama          | harga | stok
Kopi susu     | 18000 | 20
Teh melati    | 10000 | 35
Roti bakar    | 15000 | 6
Pisang goreng | 12000 | 15
```
: AND :: Keduanya harus benar.
: OR :: Cukup salah satu.
: NOT :: Kebalikannya.
`AND` dikerjakan sebelum `OR`, seperti kali sebelum tambah. Tanpa kurung, hasilnya berbeda:
```banding sql
SELECT nama FROM menu
WHERE kategori_id = 1 OR kategori_id = 3 AND stok > 5;
---
SELECT nama FROM menu
WHERE (kategori_id = 1 OR kategori_id = 3) AND stok > 5;
---
Versi pertama dibaca “semua kategori 1, atau kategori 3 yang stoknya lebih dari 5”. Es jeruk yang habis ikut tampil.
```
### Rentang dan daftar
```sql
SELECT nama, harga FROM menu
WHERE harga BETWEEN 12000 AND 18000 AND kategori_id IN (1, 3);
```
```out
nama          | harga
Kopi susu     | 18000
Es jeruk      | 12000
Roti bakar    | 15000
Pisang goreng | 12000
```
: BETWEEN a AND b :: Kedua ujungnya **ikut**.
: IN (…) :: Sama dengan salah satu dari daftar.
### Mencari teks
```sql
SELECT nama FROM menu WHERE nama LIKE '%goreng%';
```
```out
nama
Nasi goreng
Pisang goreng
```
: % :: Apa saja, termasuk kosong.
: _ :: Tepat satu huruf.
: 'Kopi%' :: Diawali Kopi.
: '%Kopi%' :: Mengandung Kopi di mana saja.
### Huruf besar dan kecil
```sql
SELECT 'Kopi' = 'kopi' AS besar_kecil, 'é' = 'e' AS aksen,
       'Kopi' COLLATE utf8mb4_bin = 'kopi' AS tepat;
```
```out
besar_kecil | aksen | tepat
1           | 1     | 0
```
1 berarti benar dan 0 berarti salah. Pengaturan bawaan (`utf8mb4_0900_ai_ci`) tidak membedakan huruf besar, kecil, dan aksen. Bagus untuk pencarian nama. Untuk kode yang harus tepat, pakai `COLLATE utf8mb4_bin`.
### Jangan membandingkan angka dengan teks
```sql
SELECT '12 ekor' = 12 AS aneh, 'abc' = 0 AS lebih_aneh;
```
```out
aneh | lebih_aneh
1    | 1
```
MySQL mengubah teks menjadi angka diam-diam. Bandingkan jenis yang sama.
?? db-where-murah | tulis | Menu yang masih ada | 20
Tampilkan `nama` dan `harga` dari `menu` yang `stok` lebih dari 0 **dan** `harga` paling tinggi 15000. Tulis syarat stok lebih dulu.
```solve
SELECT nama, harga FROM menu
WHERE stok > 0 AND harga <= 15000;
```
~ select nama , harga from menu :: Dua kolom dari menu
~ where stok > 0 and harga <= 15000 :: Kedua syarat digabung
* “Paling tinggi 15000” berarti 15000 ikut.
?? db-where-kurung | perbaiki | Minuman yang habis ikut tampil | 25
Yang diinginkan adalah menu kategori 1 atau 2 yang masih ada stoknya. Tambahkan kurung di tempat yang tepat.
```start
SELECT nama FROM menu
WHERE kategori_id = 1 OR kategori_id = 2 AND stok > 0;
```
```solve
SELECT nama FROM menu
WHERE (kategori_id = 1 OR kategori_id = 2) AND stok > 0;
```
~ ( kategori_id = 1 or kategori_id = 2 ) and stok > 0 :: Kedua kategori dikelompokkan
* `AND` dikerjakan lebih dulu kalau tidak ada kurung.
## db-null | NULL, data yang tidak ada | Berbeda dari 0 dan teks kosong. | 8 | null,isnull,coalesce
`NULL` berarti **tidak diketahui**. Dewi tidak memberi emailnya, jadi isinya `NULL`. Itu berbeda dari teks kosong `''`, yang berarti “emailnya diketahui, isinya kosong”.
```sql
SELECT nama, email, kota FROM pelanggan WHERE kota IS NULL;
```
```out
nama | email | kota
Dewi | NULL  | NULL
```
### Mengapa tidak bisa memakai = ?
```sql
SELECT NULL = NULL AS sama, NULL <> 5 AS beda, 100 + NULL AS jumlah, NULL IS NULL AS kosong;
```
```out
sama | beda | jumlah | kosong
NULL | NULL | NULL   | 1
```
Apakah sesuatu yang tidak diketahui sama dengan sesuatu yang lain? Jawabannya juga tidak diketahui. Semua hitungan dengan `NULL` menghasilkan `NULL`, dan `WHERE` hanya menerima yang **benar**.
: IS NULL :: Datanya tidak ada.
: IS NOT NULL :: Datanya ada.
### Baris yang hilang diam-diam
```sql
SELECT nama, kota FROM pelanggan WHERE kota <> 'Bandung';
```
```out
nama | kota
Budi | Jakarta
Eko  | Surabaya
```
Dewi tidak tampil. Kotanya tidak diketahui, jadi MySQL tidak bisa memastikan itu bukan Bandung. Kalau Dewi harus ikut:
```sql
SELECT nama, kota FROM pelanggan WHERE kota <> 'Bandung' OR kota IS NULL;
```
```out
nama | kota
Budi | Jakarta
Dewi | NULL
Eko  | Surabaya
```
### Memberi pengganti
```sql
SELECT nama, COALESCE(kota, 'Belum diisi') AS kota, NULLIF(kota, 'Jakarta') AS tanpa_jakarta
FROM pelanggan;
```
```out
nama | kota        | tanpa_jakarta
Sabrina | Bandung     | Bandung
Budi | Jakarta     | NULL
Sari | Bandung     | Bandung
Dewi | Belum diisi | NULL
Eko  | Surabaya    | Surabaya
```
: COALESCE(a, b, c) :: Nilai pertama yang bukan `NULL`.
: NULLIF(a, b) :: Menjadi `NULL` kalau keduanya sama. Berguna untuk mencegah bagi dengan nol: `total / NULLIF(jumlah, 0)`.
: a <=> b :: Perbandingan yang menganggap `NULL` sama dengan `NULL`. Khusus MySQL.
### NULL di dalam NOT IN
```sql
SELECT nama FROM pelanggan WHERE id NOT IN (1, 2, NULL);
```
```out
Empty set
```
Hasilnya kosong sama sekali. Satu `NULL` di daftar membuat semua jawaban menjadi tidak diketahui. Ini sering terjadi kalau daftarnya berasal dari tabel lain.
> Buat kolom `NOT NULL` kalau datanya wajib. Semakin sedikit `NULL`, semakin sedikit kejutan.
! Hasil pencarian kosong padahal datanya ada | Syaratnya memakai `= NULL`. | Perbandingan dengan NULL tidak pernah benar. | Pakai `IS NULL`.
?? db-null-email | perbaiki | Pelanggan tanpa email | 20
Perintah ini tidak pernah menemukan siapa pun. Perbaiki.
```start
SELECT nama FROM pelanggan WHERE email = NULL;
```
```solve
SELECT nama FROM pelanggan WHERE email IS NULL;
```
~ where email is null :: NULL diperiksa dengan IS
* NULL tidak bisa dibandingkan dengan `=`.
?? db-null-ganti | tulis | Email pengganti | 20
Tampilkan `nama` dan email pelanggan. Kalau emailnya tidak ada, tampilkan `'-'`. Pakai `COALESCE` dan beri nama `email`.
```solve
SELECT nama, COALESCE(email, '-') AS email FROM pelanggan;
```
~ select nama , coalesce( email , '-' ) as email from pelanggan :: NULL diganti tanda hubung
* Nilai pengganti menjadi masukan kedua.
## db-urut | Mengurutkan dan membatasi | ORDER BY, LIMIT, dan OFFSET. | 8 | orderby,sorttut,limit
```sql
SELECT nama, harga FROM menu ORDER BY harga DESC;
```
```out
nama          | harga
Matcha latte  | 28000
Nasi goreng   | 25000
Mi ayam       | 20000
Kopi susu     | 18000
Roti bakar    | 15000
Es jeruk      | 12000
Pisang goreng | 12000
Teh melati    | 10000
```
: ASC :: Dari kecil ke besar. Ini bawaan, jadi boleh tidak ditulis.
: DESC :: Dari besar ke kecil.
> Tanpa `ORDER BY`, urutannya **tidak dijamin**, walaupun kelihatannya selalu sama. Kalau urutan penting, tulis.
### Beberapa kolom
```sql
SELECT kategori_id, nama, harga FROM menu
ORDER BY kategori_id, harga DESC, nama;
```
```out
kategori_id | nama          | harga
1           | Matcha latte  | 28000
1           | Kopi susu     | 18000
1           | Es jeruk      | 12000
1           | Teh melati    | 10000
2           | Nasi goreng   | 25000
2           | Mi ayam       | 20000
3           | Roti bakar    | 15000
3           | Pisang goreng | 12000
```
Diurutkan menurut kategori dulu. Kalau kategorinya sama, menurut harga dari yang termahal. Kalau masih sama, menurut nama.
### Mengambil beberapa saja
```sql
SELECT nama, harga FROM menu ORDER BY harga DESC, id LIMIT 3;
```
```out
nama         | harga
Matcha latte | 28000
Nasi goreng  | 25000
Mi ayam      | 20000
```
Tiga menu termahal. `LIMIT` tanpa `ORDER BY` mengambil tiga baris sembarang.
```sql
SELECT id, nama FROM menu ORDER BY id LIMIT 3 OFFSET 3;
```
```out
id | nama
4  | Nasi goreng
5  | Mi ayam
6  | Roti bakar
```
`OFFSET 3` melewati tiga baris pertama. Ini dasar untuk halaman 2, 3, dan seterusnya.
### Mengurutkan menurut hitungan atau alias
```sql
SELECT nama, harga * stok AS nilai FROM menu ORDER BY nilai DESC LIMIT 2;
```
```out
nama       | nilai
Kopi susu  | 360000
Teh melati | 350000
```
Alias bisa dipakai di `ORDER BY`, tetapi **tidak** di `WHERE`, karena `WHERE` dikerjakan sebelum hitungannya dibuat.
### Urutan MySQL bekerja
1. `FROM`: ambil tabelnya.
2. `WHERE`: buang baris yang tidak cocok.
3. `SELECT`: pilih dan hitung kolom.
4. `ORDER BY`: urutkan.
5. `LIMIT`: potong.
### NULL di mana?
```sql
SELECT nama, kota FROM pelanggan ORDER BY kota IS NULL, kota, nama;
```
```out
nama | kota
Sabrina | Bandung
Sari | Bandung
Budi | Jakarta
Eko  | Surabaya
Dewi | NULL
```
Biasanya `NULL` tampil paling awal. `kota IS NULL` bernilai 0 atau 1, jadi mengurutkannya lebih dulu memindahkan yang kosong ke akhir.
### Angka yang disimpan sebagai teks
```sql
SELECT '10' < '9' AS teks, 10 < 9 AS angka;
```
```out
teks | angka
1    | 0
```
Teks dibandingkan huruf demi huruf, jadi `'10'` dianggap lebih kecil dari `'9'`. Simpan angka di kolom angka.
?? db-urut-murah | tulis | Dua termurah | 20
Tampilkan `nama` dan `harga` dari dua menu termurah. Kalau harganya sama, urutkan menurut `nama`.
```solve
SELECT nama, harga FROM menu ORDER BY harga, nama LIMIT 2;
```
~ select nama , harga from menu :: Dua kolom dari menu
!~ harga desc :: Dimulai dari yang termurah
~ , nama limit 2 :: Harga yang sama diurutkan menurut nama, lalu diambil dua
* Urutan naik tidak perlu ditulis.
?? db-urut-alias | perbaiki | Alias di WHERE | 25
Perintah ini gagal karena `nilai` belum ada saat `WHERE` dikerjakan. Ganti `nilai` di `WHERE` dengan hitungannya.
```start
SELECT nama, harga * stok AS nilai
FROM menu
WHERE nilai > 200000
ORDER BY nilai DESC;
```
```solve
SELECT nama, harga * stok AS nilai
FROM menu
WHERE harga * stok > 200000
ORDER BY nilai DESC;
```
~ where harga * stok > 200000 :: Hitungannya ditulis langsung
~ order by nilai desc :: Urutannya tetap memakai alias
* Tulis ulang rumusnya, bukan namanya.
## db-fungsi | Fungsi teks dan angka | Mengolah isi kolom sebelum tampil. | 9 | strfunc,mathfunc,cast
### Teks
```sql
SELECT CONCAT(nama, ' - ', kota) AS label, UPPER(nama) AS besar,
       CHAR_LENGTH(nama) AS panjang, LEFT(email, 4) AS awal
FROM pelanggan WHERE id <= 2;
```
```out
label          | besar | panjang | awal
Sabrina - Bandung | SABRINA  | 7       | sabrina
Budi - Jakarta | BUDI  | 4       | budi
```
: CONCAT(a, b, …) :: Menyambung teks. Kalau ada satu `NULL`, hasilnya `NULL`.
: CONCAT_WS(', ', a, b) :: Menyambung dengan pemisah, dan melewati yang `NULL`.
: CHAR_LENGTH(x) :: Jumlah huruf. `LENGTH` menghitung byte.
: LOWER, UPPER, TRIM :: Huruf kecil, huruf besar, membuang spasi di tepi.
: LEFT, RIGHT, SUBSTRING(x, mulai, panjang) :: Mengambil sebagian. Hitungannya dimulai dari **1**.
: REPLACE(x, cari, ganti) :: Mengganti teks.
Di MySQL, `||` berarti “atau”, bukan menyambung seperti di database lain.
```sql
SELECT CONCAT('Kota: ', kota) AS biasa, CONCAT_WS(', ', nama, kota, email) AS aman
FROM pelanggan WHERE id = 4;
```
```out
biasa | aman
NULL  | Dewi
```
### Memotong alamat email
```sql
SELECT email, SUBSTRING_INDEX(email, '@', 1) AS pengguna, SUBSTRING_INDEX(email, '@', -1) AS domain
FROM pelanggan WHERE email IS NOT NULL LIMIT 2;
```
```out
email          | pengguna | domain
budi@contoh.id | budi     | contoh.id
eko@contoh.id  | eko      | contoh.id
```
### Angka
```sql
SELECT ROUND(12345.678, 1) AS bulat, ROUND(18750, -3) AS ribuan,
       CEIL(4.1) AS naik, FLOOR(4.9) AS turun, ABS(-7) AS mutlak,
       GREATEST(3, 9, 5) AS terbesar, LEAST(3, 9, 5) AS terkecil;
```
```out
bulat   | ribuan | naik | turun | mutlak | terbesar | terkecil
12345.7 | 19000  | 5    | 4     | 7      | 9        | 3
```
`ROUND(x, -3)` membulatkan ke ribuan. Berguna untuk harga.
### Menampilkan rupiah
```sql
SELECT nama, CONCAT('Rp', FORMAT(harga / 2, 0, 'id_ID')) AS harga FROM menu ORDER BY harga DESC LIMIT 2;
```
```out
nama       | harga
Kopi susu  | Rp9.000
Roti bakar | Rp7.500
```
Ini setengah harga, diurutkan dari yang termahal. Hasilnya salah: Matcha latte seharusnya di atas dengan Rp14.000. `ORDER BY harga` di sini memakai **alias** yang berisi teks `Rp…`, bukan angka aslinya. Tulis `menu.harga` kalau ingin angka:
```sql
SELECT nama, CONCAT('Rp', FORMAT(harga / 2, 0, 'id_ID')) AS harga FROM menu ORDER BY menu.harga DESC LIMIT 2;
```
```out
nama         | harga
Matcha latte | Rp14.000
Nasi goreng  | Rp12.500
```
Biasanya lebih baik mengirim angka apa adanya, lalu merapikannya di program.
### Mengubah jenis
```sql
SELECT CAST('42' AS SIGNED) + 1 AS angka, CAST(7 / 3 AS DECIMAL(5, 2)) AS dua_desimal,
       CAST(2026 AS CHAR) AS teks;
```
```out
angka | dua_desimal | teks
43    | 2.33        | 2026
```
> Fungsi pada kolom di dalam `WHERE`, seperti `WHERE LOWER(nama) = 'kopi'`, membuat index tidak terpakai. Bandingkan kolomnya langsung kalau bisa.
?? db-fungsi-label | tulis | Label menu | 20
Tampilkan satu kolom bernama `label` berisi nama menu, lalu `' (stok '`, lalu stoknya, lalu `')'`. Pakai `CONCAT`.
```solve
SELECT CONCAT(nama, ' (stok ', stok, ')') AS label FROM menu;
```
~ concat( nama , ' (stok ', stok , ')' ) as label :: Semua bagian disambung
~ from menu :: Dari tabel menu
* Teks tetap diapit kutip satu, kolom tidak.
?? db-fungsi-bulat | tulis | Harga dibulatkan | 20
Tampilkan `nama` dan harga setelah naik 7% (`harga * 1.07`) yang dibulatkan ke ribuan dengan `ROUND`. Beri nama `harga_baru`.
```solve
SELECT nama, ROUND(harga * 1.07, -3) AS harga_baru FROM menu;
```
~ round( harga * 1.07 , -3 ) as harga_baru :: Dibulatkan ke ribuan
~ select nama , :: Nama ikut tampil
* Angka minus membulatkan ke kiri koma.
## db-tanggal | Tanggal dan waktu | Menyaring menurut hari, menghitung selisih, dan merapikan. | 10 | datefunc,datetypes,timezone
Tulis tanggal dengan bentuk `'TAHUN-BULAN-HARI'`, misalnya `'2026-12-08'`.
```sql
SELECT id, dibuat, DATE(dibuat) AS tanggal, TIME(dibuat) AS jam, HOUR(dibuat) AS pukul
FROM pesanan WHERE id <= 2;
```
```out
id | dibuat              | tanggal    | jam      | pukul
1  | 2026-12-01 09:15:00 | 2026-12-01 | 09:15:00 | 9
2  | 2026-12-01 12:30:00 | 2026-12-01 | 12:30:00 | 12
```
: NOW() :: Tanggal dan jam sekarang.
: CURDATE() :: Tanggal hari ini.
: YEAR, MONTH, DAY, HOUR :: Mengambil satu bagian.
### Mencari pesanan satu hari
```sql
SELECT id, dibuat FROM pesanan
WHERE dibuat >= '2026-12-08' AND dibuat < '2026-12-09';
```
```out
id | dibuat
6  | 2026-12-08 08:50:00
7  | 2026-12-08 13:10:00
```
```banding sql
SELECT id FROM pesanan
WHERE dibuat BETWEEN '2026-12-01' AND '2026-12-08';
---
SELECT id FROM pesanan
WHERE dibuat >= '2026-12-01' AND dibuat < '2026-12-09';
---
`'2026-12-08'` tanpa jam berarti pukul 00.00. Versi pertama membuang semua pesanan di tanggal 8. Pakai “kurang dari hari berikutnya”.
```
Cara ini juga cepat, karena index tetap bisa dipakai. `WHERE DATE(dibuat) = '2026-12-08'` hasilnya sama, tetapi harus menghitung setiap baris.
### Menambah dan mengurangi
```sql
SELECT '2026-12-23' + INTERVAL 14 DAY AS tempo,
       '2026-12-23' - INTERVAL 1 MONTH AS bulan_lalu,
       '2027-01-31' + INTERVAL 1 MONTH AS akhir_bulan,
       LAST_DAY('2026-12-23') AS hari_terakhir;
```
```out
tempo      | bulan_lalu | akhir_bulan | hari_terakhir
2027-01-06 | 2026-11-23 | 2027-02-28  | 2026-12-31
```
MySQL tidak melompat ke Maret. 31 Januari ditambah sebulan menjadi hari terakhir Februari.
### Selisih
```sql
SELECT DATEDIFF('2027-01-10', '2026-12-23') AS hari,
       TIMESTAMPDIFF(MINUTE, '2026-12-08 08:50', '2026-12-08 13:10') AS menit,
       TIMESTAMPDIFF(YEAR, '2008-12-24', '2026-12-23') AS umur;
```
```out
hari | menit | umur
18   | 260   | 17
```
: DATEDIFF(akhir, awal) :: Jumlah hari.
: TIMESTAMPDIFF(satuan, awal, akhir) :: Satuan bebas, dan urutannya **terbalik** dari `DATEDIFF`.
### Merapikan
```sql
SET lc_time_names = 'id_ID';
SELECT DATE_FORMAT(dibuat, '%W, %e %M %Y pukul %H.%i') AS waktu FROM pesanan WHERE id = 6;
```
```out
waktu
Selasa, 8 Desember 2026 pukul 08.50
```
: %W %M :: Nama hari dan bulan.
: %e %d :: Tanggal tanpa nol, dan dengan nol.
: %m %Y :: Bulan angka, dan tahun empat angka.
: %H %i :: Jam 24 dan menit. Menit memakai `i`.
### Zona waktu
Server sering memakai UTC, tujuh jam di belakang WIB. Simpan waktu dalam UTC, lalu ubah saat ditampilkan:
```sql
SELECT CONVERT_TZ('2026-12-08 18:30:00', '+00:00', '+07:00') AS wib;
```
```out
wib
2026-12-09 01:30:00
```
! Incorrect datetime value: '08/12/2026' | Bentuk tanggalnya salah. | MySQL hanya memahami tahun lebih dulu. | Ubah menjadi `'2026-12-08'` sebelum disimpan.
?? db-tanggal-hari | tulis | Pesanan 1 Desember | 25
Tampilkan `id` pesanan yang dibuat pada 1 Desember 2026. Pakai `>=` dan `<` pada kolom `dibuat`, tanpa fungsi.
```solve
SELECT id FROM pesanan
WHERE dibuat >= '2026-12-01' AND dibuat < '2026-12-02';
```
~ select id from pesanan :: Mengambil id pesanan
~ dibuat >= '2026-12-01' :: Mulai dari awal hari
~ dibuat < '2026-12-02' :: Sebelum hari berikutnya
!~ date( :: Tanpa fungsi supaya index terpakai
* Batas atasnya adalah hari berikutnya.
?? db-tanggal-tempo | tulis | Batas ambil | 20
Tampilkan `id` dan `dibuat + INTERVAL 3 DAY` dari `pesanan`. Beri nama `batas_ambil`.
```solve
SELECT id, dibuat + INTERVAL 3 DAY AS batas_ambil FROM pesanan;
```
~ select id , dibuat + interval 3 day as batas_ambil from pesanan :: Ditambah tiga hari
* Satuan harinya ditulis tunggal: `DAY`.
## db-case | Memilih nilai dengan CASE | Percabangan di dalam SQL. | 7 | case,flow
`CASE` bekerja seperti `if` dan `else`.
```sql
SELECT nama, stok,
  CASE
    WHEN stok = 0 THEN 'Habis'
    WHEN stok < 10 THEN 'Hampir habis'
    ELSE 'Aman'
  END AS keadaan
FROM menu;
```
```out
nama          | stok | keadaan
Kopi susu     | 20   | Aman
Teh melati    | 35   | Aman
Es jeruk      | 0    | Habis
Nasi goreng   | 12   | Aman
Mi ayam       | 9    | Hampir habis
Roti bakar    | 6    | Hampir habis
Pisang goreng | 15   | Aman
Matcha latte  | 5    | Hampir habis
```
Syaratnya diperiksa dari atas. Yang pertama benar langsung dipakai. Tanpa `ELSE`, sisanya menjadi `NULL`.
### Bentuk singkat
```sql
SELECT id, CASE status WHEN 'baru' THEN 'Menunggu' WHEN 'selesai' THEN 'Beres' ELSE 'Dibatalkan' END AS label,
       IF(pelanggan_id IS NULL, 'Tamu', 'Anggota') AS jenis
FROM pesanan WHERE id >= 6;
```
```out
id | label    | jenis
6  | Beres    | Anggota
7  | Menunggu | Anggota
8  | Menunggu | Tamu
```
`IF(syarat, ya, tidak)` cukup untuk dua pilihan, tetapi hanya ada di MySQL.
### Urutan buatan sendiri
```sql
SELECT id, status FROM pesanan
ORDER BY CASE status WHEN 'baru' THEN 1 WHEN 'selesai' THEN 2 ELSE 3 END, id;
```
```out
id | status
7  | baru
8  | baru
1  | selesai
2  | selesai
3  | selesai
5  | selesai
6  | selesai
4  | batal
```
Pesanan baru selalu di atas.
### Menghitung dengan syarat
```sql
SELECT SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END) AS selesai,
       SUM(status = 'batal') AS batal
FROM pesanan;
```
```out
selesai | batal
5       | 1
```
Karena benar bernilai 1, `SUM(syarat)` menghitung berapa yang cocok. `SUM` dibahas di bab berikutnya.
?? db-case-harga | tulis | Kelas harga | 25
Tampilkan `nama` dan kolom `kelas` dari `menu`: `'Murah'` kalau `harga < 15000`, selain itu `'Biasa'`. Pakai `CASE`.
```solve
SELECT nama,
  CASE WHEN harga < 15000 THEN 'Murah' ELSE 'Biasa' END AS kelas
FROM menu;
```
~ case when harga < 15000 then 'Murah' :: Syarat pertama benar
~ else 'Biasa' end as kelas :: Sisanya Biasa, lalu diberi nama
* Jangan lupa menutup dengan `END`.
# Merangkum data
## db-agregat | COUNT, SUM, dan AVG | Satu angka dari banyak baris. | 8 | aggregate,counttut
```sql
SELECT COUNT(*) AS banyak, SUM(stok) AS total_stok, AVG(harga) AS rata_rata,
       MIN(harga) AS termurah, MAX(harga) AS termahal
FROM menu;
```
```out
banyak | total_stok | rata_rata  | termurah | termahal
8      | 102        | 17500.0000 | 10000    | 28000
```
Delapan baris diringkas menjadi satu.
### COUNT dan NULL
```sql
SELECT COUNT(*) AS baris, COUNT(email) AS punya_email, COUNT(DISTINCT kota) AS macam_kota
FROM pelanggan;
```
```out
baris | punya_email | macam_kota
5     | 4           | 3
```
: COUNT(*) :: Semua baris.
: COUNT(kolom) :: Hanya yang bukan `NULL`.
: COUNT(DISTINCT kolom) :: Berapa macam.
`SUM`, `AVG`, `MIN`, dan `MAX` juga melewati `NULL`. Rata-rata dari 10, 20, dan `NULL` adalah 15, bukan 10.
### Kalau tidak ada barisnya
```sql
SELECT COUNT(*) AS banyak, SUM(harga) AS jumlah, COALESCE(SUM(harga), 0) AS aman
FROM menu WHERE harga > 999999;
```
```out
banyak | jumlah | aman
0      | NULL   | 0
```
`COUNT` menghasilkan 0, tetapi `SUM` menghasilkan `NULL`. Bungkus dengan `COALESCE` supaya program tidak bingung.
### Nilai sebuah pesanan
```sql
SELECT SUM(jumlah * harga_satuan) AS total, SUM(jumlah) AS barang
FROM pesanan_item WHERE pesanan_id = 1;
```
```out
total | barang
51000 | 3
```
### Bukan untuk mencari barisnya
“Menu apa yang termahal?” tidak bisa dijawab dengan `SELECT nama, MAX(harga)`. `MAX` hanya memberi angkanya. Pakai urutan:
```sql
SELECT nama, harga FROM menu ORDER BY harga DESC LIMIT 1;
```
```out
nama         | harga
Matcha latte | 28000
```
! Invalid use of group function | Fungsi ringkasan dipakai di `WHERE`. | `WHERE` dikerjakan sebelum baris diringkas. | Pakai `HAVING`, dibahas di materi berikutnya.
?? db-agregat-omzet | tulis | Jumlah barang terjual | 20
Tampilkan jumlah seluruh kolom `jumlah` dari `pesanan_item`. Beri nama `terjual`.
```solve
SELECT SUM(jumlah) AS terjual FROM pesanan_item;
```
~ select sum( jumlah ) as terjual from pesanan_item :: Semua jumlah ditambahkan
* `SUM` menambah, `COUNT` menghitung baris.
?? db-agregat-habis | tulis | Berapa yang habis? | 20
Hitung berapa menu yang `stok`-nya 0. Pakai `COUNT(*)` dan beri nama `habis`.
```solve
SELECT COUNT(*) AS habis FROM menu WHERE stok = 0;
```
~ select count( * ) as habis from menu where stok = 0 :: Menghitung menu yang habis
* Saring dulu dengan `WHERE`.
## db-kelompok | GROUP BY dan HAVING | Ringkasan untuk setiap kelompok. | 10 | groupby,having,groupmode
```sql
SELECT kategori_id, COUNT(*) AS banyak, AVG(harga) AS rata_rata
FROM menu
GROUP BY kategori_id;
```
```out
kategori_id | banyak | rata_rata
1           | 4      | 17000.0000
2           | 2      | 22500.0000
3           | 2      | 13500.0000
```
Baris dengan `kategori_id` yang sama dikumpulkan, lalu setiap kelompok diringkas menjadi satu baris.
### Penjualan per hari
```sql
SELECT DATE(dibuat) AS tanggal, COUNT(*) AS pesanan
FROM pesanan
WHERE status <> 'batal'
GROUP BY tanggal
ORDER BY tanggal;
```
```out
tanggal    | pesanan
2026-12-01 | 2
2026-12-02 | 1
2026-12-05 | 1
2026-12-08 | 2
2026-12-09 | 1
```
Tanggal 3 tidak tampil, karena satu-satunya pesanan hari itu dibatalkan. `GROUP BY` hanya menampilkan kelompok yang punya isi.
### Menyaring kelompok
```sql
SELECT menu_id, SUM(jumlah) AS terjual
FROM pesanan_item
GROUP BY menu_id
HAVING terjual >= 3
ORDER BY terjual DESC;
```
```out
menu_id | terjual
1       | 5
2       | 3
5       | 3
7       | 3
```
: WHERE :: Menyaring baris **sebelum** dikelompokkan.
: HAVING :: Menyaring kelompok **setelah** diringkas.
Kalau syaratnya bisa ditulis di `WHERE`, tulis di sana. Barisnya dibuang lebih awal, jadi lebih cepat.
### Kolom di luar kelompok
```sql
SELECT kategori_id, nama, MAX(harga) FROM menu GROUP BY kategori_id;
```
```out
ERROR 1055 (42000): Expression #2 of SELECT list is not in GROUP BY clause and contains nonaggregated column 'kedai.menu.nama' which is not functionally dependent on columns in GROUP BY clause; this is incompatible with sql_mode=only_full_group_by
```
Kategori 1 punya empat nama. MySQL menolak menebak yang mana. Setiap kolom di `SELECT` harus ada di `GROUP BY` atau dibungkus fungsi ringkasan.
### Mengumpulkan teks
```sql
SELECT kategori_id, GROUP_CONCAT(nama ORDER BY nama SEPARATOR ', ') AS daftar
FROM menu GROUP BY kategori_id;
```
```out
kategori_id | daftar
1           | Es jeruk, Kopi susu, Matcha latte, Teh melati
2           | Mi ayam, Nasi goreng
3           | Pisang goreng, Roti bakar
```
Hasilnya dipotong setelah 1024 byte. Untuk daftar panjang, ambil barisnya satu per satu.
### Baris jumlah total
```sql
SELECT IF(GROUPING(kategori_id), 'Semua', kategori_id) AS kategori, SUM(stok) AS stok
FROM menu GROUP BY kategori_id WITH ROLLUP;
```
```out
kategori | stok
1        | 60
2        | 21
3        | 21
Semua    | 102
```
### Urutan lengkap
`FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`. Kamu menulis `SELECT` di awal, tetapi hasilnya dibuat hampir di akhir.
! this is incompatible with sql_mode=only_full_group_by | Ada kolom yang tidak dikelompokkan. | Satu kelompok punya beberapa nilai untuk kolom itu. | Tambahkan kolomnya ke `GROUP BY`, atau bungkus dengan `MAX`. Jangan mematikan `only_full_group_by`.
?? db-kelompok-kota | tulis | Pelanggan per kota | 25
Tampilkan `kota` dan `COUNT(*) AS banyak` dari `pelanggan`, satu baris untuk setiap kota.
```solve
SELECT kota, COUNT(*) AS banyak FROM pelanggan GROUP BY kota;
```
~ select kota , count( * ) as banyak from pelanggan :: Kota dan jumlahnya
~ group by kota :: Dikelompokkan menurut kota
* Kelompokkan menurut kolom yang ditampilkan.
?? db-kelompok-having | perbaiki | Syarat di tempat yang salah | 25
Yang diinginkan adalah kategori dengan lebih dari satu menu. Pindahkan syaratnya ke tempat yang tepat.
```start
SELECT kategori_id, COUNT(*) AS banyak
FROM menu
WHERE COUNT(*) > 1
GROUP BY kategori_id;
```
```solve
SELECT kategori_id, COUNT(*) AS banyak
FROM menu
GROUP BY kategori_id
HAVING COUNT(*) > 1;
```
~ group by kategori_id having :: Kelompoknya disaring setelah diringkas
~ > 1 :: Lebih dari satu menu
!~ where :: WHERE tidak dipakai lagi
* Kelompok disaring dengan `HAVING`, setelah `GROUP BY`.
