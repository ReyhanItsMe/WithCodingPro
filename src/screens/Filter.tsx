import { RotateCcw } from "lucide-react";
import { lessons, tracks } from "../../content";
import { TopBar } from "../components/ui";
import { countActiveFilters, useFilterStore, type DurationFilter, type LevelFilter, type SortFilter, type StatusFilter } from "../lib/filters";
import { t } from "../lib/i18n";
import { go } from "../lib/router";
import { playSfx } from "../lib/sfx";
import { useStore } from "../lib/store";

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-raised py-4 last:border-0">
      <h2 className="mb-3 font-sans text-[14px] font-semibold tracking-normal text-soft">{label}</h2>
      <div className="scroll-x -mx-5 px-5 md:mx-0 md:flex-wrap md:px-0">{children}</div>
    </section>
  );
}

export function FilterScreen() {
  const { lessons: done, bookmarks } = useStore();
  const { query, track, level, status, duration, sort, setFilter, resetFilters } = useFilterStore();
  const readyTracks = tracks.filter((x) => x.ready);
  const activeCount = countActiveFilters({ track, level, status, duration, sort });

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matchCount = lessons.filter((l) => {
    const text = `${l.title} ${l.summary} ${l.lang} ${l.blocks.map((b) => ("text" in b ? b.text : "")).join(" ")} ${l.troubles.map((x) => x.message).join(" ")}`.toLowerCase();
    const matchTrack = track === "all" || l.track === track;
    const matchLevel = level === "all" || l.level === level;
    const matchStatus =
      status === "all" ||
      (status === "todo" ? !done[l.id] : status === "done" ? Boolean(done[l.id]) : bookmarks.includes(l.id));
    const matchDuration = duration === "all" || (duration === "short" ? l.minutes <= 9 : l.minutes >= 10);
    return matchTrack && matchLevel && matchStatus && matchDuration && words.every((w) => text.includes(w));
  }).length;

  return (
    <div className="flex h-full min-w-0 flex-col">
      <TopBar title={t("filter.title")} back="tracks" replace>
        {activeCount > 0 && (
          <button className="icon-btn" aria-label={t("tracks.clear")} onClick={() => { playSfx("click"); resetFilters(); }}>
            <RotateCcw size={18} />
          </button>
        )}
      </TopBar>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="anim-page mx-auto w-full max-w-3xl px-5 py-2 pb-10 md:px-8">
          <FilterRow label={t("filter.track")}>
            <button className="chip" aria-pressed={track === "all"} onClick={() => { playSfx("toggle"); setFilter({ track: "all" }); }}>{t("tracks.all")}</button>
            {readyTracks.map((x) => (
              <button key={x.id} className="chip" aria-pressed={track === x.id} onClick={() => { playSfx("toggle"); setFilter({ track: x.id }); }}>{x.name}</button>
            ))}
          </FilterRow>

          <FilterRow label={t("filter.level")}>
            {(["all", "beginner", "intermediate"] as LevelFilter[]).map((lv) => (
              <button key={lv} className="chip" aria-pressed={level === lv} onClick={() => { playSfx("toggle"); setFilter({ level: lv }); }}>
                {lv === "all" ? t("tracks.all") : t(`level.${lv}`)}
              </button>
            ))}
          </FilterRow>

          <FilterRow label={t("filter.status")}>
            {(["all", "todo", "done", "saved"] as StatusFilter[]).map((st) => (
              <button key={st} className="chip" aria-pressed={status === st} onClick={() => { playSfx("toggle"); setFilter({ status: st }); }}>
                {t(`filter.status_${st}`)}
              </button>
            ))}
          </FilterRow>

          <FilterRow label={t("filter.duration")}>
            {(["all", "short", "medium"] as DurationFilter[]).map((dur) => (
              <button key={dur} className="chip" aria-pressed={duration === dur} onClick={() => { playSfx("toggle"); setFilter({ duration: dur }); }}>
                {t(`filter.dur_${dur}`)}
              </button>
            ))}
          </FilterRow>

          <FilterRow label={t("filter.sort")}>
            {(["default", "shortest", "title"] as SortFilter[]).map((sr) => (
              <button key={sr} className="chip" aria-pressed={sort === sr} onClick={() => { playSfx("toggle"); setFilter({ sort: sr }); }}>
                {t(`filter.sort_${sr}`)}
              </button>
            ))}
          </FilterRow>
        </div>
      </div>

      <footer className="flex flex-none gap-2 border-t border-raised bg-canvas p-3">
        <button className="btn btn-side" onClick={() => { playSfx("click"); resetFilters(); }}>{t("filter.reset")}</button>
        <button className="btn btn-main flex-1" onClick={() => { playSfx("click"); go("tracks", true); }}>
          {t("filter.apply", { n: matchCount })}
        </button>
      </footer>
    </div>
  );
}
