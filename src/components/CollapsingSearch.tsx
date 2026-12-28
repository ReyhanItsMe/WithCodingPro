import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { t } from "../lib/i18n";
import { playSfx } from "../lib/sfx";

/**
 * Kolom pencarian yang mengecil menjadi ikon di kanan atas saat halaman digulir.
 * `full` di posisi teratas, `icon` setelah digulir, `open` setelah ikonnya diketuk.
 */
export function CollapsingSearch({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  /** Posisi sebelum mencari, dipulihkan saat pencarian ditutup. */
  const place = useRef<number | null>(null);
  /** Draf lokal: kolom mengetik langsung, pencarian ke toko materi menunggu jeda (~140 ms). */
  const [draft, setDraft] = useState(value);
  const delay = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sent = useRef(value);
  useEffect(() => {
    if (value !== sent.current) { sent.current = value; setDraft(value); }
  }, [value]);
  useEffect(() => () => { if (delay.current) clearTimeout(delay.current); }, []);
  const send = (text: string) => { sent.current = text; onChange(text); };
  const [top, setTop] = useState(true);
  const [open, setOpen] = useState(false);
  const page = () => box.current?.closest("main") ?? null;
  useEffect(() => {
    const main = page();
    if (!main) return;
    const look = () => {
      // Dua batas berbeda supaya tidak berkedip saat berhenti tepat di tepinya.
      setTop((was) => main.scrollTop <= (was ? 24 : 4));
      if (main.scrollTop <= 4) setOpen(false);
    };
    look();
    main.addEventListener("scroll", look, { passive: true });
    return () => main.removeEventListener("scroll", look);
  }, []);
  const mode = top ? "full" : open ? "open" : "icon";

  const expand = () => {
    playSfx("click");
    // Fokus harus terjadi di dalam ketukan yang sama supaya keyboard HP muncul.
    flushSync(() => setOpen(true));
    input.current?.focus({ preventScroll: true });
  };
  const type = (text: string) => {
    setDraft(text);
    if (delay.current) clearTimeout(delay.current);
    delay.current = setTimeout(() => send(text), 140);
    if (mode !== "open") return;
    place.current ??= page()?.scrollTop ?? null;
    page()?.scrollTo(0, 0);
  };
  const close = () => {
    playSfx("click");
    if (delay.current) clearTimeout(delay.current);
    flushSync(() => { setDraft(""); send(""); setOpen(false); });
    if (place.current !== null) { input.current?.blur(); page()?.scrollTo(0, place.current); }
    else if (mode === "open") input.current?.blur();
    else input.current?.focus({ preventScroll: true });
    place.current = null;
  };

  return (
    <div ref={box} className="pointer-events-none sticky top-3 z-10 flex justify-end">
      <div className="search-box" data-mode={mode} role="search">
        <Search size={18} aria-hidden className="search-glass" />
        <input ref={input} type="search" enterKeyHint="search" aria-label={t("tracks.search")} placeholder={t("tracks.search")} tabIndex={mode === "icon" ? -1 : 0} aria-hidden={mode === "icon"}
          value={draft} onChange={(e) => type(e.target.value)} onBlur={() => setOpen(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter") { if (delay.current) clearTimeout(delay.current); send(draft); e.currentTarget.blur(); }
            if (e.key === "Escape" && (draft || mode === "open")) { e.preventDefault(); close(); }
          }} />
        {mode === "icon"
          ? <button className="absolute inset-0" aria-label={t(draft ? "tracks.search_active" : "tracks.search_open")} onClick={expand}>{draft && <span className="absolute top-2.5 right-2.5 size-2 rounded-full bg-info" />}</button>
          : (draft || mode === "open") && <button className="icon-btn absolute top-px right-px" aria-label={t(draft ? "tracks.search_clear" : "tracks.search_close")} onPointerDown={(e) => e.preventDefault()} onClick={close}><X size={18} /></button>}
      </div>
    </div>
  );
}
