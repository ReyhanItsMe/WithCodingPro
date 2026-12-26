import { chapter, code, compare, css, demo, ex, h, has, html, lacks, list, note, p, parts, rule, steps, trouble } from "./kit";

const card = `<article class="kartu">
  <h2>Sabrina</h2>
  <p>Belajar membuat web.</p>
</article>`;

export default chapter("Kenalan dengan CSS", [
  {
    id: "css-dasar", title: "Apa itu CSS?", summary: "Tugas CSS dan cara membaca sebuah aturan.", minutes: 10,
    sources: ["what", "start"],
    blocks: [
      p("CSS adalah singkatan dari **Cascading Style Sheets**. HTML menyusun isi halaman, sedangkan CSS mengatur tampilannya: warna, ukuran, jarak, susunan, dan gerakan."),
      demo(`
.kartu {
  background: #1f2937;
  color: white;
  padding: 16px;
  border-radius: 12px;
}`, card),
      h("Bedah satu aturan"),
      parts(
        [".kartu", "**Selector.** Memilih elemen yang akan diatur. Titik berarti “elemen dengan class ini”."],
        ["{ }", "**Blok deklarasi.** Semua perubahan ditulis di dalamnya."],
        ["background: #1f2937;", "**Deklarasi.** Satu perubahan, terdiri dari properti dan nilai."],
        ["background", "**Properti.** Apa yang diubah. Di sini warna latar."],
        ["#1f2937", "**Nilai.** Diubah menjadi apa. Ini kode warna abu-abu gelap."],
        [":", "Pemisah antara properti dan nilai."],
        [";", "Penutup deklarasi. Jangan sampai lupa."],
        ["color: white", "Warna teks."],
        ["padding: 16px", "Jarak antara isi dan tepi kotak."],
        ["border-radius: 12px", "Membuat sudutnya melengkung."],
      ),
      h("Kenapa disebut “cascading”?"),
      p("Cascade berarti mengalir turun seperti air terjun. Beberapa aturan bisa mengenai elemen yang sama. Browser punya urutan tetap untuk memilih pemenangnya. Kalau semuanya setara, aturan yang ditulis terakhir menang."),
      demo(`
p { color: crimson; }
p { color: seagreen; }`, `<p>Teks ini hijau, karena aturan kedua ditulis terakhir.</p>`),
      h("Komentar"),
      code(`
/* Kartu di halaman depan */
.kartu {
  padding: 16px; /* jarak dalam */
}`),
      p("Teks di antara `/*` dan `*/` diabaikan browser. CSS tidak mengenal komentar `//`."),
      compare(`.kartu {\n  color = white\n  padding: 16px\n}`, `.kartu {\n  color: white;\n  padding: 16px;\n}`, "CSS memakai titik dua, bukan sama dengan, dan setiap deklarasi ditutup titik koma."),
      note("CSS tidak menampilkan pesan kesalahan. Baris yang salah dilewati diam-diam, dan aturan lainnya tetap berjalan."),
    ],
    troubles: [
      trouble("Unknown property name", "Browser tidak mengenal nama propertinya.", "Salah ketik, misalnya `colr` atau `backgroud`.", "Samakan ejaannya. Editor biasanya memberi saran saat kamu mengetik."),
      trouble("Satu baris tidak berpengaruh, baris setelahnya juga tidak", "Dua deklarasi terbaca sebagai satu.", "Titik koma di baris sebelumnya hilang.", "Tambahkan `;` di akhir setiap deklarasi."),
    ],
    exercises: [
      ex("css-fill-padding", "fill_blank", "Beri ruang di dalam kartu", "Isi properti untuk jarak antara isi dan tepi kartu.", card,
        `.kartu {\n  background: #1f2937;\n  color: white;\n  ___: 16px;\n}`, `.kartu {\n  background: #1f2937;\n  color: white;\n  padding: 16px;\n}`, [4],
        [css(".kartu", "padding-top", ["16px"], "Kartu punya jarak dalam 16px")], ["Properti ini mengatur ruang di dalam kotak.", "Namanya diawali huruf p."], 15),
      ex("css-fix-ejaan", "fix_bug", "Warna yang tidak muncul", "Teks seharusnya hijau, tetapi browser mengabaikan aturannya.", card,
        `.kartu {\n  padding: 16px;\n  colr: lightgreen;\n}`, `.kartu {\n  padding: 16px;\n  color: lightgreen;\n}`, [3],
        [css(".kartu", "color", ["lightgreen"], "Warna teks kartu lightgreen")], ["Baca nama propertinya huruf demi huruf."]),
      ex("css-hapus-timpa", "delete_code", "Aturan yang menimpa", "Kartu harus terlihat. Hapus satu baris yang menyembunyikannya.", card,
        `.kartu {\n  display: block;\n  padding: 16px;\n  display: none;\n}`, `.kartu {\n  display: block;\n  padding: 16px;\n}`, [4],
        [css(".kartu", "display", ["block"], "Kartu tampil"), css(".kartu", "padding-top", ["16px"], "Jarak 16px tetap ada")], ["Jika satu properti ditulis dua kali, yang terakhir menang."]),
    ],
  },
  {
    id: "css-pasang", title: "Memasang CSS", summary: "Tiga cara menghubungkan CSS ke HTML, dan cara memeriksanya.", minutes: 10,
    sources: ["start", "validator"],
    blocks: [
      p("Ada tiga tempat untuk menulis CSS. Untuk hampir semua halaman, pakai cara pertama."),
      h("1. File terpisah"),
      html(`
<!-- index.html -->
<head>
  <meta charset="utf-8">
  <title>Kedai Sabrina</title>
  <link rel="stylesheet" href="gaya.css">
</head>`),
      code(`
/* gaya.css */
body {
  font-family: system-ui, sans-serif;
}`),
      parts(
        ["<link>", "Menghubungkan halaman ke file lain. Ditulis di `<head>`."],
        [`rel="stylesheet"`, "Memberi tahu bahwa file itu berisi CSS. Tanpa ini, file tidak dipakai."],
        [`href="gaya.css"`, "Alamat filenya, dihitung dari letak file HTML."],
      ),
      p("Satu file CSS bisa dipakai semua halaman. Browser juga menyimpannya, jadi halaman berikutnya terbuka lebih cepat."),
      h("2. Elemen style"),
      html(`
<head>
  <style>
    h1 { color: teal; }
  </style>
</head>`),
      p("Berlaku untuk satu halaman saja. Cocok untuk percobaan kecil."),
      h("3. Atribut style"),
      html(`<p style="color: teal; font-weight: bold">Buka setiap hari.</p>`),
      p("Berlaku untuk satu elemen dan mengalahkan aturan dari file. Sulit dirawat, jadi pakai hanya kalau nilainya memang dihitung program."),
      h("Langkah membuat proyek pertama"),
      steps("Buat folder `kedai`.", "Buat `index.html` dan `gaya.css` di folder itu.", "Hubungkan dengan `<link>`.", "Simpan kedua file, lalu muat ulang halaman di browser."),
      h("Memeriksa dengan alat pengembang"),
      p("Di Chrome, Edge, atau Firefox desktop, klik kanan elemen lalu pilih **Inspect**. Panel Styles menampilkan semua aturan yang mengenai elemen itu."),
      list("Aturan yang dicoret kalah dari aturan lain.", "Tanda peringatan berarti nama atau nilainya tidak dikenal.", "Kotak centang di samping deklarasi bisa dimatikan untuk percobaan.", "Tab Computed menampilkan nilai akhir setiap properti."),
      note("Perubahan di alat pengembang hilang saat halaman dimuat ulang. Salin hasilnya ke file CSS-mu."),
    ],
    troubles: [
      trouble("Halaman tetap polos", "File CSS tidak termuat.", "Nama atau letak file di `href` tidak sama, atau `rel=\"stylesheet\"` lupa ditulis.", "Buka tab Network di alat pengembang. File dengan status 404 berarti alamatnya salah."),
      trouble("Perubahan CSS tidak terlihat", "Browser memakai file lama.", "File belum disimpan atau masih tersimpan di cache.", "Simpan file, lalu muat ulang dengan Ctrl + Shift + R."),
    ],
    exercises: [
      { id: "css-pasang-link", mode: "fill_blank", lang: "html", title: "Hubungkan file CSS", brief: "Lengkapi supaya halaman memakai file `gaya.css`.",
        starter: `<head>\n  <title>Kedai Sabrina</title>\n  <link rel="___" ___="gaya.css">\n</head>`, solution: `<head>\n  <title>Kedai Sabrina</title>\n  <link rel="stylesheet" href="gaya.css">\n</head>`, mark: [3],
        checks: [{ kind: "dom", selector: "link[rel='stylesheet'][href='gaya.css']", label: "Halaman terhubung ke gaya.css", count: 1 }], hints: ["`rel` berisi jenis hubungannya: lembar gaya, dalam bahasa Inggris.", "Alamat file memakai atribut yang sama dengan tautan."], xp: 20 },
      ex("css-pasang-pindah", "scratch", "Pindahkan dari atribut style", "Paragraf tadinya memakai `style=\"color: teal; padding: 12px\"`. Tulis ulang sebagai aturan untuk class `info`.", `<p class="info">Buka setiap hari.</p>`,
        ``, `.info {\n  color: teal;\n  padding: 12px;\n}`, [],
        [rule(".info", "color: teal", "Warna teks teal"), rule(".info", "padding: 12px", "Jarak dalam 12px")], ["Awali dengan `.info` lalu kurung kurawal.", "Setiap deklarasi ditutup titik koma."], 25),
    ],
  },
  {
    id: "css-tiga", title: "CSS lama, CSS3, dan sekarang", summary: "Apa arti CSS3, dan cara tahu suatu fitur aman dipakai.", minutes: 9,
    sources: ["snapshot", "css", "baseline"],
    blocks: [
      p("Kamu akan sering mendengar istilah CSS3. Artinya sedikit berbeda dari HTML5, karena CSS3 bukan satu versi yang dirilis sekaligus."),
      h("Perjalanan singkat"),
      parts(
        ["CSS 1 (1996)", "Warna, huruf, dan jarak dasar."],
        ["CSS 2 (1998)", "Posisi, `z-index`, dan jenis media."],
        ["CSS 2.1 (2011)", "Versi 2 yang dirapikan. Inilah versi terakhir berbentuk satu dokumen."],
        ["CSS 3", "CSS dipecah menjadi modul: warna, selector, media query, flexbox, animasi, dan lainnya. Setiap modul berkembang sendiri."],
        ["Sekarang", "Cukup disebut CSS. Modulnya punya tingkat masing-masing, misalnya Selectors 4 atau Color 5."],
      ),
      note("W3C menyatakan tidak ada CSS4. Setiap tahun W3C menerbitkan ringkasan modul yang stabil. Yang terbaru adalah CSS Snapshot 2026."),
      h("Yang dibawa CSS3"),
      parts(
        ["Hiasan", "`border-radius`, `box-shadow`, `text-shadow`, gradien, dan warna transparan."],
        ["Huruf", "`@font-face` untuk memakai font sendiri."],
        ["Gerakan", "`transform`, `transition`, dan `@keyframes`."],
        ["Tata letak", "Flexbox, Grid, dan kolom teks."],
        ["Layar", "Media query untuk ukuran dan kemampuan perangkat."],
        ["Selector", "`:nth-child()`, `:not()`, dan selector atribut yang lebih lengkap."],
      ),
      h("Yang datang setelahnya"),
      p("Variabel, `clamp()`, container query, `:has()`, nesting, `@layer`, dan warna `oklch()`. Semua dibahas di materi ini."),
      h("Contoh perbedaannya"),
      compare(`/* Dulu: satu gambar untuk tiap sudut */\n.kotak {\n  background: url("sudut-kiri.png") no-repeat;\n}`, `.kotak {\n  border-radius: 12px;\n}`, "Sudut melengkung dulu membutuhkan empat gambar dan beberapa elemen tambahan."),
      h("Apakah aman dipakai?"),
      p("Tidak semua browser menerima fitur baru bersamaan. Label **Baseline** di MDN dan web.dev meringkasnya."),
      parts(
        ["Widely available", "Sudah ada di Chrome, Edge, Firefox, dan Safari selama minimal 30 bulan. Aman dipakai."],
        ["Newly available", "Sudah ada di versi terbaru semua browser itu. Siapkan tampilan cadangan."],
        ["Limited availability", "Belum ada di semua browser. Pakai hanya sebagai tambahan."],
      ),
      h("Awalan browser"),
      code(`
.kartu {
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}`),
      p("Dulu browser memakai awalan seperti `-webkit-` dan `-moz-` untuk fitur percobaan. Sekarang jarang dibutuhkan. Kalau memakainya, tulis versi tanpa awalan paling akhir."),
    ],
    troubles: [
      trouble("Tampilan rusak hanya di browser lama", "Browser itu melewati baris yang tidak dikenalnya.", "Fitur baru dipakai tanpa cadangan.", "Tulis nilai lama lebih dulu, lalu nilai baru di bawahnya. Browser lama memakai yang pertama."),
    ],
    exercises: [
      ex("css-tiga-cadangan", "replace_code", "Siapkan cadangan", "Tambahkan `background: #2563eb;` sebagai cadangan **sebelum** baris `oklch()`.", `<p class="tombol">Pesan</p>`,
        `.tombol {\n  color: white;\n  background: oklch(55% 0.22 262);\n}`, `.tombol {\n  color: white;\n  background: #2563eb;\n  background: oklch(55% 0.22 262);\n}`, [3],
        [has("background: #2563eb; background: oklch(55% 0.22 262)", "Cadangan ditulis tepat sebelum oklch")], ["Browser memakai nilai terakhir yang dikenalnya."], 20),
      ex("css-tiga-awalan", "delete_code", "Awalan yang tidak perlu", "`border-radius` sudah lama didukung semua browser. Hapus dua baris berawalan.", `<p class="kotak">Halo</p>`,
        `.kotak {\n  -webkit-border-radius: 12px;\n  -moz-border-radius: 12px;\n  border-radius: 12px;\n  border: 1px solid gray;\n}`, `.kotak {\n  border-radius: 12px;\n  border: 1px solid gray;\n}`, [2, 3],
        [lacks(["-webkit-border-radius", "-moz-border-radius"], "Tidak ada lagi awalan"), rule(".kotak", "border-radius: 12px", "border-radius tetap ada")], ["Sisakan versi tanpa awalan."], 15),
    ],
  },
]);
