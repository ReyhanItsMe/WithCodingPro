import { chapter, code, compare, demo, ex, h, has, list, note, p, parts, rule, trouble, within } from "./kit";

export default chapter("Variabel dan tema", [
  {
    id: "css-variabel", title: "Variabel CSS", summary: "Menyimpan nilai sekali, lalu memakainya di mana-mana.", minutes: 13,
    sources: ["variables", "property"],
    blocks: [
      p("Bayangkan warna utama situsmu tertulis di 40 tempat, lalu harus diganti. Dengan variabel, cukup ubah satu baris. Nama resminya **custom property**."),
      demo(`
:root {
  --utama: teal;
  --jarak: 16px;
}
.tombol { background: var(--utama); color: white; padding: var(--jarak); }
.garis { border: 2px solid var(--utama); padding: var(--jarak); }`, `<p class="tombol">Pesan sekarang</p>\n<p class="garis">Lihat menu</p>`),
      parts(
        [":root", "Elemen paling atas, yaitu `<html>`. Variabel di sini bisa dipakai di seluruh halaman."],
        ["--utama: teal", "Membuat variabel. Namanya **harus** diawali dua tanda hubung."],
        ["var(--utama)", "Memakai nilainya."],
        ["--Utama", "Berbeda dari `--utama`. Huruf besar dan kecil dibedakan."],
      ),
      h("Nilai cadangan"),
      code(`
.kartu {
  color: var(--teks-kartu, black);
  padding: var(--jarak-kartu, var(--jarak, 12px));
}`),
      p("Setelah koma ada nilai cadangan, dipakai kalau variabelnya belum dibuat. Cadangan boleh berupa `var()` lain."),
      h("Variabel mengikuti pewarisan"),
      demo(`
.kotak { --warna: teal; }
.kotak.bahaya { --warna: crimson; }
.kotak p { border-left: 6px solid var(--warna); padding: 8px; background: white; }`, `<div class="kotak"><p>Info biasa</p></div>\n<div class="kotak bahaya"><p>Peringatan</p></div>`),
      p("Aturan `p` ditulis sekali. Yang berubah hanya nilai variabel di induknya. Inilah kekuatan utama variabel CSS: nilainya mengikuti tempat pemakaian, bukan tempat penulisan."),
      h("Komponen dengan banyak varian"),
      demo(`
.tombol {
  --latar: teal;
  --teks: white;
  background: var(--latar);
  color: var(--teks);
  border: 0; padding: 10px 16px; border-radius: 8px;
}
.tombol.kedua { --latar: white; --teks: teal; }
.tombol.hapus { --latar: crimson; }`, `<button class="tombol" type="button">Simpan</button>\n<button class="tombol kedua" type="button">Batal</button>\n<button class="tombol hapus" type="button">Hapus</button>`),
      p("Setiap varian cukup mengganti variabel, tanpa menulis ulang properti lain."),
      h("Menyusun nama"),
      code(`
:root {
  /* bahan mentah */
  --hijau-600: #0f766e;
  --abu-900: #111827;

  /* menurut fungsi */
  --warna-utama: var(--hijau-600);
  --warna-teks: var(--abu-900);

  /* skala jarak */
  --jarak-1: 0.25rem;
  --jarak-2: 0.5rem;
  --jarak-4: 1rem;
}`),
      p("Komponen memakai nama menurut fungsi. Kalau warna utama berganti dari hijau ke biru, `--warna-utama` tetap masuk akal."),
      h("Mengubah lewat JavaScript"),
      p("Variabel bisa diubah saat halaman berjalan: `el.style.setProperty(\"--utama\", \"navy\")`. Semua yang memakainya langsung berubah."),
      h("Yang tidak bisa"),
      list("Dipakai sebagai nama properti atau selector.", "Dipakai di syarat media query: `@media (width >= var(--batas))` tidak berjalan.", "Ditempel dengan satuan: `var(--angka)px` salah. Tulis `calc(var(--angka) * 1px)`."),
      h("Variabel dengan jenis"),
      code(`
@property --sudut {
  syntax: "<angle>";
  inherits: false;
  initial-value: 0deg;
}`),
      parts(
        ["syntax", "Jenis nilainya: `<color>`, `<length>`, `<angle>`, `<number>`, dan lainnya."],
        ["inherits", "Diwariskan ke anak atau tidak."],
        ["initial-value", "Nilai awal. Wajib, kecuali jenisnya `*`."],
      ),
      p("Variabel biasa dianggap teks, jadi tidak bisa berubah perlahan. Dengan `@property`, browser tahu jenisnya, sehingga bisa dianimasikan."),
    ],
    troubles: [
      trouble("var() tidak berpengaruh", "Variabel tidak ditemukan atau nilainya tidak cocok.", "Nama tidak sama, atau dibuat di elemen yang bukan induknya.", "Pindahkan ke `:root`, dan periksa huruf besar-kecilnya."),
      trouble("Warna kembali ke bawaan, bukan ke baris sebelumnya", "Nilai variabel tidak cocok dengan propertinya.", "Kesalahan `var()` baru ketahuan saat dihitung, jadi cadangan di baris atasnya sudah dibuang.", "Tulis cadangan di dalam `var()`, misalnya `var(--utama, teal)`."),
    ],
    exercises: [
      ex("css-variabel-pakai", "fill_blank", "Variabel pertama", "Buat variabel `--utama` dan pakai di dua aturan.", `<h2>Kedai Sabrina</h2>\n<p class="tombol">Pesan</p>`,
        `:root {\n  ___: teal;\n}\n\nh2 {\n  color: ___(--utama);\n}\n\n.tombol {\n  background: ___(--utama);\n}`, `:root {\n  --utama: teal;\n}\n\nh2 {\n  color: var(--utama);\n}\n\n.tombol {\n  background: var(--utama);\n}`, [2, 6, 10], [rule(":root", "--utama: teal", "Variabel dibuat"), rule("h2", "color: var(--utama)", "Dipakai di h2"), rule(".tombol", "background: var(--utama)", "Dipakai di tombol")], ["Nama variabel diawali `--`.", "Dipakai lewat fungsi `var`."]),
      ex("css-variabel-varian", "scratch", "Varian tombol", "`.tombol` memakai `--latar` bernilai `teal` untuk `background`. Buat `.tombol.hapus` yang hanya mengganti `--latar` menjadi `crimson`.", `<button class="tombol" type="button">Simpan</button>\n<button class="tombol hapus" type="button">Hapus</button>`,
        ``, `.tombol {\n  --latar: teal;\n  background: var(--latar);\n}\n\n.tombol.hapus {\n  --latar: crimson;\n}`, [], [rule(".tombol", "--latar: teal", "Nilai awal teal"), rule(".tombol", ["background: var(--latar)", "background-color: var(--latar)"], "Latar memakai variabel"), rule([".tombol.hapus", ".hapus"], "--latar: crimson", "Varian hanya mengganti variabel")], ["Aturan kedua cukup satu baris."], 35),
      ex("css-variabel-satuan", "fix_bug", "Satuan yang ditempel", "Satuan tidak bisa ditempel di belakang `var()`. Perbaiki dengan `calc()`.", `<p class="kotak">Isi</p>`,
        `.kotak {\n  --angka: 20;\n  padding: var(--angka)px;\n}`, `.kotak {\n  --angka: 20;\n  padding: calc(var(--angka) * 1px);\n}`, [3], [rule(".kotak", ["padding: calc(var(--angka) * 1px)", "padding: calc(1px * var(--angka))"], "Dikalikan 1px di dalam calc")], ["Kalikan angkanya dengan `1px`."], 25),
    ],
  },
  {
    id: "css-hitung", title: "calc, min, max, dan clamp", summary: "Menghitung ukuran langsung di CSS.", minutes: 10,
    sources: ["clamp", "units"],
    blocks: [
      p("CSS bisa menghitung, bahkan mencampur satuan yang berbeda. Browser menghitung ulang setiap kali ukuran layar berubah."),
      demo(`
.isi { width: calc(100% - 80px); background: teal; color: white; padding: 8px; }`, `<div class="isi">Selebar induk, dikurangi 80px</div>`),
      parts(
        ["calc(100% - 80px)", "Penjumlahan, pengurangan, perkalian, dan pembagian. Tanda `+` dan `-` **harus** diapit spasi."],
        ["min(100%, 600px)", "Pilih yang **terkecil**. Hasilnya tidak pernah lebih dari 600px."],
        ["max(1rem, 4vw)", "Pilih yang **terbesar**. Hasilnya tidak pernah kurang dari 1rem."],
        ["clamp(1rem, 4vw, 2rem)", "Nilai minimal, nilai yang diinginkan, nilai maksimal."],
      ),
      note("`min()` menentukan batas atas, dan `max()` menentukan batas bawah. Memang terdengar terbalik."),
      h("Huruf yang mengikuti layar"),
      demo(`
h2 { font-size: clamp(1.5rem, 1rem + 3vw, 3rem); line-height: 1.1; margin: 0; }`, `<h2>Kopi lokal, diseduh pelan</h2>`, [360, 768, 1200]),
      parts(
        ["1.5rem", "Tidak lebih kecil dari ini, di layar sesempit apa pun."],
        ["1rem + 3vw", "Bertambah sesuai lebar layar. Di dalam `clamp()`, hitungan tidak perlu `calc()`."],
        ["3rem", "Tidak lebih besar dari ini."],
      ),
      p("Selalu campur `vw` dengan `rem`. Kalau hanya `vw`, ukuran huruf tidak berubah saat pengunjung memperbesar halaman."),
      h("Wadah tanpa media query"),
      demo(`
.wadah {
  width: min(100% - 2rem, 700px);
  margin-inline: auto;
  background: white;
  padding: clamp(12px, 4vw, 40px);
}`, `<div class="wadah">Punya jarak tepi di HP, dan berhenti di 700px di layar lebar.</div>`, [360, 1000]),
      h("Dengan variabel"),
      code(`
:root { --jarak: 8px; }

.kartu { padding: calc(var(--jarak) * 2); }
.bagian { margin-block: calc(var(--jarak) * 6); }`),
      p("Semua jarak menjadi kelipatan satu angka. Ubah `--jarak`, dan seluruh halaman menjadi lebih rapat atau lebih lega."),
      compare(`h1 { font-size: 24px; }\n@media (width >= 600px) { h1 { font-size: 32px; } }\n@media (width >= 900px) { h1 { font-size: 40px; } }`, `h1 { font-size: clamp(1.5rem, 1rem + 2.5vw, 2.5rem); }`, "Satu baris menggantikan tiga aturan, dan perubahannya halus."),
    ],
    troubles: [
      trouble("calc() diabaikan", "Penulisannya tidak valid.", "`calc(100%-80px)` tanpa spasi, atau mengalikan dua nilai bersatuan.", "Beri spasi di kedua sisi `+` dan `-`. Dalam perkalian, salah satunya harus angka biasa."),
    ],
    exercises: [
      ex("css-hitung-spasi", "fix_bug", "Hitungan yang gagal", "Perbaiki penulisan `calc()`.", `<div class="isi">Isi utama</div>`,
        `.isi {\n  width: calc(100%-80px);\n  background: white;\n}`, `.isi {\n  width: calc(100% - 80px);\n  background: white;\n}`, [2], [{ kind: "source", pattern: "width\\s*:\\s*calc\\(\\s*100%\\s+-\\s+80px\\s*\\)", label: "Tanda kurang diapit spasi" }], ["Beri spasi di kiri dan kanan tanda kurang."], 15),
      ex("css-hitung-clamp", "scratch", "Judul yang lentur", "Beri `h1` ukuran minimal `1.5rem`, ideal `1rem + 3vw`, dan maksimal `3rem`.", `<h1>Kedai Sabrina</h1>`,
        ``, `h1 {\n  font-size: clamp(1.5rem, 1rem + 3vw, 3rem);\n}`, [], [rule("h1", "font-size: clamp(1.5rem, 1rem + 3vw, 3rem)", "Ukuran memakai clamp")], ["Urutannya: minimal, ideal, maksimal."], 25),
    ],
  },
  {
    id: "css-tema", title: "Mode gelap dan tema", summary: "Mengganti seluruh warna dengan variabel.", minutes: 10,
    sources: ["lightDark", "variables", "media"],
    blocks: [
      p("Kalau semua warna sudah menjadi variabel, membuat mode gelap berarti mengganti nilai variabelnya saja."),
      code(`
:root {
  color-scheme: light dark;
  --latar: #ffffff;
  --teks: #111827;
  --garis: #d1d5db;
}

@media (prefers-color-scheme: dark) {
  :root {
    --latar: #111827;
    --teks: #f3f4f6;
    --garis: #374151;
  }
}

body {
  background: var(--latar);
  color: var(--teks);
}`),
      parts(
        ["color-scheme: light dark", "Memberi tahu browser bahwa halaman mendukung keduanya. Kolom formulir dan bilah gulir ikut menyesuaikan."],
        ["prefers-color-scheme: dark", "Benar kalau perangkat pengunjung memakai mode gelap."],
        ["--latar", "Komponen tidak perlu tahu mode apa yang aktif. Cukup memakai variabel."],
      ),
      h("Cara ringkas dengan light-dark()"),
      demo(`
.terang { color-scheme: light; }
.gelap { color-scheme: dark; }
.kartu {
  background: light-dark(white, #111827);
  color: light-dark(#111827, white);
  padding: 16px;
}`, `<div class="terang"><div class="kartu">Terang</div></div>\n<div class="gelap"><div class="kartu">Gelap</div></div>`),
      p("Nilai pertama untuk mode terang, nilai kedua untuk mode gelap. Fungsi ini mengikuti `color-scheme` di elemen itu atau induknya, jadi `color-scheme` wajib diatur."),
      h("Tombol pilihan tema"),
      code(`
:root { color-scheme: light dark; }
:root[data-tema="terang"] { color-scheme: light; }
:root[data-tema="gelap"] { color-scheme: dark; }`),
      p("JavaScript cukup mengubah atribut `data-tema` di `<html>`. Tanpa pilihan, halaman mengikuti perangkat."),
      h("Tema tanpa JavaScript"),
      demo(`
.halaman { padding: 16px; background: var(--latar, white); color: var(--teks, black); }
.halaman:has(#malam:checked) { --latar: #111827; --teks: #f3f4f6; }`, `<div class="halaman">\n  <label><input type="checkbox" id="malam"> Mode malam</label>\n  <p>Centang kotaknya.</p>\n</div>`),
      p("`:has()` memilih `.halaman` yang di dalamnya ada kotak tercentang. Pilihannya hilang saat halaman dimuat ulang, karena CSS tidak bisa menyimpan data."),
      h("Mode gelap yang nyaman"),
      list("Hindari hitam pekat `#000` dengan teks putih murni. Pakai abu-abu sangat gelap.", "Kurangi kepekatan warna utama. Warna terang terasa menyala di latar gelap.", "Bayangan hampir tidak terlihat. Bedakan lapisan dengan latar yang sedikit lebih terang.", "Periksa ulang kontras di kedua mode."),
    ],
    troubles: [
      trouble("light-dark() selalu memakai warna terang", "Mode gelap belum diizinkan.", "`color-scheme` belum ditulis.", "Tambahkan `:root { color-scheme: light dark; }`."),
      trouble("Kolom formulir tetap putih di mode gelap", "Browser mengira halaman hanya mendukung mode terang.", "Hanya warna sendiri yang diganti.", "Tambahkan `color-scheme: light dark`."),
    ],
    exercises: [
      ex("css-tema-gelap", "scratch", "Mode gelap otomatis", "Buat `:root` dengan `--latar: white`. Di dalam `@media (prefers-color-scheme: dark)`, ganti `--latar` menjadi `#111827`. Pakai variabel itu untuk latar `body`.", `<p>Halo</p>`,
        ``, `:root {\n  --latar: white;\n}\n\n@media (prefers-color-scheme: dark) {\n  :root {\n    --latar: #111827;\n  }\n}\n\nbody {\n  background: var(--latar);\n}`, [], [rule(":root", "--latar: white", "Nilai terang"), within("@media (prefers-color-scheme: dark)", ":root", "--latar: #111827", "Nilai gelap di media query"), rule("body", ["background: var(--latar)", "background-color: var(--latar)"], "body memakai variabel")], ["`:root` ditulis dua kali: di luar dan di dalam `@media`."], 40),
      ex("css-tema-skema", "fill_blank", "Izinkan dua mode", "Lengkapi supaya `light-dark()` bekerja.", `<p class="kartu">Halo</p>`,
        `:root {\n  ___: light dark;\n}\n\n.kartu {\n  background: ___(white, #111827);\n}`, `:root {\n  color-scheme: light dark;\n}\n\n.kartu {\n  background: light-dark(white, #111827);\n}`, [2, 6], [rule(":root", "color-scheme: light dark", "color-scheme diatur"), has("light-dark(white, #111827)", "Memakai light-dark")], ["Propertinya berarti “skema warna”."]),
    ],
  },
]);
