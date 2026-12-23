# Design System & Guidelines — WithCodingPro

| Informasi Dokumen | Detail |
| :--- | :--- |
| **Produk** | WithCodingPro |
| **Versi Dokumen** | `1.0.0` |
| **Tema Utama** | **Graphite Dark Night** (berbasis palet 7 tingkat grafit) |
| **Sumber Font** | **Google Fonts** *(di-bundle lokal agar 100% offline-first)* |
| **Fokus Utama** | UI tenang & bebas distraksi • **Color text kode wajib mengikuti bahasa pemrograman** |
| **Terkait** | [PRD.md](./PRD.md) • [README.md](./README.md) |

---

## 1. Filosofi Desain: *Graphite Dark Night*

WithCodingPro mengadopsi prinsip **"UI Tenang, Kode Hidup"**:

> Antarmuka (*chrome*, kartu, navigasi, border) menggunakan palet **7 shade Graphite** yang netral, halus, dan tidak melelahkan mata. Karena UI tidak ramai oleh warna dekoratif, **setiap warna yang muncul langsung memiliki makna** — khususnya untuk **syntax highlighting bahasa pemrograman**, **penanda latihan interaktif (`fix`, `delete`, `replace`, `fill_blank`)**, serta **status progres & pencapaian**.

### Prinsip Utama
1. **Nyaman untuk Sesi Panjang**: Menghindari hitam pekat `#000000` + putih menyilaukan `#FFFFFF` sebagai warna default guna mengurangi *halation* (efek silau pada mata).
2. **Ringan & Hemat Performa**: Kedalaman (*elevation*) dibangun dari transisi lapisan warna grafit + garis border tipis, bukan *blur* atau *drop shadow* berat — tetap mulus di HP Android 32-bit/64-bit RAM 4 GB.
3. **Kontras Jelas & Aksesibel**: Seluruh teks baca memenuhi standar minimal **WCAG AA (≥ 4.5:1)** dan sebagian besar melampaui **AAA (≥ 7:1)**.
4. **Ramah Layar Sentuh & Desktop**: Tata letak responsif dengan area sentuh minimal `44×44 px` di HP dan mode layar terbelah (*split-pane*) di Desktop.

---

## 2. Warna Utama (Palet 7 Tingkat *Graphite*)

Warna dasar antarmuka diambil langsung dari referensi palet **Graphite**:

| Token CSS | Hex | Nama Shade | Fungsi Utama di WithCodingPro | Kontras vs `#F2F2F5` / Catatan |
| :--- | :--- | :--- | :--- | :--- |
| `--graphite-950` | `#0E0E10` | Deep Graphite | **Latar utama aplikasi (*canvas*)** & latar editor kode fokus. | `17.26:1` (AAA) |
| `--graphite-900` | `#232327` | Charcoal Surface | **Kartu materi**, sidebar, bottom navbar, modal, panel penjelasan. | `14.01:1` (AAA) |
| `--graphite-800` | `#3E3E45` | Slate Graphite | Surface aktif/hover, toolbar editor, chip terpilih, tombol sekunder, header tab. | `9.49:1` (AAA) |
| `--graphite-600` | `#63636E` | Steel Gray | Border pemisah tipis, ikon non-aktif, garis *line number*, *scrollbar*, state *disabled*. | `3.25:1` vs `#0E0E10` *(khusus elemen UI non-teks / dekoratif)* |
| `--graphite-400` | `#9A9AA6` | Cool Ash Gray | Teks sekunder, metadata (estimasi waktu/level), *placeholder*, komentar kode (*italic*). | `6.93:1` vs `#0E0E10` / `5.63:1` vs `#232327` (AA+) |
| `--graphite-200` | `#C9C9D2` | Silver Mist | Sub-judul, label UI, ikon aktif sekunder, teks navigasi tidak terpilih. | `11.73:1` vs `#0E0E10` / `9.52:1` vs `#232327` (AAA) |
| `--graphite-50` | `#F2F2F5` | Crisp Ice White | **Teks utama**, judul halaman, angka statistik, tombol kontras tinggi (*primary button*). | Teks utama (tanpa silau `#FFFFFF`) |

