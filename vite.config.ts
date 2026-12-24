import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactKit } from "./react-kit.config";
import { nodeKit } from "./node-kit.config";
import tailwindcss from "@tailwindcss/vite";

const host = process.env.TAURI_DEV_HOST;

export default defineConfig({
  plugins: [react(), tailwindcss(), reactKit(), nodeKit()],
  clearScreen: false,
  server: { host: host || false, port: 1420, strictPort: true },
  // Tailwind v4 membutuhkan Chrome/WebView 111 ke atas.
  build: { target: ["chrome111", "safari16.4"] },
});
