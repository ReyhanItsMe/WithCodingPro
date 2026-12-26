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
