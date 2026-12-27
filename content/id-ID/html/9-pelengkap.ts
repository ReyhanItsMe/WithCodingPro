import { chapter, code, compare, demo, dom, ex, h, note, p, parts, steps, trouble } from "./kit";

export default chapter("HTML pelengkap", [
  {
    id: "html-script-modul", title: "script module, async, dan defer", summary: "Tiga cara berkas JavaScript dimuat: memblokir, ditunda, dan module yang selalu deferred.", minutes: 9, level: "intermediate",
    sources: ["script", "modules"],
    blocks: [
      p("Tag `<script>` punya empat cara pemuatan, dan bedanya menentukan kapan kode berjalan relatif terhadap HTML selesai dibaca. Di materi JavaScript kamu sudah bertemu module dari sisi import/export; di sini dari sisi tag-nya."),
      code(`<script src="app.js"></script>
<script defer src="app.js"></script>
<script async src="app.js"></script>
<script type="module" src="app.js"></script>`),
      parts(
        ["`<script src>` biasa", "Pemuatan **memblokir** parsing: browser berhenti membaca HTML, mengunduh dan menjalankan berkasnya, baru lanjut. Karena itu script klasik biasanya ditaruh di akhir `<body>`; kalau di `<head>`, elemen di bawahnya belum ada."],
        ["`defer`", "Berkas diunduh paralel selama HTML dibaca, tetapi **dijalankan setelah** dokumen selesai diurai, berurutan sesuai urutan tag."],
        ["`async`", "Diunduh paralel dan dijalankan **begitu selesai**, kapan pun itu. Urutan antarberkas tidak dijamin. Cocok untuk analytics yang berdiri sendiri."],
        ["`type=\"module\"`", "Selalu **deferred** secara bawaan, variabelnya terisolasi ke modul (tidak menumpuk di `window`), dan antar module script berjalan **berurutan**. Menambah `async` pada module membuatnya berjalan begitu selesai dimuat."],
      ),
      compare(
        `<script src="app.js"></script>`,
        `<script type="module" src="app.js"></script>`,
        "Yang kiri memblokir dan mengekspos variabelnya ke global. Yang kanan menunggu HTML selesai, terisolasi, dan bisa import/export.",
      ),
      note("Di materi JavaScript Lanjutan (Modul) kamu menulis import/export dalam berkas .js. Tag `type=\"module\"` adalah cara browser memuat berkas-berkas itu dari HTML."),
    ],
    troubles: [
      trouble("Script tidak menemukan elemennya", "Script berjalan sebelum elemen itu ada di DOM.", "Script klasik di `<head>`, atau async yang selesai lebih dulu.", "Pakai `type=\"module\"` atau `defer`, atau taruh script klasik di akhir `<body>`."),
      trouble("Urutan dua script tertukar", "async menjalankan berkas begitu selesai diunduh, bukan sesuai urutan tag.", "Dua berkas async dengan ukuran berbeda.", "Pakai `defer` atau module bila urutan itu penting."),
    ],
    exercises: [
      ex("html-script-waktu", "fill_blank", "Kapan script berjalan", "Lengkapi: analytics.js boleh berjalan kapan saja selesai dimuat, sedangkan aplikasi utama harus menunggu HTML selesai dibaca.",
        `<script ___ src="analytics.js"></script>\n<script type="___" src="utama.js"></script>`,
        `<script async src="analytics.js"></script>\n<script type="module" src="utama.js"></script>`,
        [1, 2],
        [dom("script[async]", "analytics berjalan begitu selesai"), dom('script[type="module"]', "aplikasi utama adalah module")],
        ["Boleh kapan saja berarti async.", "Menunggu HTML selesai berarti type=\"module\" (atau defer)."]),
      ex("html-script-head", "fix_bug", "Script di head terlalu cepat", "app.js mencari tombol #klik dan gagal karena script di head berjalan sebelum tombol ada. Perbaiki tanpa memindahkan tag-nya.",
        `<head>\n  <script src="app.js"></script>\n</head>\n<body>\n  <button id="klik">Klik</button>\n</body>`,
        `<head>\n  <script defer src="app.js"></script>\n</head>\n<body>\n  <button id="klik">Klik</button>\n</body>`,
        [2],
        [dom("script[defer]", "script ditunda sampai HTML selesai")],
        ["Tambahkan defer: unduh tetap paralel, jalan setelah dokumen selesai."]),
    ],
  },
  {
    id: "html-resource-hints", title: "Petunjuk memuat: preconnect dan preload", summary: "preconnect, dns-prefetch, preload, dan modulepreload memberi tahu browser lebih awal.", minutes: 8,
    sources: ["rel", "link"],
    blocks: [
      p("Browser menebak-nebak kebutuhanmu. Sedikit petunjuk di `<head>` membantunya memulai kerja lebih awal: buka koneksi ke origin penting, atau unduh berkas kritis sebelum gilirannya."),
      code(`<head>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" href="gaya.css" as="style">
  <link rel="preload" href="inter.woff2" as="font" type="font/woff2" crossorigin>
</head>`),
      parts(
        ["`rel=\"preconnect\"`", "Buka DNS, TLS, dan koneksi ke origin itu **sekarang**. Paling berguna untuk origin font dan API yang pasti dipakai."],
        ["`rel=\"dns-prefetch\"`", "Hanya DNS-nya yang diselesaikan lebih awal. Untuk origin yang mungkin dipakai nanti."],
        ["`rel=\"preload\" href=\"...\" as=\"style\"`", "Unduh berkas itu sekarang dengan prioritas tinggi. Atribut `as` wajib jujur: style, script, font, atau image, dan harus cocok dengan pemakaian aslinya."],
        ["`rel=\"modulepreload\"`", "Muat awal sebuah module script beserta dependensinya, sebelum tag module-nya sendiri diproses."],
      ),
      compare(
        `<link rel="preload" href="gaya.css">`,
        `<link rel="preload" href="gaya.css" as="style">`,
        "Tanpa `as`, browser mengunduhnya dua kali: sekali sebagai preload yang tidak dikenal jenisnya, sekali sebagai stylesheet sungguhan.",
      ),
      note("Petunjuk yang berlebihan justru merebut bandwidth dari yang kritis. Preconnect hanya untuk satu-dua origin yang benar-benar dipakai di awal halaman."),
    ],
    troubles: [
      trouble("Font di-preload tidak pernah terpakai", "Font dimuat dalam mode CORS; preload font tanpa `crossorigin` tidak cocok dengan permintaan aslinya.", "Preload font tidak berjodoh dengan stylesheet yang memintanya.", "Tambahkan `crossorigin` pada preload font."),
      trouble("Halaman malah lebih lambat", "Semua aset di-preload, jadi yang benar-benar kritis berebut.", "Terlalu banyak petunjuk prioritas tinggi.", "Preload hanya untuk satu-dua berkas yang menghalangi tampilan pertama."),
    ],
    exercises: [
      ex("html-hint-isi", "fill_blank", "Dua petunjuk", "Lengkapi: koneksi ke fonts.gstatic.com dibuka lebih awal, dan gaya.css diunduh sekarang sebagai style.",
        `<link rel="___" href="https://fonts.gstatic.com" crossorigin>\n<link rel="preload" href="gaya.css" ___="style">`,
        `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="preload" href="gaya.css" as="style">`,
        [1, 2],
        [dom('link[rel="preconnect"]', "Koneksi dibuka lebih awal"), dom('link[rel="preload"]', "Diunduh sekarang", { attr: ["as", "style"] })],
        ["Buka koneksi lebih awal berarti preconnect.", "Jenisnya ditulis di atribut as."]),
      ex("html-hint-font", "fix_bug", "Font tanpa crossorigin", "Font tidak pernah terpakai padahal sudah di-preload. Cari penyebabnya di atribut link-nya dan perbaiki.",
        `<link rel="preload" href="inter.woff2" as="font" type="font/woff2">`,
        `<link rel="preload" href="inter.woff2" as="font" type="font/woff2" crossorigin>`,
        [1],
        [dom('link[rel="preload"]', "Preload font", { attr: ["crossorigin", ""] })],
        ["Font selalu dimuat dengan CORS, jadi preload-nya juga butuh crossorigin."]),
    ],
  },
  {
    id: "html-manifest", title: "Manifest dan ikon aplikasi", summary: "link rel=manifest, manifest.webmanifest, apple-touch-icon, dan theme-color.", minutes: 8, level: "intermediate",
    sources: ["manifest", "link"],
    blocks: [
      p("Situs yang bisa \"dipasang\" ke home screen ponsel butuh satu berkas JSON kecil: **web app manifest**. Isinya nama aplikasi, ikon, warna, dan cara tampilnya saat dibuka dari ikon."),
      code(`<head>
  <link rel="manifest" href="manifest.webmanifest">
  <meta name="theme-color" content="#0f766e">
  <link rel="apple-touch-icon" href="ikon-180.png">
</head>`),
      code(`{
  "name": "Kedai Sabrina",
  "short_name": "Kedai",
  "start_url": ".",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#0f766e",
  "icons": [
    { "src": "ikon-192.png", "sizes": "192x192", "type": "image/png" }
  ]
}`),
      parts(
        ["`<link rel=\"manifest\">`", "Menunjuk berkas JSON manifest. Tanpa ikon 192px dan 512px, Chromium tidak menawarkan pemasangan."],
        ["`\"display\": \"standalone\"`", "Saat dibuka dari home screen, aplikasi tampil tanpa bilah alamat browser. Pilihan lain: `minimal-ui`, `fullscreen`, `browser`."],
        ["`<link rel=\"apple-touch-icon\">`", "Ikon home screen khusus iOS, yang tidak membaca manifest untuk ikon. Ukuran umum 180×180."],
        ["`<meta name=\"theme-color\">`", "Warna bilah status/alamat browser di ponsel, mengikuti tema situsmu."],
      ),
      note("Manifest saja belum membuat aplikasi offline. Untuk itu ada service worker, materi JavaScript Lanjutan (Service Worker dan halaman offline)."),
    ],
    troubles: [
      trouble("Browser tidak membaca manifest", "Berkas manifest 404 atau jalurnya salah.", "href manifest tidak sampai ke berkasnya, sering karena path absolut.", "Periksa alamat manifest di tab Network; pakai path relatif dari halaman."),
      trouble("Ikon home screen tetap generik di iPhone", "apple-touch-icon belum dipasang.", "iOS tidak memakai ikon dari manifest.", "Tambahkan `<link rel=\"apple-touch-icon\">` dengan ikon 180×180."),
    ],
    exercises: [
      ex("html-manifest-hubung", "fill_blank", "Hubungkan manifest", "Lengkapi rel kedua link: satu ke manifest aplikasi, satu khusus ikon home screen iOS.",
        `<link rel="___" href="manifest.webmanifest">\n<link rel="___" href="ikon-180.png">`,
        `<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="ikon-180.png">`,
        [1, 2],
        [dom('link[rel="manifest"]', "Manifest terhubung"), dom('link[rel="apple-touch-icon"]', "Ikon iOS terhubung")],
        ["Manifest aplikasi memakai rel=\"manifest\".", "Ikon home screen iOS memakai rel=\"apple-touch-icon\"."]),
      ex("html-manifest-jalur", "fix_bug", "Jalur yang terlalu absolut", "Tautan manifest memakai path dari root. Situs ini disajikan dari subfolder, jadi manifestnya tidak ketemu. Perbaiki jalurnya.",
        `<link rel="manifest" href="/manifest.webmanifest">`,
        `<link rel="manifest" href="manifest.webmanifest">`,
        [1],
        [dom('link[rel="manifest"]', "Manifest relatif", { attr: ["href", "manifest.webmanifest"] })],
        ["Path relatif terhadap halaman tetap bekerja di subfolder mana pun."]),
    ],
  },
  {
    id: "html-breadcrumb", title: "Breadcrumb", summary: "nav, ol, dan aria-current: jejak halaman yang terbaca urutannya.", minutes: 8,
    sources: ["breadcrumb", "a11y"],
    blocks: [
      p("Breadcrumb adalah jejak posisi: Beranda / Menu / Kopi Susu. Bukan sekadar teks miring, ia adalah daftar berurutan yang harus terbaca begitu oleh pengguna screen reader."),
      demo(`<nav aria-label="Breadcrumb">
  <ol>
    <li><a href="/">Beranda</a></li>
    <li><a href="/menu">Menu</a></li>
    <li aria-current="page">Kopi Susu</li>
  </ol>
</nav>`),
      parts(
        ["`<nav aria-label=\"Breadcrumb\">`", "Landmark yang bernama, agar mudah ditemukan dan dibedakan dari navigasi utama."],
        ["`<ol>` bukan `<ul>`", "Urutannya bermakna: dari yang umum ke yang spesifik. List bernomorlah yang jujur."],
        ["`aria-current=\"page\"`", "Pada item terakhir: halaman yang sedang dibuka. Tanda yang sama dipakai menu utama untuk halaman aktif."],
        ["Pemisah \"/\" adalah CSS", "Tulis pemisah dengan `li::before { content: \"/\"; }` pada CSS, bukan karakter di dalam teks tautan, agar tidak ikut dibacakan."],
      ),
      note("Di materi Bootstrap kamu membuat breadcrumb dengan component bawaannya; markup di sini adalah bahan mentahnya, dengan atribut aksesibilitas yang sama."),
    ],
    troubles: [
      trouble("Screen reader membacakan \"garis miring\" berulang kali", "Pemisah \"/\" ditulis sebagai teks di dalam tautan atau antar-item.", "Karakter pemisah ikut menjadi isi yang dibaca.", "Pindahkan pemisah ke CSS lewat `li::before`."),
      trouble("Semua item ditandai halaman aktif", "`aria-current=\"page\"` dipasang pada semua tautan.", "Menyalin markup tanpa memikirkan nilainya.", "Pasang hanya pada halaman yang sedang dibuka, item terakhir breadcrumb."),
    ],
    exercises: [
      ex("html-breadcrumb-isi", "fill_blank", "Lengkapi jejaknya", "Lengkapi nama landmark dan penanda halaman aktif pada breadcrumb ini.",
        `<nav ___="Breadcrumb">\n  <ol>\n    <li><a href="/">Beranda</a></li>\n    <li><a href="/menu">Menu</a></li>\n    <li ___="page">Kopi Susu</li>\n  </ol>\n</nav>`,
        `<nav aria-label="Breadcrumb">\n  <ol>\n    <li><a href="/">Beranda</a></li>\n    <li><a href="/menu">Menu</a></li>\n    <li aria-current="page">Kopi Susu</li>\n  </ol>\n</nav>`,
        [1, 5],
        [dom('nav[aria-label="Breadcrumb"]', "Landmark bernama Breadcrumb"), dom('[aria-current="page"]', "Halaman aktif", { text: "Kopi Susu" })],
        ["Landmark diberi nama lewat aria-label.", "Halaman yang sedang dibuka ditandai aria-current=\"page\"."]),
      ex("html-breadcrumb-soup", "replace_code", "Dari div menjadi breadcrumb", "Markup ini div dan span bertanda hubung. Ubah menjadi breadcrumb semantik: nav, ol, dan penanda halaman aktif.",
        `<div class="breadcrumb">\n  <a href="/">Beranda</a> / <a href="/menu">Menu</a> / <span>Kopi Susu</span>\n</div>`,
        `<nav aria-label="Breadcrumb">\n  <ol>\n    <li><a href="/">Beranda</a></li>\n    <li><a href="/menu">Menu</a></li>\n    <li aria-current="page">Kopi Susu</li>\n  </ol>\n</nav>`,
        [1, 2, 3],
        [dom("nav ol li", "Tiga langkah berurutan", { count: 3 }), dom('[aria-current="page"]', "Halaman aktif ditandai", { text: "Kopi Susu" })],
        ["Urutannya bermakna, jadi ol. Landmarknya nav bernama Breadcrumb."]),
    ],
  },
  {
    id: "html-devtools", title: "Memeriksa halaman di tab Elements", summary: "Panel Elements DevTools: DOM yang hidup, edit langsung, dan selector untuk menemukan elemen.", minutes: 9,
    sources: ["devtools"],
    blocks: [
      p("Tab **Elements** di DevTools (F12, atau Ctrl+Shift+I; di Mac Cmd+Option+I) menampilkan DOM halaman yang sedang berjalan — bukan berkas sumbernya. Apa pun yang diubah JavaScript ikut terlihat di sini, dari teks yang diganti sampai class yang ditambah."),
      steps(
        "Buka DevTools lalu tab Elements. Pohonnya adalah DOM saat ini; elemen yang digulir di halaman tersorot bersamaan.",
        "Klik ikon inspeksi di pojok kiri atas panel (atau Ctrl+Shift+C), lalu klik elemen di halaman. Panel melompat ke elemen itu dan membukakan Styles-nya.",
        "Klik dua kali teks atau nilai atribut untuk menyunting langsung di panel. Perubahan hanya berlaku di browsermu sekarang; reload mengembalikannya.",
      ),
      parts(
        ["Ctrl+F di panel Elements", "Cari teks, selector CSS seperti `#kirim` atau `.kartu`, bahkan XPath. Cara tercepat menemukan elemen yang kamu cari."],
        ["Edit as HTML", "Klik kanan elemen: ubah markupnya seutuhnya, hapus elemennya, duplikat, atau salin selector/XPath-nya."],
        ["Panel Computed", "Nilai CSS akhir setelah cascade. Aturan yang kalah tercoret; di sinilah kamu melihat kenapa warnanya bukan yang kamu tulis."],
        ["Sumber dan Elements berbeda", "Elements menunjukkan hasil akhir termasuk JavaScript. Untuk melihat kode sumber berkasnya, buka tab Sources (materi Debugging di JavaScript)."],
      ),
      code(`<section class="panel">
  <h2>Pesanan</h2>
  <button id="kirim">Kirim pesanan</button>
</section>`),
      p("Id dan class bukan hiasan: keduanya adalah pegangan yang membuat elemen bisa ditemukan lewat selector, oleh CSS, JavaScript, dan pencarian di panel Elements sekaligus."),
      note("Di materi React dan Frontend kamu memakai panel yang sama untuk memeriksa hasil render komponen. Kebiasaannya sama: lihat DOM-nya dulu, baru membaca kode sumbernya."),
    ],
    troubles: [
      trouble("Perubahan di Elements hilang", "Edit di DevTools tidak pernah ditulis ke berkas.", "Mengedit langsung di panel lalu reload.", "Semua edit hanya untuk sesi halaman itu. Salin hasilnya ke berkasmu."),
      trouble("Elemen tidak ketemu padahal ada di kode", "Elemen itu hasil render JavaScript, dan panel menampilkan DOM hidup.", "Mencari di berkas sumber, bukan di Elements.", "Panel Elements sudah berisi hasil akhirnya; cari di sana dengan Ctrl+F."),
    ],
    exercises: [
      ex("html-devtools-pegangan", "fill_blank", "Pegangan untuk dicari", "Lengkapi section dan tombol ini agar keduanya punya pegangan: class untuk section dan id untuk tombol.",
        `<section class="___">\n  <h2>Pesanan</h2>\n  <button ___="kirim">Kirim pesanan</button>\n</section>`,
        `<section class="panel">\n  <h2>Pesanan</h2>\n  <button id="kirim">Kirim pesanan</button>\n</section>`,
        [1, 3],
        [dom("#kirim", "Tombol bisa dicari dengan #kirim", { text: "Kirim pesanan" }), dom("section.panel", "Section punya class panel")],
        ["Tombol dicari satu-satu dengan id.", "Section dikelompokkan dengan class."]),
      ex("html-devtools-ganda", "fix_bug", "Id yang ganda", "Dua tombol punya id yang sama. Di panel Elements keduanya tersorot sebagai masalah: selector #kirim hanya menemukan yang pertama. Perbaiki id tombol kedua.",
        `<button id="kirim">Kirim</button>\n<button id="kirim">Batal</button>`,
        `<button id="kirim">Kirim</button>\n<button id="batal">Batal</button>`,
        [2],
        [dom("#kirim", "Satu id kirim", { count: 1 }), dom("#batal", "Tombol kedua id baru", { text: "Batal" })],
        ["Id harus unik sehalaman. Ganti yang kedua, misalnya menjadi batal."]),
    ],
  },
  {
    id: "html-deploy", title: "Menayangkan halaman ke GitHub Pages atau Netlify", summary: "Hosting statis gratis dan jebakan path absolut saat situs berada di subfolder.", minutes: 10,
    sources: ["ghpages", "netlify"],
    blocks: [
      p("Halaman HTML statis tidak butuh server khusus. Dua layanan gratis yang paling sering dipakai: **GitHub Pages** untuk repository, dan **Netlify** untuk drag-and-drop folder."),
      h("GitHub Pages"),
      steps(
        "Buat repository yang berisi index.html (dan asetnya), lalu push ke branch main.",
        "Di repository: Settings, lalu menu Pages. Pilih branch main dan folder /root.",
        "Situs terbit di alamat username.github.io/nama-repo/ dalam semenit. Nama berkas utamanya harus index.html di root repository.",
      ),
      h("Netlify"),
      steps(
        "Buka app.netlify.com dan seret folder proyekmu ke area Drop.",
        "Folder itu langsung terbit di subdomain acak yang bisa diganti namanya.",
        "Hubungkan ke repository Git bila ingin setiap push menerbitkan versi baru secara otomatis.",
      ),
      parts(
        ["`gambar/logo.png` (relatif)", "Mencari dari folder halaman ini berada. Aman di root domain maupun subfolder."],
        ["`/gambar/logo.png` (relatif dari root)", "Mencari dari akar domain. Di alamat username.github.io/repo/ ia menjadi username.github.io/gambar/logo.png — 404."],
        ["`index.html` di root", "Halaman yang dibuka pertama kali saat foldernya dibuka. Tanpa nama itu, pengunjung melihat daftar isi atau halaman kosong."],
        ["HTTPS otomatis", "Keduanya memberi sertifikat TLS gratis. Fitur browser seperti clipboard dan geolocation memang mensyaratkannya."],
      ),
      compare(
        `<img src="/gambar/logo.png" alt="Logo kedai">`,
        `<img src="gambar/logo.png" alt="Logo kedai">`,
        "Path absolut dari root rusak begitu situs disajikan dari subfolder seperti GitHub Pages project site. Path relatif tetap benar di mana pun.",
      ),
      note("Di materi Git kamu sudah push repository; langkah Pages di atas tinggal menyambung dari sana. Folder dengan index.html yang sama juga bisa diseret ke Netlify Drop untuk mencoba dalam hitungan detik."),
    ],
    troubles: [
      trouble("Semua gambar 404 setelah deploy, padahal lokal aman", "Path aset absolut dari root sementara situs berada di subfolder.", "Di localhost foldernya adalah root, jadi terlihat aman.", "Ganti semua src/href absolut menjadi relatif terhadap halaman."),
      trouble("Pengunjung melihat daftar berkas, bukan halaman", "Tidak ada index.html di root folder yang diterbitkan.", "Berkas utama bernama lain, atau ada di subfolder.", "Jadikan index.html sebagai pintu masuk di root, dan pilih folder yang benar di pengaturan Pages."),
    ],
    exercises: [
      ex("html-deploy-relatif", "fill_blank", "Path yang aman di subfolder", "Lengkapi href stylesheet dan src gambar dengan path relatif terhadap halaman.",
        `<link rel="stylesheet" href="___">\n<img src="___" alt="Logo kedai">`,
        `<link rel="stylesheet" href="gaya.css">\n<img src="gambar/logo.png" alt="Logo kedai">`,
        [1, 2],
        [dom('link[rel="stylesheet"]', "Stylesheet relatif", { attr: ["href", "gaya.css"] }), dom("img", "Gambar relatif", { attr: ["src", "gambar/logo.png"] })],
        ["Tanpa garis miring awal, path dihitung dari halaman ini."]),
      ex("html-deploy-absolut", "fix_bug", "Absolut yang rusak", "Dua path ini absolut dari root dan akan 404 di alamat subfolder GitHub Pages. Jadikan relatif.",
        `<link rel="stylesheet" href="/assets/gaya.css">\n<img src="/assets/logo.png" alt="Logo">`,
        `<link rel="stylesheet" href="assets/gaya.css">\n<img src="assets/logo.png" alt="Logo">`,
        [1, 2],
        [dom('link[rel="stylesheet"]', "Stylesheet relatif", { attr: ["href", "assets/gaya.css"] }), dom("img", "Gambar relatif", { attr: ["src", "assets/logo.png"] })],
        ["Buang garis miring di awal: assets/... relatif terhadap halaman."]),
    ],
  },
]);
