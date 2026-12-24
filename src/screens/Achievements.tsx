import { Award, Check, Lock, Sparkles, Trophy, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Bar, TopBar } from "../components/ui";
import { t } from "../lib/i18n";
import { BADGES, badgeXp, type BadgeDef, type Rarity } from "../lib/progress";
import { go } from "../lib/router";
import { playSfx } from "../lib/sfx";
import { computeBadgeFacts, useStore } from "../lib/store";

const RARITY_COLOR: Record<Rarity, string> = {
  bronze: "#D6A16B",
  silver: "#C9C9D2",
  gold: "#FCD34D",
  legend: "#C4A7F7",
};
const RARITIES: Rarity[] = ["bronze", "silver", "gold", "legend"];

/** Layar yang membantu mengejar lencana ini. */
const actionOf = (id: string): string => (id === "builder" ? "projects" : id.startsWith("cat_") ? `category/${id.slice(4)}` : /^(time|focus|goal)_/.test(id) ? "stats" : id.startsWith("level_") ? "levels" : id.startsWith("streak_") ? "streak" : "tracks");

export function AchievementsScreen({ selectedId = "" }: { selectedId?: string }) {
  const s = useStore();
  const dialog = useRef<HTMLDialogElement>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "unlocked" | "locked">("all");
  const [rarityFilter, setRarityFilter] = useState<"all" | Rarity>("all");
  const [active, setActive] = useState<BadgeDef | null>(null);

  const facts = computeBadgeFacts(s, s.streak.longest);
  const unlockedCount = BADGES.filter((b) => Boolean(s.badges[b.id])).length;
  const totalBadgeXp = badgeXp(s.badges);

  useEffect(() => {
    if (!selectedId) return;
    const found = BADGES.find((b) => b.id === selectedId);
    if (found) {
      setActive(found);
      dialog.current?.showModal();
    }
  }, [selectedId]);

  const openBadge = (b: BadgeDef) => {
    playSfx(s.badges[b.id] ? "hint" : "click");
    setActive(b);
    dialog.current?.showModal();
  };

  const list = BADGES.filter((b) => {
    const unlocked = Boolean(s.badges[b.id]);
    const matchStatus = statusFilter === "all" || (statusFilter === "unlocked" ? unlocked : !unlocked);
    const matchRarity = rarityFilter === "all" || b.rarity === rarityFilter;
    return matchStatus && matchRarity;
  });

  const activeEarned = active ? s.badges[active.id] : undefined;
  const activeProg = active ? active.progress(facts) : { value: 0, target: 1 };

  return (
    <div className="flex h-full min-w-0 flex-col">
      <TopBar title={t("ach.title")} back="profile" replace />
      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <div className="anim-page mx-auto w-full max-w-3xl space-y-6 px-5 pt-6 pb-12 md:px-8">
          {/* Ringkasan pencapaian */}
          <section className="card space-y-4 p-5">
            <div className="flex items-center gap-4">
              <div className="anim-float grid size-14 flex-none place-items-center rounded-2xl border border-warn/40 bg-warn/12 text-warn">
                <Trophy size={28} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] text-muted">{t("ach.summary")}</p>
                <p className="tabular font-head text-[24px] leading-tight font-bold">
                  {unlockedCount} / {BADGES.length}
                </p>
                <p className="tabular text-[13px] text-soft">{t("ach.xp_earned", { xp: totalBadgeXp })}</p>
              </div>
            </div>
            <Bar value={unlockedCount} max={BADGES.length} label={t("ach.title")} color="bg-warn" />
            <div className="grid grid-cols-4 gap-2 pt-1">
              {RARITIES.map((r) => {
                const allR = BADGES.filter((b) => b.rarity === r);
                const gotR = allR.filter((b) => Boolean(s.badges[b.id])).length;
                return (
                  <div key={r} className="rounded-lg border border-raised bg-editor px-2 py-2 text-center">
                    <p className="text-[11px] font-semibold" style={{ color: RARITY_COLOR[r] }}>{t(`rarity.${r}`)}</p>
                    <p className="tabular mt-0.5 text-[14px] font-semibold">{gotR}/{allR.length}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Filter status & kelangkaan */}
          <div className="space-y-2">
            <div className="scroll-x -mx-5 px-5 md:mx-0 md:px-0">
              {(["all", "unlocked", "locked"] as const).map((st) => (
                <button key={st} className="chip" aria-pressed={statusFilter === st} onClick={() => { playSfx("toggle"); setStatusFilter(st); }}>
                  {t(`ach.filter_${st}`)}
                </button>
              ))}
            </div>
            <div className="scroll-x -mx-5 px-5 md:mx-0 md:px-0">
              <button className="chip" aria-pressed={rarityFilter === "all"} onClick={() => { playSfx("toggle"); setRarityFilter("all"); }}>
                {t("tracks.all")}
              </button>
              {RARITIES.map((r) => (
                <button key={r} className="chip" aria-pressed={rarityFilter === r} onClick={() => { playSfx("toggle"); setRarityFilter(r); }}>
                  {t(`rarity.${r}`)}
                </button>
              ))}
            </div>
          </div>

          {/* Daftar lencana detail */}
          <ul className="anim-stagger grid gap-3 sm:grid-cols-2">
            {list.map((b) => {
              const earned = s.badges[b.id];
              const prog = b.progress(facts);
              const color = RARITY_COLOR[b.rarity];
              return (
                <li key={b.id}>
                  <button
                    onClick={() => openBadge(b)}
                    className="card flex h-full w-full flex-col gap-3 p-4 text-left"
                    style={earned ? { borderColor: `${color}66` } : undefined}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className="grid size-11 flex-none place-items-center rounded-xl border"
                        style={earned
                          ? { borderColor: `${color}66`, background: `${color}1f`, color }
                          : { borderColor: "var(--graphite-800)", background: "var(--bg-editor)", color: "var(--graphite-400)" }}
                      >
                        {earned ? <Award size={22} /> : <Lock size={19} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11.5px] font-semibold" style={{ color }}>{t(`rarity.${b.rarity}`)}</span>
                          <span className="tabular text-[12px] text-muted">{t("practice.xp", { xp: b.xp })}</span>
                        </div>
                        <p className="mt-0.5 font-semibold">{t(`badge.${b.id}.name`)}</p>
                        <p className="text-[13px] leading-snug text-muted">{t(`badge.${b.id}.how`)}</p>
                      </div>
                    </div>
                    <div className="mt-auto space-y-1.5 pt-1">
                      <div className="flex justify-between text-[12px]">
                        <span className={earned ? "font-medium text-ok" : "text-muted"}>
                          {earned ? t("ach.unlocked_on", { date: earned }) : t("ach.progress_label")}
                        </span>
                        <span className="tabular text-soft">{prog.value}/{prog.target}</span>
                      </div>
                      <Bar value={prog.value} max={prog.target} label={t(`badge.${b.id}.name`)} color={earned ? "bg-ok" : "bg-info"} />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
          {list.length === 0 && <p className="text-soft">{t("ach.empty")}</p>}
        </div>
      </div>

      {/* Modal Detail Lencana */}
      <dialog ref={dialog} className="m-auto w-[min(92vw,420px)] rounded-2xl border border-raised bg-surface p-5 text-ink backdrop:bg-black/70">
        {active && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <span
                className={`grid size-14 place-items-center rounded-2xl border ${activeEarned ? "anim-celebrate" : ""}`}
                style={{
                  borderColor: `${RARITY_COLOR[active.rarity]}77`,
                  background: `${RARITY_COLOR[active.rarity]}1f`,
                  color: activeEarned ? RARITY_COLOR[active.rarity] : "var(--graphite-400)",
                }}
              >
                {activeEarned ? <Award size={30} /> : <Lock size={26} />}
              </span>
              <button className="icon-btn" aria-label={t("common.close")} onClick={() => { playSfx("click"); dialog.current?.close(); }}>
                <X size={20} />
              </button>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="tag" style={{ background: `${RARITY_COLOR[active.rarity]}22`, color: RARITY_COLOR[active.rarity] }}>
                  {t(`rarity.${active.rarity}`)}
                </span>
                <span className="tabular inline-flex items-center gap-1 text-[13px] font-semibold text-soft">
                  <Sparkles size={14} className="text-warn" /> {t("practice.xp", { xp: active.xp })}
                </span>
              </div>
              <h2 className="mt-2 text-[22px] font-bold">{t(`badge.${active.id}.name`)}</h2>
              <p className="mt-1 text-soft">{t(`badge.${active.id}.how`)}</p>
            </div>
            <div className="space-y-2 rounded-xl border border-raised bg-editor p-3.5">
              <div className="flex justify-between text-[13px]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  {activeEarned ? <><Check size={16} className="text-ok" /> <span className="text-ok">{t("ach.unlocked")}</span></> : t("profile.locked")}
                </span>
                <span className="tabular text-soft">{activeProg.value} / {activeProg.target}</span>
              </div>
              <Bar value={activeProg.value} max={activeProg.target} label={t(`badge.${active.id}.name`)} color={activeEarned ? "bg-ok" : "bg-info"} />
              {activeEarned && <p className="text-[12.5px] text-muted">{t("ach.unlocked_on", { date: activeEarned })}</p>}
            </div>
            <div className="flex gap-2 pt-1">
              <button className="btn btn-side flex-1" onClick={() => { playSfx("click"); dialog.current?.close(); }}>
                {t("common.close")}
              </button>
              {!activeEarned && (
                <button
                  className="btn btn-main flex-1"
                  onClick={() => {
                    playSfx("nav");
                    dialog.current?.close();
                    go(actionOf(active.id));
                  }}
                >
                  {t("ach.start_now")}
                </button>
              )}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
