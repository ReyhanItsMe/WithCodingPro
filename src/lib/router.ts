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
/** Popstate dari navigasi aplikasi sendiri (mengubah hash selalu menembakkannya) yang masih ditunggu; kedaluwarsa sendiri supaya tidak bocor. */
let expectPops = 0;
let expectTimer = 0;
function expectPop(): void {
  expectPops += 1;
  window.clearTimeout(expectTimer);
  expectTimer = window.setTimeout(() => {
    expectPops = 0;
  }, 600);
}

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
  if (expectPops > 0) {
    // Popstate dari navigasi aplikasi sendiri, bukan tombol back.
    expectPops -= 1;
    if (routeOf() === current) return;
  }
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
  // Tautan pagar biasa tidak melewati go(), jadi dialihkan ke go() supaya popstate navigasinya bisa dibedakan dari tombol back.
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
  if (path !== current) expectPop();
  current = path;
  if (replace) window.location.replace(`#/${path}`);
  else window.location.hash = `/${path}`;
  if (ready) arm();
}
