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

# Lanjutan
## md-sintaks | Sintaks Lengkap: Tabel, Daftar, dan Blok Kode | Untuk apa Markdown dipakai, perataan tabel, daftar bertingkat dan daftar tugas, blok kode, kutipan, sampai gambar yang baik. | 18 | md-panduan,md-readme
Di materi pembuka kamu sudah belajar dasar-dasarnya. Sekarang kita lengkapi sintaksnya, sekaligus menjawab pertanyaan yang sering muncul: untuk apa Markdown sebenarnya dipakai?
### Untuk apa Markdown ada?
Markdown lahir dari satu ide sederhana: tulisan yang enak dibaca manusia apa adanya, tetapi juga mudah diubah mesin menjadi halaman web. Kamu mengetik teks biasa dengan beberapa tanda kecil, dan hasilnya tampil rapi di mana saja.
Karena isinya teks biasa, Markdown dipakai di banyak tempat: README dan dokumentasi proyek, catatan pribadi, issue dan komentar di GitHub, halaman wiki, dan berkas bantuan aplikasi. Tidak butuh aplikasi khusus untuk menulisnya, dan berkasnya awet dibuka kapan pun, di perangkat apa pun.
: Mudah dibaca mentah :: Teks Markdown tetap masuk akal dibaca tanpa di-render.
: Mudah diubah :: Satu berkas teks yang sama bisa menjadi halaman web, dokumen, atau presentasi.
: Di mana-mana :: GitHub, dokumentasi, dan banyak aplikasi catatan memahaminya.
### Tabel lengkap: perataan kolom
Baris pemisah tabel boleh diberi tanda titik dua untuk mengatur perataan. Titik dua di kiri berarti rata kiri, di kanan berarti rata kanan, di kedua sisi berarti rata tengah:
```text
| Menu | Harga | Keterangan |
| :--- | ---: | :---: |
| Nasi goreng | 15000 | Pedas |
| Es teh | 5000 | Manis |
```
Harga rata kanan enak dibaca karena angka-angkanya sejajar di ujung. Satu hal yang sering menjebak: tanda pipa di dalam isi sel harus ditulis miring terbalik di depannya, misalnya nama menu dengan pipa di dalamnya. Tanpa itu, tabelmu punya kolom tambahan yang tidak disengaja.
### Daftar bertingkat dan daftar tugas
Daftar bisa bercabang dengan indentasi dua spasi. Daftar tugas memakai kotak centang, sangat berguna di README bagian rencana atau panduan bertahap:
```text
- Pasang aplikasi
  - Untuk Windows, unduh berkas pemasang
  - Untuk Linux, pakai berkas AppImage
- [x] Isi profil kedai
- [ ] Tambahkan menu pertama
```
Kotak yang dicentang ditulis dengan huruf x di dalam kurung siku. Di banyak tampilan, daftar tugas bisa diklik pembacanya.
### Blok kode, kutipan, dan garis pemisah
Blok kode dibuka dengan tiga backtick, lalu nama bahasanya, misalnya js untuk JavaScript. Isi bloknya adalah kode itu sendiri:
```text
const total = 15000 + 5000;
console.log(total);
```
Nama bahasa di baris pembuka membuat warnanya otomatis rapi di halaman web dan aplikasi catatan.
Kutipan memakai tanda lebih besar di awal baris, dan garis pemisah horizontal cukup tiga strip. Gambar ditulis seperti tautan tetapi ditambah tanda seru di depannya, dan teks alternatifnya menjelaskan gambar itu untuk pembaca yang tidak bisa melihatnya.
### Ringkasan
- Markdown itu teks biasa yang enak dibaca mentah dan mudah diubah menjadi halaman web atau dokumen.
- Perataan tabel diatur titik dua pada baris pemisah: kiri, tengah, atau kanan.
- Daftar bertingkat memakai indentasi, daftar tugas memakai kotak centang.
- Beri nama bahasa pada blok kode, tulis teks alternatif yang menjelaskan gambar.
! Tabel punya kolom hantu | Tanda pipa di dalam sel ikut terhitung sebagai pemisah kolom. | Pipa di dalam isi sel tidak ditulis miring terbalik. | Tulis pipa di dalam sel dengan tanda miring terbalik di depannya.
! Daftar bertingkat tampil datar | Cabang daftar tidak berindentasi. | Baris lanjutan mulai dari tepi kiri. | Beri indentasi dua spasi pada baris cabang daftar.
?? md-sintaks-tabel | isi | Melengkapi Tabel Rapi | 25 | text
Lengkapi tabel daftar harga berikut. Harga harus rata kanan dan baris es teh harus lengkap.
```start
| Menu | Harga |
| ___ | ___ |
| Nasi goreng | 15000 |
| Es teh | ___ |
```
```solve
| Menu | Harga |
| :--- | ---: |
| Nasi goreng | 15000 |
| Es teh | 5000 |
```
~ | :--- | ---: | :: Baris pemisah dengan perataan
~ | Es teh | 5000 | :: Baris terakhir lengkap
* Menu rata kiri, harga rata kanan untuk angka.
* Titik dua menentukan rata kiri atau rata kanan.
* Setiap baris tabel dibungkus pipa di kedua ujung.
?? md-sintaks-daftar | tulis | Menulis Daftar Tugas | 20 | text
Tulis daftar tugas persiapan aplikasi Kedai Sabrina. Wajib ada dua tugas yang sudah selesai dengan kotak tercentang, dan dua tugas yang belum dengan kotak kosong.
```start
Tulis daftar tugasmu di sini.
```
```solve
- [x] Pasang aplikasi Kedai Sabrina
- [x] Isi profil kedai dan jam buka
- [ ] Tambahkan menu pertama
- [ ] Uji pesanan dari meja pelanggan
```
~ - [x] Pasang aplikasi :: Tugas selesai tercentang
~ - [x] Isi profil kedai :: Tugas selesai kedua tercentang
~ - [ ] Tambahkan menu pertama :: Tugas belum selesai kotak kosong
~ - [ ] Uji pesanan dari meja :: Tugas belum kedua kotak kosong
* Tugas selesai memakai huruf x di dalam kotak.
* Tugas belum dibiarkan kotak kosong.
* Setiap tugas adalah satu baris daftar.
## md-readme | README: Halaman Depan Proyekmu | Anatomi README yang lengkap, dari judul sampai lisensi, dan cara membuatnya tetap benar seiring proyek berubah. | 18 | md-panduan
Di materi pembuka kamu menulis README mini. Sekarang kita bedah bagian-bagiannya satu per satu, supaya README proyekmu menjawab semua pertanyaan pembaca baru sebelum mereka bertanya.
### Anatomi README yang lengkap
README yang bagus biasanya bergerak dari pengenalan ke praktik:
1. Judul dan satu kalimat pembuka. Proyek ini apa, untuk siapa.
2. Fitur utama. Daftar pendek, bukan semua yang pernah terpikir.
3. Prasyarat. Yang harus sudah ada sebelum memasang, misalnya versi Node tertentu.
4. Pemasangan. Langkah persis yang bisa diikuti dan disalin.
5. Cara memakai. Satu contoh nyata dari awal sampai hasil.
6. Struktur folder singkat. Membantu yang mau membaca kodenya.
7. Kontribusi singkat. Cara melapor rusak atau membantu, bila proyeknya terbuka.
8. Lisensi. Izin memakai proyek ini, satu baris yang jujur.
Bagian pemasangan dan contoh pakai adalah yang paling sering menentukan: pembaca memutuskan dalam dua menit pertama_melanjutkan atau pergi.
### Contoh yang bisa disalin, bukan dibaca
Perintah di README harus bisa disalin-tempel mentah-mentah: tulis perintahnya di blok kode, tanpa tambahan tulisan di tengahnya, dan tanpa langkah yang diam-diam kamu lompati. Uji sendiri dari nol mengikuti README-mu, persis seperti pembaca baru.
### Pengguna dulu, kontributor kemudian
README dibaca dua kelompok orang: pengguna yang ingin memakai, dan pengembang yang ingin membantu memperbaiki. Layani pengguna di bagian atas, dan taruh hal teknis di bawah atau di dokumentasi terpisah, jangan campur semuanya di awal.
### README ikut berubah bersama proyek
README yang sudah usang lebih buruk daripada tidak ada: pembaca mengikuti perintah yang sudah tidak bekerja. Setiap kali perintah pemasangan atau cara memakai berubah, perbarui README-nya di perubahan yang sama.
> Ukuran README yang baik bukan panjangnya, melainkan seberapa cepat pembaca baru bisa menjalankan proyekmu setelah membacanya.
### Ringkasan
- Urutan aman: judul, fitur, prasyarat, pemasangan, cara memakai, struktur, kontribusi, lisensi.
- Perintah harus bisa disalin mentah dan sudah diuji dari nol.
- Pengguna dilayani di atas, kontributor di bawah.
- Perbarui README setiap kali cara memakai proyek berubah.
! Pembaca menyerah di pemasangan | Langkahnya tidak bisa diikuti apa adanya. | Perintah ada yang kurang atau sudah usang. | Uji dari nol mengikuti README sendiri, perbaiki yang nyangkut.
! README hanya berisi judul dan ambisi | Calon pengguna tidak tahu proyek ini gunanya apa. | Fitur dan contoh pakai tidak ditulis. | Tulis satu kalimat pembuka dan satu contoh nyata.
?? md-readme-bagian | isi | Melengkapi Bagian Cara Menjalankan | 25 | text
Lengkapi bagian cara menjalankan pada README aplikasi Catatan Harian berikut.
```start
# Catatan Harian
Aplikasi mencatat kegiatan harian, offline di HP sendiri.

## Cara Menjalankan
___
```
```solve
# Catatan Harian
Aplikasi mencatat kegiatan harian, offline di HP sendiri.

## Cara Menjalankan
Jalankan perintah `node catatan.js` lalu buka alamat yang muncul di layar.
```
~ ## Cara Menjalankan :: Heading bagian menjalankan ada
~ Jalankan perintah `node catatan.js` :: Perintah nyata tertulis dan bisa disalin
* Perintah menjalankan selalu bisa disalin mentah.
* Perintah ditaruh di dalam satu backtick atau blok kode.
?? md-readme-tulis | tulis | Menulis README Mini yang Lengkap | 30 | text
Tulis README mini untuk aplikasi Pengingat Minum Air. Wajib ada judul, fitur, cara menjalankan dengan perintah nyata, dan lisensi.
```start
Tulis README minimu di sini.
```
```solve
# Pengingat Minum Air
Aplikasi kecil yang mengingatkanmu minum air setiap jam kerja.

## Fitur
- Pengingat tiap jam dalam jam kerja
- Catatan gelas yang sudah diminum

## Cara Menjalankan
Jalankan `node pengingat.js` lalu buka alamatnya.

## Lisensi
Bebas dipakai untuk belajar dan proyek pribadi.
```
~ # Pengingat Minum Air :: Judul paling atas
~ ## Fitur :: Bagian fitur ada
~ Jalankan `node pengingat.js` :: Perintah menjalankan nyata
~ ## Lisensi :: Bagian lisensi ada
* Judul memakai satu pagar paling atas.
* Fitur ditulis sebagai daftar pendek.
* Akhiri dengan lisensi satu kalimat.
## md-dokumentasi | Dokumentasi Proyek: Melampaui README | Folder docs, empat jenis tulisan dokumentasi, changelog, tanya jawab, dan menjaga dokumentasi tetap benar. | 16 | md-panduan,md-readme
README adalah halaman depan. Begitu proyekmu tumbuh, satu berkas tidak lagi cukup: butuh folder docs yang berisi panduan lengkap, dan halaman-halaman yang saling bertaut.
### Empat jenis tulisan dokumentasi
Dokumentasi yang rapi membedakan empat maksud tulisan:
: Tutorial :: Mengantar pemula dari nol sampai berhasil sekali, langkah demi langkah.
: How-to :: Menyelesaikan satu tugas nyata yang sudah tahu tujuannya.
: Referensi :: Daftar lengkap perintah, fungsi, atau format yang bisa dilihat cepat.
: Penjelasan :: Membahas kenapa begini, latar belakang dan keputusan di baliknya.
Tutorial untuk belajar, how-to untuk bekerja, referensi untuk melihat, penjelasan untuk memahami. Empat maksud ini jangan dicampur dalam satu halaman.
### Struktur folder docs yang sederhana
```text
docs/
├── panduan-mulai.md
├── cara-memasang.md
├── pertanyaan-umum.md
├── referensi-perintah.md
└── changelog.md
```
Nama berkas yang jelas membuat pembaca dan mesin pencari sama-sama terbantu. Tautkan halaman-halaman ini dari README, supaya README tetap jadi pintu masuknya.
### Changelog: catatan perubahan tiap versi
Berkas changelog mencatat apa yang berubah antarversi, dengan format tanggal. Ditambahkan untuk hal baru, Diperbaiki untuk kerusakan yang diperbaiki, Dihapus untuk yang dibuang. Pengguna membaca changelog untuk memutuskan kapan upgrade.
### FAQ dan pemecahan masalah
Kumpulkan pertanyaan yang paling sering datang beserta jawabannya di satu halaman. Setiap masalah yang kamu selesaikan untuk seseorang hari ini, tulis jawabannya, supaya besok kamu tidak menjawab pertanyaan yang sama dua kali.
### Dokumentasi yang hidup
Dokumentasi yang benar hari ini bisa salah bulan depan. Aturannya sama seperti README: setiap perubahan perilaku proyek diikuti perubahan dokumentasinya di pekerjaan yang sama, dan tautan antarhalaman diperiksa masih hidup.
> Dokumentasi terbaik bukan yang paling lengkap, melainkan yang pembaca temukan tepat saat membutuhkan dan langsung bisa dipakai.
### Ringkasan
- README adalah pintu masuk, folder docs adalah isinya begitu proyek tumbuh.
- Pisahkan tutorial, how-to, referensi, dan penjelasan dalam halaman berbeda.
- Changelog mencatat perubahan per versi dengan kelompok Ditambahkan, Diperbaiki, Dihapus.
- FAQ menyimpan jawaban atas pertanyaan yang berulang.
! Dokumentasi jadi satu halaman raksasa | Pembaca tidak menemukan jawaban cepat. | Semua jenis tulisan dicampur. | Pisahkan tutorial, how-to, referensi, dan penjelasan.
! Panduan mengajarkan perintah lama | Dokumentasi tidak ikut berubah bersama kode. | Perilaku berubah tanpa memperbarui docs. | Perbarui dokumentasi di perubahan yang sama.
?? md-dokumentasi-susun | isi | Menyusun Struktur Dokumentasi | 20 | text
Lengkapi struktur folder dokumentasi proyek berikut dengan halaman referensi dan halaman pertanyaan umum.
```start
docs/
├── panduan-mulai.md
├── ___
├── ___
└── changelog.md
```
```solve
docs/
├── panduan-mulai.md
├── referensi-perintah.md
├── pertanyaan-umum.md
└── changelog.md
```
~ ├── referensi-perintah.md :: Halaman referensi terdaftar
~ ├── pertanyaan-umum.md :: Halaman pertanyaan umum terdaftar
~ └── changelog.md :: Halaman perubahan tetap terakhir
* Referensi adalah daftar perintah yang bisa dilihat cepat.
* Pertanyaan umum menyimpan jawaban berulang.
* Changelog selalu paling bawah sebagai catatan versi.
?? md-changelog-tulis | tulis | Menulis Changelog Pertama | 25 | text
Tulis catatan changelog pertama untuk aplikasi Kedai Sabrina versi 1.0.0 tertanggal 2026-12-26. Wajib ada nomor versi dengan tanggal, kelompok Ditambahkan, dan minimal dua butir hal baru.
```start
Tulis changelog pertamamu di sini.
```
```solve
# Perubahan
## [1.0.0] - 2026-12-26
### Ditambahkan
- Halaman menu beserta harga dan status tersedia
- Keranjang pesanan untuk pelanggan dari meja
### Diperbaiki
- Total pesanan yang kadang salah hitung
```
~ ## [1.0.0] - 2026-12-26 :: Nomor versi dan tanggal tertulis
~ ### Ditambahkan :: Kelompok hal baru ada
~ Halaman menu beserta harga :: Butir hal baru pertama
~ Keranjang pesanan untuk pelanggan :: Butir hal baru kedua
* Versi dan tanggal ditulis dalam satu baris heading.
* Kelompokkan perubahan dengan heading kecil.
* Setiap butir perubahan adalah satu baris daftar.
