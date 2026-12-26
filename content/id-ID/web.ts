import type { Project } from "../../src/lib/types";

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
        sample: `<h1>Sabrina</h1>\n<p>Aku sedang belajar membuat web.</p>`,
        checks: [
          { kind: "dom", selector: "h1", count: 1, label: "Ada satu h1" },
          { kind: "dom", selector: "p", label: "Ada paragraf perkenalan" },
        ],
      },
      {
        title: "Bungkus menjadi kartu",
        body: "Bungkus keduanya dengan `<article class=\"kartu\">` supaya bisa diberi gaya bersama.",
        sample: `<article class="kartu">\n  <h1>Sabrina</h1>\n  <p>Aku sedang belajar membuat web.</p>\n</article>`,
        checks: [
          { kind: "dom", selector: "article.kartu h1", count: 1, label: "Judul ada di dalam kartu" },
          { kind: "dom", selector: "article.kartu p", label: "Paragraf ada di dalam kartu" },
        ],
      },
      {
        title: "Tambahkan tautan",
        body: "Tambahkan satu tautan di dalam kartu. Isi `href` dengan alamat profil atau email milikmu.",
        sample: `<a href="mailto:sabrina@example.com">Kirim email</a>`,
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
