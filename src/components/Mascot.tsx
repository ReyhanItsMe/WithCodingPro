/** Maskot pendamping: sapaan harian, sambutan awal materi, dan perayaan selesai. */
import { Flame, Home, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { categories, CONTENT_ADDED, CONTENT_FIRST, CONTENT_VERSION, lessons } from "../../content";
import { categoryOpen, cleared, hasTest, introDone, missingNeeds, nextFor, nextIn, orderedCategories, type Progress } from "../lib/access";
import { categoryOf, lessonsIn } from "../lib/filters";
import { listOf, t } from "../lib/i18n";
import { celebratedIds, contentSeen, contentUpdatePending, dailyNote, DAILY_KEY, markCelebrated, markContentSeen, markSadFor, type DailyNote } from "../lib/mascot";
import { dayKey } from "../lib/progress";
import { go } from "../lib/router";
import { playSfx } from "../lib/sfx";
import { useStore } from "../lib/store";
import type { Category, Lesson } from "../lib/types";

const SENANG = "mascot/senang.webp";
const TUNJUK = "mascot/tunjuk.webp";
const SAMBUT = "mascot/sambut.webp";
const RENTANG = "mascot/rentang.webp";
const SEDIH = "mascot/sedih.webp";

/** Art maskot full-body, bergantian antar-bingkai supaya tidak kaku. Satu bingkai saja berarti diam. */
export function MascotArt({ frames, className = "" }: { frames: string[]; className?: string }) {
  const animated = useStore((s) => s.animations);
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (frames.length < 2 || !animated) return;
    const timer = setInterval(() => setFrame((f) => (f + 1) % frames.length), 1400);
    return () => clearInterval(timer);
  }, [frames.length, animated]);
  return (
    <span className={`block overflow-hidden ${className}`}>
      {frames.map((src, i) => (
        <img
          key={src}
          src={src}
          alt=""
          width={640}
          height={960}
          decoding="async"
          className={`absolute inset-0 h-full w-full object-contain object-bottom transition-opacity duration-300 ${frame === i ? "opacity-100" : "opacity-0"}`}
        />
      ))}
    </span>
  );
}

/** Panggung maskot: tanpa kotak dan tanpa latar yang bisa diklik. Karakter besar di kanan, gelembung chat di kiri, hanya × yang menutup. */
function MascotShell({ frames, frameClassName = "", onClose, children, actions }: { frames: string[]; frameClassName?: string; onClose: () => void; children: ReactNode; actions: ReactNode }) {
  return (
    <div className="fixed inset-0 z-40 overflow-hidden bg-black/95" role="dialog" aria-modal="true">
      <MascotArt frames={frames} className={`absolute top-0 right-0 bottom-0 w-[80vw] max-w-[480px] ${frameClassName}`} />
      <button className="icon-btn absolute top-3 right-3 z-30 bg-white/10 text-white" aria-label={t("common.close")} onClick={onClose}>
        <X size={20} />
      </button>
      <div className="absolute top-[9%] left-3 z-10 max-h-[62dvh] w-[62%] max-w-[340px] overflow-y-auto sm:top-[14%] sm:left-6">
        <Bubble>{children}</Bubble>
      </div>
      <div className="absolute bottom-4 left-3 z-10 grid w-[62%] max-w-[340px] gap-2 sm:left-6">{actions}</div>
    </div>
  );
}

/** Gelembung percakapan maskot, ekornya menunjuk ke karakter di kanan. */
const Bubble = ({ children }: { children: ReactNode }) => (
  <div className="relative rounded-2xl bg-raised p-4 shadow-xl">
    <span aria-hidden className="absolute -bottom-1.5 right-10 size-3 rotate-45 bg-raised" />
    <div className="relative text-[15px] leading-relaxed text-soft">{children}</div>
  </div>
);

/** Kartu perayaan: maskot melompat, satu tombol lanjut, satu tombol kembali ke Beranda. */
export function Celebration({ title, body, primaryLabel, onPrimary, onClose }: { title: string; body: string; primaryLabel: string; onPrimary: () => void; onClose: () => void }) {
  return (
    <MascotShell
      frames={[SENANG]}
      frameClassName="anim-jump"
      onClose={onClose}
      actions={
        <>
          <button className="btn btn-main w-full" onClick={onPrimary}>
            {primaryLabel}
          </button>
          <button
            className="btn btn-side w-full"
            onClick={() => {
              playSfx("nav");
              onClose();
              go("home", true);
            }}
          >
            <Home size={17} />
            {t("mascot.back_home")}
          </button>
        </>
      }
    >
      <p className="font-head text-[19px] font-bold text-ink">{title}</p>
      <p className="mt-1">{body}</p>
    </MascotShell>
  );
}

