# TypeScript, pengujian, dan keamanan
## rx-ts | TypeScript untuk props | Kesalahan ketahuan sebelum dijalankan. | 11 | typescript,vite-features
**TypeScript** adalah JavaScript dengan keterangan jenis data. Editor langsung memberi tahu kalau kamu salah mengirim props.
```bash
npm create vite@latest kedai -- --template react-ts
```
File yang berisi JSX berakhiran `.tsx`. File lain berakhiran `.ts`.
```react tsx
type KartuProps = {
  nama: string;
  harga: number;
  habis?: boolean;
  ukuran?: "kecil" | "besar";
};

function Kartu({ nama, harga, habis = false, ukuran = "kecil" }: KartuProps) {
  return (
    <p style={{ fontSize: ukuran === "besar" ? 20 : 15 }}>
      {nama}: {habis ? "habis" : `Rp${harga.toLocaleString("id-ID")}`}
    </p>
  );
}

export default function App() {
  return (
    <>
      <Kartu nama="Kopi susu" harga={18000} ukuran="besar" />
      <Kartu nama="Teh" harga={10000} habis />
    </>
  );
}
```
### Membaca tipenya
: nama: string :: Harus ada, dan harus berupa teks.
: habis?: boolean :: Tanda `?` berarti boleh tidak diisi.
: "kecil" | "besar" :: Hanya salah satu dari kedua teks itu.
### Kesalahan yang ditangkap
```tsx
type Props = { nama: string; harga: number };
function Kartu({ nama, harga }: Props) { return <p>{nama} {harga}</p>; }
export const A = () => <Kartu nama="Kopi" harga="18000" />;
export const B = () => <Kartu nama="Kopi" />;
```
```out
a.tsx(3,43): error TS2322: Type 'string' is not assignable to type 'number'.
a.tsx(4,25): error TS2741: Property 'harga' is missing in type '{ nama: string; }' but required in type 'Props'.
```
: TS2322 :: Jenisnya tidak cocok. Tulis `harga={18000}`, bukan teks.
: TS2741 :: Props yang wajib belum diisi.
### children dan props bawaan elemen
```react tsx
import type { ComponentProps, ReactNode } from "react";

type TombolProps = ComponentProps<"button"> & { ikon?: ReactNode };

function Tombol({ ikon, children, ...sisa }: TombolProps) {
  return <button type="button" {...sisa}>{ikon} {children}</button>;
}

export default function App() {
  return <Tombol ikon="☕" title="Tambah kopi" onClick={() => console.log("ditekan")}>Pesan</Tombol>;
}
```
: ReactNode :: Apa pun yang bisa ditampilkan: teks, angka, elemen, atau kosong.
: ComponentProps<"button"> :: Semua props yang dimiliki `<button>`, termasuk `disabled` dan `onClick`.
### Vite tidak memeriksa tipe
Vite hanya membuang tulisan tipenya. Pemeriksaan terjadi di editor dan saat `npm run build`, karena kerangka TypeScript menjalankan `tsc -b` lebih dulu. Aplikasi ini juga hanya menjalankan kodenya, tanpa memeriksa tipe.
### Jangan memakai any
`any` mematikan pemeriksaan. Kalau jenisnya belum diketahui, pakai `unknown` lalu periksa isinya.
?? rx-ts-props | isi | Tipe untuk Lencana | 25 | tsx
Lengkapi tipenya: `teks` wajib berupa teks, `jumlah` boleh kosong dan berupa angka.
```start
type LencanaProps = {
  teks: ___;
  jumlah___: ___;
};

export default function Lencana({ teks = "Baru", jumlah = 0 }: ___) {
  return <span>{teks} {jumlah}</span>;
}
```
```solve
type LencanaProps = {
  teks: string;
  jumlah?: number;
};

export default function Lencana({ teks = "Baru", jumlah = 0 }: LencanaProps) {
  return <span>{teks} {jumlah}</span>;
}
```
= teks("span") ==> "Baru 0" :: Komponen tampil
~ jumlah?: number :: jumlah boleh kosong
~ }: LencanaProps) :: Tipenya dipasang di props
* Tanda tanya ditulis sebelum titik dua.
## rx-ts-hook | Tipe untuk hook dan event | useState, useRef, reducer, dan context. | 10 | typescript,useReducer,useRef
Banyak tipe sudah ditebak otomatis. Tulis sendiri hanya kalau tebakannya kurang.
### useState
```tsx
const [n, setN] = useState(0);
const [menu, setMenu] = useState<Menu | null>(null);
const [daftar, setDaftar] = useState<Menu[]>([]);
```
Baris pertama ditebak sebagai angka. Dua baris berikutnya harus ditulis, karena `null` dan `[]` tidak menjelaskan isinya nanti.
### Event
```react tsx
import { useState, type ChangeEvent, type SubmitEvent } from "react";

export default function App() {
  const [nama, setNama] = useState("");
  function ubah(e: ChangeEvent<HTMLInputElement>) {
    setNama(e.target.value);
  }
  function kirim(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    console.log("Halo", nama);
  }
  return (
    <form onSubmit={kirim}>
      <input aria-label="Nama" value={nama} onChange={ubah} /> <button>Kirim</button>
    </form>
  );
}
```
Kalau fungsinya ditulis langsung di JSX, tipenya ditebak sendiri: `onChange={(e) => setNama(e.target.value)}`. Arahkan penunjuk ke `onChange` di editor untuk melihat nama tipenya.
### Ref
```tsx
const kolom = useRef<HTMLInputElement>(null);
kolom.current?.focus();
```
Tanda `?.` diperlukan karena isinya bisa `null`.
### Reducer dengan pilihan yang jelas
```react tsx
import { useReducer } from "react";

type State = { jumlah: number };
type Aksi = { type: "tambah"; sebanyak: number } | { type: "kosongkan" };

function atur(state: State, aksi: Aksi): State {
  switch (aksi.type) {
    case "tambah":
      return { jumlah: state.jumlah + aksi.sebanyak };
    case "kosongkan":
      return { jumlah: 0 };
  }
}

export default function App() {
  const [state, kirim] = useReducer(atur, { jumlah: 0 });
  return (
    <>
      <p>{state.jumlah}</p>
      <button onClick={() => kirim({ type: "tambah", sebanyak: 2 })}>Tambah 2</button>{" "}
      <button onClick={() => kirim({ type: "kosongkan" })}>Kosongkan</button>
    </>
  );
}
```
TypeScript tahu `sebanyak` hanya ada kalau `type` bernilai `"tambah"`. Salah ketik nama aksi langsung ketahuan.
### Keadaan yang tidak bisa bertentangan
```tsx
type Hasil =
  | { status: "memuat" }
  | { status: "gagal"; pesan: string }
  | { status: "berhasil"; data: Menu[] };
```
Tidak mungkin ada `data` sekaligus `pesan`. Setelah kamu memeriksa `hasil.status === "berhasil"`, barulah `hasil.data` boleh dipakai.
### Context
```tsx
const Pengguna = createContext<{ nama: string } | null>(null);

export function usePengguna() {
  const nilai = useContext(Pengguna);
  if (!nilai) throw new Error("usePengguna harus dipakai di dalam penyedia Pengguna");
  return nilai;
}
```
Dengan hook ini, pemakainya tidak perlu memeriksa `null` lagi.
### Komponen generik
```tsx
type DaftarProps<T> = { isi: T[]; ambilKunci: (x: T) => string | number; tampilkan: (x: T) => ReactNode };

function Daftar<T>({ isi, ambilKunci, tampilkan }: DaftarProps<T>) {
  return <ul>{isi.map((x) => <li key={ambilKunci(x)}>{tampilkan(x)}</li>)}</ul>;
}
```
`T` mengikuti isi yang kamu berikan, sehingga `tampilkan` tahu bentuk datanya.
?? rx-ts-hook-state | isi | Data yang mungkin kosong | 25 | tsx
Beri tahu TypeScript bahwa `menu` berisi `Menu` atau `null`.
```start
import { useState } from "react";

type Menu = { nama: string; harga: number };

export default function App() {
  const [menu, setMenu] = useState<___ | ___>(null);
  return (
    <button onClick={() => setMenu({ nama: "Kopi", harga: 18000 })}>
      {menu ? menu.nama : "Pilih"}
    </button>
  );
}
```
```solve
import { useState } from "react";

type Menu = { nama: string; harga: number };

export default function App() {
  const [menu, setMenu] = useState<Menu | null>(null);
  return (
    <button onClick={() => setMenu({ nama: "Kopi", harga: 18000 })}>
      {menu ? menu.nama : "Pilih"}
    </button>
  );
}
```
= klik("button").then(() => teks("button")) ==> "Kopi" :: Menu yang dipilih tampil
~ useState<Menu | null>(null) :: Kedua kemungkinan ditulis
* Tipenya sudah dibuat dengan nama `Menu`.
## rx-uji | Menguji komponen | Vitest dan Testing Library. | 12 | vitest,rtl,rtl-user
**Tes** adalah kode yang memeriksa kodemu. Sekali ditulis, ia bisa dijalankan setiap ada perubahan.
### Memasang
```bash
npm install -D vitest jsdom @testing-library/react @testing-library/dom @testing-library/user-event @testing-library/jest-dom
```
```js
// vite.config.js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: { environment: "jsdom", globals: true, setupFiles: "./src/siap-tes.js" },
});
```
```js
// src/siap-tes.js
import "@testing-library/jest-dom/vitest";
```
Tambahkan `"test": "vitest"` ke `scripts` di `package.json`.
: vitest :: Menjalankan tes. Memakai pengaturan Vite yang sama.
: jsdom :: Browser tiruan di dalam Node.js.
: @testing-library/react :: Menampilkan komponen dan mencari elemennya.
: @testing-library/user-event :: Meniru ketikan dan tekanan pengguna.
: @testing-library/jest-dom :: Pemeriksaan tambahan seperti `toBeDisabled()`.
### Tes pertama
```jsx
// src/Penghitung.jsx
import { useState } from "react";

export default function Penghitung({ awal = 0 }) {
  const [n, setN] = useState(awal);
  return (
    <>
      <p>Jumlah: {n}</p>
      <button onClick={() => setN(n + 1)}>Tambah</button>
      <button onClick={() => setN(n - 1)} disabled={n === 0}>Kurang</button>
    </>
  );
}
```
```jsx
// src/Penghitung.test.jsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Penghitung from "./Penghitung.jsx";

test("bertambah saat tombol ditekan", async () => {
  const user = userEvent.setup();
  render(<Penghitung />);
  await user.click(screen.getByRole("button", { name: "Tambah" }));
  expect(screen.getByText("Jumlah: 1")).toBeInTheDocument();
});

test("tidak bisa kurang dari nol", () => {
  render(<Penghitung />);
  expect(screen.getByRole("button", { name: "Kurang" })).toBeDisabled();
});
```
```bash
npx vitest run src/Penghitung
```
```out
 ✓ src/Penghitung.test.jsx (2 tests) 120ms

 Test Files  1 passed (1)
      Tests  2 passed (2)
```
### Tiga langkah setiap tes
1. **Siapkan**: `render(<Penghitung />)`.
2. **Lakukan**: `await user.click(...)`.
3. **Periksa**: `expect(...)`.
### Uji seperti pengguna
Pengguna tidak tahu nama state atau nama kelas. Mereka melihat tulisan dan menekan tombol. Tes yang meniru itu tetap lulus walaupun kodenya kamu susun ulang.
```banding jsx
expect(container.querySelector(".hitung-3").textContent).toBe("1");
---
expect(screen.getByText("Jumlah: 1")).toBeInTheDocument();
---
Nama kelas bisa berubah kapan saja tanpa merusak aplikasi, tetapi akan merusak tes pertama.
```
### Yang layak diuji lebih dulu
Alur yang merugikan kalau rusak: menghitung total, mengirim pesanan, dan masuk akun. Komponen yang hanya menampilkan teks tidak mendesak.
?? rx-uji-tulis | isi | Menguji tombol | 30
Lengkapi tes: tekan tombol **Suka**, lalu pastikan tulisan `1 suka` tampil.
```start
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Suka from "./Suka.jsx";

test("menambah suka", async () => {
  const user = userEvent.setup();
  ___(<Suka />);
  await user.___(screen.getByRole("button", { name: "Suka" }));
  ___(screen.getByText("1 suka")).toBeInTheDocument();
});
```
```solve
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Suka from "./Suka.jsx";

test("menambah suka", async () => {
  const user = userEvent.setup();
  render(<Suka />);
  await user.click(screen.getByRole("button", { name: "Suka" }));
  expect(screen.getByText("1 suka")).toBeInTheDocument();
});
```
~ render(<Suka />) :: Komponen ditampilkan
~ await user.click(screen.getByRole("button", { name: "Suka" })) :: Tombol ditekan
~ expect(screen.getByText("1 suka")) :: Hasilnya diperiksa
* Urutannya: tampilkan, tekan, periksa.
## rx-uji-lanjut | Mencari elemen dan menguji data | getBy, findBy, dan fetch tiruan. | 11 | rtl-query,rtl,vitest
### Urutan cara mencari
1. `getByRole("button", { name: "Kirim" })` untuk hampir semua elemen.
2. `getByLabelText("Email")` untuk kolom formulir.
3. `getByText("Pesanan siap")` untuk tulisan biasa.
4. `getByTestId("peta")` hanya kalau tidak ada cara lain.
Kalau `getByRole` tidak menemukan tombolmu, pembaca layar kemungkinan besar juga tidak. Tes sekaligus memeriksa aksesibilitas.
### get, query, atau find?
: getBy... :: Harus ada sekarang. Kalau tidak, tes gagal.
: queryBy... :: Mengembalikan `null` kalau tidak ada. Pakai untuk memastikan sesuatu **tidak** tampil.
: findBy... :: Menunggu sampai muncul. Pakai dengan `await`.
: getAllBy... :: Untuk lebih dari satu elemen.
### Menguji komponen yang mengambil data
Jangan memanggil server sungguhan. Ganti `fetch` dengan tiruan, supaya hasilnya selalu sama.
```jsx
import { render, screen } from "@testing-library/react";
import Menu from "./Menu.jsx";

afterEach(() => vi.unstubAllGlobals());

test("menampilkan menu dari server", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json([{ id: 1, nama: "Kopi" }])));
  render(<Menu />);
  expect(await screen.findByText("Kopi")).toBeInTheDocument();
});

test("memberi tahu saat server gagal", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 500 })));
  render(<Menu />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Menu gagal dimuat");
});
```
Untuk aplikasi besar, paket **MSW** meniru server lebih lengkap.
### Membaca tes yang gagal
```text
 FAIL  src/Penghitung.test.jsx > bertambah saat tombol ditekan
TestingLibraryElementError: Unable to find an element with the text: Jumlah: 2.

<body>
  <div>
    <p>
      Jumlah:
      1
    </p>
```
Testing Library mencetak halaman saat itu. Di sini terlihat angkanya 1, sedangkan tes mencari 2.
### Hook dan reducer
Reducer adalah fungsi biasa, jadi uji langsung tanpa komponen: `expect(atur({ jumlah: 1 }, { type: "tambah" })).toEqual({ jumlah: 2 })`. Untuk custom hook, pakai `renderHook` dari Testing Library.
### Tes ujung ke ujung
Playwright menjalankan browser sungguhan dan mencoba seluruh alur, dari membuka halaman sampai pesanan masuk. Lebih lambat, jadi cukup untuk beberapa alur terpenting.
! Unable to find an accessible element with the role "button" and name "Kirim" | Tidak ada tombol dengan nama itu. | Namanya berbeda, atau elemennya `<div>`, atau belum tampil. | Lihat daftar peran yang dicetak di bawah pesan, atau pakai `findByRole`.
! An update to App inside a test was not wrapped in act(...) | State berubah setelah tes tidak lagi menunggu. | Kode async selesai belakangan. | Tunggu hasilnya dengan `await screen.findBy...`.
?? rx-uji-lanjut-tunggu | perbaiki | Tes yang terlalu cepat | 30
Datanya datang belakangan, sehingga tes ini gagal. Tunggu sampai `Roti` muncul.
```start
test("menampilkan roti", async () => {
  render(<Menu />);
  expect(screen.getByText("Roti")).toBeInTheDocument();
});
```
```solve
test("menampilkan roti", async () => {
  render(<Menu />);
  expect(await screen.findByText("Roti")).toBeInTheDocument();
});
```
~ await screen.findByText("Roti") :: Menunggu sampai elemennya muncul
* Bentuk yang menunggu berawalan `find`.
## rx-aman | Keamanan aplikasi React | XSS, kunci rahasia, dan pembaruan. | 11 | owasp-xss,common,critical-security-vulnerability-in-react-server-components,vite-env,npm-audit
React sudah melindungi dari banyak serangan, tetapi tidak semuanya.
### Teks dari pengguna aman secara bawaan
```react
export default function App() {
  const komentar = "<img src=x onerror=\"alert('kena')\">";
  return <p>{komentar}</p>;
}
```
React menampilkannya sebagai tulisan, bukan sebagai elemen. Serangan yang menyelipkan kode ke halaman disebut **XSS**.
### Pintu yang kamu buka sendiri
```banding jsx
<div dangerouslySetInnerHTML={{ __html: komentar }} />
---
import DOMPurify from "dompurify";
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(komentar) }} />
---
`dangerouslySetInnerHTML` memasang HTML apa adanya. Kalau isinya berasal dari pengguna, bersihkan dulu. Lebih baik lagi, jangan dipakai.
```
### Tautan dari pengguna
Alamat bisa berisi `javascript:`, yang menjalankan kode saat ditekan. React 19 memblokirnya, tetapi tetap periksa sendiri supaya hanya `https:` yang diterima.
```react
function alamatAman(alamat) {
  try {
    return ["https:", "http:"].includes(new URL(alamat).protocol);
  } catch {
    return false;
  }
}

function Situs({ alamat }) {
  const aman = alamatAman(alamat);
  return aman ? <a href={alamat} target="_blank" rel="noreferrer">Buka situs</a> : <span>Alamat tidak valid</span>;
}

export default function App() {
  return <><p><Situs alamat="https://react.dev" /></p><p><Situs alamat="javascript:alert(1)" /></p></>;
}
```
### Tidak ada rahasia di browser
Semua yang ada di React bisa dibaca pengunjung: kode, variabel `VITE_`, dan jawaban server. Kunci rahasia hanya boleh ada di server.
### Izin diperiksa server
Menyembunyikan tombol **Hapus** bukan keamanan. Siapa pun bisa mengirim permintaan langsung. Server harus memeriksa siapa yang meminta dan apakah ia berhak.
### Menyimpan tanda masuk
Token di `localStorage` bisa dibaca kode apa pun di halamanmu, termasuk hasil XSS. Cookie `HttpOnly` yang dibuat server tidak bisa dibaca JavaScript.
### Perbarui paketmu
Pada 3 Desember 2025 diumumkan celah **CVE-2025-55182** dengan nilai bahaya tertinggi, 10,0. Penyerang bisa menjalankan kode di server lewat React Server Components.
: Yang terkena :: Paket `react-server-dom-*` versi 19.0, 19.1.0, 19.1.1, dan 19.2.0, serta framework yang memakainya seperti Next.js.
: Yang tidak terkena :: Aplikasi React yang hanya berjalan di browser.
: Perbaikannya :: Mulai versi 19.0.1, 19.1.2, dan 19.2.1. Beberapa celah lanjutan diperbaiki setelahnya, jadi pakai versi terbaru di jalurmu.
Jalankan `npm audit` secara rutin, dan ikuti pengumuman di blog React.
?? rx-aman-html | perbaiki | Komentar yang berbahaya | 25
Tampilkan komentar sebagai teks biasa, tanpa `dangerouslySetInnerHTML`.
```start
export default function App() {
  const komentar = "Enak! <b>10/10</b>";
  return <p dangerouslySetInnerHTML={{ __html: komentar }} />;
}
```
```solve
export default function App() {
  const komentar = "Enak! <b>10/10</b>";
  return <p>{komentar}</p>;
}
```
= [teks("p"), jumlah("p b")] ==> ["Enak! <b>10/10</b>", 0] :: Komentar tampil sebagai teks
* Tulis `{komentar}` di antara tag `<p>`.
## rx-akses | React untuk semua orang | Papan ketik, fokus, dan pembaca layar. | 9 | mdn-aria,common,useId,title
Sebagian pengguna tidak memakai tetikus atau tidak melihat layar. Kabar baiknya, sebagian besar cukup dengan HTML yang benar.
### Pakai elemen yang tepat
```banding jsx
<div className="tombol" onClick={simpan}>Simpan</div>
---
<button type="button" onClick={simpan}>Simpan</button>
---
`<div>` tidak bisa dipilih dengan Tab, tidak menanggapi Enter, dan tidak dikenali pembaca layar.
```
### Setiap kolom punya label
Hubungkan `<label htmlFor={id}>` dengan `useId()`. Tombol yang hanya berisi ikon butuh `aria-label`.
### Beri tahu perubahan
Pembaca layar tidak tahu ada pesan baru, kecuali kamu memberi tahu.
```react
import { useState } from "react";

export default function App() {
  const [isi, setIsi] = useState(0);
  return (
    <>
      <button onClick={() => setIsi(isi + 1)}>Tambah kopi</button>
      <p role="status">{isi > 0 && `${isi} kopi di keranjang`}</p>
    </>
  );
}
```
: role="status" :: Dibacakan setelah kalimat yang sedang dibaca selesai.
: role="alert" :: Dibacakan segera. Hanya untuk kesalahan penting.
Elemennya harus sudah ada **sebelum** isinya berubah.
### Setelah pindah halaman
React Router mengganti isi tanpa memuat ulang, sehingga pembaca layar diam saja. Ganti `<title>`, lalu pindahkan fokus ke judul halaman baru.
```jsx
function JudulHalaman({ children }) {
  const judul = useRef(null);
  useEffect(() => judul.current.focus(), []);
  return <h1 ref={judul} tabIndex={-1}>{children}</h1>;
}
```
### Daftar periksa cepat
1. Pakai aplikasimu hanya dengan tombol Tab, Enter, dan Escape.
2. Pastikan garis fokus terlihat.
3. Perbesar halaman sampai 200%.
4. Jangan membedakan sesuatu hanya dengan warna.
5. Jalankan pemeriksaan Lighthouse di Chrome.
### Fragment tidak menambah elemen
Pakai `<>` daripada `<div>` tambahan, terutama di dalam `<ul>`, `<table>`, dan `<dl>` yang hanya boleh berisi elemen tertentu.
?? rx-akses-tombol | perbaiki | Tombol yang bukan tombol | 20
Ubah `div` menjadi tombol dengan nama `Hapus kopi` untuk pembaca layar. Isinya tetap `×`.
```start
import { useState } from "react";

export default function App() {
  const [ada, setAda] = useState(true);
  return ada ? <p>Kopi <div onClick={() => setAda(false)}>×</div></p> : <p>Kosong</p>;
}
```
```solve
import { useState } from "react";

export default function App() {
  const [ada, setAda] = useState(true);
  return ada ? <p>Kopi <button type="button" aria-label="Hapus kopi" onClick={() => setAda(false)}>×</button></p> : <p>Kosong</p>;
}
```
= document.querySelector("button").getAttribute("aria-label") ==> "Hapus kopi" :: Tombol punya nama
= klik("button").then(() => teks("p")) ==> "Kosong" :: Tombol tetap berjalan
* Pakai `<button>` dengan `aria-label`.
## rx-terbit | Menerbitkan aplikasi | Hosting statis, rute, dan GitHub Pages. | 11 | vite-deploy,vite-build,npm-ci
Hasil `npm run build` adalah berkas biasa di folder `dist`. Folder itu bisa ditaruh di GitHub Pages, Cloudflare Pages, Netlify, Vercel, atau server mana pun, tanpa Node.js.
### Sebelum terbit
1. `npm run lint` dan `npx vitest run` tanpa kesalahan.
2. `npm run build`, lalu `npm run preview` untuk mencoba hasilnya.
3. Isi `<title>`, deskripsi, dan ikon di `index.html`. Ganti `lang="en"` menjadi `lang="id"`.
4. Pastikan alamat API untuk versi terbit sudah benar.
### Masalah paling umum: 404 saat dimuat ulang
Di aplikasi satu halaman, `/menu` hanya ada di dalam React. Server mencari berkas `menu` dan tidak menemukannya. Aturlah server supaya mengirim `index.html` untuk alamat yang tidak dikenal.
```text
# Netlify: public/_redirects
/*  /index.html  200
```
```text
# Nginx
location / {
  try_files $uri $uri/ /index.html;
}
```
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```
Yang terakhir adalah `vercel.json`.
### GitHub Pages lewat Actions
1. Di repositori, buka **Settings**, lalu **Pages**. Di **Source**, pilih **GitHub Actions**.
2. Kalau alamatnya `https://nama.github.io/kedai/`, atur `base: "/kedai/"` di `vite.config.js`.
3. Buat file `.github/workflows/deploy.yml`:
```text
name: Terbitkan ke Pages
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: lts/*
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/configure-pages@v6
      - uses: actions/upload-pages-artifact@v5
        with:
          path: ./dist
      - id: deployment
        uses: actions/deploy-pages@v5
```
Setiap `git push` ke `main` akan membangun dan menerbitkan ulang.
> GitHub Pages tidak bisa mengarahkan semua alamat ke `index.html`. Pakai `HashRouter`, yang alamatnya berbentuk `/#/menu`, atau pilih hosting lain.
### Aturan simpanan browser
: assets/* :: Simpan lama, karena namanya berubah kalau isinya berubah.
: index.html :: Selalu diperiksa ulang, supaya versi baru langsung terpakai.
### Setelah terbit
Buka di HP dengan jaringan biasa, bukan Wi-Fi kantor. Pasang pencatat kesalahan, supaya kamu tahu masalahnya sebelum pengguna mengeluh.
?? rx-terbit-netlify | tulis | Rute yang tetap hidup | 20 | text
Tulis satu baris isi `public/_redirects` supaya semua alamat mengirim `index.html` dengan status 200.
```solve
/*  /index.html  200
```
~ /* /index.html 200 :: Semua alamat diarahkan ke index.html
* Bagian pertama adalah pola untuk semua alamat, yaitu `/*`.
