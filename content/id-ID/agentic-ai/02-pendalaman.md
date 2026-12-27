# Pendalaman
## ag-prd | PRD: Kontrak Maksud Sebelum Agent Bergerak | Anatomi PRD yang bagus, kriteria penerimaan yang bisa dicek, dan cara menulisnya supaya agent tidak menebak-nebak. | 18 | ag-agen,ve-agents
Di materi pembuka kamu sudah mengenal PRD sebagai dokumen kebutuhan. Materi ini mendalami isinya: bagian apa saja yang wajib ada, dan bagaimana menulis tanda selesainya supaya bisa diperiksa satu per satu, bukan kesan umum seperti "sudah bagus".
### Anatomi PRD yang lengkap tapi pendek
PRD yang berguna untuk agent cukup satu halaman, asalkan semua bagian ini ada:
1. Masalah. Kesulitan nyata yang mau diselesaikan, dengan satu-dua kalimat.
2. Pengguna. Siapa yang memakai hasilnya, dan dalam situasi apa.
3. Tujuan. Hasil akhir yang membuat masalahnya hilang.
4. Fitur utama. Daftar pendek hal yang harus dibuat, bukan semua keinginan.
5. Di luar cakupan. Hal yang sengaja tidak dibuat sekarang, ditulis terang-terangan.
6. Kriteria penerimaan. Daftar "selesai bila" yang bisa diperiksa satu per satu.
7. Batasan. Aturan yang tidak boleh dilanggar, misalnya data tertentu tidak boleh diubah.
Bagian kelima dan keenam yang paling sering dilewatkan, padahal justru itulah yang mencegah agent mengarang fitur tambahan dan mengklaim selesai tanpa bukti.
: Kriteria penerimaan :: Daftar syarat selesai yang bisa dicek satu per satu, ya atau tidak.
: Di luar cakupan :: Hal yang sengaja tidak dikerjakan sekarang, ditulis supaya tidak dikerjakan diam-diam.
: Batasan :: Aturan keras yang tidak boleh dilanggar hasil akhir, apa pun alasannya.
```banding text
PRD: Aplikasi Kedai Sabrina yang bagus dan modern.
---
PRD: Aplikasi Pesan Antar Kedai Sabrina
Masalah: Antrean di kasir panjang saat jam makan siang.
Pengguna: Pelanggan yang memesan dari meja, kasir yang menyiapkan.
Tujuan: Pelanggan bisa memesan dari meja, kasir menerima daftar pesanan rapi.
Fitur utama:
- Lihat menu beserta harga dan status tersedia.
- Masukkan pesanan ke keranjang, ubah jumlahnya.
- Kirim pesanan, kasir melihatnya dan menandai selesai.
Di luar cakupan dulu: pembayaran online, akun pelanggan, promo.
Selesai bila: pesanan masuk tampil di layar kasir dan bisa ditandai selesai.
---
Versi pertama menyerahkan semua keputusan ke agent. Versi kedua memberi masalah, pengguna, batas, dan tanda selesai yang bisa kamu periksa satu per satu.
```
### Kriteria penerimaan yang bisa dicek
Kriteria yang baik berbunyi seperti daftar tilik, bukan pujian. "Tampilannya menarik" tidak bisa diperiksa, sedangkan "tombol pesan terlihat di layar menu dan bisa ditekan jempol" bisa. Tulis kriteria dalam bahasa yang bisa dijawab ya atau belum untuk tiap butir.
### PRD juga untuk manusia
PRD bukan hanya untuk agent. Ia adalah kesepakatan tertulis antara kamu, rekan tim, atau klien: inilah yang dibuat, inilah yang tidak. Saat di tengah jalan ada permintaan baru, kamu pulang ke PRD dan memutuskan sadar-sadar, bukan agent yang diam-diam memperluas pekerjaan.
> PRD pendek yang jelas selalu mengalahkan PRD panjang yang kabur. Panjang dokumen tidak pernah membuat maksud menjadi lebih jelas.
### Ringkasan
- PRD lengkap berisi masalah, pengguna, tujuan, fitur utama, di luar cakupan, kriteria penerimaan, dan batasan.
- Kriteria penerimaan ditulis sebagai daftar tilik ya-atau-belum, bukan kesan umum.
- PRD adalah kontrak maksud untuk agent sekaligus kesepakatan antar manusia.
! Agent membuat fitur yang tidak diminta | Batas pekerjaan belum ditulis. | Bagian di luar cakupan kosong. | Tulis hal yang sengaja tidak dibuat, terang-terangan di PRD.
! Agent mengaku selesai padahal belum | Tanda selesai tidak bisa diperiksa. | Kriteria penerimaan berupa kesan umum. | Ubah kriteria menjadi daftar tilik ya-atau-belum.
?? ag-prd-tulis | tulis | Menulis Kriteria Penerimaan | 25 | text
Tulis bagian kriteria penerimaan untuk PRD aplikasi pesan antar Kedai Sabrina. Wajib ada baris tanda selesai, dan minimal tiga syarat yang bisa dicek satu per satu.
```start
Tulis kriteria penerimaanmu di sini.
```
```solve
Selesai bila:
- Pelanggan bisa melihat menu beserta harga dan status tersedia.
- Pesanan yang masuk tampil di layar kasir.
- Kasir bisa menandai pesanan selesai.
- Pesanan yang sudah selesai tidak tampil lagi di daftar aktif kasir.
```
~ Selesai bila: :: Tanda selesai dinyatakan jelas
~ melihat menu beserta harga :: Syarat pertama bisa dicek
~ tampil di layar kasir :: Syarat pesanan masuk bisa dicek
~ menandai pesanan selesai :: Syarat penutup bisa dicek
* Mulai dengan baris tanda selesai.
* Setiap butir harus bisa dijawab ya atau belum.
* Pisahkan syarat pelanggan dan syarat kasir.
?? ag-prd-perbaiki | perbaiki | Memperbaiki PRD yang Kabur | 20 | text
Perbaiki PRD berikut. PRD ini hanya berisi keinginan umum, tanpa pengguna, batas, dan tanda selesai.
```start
PRD: Aplikasi kedai yang bagus dan modern.
Fiturnya lengkap, tampilannya menarik, selesai minggu ini.
```
```solve
PRD: Aplikasi Pesan Antar Kedai Sabrina
Masalah: Antrean di kasir panjang saat jam makan siang.
Pengguna: Pelanggan yang memesan dari meja, kasir yang menyiapkan.
Di luar cakupan dulu: pembayaran online, akun pelanggan, promo.
Selesai bila: pesanan masuk tampil di layar kasir dan bisa ditandai selesai.
```
~ Masalah: Antrean di kasir :: Masalah nyata ditulis
~ Pengguna: Pelanggan yang memesan :: Pengguna jelas ditulis
~ Di luar cakupan dulu: :: Batas pekerjaan ditulis
~ Selesai bila: pesanan masuk tampil :: Tanda selesai bisa dicek
* Ganti kesan umum dengan masalah nyata.
* Tulis siapa penggunanya.
* Tambahkan bagian di luar cakupan dan tanda selesai.
## ag-panduan | AGENTS.md, ai.md, dan Skills secara Mendalam | Isi panduan proyek yang lengkap, tempat yang tepat untuk setiap aturan, dan kapan memakai skills. | 18 | ag-agen,ag-mcp
Di materi pembuka kamu sudah mengenal tiga hal ini sekilas. Sekarang kita dalamkan: apa isi AGENTS.md yang lengkap, di mana menaruh setiap aturan supaya tidak tertukar, dan kapan skills menjadi pilihan yang tepat.
### Isi AGENTS.md yang lengkap
AGENTS.md yang baik bisa dibaca agent dalam sekali pandang. Isinya biasanya enam bagian ini:
1. Perintah utama. Cara menjalankan proyek dan cara menjalankannya tes.
2. Peta folder. Folder apa isinya apa, dan folder mana yang sensitif.
3. Konvensi. Bahasa tulisan, gaya kode, cara menamai berkas.
4. Larangan keras. Hal yang tidak boleh disentuh tanpa izin.
5. Cara memeriksa selesai. Tes atau langkah yang membuktikan hasil benar.
6. Larangan berulang yang sering salah. Kesalahan yang pernah terjadi dan cara menghindarinya.
```text
# Panduan Proyek Kedai Sabrina

Jalankan dengan: npm run dev
Tes jalan dengan: npm test

Struktur folder:
- tampilan/ berisi halaman untuk pengguna
- pembayaran/ berisi urusan uang, hanya boleh dibaca

Aturan:
- Semua tulisan untuk pengguna memakai bahasa Indonesia.
- Jangan pernah mengubah folder pembayaran tanpa bertanya dulu.
- Setelah mengubah kode, jalankan npm test dan laporkan hasilnya.
```
### ai.md: nama lain untuk pekerjaan yang sama
Sebagian alat membaca berkas bernama ai.md, bukan AGENTS.md. Isinya sama persis: panduan tetap proyek. Bila alatmu memakai ai.md, tulis panduanmu di sana, jangan membuat dua berkas yang isinya bertabrakan.
### Skills: keahlian siap pakai, bukan aturan proyek
Skills adalah paket keahlian untuk jenis tugas tertentu, misalnya membuat presentasi atau mengolah spreadsheet. Bedanya dengan AGENTS.md: skills mengikuti jenis tugasnya ke mana pun agent bekerja, sedangkan AGENTS.md terikat pada proyek ini.
Pedoman praktis menaruh aturan:
: Aturan selalu berlaku di proyek ini :: Tulis di AGENTS.md atau ai.md.
: Keahlian untuk satu jenis tugas :: Tulis sebagai skills, atau sebutkan di prompt saat tugas itu datang.
: Perintah hanya untuk tugas sekarang :: Tulis di prompt, jangan di AGENTS.md.
### Menulis panduan yang benar-benar dibaca agent
Agent membaca panduan sebagai instruksi kerja. Tulis dalam kalimat perintah yang pendek dan positif: "Jalankan tes setelah mengubah kode" lebih mudah diikuti daripada aturan negatif panjang yang tidak menyebut apa yang harus dilakukan. Satu aturan per baris, tanpa basa-basi.
> Setiap baris di AGENTS.md adalah janji yang kamu buat untuk setiap tugas di proyek itu. Baris yang tidak benar-benar kamu maksudkan akan mengikat agent setiap kali ia bekerja di sini.
### Ringkasan
- AGENTS.md memuat perintah, peta folder, konvensi, larangan, dan cara memeriksa selesai.
- ai.md adalah nama lain untuk panduan yang sama di sebagian alat.
- Skills mengikuti jenis tugas, AGENTS.md mengikuti proyek, prompt mengikuti tugas sekarang.
! Panduan proyek diabaikan sebagian | Isinya panjang dan campur aduk. | Aturan tugas harian tercampur dengan aturan proyek. | Pisahkan: aturan tetap ke AGENTS.md, tugas sekarang ke prompt.
! Agent sering salah perintah | Cara menjalankan proyek tidak tertulis. | Bagian perintah utama kosong. | Tulis perintah jalan dan tes persis satu baris di paling atas.
?? ag-panduan-lengkap | isi | Melengkapi AGENTS.md | 25 | text
Lengkapi berkas panduan proyek Kedai Sabrina berikut supaya agent tidak tersesat saat mulai bekerja.
```start
# Panduan Proyek Kedai Sabrina

Jalankan proyek dengan: ___
Semua tulisan untuk pengguna memakai bahasa ___.
Jangan pernah mengubah folder ___ tanpa bertanya dulu.
Setelah mengubah kode, jalankan ___ dan laporkan hasilnya.
```
```solve
# Panduan Proyek Kedai Sabrina

Jalankan proyek dengan: npm run dev
Semua tulisan untuk pengguna memakai bahasa Indonesia.
Jangan pernah mengubah folder pembayaran tanpa bertanya dulu.
Setelah mengubah kode, jalankan npm test dan laporkan hasilnya.
```
~ npm run dev :: Perintah menjalankan proyek tertulis
~ bahasa Indonesia :: Aturan bahasa tertulis
~ folder pembayaran :: Folder sensitif dilindungi
~ npm test :: Cara memeriksa selesai tertulis
* Perintah menjalankan proyek biasanya satu baris perintah.
* Folder yang berhubungan dengan uang harus dilindungi.
* Tes adalah cara agent membuktikan hasil kerjanya.
?? ag-pilih-tempat | perbaiki | Menaruh Aturan di Tempat yang Benar | 20 | text
Perbaiki prompt berikut. Aturan bahasa ini adalah aturan tetap proyek, tetapi prompt mengulanginya sebagai perintah sekali pakai.
```start
Buatkan halaman menu baru. Ingat ya, semua tulisan untuk pengguna kedai ini harus bahasa Indonesia, dan jangan pernah mengubah folder pembayaran.
```
```solve
Buatkan halaman menu baru sesuai AGENTS.md proyek.
Aturan bahasa Indonesia dan perlindungan folder pembayaran sudah tertulis di sana, ikuti saja.
Fokus halaman ini: daftar menu beserta harga dan status tersedia.
```
~ sesuai AGENTS.md proyek :: Aturan tetap dirujuk ke panduan proyek
~ folder pembayaran sudah tertulis :: Larangan tetap ada tanpa diulang
~ Fokus halaman ini: daftar menu :: Prompt fokus pada tugas sekarang
* Aturan yang berlaku terus cukup dirujuk, tidak perlu diulang.
* Prompt dipakai untuk hal khusus tugas sekarang.
* Sebutkan fokus tugasnya di akhir prompt.
## ag-awasi | Mengawasi Agent: Izin, Backup, dan Pemeriksaan Hasil | Rencana sebelum jalan, backup sebelum berubah, izin bertingkat, dan memeriksa hasil terhadap PRD. | 18 | ag-agen,ag-mcp,ai-owasp
Agent yang diberi kebebasan penuh adalah alat yang kuat sekaligus berisiko. Materi ini tentang pagar-pagarnya: minta rencana dulu, siapkan jalan pulang, susun izin bertingkat, lalu periksa hasilnya terhadap PRD.
### Rencana dulu, jalan kemudian
Untuk tugas besar, minta agent menampilkan rencananya sebelum ia mulai mengubah apa pun. Baca rencananya, coret yang tidak kamu mau, baru izinkan jalan. Memeriksa rencana jauh lebih murah daripada membongkar hasil yang sudah telanjur dibuat.
### Backup: jalan pulang selalu disiapkan
Sebelum agent mengubah banyak hal, siapkan cara mengembalikan keadaan: salinan folder proyek, atau riwayat perubahan yang tercatat rapi. Dengan jalan pulang, kesalahan agent adalah kejadian yang bisa dibatalkan, bukan bencana.
### Izin bertingkat yang masuk akal
- Membaca dan mencari: boleh langsung, agent tidak mengubah apa pun.
- Mengubah hal yang bisa dikembalikan: boleh, asal tercatat dan bisa di-undo.
- Mengirim pesan keluar, menghapus, atau membayar: berhenti dan tanya kamu dulu.
Semakin sulit dibalikkan suatu tindakan, semakin wajib izinmu ada di depannya.
### Periksa hasil terhadap PRD, bukan terhadap perasaan
Setelah agent selesai, buka PRD dan cocokkan satu per satu kriteria penerimaannya. Minta agent melaporkan ringkasan perubahan yang dibuatnya, lalu bacalah ringkasan itu sebelum percaya. Hasil yang cocok dengan PRD adalah hasil yang selesai, bukan hasil yang terlihat rapi.
### Waspada perintah jahat dari teks luar
Agent membaca teks dari halaman web, dokumen, dan berkas yang kamu berikan. Teks itu bisa berisi perintah jahat yang menyamar sebagai instruksi, misalnya menyuruh agent mengirim datamu ke luar. Karena itu batas akses agent harus sempit, dan kata sandi tidak pernah boleh diberikan kepadanya.
> Kepercayaan ke agent dibangun dari hasil yang diperiksa, bukan dari niat baiknya. Periksa selalu, terutama untuk hal yang sulit dibalikkan.
### Ringkasan
- Minta rencana agent sebelum ia jalan untuk tugas besar.
- Siapkan backup atau riwayat perubahan sebelum perubahan besar.
- Izin naik tingkat seiring tindakan yang makin sulit dibalikkan.
- Nilai hasil akhir dengan kriteria penerimaan di PRD, satu per satu.
! Perubahan agent merusak banyak hal | Tidak ada jalan pulang. | Backup tidak disiapkan sebelum agent bekerja besar. | Salin proyek atau catat riwayat perubahan dulu, baru agent jalan.
! Agent mengirim hal yang tidak disuruh | Teks dari luar menyamar sebagai perintah. | Akses agent terlalu luas dan tanpa izin bertingkat. | Persempit aksesnya dan wajibkan persetujuan untuk tindakan keluar.
?? ag-awasi-izin | perbaiki | Memperbaiki Izin yang Terlalu Luas | 25 | text
Perbaiki bagian izin pada panduan berikut. Versi sekarang memberi agent izin bebas untuk semua tindakan, termasuk yang sulit dibalikkan.
```start
# Izin Agent di Proyek Kedai Sabrina
Agent boleh menjalankan semua perintah dan semua tindakan tanpa bertanya.
```
```solve
# Izin Agent di Proyek Kedai Sabrina
Membaca dan mencari berkas: boleh langsung.
Mengubah hal yang bisa dikembalikan: boleh, asal perubahannya tercatat.
Mengirim pesan keluar, menghapus berkas, atau membayar: tanya saya dulu sebelum dilakukan.
```
~ Membaca dan mencari berkas: boleh langsung :: Izin baca langsung jelas
~ bisa dikembalikan: boleh :: Izin ubah bersyarat jelas
~ tanya saya dulu sebelum dilakukan :: Tindakan berisiko wajib izin
* Izin dibedakan menurut akibatnya, bukan disamaratakan.
* Tindakan keluar dan menghapus wajib izin dulu.
* Perubahan yang boleh harus bisa dikembalikan.
?? ag-awasi-periksa | tulis | Menulis Prompt Pemeriksaan Hasil | 25 | text
Tulis prompt yang meminta agent memeriksa hasil kerjanya sendiri terhadap PRD. Wajib sebutkan kriteria penerimaan, daftar yang belum cocok, dan larangan mengubah yang sudah benar.
```start
Tulis prompt pemeriksaanmu di sini.
```
```solve
Periksa hasil kerjamu terhadap PRD aplikasi pesan antar, satu per satu kriteria penerimaannya.
Buat daftar yang belum cocok atau belum selesai.
Untuk bagian yang sudah cocok, jangan diubah lagi. Laporkan daftarnya kepadaku.
```
~ terhadap PRD :: Hasil diukur dari PRD
~ kriteria penerimaannya :: Periksa satu per satu butirnya
~ belum cocok atau belum selesai :: Daftar kekurangan diminta jelas
~ jangan diubah lagi :: Yang sudah benar tidak disentuh
* Pemeriksaan diukur dari PRD, bukan dari perasaan.
* Minta daftar kekurangan yang tertulis jelas.
* Lindungi bagian yang sudah benar dari perubahan baru.
