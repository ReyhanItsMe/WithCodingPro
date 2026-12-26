import { Info, RotateCcw, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { t } from "../lib/i18n";
import { FRAME_SANDBOX, previewClick, previewDoc } from "../lib/preview";
import { usePage, usesReact, usesTailwind } from "../lib/libs";
import { mountFrame } from "../lib/runner";
import { playSfx } from "../lib/sfx";
import type { Lib } from "../lib/types";

/**
 * `allow-same-origin` hanya supaya aplikasi bisa menangkap klik di dalam pratinjau. WebKit (Linux, iOS) baru
 * menjalankan penangkap klik itu jika `allow-scripts` ada; skrip pengguna tetap mati lewat CSP di `previewDoc`.
 */
const webkit = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg/.test(navigator.userAgent);
const SANDBOX = webkit ? "allow-same-origin allow-scripts" : "allow-same-origin";

const Waiting = () => <div aria-busy className="h-24 rounded-lg border border-raised bg-surface" />;

export const Broken = ({ text }: { text: string }) => <p role="alert" className="rounded-lg bg-danger/14 p-3 font-mono text-[13.5px] break-words text-danger">{text}</p>;

/** Menunda isi yang berat, seperti contoh Bootstrap, sampai hampir terlihat. Beberapa sekaligus membuat ponsel tersendat. */
export function Near({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near || !box.current) return;
    const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setNear(true); }, { root: box.current.closest(".overflow-y-auto"), rootMargin: "500px 0px" });
    watch.observe(box.current);
    return () => watch.disconnect();
  }, [near]);
  return near ? children : <div ref={box}><Waiting /></div>;
}

