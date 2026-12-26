import { chapter, code, compare, demo, ex, h, lacks, list, note, p, parts, rule, trouble } from "./kit";

const row = `<div class="baris">
  <div>Satu</div>
  <div>Dua</div>
  <div>Tiga</div>
</div>`;
const look = `.baris > div { background: teal; color: white; padding: 10px; }`;

export default chapter("Tata letak", [
  {
    id: "css-display", title: "Display dan aliran halaman", summary: "Blok, sebaris, dan cara menyembunyikan elemen.", minutes: 9,
    sources: ["box", "webdev"],
    blocks: [
      p("Tanpa pengaturan apa pun, elemen mengalir dari atas ke bawah. Blok menempati satu baris penuh, sedangkan elemen sebaris berjajar seperti kata."),
      demo(`
.a { display: block; background: gold; }
.b { display: inline; background: skyblue; width: 200px; }
.c { display: inline-block; background: lightgreen; width: 120px; padding: 8px; }`, `<span class="a">block</span>\n<span class="b">inline</span>\n<span class="b">inline</span>\n<span class="c">inline-block</span>\n<span class="c">inline-block</span>`),
      parts(
        ["block", "Memenuhi lebar induk dan mulai di baris baru. Bisa diatur ukurannya."],
        ["inline", "Selebar isinya. `width`, `height`, dan margin atas-bawah diabaikan."],
        ["inline-block", "Berjajar seperti teks, tetapi ukurannya bisa diatur."],
        ["flex", "Anak-anaknya disusun dalam satu arah."],
        ["grid", "Anak-anaknya disusun dalam baris dan kolom."],
        ["flow-root", "Blok yang mengurung margin dan `float` isinya."],
        ["contents", "Kotaknya hilang, tetapi anak-anaknya tetap tampil."],
        ["none", "Tidak ditampilkan dan tidak memakan tempat."],
      ),
      h("Menyembunyikan elemen"),
      parts(
        ["display: none", "Hilang sepenuhnya, juga bagi pembaca layar."],
        ["visibility: hidden", "Tidak terlihat, tetapi tempatnya tetap kosong."],
        ["opacity: 0", "Tidak terlihat, tetapi masih bisa diklik dan dibaca pembaca layar."],
      ),
      h("Teks khusus pembaca layar"),
      code(`
.khusus-pembaca {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}`),
      p("Teks dengan class ini tidak terlihat di layar, tetapi tetap dibacakan."),
      h("float"),
      p("`float: left` membuat teks mengalir di samping gambar. Dulu dipakai untuk membuat kolom, tetapi sekarang tugas itu milik Flexbox dan Grid. Pakai `float` hanya untuk gambar di dalam artikel."),
      note("Mengubah `display` tidak mengubah arti elemennya. `<li>` dengan `display: inline` tetap butir daftar."),
    ],
    troubles: [
      trouble("width pada tautan diabaikan", "Tautan adalah elemen sebaris.", "Elemen `inline` tidak menerima lebar dan tinggi.", "Tambahkan `display: inline-block` atau `block`."),
    ],
    exercises: [
      ex("css-display-tautan", "fix_bug", "Tautan seperti tombol", "Lebar `160px` diabaikan. Tambahkan `display` supaya bisa diatur dan tetap berjajar.", `<a class="tombol" href="/pesan">Pesan</a>\n<a class="tombol" href="/menu">Menu</a>`,
        `.tombol {\n  width: 160px;\n  padding: 10px;\n  background: gold;\n}`, `.tombol {\n  display: inline-block;\n  width: 160px;\n  padding: 10px;\n  background: gold;\n}`, [2], [rule(".tombol", "display: inline-block", "Memakai inline-block")], ["Gabungan dari `inline` dan `block`."], 15),
    ],
  },
  {
    id: "css-flexbox", title: "Flexbox", summary: "Menyusun elemen dalam satu baris atau kolom.", minutes: 13,
    sources: ["flex", "flexTricks"],
    blocks: [
      p("Flexbox menyusun anak-anak sebuah elemen dalam **satu arah**. Cocok untuk menu, deretan tombol, dan isi kartu."),
      demo(`
.baris { display: flex; gap: 12px; }
${look}`, row),
      parts(["display: flex", "Ditulis di **induk**. Anak langsungnya otomatis berjajar."], ["gap: 12px", "Jarak antaranak. Tidak menambah jarak di tepi luar."]),
      h("Dua sumbu"),
      p("Flexbox punya **sumbu utama** (arah susunan) dan **sumbu silang** (tegak lurus terhadapnya)."),
      parts(
        ["flex-direction: row", "Bawaan. Sumbu utama ke samping."],
        ["flex-direction: column", "Sumbu utama ke bawah."],
        ["justify-content", "Mengatur letak di sumbu **utama**."],
        ["align-items", "Mengatur letak di sumbu **silang**."],
      ),
      demo(`
.baris { display: flex; margin-bottom: 8px; background: white; height: 64px; }
.a { justify-content: center; align-items: center; }
.b { justify-content: space-between; align-items: end; }
.baris > div { background: teal; color: white; padding: 6px; }`, `<div class="baris a"><div>Satu</div><div>Dua</div></div>\n<div class="baris b"><div>Satu</div><div>Dua</div></div>`),
      parts(
        ["start, end", "Rapat di awal atau di akhir."],
        ["center", "Di tengah."],
        ["space-between", "Yang pertama dan terakhir menempel di tepi. Sisa ruang dibagi di antaranya."],
        ["space-around", "Setiap anak punya ruang yang sama di kedua sisinya."],
        ["space-evenly", "Semua celah sama besar."],
        ["stretch", "Bawaan `align-items`. Anak memanjang memenuhi sumbu silang."],
        ["baseline", "Sejajar di garis dasar tulisan. Berguna kalau ukuran hurufnya berbeda."],
      ),
      h("Pindah baris"),
      demo(`
.baris { display: flex; flex-wrap: wrap; gap: 8px; }
.baris > span { background: gold; padding: 6px 12px; border-radius: 999px; }`, `<div class="baris">\n  <span>Kopi susu</span><span>Teh jahe</span><span>Roti bakar</span><span>Pisang goreng</span><span>Cokelat</span><span>Air mineral</span>\n</div>`),
      p("Bawaannya semua anak dipaksa dalam satu baris. `flex-wrap: wrap` membolehkan mereka turun ke baris berikutnya."),
      h("Pola yang sering dipakai"),
      demo(`
.kepala { display: flex; align-items: center; gap: 12px; background: white; padding: 12px; }
.kepala nav { margin-left: auto; display: flex; gap: 12px; }`, `<header class="kepala">\n  <strong>Kedai Sabrina</strong>\n  <nav><a href="/menu">Menu</a><a href="/kontak">Kontak</a></nav>\n</header>`),
      p("`margin-left: auto` mendorong menu ke kanan. Di Flexbox, margin `auto` memakan semua sisa ruang."),
      compare(`.tengah {\n  position: absolute;\n  top: 50%;\n  left: 50%;\n  transform: translate(-50%, -50%);\n}`, `.induk {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n}`, "Menengahkan dua arah cukup tiga baris di induknya, dan elemennya tetap di aliran halaman."),
    ],
    troubles: [
      trouble("justify-content tidak berpengaruh", "Tidak ada sisa ruang untuk dibagi.", "Anak-anaknya sudah memenuhi induk, atau `display: flex` ditulis di anak.", "Pasang di induknya, dan pastikan induk lebih besar dari isinya."),
      trouble("Tidak bisa ditengahkan dari atas ke bawah", "Tinggi induk sama dengan isinya.", "Induk tidak punya tinggi.", "Beri `min-height` pada induk."),
    ],
    exercises: [
      ex("css-flexbox-tengah", "fill_blank", "Tepat di tengah", "Tengahkan isi kotak ke dua arah.", `<div class="kotak"><p>Halo</p></div>`,
        `.kotak {\n  display: ___;\n  ___: center;\n  ___: center;\n  min-height: 140px;\n  background: white;\n}`, `.kotak {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  min-height: 140px;\n  background: white;\n}`, [2, 3, 4], [rule(".kotak", ["display: flex", "display: grid"], "Memakai flex"), rule(".kotak", "justify-content: center", "Tengah di sumbu utama"), rule(".kotak", "align-items: center", "Tengah di sumbu silang")], ["Sumbu utama: justify. Sumbu silang: align."]),
      ex("css-flexbox-kepala", "scratch", "Kepala situs", "Susun `.kepala` dengan flex: isi sejajar di tengah secara tegak, logo di kiri dan menu di kanan (`space-between`), jarak `16px`.", `<header class="kepala"><strong>Kedai</strong><nav>Menu</nav></header>`,
        ``, `.kepala {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 16px;\n}`, [], [rule(".kepala", "display: flex", "Memakai flex"), rule(".kepala", "align-items: center", "Sejajar di tengah"), rule(".kepala", "justify-content: space-between", "Kiri dan kanan"), rule(".kepala", "gap: 16px", "Jarak 16px")], ["Mulai dari `display: flex`."], 30),
    ],
  },
  {
    id: "css-flex-anak", title: "Mengatur anak flex", summary: "grow, shrink, basis, dan masalah min-width.", minutes: 10,
    sources: ["flex", "flexTricks"],
    blocks: [
      p("Properti di induk mengatur semuanya sekaligus. Kalau satu anak perlu berbeda, atur anaknya."),
      demo(`
.baris { display: flex; gap: 8px; }
.baris > div { background: teal; color: white; padding: 10px; }
.isi { flex: 1; }`, `<div class="baris">\n  <div>Foto</div>\n  <div class="isi">Memakan sisa ruang</div>\n  <div>×</div>\n</div>`),
      parts(
        ["flex-grow", "Seberapa besar bagian sisa ruang yang diambil. `0` berarti tidak membesar."],
        ["flex-shrink", "Seberapa mudah mengecil saat ruang kurang. `0` berarti tidak boleh mengecil."],
        ["flex-basis", "Ukuran awal sebelum membesar atau mengecil."],
        ["flex: 1", "Singkatan `1 1 0`. Semua anak dengan `flex: 1` sama lebar."],
        ["flex: none", "Ukuran tetap. Cocok untuk ikon dan foto."],
        ["flex: 1 1 200px", "Mulai dari 200px, boleh membesar dan mengecil."],
      ),
      h("Kartu yang turun sendiri"),
      demo(`
.baris { display: flex; flex-wrap: wrap; gap: 8px; }
.baris > div { flex: 1 1 140px; background: gold; padding: 16px; }`, row, [360, 600]),
      p("Setiap kartu ingin minimal 140px. Kalau tidak muat, kartu turun ke baris berikutnya, tanpa media query."),
      h("Letak satu anak"),
      parts(["align-self: end", "Mengalahkan `align-items` untuk satu anak."], ["margin-left: auto", "Mendorong anak itu ke kanan."], ["order: -1", "Mengubah urutan tampil. Nilai awalnya 0."]),
      note("`order` hanya mengubah tampilan. Tombol Tab dan pembaca layar tetap mengikuti urutan HTML, jadi hindari untuk tautan dan tombol."),
      h("Anak yang tidak mau mengecil"),
      demo(`
.baris { display: flex; gap: 8px; width: 240px; border: 2px solid teal; margin-bottom: 8px; }
.judul { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.benar .isi { min-width: 0; }`, `<div class="baris"><div class="isi"><div class="judul">Es kopi susu gula aren dengan krim</div></div><b>18K</b></div>\n<div class="baris benar"><div class="isi"><div class="judul">Es kopi susu gula aren dengan krim</div></div><b>18K</b></div>`),
      p("Anak flex punya `min-width: auto`, artinya tidak mau lebih kecil dari isinya. Baris pertama meluap karena itu. `min-width: 0` membolehkannya mengecil."),
    ],
    troubles: [
      trouble("Ikon menjadi gepeng", "Ikon ikut mengecil saat ruang kurang.", "`flex-shrink` bawaannya 1.", "Tulis `flex: none` pada ikon."),
      trouble("Isi flex keluar dari layar HP", "Satu anak tidak mau mengecil.", "Berisi teks panjang atau gambar, dengan `min-width: auto`.", "Tambahkan `min-width: 0` pada anak itu."),
    ],
    exercises: [
      ex("css-flex-anak-sisa", "fill_blank", "Kolom pencarian", "Kolom harus memakan sisa ruang, sedangkan tombol tetap.", `<form class="cari"><input class="kolom" aria-label="Cari"><button class="tombol">Cari</button></form>`,
        `.cari {\n  display: flex;\n  gap: 8px;\n}\n\n.kolom {\n  flex: ___;\n  min-width: 0;\n}\n\n.tombol {\n  flex: ___;\n}`, `.cari {\n  display: flex;\n  gap: 8px;\n}\n\n.kolom {\n  flex: 1;\n  min-width: 0;\n}\n\n.tombol {\n  flex: none;\n}`, [7, 12], [rule(".kolom", ["flex: 1", "flex: 1 1 0", "flex: auto"], "Kolom membesar"), rule(".tombol", ["flex: none", "flex: 0 0 auto"], "Tombol tetap")], ["Yang membesar memakai angka 1.", "Yang tetap memakai kata “tidak ada”."]),
      ex("css-flex-anak-meluap", "fix_bug", "Judul yang meluap", "Tambahkan satu properti di `.isi` supaya judulnya bisa dipotong.", `<div class="baris"><div class="isi"><div class="judul">Es kopi susu gula aren dengan krim lembut dan cokelat</div></div><b>18K</b></div>`,
        `.baris {\n  display: flex;\n}\n\n.isi {\n  flex: 1;\n}\n\n.judul {\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}`, `.baris {\n  display: flex;\n}\n\n.isi {\n  flex: 1;\n  min-width: 0;\n}\n\n.judul {\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}`, [6], [rule(".isi", ["min-width: 0", "min-width: 0px", "overflow: hidden"], "Anak flex boleh mengecil")], ["Batas lebar minimalnya harus nol."], 25),
    ],
  },
  {
    id: "css-grid", title: "Grid", summary: "Menyusun baris dan kolom sekaligus.", minutes: 13,
    sources: ["grid", "gridTricks"],
    blocks: [
      p("Grid menyusun elemen dalam **dua arah**: baris dan kolom. Cocok untuk galeri, daftar kartu, dan susunan seluruh halaman."),
      demo(`
.petak {
  display: grid;
  grid-template-columns: 100px 1fr 1fr;
  gap: 8px;
}
.petak > div { background: teal; color: white; padding: 12px; }`, `<div class="petak">\n  <div>1</div><div>2</div><div>3</div>\n  <div>4</div><div>5</div><div>6</div>\n</div>`),
      parts(
        ["display: grid", "Ditulis di induk."],
        ["grid-template-columns", "Ukuran setiap kolom, dari kiri. Tiga nilai berarti tiga kolom."],
        ["1fr", "Satu bagian dari sisa ruang. `2fr` mendapat dua kali lipatnya."],
        ["grid-template-rows", "Ukuran setiap baris. Biasanya tidak perlu, karena baris dibuat otomatis."],
        ["gap: 8px", "Jarak antarkotak. `gap: 8px 16px` untuk baris dan kolom yang berbeda."],
      ),
      h("Mengulang kolom"),
      parts(
        ["repeat(3, 1fr)", "Sama dengan `1fr 1fr 1fr`."],
        ["minmax(140px, 1fr)", "Minimal 140px, maksimal satu bagian."],
        ["repeat(auto-fit, …)", "Buat kolom sebanyak yang muat. Kolom kosong dilipat, jadi isinya melebar."],
        ["repeat(auto-fill, …)", "Sama, tetapi kolom kosong tetap memakan tempat."],
      ),
      demo(`
.petak {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 8px;
}
.petak > div { background: gold; padding: 20px; }`, `<div class="petak">\n  <div>Kopi</div><div>Teh</div><div>Roti</div><div>Kue</div>\n</div>`, [360, 640, 900]),
      p("Satu baris ini menghasilkan galeri yang menyesuaikan semua layar tanpa media query. Coba ganti lebarnya."),
      h("Menempatkan anak"),
      demo(`
.petak { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.petak > div { background: teal; color: white; padding: 12px; }
.lebar { grid-column: span 2; }
.penuh { grid-column: 1 / -1; }`, `<div class="petak">\n  <div class="lebar">span 2</div><div>2</div>\n  <div class="penuh">1 / -1</div>\n  <div>4</div><div>5</div><div>6</div>\n</div>`),
      parts(
        ["grid-column: span 2", "Melebar dua kolom."],
        ["grid-column: 1 / 3", "Dari garis 1 sampai garis 3. Garis dihitung dari tepi kiri, jadi hasilnya dua kolom."],
        ["grid-column: 1 / -1", "Dari garis pertama sampai terakhir."],
        ["grid-row: span 2", "Memanjang dua baris."],
      ),
      h("Perataan"),
      parts(["justify-items, align-items", "Letak isi di dalam kotaknya: mendatar dan tegak."], ["place-items: center", "Singkatan keduanya. Cara tersingkat untuk menengahkan."], ["justify-content", "Letak seluruh susunan kalau kolomnya lebih sempit dari induk."]),
      h("Flexbox atau Grid?"),
      list("Satu arah, ukuran mengikuti isi: Flexbox.", "Baris dan kolom yang harus sejajar: Grid.", "Keduanya boleh digabung. Halaman memakai Grid, isi kartunya memakai Flexbox."),
    ],
    troubles: [
      trouble("Kolom 1fr tidak sama lebar", "Satu kolom didorong isinya.", "`1fr` berarti `minmax(auto, 1fr)`, jadi tidak mau lebih kecil dari isinya.", "Pakai `minmax(0, 1fr)`."),
      trouble("Kolom keluar layar di HP kecil", "Batas minimal lebih lebar dari layar.", "`minmax(400px, 1fr)` di layar 360px.", "Tulis `minmax(min(100%, 400px), 1fr)`."),
    ],
    exercises: [
      ex("css-grid-tiga", "fill_blank", "Tiga kolom sama lebar", "Buat tiga kolom dengan bagian yang sama.", `<div class="galeri"><p>1</p><p>2</p><p>3</p></div>`,
        `.galeri {\n  display: ___;\n  grid-template-columns: repeat(___, ___);\n  gap: 12px;\n}`, `.galeri {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 12px;\n}`, [2, 3], [rule(".galeri", "display: grid", "Memakai grid"), rule(".galeri", "grid-template-columns: repeat(3, 1fr)", "Tiga kolom 1fr")], ["Jumlah dulu, lalu ukurannya."]),
      ex("css-grid-otomatis", "scratch", "Galeri otomatis", "Buat `.galeri` dengan kolom sebanyak yang muat (`auto-fit`), minimal `160px`, maksimal `1fr`, dan jarak `12px`.", `<div class="galeri"><p>1</p><p>2</p><p>3</p><p>4</p></div>`,
        ``, `.galeri {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));\n  gap: 12px;\n}`, [], [rule(".galeri", "display: grid", "Memakai grid"), rule(".galeri", "grid-template-columns: repeat(auto-fit, minmax(160px, 1fr))", "Kolom otomatis minimal 160px"), rule(".galeri", "gap: 12px", "Jarak 12px")], ["Gabungkan `repeat`, `auto-fit`, dan `minmax`."], 35),
    ],
  },
  {
    id: "css-grid-area", title: "Grid untuk satu halaman", summary: "Memberi nama area dan menyejajarkan isi kartu.", minutes: 10, level: "intermediate",
    sources: ["grid", "gridTricks"],
    blocks: [
      p("Grid bisa menggambar susunan halaman seperti denah. Setiap area diberi nama, lalu elemennya ditaruh di area itu."),
      demo(`
.halaman {
  display: grid;
  gap: 8px;
  grid-template-areas:
    "kepala"
    "isi"
    "samping"
    "kaki";
}
@media (width >= 600px) {
  .halaman {
    grid-template-columns: 1fr 180px;
    grid-template-areas:
      "kepala kepala"
      "isi    samping"
      "kaki   kaki";
  }
}
header { grid-area: kepala; }
main { grid-area: isi; }
aside { grid-area: samping; }
footer { grid-area: kaki; }
.halaman > * { background: teal; color: white; padding: 14px; }`, `<div class="halaman">\n  <header>Kepala</header>\n  <main>Isi utama</main>\n  <aside>Samping</aside>\n  <footer>Kaki</footer>\n</div>`, [360, 800]),
      parts(
        ["grid-template-areas", "Denah halaman. Satu teks berkutip untuk satu baris."],
        [`"kepala kepala"`, "Nama yang diulang berarti areanya melebar dua kolom."],
        ["grid-area: kepala", "Menaruh elemen di area bernama `kepala`."],
        [`"."`, "Titik di denah berarti kotak kosong."],
        ["@media (width >= 600px)", "Denah kedua hanya dipakai di layar minimal 600px. Media query dibahas di bab responsif."],
      ),
      p("Yang berubah di layar lebar hanya denahnya. HTML tetap sama."),
      h("Kaki yang selalu di bawah"),
      code(`
body {
  min-height: 100svh;
  display: grid;
  grid-template-rows: auto 1fr auto;
}`),
      p("Kepala dan kaki setinggi isinya, dan bagian tengah mengambil sisanya. Kaki tetap di dasar layar walaupun isinya sedikit."),
      h("Menyejajarkan isi kartu dengan subgrid"),
      demo(`
.daftar { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.kartu {
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;
  gap: 6px;
  background: white;
  padding: 10px;
}
.kartu > * { margin: 0; }`, `<div class="daftar">\n  <div class="kartu"><h4>Kopi</h4><p>Pahit dan hangat.</p><b>15K</b></div>\n  <div class="kartu"><h4>Es kopi susu gula aren</h4><p>Manis, dingin, dan lembut untuk siang hari.</p><b>18K</b></div>\n</div>`),
      parts(["grid-row: span 3", "Setiap kartu memakai tiga baris: judul, teks, harga."], ["grid-template-rows: subgrid", "Kartu memakai baris milik induknya. Judul, teks, dan harga semua kartu jadi sejajar."]),
      h("Baris otomatis"),
      parts(["grid-auto-rows: 120px", "Tinggi baris yang dibuat otomatis."], ["grid-auto-flow: column", "Anak baru ditambahkan ke samping."], ["grid-auto-flow: dense", "Mengisi celah kosong dengan anak yang muat. Urutan tampilnya bisa berbeda dari HTML."]),
    ],
    troubles: [
      trouble("Seluruh grid-template-areas diabaikan", "Denahnya tidak valid.", "Jumlah nama di tiap baris berbeda, atau satu area tidak berbentuk persegi panjang.", "Samakan jumlah kata di setiap baris. Pakai titik untuk kotak kosong."),
    ],
    exercises: [
      ex("css-grid-area-kaki", "fill_blank", "Kaki di dasar layar", "Lengkapi baris supaya bagian tengah mengambil sisa ruang.", `<header>Kepala</header>\n<main>Isi</main>\n<footer>Kaki</footer>`,
        `body {\n  min-height: 100svh;\n  display: grid;\n  grid-template-rows: ___ ___ ___;\n}`, `body {\n  min-height: 100svh;\n  display: grid;\n  grid-template-rows: auto 1fr auto;\n}`, [4], [rule("body", "grid-template-rows: auto 1fr auto", "Bagian tengah mengambil sisa")], ["Kepala dan kaki setinggi isinya: `auto`."]),
      ex("css-grid-area-denah", "fix_bug", "Denah yang rusak", "Baris pertama hanya punya satu nama, padahal ada dua kolom. Perbaiki supaya kepala melebar.", `<div class="halaman"><header>Kepala</header><main>Isi</main><aside>Samping</aside></div>`,
        `.halaman {\n  display: grid;\n  grid-template-columns: 1fr 100px;\n  grid-template-areas:\n    "kepala"\n    "isi samping";\n}\n\nheader { grid-area: kepala; }\nmain { grid-area: isi; }\naside { grid-area: samping; }`, `.halaman {\n  display: grid;\n  grid-template-columns: 1fr 100px;\n  grid-template-areas:\n    "kepala kepala"\n    "isi samping";\n}\n\nheader { grid-area: kepala; }\nmain { grid-area: isi; }\naside { grid-area: samping; }`, [5], [rule(".halaman", `grid-template-areas: "kepala kepala" "isi samping"`, "Kedua baris punya dua nama")], ["Ulangi nama areanya."]),
    ],
  },
  {
    id: "css-posisi", title: "Position", summary: "relative, absolute, fixed, dan sticky.", minutes: 11,
    sources: ["position", "webdev"],
    blocks: [
      p("`position` mengeluarkan elemen dari susunan biasa: menempelkan label di sudut kartu, atau menahan kepala situs saat digulir."),
      parts(
        ["static", "Bawaan. `top` dan `left` diabaikan."],
        ["relative", "Digeser dari tempat asalnya. Tempat asalnya tetap kosong."],
        ["absolute", "Keluar dari aliran. Letaknya dihitung dari induk terdekat yang punya `position` selain `static`."],
        ["fixed", "Menempel di layar, tidak ikut tergulir."],
        ["sticky", "Mengalir biasa, lalu menempel saat mencapai batasnya."],
      ),
      h("Label di sudut kartu"),
      demo(`
.kartu { position: relative; background: white; padding: 24px; }
.label { position: absolute; top: 8px; right: 8px; background: tomato; color: white; padding: 2px 8px; }`, `<div class="kartu">\n  Es kopi susu\n  <span class="label">Baru</span>\n</div>`),
      parts(
        ["position: relative", "Menjadikan kartu sebagai patokan. Kartunya sendiri tidak bergeser."],
        ["top: 8px; right: 8px", "Jarak dari tepi atas dan kanan kartu."],
        ["inset: 0", "Singkatan `top`, `right`, `bottom`, dan `left` bernilai 0. Memenuhi seluruh induk."],
      ),
      h("Kepala yang menempel"),
      demo(`
.gulir { height: 160px; overflow: auto; background: white; }
.kepala { position: sticky; top: 0; background: teal; color: white; padding: 8px; }`, `<div class="gulir" tabindex="0">\n  <div class="kepala">Aku menempel di atas</div>\n  <p>Gulir ke bawah.</p><p>Isi satu</p><p>Isi dua</p><p>Isi tiga</p><p>Isi empat</p>\n</div>`),
      p("`sticky` butuh batas, misalnya `top: 0`. Elemennya berhenti menempel saat induknya habis."),
      h("Tombol melayang"),
      code(`
.tombol-atas {
  position: fixed;
  right: 16px;
  bottom: calc(16px + env(safe-area-inset-bottom));
}`),
      p("`env(safe-area-inset-bottom)` memberi jarak dari garis navigasi di HP tanpa tombol. Nilainya hanya terisi kalau meta viewport memakai `viewport-fit=cover`."),
      note("Bagian yang selalu menempel memakan layar HP yang sempit. Batasi satu di atas atau satu di bawah."),
      h("Tautan yang tertutup kepala"),
      p("Kalau kepala menempel di atas, tautan `#bagian` akan berhenti di baliknya. Tambahkan `scroll-margin-top: 80px` pada bagian tujuannya."),
    ],
    troubles: [
      trouble("Elemen absolute lari ke pojok halaman", "Tidak ada induk yang menjadi patokan.", "Semua induknya masih `static`.", "Tulis `position: relative` pada induk yang diinginkan."),
      trouble("sticky tidak menempel", "Batas atau ruang gulirnya bermasalah.", "`top` belum ditulis, atau ada induk dengan `overflow: hidden`.", "Tambahkan `top: 0`. Ganti `overflow: hidden` di induk dengan `overflow: clip`."),
    ],
    exercises: [
      ex("css-posisi-label", "fix_bug", "Label yang kabur", "Label lari ke pojok halaman. Jadikan `.kartu` sebagai patokannya.", `<br><br><div class="kartu">Es kopi <span class="label">Baru</span></div>`,
        `.kartu {\n  padding: 24px;\n  background: white;\n}\n\n.label {\n  position: absolute;\n  top: 8px;\n  right: 8px;\n}`, `.kartu {\n  position: relative;\n  padding: 24px;\n  background: white;\n}\n\n.label {\n  position: absolute;\n  top: 8px;\n  right: 8px;\n}`, [2], [rule(".kartu", "position: relative", "Kartu menjadi patokan"), rule(".label", "position: absolute", "Label tetap absolute")], ["Tambahkan satu baris di `.kartu`."]),
      ex("css-posisi-sticky", "scratch", "Kepala menempel", "Buat `.kepala` menempel di atas saat digulir, dengan latar `white`.", `<div class="kepala">Kedai Sabrina</div><p>Isi</p>`,
        ``, `.kepala {\n  position: sticky;\n  top: 0;\n  background: white;\n}`, [], [rule(".kepala", "position: sticky", "Memakai sticky"), rule(".kepala", ["top: 0", "top: 0px", "inset-block-start: 0"], "Menempel di atas"), rule(".kepala", ["background: white", "background-color: white", "background: #fff"], "Latar putih")], ["Tanpa `top`, elemen tidak akan menempel."], 25),
    ],
  },
  {
    id: "css-tumpukan", title: "z-index dan tumpukan", summary: "Siapa di depan, dan kenapa z-index: 9999 bisa kalah.", minutes: 8, level: "intermediate",
    sources: ["stacking"],
    blocks: [
      p("Saat elemen saling menimpa, yang ditulis terakhir tampil di depan. `z-index` mengubah urutan itu. Properti ini hanya berlaku untuk elemen dengan `position` selain `static`, dan untuk anak flex atau grid."),
      demo(`
.a, .b { position: absolute; width: 100px; height: 70px; padding: 6px; color: white; }
.a { background: teal; z-index: 2; top: 16px; left: 16px; }
.b { background: tomato; z-index: 1; top: 40px; left: 60px; }
.wadah { position: relative; height: 130px; }`, `<div class="wadah">\n  <div class="a">z-index 2</div>\n  <div class="b">z-index 1</div>\n</div>`),
      h("Kelompok tumpukan"),
      p("Beberapa properti membuat elemen menjadi **stacking context**, yaitu kelompok tertutup. `z-index` di dalamnya hanya bersaing dengan saudara di kelompok yang sama."),
      demo(`
.wadah { position: relative; height: 130px; }
.kelompok { position: relative; z-index: 1; }
.anak { position: absolute; z-index: 9999; background: teal; color: white; padding: 20px; top: 16px; }
.luar { position: absolute; z-index: 2; background: tomato; color: white; padding: 20px; top: 48px; left: 48px; }`, `<div class="wadah">\n  <div class="kelompok"><div class="anak">z-index 9999</div></div>\n  <div class="luar">z-index 2</div>\n</div>`),
      p("Angka 9999 kalah dari 2. Kelompoknya bernilai 1, jadi seluruh isinya berada di bawah elemen bernilai 2. Bayangkan nomor versi: 1.9999 tetap di bawah 2."),
      h("Yang membuat kelompok baru"),
      list("`position` relative atau absolute dengan `z-index` selain `auto`.", "`position: fixed` atau `sticky`.", "`opacity` di bawah 1.", "`transform`, `filter`, `backdrop-filter`, atau `clip-path`.", "Anak flex atau grid dengan `z-index`.", "`isolation: isolate`, yang memang dibuat untuk ini."),
      code(`
.kartu {
  isolation: isolate; /* z-index di dalam kartu tidak bocor keluar */
}`),
      h("Skala yang rapi"),
      code(`
:root {
  --z-menempel: 10;
  --z-menu: 20;
  --z-dialog: 30;
}`),
      compare(`.menu { z-index: 999999; }`, `.menu { z-index: var(--z-menu); }`, "Angka besar tidak menyelesaikan masalah kelompok. Skala kecil dengan nama lebih mudah diatur."),
      note("`<dialog>` yang dibuka dengan `showModal()` dan elemen `popover` tampil di lapisan paling atas browser. Keduanya tidak membutuhkan `z-index`."),
    ],
    troubles: [
      trouble("z-index sudah besar, tetapi tetap tertutup", "Elemen terkurung di kelompoknya.", "Salah satu induknya punya `transform`, `opacity`, atau `z-index` sendiri.", "Naikkan `z-index` induk itu, atau pindahkan elemennya ke luar."),
      trouble("z-index tidak berpengaruh sama sekali", "Elemennya masih `static`.", "`position` belum diatur.", "Tambahkan `position: relative`."),
    ],
    exercises: [
      ex("css-tumpukan-posisi", "fix_bug", "z-index yang diabaikan", "Tambahkan `position` supaya `z-index` berlaku tanpa memindahkan elemennya.", `<div class="menu">Menu</div>`,
        `.menu {\n  z-index: 10;\n  background: white;\n}`, `.menu {\n  position: relative;\n  z-index: 10;\n  background: white;\n}`, [2], [rule(".menu", "position: relative", "Memakai position relative"), rule(".menu", "z-index: 10", "z-index tetap 10")], ["Pilih nilai yang tidak mengeluarkan elemen dari aliran."], 15),
      ex("css-tumpukan-isolasi", "fill_blank", "Kurung tumpukannya", "Buat kartu menjadi kelompok sendiri tanpa memakai `z-index`.", `<div class="kartu">Promo</div>`,
        `.kartu {\n  ___: isolate;\n}`, `.kartu {\n  isolation: isolate;\n}`, [2], [rule(".kartu", "isolation: isolate", "Memakai isolation"), lacks("z-index", "Tidak memakai z-index")], ["Kata bendanya “isolasi” dalam bahasa Inggris."], 15),
    ],
  },
]);
