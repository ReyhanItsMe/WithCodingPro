import { defineConfig } from "vitest/config";
import { reactKit } from "./react-kit.config";

export default defineConfig({ plugins: [reactKit()], test: {
    // Tanpa ini, CSS Tailwind yang dimuat dengan ?raw menjadi kosong.
    css: { include: /tailwindcss/ }, environment: "jsdom", include: ["tests/**/*.test.ts"] } });