### Hierarki Lapisan (*Surface Elevation*)
- **Level 0 — Canvas**: `#0E0E10` (area paling belakang & fokus membaca/coding)
- **Level 1 — Surface**: `#232327` + border `1px solid #3E3E45` (kartu modul, panel samping)
- **Level 2 — Elevated**: `#3E3E45` (hover kartu, input aktif, dropdown, *coding keyboard bar*)
- **Optional — Editor Inset**: `#17171B` *(transisi halus di antara `#0E0E10` dan `#232327` jika area editor berada di dalam kartu `#232327`)*

### Pemakaian Warna Tombol Utama (Tetap Minimalis & Tajam)
- **Primary CTA** (mis. *"Mulai Belajar"*, *"Cek Jawaban"*): Latar `#F2F2F5`, teks `#0E0E10` (kontras `17.26:1`), hover `#C9C9D2`.
- **Secondary Button**: Latar `#3E3E45`, teks `#F2F2F5`, border `1px solid #63636E`.
- **Ghost Button**: Transparan, teks `#C9C9D2`, hover latar `#232327`.
- **Destructive / Reset**: Border `#FB7185`, teks `#FB7185`, hover latar `rgba(251, 113, 133, 0.14)`.

---

## 3. Warna Semantik & Status (Hemat, Jelas, Bermakna)

Digunakan hanya untuk memberi umpan balik kepada pengguna (bukan hiasan):

| Token | Hex | Background Lembut | Kontras di `#0E0E10` | Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| `--status-success` | `#4ADE80` | `rgba(74, 222, 128, 0.12)` | `11.07:1` | Jawaban benar, materi selesai, tes lulus, status online/terbaru |
| `--status-info` | `#60A5FA` | `rgba(96, 165, 250, 0.12)` | `7.59:1` | Informasi sistem, izin transparan, tautan, update tersedia |
| `--status-warning` | `#FCD34D` | `rgba(252, 211, 77, 0.12)` | `13.37:1` | Hint, streak harian, mode ganti kode (`replace`), peringatan ringan |
| `--status-danger` | `#FB7185` | `rgba(251, 113, 133, 0.12)` | `7.17:1` | Error sintaks/logika, kode yang wajib diperbaiki (`fix`) atau dihapus (`delete`) |

### Warna Kelangkaan Achievement (Badges)
| Tingkat | Warna Utama | Warna Latar Lembut |
| :--- | :--- | :--- |
| **Perunggu** | `#D6A16B` | `rgba(214, 161, 107, 0.14)` |
| **Perak** | `#C9C9D2` | `rgba(201, 201, 210, 0.14)` |
| **Emas** | `#FCD34D` | `rgba(252, 211, 77, 0.14)` |
| **Legendaris** | `#C4A7F7` | `rgba(196, 167, 247, 0.16)` |

---

## 4. Tipografi (Google Fonts — Offline-First)

Seluruh font berasal dari **Google Fonts**, namun **di-bundle lokal** ke dalam build (via paket `@fontsource` atau file `.woff2` subset `latin` + `latin-ext`) agar aplikasi **tetap tampil 100% konsisten saat offline**.

### Pasangan Font Utama
| Peran | Font (Google Fonts) | Paket / Weight | Alasan Pemilihan |
| :--- | :--- | :--- | :--- |
| **Judul & Brand Accent** | **`Space Grotesk`** | `500`, `600`, `700` | Karakter modern & teknikal untuk heading, angka XP/level, dan judul track. |
| **UI & Materi Baca** | **`Plus Jakarta Sans`** | `400`, `500`, `600`, `700` | Sangat nyaman untuk membaca paragraf Bahasa Indonesia di layar HP & Desktop. |
| **Kode, Terminal & Error** | **`JetBrains Mono`** | `400`, `500`, `600` *(+ italic)* | Pembeda karakter kritis (`0` vs `O`, `1` vs `l` vs `I`), tinggi x-height, mendukung *ligatures* (`=>`, `!=`, `===`). |
| **Fallback Monospace** | **`Fira Code`** *(opsional user)* | `400`, `500` | Pilihan alternatif Google Fonts di menu Pengaturan Editor. |

### Skala Tipografi Responsif

