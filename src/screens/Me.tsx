import { Award, Bookmark, ChartColumn, ChevronRight, Crown, Flame, Globe, Lock, Music, Pencil, Wrench } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { exerciseById, tracks } from "../../content";
import { Select, Sheet } from "../components/Select";
import { Bar, CountUp, ModeTag, Page, Slider } from "../components/ui";
import { honorState } from "../lib/honor";
import { locale, t } from "../lib/i18n";
import { UpdateSheet } from "../components/UpdateSheet";
import { checkUpdate, type Update } from "../lib/update";
import { APP_VERSION, canSchedule, deviceInfo, saveText, setReminder, type DeviceInfo } from "../lib/native";
import { pickFolder, setBacksound, setEnabled, setVolume, useMusic } from "../lib/music";
import { titleOf } from "../lib/playlist";
import { BADGES, dayKey, levelOf, visibleStreak, type BadgeDef, type Rarity } from "../lib/progress";
import { go } from "../lib/router";
import { playSfx } from "../lib/sfx";
import { duration } from "../lib/stats";
import { computeBadgeFacts, parseBackup, PROFILE_FIELDS, serialize, useStore, type Data } from "../lib/store";
import type { Mode } from "../lib/types";

const RARITY: Record<Rarity, string> = { bronze: "#D6A16B", silver: "#C9C9D2", gold: "#FCD34D", legend: "#C4A7F7" };
const MODES: Mode[] = ["fill_blank", "replace_code", "delete_code", "fix_bug", "scratch"];

/** Dua lencana terbaru dan empat yang paling dekat terbuka. Sisanya ada di halaman Lencana. */
function nearBadges(s: Data): BadgeDef[] {
  const facts = computeBadgeFacts(s, s.streak.longest);
  const ratio = (b: BadgeDef) => { const { value, target } = b.progress(facts); return value / target; };
  const got = BADGES.filter((b) => s.badges[b.id]).sort((a, b) => s.badges[b.id].localeCompare(s.badges[a.id])).slice(0, 2);
  return [...got, ...BADGES.filter((b) => !s.badges[b.id]).sort((a, b) => ratio(b) - ratio(a)).slice(0, 4)];
}

