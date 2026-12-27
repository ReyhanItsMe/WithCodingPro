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