| Gaya | Font Family | Ukuran (Mobile / Desktop) | Line Height | Weight | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display / Hero** | `Space Grotesk` | `26px` / `34px` | `1.20` | `700` | `-0.02em` |
| **H1 (Judul Materi)** | `Space Grotesk` | `22px` / `28px` | `1.25` | `700` | `-0.015em` |
| **H2 (Sub-bagian)** | `Space Grotesk` | `18px` / `21px` | `1.30` | `600` | `-0.01em` |
| **H3 (Judul Kartu)** | `Plus Jakarta Sans` | `16px` / `17px` | `1.35` | `600` | `0` |
| **Body (Penjelasan)** | `Plus Jakarta Sans` | `15px` / `16px` | `1.65` | `400` | `0` |
| **Body Small / Meta** | `Plus Jakarta Sans` | `13px` / `13px` | `1.50` | `500` | `0.01em` |
| **Badge / Caption** | `Plus Jakarta Sans` | `11.5px` / `12px` | `1.20` | `600` | `0.03em` |
| **Code Editor** | `JetBrains Mono` | Default `14px` *(diatur `12px–20px`)* | `1.65` | `400` | `0` |
| **Inline Code** | `JetBrains Mono` | `0.90em` dari teks | `1.40` | `500` | `0` |

### Aturan Keterbacaan
- Lebar maksimum paragraf materi di Desktop: **`68ch`** agar mata tidak lelah berpindah baris.
- `inline code` memakai latar `#232327`, border `1px solid #3E3E45`, radius `6px`, padding `1px 6px`, dan warna teks mengikuti jenis tokennya (bukan abu polos semua).
- Aktifkan `font-variant-numeric: tabular-nums` pada angka **XP**, **streak**, **timer**, dan **nomor baris kode** agar tidak bergoyang saat berubah.
- Sediakan sakelar *Font Ligatures* (`on`/`off`) di Pengaturan Editor karena beberapa pemula lebih mudah membaca `!=` daripada simbol gabungan `≠`.

---

## 5. Sistem *Color Text* & Syntax Highlighting (Wajib Berwarna per Bahasa)

Di dalam **WithCodingPro**, teks kode **wajib selalu berwarna** — baik di **blok contoh materi**, **inline snippet**, **layar troubleshooting**, maupun **editor latihan interaktif**. Warna dirancang *soft-pastel* yang jelas di atas latar `#0E0E10` / `#17171B` tanpa menyilaukan mata.

### 5.1 Palet Dasar Token Kode (Universal)

| Token Syntax | Warna Hex | Kontras vs `#0E0E10` | Gaya | Contoh Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| **Keyword / Control** | `#C4A7F7` *(Soft Lavender)* | `9.38:1` | `medium` | `const`, `let`, `fn`, `def`, `if`, `return`, `async`, `SELECT` |
| **Function / Method** | `#7CC4FA` *(Sky Blue)* | `10.22:1` | `normal` | `console.log`, `fetch()`, `println!`, `map()` |
| **String / Char** | `#86EFAC` *(Soft Mint)* | `13.73:1` | `normal` | `"Halo Dunia"`, `'id-ID'`, template literal |
| **Number / Boolean / Const** | `#FDBA74` *(Warm Peach)* | `11.43:1` | `normal` | `42`, `3.14`, `true`, `false`, `null`, `None` |
| **Type / Class / Struct** | `#67E8F9` *(Soft Cyan)* | `13.30:1` | `normal` | `String`, `Vec<T>`, `Promise`, `UserProps`, `INTEGER` |
| **Tag (HTML / JSX / XML)** | `#F472B6` *(Soft Rose Pink)* | `7.28:1` | `normal` | `<div>`, `<Button>`, `<section>`, `</main>` |
| **Attribute / Property / Key** | `#FCD34D` *(Soft Amber)* | `13.37:1` | `normal` | `className`, `href`, `color`, `"id"`, `self.name` |
| **Operator / Punctuation** | `#A5B4FC` *(Soft Periwinkle)* | `9.67:1` | `normal` | `=>`, `===`, `!=`, `::`, `&&`, `->`, `?` |
| **Variable / Identifier** | `#F2F2F5` *(Crisp Ice White)* | `17.26:1` | `normal` | `username`, `totalXp`, `result` |
| **Comment** | `#9A9AA6` *(Cool Ash Gray)* | `6.93:1` | `italic` | `// catatan`, `# komentar`, `/* penjelasan */` |
| **Regex / Escape / Special** | `#FB7185` *(Coral Rose)* | `7.17:1` | `normal` | `\n`, `\d+`, `$var`, `!` macro suffix |

### 5.2 Pemetaan Warna Spesifik per Bahasa Pemrograman

Agar pengguna langsung terbiasa membaca struktur unik tiap bahasa:

