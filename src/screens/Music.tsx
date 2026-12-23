import { FolderOpen, GripVertical, Music as MusicIcon, Pause, Play, RefreshCw, Repeat, Repeat1, Shuffle, SkipBack, SkipForward } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Slider, Spinner, TopBar } from "../components/ui";
import { t } from "../lib/i18n";
import { isTauri } from "@tauri-apps/api/core";
import { audioElement, pickFolder, play, rescan, setBacksound, setShuffle, setVolume, skip, toggle, useMusic } from "../lib/music";
import { clock, moveItem, titleOf } from "../lib/playlist";
import { playSfx } from "../lib/sfx";

const ROW = 60;

function Equalizer({ on }: { on: boolean }) {
  return <span aria-hidden className={`equalizer ${on ? "is-on" : ""}`}><i /><i /><i /></span>;
}

function Seek() {
  const [time, setTime] = useState({ now: 0, total: 0 });
  useEffect(() => {
    const el = audioElement();
    const update = () => setTime({ now: el.currentTime, total: Number.isFinite(el.duration) ? el.duration : 0 });
    update();
    const events = ["timeupdate", "durationchange", "seeked", "emptied"] as const;
    events.forEach((name) => el.addEventListener(name, update));
    return () => events.forEach((name) => el.removeEventListener(name, update));
  }, []);
  return (
    <div>
      <Slider label={t("music.seek")} value={time.now} max={time.total || 1} step={0.1} disabled={!time.total} text={clock(time.now)}
        onChange={(value) => { audioElement().currentTime = value; setTime({ ...time, now: value }); }} />
      <div className="tabular flex justify-between text-[12px] text-muted"><span>{clock(time.now)}</span><span>{clock(time.total)}</span></div>
    </div>
  );
}

