import { chapter, code, compare, demo, ex, h, has, lacks, list, note, p, parts, rule, steps, trouble, within } from "./kit";

export default chapter("CSS modern dan rapi", [
  {
    id: "css-nesting", title: "Nesting", summary: "Menulis aturan di dalam aturan.", minutes: 8, level: "intermediate",
    sources: ["nesting", "baseline"],
    blocks: [
      p("Nesting mengumpulkan semua gaya satu komponen di satu tempat. Dulu butuh alat seperti Sass, sekarang browser membacanya langsung."),
      demo(`
.kartu {
  background: white;
  padding: 16px;

  h3 { margin: 0; color: teal; }

  &:hover { background: lightyellow; }
  &.promo { border-left: 6px solid tomato; }

  @media (width >= 600px) {
    padding: 32px;
  }
}`, `<div class="kartu promo">\n  <h3>Es kopi susu</h3>\n  <p>Diskon hari ini.</p>\n</div>`, [360, 700]),
      parts(
        ["h3 { … }", "Sama dengan `.kartu h3`. Browser menambahkan spasi di antaranya."],
        ["&", "Berarti selector induknya, yaitu `.kartu`."],
        ["&:hover", "Sama dengan `.kartu:hover`. Tanpa `&`, artinya menjadi `.kartu :hover`."],
        ["&.promo", "Sama dengan `.kartu.promo`: satu elemen dengan dua class."],
        ["@media (…) { … }", "Media query boleh langsung berisi deklarasi untuk `.kartu`."],
      ),
      h("Kombinator di dalam nesting"),
      code(`
.menu {
  > li { padding: 8px; }        /* .menu > li */
  + p { margin-top: 0; }        /* .menu + p */
  .gelap & { color: white; }    /* .gelap .menu */
}`),
      compare(`.halaman {\n  main {\n    .kartu {\n      .judul {\n        a { color: teal; }\n      }\n    }\n  }\n}`, `.kartu {\n  .judul a { color: teal; }\n}`, "Nesting dalam menghasilkan selector panjang yang sulit ditimpa. Batasi satu atau dua tingkat."),
      note("Berbeda dari Sass, `&__judul` tidak bisa menyambung nama class. Tulis `.kartu__judul` secara lengkap."),
      p("Nesting sudah Baseline Widely available sejak Juni 2026."),
    ],
    troubles: [
      trouble("Hover mengenai anak, bukan kartunya", "Browser membaca `.kartu :hover` dengan spasi.", "Tanda `&` lupa ditulis.", "Tulis `&:hover`."),
    ],
    exercises: [
      ex("css-nesting-hover", "fix_bug", "Hover yang salah sasaran", "Tambahkan satu tanda supaya `:hover` berlaku untuk tombolnya sendiri.", `<button class="tombol" type="button">Pesan</button>`,
        `.tombol {\n  background: gold;\n\n  :hover {\n    background: orange;\n  }\n}`, `.tombol {\n  background: gold;\n\n  &:hover {\n    background: orange;\n  }\n}`, [4], [{ kind: "source", pattern: "&:hover\\s*\\{\\s*background\\s*:\\s*orange", label: "Memakai &:hover" }], ["Tanda itu berarti “selector induk”."], 15),
      ex("css-nesting-tulis", "scratch", "Satukan aturannya", "Tulis dengan nesting: `.kartu` punya `padding: 16px`, dan `h3` di dalamnya berwarna `teal`.", `<div class="kartu"><h3>Kopi</h3></div>`,
        ``, `.kartu {\n  padding: 16px;\n\n  h3 {\n    color: teal;\n  }\n}`, [], [{ kind: "source", pattern: "\\.kartu\\s*\\{[^{}]*padding\\s*:\\s*16px\\s*;", label: "Kartu punya padding" }, { kind: "source", pattern: "\\.kartu\\s*\\{[^{}]*[;{\\s](?:&\\s+|&?\\s*>\\s*)?h3\\s*\\{\\s*color\\s*:\\s*teal\\s*;?\\s*\\}[^{}]*\\}", label: "h3 berada di dalam .kartu" }], ["Tulis `h3 { … }` sebelum kurung penutup `.kartu`."], 25),
    ],
  },
  {
    id: "css-has", title: ":has(), :is(), dan :where()", summary: "Memilih induk, dan menyingkat selector.", minutes: 9, level: "intermediate",
    sources: ["has", "specificity"],
    blocks: [
      p("Selama puluhan tahun, CSS hanya bisa memilih ke bawah. `:has()` memilih elemen berdasarkan **isinya**, jadi induk bisa mengikuti keadaan anaknya."),
      demo(`
.pilihan { display: block; padding: 12px; margin-bottom: 6px; background: white; border: 2px solid lightgray; }
.pilihan:has(:checked) { border-color: teal; background: honeydew; }`, `<label class="pilihan"><input type="radio" name="ukuran" checked> Kecil</label>\n<label class="pilihan"><input type="radio" name="ukuran"> Besar</label>`),
      parts(
        [".pilihan:has(:checked)", "`.pilihan` yang di dalamnya ada kotak tercentang."],
        [".kartu:has(img)", "Kartu yang berisi gambar."],
        [".kartu:has(> img)", "Kartu yang gambarnya anak langsung."],
        [".kartu:not(:has(img))", "Kartu tanpa gambar."],
        ["h2:has(+ p)", "Judul yang tepat diikuti paragraf."],
      ),
      h("Contoh di formulir"),
      demo(`
.kolom { min-height: 90px; }
.kolom:has(input:user-invalid) label { color: crimson; }
.kolom:has(input:user-invalid)::after { content: "Alamat email belum benar"; display: block; color: crimson; }`, `<div class="kolom">\n  <label for="surel">Email</label>\n  <input id="surel" type="email" required>\n</div>`),
      p("Ketik sesuatu yang bukan email, lalu pindah dari kolomnya. Label ikut memerah tanpa JavaScript. Untuk formulir sungguhan, tulis pesan kesalahan di HTML supaya dibacakan pembaca layar."),
      h(":is() menyingkat"),
      code(`
/* Panjang */
article h2 a, article h3 a, article h4 a { color: teal; }

/* Singkat */
article :is(h2, h3, h4) a { color: teal; }`),
      h(":where() tidak menambah kekuatan"),
      demo(`
:where(.kartu p) { color: crimson; }
p { color: seagreen; }`, `<div class="kartu"><p>Hijau, karena :where() bernilai nol.</p></div>`),
      parts([":is(…)", "Kekuatannya sama dengan isi yang paling kuat."], [":where(…)", "Kekuatannya selalu 0. Cocok untuk gaya dasar yang mudah ditimpa."], [":has(…)", "Mengikuti isi yang paling kuat, seperti `:is()`."]),
      note("`:has()` tidak bisa bersarang di dalam `:has()` lain. Hindari `body:has(…)` untuk hal yang sering berubah, karena browser harus memeriksa seluruh halaman."),
    ],
    troubles: [
      trouble("Aturan dengan :is() sulit ditimpa", "Kekuatannya mengikuti isi terkuat.", "Ada `#id` di dalam daftarnya.", "Keluarkan id-nya, atau pakai `:where()`."),
    ],
    exercises: [
      ex("css-has-gambar", "fill_blank", "Kartu bergambar", "Hanya kartu yang berisi `<img>` yang tidak punya padding.", `<div class="kartu"><img src="a.jpg" alt="Kopi"></div>\n<div class="kartu">Tanpa gambar</div>`,
        `.kartu {\n  padding: 16px;\n}\n\n.kartu:___(___) {\n  padding: 0;\n}`, `.kartu {\n  padding: 16px;\n}\n\n.kartu:has(img) {\n  padding: 0;\n}`, [5], [rule([".kartu:has(img)", ".kartu:has(> img)"], "padding: 0", "Kartu bergambar tanpa padding")], ["Kata Inggris untuk “punya”."]),
      ex("css-has-singkat", "replace_code", "Singkat selectornya", "Tulis ulang dengan `:is()` menjadi satu selector.", `<article class="isi"><h2>Judul</h2><h3>Subjudul</h3></article>`,
        `.isi h2,\n.isi h3 {\n  color: teal;\n}`, `.isi :is(h2, h3) {\n  color: teal;\n}`, [1, 2], [rule([".isi :is(h2, h3)", ".isi :is(h3, h2)"], "color: teal", "Memakai :is()")], ["Ada spasi sebelum `:is`."]),
    ],
  },
  {
    id: "css-layer", title: "Layer dan scope", summary: "Mengatur prioritas tanpa perang selector.", minutes: 9, level: "intermediate",
    sources: ["layers", "conflicts"],
    blocks: [
      p("Di proyek besar, gaya dasar, pustaka, dan komponen sering berebut. `@layer` membagi CSS menjadi lapisan dengan urutan yang kamu tentukan."),
      demo(`
@layer dasar, komponen, bantuan;

@layer bantuan {
  .merah { color: crimson; }
}
@layer komponen {
  div.kotak p.teks { color: teal; }
}
@layer dasar {
  p { color: gray; }
}`, `<div class="kotak"><p class="teks merah">Merah menang, walaupun selectornya lebih lemah.</p></div>`),
      parts(
        ["@layer dasar, komponen, bantuan;", "Menentukan urutan. Yang disebut terakhir paling kuat."],
        ["@layer bantuan { … }", "Mengisi lapisan. Boleh ditulis berkali-kali dan dalam urutan apa pun."],
        [".merah", "Specificity hanya dibandingkan di dalam lapisan yang sama. Antarlapisan, yang menang adalah lapisannya."],
      ),
      h("Dua hal yang mengejutkan"),
      list("Aturan **di luar** layer selalu mengalahkan yang di dalam.", "Dengan `!important`, urutannya terbalik: lapisan pertama yang menang."),
      h("Menjinakkan pustaka"),
      code(`
@layer pustaka, situs;
@import url("pustaka.css") layer(pustaka);

@layer situs {
  .tombol { border-radius: 12px; }
}`),
      p("Semua gaya pustaka masuk ke lapisan lemah. Kamu bisa menimpanya dengan selector sederhana, tanpa `!important`."),
      h("@scope"),
      code(`
@scope (.kartu) to (.isi) {
  img { border-radius: 8px; }
}`),
      parts(["(.kartu)", "Batas luar. Aturan hanya berlaku di dalam `.kartu`."], ["to (.isi)", "Batas dalam. Isi `.isi` tidak ikut terpengaruh."]),
      note("`@layer` sudah aman dipakai luas. `@scope` baru tersedia di semua browser utama pada 2026, jadi pakai dengan hati-hati."),
    ],
    troubles: [
      trouble("Aturan di dalam layer tidak pernah menang", "Ada aturan di luar layer.", "Sebagian CSS belum dimasukkan ke lapisan.", "Masukkan semuanya ke lapisan, atau taruh hanya gaya yang memang harus lemah."),
    ],
    exercises: [
      ex("css-layer-urutan", "fix_bug", "Urutan lapisan", "Lapisan `tema` harus mengalahkan `dasar`. Perbaiki baris pertama.", `<p>Halo</p>`,
        `@layer tema, dasar;\n\n@layer dasar {\n  p { color: gray; }\n}\n\n@layer tema {\n  p { color: teal; }\n}`, `@layer dasar, tema;\n\n@layer dasar {\n  p { color: gray; }\n}\n\n@layer tema {\n  p { color: teal; }\n}`, [1], [has("@layer dasar, tema;", "tema disebut terakhir")], ["Yang disebut terakhir paling kuat."], 20),
    ],
  },
  {
    id: "css-rapi", title: "Menata file CSS", summary: "Gaya awal, penamaan, dan cara mencari masalah.", minutes: 10,
    sources: ["webdev", "validator"],
    blocks: [
      h("Gaya awal"),
      p("Setiap browser punya gaya bawaan. Beberapa baris ini meratakan bedanya dan menghilangkan masalah yang paling sering muncul."),
      code(`
*, *::before, *::after { box-sizing: border-box; }

* { margin: 0; }

body { min-height: 100svh; line-height: 1.6; }

img, picture, video, canvas, svg { display: block; max-width: 100%; }

input, button, textarea, select { font: inherit; }

h1, h2, h3, h4 { line-height: 1.2; text-wrap: balance; }

p, h1, h2, h3, h4 { overflow-wrap: break-word; }`),
      parts(["* { margin: 0; }", "Semua jarak kamu tentukan sendiri."], ["display: block", "Menghilangkan celah kecil di bawah gambar."], ["font: inherit", "Kolom dan tombol memakai huruf halaman."]),
      h("Urutan file"),
      steps("Variabel di `:root`.", "Gaya awal.", "Elemen dasar: `body`, `a`, judul.", "Tata letak halaman.", "Komponen: tombol, kartu, menu.", "Class bantuan, misalnya `.khusus-pembaca`."),
      h("Penamaan"),
      code(`
.kartu { }              /* komponen */
.kartu__judul { }       /* bagian di dalamnya */
.kartu--promo { }       /* varian */`),
      p("Cara ini disebut **BEM**: Block, Element, Modifier. Dari namanya saja, kamu tahu hubungan setiap class. Tidak wajib, yang penting satu proyek memakai satu cara."),
      compare(`.merah-besar { }\n.kiri2 { }\n.kotakBaru { }`, `.peringatan { }\n.menu-samping { }\n.kartu-produk { }`, "Nama menurut fungsi tetap benar walaupun tampilannya berubah."),
      h("Menjaga jarak"),
      code(`
.tumpuk > * + * {
  margin-block-start: var(--jarak, 1rem);
}`),
      p("Setiap anak selain yang pertama mendapat jarak atas. Tidak ada jarak berlebih di awal atau akhir."),
      h("Kalau tampilannya salah"),
      steps("Pilih elemennya di alat pengembang.", "Pastikan aturanmu muncul di panel Styles. Kalau tidak ada, selectornya salah.", "Kalau dicoret, ada aturan lain yang menang.", "Kalau ada tanda peringatan, nilai atau namanya salah.", "Periksa gambar kotak di tab Computed untuk melihat margin dan padding.", "Matikan aturan satu per satu sampai masalahnya hilang."),
      note("Buat garis bantu sementara: `* { outline: 1px solid red; }`. Semua kotak terlihat, dan ukurannya tidak berubah."),
    ],
    troubles: [
      trouble("Ada celah kecil di bawah gambar", "Gambar dianggap huruf, jadi ada ruang untuk ekor huruf seperti g dan y.", "`<img>` bawaannya sebaris.", "Tambahkan `display: block`."),
    ],
    exercises: [
      ex("css-rapi-awal", "scratch", "Gaya awal", "Tulis tiga aturan: `*` memakai `box-sizing: border-box`, `img` memakai `max-width: 100%`, dan `button` memakai `font: inherit`.", `<img src="kopi.jpg" alt="Kopi">\n<button type="button">Pesan</button>`,
        ``, `* {\n  box-sizing: border-box;\n}\n\nimg {\n  max-width: 100%;\n}\n\nbutton {\n  font: inherit;\n}`, [], [rule("*", "box-sizing: border-box", "border-box untuk semua"), rule("img", "max-width: 100%", "Gambar tidak meluap"), rule("button", "font: inherit", "Tombol mewarisi huruf")], ["Tiga selector: `*`, `img`, `button`."], 25),
      ex("css-rapi-nama", "replace_code", "Nama yang bertahan", "Ganti nama class `.teks-merah` menjadi `.peringatan`.", `<p class="peringatan">Stok tinggal dua</p>`,
        `.teks-merah {\n  color: crimson;\n}`, `.peringatan {\n  color: crimson;\n}`, [1], [rule(".peringatan", "color: crimson", "Nama menurut fungsi"), lacks(".teks-merah", "Nama lama tidak ada")], ["Titiknya jangan hilang."], 10),
    ],
  },
  {
    id: "css-akhir", title: "Halaman lengkap dengan CSS", summary: "Variabel, grid, media query, dan animasi dalam satu halaman.", minutes: 15, level: "intermediate",
    sources: ["webdev", "design", "validator"],
    blocks: [
      p("Halaman ini memakai banyak hal yang sudah kamu pelajari. Ganti lebarnya, lalu cocokkan perubahannya dengan kodenya."),
      demo(`
:root {
  --utama: #0f766e;
  --latar: #f8fafc;
  --kartu: white;
  --teks: #0f172a;
  --redup: #475569;
  --jarak: clamp(1rem, 4vw, 2rem);
}
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; background: var(--latar); color: var(--teks); line-height: 1.6; }

.kepala {
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  padding: 0.75rem var(--jarak); background: var(--kartu);
}
.kepala a { color: inherit; }

.sampul { padding: calc(var(--jarak) * 1.5) var(--jarak); background: var(--utama); color: white; }
.sampul h1 { margin: 0; font-size: clamp(1.75rem, 1rem + 4vw, 3.25rem); line-height: 1.1; text-wrap: balance; }

.tombol {
  display: inline-block; margin-top: 1rem; padding: 0.75rem 1.25rem; border-radius: 0.5rem;
  background: white; color: var(--utama); font-weight: 700; text-decoration: none;
  transition: translate 200ms ease-out;
}
.tombol:focus-visible { outline: 3px solid gold; outline-offset: 3px; }

.produk { display: grid; gap: 1rem; padding: var(--jarak); }
.kartu { background: var(--kartu); padding: 1rem; border-radius: 0.75rem; }
.kartu h2 { margin: 0; font-size: 1.1rem; }
.kartu p { margin: 0; color: var(--redup); }

@media (width >= 600px) { .produk { grid-template-columns: repeat(3, 1fr); } }
@media (hover: hover) { .tombol:hover { translate: 0 -2px; } }
@media (prefers-reduced-motion: no-preference) {
  .kartu { animation: naik 500ms ease-out both; animation-delay: calc(var(--i) * 90ms); }
}
@keyframes naik { from { opacity: 0; translate: 0 16px; } }`, `<header class="kepala">
  <strong>Kedai Sabrina</strong>
  <nav><a href="#menu">Menu</a></nav>
</header>
<main>
  <section class="sampul">
    <h1>Kopi lokal, diseduh pelan</h1>
    <a class="tombol" href="#menu">Lihat menu</a>
  </section>
  <section class="produk" id="menu" aria-label="Menu favorit">
    <article class="kartu" style="--i: 0"><h2>Es kopi susu</h2><p>Rp18.000</p></article>
    <article class="kartu" style="--i: 1"><h2>Teh jahe</h2><p>Rp10.000</p></article>
    <article class="kartu" style="--i: 2"><h2>Roti bakar</h2><p>Rp12.000</p></article>
  </section>
</main>`, [360, 768, 1100]),
      h("Yang dipakai"),
      parts(
        [":root { --utama … }", "Semua warna di satu tempat."],
        ["--jarak: clamp(…)", "Jarak tepi melebar bersama layar."],
        [".kepala", "Flexbox: logo di kiri, menu di kanan."],
        [".sampul h1", "Ukuran huruf lentur dengan `clamp()`."],
        [".produk", "Grid satu kolom, lalu tiga kolom mulai 600px."],
        ["(hover: hover)", "Efek hover hanya untuk mouse."],
        ["(prefers-reduced-motion: no-preference)", "Animasi menghormati pilihan pengunjung."],
        ["calc(var(--i) * 90ms)", "Kartu muncul bergantian."],
      ),
      h("Daftar periksa"),
      list("Tidak bisa digeser ke samping di lebar 320px.", "Teks tetap terbaca saat diperbesar 200%.", "Kontras teks minimal 4,5 : 1.", "Garis fokus terlihat saat memakai Tab.", "Tombol cukup besar untuk jari.", "Animasi berhenti kalau pengunjung memintanya.", "Tidak ada kesalahan di `jigsaw.w3.org/css-validator`."),
      p("Validator kadang belum mengenal fitur terbaru. Cocokkan peringatannya dengan MDN sebelum menghapus sesuatu."),
      h("Setelah ini"),
      p("HTML memberi isi dan CSS memberi tampilan. Berikutnya JavaScript, untuk membuat halaman merespons tindakan pengunjung."),
    ],
    troubles: [
      trouble("Berantakan hanya di satu lebar layar", "Susunannya berubah terlalu cepat atau terlalu lambat.", "Breakpoint dipilih menurut merek perangkat.", "Geser jendela pelan-pelan, lalu pindahkan breakpoint ke lebar saat isinya mulai sesak."),
    ],
    exercises: [
      ex("css-akhir-periksa", "fix_bug", "Empat perbaikan", "Perbaiki: lebar tetap menjadi `max-width`, class tanpa titik, satuan yang hilang di `gap`, dan garis fokus yang dihapus (jadikan `3px solid orange`).", `<div class="wadah"><div class="daftar"><button class="tombol" type="button">Pesan</button><button class="tombol" type="button">Menu</button></div></div>`,
        `.wadah {\n  width: 900px;\n}\n\ndaftar {\n  display: flex;\n  gap: 12;\n}\n\n.tombol:focus-visible {\n  outline: none;\n}`, `.wadah {\n  max-width: 900px;\n}\n\n.daftar {\n  display: flex;\n  gap: 12px;\n}\n\n.tombol:focus-visible {\n  outline: 3px solid orange;\n}`, [2, 5, 7, 11], [rule(".wadah", "max-width: 900px", "Lebar menjadi batas"), rule(".daftar", "display: flex", "Selector class benar"), rule(".daftar", "gap: 12px", "Satuan lengkap"), rule(".tombol:focus-visible", "outline: 3px solid orange", "Garis fokus terlihat")], ["Kerjakan dari baris yang ditandai."], 40),
      ex("css-akhir-karya", "scratch", "Gaya untuk halamanmu", "Buat: variabel `--utama` di `:root` yang dipakai lewat `var()`, `.daftar` dengan grid, media query lebar minimal `600px`, `.tombol` dengan transition, dan `transition: none` untuk `.tombol` saat pengunjung meminta gerakan dikurangi.", `<h1>Kucingku</h1>\n<div class="daftar"><p>Oyen</p><p>Mimi</p></div>\n<button class="tombol" type="button">Beri makan</button>`,
        ``, `:root {\n  --utama: teal;\n}\n\nh1 {\n  color: var(--utama);\n}\n\n.daftar {\n  display: grid;\n  gap: 1rem;\n}\n\n@media (width >= 600px) {\n  .daftar {\n    grid-template-columns: 1fr 1fr;\n  }\n}\n\n.tombol {\n  background: var(--utama);\n  color: white;\n  transition: translate 200ms ease-out;\n}\n\n.tombol:hover {\n  translate: 0 -2px;\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .tombol {\n    transition: none;\n  }\n}`, [], [{ kind: "source", pattern: ":root\\s*\\{[^}]*--utama\\s*:\\s*[^;}\\s]", label: "Variabel dibuat di :root" }, has("var(--utama", "Variabel dipakai"), rule(".daftar", "display: grid", "Daftar memakai grid"), has(["@media (width >= 600px)", "@media (min-width: 600px)"], "Ada media query 600px"), { kind: "source", pattern: "\\.tombol\\s*\\{[^}]*transition\\s*:\\s*(?!none)[^;}\\s]", label: "Tombol punya transition" }, within("@media (prefers-reduced-motion: reduce)", ".tombol", "transition: none", "Menghormati pilihan gerakan")], ["Mulai dari `:root`, lalu satu bagian setiap kali."], 60),
    ],
  },
  {
    id: "css-kamus", title: "Kamus CSS", summary: "Properti dan fungsi terpenting, dikelompokkan menurut tugasnya.", minutes: 10, level: "intermediate",
    sources: ["properties", "css"],
    blocks: [
      p("Ada ratusan properti CSS. Ini yang paling sering dipakai. Simpan materi ini supaya mudah dibuka lagi."),
      h("Kotak"),
      parts(["width, height", "Ukuran."], ["min-*, max-*", "Batas ukuran."], ["padding, margin", "Jarak dalam dan luar."], ["border, border-radius", "Garis dan lengkung sudut."], ["outline", "Garis luar yang tidak mengubah ukuran."], ["box-shadow", "Bayangan."], ["box-sizing", "Cara menghitung ukuran."], ["aspect-ratio", "Perbandingan sisi."], ["overflow", "Isi yang meluap."]),
      h("Teks"),
      parts(["font-family, font-size, font-weight", "Jenis, ukuran, dan ketebalan huruf."], ["line-height, letter-spacing", "Jarak baris dan huruf."], ["text-align, text-wrap", "Perataan dan pembagian baris."], ["text-decoration, text-transform", "Garis dan bentuk huruf."], ["text-overflow, white-space", "Teks terpotong dan pindah baris."], ["list-style", "Bentuk titik daftar."]),
      h("Warna dan latar"),
      parts(["color, opacity", "Warna teks dan kepekatan."], ["background", "Warna, gambar, dan gradien."], ["accent-color", "Warna kontrol formulir."], ["filter, backdrop-filter", "Efek pada elemen atau latar di belakangnya."], ["clip-path, mask-image", "Memotong bentuk."], ["mix-blend-mode", "Mencampur warna."]),
      h("Tata letak"),
      parts(["display", "Cara elemen dan anaknya disusun."], ["gap", "Jarak antaranak flex dan grid."], ["flex, flex-direction, flex-wrap", "Pengaturan Flexbox."], ["grid-template-columns, grid-template-areas", "Kolom dan denah Grid."], ["grid-column, grid-row", "Letak anak di Grid."], ["justify-content, align-items", "Perataan di dua sumbu."], ["place-items", "Singkatan perataan di Grid."], ["position, inset, z-index", "Letak khusus dan urutan tumpukan."]),
      h("Gerakan"),
      parts(["transform, translate, rotate, scale", "Mengubah letak dan bentuk."], ["transition", "Perubahan halus."], ["animation", "Menjalankan keyframes."], ["animation-timeline", "Animasi yang mengikuti guliran."], ["scroll-snap-type, scroll-behavior", "Perilaku guliran."]),
      h("Aturan dengan @"),
      parts(["@media", "Syarat layar dan pilihan pengunjung."], ["@container", "Syarat ukuran wadah."], ["@supports", "Syarat kemampuan browser."], ["@keyframes", "Tahap animasi."], ["@font-face", "Mendaftarkan font."], ["@layer", "Lapisan prioritas."], ["@property", "Variabel dengan jenis."], ["@scope", "Batas berlakunya aturan."], ["@starting-style", "Keadaan awal elemen yang baru muncul."], ["@import", "Memuat file CSS lain. Ditulis sebelum aturan biasa."]),
      h("Fungsi"),
      parts(["var()", "Mengambil variabel."], ["calc(), min(), max(), clamp()", "Hitungan ukuran."], ["rgb(), hsl(), oklch()", "Warna."], ["color-mix(), light-dark()", "Campuran warna dan pilihan menurut mode."], ["linear-gradient(), radial-gradient(), conic-gradient()", "Gradien."], ["repeat(), minmax(), fit-content()", "Ukuran kolom Grid."], ["url(), attr(), env()", "Alamat file, isi atribut, dan nilai dari perangkat."]),
      h("Selector"),
      parts([".class, #id, elemen", "Selector dasar."], ["A B, A > B, A + B, A ~ B", "Turunan, anak, saudara berikutnya, saudara setelahnya."], [":hover, :focus-visible, :active", "Keadaan saat dipakai."], [":nth-child(), :first-child, :last-child", "Urutan."], [":not(), :is(), :where(), :has()", "Pengecualian, gabungan, dan isi."], ["::before, ::after, ::marker", "Bagian elemen."]),
    ],
    troubles: [
      trouble("Properti yang dicari tidak ada di sini", "Daftar ini hanya berisi yang paling umum.", "CSS punya ratusan properti.", "Buka daftar lengkap di MDN lewat Sumber bacaan di bawah."),
    ],
    exercises: [
      ex("css-kamus-ingat", "fill_blank", "Ingat namanya", "Isi berurutan: awalan variabel, jarak antaranak, sudut melengkung, dan perubahan halus.", `<div class="baris"><button class="tombol" type="button">A</button><button class="tombol" type="button">B</button></div>`,
        `:root {\n  ___utama: teal;\n}\n\n.baris {\n  display: flex;\n  ___: 8px;\n}\n\n.tombol {\n  ___: 8px;\n  ___: background-color 200ms;\n}`, `:root {\n  --utama: teal;\n}\n\n.baris {\n  display: flex;\n  gap: 8px;\n}\n\n.tombol {\n  border-radius: 8px;\n  transition: background-color 200ms;\n}`, [2, 7, 11, 12], [rule(":root", "--utama: teal", "Nama variabel benar"), rule(".baris", "gap: 8px", "Jarak antaranak"), rule(".tombol", "border-radius: 8px", "Sudut melengkung"), rule(".tombol", "transition: background-color 200ms", "Perubahan halus")], ["Variabel diawali dua tanda hubung.", "Tiga lainnya: `gap`, `border-radius`, `transition`."], 30),
    ],
  },
]);