| Bahasa | Keyword | Nama Tag / Dekorator | Tipe / Built-in | Properti / Key | String | Angka / Bool | Komentar |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **JavaScript / TypeScript / JSX** | `#C4A7F7` (`const`, `export`, `await`) | `#F472B6` (`<Card />`) | `#67E8F9` (`string`, `Array`) | `#FCD34D` (prop/object key) | `#86EFAC` | `#FDBA74` | `#9A9AA6` *italic* |
| **HTML** | `#C4A7F7` (`<!DOCTYPE>`) | `#F472B6` (`<div>`, `<a>`) | `#67E8F9` (entity `&amp;`) | `#FCD34D` (`class`, `id`, `src`) | `#86EFAC` | `#FDBA74` | `#9A9AA6` *italic* |
| **CSS / Tailwind** | `#C4A7F7` (`@media`, `@theme`) | `#F472B6` (selector `.card`, `h1`) | `#67E8F9` (pseudo `:hover`) | `#7CC4FA` (property `display`) | `#86EFAC` | `#FDBA74` (`16px`, `#0E0E10`) | `#9A9AA6` *italic* |
| **Python** | `#C4A7F7` (`def`, `import`, `with`) | `#FCD34D` (`@dataclass`) | `#67E8F9` (`int`, `list`, `self`) | `#7CC4FA` (method) | `#86EFAC` | `#FDBA74` (`True`, `None`) | `#9A9AA6` *italic* |
| **Rust** | `#C4A7F7` (`fn`, `let`, `mut`, `match`) | `#FCD34D` (`#[derive(...)]`) | `#67E8F9` (`String`, `Result`, `Option`) | `#A5B4FC` (lifetime `'a`, `&mut`) | `#86EFAC` | `#FDBA74` (`0usize`, `true`) | `#9A9AA6` *italic* |
| **SQL** | `#C4A7F7` (`SELECT`, `FROM`, `WHERE`) | `#7CC4FA` (`COUNT()`, `SUM()`) | `#67E8F9` (`INTEGER`, `TEXT`) | `#FCD34D` (nama kolom/alias) | `#86EFAC` | `#FDBA74` | `#9A9AA6` *italic* |
| **JSON / TOML / YAML** | `#C4A7F7` (`[package]`) | `#F472B6` (header section) | `#67E8F9` (boolean/null) | `#7CC4FA` (nama *key*) | `#86EFAC` | `#FDBA74` | `#9A9AA6` *italic* |
| **Shell / Bash** | `#C4A7F7` (`if`, `for`, `export`) | `#7CC4FA` (`cargo`, `git`, `npm`) | `#FCD34D` (flag `--apk`, `-m`) | `#FB7185` (`$VAR`, `${TAG}`) | `#86EFAC` | `#FDBA74` | `#9A9AA6` *italic* |

### 5.3 Penanda Warna Khusus Mode Latihan & *Troubleshooting* (`FIX`, `DELETE`, `REPLACE`, `FILL`)

Selain syntax highlighting bahasa, area kode yang menjadi misi latihan **wajib diberi tanda visual jelas** agar pengguna tidak menebak-nebak mana bagian yang sedang diuji:

| Mode / Status Kode | Warna Teks / Aksen | Latar Baris / Highlight | Gaya Tambahan | Badge Kecil |
| :--- | :--- | :--- | :--- | :--- |
| **`fix_bug` (Wajib Diperbaiki)** | `#FB7185` | `rgba(251, 113, 133, 0.14)` | Garis bawah bergelombang (`wavy`) `#FB7185` | `FIX` *(merah-rose)* |
| **`delete_code` (Hapus Kode)** | `#FB7185` | `rgba(251, 113, 133, 0.12)` | `line-through` lembut + ikon `×` di gutter | `HAPUS` |
| **`replace_code` (Ganti Kode)** | `#FCD34D` | `rgba(252, 211, 77, 0.13)` | Border kiri `3px solid #FCD34D` | `GANTI` |
| **`fill_blank` (Isi Kosong `___`)** | `#60A5FA` | `rgba(96, 165, 250, 0.14)` | Border `1px dashed #60A5FA`, radius `4px` | `ISI` |
| **Baris Benar / Lulus Tes** | `#4ADE80` | `rgba(74, 222, 128, 0.12)` | Border kiri `3px solid #4ADE80` | `OK` |
| **Diff Tambah (`+`)** | `#86EFAC` | `rgba(74, 222, 128, 0.12)` | Simbol `+` di gutter kiri | `+` |
| **Diff Hapus (`-`)** | `#FB7185` | `rgba(251, 113, 133, 0.12)` | Simbol `-` di gutter kiri | `-` |
| **Petunjuk / Sorotan Hint** | `#FCD34D` | `rgba(252, 211, 77, 0.08)` | Pulse lembut 1x saat hint dibuka | `HINT` |