export function ProfileScreen() {
  const s = useStore();
  const level = levelOf(s.xp);
  const honor = honorState(s).current;
  const all = [...exerciseById.values()].map((e) => e.exercise);
  const unlocked = BADGES.filter((b) => Boolean(s.badges[b.id])).length;
  const details = PROFILE_FIELDS.filter((k) => k !== "bio" && k !== "dream" && s.profile[k]);
  const facts: [string, number][] = [
    ["profile.xp", s.xp], ["profile.streak", visibleStreak(s.streak, dayKey(), s.holidays)], ["profile.longest", s.streak.longest],
    ["profile.freeze", s.streak.freezes], ["profile.exercises", Object.keys(s.exercises).length], ["profile.minutes", Object.values(s.minutes).reduce((a, b) => a + b, 0)],
  ];
  return (
    <Page title={t("profile.title")}>
      <section className="mb-7">
        <div className="flex items-center gap-4">
          <span aria-hidden className="anim-pop grid size-16 flex-none place-items-center rounded-full border border-line bg-raised font-head text-[26px] font-bold">{(s.name || "W").charAt(0).toUpperCase()}</span>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[22px] font-bold">{s.name || t("profile.no_name")}</h2>
            {honor && <a href="#/streak" onClick={() => playSfx("nav")} className="mt-1 inline-flex items-center gap-1.5 text-[14px] font-semibold text-warn"><Crown size={16} />{t(`honor.${honor.id}`)}</a>}
            {s.profile.dream && <p className="truncate text-soft">{t("profile.dream_line", { dream: s.profile.dream })}</p>}
          </div>
          <button className="icon-btn border border-raised" aria-label={t("profile.edit")} onClick={() => { playSfx("nav"); go("profile/edit"); }}><Pencil size={18} /></button>
        </div>
        {s.profile.bio && <p className="mt-4 break-words whitespace-pre-line text-soft">{s.profile.bio}</p>}
        {details.length > 0
          ? <dl className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">{details.map((k) => <div key={k} className="min-w-0"><dt className="text-[13px] text-muted">{t(`profile.field.${k}`)}</dt><dd className="break-words">{k === "birthday" ? longDate(s.profile.birthday) : s.profile[k]}</dd></div>)}</dl>
          : !s.profile.bio && !s.profile.dream && <button className="btn btn-side mt-4 w-full sm:w-auto" onClick={() => { playSfx("nav"); go("profile/edit"); }}>{t("profile.complete")}</button>}
      </section>
      <a href="#/levels" onClick={() => playSfx("nav")} className="card block p-4">
        <span className="mb-2 flex items-center justify-between gap-3"><span className="font-semibold">{t(`levels.${level.index}`)}</span><span className="tabular flex items-center gap-1 text-muted">{t("profile.level", { n: level.index + 1 })}<ChevronRight size={17} /></span></span>
        <Bar value={s.xp - level.floor} max={(level.next ?? s.xp) - level.floor || 1} label={t("profile.level", { n: level.index + 1 })} />
        <span className="tabular mt-2 block text-[13px] text-muted">{level.next === null ? t("profile.max") : t("profile.next", { n: level.next - s.xp })}</span>
      </a>
      <ul className="mt-3">
        {([["stats", ChartColumn, t("stats.title"), t("stats.today_short", { time: duration(s.minutes[dayKey()] ?? 0) }), "text-ok"], ["streak", Flame, t("streak.title"), t("home.streak", { n: visibleStreak(s.streak, dayKey(), s.holidays) }), "text-warn"], ["saved", Bookmark, t("saved.title"), s.bookmarks.length ? t("saved.count", { n: s.bookmarks.length }) : t("saved.none"), "text-info"]] as const).map(([path, Icon, title, body, tone]) => (
          <li key={path} className="border-b border-raised last:border-0">
            <a href={`#/${path}`} onClick={() => playSfx("nav")} className="flex min-h-14 items-center gap-3.5 py-2"><Icon size={20} className={`flex-none ${tone}`} /><span className="flex-1 font-semibold">{title}</span><span className="tabular text-[13px] text-muted">{body}</span><ChevronRight size={17} className="flex-none text-muted" /></a>
          </li>
        ))}
      </ul>
      <dl className="anim-stagger mt-7 grid grid-cols-3 gap-y-5 border-y border-raised py-5">
        {facts.map(([key, value]) => <div key={key} className="flex flex-col-reverse"><dt className="text-[13px] text-muted">{t(key)}</dt><dd className="tabular font-head text-[21px] font-semibold"><CountUp value={value} /></dd></div>)}
      </dl>
      <h2 className="mt-8 mb-3 text-[18px] font-semibold">{t("profile.by_mode")}</h2>
      <ul className="space-y-3">
        {MODES.map((mode) => { const list = all.filter((x) => x.mode === mode); return <li key={mode} className="flex items-center justify-between"><ModeTag mode={mode} /><span className="tabular text-soft">{list.filter((x) => s.exercises[x.id]).length}/{list.length}</span></li>; })}
      </ul>
      <div className="mt-9 mb-1 flex items-center justify-between gap-3">
        <h2 className="text-[18px] font-semibold">{t("profile.badges")} <span className="tabular text-[14px] font-normal text-muted">({unlocked}/{BADGES.length})</span></h2>
        <button className="inline-flex min-h-10 items-center gap-1 text-[13.5px] font-semibold text-info" onClick={() => { playSfx("nav"); go("achievements"); }}>
          {t("profile.see_all")} <ChevronRight size={16} />
        </button>
      </div>
      <ul className="anim-stagger">
        {nearBadges(s).map((b) => {
          const got = s.badges[b.id];
          return (
            <li key={b.id} className="border-b border-raised last:border-0">
              <button className="flex w-full items-center gap-4 py-3.5 text-left" onClick={() => { playSfx("nav"); go(`achievements/${b.id}`); }}>
                {got ? <Award size={26} style={{ color: RARITY[b.rarity] }} /> : <Lock size={22} className="mx-0.5 text-muted" aria-label={t("profile.locked")} />}
                <span className="flex-1"><span className={`block font-semibold ${got ? "" : "text-soft"}`}>{t(`badge.${b.id}.name`)}</span><span className="block text-[13px] text-muted">{t(`badge.${b.id}.how`)}</span></span>
                <span className="text-[13px]" style={{ color: RARITY[b.rarity] }}>{t(`rarity.${b.rarity}`)}</span>
                <ChevronRight size={16} className="flex-none text-muted" />
              </button>
            </li>
          );
        })}
      </ul>
    </Page>
  );
}

const longDate = (day: string) => {
  const date = new Date(`${day}T00:00:00`);
  return Number.isNaN(date.getTime()) ? day : date.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });
};

