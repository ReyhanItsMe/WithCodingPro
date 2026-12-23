import type { Category } from "../../src/lib/types";

/** Kategori di halaman Materi. Setiap materi masuk ke satu kategori pertama yang cocok. */
export const categories: Category[] = [
  { id: "html", name: "HTML", about: "Kerangka halaman: judul, paragraf, tautan, dan gambar.", banner: "banners/html.webp", has: (l) => l.lang === "html" },
  { id: "css", name: "CSS", about: "Warna, jarak, dan tampilan halaman.", banner: "banners/css.webp", has: (l) => l.lang === "css" },
  { id: "javascript", name: "JavaScript", about: "Variabel, kondisi, perulangan, dan fungsi.", banner: "banners/javascript.webp", has: (l) => l.track === "frontend" && l.level === "beginner" },
  { id: "javascript-lanjutan", name: "JavaScript Lanjutan", about: "Mengolah kumpulan data dengan array.", banner: "banners/javascript-lanjutan.webp", has: (l) => l.track === "frontend" },
  { id: "backend", name: "Backend", about: "JSON, validasi input, dan alur request.", has: (l) => l.track === "backend" },
];