> **Label Bahasa di Header Code Block**: Setiap blok kode selalu memiliki bar header tipis (`#232327`) menampilkan nama bahasa + titik warna identitasnya (mis. `JS` `#FCD34D`, `TS` `#60A5FA`, `RS` `#FDBA74`, `PY` `#7CC4FA`, `HTML` `#F472B6`, `CSS` `#C4A7F7`, `SQL` `#67E8F9`), tombol **Salin**, dan tombol **Coba di Editor**.

### 5.4 Contoh Kata Kunci Berwarna di Dalam Penjelasan Teks
Dalam paragraf penjelasan & troubleshooting, kata status juga diberi warna ringan agar mudah dipindai:
- Kata error/perbaikan (`ERROR`, `FIX`, `SyntaxError`) → teks `#FB7185` + pill `rgba(251, 113, 133, 0.14)`
- Kata tindakan ganti/peringatan (`GANTI`, `WARN`, `DEPRECATED`) → teks `#FCD34D` + pill `rgba(252, 211, 77, 0.14)`
- Kata hasil benar/lulus (`BERHASIL`, `FIXED`, `OK`) → teks `#4ADE80` + pill `rgba(74, 222, 128, 0.14)`
- Kata pengisian/tips (`ISI`, `TIP`, `OFFLINE`) → teks `#60A5FA` + pill `rgba(96, 165, 250, 0.14)`

---

## 6. Implementasi CSS Tokens & CodeMirror 6

### 6.1 `tokens.css` (Siap Pakai untuk Tailwind v4 / React)

```css
:root,
[data-theme="dark-night"] {
  /* === Graphite 7-Shade Base Palette === */
  --graphite-950: #0E0E10;
  --graphite-900: #232327;
  --graphite-800: #3E3E45;
  --graphite-600: #63636E;
  --graphite-400: #9A9AA6;
  --graphite-200: #C9C9D2;
  --graphite-50:  #F2F2F5;

  /* === Surface & Text Semantics === */
  --bg-canvas:   var(--graphite-950);
  --bg-editor:   #17171B;
  --bg-surface:  var(--graphite-900);
  --bg-elevated: var(--graphite-800);
  --border-subtle: var(--graphite-800);
  --border-strong: var(--graphite-600);

  --text-primary:   var(--graphite-50);
  --text-secondary: var(--graphite-200);
  --text-muted:     var(--graphite-400);
  --text-disabled:  var(--graphite-600);

  /* === Minimal UI Status === */
  --status-success: #4ADE80;
  --status-info:    #60A5FA;
  --status-warning: #FCD34D;
  --status-danger:  #FB7185;

  /* === Typography (Google Fonts Bundled Offline) === */
  --font-display: "Space Grotesk", system-ui, sans-serif;
  --font-sans:    "Plus Jakarta Sans", system-ui, sans-serif;
  --font-mono:    "JetBrains Mono", "Fira Code", ui-monospace, monospace;

  /* === Code Syntax Tokens === */
  --syntax-keyword:  #C4A7F7;
  --syntax-function: #7CC4FA;
  --syntax-string:   #86EFAC;
  --syntax-number:   #FDBA74;
  --syntax-type:     #67E8F9;
  --syntax-tag:      #F472B6;
  --syntax-attr:     #FCD34D;
  --syntax-operator: #A5B4FC;
  --syntax-var:      #F2F2F5;
  --syntax-comment:  #9A9AA6;
  --syntax-special:  #FB7185;

  /* === Practice & Diff Highlights === */
  --practice-fix-bg:     rgba(251, 113, 133, 0.14);
  --practice-replace-bg: rgba(252, 211, 77, 0.13);
  --practice-fill-bg:    rgba(96, 165, 250, 0.14);
  --practice-ok-bg:      rgba(74, 222, 128, 0.12);

  /* === Radius & Spacing === */
  --radius-sm: 6px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-pill: 9999px;
}
```

