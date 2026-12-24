import { ArrowLeft, Check, Copy } from "lucide-react";
import { highlightCode } from "@lezer/highlight";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { highlighter, LANG_LABEL, parserFor } from "../lib/highlight";
import { isTokenLang, tokenize } from "../lib/tokens";
import { t } from "../lib/i18n";
import { motionOn } from "../lib/motion";
import { go } from "../lib/router";
import { playSfx } from "../lib/sfx";
import type { Lang, Mode } from "../lib/types";

const MODE_STYLE: Record<Mode, string> = {
  fix_bug: "bg-danger/15 text-danger", delete_code: "bg-danger/15 text-danger", replace_code: "bg-warn/15 text-warn",
  fill_blank: "bg-info/15 text-info", scratch: "bg-raised text-soft",
};
export const ModeTag = ({ mode }: { mode: Mode }) => <span className={`tag ${MODE_STYLE[mode]}`}>{t(`mode.${mode}`)}</span>;

/** Teks dengan `kode` di dalam backtick, **tebal** di antara dua bintang, dan *miring* di antara satu bintang. */
export const Rich = ({ text }: { text: string }) => (
  <>{text.split(/(`[^`]+`|\*\*[^*`]+\*\*|(?<![\w*])\*[A-Za-z](?:[^*`]*[^*`\s])?\*(?![\w*]))/).map((part, i) => (part.startsWith("`") && part.length > 1 ? <code key={i} className="inline-code">{part.slice(1, -1)}</code> : part.startsWith("**") && part.length > 4 ? <strong key={i} className="font-semibold text-ink">{part.slice(2, -2)}</strong> : /^\*[A-Za-z].*\*$/s.test(part) ? <em key={i}>{part.slice(1, -1)}</em> : part))}</>
);

export function CodeText({ code, lang }: { code: string; lang: Lang }) {
  const parts = useMemo(() => {
    if (lang === "text") return code;
    if (isTokenLang(lang)) return tokenize(code, lang).map((x) => (x.cls ? <span key={x.from} className={x.cls}>{x.text}</span> : x.text));
    const out: ReactNode[] = [];
    highlightCode(code, parserFor(lang).parse(code), highlighter,
      (text, cls) => out.push(cls ? <span key={out.length} className={cls}>{text}</span> : text),
      () => out.push("\n"));
    return out;
  }, [code, lang]);
  return <>{parts}</>;
}

export function CodeBlock({ code, lang, onTry }: { code: string; lang: Lang; onTry?: () => void }) {
  const [copied, setCopied] = useState(false);
  const [label, color] = LANG_LABEL[lang];
  const copy = () => {
    playSfx("click");
    void navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }, () => undefined);
  };
  return (
    <figure className="code-card">
      <figcaption className="flex min-w-0 items-center gap-2 border-b border-raised bg-surface pl-4 text-[13px] text-soft">
        <span className="size-2 flex-none rounded-full" style={{ background: color }} />
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {onTry && <button className="min-h-11 flex-none px-3 font-semibold" onClick={() => { playSfx("click"); onTry(); }}>{t("common.try")}</button>}
        <button className="icon-btn" onClick={copy} aria-label={copied ? t("common.copied") : t("common.copy")}>
          {copied ? <Check size={17} className="anim-pop text-ok" /> : <Copy size={17} />}
        </button>
      </figcaption>
      <pre className="code-scroll p-4 font-mono text-[14px] leading-[1.65]"><code><CodeText code={code} lang={lang} /></code></pre>
    </figure>
  );
}

export function TopBar({ title, back, replace = false, children }: { title: string; back: string; replace?: boolean; children?: ReactNode }) {
  return (
    <header className="flex min-h-14 flex-none items-center gap-1 border-b border-raised bg-canvas px-1">
      <button className="icon-btn" aria-label={t("common.back")} onClick={() => { playSfx("nav"); go(back, replace); }}><ArrowLeft size={21} /></button>
      <h1 className="min-w-0 flex-1 truncate font-sans text-[16px] font-semibold tracking-normal">{title}</h1>
      {children}
    </header>
  );
}

export const Page = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="anim-page mx-auto w-full max-w-3xl min-w-0 px-5 pt-7 pb-10 md:px-8">
    <h1 className="mb-5 text-[26px] leading-tight font-bold">{title}</h1>
    {children}
  </div>
);

export function Bar({ value, max, label, color = "bg-ok" }: { value: number; max: number; label: string; color?: string }) {
  const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.round(percent)} aria-valuemin={0} aria-valuemax={100} className="h-1.5 overflow-hidden rounded-full bg-raised">
      <div className={`bar-fill h-full rounded-full ${color}`} style={{ width: `${percent}%` }} />
    </div>
  );
}

export function Choice({ on, onClick, title, body, children }: { on: boolean; onClick: () => void; title: string; body?: string; children?: ReactNode }) {
  return (
    <button aria-pressed={on} onClick={() => { playSfx("toggle"); onClick(); }} className={`card flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left ${on ? "border-ink!" : ""}`}>
      {children}
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        {body && <span className="block text-[13px] leading-snug text-muted">{body}</span>}
      </span>
      <span className={`grid size-6 flex-none place-items-center rounded-full border ${on ? "anim-pop border-ink bg-ink text-canvas" : "border-line"}`}>{on && <Check size={15} strokeWidth={3} />}</span>
    </button>
  );
}

export const Spinner = () => <span aria-hidden className="spinner" />;

/** Kerangka saat bagian aplikasi masih dimuat. */
export const Loading = () => (
  <div role="status" aria-label={t("common.loading")} className="loading mx-auto w-full max-w-3xl space-y-4 px-5 pt-7 md:px-8">
    <span className="skeleton block h-8 w-2/5" /><span className="skeleton block h-36" /><span className="skeleton block h-5 w-4/5" /><span className="skeleton block h-5 w-3/5" />
  </div>
);

interface SliderProps {
  label: string;
  value: number;
  max: number;
  text: string;
  onChange: (value: number) => void;
  onDone?: () => void;
  step?: number;
  showLabel?: boolean;
  disabled?: boolean;
}
export function Slider({ label, value, max, text, onChange, onDone, step = 1, showLabel = false, disabled = false }: SliderProps) {
  return (
    <label className="block">
      {showLabel && <span className="flex justify-between gap-3"><span className="font-medium">{label}</span><span className="tabular text-soft">{text}</span></span>}
      <input type="range" className="slider" aria-label={label} aria-valuetext={text} min={0} max={max} step={step} value={Math.min(value, max)} disabled={disabled}
        style={{ "--fill": `${max > 0 ? Math.min(100, (value / max) * 100) : 0}%` } as CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))} onPointerUp={onDone} onKeyUp={onDone} />
    </label>
  );
}

/** Angka yang bergerak ke nilai barunya. */
export function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const still = !motionOn();
    const start = performance.now();
    const base = from.current;
    let frame = 0;
    const tick = (now: number) => {
      const p = still ? 1 : Math.min(1, Math.max(0, now - start) / 600);
      from.current = Math.round(base + (value - base) * (1 - (1 - p) ** 3));
      setShown(from.current);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <>{shown}</>;
}
