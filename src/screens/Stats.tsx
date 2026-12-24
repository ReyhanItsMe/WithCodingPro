import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { useState } from "react";
import { categories, exerciseById, lessons } from "../../content";
import { BarChart } from "../components/BarChart";
import { Bar, TopBar } from "../components/ui";
import { t } from "../lib/i18n";
import { dayKey } from "../lib/progress";
import { cameFrom } from "../lib/scroll";
import { playSfx } from "../lib/sfx";
import { doneCategories, duration, firstDay, oldestShift, readLessons, seriesOf, type Period } from "../lib/stats";
import { useStore } from "../lib/store";

const PERIODS: Period[] = ["week", "month", "year"];

export function StatsScreen() {
  const s = useStore();
  const [back] = useState(() => (cameFrom() === "home" ? "home" : "profile"));
  const [period, setPeriod] = useState<Period>("week");
  const [shift, setShift] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const data = seriesOf(s.minutes, period, shift);
  const oldest = oldestShift(period, firstDay(s));
  const month = seriesOf(s.minutes, "month");
  const active = Object.values(s.minutes).filter((n) => n > 0);
  const total = active.reduce((a, b) => a + b, 0);
  const at = picked ?? (data.best >= 0 ? data.best : -1);
  const slot = data.slots[at];
  const move = (by: number) => { playSfx("click"); setPicked(null); setShift(shift + by); };
  const done: [string, number, number][] = [
    ["stats.read", readLessons(s.lessons), lessons.length],
    ["stats.categories", doneCategories(s.lessons).length, categories.length],
    ["stats.exercises", [...exerciseById.keys()].filter((id) => s.exercises[id]).length, exerciseById.size],
  ];
  return (
    <div className="flex h-full min-w-0 flex-col">
      <TopBar title={t("stats.title")} back={back} replace />
      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <div className="anim-page mx-auto w-full max-w-3xl px-5 pt-6 pb-12 md:px-8">
          <p className="text-soft">{t("stats.today")}</p>
          <p className="tabular font-head text-[34px] leading-tight font-bold">{duration(s.minutes[dayKey()] ?? 0)}</p>
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-y border-raised py-4 sm:grid-cols-3">
            {([["stats.this_month", duration(month.total)], ["stats.average", duration(active.length ? Math.round(total / active.length) : 0)], ["stats.all_time", duration(total)]] as const).map(([key, value]) => (
              <div key={key}><dt className="text-[13px] text-muted">{t(key)}</dt><dd className="tabular font-head text-[18px] font-semibold">{value}</dd></div>
            ))}
          </dl>

          <section className="mt-8">
            <h2 className="text-[18px] font-semibold">{t("stats.time")}</h2>
            <div className="mt-3 flex gap-2">
              {PERIODS.map((p) => <button key={p} className="chip flex-1 px-2! sm:flex-none sm:px-4!" aria-pressed={period === p} onClick={() => { playSfx("toggle"); setPeriod(p); setShift(0); setPicked(null); }}>{t(`stats.${p}`)}</button>)}
            </div>
            <div className="mt-3 flex items-center gap-1">
              <h3 className="min-w-0 flex-1 font-sans text-[15px] font-semibold tracking-normal">{data.title}</h3>
              <button className="icon-btn disabled:opacity-30" aria-label={t("stats.prev")} disabled={shift <= oldest} onClick={() => move(-1)}><ChevronLeft size={20} /></button>
              <button className="icon-btn disabled:opacity-30" aria-label={t("stats.next")} disabled={shift >= 0} onClick={() => move(1)}><ChevronRight size={20} /></button>
            </div>
            <p aria-live="polite" className="tabular flex min-h-6 flex-wrap items-center gap-x-1.5 text-[14px] text-soft">
              {slot ? <>{at === data.best && <Star size={14} fill="currentColor" className="flex-none text-warn" aria-label={t("stats.best")} />}{slot.name}: <strong className="font-semibold text-ink">{duration(slot.minutes)}</strong></> : t("stats.empty")}
            </p>
            <div key={`${period}${shift}`} className="mt-3"><BarChart slots={data.slots} now={data.now} picked={at} onPick={(i) => { playSfx("click"); setPicked(i); }} /></div>
            <p className="tabular mt-3 text-[13px] text-muted">{t("stats.sum", { time: duration(data.total) })}</p>
          </section>

          <section className="mt-9">
            <h2 className="mb-4 text-[18px] font-semibold">{t("stats.progress")}</h2>
            <dl className="space-y-5">
              {done.map(([key, value, max]) => (
                <div key={key}>
                  <dt className="mb-2 flex items-baseline justify-between gap-3"><span className="font-medium">{t(key)}</span><span className="tabular text-soft"><strong className="font-head text-[18px] font-semibold text-ink">{value}</strong>/{max}</span></dt>
                  <dd><Bar value={value} max={max} label={t(key)} /></dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-[13px] text-muted">{t("stats.note")}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
