import { backendLessons } from "./id-ID/backend";
import { categories } from "./id-ID/categories";
import { cssLessons } from "./id-ID/css";
import { frontendLessons } from "./id-ID/frontend";
import { htmlLessons } from "./id-ID/html";
import { projectIdeas } from "./id-ID/projectIdeas";
import { tools } from "./id-ID/tools";
import { tracks } from "./id-ID/tracks";
import { projects } from "./id-ID/web";

export { categories, projectIdeas, projects, tools, tracks };
export const lessons = [...htmlLessons, ...cssLessons, ...frontendLessons, ...backendLessons];
export const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]));
export const projectIdeaById = new Map(projectIdeas.map((idea) => [idea.id, idea]));
export const exerciseById = new Map(
  lessons.flatMap((lesson) => lesson.exercises.map((exercise) => [exercise.id, { exercise, lesson }] as const)),
);
