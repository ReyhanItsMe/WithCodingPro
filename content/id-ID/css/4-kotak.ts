import { chapter, code, compare, demo, ex, h, lacks, note, p, parts, rule, trouble } from "./kit";

export default chapter("Kotak dan hiasan", [
  {
    id: "css-box-model", title: "Box model", summary: "content, padding, border, dan margin.", minutes: 12,
    sources: ["box", "webdev"],
    blocks: [
      p("Setiap elemen adalah kotak, bahkan satu kata yang dicetak tebal. Kotak itu punya empat lapisan, dari dalam ke luar."),
      demo(`
.kotak {
  width: 160px;
  padding: 20px;
  border: 6px solid teal;
  margin: 24px;
  background: gold;
}`, `<div class="kotak">Isi kotak</div>`),
      parts(
        ["content", "Isi: teks, gambar, atau elemen lain. Ukurannya diatur `width` dan `height`."],
        ["padding: 20px", "Jarak antara isi dan garis tepi. Ikut berwarna latar."],
        ["border: 6px solid teal", "Garis tepi: tebal, jenis, warna."],
        ["margin: 24px", "Jarak ke elemen lain. Selalu bening."],
      ),
      h("Menulis empat sisi"),
      parts(
        ["padding: 16px", "Semua sisi."],
        ["padding: 8px 16px", "Atas-bawah 8, kiri-kanan 16."],
        ["padding: 8px 16px 24px", "Atas, kiri-kanan, bawah."],
        ["padding: 1px 2px 3px 4px", "Atas, kanan, bawah, kiri. Searah jarum jam."],
        ["padding-top", "Satu sisi. Ada juga `-right`, `-bottom`, dan `-left`."],
        ["padding-inline, padding-block", "Kiri-kanan dan atas-bawah, mengikuti arah bahasa."],
      ),
      p("`margin` memakai penulisan yang sama."),
      h("box-sizing"),
      demo(`
div { width: 200px; padding: 20px; border: 5px solid teal; margin-bottom: 8px; }
.bawaan { box-sizing: content-box; }
.pas { box-sizing: border-box; }`, `<div class="bawaan">Lebar akhir 250px</div>\n<div class="pas">Lebar akhir 200px</div>`),
      p("Bawaannya, `width` hanya menghitung isi. Padding dan garis ditambahkan di luarnya: 200 + 20 + 20 + 5 + 5 = 250. Dengan `border-box`, semuanya sudah termasuk."),
      code(`
*, *::before, *::after {
  box-sizing: border-box;
}`),
      note("Pasang aturan ini di awal setiap proyek. Hampir semua situs memakainya."),
      h("Margin yang menyatu"),
      demo(`
p { margin: 20px 0; background: white; }`, `<p>Margin bawah 20px</p>\n<p>Margin atas 20px</p>`),
      p("Jaraknya 20px, bukan 40px. Margin atas dan bawah dua blok yang bersebelahan menyatu, dan yang terbesar dipakai. Margin kiri-kanan tidak menyatu. Di dalam Flexbox dan Grid juga tidak."),
      h("Menengahkan kotak"),
      demo(`
.tengah {
  max-width: 220px;
  margin-inline: auto;
  background: white;
}`, `<div class="tengah">Di tengah halaman</div>`),
      p("`auto` membagi sisa ruang di kiri dan kanan. Kotaknya harus punya batas lebar. Margin juga boleh bernilai negatif untuk menggeser elemen, tetapi padding tidak."),
    ],
    troubles: [
      trouble("Kotak selebar 100% keluar dari layar", "Padding dan garis menambah lebarnya.", "`box-sizing` masih `content-box`.", "Pakai `box-sizing: border-box`."),
      trouble("Margin atas anak mendorong induknya", "Margin anak menyatu dengan margin induk.", "Induk tidak punya padding atau garis di atas.", "Beri induk `display: flow-root`, atau pakai `padding` di induk."),
    ],
    exercises: [
      ex("css-box-sizing", "fill_blank", "Lebar yang pas", "Lengkapi supaya padding dan garis termasuk dalam lebar 200px.", `<div class="kotak">Isi kotak</div>`,
        `.kotak {\n  width: 200px;\n  padding: 20px;\n  border: 5px solid teal;\n  ___: ___;\n}`, `.kotak {\n  width: 200px;\n  padding: 20px;\n  border: 5px solid teal;\n  box-sizing: border-box;\n}`, [5], [rule(".kotak", "box-sizing: border-box", "Memakai border-box")], ["Nama propertinya berarti “cara mengukur kotak”."], 15),
      ex("css-box-tengah", "scratch", "Kotak di tengah", "Buat `.kartu` selebar maksimal `320px`, padding atas-bawah `12px` dan kiri-kanan `20px` (satu baris), lalu tengahkan dengan `margin-inline`.", `<div class="kartu">Kedai Sabrina</div>`,
        ``, `.kartu {\n  max-width: 320px;\n  padding: 12px 20px;\n  margin-inline: auto;\n}`, [], [rule(".kartu", "max-width: 320px", "Lebar maksimal 320px"), rule(".kartu", "padding: 12px 20px", "Padding dua nilai"), rule(".kartu", "margin-inline: auto", "Berada di tengah")], ["Nilai pertama padding untuk atas-bawah."], 25),
    ],
  },
  {
    id: "css-ukuran", title: "Ukuran dan isi yang meluap", summary: "width, max-width, aspect-ratio, overflow, dan object-fit.", minutes: 10,
    sources: ["box", "webdev"],
    blocks: [
      h("Batas ukuran"),
      demo(`
.kartu { width: 100%; max-width: 280px; min-height: 80px; background: white; }`, `<div class="kartu">Memenuhi layar kecil, berhenti di 280px pada layar besar.</div>`),
      parts(
        ["width", "Lebar yang diinginkan."],
        ["max-width", "Tidak boleh lebih dari ini. Mengalahkan `width`."],
        ["min-width", "Tidak boleh kurang dari ini. Mengalahkan `max-width`."],
        ["min-height", "Tinggi minimal. Kotak tetap memanjang kalau isinya banyak."],
        ["fit-content", "Selebar isinya, tetapi tidak melebihi ruang yang ada."],
        ["min-content, max-content", "Lebar sekecil kata terpanjang, atau selebar teks tanpa pindah baris."],
      ),
      compare(`.kartu { width: 600px; height: 120px; }`, `.kartu { max-width: 600px; min-height: 120px; }`, "Ukuran tetap membuat kotak keluar dari layar HP dan teksnya tumpah. Batas ukuran menyesuaikan."),
      h("Saat isi meluap"),
      demo(`
.kotak { width: 200px; height: 70px; border: 2px solid teal; margin-bottom: 12px; }
.potong { overflow: hidden; }
.gulir { overflow: auto; }`, `<div class="kotak potong">Teks ini terlalu panjang untuk kotak sekecil ini, jadi sebagian tidak terlihat.</div>\n<div class="kotak gulir">Teks ini terlalu panjang untuk kotak sekecil ini, tetapi masih bisa digulir ke bawah.</div>`),
      parts(
        ["overflow: visible", "Bawaan. Isi tumpah keluar kotak."],
        ["overflow: hidden", "Dipotong. Pengunjung tidak bisa melihat sisanya."],
        ["overflow: auto", "Bisa digulir kalau perlu."],
        ["overflow: clip", "Dipotong, dan tidak bisa digulir oleh program sekalipun."],
        ["overflow-x, overflow-y", "Hanya arah mendatar atau tegak."],
      ),
      h("Perbandingan sisi"),
      demo(`
.sampul { aspect-ratio: 16 / 9; width: 100%; max-width: 260px; background: teal; }
.foto { width: 120px; height: 120px; object-fit: cover; border-radius: 50%; }`, `<div class="sampul"></div>\n<p><img class="foto" src="sabrina.jpg" alt="Sabrina"></p>`),
      parts(
        ["aspect-ratio: 16 / 9", "Tinggi dihitung dari lebar. Tempat gambar sudah tersedia sebelum gambarnya selesai dimuat."],
        ["object-fit: cover", "Gambar memenuhi kotak tanpa gepeng. Tepinya boleh terpotong."],
        ["object-fit: contain", "Seluruh gambar terlihat, bisa menyisakan ruang kosong."],
        ["object-position: top", "Bagian gambar yang dipertahankan."],
      ),
      h("Gambar yang tidak meluap"),
      code(`
img, video {
  max-width: 100%;
  height: auto;
}`),
      p("Gambar mengecil mengikuti induknya, dan perbandingannya tetap."),
    ],
    troubles: [
      trouble("height: 100% tidak berpengaruh", "Persen tinggi butuh induk yang tingginya jelas.", "Tinggi induk mengikuti isinya.", "Pakai `min-height: 100svh`, atau atur induknya dengan Flexbox atau Grid."),
      trouble("Gambar gepeng", "Lebar dan tinggi dipaksa.", "`width` dan `height` diatur tanpa `object-fit`.", "Tambahkan `object-fit: cover`, atau pakai `height: auto`."),
    ],
    exercises: [
      ex("css-ukuran-gambar", "scratch", "Gambar yang menyesuaikan", "Buat semua `img` tidak melebihi lebar induknya dan tetap proporsional.", `<img src="kopi.jpg" alt="Segelas kopi">`,
        ``, `img {\n  max-width: 100%;\n  height: auto;\n}`, [], [rule("img", "max-width: 100%", "Lebar maksimal 100%"), rule("img", "height: auto", "Tinggi menyesuaikan")], ["Batasi lebarnya, biarkan tingginya otomatis."], 20),
      ex("css-ukuran-foto", "fix_bug", "Foto yang gepeng", "Tambahkan satu properti supaya foto memenuhi kotak tanpa berubah bentuk.", `<img class="foto" src="sabrina.jpg" alt="Sabrina">`,
        `.foto {\n  width: 120px;\n  height: 120px;\n}`, `.foto {\n  width: 120px;\n  height: 120px;\n  object-fit: cover;\n}`, [3], [rule(".foto", "object-fit: cover", "Foto memakai cover")], ["Propertinya diawali `object-`."], 15),
    ],
  },
  {
    id: "css-border", title: "Garis, sudut, dan bayangan", summary: "border, outline, border-radius, dan box-shadow.", minutes: 9,
    sources: ["borders", "webdev"],
    blocks: [
      demo(`
.kartu {
  padding: 16px;
  background: white;
  border: 1px solid lightgray;
  border-left: 4px solid teal;
  border-radius: 4px 12px 12px 4px;
  box-shadow: 0 4px 12px rgb(0 0 0 / 0.15);
}`, `<div class="kartu">Pesananmu siap diambil.</div>`),
      parts(
        ["border: 1px solid lightgray", "Tebal, jenis, dan warna. Tanpa jenis, garis tidak muncul."],
        ["border-left", "Satu sisi. Ditulis setelah `border` supaya tidak tertimpa."],
        ["border-radius", "Lengkung sudut: kiri atas, kanan atas, kanan bawah, kiri bawah."],
        ["box-shadow", "Bayangan: geser kanan, geser bawah, kabur, lalu warna."],
      ),
      h("Jenis garis"),
      parts(["solid", "Garis penuh."], ["dashed", "Garis putus-putus."], ["dotted", "Titik-titik."], ["double", "Dua garis."], ["none", "Tidak ada garis."]),
      h("Bentuk dari border-radius"),
      demo(`
div { width: 90px; height: 60px; background: teal; display: inline-block; margin-right: 8px; }
.pil { border-radius: 999px; }
.lingkaran { width: 60px; border-radius: 50%; }`, `<div class="pil"></div>\n<div class="lingkaran"></div>`),
      p("`50%` pada kotak persegi menghasilkan lingkaran. Angka besar seperti `999px` menghasilkan bentuk pil."),
      h("Bagian bayangan"),
      code(`
.kartu {
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.1), 0 8px 24px rgb(0 0 0 / 0.12);
}
.tekan {
  box-shadow: inset 0 2px 4px rgb(0 0 0 / 0.2);
}`),
      parts(
        ["0 8px 24px", "Tidak bergeser ke samping, turun 8px, kabur 24px."],
        ["Angka keempat", "Kalau ditulis, bayangan melebar sebesar angka itu."],
        ["Koma", "Memisahkan beberapa bayangan. Gabungan bayangan tipis dan lebar terlihat lebih alami."],
        ["inset", "Bayangan di dalam kotak."],
      ),
      h("outline"),
      p("`outline` mirip garis tepi, tetapi digambar di luar kotak dan tidak mengubah ukuran. Karena itu cocok untuk tanda fokus. `outline-offset` mengatur jaraknya."),
      compare(`.tombol:hover { border: 2px solid teal; }`, `.tombol { border: 2px solid transparent; }\n.tombol:hover { border-color: teal; }`, "Garis yang tiba-tiba muncul menambah ukuran, sehingga isi di sekitarnya bergeser. Siapkan tempatnya dari awal."),
    ],
    troubles: [
      trouble("Garis tidak muncul", "Jenis garis tidak ada.", "Hanya menulis `border: 1px red`.", "Tambahkan jenisnya: `1px solid red`."),
      trouble("Gambar keluar dari sudut melengkung", "Isi tidak ikut terpotong.", "`border-radius` hanya mengatur kotak itu sendiri.", "Tambahkan `overflow: hidden` pada kotaknya."),
    ],
    exercises: [
      ex("css-border-jenis", "fix_bug", "Garis yang hilang", "Tambahkan jenis garis penuh.", `<div class="kartu">Promo</div>`,
        `.kartu {\n  padding: 12px;\n  border: 2px teal;\n}`, `.kartu {\n  padding: 12px;\n  border: 2px solid teal;\n}`, [3], [rule(".kartu", "border: 2px solid teal", "Garis 2px solid teal")], ["Letaknya di antara tebal dan warna."], 10),
      ex("css-border-avatar", "scratch", "Foto bulat", "Buat `.avatar` berukuran `80px` × `80px`, berbentuk lingkaran, dengan garis `3px solid teal`.", `<img class="avatar" src="sabrina.jpg" alt="Sabrina">`,
        ``, `.avatar {\n  width: 80px;\n  height: 80px;\n  border-radius: 50%;\n  border: 3px solid teal;\n}`, [], [rule(".avatar", "width: 80px", "Lebar 80px"), rule(".avatar", "height: 80px", "Tinggi 80px"), rule(".avatar", "border-radius: 50%", "Berbentuk lingkaran"), rule(".avatar", "border: 3px solid teal", "Ada garis teal")], ["Lingkaran memakai persen."], 25),
    ],
  },
  {
    id: "css-latar", title: "Latar dan gradien", summary: "Gambar latar, gradien, dan beberapa lapisan.", minutes: 10,
    sources: ["borders", "webdev"],
    blocks: [
      h("Gradien"),
      demo(`
div { height: 70px; margin-bottom: 8px; }
.a { background: linear-gradient(to right, teal, gold); }
.b { background: linear-gradient(135deg, #1e293b 0%, #0f766e 60%, #facc15 100%); }
.c { background: radial-gradient(circle at top left, gold, teal); }
.d { background: conic-gradient(teal 0 40%, gold 40% 75%, tomato 75%); width: 70px; border-radius: 50%; }`, `<div class="a"></div>\n<div class="b"></div>\n<div class="c"></div>\n<div class="d"></div>`),
      parts(
        ["linear-gradient(to right, …)", "Berubah lurus ke satu arah. Arahnya bisa sudut, misalnya `135deg`."],
        ["#0f766e 60%", "Letak warna di sepanjang gradien."],
        ["radial-gradient(circle at top left, …)", "Menyebar dari satu titik."],
        ["conic-gradient(…)", "Berputar mengelilingi titik tengah. Bisa menjadi diagram lingkaran."],
        ["teal 0 40%", "Satu warna dari 0% sampai 40%, tanpa peralihan."],
      ),
      h("Gambar latar"),
      code(`
.sampul {
  background-image: url("kopi.jpg");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-color: #1e293b;
}`),
      parts(
        [`url("kopi.jpg")`, "Alamatnya dihitung dari letak **file CSS**, bukan HTML."],
        ["background-size: cover", "Memenuhi kotak, tepinya boleh terpotong. `contain` menampilkan seluruh gambar."],
        ["background-position: center", "Bagian gambar yang terlihat."],
        ["background-repeat: no-repeat", "Gambar kecil tidak diulang."],
        ["background-color", "Tampil selama gambar belum dimuat atau gagal dimuat."],
        ["background-attachment: fixed", "Latar diam saat halaman digulir. Kurang lancar di HP, terutama iOS."],
      ),
      p("Bentuk ringkasnya: `background: #1e293b url(\"kopi.jpg\") center / cover no-repeat;`. Ukuran ditulis setelah posisi, dipisah garis miring."),
      h("Beberapa lapisan"),
      demo(`
.sampul {
  padding: 32px 16px;
  color: white;
  background:
    linear-gradient(rgb(0 0 0 / 0.2), rgb(0 0 0 / 0.75)),
    linear-gradient(120deg, tomato, gold);
}`, `<div class="sampul"><strong>Teks tetap terbaca</strong></div>`),
      p("Lapisan pertama berada paling depan. Gradien gelap di atas foto membuat teks putih mudah dibaca."),
      h("Pola"),
      demo(`
.titik {
  height: 80px;
  background: radial-gradient(teal 2px, transparent 2px) 0 0 / 16px 16px;
}`, `<div class="titik"></div>`),
      note("Gambar yang punya arti harus memakai `<img alt>`. Gambar latar tidak dibaca pembaca layar, jadi pakai hanya untuk hiasan."),
    ],
    troubles: [
      trouble("Gambar latar tidak muncul", "Kotaknya tidak punya tinggi, atau alamatnya salah.", "Elemen kosong tingginya 0.", "Beri `min-height` atau `aspect-ratio`, lalu periksa alamat dari letak file CSS."),
    ],
    exercises: [
      ex("css-latar-cover", "fill_blank", "Memenuhi sampul", "Lengkapi supaya gambar memenuhi kotak dan bagian tengahnya terlihat.", `<div class="sampul">Kedai Sabrina</div>`,
        `.sampul {\n  min-height: 120px;\n  background-image: linear-gradient(teal, gold);\n  background-size: ___;\n  background-position: ___;\n}`, `.sampul {\n  min-height: 120px;\n  background-image: linear-gradient(teal, gold);\n  background-size: cover;\n  background-position: center;\n}`, [4, 5], [rule(".sampul", "background-size: cover", "Memenuhi kotak"), rule(".sampul", "background-position: center", "Bagian tengah terlihat")], ["Kata Inggris untuk “menutupi”."], 15),
      ex("css-latar-gradien", "scratch", "Gradien tombol", "Beri `.tombol` gradien ke kanan dari `teal` ke `navy`, dan teks `white`.", `<button class="tombol" type="button">Pesan</button>`,
        ``, `.tombol {\n  background: linear-gradient(to right, teal, navy);\n  color: white;\n}`, [], [rule(".tombol", ["background: linear-gradient(to right, teal, navy)", "background-image: linear-gradient(to right, teal, navy)", "background: linear-gradient(90deg, teal, navy)"], "Gradien teal ke navy"), rule(".tombol", "color: white", "Teks putih")], ["`linear-gradient(arah, warna1, warna2)`."], 25),
    ],
  },
  {
    id: "css-efek", title: "Filter, potongan, dan campuran", summary: "Blur, efek kaca, clip-path, dan kursor.", minutes: 8, level: "intermediate",
    sources: ["filter", "webdev"],
    blocks: [
      h("Filter"),
      demo(`
img { width: 120px; }
.abu { filter: grayscale(1); }
.kabur { filter: blur(3px); }
.gelap { filter: brightness(0.6) contrast(1.2); }`, `<img src="a.jpg" alt="Asli">\n<img class="abu" src="a.jpg" alt="Abu-abu">\n<img class="kabur" src="a.jpg" alt="Kabur">\n<img class="gelap" src="a.jpg" alt="Gelap">`),
      parts(
        ["grayscale(1)", "Menghilangkan warna. 0 berarti tidak berubah."],
        ["blur(3px)", "Mengaburkan."],
        ["brightness(0.6)", "Kecerahan. Di bawah 1 lebih gelap."],
        ["contrast(1.2)", "Kontras. Di atas 1 lebih tajam."],
        ["drop-shadow(0 4px 6px gray)", "Bayangan yang mengikuti bentuk gambar tembus pandang."],
      ),
      p("Beberapa filter bisa ditulis berurutan, dipisah spasi."),
      h("Efek kaca"),
      demo(`
.latar { background: linear-gradient(120deg, tomato, gold, teal); padding: 24px; }
.kaca {
  background: rgb(255 255 255 / 0.25);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  padding: 16px;
  border-radius: 12px;
}`, `<div class="latar">\n  <div class="kaca">Latar di belakangku kabur</div>\n</div>`),
      p("`filter` mengubah elemen itu sendiri. `backdrop-filter` mengubah apa yang ada **di belakangnya**, jadi latarnya harus sedikit tembus."),
      note("Blur berat untuk HP lama. Pakai di sedikit elemen saja, dan pastikan teksnya tetap terbaca kalau efeknya tidak jalan."),
      h("Memotong bentuk"),
      demo(`
div { width: 100px; height: 100px; background: teal; display: inline-block; }
.segitiga { clip-path: polygon(50% 0, 100% 100%, 0 100%); }
.bulat { clip-path: circle(40%); }`, `<div class="segitiga"></div>\n<div class="bulat"></div>`),
      parts(["polygon(50% 0, …)", "Titik-titik sudut: jarak dari kiri, lalu jarak dari atas."], ["circle(40%)", "Lingkaran dengan jari-jari itu."], ["mask-image", "Mirip `clip-path`, tetapi memakai gambar atau gradien, sehingga tepinya bisa memudar."], ["mix-blend-mode: multiply", "Mencampur warna elemen dengan yang di belakangnya."]),
      h("Kursor dan sentuhan"),
      parts(["cursor: pointer", "Kursor berbentuk tangan."], ["user-select: none", "Teks tidak bisa diblok. Pakai hanya untuk kontrol, bukan untuk isi."], ["pointer-events: none", "Elemen tidak menerima klik."]),
    ],
    troubles: [
      trouble("backdrop-filter tidak terlihat", "Latar elemennya menutupi semuanya.", "`background` tidak tembus pandang.", "Pakai warna dengan kepekatan di bawah 1."),
    ],
    exercises: [
      ex("css-efek-abu", "scratch", "Berwarna saat disentuh", "Buat `.foto` abu-abu penuh, lalu kembalikan dengan `filter: none` saat `:hover`.", `<img class="foto" src="kopi.jpg" alt="Segelas kopi">`,
        ``, `.foto {\n  filter: grayscale(1);\n}\n\n.foto:hover {\n  filter: none;\n}`, [], [rule(".foto", ["filter: grayscale(1)", "filter: grayscale(100%)", "filter: grayscale()"], "Foto abu-abu"), rule(".foto:hover", ["filter: none", "filter: grayscale(0)"], "Berwarna saat hover")], ["Buat dua aturan: biasa dan `:hover`."], 25),
      ex("css-efek-kaca", "replace_code", "Efek kaca yang benar", "Isi kartu ikut kabur. Ganti `filter` supaya hanya latar di belakangnya yang kabur.", `<div style="background:linear-gradient(tomato,gold);padding:20px"><div class="kaca">Halo</div></div>`,
        `.kaca {\n  background: rgb(255 255 255 / 0.3);\n  filter: blur(6px);\n}`, `.kaca {\n  background: rgb(255 255 255 / 0.3);\n  backdrop-filter: blur(6px);\n}`, [3], [rule(".kaca", "backdrop-filter: blur(6px)", "Latar belakang kabur"), lacks("; filter: blur", "Isi kartu tidak kabur")], ["Tambahkan satu kata di depan `filter`."], 15),
    ],
  },
]);
