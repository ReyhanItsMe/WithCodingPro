# Mulai dari nol

## nx-dasar | Next.js dari nol | Membuat proyek dan menjalankan server pengembangan. | 18 | nx-pasang

React mengurus tampilan. **Next.js** melengkapinya dengan alamat halaman, server, data, cache, dan cara merilisnya, dalam satu proyek.
Materi ini memakai Next.js 16 dengan **App Router**, cara yang dianjurkan untuk proyek baru.

### Membuat proyek
Butuh Node.js 20.9 atau lebih baru.
```bash
npx create-next-app@latest kedai --yes
cd kedai
npm run dev
```
Buka `http://localhost:3000`. Pilihan bawaannya sudah berisi TypeScript, Tailwind CSS, ESLint, dan App Router.
: app/page.tsx :: Isi halaman utama.
: app/layout.tsx :: Kerangka untuk semua halaman.
: public/ :: Gambar dan file yang dikirim apa adanya.
: next.config.ts :: Pengaturan.
> Next.js butuh server Node.js, jadi contohnya tidak dijalankan di aplikasi ini. Kode di materi ini sudah dibangun dan diuji dengan Next.js 16.5.

?? nx-dasar-halaman | tulis | Halaman pertamamu | 20
Tulis page.tsx yang mengekspor komponen server bawaan berisi judul Menu Kedai di dalam main.
```start
// Tulis kodemu di bawah ini
```
```solve
export default function Menu() {
  return <main><h1>Menu Kedai</h1></main>;
}
```
~ export default function :: Halaman mengekspor komponen bawaan
~ <h1>Menu Kedai</h1> :: Judulnya tertulis
* Komponen halaman adalah fungsi yang mengembalikan tampilan.

?? nx-dasar-tautan | isi | Tautan navigasi | 20
Lengkapi atributnya supaya Link mengarah ke alamat /menu.
```start
import Link from "next/link";

export default function Navigasi() {
  return <Link ___="/menu">Menu</Link>;
}
```
```solve
import Link from "next/link";

export default function Navigasi() {
  return <Link href="/menu">Menu</Link>;
}
```
~ <Link href="/menu"> :: href mengarah ke /menu
* Atribut alamat pada Link bernama href, sama seperti a.

## nx-alamat | Folder menjadi alamat | Segmen folder dan berkas page.tsx. | 15 | nx-halaman

### Folder menjadi alamat
: app/page.tsx → / :: Halaman utama.
: app/menu/page.tsx → /menu :: Folder biasa.
: app/menu/[id]/page.tsx → /menu/7 :: Folder dengan kurung siku menerima nilai apa pun.
: app/api/menu/route.ts → /api/menu :: Menjawab data, bukan halaman.
Hanya folder yang berisi `page.tsx` atau `route.ts` yang bisa dibuka. File lain di dalam `app` aman dari luar.

?? nx-alamat-menu | tulis | Halaman menu pertama | 20
Untuk alamat /menu, halaman adalah berkas page.tsx di dalam folder menu. Tulis isinya: komponen server bawaan berisi judul Menu.
```start
// Tulis kodemu di bawah ini
```
```solve
export default function Menu() {
  return <main><h1>Menu</h1></main>;
}
```
~ export default function Menu :: Halaman menu diekspor bawaan
~ <h1>Menu</h1> :: Judulnya tertulis
* Folder app/menu menjadi alamat /menu dengan page.tsx di dalamnya.

?? nx-alamat-isi | isi | Isi halaman menu | 20
Lengkapi isi pengembaliannya supaya judul Menu tampil.
```start
// app/menu/page.tsx
export default function Menu() {
  return ___;
}
```
```solve
// app/menu/page.tsx
export default function Menu() {
  return <h1>Menu</h1>;
}
```
~ return <h1>Menu</h1>; :: Isi halaman adalah judul Menu
* Kembalikan elemen h1 langsung dari fungsi halamannya.

## nx-kerangka | Kerangka dan tautan | layout.tsx dan navigasi dengan Link. | 18 | nx-halaman

### Kerangka dan tautan
```tsx
// app/layout.tsx
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: { default: "Kedai Sabrina", template: "%s | Kedai Sabrina" },
  description: "Kopi, teh, dan roti setiap hari.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <nav>
          <Link href="/">Beranda</Link> <Link href="/menu">Menu</Link>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
```
: children :: Halaman yang sedang dibuka.
: Link :: Berpindah tanpa memuat ulang seluruh halaman.
: metadata :: Judul dan deskripsi untuk mesin pencari. `%s` diganti judul halamannya.
Kerangka utama wajib berisi `<html>` dan `<body>`. Saat berpindah halaman, kerangka tidak digambar ulang.

?? nx-kerangka-layout | isi | Anak di tengah layout | 20
Lengkapi supaya halaman anak tampil di dalam main lewat children.
```start
export default function Layout({ children }) {
  return <main>{___}</main>;
}
```
```solve
export default function Layout({ children }) {
  return <main>{children}</main>;
}
```
~ <main>{children}</main> :: children mengisi kerangka
* Props layout yang berisi halaman anak bernama children.

?? nx-kerangka-link | perbaiki | Tautan tanpa muat ulang | 25
Tautan <a> biasa memuat ulang seluruh aplikasi. Ganti menjadi Link dari next/link untuk navigasi satu halaman.
```start
export default function Navigasi() {
  return (
    <nav>
      <a href="/menu">Menu</a>
    </nav>
  );
}
```
```solve
import Link from "next/link";

export default function Navigasi() {
  return (
    <nav>
      <Link href="/menu">Menu</Link>
    </nav>
  );
}
```
~ <Link href="/menu"> :: Tautan memakai komponen Link
~ from "next/link" :: Link diimpor dari next/link
!~ <a href= :: Tag jangkar biasa sudah diganti
* Impor Link lalu tulis <Link href="/menu">.

## nx-grup | Kelompok rute dan konvensi berkas | Folder berkurung dan peran nama berkas. | 18 | nx-grup,nx-konvensi

Folder berbentuk kurung — (marketing), (toko), (admin) — adalah **kelompok rute**: hanya untuk mengorganisasi berkas. Nama kurungnya sama sekali tidak masuk alamat.

```text
app/(marketing)/page.tsx       -> /
app/(toko)/menu/page.tsx       -> /menu
app/(admin)/laporan/page.tsx   -> /laporan
```
: Kelompok rute :: Folder berkurung yang tidak memengaruhi URL. Gunanya mengelompokkan halaman menurut tata letak atau audiensnya.
: Banyak layout akar :: Bila folder app tidak punya layout.tsx sendiri, tiap kelompok rute boleh punya layout akarnya sendiri, lengkap dengan <html> dan <body>.
: Folder privat _folder :: Diawali garis bawah; tidak pernah menjadi rute. Tempat komponen pendukung yang tidak punya alamat.

> Kelompok rute adalah alat organisasi, bukan pengaman. Halaman (admin) tetap bisa dibuka siapa pun yang tahu alamatnya — keamanan ada di materi rahasia dan data security.

### Konvensi nama berkas di satu folder

Setiap nama berkas punya peran tetap di App Router:

: page.tsx :: Isi halaman segmen itu sendiri.
: layout.tsx :: Kerangka bersama untuk segmen ini dan semua anaknya.
: template.tsx :: Seperti layout, tetapi dibuat ulang segar pada setiap navigasi.
: loading.tsx :: Fallback Suspense segmen (materi loading dan streaming).
: error.tsx :: Batas galat segmen (materi galat dan rahasia).
: not-found.tsx :: Tampilan 404 segmen ini.
: default.tsx :: Fallback parallel routes (materi paralel dan modal).

?? nx-grup-admin | tulis | Layout panel admin | 25
Tulis layout kelompok (admin): section berisi judul Panel Admin lalu children.
```start
// Tulis kodemu di bawah ini
```
```solve
export default function AdminLayout({ children }) {
  return (
    <section>
      <h1>Panel Admin</h1>
      {children}
    </section>
  );
}
```
~ Panel Admin :: Judul panelnya tertulis
~ {children} :: Halaman anak tampil di dalamnya
* Layout kelompok hanya membedakan kerangka, alamatnya tidak berubah.

