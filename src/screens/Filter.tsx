import { useMemo } from "react";
import { ChevronRight, RotateCcw } from "lucide-react";
import { TopBar } from "../components/ui";
import { orderedCategories } from "../lib/access";
import { categoryGroups, type CategoryGroupId } from "../../content/id-ID/categories";
import { countActiveFilters, findLessons, useFilterStore, type DurationFilter, type GroupFilter, type LevelFilter, type SortFilter, type StatusFilter } from "../lib/filters";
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
  const progress = useStore();
  const { lessons: done, bookmarks } = progress;
  const filters = useFilterStore();
  const { level, status, duration, sort, group, setFilter, resetFilters } = filters;
  const groupValue: GroupFilter = group ?? "all";
  const groupTitles: Record<CategoryGroupId, string> = {
    programming: t("tracks.group.programming"),
    framework: t("tracks.group.framework"),
    fullstack: t("tracks.group.fullstack"),
    ai: t("tracks.group.ai"),
    backend: t("tracks.group.backend"),
    hosting: t("tracks.group.hosting"),
    tools: t("tracks.group.tools"),
    other: t("tracks.group.other"),
  };
  const activeCount = countActiveFilters(filters);
  const matchCount = useMemo(() => findLessons(filters, done, bookmarks).length, [filters, done, bookmarks]);

  return (
    <div className="flex h-full min-w-0 flex-col">
      <TopBar title={t("filter.title")} back="tracks" replace>
        {activeCount > 0 && (
          <button className="icon-btn" aria-label={t("tracks.clear")} onClick={() => { playSfx("click"); resetFilters(); }}>
            <RotateCcw size={18} />
          </button>
        )}
      </TopBar>

      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <div className="anim-page mx-auto w-full max-w-3xl px-5 py-2 pb-10 md:px-8">
          <FilterRow label={t("category.title")}>
            {orderedCategories(progress).map((x) => (
              <button key={x.id} className="chip inline-flex items-center gap-1.5 pr-3!" onClick={() => { playSfx("nav"); go(`category/${x.id}`, true); }}>{x.name}<ChevronRight size={16} className="text-muted" /></button>
            ))}
          </FilterRow>

          <FilterRow label={t("filter.group")}>
            {([["all", t("tracks.all")], ["intro", t("tracks.group.intro")], ...categoryGroups.map((g) => [g, groupTitles[g]] as [GroupFilter, string])] as [GroupFilter, string][]).map(([g, label]) => (
              <button key={g} className="chip" aria-pressed={groupValue === g} onClick={() => { playSfx("toggle"); setFilter({ group: g }); }}>{label}</button>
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
