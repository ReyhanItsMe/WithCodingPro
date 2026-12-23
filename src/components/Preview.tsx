import { Info, X } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { t } from "../lib/i18n";
import { previewClick } from "../lib/preview";
import { playSfx } from "../lib/sfx";

/**
 * `allow-same-origin` hanya supaya aplikasi bisa menangkap klik di dalam pratinjau. WebKit (Linux, iOS) baru
 * menjalankan penangkap klik itu jika `allow-scripts` ada; skrip pengguna tetap mati lewat CSP di `previewDoc`.
 */
const webkit = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg/.test(navigator.userAgent);
const SANDBOX = webkit ? "allow-same-origin allow-scripts" : "allow-same-origin";

export function Preview({ doc, fit = false }: { doc: string; fit?: boolean }) {
  /** Tinggi mengikuti isi, supaya contoh di materi tidak perlu digulir di dalam kotak. */
  const [height, setHeight] = useState<number>();
  const [notice, setNotice] = useState<{ text: string; n: number } | null>(null);
  const count = useRef(0);
  const attach = useCallback((frame: HTMLIFrameElement) => {
    const inner = frame.contentDocument;
    if (!inner) return;
    if (fit) {
      const measure = () => setHeight(Math.min(860, Math.max(inner.querySelector("[popover]") ? 180 : 56, Math.ceil(inner.documentElement.getBoundingClientRect().height))));
      measure();
      inner.addEventListener("toggle", measure, true);
    }
    const handle = (event: Event) => {
      const text = previewClick(event);
      if (!text) { setNotice(null); return; }
      playSfx("error");
      setNotice({ text, n: ++count.current });
    };
    inner.addEventListener("click", handle);
    inner.addEventListener("submit", (event) => { event.preventDefault(); setNotice({ text: t("preview.form"), n: ++count.current }); });
  }, [fit]);
  return (
    <div className="relative overflow-hidden rounded-lg border border-raised bg-ink">
      <iframe sandbox={SANDBOX} title={t("practice.preview")} srcDoc={doc} onLoad={(e) => { setNotice(null); attach(e.currentTarget); }} style={height ? { height } : undefined} className="block h-64 w-full" />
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
