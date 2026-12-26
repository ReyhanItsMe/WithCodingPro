import { t } from "../../src/lib/i18n";
import type { Category, Lesson } from "../../src/lib/types";

/** Perkenalan. Semua materi lain terkunci sampai ini selesai dibaca. */
export const INTRO = "apa-itu-coding";
/** Hanya kategori yang benar-benar butuh dasar yang punya syarat, supaya yang lain bisa dimulai kapan saja. */
const NEEDS: Record<string, string[]> = {
  css: ["html"], bootstrap: ["css"], tailwind: ["css"],
  javascript: ["html"], "javascript-lanjutan": ["javascript"], react: ["javascript"], frontend: ["css", "javascript-lanjutan"],
  nodejs: ["javascript"], backend: ["javascript"], "database-php": ["php", "database"],
  laravel: ["php"], "laravel-go": ["laravel"], "fullstack-php": ["css", "javascript", "database-php"], "fullstack-node": ["css", "nodejs", "database"],
  "agentic-ai": ["ai-chatbot"], nextjs: ["react"], express: ["nodejs"],
};
const make = (id: string, has?: (l: Lesson) => boolean): Category => ({ needs: NEEDS[id], id, name: t(`category.${id}.name`), about: t(`category.${id}.about`), banner: `banners/${id}.webp`, has });

/** Kategori di halaman Materi, menurut urutan belajar. Materi masuk ke `category`-nya, atau ke kategori pertama yang cocok. */
export const categories: Category[] = [
  make(INTRO),
  make("html", (l) => l.lang === "html"),
  make("css", (l) => l.lang === "css"),
  make("bootstrap"),
  make("tailwind"),
  make("javascript", (l) => l.track === "frontend" && l.level === "beginner"),
  make("javascript-lanjutan", (l) => l.track === "frontend"),
  make("react"),
  make("nextjs"),
  make("frontend"),
  make("nodejs"),
  make("express"),
  make("php"),
  make("database"),
  make("database-php"),
  make("backend"),
  make("laravel"),
  make("fullstack-php"),
  make("fullstack-node"),
  make("laravel-go"),
  make("java"),
  make("cpp"),
  make("rust"),
  make("cli"),
  make("git"),
  make("docker"),
  make("python"),
  make("cloudflare"),
  make("ai-chatbot"),
  make("agentic-ai"),
  make("markdown"),
  make("vibe-engineering"),
];
