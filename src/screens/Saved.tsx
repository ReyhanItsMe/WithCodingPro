import { Bookmark, BookmarkX, Check } from "lucide-react";
import { lessonById } from "../../content";
import { TopBar } from "../components/ui";
import { categoryOf } from "../lib/filters";
import { t } from "../lib/i18n";
import { playSfx } from "../lib/sfx";
import { useStore } from "../lib/store";

export function SavedScreen() {
  const { bookmarks, lessons: done, toggleBookmark } = useStore();
  const list = bookmarks.map((id) => lessonById.get(id)).filter((l) => l !== undefined).reverse();
  return (
    <div className="flex h-full min-w-0 flex-col">
      <TopBar title={t("saved.title")} back="tracks" replace />
      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <div className="anim-page mx-auto w-full max-w-3xl px-5 pt-4 pb-12 md:px-8">
          {list.length === 0 ? (
            <div className="py-10">
              <Bookmark size={30} className="text-muted" />
              <h2 className="mt-4 text-[19px] font-semibold">{t("saved.empty")}</h2>
              <p className="mt-1 text-soft">{t("saved.empty_body")}</p>
              <a href="#/tracks" onClick={() => playSfx("nav")} className="btn btn-main mt-5 w-full sm:w-auto">{t("saved.browse")}</a>
            </div>
          ) : (
            <ul className="anim-stagger">
              {list.map((l) => (
                <li key={l.id} className="flex items-center gap-1 border-b border-raised last:border-0">
                  <a href={`#/lesson/${l.id}`} onClick={() => playSfx("nav")} className="min-w-0 flex-1 py-3.5">
                    <span className="flex items-center gap-2 font-semibold"><span className="min-w-0">{l.title}</span>{done[l.id] && <Check size={17} className="flex-none text-ok" aria-label={t("common.done")} />}</span>
                    <span className="block text-[14px] leading-snug text-soft">{l.summary}</span>
                    <span className="text-[13px] text-muted">{categoryOf(l)?.name}, {t("common.minutes", { n: l.minutes })}</span>
                  </a>
                  <button className="icon-btn" aria-label={t("saved.remove", { title: l.title })} onClick={() => { playSfx("toggle"); toggleBookmark(l.id); }}><BookmarkX size={20} /></button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
