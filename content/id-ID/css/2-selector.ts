import { chapter, code, compare, demo, ex, h, has, lacks, note, p, parts, rule, trouble } from "./kit";

const menu = `<ul class="menu">
  <li class="item">Kopi</li>
  <li class="item habis">Teh</li>
  <li class="item">Roti</li>
</ul>`;

export default chapter("Memilih elemen", [
  {
    id: "css-selector", title: "Selector dasar", summary: "Memilih lewat nama elemen, class, dan id.", minutes: 9,
    sources: ["selectors", "webdev"],
    blocks: [
      p("Selector menjawab pertanyaan “elemen mana?”. Di sinilah `class` yang kamu pasang di HTML mulai terpakai."),
      demo(`
li { padding: 6px; }
.item { background: white; }
.item.habis { color: gray; text-decoration: line-through; }
#judul { color: firebrick; }`, `<h2 id="judul">Menu</h2>\n${menu}`),
      parts(
        ["li", "Semua elemen `<li>`. Ditulis tanpa tanda apa pun."],
        [".item", "Semua elemen dengan class `item`."],
        [".item.habis", "Elemen yang punya **kedua** class. Tidak ada spasi di antaranya."],
        ["#judul", "Satu elemen dengan id `judul`."],
        ["*", "Semua elemen. Biasanya hanya untuk pengaturan awal."],
      ),
      h("Beberapa selector sekaligus"),
      code(`
h1, h2, h3 {
  line-height: 1.2;
}`),
      p("Koma berarti “dan juga”. Ketiga judul memakai aturan yang sama."),
      h("Spasi itu penting"),
      parts(
        [".kartu.promo", "Satu elemen dengan dua class."],
        [".kartu .promo", "Elemen `promo` yang berada **di dalam** `kartu`."],
        [".kartu, .promo", "Semua `kartu` dan semua `promo`."],
        ["p.info", "Elemen `<p>` yang punya class `info`."],
      ),
      h("Pilih class lebih dulu"),
      p("Class bisa dipakai ulang dan mudah ditimpa. `id` terlalu kuat untuk gaya, jadi simpan untuk tautan dan label. Nama elemen cocok untuk pengaturan umum seperti `body` atau `a`."),
      compare(`#tombol-pesan { background: teal; }\n#tombol-kirim { background: teal; }`, `.tombol { background: teal; }`, "Dua tombol dengan gaya sama cukup memakai satu class."),
    ],
    troubles: [
      trouble("Aturan untuk class tidak berpengaruh", "Selector tidak menemukan elemen.", "Titik di depan nama class lupa ditulis, sehingga `kartu` dianggap nama elemen.", "Tulis `.kartu`. Periksa juga huruf besar dan kecilnya."),
    ],
    exercises: [
      ex("css-selector-titik", "fix_bug", "Class tanpa titik", "Aturan ini mencari elemen bernama `item`. Perbaiki supaya memilih class `item`.", menu,
        `item {\n  padding: 8px;\n}`, `.item {\n  padding: 8px;\n}`, [1], [rule(".item", "padding: 8px", "Aturan memilih class item")], ["Selector class diawali satu tanda baca."], 15),
      ex("css-selector-dua", "scratch", "Yang sudah habis", "Beri `color: gray` hanya pada elemen yang punya class `item` **dan** `habis`.", menu,
        ``, `.item.habis {\n  color: gray;\n}`, [], [rule([".item.habis", ".habis.item"], "color: gray", "Kedua class digabung dan berwarna gray")], ["Tulis kedua class berdempetan, tanpa spasi."], 20),
    ],
  },
  {
    id: "css-kombinator", title: "Kombinator dan atribut", summary: "Memilih menurut hubungan dan atribut elemen.", minutes: 10,
    sources: ["selectors", "webdev"],
    blocks: [
      p("Kombinator menghubungkan dua selector. Dengan ini kamu bisa berkata “tautan di dalam menu” tanpa menambah class di setiap tautan."),
      demo(`
.kotak p { color: slategray; }
.kotak > p { font-weight: bold; }
h3 + p { background: gold; }
h3 ~ p { padding-left: 12px; }`, `<div class="kotak">
  <h3>Promo</h3>
  <p>Tepat setelah judul.</p>
  <p>Masih saudara judul.</p>
  <div><p>Di dalam div lain.</p></div>
</div>`),
      parts(
        [".kotak p", "**Turunan.** Semua `<p>` di dalam `.kotak`, sedalam apa pun."],
        [".kotak > p", "**Anak langsung.** Hanya `<p>` satu tingkat di bawahnya."],
        ["h3 + p", "**Saudara berikutnya.** Satu `<p>` tepat setelah `<h3>`."],
        ["h3 ~ p", "**Saudara setelahnya.** Semua `<p>` setelah `<h3>` dengan induk yang sama."],
      ),
      h("Selector atribut"),
      demo(`
a[target="_blank"] { color: firebrick; }
a[href^="tel:"] { font-weight: bold; }
a[href$=".pdf"] { text-decoration-style: dotted; }
input[required] { border: 2px solid firebrick; }`, `<p><a href="https://contoh.id" target="_blank">Situs lain</a></p>
<p><a href="tel:+62812">Telepon</a></p>
<p><a href="/menu.pdf">Unduh menu</a></p>
<label>Nama <input name="nama" required></label>`),
      parts(
        ["[required]", "Punya atribut itu, apa pun nilainya."],
        [`[target="_blank"]`, "Nilainya sama persis."],
        [`[href^="tel:"]`, "Nilainya **diawali** teks itu."],
        [`[href$=".pdf"]`, "Nilainya **diakhiri** teks itu."],
        [`[href*="promo"]`, "Nilainya **mengandung** teks itu."],
        [`[data-status="baru" i]`, "Huruf `i` membuat huruf besar dan kecil dianggap sama."],
      ),
      compare(`body main section div.kartu ul li a { color: teal; }`, `.kartu a { color: teal; }`, "Selector panjang mudah rusak saat susunan HTML berubah. Pakai sependek mungkin."),
      note("CSS dibaca dari kanan. Untuk `.kartu a`, browser mencari semua `<a>` dulu, lalu memeriksa apakah ada `.kartu` di atasnya."),
    ],
    troubles: [
      trouble("h3 + p tidak mengenai paragraf", "Paragraf itu bukan saudara tepat setelah judul.", "Ada elemen lain di antaranya, atau induknya berbeda.", "Pakai `~` kalau boleh ada elemen di antaranya, atau periksa susunan HTML-nya."),
    ],
    exercises: [
      ex("css-kombinator-anak", "fill_blank", "Hanya anak langsung", "Isi kombinator supaya hanya `<li>` tingkat pertama yang tebal.", `<ul class="daftar">\n  <li>Minuman\n    <ul><li>Kopi</li></ul>\n  </li>\n  <li>Makanan</li>\n</ul>`,
        `.daftar ___ li {\n  font-weight: bold;\n}\n\n.daftar li li {\n  font-weight: normal;\n}`, `.daftar > li {\n  font-weight: bold;\n}\n\n.daftar li li {\n  font-weight: normal;\n}`, [1],
        [rule(".daftar > li", "font-weight: bold", "Memilih anak langsung")], ["Tandanya seperti panah ke kanan."], 15),
      ex("css-kombinator-pdf", "scratch", "Tandai tautan PDF", "Beri `font-weight: bold` pada semua tautan yang `href`-nya diakhiri `.pdf`.", `<p><a href="/menu.pdf">Unduh menu</a></p>\n<p><a href="/kontak">Kontak</a></p>`,
        ``, `a[href$=".pdf"] {\n  font-weight: bold;\n}`, [], [rule([`a[href$=".pdf"]`, `[href$=".pdf"]`], "font-weight: bold", "Tautan PDF tebal")], ["Pakai tanda `$=`.", "Nilainya ditulis di antara tanda kutip."], 25),
    ],
  },
  {
    id: "css-pseudo-class", title: "Pseudo-class", summary: "Mengatur elemen menurut keadaan atau urutannya.", minutes: 11,
    sources: ["pseudoClass", "webdev"],
    blocks: [
      p("Pseudo-class memilih elemen dalam keadaan tertentu: disentuh kursor, sedang dipilih, atau berada di urutan ketiga. Ditulis dengan satu titik dua."),
      demo(`
.tombol { padding: 10px 16px; background: teal; color: white; border: 0; border-radius: 8px; }
.tombol:hover { background: darkslategray; }
.tombol:active { background: black; }
.tombol:focus-visible { outline: 3px solid orange; outline-offset: 2px; }
.tombol:disabled { background: gray; }`, `<button class="tombol" type="button">Pesan</button>\n<button class="tombol" type="button" disabled>Habis</button>`),
      parts(
        [":hover", "Kursor berada di atasnya. Di layar sentuh biasanya muncul setelah diketuk."],
        [":active", "Sedang ditekan."],
        [":focus-visible", "Sedang dipilih dan perlu ditandai, misalnya lewat tombol Tab."],
        [":focus-within", "Ada isi di dalamnya yang sedang dipilih."],
        [":disabled", "Elemen formulir yang dimatikan."],
      ),
      note("Jangan menghapus garis fokus dengan `outline: none` tanpa penggantinya. Pengguna keyboard jadi tidak tahu sedang berada di mana."),
      h("Keadaan tautan"),
      p("Tulis dengan urutan ini, karena yang terakhir menang: `:link`, `:visited`, `:hover`, `:focus-visible`, `:active`."),
      h("Menurut urutan"),
      demo(`
li:first-child { font-weight: bold; }
li:last-child { color: firebrick; }
li:nth-child(even) { background: white; }`, `<ol>\n  <li>Senin</li>\n  <li>Selasa</li>\n  <li>Rabu</li>\n  <li>Kamis</li>\n</ol>`),
      parts(
        [":first-child", "Anak pertama dari induknya."],
        [":last-child", "Anak terakhir."],
        [":nth-child(3)", "Anak ketiga."],
        [":nth-child(even)", "Urutan genap. `odd` untuk ganjil."],
        [":nth-child(3n)", "Kelipatan tiga: 3, 6, 9."],
        [":nth-child(3n + 1)", "Mulai dari 1, lalu lompat tiga: 1, 4, 7."],
        [":nth-of-type(2)", "Elemen kedua dari jenis yang sama."],
        [":only-child", "Satu-satunya anak."],
        [":empty", "Tidak punya isi."],
      ),
      h("Keadaan formulir"),
      demo(`
input { border: 2px solid gray; padding: 8px; }
input:user-invalid { border-color: crimson; }
input:user-valid { border-color: seagreen; }
input:checked + span { font-weight: bold; }`, `<p><label>Email <input type="email" required></label></p>\n<p><label><input type="checkbox"><span> Ingat saya</span></label></p>`),
      parts(
        [":user-invalid", "Isian salah, setelah pengunjung mencoba mengisinya."],
        [":invalid", "Isian salah, termasuk saat halaman baru dibuka."],
        [":checked", "Kotak centang atau radio yang dipilih."],
        [":required", "Kolom yang wajib diisi."],
        [":placeholder-shown", "Kolom masih kosong dan menampilkan contoh isian."],
      ),
      h("Pengecualian"),
      code(`
.menu li:not(:last-child) {
  border-bottom: 1px solid lightgray;
}`),
      p("`:not()` memilih semua yang **tidak** cocok. Di sini semua butir punya garis, kecuali yang terakhir."),
    ],
    troubles: [
      trouble("p:first-child tidak memilih paragraf pertama", "Paragraf itu bukan anak pertama.", "Ada judul sebelum paragraf. `:first-child` menghitung semua jenis elemen.", "Pakai `p:first-of-type`."),
      trouble("Warna :hover tidak muncul", "Aturan lain menang.", "`:visited` atau aturan biasa ditulis setelah `:hover`.", "Pindahkan `:hover` ke bawah."),
    ],
    exercises: [
      ex("css-pseudo-class-genap", "fill_blank", "Baris selang-seling", "Beri latar putih pada setiap baris genap.", `<ol>\n  <li>Senin</li>\n  <li>Selasa</li>\n  <li>Rabu</li>\n  <li>Kamis</li>\n</ol>`,
        `li:___(___) {\n  background: white;\n}`, `li:nth-child(even) {\n  background: white;\n}`, [1], [rule(["li:nth-child(even)", "li:nth-child(2n)"], "background: white", "Baris genap berlatar putih")], ["“Anak ke-n” dalam bahasa Inggris.", "Genap adalah `even`."], 15),
      ex("css-pseudo-class-fokus", "replace_code", "Garis fokus yang hilang", "Ganti `outline: none` dengan garis `3px solid orange`, dan jangan ubah selectornya.", `<button class="tombol" type="button">Pesan</button>`,
        `.tombol:focus-visible {\n  outline: none;\n}`, `.tombol:focus-visible {\n  outline: 3px solid orange;\n}`, [2], [rule(".tombol:focus-visible", "outline: 3px solid orange", "Garis fokus terlihat"), lacks("outline: none", "outline tidak dihapus")], ["Urutannya: tebal, jenis garis, warna."], 15),
    ],
  },
  {
    id: "css-pseudo-element", title: "Pseudo-element", summary: "Mengatur sebagian elemen atau menambah hiasan.", minutes: 9,
    sources: ["pseudoElement", "webdev"],
    blocks: [
      p("Pseudo-element mengatur **bagian** dari elemen, seperti huruf pertama, atau membuat kotak hiasan tanpa menambah HTML. Ditulis dengan dua titik dua."),
      demo(`
.wajib::after { content: " *"; color: crimson; }
.kutipan::before { content: "“"; font-size: 2em; color: teal; }
.cerita::first-letter { font-size: 2.4em; font-weight: bold; }
.cerita::selection { background: gold; }`, `<p class="wajib">Nama lengkap</p>\n<p class="kutipan">Kopi terbaik di kota.</p>\n<p class="cerita">Pada suatu pagi, Sabrina membuka kedainya.</p>`),
      parts(
        ["::before", "Kotak baru sebelum isi elemen."],
        ["::after", "Kotak baru setelah isi elemen."],
        [`content: " *"`, "Isi kotaknya. **Wajib ada**, walaupun kosong: `content: \"\"`."],
        ["::first-letter", "Huruf pertama."],
        ["::first-line", "Baris pertama, mengikuti lebar layar."],
        ["::selection", "Teks yang sedang diblok."],
        ["::placeholder", "Contoh isian di kolom formulir."],
        ["::marker", "Titik atau angka daftar."],
        ["::backdrop", "Latar di belakang `<dialog>` dan popover."],
        ["::file-selector-button", "Tombol pada `<input type=\"file\">`."],
      ),
      h("Hiasan tanpa teks"),
      demo(`
.judul { display: inline-block; }
.judul::after {
  content: "";
  display: block;
  height: 4px;
  background: teal;
}`, `<h2 class="judul">Menu favorit</h2>`),
      p("`content: \"\"` membuat kotak kosong. Karena diberi `display: block` dan tinggi, kotak itu menjadi garis."),
      h("Mengambil isi dari atribut"),
      demo(`
[data-label]::before {
  content: attr(data-label) ": ";
  font-weight: bold;
}`, `<p data-label="Harga">Rp18.000</p>`),
      note("Jangan menaruh informasi penting di `content`. Teksnya tidak bisa dicari atau disalin, dan tidak semua pembaca layar membacakannya."),
      p("`<img>`, `<input>`, dan elemen tanpa isi lain umumnya tidak bisa memakai `::before` dan `::after`."),
    ],
    troubles: [
      trouble("::before tidak muncul", "Kotaknya tidak dibuat.", "`content` lupa ditulis.", "Tambahkan `content: \"\";`."),
      trouble("Garis hiasan tidak terlihat", "Kotaknya tidak punya ukuran.", "Pseudo-element awalnya sebaris, jadi `height` diabaikan.", "Tambahkan `display: block`."),
    ],
    exercises: [
      ex("css-pseudo-element-content", "fix_bug", "Tanda yang tidak muncul", "Tanda bintang belum muncul karena satu properti salah nama. Perbaiki.", `<p class="wajib">Nama lengkap</p>`,
        `.wajib::after {\n  text: " *";\n  color: crimson;\n}`, `.wajib::after {\n  content: " *";\n  color: crimson;\n}`, [2], [rule(".wajib::after", `content: " *"`, "Tanda bintang memakai content")], ["Propertinya berarti “isi”."], 15),
      ex("css-pseudo-element-garis", "scratch", "Garis bawah judul", "Buat garis dengan `.judul::after`: isi kosong, `display: block`, tinggi `4px`, dan latar `teal`.", `<h2 class="judul">Menu favorit</h2>`,
        ``, `.judul::after {\n  content: "";\n  display: block;\n  height: 4px;\n  background: teal;\n}`, [],
        [rule(".judul::after", `content: ""`, "Punya content kosong"), rule(".judul::after", "display: block", "Menjadi blok"), rule(".judul::after", "height: 4px", "Tinggi 4px"), rule(".judul::after", ["background: teal", "background-color: teal"], "Latar teal")], ["Mulai dari `content: \"\";`."], 30),
    ],
  },
  {
    id: "css-cascade", title: "Siapa yang menang?", summary: "Cascade, specificity, dan pewarisan.", minutes: 13,
    sources: ["conflicts", "specificity"],
    blocks: [
      p("Saat dua aturan berebut elemen yang sama, browser memutuskan dengan urutan pemeriksaan. Memahami bagian ini akan menghemat banyak waktu."),
      h("Urutan pemeriksaan"),
      parts(
        ["1. Asal dan kepentingan", "CSS buatanmu mengalahkan bawaan browser. `!important` mengalahkan yang biasa."],
        ["2. Layer", "Aturan di luar `@layer` mengalahkan yang di dalamnya. Dibahas di bab terakhir."],
        ["3. Specificity", "Selector yang lebih khusus menang."],
        ["4. Urutan", "Kalau semuanya sama, yang ditulis terakhir menang."],
      ),
      h("Menghitung specificity"),
      p("Setiap selector punya tiga angka: **id – class – elemen**. Bandingkan dari kiri. Angka kiri yang lebih besar langsung menang."),
      parts(
        ["p", "0-0-1. Satu elemen."],
        [".info", "0-1-0. Satu class."],
        ["p.info", "0-1-1. Satu class dan satu elemen."],
        [".kartu .judul", "0-2-0. Dua class."],
        ["a:hover", "0-1-1. Pseudo-class dan atribut dihitung seperti class."],
        ["p::before", "0-0-2. Pseudo-element dihitung seperti elemen."],
        ["#menu", "1-0-0. Satu id mengalahkan class sebanyak apa pun."],
        ["*", "0-0-0. Tidak menambah apa-apa. `:where()` juga."],
        [`style="…"`, "Mengalahkan semua selector biasa."],
      ),
      demo(`
.info { color: seagreen; }
p { color: crimson; }`, `<p class="info">Hijau. Class (0-1-0) mengalahkan elemen (0-0-1), walaupun ditulis lebih dulu.</p>`),
      h("Tentang !important"),
      code(`
.sembunyi {
  display: none !important;
}`),
      p("`!important` melompati specificity. Untuk mengalahkannya, kamu butuh `!important` lain, dan lama-lama semuanya penting. Batasi untuk class pembantu seperti contoh ini."),
      compare(`.tombol { background: teal !important; }`, `.formulir .tombol { background: teal; }`, "Naikkan specificity sedikit, atau rapikan urutannya. Itu lebih mudah ditimpa nanti."),
      h("Pewarisan"),
      demo(`
.kotak {
  color: teal;
  font-family: monospace;
  border: 2px solid teal;
  padding: 8px;
}`, `<div class="kotak">\n  <p>Warna dan hurufku ikut dari kotak, tetapi garis tepinya tidak.</p>\n</div>`),
      parts(
        ["Diwariskan", "`color`, `font-*`, `line-height`, `text-align`, `list-style`, `visibility`, `cursor`."],
        ["Tidak diwariskan", "`margin`, `padding`, `border`, `background`, `width`, `display`, `position`."],
      ),
      p("Karena itu, pengaturan huruf cukup ditulis sekali di `body`. Nilai warisan selalu kalah dari aturan yang mengenai elemennya langsung, sekecil apa pun specificity-nya."),
      h("Nilai khusus"),
      parts(
        ["inherit", "Ikuti nilai induk."],
        ["initial", "Pakai nilai awal properti itu."],
        ["unset", "`inherit` untuk properti yang diwariskan, `initial` untuk yang lain."],
        ["revert", "Kembali ke tampilan bawaan browser."],
      ),
      code(`
button {
  font: inherit; /* tombol tidak mewarisi huruf secara bawaan */
}`),
    ],
    troubles: [
      trouble("Deklarasi dicoret di alat pengembang", "Aturan itu kalah.", "Ada selector lain yang lebih khusus atau ditulis lebih akhir.", "Lihat aturan yang tidak dicoret untuk properti yang sama, lalu sesuaikan selectormu."),
      trouble("Warna tautan tidak mengikuti induknya", "Browser punya aturan sendiri untuk `<a>`.", "Pewarisan kalah dari aturan langsung.", "Tulis `a { color: inherit; }`."),
    ],
    exercises: [
      ex("css-cascade-kuat", "fix_bug", "Aturan yang kalah", "Paragraf seharusnya `seagreen`. Ubah selector `p` di aturan kedua menjadi `p.info` supaya menang.", `<div class="kartu"><p class="info">Tersedia</p></div>`,
        `.info {\n  color: crimson;\n}\n\np {\n  color: seagreen;\n}`, `.info {\n  color: crimson;\n}\n\np.info {\n  color: seagreen;\n}`, [5], [rule("p.info", "color: seagreen", "Selector kedua lebih kuat"), rule(".info", "color: crimson", "Aturan pertama tetap ada")], ["Gabungkan nama elemen dan class tanpa spasi."]),
      ex("css-cascade-important", "delete_code", "Tidak perlu important", "Selector `.kartu .judul` sudah lebih kuat. Hapus `!important`.", `<div class="kartu"><h3 class="judul">Promo</h3></div>`,
        `.judul {\n  color: gray;\n}\n\n.kartu .judul {\n  color: teal !important;\n}`, `.judul {\n  color: gray;\n}\n\n.kartu .judul {\n  color: teal;\n}`, [6], [lacks("!important", "Tidak ada !important"), rule(".kartu .judul", "color: teal", "Warnanya tetap teal")], ["Sisakan titik komanya."], 15),
      ex("css-cascade-inherit", "fill_blank", "Ikuti induknya", "Buat tautan memakai warna teks di sekitarnya.", `<p style="color: teal">Baca <a href="/menu">menu kami</a>.</p>`,
        `a {\n  color: ___;\n}`, `a {\n  color: inherit;\n}`, [2], [rule("a", ["color: inherit", "color: unset"], "Warna diwariskan"), has("color", "Properti color dipakai")], ["Kata Inggris untuk “mewarisi”."], 15),
    ],
  },
]);
