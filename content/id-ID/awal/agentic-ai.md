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
