import { chapter, code, compare, demo, ex, h, has, html, lacks, list, note, p, parts, rule, trouble } from "./kit";

export default chapter("Satuan, warna, dan teks", [
  {
    id: "css-satuan", title: "Satuan ukuran", summary: "px, rem, em, persen, dan satuan layar.", minutes: 11,
    sources: ["units", "webdev"],
    blocks: [
      p("Hampir semua ukuran di CSS terdiri dari angka dan satuan. Angka dan satuannya ditulis berdempetan: `16px`, bukan `16 px`."),
      h("Satuan tetap"),
      parts(["px", "Piksel CSS. Ukurannya sama di layar biasa maupun layar rapat. Cocok untuk garis dan bayangan."]),
      h("Mengikuti ukuran huruf"),
      demo(`
.kecil { font-size: 14px; }
.besar { font-size: 24px; }
.em { padding: 1em; background: gold; }
.rem { padding: 1rem; background: skyblue; }`, `<p class="kecil em">1em di teks kecil</p>\n<p class="besar em">1em di teks besar</p>\n<p class="kecil rem">1rem di teks kecil</p>\n<p class="besar rem">1rem di teks besar</p>`),
      parts(
        ["em", "Kelipatan ukuran huruf elemen itu sendiri. Untuk `font-size`, dihitung dari induknya."],
        ["rem", "Kelipatan ukuran huruf `<html>`, biasanya 16px. Tidak terpengaruh induk."],
        ["ch", "Lebar angka 0. `65ch` enak untuk lebar paragraf."],
        ["lh", "Tinggi satu baris teks."],
      ),
      note("Pakai `rem` untuk ukuran huruf. Pengunjung yang memperbesar huruf di pengaturan browser akan ikut terlayani. Dengan `px`, pengaturan itu diabaikan."),
      h("Persen"),
      demo(`
.luar { width: 80%; background: lightgray; }
.dalam { width: 50%; background: teal; color: white; }`, `<div class="luar">\n  <div class="dalam">Setengah dari induk</div>\n</div>`),
      p("Persen dihitung dari induknya. Untuk `width`, dari lebar induk. `padding` dan `margin` atas-bawah pun dihitung dari **lebar** induk, bukan tingginya."),
      h("Mengikuti layar"),
      parts(
        ["vw", "1% lebar layar."],
        ["vh", "1% tinggi layar. Di HP bisa tertutup bilah alamat."],
        ["svh", "1% tinggi layar **terkecil**, saat bilah browser tampil. Pilihan aman untuk HP."],
        ["lvh", "1% tinggi layar terbesar, saat bilahnya tersembunyi."],
        ["dvh", "Mengikuti tinggi saat ini. Ukurannya berubah ketika menggulir."],
        ["vmin, vmax", "1% sisi layar yang lebih pendek atau lebih panjang."],
      ),
      code(`
.sampul {
  min-height: 100vh;  /* cadangan */
  min-height: 100svh;
}`),
      h("Satuan lain"),
      parts(["s, ms", "Waktu. `0.3s` sama dengan `300ms`."], ["deg, turn", "Sudut. `360deg` sama dengan `1turn`."], ["fr", "Bagian sisa ruang di Grid."], ["1.5", "Angka tanpa satuan, untuk `line-height`, `opacity`, dan `flex-grow`."]),
      h("Pilih yang mana?"),
      list("Huruf: `rem`.", "Jarak antarbagian: `rem`.", "Jarak di dalam tombol: `em`, supaya ikut membesar.", "Garis: `px`.", "Lebar kotak: `%`, atau `max-width` dengan `rem`.", "Lebar teks: `ch`."),
    ],
    troubles: [
      trouble("Ukuran huruf di daftar bersarang makin besar", "`em` dikalikan berulang.", "Setiap tingkat memakai `font-size: 1.2em` dari induknya.", "Pakai `rem`."),
      trouble("Ukuran diabaikan", "Nilai tidak valid.", "Satuannya lupa ditulis atau dipisah spasi.", "Tulis `16px`. Hanya `0` yang boleh tanpa satuan."),
    ],
    exercises: [
      ex("css-satuan-spasi", "fix_bug", "Satuan yang salah tulis", "Kedua baris diabaikan browser. Perbaiki penulisan ukurannya.", `<p class="info">Buka setiap hari.</p>`,
        `.info {\n  padding: 16 px;\n  margin: 8;\n}`, `.info {\n  padding: 16px;\n  margin: 8px;\n}`, [2, 3], [rule(".info", "padding: 16px", "padding 16px"), rule(".info", "margin: 8px", "margin 8px")], ["Angka dan satuan ditulis berdempetan.", "Angka 8 belum punya satuan."], 15),
      ex("css-satuan-rem", "replace_code", "Huruf yang bisa diperbesar", "Ganti `32px` dan `16px` dengan `rem`. Anggap 1rem = 16px.", `<h1>Kedai Sabrina</h1>\n<p>Kopi lokal.</p>`,
        `h1 {\n  font-size: 32px;\n}\n\np {\n  font-size: 16px;\n}`, `h1 {\n  font-size: 2rem;\n}\n\np {\n  font-size: 1rem;\n}`, [2, 6], [rule("h1", "font-size: 2rem", "Judul 2rem"), rule("p", "font-size: 1rem", "Paragraf 1rem")], ["Bagi angka piksel dengan 16."], 20),
    ],
  },
  {
    id: "css-warna", title: "Warna", summary: "Hex, rgb, hsl, oklch, transparansi, dan kontras.", minutes: 11,
    sources: ["color", "contrast", "webdev"],
    blocks: [
      p("Warna bisa ditulis dengan banyak cara. Hasilnya sama di layar, tetapi sebagian lebih mudah diubah."),
      demo(`
.a { background: teal; }
.b { background: #0f766e; }
.c { background: rgb(15 118 110); }
.d { background: hsl(175 77% 26%); }
.e { background: oklch(51% 0.09 186); }
p { color: white; padding: 8px; margin: 4px 0; }`, `<p class="a">nama warna</p>\n<p class="b">hex</p>\n<p class="c">rgb</p>\n<p class="d">hsl</p>\n<p class="e">oklch</p>`),
      parts(
        ["teal", "Nama warna. Ada sekitar 148 nama, cocok untuk percobaan."],
        ["#0f766e", "Hex. Dua digit untuk merah, hijau, dan biru. `#fff` adalah singkatan `#ffffff`."],
        ["rgb(15 118 110)", "Merah, hijau, biru, masing-masing 0 sampai 255."],
        ["hsl(175 77% 26%)", "Rona (0–360), kepekatan, dan kecerahan."],
        ["oklch(51% 0.09 186)", "Kecerahan, kepekatan, dan rona. Kecerahannya sesuai yang dilihat mata, jadi mudah membuat warna senada."],
      ),
      h("Transparansi"),
      demo(`
.latar { background: teal; padding: 12px; }
.kaca { background: rgb(255 255 255 / 0.3); padding: 8px; }
.pudar { opacity: 0.3; background: white; padding: 8px; }`, `<div class="latar">\n  <p class="kaca">Hanya latarnya yang tembus.</p>\n  <p class="pudar">Semuanya ikut pudar.</p>\n</div>`),
      parts(
        ["rgb(255 255 255 / 0.3)", "Angka setelah garis miring adalah kepekatan: 0 bening, 1 penuh."],
        ["#ffffff4d", "Hex delapan digit. Dua digit terakhir adalah kepekatan."],
        ["opacity: 0.3", "Memudarkan seluruh elemen, termasuk teks dan isinya."],
        ["transparent", "Bening sepenuhnya."],
      ),
      h("Kata kunci berguna"),
      parts(
        ["currentColor", "Memakai warna teks saat ini. Praktis untuk garis dan ikon SVG."],
        ["accent-color: teal", "Properti untuk mewarnai kotak centang, radio, dan penggeser."],
        ["color-mix(in oklch, teal 80%, black)", "Mencampur dua warna. Contoh ini teal yang sedikit lebih gelap, misalnya untuk `:hover`."],
      ),
      h("Kontras"),
      p("Teks harus cukup berbeda dari latarnya. Batas minimal WCAG tingkat AA adalah **4,5 : 1** untuk teks biasa dan **3 : 1** untuk teks besar. Alat pengembang Chrome menampilkan angkanya di pemilih warna."),
      compare(`.info {\n  color: #aaaaaa;\n  background: white;\n}`, `.info {\n  color: #595959;\n  background: white;\n}`, "Abu-abu muda di atas putih hanya sekitar 2,3 : 1. Versi kedua sekitar 7 : 1."),
      note("Penulisan lama `rgba(255, 255, 255, 0.3)` masih berjalan. Bentuk dengan spasi dan garis miring adalah cara yang baru."),
    ],
    troubles: [
      trouble("Teks ikut transparan", "Kepekatan berlaku untuk seluruh elemen.", "Memakai `opacity` padahal hanya latarnya yang ingin tembus.", "Beri kepekatan pada warna latar: `rgb(0 0 0 / 0.5)`."),
    ],
    exercises: [
      ex("css-warna-kaca", "replace_code", "Hanya latarnya", "Hapus `opacity`, lalu buat latarnya hitam dengan kepekatan `0.5` memakai `rgb()`.", `<p class="label">Promo</p>`,
        `.label {\n  color: white;\n  background: black;\n  opacity: 0.5;\n}`, `.label {\n  color: white;\n  background: rgb(0 0 0 / 0.5);\n}`, [3, 4],
        [lacks("opacity", "Tidak memakai opacity"), rule(".label", ["background: rgb(0 0 0 / 0.5)", "background: rgb(0 0 0 / 50%)", "background: rgba(0, 0, 0, 0.5)", "background: rgb(0 0 0 / .5)", "background-color: rgb(0 0 0 / 0.5)"], "Latar hitam setengah tembus")], ["Hitam adalah `0 0 0`.", "Kepekatan ditulis setelah garis miring."]),
      ex("css-warna-kontras", "fix_bug", "Teks yang sulit dibaca", "Ganti warna teks menjadi `#595959`.", `<p class="info">Buka sampai pukul 21.00.</p>`,
        `.info {\n  color: #cccccc;\n  background: white;\n}`, `.info {\n  color: #595959;\n  background: white;\n}`, [2], [rule(".info", "color: #595959", "Teks lebih gelap")], ["Ubah nilai `color` saja."], 10),
    ],
  },
  {
    id: "css-font", title: "Huruf", summary: "Jenis, ukuran, ketebalan, dan font sendiri.", minutes: 11,
    sources: ["text", "fonts"],
    blocks: [
      demo(`
body { font-family: Georgia, "Times New Roman", serif; }
h2 { font-size: 1.75rem; font-weight: 700; line-height: 1.2; }
p { font-size: 1rem; line-height: 1.6; }
em { font-style: normal; font-weight: 600; }`, `<h2>Cerita secangkir kopi</h2>\n<p>Biji dipetik saat <em>benar-benar merah</em>, lalu dijemur selama dua minggu.</p>`),
      parts(
        ["font-family", "Daftar font, dicoba dari kiri. Nama yang mengandung spasi diberi tanda kutip."],
        ["serif", "Kelompok umum sebagai pilihan terakhir. Lainnya: `sans-serif`, `monospace`, `system-ui`."],
        ["font-size: 1.75rem", "Ukuran huruf."],
        ["font-weight: 700", "Ketebalan, 100 sampai 900. `normal` = 400, `bold` = 700."],
        ["line-height: 1.6", "Jarak antarbaris, 1,6 kali ukuran huruf. Tulis tanpa satuan supaya ikut menyesuaikan."],
        ["font-style: italic", "Miring. `normal` membatalkannya."],
      ),
      h("Font bawaan perangkat"),
      code(`
body {
  font-family: system-ui, sans-serif;
}`),
      p("`system-ui` memakai font sistem, misalnya Roboto di Android. Tidak perlu mengunduh apa pun, jadi halaman langsung tampil."),
      h("Memakai font sendiri"),
      code(`
@font-face {
  font-family: "Jakarta";
  src: url("jakarta.woff2") format("woff2");
  font-weight: 200 800;
  font-display: swap;
}

body {
  font-family: "Jakarta", sans-serif;
}`),
      parts(
        ["@font-face", "Mendaftarkan font baru."],
        [`font-family: "Jakarta"`, "Nama yang kamu tentukan, lalu dipakai di aturan lain."],
        ["src", "Letak file. Pakai WOFF2, karena paling ringan dan didukung semua browser modern."],
        ["font-weight: 200 800", "Rentang ketebalan dalam satu file **variable font**."],
        ["font-display: swap", "Tampilkan font cadangan dulu selama font ini diunduh."],
      ),
      h("Dari Google Fonts"),
      html(`
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap">`),
      list("Batasi dua keluarga font: satu untuk judul, satu untuk teks.", "Ambil hanya ketebalan yang dipakai.", "Selalu tulis kelompok umum sebagai cadangan."),
      h("Penulisan ringkas"),
      code(`font: italic 700 1rem/1.6 Georgia, serif;`),
      p("Urutannya: gaya, ketebalan, ukuran/jarak baris, lalu keluarga. Ukuran dan keluarga wajib ada. Properti font yang tidak ditulis kembali ke nilai awal."),
      h("Angka yang rata"),
      p("Tambahkan `font-variant-numeric: tabular-nums` pada kolom harga atau penghitung waktu. Semua angka jadi sama lebar kalau fontnya mendukung."),
    ],
    troubles: [
      trouble("Font tidak berubah", "Browser memakai cadangan.", "Nama di `font-family` tidak sama dengan `@font-face`, atau file tidak ditemukan.", "Samakan namanya dan periksa tab Network."),
      trouble("Teks tebal terlihat kabur", "Browser menebalkan sendiri.", "Ketebalan itu tidak ada di file font.", "Muat ketebalan yang dibutuhkan, atau pakai variable font."),
    ],
    exercises: [
      ex("css-font-cadangan", "fill_blank", "Font cadangan", "Isi properti dan kelompok umum untuk huruf tanpa kait.", `<p>Kopi lokal setiap hari.</p>`,
        `body {\n  ___: "Inter", ___;\n}`, `body {\n  font-family: "Inter", sans-serif;\n}`, [2], [rule("body", `font-family: "Inter", sans-serif`, "Inter dengan cadangan sans-serif")], ["Kelompoknya `sans-serif`."], 15),
      ex("css-font-baris", "scratch", "Teks yang nyaman dibaca", "Beri `p` ukuran `1rem`, jarak baris `1.6`, dan ketebalan `400`.", `<p>Biji kopi dipetik saat benar-benar merah, lalu dijemur selama dua minggu sebelum disangrai.</p>`,
        ``, `p {\n  font-size: 1rem;\n  line-height: 1.6;\n  font-weight: 400;\n}`, [], [rule("p", "font-size: 1rem", "Ukuran 1rem"), rule("p", "line-height: 1.6", "Jarak baris 1.6"), rule("p", ["font-weight: 400", "font-weight: normal"], "Ketebalan 400")], ["Nilai `line-height` tidak memakai satuan."], 25),
    ],
  },
  {
    id: "css-teks", title: "Menata teks", summary: "Perataan, garis, jarak huruf, dan teks yang terpotong.", minutes: 10,
    sources: ["text", "webdev"],
    blocks: [
      demo(`
h2 { text-align: center; letter-spacing: -0.02em; text-wrap: balance; }
p { max-width: 45ch; text-align: start; }
a { text-decoration: underline 2px teal; text-underline-offset: 4px; }
.label { text-transform: uppercase; letter-spacing: 0.08em; font-size: 0.8rem; }`, `<p class="label">Kabar baru</p>\n<h2>Biji arabika dari Garut sudah bisa dipesan</h2>\n<p>Baca <a href="/cerita">cerita lengkapnya</a> di halaman kami.</p>`),
      parts(
        ["text-align", "`start`, `center`, `end`, atau `justify`. `start` mengikuti arah bahasa."],
        ["letter-spacing", "Jarak antarhuruf. Judul besar bisa dirapatkan sedikit."],
        ["text-wrap: balance", "Membagi baris judul supaya panjangnya seimbang."],
        ["max-width: 45ch", "Membatasi panjang baris. Untuk teks panjang, 45 sampai 75 huruf enak dibaca."],
        ["text-decoration", "Garis pada teks: jenis, tebal, dan warna. `none` untuk menghapus."],
        ["text-underline-offset", "Jarak garis bawah dari teks."],
        ["text-transform", "`uppercase`, `lowercase`, atau `capitalize`. Teks aslinya tidak berubah."],
      ),
      note("Kalau garis bawah tautan di dalam paragraf dihapus, beri pembeda lain. Warna saja tidak cukup bagi orang yang buta warna."),
      h("Memotong teks panjang"),
      demo(`
.satu { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dua { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
p { width: 220px; background: white; }`, `<p class="satu">Es kopi susu gula aren dengan krim lembut di atasnya</p>\n<p class="dua">Es kopi susu gula aren dengan krim lembut di atasnya, disajikan dingin dalam gelas besar untuk siang yang panas.</p>`),
      parts(
        ["white-space: nowrap", "Teks tidak boleh pindah baris."],
        ["overflow: hidden", "Yang keluar dari kotak disembunyikan."],
        ["text-overflow: ellipsis", "Tampilkan tanda “…” di tempat terpotong. Butuh dua properti di atas."],
        ["-webkit-line-clamp: 2", "Potong setelah dua baris. Butuh ketiga properti lain di aturan `.dua`. Didukung semua browser modern walaupun namanya berawalan."],
      ),
      h("Kata yang terlalu panjang"),
      parts(["overflow-wrap: anywhere", "Alamat web yang panjang boleh dipotong supaya tidak keluar layar."], ["hyphens: auto", "Memberi tanda hubung, sesuai `lang` halaman kalau browser punya kamusnya."]),
      h("Daftar dan bayangan"),
      demo(`
ul { list-style: square; padding-left: 1.2rem; }
li::marker { color: teal; }
.polos { list-style: none; padding: 0; }
h3 { text-shadow: 0 2px 4px rgb(0 0 0 / 0.3); }`, `<h3>Menu</h3>\n<ul>\n  <li>Kopi</li>\n  <li>Roti</li>\n</ul>\n<ul class="polos">\n  <li>Tanpa titik</li>\n</ul>`),
      parts(["list-style", "Bentuk titik: `disc`, `circle`, `square`, `decimal`, atau `none`."], ["text-shadow", "Geser kanan, geser bawah, kabur, lalu warna."]),
      code(`
.kolom {
  columns: 2 16rem; /* maksimal 2 kolom, minimal selebar 16rem */
  column-gap: 2rem;
}`),
    ],
    troubles: [
      trouble("Tanda “…” tidak muncul", "Salah satu syaratnya kurang.", "Kotak tidak punya batas lebar, atau `overflow: hidden` belum ditulis.", "Lengkapi `white-space`, `overflow`, dan `text-overflow`. Di dalam flex, tambahkan `min-width: 0`."),
      trouble("text-align: center tidak menggeser kotak", "`text-align` hanya menggeser isi sebaris.", "Yang ingin digeser adalah kotaknya sendiri.", "Pakai `margin-inline: auto` dengan lebar tertentu."),
    ],
    exercises: [
      ex("css-teks-potong", "fill_blank", "Judul satu baris", "Lengkapi supaya judul panjang berakhir dengan “…”.", `<h3 class="judul">Es kopi susu gula aren dengan krim lembut dan taburan cokelat</h3>`,
        `.judul {\n  white-space: ___;\n  overflow: hidden;\n  text-overflow: ___;\n}`, `.judul {\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}`, [2, 4], [rule(".judul", "white-space: nowrap", "Tidak pindah baris"), rule(".judul", "text-overflow: ellipsis", "Berakhir dengan elipsis")], ["Yang pertama berarti “jangan bungkus baris”.", "Tanda “…” disebut ellipsis."]),
      ex("css-teks-label", "scratch", "Label kecil", "Buat `.label` huruf besar semua lewat CSS, dengan jarak huruf `0.08em` dan rata tengah.", `<p class="label">Kabar baru</p>`,
        ``, `.label {\n  text-transform: uppercase;\n  letter-spacing: 0.08em;\n  text-align: center;\n}`, [], [rule(".label", "text-transform: uppercase", "Huruf besar semua"), rule(".label", ["letter-spacing: 0.08em", "letter-spacing: .08em"], "Jarak huruf 0.08em"), rule(".label", "text-align: center", "Rata tengah"), has("{", "Aturan ditulis lengkap")], ["Tiga properti: transform, spacing, align."], 25),
    ],
  },
]);
