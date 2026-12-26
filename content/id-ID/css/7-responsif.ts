import { chapter, code, compare, demo, ex, h, html, lacks, list, note, p, parts, rule, steps, trouble, within } from "./kit";

export default chapter("Responsif dan media query", [
  {
    id: "css-responsif", title: "Halaman untuk semua layar", summary: "Mulai dari layar HP, lalu melebar.", minutes: 9,
    sources: ["design", "media"],
    blocks: [
      p("Desain responsif berarti satu halaman menyesuaikan diri dengan layar apa pun. Kamu tidak perlu membuat versi HP dan desktop secara terpisah."),
      h("Syarat pertama"),
      html(`<meta name="viewport" content="width=device-width, initial-scale=1">`),
      p("Tanpa baris ini di `<head>`, HP berpura-pura selebar sekitar 980px lalu mengecilkan halaman. Semua media query pun meleset."),
      h("Biarkan menyesuaikan sendiri"),
      p("Banyak hal sudah responsif tanpa media query. Coba ini lebih dulu:"),
      list("`max-width: 100%` pada gambar.", "`max-width` untuk wadah, bukan `width` tetap.", "`flex-wrap: wrap` untuk deretan tombol.", "`repeat(auto-fit, minmax(…, 1fr))` untuk kartu.", "`clamp()` untuk ukuran huruf dan jarak."),
      h("Mobile first"),
      demo(`
.daftar { display: grid; gap: 8px; }
.daftar > div { background: teal; color: white; padding: 16px; }

@media (width >= 600px) {
  .daftar { grid-template-columns: 1fr 1fr; }
}
@media (width >= 900px) {
  .daftar { grid-template-columns: repeat(4, 1fr); }
}`, `<div class="daftar">\n  <div>Kopi</div><div>Teh</div><div>Roti</div><div>Kue</div>\n</div>`, [360, 700, 1000]),
      steps("Tulis gaya untuk layar kecil tanpa media query.", "Lebarkan jendela sampai susunannya terlihat janggal.", "Tambahkan media query di titik itu.", "Ulangi sampai layar terlebar."),
      p("Aturan dasar berlaku untuk semua layar, dan media query hanya menambah. Kodenya lebih pendek, dan HP tidak perlu membatalkan aturan desktop."),
      compare(`.daftar { grid-template-columns: repeat(4, 1fr); }\n@media (width < 900px) { .daftar { grid-template-columns: 1fr 1fr; } }\n@media (width < 600px) { .daftar { grid-template-columns: 1fr; } }`, `.daftar { display: grid; }\n@media (width >= 600px) { .daftar { grid-template-columns: 1fr 1fr; } }\n@media (width >= 900px) { .daftar { grid-template-columns: repeat(4, 1fr); } }`, "Keduanya berjalan. Mobile first dimulai dari susunan paling sederhana dan tidak perlu saling membatalkan."),
      h("Memilih titik perubahan"),
      p("Titik ini disebut **breakpoint**. Jangan mengikuti merek HP, karena ukurannya terus berganti. Ikuti isinya: ubah susunan saat mulai terlihat sesak atau terlalu kosong. Titik di sekitar 600px dan 900px sering cocok sebagai awal."),
      h("Ukuran sentuhan"),
      p("Tombol dan tautan perlu cukup besar untuk jari. WCAG 2.2 menetapkan minimal 24 × 24px pada tingkat AA. Ukuran sekitar 44 sampai 48px jauh lebih nyaman."),
      code(`
.tombol {
  min-height: 48px;
  padding-inline: 1.25rem;
}`),
    ],
    troubles: [
      trouble("Halaman bisa digeser ke samping di HP", "Ada elemen yang lebih lebar dari layar.", "Lebar tetap, gambar besar, `100vw`, atau kata yang sangat panjang.", "Cari elemennya dengan `* { outline: 1px solid red; }`, lalu batasi lebarnya."),
      trouble("Media query tidak bereaksi di HP", "HP memakai lebar palsu.", "Meta viewport tidak ada.", "Tambahkan `<meta name=\"viewport\" …>` di `<head>`."),
    ],
    exercises: [
      ex("css-responsif-dua", "scratch", "Dari satu ke dua kolom", "`.daftar` memakai grid satu kolom. Mulai lebar `600px`, ubah `grid-template-columns` menjadi `1fr 1fr`.", `<div class="daftar"><p>Kopi</p><p>Teh</p></div>`,
        ``, `.daftar {\n  display: grid;\n}\n\n@media (width >= 600px) {\n  .daftar {\n    grid-template-columns: 1fr 1fr;\n  }\n}`, [], [rule(".daftar", "display: grid", "Memakai grid"), within(["@media (width >= 600px)", "@media (min-width: 600px)"], ".daftar", ["grid-template-columns: 1fr 1fr", "grid-template-columns: repeat(2, 1fr)"], "Dua kolom mulai 600px")], ["Tulis aturan dasar dulu, baru `@media`."], 35),
      ex("css-responsif-lebar", "replace_code", "Lebar yang kaku", "Kartu keluar dari layar HP. Ganti `width` supaya 500px menjadi batas maksimal.", `<div class="kartu">Kedai Sabrina</div>`,
        `.kartu {\n  width: 500px;\n  background: white;\n}`, `.kartu {\n  max-width: 500px;\n  background: white;\n}`, [2], [rule(".kartu", "max-width: 500px", "Batas maksimal 500px"), lacks("{ width: 500px", "Tidak ada lebar tetap")], ["Tambahkan `max-` di depannya."], 15),
    ],
  },
  {
    id: "css-media", title: "Menulis media query", summary: "Jenis media, syarat ukuran, dan penggabungannya.", minutes: 11,
    sources: ["media", "design"],
    blocks: [
      p("Media query menjalankan CSS hanya saat syaratnya terpenuhi."),
      code(`
@media screen and (width >= 600px) {
  .menu {
    display: flex;
  }
}`),
      parts(
        ["@media", "Awal media query."],
        ["screen", "Jenis media. Boleh dihilangkan. Lainnya `print` dan `all`."],
        ["and", "Kedua syarat harus terpenuhi."],
        ["(width >= 600px)", "Syaratnya: lebar layar minimal 600px. Selalu di dalam kurung."],
        [".menu { … }", "Aturan biasa. Berlaku hanya kalau syaratnya benar."],
      ),
      h("Dua cara menulis ukuran"),
      parts(
        ["(width >= 600px)", "Cara baru. Mulai dari 600px ke atas."],
        ["(min-width: 600px)", "Cara lama, artinya sama. Masih banyak dipakai."],
        ["(width < 600px)", "Di bawah 600px."],
        ["(max-width: 599.98px)", "Cara lama untuk “di bawah 600px”."],
        ["(600px <= width < 900px)", "Di antara keduanya."],
      ),
      demo(`
p { background: firebrick; color: white; padding: 16px; margin: 0; }
@media (600px <= width < 900px) { p { background: darkgoldenrod; } }
@media (width >= 900px) { p { background: darkgreen; } }`, `<p>Merah: sempit. Kuning: sedang. Hijau: lebar.</p>`, [400, 700, 1000]),
      h("Menggabungkan syarat"),
      parts(
        ["and", "Semua syarat harus benar."],
        [", (koma)", "Salah satu cukup."],
        ["or", "Sama dengan koma, tetapi untuk syarat di dalam kurung: `(…) or (…)`."],
        ["not", "Kebalikannya."],
      ),
      code(`
@media (width >= 600px) and (orientation: landscape) { … }
@media (width >= 900px), print { … }
@media not (hover: hover) { … }`),
      h("Media query di HTML"),
      html(`
<link rel="stylesheet" href="cetak.css" media="print">
<picture>
  <source srcset="lebar.webp" media="(width >= 800px)">
  <img src="kecil.webp" alt="Suasana kedai">
</picture>`),
      p("File CSS dengan `media` yang tidak cocok tetap diunduh, tetapi dengan prioritas rendah."),
      h("Letaknya di file"),
      p("Media query tidak menambah specificity. Aturan di dalamnya hanya menang kalau ditulis **setelah** aturan dasarnya."),
      compare(`@media (width >= 600px) { .menu { display: flex; } }\n.menu { display: block; }`, `.menu { display: block; }\n@media (width >= 600px) { .menu { display: flex; } }`, "Di versi pertama, `block` ditulis terakhir, jadi selalu menang."),
      note("Variabel CSS tidak bisa dipakai di syarat media query. Tulis angkanya langsung."),
    ],
    troubles: [
      trouble("Isi media query tidak pernah berlaku", "Syaratnya tidak terbaca atau tertimpa.", "Spasi setelah `and` hilang, kurungnya kurang, atau ditulis sebelum aturan dasar.", "Tulis `and (…)` dengan spasi, dan taruh di bawah aturan dasarnya."),
    ],
    exercises: [
      ex("css-media-urutan", "fix_bug", "Selalu tertimpa", "Pindahkan media query ke bawah aturan dasarnya.", `<nav class="menu"><a href="/">Beranda</a> <a href="/menu">Menu</a></nav>`,
        `@media (width >= 600px) {\n  .menu {\n    display: flex;\n  }\n}\n\n.menu {\n  display: block;\n}`, `.menu {\n  display: block;\n}\n\n@media (width >= 600px) {\n  .menu {\n    display: flex;\n  }\n}`, [1, 5, 7], [{ kind: "source", pattern: "display\\s*:\\s*block[\\s\\S]*@media[\\s\\S]*display\\s*:\\s*flex", label: "Media query ditulis setelah aturan dasar" }], ["Potong seluruh blok `@media`, lalu tempel di paling bawah."]),
      ex("css-media-rentang", "fill_blank", "Hanya layar sedang", "Berlaku mulai 600px sampai sebelum 900px.", `<p class="info">Halo</p>`,
        `@media (600px ___ width ___ 900px) {\n  .info {\n    background: gold;\n  }\n}`, `@media (600px <= width < 900px) {\n  .info {\n    background: gold;\n  }\n}`, [1], [within("@media (600px <= width < 900px)", ".info", "background: gold", "Rentang 600 sampai 900px")], ["Yang pertama termasuk 600: `<=`.", "Yang kedua tidak termasuk 900: `<`."], 25),
    ],
  },
  {
    id: "css-media-fitur", title: "Media query selain ukuran", summary: "Sentuhan, pilihan pengunjung, cetak, dan @supports.", minutes: 10, level: "intermediate",
    sources: ["media", "supports", "reduced"],
    blocks: [
      p("Media query bukan hanya soal lebar. Kamu bisa menanyakan cara pengunjung memakai perangkat dan pilihan di pengaturannya."),
      h("Kursor atau jari"),
      code(`
@media (hover: hover) and (pointer: fine) {
  .kartu:hover { background: whitesmoke; }
}

@media (pointer: coarse) {
  .tombol { min-height: 48px; }
}`),
      parts(
        ["hover: hover", "Alat utamanya bisa menyorot, seperti mouse. Mencegah efek hover tersangkut di layar sentuh."],
        ["pointer: fine", "Penunjuk yang teliti, seperti mouse."],
        ["pointer: coarse", "Penunjuk kasar, seperti jari."],
      ),
      h("Pilihan pengunjung"),
      parts(
        ["prefers-color-scheme: dark", "Memakai mode gelap."],
        ["prefers-reduced-motion: reduce", "Meminta gerakan dikurangi. Penting bagi orang yang mudah pusing."],
        ["prefers-contrast: more", "Meminta kontras lebih tinggi."],
        ["forced-colors: active", "Memakai warna paksaan sistem, seperti mode kontras tinggi di Windows."],
      ),
      h("Bentuk layar"),
      parts(["orientation: landscape", "Layar lebih lebar daripada tinggi. `portrait` sebaliknya."], ["height < 500px", "Layar pendek, misalnya HP yang dimiringkan."], ["aspect-ratio >= 16/9", "Perbandingan lebar dan tinggi."], ["resolution >= 2dppx", "Layar rapat."]),
      h("Tampilan cetak"),
      code(`
@media print {
  nav, .tombol { display: none; }
  body { color: black; background: white; font-size: 12pt; }
  a[href^="http"]::after { content: " (" attr(href) ")"; }
  .kartu { break-inside: avoid; }
}`),
      parts(["break-inside: avoid", "Kartu tidak terpotong di antara dua halaman."], ["attr(href)", "Menuliskan alamat tautan, karena kertas tidak bisa diklik."]),
      p("Lihat hasilnya dengan Ctrl + P di browser."),
      h("Menanyakan kemampuan browser"),
      demo(`
.kaca { background: #334155; color: white; padding: 16px; }
@supports (backdrop-filter: blur(4px)) {
  .kaca { background: darkgreen; }
}`, `<p class="kaca">Hijau kalau browsermu mendukung backdrop-filter.</p>`),
      parts(
        ["@supports (…)", "Benar kalau browser mengenal properti dan nilainya."],
        ["@supports not (…)", "Benar kalau tidak mengenalnya."],
        ["@supports selector(:has(a))", "Menanyakan selector."],
      ),
      note("Mulai dari tampilan yang berjalan di mana saja, lalu tambahkan yang lebih bagus di dalam `@supports`. Cara ini disebut **progressive enhancement**."),
    ],
    troubles: [
      trouble("Efek hover menempel setelah diketuk di HP", "Browser HP meniru hover saat layar disentuh.", "`:hover` ditulis tanpa syarat.", "Bungkus dengan `@media (hover: hover)`."),
    ],
    exercises: [
      ex("css-media-hover", "scratch", "Hover hanya untuk mouse", "Di dalam media query `hover: hover`, beri `.kartu:hover` latar `gold`.", `<div class="kartu">Kopi</div>`,
        ``, `@media (hover: hover) {\n  .kartu:hover {\n    background: gold;\n  }\n}`, [], [within("@media (hover: hover)", ".kartu:hover", ["background: gold", "background-color: gold"], "Hover berada di dalam media query")], ["Kata `hover` ditulis dua kali di syaratnya."], 25),
      ex("css-media-cetak", "fill_blank", "Siap dicetak", "Sembunyikan menu hanya saat halaman dicetak.", `<nav>Menu</nav>\n<p>Isi</p>`,
        `@media ___ {\n  nav {\n    display: ___;\n  }\n}`, `@media print {\n  nav {\n    display: none;\n  }\n}`, [1, 3], [within("@media print", "nav", "display: none", "Menu hilang saat dicetak")], ["Kata Inggris untuk “cetak”."], 15),
    ],
  },
  {
    id: "css-container", title: "Container query", summary: "Komponen yang menyesuaikan dengan wadahnya.", minutes: 10, level: "intermediate",
    sources: ["container", "baseline"],
    blocks: [
      p("Media query melihat lebar **layar**. Padahal kartu yang sama bisa berada di kolom lebar atau di sisi yang sempit. Container query melihat lebar **wadahnya**."),
      demo(`
.wadah { container-type: inline-size; margin-bottom: 12px; }
.sempit { width: 200px; }
.kartu { display: grid; gap: 8px; background: white; padding: 12px; }
.foto { background: teal; min-height: 50px; }

@container (width >= 300px) {
  .kartu { grid-template-columns: 90px 1fr; }
}`, `<div class="wadah sempit"><div class="kartu"><div class="foto"></div><div>Kartu di wadah sempit</div></div></div>\n<div class="wadah"><div class="kartu"><div class="foto"></div><div>Kartu di wadah lebar</div></div></div>`, [360, 700]),
      parts(
        ["container-type: inline-size", "Menjadikan elemen sebagai wadah yang lebarnya bisa ditanya."],
        ["@container (width >= 300px)", "Berlaku kalau wadah terdekat selebar 300px atau lebih."],
        [".kartu", "Harus berada **di dalam** wadah. Wadah tidak bisa mengatur dirinya sendiri dengan query ini."],
      ),
      p("Kedua kartu memakai HTML dan CSS yang sama. Yang berbeda hanya lebar wadahnya."),
      h("Memberi nama wadah"),
      code(`
.samping {
  container: sisi / inline-size;
}

@container sisi (width >= 400px) {
  .kartu { font-size: 1.25rem; }
}`),
      parts(["container: sisi / inline-size", "Singkatan `container-name` dan `container-type`."], ["@container sisi (…)", "Hanya menanyakan wadah bernama `sisi`, bukan wadah terdekat."]),
      h("Satuan wadah"),
      parts(["cqi", "1% lebar wadah. Seperti `vw`, tetapi untuk wadah."], ["cqb", "1% tinggi wadah, kalau `container-type: size`."]),
      demo(`
.wadah { container-type: inline-size; background: white; margin-bottom: 8px; }
.kecil { width: 50%; }
.wadah p { font-size: clamp(0.9rem, 8cqi, 2.2rem); margin: 0; }`, `<div class="wadah kecil"><p>Mengikuti wadah</p></div>\n<div class="wadah"><p>Mengikuti wadah</p></div>`),
      h("Media atau container?"),
      list("Susunan seluruh halaman: media query.", "Komponen yang dipakai di banyak tempat: container query.", "Pilihan pengunjung, cetak, dan jenis penunjuk: media query."),
      note("Container query sudah Baseline Widely available sejak Agustus 2025, jadi aman dipakai."),
    ],
    troubles: [
      trouble("@container tidak berpengaruh", "Tidak ada wadah yang bisa ditanya.", "`container-type` belum ditulis di induknya, atau ditulis di elemen yang sama dengan yang diatur.", "Pasang `container-type: inline-size` pada induknya."),
      trouble("Wadah tiba-tiba menjadi sangat sempit", "Lebar wadah tidak lagi mengikuti isinya.", "`container-type` dipasang pada elemen yang lebarnya ditentukan isi, misalnya `inline-block`.", "Pasang pada elemen blok yang memenuhi induknya."),
    ],
    exercises: [
      ex("css-container-wadah", "fix_bug", "Wadah yang belum terdaftar", "Tambahkan satu baris di `.wadah` supaya query-nya bekerja.", `<div class="wadah"><div class="kartu"><b>Foto</b><span>Kopi</span></div></div>`,
        `.wadah {\n  background: white;\n}\n\n@container (width >= 300px) {\n  .kartu {\n    display: flex;\n  }\n}`, `.wadah {\n  background: white;\n  container-type: inline-size;\n}\n\n@container (width >= 300px) {\n  .kartu {\n    display: flex;\n  }\n}`, [2], [rule(".wadah", ["container-type: inline-size", "container-type: size"], "Wadah terdaftar")], ["Properti `container-type`, untuk lebar saja."]),
      ex("css-container-kartu", "scratch", "Kartu mandiri", "Jadikan `.wadah` container. Saat lebarnya minimal `400px`, `.kartu` memakai `display: flex`.", `<div class="wadah"><div class="kartu"><b>Foto</b><span>Kopi</span></div></div>`,
        ``, `.wadah {\n  container-type: inline-size;\n}\n\n@container (width >= 400px) {\n  .kartu {\n    display: flex;\n  }\n}`, [], [rule(".wadah", "container-type: inline-size", "Wadah terdaftar"), within(["@container (width >= 400px)", "@container (min-width: 400px)"], ".kartu", "display: flex", "Flex mulai 400px")], ["Penulisannya mirip `@media`, tetapi `@container`."], 35),
    ],
  },
]);