### 6.2 Pemetaan *HighlightStyle* CodeMirror 6 (Ringkas)

```ts
import { HighlightStyle } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";

export const withCodingProHighlight = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.modifier], color: "#C4A7F7", fontWeight: "500" },
  { tag: [t.function(t.variableName), t.macroName], color: "#7CC4FA" },
  { tag: [t.string, t.special(t.string)], color: "#86EFAC" },
  { tag: [t.number, t.bool, t.null, t.atom], color: "#FDBA74" },
  { tag: [t.typeName, t.className, t.namespace], color: "#67E8F9" },
  { tag: [t.tagName], color: "#F472B6" },
  { tag: [t.attributeName, t.propertyName], color: "#FCD34D" },
  { tag: [t.operator, t.punctuation, t.separator], color: "#A5B4FC" },
  { tag: [t.variableName, t.definition(t.variableName)], color: "#F2F2F5" },
  { tag: [t.comment, t.lineComment, t.blockComment], color: "#9A9AA6", fontStyle: "italic" },
  { tag: [t.regexp, t.escape, t.invalid], color: "#FB7185" },
]);
```

---

## 7. Layout, Navigasi, & Pola Komponen

### 7.1 Struktur Responsif
- **Mobile (`< 768px`)**:
  - **Bottom Navigation Bar** (4–5 tab utama: *Beranda*, *Jalur*, *Latihan/Sandbox*, *Profil*, *Lainnya*).
  - Mode latihan memakai tab cepat **`Materi` | `Editor` | `Hasil`**.
  - **Coding Keyboard Toolbar** menempel di atas keyboard virtual (`{ } ( ) [ ] ; => != == "" '' / < > Tab`).
- **Tablet & Desktop (`≥ 768px` / `≥ 1024px`)**:
  - **Sidebar kiri ringkas** (`240px`, bisa *collapse* ke `68px`).
  - Mode latihan memakai **Split Pane** (*Panel Materi & Troubleshooting* di kiri, *CodeMirror 6 Editor + Console/Preview* di kanan).

### 7.2 Spacing & Border Radius
- Skala jarak berbasis **4px / 8px**: `4`, `8`, `12`, `16`, `24`, `32`, `48`.
- Border radius konsisten: Input/Tombol kecil (`8px`), Kartu Materi & Code Block (`12px`), Modal/Bottom Sheet (`16px`), Chip/Badge/Progress Bar (`9999px`).

### 7.3 Motion & Umpan Balik
- Transisi cepat & tenang: `150ms cubic-bezier(0.2, 0.8, 0.2, 1)`.
- Tidak ada animasi berat yang menguras baterai HP: gerak hanya memakai `transform` dan `opacity`.
- Perpindahan halaman, kartu yang muncul saat digulir, panel, tab, jawaban benar/salah, angka statistik, dan status memuat memakai kelas animasi di `src/styles.css`.
- Menu pilihan, tanggal, dan dialog memakai komponen sendiri (`src/components/Select.tsx`), bukan bawaan sistem.
- Banner kategori berukuran 1280×480 (8:3), WebP, di bawah 80 KB, disimpan di `public/banners/`.
- Sakelar **Animasi** di Pengaturan mematikan semuanya.
- Wajib menghormati preferensi sistem `prefers-reduced-motion: reduce`.
- Saat *achievement* terbuka: *toast card* elegan berbingkai warna tingkat kelangkaan (tanpa popup penuh yang mengganggu ritme coding).

---

## 8. Aksesibilitas & Rencana Tema Tambahan

- **Aksesibilitas**:
  - Kontras teks ≥ `4.5:1` di seluruh komponen interaktif.
  - Tidak mengandalkan warna saja: setiap penanda `FIX`, `HAPUS`, `GANTI`, `ISI`, dan `OK` **selalu disertai label teks/ikon** (ramah buta warna).
  - Fokus keyboard (`:focus-visible`) menggunakan ring `2px solid #F2F2F5` dengan offset `2px`.
- **Tema Opsional Fase Lanjut**:
  - **Graphite Dark Night** *(Default)* — `#0E0E10`–`#F2F2F5`
  - **OLED Midnight** — latar utama `#000000` untuk hemat baterai layar AMOLED
  - **Warm Night** — nuansa hangat rendah cahaya biru untuk belajar larut malam
