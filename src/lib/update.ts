import changelog from "../../CHANGELOG.md?raw";
import { APP_VERSION, compareVersions, deviceInfo, REPO, type DeviceInfo } from "./native";
import { dayKey } from "./progress";

export interface NoteGroup { title: string; items: string[] }
export interface VersionNotes { version: string; groups: NoteGroup[] }
export interface Update { version: string; url: string; notes: VersionNotes[] }
interface Release { tag_name: string; draft: boolean; prerelease: boolean; body: string | null; assets: { name: string; browser_download_url: string }[] }

const PAGE = `https://github.com/${REPO}/releases/`;

/** Catatan rilis: judul `###` diikuti butir `-`. Baris lain dilewati. */
export function parseNotes(text: string): NoteGroup[] {
  const groups: NoteGroup[] = [];
  for (const line of text.split(/\r?\n/)) {
    const title = /^#{2,4}\s+(.+)/.exec(line)?.[1];
    const item = /^[-*]\s+(.+)/.exec(line)?.[1];
    if (title) groups.push({ title: title.trim(), items: [] });
    else if (item) {
      if (!groups.length) groups.push({ title: "", items: [] });
      groups[groups.length - 1].items.push(item.trim());
    }
  }
  return groups.filter((g) => g.items.length > 0);
}

/** Bagian CHANGELOG.md untuk satu versi. */
export function notesOf(version: string, text: string = changelog): NoteGroup[] {
  const part = text.split(/^## /m).find((x) => x.split(/\s/, 1)[0] === version);
  return part ? parseNotes(part.slice(part.indexOf("\n") + 1)) : [];
}

/** File yang cocok dengan perangkat. APK Android satu file untuk 32-bit dan 64-bit; di Linux ada beberapa jenis paket, jadi pengguna memilih sendiri di halaman rilis. */
function fileFor(release: Release, info: DeviceInfo | null): string | undefined {
  const end = info?.os === "android" ? "-android.apk" : info?.os === "windows" ? "-setup.exe" : undefined;
  const url = end && release.assets.find((x) => x.name.endsWith(end))?.browser_download_url;
  return url && url.startsWith(PAGE) ? url : undefined;
}

/** Versi uji coba hanya ditawarkan kepada yang memang memakai versi uji coba. */
export function pickUpdate(releases: Release[], current: string, info: DeviceInfo | null): Update | null {
  const newer = releases
    .filter((r) => !r.draft && (!r.prerelease || current.includes("-")) && compareVersions(r.tag_name, current) > 0)
    .sort((a, b) => compareVersions(b.tag_name, a.tag_name));
  if (newer.length === 0) return null;
  return {
    version: newer[0].tag_name.replace(/^v/, ""),
    url: fileFor(newer[0], info) ?? `${PAGE}tag/${encodeURIComponent(newer[0].tag_name)}`,
    notes: newer.map((r) => ({ version: r.tag_name.replace(/^v/, ""), groups: parseNotes(r.body ?? "") })).filter((x) => x.groups.length > 0),
  };
}

export async function checkUpdate(): Promise<Update | null> {
  const response = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=20`, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return pickUpdate(await response.json() as Release[], APP_VERSION, await deviceInfo());
}

// Milik perangkat ini, jadi tidak ikut di cadangan.
const LATER = "withcodingpro-update-later";
const SEEN = "withcodingpro-seen-version";

/** "Nanti saja" menunda versi yang sama sampai besok. */
export const postponed = (version: string): boolean => localStorage.getItem(LATER) === `${version} ${dayKey()}`;
export const postpone = (version: string): void => localStorage.setItem(LATER, `${version} ${dayKey()}`);

/** Catatan versi ini, sekali saja setelah aplikasi diperbarui. Pengguna baru tidak melihatnya. */
export function takeWhatsNew(existingUser: boolean): VersionNotes | null {
  if (localStorage.getItem(SEEN) === APP_VERSION) return null;
  localStorage.setItem(SEEN, APP_VERSION);
  const groups = notesOf(APP_VERSION);
  return existingUser && groups.length ? { version: APP_VERSION, groups } : null;
}
