# Mulai dari sini
## ag-dasar | Agent AI: Asisten yang Mengerjakan Tugas | Beda chatbot dan agent, cara agent bekerja, dan alur PRD, desain, AGENTS.md, skills, sampai prompt tujuan. | 20 | ag-agen,ag-mcp,ve-agents,ai-owasp
Chatbot menjawab pertanyaan. Agent mengerjakan tugas sampai selesai. Kamu katakan, siapkan laporan penjualan minggu ini, lalu agent membuka data penjualan, menghitung ringkasannya, menulis dokumennya, dan melapor kembali kepadamu. Bedanya bukan kepintaran modelnya, melainkan agent boleh bertindak langkah demi langkah memakai alat, sementara chatbot berhenti di jawaban teks.
Materi ini menjelaskan cara memakainya dengan benar: alur kerjanya, dokumen pendukungnya, dan cara memberi tugas. Kamu tidak perlu menulis program untuk mengikuti materi ini.
### Cara agent bekerja: rencana, kerjakan, amati, ulangi
Agent bekerja dalam satu perulangan yang berputar sampai tugas selesai:
1. Tujuan. Kamu memberi sasaran dan pagarnya, misalnya buat laporan penjualan minggu ini, jangan kirim ke siapa pun.
2. Rencana. Model membaca tujuan dan keadaan sekarang, lalu menyusun langkah-langkahnya sendiri.
3. Kerjakan. Model meminta satu alat dijalankan: membaca berkas, mencari data, menghitung, atau menulis dokumen.
4. Pengamatan. Hasil alat itu dikembalikan ke model, supaya ia tahu apa yang baru terjadi.
5. Sesuaikan atau selesai. Model melanjutkan langkah berikutnya, memperbaiki yang salah, atau berhenti dan melapor saat hasilnya jadi.
Perhatikan langkah ketiga baik-baik: model tidak menjalankan apa pun sendiri. Ia hanya menulis permintaan, dan aplikasi serta izinmu yang menjalankan alatnya. Karena itu batas dan izin memang berada di tanganmu, bukan di tangan model.
: Tujuan :: Hasil akhir yang kamu minta, lengkap dengan batasannya.
: Alat :: Kemampuan nyata yang boleh dipakai agent, misalnya membaca berkas atau menjalankan perhitungan.
: Rencana :: Urutan langkah yang disusun model sendiri untuk mencapai tujuan.
: Pengamatan :: Hasil dari alat yang dikembalikan ke model sebagai laporan keadaan terbaru.
: Batas langkah :: Jumlah putaran paling banyak, supaya agent berhenti dan melapor alih-alih berputar terus.
> Agent yang baik tahu kapan berhenti dan melapor. Kalau ia terus berputar tanpa hasil, batas yang kamu pasanglah yang menyelamatkannya.
### Alur kerja resmi: dari PRD sampai hasil diperiksa
Orang yang memakai agent dengan hasil bagus jarang langsung menyuruh dari nol. Mereka menyiapkan pekerjaan dalam urutan ini: PRD, desain, AGENTS.md, skills, prompt tujuan, agent bekerja, lalu manusia memeriksa. Setiap tahap membuat tahap berikutnya lebih kecil kemungkinannya salah paham.
### PRD: tulis kebutuhannya dulu
PRD adalah singkatan dari Product Requirements Document, dokumen kebutuhan produk. Isinya sederhana: masalah apa yang mau diselesaikan, untuk siapa, tujuannya apa, fitur utamanya apa saja, apa yang sengaja tidak dibuat, dan bagaimana tahu pekerjaan selesai. PRD berfungsi sebagai kontrak maksud, supaya agent (dan kamu) punya pegangan yang sama dan tidak menebak-nebak.
```text
PRD: Aplikasi Pesan Antar Kedai Sabrina
Masalah: Antrean di kasir panjang saat jam makan siang.
Pengguna: Pelanggan yang memesan, kasir yang menyiapkan.
Tujuan: Pelanggan bisa memesan dari meja, kasir menerima daftar pesanan rapi.
Fitur utama:
- Lihat menu beserta harga dan status tersedia.
- Masukkan pesanan ke keranjang, ubah jumlahnya.
- Kirim pesanan, kasir melihatnya dan menandai selesai.
Di luar cakupan dulu: pembayaran online, akun pelanggan, promo.
Selesai bila: pesanan masuk tampil di layar kasir dan bisa ditandai selesai.
```
Isi PRD yang baik bisa satu halaman. Yang penting bukan panjangnya, melainkan tujuan, batas, dan tanda selesainya tertulis jelas sebelum siapa pun mulai membuat.
### Desain: gambarannya sebelum dibuat
Desain adalah rancangan alur dan tampilannya: pengguna melakukan apa saja dari awal sampai selesai, layar apa saja yang muncul, tombolnya di mana, dan kesannya seperti apa. Sketsa kasar di kertas pun sudah menuntun, karena agent membaca desain itu dan tidak perlu mengarang tampilan sendiri.
Contoh desain untuk aplikasi pesan antar tadi: alur pesan, menjadi keranjang, menjadi bayar di kasir. Layarnya tiga saja, menu, keranjang, dan konfirmasi. Gaya yang diminta: bersih, huruf besar, tombol pesan mudah ditekan jempol.
### AGENTS.md: buku panduan tetap proyekmu
AGENTS.md adalah berkas teks yang berisi panduan proyek, dan selalu dibaca agent setiap kali mulai bekerja di proyek itu. Sebagian alat menyebut berkas yang sama dengan nama ai.md, fungsinya sama saja: panduan permanen untuk agent.
Isinya biasanya cara menjalankan proyek, struktur foldernya, aturan yang harus diikuti, dan hal yang dilarang. Contoh kecilnya:
```text
# Panduan Proyek Kedai Sabrina

Jalankan dengan: npm run dev
Semua tulisan untuk pengguna memakai bahasa Indonesia.
Folder pembayaran dan data pelanggan hanya boleh dibaca, jangan diubah tanpa bertanya.
Backup dulu sebelum mengubah banyak berkas.
```
Bedanya dengan prompt: prompt hanya berlaku untuk tugas sekarang, sedangkan AGENTS.md berlaku terus untuk proyek ini. Aturan yang kamu tulis sekali di sini tidak perlu kamu ulangi di setiap prompt.
### Skills: keahlian siap pakai untuk agent
Skills adalah paket kemampuan khusus yang bisa dipasang ke agent, misalnya keahlian membuat presentasi, mengolah spreadsheet, atau menulis dokumen dengan gaya tertentu. Saat tugasnya cocok, agent memakai skill yang relevan, jadi kamu tidak perlu menjelaskan cara membuat presentasi berulang-ulang di setiap tugas.
Tiga hal ini sering tertukar, padahal beda:
: AGENTS.md :: Aturan tetap proyek ini, dibaca agent setiap mulai bekerja di sini.
: Skills :: Keahlian khusus untuk jenis tugas tertentu, dipilih agent saat relevan.
: Prompt :: Perintah untuk tugas yang sedang kamu berikan sekarang.
### Prompt tujuan untuk agent
Untuk agent, kamu tidak perlu menyuruh langkah satu-satu, karena menyusun rencana memang pekerjaan agent. Tugasmu memberi arah dan pagarnya: tujuan, konteks pendukung, batasan, dan tanda selesai.
```banding text
Buatkan aplikasi kedai yang bagus.
---
Tujuan: buat halaman menu dan keranjang untuk aplikasi pesan antar, memakai PRD dan desain yang terlampir.
Kerjakan sesuai AGENTS.md proyek. Jangan mengubah folder pembayaran dan jangan membuat halaman di luar PRD.
Selesai bila pesanan bisa dibuat sampai tampil di layar kasir, dan laporkan ringkasan caranya.
---
Prompt pertama terlalu umum, jadi agent bebas menebak-nebak. Prompt kedua menunjuk dokumen pendukung, memasang larangan, dan memberi tanda selesai yang bisa kamu periksa.
```
### Tetap jadi kaptennya: izin dan pengawasan
Agent bisa salah, dan berbeda dengan chatbot, agent bisa mengubah hal sungguhan. Karena itu izinnya disusun bertingkat:
- Membaca dan mencari: boleh langsung, risikonya kecil.
- Mengubah hal yang bisa dibatalkan: boleh, asal dicatat dan bisa dikembalikan seperti semula.
- Mengirim pesan keluar, menghapus, atau membayar: tanya kamu dulu sebelum dilakukan.
Biasakan juga backup atau riwayat perubahan sebelum agent bekerja besar-besaran, supaya kesalahan bisa dipulihkan. Dan ingat, agent membaca teks dari luar, seperti halaman web atau dokumen, yang bisa berisi perintah jahat yang menyuruhnya melanggar aturanmu. Batasi apa yang boleh ia akses, dan jangan pernah memberinya kata sandi atau kunci layanan.
Setelah agent selesai, periksa hasil akhirnya terhadap PRD, bukan mengawasi tiap langkahnya. Satu pertanyaan yang menjadi ukuran: apakah hasilnya seperti yang ditulis di PRD?
### Chatbot, agent, atau alur tetap?
: Chatbot :: Cukup untuk tanya-jawab, draf tulisan, dan brainstorming.
: Agent :: Langkahnya bergantung pada apa yang ditemukan, misalnya riset atau laporan dari data yang berubah-ubah.
: Alur tetap :: Langkahnya sudah pasti dari awal, misalnya ringkas lalu terjemahkan. Lebih murah dan lebih mudah diperiksa.
Mulai selalu dari yang paling sederhana yang bisa menyelesaikan tugas. Agent bukan default untuk segala hal.
### Menyambungkan agent ke alat: MCP sekilas
MCP adalah standar terbuka untuk menyambungkan agent dengan alat dan data, misalnya database atau berkas proyek. Sekali sambungan MCP untuk datamu dibuat, banyak aplikasi agent bisa memakainya. Pasang hanya dari sumber yang kamu percaya, karena ia berjalan dengan izinmu.
### Ringkasan
- Chatbot menjawab, agent mengerjakan sampai selesai lewat perulangan rencana, kerjakan, amati, ulangi.
- Model tidak menjalankan apa pun sendiri. Aplikasi dan izinmu yang menjalankan alatnya.
- Alur yang rapi: PRD, desain, AGENTS.md, skills, prompt tujuan, agent bekerja, manusia memeriksa.
- Izin bertingkat dan backup menjaga pekerjaanmu saat agent salah langkah.
! Agent berputar di langkah yang sama | Model tidak tahu kapan harus berhenti atau apa yang sudah selesai. | Tanda selesai dan batas langkah tidak ditulis. | Tulis tanda selesai yang jelas di prompt dan batas langkah di AGENTS.md.
! Hasil melenceng dari maksud | Agent menebak kebutuhanmu sendiri. | PRD atau desain belum ada atau kurang jelas. | Perjelas PRD dan desainnya dulu, lalu nilai hasil terhadap PRD.
! Agent mengubah yang tidak kamu minta | Izin agent terlalu luas. | Semua tindakan diperlakukan sama. | Persempit izinnya di AGENTS.md dan minta persetujuan untuk hal yang berisiko.
?? ag-pakai-prompt | tulis | Prompt Tujuan Agent | 30 | text
Tulis prompt tujuan untuk agent yang membuat laporan penjualan minggu ini dari berkas data penjualan. Wajib ada tujuan yang jelas, berkas data yang dipakai, larangan yang penting, dan tanda selesai.
```start
Tulis prompt tujuanmu di sini.
```
```solve
Tujuan: buatkan laporan penjualan minggu ini dari berkas penjualan.csv.
Kerjakan sesuai AGENTS.md proyek. Jangan mengirim email apa pun dan jangan mengubah berkas penjualan.csv aslinya.
Selesai bila laporan tersimpan sebagai laporan-minggu-ini.txt dan kamu sudah menuliskan ringkasan tiga hal penting.
```
~ laporan penjualan minggu ini :: Tujuan jelas
~ penjualan.csv :: Berkas data sumber disebutkan
~ Jangan mengirim email :: Larangan berisiko ditulis
~ jangan mengubah berkas penjualan.csv :: Data asli dilindungi
~ Selesai bila laporan tersimpan :: Tanda selesai jelas
* Sebutkan tujuan dan berkas datanya di awal.
* Pasang larangan untuk hal yang tidak boleh dilakukan agent.
* Akhiri dengan tanda selesai yang bisa kamu periksa.
?? ag-pakai-panduan | isi | Melengkapi AGENTS.md | 25 | text
Lengkapi berkas panduan proyek Kedai Sabrina supaya agent tidak tersesat saat mulai bekerja.
```start
# Panduan Proyek Kedai Sabrina

Jalankan proyek dengan: ___
Semua tulisan untuk pengguna memakai bahasa ___.
Jangan pernah mengubah folder ___ tanpa bertanya dulu.
```
```solve
# Panduan Proyek Kedai Sabrina

Jalankan proyek dengan: npm run dev
Semua tulisan untuk pengguna memakai bahasa Indonesia.
Jangan pernah mengubah folder pembayaran tanpa bertanya dulu.
```
~ npm run dev :: Cara menjalankan proyek tertulis
~ bahasa Indonesia :: Aturan bahasa tertulis
~ folder pembayaran :: Larangan menyentuh folder sensitif
* Cara menjalankan proyek biasanya satu baris perintah.
* Folder yang berhubungan dengan uang sebaiknya tidak disentuh agent tanpa izin.
?? ag-pakai-alur | isi | Urutan Kerja yang Benar | 20 | text
Lengkapi urutan kerja yang benar saat memakai agent, dari menyiapkan kebutuhan sampai memeriksa hasil.
```start
Pertama tulis ___ singkat: masalah, pengguna, dan tanda selesai.
Lalu buat ___ alur pengguna dan layar-layarnya.
Siapkan ___ supaya agent selalu mengikuti aturan proyek.
Terakhir, jalankan agent dengan prompt tujuan, lalu ___ hasilnya.
```
```solve
Pertama tulis PRD singkat: masalah, pengguna, dan tanda selesai.
Lalu buat desain alur pengguna dan layar-layarnya.
Siapkan AGENTS.md supaya agent selalu mengikuti aturan proyek.
Terakhir, jalankan agent dengan prompt tujuan, lalu periksa hasilnya.
```
~ tulis PRD :: Mulai dari kebutuhan tertulis
~ buat desain :: Rancangan alur dan layar dibuat
~ Siapkan AGENTS.md :: Panduan proyek disiapkan
~ periksa hasilnya :: Hasil akhir diperiksa manusia
* Dokumen kebutuhan selalu yang pertama.
* Bagian terakhir selalu pekerjaan manusia, bukan agent.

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
