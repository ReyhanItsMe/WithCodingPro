import { Award, Lock } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { exerciseById, tracks } from "../../content";
import { Bar, ModeTag, Page } from "../components/ui";
import { t } from "../lib/i18n";
import { APP_VERSION, canSchedule, checkUpdate, deviceInfo, openLink, saveText, setReminder, type DeviceInfo } from "../lib/native";
import { BADGES, dayKey, levelOf, visibleStreak, type Rarity } from "../lib/progress";
import { parseBackup, serialize, useStore } from "../lib/store";
import type { Mode } from "../lib/types";

const RARITY: Record<Rarity, string> = { bronze: "#D6A16B", silver: "#C9C9D2", gold: "#FCD34D", legend: "#C4A7F7" };
const MODES: Mode[] = ["fill_blank", "replace_code", "delete_code", "fix_bug", "scratch"];

export function ProfileScreen() {
  const s = useStore();
  const level = levelOf(s.xp);
  const all = [...exerciseById.values()].map((e) => e.exercise);
  const facts: [string, number][] = [
    ["profile.xp", s.xp], ["profile.streak", visibleStreak(s.streak, dayKey())], ["profile.longest", s.streak.longest],
    ["profile.freeze", s.streak.freezes], ["profile.exercises", Object.keys(s.exercises).length], ["profile.minutes", Object.values(s.minutes).reduce((a, b) => a + b, 0)],
  ];
  return (
    <Page title={s.name || t("profile.title")}>
      <p className="mb-2 flex justify-between gap-3"><span className="font-semibold">{t(`levels.${level.index}`)}</span><span className="tabular text-muted">{t("profile.level", { n: level.index + 1 })}</span></p>
      <Bar value={s.xp - level.floor} max={(level.next ?? s.xp) - level.floor} label={t("profile.level", { n: level.index + 1 })} />
      <p className="tabular mt-2 text-[13px] text-muted">{level.next === null ? t("profile.max") : t("profile.next", { n: level.next - s.xp })}</p>
      <dl className="mt-7 grid grid-cols-3 gap-y-5 border-y border-raised py-5">
        {facts.map(([key, value]) => <div key={key} className="flex flex-col-reverse"><dt className="text-[13px] text-muted">{t(key)}</dt><dd className="tabular font-head text-[21px] font-semibold">{value}</dd></div>)}
      </dl>
      <h2 className="mt-8 mb-3 text-[18px] font-semibold">{t("profile.by_mode")}</h2>
      <ul className="space-y-3">
        {MODES.map((mode) => { const list = all.filter((x) => x.mode === mode); return <li key={mode} className="flex items-center justify-between"><ModeTag mode={mode} /><span className="tabular text-soft">{list.filter((x) => s.exercises[x.id]).length}/{list.length}</span></li>; })}
      </ul>
      <h2 className="mt-9 mb-1 text-[18px] font-semibold">{t("profile.badges")}</h2>
      <ul>
        {BADGES.map((b) => {
          const got = s.badges[b.id];
          return (
            <li key={b.id} className="flex items-center gap-4 border-b border-raised py-3.5 last:border-0">
              {got ? <Award size={26} style={{ color: RARITY[b.rarity] }} /> : <Lock size={22} className="mx-0.5 text-muted" aria-label={t("profile.locked")} />}
              <span className="flex-1"><span className={`block font-semibold ${got ? "" : "text-soft"}`}>{t(`badge.${b.id}.name`)}</span><span className="block text-[13px] text-muted">{t(`badge.${b.id}.how`)}</span></span>
              <span className="text-[13px]" style={{ color: RARITY[b.rarity] }}>{t(`rarity.${b.rarity}`)}</span>
            </li>
          );
        })}
      </ul>
    </Page>
  );
}

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mb-8"><h2 className="mb-1 text-[18px] font-semibold">{title}</h2><div className="divide-y divide-raised">{children}</div></section>
);
const Row = ({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) => (
  <div className="flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3"><div className="min-w-0 flex-1"><p className="font-medium">{label}</p>{hint && <p className="text-[13px] leading-snug text-muted">{hint}</p>}</div>{children}</div>
);
const Switch = ({ label, on, disabled, onChange }: { label: string; on: boolean; disabled?: boolean; onChange: (on: boolean) => void }) => (
  <button role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)} className="flex h-11 w-14 flex-none items-center disabled:opacity-40">
    <span className={`flex h-7 w-12 items-center rounded-full border p-0.5 ${on ? "justify-end border-ok bg-ok/30" : "justify-start border-line bg-raised"}`}><span className="size-5 rounded-full bg-ink" /></span>
  </button>
);

