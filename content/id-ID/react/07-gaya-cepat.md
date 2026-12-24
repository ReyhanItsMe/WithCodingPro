# Gaya dan kecepatan
## rx-css-modul | CSS Modules dan pilihan gaya lain | Kelas yang tidak bertabrakan. | 9 | vite-features,tailwind-vite,rx-learn
Semua file CSS yang diimpor bergabung menjadi satu. Kelas `.judul` di `Kartu.css` juga mengenai `.judul` di `Menu.css`. **CSS Modules** mengatasinya dengan membuat nama kelas unik per file.
### Cara memakainya
Beri nama file berakhiran `.module.css`. Vite langsung mengenalinya tanpa pengaturan.
```css
/* Kartu.module.css */
.kartu { padding: 16px; }
.judul { font-weight: 700; }
```
```jsx
// Kartu.jsx
import gaya from "./Kartu.module.css";

export default function Kartu({ nama }) {
  return (
    <article className={gaya.kartu}>
      <h2 className={gaya.judul}>{nama}</h2>
    </article>
  );
}
```
Setelah dibangun, `.kartu` menjadi nama unik seperti `._kartu_4mhtg_1`. `gaya` adalah objek yang memetakan nama aslimu ke nama unik itu.
### Beberapa kelas sekaligus
```jsx
<article className={`${gaya.kartu} ${habis ? gaya.habis : ""}`}>
```
### Memilih cara memberi gaya
: File CSS biasa :: Untuk aturan umum seperti warna dasar, huruf, dan variabel.
: CSS Modules :: Untuk gaya milik satu komponen. Tidak perlu paket tambahan.
: Tailwind CSS :: Kelas kecil langsung di JSX. Cepat untuk tampilan yang konsisten.
: style={{ }} :: Hanya untuk nilai yang dihitung saat berjalan, misalnya lebar grafik.
: Sass :: Pasang `sass-embedded`, lalu pakai file `.scss`.
### Memasang Tailwind di Vite
```bash
npm install tailwindcss @tailwindcss/vite
```
```js
// vite.config.js
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```
```css
/* src/index.css */
@import "tailwindcss";
```
Jangan menyusun nama kelas Tailwind dari potongan, misalnya `bg-${warna}-500`. Tailwind mencari nama lengkap di kodemu, jadi tulis nama utuhnya di sebuah objek.
! undefined muncul sebagai nama kelas | Kelasnya tidak ada di file CSS Modules. | Nama di `gaya.xxx` berbeda dengan yang ada di CSS. | Samakan ejaan dan huruf besarnya.
?? rx-css-modul-impor | isi | Memakai CSS Modules | 20
Impor `Tombol.module.css` sebagai `gaya`, lalu pakai kelas `utama`.
```start
import gaya from "./___";

export default function Tombol({ children }) {
  return <button className={___}>{children}</button>;
}
```
```solve
import gaya from "./Tombol.module.css";

export default function Tombol({ children }) {
  return <button className={gaya.utama}>{children}</button>;
}
```
~ from "./Tombol.module.css" :: Mengimpor file CSS Modules
~ className={gaya.utama} :: Memakai kelas dari objeknya
* Akhiran filenya `.module.css`.
## rx-ukur | Ukur dulu, baru percepat | React DevTools dan Profiler. | 9 | Profiler,react-developer-tools,render-and-commit,react-performance-tracks
Kebanyakan aplikasi React sudah cukup cepat. Sebelum mengubah apa pun, cari tahu bagian mana yang benar-benar lambat.
### Mengapa komponen dirender ulang?
1. State-nya sendiri berubah.
2. **Induknya** dirender ulang. Ini berlaku walaupun props-nya sama.
3. Context yang dibacanya berubah.
```react
import { useState } from "react";

function Anak() {
  console.log("Anak dirender");
  return <p>Aku tidak berubah</p>;
}

export default function App() {
  const [n, setN] = useState(0);
  return <><button onClick={() => setN(n + 1)}>{n}</button><Anak /></>;
}
```
Render ulang bukan berarti halaman digambar ulang. React hanya mengubah bagian yang berbeda. Untuk komponen kecil, biayanya hampir tidak terasa.
### React DevTools
Pasang tambahan **React Developer Tools** di Chrome, Edge, atau Firefox. Muncul dua tab baru di alat pengembang:
: Components :: Melihat pohon komponen, lalu mengubah props dan state secara langsung.
: Profiler :: Merekam, lalu menunjukkan komponen mana yang dirender dan berapa lama.
Di pengaturan DevTools, nyalakan **Highlight updates when components render** untuk melihat garis di sekitar komponen yang dirender.
### Mengukur dari kode
```react
import { Profiler, useState } from "react";

function Daftar({ banyak }) {
  return <ul style={{ height: 90, overflow: "auto" }}>{Array.from({ length: banyak }, (_, i) => <li key={i}>Baris {i + 1}</li>)}</ul>;
}

export default function App() {
  const [banyak, setBanyak] = useState(100);
  const catat = (id, tahap, lama) => console.log(`${id} (${tahap}): ${lama.toFixed(1)} ms`);
  return (
    <>
      <button onClick={() => setBanyak(banyak * 2)}>Gandakan: {banyak}</button>
      <Profiler id="Daftar" onRender={catat}><Daftar banyak={banyak} /></Profiler>
    </>
  );
}
```
Angkanya berbeda di setiap perangkat. `Profiler` tidak aktif di versi yang sudah dibangun.
### Ukur di versi yang benar
Mode pengembangan lebih lambat karena ada pemeriksaan tambahan. Untuk kecepatan yang sebenarnya, jalankan `npm run build` lalu `npm run preview`, dan coba di HP yang lebih lambat.
### Penyebab lambat yang paling sering
- Daftar panjang ditampilkan semuanya sekaligus.
- Gambar terlalu besar.
- Berkas JavaScript terlalu besar.
- Permintaan data berurutan, padahal bisa bersamaan.
Perhatikan bahwa hanya satu dari empat yang berkaitan dengan render.
?? rx-ukur-profiler | isi | Memasang pengukur | 20
Ukur komponen `Menu` dan tulis `Menu mount` di konsol saat pertama tampil.
```start
import { Profiler } from "react";

function Menu() {
  return <p>Kopi</p>;
}

export default function App() {
  return (
    <___ id="Menu" ___={(id, tahap) => console.log(id, tahap)}>
      <Menu />
    </___>
  );
}
```
```solve
import { Profiler } from "react";

function Menu() {
  return <p>Kopi</p>;
}

export default function App() {
  return (
    <Profiler id="Menu" onRender={(id, tahap) => console.log(id, tahap)}>
      <Menu />
    </Profiler>
  );
}
```
$ Menu mount
* Pembungkusnya sudah diimpor.
* Fungsi catatannya diberikan lewat `onRender`.
## rx-susun-cepat | Mempercepat tanpa alat tambahan | Pindahkan state dan pakai children. | 8 | useMemo,memo,sharing-state-between-components
Dua perubahan susunan ini sering sudah cukup, tanpa `memo`.
### 1. Turunkan state
State yang hanya dipakai satu bagian sebaiknya tinggal di bagian itu.
```react
import { useState } from "react";

function Berat() {
  console.log("Berat dirender");
  return <p>Grafik penjualan</p>;
}

function Pencarian() {
  const [kata, setKata] = useState("");
  return <input aria-label="Cari" placeholder="Ketik di sini" value={kata} onChange={(e) => setKata(e.target.value)} />;
}

export default function App() {
  return <><Pencarian /><Berat /></>;
}
```
Ketik di kolomnya: `Berat` tidak dirender lagi. Kalau `kata` disimpan di `App`, setiap huruf akan merender `Berat`.
### 2. Kirim isi lewat children
Kalau state-nya memang harus membungkus bagian berat, kirim bagian berat itu sebagai `children`.
```react
import { useState } from "react";

function Berat() {
  console.log("Berat dirender");
  return <p>Grafik penjualan</p>;
}

function Panel({ children }) {
  const [warna, setWarna] = useState("#fef3c7");
  return (
    <div style={{ background: warna, padding: 12 }}>
      <button onClick={() => setWarna(warna === "#fef3c7" ? "#dbeafe" : "#fef3c7")}>Ganti warna</button>
      {children}
    </div>
  );
}

export default function App() {
  return <Panel><Berat /></Panel>;
}
```
`<Berat />` dibuat oleh `App`, dan `App` tidak dirender ulang. React melihat elemen yang sama persis, jadi tidak mengerjakannya lagi.
### 3. Jangan menampilkan semuanya
Untuk ribuan baris, bagi menjadi halaman, atau pakai **virtualisasi**: hanya baris yang terlihat yang dibuat. Pustaka yang umum adalah TanStack Virtual.
### 4. Jangan membuat komponen di dalam komponen
```banding jsx
function App() {
  function Baris({ x }) { return <li>{x}</li>; }
  return <ul><Baris x="Kopi" /></ul>;
}
---
function Baris({ x }) { return <li>{x}</li>; }
function App() {
  return <ul><Baris x="Kopi" /></ul>;
}
---
Pada versi pertama, `Baris` adalah komponen **baru** di setiap render. React membuang yang lama, sehingga lambat dan isian di dalamnya hilang.
```
?? rx-susun-cepat-turun | perbaiki | State yang terlalu tinggi | 25
Setiap ketikan merender `Grafik`. Pindahkan state `kata` ke komponen `Cari` tersendiri, supaya `Grafik` hanya dirender sekali.
```start
import { useState } from "react";

function Grafik() {
  console.log("Grafik dirender");
  return <p>Grafik</p>;
}

export default function App() {
  const [kata, setKata] = useState("");
  return (
    <>
      <input aria-label="Cari" value={kata} onChange={(e) => setKata(e.target.value)} />
      <Grafik />
    </>
  );
}
```
```solve
import { useState } from "react";

function Grafik() {
  console.log("Grafik dirender");
  return <p>Grafik</p>;
}

function Cari() {
  const [kata, setKata] = useState("");
  return <input aria-label="Cari" value={kata} onChange={(e) => setKata(e.target.value)} />;
}

export default function App() {
  return (
    <>
      <Cari />
      <Grafik />
    </>
  );
}
```
= isi("input", "kopi").then(() => document.querySelector("input").value) ==> "kopi" :: Kolom tetap bisa diketik
~ function Cari() { const [kata, setKata] = useState("") :: State dipindah ke komponen Cari
~ <Cari /> :: App menampilkan Cari
* Buat fungsi `Cari` yang berisi `useState` dan `input`.
## rx-memo | memo, useMemo, dan useCallback | Melewati pekerjaan yang hasilnya sama. | 11 | memo,useMemo,useCallback
Tiga alat ini menyimpan hasil lama supaya tidak dikerjakan ulang.
: memo(Komponen) :: Melewati render kalau semua props sama.
: useMemo(() => hitung(a), [a]) :: Menyimpan **hasil** sebuah perhitungan.
: useCallback(fn, [a]) :: Menyimpan **fungsi** yang sama antar render.
### memo
```react
import { memo, useState } from "react";

const Kartu = memo(function Kartu({ nama }) {
  console.log("Kartu dirender:", nama);
  return <p>{nama}</p>;
});

export default function App() {
  const [n, setN] = useState(0);
  return <><button onClick={() => setN(n + 1)}>{n}</button><Kartu nama="Kopi" /></>;
}
```
Tekan tombolnya: `Kartu` tidak dirender lagi.
### memo mudah batal
`memo` membandingkan props dengan `Object.is`. Objek, array, dan fungsi yang dibuat saat render selalu dianggap baru.
```react
import { memo, useCallback, useState } from "react";

const Tombol = memo(function Tombol({ nama, onTekan }) {
  console.log("dirender:", nama);
  return <button onClick={onTekan}>{nama}</button>;
});

export default function App() {
  const [n, setN] = useState(0);
  const biasa = () => setN((x) => x + 1);
  const tersimpan = useCallback(() => setN((x) => x + 1), []);
  return (
    <>
      <p>{n}</p>
      <Tombol nama="Fungsi biasa" onTekan={biasa} /> <Tombol nama="useCallback" onTekan={tersimpan} />
    </>
  );
}
```
Hanya tombol pertama yang dirender ulang setiap angkanya berubah.
### useMemo untuk perhitungan berat
```react
import { useMemo, useState } from "react";

const PESANAN = Array.from({ length: 20000 }, (_, i) => ({ id: i, total: (i * 7919) % 50000 }));

export default function App() {
  const [batas, setBatas] = useState(40000);
  const [gelap, setGelap] = useState(false);
  const besar = useMemo(() => {
    console.log("menghitung…");
    return PESANAN.filter((x) => x.total > batas).toSorted((a, b) => b.total - a.total);
  }, [batas]);
  return (
    <div style={{ background: gelap ? "#27272a" : "white", color: gelap ? "white" : "black", padding: 8 }}>
      <p>{besar.length} pesanan di atas Rp{batas.toLocaleString("id-ID")}</p>
      <button onClick={() => setBatas(batas - 5000)}>Turunkan batas</button> <button onClick={() => setGelap(!gelap)}>Tema</button>
    </div>
  );
}
```
Mengganti tema tidak menghitung ulang.
### Kapan tidak perlu?
- Perhitungannya cepat, misalnya menggabungkan teks atau menjumlahkan sepuluh angka.
- Komponennya memang hampir selalu menerima props berbeda.
- Proyekmu sudah memakai **React Compiler**.
> Ketiganya hanya untuk kecepatan. Kodemu harus tetap benar kalau semuanya dihapus.
?? rx-memo-stabil | isi | Kartu yang tenang | 30
Lengkapi supaya `Kartu` hanya dirender sekali walaupun tombolnya ditekan.
```start
import { memo, useMemo, useState } from "react";

const Kartu = ___(function Kartu({ menu }) {
  console.log("Kartu");
  return <p>{menu.nama}</p>;
});

export default function App() {
  const [n, setN] = useState(0);
  const menu = ___(() => ({ nama: "Kopi" }), ___);
  return <><button onClick={() => setN(n + 1)}>{n}</button><Kartu menu={menu} /></>;
}
```
```solve
import { memo, useMemo, useState } from "react";

const Kartu = memo(function Kartu({ menu }) {
  console.log("Kartu");
  return <p>{menu.nama}</p>;
});

export default function App() {
  const [n, setN] = useState(0);
  const menu = useMemo(() => ({ nama: "Kopi" }), []);
  return <><button onClick={() => setN(n + 1)}>{n}</button><Kartu menu={menu} /></>;
}
```
= klik("button", 2).then(() => teks("button")) ==> "2" :: Tombol tetap berjalan
$ Kartu
* Bungkus komponennya dengan `memo`.
* Objeknya disimpan dengan `useMemo` dan daftar kosong.
## rx-compiler | React Compiler | Menyimpan hasil secara otomatis saat dibangun. | 10 | introduction,compiler-install,plugin-react
**React Compiler** menambahkan penyimpanan seperti `memo`, `useMemo`, dan `useCallback` secara otomatis saat kode dibangun. Kamu cukup menulis React biasa.
### Yang ditulis dan yang dihasilkan
```jsx
function Judul({ nama }) {
  return <h1>{nama}</h1>;
}
```
```js
function Judul(t0) {
  const $ = c(2);
  const { nama } = t0;
  let t1;
  if ($[0] !== nama) {
    t1 = jsx("h1", { children: nama });
    $[0] = nama;
    $[1] = t1;
  } else t1 = $[1];
  return t1;
}
```
Hasil di atas dirapikan dari proyek sungguhan. `$` adalah tempat simpanan. `<h1>` hanya dibuat ulang kalau `nama` berubah.
### Memasang di proyek baru
```bash
npm create vite@latest kedai -- --template react-compiler
```
### Memasang di proyek yang sudah ada
```bash
npm install -D @rolldown/plugin-babel @babel/core babel-plugin-react-compiler
```
```js
// vite.config.js
import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
});
```
Buka React DevTools. Komponen yang berhasil diproses diberi tanda **Memo ✨**.
> Ada juga jalur `react({ compiler: true })` yang memakai versi Rust dan lebih cepat. Dokumentasinya masih menandainya sebagai percobaan.
### Syaratnya: ikuti aturan React
Compiler menganggap komponenmu murni. Kode yang mengubah props atau state langsung akan dilewati, atau bisa berperilaku berbeda. Pasang `eslint-plugin-react-hooks` untuk menemukan pelanggarannya.
### Mematikan untuk satu komponen
```jsx
function Peta() {
  "use no memo";
  // ...
}
```
Pakai sementara saat mencari penyebab masalah, bukan sebagai kebiasaan.
### Apakah memo lama harus dihapus?
Tidak. Biarkan yang sudah ada, karena menghapusnya bisa mengubah hasil. Untuk kode baru, tulis tanpa ketiganya. Pakai `useMemo` atau `useCallback` hanya kalau kamu butuh kendali penuh, misalnya nilai yang menjadi ketergantungan effect.
### Yang tidak diselesaikan
Compiler tidak memperbaiki daftar panjang, gambar besar, atau permintaan data yang berurutan.
?? rx-compiler-pasang | isi | Menyalakan Compiler | 25 | javascript
Lengkapi pengaturan Vite supaya React Compiler berjalan.
```start
import babel from "@rolldown/plugin-babel";
import react, { ___ } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), babel({ presets: [___()] })],
});
```
```solve
import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
});
```
~ react, { reactCompilerPreset } from :: Mengimpor presetnya
~ presets: [reactCompilerPreset()] :: Memasang preset di plugin Babel
* Nama keduanya sama, dan ada di contoh pemasangan.
