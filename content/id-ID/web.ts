import type { Lesson, Project } from "../../src/lib/types";

const card = `<article class="kartu">
  <h2>Rani</h2>
  <p>Belajar membuat web.</p>
</article>`;

export const webLessons: Lesson[] = [
  {
    id: "html-struktur",
    track: "web",
    lang: "html",
    level: "beginner",
    minutes: 8,
    title: "Kerangka halaman HTML",
    summary: "Mengenal tag, judul, dan paragraf.",
    blocks: [
      { t: "p", text: "HTML memberi tahu browser apa isi halaman: mana judul, mana paragraf, mana gambar. HTML tidak mengatur logika. Tugasnya memberi struktur." },
      { t: "p", text: "Sebagian besar elemen punya tag pembuka dan tag penutup. Tag penutup memakai garis miring, misalnya `</p>`." },
      { t: "code", lang: "html", code: `<h1>Catatan Belajar</h1>\n<p>Hari ini aku belajar HTML.</p>` },
      { t: "h", text: "Urutan judul" },
      { t: "p", text: "`<h1>` adalah judul utama. Bagian di bawahnya memakai `<h2>`, lalu `<h3>`. Pilih berdasarkan urutan isi, bukan ukuran hurufnya." },
      { t: "compare", lang: "html", bad: `<h1>Halo<h1>`, good: `<h1>Halo</h1>`, why: "Tanpa garis miring, browser menganggap kamu membuka judul baru, bukan menutup yang lama." },
    ],
    troubles: [
      { message: "Seluruh halaman ikut menjadi besar dan tebal", meaning: "Browser mengira semua teks masih bagian dari judul.", cause: "Tag penutup `</h1>` hilang atau tertulis `<h1>`.", fix: "Tambahkan garis miring pada tag penutup, lalu cek pasangannya satu per satu." },
    ],
    exercises: [
      {
        id: "html-fill-judul", mode: "fill_blank", lang: "html", title: "Lengkapi judul utama",
        brief: "Isi bagian kosong agar teks menjadi judul utama halaman.",
        starter: `<___>Catatan Belajar</___>\n<p>Hari ini aku belajar HTML.</p>`,
        solution: `<h1>Catatan Belajar</h1>\n<p>Hari ini aku belajar HTML.</p>`,
        mark: [1], checks: [{ kind: "dom", selector: "h1", count: 1, text: "Catatan Belajar", label: "Ada satu h1 berisi “Catatan Belajar”" }],
        hints: ["Judul utama memakai huruf h dan sebuah angka.", "Judul paling penting memakai angka terkecil."], xp: 15,
      },
      {
        id: "html-fix-penutup", mode: "fix_bug", lang: "html", title: "Tag yang lupa ditutup",
        brief: "Paragraf ikut menjadi judul. Perbaiki tag penutupnya.",
        starter: `<h1>Resep Kopi<h1>\n<p>Siapkan air panas.</p>`,
        solution: `<h1>Resep Kopi</h1>\n<p>Siapkan air panas.</p>`,
        mark: [1], checks: [
          { kind: "dom", selector: "h1", count: 1, text: "Resep Kopi", label: "Hanya ada satu h1" },
          { kind: "dom", selector: "h1 p", count: 0, label: "Paragraf berada di luar judul" },
        ],
        hints: ["Bandingkan tag pembuka dan penutup di baris 1.", "Tag penutup selalu diawali `</`."], xp: 25,
      },
    ],
  },
  {
    id: "html-tautan",
    track: "web",
    lang: "html",
    level: "beginner",
    minutes: 9,
    title: "Tautan dan gambar",
    summary: "Memakai atribut href, src, dan alt.",
    blocks: [
      { t: "p", text: "Atribut memberi informasi tambahan pada elemen. Letaknya di dalam tag pembuka dengan pola `nama=\"nilai\"`." },
      { t: "code", lang: "html", code: `<a href="/kontak">Hubungi kami</a>\n<img src="kucing.png" alt="Kucing oranye tidur">` },
      { t: "p", text: "`href` adalah tujuan tautan. `alt` menjelaskan gambar bagi pengguna pembaca layar, dan muncul saat gambar gagal dimuat." },
      { t: "p", text: "`<img>` tidak punya isi, jadi tidak memerlukan tag penutup." },
      { t: "compare", lang: "html", bad: `<img src="grafik.png">`, good: `<img src="grafik.png" alt="Penjualan naik di bulan Mei">`, why: "Teks alt menyampaikan isi gambar kepada orang yang tidak bisa melihatnya." },
    ],
    troubles: [
      { message: "Tautan diklik tetapi tidak berpindah", meaning: "Browser tidak tahu tujuannya.", cause: "`href` kosong, salah eja, atau memakai elemen selain `<a>`.", fix: "Pakai `<a href=\"...\">` dan isi alamatnya." },
      { message: "Ikon gambar rusak", meaning: "File gambar tidak ditemukan.", cause: "Path di `src` atau huruf besar-kecil nama file tidak cocok.", fix: "Samakan `src` dengan nama dan folder file yang sebenarnya." },
    ],
    exercises: [
      {
        id: "html-ganti-tautan", mode: "replace_code", lang: "html", title: "Ubah teks menjadi tautan",
        brief: "Ganti `<span>` menjadi tautan yang menuju `/kontak`.",
        starter: `<p>Ada pertanyaan?</p>\n<span>Hubungi kami</span>`,
        solution: `<p>Ada pertanyaan?</p>\n<a href="/kontak">Hubungi kami</a>`,
        mark: [2], checks: [
          { kind: "dom", selector: "a", count: 1, text: "Hubungi kami", attr: ["href", "/kontak"], label: "Tautan menuju /kontak" },
          { kind: "dom", selector: "span", count: 0, label: "span sudah diganti" },
        ],
        hints: ["Elemen tautan hanya satu huruf.", "Tujuannya ditulis di atribut `href`."], xp: 20,
      },
      {
        id: "html-fill-alt", mode: "fill_blank", lang: "html", title: "Jelaskan gambarnya",
        brief: "Isi nama atribut untuk teks pengganti gambar.",
        starter: `<img src="kucing.png" ___="Kucing oranye tidur">`,
        solution: `<img src="kucing.png" alt="Kucing oranye tidur">`,
        mark: [1], checks: [{ kind: "dom", selector: "img", count: 1, attr: ["alt", "Kucing oranye tidur"], label: "Gambar punya teks pengganti" }],
        hints: ["Singkatan dari “alternative”."], xp: 15,
      },
    ],
  },
  {
    id: "css-dasar",
    track: "web",
    lang: "css",
    level: "beginner",
    minutes: 10,
    title: "Mengatur tampilan dengan CSS",
    summary: "Selector, properti, dan jarak.",
    blocks: [
      { t: "p", text: "CSS memilih elemen lewat selector, lalu mengubah tampilannya lewat pasangan properti dan nilai. Tiap pasangan diakhiri titik koma." },
      { t: "code", lang: "css", code: `.kartu {\n  color: white;\n  padding: 16px;\n}` },
      { t: "p", text: "Titik di depan nama berarti memilih class. `.kartu` cocok dengan `<article class=\"kartu\">`." },
      { t: "h", text: "Padding atau margin?" },
      { t: "p", text: "`padding` adalah jarak antara isi dan tepi kotak. `margin` adalah jarak antara kotak itu dan elemen lain." },
      { t: "compare", lang: "css", bad: `kartu {\n  padding: 16px;\n}`, good: `.kartu {\n  padding: 16px;\n}`, why: "Tanpa titik, CSS mencari tag bernama <kartu>, bukan class kartu." },
    ],
    troubles: [
      { message: "Unknown property name", meaning: "Browser tidak mengenal properti itu dan mengabaikannya.", cause: "Salah eja, misalnya `colr`.", fix: "Periksa ejaan properti yang ditandai." },
      { message: "Satu aturan membuat aturan berikutnya ikut mati", meaning: "Browser gagal menentukan batas aturan.", cause: "Titik koma atau kurung `}` hilang.", fix: "Periksa baris tepat sebelum gaya berhenti bekerja." },
    ],
    exercises: [
      {
        id: "css-fill-padding", mode: "fill_blank", lang: "css", title: "Beri ruang di dalam kartu",
        brief: "Isi properti untuk memberi jarak 16px antara isi dan tepi kartu.",
        starter: `.kartu {\n  background: #232327;\n  color: #F2F2F5;\n  ___: 16px;\n}`,
        solution: `.kartu {\n  background: #232327;\n  color: #F2F2F5;\n  padding: 16px;\n}`,
        mark: [4], html: card, checks: [{ kind: "css", selector: ".kartu", prop: "padding-top", values: ["16px"], label: "Isi kartu berjarak 16px dari tepi" }],
        hints: ["Jarak ini ada di dalam kotak, bukan di luar."], xp: 15,
      },
      {
        id: "css-fix-ejaan", mode: "fix_bug", lang: "css", title: "Warna yang tidak muncul",
        brief: "Teks seharusnya hijau, tetapi browser mengabaikan aturannya.",
        starter: `.kartu {\n  padding: 16px;\n  colr: lightgreen;\n}`,
        solution: `.kartu {\n  padding: 16px;\n  color: lightgreen;\n}`,
        mark: [3], html: card, checks: [{ kind: "css", selector: ".kartu", prop: "color", values: ["lightgreen"], label: "Warna teks kartu lightgreen" }],
        hints: ["Baca nama propertinya huruf demi huruf."], xp: 20,
      },
      {
        id: "css-hapus-timpa", mode: "delete_code", lang: "css", title: "Aturan yang menimpa",
        brief: "Kartu harus terlihat. Hapus satu baris yang menyembunyikannya.",
        starter: `.kartu {\n  display: block;\n  padding: 16px;\n  display: none;\n}`,
        solution: `.kartu {\n  display: block;\n  padding: 16px;\n}`,
        mark: [4], html: card, checks: [
          { kind: "css", selector: ".kartu", prop: "display", values: ["block"], label: "Kartu tampil" },
          { kind: "css", selector: ".kartu", prop: "padding-top", values: ["16px"], label: "Jarak 16px tetap ada" },
        ],
        hints: ["Jika satu properti ditulis dua kali, yang terakhir menang."], xp: 20,
      },
    ],
  },
];