export function SettingsScreen() {
  const s = useStore();
  const picker = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [info, setInfo] = useState<DeviceInfo | null>(null);
  const [ask, setAsk] = useState<{ text: string; yes: string; run: () => void } | null>(null);
  const [note, setNote] = useState("");
  const [reminderNote, setReminderNote] = useState("");
  const [update, setUpdate] = useState<{ state: "idle" | "busy" | "latest" | "fail" } | { state: "new"; version: string; url: string }>({ state: "idle" });
  useEffect(() => { void deviceInfo().then(setInfo); }, []);
  const confirm = (text: string, yes: string, run: () => void) => { setAsk({ text, yes, run }); dialog.current?.showModal(); };

  const pickBackup = async (file?: File) => {
    if (!file) return;
    const raw = await file.text();
    if (!parseBackup(raw)) return setNote(t("settings.import_bad"));
    confirm(t("settings.import_confirm"), t("settings.yes_import"), () => setNote(t(s.restore(raw) ? "settings.import_ok" : "settings.import_bad")));
  };
  const remind = async (on: boolean) => {
    const ok = await setReminder(on);
    if (ok) s.set({ reminder: on });
    setReminderNote(ok ? "" : t("settings.reminder_denied"));
  };
  const look = async () => {
    setUpdate({ state: "busy" });
    try {
      const found = await checkUpdate();
      setUpdate(found ? { state: "new", ...found } : { state: "latest" });
    } catch {
      setUpdate({ state: "fail" });
    }
  };
  const toggleTrack = (id: string) => {
    const next = s.tracks.includes(id) ? s.tracks.filter((x) => x !== id) : [...s.tracks, id];
    if (next.length) s.set({ tracks: next });
  };
  return (
    <Page title={t("settings.title")}>
      <Group title={t("settings.learning")}>
        <div className="py-3"><p className="mb-2 font-medium">{t("settings.goal")}</p><div className="grid grid-cols-4 gap-2">{[5, 15, 30, 60].map((n) => <button key={n} className="chip px-1!" aria-pressed={s.goal === n} aria-label={t("common.minutes", { n })} onClick={() => s.set({ goal: n })}>{n}</button>)}</div></div>
        <div className="py-3"><p className="mb-2 font-medium">{t("settings.tracks")}</p><div className="flex flex-wrap gap-2">{tracks.filter((x) => x.ready).map((x) => <button key={x.id} className="chip" aria-pressed={s.tracks.includes(x.id)} onClick={() => toggleTrack(x.id)}>{x.name}</button>)}</div></div>
        <Row label={t("settings.reminder")} hint={canSchedule() ? reminderNote : t("settings.reminder_na")}><Switch label={t("settings.reminder")} on={s.reminder} disabled={!canSchedule()} onChange={(on) => void remind(on)} /></Row>
      </Group>
      <Group title={t("settings.editor")}>
        <Row label={t("settings.font")}>
          <div className="flex items-center gap-1"><button className="icon-btn bg-raised" aria-label="-" disabled={s.fontSize <= 12} onClick={() => s.set({ fontSize: s.fontSize - 1 })}>−</button><span className="tabular w-11 text-center">{s.fontSize}</span><button className="icon-btn bg-raised" aria-label="+" disabled={s.fontSize >= 20} onClick={() => s.set({ fontSize: s.fontSize + 1 })}>+</button></div>
        </Row>
        <Row label={t("settings.ligatures")} hint={t("settings.ligatures_hint")}><Switch label={t("settings.ligatures")} on={s.ligatures} onChange={(ligatures) => s.set({ ligatures })} /></Row>
      </Group>
      <Group title={t("settings.data")}>
        <div className="grid gap-2 py-3 sm:grid-cols-2">
          <button className="btn btn-side" onClick={() => void saveText(`withcodingpro-${dayKey()}.wcpbackup`, serialize(s)).then((ok) => setNote(ok ? t("settings.saved") : ""), () => setNote(t("project.save_failed")))}>{t("settings.export")}</button>
          <button className="btn btn-side" onClick={() => picker.current?.click()}>{t("settings.import")}</button>
          <input ref={picker} type="file" className="hidden" onChange={(e) => { void pickBackup(e.target.files?.[0]); e.target.value = ""; }} />
          <p className="text-[13px] text-muted sm:col-span-2">{t("settings.export_hint")}</p>
          <p aria-live="polite" className="text-[14px] text-soft empty:hidden sm:col-span-2">{note}</p>
        </div>
        <div className="py-3"><button className="btn btn-danger w-full sm:w-auto" onClick={() => confirm(t("settings.reset_confirm"), t("settings.yes_reset"), () => { void setReminder(false); s.reset(); })}>{t("settings.reset")}</button></div>
      </Group>
      <Group title={t("settings.about")}>
        <Row label={t("settings.version")}><span className="tabular text-soft">{APP_VERSION}</span></Row>
        {info && <Row label={t("settings.device")}><span className="tabular text-soft">{info.os}, {info.arch}, {info.bits}-bit</span></Row>}
        <div className="space-y-2 py-3">
          <button className="btn btn-side w-full sm:w-auto" disabled={update.state === "busy"} onClick={() => void look()}>{t(update.state === "busy" ? "settings.checking" : "settings.update")}</button>
          <div aria-live="polite" className="text-[14px] text-soft">
            {update.state === "latest" && t("settings.latest")}{update.state === "fail" && t("settings.update_fail")}
            {update.state === "new" && <><p>{t("settings.available", { version: update.version })}</p><button className="btn btn-main mt-2" onClick={() => openLink(update.url)}>{t("settings.download")}</button></>}
          </div>
        </div>
        <div className="py-3"><button className="btn btn-ghost px-0!" onClick={() => s.set({ onboarded: false })}>{t("settings.intro")}</button><p className="text-[13px] text-muted">{t("settings.privacy")}</p></div>
      </Group>
      <dialog ref={dialog} className="m-auto w-[min(92vw,400px)] rounded-2xl border border-raised bg-surface p-5 text-ink backdrop:bg-black/60">
        <p className="mb-5">{ask?.text}</p>
        <div className="flex gap-2"><button className="btn btn-side flex-1" onClick={() => dialog.current?.close()}>{t("settings.no")}</button><button className="btn btn-danger flex-1" onClick={() => { dialog.current?.close(); ask?.run(); }}>{ask?.yes}</button></div>
      </dialog>
    </Page>
  );
}