function MusicSettings() {
  const { enabled, folder, tracks, order, current, repeat, volume, problem } = useMusic();
  const names = new Map(tracks.map((x) => [x.id, x.name]));
  const ready = tracks.length > 0;
  return (
    <Group title={t("settings.music")}>
      <Row label={t("settings.music_on")} hint={t(ready ? "settings.music_on_hint" : "settings.music_need")}>
        <Switch label={t("settings.music_on")} on={enabled && ready} disabled={!ready} onChange={(on) => { playSfx("toggle"); setEnabled(on); }} />
      </Row>
      <Row label={t("settings.music_folder")} hint={problem === "folder" ? t("music.problem_folder") : folder ? `${folder.label} (${t("music.count", { n: tracks.length })})` : t("music.folder_hint")}>
        <button className="btn btn-side" onClick={() => { playSfx("click"); void pickFolder(); }}>{t(folder ? "music.change" : "music.pick")}</button>
      </Row>
      {ready && (
        <div className="py-3">
          <p className="mb-2 font-medium">{t("settings.music_song")}</p>
          <Select label={t("settings.music_song")} value={repeat === "one" && current ? current : ""} onChange={(id) => setBacksound(id || null)}
            options={[{ value: "", label: t("settings.music_all") }, ...order.filter((id) => names.has(id)).map((id) => ({ value: id, label: titleOf(names.get(id) ?? "") }))]} />
        </div>
      )}
      <div className="py-3"><Slider showLabel label={t("settings.music_volume")} value={volume} max={100} text={`${volume}%`} onChange={setVolume} /></div>
      <button className="flex min-h-14 w-full items-center gap-3 py-3 text-left" onClick={() => { playSfx("nav"); go("music"); }}>
        <Music size={19} className="text-ok" />
        <span className="flex-1"><span className="block font-medium">{t("music.title")}</span><span className="block text-[13px] text-muted">{t("music.home_sub")}</span></span>
        <ChevronRight size={18} className="text-muted" />
      </button>
    </Group>
  );
}

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="anim-reveal mb-8"><h2 className="mb-1 text-[18px] font-semibold">{title}</h2><div className="divide-y divide-raised">{children}</div></section>
);
const Row = ({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) => (
  <div className="flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3"><div className="min-w-0 flex-1"><p className="font-medium">{label}</p>{hint && <p className="text-[13px] leading-snug text-muted">{hint}</p>}</div>{children}</div>
);
const Switch = ({ label, on, disabled, onChange }: { label: string; on: boolean; disabled?: boolean; onChange: (on: boolean) => void }) => (
  <button role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)} className="flex h-11 w-14 flex-none items-center disabled:opacity-40">
    <span className={`switch-track flex h-7 w-12 items-center rounded-full border p-0.5 ${on ? "border-ok bg-ok/30" : "border-line bg-raised"}`}>
      <span className={`switch-thumb size-5 rounded-full ${on ? "is-on" : ""}`} />
    </span>
  </button>
);

