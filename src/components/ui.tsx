import { ArrowLeft, Check, Copy } from "lucide-react";
import { highlightCode } from "@lezer/highlight";
import { useMemo, useState, type ReactNode } from "react";
import { highlighter, LANG_LABEL, parserFor } from "../lib/highlight";
import { t } from "../lib/i18n";
import { go } from "../lib/router";
import type { Lang, Mode } from "../lib/types";

const MODE_STYLE: Record<Mode, string> = {
  fix_bug: "bg-danger/15 text-danger", delete_code: "bg-danger/15 text-danger", replace_code: "bg-warn/15 text-warn",
  fill_blank: "bg-info/15 text-info", scratch: "bg-raised text-soft",
};
export const ModeTag = ({ mode }: { mode: Mode }) => <span className={`tag ${MODE_STYLE[mode]}`}>{t(`mode.${mode}`)}</span>;

/** Teks dengan `kode` di dalam backtick. */
export const Rich = ({ text }: { text: string }) => (
  <>{text.split(/(`[^`]+`)/).map((part, i) => (part.startsWith("`") && part.length > 1 ? <code key={i} className="inline-code">{part.slice(1, -1)}</code> : part))}</>
);

export function CodeText({ code, lang }: { code: string; lang: Lang }) {
  const parts = useMemo(() => {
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
  const copy = () =>
    void navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }, () => undefined);
  return (
    <figure className="overflow-hidden rounded-xl border border-raised bg-editor">
      <figcaption className="flex items-center gap-2 border-b border-raised bg-surface pl-4 text-[13px] text-soft">
        <span className="size-2 rounded-full" style={{ background: color }} />
        <span className="flex-1">{label}</span>
        {onTry && <button className="min-h-11 px-3 font-semibold" onClick={onTry}>{t("common.try")}</button>}
        <button className="icon-btn" onClick={copy} aria-label={copied ? t("common.copied") : t("common.copy")}>
          {copied ? <Check size={17} className="text-ok" /> : <Copy size={17} />}
        </button>
      </figcaption>
      <pre className="overflow-x-auto p-4 font-mono text-[14px] leading-[1.65]"><code><CodeText code={code} lang={lang} /></code></pre>
    </figure>
  );
}

export function TopBar({ title, back, children }: { title: string; back: string; children?: ReactNode }) {
  return (
    <header className="flex min-h-14 flex-none items-center gap-1 border-b border-raised px-1">
      <button className="icon-btn" aria-label={t("common.back")} onClick={() => go(back)}><ArrowLeft size={21} /></button>
      <h1 className="min-w-0 flex-1 truncate font-sans text-[16px] font-semibold tracking-normal">{title}</h1>
      {children}
    </header>
  );
}

export const Page = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="mx-auto w-full max-w-3xl px-5 pt-7 pb-10 md:px-8">
    <h1 className="mb-5 text-[26px] leading-tight font-bold">{title}</h1>
    {children}
  </div>
);

export function Bar({ value, max, label }: { value: number; max: number; label: string }) {
  const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.round(percent)} aria-valuemin={0} aria-valuemax={100} className="h-1.5 overflow-hidden rounded-full bg-raised">
      <div className="h-full rounded-full bg-ok" style={{ width: `${percent}%` }} />
    </div>
  );
}

export function Choice({ on, onClick, title, body, children }: { on: boolean; onClick: () => void; title: string; body?: string; children?: ReactNode }) {
  return (
    <button aria-pressed={on} onClick={onClick} className={`card flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left ${on ? "border-ink!" : ""}`}>
      {children}
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        {body && <span className="block text-[13px] leading-snug text-muted">{body}</span>}
      </span>
      <span className={`grid size-6 flex-none place-items-center rounded-full border ${on ? "border-ink bg-ink text-canvas" : "border-line"}`}>{on && <Check size={15} strokeWidth={3} />}</span>
    </button>
  );
}
