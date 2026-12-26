import { Check, ChevronLeft, ChevronRight, Circle, Crown, Flame, Snowflake } from "lucide-react";
import { useState } from "react";
import { lessons } from "../../content";
import { CountUp, TopBar } from "../components/ui";
import { introDone, nextFor } from "../lib/access";
import { activeDays, HONORS, honorState } from "../lib/honor";
import { locale, t } from "../lib/i18n";
import { dayKey, visibleStreak } from "../lib/progress";
import { playSfx } from "../lib/sfx";
import { firstDay, monthsBetween } from "../lib/stats";
import { useStore } from "../lib/store";

function Calendar({ days, first }: { days: Set<string>; first: Date }) {
  const now = new Date();
  const oldest = -monthsBetween(first, now);
  const [shift, setShift] = useState(0);
  const month = new Date(now.getFullYear(), now.getMonth() + shift, 1);
  const total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const lead = (month.getDay() + 6) % 7;
  const move = (by: number) => { playSfx("click"); setShift(shift + by); };
  return (
    <section>
      <div className="flex items-center gap-1">
        <h2 className="min-w-0 flex-1 text-[18px] font-semibold">{month.toLocaleDateString(locale, { month: "long", year: "numeric" })}</h2>
        <button className="icon-btn disabled:opacity-30" aria-label={t("streak.prev_month")} disabled={shift <= oldest} onClick={() => move(-1)}><ChevronLeft size={20} /></button>
        <button className="icon-btn disabled:opacity-30" aria-label={t("streak.next_month")} disabled={shift === 0} onClick={() => move(1)}><ChevronRight size={20} /></button>
      </div>
      <div key={shift} className="anim-rise mt-2 grid grid-cols-7 gap-y-1.5 text-center">
        {Array.from({ length: 7 }, (_, i) => <span key={i} aria-hidden className="pb-1 text-[12px] text-muted">{new Date(2024, 0, 1 + i).toLocaleDateString(locale, { weekday: "short" })}</span>)}
        {Array.from({ length: total }, (_, i) => {
          const date = new Date(month.getFullYear(), month.getMonth(), i + 1);
          const key = dayKey(date);
          const on = days.has(key);
          const today = key === dayKey(now);
          return (
            <span key={key} style={i === 0 ? { gridColumnStart: lead + 1 } : undefined} aria-label={on ? t("streak.day_on", { day: i + 1 }) : undefined}
              className={`tabular mx-auto grid size-9 place-items-center rounded-full text-[14px] ${on ? "bg-warn font-semibold text-canvas" : date > now ? "text-line" : "text-soft"} ${today && !on ? "border border-ink" : ""}`}>{i + 1}</span>
          );
        })}
      </div>
    </section>
  );
}

const Need = ({ ok, title, body }: { ok: boolean; title: string; body: string }) => (
  <li className="flex items-start gap-3 py-2.5">
    {ok ? <Check size={20} strokeWidth={2.6} className="mt-0.5 flex-none text-ok" /> : <Circle size={20} className="mt-0.5 flex-none text-line" />}
    <span className="min-w-0"><span className="block font-medium">{title}</span><span className="tabular block text-[13px] text-muted">{body}</span></span>
  </li>
);

export function StreakScreen() {
  const s = useStore();
  const today = dayKey();
  const days = activeDays(s);
  const streak = visibleStreak(s.streak, today, s.holidays);
  const honor = honorState(s);
  const safe = s.streak.lastDay === today;
  const mood = safe ? "safe" : streak > 0 ? "pending" : s.streak.longest > 0 ? "broken" : "fresh";
  const lesson = nextFor(s, lessons, s.tracks);
  const exercise = !introDone(s) ? undefined : lessons.filter((l) => s.lessons[l.id]).flatMap((l) => l.exercises).find((x) => !s.exercises[x.id]);
  const target = exercise ? `practice/${exercise.id}` : lesson ? `lesson/${lesson.id}` : "tracks";

  return (
    <div className="flex h-full min-w-0 flex-col">
      <TopBar title={t("streak.title")} back="home" replace />
      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <div className="anim-page mx-auto w-full max-w-3xl px-5 pt-5 pb-12 md:px-8">
          <section className="mascot-stage relative h-64 overflow-hidden rounded-2xl border border-raised">
            <img src="mascot.webp" alt="" width={434} height={900} decoding="async" className="mascot absolute top-4 right-1 w-[212px] max-w-[56%]" />
            <div className="relative flex h-full w-[52%] flex-col justify-center pl-5">
              <Flame size={26} className={streak ? "anim-float text-warn" : "text-muted"} />
              <p className="tabular font-head text-[64px] leading-none font-bold"><CountUp value={streak} /></p>
              <p className="mt-1 text-soft">{t("streak.unit")}</p>
            </div>
          </section>
          <p className="mt-4 text-[17px] leading-snug font-semibold">{t(`streak.${mood}`, { n: streak, longest: s.streak.longest })}</p>
          {!safe && <a href={`#/${target}`} onClick={() => playSfx("nav")} className="btn btn-main mt-4 w-full sm:w-auto">{t("streak.go")}</a>}

          <dl className="mt-7 grid grid-cols-2 gap-4 border-y border-raised py-4">
            <div><dt className="text-[13px] text-muted">{t("streak.longest")}</dt><dd className="tabular font-head text-[21px] font-semibold">{t("streak.days", { n: s.streak.longest })}</dd></div>
            <div><dt className="flex items-center gap-1.5 text-[13px] text-muted"><Snowflake size={14} className="text-info" />{t("streak.freeze")}</dt><dd className="tabular font-head text-[21px] font-semibold">{t("streak.freeze_left", { n: s.streak.freezes })}</dd></div>
          </dl>
          <p className="mt-2 text-[13px] text-muted">{t("streak.freeze_hint")}</p>

          <div className="mt-8"><Calendar days={days} first={firstDay(s)} /></div>

          <section className="mt-9">
            <h2 className="text-[18px] font-semibold">{t("honor.title")}</h2>
            <p className="mt-1 text-soft">{honor.current ? t("honor.have", { name: t(`honor.${honor.current.id}`) }) : t("honor.none")}</p>
            <ul className="mt-2">
              <Need ok={honor.next ? honor.run >= honor.next.days : true} title={t("honor.need_days")} body={honor.next ? t("honor.need_days_body", { n: honor.run, total: honor.next.days }) : t("streak.days", { n: honor.run })} />
              <Need ok={honor.read > 0 && honor.finished === honor.read} title={t("honor.need_done")} body={honor.read ? t("honor.need_done_body", { n: honor.finished, total: honor.read }) : t("honor.need_done_none")} />
            </ul>
            <ul className="mt-3 border-t border-raised">
              {HONORS.map((h) => {
                const on = honor.current !== null && honor.current.days >= h.days;
                return (
                  <li key={h.id} aria-current={honor.current?.id === h.id || undefined} className="flex min-h-14 items-center gap-3.5 border-b border-raised py-2 last:border-0">
                    <Crown size={21} className={`flex-none ${on ? "text-warn" : "text-line"}`} />
                    <span className={`min-w-0 flex-1 font-semibold ${on ? "" : "text-muted"}`}>{t(`honor.${h.id}`)}</span>
                    <span className="tabular flex-none text-[13px] text-muted">{t("streak.days", { n: h.days })}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