/** Contoh di materi. Layar yang lebih lebar dari kolom baca diperkecil supaya tetap terlihat utuh. */
export function Demo({ code, css, widths, lib }: { code: string; css?: string; widths?: number[]; lib?: Lib }) {
  const files = usePage(lib, { html: code, css });
  const [width, setWidth] = useState(widths?.[0]);
  const [run, setRun] = useState(0);
  const moves = /animation|@starting-style/.test(css ?? "") || (usesTailwind(lib) && /\banimate-/.test(code));
  return (
    <div className="min-w-0 space-y-2">
      <div className="flex min-h-10 flex-wrap items-center gap-2">
        <p className="mr-auto text-[13px] font-semibold text-muted">{t("lesson.result")}</p>
        {widths?.map((w) => (
          <button key={w} aria-pressed={w === width} onClick={() => { playSfx("click"); setWidth(w); }} className={`tabular min-h-10 rounded-lg border px-3 text-[13px] ${w === width ? "border-ink text-ink" : "border-line text-muted"}`}>{w}px</button>
        ))}
        {moves && <button onClick={() => { playSfx("click"); setRun((n) => n + 1); }} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line px-3 text-[13px] text-soft"><RotateCcw size={14} />{t("lesson.replay")}</button>}
      </div>
      {!files ? <Waiting /> : files.error ? <Broken text={files.error} /> : lib ? <Near><Preview key={run} doc={previewDoc(code, files.css)} fit width={width} /></Near> : <Preview key={run} doc={previewDoc(code, css)} fit width={width} />}
    </div>
  );
}

export function Preview({ doc, fit = false, width }: { doc: string; fit?: boolean; width?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [room, setRoom] = useState(0);
  const scale = width && room ? Math.min(1, room / width) : 1;
  /** Tinggi mengikuti isi, supaya contoh di materi tidak perlu digulir di dalam kotak. */
  const [height, setHeight] = useState<number>();
  const [notice, setNotice] = useState<{ text: string; n: number } | null>(null);
  const count = useRef(0);
  const attach = useCallback((target: HTMLIFrameElement) => {
    const inner = target.contentDocument;
    if (!inner) return;
    if (fit) {
      const measure = () => setHeight(Math.min(860, Math.max(inner.querySelector("[popover]") ? 180 : 56, Math.ceil(inner.documentElement.getBoundingClientRect().height))));
      measure();
      if (width) requestAnimationFrame(measure);
      inner.addEventListener("toggle", measure, true);
    }
    const handle = (event: Event) => {
      const text = previewClick(event);
      if (!text) { setNotice(null); return; }
      playSfx("error");
      setNotice({ text, n: ++count.current });
    };
    inner.addEventListener("click", handle, true);
    inner.addEventListener("submit", (event) => { event.preventDefault(); setNotice({ text: t("preview.form"), n: ++count.current }); });
  }, [fit, width]);
  useEffect(() => {
    if (!width || !box.current) return;
    const watch = new ResizeObserver(([entry]) => setRoom(entry.contentRect.width));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, [width]);
  useEffect(() => {
    // Lebar berubah, jadi susunan dan tinggi isinya ikut berubah.
    const inner = frame.current?.contentDocument?.documentElement;
    if (width && inner?.clientWidth) setHeight(Math.min(860, Math.max(56, Math.ceil(inner.getBoundingClientRect().height))));
  }, [width]);
  return (
    <div ref={box} style={width && height ? { height: height * scale + 2 } : undefined} className="relative overflow-hidden rounded-lg border border-raised bg-ink">
      <iframe sandbox={SANDBOX} title={t("practice.preview")} srcDoc={doc} onLoad={(e) => { setNotice(null); attach(e.currentTarget); }} ref={frame} style={{ height, ...(width ? { width, transform: `scale(${scale})`, transformOrigin: "0 0", marginInline: scale === 1 ? "auto" : undefined } : {}) }} className={`block h-64 ${width ? "max-w-none" : "w-full"}`} />
      {notice && (
        <div key={notice.n} role="status" className="anim-rise absolute inset-x-2 bottom-2 flex items-start gap-3 rounded-xl border border-line bg-surface py-2 pr-1 pl-3.5 text-ink shadow-lg">
          <Info size={18} className="mt-3 flex-none text-info" />
          <p className="min-w-0 flex-1 self-center py-1 text-[14px] leading-snug break-words">{notice.text}</p>
          <button className="icon-btn" aria-label={t("common.close")} onClick={() => { playSfx("click"); setNotice(null); }}><X size={18} /></button>
        </div>
      )}
    </div>
  );
}

/** Memberi tahu kelas yang salah ketik, karena Tailwind sendiri diam saja. */
export function UnknownClasses({ html, css }: { html: string; css?: string }) {
  const [names, setNames] = useState<string[]>([]);
  useEffect(() => {
    let gone = false;
    const wait = setTimeout(() => void import("../lib/tailwind").then((x) => x.unknownClasses(html, css)).then((x) => { if (!gone) setNames(x); }, () => { if (!gone) setNames([]); }), 400);
    return () => { gone = true; clearTimeout(wait); };
  }, [html, css]);
  return names.length > 0 && <p role="status" className="rounded-lg bg-warn/8 p-3 text-[14px] break-words">{t("preview.unknown_class", { names: names.join(", ") })}</p>;
}

/** Halaman yang benar-benar menjalankan JavaScript, lengkap dengan konsolnya. */
export function LiveFrame({ js, html, css, guard = false, lib }: { js: string; html: string; css?: string; guard?: boolean; lib?: Lib }) {
  const files = usePage(lib, { html, css, js });
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(80);
  const [logs, setLogs] = useState<string[]>([]);
  const [error, setError] = useState<string>();
  const started = useRef(false);
  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    if (!files) return;
    if (files.error) { setError(files.error); return; }
    const start = (code: string) => {
      if (gone || !frame.current) return;
      stop = mountFrame(frame.current, { html, css: files.css, lib: files.js }, code, [], (m) => {
        if (m.log !== undefined) setLogs((old) => [...old, m.log as string].slice(-50));
        if (m.error) setError(m.error);
        if (m.height) setHeight(Math.min(520, Math.max(56, m.height + 2)));
      });
    };
    const begin = () => {
      setLogs([]);
      setError(undefined);
      void (async () => {
        let code = js;
        try {
          if (usesReact(lib)) code = (await import("../lib/react-code")).compileReact(js);
          if (guard) code = (await import("../lib/guard")).guardLoops(code);
          start(code);
        } catch (e) { if (!gone) setError(String(e)); }
      })();
    };
    // Saat kodenya sedang diketik, tunggu sebentar supaya halaman tidak dimuat ulang di setiap huruf.
    const wait = setTimeout(begin, started.current ? 400 : 0);
    started.current = true;
    return () => { gone = true; clearTimeout(wait); stop?.(); };
  }, [js, html, guard, files, lib]);
  return (
    <div className="min-w-0 space-y-2">
      <iframe ref={frame} sandbox={FRAME_SANDBOX} title={t("practice.preview")} style={{ height }} className="block w-full rounded-lg border border-raised bg-ink" />
      {logs.length > 0 && <Console text={logs.join("\n")} />}
      {error && <Broken text={error} />}
      {lib === "tailwind" && <UnknownClasses html={html} css={css} />}
    </div>
  );
}

export const Console = ({ text, title = t("lesson.console") }: { text: string; title?: string }) => (
  <div className="min-w-0">
    <p className="mb-1.5 text-[13px] font-semibold text-muted">{title}</p>
    <pre className="rounded-lg border border-raised bg-editor p-3 font-mono text-[13.5px] leading-relaxed break-words whitespace-pre-wrap">{text}</pre>
  </div>
);
