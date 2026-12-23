import { createRoot } from "react-dom/client";
import { t } from "./lib/i18n";
import { autoplay, restoreMusic } from "./lib/music";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
/** Pekerjaan pelengkap tidak boleh menahan aplikasi. */
const atMost = (work: Promise<unknown>, ms: number) => Promise.race([work.catch(() => undefined), wait(ms)]);

/** Layar pembuka sudah ada di index.html. Bar mengikuti langkah yang benar-benar selesai. */
export async function boot(): Promise<void> {
  const splash = document.getElementById("splash")!;
  const bar = splash.querySelector<HTMLElement>("[data-bar]")!;
  const status = splash.querySelector<HTMLElement>("[data-status]")!;
  const progress = (percent: number, key: string) => {
    bar.style.transform = `scaleX(${percent / 100})`;
    status.textContent = t(`boot.${key}`);
  };
  const started = performance.now();
  try {
    progress(10, "fonts");
    await atMost(Promise.all(['600 16px "Space Grotesk"', '400 16px "Plus Jakarta Sans"', '400 14px "JetBrains Mono"'].map((f) => document.fonts.load(f))), 1500);
    progress(35, "lessons");
    const { App } = await import("./App");
    progress(65, "editor");
    await atMost(import("./screens/Practice"), 3000);
    progress(85, "music");
    await atMost(restoreMusic(), 1500);
    const { useStore } = await import("./lib/store");
    const animated = useStore.getState().animations && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    progress(100, "ready");
    // Beri waktu animasi logo selesai, tanpa menahan pengguna yang mematikan animasi.
    if (animated) await wait(Math.max(0, 1500 - (performance.now() - started)));
    createRoot(document.getElementById("root")!).render(<App />);
    if (animated) {
      splash.classList.add("is-leaving");
      await wait(360);
    }
    splash.remove();
    void autoplay();
  } catch {
    status.textContent = t("boot.failed");
    const button = document.createElement("button");
    button.className = "btn btn-main";
    button.textContent = t("common.reload");
    button.onclick = () => window.location.reload();
    status.after(button);
  }
}
