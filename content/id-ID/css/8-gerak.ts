import { chapter, code, compare, demo, ex, h, lacks, list, note, p, parts, rule, steps, trouble, within } from "./kit";

export default chapter("Gerakan dan animasi", [
  {
    id: "css-transform", title: "Transform", summary: "Menggeser, memutar, dan memperbesar elemen.", minutes: 9,
    sources: ["transform", "webdev"],
    blocks: [
      p("`transform` mengubah letak atau bentuk elemen **tanpa** menggeser elemen lain. Inilah bahan dasar animasi yang lancar."),
      demo(`
div { width: 70px; height: 50px; background: teal; color: white; display: inline-block; margin: 16px; }
.a { transform: translateX(10px); }
.b { transform: rotate(12deg); }
.c { transform: scale(1.3); }
.d { transform: skewX(-12deg); }`, `<div class="a">geser</div>\n<div class="b">putar</div>\n<div class="c">besar</div>\n<div class="d">miring</div>`),
      parts(
        ["translate(10px, 20px)", "Geser ke kanan dan ke bawah. Persen dihitung dari ukuran elemen itu sendiri."],
        ["translateX(), translateY()", "Satu arah saja."],
        ["rotate(12deg)", "Putar searah jarum jam. Negatif untuk arah sebaliknya."],
        ["scale(1.3)", "Perbesar 1,3 kali. Di bawah 1 berarti mengecil."],
        ["skewX(-12deg)", "Miringkan."],
      ),
      h("Beberapa sekaligus"),
      code(`
.kartu {
  transform: translateY(-4px) rotate(2deg) scale(1.02);
}`),
      p("Dikerjakan dari kanan ke kiri, dan urutannya memengaruhi hasil. Memutar lalu menggeser tidak sama dengan menggeser lalu memutar."),
      h("Properti terpisah"),
      code(`
.kartu {
  translate: 0 -4px;
  rotate: 2deg;
  scale: 1.02;
}`),
      p("Bentuk ini lebih mudah karena setiap bagian bisa diubah atau dianimasikan sendiri. Dengan `transform`, menulis ulang satu bagian akan membuang bagian lainnya."),
      h("Titik putar"),
      demo(`
div { width: 80px; height: 40px; background: teal; margin: 20px; display: inline-block; rotate: 20deg; }
.pojok { transform-origin: top left; background: tomato; }`, `<div></div>\n<div class="pojok"></div>`),
      p("`transform-origin` menentukan titik yang diam saat elemen diputar atau diperbesar. Bawaannya di tengah."),
      h("Tiga dimensi"),
      demo(`
.panggung { perspective: 400px; padding: 16px; }
.kartu { width: 120px; height: 80px; background: teal; rotate: y 40deg; }`, `<div class="panggung">\n  <div class="kartu"></div>\n</div>`),
      parts(["perspective: 400px", "Jarak mata ke layar. Makin kecil, makin kuat kesan dalamnya. Dipasang di induk."], ["rotate: y 40deg", "Berputar pada sumbu tegak, seperti pintu."], ["backface-visibility: hidden", "Menyembunyikan bagian belakang, misalnya untuk kartu yang dibalik."]),
      note("`transform` tidak bekerja pada elemen sebaris seperti `<span>` atau `<a>`. Beri `display: inline-block`."),
    ],
    troubles: [
      trouble("Putaran hilang saat hover", "`transform` ditimpa seluruhnya.", "Aturan `:hover` hanya menulis `scale()`.", "Tulis ulang semua fungsinya, atau pakai properti terpisah `rotate` dan `scale`."),
    ],
    exercises: [
      ex("css-transform-miring", "fill_blank", "Miring sedikit", "Putar kartu 5 derajat dan perbesar 1.1 kali.", `<br><div class="kartu">Promo</div>`,
        `.kartu {\n  width: 100px;\n  background: gold;\n  transform: ___(5deg) ___(1.1);\n}`, `.kartu {\n  width: 100px;\n  background: gold;\n  transform: rotate(5deg) scale(1.1);\n}`, [4], [rule(".kartu", "transform: rotate(5deg) scale(1.1)", "Diputar dan diperbesar")], ["Satuan `deg` untuk putaran."], 15),
      ex("css-transform-hover", "fix_bug", "Putaran yang hilang", "Saat hover, kartu harus membesar **dan** tetap miring. Lengkapi aturan hover-nya.", `<br><div class="kartu">Promo</div>`,
        `.kartu {\n  transform: rotate(5deg);\n}\n\n.kartu:hover {\n  transform: scale(1.1);\n}`, `.kartu {\n  transform: rotate(5deg);\n}\n\n.kartu:hover {\n  transform: rotate(5deg) scale(1.1);\n}`, [6], [rule(".kartu:hover", ["transform: rotate(5deg) scale(1.1)", "transform: scale(1.1) rotate(5deg)", "scale: 1.1"], "Tetap miring saat membesar"), rule(".kartu", ["transform: rotate(5deg)", "rotate: 5deg"], "Kemiringan awal tetap ada")], ["Sebutkan kembali putarannya."]),
    ],
  },
  {
    id: "css-transisi", title: "Transition", summary: "Membuat perubahan berjalan halus.", minutes: 11,
    sources: ["transition", "webdev"],
    blocks: [
      p("Tanpa transition, perubahan warna atau ukuran terjadi seketika. `transition` memberinya waktu."),
      demo(`
.tombol {
  background: teal; color: white; border: 0; padding: 12px 20px; border-radius: 8px;
  transition: background-color 200ms ease-out, translate 200ms ease-out;
}
.tombol:hover, .tombol:focus-visible { background: darkslategray; translate: 0 -3px; }
.tombol:active { translate: 0; }`, `<button class="tombol" type="button">Sentuh aku</button>`),
      parts(
        ["transition", "Ditulis di keadaan **awal**, bukan di `:hover`. Dengan begitu perubahannya halus ke dua arah."],
        ["background-color", "Properti yang dihaluskan."],
        ["200ms", "Lamanya."],
        ["ease-out", "Laju perubahannya: cepat di awal, melambat di akhir."],
        [", (koma)", "Memisahkan beberapa properti."],
      ),
      h("Empat bagiannya"),
      parts(["transition-property", "Properti yang dihaluskan."], ["transition-duration", "Lama perubahan."], ["transition-timing-function", "Bentuk lajunya."], ["transition-delay", "Jeda sebelum mulai."]),
      h("Laju"),
      demo(`
@keyframes jalan { to { translate: 180px; } }
.kotak { width: 80px; background: teal; color: white; padding: 4px; margin-bottom: 6px; font-size: 12px; animation: jalan 2s infinite alternate; }
.kotak.a { animation-timing-function: linear; }
.kotak.b { animation-timing-function: ease-in; }
.kotak.c { animation-timing-function: ease-out; }
.kotak.d { animation-timing-function: cubic-bezier(.3, 1.6, .6, 1); }`, `<div class="kotak a">linear</div>\n<div class="kotak b">ease-in</div>\n<div class="kotak c">ease-out</div>\n<div class="kotak d">bezier</div>`),
      parts(
        ["linear", "Tetap dari awal sampai akhir. Untuk putaran tanpa henti."],
        ["ease-out", "Melambat di akhir. Cocok untuk elemen yang **masuk**."],
        ["ease-in", "Makin cepat. Cocok untuk elemen yang **keluar**."],
        ["ease-in-out", "Pelan di kedua ujung. Untuk perpindahan di layar."],
        ["cubic-bezier(…)", "Laju buatan sendiri. Angka kedua atau keempat di atas 1 membuatnya sedikit melewati tujuan."],
        ["steps(4)", "Meloncat dalam empat langkah."],
      ),
      h("Berapa lama?"),
      list("Umpan balik tombol: 100 sampai 200ms.", "Menu dan kartu yang muncul: 200 sampai 300ms.", "Panel besar: 300 sampai 500ms.", "Lebih dari setengah detik biasanya terasa lambat."),
      compare(`.kartu { transition: all 0.3s; }`, `.kartu { transition: translate 0.3s, box-shadow 0.3s; }`, "`all` ikut menghaluskan hal yang tidak kamu maksud, dan bisa membebani browser."),
      h("Yang bisa dan tidak bisa"),
      p("Transition berjalan pada nilai yang punya tengah-tengah, seperti angka dan warna. `display` dan `font-family` tidak punya, jadi langsung berpindah. Perubahan ke `height: auto` pada umumnya juga tidak bisa dihaluskan."),
      h("Membuka tinggi otomatis"),
      demo(`
.isi { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 300ms ease-out; }
.isi > div { overflow: hidden; }
#buka:checked ~ .isi { grid-template-rows: 1fr; }`, `<input type="checkbox" id="buka"> <label for="buka">Buka jawaban</label>\n<div class="isi"><div>Setiap hari, 08.00 sampai 21.00.</div></div>`),
      p("Baris grid bisa dihaluskan dari `0fr` ke `1fr`, walaupun tinggi isinya tidak diketahui."),
    ],
    troubles: [
      trouble("Halus saat masuk, mendadak saat keluar", "Transition hanya aktif selama hover.", "`transition` ditulis di `:hover`.", "Pindahkan ke aturan dasarnya."),
      trouble("Transition tidak berjalan", "Nilai awalnya tidak bisa dihitung.", "Dari `auto` atau `none`, atau elemen baru muncul dari `display: none`.", "Beri nilai awal yang jelas, atau pakai `@starting-style`."),
    ],
    exercises: [
      ex("css-transisi-pindah", "fix_bug", "Halus dua arah", "Pindahkan `transition` ke aturan dasarnya.", `<button class="tombol" type="button">Pesan</button>`,
        `.tombol {\n  background: gold;\n}\n\n.tombol:hover {\n  background: orange;\n  transition: background-color 0.2s;\n}`, `.tombol {\n  background: gold;\n  transition: background-color 0.2s;\n}\n\n.tombol:hover {\n  background: orange;\n}`, [2, 7], [rule(".tombol", ["transition: background-color 0.2s", "transition: background-color 200ms", "transition: background-color .2s", "transition: background 0.2s"], "transition di aturan dasar"), { kind: "source", pattern: ":hover\\s*\\{[^}]*transition", absent: true, label: "Tidak ada transition di hover" }], ["Potong satu baris, lalu tempel di `.tombol`."]),
      ex("css-transisi-kartu", "scratch", "Kartu terangkat", "`.kartu` punya transition untuk `translate` selama `200ms` dengan `ease-out`. Saat hover, `translate: 0 -4px`.", `<br><div class="kartu">Es kopi susu</div>`,
        ``, `.kartu {\n  transition: translate 200ms ease-out;\n}\n\n.kartu:hover {\n  translate: 0 -4px;\n}`, [], [rule(".kartu", ["transition: translate 200ms ease-out", "transition: translate 0.2s ease-out", "transition: translate .2s ease-out"], "Transition pada translate"), rule(".kartu:hover", "translate: 0 -4px", "Terangkat saat hover")], ["Urutannya: properti, lama, laju."], 30),
    ],
  },
  {
    id: "css-keyframes", title: "Animasi dengan keyframes", summary: "Gerakan bertahap yang berjalan sendiri.", minutes: 13,
    sources: ["animation", "webdev"],
    blocks: [
      p("Transition butuh pemicu dan hanya punya dua keadaan. **Animation** bisa berjalan sendiri, berulang, dan punya banyak tahap."),
      demo(`
@keyframes naik {
  from { opacity: 0; translate: 0 20px; }
  to { opacity: 1; translate: 0; }
}
.kartu {
  background: white; padding: 16px;
  animation: naik 600ms ease-out;
}`, `<div class="kartu">Aku muncul dari bawah</div>`),
      parts(
        ["@keyframes naik", "Mendaftarkan animasi bernama `naik`."],
        ["from", "Keadaan awal. Sama dengan `0%`."],
        ["to", "Keadaan akhir. Sama dengan `100%`."],
        ["animation: naik 600ms ease-out", "Menjalankannya: nama, lama, dan laju."],
      ),
      p("Kalau `from` atau `to` tidak ditulis, browser memakai gaya elemen itu sendiri."),
      h("Banyak tahap"),
      demo(`
@keyframes lompat {
  0%, 100% { translate: 0 0; }
  40%, 60% { translate: 0 -30px; }
}
.bola { width: 40px; height: 40px; margin-top: 40px; border-radius: 50%; background: tomato; animation: lompat 1s ease-in-out infinite; }`, `<div class="bola"></div>`),
      p("Persen adalah letak waktu dalam satu putaran. Tahap yang sama bisa ditulis bersama, dipisah koma."),
      h("Semua pengaturannya"),
      parts(
        ["animation-name", "Nama keyframes."],
        ["animation-duration", "Lama satu putaran. Tanpa ini, animasi tidak terlihat."],
        ["animation-timing-function", "Laju di antara dua tahap."],
        ["animation-delay", "Jeda sebelum mulai. Nilai negatif membuatnya mulai dari tengah."],
        ["animation-iteration-count", "Jumlah putaran. `infinite` untuk tanpa henti."],
        ["animation-direction", "`normal`, `reverse`, atau `alternate` untuk maju lalu mundur."],
        ["animation-fill-mode", "Gaya sebelum dan sesudah animasi."],
        ["animation-play-state", "`running` atau `paused`."],
      ),
      code(`
.kartu {
  animation: naik 600ms ease-out 200ms 1 normal both;
}`),
      p("Pada penulisan ringkas, waktu pertama adalah lama dan waktu kedua adalah jeda."),
      h("fill-mode"),
      parts(["none", "Bawaan. Setelah selesai, elemen kembali ke gaya aslinya."], ["forwards", "Bertahan di keadaan terakhir."], ["backwards", "Memakai keadaan pertama selama jeda."], ["both", "Keduanya."]),
      demo(`
@keyframes geser { to { translate: 80px; } }
div { width: 110px; background: teal; color: white; padding: 8px; margin-bottom: 8px; animation: geser 1s ease-out; }
.tahan { animation-fill-mode: forwards; }`, `<div>none</div>\n<div class="tahan">forwards</div>`),
      h("Menjeda"),
      demo(`
@keyframes putar { to { rotate: 1turn; } }
.piringan { width: 60px; height: 60px; border-radius: 50%; border: 6px dashed teal; animation: putar 3s linear infinite; }
.piringan:hover { animation-play-state: paused; }`, `<div class="piringan"></div>`),
      p("Sentuh atau arahkan kursor ke lingkaran untuk menghentikannya."),
      note("Pakai transition untuk perubahan karena sentuhan pengunjung. Pakai animation untuk gerakan yang berjalan sendiri atau punya lebih dari dua tahap."),
    ],
    troubles: [
      trouble("Animasi tidak berjalan", "Nama atau lamanya tidak cocok.", "Nama di `animation` berbeda dari `@keyframes`, atau `duration` belum ditulis.", "Samakan namanya, termasuk huruf besar-kecil. Tambahkan waktu, misalnya `600ms`."),
      trouble("Elemen berkedip sebelum animasi mulai", "Selama jeda, gaya aslinya terlihat.", "Ada `animation-delay` tanpa `fill-mode`.", "Tambahkan `both`."),
    ],
    exercises: [
      ex("css-keyframes-muncul", "fill_blank", "Muncul perlahan", "Lengkapi animasi bernama `muncul`.", `<p class="kartu">Selamat datang</p>`,
        `@___ muncul {\n  from {\n    ___: 0;\n  }\n}\n\n.kartu {\n  ___: muncul 500ms ease-out;\n}`, `@keyframes muncul {\n  from {\n    opacity: 0;\n  }\n}\n\n.kartu {\n  animation: muncul 500ms ease-out;\n}`, [1, 3, 8], [within("@keyframes muncul", ["from", "0%"], "opacity: 0", "Mulai dari bening"), rule(".kartu", "animation: muncul 500ms ease-out", "Animasi dijalankan")], ["Aturannya `@keyframes`.", "Properti untuk kepekatan adalah `opacity`."]),
      ex("css-keyframes-putar", "scratch", "Penanda memuat", "Buat `@keyframes putar` yang berakhir di `rotate: 1turn`. Jalankan di `.putar` selama `1s`, `linear`, tanpa henti.", `<div class="putar" style="width:40px;height:40px;border:5px solid lightgray;border-top-color:teal;border-radius:50%"></div>`,
        ``, `@keyframes putar {\n  to {\n    rotate: 1turn;\n  }\n}\n\n.putar {\n  animation: putar 1s linear infinite;\n}`, [], [within("@keyframes putar", ["to", "100%"], ["rotate: 1turn", "rotate: 360deg", "transform: rotate(360deg)", "transform: rotate(1turn)"], "Berputar satu kali"), rule(".putar", ["animation: putar 1s linear infinite", "animation: 1s linear infinite putar", "animation: putar 1s infinite linear"], "Berulang tanpa henti")], ["Tahap awal tidak perlu ditulis.", "Kata untuk tanpa henti adalah `infinite`."], 35),
      ex("css-keyframes-tahan", "fix_bug", "Kembali lagi", "Setelah animasi, kotak kembali ke tempat semula. Buat ia bertahan di posisi terakhir.", `<div class="kotak">Halo</div>`,
        `@keyframes geser {\n  to {\n    translate: 100px 0;\n  }\n}\n\n.kotak {\n  width: 60px;\n  animation: geser 1s;\n}`, `@keyframes geser {\n  to {\n    translate: 100px 0;\n  }\n}\n\n.kotak {\n  width: 60px;\n  animation: geser 1s forwards;\n}`, [9], [rule(".kotak", ["animation: geser 1s forwards", "animation: geser 1s both", "animation-fill-mode: forwards", "animation-fill-mode: both"], "Bertahan di akhir")], ["Kata kuncinya berarti “ke depan”."]),
    ],
  },
  {
    id: "css-animasi-resep", title: "Resep animasi", summary: "Skeleton, muncul bergantian, denyut, dan kartu yang dibalik.", minutes: 11, level: "intermediate",
    sources: ["animation", "variables", "property"],
    blocks: [
      p("Kumpulan animasi yang sering dipakai di situs. Setiap contoh menggabungkan variabel, transform, dan keyframes."),
      h("Muncul bergantian"),
      demo(`
@keyframes naik { from { opacity: 0; translate: 0 16px; } }
.daftar { list-style: none; padding: 0; }
.daftar li {
  background: white; padding: 10px; margin-bottom: 6px;
  animation: naik 400ms ease-out both;
  animation-delay: calc(var(--i) * 100ms);
}`, `<ul class="daftar">\n  <li style="--i: 0">Kopi</li>\n  <li style="--i: 1">Teh</li>\n  <li style="--i: 2">Roti</li>\n  <li style="--i: 3">Kue</li>\n</ul>`),
      p("Setiap butir punya nomor `--i`. Jedanya dihitung dari nomor itu, jadi cukup satu aturan untuk semua butir. `both` menyembunyikan butir selama menunggu."),
      h("Kerangka saat memuat"),
      demo(`
@keyframes kilau { to { background-position: -200% 0; } }
.kerangka {
  height: 16px; border-radius: 6px; margin-bottom: 10px;
  background: linear-gradient(90deg, #ddd 25%, #f5f5f5 50%, #ddd 75%) 0 0 / 200% 100%;
  animation: kilau 1.5s linear infinite;
}
.pendek { width: 60%; }`, `<div class="kerangka"></div>\n<div class="kerangka"></div>\n<div class="kerangka pendek"></div>`),
      p("Gradien dibuat dua kali lebar kotaknya, lalu digeser terus. Hasilnya terlihat seperti kilau yang lewat."),
      h("Denyut"),
      demo(`
@keyframes denyut { to { scale: 2.4; opacity: 0; } }
.titik { position: relative; width: 14px; height: 14px; margin: 16px; border-radius: 50%; background: seagreen; }
.titik::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: inherit; animation: denyut 1.4s ease-out infinite; }`, `<div class="titik"></div>`),
      p("Lingkaran kedua dibuat dengan `::after`, membesar sambil memudar."),
      h("Mengetik"),
      demo(`
@keyframes ketik { from { width: 0; } }
@keyframes kedip { 50% { border-color: transparent; } }
.ketik {
  font-family: monospace; white-space: nowrap; overflow: hidden;
  width: 11ch; border-right: 3px solid teal;
  animation: ketik 2s steps(11), kedip 700ms step-end infinite;
}`, `<p class="ketik">Halo, dunia</p>`),
      parts(["steps(11)", "Bergerak per huruf, bukan mulus. Jumlahnya sama dengan jumlah huruf."], ["width: 11ch", "Sebelas huruf. Tepat untuk font `monospace`."], ["Dua animasi", "Dipisah koma, dan berjalan bersamaan."]),
      h("Kartu yang dibalik"),
      demo(`
.balik { perspective: 600px; width: 180px; height: 110px; }
.dalam { position: relative; height: 100%; transition: rotate 600ms; transform-style: preserve-3d; rotate: y 0deg; }
.balik:hover .dalam, .balik:focus .dalam { rotate: y 180deg; }
.sisi { position: absolute; inset: 0; display: grid; place-items: center; backface-visibility: hidden; background: teal; color: white; }
.belakang { rotate: y 180deg; background: firebrick; }`, `<div class="balik" tabindex="0">\n  <div class="dalam">\n    <div class="sisi">Depan</div>\n    <div class="sisi belakang">Belakang</div>\n  </div>\n</div>`),
      parts(["preserve-3d", "Anak-anaknya tetap berada di ruang tiga dimensi."], ["backface-visibility: hidden", "Sisi yang membelakangi tidak terlihat."]),
      h("Gradien yang berputar"),
      demo(`
@property --sudut { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
@keyframes putar { to { --sudut: 360deg; } }
.bingkai { padding: 4px; border-radius: 14px; background: conic-gradient(from var(--sudut), teal, gold, tomato, teal); animation: putar 4s linear infinite; }
.bingkai p { margin: 0; padding: 16px; background: white; border-radius: 10px; }`, `<div class="bingkai"><p>Variabel yang dianimasikan</p></div>`),
      p("Ini hanya bisa dengan `@property`. Browser tahu `--sudut` adalah sudut, jadi bisa menghitung nilai di antaranya."),
    ],
    troubles: [
      trouble("Semua butir muncul bersamaan", "Jedanya tidak terhitung.", "`--i` belum diberi nilai di setiap butir.", "Tulis `style=\"--i: 0\"`, `--i: 1`, dan seterusnya di HTML."),
    ],
    exercises: [
      ex("css-resep-bergantian", "fill_blank", "Muncul bergantian", "Hitung jeda dari nomor `--i`, 100ms untuk setiap butir.", `<ul>\n  <li style="--i:0">Kopi</li>\n  <li style="--i:1">Teh</li>\n  <li style="--i:2">Roti</li>\n</ul>`,
        `@keyframes naik {\n  from { opacity: 0; translate: 0 16px; }\n}\n\nli {\n  animation: naik 400ms ease-out both;\n  animation-delay: ___(___ * 100ms);\n}`, `@keyframes naik {\n  from { opacity: 0; translate: 0 16px; }\n}\n\nli {\n  animation: naik 400ms ease-out both;\n  animation-delay: calc(var(--i) * 100ms);\n}`, [7], [rule("li", "animation-delay: calc(var(--i) * 100ms)", "Jeda dihitung dari --i")], ["Gabungkan `calc` dan `var`."], 25),
      ex("css-resep-denyut", "scratch", "Tombol berdenyut", "Buat `@keyframes denyut` dengan tahap `50%` berisi `scale: 1.05`. Jalankan di `.tombol` selama `1.5s`, tanpa henti.", `<button class="tombol" type="button">Pesan sekarang</button>`,
        ``, `@keyframes denyut {\n  50% {\n    scale: 1.05;\n  }\n}\n\n.tombol {\n  animation: denyut 1.5s infinite;\n}`, [], [within("@keyframes denyut", "50%", ["scale: 1.05", "transform: scale(1.05)"], "Membesar di tengah"), rule(".tombol", ["animation: denyut 1.5s infinite", "animation: denyut 1.5s ease-in-out infinite", "animation: denyut 1.5s ease infinite"], "Berulang setiap 1.5s")], ["Awal dan akhir tidak perlu ditulis."], 35),
    ],
  },
  {
    id: "css-gerak-aman", title: "Animasi yang ringan dan aman", summary: "Performa, dan pengunjung yang tidak menyukai gerakan.", minutes: 9, level: "intermediate",
    sources: ["fast", "reduced"],
    blocks: [
      h("Apa yang terjadi di browser"),
      p("Setiap perubahan bisa melewati tiga tahap. Makin sedikit tahapnya, makin lancar."),
      parts(["Layout", "Menghitung ukuran dan letak. Paling mahal, karena elemen lain ikut dihitung ulang."], ["Paint", "Menggambar warna dan bayangan."], ["Composite", "Menyusun lapisan yang sudah jadi. Paling ringan."]),
      parts(
        ["Ringan", "`transform`, `translate`, `rotate`, `scale`, dan `opacity`. Biasanya cukup composite."],
        ["Sedang", "`color`, `background-color`, dan `box-shadow`. Perlu paint."],
        ["Berat", "`width`, `height`, `top`, `left`, `margin`, dan `padding`. Perlu layout."],
      ),
      compare(`@keyframes masuk {\n  from { left: -200px; }\n  to { left: 0; }\n}`, `@keyframes masuk {\n  from { translate: -200px 0; }\n  to { translate: 0; }\n}`, "Gerakannya sama, tetapi `translate` tidak memaksa browser menghitung ulang tata letak."),
      h("will-change"),
      p("`will-change: transform` meminta browser bersiap lebih awal. Setiap pemakaian menghabiskan memori. Pakai hanya kalau ada animasi yang benar-benar tersendat."),
      h("Gerakan bisa membuat pusing"),
      p("Sebagian orang mual atau pusing karena gerakan besar di layar. Mereka bisa menyalakan “kurangi gerakan” di pengaturan perangkat, dan CSS bisa membacanya."),
      demo(`
@keyframes ayun { to { translate: 120px; } }
.kotak { width: 60px; height: 40px; background: teal; }

@media (prefers-reduced-motion: no-preference) {
  .kotak { animation: ayun 1s ease-in-out infinite alternate; }
}`, `<div class="kotak"></div>`),
      p("Animasi hanya berjalan kalau pengunjung tidak meminta pengurangan. Kalau kotak di atas diam, perangkatmu sedang memakai pengaturan itu, dan semua contoh di aplikasi ini ikut berhenti bergerak."),
      h("Ganti, jangan sekadar hapus"),
      code(`
.panel { transition: translate 300ms, opacity 300ms; }

@media (prefers-reduced-motion: reduce) {
  .panel { transition: opacity 150ms; }
}`),
      p("Perpindahan besar tidak lagi dianimasikan, dan yang tersisa hanya pudar singkat. Perubahan `opacity` dan warna umumnya aman, dan pengunjung tetap tahu ada yang berubah."),
      h("Aturan yang baik"),
      list("Gerakan harus punya alasan: memberi umpan balik atau menunjukkan asal elemen.", "Gerakan otomatis lebih dari 5 detik di samping isi lain harus bisa dijeda. Ini syarat WCAG 2.2.2.", "Jangan berkedip lebih dari tiga kali per detik. Bisa memicu kejang.", "Halaman harus tetap bisa dipakai kalau semua animasi dimatikan."),
      h("Memeriksa"),
      steps("Buka alat pengembang Chrome.", "Buka panel Rendering, lalu ubah **Emulate CSS media feature prefers-reduced-motion**.", "Buka panel Performance dan rekam saat animasi berjalan."),
    ],
    troubles: [
      trouble("Animasi tersendat di HP", "Browser menghitung ulang tata letak di setiap gambar.", "Menganimasikan `width`, `top`, atau `margin`.", "Ganti dengan `translate` atau `scale`."),
    ],
    exercises: [
      ex("css-gerak-ringan", "replace_code", "Gerakan yang ringan", "Ganti `margin-left` dengan `translate` pada kedua tahap. Nilainya `-200px 0` dan `0`.", `<div class="panel">Menu</div>`,
        `@keyframes masuk {\n  from { margin-left: -200px; }\n  to { margin-left: 0; }\n}\n\n.panel {\n  animation: masuk 400ms ease-out;\n}`, `@keyframes masuk {\n  from { translate: -200px 0; }\n  to { translate: 0; }\n}\n\n.panel {\n  animation: masuk 400ms ease-out;\n}`, [2, 3], [lacks("margin-left", "Tidak memakai margin"), within("@keyframes masuk", "from", ["translate: -200px 0", "translate: -200px", "transform: translateX(-200px)"], "Mulai dari kiri"), within("@keyframes masuk", "to", ["translate: 0", "translate: 0 0", "translate: none", "transform: none", "transform: translateX(0)"], "Berakhir di tempatnya")], ["Nilai pertama `translate` adalah arah mendatar."], 25),
      ex("css-gerak-hormati", "fix_bug", "Hormati pilihan pengunjung", "Saat pengunjung meminta gerakan dikurangi, matikan animasi `.promo` dengan `animation: none`. Tambahkan di bawah aturan yang ada.", `<div class="promo">Diskon</div>`,
        `@keyframes goyang {\n  50% { rotate: 3deg; }\n}\n\n.promo {\n  animation: goyang 1s infinite;\n}`, `@keyframes goyang {\n  50% { rotate: 3deg; }\n}\n\n.promo {\n  animation: goyang 1s infinite;\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .promo {\n    animation: none;\n  }\n}`, [7], [within("@media (prefers-reduced-motion: reduce)", ".promo", "animation: none", "Animasi mati saat diminta")], ["Nilai fiturnya `reduce`."], 30),
    ],
  },
  {
    id: "css-scroll", title: "Animasi saat menggulir", summary: "Scroll snap, animasi menurut guliran, dan elemen yang baru muncul.", minutes: 11, level: "intermediate",
    sources: ["scroll", "starting", "baseline"],
    blocks: [
      p("Dulu semua ini membutuhkan JavaScript. Sekarang CSS bisa melakukannya sendiri."),
      h("Gulir yang berhenti rapi"),
      demo(`
.deret { display: flex; gap: 10px; overflow-x: auto; scroll-snap-type: x mandatory; }
.deret > div { flex: 0 0 80%; box-sizing: border-box; scroll-snap-align: center; background: teal; color: white; padding: 30px; }`, `<div class="deret" tabindex="0">\n  <div>Kopi</div><div>Teh</div><div>Roti</div><div>Kue</div>\n</div>`),
      parts(
        ["scroll-snap-type: x mandatory", "Dipasang di wadah. Guliran mendatar selalu berhenti di salah satu anak."],
        ["scroll-snap-align: center", "Dipasang di anak. Titik berhentinya di tengah."],
        ["scroll-behavior: smooth", "Tautan `#bagian` bergulir halus. Pasang di `html`, di dalam `prefers-reduced-motion: no-preference`."],
      ),
      h("Animasi yang dikendalikan guliran"),
      demo(`
@keyframes penuh { from { scale: 0 1; } }
.gulir { height: 200px; overflow: auto; background: white; }
.gulir p { padding: 0 12px; }
.maju { position: sticky; top: 0; height: 8px; background: tomato; transform-origin: left; }
@supports (animation-timeline: scroll()) {
  .maju { animation: penuh linear both; animation-timeline: scroll(nearest); }
}`, `<div class="gulir" tabindex="0">\n  <div class="maju"></div>\n  <p>Gulir ke bawah.</p><p>Garis merah menunjukkan kemajuan.</p><p>Tidak ada JavaScript.</p><p>Hanya CSS.</p><p>Sedikit lagi.</p><p>Selesai.</p>\n</div>`),
      parts(
        ["animation-timeline: scroll()", "Kemajuan animasi mengikuti guliran, bukan waktu. Di atas 0%, di bawah 100%."],
        ["scroll(nearest)", "Memakai wadah gulir terdekat. `scroll(root)` untuk halaman."],
        ["linear both", "Lama animasi tidak perlu ditulis, karena tidak memakai waktu."],
        ["Urutan", "`animation-timeline` ditulis **setelah** `animation`. Kalau tidak, nilainya direset."],
      ),
      h("Muncul saat terlihat"),
      code(`
@keyframes muncul { from { opacity: 0; translate: 0 40px; } }

@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .kartu {
      animation: muncul linear both;
      animation-timeline: view();
      animation-range: entry 0% cover 30%;
    }
  }
}`),
      parts(["view()", "Mengikuti perjalanan elemen itu melewati layar."], ["animation-range", "Bagian perjalanan yang dipakai: dari mulai masuk sampai 30% perjalanan."]),
      note("Fitur ini baru tersedia di semua browser utama pada Oktober 2026. Tetap bungkus dengan `@supports`. Di browser lama, isinya langsung terlihat tanpa animasi."),
      h("Elemen yang baru muncul"),
      demo(`
.pesan {
  background: teal; color: white; padding: 16px;
  transition: opacity 500ms, translate 500ms;
  @starting-style { opacity: 0; translate: 0 -20px; }
}`, `<div class="pesan">Pesananmu tersimpan</div>`),
      p("`@starting-style` memberi keadaan awal saat elemen pertama kali ditampilkan, misalnya dialog, popover, atau elemen yang baru ditambahkan JavaScript. Tersedia di semua browser utama sejak Agustus 2024."),
      code(`
[popover] {
  opacity: 0;
  transition: opacity 200ms, display 200ms allow-discrete, overlay 200ms allow-discrete;
}
[popover]:popover-open {
  opacity: 1;
  @starting-style { opacity: 0; }
}`),
      p("`allow-discrete` menunda hilangnya `display` sampai pudarnya selesai. Di browser yang belum mendukung, popover tertutup seketika, tetapi tetap berfungsi."),
    ],
    troubles: [
      trouble("animation-timeline tidak berpengaruh", "Nilainya direset.", "`animation` ditulis setelah `animation-timeline`.", "Balik urutannya."),
      trouble("Kartu tetap tidak terlihat", "Keadaan awalnya tidak pernah selesai.", "`opacity: 0` ditulis di aturan dasar, dan browser tidak mendukung fiturnya.", "Taruh `opacity: 0` hanya di dalam `@keyframes`."),
    ],
    exercises: [
      ex("css-scroll-snap", "fill_blank", "Galeri geser", "Lengkapi supaya guliran berhenti di tengah setiap foto.", `<div class="deret"><div class="foto">1</div><div class="foto">2</div><div class="foto">3</div></div>`,
        `.deret {\n  display: flex;\n  overflow-x: auto;\n  ___: x mandatory;\n}\n\n.foto {\n  flex: 0 0 80%;\n  ___: center;\n}`, `.deret {\n  display: flex;\n  overflow-x: auto;\n  scroll-snap-type: x mandatory;\n}\n\n.foto {\n  flex: 0 0 80%;\n  scroll-snap-align: center;\n}`, [4, 9], [rule(".deret", "scroll-snap-type: x mandatory", "Wadah memakai snap"), rule(".foto", "scroll-snap-align: center", "Foto berhenti di tengah")], ["Keduanya diawali `scroll-snap-`.", "Wadah: `type`. Anak: `align`."]),
      ex("css-scroll-urutan", "fix_bug", "Urutan yang mereset", "`animation` menghapus `animation-timeline` yang ditulis sebelumnya. Tukar urutannya.", `<div class="maju">Kemajuan</div>`,
        `@keyframes penuh {\n  from { scale: 0 1; }\n}\n\n.maju {\n  animation-timeline: scroll();\n  animation: penuh linear both;\n}`, `@keyframes penuh {\n  from { scale: 0 1; }\n}\n\n.maju {\n  animation: penuh linear both;\n  animation-timeline: scroll();\n}`, [6, 7], [{ kind: "source", pattern: "animation\\s*:\\s*penuh\\s+linear\\s+both\\s*;\\s*animation-timeline\\s*:\\s*scroll\\(", label: "animation-timeline ditulis setelah animation" }], ["Baris terakhir harus `animation-timeline`."]),
    ],
  },
]);