?? nx-grup-laporan | isi | Alamat tanpa kurung | 20
Berkas ini tinggal di app/(admin)/laporan/page.tsx. Nama kelompok (admin) tidak masuk alamat. Lengkapi isi halamannya.
```start
// app/(admin)/laporan/page.tsx -> alamat: /laporan
export default function Laporan() {
  return ___;
}
```
```solve
// app/(admin)/laporan/page.tsx -> alamat: /laporan
export default function Laporan() {
  return <h1>Laporan</h1>;
}
```
~ return <h1>Laporan</h1>; :: Isi halaman laporan
* Folder berk kurung hanya mengelompokkan; alamatnya /laporan.

## nx-dinamis | Segmen dinamis dan catch-all | [id], [...slug], dan [[...slug]]. | 18 | nx-dinamis

Folder berk kurung siku adalah **segmen dinamis**: satu berkas page melayani banyak alamat yang nilainya berubah-ubah.

```text
app/produk/[id]/page.tsx        -> /produk/42
app/dokumen/[...slug]/page.tsx  -> /dokumen/a/b/c
app/arsip/[[...slug]]/page.tsx  -> /arsip dan /arsip/2026
```

```tsx
export default async function Produk({ params }) {
  const { id } = await params;
  return <main><h1>Produk {id}</h1></main>;
}
```
: [id] :: Satu segmen bernilai apa pun, terbaca lewat params.id. Di Next.js terbaru params adalah Promise — selalu await sebelum dibaca.
: [...slug] :: Catch-all: semua sisa segmen menjadi array satu params.slug, misalnya ["a", "b", "c"].
: [[...slug]] :: Catch-all opsional: juga cocok untuk segmen induknya sendiri tanpa tambahan apa pun.

> Satu folder tidak boleh punya dua segmen dinamis sejajar dengan nama berbeda, misalnya [id] dan [produk] berdampingan. Kompiler routing menolaknya karena ambigu.

?? nx-dinamis-params | isi | Tunggu params | 20
Lengkapi supaya nilai id dibaca dari params yang telah ditunggu.
```start
export default async function Produk({ params }) {
  const { id } = await ___;
  return <main><h1>Produk {id}</h1></main>;
}
```
```solve
export default async function Produk({ params }) {
  const { id } = await params;
  return <main><h1>Produk {id}</h1></main>;
}
```
~ await params; :: params adalah Promise yang harus ditunggu
* Di Next.js terbaru, params selalu di-await dulu.

?? nx-dinamis-slug | tulis | Tangkap semua sisa segmen | 30
Tulis halaman catch-all: tunggu params, ambil slug, dan tampilkan gabungan slug dengan garis miring sebagai judul.
```start
// Tulis kodemu di bawah ini
```
```solve
export default async function Dokumen({ params }) {
  const { slug } = await params;
  return <h1>{slug.join("/")}</h1>;
}
```
~ await params; :: Params ditunggu dahulu
~ slug.join("/") :: Sisa segmen digabung dengan garis miring
* Catch-all [...] membuat slug berupa array string.

## nx-komponen | Server dan client component | Memilih tempat yang tepat untuk kode. | 20 | nx-sc

### Komponen server dan komponen browser
Ini perbedaan terbesar dengan React biasa. Di Next.js, komponen berjalan **di server** secara bawaan.
: Komponen server :: Boleh `async`, boleh membaca database dan rahasia. Kodenya tidak dikirim ke browser.
: Komponen browser :: Diawali `"use client"`. Dibutuhkan untuk `useState`, `onClick`, dan `useEffect`.
```tsx
// app/menu/jumlah.tsx
"use client";

import { useState } from "react";

export function Jumlah() {
  const [n, setN] = useState(1);
  return (
    <button type="button" onClick={() => setN(n + 1)}>
      Jumlah: {n}
    </button>
  );
}
```
Taruh `"use client"` pada komponen **sekecil mungkin**, seperti tombol tadi. Halaman di sekitarnya tetap di server, sehingga yang diunduh pengunjung lebih sedikit.

! You're importing a module that depends on `useState` into a React Server Component module. | Hook dipakai di komponen server. | File itu belum ditandai sebagai komponen browser. | Tulis `"use client"` di baris pertama, atau pindahkan bagian itu ke komponen kecil.
! Hydration failed because the server rendered text didn't match the client. | Hasil di server berbeda dengan di browser. | Biasanya karena `Math.random()`, waktu, atau ukuran layar. | Hitung nilainya di `useEffect`, atau kirim dari server.

?? nx-dasar-klien | perbaiki | Tombol yang ditolak | 20
Next.js menolak komponen ini karena memakai `useState` di server. Perbaiki dengan satu baris.
```start
import { useState } from "react";

export function Suka() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>Suka {n}</button>;
}
```
```solve
"use client";

import { useState } from "react";

export function Suka() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>Suka {n}</button>;
}
```
~ "use client" ; import { useState } :: Ditandai sebagai komponen browser di baris pertama
* Penandanya ditulis di baris pertama file, dengan tanda petik.

?? nx-komponen-props | ganti | Data dari server, bukan fetch di klien | 30
Komponen klien ini mengambil data sendiri dengan useEffect. Ganti supaya server yang mengambil dan meneruskannya sebagai props menu.
```start
"use client";

import { useEffect, useState } from "react";

export default function Daftar() {
  const [menu, setMenu] = useState([]);
  useEffect(() => {
    fetch("/api/menu").then((r) => r.json()).then(setMenu);
  }, []);
  return <ul>{menu.map((m) => <li key={m.id}>{m.nama}</li>)}</ul>;
}
```
```solve
"use client";

export default function Daftar({ menu }) {
  return <ul>{menu.map((m) => <li key={m.id}>{m.nama}</li>)}</ul>;
}
```
~ function Daftar({ menu }) :: menu datang sebagai props
!~ useEffect :: Klien tidak lagi mengambil data sendiri
* Server induk memanggil Daftar dengan isi={data}; di sini cukup terima sebagai props.

# Data dan formulir

## nx-data | Mengambil data di server | fetch di server dan memeriksa respons. | 22 | nx-data

### Mengambil data
Datanya ditulis di file terpisah. `Map` di sini mewakili database.
```tsx
// app/lib/menu.ts
import "server-only";

export type Menu = { id: number; nama: string; harga: number };

const data = new Map<number, Menu>([
  [1, { id: 1, nama: "Kopi", harga: 18000 }],
  [2, { id: 2, nama: "Teh", harga: 10000 }],
]);

export async function semuaMenu(): Promise<Menu[]> {
  return [...data.values()];
}

export async function satuMenu(id: number): Promise<Menu | undefined> {
  return data.get(id);
}

export async function simpanMenu(nama: string, harga: number): Promise<Menu> {
  const menu = { id: data.size + 1, nama, harga };
  data.set(menu.id, menu);
  return menu;
}
```
: import "server-only" :: Proyek gagal dibangun kalau file ini tidak sengaja dipakai komponen browser. Rahasiamu tidak bocor.
Halamannya cukup menunggu datanya, tanpa `useEffect`:
```tsx
// app/menu/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { semuaMenu } from "../lib/menu";
import { FormMenu } from "./form";
import { Jumlah } from "./jumlah";

export const metadata: Metadata = { title: "Menu" };

async function Daftar() {
  await connection();
  const menu = await semuaMenu();
  return (
    <ul>
      {menu.map((m) => (
        <li key={m.id}>
          <Link href={`/menu/${m.id}`}>{m.nama}</Link> Rp{m.harga} <Jumlah />
        </li>
      ))}
    </ul>
  );
}

export default function HalamanMenu() {
  return (
    <>
      <h1>Menu</h1>
      <Suspense fallback={<p>Mengambil menu…</p>}>
        <Daftar />
      </Suspense>
      <FormMenu />
    </>
  );
}
```
: Suspense :: Judul langsung tampil, daftarnya menyusul setelah siap. Ini disebut **streaming**.
: connection() :: Menunggu sampai ada permintaan sungguhan, supaya datanya selalu baru.
Di proyek baru, Next.js menolak membangun halaman yang menunggu data segar di luar `Suspense`. Itu disengaja, supaya pengunjung tidak menatap layar kosong.