export function SettingsScreen() {
  const s = useStore();
  const picker = useRef<HTMLInputElement>(null);
  const [info, setInfo] = useState<DeviceInfo | null>(null);
  const [ask, setAsk] = useState<{ text: string; yes: string; run: () => void } | null>(null);
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState("");
  const [reminderNote, setReminderNote] = useState("");
  const [update, setUpdate] = useState<"idle" | "busy" | "latest" | "fail" | "new">("idle");
  const [found, setFound] = useState<Update | null>(null);
  const [showUpdate, setShowUpdate] = useState(false);
  useEffect(() => { void deviceInfo().then(setInfo); }, []);
  const confirm = (text: string, yes: string, run: () => void) => { playSfx("click"); setAsk({ text, yes, run }); setAsking(true); };

  const pickBackup = async (file?: File) => {
    if (!file) return;
    const raw = await file.text();
    if (!parseBackup(raw)) return setNote(t("settings.import_bad"));
    confirm(t("settings.import_confirm"), t("settings.yes_import"), () => setNote(t(s.restore(raw) ? "settings.import_ok" : "settings.import_bad")));
  };
  const remind = async (on: boolean) => {
    playSfx("toggle");
    const ok = await setReminder(on);
    if (ok) s.set({ reminder: on });
    setReminderNote(ok ? "" : t("settings.reminder_denied"));
  };
  const look = async () => {
    playSfx("click");
    setUpdate("busy");
    try {
      const next = await checkUpdate();
      setFound(next);
      setUpdate(next ? "new" : "latest");
      if (next) setShowUpdate(true);
    } catch {
      setUpdate("fail");
    }
  };
  const toggleTrack = (id: string) => {
    const next = s.tracks.includes(id) ? s.tracks.filter((x) => x !== id) : [...s.tracks, id];
    if (next.length) {
      playSfx("toggle");
      s.set({ tracks: next });
    }
  };
  return (
    <Page title={t("settings.title")}>
      <Group title={t("settings.learning")}>
        <div className="py-3"><p className="mb-2 font-medium">{t("settings.goal")}</p><div className="grid grid-cols-4 gap-2">{[5, 15, 30, 60].map((n) => <button key={n} className="chip px-1!" aria-pressed={s.goal === n} aria-label={t("common.minutes", { n })} onClick={() => { playSfx("toggle"); s.set({ goal: n }); }}>{n}</button>)}</div></div>
        <div className="py-3"><p className="mb-2 font-medium">{t("settings.tracks")}</p><div className="flex flex-wrap gap-2">{tracks.filter((x) => x.ready).map((x) => <button key={x.id} className="chip" aria-pressed={s.tracks.includes(x.id)} onClick={() => toggleTrack(x.id)}>{x.name}</button>)}</div></div>
        <div className="py-3">
          <p className="mb-1 font-medium">{t("settings.holidays")}</p>
          <p className="mb-2 text-[13px] text-muted">{t("settings.holidays_hint")}</p>
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5, 6, 0].map((d) => {
              const on = s.holidays.includes(d);
              const name = new Date(2024, 0, 7 + d).toLocaleDateString(locale, { weekday: "long" });
              return (
                <button key={d} className="chip" aria-pressed={on} disabled={!on && s.holidays.length >= 6} onClick={() => { playSfx("toggle"); s.set({ holidays: on ? s.holidays.filter((x) => x !== d) : [...s.holidays, d] }); }}>
                  {name.charAt(0).toUpperCase() + name.slice(1)}
                </button>
              );
            })}
          </div>
        </div>
        <Row label={t("settings.reminder")} hint={canSchedule() ? reminderNote : t("settings.reminder_na")}><Switch label={t("settings.reminder")} on={s.reminder} disabled={!canSchedule()} onChange={(on) => void remind(on)} /></Row>
      </Group>

      <Group title={t("settings.display")}>
        <Row label={t("settings.animations")} hint={t("settings.animations_hint")}>
          <Switch label={t("settings.animations")} on={s.animations} onChange={(animations) => { s.set({ animations }); playSfx("toggle"); }} />
        </Row>
        <Row label={t("settings.sfx")} hint={t("settings.sfx_hint")}>
          <Switch label={t("settings.sfx")} on={s.sfx} onChange={(sfx) => { s.set({ sfx }); if (sfx) playSfx("success", true); }} />
        </Row>
        <div className="py-3">
          <Slider showLabel label={t("settings.sfx_volume")} value={s.sfxVolume} max={100} text={`${s.sfxVolume}%`} disabled={!s.sfx}
            onChange={(sfxVolume) => s.set({ sfxVolume })} onDone={() => playSfx("success")} />
        </div>
        <Row label={t("settings.language")} hint={t("settings.language_hint")}>
          <Select label={t("settings.language")} value="id-ID" disabled className="w-auto! text-[14px]!" options={[{ value: "id-ID", label: t("settings.language_name") }]} onChange={() => undefined} />
        </Row>
        <div className="py-2">
          <p className="flex items-center gap-2 text-[12.5px] text-muted"><Globe size={14} /> {t("settings.language_soon")}</p>
        </div>
      </Group>

      <MusicSettings />

      <Group title={t("settings.editor")}>
        <Row label={t("settings.font")}>
          <div className="flex items-center gap-1"><button className="icon-btn bg-raised" aria-label="-" disabled={s.fontSize <= 12} onClick={() => { playSfx("click"); s.set({ fontSize: s.fontSize - 1 }); }}>−</button><span className="tabular w-11 text-center">{s.fontSize}</span><button className="icon-btn bg-raised" aria-label="+" disabled={s.fontSize >= 20} onClick={() => { playSfx("click"); s.set({ fontSize: s.fontSize + 1 }); }}>+</button></div>
        </Row>
        <Row label={t("settings.ligatures")} hint={t("settings.ligatures_hint")}><Switch label={t("settings.ligatures")} on={s.ligatures} onChange={(ligatures) => { playSfx("toggle"); s.set({ ligatures }); }} /></Row>
        <Row label={t("settings.preview_port")} hint={t("settings.preview_port_hint")}>
          <input type="number" inputMode="numeric" min={1024} max={65535} aria-label={t("settings.preview_port")} value={s.previewPort}
            onChange={(e) => { const n = Number(e.target.value); if (Number.isInteger(n)) s.set({ previewPort: Math.min(65535, Math.max(1024, n)) }); }}
            className="field w-24! text-right tabular" />
        </Row>
      </Group>

      <Group title={t("settings.data")}>
        <div className="grid gap-2 py-3 sm:grid-cols-2">
          <button className="btn btn-side" onClick={() => { playSfx("click"); void saveText(`withcodingpro-${dayKey()}.wcpbackup`, serialize(s)).then((ok) => setNote(ok ? t("settings.saved") : ""), () => setNote(t("project.save_failed"))); }}>{t("settings.export")}</button>
          <button className="btn btn-side" onClick={() => { playSfx("click"); picker.current?.click(); }}>{t("settings.import")}</button>
          <input ref={picker} type="file" className="hidden" onChange={(e) => { void pickBackup(e.target.files?.[0]); e.target.value = ""; }} />
          <p className="text-[13px] text-muted sm:col-span-2">{t("settings.export_hint")}</p>
          <p aria-live="polite" className="text-[14px] text-soft empty:hidden sm:col-span-2">{note}</p>
        </div>
        <div className="py-3"><button className="btn btn-danger w-full sm:w-auto" onClick={() => confirm(t("settings.reset_confirm"), t("settings.yes_reset"), () => { void setReminder(false); s.reset(); })}>{t("settings.reset")}</button></div>
      </Group>

      <Group title={t("settings.about")}>
        <button className="flex min-h-14 w-full items-center gap-3 py-3 text-left" onClick={() => { playSfx("nav"); go("tools"); }}>
          <Wrench size={19} className="text-info" />
          <span className="flex-1"><span className="block font-medium">{t("tools.title")}</span><span className="block text-[13px] text-muted">{t("tools.short_sub")}</span></span>
          <ChevronRight size={18} className="text-muted" />
        </button>
        <Row label={t("settings.version")}><span className="tabular text-soft">{APP_VERSION}</span></Row>
        {info && <Row label={t("settings.device")}><span className="tabular text-soft">{info.os}, {info.arch}, {info.bits}-bit</span></Row>}
        <Row label={t("settings.auto_update")} hint={t("settings.auto_update_hint")}><Switch label={t("settings.auto_update")} on={s.autoUpdate} onChange={(autoUpdate) => { playSfx("toggle"); s.set({ autoUpdate }); }} /></Row>
        <div className="space-y-2 py-3">
          <button className="btn btn-side w-full sm:w-auto" disabled={update === "busy"} onClick={() => void look()}>{t(update === "busy" ? "settings.checking" : "settings.update")}</button>
          <div aria-live="polite" className="text-[14px] text-soft">
            {update === "latest" && t("settings.latest")}{update === "fail" && t("settings.update_fail")}
            {update === "new" && found && <><p>{t("settings.available", { version: found.version })}</p><button className="btn btn-main mt-2" onClick={() => { playSfx("click"); setShowUpdate(true); }}>{t("settings.see_update")}</button></>}
          </div>
        </div>
        <div className="py-3"><button className="btn btn-ghost px-0!" onClick={() => { playSfx("nav"); s.set({ onboarded: false }); }}>{t("settings.intro")}</button><p className="text-[13px] text-muted">{t("settings.privacy")}</p></div>
      </Group>

      <UpdateSheet update={found} open={showUpdate} onClose={() => setShowUpdate(false)} />
      <Sheet open={asking} title={ask?.yes ?? ""} onClose={() => setAsking(false)}>
        <div className="p-5">
          <p className="mb-5 text-soft">{ask?.text}</p>
          <div className="flex gap-2"><button className="btn btn-side flex-1" onClick={() => { playSfx("click"); setAsking(false); }}>{t("settings.no")}</button><button className="btn btn-danger flex-1" onClick={() => { playSfx("click"); setAsking(false); ask?.run(); }}>{ask?.yes}</button></div>
        </div>
      </Sheet>
    </Page>
  );
}
