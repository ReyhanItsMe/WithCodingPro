import { t } from "./i18n";

/** Elemen yang bisa memuat halaman lain, termasuk aplikasi ini sendiri, di dalam pratinjau. */
const REMOVED = "script, base, link, meta[http-equiv], source, template, animate, set";
const EMBEDS = "iframe, frame, object, embed, portal, video, audio";
/** Tujuan asli disimpan di sini, sedangkan `href` diganti supaya klik tidak pernah berpindah halaman. */
const LINK = "data-wcp-href";

const BASE_CSS = "@layer wcp{body{font-size:16px;line-height:1.6;font-family:system-ui,sans-serif;margin:16px;color:#0E0E10;background:#F2F2F5}img{max-width:100%;height:auto}}::-webkit-scrollbar{display:none}@media (prefers-reduced-motion:reduce){*,::before,::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}";

const escape = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function placeholder(alt: string): string {
  const label = alt.length > 34 ? `${alt.slice(0, 33)}…` : alt;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="280" height="150" viewBox="0 0 280 150"><rect width="280" height="150" rx="8" fill="#d9d9e0"/><path d="M116 78l16-18 12 13 8-8 14 13" fill="none" stroke="#63636e" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="154" cy="48" r="5" fill="#63636e"/><text x="140" y="112" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" fill="#3e3e45">${escape(label)}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** Dokumen untuk iframe pratinjau. Tidak bisa menjalankan skrip, berpindah halaman, atau memuat file luar. */
export function previewDoc(body: string, css = ""): string {
  const doc = new DOMParser().parseFromString(body, "text/html");
  doc.querySelectorAll(REMOVED).forEach((el) => el.remove());
  doc.querySelectorAll(EMBEDS).forEach((el) => {
    const box = doc.createElement("div");
    box.setAttribute("style", "padding:14px;border:1px dashed #63636e;border-radius:8px;color:#3e3e45;font:14px/1.5 system-ui,sans-serif");
    box.textContent = t("preview.embed");
    el.replaceWith(box);
  });
  doc.querySelectorAll("*").forEach((el) => {
    for (const { name } of Array.from(el.attributes)) {
      if (/^on/i.test(name) || ["srcdoc", "srcset", "autofocus", "ping", "target", "action", "formaction", "background", LINK].includes(name.toLowerCase())) el.removeAttribute(name);
    }
    if (el.matches("a, area")) {
      // href dibiarkan apa adanya supaya CSS seperti a[href$=".pdf"] tetap cocok persis seperti di browser; klik yang berpindah halaman dicegah Preview.tsx.
      const href = el.getAttribute("href") ?? el.getAttribute("xlink:href");
      el.removeAttribute("xlink:href");
      if (href !== null) el.setAttribute(LINK, href.trim());
    }
    if (el.matches("img, input[type=image]") && !/^data:image\//i.test(el.getAttribute("src") ?? "")) el.setAttribute("src", placeholder(el.getAttribute("alt") || t("preview.image")));
  });
  const base = doc.createElement("style");
  base.textContent = BASE_CSS;
  const own = doc.createElement("style");
  own.textContent = css.replace(/<\/style/gi, "");
  doc.head.prepend(base);
  base.after(own);
  return `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; form-action 'none'"><meta name="viewport" content="width=device-width">${doc.documentElement.outerHTML}`;
}

/** Penjelasan saat tautan di pratinjau ditekan. Null berarti tautan ditangani di halaman yang sama. */
export function linkNotice(href: string): string | null {
  if (href === "") return t("preview.link_empty");
  if (href.startsWith("#")) return null;
  if (/^(mailto|tel|sms):/i.test(href)) return t("preview.link_app");
  if (/^(https?:)?\/\//i.test(href)) {
    const host = href.replace(/^(https?:)?\/\//i, "").split(/[/?#]/)[0];
    return t("preview.link_external", { host });
  }
  if (/^[a-z][\w+.-]*:/i.test(href)) return t("preview.link_blocked");
  return t("preview.link_page", { href });
}

/** Menangani klik di dalam pratinjau. Mengembalikan pesan untuk ditampilkan, jika ada. */
export function previewClick(event: Event): string | null {
  const target = event.target as Element | null;
  const link = target?.closest?.("a[href], area[href]");
  if (link) {
    event.preventDefault();
    const href = link.getAttribute(LINK) ?? "";
    const notice = linkNotice(href);
    if (notice !== null) return notice;
    const id = href.slice(1);
    const spot = id ? link.ownerDocument.getElementById(id) : link.ownerDocument.body;
    spot?.scrollIntoView({ behavior: "smooth" });
    return spot ? null : t("preview.link_missing", { id });
  }
  const button = target?.closest?.("button, input");
  if (button?.closest("form") && (button.tagName === "BUTTON" ? (button.getAttribute("type") ?? "submit") === "submit" : /^(submit|image)$/i.test(button.getAttribute("type") ?? ""))) {
    event.preventDefault();
    return t("preview.form");
  }
  return null;
}

/** Tanpa `allow-same-origin`: kode di dalamnya tidak bisa menyentuh aplikasi atau datanya. */
export const FRAME_SANDBOX = "allow-scripts allow-forms";
/** Halaman untuk contoh dan latihan JavaScript. Skripnya hanya boleh dari aplikasi ini atau blob buatan `dom-runner.js`. */
export function frameDoc(html: string, css = ""): string {
  const runner = new URL("dom-runner.js", location.href.split("#")[0]).href;
  const csp = `default-src 'none'; script-src ${runner} blob:; style-src 'unsafe-inline'; img-src data: blob:; form-action 'none'`;
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width"><style>${BASE_CSS}</style><style>${css.replace(/<\/style/gi, "")}</style><script defer src="${runner}"></script></head><body>${html}</body></html>`;
}
