export type Lang = "javascript" | "html" | "css" | "json";
export type Mode = "fill_blank" | "replace_code" | "delete_code" | "fix_bug" | "scratch";
export type DeviceMode = "mobile" | "desktop" | "both";

export type Check =
  | { kind: "console"; lines: string[] }
  | { kind: "expr"; expr: string; equals: unknown; label: string }
  | { kind: "dom"; selector: string; label: string; count?: number; text?: string; attr?: [string, string?] }
  | { kind: "css"; selector: string; prop: string; values: string[]; label: string }
  | { kind: "source"; pattern: string; absent?: boolean; label: string };

export interface Exercise {
  id: string;
  mode: Mode;
  lang: Lang;
  title: string;
  brief: string;
  starter: string;
  solution: string;
  /** Nomor baris (mulai 1) yang ditandai sebagai misi. */
  mark: number[];
  checks: Check[];
  hints: string[];
  xp: number;
  /** HTML pendamping untuk preview latihan CSS. */
  html?: string;
}

export type Block =
  | { t: "p"; text: string }
  | { t: "h"; text: string }
  | { t: "code"; lang: Lang; code: string }
  | { t: "compare"; lang: Lang; bad: string; good: string; why: string };

export interface Trouble {
  message: string;
  meaning: string;
  cause: string;
  fix: string;
}

export interface Lesson {
  id: string;
  track: string;
  lang: Lang;
  level: "beginner" | "intermediate";
  minutes: number;
  title: string;
  summary: string;
  blocks: Block[];
  troubles: Trouble[];
  exercises: Exercise[];
}

export interface Track {
  id: string;
  name: string;
  about: string;
  ready: boolean;
}

export interface Project {
  id: string;
  track: string;
  title: string;
  summary: string;
  fileName: string;
  starter: string;
  steps: { title: string; body: string; sample: string; checks: Check[] }[];
}