/** Materi berikutnya setelah kategori `afterId` tamat: yang terbuka dan belum selesai, menurut urutan belajar. */
export function nextUpLesson(p: Progress, afterId: string): Lesson | undefined {
  const list = orderedCategories(p);
  const at = list.findIndex((c) => c.id === afterId);
  const rotated = [...list.slice(at + 1), ...list.slice(0, at + 1).filter((c) => c.id !== afterId)];
  for (const c of rotated) {
    if (!categoryOpen(p, c) || cleared(p, c)) continue;
    const lesson = nextIn(p, c);
    if (lesson) return lesson;
  }
  return undefined;
}

/** Perayaan sekali per kategori, muncul saat kategori itu baru saja tuntas (lewat materi, latihan, atau tes). */
export function CategoryCelebration() {
  const lessonsDone = useStore((s) => s.lessons);
  const exercisesDone = useStore((s) => s.exercises);
  const skipped = useStore((s) => s.skipped);
  const seen = useRef<string[] | null>(null);
  const [target, setTarget] = useState<Category | null>(null);
  useEffect(() => {
    const s = useStore.getState();
    const doneNow = categories.filter((c) => cleared(s, c)).map((c) => c.id);
    if (seen.current === null) {
      seen.current = [...new Set([...doneNow, ...celebratedIds()])];
      return;
    }
    const fresh = doneNow.filter((id) => !seen.current!.includes(id));
    if (fresh.length) {
      seen.current = [...seen.current, ...fresh];
      const category = categories.find((x) => x.id === fresh[0]);
      if (category) {
        markCelebrated(category.id);
        setTarget(category);
      }
    }
  }, [lessonsDone, exercisesDone, skipped]);
  if (!target) return null;
  const next = nextUpLesson(useStore.getState(), target.id);
  return (
    <Celebration
      title={t("mascot.category_done_title", { name: target.name })}
      body={t("mascot.category_done_body", { name: target.name })}
      primaryLabel={next ? t("mascot.next_material") : t("nav.tracks")}
      onPrimary={() => {
        playSfx("nav");
        setTarget(null);
        go(next ? `lesson/${next.id}` : "tracks", true);
      }}
      onClose={() => setTarget(null)}
    />
  );
}

/** Sapaan sekali sehari saat aplikasi dibuka: menyambut di hari baru, atau kecewa sekali kalau streak putus. */
export function DailyMascot({ onVisibility }: { onVisibility?: (open: boolean) => void }) {
  const [note, setNote] = useState<DailyNote | null>(null);
  const [nextTitle, setNextTitle] = useState("");
  useEffect(() => {
    const today = dayKey();
    const seenVersion = contentSeen();
    if (seenVersion < CONTENT_VERSION) {
      if (contentUpdatePending(seenVersion, CONTENT_VERSION, useStore.getState().joined, today)) {
        const found = dailyNote(useStore.getState(), today);
        if (found?.kind !== "sad") {
          markContentSeen(CONTENT_VERSION);
          try {
            localStorage.setItem(DAILY_KEY, today);
          } catch {
            // Sapaan harian dilewati hari ini.
          }
          setNote({ kind: "update", missed: 0, streak: found?.streak ?? 0 });
          playSfx("achievement");
          return;
        }
        // Streak putus didahulukan; pengumuman materi menyusul besok.
      } else {
        markContentSeen(CONTENT_VERSION);
      }
    }
    try {
      if (localStorage.getItem(DAILY_KEY) === today) return;
      localStorage.setItem(DAILY_KEY, today);
    } catch {
      return;
    }
    const s = useStore.getState();
    const found = dailyNote(s, today);
    if (!found) return;
    if (found.kind === "sad" && s.streak.lastDay) markSadFor(s.streak.lastDay);
    setNextTitle(nextFor(s, lessons, s.tracks)?.title ?? "");
    setNote(found);
    playSfx(found.kind === "sad" ? "error" : "achievement");
  }, []);
  useEffect(() => {
    onVisibility?.(note !== null);
  }, [note, onVisibility]);
  if (!note) return null;
  const sad = note.kind === "sad";
  const update = note.kind === "update";
  const close = () => {
    playSfx("click");
    setNote(null);
  };
  const goNext = () => {
    const s = useStore.getState();
    const lesson = nextFor(s, lessons, s.tracks);
    playSfx("nav");
    setNote(null);
    go(lesson ? `lesson/${lesson.id}` : "tracks", true);
  };
  const goUpdate = () => {
    playSfx("nav");
    setNote(null);
    const cat = categoryOf(lessons.find((l) => l.id === CONTENT_FIRST) ?? lessons[0]);
    go(cat && cleared(useStore.getState(), cat) ? `lesson/${CONTENT_FIRST}` : `category/${cat?.id ?? "css"}`, true);
  };
  return (
    <MascotShell
      frames={[sad ? SEDIH : update ? SENANG : RENTANG]}
      onClose={close}
      actions={
        <button className="btn btn-main w-full" onClick={update ? goUpdate : goNext}>
          {update ? <Sparkles size={18} /> : <Flame size={18} />}
          {t(update ? "mascot.content_update_go" : sad ? "mascot.again" : "mascot.continue")}
        </button>
      }
    >
      <p className="font-head text-[19px] font-bold text-ink">{t(update ? "mascot.content_update_title" : sad ? "mascot.sad_title" : "mascot.daily_title")}</p>
      <p className="mt-1">{update ? t("mascot.content_update_body", { count: CONTENT_ADDED }) : t(sad ? "mascot.sad_body" : note.streak > 0 ? "mascot.streak_alive" : "mascot.daily_fresh", { n: sad ? note.missed : note.streak })}</p>
      {!sad && nextTitle && <p className="mt-2 text-[14px] text-muted">{t("mascot.daily_next", { title: nextTitle })}</p>}
    </MascotShell>
  );
}