?? nx-data-fetch | isi | Ambil data di server | 20
Lengkapi panggilan fetch-nya supaya respons menu diambil di komponen server ini.
```start
export default async function Menu() {
  const res = await ___("/api/menu");
  const data = await res.json();
  return <Daftar isi={data} />;
}
```
```solve
export default async function Menu() {
  const res = await fetch("/api/menu");
  const data = await res.json();
  return <Daftar isi={data} />;
}
```
~ await fetch( :: fetch ditunggu di server
* Fungsi pengambil data bawaan JavaScript adalah fetch.

?? nx-data-salah | perbaiki | Periksa status respons | 25
Kode ini langsung membaca JSON walau responsnya galat. Tambahkan pemeriksaan res.ok yang melempar galat bila gagal.
```start
export default async function Menu() {
  const res = await fetch("/api/menu");
  const data = await res.json();
  return <Daftar isi={data} />;
}
```
```solve
export default async function Menu() {
  const res = await fetch("/api/menu");
  if (!res.ok) throw new Error("Gagal memuat menu");
  const data = await res.json();
  return <Daftar isi={data} />;
}
```
~ if (!res.ok) :: Status respons diperiksa
* fetch tidak melempar galat untuk status HTTP buruk; periksa res.ok sendiri.

?? nx-data-segar | isi | Jangan simpan hasil fetch | 20
Lengkapi opsi fetch-nya supaya hasil tidak disimpan cache dan selalu segar.
```start
export default async function Menu() {
  const res = await fetch("/api/menu", ___);
  const data = await res.json();
  return <Daftar isi={data} />;
}
```
```solve
export default async function Menu() {
  const res = await fetch("/api/menu", { cache: "no-store" });
  const data = await res.json();
  return <Daftar isi={data} />;
}
```
~ { cache: "no-store" } :: Mode tanpa simpan cache
* cache: "no-store" melarang penyimpanan hasil fetch.

## nx-params | Params dan searchParams | Membaca nilai alamat di server dan klien. | 20 | nx-data

### Alamat dengan nilai
```tsx
// app/menu/[id]/page.tsx
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { satuMenu } from "../../lib/menu";

type Props = { params: Promise<{ id: string }> };

async function Isi({ params }: Props) {
  const { id } = await params;
  const menu = await satuMenu(Number(id));
  if (!menu) notFound();
  return (
    <>
      <h1>{menu.nama}</h1>
      <p>Rp{menu.harga}</p>
    </>
  );
}

export default function HalamanSatu({ params }: Props) {
  return (
    <Suspense fallback={<p>Sebentar…</p>}>
      <Isi params={params} />
    </Suspense>
  );
}
```
`params` adalah **Promise**, jadi harus di-`await`. `notFound()` menampilkan halaman tidak ditemukan. Buat tampilannya sendiri di `app/not-found.tsx`.

! Property 'id' does not exist on type 'Promise<{ id: string; }>'. | `params` belum ditunggu. | Memakai cara Next.js versi lama. | Tulis `const { id } = await params`.

?? nx-dasar-params | isi | Membaca alamat | 30
Halaman ini ada di `app/menu/[id]/page.tsx`. Lengkapi supaya `id` terbaca, dan menu yang tidak ada menampilkan halaman tidak ditemukan.
```start
import { notFound } from "next/navigation";

export default ___ function Halaman({ params }: { params: Promise<{ id: string }> }) {
  const { id } = ___ params;
  const menu = await satuMenu(Number(id));
  if (!menu) ___();
  return <h1>{menu.nama}</h1>;
}
```
```solve
import { notFound } from "next/navigation";

export default async function Halaman({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const menu = await satuMenu(Number(id));
  if (!menu) notFound();
  return <h1>{menu.nama}</h1>;
}
```
~ export default async function Halaman( :: Komponennya bisa menunggu
~ = await params; :: params ditunggu
~ if (!menu) notFound(); :: Menu yang tidak ada ditangani
* `params` adalah Promise.
* Fungsi terakhir sudah diimpor di atas.

?? nx-params-baca | tulis | Baca kata pencarian | 30
Tulis komponen klien yang membaca parameter q dari alamat dengan useSearchParams dan menampilkannya sebagai Hasil untuk: lalu nilainya.
```start
// Tulis kodemu di bawah ini
```
```solve
"use client";

import { useSearchParams } from "next/navigation";

export default function Hasil() {
  const params = useSearchParams();
  const q = params.get("q");
  return <p>Hasil untuk: {q}</p>;
}
```
~ useSearchParams(); :: Hook alamat klien dipanggil
~ params.get("q") :: Nilai q diambil dari alamat
* useSearchParams memberi akses baca ke query string di klien.

## nx-aksi | Formulir dan Server Action | Mengubah data dengan aman dari formulir. | 25 | nx-ubah

### Formulir dengan Server Action
**Server Action** adalah fungsi di server yang dipanggil langsung oleh formulir. Kamu tidak perlu membuat alamat API sendiri.
```tsx
// app/menu/aksi.ts
"use server";

import { revalidatePath } from "next/cache";
import { simpanMenu } from "../lib/menu";

export type Hasil = { pesan: string; berhasil: boolean };

export async function tambahMenu(_: Hasil, form: FormData): Promise<Hasil> {
  const nama = String(form.get("nama") ?? "").trim();
  const harga = Number(form.get("harga"));
  if (nama.length < 2 || nama.length > 50) return { pesan: "Nama 2 sampai 50 huruf", berhasil: false };
  if (!Number.isInteger(harga) || harga <= 0) return { pesan: "Harga harus angka lebih dari 0", berhasil: false };

  await simpanMenu(nama, harga);
  revalidatePath("/menu");
  return { pesan: `${nama} ditambahkan`, berhasil: true };
}
```
```tsx
// app/menu/form.tsx
"use client";

import { useActionState } from "react";
import { tambahMenu } from "./aksi";

export function FormMenu() {
  const [hasil, kirim, menunggu] = useActionState(tambahMenu, { pesan: "", berhasil: false });
  return (
    <form action={kirim}>
      <label>
        Nama <input name="nama" required />
      </label>
      <label>
        Harga <input name="harga" type="number" min={1} required />
      </label>
      <button disabled={menunggu}>{menunggu ? "Menyimpan…" : "Tambah"}</button>
      <p role="status">{hasil.pesan}</p>
    </form>
  );
}
```
: "use server" :: Semua fungsi yang diekspor file ini bisa dipanggil dari browser.
: useActionState :: Memberi hasil terakhir, fungsi untuk dikirim, dan tanda sedang menunggu.
: revalidatePath :: Menggambar ulang halaman itu dengan data baru.
> Server Action bisa dipanggil siapa saja lewat POST, tidak hanya lewat formulirmu. **Selalu** periksa isian dan hak aksesnya di dalam fungsi itu.

?? nx-aksi-validasi | perbaiki | Periksa di server | 25
Server Action ini menyimpan apa pun isi formulir, termasuk nama kosong. Tambahkan pemeriksaan di server: bila nama kosong, berhenti tanpa menyimpan.
```start
"use server";

export async function tambahMenu(formData) {
  const nama = formData.get("nama");
  await simpanMenu(nama);
}
```
```solve
"use server";

export async function tambahMenu(formData) {
  const nama = formData.get("nama");
  if (!nama) return;
  await simpanMenu(nama);
}
```
~ if (!nama) return; :: Nama kosong ditolak di server
* Pemeriksaan di klien selalu bisa dilewati; periksa lagi di server.

?? nx-dasar-aksi | tulis | Server Action yang memeriksa | 40
Lengkapi Server Action ini. Ambil `nama` dari formulir dan buang spasi di ujungnya. Kalau kosong, kembalikan `{ pesan: "Nama wajib diisi" }`. Kalau ada, panggil `await simpan(nama)`, lalu segarkan halaman `/menu`.
```start
"use server";

import { revalidatePath } from "next/cache";
import { simpan } from "../lib/menu";

export async function tambah(form: FormData) {
  // Tulis di sini
}
```
```solve
"use server";

import { revalidatePath } from "next/cache";
import { simpan } from "../lib/menu";

export async function tambah(form: FormData) {
  const nama = String(form.get("nama") ?? "").trim();
  if (!nama) return { pesan: "Nama wajib diisi" };
  await simpan(nama);
  revalidatePath("/menu");
}
```
~ form.get("nama") :: Nama diambil dari formulir
~ .trim() :: Spasi di ujung dibuang
~ return { pesan : "Nama wajib diisi" :: Nama kosong ditolak
~ await simpan(nama); :: Data disimpan
~ revalidatePath("/menu"); :: Halamannya disegarkan
* `String(form.get("nama") ?? "")` menghasilkan teks.
* Periksa dulu, baru simpan.

?? nx-aksi-pending | tulis | Tombol menunggu | 30
Tulis komponen klien TombolKirim yang memakai useFormStatus: tombol nonaktif saat pending, berteks Mengirim... saat pending dan Kirim bila tidak.
```start
// Tulis kodemu di bawah ini
```
```solve
"use client";

import { useFormStatus } from "react-dom";

export function TombolKirim() {
  const { pending } = useFormStatus();
  return <button disabled={pending}>{pending ? "Mengirim..." : "Kirim"}</button>;
}
```
~ useFormStatus() :: Status formulir dibaca dari induk
~ pending ? "Mengirim..." :: Teks berubah saat menunggu
* useFormStatus membaca status formulir induknya, bukan props.

## nx-optimis | Optimistic update | Perubahan seketika dengan useOptimistic. | 18 | nx-optimis

Server Action membutuhkan perjalanan pulang-pergi ke server. **useOptimistic** dari React membuat antarmuka langsung berubah begitu formulir dikirim, lalu diselaraskan dengan jawaban server saat tiba.

```tsx
"use client";

import { useOptimistic } from "react";

export default function KotakPesan({ pesanAwal, tambahDiServer }) {
  const [pesan, tambahOptimistis] = useOptimistic(
    pesanAwal,
    (daftar, baru) => [...daftar, baru],
  );

  async function kirim(formData) {
    tambahOptimistis(formData.get("pesan"));
    await tambahDiServer(formData);
  }

  return (
    <form action={kirim}>
      <input name="pesan" />
      <button>Kirim</button>
    </form>
  );
}
```
: useOptimistic(state, updateFn) :: Salinan optimistis dari state server. updateFn(daftar, nilaiBaru) mengembalikan daftar berikutnya.
: tambahOptimistis(nilai) :: Memperlihatkan perubahan seketika. Saat Server Action selesai dan halaman direvalidasi, salinan ini diganti data asli dari server.
: Batasnya :: Optimistis hanya untuk perubahan yang hampir selalu berhasil. Kegagalan terlihat sebagai perubahan yang mundur sekilas.

> Pola ini bukan pengganti penanganan galat: tetap periksa hasil di Server Action (materi formulir), dan biarkan optimistis hanya mengurus rasa cepatnya.

?? nx-optimis-isi | isi | Fungsi pembaru optimistis | 25
Lengkapi updateFn useOptimistic-nya: daftar lama ditambah nilai baru menjadi daftar baru.
```start
"use client";

import { useOptimistic } from "react";

export default function KotakPesan({ pesanAwal }) {
  const [pesan, tambahOptimistis] = useOptimistic(pesanAwal, ___);
  return <ul>{pesan.map((p) => <li key={p}>{p}</li>)}</ul>;
}
```
```solve
"use client";

import { useOptimistic } from "react";

export default function KotakPesan({ pesanAwal }) {
  const [pesan, tambahOptimistis] = useOptimistic(pesanAwal, (daftar, baru) => [...daftar, baru]);
  return <ul>{pesan.map((p) => <li key={p}>{p}</li>)}</ul>;
}
```
~ => [...daftar, baru] :: Pembaru mengembalikan daftar ditambah nilai baru
* Kembalikan array lama ditambah unsur baru dengan spread.

?? nx-optimis-tulis | tulis | Daftar pesan optimistis | 30
Tulis komponen klien DaftarPesan: terima pesanAwal sebagai props, buat salinan optimistis dengan useOptimistic yang menambah nilai baru di akhir, lalu tampilkan sebagai list.
```start
// Tulis kodemu di bawah ini
```
```solve
"use client";

import { useOptimistic } from "react";

export default function DaftarPesan({ pesanAwal }) {
  const [pesan, tambah] = useOptimistic(pesanAwal, (daftar, baru) => [...daftar, baru]);
  return (
    <ul>
      {pesan.map((p) => <li key={p}>{p}</li>)}
    </ul>
  );
}
```
~ useOptimistic(pesanAwal :: Salinan optimistis dibuat dari data server
~ => [...daftar, baru] :: Pembaru menambah di akhir daftar
* Nilai pertama useOptimistic adalah data awal dari server.

## nx-loading | Loading.tsx | Fallback otomatis per segmen. | 15 | nx-stream

Halaman Next.js tidak harus menunggu semuanya selesai. **Streaming** mengirim kerangka halaman segera, lalu bagian yang lambat menyusul saat datanya siap. Pengunjung langsung melihat sesuatu di detik pertama.

Berkas loading.tsx adalah jalan pintasnya:

```tsx
export default function Loading() {
  return <p>Memuat menu...</p>;
}
```
: loading.tsx :: Berkas khusus di folder segmen; isinya menjadi fallback Suspense untuk halaman segmen itu.
: Otomatis terbungkus Suspense :: Next.js membungkus page segmenmu dengan Suspense yang memakai loading.tsx, tanpa kodemu menulisnya.

?? nx-stream-loading | tulis | Berkas loading | 20
Tulis loading.tsx yang mengekspor komponen bawaan berisi teks Memuat menu...
```start
// Tulis kodemu di bawah ini
```
```solve
export default function Loading() {
  return <p>Memuat menu...</p>;
}
```
~ export default function Loading :: Komponen loading bawaan diekspor
~ Memuat menu... :: Teks tunggunya tampil
* loading.tsx hanya perlu satu komponen bawaan yang sederhana.

?? nx-loading-kerangka | perbaiki | loading.tsx tanpa ekspor | 20
Berkas loading ini tidak akan dipakai karena tidak mengekspor apa pun secara bawaan. Jadikan ekspor default.
```start
function Loading() {
  return <p>Memuat menu...</p>;
}
```
```solve
export default function Loading() {
  return <p>Memuat menu...</p>;
}
```
~ export default function Loading :: Komponen loading diekspor bawaan
* loading.tsx harus default export agar Next.js menemukannya.

## nx-suspense | Streaming dengan Suspense | Bagian lambat menyusul, kerangka duluan. | 20 | nx-stream

### Suspense manual untuk bagian yang lambat
```tsx
import { Suspense } from "react";

export default function Halaman() {
  return (
    <main>
      <h1>Menu</h1>
      <Suspense fallback={<p>Memuat daftar...</p>}>
        <DaftarMenu />
      </Suspense>
    </main>
  );
}
```
: Suspense :: Komponen React pembungkus bagian asinkron; fallback-nya tampil duluan.
: fallback :: Tampilan sementara selama komponen di dalamnya masih menunggu data.

> Streaming bekerja bila data diambil di komponen daun yang jauh di bawah, bukan ditumpuk semua di halaman. Memecah komponen mengikuti kecepatan datanya adalah pola utamanya.

?? nx-stream-suspense | isi | Fallback Suspense | 25
Lengkapi fallback Suspense-nya dengan paragraf bertuliskan Memuat... supaya tampil selama DaftarMenu menunggu.
```start
import { Suspense } from "react";

export default function Halaman() {
  return (
    <Suspense fallback={___}>
      <DaftarMenu />
    </Suspense>
  );
}
```
```solve
import { Suspense } from "react";

export default function Halaman() {
  return (
    <Suspense fallback={<p>Memuat...</p>}>
      <DaftarMenu />
    </Suspense>
  );
}
```
~ fallback={<p>Memuat...</p>} :: Fallback-nya paragraf Memuat...
* Isi fallback dengan elemen paragraf bertuliskan Memuat...

?? nx-suspense-bungkus | perbaiki | Bungkus yang lambat | 25
Halaman ini menunggu komponen lambat DaftarMenu di tingkat atas sehingga seluruh halaman lambat. Bungkus DaftarMenu dengan Suspense berfallback paragraf Memuat...
```start
import { Suspense } from "react";

export default function Halaman() {
  return (
    <main>
      <DaftarMenu />
    </main>
  );
}
```
```solve
import { Suspense } from "react";

export default function Halaman() {
  return (
    <main>
      <Suspense fallback={<p>Memuat...</p>}>
        <DaftarMenu />
      </Suspense>
    </main>
  );
}
```
~ <Suspense fallback={ :: DaftarMenu dibungkus Suspense
* Bungkus komponen lambat, bukan seluruh halamannya.

## nx-data-paralel | fetch Paralel dan anti-waterfall | Promise.all, preload, dan cache(). | 18 | nx-data

Dua await berurutan memakan waktu dua kali lipat bila keduanya sebenarnya saling bebas. **Air terjun data** (data waterfall) adalah pola menunggu yang tidak perlu itu.

```banding tsx
export default async function Halaman() {
  const menu = await ambilMenu();
  const promo = await ambilPromo();
  return <Tampil menu={menu} promo={promo} />;
}
---
export default async function Halaman() {
  const [menu, promo] = await Promise.all([ambilMenu(), ambilPromo()]);
  return <Tampil menu={menu} promo={promo} />;
}
---
await pertama menunggu sampai selesai sebelum yang kedua bahkan dimulai. Promise.all menjalankan keduanya bersamaan karena tidak ada yang bergantung pada yang lain.
```

### Preload untuk pengambilan yang jauh

Bila pengambilan data tinggal di komponen daun, halaman induk bisa memulainya lebih awal tanpa menunggu hasilnya — lalu komponen daun meng-await janji yang sama saat tiba gilirannya. cache() dari React memastikan panggilan yang sama dalam satu render hanya berjalan sekali.

```tsx
import { cache } from "react";

export const ambilMenu = cache(async () => {
  const res = await fetch("/api/menu");
  return res.json();
});

export function preloadMenu() {
  void ambilMenu();
}
```
: Promise.all :: Menjalankan banyak janji bersamaan; hasilnya array dengan urutan yang sama seperti daftar masukannya.
: cache() :: Memoisasi per permintaan: pemanggilan dengan argumen sama dalam satu render mengembalikan hasil yang sama.
: void ambilMenu() :: Memulai tanpa menunggu. Khusus untuk preload; jangan dipakai membuang hasil yang benar-benar dibutuhkan sekarang.

?? nx-paralel-promise | ganti | Berjalan bersamaan | 25
Dua pengambilan ini saling bebas, tetapi await berurutan membuatnya lambat. Ganti dengan Promise.all.
```start
export default async function Halaman() {
  const menu = await ambilMenu();
  const promo = await ambilPromo();
  return <Tampil menu={menu} promo={promo} />;
}
```
```solve
export default async function Halaman() {
  const [menu, promo] = await Promise.all([ambilMenu(), ambilPromo()]);
  return <Tampil menu={menu} promo={promo} />;
}
```
~ Promise.all([ambilMenu(), ambilPromo()]) :: Keduanya berjalan bersamaan
* Promise.all menerima daftar janji dan mengembalikan hasilnya.

?? nx-paralel-user | tulis | Profil dan kiriman sekaligus | 25
Ambil user dan post secara paralel dengan Promise.all, lalu tampilkan dengan komponen Tampil.
```start
// Tulis kodemu di bawah ini
```
```solve
export default async function Profil() {
  const [user, post] = await Promise.all([ambilUser(), ambilPost()]);
  return <Tampil user={user} post={post} />;
}
```
~ Promise.all([ambilUser(), ambilPost()]) :: Keduanya diambil bersamaan
~ const [user, post] :: Hasilnya dibongkar berurutan
* Promise.all mengembalikan array seurutan dengan daftar masukannya.

## nx-cache | Cache dan menyegarkan | "use cache" dan revalidasi path. | 20 | nx-cache,nx-segar

### Menyimpan hasil dengan cache
Data yang jarang berubah tidak perlu diambil berulang kali.
```tsx
// app/lib/jam.ts
import { cacheLife, cacheTag } from "next/cache";

export async function jamBuka(): Promise<string> {
  "use cache";
  cacheLife("hours");
  cacheTag("jam");
  return "07.00 sampai 21.00";
}
```
: "use cache" :: Simpan hasil fungsi ini.
: cacheLife :: Seberapa lama. Pilihannya antara lain `minutes`, `hours`, dan `days`.
: cacheTag :: Memberi nama, supaya bisa disegarkan kapan saja.
Di dalam Server Action, `updateTag("jam")` langsung membuang simpanan lama. Fitur ini butuh `cacheComponents: true` di `next.config.ts`, dan proyek baru sudah menyalakannya.
Karena Beranda memakai hasil yang tersimpan, halamannya bisa disiapkan sejak dibangun:
```tsx
// app/page.tsx
import { jamBuka } from "./lib/jam";

export default async function Beranda() {
  return (
    <>
      <h1>Kedai Sabrina</h1>
      <p>Buka pukul {await jamBuka()}</p>
    </>
  );
}
```
> Jangan menyimpan data pribadi, seperti isi keranjang, di cache yang dipakai bersama.

! Route "/menu": Next.js encountered uncached or runtime data during prerendering. | Data segar menahan seluruh halaman. | Komponennya belum dibungkus. | Bungkus dengan `<Suspense>`, atau simpan hasilnya dengan `"use cache"`.

?? nx-cache-tandai | isi | Tandai hasil cache | 20
Lengkapi direktifnya supaya hasil fungsi Menu disimpan oleh cache Next.js.
```start
export default async function Menu() {
  "use ___";
  const data = await semuaMenu();
  return <Daftar isi={data} />;
}
```
```solve
export default async function Menu() {
  "use cache";
  const data = await semuaMenu();
  return <Daftar isi={data} />;
}
```
~ "use cache"; :: Direktif use cache mengaktifkan penyimpanan
* Tulis use cache di dalam kutip sebagai baris pertama badan fungsi.

?? nx-cache-segarkan | perbaiki | Segarkan sesudah berubah | 30
Server Action ini mengubah data, tetapi halaman /menu tidak pernah disegarkan sehingga menampilkan cache lama. Panggil revalidatePath untuk /menu sesudah menyimpan.
```start
"use server";

import { revalidatePath } from "next/cache";

export async function tambahMenu(formData) {
  const nama = formData.get("nama");
  await simpanMenu(nama);
}
```
```solve
"use server";

import { revalidatePath } from "next/cache";

export async function tambahMenu(formData) {
  const nama = formData.get("nama");
  await simpanMenu(nama);
  revalidatePath("/menu");
}
```
~ revalidatePath("/menu") :: Halaman menu disegarkan sesudah berubah
* Panggil revalidatePath dengan alamat halamannya sesudah menyimpan.

## nx-tag | Cache tag dan invalidasi | cacheTag, revalidateTag, dan updateTag. | 18 | nx-cache,nx-segar

Hasil "use cache" bisa dibatalkan per topik dengan **tag**. Beri tanda pada data saat mengambilnya, lalu batalkan tag itu dari Server Action setelah data berubah.

```tsx
import { cacheTag } from "next/cache";

export default async function Menu() {
  "use cache";
  cacheTag("menu");
  const data = await semuaMenu();
  return <Daftar isi={data} />;
}
```

```tsx
"use server";

import { revalidateTag } from "next/cache";

export async function tambahMenu(formData) {
  await simpanMenu(formData.get("nama"));
  revalidateTag("menu", "max");
}
```
: cacheTag("menu") :: Menandai hasil cache ini sebagai topik menu.
: revalidateTag("menu", "max") :: Membatalkan seluruh cache bertag menu. Profil "max" menyajikan isi lama sesaat sambil yang segar dimuat di latar.
: updateTag :: Seperti revalidateTag tetapi langsung kedaluwarsa dan hanya sah di Server Action — pengunjung melihat perubahannya sendiri seketika.
: Tag vs path :: Tag membatalkan data per topik di mana pun dipakai; revalidatePath membatalkan satu halaman tertentu. Utamakan tag bila topiknya yang berubah.

?? nx-tag-tandai | isi | Tag pada fetch | 25
Di model cache lama, tag ditulis dalam opsi fetch. Lengkapi supaya hasil fetch menu bertag menu.
```start
const res = await fetch("/api/menu", { next: { ___: ["menu"] } });
```
```solve
const res = await fetch("/api/menu", { next: { tags: ["menu"] } });
```
~ tags: ["menu"] :: Tag menu ditempel pada fetch
* Kuncinya tags di dalam next pada opsi fetch.

?? nx-tag-segarkan | perbaiki | Batalkan cache bertag | 30
Server Action ini hanya membatalkan path /menu. Tambahkan pembatalan tag menu dengan profil max dari next/cache, sesudah menyimpan.
```start
"use server";

import { revalidatePath } from "next/cache";

export async function tambahMenu(formData) {
  await simpanMenu(formData.get("nama"));
  revalidatePath("/menu");
}
```
```solve
"use server";

import { revalidatePath, revalidateTag } from "next/cache";

export async function tambahMenu(formData) {
  await simpanMenu(formData.get("nama"));
  revalidatePath("/menu");
  revalidateTag("menu", "max");
}
```
~ revalidateTag("menu", "max") :: Tag menu dibatalkan sesudah berubah
* Panggil revalidateTag dengan tag dan profil max.

# API, galat, dan metadata

## nx-api | Route Handler | API untuk aplikasi lain dari folder yang sama. | 18 | nx-rute

### API untuk aplikasi lain
Kalau aplikasi HP atau layanan lain butuh datamu, buat **Route Handler**.
```tsx
// app/api/menu/route.ts
import { connection } from "next/server";
import { semuaMenu } from "../../lib/menu";

export async function GET() {
  await connection();
  return Response.json(await semuaMenu());
}
```
Untuk halamanmu sendiri, panggil `semuaMenu()` langsung. Memanggil API sendiri dari komponen server hanya menambah perjalanan.

?? nx-dasar-api | tulis | Route Handler | 25
Tulis isi `app/api/info/route.ts`: GET menjawab JSON `{ nama: "Kedai Sabrina" }`.
```solve
export async function GET() {
  return Response.json({ nama: "Kedai Sabrina" });
}
```
~ export async function GET( :: Fungsi GET diekspor
~ return Response.json( { nama : "Kedai Sabrina" :: Jawabannya berupa JSON
* Nama fungsinya sama dengan metode HTTP, dengan huruf besar.
* Pakai `Response.json(...)`.

?? nx-api-post | isi | Baca badan JSON | 20
Lengkapi cara membaca badan permintaan JSON-nya di Route Handler POST ini.
```start
export async function POST(req) {
  const body = await req.___();
  return Response.json({ diterima: body.nama });
}
```
```solve
export async function POST(req) {
  const body = await req.json();
  return Response.json({ diterima: body.nama });
}
```
~ await req.json() :: Badan JSON dibaca dari permintaan
* Method pembaca JSON pada Request adalah json().

## nx-cookie | Cookie di server | Membaca dan menulis cookie dengan benar. | 15 | nx-cookie

Cookie dibaca dan ditulis lewat cookies() dari next/headers. Membaca boleh di komponen server; **menulis hanya di Server Action atau Route Handler**.

```tsx
import { cookies } from "next/headers";

export default async function Halaman() {
  const jar = await cookies();
  const tema = jar.get("tema")?.value ?? "terang";
  return <main data-tema={tema}>...</main>;
}
```

```tsx
"use server";

import { cookies } from "next/headers";

export async function simpanTema(tema) {
  const jar = await cookies();
  jar.set("tema", tema, { path: "/" });
}
```
: await cookies() :: Di versi terbaru cookies() mengembalikan Promise — selalu await, sama seperti params.
: .get(nama) :: Mengembalikan objek { name, value } atau undefined. Selalu baca lewat ?.value.
: .set(nama, nilai, opsi) :: Menulis cookie. Opsi path menentukan alamat yang menerimanya; httpOnly menyembunyikannya dari JavaScript klien.
: Menulis di tempat salah :: Memanggil .set di komponen server biasa (bukan Action/Handler) membuat Next.js menolaknya dengan galat yang jelas.

> Cookie bukan tempat menyimpan rahasia: nilainya terlihat oleh browser pemiliknya. Untuk sesi masuk, simpan penanda acak dan periksa isinya di server.

?? nx-cookie-baca | isi | Baca cookie keranjang | 20
Lengkapi supaya isi cookie keranjang dibaca lewat get.
```start
import { cookies } from "next/headers";

export default async function Halaman() {
  const toko = (await cookies()).___("keranjang");
  return <p>Isi keranjang: {toko?.value}</p>;
}
```
```solve
import { cookies } from "next/headers";

export default async function Halaman() {
  const toko = (await cookies()).get("keranjang");
  return <p>Isi keranjang: {toko?.value}</p>;
}
```
~ cookies()).get("keranjang") :: Cookie keranjang dibaca
* Method pembaca cookie adalah get.

?? nx-cookie-tulis | tulis | Simpan tema ke cookie | 25
Tulis Server Action simpanTema: impor cookies, tunggu hasilnya, lalu set cookie tema dengan nilai dari parameter.
```start
// Tulis kodemu di bawah ini
```
```solve
"use server";

import { cookies } from "next/headers";

export async function simpanTema(tema) {
  const jar = await cookies();
  jar.set("tema", tema);
}
```
~ jar.set("tema", tema) :: Cookie tema ditulis
~ import { cookies } :: cookies diimpor dari next/headers
* Menulis cookie sah dilakukan di Server Action seperti ini.

## nx-proxy | proxy.ts | Pengalihan dan rewrite sebelum rute tujuan. | 18 | nx-proxy

Next.js 16 mengganti middleware dengan berkas **proxy.ts**: berjalan di server sebelum rute tujuan, untuk mengalihkan, menulis ulang, atau menambah header.

```ts
import { NextResponse } from "next/server";

export function proxy(request) {
  const belum = request.headers.get("x-sesi") === null;
  if (belum && request.nextUrl.pathname.startsWith("/kedai")) {
    return NextResponse.redirect(new URL("/masuk", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/kedai/:path*"],
};
```
: proxy(request) :: Dijalankan sebelum halaman dirender, khusus untuk rute yang cocok dengan matcher.
: NextResponse.redirect(url) :: Mengalihkan pengunjung; alamat di bilah browser ikut berubah.
: NextResponse.rewrite(url) :: Menampilkan isi alamat lain tanpa mengubah alamat yang terlihat.
: NextResponse.next() :: Melanjutkan permintaan apa adanya.
: matcher :: Pola alamat yang dikenai proxy. Tanpa matcher, proxy berjalan untuk semua rute — biasanya tidak diinginkan.
: /kedai/:path* :: Pola bintang menangkap segmen kedai dan semua anaknya.

> Pakai proxy untuk keputusan cepat dan kasar, seperti "belum masuk, lempar ke halaman masuk". Pemeriksaan data yang dalam tetap menjadi tugas Server Action dan halaman.

?? nx-proxy-matcher | isi | Pola matcher proxy | 20
Lengkapi matcher-nya supaya proxy berlaku untuk /kedai dan semua anaknya.
```start
export const config = {
  matcher: ___,
};
```
```solve
export const config = {
  matcher: ["/kedai/:path*"],
};
```
~ matcher: ["/kedai/:path*"] :: Pola menangkap kedai dan semua anaknya
* :path* di akhir pola artinya semua segmen berikutnya.

?? nx-proxy-redirect | tulis | Alihkan alamat lama | 30
Tulis proxy.ts: impor NextResponse, ekspor fungsi proxy yang selalu mengalihkan ke /baru, dan config matcher untuk /lama.
```start
// Tulis kodemu di bawah ini
```
```solve
import { NextResponse } from "next/server";

export function proxy(request) {
  return NextResponse.redirect(new URL("/baru", request.url));
}

export const config = {
  matcher: ["/lama"],
};
```
~ NextResponse.redirect( :: Pengalihan dibuat oleh proxy
~ matcher: ["/lama"] :: Hanya /lama yang dikenai
* Bangun URL tujuan dari request.url agar host-nya sama.

## nx-paralel | Parallel dan intercepting routes | Slot dan modal atas alamat sendiri. | 20 | nx-paralel,nx-intersepsi

**Parallel routes** menampilkan dua tempat sekaligus lewat folder slot berawalan @. Nama foldernya menjadi nama props khusus pada layout.

```text
app/
  layout.tsx       props { children, iklan }
  @iklan/page.tsx   slot iklan
  page.tsx          isi utama
```

```tsx
export default function Layout({ children, iklan }) {
  return (
    <main>
      {children}
      <aside>{iklan}</aside>
    </main>
  );
}
```
: @iklan :: Folder slot. Isi halamannya muncul pada props iklan layout.
: children :: Slot bawaan: halaman biasa segmen itu.
: default.tsx :: Fallback tiap slot saat alamat aktif tidak punya halaman untuk slot tersebut. Tanpa default.tsx, slot yang tak cocok bisa membuat halaman galat.

### Intercepting routes: modal atas alamat sendiri

```text
app/feed/
  page.tsx            daftar biasa di /feed
  @modal/(.)foto/[id] modal foto di atas feed
  foto/[id]/page.tsx  halaman foto penuh di /foto/1
```
: (.) :: Mencegat rute sejajar. Dibuka dari /feed, /foto/1 tampil sebagai modal; alamatnya tetap /foto/1.
: (..) dan (...) :: Naik satu tingkat folder, atau relatif terhadap akar app — untuk pola modal yang lebih dalam.
: Navigasi keras :: Mengetik alamat langsung atau me-refresh menampilkan halaman penuh, bukan modal. Satu alamat melayani dua tampilan — itulah gunanya.

?? nx-paralel-slot | isi | Tampilkan slot iklan | 20
Layout menerima props children dan iklan. Lengkapi supaya slot iklan tampil di dalam aside.
```start
export default function Layout({ children, iklan }) {
  return (
    <main>
      {children}
      <aside>{___}</aside>
    </main>
  );
}
```
```solve
export default function Layout({ children, iklan }) {
  return (
    <main>
      {children}
      <aside>{iklan}</aside>
    </main>
  );
}
```
~ <aside>{iklan}</aside> :: Slot iklan dirender dari props
* Nama folder slot @iklan menjadi props iklan.

?? nx-intersepsi-default | tulis | default.tsx untuk slot | 20
Tulis default.tsx kosong yang mengembalikan null — fallback wajib untuk parallel routes.
```start
// Tulis kodemu di bawah ini
```
```solve
export default function Default() {
  return null;
}
```
~ export default function Default :: Komponen default diekspor
~ return null; :: KSupplier kosong adalah null
* Slot tanpa halaman cocok menampilkan default ini.

## nx-gambar | next/image dan next/font | Gambar terptimasi dan font hosting sendiri. | 18 | nx-gambar,nx-font

Dua komponen bawaan menghemat banyak pekerjaan: **next/image** untuk gambar yang dioptimasi server, dan **next/font** untuk font yang dihosting sendiri oleh aplikasi.

```tsx
import Image from "next/image";

export default function Foto() {
  return <Image src="/nasi.jpg" alt="Nasi goreng" width={800} height={600} />;
}
```
: width dan height :: Wajib diisi untuk gambar biasa agar ruangnya dicadangkan lebih dulu dan halaman tidak bergeser saat gambar tiba.
: fill :: Mengisi box induknya; pasangan sizes membantu server mengirim lebar gambar yang tepat.
: priority :: Memuat gambar di atas lipatan lebih awal. Untuk gambar lain, biarkan dimuat malas.
: Format modern otomatis :: Server menyajikan WebP atau AVIF bila browser mendukungnya.

### Font tanpa lonjakan tampilan

```tsx
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export default function Layout({ children }) {
  return <body className={inter.className}>{children}</body>;
}
```
: next/font/google :: Mengunduh font saat build lalu menghostingnya sendiri — tanpa permintaan ke server font saat runtime.
: subsets :: Hanya subset bahasa yang dipakai yang dimuat.
: className :: Nama kelas font hasil generate; tempelkan ke body atau elemen mana pun.

?? nx-gambar-image | ganti | Gambar yang dioptimasi | 25
Ganti tag img biasa dengan komponen Image dari next/image, lengkap dengan width dan height.
```start
export default function Foto() {
  return <img src="/nasi.jpg" alt="Nasi goreng" />;
}
```
```solve
import Image from "next/image";

export default function Foto() {
  return <Image src="/nasi.jpg" alt="Nasi goreng" width={800} height={600} />;
}
```
~ <Image src="/nasi.jpg" :: Komponen Image dipakai
~ width={800} :: Lebar wajib diisi
!~ <img :: Tag img biasa sudah diganti
* Impor Image dari next/image dan sertakan width serta height.

?? nx-font-pakai | tulis | Font Inter untuk layout | 25
Muat font Inter subset latin dengan next/font/google, lalu pakai className-nya pada body layout.
```start
// Tulis kodemu di bawah ini
```
```solve
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export default function Layout({ children }) {
  return <body className={inter.className}>{children}</body>;
}
```
~ const inter = Inter( :: Font Inter dimuat saat build
~ inter.className :: Kelas font ditempel ke body
* next/font menghasilkan objek dengan properti className.

## nx-galat | Galat dan 404 | error.tsx, not-found.tsx, dan batas kegagalan. | 18 | nx-galat

### Saat terjadi galat
```tsx
// app/error.tsx
"use client";

export default function Galat({ error }: { error: Error & { digest?: string } }) {
  return (
    <>
      <h1>Ada yang tidak beres</h1>
      <p>Kode: {error.digest ?? "tidak ada"}</p>
      <button type="button" onClick={() => location.reload()}>Muat ulang</button>
    </>
  );
}
```
Halaman lain tetap berjalan. Di produksi, pesan galat dari server disembunyikan dan diganti `digest`, kode untuk dicari di catatan server.

?? nx-galat-errorfile | tulis | Berkas error.tsx | 30
Tulis error.tsx komponen klien: tandai "use client", ekspor komponen bawaan yang menerima reset, tampilkan judul Terjadi galat, dan tombol Coba lagi yang memanggil reset.
```start
// Tulis kodemu di bawah ini
```
```solve
"use client";

export default function Error({ reset }) {
  return (
    <main>
      <h2>Terjadi galat</h2>
      <button onClick={() => reset()}>Coba lagi</button>
    </main>
  );
}
```
~ "use client"; :: error.tsx adalah komponen klien
~ reset :: Tombolnya memanggil reset()
* error.tsx selalu komponen klien dan menerima props reset.

?? nx-galat-notfound | tulis | Halaman 404 segmen | 20
Tulis not-found.tsx: komponen bawaan berisi judul 404 dan teks Halaman tidak ditemukan.
```start
// Tulis kodemu di bawah ini
```
```solve
export default function NotFound() {
  return <main><h1>404</h1><p>Halaman tidak ditemukan.</p></main>;
}
```
~ export default function NotFound :: Komponen 404 diekspor bawaan
~ Halaman tidak ditemukan. :: Pesan 404-nya tertulis
* not-found.tsx adalah konvensi berkas untuk 404 segmen.

## nx-aman | Rahasia dan data security | Variabel lingkungan dan server-only. | 18 | nx-aman

### Rahasia dan variabel lingkungan
```ini
DATABASE_URL=mysql://sabrina:sandi@localhost/kedai
NEXT_PUBLIC_NAMA=Kedai Sabrina
```
Simpan di `.env.local`, dan jangan ikut dikirim ke Git. Yang berawalan `NEXT_PUBLIC_` **ikut terkirim ke browser**, jadi jangan pernah dipakai untuk rahasia.

?? nx-galat-env | perbaiki | Nama variabel yang membocorkan rahasia | 25
Variabel berawalan NEXT_PUBLIC akan ikut terkirim ke browser. Kunci API ini hanya boleh dibaca di server dengan nama biasa. Perbaiki namanya.
```start
export default function Info() {
  return <p>Kunci: {process.env.NEXT_PUBLIC_API_KEY}</p>;
}
```
```solve
export default function Info() {
  return <p>Kunci: {process.env.API_KEY}</p>;
}
```
~ process.env.API_KEY :: Nama biasa hanya terbaca di server
!~ NEXT_PUBLIC_API_KEY :: Awalan publik tidak lagi dipakai
* Hapus awalan NEXT_PUBLIC_ agar tidak ikut ke browser.

?? nx-aman-serveronly | isi | Kunci di server saja | 25
Lengkapi impor penjaganya supaya berkas ini ditolak bila terlanjur diimpor komponen klien.
```start
import "server-___";

export function kunciRahasia() {
  return process.env.API_KEY;
}
```
```solve
import "server-only";

export function kunciRahasia() {
  return process.env.API_KEY;
}
```
~ import "server-only"; :: Penjaga server-only terpasang
* Paket penjaganya bernama server-only.

## nx-meta | Metadata dan berbagi | Judul, deskripsi, Open Graph, dan berkas khusus. | 18 | nx-meta,nx-peta

Mesin pencari dan aplikasi chat membaca **metadata** halaman: judul, deskripsi, dan gambar pratinjau saat tautan dibagikan. Di Next.js, metadata diekspor sebagai objek dari berkas page atau layout.

```tsx
export const metadata = {
  title: "Kedai Sabrina",
  description: "Menu rumahan segar setiap hari.",
};

export default function Halaman() {
  return <main>...</main>;
}
```

```tsx
export const metadata = {
  title: "Kedai Sabrina",
  openGraph: {
    title: "Kedai Sabrina",
    description: "Menu rumahan segar setiap hari.",
    images: ["/og.png"],
  },
};
```
: metadata :: Objek yang diekspor dari page.tsx atau layout.tsx; Next.js mengubahnya menjadi tag meta di kepala dokumen.
: title dan description :: Yang tampil di hasil pencarian dan tab browser.
: openGraph :: Metadata untuk WhatsApp, Facebook, dan LinkedIn; images adalah gambar pratinjaunya.

Untuk judul yang berubah per halaman, ekspor fungsi generateMetadata yang menerima params dan mengembalikan objek yang sama — polanya sama dengan pengambilan data dinamis. Metadata hanya ditulis di server component, tidak di berkas "use client".

### Berkas metadata khusus

Tiga berkas istimewa di folder app langsung dibaca Next.js dan menghasilkan berkas teks untuk dunia luar:

```tsx
// app/sitemap.ts
export default function sitemap() {
  return [
    { url: "https://kedai.example.com", lastModified: new Date() },
  ];
}
```

```ts
// app/robots.ts
export default function robots() {
  return { rules: { userAgent: "*", allow: "/" } };
}
```
: sitemap.ts :: Menghasilkan /sitemap.xml berisi daftar alamat penting untuk mesin pencari.
: robots.ts :: Menghasilkan /robots.txt: aturan crawl per userAgent.
: manifest.ts :: Menghasilkan manifest.json untuk aplikasi web yang bisa dipasang di layar utama.

?? nx-meta-dasar | tulis | Metadata dasar | 20
Ekspor objek metadata berisi title Kedai Sabrina dan description Menu rumahan segar setiap hari.
```start
// Tulis kodemu di bawah ini
```
```solve
export const metadata = {
  title: "Kedai Sabrina",
  description: "Menu rumahan segar setiap hari",
};
```
~ export const metadata :: Objek metadata diekspor
~ title: "Kedai Sabrina" :: Judul halamannya ditulis
* Next.js membaca ekspor bernama metadata dari berkas halaman.

?? nx-meta-og | isi | Gambar Open Graph | 25
Lengkapi properti openGraph-nya dengan images berisi /og.png.
```start
export const metadata = {
  title: "Kedai Sabrina",
  openGraph: {
    title: "Kedai Sabrina",
    ___: ["/og.png"],
  },
};
```
```solve
export const metadata = {
  title: "Kedai Sabrina",
  openGraph: {
    title: "Kedai Sabrina",
    images: ["/og.png"],
  },
};
```
~ images: ["/og.png"] :: Gambar pratinjau Open Graph
* Properti gambar pada openGraph bernama images.

# Rilis

## nx-rilis | Membangun dan merilis | Build produksi dan jebakan yang sering terjadi. | 18 | nx-rilis

### Membangun dan merilis
```bash
npm run build
npm run start
```
`build` memeriksa jenis data dan menunjukkan halaman mana yang sudah jadi sejak awal. Hasilnya bisa dijalankan di server mana pun yang punya Node.js, di Docker, atau di layanan seperti Vercel.

### Jebakan yang sering terjadi
```banding tsx
"use client";

export default function Menu() {
  const [data, setData] = useState([]);
  useEffect(() => { fetch("/api/menu").then((r) => r.json()).then(setData); }, []);
  return <Daftar isi={data} />;
}
---
export default async function Menu() {
  "use cache";
  return <Daftar isi={await semuaMenu()} />;
}
---
Yang pertama mengirim halaman kosong, lalu baru meminta data. Yang kedua mengirim daftarnya langsung, dan mesin pencari bisa membacanya.
```

### Ringkasan
- Folder di `app` menjadi alamat, `page.tsx` menjadi isinya.
- Komponen berjalan di server, kecuali ditandai `"use client"`.
- Ambil data dengan `await`, bungkus yang lambat dengan `Suspense`.
- Ubah data lewat Server Action, dan periksa isinya di sana.
- Simpan yang jarang berubah dengan `"use cache"`.

?? nx-rilis-build | isi | Build produksi | 20 | bash
Lengkapi perintahnya untuk membuat hasil build produksi.
```start
npm run ___
```
```solve
npm run build
```
~ npm run build :: Build produksi dijalankan
* Skrip build bawaan create-next-app bernama build.

?? nx-rilis-cache | perbaiki | Dari klien ke server yang tersimpan | 30
Komponen ini mengambil data di klien dengan useEffect sehingga halaman kosong dulu. Ubah menjadi komponen server async yang mengambil data dan menyimpannya dengan "use cache".
```start
"use client";

import { useEffect, useState } from "react";

export default function Menu() {
  const [data, setData] = useState([]);
  useEffect(() => {
    fetch("/api/menu").then((r) => r.json()).then(setData);
  }, []);
  return <Daftar isi={data} />;
}
```
```solve
export default async function Menu() {
  "use cache";
  const res = await fetch("/api/menu");
  const data = await res.json();
  return <Daftar isi={data} />;
}
```
~ "use cache"; :: Hasilnya disimpan cache di server
~ async function Menu :: Komponen server async
!~ useEffect :: Tidak lagi mengambil data di klien
* Hapus "use client" dan useEffect; jadikan async dan tunggu fetch di server.

## nx-deploy | Deploy dan standalone | Checklist rilis dan server mungil. | 15 | nx-rilis

Build produksi dan server produksinya adalah dua perintah berbeda. Hosting modern pada intinya menjalankan keduanya; server sendiri pun sama.

```bash
npm run build
npm run start
```
: npm run build :: Menghasilkan artefak produksi yang dioptimasi. Variabel lingkungan produksi dibaca pada tahap ini dan saat server jalan.
: npm run start :: Menjalankan server produksi tersebut. Selalu uji hasil build dengan perintah ini, bukan npm run dev.

### Standalone: server tanpa devDependencies

```ts
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
};

export default nextConfig;
```
: output standalone :: Menghasilkan folder .next/standalone berisi server mungil dan node_modules minimum — cukup dibungkus Docker tanpa sisa perkakas pengembangan.
: PORT dan HOSTNAME :: Variabel lingkungan saat menjalankan standalone menentukan port dan antarmuka tempat server mendengar.

> Daftar periksa rilis: build lulus tanpa galat, rahasia hanya di pengaturan hosting (tidak pernah berawalan NEXT_PUBLIC_), dan perilaku cache sudah sesuai materi cache. Jalankan npm run start sekali sebelum benar-benar merilis.

?? nx-deploy-standalone | isi | Output standalone | 20
Lengkapi konfigurasi nextConfig-nya supaya build menghasilkan folder standalone.
```start
/** @type {import('next').NextConfig} */
const nextConfig = {
  ___: "standalone",
};

export default nextConfig;
```
```solve
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
};

export default nextConfig;
```
~ output: "standalone" :: Mode standalone diaktifkan
* Kuncinya output dengan nilai standalone.
