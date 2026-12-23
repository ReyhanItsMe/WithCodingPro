import { backendLessons } from "./id-ID/backend";
import { frontendLessons } from "./id-ID/frontend";
import { tracks } from "./id-ID/tracks";
import { projects, webLessons } from "./id-ID/web";

export { projects, tracks };
export const lessons = [...webLessons, ...frontendLessons, ...backendLessons];
export const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]));
export const exerciseById = new Map(
  lessons.flatMap((lesson) => lesson.exercises.map((exercise) => [exercise.id, { exercise, lesson }] as const)),
);
