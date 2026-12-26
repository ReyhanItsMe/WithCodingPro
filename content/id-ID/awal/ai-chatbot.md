# Mulai dari sini
## ai-dasar | Memakai AI Chatbot dengan Benar | Cara chatbot bekerja, cara memakainya sehari-hari, dan cara menulis prompt yang menghasilkan jawaban bagus. | 18 | ai-openai,ai-claude,ai-owasp
Chatbot AI itu seperti kolega yang sangat cepat membaca: kamu tanya atau beri tugas, ia langsung menjawab. Bedanya dengan mesin pencari, chatbot tidak mengambil jawaban dari satu tempat, dan bedanya dengan program biasa, jawabannya tidak ditulis manusia baris per baris. Ia menyusun jawaban baru setiap kali, dari pola-pola yang dipelajari dari banyak teks selama pelatihan.
Materi ini memakai contoh layanan chatbot pada umumnya. Cara memakainya sama di mana pun: tulis pesan yang jelas, baca balasannya dengan kritis, lalu perbaiki bersama-sama di chat yang sama.
### Apa yang terjadi saat kamu mengetik pesan
Setiap pesanmu dipecah menjadi potongan kecil bernama token, lalu dikirim bersama isi percakapan sejauh ini ke model bahasa. Model kemudian menebak token berikutnya yang paling masuk akal, lalu token berikutnya, dan seterusnya, sampai jawaban selesai. Karena itu jawaban terasa mengalir seperti diketik langsung.
: Token :: Potongan teks, kira-kira sebagian kata. Panjang percakapan dihitung dengan token.
: Prompt :: Semua teks yang kamu kirim ke model, termasuk pesan-pesan sebelumnya di chat yang sama.
: Konteks :: Isi percakapan yang sedang dibawa model saat menjawab. Batasnya disebut jendela konteks.
: Temperature :: Pengaturan keragaman jawaban. Rendah berarti jawaban lebih ajek, tinggi lebih beragam dan kadang lebih imajinatif.
: Halusinasi :: Jawaban yang terdengar yakin dan rapi, padahal isinya salah atau mengarang.
Kuncinya begini: model tidak benar-benar mengingat percakapanmu. Setiap giliran, seluruh isi chat dikirim ulang kepadanya, jadi ia seolah-olah ingat. Chat baru berarti mulai dari nol. Chat yang terlalu panjang membuat balasan makin lambat dan makin mahal, jadi tugas yang selesai lebih baik ditutup dan dibuka chat baru dengan ringkasan singkat.
### Cara memakainya sehari-hari
Pola yang paling sering begini: beri tugas yang jelas, baca balasan dengan kepala dingin, minta perbaikan di chat yang sama, baru pakai hasilnya setelah kamu periksa.
Contoh tugas yang cocok di Kedai Sabrina:
- Menulis dan memperbaiki balasan untuk pesan pelanggan
- Menyusun pengumuman jam buka atau menu baru
- Mencari ide menu mingguan dan nama promosinya
- Merangkum catatan rapat atau keluhan pelanggan menjadi poin-poin
- Berlatih percakapan, misalnya mengasah cara menjawab pelanggan yang marah
Satu chat untuk satu topik. Kalau topiknya berganti total, buka chat baru supaya konteksnya bersih dan jawaban tidak tercampur aduk.
> Balasan AI itu draf yang sangat cepat, bukan keputusan final. Kamu editornya, ia penulis pertamanya.
### Menulis prompt yang bagus
Prompt yang bagus hampir selalu punya lima unsur ini:
1. Peran: siapa yang sedang menjawab, misalnya kasir kedai atau sekretaris rapat.
2. Tujuan: apa hasil yang kamu butuhkan sekarang.
3. Konteks atau data: informasi yang boleh dipakai untuk menjawab.
4. Bentuk jawaban: panjangnya, bahasanya, formatnya.
5. Batasan: apa yang tidak boleh dilakukan, dan apa yang harus dikatakan saat tidak tahu.
```banding text
Buatkan balasan untuk pelanggan.
---
Kamu kasir Kedai Sabrina. Balas pesan pelanggan dalam bahasa Indonesia, paling banyak dua kalimat.
Pakai hanya data menu ini: kopi susu Rp18.000, teh melati Rp10.000. Kalau pertanyaan di luar data, katakan tidak tahu dan sarankan menghubungi kasir.
Jangan menjanjikan diskon.
---
Prompt pertama menyerahkan semua tebakan kepada AI. Prompt kedua memberi peran, bentuk, sumber data, dan pagarnya, jadi balasannya jauh lebih kecil kemungkinan melantur.
```
```banding text
Ringkas catatan rapat ini.
---
Kamu sekretaris Kedai Sabrina. Baca catatan rapat terlampir, lalu tulis hanya keputusan dan tugas-tugasnya, paling banyak lima poin, diurutkan dari yang paling mendesak.
---
Versi pertama tidak tahu bagian mana yang penting. Versi kedua menentukan peran, fokus, jumlah, dan urutannya, jadi ringkasannya langsung bisa dipakai.
```
Tips yang sering menyelamatkan:
- Spesifik itu gratis. Sebutkan untuk siapa, tentang apa, dan seberapa panjang.
- Beri satu contoh hasil yang kamu mau, kalau ada. Contoh sering lebih ampuh daripada penjelasan panjang.
- Pecah tugas besar menjadi langkah kecil: minta drafnya dulu, baru poles.
- Minta AI bertanya balik kalau datanya kurang, bukan mengarang jawabannya.
- Perbaiki di chat yang sama. Kalimat seperti buat lebih pendek jauh lebih efektif daripada mengulang dari nol di chat baru.
### Jawaban yakin tapi salah
Karena model menyusun teks yang masuk akal, ia bisa mengarang dengan wajah sangat serius: nama menu yang tidak ada, jam buka yang keliru, alasan peraturan yang dibuat-buat. Inilah halusinasi, dan ini bagian dari cara kerjanya, bukan kerusakan.
Cara menjaganya kebiasaan:
- Minta jawaban hanya dari data yang kamu berikan, dan minta ia mengatakan tidak tahu kalau datanya tidak ada.
- Minta menyebutkan sumber atau bagian data yang menjadi dasar jawabannya.
- Cocokkan sendiri angka, nama, harga, dan tanggal sebelum dipakai.
- Untuk urusan uang, kesehatan, dan hukum, anggap balasan AI hanya bahan awal lalu tanyakan ke orang yang berwenang.
### Data pribadi tidak untuk ditempel
Jangan pernah menempelkan kata sandi, kunci layanan, nomor telepon pelanggan, atau dokumen rahasia ke chatbot. Sekali terkirim, teks itu bisa tersimpan di layanan dan tidak bisa kamu tarik kembali.
Kalau memang perlu membahas data pelanggan, samarkan dulu: ganti nama menjadi Pelanggan A, hapus nomor kontaknya, dan buang detail yang tidak perlu untuk tugasnya.
Hati-hati juga dengan teks tempelan dari luar, seperti isi halaman web atau dokumen asing. Teks seperti itu bisa berisi perintah tersembunyi yang menyuruh AI melanggar aturanmu. Jangan suruh AI mengikuti teks tempelan mentah-mentah, terutama untuk hal yang sensitif.
### Kapan chatbot cocok dipakai
: Cocok :: Draf tulisan, brainstorming ide, belajar hal baru, merangkum isi, menerjemahkan gaya bahasa, latihan percakapan.
: Kurang cocok :: Keputusan final soal uang, hukum, dan kesehatan, fakta paling baru tanpa sumber, data pribadi, hal yang harus benar seratus persen tanpa kamu periksa.
### Ringkasan
- Chatbot menyusun jawaban dari pola, bukan mengambilnya dari database. Ia hanya seolah-olah ingat karena isi chat dikirim ulang.
- Prompt yang bagus punya peran, tujuan, konteks, bentuk jawaban, dan batasan.
- Balasan yang yakin belum tentu benar. Cocokkan angka dan fakta penting sendiri.
- Jangan tempel data pribadi atau rahasia ke chatbot mana pun.
! Jawaban melantur | AI menebak-nebak maksudmu karena promptnya terlalu umum. | Peran, konteks, bentuk, dan batas tidak disebutkan. | Tambahkan kelima unsur prompt, lalu perbaiki di chat yang sama.
! Chatbot lupa pertanyaan sebelumnya | Chatnya terlalu panjang atau kamu membuka chat baru tanpa konteks. | Model hanya membawa isi chat yang dikirim bersamanya. | Mulai chat baru dengan ringkasan singkat dari percakapan lama.
! Jawaban sangat yakin tapi salah | Model mengarang dengan percaya diri. | Ia menyusun teks yang masuk akal, bukan memeriksa kebenaran. | Minta jawaban hanya dari data yang kamu beri, lalu cocokkan sendiri.
?? ai-pakai-prompt | perbaiki | Prompt yang Terlalu Umum | 25 | text
Prompt ini terlalu umum, jadi balasan untuk pelanggan bisa melantur ke mana-mana. Perbaiki supaya ada peran yang jelas, batas bentuk jawaban, data yang boleh dipakai, dan larangannya.
```start
Buatkan balasan untuk pelanggan.
```
```solve
Kamu kasir Kedai Sabrina. Balas pesan pelanggan dalam bahasa Indonesia, paling banyak dua kalimat.
Pakai hanya data menu ini: kopi susu Rp18.000, teh melati Rp10.000. Kalau pertanyaan di luar data, katakan tidak tahu dan sarankan menghubungi kasir.
Jangan menjanjikan diskon.
```
~ kasir Kedai Sabrina :: Peran jelas
~ paling banyak dua kalimat :: Bentuk jawaban dibatasi
~ hanya data :: Hanya boleh memakai data yang diberikan
~ tidak tahu :: Ada arahan saat tidak tahu
~ Jangan menjanjikan diskon :: Larangan ditulis jelas
* Siapa yang menjawab? Tulis perannya di kalimat pertama.
* Batasi panjang dan bahasanya.
* Data mana yang boleh dipakai, dan apa yang harus dikatakan kalau pertanyaan di luar data?
?? ai-pakai-data | tulis | Prompt dengan Data Kedai | 25 | text
Tulis prompt untuk chatbot kasir Kedai Sabrina. Wajib ada peran kasir, data menu beserta harga, jam buka kedai, pertanyaan pelanggan, dan aturan hanya menjawab dari data itu.
```start
Tulis promptmu di sini.
```
```solve
Kamu kasir Kedai Sabrina. Jawab hanya dari data berikut.
DATA:
- Kopi susu Rp18.000, panas atau dingin.
- Teh melati Rp10.000.
- Kedai buka setiap hari pukul 08.00 sampai 21.00.
Kalau pertanyaan tidak ada di data, katakan tidak tahu dan sarankan menghubungi kasir.
PERTANYAAN: Kopi susu berapa harganya, dan kedai masih buka?
```
~ kasir Kedai Sabrina :: Peran kasir disebutkan
~ Kopi susu Rp18.000 :: Data menu disertakan dengan harga
~ pukul 08.00 sampai 21.00 :: Jam buka disertakan
~ hanya dari data :: Aturan sumber data jelas
~ tidak tahu :: Ada jalan keluar saat tidak tahu
* Cantumkan datanya di prompt, jangan andalkan ingatan AI.
* Akhiri dengan pertanyaan pelanggan yang ingin dijawab.
?? ai-pakai-lanjut | isi | Memperbaiki Balasan di Chat yang Sama | 20 | text
Balasan pertama terlalu panjang dan kaku. Di chat yang sama, lengkapi prompt lanjutan supaya AI memperbaiki balasannya tanpa kamu mengulang semua dari awal.
```start
Balasan tadi bagus, tapi buat lebih ___, paling banyak ___ kalimat.
Pakai bahasa yang ___, seperti mengobrol dengan pelanggan muda.
```
```solve
Balasan tadi bagus, tapi buat lebih pendek, paling banyak dua kalimat.
Pakai bahasa yang santai, seperti mengobrol dengan pelanggan muda.
```
~ lebih pendek :: Permintaan perbaikan jelas
~ paling banyak dua kalimat :: Panjangnya dibatasi
~ bahasa yang santai :: Gaya bahasa ditentukan
* Sebutkan apa yang dikurangi dan seberapa banyak.
* Sebutkan suasana bahasanya.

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
