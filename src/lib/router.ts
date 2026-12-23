import { useSyncExternalStore } from "react";

// Hash routing membuat tombol Back Android mengikuti riwayat WebView.
const subscribe = (callback: () => void) => {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
};
export function useRoute(): string[] {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  return hash.replace(/^#\/?/, "").split("/").filter(Boolean);
}
export function go(path: string, replace = false): void {
  if (replace) window.location.replace(`#/${path}`);
  else window.location.hash = `/${path}`;
}