/** Seret pegangan untuk mengubah urutan. Tombol panah atas/bawah juga bisa dipakai. */
function TrackList() {
  const { tracks, order, current, playing } = useMusic();
  const names = new Map(tracks.map((x) => [x.id, x.name]));
  const [drag, setDrag] = useState<{ from: number; to: number; shift: number } | null>(null);
  const session = useRef<{ y: number; pointer: number; scroller: HTMLElement; top: number; frame: number } | null>(null);
  const list = order.filter((id) => names.has(id));

  const follow = (from: number) => {
    const s = session.current;
    if (!s) return;
    const shift = s.pointer - s.y + s.scroller.scrollTop - s.top;
    const to = Math.max(0, Math.min(list.length - 1, from + Math.round(shift / ROW)));
    setDrag({ from, to, shift });
  };
  const begin = (event: PointerEvent<HTMLButtonElement>, from: number) => {
    const scroller = event.currentTarget.closest<HTMLElement>("[data-scroller]");
    if (!scroller || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    playSfx("toggle");
    // Gulir otomatis saat lagu diseret ke tepi layar.
    const edge = () => {
      const s = session.current;
      if (!s) return;
      const box = s.scroller.getBoundingClientRect();
      const before = s.scroller.scrollTop;
      if (s.pointer < box.top + 70) s.scroller.scrollTop -= 7;
      else if (s.pointer > box.bottom - 70) s.scroller.scrollTop += 7;
      if (s.scroller.scrollTop !== before) follow(from);
      s.frame = requestAnimationFrame(edge);
    };
    session.current = { y: event.clientY, pointer: event.clientY, scroller, top: scroller.scrollTop, frame: requestAnimationFrame(edge) };
    setDrag({ from, to: from, shift: 0 });
  };
  const end = (commit: boolean) => {
    if (!session.current) return;
    cancelAnimationFrame(session.current.frame);
    session.current = null;
    if (commit && drag && drag.to !== drag.from) {
      useMusic.setState({ order: moveItem(list, drag.from, drag.to) });
      playSfx("click");
    }
    setDrag(null);
  };
  useEffect(() => () => { if (session.current) cancelAnimationFrame(session.current.frame); }, []);
  const nudge = (event: KeyboardEvent, from: number) => {
    const to = from + (event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0);
    if (to === from) return;
    event.preventDefault();
    if (to >= 0 && to < list.length) useMusic.setState({ order: moveItem(list, from, to) });
  };
  const offset = (i: number) => {
    if (!drag) return 0;
    if (i === drag.from) return drag.shift;
    if (i > drag.from && i <= drag.to) return -ROW;
    if (i < drag.from && i >= drag.to) return ROW;
    return 0;
  };

  return (
    <ul className="card overflow-hidden">
      {list.map((id, i) => {
        const active = id === current;
        const held = drag?.from === i;
        const title = titleOf(names.get(id) ?? "");
        return (
          <li key={id} style={{ height: ROW, transform: drag ? `translateY(${offset(i)}px)` : undefined }}
            className={`flex items-center border-b border-raised bg-surface pl-1 last:border-0 ${held ? "relative z-10 bg-raised! shadow-lg" : drag ? "song-shift" : ""}`}>
            <button className="song-grip icon-btn" aria-label={t("music.move", { title })} onKeyDown={(e) => nudge(e, i)}
              onPointerDown={(e) => begin(e, i)}
              onPointerMove={(e) => { if (session.current) { session.current.pointer = e.clientY; follow(i); } }}
              onPointerUp={() => end(true)} onPointerCancel={() => end(false)}>
              <GripVertical size={19} />
            </button>
            <button className="flex h-full min-w-0 flex-1 items-center gap-3 pr-4 text-left" aria-current={active || undefined} onClick={() => (active ? toggle() : void play(id))}>
              <span className={`min-w-0 flex-1 truncate ${active ? "font-semibold text-ok" : ""}`}>{title}</span>
              {active && <Equalizer on={playing} />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function MusicScreen() {
  const { folder, tracks, current, playing, loading, scanning, shuffle, repeat, volume, problem } = useMusic();
  const now = tracks.find((x) => x.id === current);
  const choose = () => { playSfx("click"); void pickFolder(); };
  return (
    <div className="flex h-full min-w-0 flex-col">
      <TopBar title={t("music.title")} back="settings" replace>
        {folder && isTauri() && <button className="icon-btn" aria-label={t("music.rescan")} disabled={scanning} onClick={() => { playSfx("click"); void rescan(); }}><RefreshCw size={19} className={scanning ? "animate-spin" : ""} /></button>}
      </TopBar>
      <div data-scroller className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
        <div className="mx-auto w-full max-w-3xl space-y-5 px-5 pt-6 pb-12 md:px-8">
          {tracks.length > 0 && (
            <section className="card anim-page p-5">
              <div className="flex items-center gap-4">
                <span className={`disc ${playing ? "is-on" : ""}`}><MusicIcon size={24} /></span>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-[19px] font-semibold">{now ? titleOf(now.name) : t("music.idle")}</h2>
                  <p className="text-[13px] text-muted">{t(repeat === "one" ? "music.mode_one" : shuffle ? "music.mode_shuffle" : "music.mode_all")}</p>
                </div>
              </div>
              <div className="mt-4"><Seek /></div>
              <div className="mt-2 flex items-center justify-between">
                <button className={`icon-btn ${shuffle ? "bg-ok/15 text-ok!" : ""}`} aria-label={t("music.shuffle")} aria-pressed={shuffle} onClick={() => { playSfx("toggle"); setShuffle(!shuffle); }}><Shuffle size={20} /></button>
                <button className="icon-btn" aria-label={t("music.prev")} onClick={() => skip(-1)}><SkipBack size={22} /></button>
                <button className="play-btn" aria-label={t(playing ? "music.pause" : "music.play")} onClick={toggle}>
                  {loading ? <Spinner /> : playing ? <Pause key="pause" size={24} className="anim-pop" /> : <Play key="play" size={24} className="anim-pop translate-x-0.5" />}
                </button>
                <button className="icon-btn" aria-label={t("music.next")} onClick={() => skip(1)}><SkipForward size={22} /></button>
                <button className={`icon-btn ${repeat === "one" ? "bg-ok/15 text-ok!" : ""}`} aria-label={t("music.repeat_one")} aria-pressed={repeat === "one"}
                  onClick={() => { playSfx("toggle"); if (repeat === "one") setBacksound(null); else if (current) setBacksound(current); }}>
                  {repeat === "one" ? <Repeat1 size={20} /> : <Repeat size={20} />}
                </button>
              </div>
              <div className="mt-4 border-t border-raised pt-4"><Slider label={t("settings.music_volume")} showLabel value={volume} max={100} text={`${volume}%`} onChange={setVolume} /></div>
            </section>
          )}

          {problem && <p role="alert" className="anim-shake rounded-lg bg-danger/14 p-3 text-[14px] text-danger">{t(`music.problem_${problem}`)}</p>}

          <section className="flex items-center gap-3">
            <FolderOpen size={20} className="flex-none text-soft" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{folder?.label ?? t("music.no_folder")}</p>
              <p className="tabular text-[13px] text-muted">{scanning ? t("music.scanning") : folder ? t("music.count", { n: tracks.length }) : t("music.folder_hint")}</p>
            </div>
            <button className={`btn flex-none ${folder ? "btn-side" : "btn-main"}`} onClick={choose}>{t(folder ? "music.change" : "music.pick")}</button>
          </section>

          {folder && !scanning && !problem && tracks.length === 0 && <p className="text-soft">{t(isTauri() ? "music.empty" : "music.web_repick")}</p>}
          {tracks.length > 0 && (
            <section>
              <p className="mb-2 text-[13px] text-muted">{t(shuffle ? "music.order_shuffle" : "music.order_hint")}</p>
              <TrackList />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
