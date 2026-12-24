import * as React from "react";
import * as ReactDOM from "react-dom";
import * as client from "react-dom/client";
import * as jsx from "react/jsx-runtime";
import * as query from "@tanstack/react-query";
import * as router from "react-router";
import * as zustand from "zustand";
import * as middleware from "zustand/middleware";

/** Isi pustaka `react` di pratinjau. Dibundel terpisah oleh `react-kit.config.ts`, lalu dijalankan di dalam iframe. */
const MODULES: Record<string, unknown> = {
  react: React, "react-dom": ReactDOM, "react-dom/client": client, "react/jsx-runtime": jsx,
  "react-router": router, "@tanstack/react-query": query, zustand, "zustand/middleware": middleware,
};
const wait = (ms = 0) => new Promise((done) => setTimeout(done, ms));
/** Pemilih CSS, atau tulisan tombol jika diawali `=`. */
const find = (what: string): HTMLElement => {
  const found = what.startsWith("=") ? [...document.querySelectorAll<HTMLElement>("button, a, label")].find((el) => el.textContent?.trim() === what.slice(1)) : document.querySelector<HTMLElement>(what);
  if (!found) throw new Error(`${what} tidak ditemukan`);
  return found;
};

/** Chromium menolak `focus()` di iframe terpisah yang belum disentuh, jadi `document.activeElement` tidak bisa dipakai memeriksa. */
let focused: HTMLElement | null = null;
const nativeFocus = HTMLElement.prototype.focus;
HTMLElement.prototype.focus = function (options) { focused = this; nativeFocus.call(this, options); };

Object.assign(self, {
  require: (name: string) => {
    if (name.endsWith(".css")) return {};
    if (!MODULES[name]) throw new Error(`"${name}" tidak tersedia di pratinjau ini`);
    return MODULES[name];
  },
  /** `export default` ditampilkan otomatis di `#root`, seperti isi `main.jsx`. */
  __mount: (App: unknown) => {
    const box = document.getElementById("root");
    if (App && box) ReactDOM.flushSync(() => client.createRoot(box).render(React.createElement(App as React.FC)));
  },
  // Dipakai oleh pemeriksaan latihan.
  tunggu: wait,
  klik: async (what: string, times = 1) => { for (let i = 0; i < times; i++) { find(what).click(); await wait(20); } },
  isi: async (what: string, value: string) => {
    const el = find(what) as HTMLInputElement;
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value")?.set?.call(el, value);
    el.dispatchEvent(new Event(el.localName === "select" ? "change" : "input", { bubbles: true }));
    await wait(20);
  },
  kirim: async (what = "form") => { (find(what) as HTMLFormElement).requestSubmit(); await wait(40); },
  teks: (what: string) => document.querySelector(what)?.textContent ?? null,
  jumlah: (what: string) => document.querySelectorAll(what).length,
  fokus: () => (focused?.isConnected ? focused.tagName : "BODY"),
  daftar: (what: string) => [...document.querySelectorAll(what)].map((el) => el.textContent),
});
