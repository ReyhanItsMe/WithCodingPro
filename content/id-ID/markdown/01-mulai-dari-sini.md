# Mulai dari sini
## md-dasar | Markdown & README: Menulis Dokumentasi yang Rapi | Heading, teks tebal, daftar, tautan, gambar, tabel, blok kode, sampai struktur README yang bagus. | 15 | md-panduan,md-readme
README adalah halaman depan proyekmu. Orang yang baru menemukan proyekmu akan membaca README dulu sebelum memutuskan mau memakai atau tidak. Markdown adalah bahasa tulis sederhana untuk membuat README dan dokumentasi seperti itu, cukup mengetik teks biasa dengan beberapa tanda kecil.
Kabar baiknya, Markdown mudah dipelajari. Hari ini kamu belajar tanda-tanda dasarnya, lalu merakitnya menjadi README yang rapi.
### Heading: judul berjenjang
Tanda pagar membuat heading. Pagarnya makin banyak, judulnya makin kecil tingkatnya:
```text
# Judul Besar
## Subjudul
### Bagian Terkecil
```
Aturan praktisnya: satu judul besar di paling atas, lalu subjudul di bawahnya. Jangan lompat tingkat, misalnya langsung dari satu pagar ke tiga pagar.
### Teks tebal dan miring
Dua bintang membuat teks tebal, satu bintang membuat miring. Tanda bintang juga bisa diganti garis bawah:
```text
**penting** dibaca tebal
*pelan-pelan* dibaca miring
```
### Daftar
Daftar tak berurutan memakai tanda minus, daftar berurutan memakai angka diikuti titik:
```text
- susu
- kopi
- gula

1. buka aplikasi
2. tekan tombol pesan
```
### Tautan dan gambar
Tautan ditulis teksnya di dalam kurung siku, alamatnya di kurung biasa. Gambar sama persis, hanya ditambah tanda seru di depannya:
```text
[Kedai Sabrina](https://contoh.kedai)
![Foto menu](foto-menu.png)
```
### Kode di dalam tulisan
Satu backtick untuk menyebut kode singkat di tengah kalimat, misalnya perintah `npm run dev`. Tiga backtick di baris sendiri membuat blok kode beberapa baris, dan kamu boleh menulis nama bahasa setelahnya supaya warnanya rapi.
### Tabel
Tabel memakai tanda pipa dan strip. Baris pertama adalah kepala tabel, baris kedua stripnya, sisanya isi:
```text
| Menu | Harga |
| --- | --- |
| Nasi goreng | 15000 |
```
### Struktur README yang bagus
README yang enak dibaca biasanya punya urutan ini:
1. Judul proyek, satu saja, paling atas.
2. Satu-dua kalimat menjelaskan proyek itu untuk apa.
3. Cara memasang dan menjalankan, langkah nyata yang bisa diikuti.
4. Cara memakai, contoh singkat.
5. Fitur utama, seperlunya saja.
6. Lisensi, supaya jelas proyek ini boleh dipakai bagaimana.
Tips besarnya: tulis untuk orang yang baru pertama kali bertemu proyekmu. Uji sendiri, ikuti langkahmu dari nol, kalau nyangkut di tengah berarti README-nya yang perlu diperbaiki.
### Ringkasan
- Markdown adalah teks biasa plus tanda kecil: pagar untuk heading, bintang untuk tebal dan miring, minus untuk daftar.
- Tautan dalam kurung siku dan kurung biasa, gambar ditambah tanda seru di depannya.
- README yang bagus berurutan: judul, penjelasan singkat, cara memasang, cara memakai, fitur, lisensi.
! Heading langsung lompat jauh | Judul tidak enak dibaca dan daftar isi jadi rusak. | Tingkat heading dilewati. | Turun satu tingkat setiap kali, jangan langsung lompat.
! README panjang tapi tak bisa diikuti | Pembaca berhenti di tengah jalan. | Langkah memasang tidak ditulis nyata. | Tulis perintah persis yang dijalankan, uji dari nol mengikuti README sendiri.
?? md-dasar-tanda | isi | Melengkapi Tanda Markdown | 20 | text
Lengkapi tanda Markdown yang hilang pada tulisan berikut.
```start
# Kedai ___
Pesanan ___ diantar ke meja.
- Nasi goreng
- ___ Sabrina
Lihat [Menu](___
```
```solve
# Kedai Sabrina
Pesanan **diantar** ke meja.
- Nasi goreng
- Es teh Sabrina
Lihat [Menu](menu.md)
```
~ # Kedai Sabrina :: Heading lengkap dengan judul
~ **diantar** :: Tanda tebal dua bintang
~ - Es teh Sabrina :: Item daftar terisi
~ [Menu](menu.md) :: Tautan utuh kurung siku dan kurung biasa
* Heading memakai satu pagar diikuti spasi.
* Teks tebal dibungkus dua bintang di kedua sisi.
?? md-dasar-readme | tulis | Menulis Awal README | 25 | text
Tulis awal README untuk aplikasi Kedai Sabrina. Wajib ada judul besar, penjelasan singkat satu kalimat, heading cara memasang, dan satu langkah perintah menjalankan.
```start
Tulis README pertamamu di sini.
```
```solve
# Aplikasi Kedai Sabrina
Aplikasi pesan antar untuk pelanggan Kedai Sabrina, dipesan dari meja langsung ke dapur.

## Cara Memasang
Salin proyek ini ke komputermu, lalu jalankan perintah `npm run dev` dan buka alamat yang muncul.
```
~ # Aplikasi Kedai Sabrina :: Judul besar paling atas
~ pesan antar :: Penjelasan aplikasi satu kalimat
~ ## Cara Memasang :: Heading bagian pemasangan
~ npm run dev :: Langkah menjalankan nyata
* Mulai dengan satu pagar untuk judul proyek.
* Tulis penjelasan satu kalimat tepat di bawah judul.
* Langkah menjalankan memakai blok kode tiga backtick.
?? md-dasar-tabel | isi | Melengkapi Tabel Harga | 20 | text
Lengkapi tabel daftar harga berikut supaya semua baris rata.
```start
| Menu | Harga |
| ___ | ___ |
| Nasi goreng | 15000 |
| ___ | 5000 |
```
```solve
| Menu | Harga |
| --- | --- |
| Nasi goreng | 15000 |
| Es teh | 5000 |
```
~ | --- | --- | :: Baris strip pemisah tabel
~ | Es teh | 5000 | :: Baris isi tabel lengkap
* Baris kedua tabel selalu strip, bukan teks.
* Setiap sel dibungkus tanda pipa di kedua sisi.
