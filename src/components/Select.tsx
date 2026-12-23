import { Check, ChevronDown, X } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { locale, t } from "../lib/i18n";
import { motionOn } from "../lib/motion";
import { playSfx } from "../lib/sfx";

/** Panel dari bawah layar di HP, di tengah pada layar lebar. */
export function Sheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      dialog.classList.remove("is-closing");
      if (!dialog.open) dialog.showModal();
      return;
    }
    if (!dialog.open) return;
    if (!motionOn()) return dialog.close();
    dialog.classList.add("is-closing");
    const timer = setTimeout(() => dialog.close(), 180);
    return () => clearTimeout(timer);
  }, [open]);
  return (
    <dialog ref={ref} className="sheet" aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="flex max-h-[75vh] flex-col">
        <div className="flex flex-none items-center gap-3 border-b border-raised py-1.5 pr-1.5 pl-5">
          <h2 className="min-w-0 flex-1 truncate font-sans text-[16px] font-semibold tracking-normal">{title}</h2>
          <button type="button" className="icon-btn" aria-label={t("common.close")} onClick={() => { playSfx("click"); onClose(); }}><X size={20} /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export interface Option {
  value: string;
  label: string;
}
interface SelectProps {
  label: string;
  value: string;
  options: Option[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  onChange: (value: string) => void;
}

/** Pengganti menu pilihan bawaan sistem. */
export function Select({ label, value, options, placeholder = "", disabled, className = "", onChange }: SelectProps) {
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const current = options.find((x) => x.value === value && !(placeholder && x.value === ""));
  useEffect(() => {
    if (!open) return;
    const target = list.current?.querySelector<HTMLElement>('[aria-selected="true"]') ?? list.current?.querySelector<HTMLElement>("button");
    target?.scrollIntoView({ block: "center" });
    target?.focus({ preventScroll: true });
  }, [open]);
  const move = (event: KeyboardEvent) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const next = event.key === "ArrowDown" ? document.activeElement?.nextElementSibling : document.activeElement?.previousElementSibling;
    if (next instanceof HTMLElement) next.focus();
  };
  return (
    <>
      <button type="button" className={`field select ${className}`} aria-haspopup="listbox" aria-expanded={open} aria-label={`${label}: ${current?.label ?? placeholder}`} disabled={disabled}
        onClick={() => { playSfx("click"); setOpen(true); }}>
        <span className={`min-w-0 flex-1 truncate ${current ? "" : "text-muted"}`}>{current?.label ?? placeholder}</span>
        <ChevronDown size={18} className="select-arrow flex-none text-muted" />
      </button>
      <Sheet open={open} title={label} onClose={() => setOpen(false)}>
        <div ref={list} role="listbox" aria-label={label} onKeyDown={move} className="min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain p-2">
          {open && options.map((x) => {
            const on = x.value === value;
            return (
              <button type="button" key={x.value} role="option" aria-selected={on} className={`option ${on ? "bg-raised font-semibold" : ""}`}
                onClick={() => { playSfx("toggle"); onChange(x.value); setOpen(false); }}>
                <span className="min-w-0 flex-1 break-words">{x.label}</span>
                {on && <Check size={18} strokeWidth={2.6} className="anim-pop flex-none text-ok" />}
              </button>
            );
          })}
        </div>
      </Sheet>
    </>
  );
}

const MONTHS = Array.from({ length: 12 }, (_, i) => new Date(2024, i, 1).toLocaleDateString(locale, { month: "long" }));

/** Tanggal lahir: tiga pilihan, hasilnya YYYY-MM-DD atau kosong jika belum lengkap. */
export function DateField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [parts, setParts] = useState(() => { const [y = "", m = "", d = ""] = value.split("-"); return { y, m, d }; });
  const year = new Date().getFullYear();
  const change = (patch: Partial<typeof parts>) => {
    const next = { ...parts, ...patch };
    const last = new Date(Number(next.y || 2024), Number(next.m || 1), 0).getDate();
    if (next.m && Number(next.d) > last) next.d = String(last);
    setParts(next);
    onChange(next.y && next.m && next.d ? `${next.y}-${next.m}-${next.d}` : "");
  };
  const pad = (n: number) => String(n).padStart(2, "0");
  const none = { value: "", label: t("profile.date_none") };
  const filled = [parts.y, parts.m, parts.d].filter(Boolean).length;
  return (
    <div>
      <div className="grid date-parts grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)_minmax(0,1.25fr)] gap-2">
        <Select label={t("profile.day")} placeholder={t("profile.day")} value={parts.d} onChange={(d) => change({ d })} options={[...(parts.d ? [none] : []), ...Array.from({ length: 31 }, (_, i) => ({ value: pad(i + 1), label: String(i + 1) }))]} />
        <Select label={t("profile.month")} placeholder={t("profile.month")} value={parts.m} onChange={(m) => change({ m })} options={[...(parts.m ? [none] : []), ...MONTHS.map((label, i) => ({ value: pad(i + 1), label }))]} />
        <Select label={t("profile.year")} placeholder={t("profile.year")} value={parts.y} onChange={(y) => change({ y })} options={[...(parts.y ? [none] : []), ...Array.from({ length: 100 }, (_, i) => ({ value: String(year - i), label: String(year - i) }))]} />
      </div>
      {filled > 0 && filled < 3 && <p className="mt-1.5 text-[13px] text-warn">{t("profile.date_partial")}</p>}
    </div>
  );
}
