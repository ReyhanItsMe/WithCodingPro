import { defineConfig } from "vitest/config";
import { nodeKit } from "./node-kit.config";
import { reactKit } from "./react-kit.config";

export default defineConfig({ plugins: [reactKit(), nodeKit()], test: {
    // Tanpa ini, CSS Tailwind yang dimuat dengan ?raw menjadi kosong.
    css: { include: /tailwindcss/ }, environment: "jsdom", include: ["tests/**/*.test.ts"] } });
