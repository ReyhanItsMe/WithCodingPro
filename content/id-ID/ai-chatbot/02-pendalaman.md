# Pendalaman
## ai-konteks | Konteks dan Riwayat: Ingatan Chatbot yang Terbatas | Cara chatbot mengingat percakapan, batas ingatannya, dan kapan harus meringkas atau mulai chat baru. | 15 | ai-openai,ai-claude
Setiap chat punya ingatan sendiri. Di dalam satu chat, chatbot membaca seluruh percakapan sejauh ini setiap kali menjawab, karena itu ia bisa melanjutkan pembicaraanmu. Pindah ke chat baru berarti ingatannya kosong lagi, ia tidak tahu apa-apa tentang chat sebelumnya.
### Jendela konteks: besar, tapi ada batasnya
Seluruh isi chat yang bisa dibaca model dalam satu waktu disebut jendela konteks. Isinya pesanmu, balasan chatbot, dan instruksi tetap bila ada. Jendelanya besar, tetapi tidak tak terbatas. Pada chat yang sangat panjang, bagian paling awal bisa terpotong atau makin samar, sehingga chatbot kadang melupakan aturan yang kamu tulis di awal.
Tanda-tandanya chat sudah terlalu panjang: jawaban mulai meleset dari kesepakatan awal, mengulang hal yang sama, atau aturan pertamamu tidak lagi diikuti.
: Konteks :: Seluruh isi percakapan yang dibaca model saat menjawab.
: Jendela konteks :: Batas maksimal isi percakapan yang muat dibaca model dalam satu waktu.
: Instruksi tetap :: Aturan yang berlaku terus selama chat itu, ditulis di bagian khusus bila layananmu menyediakan.
: Ringkasan percakapan :: Versi pendek dari isi chat, untuk dibawa pindah ke chat baru.
### Ringkas dulu, baru pindah chat
Cara pindah yang rapi: minta chatbot meringkas chatnya, salin ringkasannya, lalu tempel ke chat baru sebagai pesan pertama. Ringkasan yang bagus selalu berisi tiga hal: keputusan yang sudah diambil, hal yang sudah selesai, dan langkah berikutnya.
```banding text
lanjutkan dari tadi ya, yang laporan itu
---
Ini ringkasan percakapan sebelumnya, lanjutkan tugasnya dari sini.
Ringkasannya: kita sudah menyepakati laporan penjualan mingguan, formatnya tabel, dan datanya dari berkas penjualan.csv.
Langkah berikutnya: hitung total per menu, lalu tampilkan tabelnya.
---
Versi pertama tidak membawa apa-apa, chatbot baru tidak punya ingatan dan hanya bisa menebak. Versi kedua membawa keputusan, format, dan langkah berikutnya, jadi pekerjaan bisa lanjut tanpa mengulang dari nol.
```
> Mulai chat baru bukan kegagalan. Untuk topik yang sama sekali berbeda, chat baru justru lebih bersih, karena chatbot tidak membawa konteks yang tidak relevan.
### Ringkasan
- Ingatan chatbot hanya selama satu chat, dan dibatasi jendela konteksnya.
- Chat yang terlalu panjang membuat aturan awal makin samar.
- Pindah chat dengan sopan: ringkas dulu, bawa ringkasannya, sebutkan langkah berikutnya.
! Chatbot melupakan aturan awal | Jendela konteks sudah penuh dan aturan awal terpotong. | Chat dibiarkan sangat panjang terus-menerus. | Ringkas chatnya, lalu mulai chat baru berisi ringkasan itu.
! Chat baru menebak-nebak | Chat baru tidak punya ingatan chat lama. | Pindah chat tanpa membawa ringkasan. | Tempel ringkasan berisi keputusan, status, dan langkah berikutnya.
?? ai-konteks-ringkas | tulis | Meringkas Riwayat Chat | 25 | text
Tulis prompt untuk meringkas percakapan panjang sebelum pindah ke chat baru. Wajib ada permintaan poin-poin, keputusan yang sudah diambil, langkah berikutnya, dan keterangan ringkasannya dibawa ke chat baru.
```start
Tulis prompt ringkasanmu di sini.
```
```solve
Ringkas seluruh percakapan kita sejauh ini menjadi poin-poin pendek.
Sertakan keputusan yang sudah diambil, hal yang sudah selesai, dan langkah berikutnya yang belum dikerjakan.
Ringkasan ini akan saya bawa ke chat baru, jadi buat supaya orang yang belum membaca chat ini tetap paham.
```
~ Ringkas seluruh percakapan :: Meminta ringkasan isi chat
~ keputusan yang sudah diambil :: Keputusan ikut tercatat
~ langkah berikutnya :: Langkah lanjut ikut tercatat
~ chat baru :: Tujuan ringkasan jelas
* Minta ringkasannya berbentuk poin-poin pendek.
* Keputusan dan langkah berikutnya wajib ikut tertulis.
* Sebutkan ringkasan ini untuk dibawa ke chat baru.
?? ai-konteks-baru | perbaiki | Memperbaiki Pesan Pindah Chat | 20 | text
Perbaiki pesan pindah chat berikut. Pesan ini tidak membawa konteks apa pun, padahal chatbot di chat baru tidak tahu-menahu soal pekerjaanmu.
```start
lanjutkan dari tadi ya, yang laporan itu
```
```solve
Ini ringkasan percakapan sebelumnya, lanjutkan tugasnya dari sini.
Ringkasannya: kita sudah menyepakati laporan penjualan mingguan, formatnya tabel, dan datanya dari berkas penjualan.csv.
Langkah berikutnya: hitung total per menu, lalu tampilkan tabelnya.
Tetap pakai aturan: jangan mengirim email apa pun.
```
~ Ini ringkasan percakapan sebelumnya :: Ringkasan konteks dibawa
~ formatnya tabel :: Keputusan format ikut terbawa
~ Langkah berikutnya :: Langkah lanjut jelas
~ jangan mengirim email :: Aturan penting ikut terbawa
* Pesan pertama di chat baru harus membawa ringkasan.
* Sebutkan keputusan yang sudah disepakati.
* Akhiri dengan langkah berikutnya yang jelas.
## ai-kerja-data | Bekerja dengan Datamu Sendiri: Tabel dan Teks | Menempel data, mengubah formatnya, memeriksa hitungan, dan menjaga data pribadi tetap aman. | 18 | ai-openai,ai-claude,ai-owasp
Salah satu pemakaian chatbot yang paling berguna sehari-hari adalah mengolah data kirimanmu sendiri: daftar penjualan, catatan rapat, salinan tabel, atau tumpukan teks. Kamu menempelkan datanya, chatbot mengubahnya menjadi bentuk yang kamu butuhkan.
### Cara meminta perubahan format
Sebutkan bentuk asal dan bentuk tujuan dengan persis. Daripada "rapikan ini", katakan kolom apa saja hasil akhirnya, urutannya bagaimana, dan totalnya perlu dihitung atau tidak.
```banding text
rapikan data penjualan ini
---
Ubah daftar penjualan berikut menjadi tabel dengan kolom Tanggal, Menu, Jumlah, dan Total Harga.
Di bawah tabel, tulis total penjualan seluruhnya.
Datanya:
2026-12-20, Nasi goreng, 3, 45000
2026-12-20, Es teh, 5, 25000
2026-12-21, Nasi goreng, 2, 30000
---
Prompt pertama menyerahkan semua keputusan ke chatbot. Prompt kedua menentukan kolom, minta total, dan menempelkan datanya, hasilnya bisa langsung kamu periksa.
```
### Periksa hitungannya, jangan telan bulat-bulat
Chatbot pandai membentuk kalimat, tetapi bisa salah menjumlahkan angka panjang. Untuk angka penting, minta chatbot menunjukkan cara hitungnya, lalu cocokkan jumlah akhirnya dengan hitunganmu sendiri. Bila angkanya menentukan keputusan besar, hitung ulang di kalkulator atau spreadsheet.
### Data pribadi: samarkan sebelum ditempel
Jangan pernah menempel kata sandi, kode OTP, kunci layanan, atau data pribadi orang lain apa adanya, misalnya nama lengkap beserta nomor telepon pelanggan. Ganti nama menjadi Pelanggan A dan Pelanggan B, hapus nomornya, cukup sisakan angka yang memang perlu diolah chatbot.
> Menghapus data pribadi dari prompt tidak mengurangi kemampuan chatbot mengolah angka dan pola. Yang ia butuhkan adalah struktur datanya, bukan identitas orangnya.
### Ringkasan
- Sebutkan bentuk asal dan bentuk tujuan datamu dengan persis, termasuk kolom dan total yang diminta.
- Periksa hitungan chatbot, terutama untuk angka penting.
- Samarkan nama dan hapus nomor sebelum menempel data orang lain.
! Total penjualan salah | Chatbot keliru menjumlahkan angka panjang. | Hasil hitungan langsung dipercaya. | Minta cara hitungnya ditampilkan, lalu cocokkan dengan hitunganmu sendiri.
! Data pelanggan bocor ke mana-mana | Nama dan nomor telepon asli ikut ditempel. | Data mentah dikirim apa adanya. | Ganti nama jadi samaran dan hapus nomornya sebelum ditempel.
?? ai-data-ubah | tulis | Mengubah Daftar Jadi Tabel | 25 | text
Tulis prompt yang mengubah daftar penjualan di bawah ini menjadi tabel. Wajib sebutkan kolom hasilnya, minta total penjualan dihitung, dan tempelkan datanya.
```start
Tulis prompt perubahan formatmu di sini.
```
```solve
Ubah daftar penjualan berikut menjadi tabel dengan kolom Tanggal, Menu, Jumlah, dan Total Harga.
Di bawah tabel, tulis total penjualan seluruhnya.
Datanya:
2026-12-20, Nasi goreng, 3, 45000
2026-12-20, Es teh, 5, 25000
2026-12-21, Nasi goreng, 2, 30000
```
~ menjadi tabel dengan kolom Tanggal, Menu, Jumlah, dan Total Harga :: Kolom hasil jelas
~ total penjualan seluruhnya :: Total diminta dihitung
~ 2026-12-20, Nasi goreng, 3, 45000 :: Data penjualan ikut ditempel
* Sebutkan kolom hasil akhirnya satu per satu.
* Minta totalnya ditulis di bawah tabel.
* Tempelkan data mentahnya di akhir prompt.
?? ai-data-samar | perbaiki | Menyamarkan Data Pribadi | 20 | text
Perbaiki prompt berikut. Prompt ini menempelkan nama dan nomor telepon pelanggan asli, samarkan dulu sebelum dikirim ke chatbot.
```start
Buatkan daftar pelanggan prioritas dari data ini, tandai yang paling sering pesan.
Data pelanggannya:
Rina Amelia, 0812-3456-7890, pesan 12 kali
Dewi Lestari, 0857-9876-5432, pesan 9 kali
```
```solve
Buatkan daftar pelanggan prioritas dari data tersamar berikut, tandai yang paling sering pesan.
Datanya (nama sudah diganti, nomor telepon dihapus):
Pelanggan A, pesan 12 kali
Pelanggan B, pesan 9 kali
```
~ nama sudah diganti, nomor telepon dihapus :: Penyamaran dinyatakan jelas
~ Pelanggan A, pesan 12 kali :: Nama asli diganti samaran
!~ 0812-3456-7890 :: Nomor telepon asli tidak ikut terkirim
!~ Rina Amelia :: Nama asli tidak ikut terkirim
* Ganti nama orang dengan sebutan Pelanggan A dan B.
* Hapus nomor teleponnya, sisakan angka pesanan saja.
* Tulis keterangan bahwa datanya sudah disamarkan.
## ai-polaprompt | Pola Prompt Lanjutan: Contoh, Peran, dan Format | Few-shot, peran, format keluaran, dan menilai jawaban chatbot sendiri sebelum kamu pakai. | 18 | ai-openai,ai-claude
Prompt dasar sudah kamu kuasai. Materi ini menambah tiga pola yang membuat hasil chatbot jauh lebih konsisten: contoh, peran, dan format keluaran yang ditentukan.
### Contoh dulu, baru tugas: few-shot
Few-shot artinya memberi satu atau dua contoh hasil yang kamu mau, sebelum menyerahkan tugas aslinya. Chatbot sangat pandai mengikuti pola, jadi contoh yang jelas menghemat banyak putaran revisi.
```banding text
Ubah kalimat-kalimat ini menjadi poin yang sopan dan singkat.
---
Ubah kalimat-kalimat ini menjadi poin yang sopan dan singkat.
Contoh:
Kalimat: warung buka jam 9 pagi
Menjadi: Kedai buka pukul 09.00.
Kalimat: tutup hari minggu
Menjadi: Kedai tutup setiap hari Minggu.
Sekarang ubah: es teh manisnya habis, pesan kopi saja
---
Contoh menunjukkan panjang kalimat, pilihan kata, dan tanda baca yang kamu mau. Tanpa contoh, chatbot menebak gaya sendiri dan kamu yang harus mengoreksi berkali-kali.
```
### Peran menentukan gaya, bukan kepintaran
Menulis "bertindaklah sebagai kasir yang sabar" membantu chatbot memilih nada dan sudut pandang. Peran mengubah cara bicara, bukan menambah pengetahuan. Jangan berharap peran membuat jawaban yang salah mendadak benar.
### Format keluaran yang dikunci
Sebutkan bentuk akhir yang kamu mau: daftar bernomor, tabel, maksimal sekian kata, atau hanya jawaban tanpa pengantar. Semakin jelas formatnya, semakin kecil pekerjaan revisimu.
### Nilai jawabanmu sendiri, suruh chatbot mengkritiknya
Putaran terakhir yang sering terlewat: setelah jawaban jadi, minta chatbot menilai jawabannya sendiri, menyebutkan kelemahannya, lalu menulis versi perbaikannya. Dengarkan kritiknya dengan curiga yang sehat, kamu tetap yang memutuskan.
: Few-shot :: Memberi contoh hasil yang diinginkan sebelum tugas asli.
: Peran :: Sudut pandang atau nada bicara yang diminta di prompt.
: Format keluaran :: Bentuk akhir jawaban, misalnya tabel atau daftar bernomor.
: Iterasi :: Putaran perbaikan berurutan setelah jawaban dibaca dan dinilai.
### Ringkasan
- Satu-dua contoh yang jelas lebih kuat daripada penjelasan format yang panjang.
- Peran mengatur gaya bicara, bukan kebenaran jawaban.
- Kunci format keluarannya, lalu minta chatbot menilai dan memperbaiki jawabannya sendiri.
! Format jawaban berubah-ubah tiap chat | Chatbot tidak punya patokan bentuk. | Tidak ada contoh dan format tidak ditentukan. | Beri satu contoh hasil dan sebutkan formatnya.
! Jawaban terdengar meyakinkan padahal salah gaya | Peran disangka membuat jawaban benar. | Peran dipakai menggantikan pemeriksaan. | Pakai peran hanya untuk gaya, tetap periksa isinya.
?? ai-pola-contoh | isi | Melengkapi Pola Contoh | 20 | text
Lengkapi contoh-contoh pada prompt berikut supaya chatbot punya pola yang jelas untuk kalimat terakhir.
```start
Ubah kalimat-kalimat ini menjadi poin yang sopan dan singkat.
Contoh:
Kalimat: warung buka jam 9 pagi
Menjadi: Kedai buka pukul 09.00.
Kalimat: tutup hari minggu
Menjadi: ___
Kalimat: ___
Menjadi: Pesanan terakhir diterima pukul 20.00.
Sekarang ubah: es teh manisnya habis, pesan kopi saja
```
```solve
Ubah kalimat-kalimat ini menjadi poin yang sopan dan singkat.
Contoh:
Kalimat: warung buka jam 9 pagi
Menjadi: Kedai buka pukul 09.00.
Kalimat: tutup hari minggu
Menjadi: Kedai tutup setiap hari Minggu.
Kalimat: pesanan terakhir jam 8 malam
Menjadi: Pesanan terakhir diterima pukul 20.00.
Sekarang ubah: es teh manisnya habis, pesan kopi saja
```
~ Menjadi: Kedai tutup setiap hari Minggu. :: Contoh kedua lengkap
~ Kalimat: pesanan terakhir jam 8 malam :: Pasangan contoh utuh
~ Sekarang ubah: es teh manisnya habis :: Tugas asli tetap ada
* Setiap contoh adalah pasangan Kalimat lalu Menjadi.
* Contoh kedua mengisi baris Menjadi yang kosong.
* Tugas asli selalu sesudah contoh-contohnya.
?? ai-pola-nilai | tulis | Menilai dan Memperbaiki Jawaban | 25 | text
Tulis prompt yang meminta chatbot menilai jawabannya yang terakhir lalu memperbaikinya. Wajib minta tiga kelemahan yang disebutkan satu per satu, lalu versi perbaikan yang bersih.
```start
Tulis prompt penilaian dan perbaikanmu di sini.
```
```solve
Nilai jawabanmu yang terakhir itu dengan jujur.
Sebutkan tiga kelemahan utamanya, misalnya yang kurang tepat, kurang lengkap, atau bahasanya kurang jelas.
Lalu tulis versi perbaikannya yang sudah bersih dari ketiga kelemahan itu.
```
~ Nilai jawabanmu yang terakhir :: Jawaban sendiri diminta dinilai
~ tiga kelemahan utamanya :: Jumlah kelemahan jelas
~ versi perbaikannya :: Hasil perbaikan diminta ditulis
* Minta kelemahannya disebutkan satu per satu.
* Sebutkan jumlah kelemahan yang diminta.
* Akhiri dengan permintaan versi perbaikannya.
