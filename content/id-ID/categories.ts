import { t } from "../../src/lib/i18n";
import type { Category, Lesson } from "../../src/lib/types";

const make = (id: string, has?: (l: Lesson) => boolean): Category => ({ id, name: t(`category.${id}.name`), about: t(`category.${id}.about`), banner: `banners/${id}.webp`, has });

/** Kategori di halaman Materi, menurut urutan belajar. Materi masuk ke `category`-nya, atau ke kategori pertama yang cocok. */
export const categories: Category[] = [
  make("html", (l) => l.lang === "html"),
  make("css", (l) => l.lang === "css"),
  make("bootstrap"),
  make("tailwind"),
  make("javascript", (l) => l.track === "frontend" && l.level === "beginner"),
  make("javascript-lanjutan", (l) => l.track === "frontend"),
  make("react"),
  make("frontend"),
  make("nodejs"),
  make("php"),
  make("database"),
  make("database-php"),
  make("backend", (l) => l.track === "backend"),
  make("laravel"),
  make("fullstack-php"),
  make("fullstack-node"),
  make("laravel-go"),
  make("rust"),
  make("cli"),
  make("git"),
  make("cloudflare"),
  make("ai-chatbot"),
  make("agentic-ai"),
  make("vibe-engineering"),
];
