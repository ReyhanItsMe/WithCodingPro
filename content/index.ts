import { starterLessons } from "./id-ID/awal";
import { backendLessons } from "./id-ID/backend";
import { bootstrapLessons } from "./id-ID/bootstrap";
import { categories, INTRO } from "./id-ID/categories";
import { cssLessons } from "./id-ID/css";
import { databaseLessons } from "./id-ID/database";
import { databasePhpLessons } from "./id-ID/database-php";
import { cliLessons } from "./id-ID/cli";
import { gitLessons } from "./id-ID/git";
import { expressLessons } from "./id-ID/express";
import { javaLessons } from "./id-ID/java";
import { fullstackPhpLessons } from "./id-ID/fullstack-php";
import { fullstackNodeLessons } from "./id-ID/fullstack-node";
import { htmlLessons } from "./id-ID/html";
import { jsAdvancedLessons, jsLessons } from "./id-ID/js";
import { nodeLessons } from "./id-ID/nodejs";
import { frontendLessons } from "./id-ID/frontend";
import { phpLessons } from "./id-ID/php";
import { reactLessons } from "./id-ID/react";
import { rustLessons } from "./id-ID/rust";
import { nextjsLessons } from "./id-ID/nextjs";
import { laravelLessons } from "./id-ID/laravel";
import { pythonLessons } from "./id-ID/python";
import { dockerLessons } from "./id-ID/docker";
import { agenticAiLessons } from "./id-ID/agentic-ai";
import { aiChatbotLessons } from "./id-ID/ai-chatbot";
import { markdownLessons } from "./id-ID/markdown";
import { cppLessons } from "./id-ID/cpp";
import { cloudflareLessons } from "./id-ID/cloudflare";
import { goLessons } from "./id-ID/go";
import { typescriptLessons } from "./id-ID/typescript";
import { tailwindLessons } from "./id-ID/tailwind";
import { projectIdeas as ideas } from "./id-ID/projectIdeas";
import { tools } from "./id-ID/tools";
import { tracks } from "./id-ID/tracks";
import { projects } from "./id-ID/web";

export { categories, projects, tools, tracks };
/** Perkenalan selalu di depan. */
const intro = starterLessons.filter((l) => l.category === INTRO);
export const lessons = [...intro, ...htmlLessons, ...cssLessons, ...bootstrapLessons, ...tailwindLessons, ...jsLessons, ...jsAdvancedLessons, ...typescriptLessons, ...phpLessons, ...databaseLessons, ...databasePhpLessons, ...reactLessons, ...frontendLessons, ...nodeLessons, ...starterLessons.filter((l) => l.category !== INTRO), ...rustLessons, ...nextjsLessons, ...laravelLessons, ...dockerLessons, ...pythonLessons, ...aiChatbotLessons, ...agenticAiLessons, ...markdownLessons, ...cppLessons, ...goLessons, ...cloudflareLessons, ...backendLessons, ...expressLessons, ...javaLessons, ...fullstackPhpLessons, ...fullstackNodeLessons, ...cliLessons, ...gitLessons];
export const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]));
/** Prasyarat diurutkan menurut urutan belajar, tanpa yang berulang. Id yang tidak dikenal tetap ikut supaya tertangkap tes. */
export const projectIdeas = ideas.map((idea) => ({
  ...idea,
  prerequisites: [...new Set([...lessons.map((lesson) => lesson.id).filter((id) => idea.prerequisites.includes(id)), ...idea.prerequisites])],
}));
export const projectIdeaById = new Map(projectIdeas.map((idea) => [idea.id, idea]));
export const exerciseById = new Map(
  lessons.flatMap((lesson) => lesson.exercises.map((exercise) => [exercise.id, { exercise, lesson }] as const)),
);
/** Versi konten materi: naikkan setiap ada materi baru. Maskot mengumumkannya sekali ke pengguna lama. */
export const CONTENT_VERSION = 10;
/** Jumlah materi baru pada versi konten saat ini, untuk teks pengumuman maskot. */
export const CONTENT_ADDED = 20;
/** Materi pertama pada versi konten saat ini. */
export const CONTENT_FIRST = "fn-apa";
