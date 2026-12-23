/** False jika animasi dimatikan di Pengaturan atau oleh sistem. */
export const motionOn = (): boolean =>
  document.documentElement.dataset.animations !== "off" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
