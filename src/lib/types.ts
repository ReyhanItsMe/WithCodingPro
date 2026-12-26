export type Lang = "javascript" | "html" | "css" | "json" | "jsx" | "tsx" | "php" | "go" | "rust" | "java" | "cpp" | "sql" | "bash" | "powershell" | "cmd" | "yaml" | "ini" | "nginx" | "dockerfile" | "xml" | "python" | "text";
/** Pustaka yang dimuat di pratinjau materi. */
export type Lib = "bootstrap" | "tailwind" | "react" | "react-tailwind" | "node";
export type Mode = "fill_blank" | "replace_code" | "delete_code" | "fix_bug" | "scratch";
export type DeviceMode = "mobile" | "desktop" | "both";

export type Check =
  | { kind: "console"; lines: string[] }
  | { kind: "expr"; expr: string; equals: unknown; label: string }
  | { kind: "dom"; selector: string; label: string; count?: number; text?: string; attr?: [string, string?] }
  | { kind: "css"; selector: string; prop: string; values: string[]; label: string }
  /** Kelas `name` harus menghasilkan CSS yang memuat `pattern` jika disusun dengan CSS jawaban. */
  | { kind: "tailwind"; name: string; pattern: string; label: string }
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
  /** Berkas yang sudah ada saat latihan Node.js dijalankan. */
  files?: Record<string, string>;
  /** HTML pendamping untuk latihan CSS, atau halaman tempat latihan JavaScript dan React berjalan. */
  html?: string;
}

export type Block =
  | { t: "p"; text: string }
  | { t: "h"; text: string }
  | { t: "code"; lang: Lang; code: string; /** Keluaran saat dijalankan di komputer. */ out?: string }
  /** HTML, bisa dengan CSS, yang langsung ditampilkan hasilnya. `widths` adalah pilihan lebar layar dalam piksel. */
  | { t: "demo"; code: string; css?: string; widths?: number[] }
  /** JavaScript dan keluaran konsolnya. */
  | { t: "run"; code: string; out: string }
  /** JavaScript yang berjalan di halaman contoh. */
  | { t: "live"; js: string; html: string; css?: string; /** Kode React. */ react?: "jsx" | "tsx" }
  /** Potongan kode dan penjelasannya. */
  | { t: "parts"; items: [string, string][] }
  | { t: "list"; items: string[]; ordered?: boolean }
  | { t: "note"; text: string }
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
  /** ID kategori. Tanpa ini, kategori dicari lewat `has`. */
  category?: string;
  lib?: Lib;
  /** Bab di halaman kategori. */
  chapter?: string;
  /** Bacaan asli yang dipakai menyusun materi. */
  sources?: { label: string; url: string }[];
}

export interface Track {
  id: string;
  name: string;
  about: string;
  ready: boolean;
}

export interface Category {
  id: string;
  name: string;
  about: string;
  /** Gambar 8:3 di folder `public`. */
  banner?: string;
  /** Id kategori yang harus dikuasai dulu. Kosong berarti terbuka dari awal. */
  needs?: string[];
  /** Untuk materi yang tidak menyebut kategorinya sendiri. */
  has?: (lesson: Lesson) => boolean;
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

export type ToolCategory = "editor" | "terminal" | "files" | "git" | "runtime" | "api" | "notes";
export type ToolSourceKind = "playstore" | "fdroid" | "github" | "official";

export interface ToolSource {
  kind: ToolSourceKind;
  label: string;
  url: string;
}

export interface ToolItem {
  id: string;
  name: string;
  category: ToolCategory;
  device: DeviceMode;
  latestVersion: string;
  checkedAt: string;
  summary: string;
  why: string;
  note?: string;
  sources: ToolSource[];
}

export interface ProjectIdea {
  id: string;
  track: string;
  level: "beginner" | "intermediate";
  title: string;
  summary: string;
  device: DeviceMode;
  estimatedHours: string;
  /** ID materi yang harus dikuasai terlebih dahulu. */
  prerequisites: string[];
  features: string[];
  /** Jika terhubung ke proyek terpandu yang bisa langsung dibuat di app. */
  guidedProjectId?: string;
}