/** Sambutan pertama kali membuka sebuah materi. Kalau masih terkunci, maskot menunjuk materi yang harus diselesaikan dulu. */
export function CategoryIntro({ category, onClose }: { category: Category; onClose: () => void }) {
  const s = useStore();
  const list = lessonsIn(category);
  const close = () => {
    playSfx("click");
    onClose();
  };
  if (categoryOpen(s, category)) {
    const next = nextIn(s, category);
    const started = list.some((l) => s.lessons[l.id] ?? s.skipped[l.id]);
    const goNext = () => {
      playSfx("nav");
      onClose();
      if (next) go(`lesson/${next.id}`);
    };
    return (
      <MascotShell
        frames={[SAMBUT, TUNJUK]}
        onClose={close}
        actions={
          <>
            {next && (
              <button className="btn btn-main w-full" onClick={goNext}>
                {t(started ? "home.resume" : "category.begin")}
              </button>
            )}
            <button className="btn btn-side w-full" onClick={close}>
              {t("mascot.look_first")}
            </button>
          </>
        }
      >
        <p className="font-head text-[19px] font-bold text-ink">{t("mascot.intro_title", { name: category.name })}</p>
        <p className="mt-1">{category.about}</p>
        <p className="mt-1">{t("mascot.intro_body")}</p>
        <p className="tabular mt-2 text-[13px] text-muted">
          {t("mascot.intro_meta", {
            lessons: list.length,
            exercises: list.reduce((n, l) => n + l.exercises.length, 0),
            minutes: list.reduce((n, l) => n + l.minutes, 0),
          })}
        </p>
      </MascotShell>
    );
  }
  const missing = missingNeeds(s, category);
  const need = missing[0];
  const step = need ? nextIn(s, need) : undefined;
  const from = step ? categoryOf(step) : need;
  const started = from ? lessonsIn(from).some((l) => s.lessons[l.id] ?? s.skipped[l.id]) : false;
  const goLesson = () => {
    playSfx("nav");
    onClose();
    if (step) go(`lesson/${step.id}`);
  };
  const goTest = () => {
    playSfx("nav");
    onClose();
    if (need) go(`test/${need.id}`);
  };
  return (
    <MascotShell
      frames={[TUNJUK, SAMBUT]}
      onClose={close}
      actions={
        <>
          {step && (
            <button className="btn btn-main w-full" onClick={goLesson}>
              {t(!introDone(s) ? "gate.intro_open" : started ? "gate.resume" : "gate.start", { name: from?.name ?? "" })}
            </button>
          )}
          {need && hasTest(need) && !cleared(s, need) && (
            <button className="btn btn-side w-full" onClick={goTest}>
              {t("mascot.locked_test", { name: need.name })}
            </button>
          )}
          <button className="btn btn-side w-full" onClick={close}>
            {t("mascot.look_first")}
          </button>
        </>
      }
    >
      <p className="font-head text-[19px] font-bold text-ink">{t("mascot.locked_title", { name: category.name })}</p>
      <p className="mt-1">{t("mascot.locked_body", { names: listOf(missing.map((n) => n.name)), name: category.name })}</p>
    </MascotShell>
  );
}
