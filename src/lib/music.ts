import { convertFileSrc, invoke, isTauri } from "@tauri-apps/api/core";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { mergeOrder, shuffleFrom, step, type Track } from "./playlist";

export interface Folder {
  id: string;
  label: string;
}
type Problem = "folder" | "file";

interface Saved {
  /** Putar lagu latar saat aplikasi dibuka. */
  enabled: boolean;
  folder: Folder | null;
  order: string[];
  /** Lagu yang dikeluarkan pengguna dari daftar putar. File aslinya tidak disentuh. */
  hidden: string[];
  current: string | null;
  shuffle: boolean;
  /** `one` berarti satu lagu dipakai sebagai backsound dan diulang terus. */
  repeat: "all" | "one";
  volume: number;
}
interface MusicState extends Saved {
  /** Lagu di daftar putar. */
  tracks: Track[];
  /** Semua lagu di folder, termasuk yang dikeluarkan. */
  found: Track[];
  playing: boolean;
  loading: boolean;
  scanning: boolean;
  problem: Problem | null;
}

const saved: Saved = { enabled: false, folder: null, order: [], hidden: [], current: null, shuffle: false, repeat: "all", volume: 40 };

/** Disimpan terpisah dari progres karena lokasi folder hanya berlaku di perangkat ini. */
export const useMusic = create<MusicState>()(
  persist((): MusicState => ({ ...saved, tracks: [], found: [], playing: false, loading: false, scanning: false, problem: null }), {
    name: "withcodingpro-music",
    version: 1,
    storage: createJSONStorage(() => localStorage),
    partialize: ({ enabled, folder, order, hidden, current, shuffle, repeat, volume }): Saved => ({ enabled, folder, order, hidden, current, shuffle, repeat, volume }),
  }),
);
const get = useMusic.getState;
const set = useMusic.setState;

let audio: HTMLAudioElement | null = null;
let url = "";
let loaded: string | null = null;
let ticket = 0;
let failures = 0;
let queue: string[] = [];
let pausedByHide = false;
/** Pratinjau di browser biasa: file hanya bisa dibaca selama halaman terbuka. */
const webFiles = new Map<string, File>();

const upcoming = () => {
  const { order, shuffle, current } = get();
  if (!shuffle) return order;
  if (queue.length !== order.length || queue.some((id) => !order.includes(id))) queue = shuffleFrom(order, current);
  return queue;
};

function player(): HTMLAudioElement {
  if (audio) return audio;
  audio = new Audio();
  audio.volume = get().volume / 100;
  audio.addEventListener("play", () => set({ playing: true, problem: null }));
  audio.addEventListener("pause", () => set({ playing: false }));
  audio.addEventListener("ended", () => {
    if (get().repeat === "one" && audio) {
      audio.currentTime = 0;
      void audio.play().catch(() => undefined);
    } else skip(1);
  });
  return audio;
}
export const audioElement = (): HTMLAudioElement => player();

async function readTrack(id: string): Promise<Blob> {
  const file = webFiles.get(id);
  if (file) return file;
  const response = await fetch(convertFileSrc(id, "music"));
  if (!response.ok) throw new Error(await response.text());
  const type = { mp3: "audio/mpeg", m4a: "audio/mp4", ogg: "audio/ogg", wav: "audio/wav" }[id.split(".").pop()?.toLowerCase() ?? ""];
  return new Blob([await response.arrayBuffer()], { type: type ?? "audio/mpeg" });
}

/** WebView menolak suara sebelum ada sentuhan pertama, jadi pemutaran dicoba lagi setelahnya. */
function playAfterTouch() {
  const retry = () => {
    window.removeEventListener("pointerup", retry);
    window.removeEventListener("keydown", retry);
    if (get().enabled && !get().playing) void resume();
  };
  window.addEventListener("pointerup", retry);
  window.addEventListener("keydown", retry);
}

async function start(el: HTMLAudioElement): Promise<void> {
  try {
    await el.play();
    failures = 0;
  } catch (error) {
    const name = error instanceof DOMException ? error.name : "";
    if (name === "NotAllowedError") playAfterTouch();
    else if (name !== "AbortError") throw error;
  }
}

export async function play(id: string): Promise<void> {
  const el = player();
  const mine = ++ticket;
  set({ current: id, loading: true, problem: null });
  try {
    if (loaded !== id) {
      el.pause();
      const blob = await readTrack(id);
      if (mine !== ticket) return;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(blob);
      el.src = url;
      loaded = id;
    }
    await start(el);
  } catch {
    if (mine !== ticket) return;
    loaded = null;
    // Lewati lagu rusak, tetapi berhenti jika beberapa lagu berturut-turut gagal.
    failures += 1;
    if (get().repeat === "all" && failures < Math.min(3, get().order.length)) return skip(1);
    failures = 0;
    set({ problem: "file", playing: false });
  } finally {
    if (mine === ticket) set({ loading: false });
  }
}

