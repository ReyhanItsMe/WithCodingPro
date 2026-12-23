import { Check, Lock } from "lucide-react";
import { useEffect, useRef } from "react";
import { exerciseById, lessons, projects } from "../../content";
import { Bar, CountUp, TopBar } from "../components/ui";
import { t } from "../lib/i18n";
import { BADGES, LESSON_XP, LEVELS, levelOf, PROJECT_XP } from "../lib/progress";
import { useStore } from "../lib/store";

/** XP yang bisa dikumpulkan dari seluruh materi, latihan, proyek, dan lencana saat ini. */
const AVAILABLE = lessons.length * LESSON_XP + projects.length * PROJECT_XP
  + [...exerciseById.values()].reduce((sum, x) => sum + x.exercise.xp, 0) + BADGES.reduce((sum, b) => sum + b.xp, 0);

export function LevelsScreen() {
  const xp = useStore((s) => s.xp);
  const level = levelOf(xp);
  const here = useRef<HTMLLIElement>(null);
  useEffect(() => { if (level.index > 4) here.current?.scrollIntoView({ block: "center" }); }, [level.index]);
  const top = levelOf(Math.max(AVAILABLE, xp)).index;
  return (
    <div className="flex h-full min-w-0 flex-col">
      <TopBar title={t("level_page.title")} back="profile" replace />
      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <div className="anim-page mx-auto w-full max-w-3xl px-5 pt-6 pb-12 md:px-8">
          <p className="text-soft">{t("profile.level", { n: level.index + 1 })}</p>
          <h2 className="text-[26px] leading-tight font-bold">{t(`levels.${level.index}`)}</h2>
          <p className="tabular mt-3 mb-2 flex justify-between gap-3 text-[14px]"><span className="font-semibold"><CountUp value={xp} /> XP</span><span className="text-soft">{level.next === null ? t("profile.max") : t("profile.next", { n: level.next - xp })}</span></p>
          <Bar value={xp - level.floor} max={(level.next ?? xp) - level.floor || 1} label={t("level_page.title")} />

          <h2 className="mt-9 mb-1 text-[18px] font-semibold">{t("level_page.all", { n: LEVELS.length })}</h2>
          <p className="text-[13px] text-muted">{t("level_page.reach", { xp: AVAILABLE, n: top + 1 })}</p>
          <ol className="mt-3">
            {LEVELS.map((min, i) => {
              const done = i < level.index;
              const now = i === level.index;
              return (
                <li key={min} ref={now ? here : undefined} aria-current={now || undefined} className={`flex min-h-15 items-center gap-4 border-b border-raised py-2.5 last:border-0 ${now ? "-mx-3 rounded-xl border-0 bg-surface px-3" : ""}`}>
                  <span className={`tabular grid size-10 flex-none place-items-center rounded-full border font-head font-semibold ${now ? "border-ink bg-ink text-canvas" : done ? "border-ok/40 bg-ok/15 text-ok" : "border-raised text-muted"}`}>{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className={`block font-semibold ${done || now ? "" : "text-muted"}`}>{t(`levels.${i}`)}</span>
                    {now && <span className="block text-[13px] text-soft">{t("level_page.here")}</span>}
                  </span>
                  <span className="tabular flex-none text-[14px] text-muted">{t("common.xp", { n: min })}</span>
                  {done ? <Check size={18} className="flex-none text-ok" aria-label={t("common.done")} /> : now ? <span className="size-[18px] flex-none" /> : <Lock size={16} className="mx-px flex-none text-line" aria-label={t("profile.locked")} />}
                </li>
              );
            })}
          </ol>

          <h2 className="mt-9 mb-2 text-[18px] font-semibold">{t("level_page.how")}</h2>
          <dl className="divide-y divide-raised">
            {([["lesson", `+${LESSON_XP}`], ["exercise", t("level_page.exercise_xp")], ["project", `+${PROJECT_XP}`], ["badge", t("level_page.badge_xp")]] as const).map(([key, value]) => (
              <div key={key} className="flex min-h-12 items-center justify-between gap-4 py-2"><dt>{t(`level_page.${key}`)}</dt><dd className="tabular flex-none text-soft">{value}</dd></div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
