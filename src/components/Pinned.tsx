import { ChevronRight, Lock, Pin, PinOff } from "lucide-react";
import { categories, lessonById } from "../../content";
import { categoryOpen, introDone, known, lessonOpen } from "../lib/access";
import { categoryOf, lessonsIn } from "../lib/filters";
import { t } from "../lib/i18n";
import { playSfx } from "../lib/sfx";
import { useStore } from "../lib/store";

const nameOf = (id: string) => lessonById.get(id)?.title ?? categories.find((c) => c.id === id)?.name ?? "";

/** Menyematkan materi atau kategori ke bagian atas Beranda dan halaman Materi. */
export function PinButton({ id }: { id: string }) {
  const s = useStore();
  const on = s.pinned.includes(id);
  if (!introDone(s)) return null;
  return (
    <button className="icon-btn" aria-pressed={on} aria-label={t(on ? "pin.remove" : "pin.add", { title: nameOf(id) })} onClick={() => { playSfx("toggle"); s.togglePin(id); }}>
      <Pin size={20} className={on ? "anim-pop" : ""} fill={on ? "currentColor" : "none"} />
    </button>
  );
}

export function Pinned({ max = Infinity }: { max?: number }) {
  const s = useStore();
  const items = s.pinned.flatMap((id) => {
    const lesson = lessonById.get(id);
    const category = lesson ? categoryOf(lesson) : categories.find((c) => c.id === id);
    if (!category) return [];
    if (lesson) return [{ id, path: `lesson/${id}`, title: lesson.title, body: `${category.name}, ${t("common.minutes", { n: lesson.minutes })}`, open: lessonOpen(s, lesson) }];
    const list = lessonsIn(category);
    return [{ id, path: `category/${id}`, title: category.name, body: t("home.lessons", { done: list.filter((l) => known(s, l.id)).length, total: list.length }), open: categoryOpen(s, category) }];
  });
  if (items.length === 0 || !introDone(s)) return null;
  return (
    <section className="mt-7">
      <h2 className="mb-1 flex items-center gap-2 text-[18px] font-semibold"><Pin size={17} className="flex-none text-warn" />{t("pin.title")}</h2>
      <ul>
        {items.slice(0, max).map((x) => (
          <li key={x.id} className="flex items-center gap-1 border-b border-raised last:border-0">
            <a href={`#/${x.path}`} onClick={() => playSfx("nav")} className="flex min-h-16 min-w-0 flex-1 items-center gap-3 py-2.5">
              <span className="min-w-0 flex-1">
                <span className="block font-semibold break-words">{x.title}</span>
                <span className="tabular block text-[13px] text-muted">{x.body}</span>
              </span>
              {!x.open && <Lock size={16} className="flex-none text-muted" aria-label={t("gate.locked")} />}
            </a>
            <button className="icon-btn flex-none" aria-label={t("pin.remove", { title: x.title })} onClick={() => { playSfx("toggle"); s.togglePin(x.id); }}><PinOff size={19} /></button>
          </li>
        ))}
      </ul>
      {items.length > max && <a href="#/tracks" onClick={() => playSfx("nav")} className="inline-flex min-h-11 items-center gap-1 text-[14px] font-semibold text-info">{t("pin.all", { n: items.length })}<ChevronRight size={16} /></a>}
    </section>
  );
}