export async function resume(): Promise<void> {
  const { current, order } = get();
  const id = current && order.includes(current) ? current : upcoming()[0];
  if (id) await play(id);
}
export function pause(): void {
  ticket += 1;
  set({ loading: false });
  audio?.pause();
}
export const toggle = (): void => (get().playing ? pause() : void resume());

export function skip(direction: 1 | -1): void {
  const id = step(upcoming(), get().current, direction);
  if (!id) return;
  if (id === loaded && audio) audio.currentTime = 0;
  void play(id);
}

export function setVolume(volume: number): void {
  set({ volume });
  if (audio) audio.volume = volume / 100;
}
export function setShuffle(shuffle: boolean): void {
  queue = shuffle ? shuffleFrom(get().order, get().current) : [];
  set({ shuffle });
}
export function setEnabled(enabled: boolean): void {
  set({ enabled });
  if (enabled) void resume();
  else pause();
}
/** `null`: semua lagu bergiliran. Selain itu satu lagu diputar berulang. */
export function setBacksound(id: string | null): void {
  set({ repeat: id ? "one" : "all" });
  if (!id) return;
  if (get().enabled || get().playing) void play(id);
  else set({ current: id });
}

function applyTracks(found: Track[]): void {
  const hidden = get().hidden;
  const tracks = found.filter((x) => !hidden.includes(x.id));
  const order = mergeOrder(get().order, tracks);
  const current = get().current;
  const kept = current !== null && order.includes(current);
  if (!kept && loaded) {
    pause();
    loaded = null;
  }
  set({ found, tracks, order, current: kept ? current : null, repeat: kept ? get().repeat : "all", problem: null });
}

/** Mengeluarkan lagu dari daftar putar. Jika sedang diputar, lanjut ke lagu berikutnya. */
export function removeTrack(id: string): void {
  const { current, playing, tracks, order, hidden, repeat } = get();
  const next = current === id ? step(upcoming(), id, 1) : null;
  const active = current === id;
  if (active) {
    pause();
    loaded = null;
    audio?.removeAttribute("src");
    audio?.load();
  }
  set({
    hidden: [...hidden, id], tracks: tracks.filter((x) => x.id !== id), order: order.filter((x) => x !== id),
    ...(active ? { current: next === id ? null : next, repeat: "all" as const } : { repeat }),
  });
  if (active && playing && next && next !== id) void play(next);
}
/** Mengembalikan satu lagu ke posisi semula, atau semuanya jika tanpa argumen. */
export function restoreTracks(id?: string, index = 0): void {
  const { hidden, order, found } = get();
  if (id) set({ hidden: hidden.filter((x) => x !== id), order: [...order.slice(0, index), id, ...order.slice(index)] });
  else set({ hidden: [] });
  applyTracks(found);
}

export async function rescan(): Promise<void> {
  const folder = get().folder;
  if (!folder || !isTauri()) return;
  set({ scanning: true });
  try {
    applyTracks(await invoke<Track[]>("music_scan", { folder: folder.id }));
  } catch {
    // Urutan tetap disimpan, misalnya saat kartu SD sedang dilepas.
    set({ tracks: [], found: [], problem: "folder" });
  } finally {
    set({ scanning: false });
  }
}

/** Mengembalikan false jika pengguna membatalkan. */
export async function pickFolder(): Promise<boolean> {
  if (!isTauri()) return pickInBrowser();
  try {
    const folder = await invoke<Folder | null>("music_pick");
    if (!folder) return false;
    if (folder.id !== get().folder?.id) set({ order: [], hidden: [] });
    set({ folder });
    await rescan();
    return true;
  } catch {
    set({ problem: "folder" });
    return false;
  }
}

function pickInBrowser(): Promise<boolean> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.webkitdirectory = true;
    input.oncancel = () => resolve(false);
    input.onchange = () => {
      const files = Array.from(input.files ?? []).filter((f) => /\.(mp3|m4a|ogg|wav)$/i.test(f.name));
      webFiles.clear();
      for (const file of files) webFiles.set(file.webkitRelativePath, file);
      const label = input.files?.[0]?.webkitRelativePath.split("/")[0] ?? "";
      if (label !== get().folder?.id) set({ order: [], hidden: [] });
      set({ folder: { id: label, label } });
      applyTracks(files.map((f) => ({ id: f.webkitRelativePath, name: f.name })));
      resolve(true);
    };
    input.click();
  });
}

let restored: Promise<void> = Promise.resolve();
/** Dipanggil sekali saat aplikasi dibuka. */
export function restoreMusic(): Promise<void> {
  if (/android|iphone|ipad/i.test(navigator.userAgent)) {
    // Di HP, musik berhenti saat aplikasi ditinggalkan dan lanjut saat dibuka lagi.
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        pausedByHide = get().playing;
        if (pausedByHide) pause();
      } else if (pausedByHide) {
        pausedByHide = false;
        void resume();
      }
    });
  }
  restored = rescan();
  return restored;
}
/** Menunggu folder selesai dibaca, walaupun layar pembuka sudah ditutup lebih dulu. */
export async function autoplay(): Promise<void> {
  await restored;
  if (get().enabled && get().tracks.length > 0 && !get().playing) await resume();
}