export const projects: Project[] = [
  {
    id: "kartu-profil",
    track: "web",
    title: "Kartu profil",
    summary: "Halaman profil dalam satu file HTML.",
    fileName: "kartu-profil.html",
    starter: "",
    steps: [
      {
        title: "Tulis nama dan perkenalan",
        body: "Buat judul `<h1>` berisi namamu dan satu paragraf perkenalan.",
        sample: `<h1>Rani</h1>\n<p>Aku sedang belajar membuat web.</p>`,
        checks: [
          { kind: "dom", selector: "h1", count: 1, label: "Ada satu h1" },
          { kind: "dom", selector: "p", label: "Ada paragraf perkenalan" },
        ],
      },
      {
        title: "Bungkus menjadi kartu",
        body: "Bungkus keduanya dengan `<article class=\"kartu\">` supaya bisa diberi gaya bersama.",
        sample: `<article class="kartu">\n  <h1>Rani</h1>\n  <p>Aku sedang belajar membuat web.</p>\n</article>`,
        checks: [
          { kind: "dom", selector: "article.kartu h1", count: 1, label: "Judul ada di dalam kartu" },
          { kind: "dom", selector: "article.kartu p", label: "Paragraf ada di dalam kartu" },
        ],
      },
      {
        title: "Tambahkan tautan",
        body: "Tambahkan satu tautan di dalam kartu. Isi `href` dengan alamat profil atau email milikmu.",
        sample: `<a href="mailto:rani@example.com">Kirim email</a>`,
        checks: [{ kind: "dom", selector: "article.kartu a[href]:not([href=''])", label: "Kartu punya tautan dengan tujuan" }],
      },
      {
        title: "Beri gaya",
        body: "Tambahkan `<style>` di bagian paling atas. Atur `padding` dan `background` untuk `.kartu`.",
        sample: `<style>\n  .kartu {\n    padding: 24px;\n    background: #232327;\n    color: #F2F2F5;\n    border-radius: 12px;\n  }\n</style>`,
        checks: [
          { kind: "dom", selector: "style", label: "Ada elemen style" },
          { kind: "source", pattern: "\\.kartu\\s*\\{[^}]*padding\\s*:", label: ".kartu punya padding" },
          { kind: "source", pattern: "\\.kartu\\s*\\{[^}]*background(-color)?\\s*:", label: ".kartu punya background" },
        ],
      },
    ],
  },
];
