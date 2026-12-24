import { defineConfig } from "vitest/config";
import { reactKit } from "./react-kit.config";

export default defineConfig({ plugins: [reactKit()], test: { environment: "jsdom", include: ["tests/**/*.test.ts"] } });
