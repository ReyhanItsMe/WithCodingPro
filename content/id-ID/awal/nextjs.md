# Mulai dari sini
## nx-dasar | Next.js dari nol | Halaman, data di server, formulir, cache, dan rilis. | 50 | nx-pasang,nx-halaman,nx-sc,nx-data,nx-ubah,nx-cache,nx-segar,nx-rute,nx-galat,nx-meta,nx-aman,nx-rilis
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
### Folder menjadi alamat
: app/page.tsx → / :: Halaman utama.
: app/menu/page.tsx → /menu :: Folder biasa.
: app/menu/[id]/page.tsx → /menu/7 :: Folder dengan kurung siku menerima nilai apa pun.
: app/api/menu/route.ts → /api/menu :: Menjawab data, bukan halaman.
Hanya folder yang berisi `page.tsx` atau `route.ts` yang bisa dibuka. File lain di dalam `app` aman dari luar.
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
### Rahasia dan variabel lingkungan
```ini
DATABASE_URL=mysql://sabrina:sandi@localhost/kedai
NEXT_PUBLIC_NAMA=Kedai Sabrina
```
Simpan di `.env.local`, dan jangan ikut dikirim ke Git. Yang berawalan `NEXT_PUBLIC_` **ikut terkirim ke browser**, jadi jangan pernah dipakai untuk rahasia.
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
! You're importing a module that depends on `useState` into a React Server Component module. | Hook dipakai di komponen server. | File itu belum ditandai sebagai komponen browser. | Tulis `"use client"` di baris pertama, atau pindahkan bagian itu ke komponen kecil.
! Hydration failed because the server rendered text didn't match the client. | Hasil di server berbeda dengan di browser. | Biasanya karena `Math.random()`, waktu, atau ukuran layar. | Hitung nilainya di `useEffect`, atau kirim dari server.
! Property 'id' does not exist on type 'Promise<{ id: string; }>'. | `params` belum ditunggu. | Memakai cara Next.js versi lama. | Tulis `const { id } = await params`.
! Route "/menu": Next.js encountered uncached or runtime data during prerendering. | Data segar menahan seluruh halaman. | Komponennya belum dibungkus. | Bungkus dengan `<Suspense>`, atau simpan hasilnya dengan `"use cache"`.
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
