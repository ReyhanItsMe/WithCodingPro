import type { Track } from "../../src/lib/types";

export const tracks: Track[] = [
  { id: "web", name: "Web Dasar", about: "HTML dan CSS: struktur serta tampilan halaman.", ready: true },
  { id: "frontend", name: "Frontend", about: "JavaScript dari variabel sampai mengolah data.", ready: true },
  { id: "backend", name: "Backend", about: "JSON, validasi input, dan alur request.", ready: true },
  { id: "app", name: "Aplikasi Mobile", about: "Dasar UI mobile dan aplikasi offline.", ready: false },
  { id: "fullstack", name: "Fullstack", about: "Gabungan UI, API, dan database.", ready: false },
  { id: "ai", name: "AI & Data", about: "Python, data, dan dasar machine learning.", ready: false },
  { id: "systems", name: "Systems & CLI", about: "Rust, memori, dan tooling terminal.", ready: false },
  { id: "devops", name: "DevOps & Git", about: "Git, shell, dan otomatisasi rilis.", ready: false },
  { id: "gamedev", name: "Game Dev", about: "Loop permainan dan canvas.", ready: false },
  { id: "security", name: "Cybersecurity", about: "Validasi input dan celah umum.", ready: false },
];
