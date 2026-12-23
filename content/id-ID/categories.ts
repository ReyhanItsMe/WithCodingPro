import { t } from "../../src/lib/i18n";
import type { Category } from "../../src/lib/types";

/** Kategori di halaman Materi. Setiap materi masuk ke satu kategori pertama yang cocok. */
export const categories: Category[] = [
  { id: "html", name: t("category.html.name"), about: t("category.html.about"), banner: "banners/html.webp", has: (l) => l.lang === "html" },
  { id: "css", name: t("category.css.name"), about: t("category.css.about"), banner: "banners/css.webp", has: (l) => l.lang === "css" },
  { id: "javascript", name: t("category.javascript.name"), about: t("category.javascript.about"), banner: "banners/javascript.webp", has: (l) => l.track === "frontend" && l.level === "beginner" },
  { id: "javascript-lanjutan", name: t("category.javascript-lanjutan.name"), about: t("category.javascript-lanjutan.about"), banner: "banners/javascript-lanjutan.webp", has: (l) => l.track === "frontend" },
  { id: "backend", name: t("category.backend.name"), about: t("category.backend.about"), has: (l) => l.track === "backend" },
];
