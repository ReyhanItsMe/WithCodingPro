import type { Lesson, Project } from "../../src/lib/types";

const card = `<article class="kartu">
  <h2>Rani</h2>
  <p>Belajar membuat web.</p>
</article>`;

export const webLessons: Lesson[] = [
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
