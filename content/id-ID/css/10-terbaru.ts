import {
  chapter,
  code,
  compare,
  demo,
  ex,
  h,
  has,
  note,
  p,
  parts,
  rule,
  trouble,
} from "./kit";

/** CSS modern lanjutan: fitur-fitur yang belum tercakup sembilan bab sebelumnya,
 *  dari counter, kolom, dan logical properties sampai anchor positioning dan
 *  view transitions. Setiap latihan memakai pola yang sama seperti bab sebelumnya. */
export default chapter("Fitur CSS terbaru", [
  {
    id: "css-counter", title: "Nomor otomatis", summary: "counter-increment, counter-reset, counters(), dan @counter-style", minutes: 8, level: "intermediate",
    sources: ["counterStyle", "counter"],
    blocks: [
      h("Nomor dari CSS"),
      demo(`
ol { counter-reset: langkah; list-style: none; padding: 0; }
li { counter-increment: langkah; display: flex; align-items: center; gap: 12px; padding: 10px 0; }
li::before { content: counter(langkah); width: 36px; height: 36px; display: grid; place-items: center; border-radius: 50%; background: teal; color: white; font-weight: bold; }`, `<ol><li>Pasang adonan</li><li>Uleni sampai kalis</li><li>Istirahatkan 30 menit</li><li>Panggang 25 menit</li></ol>`),
      parts(
        ["counter-reset: langkah", "Mulai hitungan dari 0 di wadahnya."],
        ["counter-increment", "Setiap anak menambah 1. Tanpa angka berarti +1, bisa ditulis `counter-increment: langkah 2`."],
        ["content: counter(langkah)", "Angka hasil hitungan ditulis ke `::before`."],
      ),
      p("Kalau nomor bertingkat, misalnya bab dan subbab, gabungkan dengan `counters(nama, \".\")`: 1, 1.1, 1.2, 2.1."),
      code(`
ol { counter-reset: bab; }
li { counter-increment: bab; }
ol ol { counter-reset: sub; }
li li { counter-increment: sub; }
li::marker { content: counters(bab, ".") " "; }`),
      h("Gaya nomor buatan sendiri"),
      p("`@counter-style` membuat gaya penomoran sendiri, misalnya memakai simbol. Nama gayanya bebas, lalu dipakai dengan `list-style-type`."),
      code(`
@counter-style bintang {
  system: fixed;
  symbols: \\2605 \\2606 \\2607 \\2608 \\2609;
  suffix: " ";
}
ol.cara { list-style-type: bintang; }`),
      parts(
        ["system: fixed", "Urutan simbol dipakai berurutan, lalu kembali ke awal bila habis."],
        ["symbols", "Daftar simbol, boleh emoji atau karakter Unicode."],
        ["suffix", "Pemisah setelah nomor."],
      ),
      note("Gaya bawaan yang sering dipakai: `decimal`, `lower-alpha`, `upper-roman`, `disc`, `circle`, `square`, dan `\"\"` untuk menghilangkan nomor. Penanda teks bebas cukup `list-style-type: \"- \"`."),
    ],
    troubles: [
      trouble("Nomor mulai dari 1 padahal ingin 0", "counter-reset default 0 dan increment berjalan sebelum counter() dibaca.", "Atur counter-reset: langkah 0; di wadah bila perlu mulai dari 0.", "Atur awal hitungan di wadah, bukan di anak."),
      trouble("::marker tidak berubah", "counter() di ::marker didukung terbatas.", "Pakai ::before untuk counter(), atau @counter-style dengan list-style-type untuk penanda.", "Nomor di ::before memakai counter(); penanda bawaan memakai list-style-type."),
    ],
    exercises: [
      ex("css-counter-dasar", "fill_blank", "Langkah bernomor", "Lengkapi supaya setiap li menampilkan nomor urutnya.", `<ol class="langkah"><li>Siapkan bahan</li><li>Campur</li><li>Panggang</li></ol>`,
        `.langkah {\n  counter-reset: ___;\n  list-style: none;\n}\n\n.langkah li {\n  counter-___: langkah;\n}\n\n.langkah li::before {\n  content: ___(langkah);\n}`, `.langkah {\n  counter-reset: langkah;\n  list-style: none;\n}\n\n.langkah li {\n  counter-increment: langkah;\n}\n\n.langkah li::before {\n  content: counter(langkah);\n}`, [2, 7, 11], [rule(".langkah", "counter-reset: langkah", "Reset di wadah"), rule(".langkah li", "counter-increment: langkah", "Naik di setiap anak"), rule(".langkah li::before", "content: counter(langkah)", "Nomor ditulis ke ::before")], ["Reset dipasang di wadah, bukan di li.", "Naikkan dengan counter-increment, tampilkan dengan counter()."]),
      ex("css-counter-gaya", "fix_bug", "Gaya bintang tidak muncul", "Daftar tidak memakai gaya bintang. Perbaiki baris list-style-type-nya.", `<ol class="cara"><li>Satu</li><li>Dua</li><li>Tiga</li></ol>`,
        `@counter-style bintang {\n  system: fixed;\n  symbols: \\2605 \\2606;\n}\n\nol.cara {\n  list-style-type: decimal;\n}`, `@counter-style bintang {\n  system: fixed;\n  symbols: \\2605 \\2606;\n}\n\nol.cara {\n  list-style-type: bintang;\n}`, [7], [rule("ol.cara", "list-style-type: bintang", "Memakai gaya buatan"), rule("@counter-style bintang", "system: fixed", "Aturan gaya tetap ada")], ["Nama gaya di list-style-type harus sama dengan nama di @counter-style."]),
    ],
  },
  {
    id: "css-kolom", title: "Kolom koran", summary: "column-count, column-gap, column-rule, dan column-span untuk teks mengalir", minutes: 7, level: "intermediate",
    sources: ["columns"],
    blocks: [
      h("Teks mengalir ke kolom"),
      demo(`
.koran { columns: 2; column-gap: 32px; text-align: justify; }
.koran h3 { column-span: all; }`, `<div class="koran"><h3>Judul membentang</h3><p>Paragraf pertama mengalir dari kolom kiri ke kolom kanan secara otomatis.</p><p>Paragraf kedua menyusul di kolom kanan.</p><p>Paragraf ketiga turun ke kiri lagi.</p></div>`),
      parts(
        ["columns: 2", "Cara cepat menulis column-count dan column-width sekaligus. `columns: 180px` berarti kolom selebar itu sebanyak muat."],
        ["column-gap", "Jarak antar kolom."],
        ["column-span: all", "Dipakai di judul agar membentang selebar halaman, bukan satu kolom."],
      ),
      h("Garis pemisah dan penyeimbang"),
      code(`
.artikel {
  column-width: 260px;
  column-gap: 24px;
  column-rule: 1px solid #ddd;
  column-fill: balance;
}`),
      parts(
        ["column-rule", "Garis di tengah antar kolom. Lebar, gaya, dan warna seperti border."],
        ["column-fill: balance", "Tinggi kolom diseimbangkan (default). `height` membuat kolom pertama penuh lebih dulu."],
      ),
      note("Kolom bekerja paling baik untuk teks mengalir. Untuk tata letak halaman penuh, Grid dan Flexbox di bab Tata letak lebih mudah dikendalikan."),
    ],
    troubles: [
      trouble("Judul hanya selebar satu kolom", "column-span hanya bekerja di kontainer multi-kolom, pada anak langsung wadahnya.", "Tulis judul di dalam wadah kolom yang sama dan beri column-span: all.", "Judul harus anak langsung dari wadah kolom."),
      trouble("Kolom tidak muncul di layar sempit", "columns: 2 memaksa dua kolom walau sempit.", "Pakai columns: 180px atau column-width agar jumlah kolom menyesuaikan lebar.", "column-width lebih responsif daripada column-count tetap."),
    ],
    exercises: [
      ex("css-kolom-dua", "fill_blank", "Artikel dua kolom", "Lengkapi supaya artikel tampil dua kolom dengan jarak 28px.", `<div class="artikel"><p>Satu</p><p>Dua</p></div>`,
        `.artikel {\n  ___: 2;\n  column-___: 28px;\n}`, `.artikel {\n  columns: 2;\n  column-gap: 28px;\n}`, [2, 3], [rule(".artikel", "columns: 2", "Dua kolom"), rule(".artikel", "column-gap: 28px", "Jarak 28px")], ["columns untuk jumlahnya, column-gap untuk jaraknya."]),
      ex("css-kolom-judul", "fix_bug", "Judul tidak membentang", "Judul masih terjebak di satu kolom. Perbaiki aturannya.", `<div class="artikel"><h3>Judul</h3><p>Isi artikel.</p></div>`,
        `.artikel { columns: 3; }\n.artikel h3 {\n  column-width: all;\n}`, `.artikel { columns: 3; }\n.artikel h3 {\n  column-span: all;\n}`, [3], [rule(".artikel h3", "column-span: all", "Judul membentang")], ["Yang membentang judul adalah column-span, bukan column-width."]),
    ],
  },
  {
    id: "css-logical", title: "Mode tulis dan logical properties", summary: "writing-mode, margin-inline, inset-inline-start, dan text-align: start", minutes: 9, level: "intermediate",
    sources: ["writingMode", "logical"],
    blocks: [
      h("Arah yang mengikuti tulisan"),
      p("`writing-mode` menentukan arah teks mengalir. Default-nya `horizontal-tb`: mendatar kiri ke kanan, baris turun ke bawah. `vertical-rl` membuat teks tegak dari kanan ke kiri, seperti tulisan Jepang tradisional."),
      demo(`
.tegak { writing-mode: vertical-rl; letter-spacing: .2em; margin-inline: auto; }
.normal { margin-inline-start: 12px; padding-inline: 16px; }`, `<p class="tegak">Tulisan tegak</p><p class="normal">Paragraf ini memakai margin-inline-start dan padding-inline.</p>`),
      parts(
        ["margin-inline", "Kedua sisi inline sekaligus: berarti margin-inline-start dan margin-inline-end."],
        ["padding-block", "Kedua sisi block: berarti padding-block-start dan padding-block-end."],
        ["inset-inline-start", "Posisi dari sisi awal. Untuk posisi absolut atau sticky."],
        ["text-align: start", "Rata mengikuti sisi awal, bukan left atau right yang kaku."],
      ),
      h("Dua bahasa, satu CSS"),
      code(`
.kartu {
  margin-inline: auto;
  padding-inline: 16px;
  padding-block: 12px;
  border-inline-start: 4px solid teal;
}`),
      p("Pasangan logical properties: inline-start/inline-end (kiri/kanan dalam mode mendatar) dan block-start/block-end (atas/bawah). Di mode tegak, keduanya bertukar peran secara otomatis."),
      parts(
        ["margin-left", "Selalu fisik: kiri layar."],
        ["margin-inline-start", "Sisi awal tulisan: kiri untuk LTR, kanan untuk RTL, atas untuk mode tegak."],
        ["inline-size dan block-size", "Pasangan logical dari width dan height."],
        ["inset-inline: 0", "Kiri dan kanan menempel penuh mengikuti arah."],
      ),
      note("Properti fisik (left, margin-right) tetap sah. Logical properties membuat satu CSS bekerja untuk bahasa kiri-ke-kanan dan kanan-ke-kiri."),
    ],
    troubles: [
      trouble("margin-inline tidak bergerak vertikal", "Inline adalah sumbu tulisan, bukan atas-bawah layar.", "Untuk atas-bawah pakai margin-block.", "Inline mengikuti arah teks; block mengikuti arah antarbaris."),
      trouble("Panel RTL masih miring ke kiri", "Left dan right tidak berubah mengikuti dir.", "Ganti left/right/margin-left dengan inset-inline-start dan margin-inline-start.", "Pakai pasangan start/end, bukan left/right."),
    ],
    exercises: [
      ex("css-logical-margin", "fill_blank", "Margin dua sisi", "Lengkapi supaya kartu punya margin mendatar otomatis dan padding atas-bawah 10px.", `<div class="kartu"><p>Isi</p></div>`,
        `.kartu {\n  margin-___: auto;\n  padding-___: 10px;\n}`, `.kartu {\n  margin-inline: auto;\n  padding-block: 10px;\n}`, [2, 3], [rule(".kartu", "margin-inline: auto", "Margin mendatar"), rule(".kartu", "padding-block: 10px", "Padding tegak")], ["Mendatar adalah inline, tegak adalah block."]),
      ex("css-logical-posisi", "fix_bug", "Posisi mengikuti arah", "Badge tidak mengikuti arah bahasa. Ganti left dengan properti logical-nya.", `<div class="bingkai"><span class="lencana">Baru</span></div>`,
        `.bingkai { position: relative; }\n.lencana {\n  position: absolute;\n  left: 8px;\n  inset-block-start: 8px;\n}`, `.bingkai { position: relative; }\n.lencana {\n  position: absolute;\n  inset-inline-start: 8px;\n  inset-block-start: 8px;\n}`, [4], [rule(".lencana", "inset-inline-start: 8px", "Sisi awal"), rule(".lencana", "inset-block-start: 8px", "Atas mengikuti block")], ["Sisi awal mendatar adalah inset-inline-start."]),
    ],
  },
  {
    id: "css-page", title: "Halaman cetak dengan @page", summary: "@page, size, margin halaman, dan nomor halaman di margin box", minutes: 8, level: "intermediate",
    sources: ["pageRule"],
    blocks: [
      h("Aturan kertas"),
      p("@media print di bab Responsif memilih aturan khusus untuk cetak. `@page` melengkapinya: ukuran kertas, margin halaman, dan kotak teks di tepi halaman."),
      code(`
@media print {
  .menu { display: none; }
}

@page {
  size: A4 portrait;
  margin: 2cm;
}

@page :first {
  margin-top: 3cm;
}`),
      parts(
        ["size: A4", "Ukuran kertas. Boleh juga `size: A5 landscape` atau ukuran bebas `size: 210mm 297mm`."],
        ["margin", "Jarak tepi halaman. Satuan cm dan mm paling umum untuk cetak."],
        ["@page :first", "Halaman pertama saja. Ada juga :last dan :nth(2)."],
      ),
      h("Teks di setiap halaman"),
      p("Margin box menaruh teks atau nomor halaman di area margin, misalnya judul dokumen di atas dan nomor halaman di bawah."),
      code(`
@page {
  margin: 2cm;
  @top-center {
    content: "Laporan Bulanan";
    font-size: 9pt;
  }
  @bottom-right {
    content: counter(page) " / " counter(pages);
    font-size: 9pt;
  }
}`),
      parts(
        ["@top-center", "Kotak di tengah atas margin. Ada juga @top-left, @bottom-center, dan kotak tepi lainnya."],
        ["counter(page)", "Nomor halaman saat ini, tersedia khusus di konteks cetak."],
        ["counter(pages)", "Jumlah total halaman."],
      ),
      note("@page hanya bekerja saat mencetak atau menyimpan sebagai PDF. Di layar normal tidak terlihat, jadi aman ditambahkan. Browser yang belum mendukung mengabaikannya dengan sopan."),
    ],
    troubles: [
      trouble("@page tidak mengubah tampilan layar", "@page hanya berlaku untuk cetak dan Pratinjau Cetak.", "Buka Pratinjau Cetak di browser untuk melihat hasilnya.", "@page bukan pengganti @media; keduanya saling melengkapi."),
      trouble("Nomor halaman tidak muncul", "counter(page) hanya tersedia di margin box.", "Taruh content di dalam @top-center atau @bottom-right di dalam @page.", "Nomor berjalan di margin box, bukan di elemen halaman."),
    ],
    exercises: [
      ex("css-page-ukuran", "fill_blank", "@page kertas A4", "Lengkapi @page supaya kertasnya A4 dan bermargin 2cm.", `<div class="nota"><p>Total</p></div>`,
        `@page {\n  ___: A4;\n  ___: 2cm;\n}`, `@page {\n  size: A4;\n  margin: 2cm;\n}`, [2, 3], [rule("@page", "size: A4", "Ukuran A4"), rule("@page", "margin: 2cm", "Margin 2cm")], ["Ukuran kertas adalah size, jarak tepi adalah margin."]),
      ex("css-page-nomor", "fix_bug", "Nomor halaman hilang", "Hanya total halaman yang tampil. Perbaiki content di @bottom-right.", `<div class="nota"><p>Isi nota</p></div>`,
        `@page {\n  margin: 2cm;\n  @bottom-right {\n    content: counter(pages);\n  }\n}`, `@page {\n  margin: 2cm;\n  @bottom-right {\n    content: counter(page) " / " counter(pages);\n  }\n}`, [4], [rule("@bottom-right", 'content: counter(page) " / " counter(pages)', "Nomor saat ini dari total")], ["Total halaman adalah counter(pages); halaman ini adalah counter(page)."]),
    ],
  },
  {
    id: "css-border-image", title: "Border bergambar", summary: "border-image untuk bingkai dari gambar atau gradasi", minutes: 8, level: "intermediate",
    sources: ["borderImage"],
    blocks: [
      h("Bingkai dari gambar"),
      p("`border-image` mengganti garis border biasa dengan gambar yang dipotong sembilan bagian: empat sudut, empat sisi, dan tengahnya dibuang."),
      demo(`
.bingkai {
  width: 220px; padding: 18px; text-align: center; font-weight: bold;
  border: 14px solid transparent;
  border-image: linear-gradient(45deg, teal, tomato) 1;
}`, `<div class="bingkai">Kartumu di sini</div>`),
      parts(
        ["border: 14px solid transparent", "Tebal border menentukan tebal bingkai. Warnanya transparan karena digantikan gambar."],
        ["border-image: … 1", "Angka 1 artinya gambar dipotong 1 unit dari tiap sisi. Thin slice membuat hasil seperti garis sederhana."],
        ["linear-gradient", "Sumbernya boleh gradasi, bukan hanya file gambar."],
      ),
      h("Bingkai gambar asli"),
      code(`
.bingkai {
  border: 24px solid transparent;
  border-image-source: url(bingkai.png);
  border-image-slice: 60;
  border-image-width: 24px;
  border-image-repeat: round;
}`),
      parts(
        ["border-image-slice: 60", "Seberapa dalam gambar dipotong dari tiap sisi, dalam piksel gambar atau persen."],
        ["border-image-width", "Tebal hasil akhir di layar, boleh berbeda dari border."],
        ["border-image-repeat: round", "Cara sisi mengisi ruang: stretch (melar), repeat (berulang), round (berulang pas), space (dengan jarak)."],
      ),
      compare(
        `.bingkai { border: 4px solid teal; }`,
        `.bingkai {\n  border: 4px solid transparent;\n  border-image: url(bingkai.png) 30 repeat;\n}`,
        "Border biasa selalu garis lurus satu warna. Border bergambar memakai gambar yang dipotong sembilan.",
      ),
    ],
    troubles: [
      trouble("Border bergambar tidak muncul sama sekali", "border-image mengabaikan border-style, tetapi tebal border tetap wajar.", "Pasang border dengan tebal yang terlihat, misalnya border: 12px solid transparent.", "Sumbernya diganti gambar, tebalnya tetap dari border."),
      trouble("Hasilnya gepeng dan aneh", "Nilai slice terlalu kecil atau terlalu besar untuk gambarnya.", "Sesuaikan border-image-slice dengan lebar ornamen di gambar sumber.", "Slice adalah kedalaman potongan dari tepi gambar."),
    ],
    exercises: [
      ex("css-border-gambar", "fill_blank", "Bingkai PNG", "Lengkapi border-image supaya bingkai memakai bingkai.png yang dipotong 30 dan diulang.", `<div class="bingkai">Isi kartu</div>`,
        `.bingkai {\n  border: 12px solid transparent;\n  border-image: ___(bingkai.png) ___ repeat;\n}`, `.bingkai {\n  border: 12px solid transparent;\n  border-image: url(bingkai.png) 30 repeat;\n}`, [3], [rule(".bingkai", "border-image: url(bingkai.png) 30 repeat", "Sumber, potongan, ulangan")], ["Sumbernya url(...), lalu slice 30, lalu repeat."]),
      ex("css-border-ulang", "fix_bug", "Kata ulangan salah tulis", "Sisi bingkai hilang karena kata kuncinya salah. Perbaiki.", `<div class="bingkai">Isi kartu</div>`,
        `.bingkai {\n  border: 12px solid transparent;\n  border-image: url(bingkai.png) 30 repeet;\n}`, `.bingkai {\n  border: 12px solid transparent;\n  border-image: url(bingkai.png) 30 repeat;\n}`, [3], [rule(".bingkai", "border-image: url(bingkai.png) 30 repeat", "repeat yang benar")], ["Kata kuncinya repeat, bukan repeet."]),
    ],
  },
  {
    id: "css-teks-gradien", title: "Teks bergradien", summary: "background-clip: text untuk teks yang dipotong dari gradasi", minutes: 6, level: "beginner",
    sources: ["backgroundClip"],
    blocks: [
      h("Huruf sebagai masker"),
      p("Gradasi biasanya menjadi latar kotak. Dengan `background-clip: text`, latar hanya terlihat di dalam hurufnya, sehingga teksnya berwarna gradasi."),
      demo(`
.gradasi {
  font-size: 40px; font-weight: bold; margin: 0;
  background: linear-gradient(90deg, teal, tomato);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}`, `<p class="gradasi">Halo, dunia!</p>`),
      parts(
        ["background: linear-gradient(…)", "Gradasi seperti biasa, hanya sumber warnanya."],
        ["background-clip: text", "Latar dipotong mengikuti bentuk huruf. Garis -webkit- di atasnya untuk Safari."],
        ["color: transparent", "Warna huruf dibuat transparan, kalau tidak gradasi tertutup tinta huruf."],
      ),
      compare(
        `.judul {\n  background: linear-gradient(90deg, teal, tomato);\n  color: white;\n}`,
        `.judul {\n  background: linear-gradient(90deg, teal, tomato);\n  -webkit-background-clip: text;\n  background-clip: text;\n  color: transparent;\n}`,
        "Tanpa background-clip, gradasi mengisi seluruh kotak. Dengan clip: text, gradasi hanya di dalam huruf.",
      ),
      note("Bila browser tidak mendukung background-clip: text, teksnya transparan dan tidak terbaca. Tambahkan warna cadangan dengan menaruh `color: teal;` sebelum aturan clip, atau bungkus trio ini dalam `@supports`."),
    ],
    troubles: [
      trouble("Teksnya tidak terlihat sama sekali", "color: transparent aktif tetapi background-clip: text tidak didukung browser itu.", "Pakai juga -webkit-background-clip: text, dan pertimbangkan @supports.", "Tiga properti harus lengkap: background, clip, dan color transparan."),
      trouble("Gradasi mengisi kotak, bukan huruf", "background-clip masih border-box (default).", "Tambahkan background-clip: text pada elemen yang sama dengan teks.", "Clip menentukan area latar, teks berarti area huruf."),
    ],
    exercises: [
      ex("css-gradien-clip", "fill_blank", "Huruf bergradien", "Lengkapi supaya judul berwarna gradasi hanya di dalam hurufnya.", `<h1 class="gradasi">Promo Hari Ini</h1>`,
        `.gradasi {\n  background: linear-gradient(90deg, teal, tomato);\n  background-___: text;\n  color: ___;\n}`, `.gradasi {\n  background: linear-gradient(90deg, teal, tomato);\n  background-clip: text;\n  color: transparent;\n}`, [3, 4], [rule(".gradasi", "background-clip: text", "Latar dipotong huruf"), rule(".gradasi", "color: transparent", "Tinta huruf transparan")], ["Clip-nya text, warnanya transparent."]),
      ex("css-gradien-warna", "fix_bug", "Gradasi tertutup teks", "Gradasi tidak terlihat karena warna huruf menutupnya. Perbaiki color-nya.", `<h1 class="gradasi">Promo Hari Ini</h1>`,
        `.gradasi {\n  background: linear-gradient(90deg, teal, tomato);\n  background-clip: text;\n  color: teal;\n}`, `.gradasi {\n  background: linear-gradient(90deg, teal, tomato);\n  background-clip: text;\n  color: transparent;\n}`, [4], [rule(".gradasi", "color: transparent", "Huruf transparan"), rule(".gradasi", "background-clip: text", "Potongan huruf tetap ada")], ["Warna huruf harus transparent agar gradasi terlihat."]),
    ],
  },
  {
    id: "css-image-set", title: "Gambar sesuai layar", summary: "image-set() memilih gambar 1x, 2x, atau format webp untuk perangkatnya", minutes: 7, level: "intermediate",
    sources: ["imageSet"],
    blocks: [
      h("Satu properti, banyak kandidat"),
      p("Layar retina butuh gambar dua kali lebih tajam. `image-set()` menulis daftar kandidat beserta kerapatannya, lalu browser memilih yang cocok dengan perangkat."),
      code(`
.logo {
  background-image: url(logo.png);
  background-image: image-set(
    url(logo.png) 1x,
    url(logo@2x.png) 2x
  );
}`),
      parts(
        ["Baris pertama url(logo.png)", "Cadangan untuk browser lama yang tidak mengenal image-set()."],
        ["1x dan 2x", "Kerapatan piksel layar. Angka 2x untuk layar retina atau ponsel beresolusi tinggi."],
        ["image-set(…)", "Browser memilih kandidat yang paling cocok, bukan yang pertama muncul."],
      ),
      h("Memilih format modern"),
      code(`
.pahlawan {
  background-image: image-set(
    url(pahlawan.webp) type("image/webp"),
    url(pahlawan.jpg) type("image/jpeg")
  );
}`),
      parts(
        ["type(\"image/webp\")", "Petunjuk format. Kandidat yang formatnya tidak didukung browser dilewati."],
        ["Urutan kandidat", "Daftar boleh dalam urutan apa pun; browser menilai dukungan dan kerapatan."],
      ),
      note("image-set() bekerja pada background-image. Untuk elemen <img>, padanannya adalah atribut srcset dan sizes yang sudah kamu kenal dari HTML."),
    ],
    troubles: [
      trouble("Gambar buram di ponsel baru", "Hanya kandidat 1x yang ditulis.", "Tambahkan kandidat 2x dengan file resusi dua kali lipat.", "Angka x adalah kelipatan kerapatan layar pengguna."),
      trouble("Browser lama tidak menampilkan gambar", "image-set() tidak dikenal browser itu.", "Tulis background-image: url(...) biasa sebelum baris image-set().", "Baris biasa adalah cadangan; baris image-set menimpanya bila didukung."),
    ],
    exercises: [
      ex("css-imageset-dasar", "fill_blank", "Daftar kandidat", "Lengkapi supaya logo punya kandidat 1x dan 2x.", `<div class="logo"></div>`,
        `.logo {\n  background-image: url(logo.png);\n  background-image: ___(url(logo.png) 1x, url(logo@2x.png) 2x);\n}`, `.logo {\n  background-image: url(logo.png);\n  background-image: image-set(url(logo.png) 1x, url(logo@2x.png) 2x);\n}`, [3], [has("image-set(url(logo.png) 1x, url(logo@2x.png) 2x)", "Daftar kandidat lengkap")], ["Fungsinya image-set, bukan imageset."]),
      ex("css-imageset-koma", "fix_bug", "Koma yang hilang", "Daftar kandidat rusak karena pemisahnya hilang. Perbaiki.", `<div class="logo"></div>`,
        `.logo {\n  background-image: image-set(url(logo.png) 1x url(logo@2x.png) 2x);\n}`, `.logo {\n  background-image: image-set(url(logo.png) 1x, url(logo@2x.png) 2x);\n}`, [2], [has("1x, url(logo@2x.png) 2x", "Kandidat dipisah koma")], ["Setiap kandidat dipisah koma."]),
    ],
  },
  {
    id: "css-linear", title: "Laju animasi linear()", summary: "linear() membuat easing bebas dengan titik-titik perantara", minutes: 8, level: "intermediate",
    sources: ["linearF"],
    blocks: [
      h("Easing dari titik-titik"),
      p("Bab Gerakan sudah memperkenalkan `steps()` dan `cubic-bezier()`. `linear()` adalah cara ketiga: kamu menulis langsung nilai di setiap persen perjalanan, sehingga gerak yang aneh seperti memantul bisa digambar bebas."),
      demo(`
@keyframes loncat { from { translate: 0 0; } }
.kotak { width: 44px; height: 44px; background: teal; animation: loncat .8s linear(0, 1.25 55%, 0.8 75%, 1 100%); }
@keyframes geser { from { translate: 0 0; } }
.kotak-dua { width: 44px; height: 44px; background: tomato; animation: geser .8s ease-out; }`, `<div class="kotak"></div><div class="kotak-dua"></div>`),
      parts(
        ["linear(0, 1.25 55%, 0.8 75%, 1 100%)", "Pada 55% perjalanan nilainya 1.25, melebihi tujuan lalu kembali. Itulah pantulan."],
        ["Tanpa persen", "Titik-titik dibagi rata. Angka pertama harus 0 dan terakhir 1 untuk hasil penuh."],
        ["Bisa lebih dari 1", "Nilai di atas 1 membuat animasi melewati tujuan akhir, misalnya translate yang memantul."],
      ),
      h("Pantulan dan berhenti mendadak"),
      code(`
@keyframes masuk { from { scale: .6; opacity: 0; } }
.kartu {
  animation: masuk .5s linear(0, 1.1 60%, .95 80%, 1) both;
}
.ketik { animation: ketik 1.2s linear(0 0%, 0 12.5%, 1 12.5%, 1 25%, 0 25%, 0 37.5%, 1 37.5%, 1 100%); }`),
      parts(
        ["linear(0, 1.1 60%, .95 80%, 1)", "Melewat sebentar di 60%, lalu kembali hampir tepat. Seperti kartu yang masuk dengan lenting kecil."],
        ["Nilai sama bersebelahan", "0%, 0% lalu 1 di persen yang sama membuat lompatan mendadak, mirip steps()."],
      ),
      note("linear() tersedia di semua browser utama sejak 2023 dan menjadi Baseline. Untuk gerak halus biasa, cubic-bezier() tetap lebih ringkas; linear() menang saat bentuk geraknya tidak bisa digambar satu kurva."),
    ],
    troubles: [
      trouble("Animasi meloncat ke tujuan lalu berhenti", "Nilai pertama bukan 0 atau terakhir bukan 1.", "Mulai linear() dari 0 dan akhiri dengan 1.", "Titik awal 0 dan titik akhir 1 menjaga perjalanan penuh."),
      trouble("Tidak ada pantulan sama sekali", "Semua nilai di antara 0 dan 1.", "Tulis nilai di atas 1 pada titik tertentu, misalnya 1.2 di 60%.", "Daya pantul datang dari nilai yang melewati 1."),
    ],
    exercises: [
      ex("css-linear-pantul", "fill_blank", "Pantulan kecil", "Lengkapi fungsi linear() supaya animasi memantul sedikit di 70%.", `<div class="kucing"></div>`,
        `@keyframes loncat { from { translate: 0 0; } }\n.kucing {\n  animation: loncat .6s ___(0, 1.3 70%, 1) both;\n}`, `@keyframes loncat { from { translate: 0 0; } }\n.kucing {\n  animation: loncat .6s linear(0, 1.3 70%, 1) both;\n}`, [3], [rule(".kucing", "animation: loncat .6s linear(0, 1.3 70%, 1) both", "linear() dengan pantulan")], ["Fungsi easing barunya bernama linear."]),
      ex("css-linear-titik", "fix_bug", "Titik awal yang hilang", "Animasi langsung meloncat karena tidak dimulai dari 0. Perbaiki.", `<div class="kucing"></div>`,
        `@keyframes loncat { from { translate: 0 0; } }\n.kucing {\n  animation: loncat .6s linear(1.3 70%, 1) both;\n}`, `@keyframes loncat { from { translate: 0 0; } }\n.kucing {\n  animation: loncat .6s linear(0, 1.3 70%, 1) both;\n}`, [3], [rule(".kucing", "animation: loncat .6s linear(0, 1.3 70%, 1) both", "Dimulai dari 0")], ["Tambahkan titik awal 0 sebelum 1.3."]),
    ],
  },
  {
    id: "css-offset-path", title: "Bergerak di jalur", summary: "offset-path membuat elemen berjalan mengikuti garis atau kurva", minutes: 8, level: "intermediate",
    sources: ["offsetPath"],
    blocks: [
      h("Bukan garis lurus"),
      p("Animasi biasa hanya bisa bergerak lurus atau memutar. `offset-path` menempelkan elemen pada sebuah jalur, lalu `offset-distance` mengatur seberapa jauh ia berjalan di jalur itu."),
      demo(`
.lintasan { position: relative; height: 140px; background: #f4fbfb; border-radius: 12px; }
.bintang {
  position: absolute; width: 26px; height: 26px; border-radius: 50%; background: tomato;
  offset-path: path('M 20 120 C 90 20, 190 20, 260 120');
  animation: jalan 3s linear infinite alternate;
}
@keyframes jalan { from { offset-distance: 0%; } to { offset-distance: 100%; } }`, `<div class="lintasan"><div class="bintang"></div></div>`),
      parts(
        ["offset-path: path('M 20 120 C …')", "Jalur SVG dalam CSS. M adalah titik awal, C kurva Bézier. Boleh juga circle(), rect(), atau url(#jalur)."],
        ["offset-distance: 0% sampai 100%", "Posisi sepanjang jalur. Inilah yang dianimasikan."],
        ["offset-rotate: auto", "Elemen ikut miring mengikuti arah jalur (default auto). Tulis 0deg untuk tetap tegak."],
      ),
      code(`
.kereta {
  offset-path: circle(120px at 50% 50%);
  offset-distance: 25%;
  offset-rotate: auto 90deg;
}`),
      parts(
        ["circle(120px at 50% 50%)", "Jalur boleh bentuk geometri, tidak hanya path SVG."],
        ["offset-rotate: auto 90deg", "Arah jalur ditambah 90 derajat."],
      ),
      note("offset-path adalah nama baru dari motion-path lama. Di semua browser utama sejak 2023, tetapi dukungan path('…') paling lengkap di Chromium; Firefox dan Safari mendukung bentuk geometri lebih dulu. Sediakan jalan lurus biasa sebagai cadangan dengan animasi di @supports bila perlu."),
    ],
    troubles: [
      trouble("Elemen diam di ujung jalur", "offset-distance tidak berubah atau animasinya tidak menjangkau 100%.", "Animasikan offset-distance dari 0% ke 100% di @keyframes.", "Yang bergerak adalah offset-distance, bukan translate."),
      trouble("Elemen berputar aneh di jalur", "offset-rotate default auto mengikuti arah jalur.", "Tulis offset-rotate: 0deg agar tetap tegak.", "auto berarti searah jalur; 0deg berarti diam."),
    ],
    exercises: [
      ex("css-offset-jalur", "fill_blank", "Tempel ke jalur", "Lengkapi supaya bintang menempel pada jalur melengkung.", `<div class="lintasan"><div class="bintang"></div></div>`,
        `.bintang {\n  ___-path: path('M 10 100 C 90 10, 190 10, 270 100');\n  offset-distance: 40%;\n}`, `.bintang {\n  offset-path: path('M 10 100 C 90 10, 190 10, 270 100');\n  offset-distance: 40%;\n}`, [2], [rule(".bintang", "offset-path: path('M 10 100 C 90 10, 190 10, 270 100')", "Jalur lengkung"), rule(".bintang", "offset-distance: 40%", "Berada di 40% jalur")], ["Propertinya offset-path, bukan jalur-path."]),
      ex("css-offset-persen", "fix_bug", "Persen yang hilang", "Bintang tidak berpindah karena jaraknya tidak memakai persen. Perbaiki.", `<div class="lintasan"><div class="bintang"></div></div>`,
        `.bintang {\n  offset-path: path('M 10 100 C 90 10, 190 10, 270 100');\n  offset-distance: 100;\n}`, `.bintang {\n  offset-path: path('M 10 100 C 90 10, 190 10, 270 100');\n  offset-distance: 100%;\n}`, [3], [rule(".bintang", "offset-distance: 100%", "Ujung jalur 100%")], ["offset-distance memakai persen jalur, bukan angka polos."]),
    ],
  },
  {
    id: "css-view-timeline", title: "Timeline bernama", summary: "view-timeline memberi nama pada perjalanan elemen, bisa dipakai banyak animasi", minutes: 8, level: "intermediate",
    sources: ["viewTimeline"],
    blocks: [
      h("Satu perjalanan, banyak pengikut"),
      p("Di bab Gerakan, `animation-timeline: view()` mengikuti satu elemen. `view-timeline` memberi nama pada perjalanan itu, sehingga animasi elemen lain bisa mengikuti momen yang sama."),
      code(`
.panggung { height: 60vh; overflow-y: auto; }
.tanda {
  view-timeline: --masuk block;
}

.muncul {
  animation: naik linear both;
  animation-timeline: --masuk;
  animation-range: entry 0% cover 40%;
}`),
      parts(
        ["view-timeline: --masuk block", "Perjalanan wadah .tanda diberi nama --masuk. block berarti sumbu vertikal guliran."],
        ["animation-timeline: --masuk", "Animasi .muncul mengikuti timeline bernama itu, bukan elemennya sendiri."],
        ["animation-range", "Bagian perjalanan yang dipakai animasi. Tanpa ini, animasi mengikuti seluruh perjalanan."],
      ),
      h("Masuk dan keluar"),
      code(`
@keyframes pudar {
  from { opacity: 0; }
  to { opacity: 1; }
}
.keluar {
  animation: pudar linear both;
  animation-timeline: --masuk;
  animation-range: exit 100% exit 0%;
}`),
      parts(
        ["entry", "Saat elemen masuk ke permukaan guliran."],
        ["cover", "Seluruh perjalanan melewati permukaan."],
        ["exit", "Saat elemen keluar meninggalkan permukaan."],
      ),
      note("Timeline bernama membutuhkan nama yang diawali dua tanda hubung, sama seperti custom property. Bungkus dengan @supports (animation-timeline: view()) seperti di bab Gerakan, dan hormati prefers-reduced-motion."),
    ],
    troubles: [
      trouble("Animasi bernama tidak bergerak", "Nama di animation-timeline tidak sama dengan nama di view-timeline, atau ditulis sebelum animation.", "Samakan namanya, dan tulis animation-timeline setelah animation.", "Urutan dan nama harus tepat keduanya."),
      trouble("Animasi berjalan sebelum elemen terlihat", "animation-range belum dibatasi.", "Batasi dengan entry, cover, atau exit sesuai momen yang diinginkan.", "Range menentukan bagian perjalanan yang dipakai."),
    ],
    exercises: [
      ex("css-view-nama", "fill_blank", "Beri nama timeline", "Lengkapi supaya perjalanan tanda bernama --masuk pada sumbu block.", `<div class="panggung"><div class="tanda"></div></div>`,
        `.tanda {\n  view-timeline: --masuk ___;\n}`, `.tanda {\n  view-timeline: --masuk block;\n}`, [2], [rule(".tanda", "view-timeline: --masuk block", "Timeline bernama vertikal")], ["Sumbu guliran vertikal adalah block."]),
      ex("css-view-pakai", "fix_bug", "Animasi salah timeline", "Animasi harus mengikuti --masuk, bukan elemennya sendiri. Perbaiki.", `<div class="panggung"><article class="muncul">Halo</article></div>`,
        `.muncul {\n  animation: naik linear both;\n  animation-timeline: view();\n}`, `.muncul {\n  animation: naik linear both;\n  animation-timeline: --masuk;\n}`, [3], [rule(".muncul", "animation-timeline: --masuk", "Mengikuti timeline bernama")], ["view() mengikuti dirinya; --masuk mengikuti elemen tanda."]),
    ],
  },
  {
    id: "css-scroll-padding", title: "Jarak aman untuk tautan jangkar", summary: "scroll-padding di wadah dan scroll-margin di target, pasangan untuk header tetap", minutes: 7, level: "intermediate",
    sources: ["scrollPad"],
    blocks: [
      h("Header tetap menutupi judul"),
      p("Saat tautan `#bagian` diklik, browser menggulir sampai target menempel ke atas, pas di bawah header tetap. `scroll-padding-top` pada wadah gulir memberi ruang di tepi permukaan, sehingga target berhenti di bawah header."),
      demo(`
.daftar { height: 170px; overflow-y: auto; scroll-padding-top: 44px; border: 1px solid #ccc; border-radius: 10px; padding: 0 12px; }
.atas { position: sticky; top: 0; background: teal; color: white; padding: 8px 12px; margin: 0 -12px; font-weight: bold; }
.daftar h3 { scroll-margin-top: 52px; }`, `<div class="daftar"><p class="atas">Menu tetap</p><h3 id="satu">Bagian satu</h3><p>Klik tautan di luar demo tidak tersedia; intinya judul berhenti di bawah menu. Teks panjang<br><br>agar bisa digulir.</p><h3 id="dua">Bagian dua</h3><p>Isi bagian dua, juga berhenti di bawah menu yang sama.</p></div>`),
      parts(
        ["scroll-padding-top: 44px", "Dipasang di wadah gulir. Semua target berhenti 44px dari tepi atas permukaan."],
        ["scroll-margin-top: 52px", "Dipasang di target itu sendiri. Berguna untuk satu bagian khusus."],
        ["Keduanya boleh bersamaan", "Margin dan padding dijumlahkan, jadi biasanya pilih salah satu."],
      ),
      compare(
        `.bagian { scroll-margin-top: 70px; }`,
        `.daftar { scroll-padding-top: 70px; }`,
        "scroll-margin menempel pada target, scroll-padding pada wadah. Untuk header tetap yang menaungi banyak bagian, padding di wadah lebih ringkas.",
      ),
      note("scroll-padding juga memengaruhi snap: elemen yang snap berhenti di tepi permukaan tetap menghormati padding ini. Cocok untuk header tetap di halaman penuh: tulis di html."),
    ],
    troubles: [
      trouble("Judul masih tertutup header", "scroll-padding ditulis di target, bukan di wadah gulir.", "Pindahkan ke wadah: .daftar { scroll-padding-top: 44px; } untuk halaman penuh tulis di html.", "Padding adalah milik wadah gulir."),
      trouble("Loncat terlalu jauh ke bawah", "scroll-margin dan scroll-padding sama-sama besar lalu dijumlahkan.", "Pakai salah satu saja, atau kecilkan keduanya.", "Keduanya dijumlahkan oleh browser."),
    ],
    exercises: [
      ex("css-scrollpad-isi", "fill_blank", "Padding wadah", "Lengkapi supaya wadah memberi ruang 70px di atas permukaan gulirnya.", `<div class="daftar"><h3>Bagian</h3></div>`,
        `.daftar {\n  overflow-y: auto;\n  scroll-___-top: 70px;\n}`, `.daftar {\n  overflow-y: auto;\n  scroll-padding-top: 70px;\n}`, [3], [rule(".daftar", "scroll-padding-top: 70px", "Ruang di wadah gulir")], ["Di wadah namanya padding, bukan margin."]),
      ex("css-scrollpad-pindah", "fix_bug", "Di tempat yang salah", "Padding tidak berpengaruh karena dipasang di target. Pindahkan ke wadah .daftar.", `<div class="daftar"><section class="bagian">Isi</section></div>`,
        `.bagian {\n  scroll-padding-top: 70px;\n}`, `.daftar {\n  scroll-padding-top: 70px;\n}`, [1], [rule(".daftar", "scroll-padding-top: 70px", "Di wadah .daftar")], ["scroll-padding-top ditulis pada wadah gulirnya."]),
    ],
  },
  {
    id: "css-input-rapi", title: "Sentuhan, kursor, dan pegangan ubah ukuran", summary: "touch-action, caret-color, dan resize untuk interaksi yang rapi", minutes: 7, level: "beginner",
    sources: ["touchAction", "caret", "resize"],
    blocks: [
      h("Sentuhan yang tidak dilawan browser"),
      demo(`
.peta { touch-action: pan-y; background: #eef7f7; padding: 14px; border-radius: 10px; }
.ketik { caret-color: tomato; font-size: 16px; padding: 8px; width: 100%; box-sizing: border-box; }
.catatan { resize: vertical; width: 100%; box-sizing: border-box; font-size: 16px; }`, `<div class="peta">Geser ke atas atau bawah</div><p><input class="ketik" value="Ketik di sini, kursornya merah"></p><p><textarea class="catatan" rows="2">Tarik pojok kanan bawah textarea ini</textarea></p>`),
      parts(
        ["touch-action: pan-y", "Sentuhan vertikal boleh menggulir; browser tidak menahan gestur untuk zoom atau tarik sendiri."],
        ["touch-action: manipulation", "Nilai yang paling sering dipakai: matikan double-tap untuk zoom dan jeda 300ms, tetapi pinch-zoom tetap boleh."],
        ["caret-color: tomato", "Warna kursor teks di input dan textarea."],
        ["resize: vertical", "Pengguna boleh menarik textarea secara vertikal saja. Pilihan lain: both, horizontal, none."],
      ),
      code(`
button { touch-action: manipulation; }
input { caret-color: teal; }
textarea { resize: vertical; }`),
      note("resize bekerja pada elemen yang bisa digulir (overflow bukan visible), paling umum textarea. Gabungkan dengan max-width: 100% agar textarea tidak melebar keluar layar setelah ditarik."),
    ],
    troubles: [
      trouble("Tombol terasa lambat di ponsel", "Browser menunggu untuk memastikan bukan double-tap zoom.", "Tulis touch-action: manipulation pada tombol atau seluruh halaman.", "manipulation mematikan double-tap zoom, bukan pinch-zoom."),
      trouble("Textarea bisa ditarik keluar layar", "resize: both atau default textarea mengizinkan tarik mendatar.", "Batasi dengan resize: vertical dan max-width: 100%.", "resize mengatur arah tarikan pengguna."),
    ],
    exercises: [
      ex("css-input-sentuh", "fill_blank", "Tombol tanpa jeda", "Lengkapi supaya tombol tidak menunggu double-tap dan kursor input berwarna teal.", `<button>Beli</button><input value="Nama">`,
        `button {\n  touch-___: manipulation;\n}\ninput {\n  ___-color: teal;\n}`, `button {\n  touch-action: manipulation;\n}\ninput {\n  caret-color: teal;\n}`, [2, 5], [rule("button", "touch-action: manipulation", "Tanpa jeda sentuh"), rule("input", "caret-color: teal", "Kursor teal")], ["Sentuh adalah touch-action; kursor teks adalah caret-color."]),
      ex("css-input-resize", "fix_bug", "Arah tarikan salah", "Nilai resize tidak dikenal sehingga textarea tidak bisa diatur. Perbaiki.", `<textarea class="catatan" rows="3">Catatan</textarea>`,
        `.catatan {\n  resize: diagonal;\n}`, `.catatan {\n  resize: vertical;\n}`, [2], [rule(".catatan", "resize: vertical", "Hanya tegak")], ["Kata kuncinya vertical, horizontal, both, atau none."]),
    ],
  },
  {
    id: "css-pseudo-baru", title: "Pseudo-class tujuan, bahasa, dan arah", summary: ":target, :lang(), dan :dir() menyorot bagian, bahasa, dan arah teks", minutes: 8, level: "intermediate",
    sources: ["pseudoClass"],
    blocks: [
      h("Bagian yang sedang dituju"),
      p("Kamu sudah kenal `:hover` dan `:focus`. Tiga pseudo-class ini belum: `:target` untuk bagian yang ditunjukkan URL, `:lang()` untuk bahasa, dan `:dir()` untuk arah teks."),
      code(`
.menu a { padding: 6px 10px; }
section { padding: 16px; border-radius: 12px; }
section:target { background: lightyellow; outline: 2px solid gold; }`),
      parts(
        ["section:target", "Cocok saat URL berakhir #bagian dan id elemen itu sama. Pindah saat tautan diklik."],
        ["Biasa untuk menu dokumentasi", "Sorotan berpindah mengikuti tautan yang terakhir diklik."],
      ),
      h("Bahasa dan arah"),
      code(`
p:lang(id) { quotes: "\\201C" "\\201D"; }
p:lang(en) { quotes: "\\201C" "\\201D" '\\2018' '\\2019'; }
:dir(rtl) { text-align: right; }
blockquote:lang(ar) { direction: rtl; }`),
      parts(
        [":lang(id)", "Mencocokkan elemen yang bahasanya id, dari atribut lang atau bawaan dokumen."],
        [":dir(rtl)", "Mencocokkan arah kanan-ke-kiri, termasuk yang diwarisi. Berbeda dari [dir=\"rtl\"] yang hanya melihat atributnya sendiri."],
        ["quotes", "Tanda kutip yang dipakai ::before dan ::after ikut berubah mengikuti :lang()."],
      ),
      note(":target juga berguna untuk modal murni CSS, misalnya dialog yang tampil saat id-nya menjadi target. Pasangkan dengan :target di akhir rantai selector agar spesifikasinya menang."),
    ],
    troubles: [
      trouble(":target tidak pernah cocok", "id elemen tidak sama dengan potongan URL setelah #.", "Samakan id target dengan href tautannya.", "Target bekerja dari URL, bukan dari klik secara langsung."),
      trouble(":lang(id) tidak cocok padahal teksnya Indonesia", "Atribut lang belum dipasang di html atau elemennya.", "Tulis lang=\"id\" pada html atau elemen tersebut.", ":lang() membaca atribut bahasa, bukan menebak isi teks."),
    ],
    exercises: [
      ex("css-pseudo-target", "fill_blank", "Sorot bagian aktif", "Lengkapi supaya bagian yang dituju URL tersorot dan teks Indonesia memakai gaya kutip lokal.", `<section id="harga"><p>Harga mulai 50 ribu.</p></section>`,
        `section:___ { background: lightyellow; }\np:___(id) { quotes: "\\201C" "\\201D"; }`, `section:target { background: lightyellow; }\np:lang(id) { quotes: "\\201C" "\\201D"; }`, [1, 2], [rule("section:target", "background: lightyellow", "Bagian aktif tersorot"), has(":lang(id)", "Bahasa Indonesia")], ["Tujuannya :target; bahasanya :lang(id)."]),
      ex("css-pseudo-lang", "fix_bug", "Nama pseudo salah", "Gaya bahasa tidak pernah cocok. Perbaiki nama pseudo-class-nya.", `<blockquote lang="id"><p>Kata mereka.</p></blockquote>`,
        `blockquote:language(id) { quotes: "\\201C" "\\201D"; }`, `blockquote:lang(id) { quotes: "\\201C" "\\201D"; }`, [1], [has(":lang(id)", "Pseudo :lang(id)")], ["Nama yang benar adalah lang, bukan language."]),
    ],
  },
  {
    id: "css-dekorasi-tebal", title: "Ketebalan garis bawah", summary: "text-decoration-thickness dan text-underline-offset mengatur garis teks", minutes: 6, level: "beginner",
    sources: ["textDecoThick"],
    blocks: [
      h("Garis yang bisa diatur tebalnya"),
      p("Bab Teks sudah mengenal underline biasa. Dua properti ini memperhalusnya: tebal garis dan jaraknya dari huruf."),
      demo(`
.tautan { text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 6px; color: teal; font-size: 20px; }
.tipis { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; font-size: 20px; }`, `<p><span class="tautan">Tautan menonjol</span> dan <span class="tipis">tautan tipis</span> dalam satu baris.</p>`),
      parts(
        ["text-decoration-thickness: 3px", "Lebar garis. Boleh juga from-font agar mengikuti tulisan."],
        ["text-underline-offset: 6px", "Jarak garis dari garis dasar huruf. Makin besar makin lega."],
        ["thickness: from-font", "Tebal garis mengikuti font, berguna agar konsisten antar font."],
      ),
      code(`
.garis-bawah {
  text-decoration-line: underline;
  text-decoration-style: wavy;
  text-decoration-color: tomato;
  text-decoration-thickness: 2px;
  text-underline-offset: 4px;
}`),
      note("Ketebalan dan jarak ini bekerja juga pada coretan (line-through) untuk jarak dari tengah huruf. Di daftar isi, thickness 2px dan offset 4px membuat tautan tetap terbaca sebagai tautan."),
    ],
    troubles: [
      trouble("Garis menempel pada huruf descender seperti g dan y", "text-underline-offset terlalu kecil.", "Naikkan offset, misalnya 4px atau 0.2em.", "Offset adalah jarak dari garis dasar huruf."),
      trouble("Garis lebih tebal di satu font daripada font lain", "thickness dalam px tidak mengikuti font.", "Pakai text-decoration-thickness: from-font.", "from-font menyesuaikan dengan font yang dipakai."),
    ],
    exercises: [
      ex("css-dekorasi-tebal-isi", "fill_blank", "Garis 3px", "Lengkapi supaya tautan bergaris bawah setebal 3px dengan jarak 6px.", `<a class="tautan" href="#">Selengkapnya</a>`,
        `.tautan {\n  text-decoration: underline;\n  text-decoration-___: 3px;\n  text-underline-___: 6px;\n}`, `.tautan {\n  text-decoration: underline;\n  text-decoration-thickness: 3px;\n  text-underline-offset: 6px;\n}`, [3, 4], [rule(".tautan", "text-decoration-thickness: 3px", "Tebal 3px"), rule(".tautan", "text-underline-offset: 6px", "Jarak 6px")], ["Tebal adalah thickness; jarak adalah offset."]),
      ex("css-dekorasi-satuan", "fix_bug", "Satuan yang hilang", "Garisnya tidak berubah karena satu nilai tidak punya satuan. Perbaiki.", `<a class="tautan" href="#">Selengkapnya</a>`,
        `.tautan {\n  text-decoration: underline;\n  text-decoration-thickness: 3;\n}`, `.tautan {\n  text-decoration: underline;\n  text-decoration-thickness: 3px;\n}`, [3], [rule(".tautan", "text-decoration-thickness: 3px", "3px dengan satuan")], ["Panjang CSS butuh satuan, tulis 3px."]),
    ],
  },
  {
    id: "css-text-box", title: "Ruang huruf yang pas", summary: "text-box-trim membuang rongga kosong di atas dan bawah huruf besar", minutes: 7, level: "intermediate",
    sources: ["textBoxTrim", "textBoxEdge"],
    blocks: [
      h("Rongga yang tidak terlihat"),
      p("Setiap baris teks membawa ruang kosong dari line-height di atas huruf besar dan di bawah garis dasar. `text-box-trim` membuang rongga itu, sehingga padding kotak mengikuti hurufnya sendiri."),
      demo(`
.normal { background: #ffe9d6; padding: 12px; margin: 0 0 16px; font-size: 28px; line-height: 1.6; }
.pas { background: #d9f4ee; padding: 12px; margin: 0; font-size: 28px; line-height: 1.6; text-box-trim: trim-both; text-box-edge: cap alphabetic; }`, `<p class="normal">Judul biasa</p><p class="pas">Judul dipangkas</p>`),
      parts(
        ["text-box-trim: trim-both", "Buang rongga atas dari cap (tinggi huruf besar) dan bawah dari alphabetic (garis dasar)."],
        ["text-box-edge: cap alphabetic", "Menentukan tepi mana yang dipakai: cap untuk atas, alphabetic untuk bawah."],
        ["Pasangan dengan display: flow-root", "Trim hanya bekerja pada kotak yang memuat teks langsung atau anonymous box-nya."],
      ),
      code(`
.judul-kartu {
  font-size: 28px;
  line-height: 1.2;
  text-box-trim: trim-both;
  text-box-edge: cap alphabetic;
}`),
      note("Berguna untuk judul kartu dan tombol teks agar jarak ke elemen berikut terasa sama. Properti ini Baseline sejak Agustus 2026; di browser lama teks tetap tampil normal, hanya rongganya tidak terbuang."),
    ],
    troubles: [
      trouble("Tidak ada perubahan sama sekali", "Browser belum mendukung text-box-trim, atau elemennya bukan wadah teks langsung.", "Periksa dukungannya; pastikan properti dipasang pada elemen berisi teks itu sendiri.", "Trim bekerja pada kotak teksnya, bukan pada induknya."),
      trouble("Teks terpotong di atas", "Edge atas bukan cap, misalnya memilih ex atau text.", "Tulis text-box-edge: cap alphabetic untuk judul Latin.", "cap adalah tinggi huruf besar; alphabetic adalah garis dasar."),
    ],
    exercises: [
      ex("css-textbox-pangkas", "fill_blank", "Pangkas dua sisi", "Lengkapi supaya judul terpotong rapi di atas dan bawah.", `<h2 class="judul">Judul kartu</h2>`,
        `.judul {\n  text-box-___: trim-both;\n}`, `.judul {\n  text-box-trim: trim-both;\n}`, [2], [rule(".judul", "text-box-trim: trim-both", "Trim dua sisi")], ["Propertinya text-box-trim, nilainya trim-both."]),
      ex("css-textbox-nilai", "fix_bug", "Nilai yang tertukar", "Rongga tidak terbuang karena istilahnya terbalik. Perbaiki.", `<h2 class="judul">Judul kartu</h2>`,
        `.judul {\n  text-box-trim: both;\n}`, `.judul {\n  text-box-trim: trim-both;\n}`, [2], [rule(".judul", "text-box-trim: trim-both", "trim-both yang benar")], ["Nilainya trim-both, bukan both."]),
    ],
  },
  {
    id: "css-revert-layer", title: "Kembali ke lapisan sebelumnya", summary: "revert-layer mengembalikan nilai dari lapisan cascade sebelumnya", minutes: 7, level: "intermediate",
    sources: ["layers"],
    blocks: [
      h("Reset yang lebih sopan"),
      p("Kamu sudah belajar `@layer` untuk urutan cascade. Di dalam lapisan, kadang satu properti ingin kembali ke nilai lapisan sebelumnya, bukan nilai awal browser. Itulah `revert-layer`."),
      code(`
@layer dasar, tema;

@layer dasar {
  .kartu { background: white; color: #222; padding: 16px; }
}

@layer tema {
  .kartu {
    background: #334;
    color: revert-layer;
    padding: revert-layer;
  }
}`),
      parts(
        ["color: revert-layer", "Warna kembali ke lapisan dasar (#222), bukan hitam bawaan browser."],
        ["Bukan initial", "initial berarti nilai awal CSS, yang sering kali bukan yang kamu mau."],
        ["Bukan unset", "unset berarti inherit bila bisa diwarisi, selain itu initial. revert-layer selalu ke lapisan sebelumnya."],
      ),
      compare(
        `.kartu { color: initial; }`,
        `@layer tema {\n  .kartu { color: revert-layer; }\n}`,
        "initial selalu kembali ke nilai awal CSS. revert-layer kembali ke lapisan sebelumnya, sehingga tema tidak menghapus semua kerja lapisan dasar.",
      ),
      note("Di luar @layer, revert-layer berperilaku seperti revert (kembali ke gaya user-agent) karena tidak ada lapisan sebelumnya. Tetap berguna sebagai jaring pengaman saat komponen dipakai di dalam lapisan lain."),
    ],
    troubles: [
      trouble("Tema menghitamkan semua teks", "color: initial dipakai di lapisan tema.", "Ganti dengan revert-layer bila ingin warna lapisan dasar.", "revert-layer menghormati lapisan sebelumnya."),
      trouble("revert-layer terasa tidak berpengaruh", "Tidak ada @layer di halaman itu. Nilai kembali ke gaya user-agent.", "Bungkus aturan dalam @layer agar ada lapisan sebelumnya.", "revert-layer butuh lapisan untuk kembali."),
    ],
    exercises: [
      ex("css-revert-isi", "fill_blank", "Kembali ke dasar", "Lengkapi supaya padding kartu kembali ke lapisan dasar.", `<article class="kartu">Isi kartu</article>`,
        `@layer tema {\n  .kartu {\n    background: #334;\n    padding: ___-layer;\n  }\n}`, `@layer tema {\n  .kartu {\n    background: #334;\n    padding: revert-layer;\n  }\n}`, [4], [rule(".kartu", "padding: revert-layer", "Ke lapisan dasar")], ["Kata kuncinya revert-layer."]),
      ex("css-revert-ganti", "fix_bug", "Jangan ke awal", "Warna kembali ke hitam awal, bukan ke lapisan dasar. Perbaiki kata kuncinya.", `<article class="kartu">Isi kartu</article>`,
        `@layer tema {\n  .kartu {\n    color: initial;\n  }\n}`, `@layer tema {\n  .kartu {\n    color: revert-layer;\n  }\n}`, [3], [rule(".kartu", "color: revert-layer", "Ke lapisan sebelumnya")], ["initial ke awal CSS; revert-layer ke lapisan sebelumnya."]),
    ],
  },
  {
    id: "css-fungsi-matematika", title: "Fungsi matematika CSS", summary: "round(), mod(), rem(), sin(), cos(), dan teman-temannya di dalam calc()", minutes: 9, level: "intermediate",
    sources: ["mathCalc"],
    blocks: [
      h("calc() naik kelas"),
      p("Bab Variabel sudah mengenal `calc()` untuk tambah, kurang, kali, dan bagi. CSS modern menambah fungsi khusus yang bisa dipakai langsung di dalam calc() maupun berdiri sendiri."),
      demo(`
.kotak { display: flex; gap: 12px; align-items: end; }
.titik { width: 44px; height: 44px; border-radius: 50%; background: teal; }
.miring { translate: calc(sin(30deg) * 90px) calc(cos(30deg) * -40px); background: tomato; }`, `<div class="kotak"><span class="titik"></span><span class="titik miring"></span><span class="titik"></span></div>`),
      code(`
.deret {
  width: round(37.5px, 10px);
  margin-inline-start: calc(mod(var(--langkah), 3) * 24px);
  rotate: calc(sin(45deg) * 20deg);
}`),
      parts(
        ["round(37.5px, 10px)", "Bulatkan ke kelipatan 10px terdekat: hasilnya 40px."],
        ["mod(var(--langkah), 3)", "Sisa bagi. Langkah 0,1,2,0,1,2 cocok untuk pola berulang tiga."],
        ["rem(a, b)", "Sama seperti mod, tetapi hasil mengikuti tanda pembagi. Untuk indeks negatif lebih masuk akal."],
        ["sin(45deg), cos(45deg)", "Fungsi trigonometri menerima sudut deg, rad, grad, atau turn."],
      ),
      code(`
.lingkaran {
  translate: calc(cos(120deg) * 80px) calc(sin(120deg) * 80px);
}
.besar { width: calc(sqrt(2) * 60px); }
.kecil { width: calc(pow(2, 3) * 1px); }`),
      parts(
        ["sqrt() dan pow()", "Akar kuadrat dan pangkat, dipakai langsung menulis angka."],
        ["hypot(a, b)", "Panjang sisi miring dari dua kaki."],
        ["abs() dan sign()", "Nilai mutlak dan tanda (+1, 0, -1)."],
      ),
      note("Semua fungsi ini boleh bercampur dengan var() dan satuan asal campuran tidak dicampur: mod(7px, 3) tidak sah karena satuan tidak sama. Tulis mod(7px, 3px)."),
    ],
    troubles: [
      trouble("Hasilnya kosong, tidak ada lebar", "Satuan kedua argumen mod atau round berbeda.", "Samakan satuannya: mod(7px, 3px) dan round(37px, 10px).", "Argumen sejenis harus sesatuan."),
      trouble("sin() mengembalikan 0 padahal mengharap 0.5", "Sudut tidak memakai satuan: sin(30) ditolak.", "Tulis sin(30deg).", "Fungsi sudut butuh satuan sudut."),
    ],
    exercises: [
      ex("css-math-round", "fill_blank", "Bulatkan ke sepuluh", "Lengkapi supaya lebar 37.5px dibulatkan ke kelipatan 10px terdekat.", `<div class="deret"></div>`,
        `.deret {\n  width: ___(37.5px, 10px);\n}`, `.deret {\n  width: round(37.5px, 10px);\n}`, [2], [rule(".deret", "width: round(37.5px, 10px)", "Bulatkan ke 10px")], ["Pembulatan ke kelipatan adalah round."]),
      ex("css-math-sudut", "fix_bug", "Sudut tanpa satuan", "Perhitungan berhenti karena sudutnya tidak bersatuan. Perbaiki.", `<div class="miring"></div>`,
        `.miring {\n  translate: calc(sin(30) * 90px) 0;\n}`, `.miring {\n  translate: calc(sin(30deg) * 90px) 0;\n}`, [2], [rule(".miring", "translate: calc(sin(30deg) * 90px) 0", "30deg bersatuan")], ["sin butuh sudut bersatuan, tulis 30deg."]),
    ],
  },
  {
    id: "css-style-query", title: "Style query: gaya mengikuti induk", summary: "@container style() bereaksi pada custom property induk, tanpa container-type", minutes: 9, level: "intermediate",
    sources: ["styleQuery"],
    blocks: [
      h("Bukan ukuran, melainkan nilai"),
      p("Bab Responsif mengajarkan container query ukuran: lebar wadah menentukan gaya anak. Style query bertanya hal lain: apa nilai custom property induknya?"),
      demo(`
.panel-terang, .panel-gelap { padding: 14px; border-radius: 12px; margin-bottom: 12px; }
.panel-terang { --tema: cerah; background: #f2f7f7; }
.panel-gelap { --tema: gelap; background: #223; }
.kartu { padding: 14px; border-radius: 10px; background: white; }
@container style(--tema: gelap) {
  .kartu { background: #334; color: white; }
}`, `<div class="panel-terang"><div class="kartu">Kartu di panel terang</div></div><div class="panel-gelap"><div class="kartu">Kartu di panel gelap</div></div>`),
      parts(
        ["--tema: gelap", "Custom property di induk adalah sinyalnya."],
        ["@container style(--tema: gelap)", "Query menilai induk terdekat. Tidak perlu container-type: semua elemen adalah wadah style secara default."],
        ["Yang berubah keturunannya", "Style query diterapkan ke keturunan wadah, bukan wadahnya sendiri. Untuk wadah itu sendiri pakai if() atau kelas biasa."],
      ),
      h("Hanya custom property, untuk sekarang"),
      code(`
@container style(--ukuran: besar) {
  .kartu { padding: 32px; }
}

.panel {
  container-name: panel;
  --ukuran: besar;
}

@container panel style(--ukuran: besar) {
  .kartu { font-size: 20px; }
}`),
      parts(
        ["style(--ukuran)", "Tanpa nilai berarti benar bila custom property itu ada dan berbeda dari nilai awalnya."],
        ["container-name: panel", "Beri nama bila ada beberapa tingkat wadah dan kamu ingin yang spesifik."],
        ["Batasan hari ini", "Hanya custom property yang didukung. Menanyakan properti biasa seperti style(display: flex) belum diimplementasikan browser."],
      ),
      note("Style query tersedia di semua browser utama sejak Mei 2026. Padukan dengan @property agar custom property bertipe jelas dan perbandingan nilainya dapat diandalkan; tanpa @property, perbandingan dilakukan sebagai teks persis apa adanya."),
    ],
    troubles: [
      trouble("Query tidak pernah cocok", "--tema ditulis pada elemen yang sama dengan yang diubah, bukan pada induknya.", "Tulis --tema pada induk, dan ubah gaya keturunannya.", "Style query menilai leluhur, bukan dirinya."),
      trouble("Tidak ada bedanya saat --tema kosong", "Custom property yang tidak pernah diatur bernilai guaranteed-invalid, sehingga style(--tema) di luar rantai bernilai salah.", "Atur nilai awal dengan @property atau tetapkan di :root.", "Beri nilai awal yang jelas."),
    ],
    exercises: [
      ex("css-style-isi", "fill_blank", "Tanya nilai tema", "Lengkapi query supaya kartu berubah saat induknya bertema gelap.", `<div class="panel-gelap"><div class="kartu">Isi</div></div>`,
        `@container style(___: gelap) {\n  .kartu { background: #334; }\n}`, `@container style(--tema: gelap) {\n  .kartu { background: #334; }\n}`, [1], [has("style(--tema: gelap)", "Bertanya --tema gelap")], ["Yang ditanya custom property: --tema."]),
      ex("css-style-tanda", "fix_bug", "Tanda hubung ganda", "Query tidak cocok karena nama custom property kehilangan tanda hubungnya. Perbaiki.", `<div class="panel-gelap"><div class="kartu">Isi</div></div>`,
        `@container style(tema: gelap) {\n  .kartu { background: #334; }\n}`, `@container style(--tema: gelap) {\n  .kartu { background: #334; }\n}`, [1], [has("style(--tema: gelap)", "Nama dengan dua hubung")], ["Custom property selalu diawali dua tanda hubung."]),
    ],
  },
  {
    id: "css-anchor", title: "Posisi jangkar", summary: "anchor-name, position-anchor, dan position-area menempelkan tooltip pada tombolnya", minutes: 10, level: "intermediate",
    sources: ["anchorPos"],
    blocks: [
      h("Menempel tanpa JavaScript"),
      p("Tooltip, menu, dan badge biasanya diposisikan dengan JavaScript yang mengukur layar. Anchor positioning membiarkan CSS sendiri yang menempelkannya: satu elemen menjadi jangkar, elemen lain menempel padanya."),
      demo(`
.bungkus { position: relative; display: inline-block; margin: 44px 0 0 16px; }
.tombol { anchor-name: --tombol; padding: 10px 18px; background: teal; color: white; border: 0; border-radius: 8px; font-size: 16px; }
.gelembung {
  position: absolute; position-anchor: --tombol;
  inset-block-start: anchor(bottom); inset-inline-start: anchor(left);
  margin-block-start: 10px; background: #223; color: white; padding: 8px 12px; border-radius: 8px; font-size: 14px;
}`, `<div class="bungkus"><button class="tombol">Simpan</button><span class="gelembung">Tersimpan 2 menit lalu</span></div>`),
      parts(
        ["anchor-name: --tombol", "Dipasang pada elemen jangkar. Namanya custom ident, diawali dua tanda hubung."],
        ["position-anchor: --tombol", "Dipasang pada elemen yang menempel, menunjuk jangkar yang sama."],
        ["inset-block-start: anchor(bottom)", "Tepi atas gelembung sejajar dengan tepi bawah jangkar. margin-block-start menambah jaraknya."],
        ["anchor(left)", "Tepi kiri gelembung sejajar tepi kiri jangkar. Pilihan lain: top, bottom, center, start, end, dan persen."],
      ),
      h("Cara ringkas: position-area"),
      code(`
.gelembung {
  position: absolute;
  position-anchor: --tombol;
  position-area: block-end span-inline;
  margin-block-start: 10px;
}`),
      parts(
        ["position-area: block-end", "Tempatkan pada kotak grid 3x3 di sekitar jangkar. block-end berarti di bawah jangkar."],
        ["span-inline", "Membentang selebar jangkar dalam sumbu inline."],
        ["Dulu bernama inset-area", "Chrome lama memakai inset-area. Nama position-area adalah yang berlaku sekarang."],
      ),
      note("Anchor positioning sudah Baseline pada 2026. Bila tidak didukung, elemen tetap tampil di posisi absolut biasa, jadi sediakan posisi cadangan yang masuk akal terlebih dahulu."),
    ],
    troubles: [
      trouble("Gelembung melayang di tempat salah", "Nama position-anchor dan anchor-name tidak sama, atau tidak diawali --.", "Samakan ejaannya persis: anchor-name: --tombol dan position-anchor: --tombol.", "Kedua nama harus identik termasuk dua tanda hubungnya."),
      trouble("Tidak nempel ke jangkar", "position-anchor dipasang tetapi tidak ada anchor() maupun position-area.", "Tambahkan inset dengan anchor(...) atau position-area.", "Asosiasi saja tidak memposisikan; anchor() atau position-area yang menempatkan."),
    ],
    exercises: [
      ex("css-anchor-nama", "fill_blank", "Beri nama jangkar", "Lengkapi supaya tombol menjadi jangkar bernama --tombol.", `<button class="tombol">Simpan</button>`,
        `.tombol {\n  anchor-___: --tombol;\n}`, `.tombol {\n  anchor-name: --tombol;\n}`, [2], [rule(".tombol", "anchor-name: --tombol", "Jangkar bernama --tombol")], ["Nama jangkar dipasang lewat anchor-name."]),
      ex("css-anchor-hubung", "fix_bug", "Hubung yang hilang", "Gelembung tidak menempel karena nama jangkarnya kurang tanda hubung. Perbaiki.", `<span class="gelembung">Halo</span>`,
        `.gelembung {\n  position-anchor: tombol;\n}`, `.gelembung {\n  position-anchor: --tombol;\n}`, [2], [rule(".gelembung", "position-anchor: --tombol", "Menunjuk --tombol")], ["Nama jangkar selalu diawali dua tanda hubung."]),
    ],
  },
  {
    id: "css-view-transition", title: "Transisi antarhalaman", summary: "@view-transition dan view-transition-name membuat perpindahan halaman terasa menyatu", minutes: 9, level: "intermediate",
    sources: ["viewTransitions"],
    blocks: [
      h("Berpindah tanpa kedip"),
      p("Tanpa view transitions, halaman baru muncul seketika dengan kedipan putih. Dengan CSS ini, browser menganimasikan perpindahan antarhalaman, bahkan bisa membuat foto \"terbang\" dari daftar ke halaman detail."),
      code(`
@view-transition {
  navigation: auto;
}

@supports (view-transition-name: none) {
  .foto-utama { view-transition-name: foto-utama; }
}`),
      parts(
        ["@view-transition", "Aturan di kedua halaman. navigation: auto mengaktifkan transisi untuk navigasi antarhalaman seasal."],
        ["view-transition-name: foto-utama", "Nama yang sama di halaman asal dan tujuan. Elemen itu tampak berubah ukuran dan posisi dengan mulus."],
        ["auto", "Nilai satu-satunya yang berlaku hari ini untuk navigasi lintas dokumen."],
      ),
      h("Mengatur tampilannya"),
      code(`
@media (prefers-reduced-motion: no-preference) {
  @view-transition { navigation: auto; }
}

::view-transition-old(root) { animation: pudar-keluar .3s ease both; }
::view-transition-new(root) { animation: pudar-masuk .3s ease both; }

@keyframes pudar-keluar { to { opacity: 0; } }
@keyframes pudar-masuk { from { opacity: 0; } }`),
      parts(
        ["::view-transition-old(root)", "Tangkapan halaman lama yang sedang keluar."],
        ["::view-transition-new(root)", "Tangkapan halaman baru yang sedang masuk."],
        ["prefers-reduced-motion", "Transisi hanya untuk yang tidak keberatan animasi."],
      ),
      note("Versi dalam satu halaman memakai JavaScript document.startViewTransition() dan diajarkan di materi JavaScript Lanjutan. Versi CSS di sini bekerja antarhalaman tanpa satu baris pun JavaScript, dan hanya berlaku untuk navigasi seasal."),
    ],
    troubles: [
      trouble("Foto tidak terbang ke halaman detail", "view-transition-name berbeda antara dua halaman, atau elemen lain memakai nama yang sama di satu halaman.", "Samakan namanya persis, dan pakai hanya pada satu elemen per halaman.", "Satu nama hanya untuk satu elemen dalam satu halaman."),
      trouble("Transisi terasa terlalu lambat", "Animasi ::view-transition bawaan browser masih dipakai.", "Tulis durasi sendiri pada ::view-transition-old dan -new.", "Durasi diatur lewat pseudo-element root."),
    ],
    exercises: [
      ex("css-viewtrans-nama", "fill_blank", "Nama untuk terbang", "Lengkapi supaya foto utama punya nama untuk animasi bersama.", `<img class="foto-utama" src="foto.jpg" alt="Foto utama">`,
        `.foto-utama {\n  view-transition-___: foto-utama;\n}`, `.foto-utama {\n  view-transition-name: foto-utama;\n}`, [2], [rule(".foto-utama", "view-transition-name: foto-utama", "Nama bersama")], ["Propertinya view-transition-name."]),
      ex("css-viewtrans-auto", "fix_bug", "Nilai navigasi salah", "Transisi antarhalaman mati karena nilainya bukan kata kunci yang dikenal. Perbaiki.", `<p>Masuk ke halaman berikut</p>`,
        `@view-transition {\n  navigation: manuel;\n}`, `@view-transition {\n  navigation: auto;\n}`, [2], [rule("@view-transition", "navigation: auto", "navigation auto")], ["Kata kuncinya auto, bukan manuel."]),
    ],
  },
  {
    id: "css-interpolate-size", title: "Transisi tinggi otomatis", summary: "interpolate-size: allow-keywords membuat height: auto bisa ditransisikan", minutes: 8, level: "intermediate",
    sources: ["interpolate"],
    blocks: [
      h("Tinggi yang dulu menolak ditransisikan"),
      p("Bab Gerakan mengatasinya dengan trik grid `0fr` ke `1fr`. Cara modernnya lebih langsung: izinkan kata kunci seperti `auto` ikut diinterpolasi, lalu transisikan height seperti biasa."),
      demo(`
.panel { height: 0; overflow: hidden; interpolate-size: allow-keywords; transition: height .45s ease; background: #eef7f7; }
.bungkus:hover .panel { height: auto; }
.panel p { margin: 0; padding: 14px; }`, `<div class="bungkus" style="cursor:pointer"><strong>Arahkan kursor ke sini</strong><div class="panel"><p>Panel ini terbuka dengan tinggi otomatis, tanpa JavaScript dan tanpa trik grid.</p></div></div>`),
      parts(
        ["interpolate-size: allow-keywords", "Izinkan nilai kata kunci (auto, content, min-content) ikut diinterpolasi. Tulis di :root atau elemen terkait."],
        ["height: 0 ke auto", "Kini transisi berjalan mulus di antara angka dan kata kunci."],
        ["overflow: hidden", "Tetap diperlukan selama transisi agar isi tidak meluber."],
      ),
      code(`
.penutup {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows .4s ease;
}
.penutup.terbuka { grid-template-rows: 1fr; }

/* sekarang bisa juga begini */
.penutup-dua {
  height: 0;
  interpolate-size: allow-keywords;
  transition: height .4s ease;
}
.penutup-dua.terbuka { height: auto; }`),
      parts(
        ["Trik grid 0fr ke 1fr", "Cara di bab Gerakan. Masih sah dan didukung luas; anaknya butuh overflow: hidden dan min-height: 0."],
        ["interpolate-size", "Lebih pendek untuk height dan width, selama browsernya mendukung (Chrome dan Edge dulu, Firefox menyusul 2026)."],
      ),
      note("Untuk transisi display none ke block, tambahkan transition-behavior: allow-discrete dan atur keadaan awalnya di @starting-style seperti di bab Gerakan. interpolate-size juga berlaku untuk nilai lain yang bertumpu pada kata kunci, misalnya width: max-content."),
    ],
    troubles: [
      trouble("Transisi langsung selesai tanpa animasi", "interpolate-size belum ditulis, atau transisinya ditulis sebagai transition: all height.", "Tulis interpolate-size: allow-keywords pada elemen yang sama, dan transisikan height secara eksplisit.", "Tanpa izin allow-keywords, auto meloncat."),
      trouble("Isi terlihat sebelum terbuka", "overflow tidak disembunyikan.", "Tambahkan overflow: hidden pada panel selama transisi.", "Isi yang lebih tinggi dari kotak harus disembunyikan sementara."),
    ],
    exercises: [
      ex("css-interpolate-isi", "fill_blank", "Izinkan kata kunci", "Lengkapi supaya panel boleh bertransisi menuju height: auto.", `<div class="panel"><p>Isi panel</p></div>`,
        `.panel {\n  height: 0;\n  interpolate-size: allow-___;\n  transition: height .4s ease;\n}`, `.panel {\n  height: 0;\n  interpolate-size: allow-keywords;\n  transition: height .4s ease;\n}`, [3], [rule(".panel", "interpolate-size: allow-keywords", "Kata kunci diizinkan")], ["Kata kuncinya allow-keywords."]),
      ex("css-interpolate-auto", "fix_bug", "Nilai yang tidak dikenal", "Panel tidak pernah terbuka karena kata kuncinya salah. Perbaiki.", `<div class="panel terbuka"><p>Isi panel</p></div>`,
        `.panel.terbuka {\n  height: content;\n}`, `.panel.terbuka {\n  height: auto;\n}`, [2], [rule(".panel.terbuka", "height: auto", "Tinggi auto")], ["Kata kunci tingginya adalah auto."]),
    ],
  },
  {
    id: "css-field-sizing", title: "Input yang mengikuti isi", summary: "field-sizing: content membuat input dan textarea tumbuh mengikuti teks", minutes: 6, level: "beginner",
    sources: ["fieldSizing"],
    blocks: [
      h("Kotak yang menyesuaikan"),
      p("Input biasa punya lebar tetap. `field-sizing: content` membuat lebarnya mengikuti isi teks, seperti textarea yang tumbuh sendiri."),
      demo(`
.tumbuh { field-sizing: content; font-size: 16px; padding: 8px 10px; }
.tegak { field-sizing: content; width: 24ch; max-width: 100%; font-size: 16px; padding: 8px 10px; }`, `<p><input class="tumbuh" value="Ketik, kotaknya ikut memanjang"></p><p><input class="tegak" value="Yang ini dibatasi 24ch dan max-width"></p>`),
      parts(
        ["field-sizing: content", "Ukuran kotak mengikuti isi, bukan nilai size atau width."],
        ["min-width dan max-width", "Tetap berlaku sebagai batas. Gabungkan dengan ch agar batasnya mengikuti lebar karakter."],
        ["Default-nya fixed", "Tanpa properti ini, input mengikuti atribut size dan CSS width seperti biasa."],
      ),
      code(`
input.kecil { field-sizing: content; min-width: 12ch; }
textarea.otomatis { field-sizing: content; max-width: 100%; }`),
      note("field-sizing tersedia di semua browser utama sejak 2025. Untuk textarea, field-sizing: content menumbuhkan tingginya mengikuti baris teks, sehingga pengguna tidak perlu menarik pegangan resize."),
    ],
    troubles: [
      trouble("Input tetap selebar layar", "Width: 100% pada induk atau elemen menimpa perilaku content.", "Hapus width besar itu, atau batasi dengan max-width dan min-width.", "field-sizing mengatur ukuran dasar; width eksplisit tetap menang."),
      trouble("Kotak terlalu pendek untuk isinya", "min-width tidak ditulis.", "Tambahkan min-width: 12ch sebagai lantai ukuran.", "content mengikuti isi, tetapi lantai tetap dari min-width."),
    ],
    exercises: [
      ex("css-field-isi", "fill_blank", "Ikuti isi", "Lengkapi supaya input tumbuh mengikuti teksnya.", `<input value="Nama panggilan">`,
        `input {\n  field-sizing: ___;\n}`, `input {\n  field-sizing: content;\n}`, [2], [rule("input", "field-sizing: content", "Mengikuti isi")], ["Nilainya content, bukan auto."]),
      ex("css-field-nilai", "fix_bug", "Nilai yang salah", "Input tidak tumbuh karena nilainya bukan kata kunci yang dikenal. Perbaiki.", `<input value="Nama panggilan">`,
        `input {\n  field-sizing: auto;\n}`, `input {\n  field-sizing: content;\n}`, [2], [rule("input", "field-sizing: content", "content yang benar")], ["Kata kuncinya content; kebalikannya fixed."]),
    ],
  },
  {
    id: "css-content-visibility", title: "Lewati bagian yang jauh", summary: "content-visibility: auto membuat browser melewati render jauh di bawah", minutes: 7, level: "intermediate",
    sources: ["contentVis"],
    blocks: [
      h("Halaman panjang yang ringan"),
      p("Halaman berisi ratusan kartu membuat browser bekerja keras sebelum kamu menggulir. `content-visibility: auto` menyuruhnya melewati rendering bagian yang jauh dari layar sampai benar-benar didekati."),
      demo(`
.daftar { height: 190px; overflow-y: auto; border: 1px solid #ccc; border-radius: 10px; padding: 4px 14px; }
.bagian { content-visibility: auto; contain-intrinsic-size: auto 120px; background: #eef7f7; border-radius: 10px; padding: 12px; margin: 12px 0; }`, `<div class="daftar"><section class="bagian"><h3>Bagian satu</h3><p>Bagian ini dekat, langsung digambar.</p></section><section class="bagian"><h3>Bagian dua</h3><p>Bagian ini jauh; digambar saat didekati.</p></section><section class="bagian"><h3>Bagian tiga</h3><p>Bagian ketiga juga menunggu giliran.</p></section></div>`),
      parts(
        ["content-visibility: auto", "Lewati rendering sampai elemen mendekati viewport, lalu gambar."],
        ["contain-intrinsic-size: auto 120px", "Perkiraan tinggi saat dilewati, agar bilah gulir tidak meloncat-loncat. auto 120px berarti ingat tinggi terakhir, awalnya 120px."],
        ["Tetap bisa dicari", "Teks yang dilewati tetap ditemukan Ctrl+F; browser menggulir dan menggambarnya."],
      ),
      code(`
.katalog > section {
  content-visibility: auto;
  contain-intrinsic-size: auto 300px;
}`),
      note("Jangan pasang pada konten yang interaktif atau elemen pertama di luar layar yang harus langsung terbaca teknologi bantu. Untuk halaman yang seluruh isinya penting segera, keuntungan kecepatan rendering lebih kecil daripada risiko kebingungan."),
    ],
    troubles: [
      trouble("Bilah gulir meloncat saat menggulir", "contain-intrinsic-size belum ditulis, tinggi perkiraan tidak ada.", "Tambahkan contain-intrinsic-size: auto 300px; sesuaikan dengan tinggi khas bagiannya.", "Perkiraan tinggi menstabilkan guliran."),
      trouble("Bagian mendadak kosong sesaat", "Elemen baru masuk viewport dan browser belum selesai menggambar.", "Turunkan ketinggian perkiraannya atau longgarkan contain-intrinsic-size.", "Bagian yang dilewati digambar ulang saat didekati; beri ruang yang wajar."),
    ],
    exercises: [
      ex("css-content-isi", "fill_blank", "Lewati yang jauh", "Lengkapi supaya bagian jauh dilewati browser sampai didekati.", `<section class="bagian"><p>Isi</p></section>`,
        `.bagian {\n  content-visibility: ___;\n  contain-intrinsic-size: auto 200px;\n}`, `.bagian {\n  content-visibility: auto;\n  contain-intrinsic-size: auto 200px;\n}`, [2], [rule(".bagian", "content-visibility: auto", "Otomatis dilewati"), rule(".bagian", "contain-intrinsic-size: auto 200px", "Perkiraan tinggi")], ["Nilainya auto; perkiraannya di contain-intrinsic-size."]),
      ex("css-content-perkiraan", "fix_bug", "Perkiraan yang hilang", "Guliran meloncat karena tinggi perkiraan belum dipasang. Perbaiki.", `<section class="bagian"><p>Isi</p></section>`,
        `.bagian {\n  content-visibility: auto;\n}`, `.bagian {\n  content-visibility: auto;\n  contain-intrinsic-size: auto 300px;\n}`, [2], [rule(".bagian", "contain-intrinsic-size: auto 300px", "Perkiraan 300px")], ["Tambahkan contain-intrinsic-size setelah content-visibility."]),
    ],
  },
  {
    id: "css-select-kustom", title: "Select yang bisa digaya penuh", summary: "appearance: base-select dan ::picker(select) membuka bagian dalam select asli.", minutes: 9, level: "intermediate",
    sources: ["appearanceProp", "htmlSelect", "supports"],
    blocks: [
      h("Select bawaan, dibuka untuk CSS"),
      p("Selama ini isi select tidak bisa digaya: panah dan daftar pilihan milik sistem operasi. Customizable select mengubahnya dengan satu deklarasi. Elemennya tetap `<select>` asli — keyboard, validasi, dan nilai form-nya sama — hanya bagian dalamnya yang kini terbuka untuk CSS."),
      demo(`
@supports (appearance: base-select) {
  select, ::picker(select) { appearance: base-select; }
  select { padding: 10px 14px; border: 2px solid teal; border-radius: 10px; font-size: 16px; background: white; }
  ::picker(select) { border: 2px solid teal; border-radius: 10px; padding: 6px; margin-top: 6px; }
  option { padding: 8px 10px; border-radius: 8px; }
  option:checked { background: #d9f4ee; }
}`, `<label>Ukuran:\n  <select>\n    <button><selectedcontent></selectedcontent></button>\n    <option value="s">Sedang</option>\n    <option value="b">Besar</option>\n    <option value="raksasa">Raksasa</option>\n  </select>\n</label>`),
      parts(
        ["appearance: base-select", "Pasang di select **dan** di `::picker(select)`-nya. Hanya di select, daftar pilihan tampil kosong."],
        ["`<button>` sebagai anak pertama", "Menjadi kontrol tertutup select-nya. Di browser lama tombol ini diabaikan dan option tampil sebagai teks biasa — tetap berfungsi."],
        ["`<selectedcontent>`", "Di dalam button: salinan option yang sedang terpilih, termasuk ikonnya bila ada."],
        ["Option boleh berisi elemen", "Ikon, avatar, dan deskripsi kini sah di dalam `<option>`. Maknanya tetap harus ada di teks; ikon beri `aria-hidden=\"true\"`."],
      ),
      code(`
@supports (appearance: base-select) {
  select, ::picker(select) { appearance: base-select; }
  select::picker-icon { color: teal; }
  option::checkmark { color: tomato; }
}`),
      parts(
        ["`select::picker-icon`", "Panah kecil di sisi select, kini bisa diganti warnanya."],
        ["`option::checkmark`", "Tanda centang pada option terpilih, ikut bisa digaya."],
      ),
      note("Dukungan: Chrome 135+ dan Safari 27 sudah bisa; Firefox masih di balik flag, jadi belum Baseline penuh. Karena itu selalu bungkus dengan `@supports (appearance: base-select)`: browser yang belum mendukung menampilkan select biasa yang tetap bekerja penuh sebagai form."),
    ],
    troubles: [
      trouble("Daftar pilihan tampil kosong", "appearance: base-select hanya dipasang di select, bukan di picker-nya.", "Picker tidak ikut dibuka sehingga option tidak punya tempat tampil.", "Pasang appearance: base-select pada select dan ::picker(select) sekaligus."),
      trouble("Select terlihat rusak di sebagian browser", "Gaya base-select dipasang telanjang tanpa @supports.", "Browser tanpa dukungan membaca nilai yang tidak dikenalnya.", "Bungkus seluruh blok base-select dalam @supports (appearance: base-select)."),
    ],
    exercises: [
      ex("css-select-buka", "fill_blank", "Buka select dan picker", "Lengkapi supaya select dan daftarnya sama-sama dibuka untuk CSS.", `<label>Ukuran <select><option value="s">Sedang</option></select></label>`,
        `@supports (appearance: base-select) {\n  select,\n  ___(select) {\n    appearance: ___-select;\n  }\n}`, `@supports (appearance: base-select) {\n  select,\n  ::picker(select) {\n    appearance: base-select;\n  }\n}`, [3, 4], [has("::picker(select)", "Picker ikut dibuka"), has("appearance: base-select", "Deklarasi pembuka")], ["Picker-nya ::picker(select).", "Nilainya base-select, dipasang di keduanya."]),
      ex("css-select-picker", "fix_bug", "Picker yang lupa", "Daftar pilihan kosong karena picker tidak ikut dibuka untuk CSS. Tambahkan aturan yang hilang.", `<label>Ukuran <select><option value="s">Sedang</option></select></label>`,
        `select {\n  appearance: base-select;\n}`, `@supports (appearance: base-select) {\n  select,\n  ::picker(select) {\n    appearance: base-select;\n  }\n}`, [1], [has("::picker(select)", "Picker ditambahkan"), has("appearance: base-select", "base-select tetap ada")], ["Daftarnya adalah ::picker(select); ia harus ikut appearance: base-select."]),
    ],
  },
  {
    id: "css-eksperimental", title: "Empat fitur CSS yang masih muda", summary: "if(), sibling-index(), scroll-state queries, dan display: grid-lanes, dengan statusnya masing-masing.", minutes: 11, level: "intermediate",
    sources: ["ifFunction", "siblingIndex", "containerRule", "displayProp"],
    blocks: [
      p("Empat fitur ini adalah arah CSS modern. Status dukungannya berbeda-beda, jadi materinya ditulis apa adanya: pelajari polanya, pakai yang sudah stabil untuk produksi, dan selalu siapkan cadangan untuk yang belum."),
      h("if(): nilai bersyarat dalam satu properti"),
      code(`
.kartu {
  padding: 16px;
  padding: if(style(--tema: gelap): 32px; else: 16px);
}
.promo {
  background: if(media(prefers-color-scheme: dark): #223; else: white);
}`),
      parts(
        ["if(syarat: nilai; else: nilai)", "Memilih nilai satu properti berdasarkan syarat: `style()` (custom property, seperti style query), `media()`, atau `supports()`."],
        ["Cadangan ditulis dulu", "Tulis nilai biasa sebelum baris if(). Browser yang belum mendukung if() membuang baris itu saja, dan nilai cadangan tetap berlaku."],
      ),
      p("Status if(): tersedia di Chromium, belum Baseline. Inilah sebabnya materi style query tempo hari menyebut if() sebagai cara mengubah elemen itu sendiri."),
      h("sibling-index(): urutan tanpa JavaScript"),
      demo(`
.bar { display: flex; gap: 8px; align-items: end; margin: 0; }
.bar li { list-style: none; width: calc(sibling-index() * 26px); height: 56px; background: teal; border-radius: 6px 6px 0 0; }`, `<ul class="bar"><li></li><li></li><li></li><li></li><li></li></ul>`),
      parts(
        ["sibling-index()", "Posisi elemen di antara saudaranya, mulai dari **1** (sama seperti :nth-child). Hasilnya integer, siap dihitung di calc()."],
        ["sibling-count()", "Jumlah semua saudara. Berguna untuk delay animasi yang menyebar rata."],
        ["Bukan counter()", "counter() mengembalikan teks untuk content. sibling-index() mengembalikan angka untuk perhitungan."],
      ),
      p("Status sibling-index(): Baseline sejak Agustus 2026, aman dipakai untuk stagger animasi dan ukuran bertingkat tanpa variabel --i buatan tulisan."),
      h("Scroll-state queries: keadaan guliran di CSS"),
      code(`
.bar {
  container-type: scroll-state;
}
@container scroll-state(stuck: top) {
  .bar {
    box-shadow: 0 4px 16px rgb(0 0 0 / .18);
  }
}`),
      parts(
        ["`container-type: scroll-state`", "Dipasang pada induk scroller. Query-nya membaca keadaan scroller terdekat."],
        ["`stuck: top`", "Benar saat elemen menempel (sticky) di atas karena sudah mentok guliran. Saudara: `snapped`, `scrollable`, dan `scrolled` untuk arah gulir terakhir."],
        ["Keadaan default di luar query", "Browser yang belum mendukung mengabaikan blok @container-nya. Jadi tulis tampilan normalnya lebih dulu, dan query hanya menambah keadaan khusus."],
      ),
      p("Status scroll-state: Chrome dan Edge sudah mendukung; Safari sedang mengimplementasikan dan Firefox belum mulai. Header yang berbayang hanya setelah menempel adalah showcase utamanya."),
      h("display: grid-lanes: masonry bawaan"),
      code(`
.galeri {
  display: grid;
  display: grid-lanes;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}`),
      parts(
        ["grid-lanes", "Item mengisi kolom demi kolom seperti papan Pinterest, bukan baris demi baris seperti grid biasa. Tinggi tiap item boleh berbeda-beda tanpa celah dipaksa."],
        ["Dulu bernama masonry", "Fitur lama yang dihidupkan kembali dengan nama dan model yang lebih selaras dengan grid."],
      ),
      note("grid-lanes masih eksperimental dan dukungan browsernya belum merata. Pola amannya sama: tulis `display: grid` biasa dulu, lalu tumpang dengan grid-lanes di dalam @supports (display: grid-lanes)."),
    ],
    troubles: [
      trouble("if() membuat properti hilang sama sekali", "Baris if() adalah satu-satunya nilai dan browser tidak mendukungnya.", "Nilai dibuang seluruhnya, bukan kembali ke cadangan.", "Tulis nilai biasa sebelum baris if() agar selalu ada yang berlaku."),
      trouble("Urutan stagger mulai dari elemen kedua", "Mengira sibling-index() mulai dari 0 seperti array.", "Padahal fungsi ini mulai dari 1 seperti :nth-child().", "Kalikan dengan sibling-index() apa adanya, atau kurangi 1 di dalam calc bila perlu mulai 0."),
    ],
    exercises: [
      ex("css-eksperimen-stagger", "fill_blank", "Stagger tanpa variabel", "Lengkapi supaya tiap item lebarnya bertambah 40px mengikuti urutannya, tanpa menulis --i satu per satu.", `<ul><li class="item">1</li><li class="item">2</li><li class="item">3</li></ul>`,
        `.item {\n  width: calc(___ * 40px);\n}`, `.item {\n  width: calc(sibling-index() * 40px);\n}`, [2], [rule(".item", "width: calc(sibling-index() * 40px)", "Lebar mengikuti urutan saudara")], ["Posisi saudara dibaca sibling-index()."]),
      ex("css-eksperimen-stuck", "fix_bug", "Tipe wadah yang salah", "Bayangan header tidak pernah muncul: wadahnya bertipe size, padahal query scroll-state butuh tipe scroll-state. Perbaiki.", `<div class="bar">Menu</div>`,
        `.bar {\n  container-type: size;\n}\n\n@container scroll-state(stuck: top) {\n  .bar { box-shadow: 0 4px 16px rgb(0 0 0 / .18); }\n}`, `.bar {\n  container-type: scroll-state;\n}\n\n@container scroll-state(stuck: top) {\n  .bar { box-shadow: 0 4px 16px rgb(0 0 0 / .18); }\n}`, [2], [rule(".bar", "container-type: scroll-state", "Wadah scroll-state"), has("scroll-state(stuck: top)", "Keadaan menempel di atas")], ["Query scroll-state membaca container-type: scroll-state."]),
    ],
  },
]);
