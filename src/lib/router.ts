import { useSyncExternalStore } from "react";

// Hash routing membuat tombol Back Android mengikuti riwayat WebView, jadi back hardware diarahkan ke halaman induk lewat entri penjaga.
const subscribe = (callback: () => void) => {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
};
export function useRoute(): string[] {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  return hash.replace(/^#\/?/, "").split("/").filter(Boolean);
}

const GUARD = { wcp: true };
const routeOf = () => window.location.hash.replace(/^#\/?/, "");
/** Halaman yang sedang ditampilkan menurut aplikasi. Back hardware selalu berangkat dari sini. */
let current = routeOf();
let targetOf: ((route: string) => string | null) | null = null;
let ready = false;

function arm(): void {
  window.history.pushState(GUARD, "", `#/${current}`);
}
function announce(): void {
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}
/** Satu langkah back. `leaf` berarti tidak memasang penjaga lagi (sudah di halaman utama, back berikutnya keluar). */
function climb(leaf: boolean): void {
  const target = targetOf?.(current) ?? null;
  if (target !== null && target !== current) {
    current = target;
    window.history.replaceState(null, "", `#/${target}`);
  } else {
    window.history.replaceState(null, "", `#/${current}`);
    if (leaf) return;
  }
  arm();
  announce();
}
function onPop(event: PopStateEvent): void {
  const guard = Boolean((event.state as { wcp?: boolean } | null)?.wcp);
  // Navigasi aplikasi sendiri memakai pushState, jadi setiap popstate berasal dari tombol back/maju browser.
  if (routeOf() === current) {
    // Mendarat tepat di bawah penjaga yang baru terbuka (back), atau di penjaga itu sendiri (maju).
    if (!guard) climb(true);
    return;
  }
  // Mendarat di entri lain: perlakukan sebagai back dari halaman sekarang.
  climb(false);
}
/** Memasang penjaga back hardware. `target` memetakan halaman ke halaman induknya. */
export function initBack(target: (route: string) => string | null): void {
  if (ready) return;
  ready = true;
  targetOf = target;
  window.addEventListener("popstate", onPop);
  // Tautan pagar biasa tidak melewati go(), jadi dialihkan ke go() supaya semua navigasi memakai pushState.
  document.addEventListener("click", (event) => {
    const link = (event.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    go(link.getAttribute("href")!.slice(1).replace(/^\//, ""));
  }, true);
  window.addEventListener("hashchange", () => {
    current = routeOf();
  });
  arm();
}
export function go(path: string, replace = false): void {
  current = path;
  if (replace) window.history.replaceState(null, "", `#/${path}`);
  else window.history.pushState(null, "", `#/${path}`);
  if (ready) arm();
  announce();
}
