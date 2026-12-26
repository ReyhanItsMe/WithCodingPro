# Halaman, data, dan pustaka
## rx-router | React Router: banyak halaman | Pindah halaman tanpa memuat ulang. | 11 | rr-modes,rr-install,rr-routing,rr-nav
React hanya mengurus tampilan. Alamat seperti `/menu` dan `/keranjang` diurus pustaka lain. Yang paling umum adalah **React Router**.
```bash
npm install react-router
```
```react
import { MemoryRouter, NavLink, Route, Routes } from "react-router";

function Beranda() { return <h2>Selamat datang</h2>; }
function Menu() { return <h2>Daftar menu</h2>; }
function TidakAda() { return <h2>Halaman tidak ditemukan</h2>; }

export default function App() {
  return (
    <MemoryRouter>
      <nav>
        <NavLink to="/" end>Beranda</NavLink>{" "}
        <NavLink to="/menu">Menu</NavLink>{" "}
        <NavLink to="/salah">Alamat salah</NavLink>
      </nav>
      <Routes>
        <Route index element={<Beranda />} />
        <Route path="menu" element={<Menu />} />
        <Route path="*" element={<TidakAda />} />
      </Routes>
    </MemoryRouter>
  );
}
---
a { margin-right: 12px; }
a.active { font-weight: 700; color: #b91c1c; }
```
> Contoh di aplikasi ini memakai `MemoryRouter`, karena pratinjaunya tidak punya kolom alamat. Di proyek sungguhan, ganti dengan `BrowserRouter` di `main.jsx`.
### Di proyek sungguhan
```jsx
// main.jsx
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
```
### Bagian-bagiannya
: BrowserRouter :: Membaca dan mengubah alamat di browser. Cukup satu di seluruh aplikasi.
: Routes :: Memilih satu `Route` yang cocok dengan alamat.
: Route path="menu" :: Menampilkan `element` di alamat `/menu`.
: index :: Halaman utama, di alamat induknya.
: path="*" :: Semua alamat yang tidak cocok.
: Link dan NavLink :: Tautan. `NavLink` mendapat kelas `active` di halaman yang sedang dibuka.
: end :: Supaya Beranda tidak ikut `active` di `/menu`.
### Jangan memakai <a> untuk halaman sendiri
```banding jsx
<a href="/menu">Menu</a>
---
<Link to="/menu">Menu</Link>
---
`<a>` memuat ulang seluruh aplikasi, sehingga semua state hilang. Pakai `<a>` hanya untuk situs lain.
```
### Paket lama
Tutorial lama mengimpor dari `react-router-dom`. Sekarang semuanya diimpor dari `react-router`.
### Tiga cara memakainya
: Declarative :: `BrowserRouter`. Hanya mengurus alamat. Paling sederhana.
: Data :: `createBrowserRouter`. Menambah pengambilan data dan formulir.
: Framework :: Memakai plugin Vite. Menambah render di server dan lainnya.
! useNavigate() may be used only in the context of a <Router> component. | Tidak ada router di atas komponen ini. | `App` belum dibungkus `BrowserRouter`. | Bungkus di `main.jsx`.
?? rx-router-halaman | isi | Dua halaman | 25
Lengkapi rute `/kontak` dan tautannya.
```start
import { Link, MemoryRouter, Route, Routes } from "react-router";

export default function App() {
  return (
    <MemoryRouter>
      <Link ___="/kontak">Kontak</Link>
      <Routes>
        <Route index element={<h1>Beranda</h1>} />
        <Route ___="kontak" ___={<h1>Hubungi kami</h1>} />
      </Routes>
    </MemoryRouter>
  );
}
```
```solve
import { Link, MemoryRouter, Route, Routes } from "react-router";

export default function App() {
  return (
    <MemoryRouter>
      <Link to="/kontak">Kontak</Link>
      <Routes>
        <Route index element={<h1>Beranda</h1>} />
        <Route path="kontak" element={<h1>Hubungi kami</h1>} />
      </Routes>
    </MemoryRouter>
  );
}
```
= teks("h1") ==> "Beranda" :: Halaman awal tampil
= klik("a").then(() => tunggu(50)).then(() => teks("h1")) ==> "Hubungi kami" :: Tautan membuka halaman kontak
* `Link` memakai `to`, `Route` memakai `path` dan `element`.
## rx-router-nilai | Membaca nilai dari alamat | useParams, useSearchParams, dan useNavigate. | 10 | rr-url,rr-nav,rr-routing
### Bagian yang berubah-ubah: useParams
Satu rute bisa melayani semua menu. Bagian yang berubah ditulis dengan titik dua.
```react
import { Link, MemoryRouter, Route, Routes, useParams } from "react-router";

const MENU = { 1: "Kopi susu", 2: "Teh melati" };

function Rincian() {
  const { id } = useParams();
  const nama = MENU[id];
  if (!nama) return <p>Menu nomor {id} tidak ada.</p>;
  return <h2>{nama}</h2>;
}

export default function App() {
  return (
    <MemoryRouter initialEntries={["/menu/1"]}>
      <Link to="/menu/1">Satu</Link> <Link to="/menu/2">Dua</Link> <Link to="/menu/99">Tidak ada</Link>
      <Routes><Route path="/menu/:id" element={<Rincian />} /></Routes>
    </MemoryRouter>
  );
}
```
Nilai dari alamat selalu berupa **teks**, dan bisa diisi apa saja oleh pengguna. Selalu siapkan tampilan untuk nilai yang tidak ada.
### Saringan dan pencarian: useSearchParams
Simpan saringan di alamat, misalnya `/menu?jenis=minuman`. Pengguna bisa membagikan tautannya, dan tombol Kembali bekerja dengan benar.
```react
import { MemoryRouter, useSearchParams } from "react-router";

const MENU = [{ nama: "Kopi", jenis: "minuman" }, { nama: "Roti", jenis: "makanan" }, { nama: "Teh", jenis: "minuman" }];

function Daftar() {
  const [cari, setCari] = useSearchParams();
  const jenis = cari.get("jenis") ?? "semua";
  const tampil = MENU.filter((x) => jenis === "semua" || x.jenis === jenis);
  return (
    <>
      {["semua", "minuman", "makanan"].map((x) => (
        <button key={x} aria-pressed={x === jenis} onClick={() => setCari(x === "semua" ? {} : { jenis: x })}>{x}</button>
      ))}
      <p>Alamat: /menu{cari.size > 0 && `?${cari}`}</p>
      <ul>{tampil.map((x) => <li key={x.nama}>{x.nama}</li>)}</ul>
    </>
  );
}

export default function App() {
  return <MemoryRouter><Daftar /></MemoryRouter>;
}
```
### Pindah lewat kode: useNavigate
```jsx
const pindah = useNavigate();

async function simpan(data) {
  await kirim(data);
  pindah("/pesanan");
}
```
: pindah("/pesanan") :: Membuka halaman lain.
: pindah(-1) :: Kembali ke halaman sebelumnya.
: pindah("/masuk", { replace: true }) :: Mengganti riwayat, sehingga tombol Kembali tidak balik ke sini.
Pakai `useNavigate` setelah sesuatu selesai, misalnya menyimpan. Untuk tautan yang ditekan pengguna, tetap pakai `Link`, supaya bisa dibuka di tab baru dan terbaca pembaca layar.
### State atau alamat?
Kalau pengguna memuat ulang halaman, apakah ia berharap keadaannya tetap? Kalau ya, simpan di alamat. Contohnya halaman ke berapa, kata pencarian, dan tab yang dibuka.
?? rx-router-nilai-id | isi | Meja nomor berapa? | 25
Tampilkan nomor meja dari alamat `/meja/7`.
```start
import { MemoryRouter, Route, Routes, ___ } from "react-router";

function Meja() {
  const { nomor } = ___;
  return <p>Meja {nomor}</p>;
}

export default function App() {
  return (
    <MemoryRouter initialEntries={["/meja/7"]}>
      <Routes><Route path="/meja/___" element={<Meja />} /></Routes>
    </MemoryRouter>
  );
}
```
```solve
import { MemoryRouter, Route, Routes, useParams } from "react-router";

function Meja() {
  const { nomor } = useParams();
  return <p>Meja {nomor}</p>;
}

export default function App() {
  return (
    <MemoryRouter initialEntries={["/meja/7"]}>
      <Routes><Route path="/meja/:nomor" element={<Meja />} /></Routes>
    </MemoryRouter>
  );
}
```
= teks("p") ==> "Meja 7" :: Nomor meja diambil dari alamat
* Bagian yang berubah ditulis `:nomor`.
* Hook-nya `useParams()`.
## rx-router-susun | Rute bertingkat dan halaman terkunci | Outlet, tata letak bersama, dan Navigate. | 10 | rr-routing,rr-nav
Kebanyakan halaman berbagi kepala dan menu yang sama. Tulis sekali di rute induk, lalu tandai tempat halaman anaknya dengan `<Outlet />`.
```react
import { Link, MemoryRouter, Navigate, Outlet, Route, Routes } from "react-router";
import { useState } from "react";

function Kerangka() {
  return (
    <>
      <header><strong>Kedai Sabrina</strong> <Link to="/">Menu</Link> <Link to="/dapur">Dapur</Link></header>
      <main style={{ padding: "8px 0" }}><Outlet /></main>
      <footer><small>Buka 08.00 sampai 21.00</small></footer>
    </>
  );
}

function Terkunci({ masuk }) {
  return masuk ? <Outlet /> : <Navigate to="/masuk" replace />;
}

export default function App() {
  const [masuk, setMasuk] = useState(false);
  return (
    <MemoryRouter>
      <Routes>
        <Route element={<Kerangka />}>
          <Route index element={<p>Daftar menu</p>} />
          <Route path="masuk" element={masuk ? <Navigate to="/dapur" replace /> : <button onClick={() => setMasuk(true)}>Masuk sebagai Sabrina</button>} />
          <Route element={<Terkunci masuk={masuk} />}>
            <Route path="dapur" element={<p>Pesanan dapur <button onClick={() => setMasuk(false)}>Keluar</button></p>} />
          </Route>
        </Route>
      </Routes>
    </MemoryRouter>
  );
}
```
### Cara membacanya
: <Route element={<Kerangka />}> :: Rute tanpa `path`. Hanya memberi tampilan bersama.
: <Outlet /> :: Tempat halaman anaknya ditampilkan.
: Terkunci :: Memeriksa dulu, lalu menampilkan anaknya atau pindah.
: <Navigate to="/masuk" /> :: Pindah halaman saat ditampilkan.
Saat berpindah antar halaman anak, `Kerangka` tidak dibuat ulang. State di dalamnya tetap ada.
### Penjagaan di React bukan keamanan
Siapa pun bisa membaca dan mengubah JavaScript di browsernya. Penjagaan ini hanya mengatur **tampilan**. Data rahasia harus dijaga server, yang memeriksa izin di setiap permintaan.
### Memecah kode per halaman
```jsx
const Laporan = lazy(() => import("./halaman/Laporan.jsx"));

<Suspense fallback={<p>Memuat…</p>}>
  <Outlet />
</Suspense>
```
Taruh `Suspense` di dalam `Kerangka`, supaya kepala halaman tetap terlihat selama menunggu.
?? rx-router-susun-outlet | isi | Tempat untuk halaman anak | 25
Tampilkan halaman anak di dalam `main`.
```start
import { MemoryRouter, ___, Route, Routes } from "react-router";

function Kerangka() {
  return <><h1>Kedai</h1><main><___ /></main></>;
}

export default function App() {
  return (
    <MemoryRouter initialEntries={["/menu"]}>
      <Routes>
        <Route element={<Kerangka />}>
          <Route path="menu" element={<p>Kopi dan teh</p>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}
```
```solve
import { MemoryRouter, Outlet, Route, Routes } from "react-router";

function Kerangka() {
  return <><h1>Kedai</h1><main><Outlet /></main></>;
}

export default function App() {
  return (
    <MemoryRouter initialEntries={["/menu"]}>
      <Routes>
        <Route element={<Kerangka />}>
          <Route path="menu" element={<p>Kopi dan teh</p>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}
```
= [teks("h1"), teks("main p")] ==> ["Kedai", "Kopi dan teh"] :: Kerangka dan halaman anak tampil bersama
* Komponennya bernama `Outlet`.
## rx-router-data | Rute yang mengambil data | loader, action, dan keadaan menunggu. | 11 | rr-data,rr-actions,rr-modes
Dalam mode **Data**, setiap rute menyebutkan data yang dibutuhkannya. Router mengambil data itu **sebelum** halaman ditampilkan.
```react
import { createMemoryRouter, Form, RouterProvider, useLoaderData, useNavigation } from "react-router";

const pesanan = ["Kopi susu"];
const tunggu = (ms) => new Promise((ok) => setTimeout(ok, ms));

function Pesanan() {
  const daftar = useLoaderData();
  const navigasi = useNavigation();
  const mengirim = navigasi.state !== "idle";
  return (
    <>
      <ul>{daftar.map((x, i) => <li key={i}>{x}</li>)}</ul>
      <Form method="post">
        <input name="menu" aria-label="Menu" defaultValue="Teh melati" />{" "}
        <button disabled={mengirim}>{mengirim ? "Menyimpan…" : "Pesan"}</button>
      </Form>
    </>
  );
}

const router = createMemoryRouter([
  {
    path: "/",
    Component: Pesanan,
    HydrateFallback: () => <p>Memuat…</p>,
    loader: async () => { await tunggu(200); return [...pesanan]; },
    action: async ({ request }) => {
      const data = await request.formData();
      await tunggu(500);
      pesanan.push(data.get("menu"));
      return null;
    },
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
```
Perhatikan: tidak ada `useEffect` dan tidak ada state untuk daftarnya. Setelah `action` selesai, router menjalankan semua `loader` lagi, sehingga daftarnya selalu baru.
### Di proyek sungguhan
```jsx
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
```
Buat routernya **di luar** komponen, satu kali saja.
### Bagian-bagiannya
: loader :: Mengambil data. Menerima `{ params, request }`.
: action :: Menangani formulir dengan `method="post"`.
: useLoaderData() :: Membaca hasil `loader`.
: useNavigation().state :: `"idle"`, `"loading"`, atau `"submitting"`.
: errorElement :: Tampilan kalau `loader` atau komponennya gagal.
: HydrateFallback :: Tampilan saat data pertama masih diambil.
### Keuntungannya
- Data semua rute bertingkat diambil **bersamaan**, bukan berantai.
- Halaman lama tetap terlihat sampai data halaman baru siap.
- Keadaan gagal diurus di satu tempat.
### loader atau TanStack Query?
`loader` cukup untuk data yang melekat pada halaman. TanStack Query unggul kalau data yang sama dipakai di banyak tempat dan perlu disimpan. Keduanya bisa dipakai bersama.
?? rx-router-data-baca | isi | Membaca hasil loader | 30
Lengkapi supaya halaman menampilkan nama dari `loader`.
```start
import { createMemoryRouter, RouterProvider, ___ } from "react-router";

function Profil() {
  const orang = ___;
  return <h1>{orang.nama}</h1>;
}

const router = createMemoryRouter([
  { path: "/", Component: Profil, HydrateFallback: () => null, ___: async () => ({ nama: "Sabrina" }) },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
```
```solve
import { createMemoryRouter, RouterProvider, useLoaderData } from "react-router";

function Profil() {
  const orang = useLoaderData();
  return <h1>{orang.nama}</h1>;
}

const router = createMemoryRouter([
  { path: "/", Component: Profil, HydrateFallback: () => null, loader: async () => ({ nama: "Sabrina" }) },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
```
= tunggu(100).then(() => teks("h1")) ==> "Sabrina" :: Data dari loader tampil
* Hook-nya `useLoaderData()`.
* Fungsi pengambil datanya bernama `loader`.
## rx-query | TanStack Query: data dari server | Simpanan, pengulangan, dan status tanpa useEffect. | 12 | rq-start,rq-defaults,rq-keys
Data server berbeda dari state biasa: datanya milik server, bisa berubah kapan saja, dan dipakai banyak komponen. **TanStack Query** mengurus pengambilan, penyimpanan, dan pembaruannya.
```bash
npm install @tanstack/react-query
```
```react
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";

const klien = new QueryClient();

async function ambilMenu() {
  const jawaban = await fetch("/api/menu");
  if (!jawaban.ok) throw new Error("Server menjawab " + jawaban.status);
  return jawaban.json();
}

function Menu() {
  const { data, isPending, isError, error } = useQuery({ queryKey: ["menu"], queryFn: ambilMenu });
  if (isPending) return <p>Memuat…</p>;
  if (isError) return <p role="alert">{error.message}</p>;
  return <ul>{data.map((x) => <li key={x.id}>{x.nama}</li>)}</ul>;
}

function Jumlah() {
  const { data } = useQuery({ queryKey: ["menu"], queryFn: ambilMenu });
  return <p>{data?.length ?? 0} menu tersedia</p>;
}

export default function App() {
  return (
    <QueryClientProvider client={klien}>
      <Jumlah />
      <Menu />
    </QueryClientProvider>
  );
}
```
Dua komponen meminta data yang sama, tetapi permintaannya **hanya satu**.
### Bagian-bagiannya
: QueryClient :: Tempat simpanan. Buat satu, di luar komponen.
: QueryClientProvider :: Membagikannya ke semua komponen.
: queryKey :: Nama simpanannya, selalu berupa array.
: queryFn :: Fungsi yang mengembalikan Promise. Harus **melempar error** kalau gagal.
: isPending :: Belum ada data sama sekali.
: isFetching :: Sedang mengambil, termasuk memperbarui di belakang.
### Kunci seperti daftar ketergantungan
Semua yang memengaruhi hasilnya harus masuk ke kunci.
```react
import { keepPreviousData, QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { useState } from "react";

const klien = new QueryClient();

function Rincian({ id }) {
  const { data, isPending, isFetching } = useQuery({
    queryKey: ["menu", id],
    queryFn: () => fetch(`/api/menu/${id}`).then((x) => x.json()),
    staleTime: 60_000,
    placeholderData: keepPreviousData,
  });
  if (isPending) return <p>Memuat…</p>;
  return <p style={{ opacity: isFetching ? 0.5 : 1 }}>{data.nama}: Rp{data.harga.toLocaleString("id-ID")}</p>;
}

export default function App() {
  const [id, setId] = useState(1);
  return (
    <QueryClientProvider client={klien}>
      {[1, 2, 3].map((x) => <button key={x} onClick={() => setId(x)}>Menu {x}</button>)}
      <Rincian id={id} />
    </QueryClientProvider>
  );
}
```
Buka menu 2, lalu kembali ke menu 1. Datanya langsung tampil dari simpanan.
### Kebiasaan bawaan yang perlu diketahui
: Data langsung dianggap lama :: Diperbarui lagi saat komponen baru tampil, jendela dibuka kembali, atau internet tersambung lagi. Atur dengan `staleTime`.
: Gagal diulang 3 kali :: Dengan jeda yang makin panjang, baru dinyatakan gagal.
: Disimpan 5 menit setelah tidak dipakai :: Atur dengan `gcTime`.
Kalau permintaanmu terlihat terlalu sering, naikkan `staleTime`. Itu biasanya yang kamu cari.
! No QueryClient set, use QueryClientProvider to set one | Tidak ada penyedia di atas komponen. | Komponennya berada di luar `QueryClientProvider`. | Bungkus aplikasinya di `main.jsx`.
?? rx-query-kunci | perbaiki | Data yang tidak ikut berganti | 30
Menekan tombol tidak mengganti menu, karena kuncinya selalu sama. Perbaiki.
```start
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { useState } from "react";

const klien = new QueryClient();

function Rincian({ id }) {
  const { data } = useQuery({
    queryKey: ["menu"],
    queryFn: () => fetch(`/api/menu/${id}`).then((x) => x.json()),
  });
  return <p>{data?.nama}</p>;
}

export default function App() {
  const [id, setId] = useState(1);
  return (
    <QueryClientProvider client={klien}>
      <button onClick={() => setId(3)}>Menu 3</button>
      <Rincian id={id} />
    </QueryClientProvider>
  );
}
```
```solve
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { useState } from "react";

const klien = new QueryClient();

function Rincian({ id }) {
  const { data } = useQuery({
    queryKey: ["menu", id],
    queryFn: () => fetch(`/api/menu/${id}`).then((x) => x.json()),
  });
  return <p>{data?.nama}</p>;
}

export default function App() {
  const [id, setId] = useState(1);
  return (
    <QueryClientProvider client={klien}>
      <button onClick={() => setId(3)}>Menu 3</button>
      <Rincian id={id} />
    </QueryClientProvider>
  );
}
```
= tunggu(150).then(() => klik("button")).then(() => tunggu(200)).then(() => teks("p")) ==> "Roti" :: Data berganti mengikuti id
* Tambahkan `id` ke dalam `queryKey`.
## rx-mutasi | Mengubah data di server | useMutation dan memperbarui simpanan. | 11 | rq-mutations,rq-invalidate
`useQuery` untuk membaca. Untuk menambah, mengubah, dan menghapus, pakai `useMutation`.
```react
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const server = [{ id: 1, nama: "Kopi susu" }];
const tunggu = (ms) => new Promise((ok) => setTimeout(ok, ms));
const ambil = async () => { await tunggu(200); return [...server]; };
const tambah = async (nama) => {
  await tunggu(600);
  if (nama === "") throw new Error("Nama menu harus diisi");
  server.push({ id: server.length + 1, nama });
};

const klien = new QueryClient();

function Menu() {
  const simpanan = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ["menu"], queryFn: ambil });
  const simpan = useMutation({
    mutationFn: tambah,
    onSuccess: () => simpanan.invalidateQueries({ queryKey: ["menu"] }),
  });
  return (
    <>
      <ul>
        {data.map((x) => <li key={x.id}>{x.nama}</li>)}
        {simpan.isPending && <li style={{ opacity: 0.5 }}>{simpan.variables}</li>}
      </ul>
      <form onSubmit={(e) => { e.preventDefault(); simpan.mutate(new FormData(e.currentTarget).get("nama")); }}>
        <input name="nama" aria-label="Nama menu" defaultValue="Teh tarik" /> <button disabled={simpan.isPending}>Tambah</button>
      </form>
      {simpan.isError && <p role="alert">{simpan.error.message}</p>}
    </>
  );
}

export default function App() {
  return <QueryClientProvider client={klien}><Menu /></QueryClientProvider>;
}
```
### Alurnya
1. `simpan.mutate(nama)` menjalankan `mutationFn`.
2. Selama menunggu, `variables` berisi nilai yang dikirim, dipakai untuk tampilan sementara.
3. Kalau berhasil, `invalidateQueries` menandai data `["menu"]` sebagai lama.
4. Daftar yang sedang tampil langsung diambil ulang.
Karena `onSuccess` mengembalikan Promise-nya, `isPending` tetap `true` sampai daftar barunya datang. Tampilan sementaranya berganti tanpa berkedip.
### Kunci bertingkat
`invalidateQueries({ queryKey: ["menu"] })` juga mengenai `["menu", 1]` dan `["menu", { jenis: "minuman" }]`. Susun kunci dari yang umum ke yang khusus.
### Sifat bawaannya
- Mutasi **tidak** diulang otomatis kalau gagal. Mengirim pesanan dua kali lebih buruk daripada gagal.
- `mutate` tidak melempar error. Pakai `isError`, `onError`, atau `mutateAsync` dengan `try/catch`.
### Actions atau useMutation?
: Actions React :: Cukup untuk formulir sederhana, tanpa paket tambahan.
: useMutation :: Pilihan yang baik kalau kamu sudah memakai TanStack Query, karena simpanannya perlu diperbarui.
?? rx-mutasi-segar | isi | Daftar yang diperbarui | 30
Setelah menambah, buat daftarnya diambil ulang.
```start
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const server = ["Kopi"];
const klien = new QueryClient();

function Menu() {
  const simpanan = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ["menu"], queryFn: async () => [...server] });
  const tambah = useMutation({
    ___: async (nama) => { server.push(nama); },
    onSuccess: () => simpanan.___({ queryKey: ["menu"] }),
  });
  return <button onClick={() => tambah.mutate("Teh")}>{data.join(", ")}</button>;
}

export default function App() {
  return <QueryClientProvider client={klien}><Menu /></QueryClientProvider>;
}
```
```solve
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const server = ["Kopi"];
const klien = new QueryClient();

function Menu() {
  const simpanan = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ["menu"], queryFn: async () => [...server] });
  const tambah = useMutation({
    mutationFn: async (nama) => { server.push(nama); },
    onSuccess: () => simpanan.invalidateQueries({ queryKey: ["menu"] }),
  });
  return <button onClick={() => tambah.mutate("Teh")}>{data.join(", ")}</button>;
}

export default function App() {
  return <QueryClientProvider client={klien}><Menu /></QueryClientProvider>;
}
```
= tunggu(60).then(() => klik("button")).then(() => tunggu(150)).then(() => teks("button")) ==> "Kopi, Teh" :: Daftar berisi menu baru
* Fungsi pengirimnya bernama `mutationFn`.
* Tandai datanya sebagai lama dengan `invalidateQueries`.
## rx-zustand | Zustand: state bersama yang ringkas | Satu tempat simpan untuk banyak komponen. | 11 | zustand,zustand-update,zustand-persist
Context cocok untuk data yang jarang berubah. Untuk keranjang belanja yang berubah terus dan dipakai banyak komponen, **Zustand** lebih sederhana dan hanya merender yang perlu.
```bash
npm install zustand
```
```react
import { create } from "zustand";

const useKeranjang = create((set) => ({
  isi: {},
  tambah: (nama) => set((lama) => ({ isi: { ...lama.isi, [nama]: (lama.isi[nama] ?? 0) + 1 } })),
  kosongkan: () => set({ isi: {} }),
}));

function Lencana() {
  const total = useKeranjang((s) => Object.values(s.isi).reduce((a, b) => a + b, 0));
  return <strong>Keranjang: {total}</strong>;
}

function Menu() {
  const tambah = useKeranjang((s) => s.tambah);
  return <p>{["Kopi", "Teh", "Roti"].map((x) => <button key={x} onClick={() => tambah(x)}>{x}</button>)}</p>;
}

function Rincian() {
  const isi = useKeranjang((s) => s.isi);
  const kosongkan = useKeranjang((s) => s.kosongkan);
  return (
    <>
      <ul>{Object.entries(isi).map(([nama, n]) => <li key={nama}>{nama} × {n}</li>)}</ul>
      <button onClick={kosongkan}>Kosongkan</button>
    </>
  );
}

export default function App() {
  return <><Lencana /><Menu /><Rincian /></>;
}
```
Tidak ada penyedia dan tidak ada props yang diteruskan.
### Bagian-bagiannya
: create((set, get) => ({...})) :: Membuat tempat simpan, sekaligus hook untuk membacanya.
: set({ isi: {} }) :: Menggabungkan nilai baru dengan yang lama. Hanya satu tingkat.
: get() :: Membaca nilai saat ini di dalam fungsi.
: useKeranjang((s) => s.isi) :: Memilih bagian yang dibutuhkan. Komponen hanya dirender kalau bagian itu berubah.
### Pilih sekecil mungkin
```banding jsx
const { tambah } = useKeranjang();
---
const tambah = useKeranjang((s) => s.tambah);
---
Bentuk pertama berlangganan ke **semua** isi, sehingga komponen dirender setiap ada perubahan apa pun.
```
Jangan membuat array atau objek baru di dalam pemilih, karena dianggap selalu berubah dan bisa berputar terus. Kalau perlu, bungkus dengan `useShallow` dari `zustand/react/shallow`.
### Menyimpan ke localStorage
```jsx
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useKeranjang = create(
  persist(
    (set) => ({ isi: {}, tambah: (nama) => { /* ... */ } }),
    { name: "keranjang" },
  ),
);
```
Isinya tetap ada setelah halaman dimuat ulang. Jangan menyimpan token masuk atau data rahasia di sini.
### Memakai di luar komponen
`useKeranjang.getState().tambah("Kopi")` bisa dipanggil dari file biasa, misalnya dari penangan WebSocket.
### Bagaimana dengan Redux?
Redux Toolkit masih banyak dipakai di proyek besar. Prinsipnya mirip: satu tempat simpan, perubahan lewat fungsi. Kalau kamu bergabung di proyek yang memakainya, pengetahuan `useReducer` akan sangat membantu.
?? rx-zustand-suka | tulis | Penghitung suka bersama | 30
Buat `useSuka` dengan `jumlah` mulai 0 dan fungsi `tambah` yang menambah satu.
```start
import { create } from "zustand";

// Tulis useSuka di sini

function Angka() {
  return <p>{useSuka((s) => s.jumlah)}</p>;
}
function Tombol() {
  const tambah = useSuka((s) => s.tambah);
  return <button onClick={tambah}>Suka</button>;
}
export default function App() {
  return <><Angka /><Tombol /></>;
}
```
```solve
import { create } from "zustand";

const useSuka = create((set) => ({
  jumlah: 0,
  tambah: () => set((s) => ({ jumlah: s.jumlah + 1 })),
}));

function Angka() {
  return <p>{useSuka((s) => s.jumlah)}</p>;
}
function Tombol() {
  const tambah = useSuka((s) => s.tambah);
  return <button onClick={tambah}>Suka</button>;
}
export default function App() {
  return <><Angka /><Tombol /></>;
}
```
= klik("button", 3).then(() => teks("p")) ==> "3" :: Kedua komponen berbagi angka yang sama
* `create` menerima fungsi yang mengembalikan objek.
* `tambah` memanggil `set((s) => ({ jumlah: s.jumlah + 1 }))`.
## rx-pilih-state | Data ini disimpan di mana? | Peta keputusan untuk seluruh jenis state. | 7 | choosing-the-state-structure,rr-url,rq-start,zustand
Kebanyakan aplikasi menjadi rumit karena data disimpan di tempat yang salah. Jawab pertanyaan ini berurutan.
1. **Bisa dihitung dari data lain?** Jangan disimpan. Hitung saat render.
2. **Berasal dari server?** TanStack Query, `loader`, atau fitur framework.
3. **Harus tetap ada saat tautannya dibagikan?** Simpan di alamat.
4. **Hanya dipakai satu komponen?** `useState`.
5. **Dipakai beberapa komponen berdekatan?** Angkat ke induk terdekat.
6. **Dipakai di mana-mana, tetapi jarang berubah?** Context. Contohnya tema dan bahasa.
7. **Dipakai di mana-mana dan sering berubah?** Zustand.
8. **Tidak tampil di layar?** `useRef`.
### Contoh untuk toko
: Daftar menu :: TanStack Query, karena milik server.
: Kata pencarian dan halaman ke berapa :: Alamat.
: Modal sedang terbuka :: `useState`.
: Isi keranjang sebelum dibayar :: Zustand dengan `persist`.
: Total harga :: Dihitung dari keranjang.
: Mode gelap :: Context, atau Zustand.
: Isian formulir :: Kolom tidak terkontrol, `useState`, atau React Hook Form.
### Kesalahan terbesar
Menyalin data server ke Zustand atau context. Kamu harus mengurus sendiri kapan datanya dianggap lama, dan salinannya mudah berbeda dengan aslinya.
```banding jsx
const { data } = useQuery({ queryKey: ["menu"], queryFn: ambilMenu });
useEffect(() => { setMenu(data); }, [data]);
---
const { data: menu } = useQuery({ queryKey: ["menu"], queryFn: ambilMenu });
---
Data dari `useQuery` sudah bisa dipakai di komponen mana pun dengan kunci yang sama.
```
> Mulai dari yang paling sederhana. Memindahkan `useState` ke Zustand nanti jauh lebih mudah daripada membongkar tempat simpan yang terlalu besar.
?? rx-pilih-state-hitung | perbaiki | Total yang disimpan dua kali | 25
`total` bisa dihitung dari `isi`. Hapus state `total` dan perbaiki hasilnya.
```start
import { useState } from "react";

export default function App() {
  const [isi, setIsi] = useState([{ nama: "Kopi", harga: 18000 }]);
  const [total, setTotal] = useState(18000);
  function tambah() {
    setIsi([...isi, { nama: "Teh", harga: 10000 }]);
  }
  return <><p>{total}</p><button onClick={tambah}>Teh</button></>;
}
```
```solve
import { useState } from "react";

export default function App() {
  const [isi, setIsi] = useState([{ nama: "Kopi", harga: 18000 }]);
  const total = isi.reduce((jumlah, x) => jumlah + x.harga, 0);
  function tambah() {
    setIsi([...isi, { nama: "Teh", harga: 10000 }]);
  }
  return <><p>{total}</p><button onClick={tambah}>Teh</button></>;
}
```
= klik("button").then(() => teks("p")) ==> "28000" :: Total mengikuti isi keranjang
!~ setTotal :: Total tidak disimpan di state
* Pakai `reduce` untuk menjumlahkan harga.
## rx-form-pustaka | React Hook Form dan Zod | Untuk formulir panjang. | 10 | rhf,zod,form
Formulir dengan dua kolom cukup memakai cara bawaan. Untuk formulir panjang dengan banyak aturan, dua pustaka ini sering dipakai bersama.
```bash
npm install react-hook-form zod @hookform/resolvers
```
: React Hook Form :: Mengurus isian, kesalahan, dan status kirim tanpa merender ulang setiap ketikan.
: Zod :: Menulis bentuk data yang benar, lalu memeriksanya.
### React Hook Form saja
```jsx
import { useForm } from "react-hook-form";

export default function Pesan({ onKirim }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  return (
    <form onSubmit={handleSubmit(onKirim)} noValidate>
      <label htmlFor="nama">Nama</label>
      <input
        id="nama"
        aria-invalid={Boolean(errors.nama)}
        {...register("nama", { required: "Nama harus diisi", minLength: { value: 3, message: "Minimal 3 huruf" } })}
      />
      {errors.nama && <p role="alert">{errors.nama.message}</p>}
      <button disabled={isSubmitting}>Kirim</button>
    </form>
  );
}
```
: register("nama", aturan) :: Menghubungkan kolom. Mengembalikan `name`, `ref`, `onChange`, dan `onBlur`.
: handleSubmit(onKirim) :: Memeriksa dulu. `onKirim` hanya dipanggil kalau semuanya benar.
: errors :: Kesalahan per kolom.
### Aturan dengan Zod
```js
import { z } from "zod";

export const bentukPesanan = z.object({
  nama: z.string().trim().min(3, "Minimal 3 huruf"),
  jumlah: z.coerce.number().int().min(1, "Minimal 1").max(20, "Maksimal 20"),
  email: z.email("Email tidak benar"),
});

const hasil = bentukPesanan.safeParse({ nama: "Ra", jumlah: "2", email: "sabrina" });
```
: safeParse(data) :: Tidak melempar error. Mengembalikan `{ success, data }` atau `{ success, error }`.
: z.coerce.number() :: Mengubah teks dari kolom menjadi angka dulu.
### Menggabungkan keduanya
```jsx
import { zodResolver } from "@hookform/resolvers/zod";

const { register, handleSubmit } = useForm({
  resolver: zodResolver(bentukPesanan),
  defaultValues: { nama: "", jumlah: 1, email: "" },
});
```
Dengan TypeScript, `z.infer<typeof bentukPesanan>` memberi tipe datanya, jadi tidak perlu ditulis dua kali.
### Zod juga untuk jawaban server
```js
const bentukMenu = z.array(z.object({ id: z.number(), nama: z.string(), harga: z.number() }));
const menu = bentukMenu.parse(await jawaban.json());
```
Kalau bentuk jawabannya berubah, kesalahannya langsung jelas di sini, bukan muncul sebagai `undefined` di halaman lain.
> Pemeriksaan di browser membantu pengguna. Server tetap harus memeriksa ulang, karena permintaan bisa dikirim tanpa melewati formulirmu.
?? rx-form-pustaka-zod | isi | Bentuk data menu | 25 | javascript
Lengkapi: `nama` berupa teks minimal 3 huruf, `harga` berupa angka minimal 1000.
```start
import { z } from "zod";

export const bentukMenu = z.___({
  nama: z.___().min(3),
  harga: z.___().min(___),
});
```
```solve
import { z } from "zod";

export const bentukMenu = z.object({
  nama: z.string().min(3),
  harga: z.number().min(1000),
});
```
~ z.object({ :: Bentuknya sebuah objek
~ nama: z.string().min(3) :: Nama berupa teks
~ harga: z.number().min(1000) :: Harga berupa angka
* Teks memakai `string`, angka memakai `number`.
