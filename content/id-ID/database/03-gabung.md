# Menggabungkan tabel
## db-join | JOIN | Menyatukan data dari dua tabel atau lebih. | 11 | join,jointut,alias
Tabel `menu` hanya menyimpan `kategori_id`. Namanya ada di tabel `kategori`. `JOIN` memasangkan keduanya.
```sql
SELECT menu.nama, kategori.nama AS kategori
FROM menu
JOIN kategori ON kategori.id = menu.kategori_id
ORDER BY menu.id;
```
```out
nama          | kategori
Kopi susu     | Minuman
Teh melati    | Minuman
Es jeruk      | Minuman
Nasi goreng   | Makanan
Mi ayam       | Makanan
Roti bakar    | Camilan
Pisang goreng | Camilan
Matcha latte  | Minuman
```
: JOIN kategori :: Tabel yang digabungkan.
: ON kategori.id = menu.kategori_id :: Aturan memasangkan barisnya.
: menu.nama :: Kedua tabel punya kolom `nama`, jadi sebutkan tabelnya.
### Nama pendek
```sql
SELECT p.id, c.nama, p.status
FROM pesanan AS p
JOIN pelanggan AS c ON c.id = p.pelanggan_id
WHERE p.status = 'baru';
```
```out
id | nama | status
7  | Sari | baru
```
Pesanan 8 juga berstatus baru, tetapi tidak tampil. Pemesannya tamu, jadi tidak punya pasangan. `JOIN` biasa hanya menampilkan baris yang **punya pasangan**.
### Lebih dari dua tabel
```sql
SELECT p.id, c.nama AS pembeli, m.nama AS menu, i.jumlah, i.jumlah * i.harga_satuan AS subtotal
FROM pesanan AS p
JOIN pelanggan AS c ON c.id = p.pelanggan_id
JOIN pesanan_item AS i ON i.pesanan_id = p.id
JOIN menu AS m ON m.id = i.menu_id
WHERE p.id <= 2
ORDER BY p.id, m.nama;
```
```out
id | pembeli | menu        | jumlah | subtotal
1  | Sabrina    | Kopi susu   | 2      | 36000
1  | Sabrina    | Roti bakar  | 1      | 15000
2  | Budi    | Nasi goreng | 1      | 25000
2  | Budi    | Teh melati  | 1      | 10000
```
Bacalah satu per satu: pesanan, siapa pembelinya, apa isinya, lalu nama menunya.
### Baris yang berlipat
Pesanan 1 tampil dua kali karena punya dua isi. Ini benar, tetapi berbahaya kalau kamu menghitung pesanan:
```sql
SELECT COUNT(*) AS salah, COUNT(DISTINCT p.id) AS benar
FROM pesanan AS p
JOIN pesanan_item AS i ON i.pesanan_id = p.id;
```
```out
salah | benar
13    | 8
```
### Total setiap pesanan
```sql
SELECT p.id, SUM(i.jumlah * i.harga_satuan) AS total
FROM pesanan AS p
JOIN pesanan_item AS i ON i.pesanan_id = p.id
WHERE p.status = 'selesai'
GROUP BY p.id
ORDER BY total DESC;
```
```out
id | total
5  | 56000
1  | 51000
6  | 43000
2  | 35000
3  | 18000
```
### Lupa menulis ON
```sql
SELECT COUNT(*) AS baris FROM menu JOIN kategori;
```
```out
baris
32
```
Setiap menu dipasangkan dengan **setiap** kategori: 8 × 4. Dengan dua tabel berisi sepuluh ribu baris, hasilnya seratus juta.
### Menggabungkan tabel dengan dirinya sendiri
```sql
SELECT a.nama, b.nama AS sekota
FROM pelanggan AS a
JOIN pelanggan AS b ON b.kota = a.kota AND b.id > a.id;
```
```out
nama | sekota
Sabrina | Sari
```
`b.id > a.id` mencegah Sabrina dipasangkan dengan dirinya sendiri, dan mencegah pasangan yang sama tampil dua kali.
! Column 'nama' in field list is ambiguous | Beberapa tabel punya kolom itu. | Tabelnya tidak disebutkan. | Tulis `menu.nama` atau `m.nama`.
?? db-join-menu | tulis | Menu dan kategorinya | 25
Dari `menu AS m`, gabungkan `kategori AS k` dengan syarat `k.id = m.kategori_id`. Tampilkan `m.nama` dan `k.nama AS kategori`.
```solve
SELECT m.nama, k.nama AS kategori
FROM menu AS m
JOIN kategori AS k ON k.id = m.kategori_id;
```
~ select m.nama , k.nama as kategori :: Kedua nama tampil
~ from menu as m :: Dimulai dari menu
~ join kategori as k on k.id = m.kategori_id :: Dipasangkan lewat kategori_id
* Aturan memasangkan ditulis setelah `ON`.
?? db-join-lipat | perbaiki | Jumlah pesanan yang salah | 25
Pesanan dengan dua isi terhitung dua kali. Perbaiki hitungannya.
```start
SELECT COUNT(*) AS pesanan
FROM pesanan AS p
JOIN pesanan_item AS i ON i.pesanan_id = p.id;
```
```solve
SELECT COUNT(DISTINCT p.id) AS pesanan
FROM pesanan AS p
JOIN pesanan_item AS i ON i.pesanan_id = p.id;
```
~ count( distinct p.id ) as pesanan :: Setiap pesanan dihitung sekali
* Hitung `id` yang berbeda saja.
## db-left-join | LEFT JOIN | Menampilkan yang tidak punya pasangan. | 9 | join,outerjoin
```sql
SELECT p.id, COALESCE(c.nama, 'Tamu') AS pembeli
FROM pesanan AS p
LEFT JOIN pelanggan AS c ON c.id = p.pelanggan_id
WHERE p.id >= 6;
```
```out
id | pembeli
6  | Sabrina
7  | Sari
8  | Tamu
```
`LEFT JOIN` menampilkan **semua** baris tabel kiri (yang ditulis setelah `FROM`). Kalau tidak ada pasangannya, kolom tabel kanan berisi `NULL`.
### Mencari yang belum ada
Siapa yang belum pernah memesan?
```sql
SELECT c.nama
FROM pelanggan AS c
LEFT JOIN pesanan AS p ON p.pelanggan_id = c.id
WHERE p.id IS NULL;
```
```out
nama
Eko
```
1. Semua pelanggan ditampilkan.
2. Yang tidak punya pesanan mendapat `NULL`.
3. `WHERE` hanya menyisakan yang `NULL` itu.
### Menghitung, termasuk yang nol
```sql
SELECT k.nama, COUNT(m.id) AS banyak
FROM kategori AS k
LEFT JOIN menu AS m ON m.kategori_id = k.id
GROUP BY k.id, k.nama;
```
```out
nama    | banyak
Camilan | 2
Makanan | 2
Minuman | 4
Paket   | 0
```
Pakai `COUNT(m.id)`, bukan `COUNT(*)`. Kategori Paket tetap punya satu baris berisi `NULL`, jadi `COUNT(*)` menghasilkan 1.
### Syarat di ON atau di WHERE?
```sql
SELECT c.nama, COUNT(p.id) AS batal
FROM pelanggan AS c
LEFT JOIN pesanan AS p ON p.pelanggan_id = c.id AND p.status = 'batal'
GROUP BY c.id, c.nama;
```
```out
nama | batal
Sabrina | 0
Budi | 0
Sari | 1
Dewi | 0
Eko  | 0
```
```banding sql
SELECT c.nama FROM pelanggan AS c
LEFT JOIN pesanan AS p ON p.pelanggan_id = c.id
WHERE p.status = 'batal';
---
SELECT c.nama FROM pelanggan AS c
LEFT JOIN pesanan AS p ON p.pelanggan_id = c.id AND p.status = 'batal';
---
Syarat di `WHERE` membuang baris yang `NULL`, sehingga `LEFT JOIN` menjadi seperti `JOIN` biasa. Syarat untuk tabel kanan ditulis di `ON`.
```
### Jenis lainnya
: RIGHT JOIN :: Kebalikannya. Hampir selalu lebih mudah dibaca kalau tabelnya ditukar dan memakai `LEFT JOIN`.
: CROSS JOIN :: Semua pasangan yang mungkin. Dipakai dengan sengaja, misalnya membuat jadwal.
: FULL JOIN :: Tidak ada di MySQL. Tiru dengan `LEFT JOIN`, `UNION`, dan `RIGHT JOIN`.
?? db-left-join-belum | tulis | Menu yang tidak laku | 30
Tampilkan `m.nama` dari `menu AS m` yang tidak pernah ada di `pesanan_item AS i`. Pakai `LEFT JOIN` dengan `i.menu_id = m.id`, lalu periksa `i.menu_id`.
```solve
SELECT m.nama
FROM menu AS m
LEFT JOIN pesanan_item AS i ON i.menu_id = m.id
WHERE i.menu_id IS NULL;
```
~ from menu as m left join pesanan_item as i on i.menu_id = m.id :: Semua menu tetap ikut
~ where i.menu_id is null :: Hanya yang tidak punya pasangan
* Yang tidak punya pasangan berisi NULL.
?? db-left-join-nol | perbaiki | Kategori kosong terhitung satu | 20
Kategori Paket belum punya menu, tetapi hasilnya 1. Perbaiki hitungannya.
```start
SELECT k.nama, COUNT(*) AS banyak
FROM kategori AS k
LEFT JOIN menu AS m ON m.kategori_id = k.id
GROUP BY k.id, k.nama;
```
```solve
SELECT k.nama, COUNT(m.id) AS banyak
FROM kategori AS k
LEFT JOIN menu AS m ON m.kategori_id = k.id
GROUP BY k.id, k.nama;
```
~ count( m.id ) as banyak :: Hanya menu yang ada yang dihitung
* Hitung kolom milik tabel kanan.
## db-subquery | Pertanyaan di dalam pertanyaan | Subquery, IN, dan EXISTS. | 9 | subquery,exists,correlated
Menu apa yang harganya di atas rata-rata? Kamu perlu dua langkah: hitung rata-rata, lalu bandingkan. **Subquery** menyatukannya.
```sql
SELECT nama, harga FROM menu
WHERE harga > (SELECT AVG(harga) FROM menu);
```
```out
nama         | harga
Kopi susu    | 18000
Nasi goreng  | 25000
Mi ayam      | 20000
Matcha latte | 28000
```
Yang di dalam kurung dikerjakan lebih dulu dan menghasilkan satu angka.
### Menghasilkan daftar
```sql
SELECT nama FROM pelanggan
WHERE id IN (SELECT pelanggan_id FROM pesanan WHERE status = 'selesai');
```
```out
nama
Sabrina
Budi
Dewi
```
Sabrina punya tiga pesanan selesai, tetapi hanya tampil sekali. Dengan `JOIN`, namanya tampil tiga kali.
### EXISTS: ada atau tidak
```sql
SELECT m.nama FROM menu AS m
WHERE NOT EXISTS (SELECT 1 FROM pesanan_item AS i WHERE i.menu_id = m.id);
```
```out
nama
Matcha latte
```
Subquery ini memakai `m.id` dari luar, jadi seolah dijalankan untuk setiap menu. `EXISTS` berhenti begitu menemukan satu baris.
### Jebakan NOT IN
```sql
SELECT nama FROM pelanggan WHERE id NOT IN (SELECT pelanggan_id FROM pesanan);
```
```out
Empty set
```
Hasilnya kosong, padahal Eko belum pernah memesan. Penyebabnya pesanan tamu yang `pelanggan_id`-nya `NULL`. Pakai `NOT EXISTS`, yang tidak terganggu `NULL`:
```sql
SELECT c.nama FROM pelanggan AS c
WHERE NOT EXISTS (SELECT 1 FROM pesanan AS p WHERE p.pelanggan_id = c.id);
```
```out
nama
Eko
```
### Sebagai kolom
```sql
SELECT k.nama, (SELECT MAX(m.harga) FROM menu AS m WHERE m.kategori_id = k.id) AS termahal
FROM kategori AS k;
```
```out
nama    | termahal
Camilan | 15000
Makanan | 25000
Minuman | 28000
Paket   | NULL
```
### Sebagai tabel
```sql
SELECT AVG(total) AS rata_rata
FROM (
  SELECT SUM(jumlah * harga_satuan) AS total
  FROM pesanan_item GROUP BY pesanan_id
) AS per_pesanan;
```
```out
rata_rata
38125.0000
```
Tabel sementara ini wajib diberi nama. Ringkasan dari ringkasan memang butuh dua tingkat.
### JOIN atau subquery?
- Butuh kolom dari kedua tabel: `JOIN`.
- Hanya memeriksa ada atau tidak: `EXISTS`.
- Membandingkan dengan satu angka: subquery.
! Subquery returns more than 1 row | Tanda `=` hanya menerima satu nilai. | Subquery-nya menghasilkan beberapa baris. | Ganti `=` dengan `IN`, atau pastikan hasilnya satu.
?? db-subquery-mahal | tulis | Yang termahal | 25
Tampilkan `nama` menu yang `harga`-nya sama dengan `MAX(harga)` dari `menu`. Pakai subquery.
```solve
SELECT nama FROM menu
WHERE harga = (SELECT MAX(harga) FROM menu);
```
~ select nama from menu where harga = :: Harganya dibandingkan
~ ( select max( harga ) from menu ) :: Harga termahal dicari di dalam kurung
* Subquery selalu di dalam kurung.
?? db-subquery-ada | perbaiki | Hasil kosong karena NULL | 30
Ubah menjadi `NOT EXISTS` dengan syarat `p.pelanggan_id = c.id`. Mulai subquery-nya dengan `SELECT 1`.
```start
SELECT c.nama FROM pelanggan AS c
WHERE c.id NOT IN (SELECT p.pelanggan_id FROM pesanan AS p);
```
```solve
SELECT c.nama FROM pelanggan AS c
WHERE NOT EXISTS (SELECT 1 FROM pesanan AS p WHERE p.pelanggan_id = c.id);
```
~ where not exists ( select 1 from pesanan as p :: Memakai NOT EXISTS
~ where p.pelanggan_id = c.id ) :: Dihubungkan dengan pelanggan di luar
* Hubungkan bagian dalam dengan `c.id`.
## db-cte | WITH: memberi nama pada langkah | Pertanyaan panjang yang mudah dibaca. | 9 | with,recursive
Subquery bertumpuk sulit dibaca. **CTE** (*common table expression*) memberi nama pada setiap langkah, seperti variabel.
```sql
WITH total AS (
  SELECT pesanan_id, SUM(jumlah * harga_satuan) AS nilai
  FROM pesanan_item
  GROUP BY pesanan_id
)
SELECT c.nama, SUM(t.nilai) AS belanja
FROM total AS t
JOIN pesanan AS p ON p.id = t.pesanan_id
JOIN pelanggan AS c ON c.id = p.pelanggan_id
WHERE p.status = 'selesai'
GROUP BY c.id, c.nama
ORDER BY belanja DESC;
```
```out
nama | belanja
Sabrina | 112000
Dewi | 56000
Budi | 35000
```
1. `total` menghitung nilai setiap pesanan.
2. Bagian bawah memakainya seperti tabel biasa.
CTE hanya hidup selama satu perintah. Tidak ada yang disimpan.
### Beberapa langkah
```sql
WITH terjual AS (
  SELECT menu_id, SUM(jumlah) AS banyak FROM pesanan_item GROUP BY menu_id
),
rata AS (
  SELECT AVG(banyak) AS nilai FROM terjual
)
SELECT m.nama, t.banyak
FROM terjual AS t
JOIN menu AS m ON m.id = t.menu_id
CROSS JOIN rata AS r
WHERE t.banyak > r.nilai;
```
```out
nama          | banyak
Kopi susu     | 5
Teh melati    | 3
Mi ayam       | 3
Pisang goreng | 3
```
Pisahkan dengan koma, dan tulis `WITH` satu kali saja. Langkah kedua boleh memakai langkah pertama.
### Mengulang: WITH RECURSIVE
Penjualan harian tadi melewatkan tanggal tanpa pesanan. Buat dulu deretan tanggalnya:
```sql
WITH RECURSIVE hari AS (
  SELECT DATE('2026-12-01') AS tanggal
  UNION ALL
  SELECT tanggal + INTERVAL 1 DAY FROM hari WHERE tanggal < '2026-12-06'
)
SELECT h.tanggal, COUNT(p.id) AS pesanan
FROM hari AS h
LEFT JOIN pesanan AS p ON p.dibuat >= h.tanggal AND p.dibuat < h.tanggal + INTERVAL 1 DAY
GROUP BY h.tanggal
ORDER BY h.tanggal;
```
```out
tanggal    | pesanan
2026-12-01 | 2
2026-12-02 | 1
2026-12-03 | 1
2026-12-04 | 0
2026-12-05 | 1
2026-12-06 | 0
```
: Bagian atas UNION ALL :: Titik awal.
: Bagian bawah :: Dijalankan berulang dengan hasil sebelumnya, sampai `WHERE`-nya tidak benar lagi.
Cara yang sama dipakai untuk data bertingkat, seperti kategori di dalam kategori atau struktur pegawai. MySQL berhenti setelah 1000 putaran supaya tidak berjalan selamanya.
?? db-cte-tulis | isi | Memberi nama langkah | 25
Lengkapi supaya langkah pertama bernama `laku` dan dipakai di bagian bawah.
```start
___ laku AS (
  SELECT menu_id, SUM(jumlah) AS banyak
  FROM pesanan_item GROUP BY menu_id
)
SELECT m.nama, l.banyak
FROM menu AS m
JOIN ___ AS l ON l.menu_id = m.id;
```
```solve
WITH laku AS (
  SELECT menu_id, SUM(jumlah) AS banyak
  FROM pesanan_item GROUP BY menu_id
)
SELECT m.nama, l.banyak
FROM menu AS m
JOIN laku AS l ON l.menu_id = m.id;
```
~ with laku as ( select menu_id :: Langkahnya diberi nama
~ join laku as l on l.menu_id = m.id :: Namanya dipakai seperti tabel
* Kata pembukanya berarti “dengan”.
## db-window | Window function | Peringkat dan jumlah berjalan tanpa meringkas baris. | 10 | window,windowfunc,frames
`GROUP BY` meringkas baris. **Window function** menghitung dari beberapa baris, tetapi semua barisnya tetap tampil.
```sql
SELECT nama, kategori_id, harga,
       AVG(harga) OVER (PARTITION BY kategori_id) AS rata_kategori
FROM menu WHERE kategori_id > 1
ORDER BY kategori_id, id;
```
```out
nama          | kategori_id | harga | rata_kategori
Nasi goreng   | 2           | 25000 | 22500.0000
Mi ayam       | 2           | 20000 | 22500.0000
Roti bakar    | 3           | 15000 | 13500.0000
Pisang goreng | 3           | 12000 | 13500.0000
```
: OVER (…) :: Menandai bahwa ini window function.
: PARTITION BY :: Menghitung terpisah untuk setiap kelompok.
### Peringkat
```sql
SELECT nama, harga,
       ROW_NUMBER() OVER (ORDER BY harga, id) AS nomor,
       RANK() OVER (ORDER BY harga) AS peringkat,
       DENSE_RANK() OVER (ORDER BY harga) AS padat
FROM menu ORDER BY nomor LIMIT 5;
```
```out
nama          | harga | nomor | peringkat | padat
Teh melati    | 10000 | 1     | 1         | 1
Es jeruk      | 12000 | 2     | 2         | 2
Pisang goreng | 12000 | 3     | 2         | 2
Roti bakar    | 15000 | 4     | 4         | 3
Kopi susu     | 18000 | 5     | 5         | 4
```
: ROW_NUMBER :: Selalu berbeda, walaupun nilainya sama.
: RANK :: Yang sama mendapat peringkat sama, lalu melompat.
: DENSE_RANK :: Sama, tetapi tidak melompat.
### Satu terbaik dari setiap kelompok
Menu termahal di setiap kategori, lengkap dengan namanya:
```sql
WITH urut AS (
  SELECT kategori_id, nama, harga,
         ROW_NUMBER() OVER (PARTITION BY kategori_id ORDER BY harga DESC, id) AS nomor
  FROM menu
)
SELECT kategori_id, nama, harga FROM urut WHERE nomor = 1;
```
```out
kategori_id | nama         | harga
1           | Matcha latte | 28000
2           | Nasi goreng  | 25000
3           | Roti bakar   | 15000
```
Window function dihitung setelah `WHERE`, jadi hasilnya harus dibungkus dulu sebelum disaring. Ganti `nomor = 1` menjadi `nomor <= 3` untuk tiga teratas.
### Jumlah berjalan
```sql
WITH harian AS (
  SELECT DATE(p.dibuat) AS tanggal, SUM(i.jumlah * i.harga_satuan) AS omzet
  FROM pesanan AS p JOIN pesanan_item AS i ON i.pesanan_id = p.id
  WHERE p.status = 'selesai'
  GROUP BY DATE(p.dibuat)
)
SELECT tanggal, omzet,
       SUM(omzet) OVER (ORDER BY tanggal) AS terkumpul,
       omzet - LAG(omzet) OVER (ORDER BY tanggal) AS selisih
FROM harian;
```
```out
tanggal    | omzet | terkumpul | selisih
2026-12-01 | 86000 | 86000     | NULL
2026-12-02 | 18000 | 104000    | -68000
2026-12-05 | 56000 | 160000    | 38000
2026-12-08 | 43000 | 203000    | -13000
```
: SUM(…) OVER (ORDER BY tanggal) :: Ditambahkan dari awal sampai baris ini.
: LAG(x) :: Nilai baris sebelumnya. `LEAD` untuk baris berikutnya.
### Persentase dari total
```sql
SELECT menu_id, SUM(jumlah) AS terjual,
       ROUND(100 * SUM(jumlah) / SUM(SUM(jumlah)) OVER (), 1) AS persen
FROM pesanan_item GROUP BY menu_id ORDER BY terjual DESC, menu_id LIMIT 3;
```
```out
menu_id | terjual | persen
1       | 5       | 26.3
2       | 3       | 15.8
5       | 3       | 15.8
```
`OVER ()` tanpa isi berarti seluruh hasil.
?? db-window-peringkat | tulis | Peringkat harga | 30
Tampilkan `nama` dan `RANK()` menurut `harga` dari yang termahal, dari tabel `menu`. Beri nama `peringkat`.
```solve
SELECT nama, RANK() OVER (ORDER BY harga DESC) AS peringkat FROM menu;
```
~ rank( ) over ( order by harga desc ) as peringkat :: Peringkat dari yang termahal
~ from menu :: Dari tabel menu
* Urutannya ditulis di dalam `OVER`.
?? db-window-kelompok | isi | Nomor di setiap kategori | 25
Lengkapi supaya nomornya mulai dari 1 lagi di setiap kategori.
```start
SELECT nama,
  ROW_NUMBER() ___ (___ kategori_id ORDER BY harga) AS nomor
FROM menu;
```
```solve
SELECT nama,
  ROW_NUMBER() OVER (PARTITION BY kategori_id ORDER BY harga) AS nomor
FROM menu;
```
~ over ( partition by kategori_id order by harga ) as nomor :: Dihitung per kategori
* `GROUP BY` di sini diganti kata lain yang berarti “dibagi menurut”.
## db-union | UNION | Menumpuk hasil dari beberapa pertanyaan. | 6 | union,intersect
`JOIN` menambah kolom ke samping. `UNION` menambah baris ke bawah.
```sql
SELECT nama, 'Menu' AS jenis FROM menu WHERE nama LIKE '%s%' AND kategori_id = 1
UNION ALL
SELECT nama, 'Pelanggan' FROM pelanggan WHERE nama LIKE '%s%';
```
```out
nama      | jenis
Kopi susu | Menu
Es jeruk  | Menu
Sari      | Pelanggan
```
Jumlah kolomnya harus sama, dan namanya mengikuti bagian pertama.
: UNION ALL :: Menyatukan apa adanya. Lebih cepat.
: UNION :: Membuang baris yang sama persis.
```sql
SELECT kategori_id FROM menu WHERE harga > 18000
UNION
SELECT kategori_id FROM menu WHERE stok = 0;
```
```out
kategori_id
2
1
```
### Mengurutkan gabungannya
```sql
(SELECT nama, harga FROM menu ORDER BY harga DESC LIMIT 1)
UNION ALL
(SELECT nama, harga FROM menu ORDER BY harga LIMIT 1)
ORDER BY harga;
```
```out
nama         | harga
Teh melati   | 10000
Matcha latte | 28000
```
`ORDER BY` di dalam kurung hanya untuk bagian itu. Yang di luar mengurutkan semuanya.
### Yang sama dan yang berbeda
Sejak MySQL 8.0.31 tersedia juga:
```sql
SELECT id FROM menu EXCEPT SELECT menu_id FROM pesanan_item;
```
```out
id
8
```
: INTERSECT :: Hanya yang ada di keduanya.
: EXCEPT :: Ada di yang pertama, tidak ada di yang kedua.
?? db-union-kontak | tulis | Satu daftar nama | 20
Satukan `nama` dari `kategori` dan `nama` dari `menu`, dalam urutan itu, tanpa membuang yang sama.
```solve
SELECT nama FROM kategori
UNION ALL
SELECT nama FROM menu;
```
~ select nama from kategori union all select nama from menu :: Kedua daftar ditumpuk
* Yang mempertahankan baris kembar memakai kata tambahan `ALL`.
# Mengubah data
## db-insert | Menambah data | Satu baris, banyak baris, dan data yang sudah ada. | 9 | insert,upsert,lastid
```sql
INSERT INTO menu (kategori_id, nama, harga, stok) VALUES (3, 'Donat', 8000, 10);
SELECT LAST_INSERT_ID() AS id_baru;
```
```out
id_baru
9
```
: (kategori_id, nama, …) :: Kolom yang diisi. Selalu tulis, supaya tetap benar kalau tabelnya bertambah kolom.
: VALUES (…) :: Isinya, dengan urutan yang sama.
: LAST_INSERT_ID() :: `id` yang baru dibuat oleh sambunganmu sendiri. Aman walaupun orang lain juga sedang menambah.
Kolom `id` tidak ditulis karena diisi otomatis. Kolom yang punya `DEFAULT` juga boleh dilewati.
### Banyak sekaligus
```sql
INSERT INTO pelanggan (nama, kota) VALUES ('Fajar', 'Bogor'), ('Gita', 'Bandung'), ('Hana', NULL);
```
```out
Query OK, 3 rows affected
Records: 3  Duplicates: 0  Warnings: 0
```
Satu perintah berisi seratus baris jauh lebih cepat daripada seratus perintah.
### Aturan yang menolak
```sql
INSERT INTO menu (kategori_id, nama, harga) VALUES (1, 'Kopi susu', 20000);
INSERT INTO menu (kategori_id, nama, harga) VALUES (99, 'Kopi hitam', 9000);
INSERT INTO menu (kategori_id, nama, harga) VALUES (1, 'Kopi hitam', -500);
INSERT INTO menu (kategori_id, nama) VALUES (1, 'Kopi hitam');
```
```out
ERROR 1062 (23000): Duplicate entry 'Kopi susu' for key 'menu.nama'

ERROR 1452 (23000): Cannot add or update a child row: a foreign key constraint fails (`kedai`.`menu`, CONSTRAINT `menu_ibfk_1` FOREIGN KEY (`kategori_id`) REFERENCES `kategori` (`id`))

ERROR 3819 (HY000): Check constraint 'menu_chk_1' is violated.

ERROR 1364 (HY000): Field 'harga' doesn't have a default value
```
Empat perintah, empat alasan ditolak: nama sudah ada, kategorinya tidak ada, harganya minus, dan harga wajib diisi. Database menjaga datamu walaupun programnya lupa memeriksa.
### Tambah, atau ubah kalau sudah ada
```sql
INSERT INTO menu (kategori_id, nama, harga, stok) VALUES (3, 'Donat', 9000, 5) AS baru
ON DUPLICATE KEY UPDATE harga = baru.harga, stok = menu.stok + baru.stok;
SELECT nama, harga, stok FROM menu WHERE nama = 'Donat';
```
```out
nama  | harga | stok
Donat | 9000  | 15
```
Donat sudah ada, jadi harganya diganti dan stoknya ditambah. Ini disebut **upsert**. Patokannya kolom `UNIQUE` atau `PRIMARY KEY`.
Di tutorial lama kamu akan melihat `VALUES(harga)` di bagian bawah. Cara itu sudah tidak disarankan. Di MariaDB, justru `VALUES(harga)` yang dipakai karena `AS baru` belum didukung.
: INSERT IGNORE :: Melewati yang gagal tanpa kesalahan. Hati-hati, kesalahan lain ikut disembunyikan.
: REPLACE :: **Menghapus** baris lama lalu menambah yang baru. `id`-nya berubah, jadi biasanya bukan yang kamu inginkan.
### Menyalin dari tabel lain
```sql
CREATE TABLE menu_habis (id INT PRIMARY KEY, nama VARCHAR(100) NOT NULL);
INSERT INTO menu_habis (id, nama) SELECT id, nama FROM menu WHERE stok = 0;
SELECT * FROM menu_habis;
```
```out
id | nama
3  | Es jeruk
```
### Nomor yang melompat
`INSERT` yang gagal tetap memakan satu nomor, jadi `id` bisa melompat. Itu normal. Jangan memakai `id` untuk nomor faktur yang harus berurutan.
?? db-insert-menu | tulis | Menu baru | 20
Tambahkan ke `menu` kolom `kategori_id`, `nama`, dan `harga` dengan isi `2`, `'Soto ayam'`, dan `22000`.
```solve
INSERT INTO menu (kategori_id, nama, harga) VALUES (2, 'Soto ayam', 22000);
```
~ insert into menu ( kategori_id , nama , harga ) :: Kolomnya disebutkan
~ values ( 2 , 'Soto ayam' , 22000 ) :: Isinya sesuai urutan
* Urutan isi mengikuti urutan kolom.
?? db-insert-upsert | isi | Menambah stok lama | 30
Kalau menunya sudah ada, tambahkan stok yang baru ke stok lama.
```start
INSERT INTO menu (kategori_id, nama, harga, stok) VALUES (1, 'Teh melati', 10000, 10) AS baru
___ stok = menu.stok + ___.stok;
```
```solve
INSERT INTO menu (kategori_id, nama, harga, stok) VALUES (1, 'Teh melati', 10000, 10) AS baru
ON DUPLICATE KEY UPDATE stok = menu.stok + baru.stok;
```
~ on duplicate key update :: Diubah kalau sudah ada
~ stok = menu.stok + baru.stok :: Stok baru ditambahkan ke yang lama
* Nama barisnya ditulis setelah `AS`.
## db-update | Mengubah data | Mengubah yang tepat, tidak lebih. | 8 | update,safeupdates
```sql
UPDATE menu SET harga = 19000, stok = stok + 10 WHERE id = 1;
SELECT nama, harga, stok FROM menu WHERE id = 1;
```
```out
nama      | harga | stok
Kopi susu | 19000 | 30
```
: SET harga = 19000 :: Nilai baru.
: stok = stok + 10 :: Dihitung dari nilai lama. Aman walaupun dua orang mengubah bersamaan.
: WHERE id = 1 :: Baris mana. **Jangan sampai lupa.**
### Yang terjadi tanpa WHERE
```sql
START TRANSACTION;
UPDATE menu SET harga = 5000;
SELECT COUNT(*) AS jadi_5000 FROM menu WHERE harga = 5000;
ROLLBACK;
SELECT COUNT(*) AS jadi_5000 FROM menu WHERE harga = 5000;
```
```out
jadi_5000
8

jadi_5000
0
```
Semua menu berubah. Untungnya perintah ini dibungkus transaksi, jadi bisa dibatalkan.
### Kebiasaan yang aman
1. Tulis `SELECT` dengan `WHERE` yang sama, lalu lihat barisnya.
2. Mulai `START TRANSACTION`.
3. Jalankan `UPDATE`, lalu periksa jumlah baris yang berubah.
4. `COMMIT` kalau benar, `ROLLBACK` kalau salah.
Pasang juga pengaman di terminal dengan `SET sql_safe_updates = 1;`. MySQL akan menolak `UPDATE` yang tidak memakai kolom berindex.
```sql
SET sql_safe_updates = 1;
UPDATE menu SET harga = 5000;
```
```out
ERROR 1175 (HY000): You are using safe update mode and you tried to update a table without a WHERE that uses a KEY column.
```
### Cocok dan berubah
```sql
UPDATE menu SET stok = 35 WHERE id = 2;
```
```out
Query OK, 0 rows affected
Rows matched: 1  Changed: 0  Warnings: 0
```
Barisnya ditemukan, tetapi isinya memang sudah 35. MySQL menghitungnya sebagai tidak berubah. Ini penting saat program memeriksa jumlah baris.
### Mengubah menurut tabel lain
```sql
UPDATE menu AS m
JOIN kategori AS k ON k.id = m.kategori_id
SET m.harga = ROUND(m.harga * 1.1, -2)
WHERE k.nama = 'Camilan';
SELECT nama, harga FROM menu WHERE kategori_id = 3;
```
```out
nama          | harga
Roti bakar    | 16500
Pisang goreng | 13200
```
### Mengubah stok dengan aman
```banding sql
-- di program: baca stok 5, kurangi 2, lalu tulis
UPDATE menu SET stok = 3 WHERE id = 6;
---
UPDATE menu SET stok = stok - 2
WHERE id = 6 AND stok >= 2;
---
Kalau dua pembeli datang bersamaan, versi pertama menimpa hasil yang lain. Versi kedua menghitung di database dan menolak kalau stoknya kurang.
```
?? db-update-satu | perbaiki | Semua pelanggan pindah kota | 20
Hanya Budi, dengan `id` 2, yang pindah ke Depok. Perbaiki.
```start
UPDATE pelanggan SET kota = 'Depok';
```
```solve
UPDATE pelanggan SET kota = 'Depok' WHERE id = 2;
```
~ update pelanggan set kota = 'Depok' where id = 2 :: Hanya Budi yang berubah
* Tambahkan syaratnya sebelum titik koma.
?? db-update-stok | tulis | Stok yang tidak bisa minus | 25
Kurangi `stok` menu dengan `id` 4 sebanyak 3, hanya kalau stoknya minimal 3. Tulis syarat `id` lebih dulu.
```solve
UPDATE menu SET stok = stok - 3 WHERE id = 4 AND stok >= 3;
```
~ update menu set stok = stok - 3 :: Dikurangi dari nilai sekarang
~ where id = 4 and stok >= 3 :: Hanya kalau stoknya cukup
* Hitung dari `stok`, jangan menulis angka hasilnya.
## db-delete | Menghapus data | DELETE, hapus lunak, dan TRUNCATE. | 8 | delete,truncate,fkactions
```sql
DELETE FROM menu WHERE id = 8;
SELECT COUNT(*) AS sisa FROM menu;
```
```out
sisa
7
```
Yang dihapus adalah seluruh baris. Untuk mengosongkan satu kolom, pakai `UPDATE … SET kolom = NULL`. Tidak ada tombol batal, kecuali kamu memakai transaksi.
### Data yang masih dipakai
```sql
DELETE FROM menu WHERE id = 1;
```
```out
ERROR 1451 (23000): Cannot delete or update a parent row: a foreign key constraint fails (`kedai`.`pesanan_item`, CONSTRAINT `pesanan_item_ibfk_2` FOREIGN KEY (`menu_id`) REFERENCES `menu` (`id`))
```
Kopi susu ada di pesanan lama. `FOREIGN KEY` mencegahnya dihapus, supaya riwayat pesanan tidak rusak.
### Ikut terhapus
```sql
DELETE FROM pesanan WHERE id = 2;
SELECT COUNT(*) AS isi_pesanan_2 FROM pesanan_item WHERE pesanan_id = 2;
```
```out
isi_pesanan_2
0
```
Tabel `pesanan_item` dibuat dengan `ON DELETE CASCADE`, jadi isinya ikut hilang bersama pesanannya.
: ON DELETE RESTRICT :: Menolak. Ini bawaan.
: ON DELETE CASCADE :: Ikut dihapus. Cocok untuk bagian yang tidak berarti tanpa induknya.
: ON DELETE SET NULL :: Hubungannya dikosongkan.
### Hapus lunak
Sering kali lebih baik menandai daripada menghapus. Datanya bisa dikembalikan dan laporan lama tetap benar.
```sql
ALTER TABLE menu ADD COLUMN dihapus_pada DATETIME NULL;
UPDATE menu SET dihapus_pada = '2026-12-10 08:00:00' WHERE id = 3;
SELECT nama FROM menu WHERE dihapus_pada IS NULL AND kategori_id = 1;
```
```out
nama
Kopi susu
Teh melati
```
Setiap pembacaan harus menyertakan `dihapus_pada IS NULL`. Buat **view** supaya tidak lupa. Kalau pengguna meminta data pribadinya dihapus, hapus sungguhan.
### Mengosongkan tabel
: DELETE FROM menu :: Menghapus baris demi baris. Bisa dibatalkan di dalam transaksi.
: TRUNCATE TABLE menu :: Membuang semuanya sekaligus dan mengulang nomor dari 1. **Tidak bisa** dibatalkan.
: DROP TABLE menu :: Membuang tabelnya juga.
### Menghapus banyak data
Menghapus jutaan baris sekaligus mengunci tabel terlalu lama. Hapus bertahap, ulangi sampai tidak ada yang terhapus:
```sql
DELETE FROM pesanan WHERE status = 'batal' ORDER BY id LIMIT 1000;
```
```out
Query OK, 1 row affected
```
! Cannot delete or update a parent row: a foreign key constraint fails | Baris ini masih dipakai tabel lain. | Ada `FOREIGN KEY` yang menunjuk ke sini. | Hapus lunak, atau hapus pemakainya lebih dulu.
?? db-delete-batal | tulis | Menghapus pesanan batal | 20
Hapus dari `pesanan` semua yang `status`-nya `'batal'`.
```solve
DELETE FROM pesanan WHERE status = 'batal';
```
~ delete from pesanan where status = 'batal' :: Hanya pesanan batal yang dihapus
* Tidak ada tanda bintang setelah `DELETE`.
?? db-delete-lunak | perbaiki | Hapus lunak | 25
Ubah penghapusan ini menjadi penandaan: isi `dihapus_pada` dengan `NOW()` untuk menu dengan `id` 5.
```start
DELETE FROM menu WHERE id = 5;
```
```solve
UPDATE menu SET dihapus_pada = NOW() WHERE id = 5;
```
~ update menu set dihapus_pada = now( ) where id = 5 :: Ditandai, bukan dihapus
!~ delete :: DELETE tidak dipakai lagi
* Menandai berarti mengubah satu kolom.
## db-transaksi | Transaksi | Semua berhasil, atau tidak sama sekali. | 9 | transaction,acid,autocommit
Saat ada pesanan, kamu harus menyimpan pesanan, menyimpan isinya, dan mengurangi stok. Kalau listrik mati setelah langkah kedua, stoknya salah. **Transaksi** menyatukan ketiganya.
```sql
START TRANSACTION;

INSERT INTO pesanan (pelanggan_id) VALUES (2);
SET @pesanan = LAST_INSERT_ID();
INSERT INTO pesanan_item (pesanan_id, menu_id, jumlah, harga_satuan)
  SELECT @pesanan, id, 2, harga FROM menu WHERE id = 6;
UPDATE menu SET stok = stok - 2 WHERE id = 6 AND stok >= 2;

COMMIT;
SELECT nama, stok FROM menu WHERE id = 6;
```
```out
nama       | stok
Roti bakar | 4
```
: START TRANSACTION :: Mulai. Perubahan belum terlihat oleh orang lain.
: COMMIT :: Simpan semuanya.
: ROLLBACK :: Batalkan semuanya.
: SET @pesanan :: Menyimpan nilai sementara di sambungan ini.
### Membatalkan
```sql
START TRANSACTION;
UPDATE menu SET stok = 0;
SELECT SUM(stok) AS di_dalam FROM menu;
ROLLBACK;
SELECT SUM(stok) AS setelah_batal FROM menu;
```
```out
di_dalam
0

setelah_batal
100
```
Kalau sambungannya terputus sebelum `COMMIT`, MySQL juga membatalkannya sendiri.
### Empat janji: ACID
: Atomicity :: Semua atau tidak sama sekali.
: Consistency :: Aturan seperti `CHECK` dan `FOREIGN KEY` selalu dijaga.
: Isolation :: Transaksi lain tidak melihat yang setengah jadi.
: Durability :: Setelah `COMMIT`, data tetap ada walaupun listrik mati.
### Kesalahan tidak otomatis membatalkan
Kalau satu perintah gagal di dalam transaksi, perintah sebelumnya **masih menunggu**. Programmu yang harus memutuskan `ROLLBACK`. Bentuknya selalu sama: mulai, coba, simpan, dan batalkan kalau gagal.
### Titik simpan
```sql
START TRANSACTION;
UPDATE menu SET stok = stok + 1 WHERE id = 1;
SAVEPOINT aman;
UPDATE menu SET stok = 0 WHERE id = 1;
ROLLBACK TO aman;
COMMIT;
SELECT stok FROM menu WHERE id = 1;
```
```out
stok
21
```
### Yang perlu diingat
- Buat transaksi **sesingkat** mungkin. Jangan menunggu pengguna atau memanggil API di dalamnya.
- `CREATE`, `ALTER`, `DROP`, dan `TRUNCATE` langsung menyimpan, termasuk perubahan sebelumnya.
- Tanpa `START TRANSACTION`, setiap perintah langsung disimpan sendiri-sendiri.
?? db-transaksi-tulis | isi | Pindah saldo | 25
Lengkapi supaya kedua perubahan disimpan bersama.
```start
___;
UPDATE rekening SET saldo = saldo - 50000 WHERE id = 1;
UPDATE rekening SET saldo = saldo + 50000 WHERE id = 2;
___;
```
```solve
START TRANSACTION;
UPDATE rekening SET saldo = saldo - 50000 WHERE id = 1;
UPDATE rekening SET saldo = saldo + 50000 WHERE id = 2;
COMMIT;
```
~ start transaction ; update rekening :: Transaksi dimulai sebelum perubahan
~ where id = 2 ; commit :: Disimpan setelah keduanya
* Perintah terakhir menyimpan semuanya.
## db-kunci | Saat banyak orang bersamaan | Penguncian, tingkat isolasi, dan deadlock. | 10 | locking,isolation,deadlock,skiplocked
Dua kasir menjual roti terakhir pada saat yang sama. Siapa yang mendapatkannya?
### Mengunci baris yang akan diubah
```sql
START TRANSACTION;
SELECT stok FROM menu WHERE id = 6 FOR UPDATE;
UPDATE menu SET stok = stok - 1 WHERE id = 6;
COMMIT;
```
```out
stok
6
```
`FOR UPDATE` mengunci baris itu sampai `COMMIT`. Kasir lain yang juga memakai `FOR UPDATE` menunggu, lalu membaca stok yang sudah berkurang.
Pakai ini kalau keputusanmu bergantung pada nilai yang dibaca. Kalau cukup mengurangi, `UPDATE … WHERE stok >= 1` lebih sederhana.
: FOR SHARE :: Mencegah perubahan, tetapi orang lain masih boleh membaca dengan kunci yang sama.
: NOWAIT :: Langsung gagal kalau sudah dikunci.
: SKIP LOCKED :: Melewati yang terkunci. Cocok untuk antrean pekerjaan.
### Contoh antrean dapur
```sql
START TRANSACTION;
SELECT id FROM pesanan WHERE status = 'baru' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;
UPDATE pesanan SET status = 'selesai' WHERE id = 7;
COMMIT;
```
```out
id
7
```
Dua juru masak yang menjalankannya bersamaan mendapat pesanan yang berbeda.
### Tingkat isolasi
Seberapa banyak perubahan orang lain yang terlihat di dalam transaksimu?
: READ UNCOMMITTED :: Melihat yang belum disimpan. Hampir tidak pernah dipakai.
: READ COMMITTED :: Setiap perintah melihat yang sudah disimpan saat itu.
: REPEATABLE READ :: Pembacaan biasa selalu melihat keadaan saat pembacaan pertama. Ini bawaan MySQL.
: SERIALIZABLE :: Seolah bergantian. Paling aman, paling banyak menunggu.
```sql
SELECT @@transaction_isolation AS tingkat;
```
```out
tingkat
REPEATABLE-READ
```
Akibatnya, dua `SELECT` biasa di satu transaksi memberi hasil sama walaupun orang lain sudah mengubahnya. Sebaliknya `UPDATE` dan `FOR UPDATE` selalu memakai data terbaru.
### Deadlock
Kasir A mengunci menu 1 lalu ingin menu 2. Kasir B mengunci menu 2 lalu ingin menu 1. Keduanya menunggu selamanya. MySQL mengetahuinya dan membatalkan salah satunya:
```text
ERROR 1213 (40001): Deadlock found when trying to get lock; try restarting transaction
```
Cara menghadapinya:
1. Kunci baris selalu dengan **urutan yang sama**, misalnya menurut `id`.
2. Buat transaksinya pendek.
3. Ulangi transaksinya beberapa kali kalau mendapat kode 1213. Ini wajar, bukan kerusakan.
! Lock wait timeout exceeded; try restarting transaction | Menunggu kunci lebih dari 50 detik. | Ada transaksi lain yang lupa ditutup. | Cari dengan `SHOW PROCESSLIST`, lalu perbaiki program yang tidak menjalankan `COMMIT`.
?? db-kunci-baca | tulis | Mengunci sebelum memutuskan | 25
Baca `stok` dari `menu` dengan `id` 2 sambil menguncinya untuk diubah.
```solve
SELECT stok FROM menu WHERE id = 2 FOR UPDATE;
```
~ select stok from menu where id = 2 for update :: Barisnya dikunci
* Kuncinya ditulis di akhir perintah.
