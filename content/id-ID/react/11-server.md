# React di server dan framework
## rx-render-server | CSR, SSR, dan SSG | Di mana HTML dibuat. | 10 | renderToString,hydrateRoot,creating-a-react-app
Aplikasi yang kamu buat sejauh ini mengirim halaman kosong, lalu JavaScript mengisinya. Itu bukan satu-satunya cara.
: CSR (client-side rendering) :: HTML kosong. Browser membuat semuanya setelah JavaScript diunduh.
: SSR (server-side rendering) :: Server membuat HTML setiap ada permintaan.
: SSG (static site generation) :: HTML dibuat sekali saat aplikasi dibangun.
### Memilih
: Dasbor dan aplikasi setelah masuk :: CSR sudah cukup.
: Toko dan berita :: SSR, supaya cepat tampil dan mudah dibaca mesin pencari.
: Blog dan dokumentasi :: SSG, karena isinya jarang berubah.
Satu aplikasi boleh mencampur ketiganya per halaman.
### Yang terjadi di SSR
```jsx
import { renderToString } from "react-dom/server";

console.log(renderToString(<App />));
```
```out
<main><h1>Kedai Sabrina</h1><button>Suka <!-- -->0</button></main>
```
1. Server menjalankan komponen dan mengirim HTML. Pengguna langsung melihat isinya.
2. Browser mengunduh JavaScript.
3. `hydrateRoot` memasang penangan event ke HTML yang sudah ada. Ini disebut **hidrasi**.
Sebelum langkah ketiga selesai, tombolnya terlihat tetapi belum bekerja.
### Kesalahan hidrasi
HTML dari server harus sama dengan hasil render pertama di browser. Yang sering membuatnya berbeda:
- `new Date()` dan `Math.random()` saat render.
- `window.innerWidth` atau `localStorage` saat render.
- Zona waktu server berbeda dengan pengguna.
- `<div>` di dalam `<p>`, yang diperbaiki sendiri oleh browser.
```banding jsx
function Salam() {
  return <p>Pukul {new Date().getHours()}</p>;
}
---
function Salam() {
  const [jam, setJam] = useState(null);
  useEffect(() => setJam(new Date().getHours()), []);
  return <p>{jam === null ? "Selamat datang" : `Pukul ${jam}`}</p>;
}
---
Tampilan pertama sama di server dan browser. Jamnya menyusul setelah tampil.
```
### Perlu membuat SSR sendiri?
Jangan. Mengurus rute, data, dan berkas JavaScript di server cukup rumit. Pakai framework.
! Hydration failed because the server rendered HTML didn't match the client. | HTML server berbeda dengan render pertama di browser. | Nilai yang berubah-ubah dipakai saat render. | Pindahkan ke `useEffect`, atau kirim nilainya dari server.
?? rx-render-server-aman | perbaiki | Tampilan yang sama di server | 25
Render pertama harus menampilkan `Memuat`. Baca `localStorage` setelah komponen tampil.
```start
import { useState } from "react";

export default function App() {
  const [nama] = useState(localStorage.getItem("nama") ?? "Tamu");
  return <p>{nama}</p>;
}
```
```solve
import { useEffect, useState } from "react";

export default function App() {
  const [nama, setNama] = useState("Memuat");
  useEffect(() => {
    setNama(localStorage.getItem("nama") ?? "Tamu");
  }, []);
  return <p>{nama}</p>;
}
```
= tunggu(50).then(() => teks("p")) ==> "Tamu" :: Nama tampil setelah komponen siap
~ useEffect(() => { :: localStorage dibaca di effect
~ useState("Memuat") :: Nilai awalnya sama di server dan browser
* Nilai awalnya teks tetap, lalu diganti di dalam `useEffect`.
## rx-rsc | Server Components | Komponen yang hanya berjalan di server. | 11 | server-components,use-client,server-functions
**React Server Components** adalah komponen yang dijalankan di server atau saat dibangun, dan kodenya **tidak pernah** dikirim ke browser.
```jsx
import { db } from "@/lib/db";
import TombolPesan from "./TombolPesan";

export default async function Menu() {
  const menu = await db.menu.findMany();
  return (
    <ul>
      {menu.map((x) => (
        <li key={x.id}>{x.nama} <TombolPesan id={x.id} /></li>
      ))}
    </ul>
  );
}
```
```jsx
"use client";

import { useState } from "react";

export default function TombolPesan({ id }) {
  const [dipesan, setDipesan] = useState(false);
  return <button onClick={() => setDipesan(true)}>{dipesan ? "Dipesan" : "Pesan"}</button>;
}
```
Komponen `Menu` boleh `async` dan membaca database langsung. Tidak ada `useEffect`, tidak ada API tambahan.
### Pembagian tugas
: Server Component :: Membaca data dan menyusun halaman. Tidak bisa memakai state, effect, atau `onClick`.
: Client Component :: Ditandai `"use client"`. Bisa memakai semua hook dan event.
### Aturan "use client"
1. Tulis di baris paling atas file, sebelum `import`.
2. Cukup di **batasnya**. Semua yang diimpor file itu ikut menjadi kode klien.
3. Taruh serendah mungkin, misalnya di tombol, bukan di seluruh halaman.
4. Client Component tetap dirender di server untuk HTML awalnya.
### Mengirim data
Props dari server ke klien harus bisa dikirim lewat jaringan: teks, angka, objek, array, tanggal, Promise, dan JSX. Fungsi biasa tidak bisa.
### Fungsi server
```jsx
"use server";

export async function tambahMenu(data) {
  const pengguna = await ambilPengguna();
  if (!pengguna?.admin) throw new Error("Tidak diizinkan");
  await db.menu.create({ data: { nama: String(data.get("nama")) } });
}
```
```jsx
<form action={tambahMenu}><input name="nama" /><button>Simpan</button></form>
```
`"use server"` menandai fungsi yang boleh **dipanggil dari browser**. Karena itu fungsi ini seperti alamat API terbuka: selalu periksa izin dan isinya di dalamnya.
> Jangan menulis `"use server"` untuk menandai Server Component. Di aplikasi yang mendukungnya, komponen sudah berjalan di server kalau tidak ada `"use client"`.
### Kapan bisa dipakai?
Butuh framework atau bundler yang mendukung, misalnya Next.js App Router. Proyek Vite biasa tidak menjalankannya.
?? rx-rsc-klien | perbaiki | Komponen yang butuh state | 25
Komponen ini gagal di Next.js, karena memakai state di Server Component. Tambahkan penandanya.
```start
import { useState } from "react";

export default function Suka() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}
```
```solve
"use client";

import { useState } from "react";

export default function Suka() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}
```
~ "use client"; import { useState } :: Penanda berada sebelum import
* Tulis `"use client";` di baris pertama.
## rx-next | Mengenal Next.js | Framework React yang paling umum. | 12 | next-install,next-layout,next-server,next-fetch,next-mutate
**Next.js** menyediakan rute, render di server, dan pengoptimalan gambar dalam satu paket. Next.js membutuhkan Node.js, baik saat mengembangkan maupun saat menjalankan fitur servernya.
```bash
npx create-next-app@latest kedai-next --yes
cd kedai-next
npm run dev
```
Bukan di port 5173, melainkan `http://localhost:3000`. Bundlernya **Turbopack**, bukan Vite.
### Folder menjadi alamat
```text
app/
├── layout.tsx            kerangka semua halaman
├── page.tsx              /
├── menu/
│   ├── page.tsx          /menu
│   ├── loading.tsx       tampilan saat menunggu
│   └── [id]/
│       └── page.tsx      /menu/1, /menu/2, ...
└── api/
    └── pesanan/route.ts  alamat API
```
: page.tsx :: Isi halaman. Tanpa file ini, folder tidak menjadi alamat.
: layout.tsx :: Kerangka bersama. Wajib ada di `app`, dan memuat `<html>` serta `<body>`.
: loading.tsx :: Dipasang otomatis sebagai `fallback` dari `Suspense`.
: [id] :: Bagian yang berubah-ubah.
### Halaman yang mengambil data
```tsx
export default async function Halaman({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const jawaban = await fetch(`https://api.kedaisabrina.id/menu/${id}`);
  const menu = await jawaban.json();
  return <h1>{menu.nama}</h1>;
}
```
Komponen di folder `app` adalah Server Component secara bawaan. `params` berupa Promise, jadi harus ditunggu.
### Tautan dan gambar
```tsx
import Image from "next/image";
import Link from "next/link";

<Link href="/menu">Menu</Link>
<Image src="/kopi.webp" alt="Kopi susu" width={400} height={300} />
```
### Menyimpan data
```tsx
// app/menu/aksi.ts
"use server";
import { revalidatePath } from "next/cache";

export async function tambah(data: FormData) {
  await simpan(String(data.get("nama")));
  revalidatePath("/menu");
}
```
```tsx
<form action={tambah}><input name="nama" /><button>Tambah</button></form>
```
Dokumentasi Next.js mengingatkan bahwa fungsi seperti ini bisa dipanggil langsung dengan permintaan POST. Periksa siapa pemanggilnya di dalam fungsi.
### Bedanya dengan Vite
: Vite :: Kamu memilih sendiri rute dan pengambil data. Hasilnya berkas statis.
: Next.js :: Hampir semua sudah dipilihkan. Fitur servernya butuh Node.js, tetapi ada juga ekspor statis.
### Yang dipakai ulang
Komponen, props, state, effect, dan Actions tetap sama. Yang baru hanya di mana kode berjalan dan bagaimana file disusun.
?? rx-next-halaman | isi | Halaman rincian | 30 | tsx
Lengkapi isi `app/menu/[id]/page.tsx`.
```start
export ___ async function Halaman({ params }: { params: Promise<{ id: string }> }) {
  const { id } = ___ params;
  return <h1>Menu {id}</h1>;
}
```
```solve
export default async function Halaman({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <h1>Menu {id}</h1>;
}
```
~ export default async function Halaman :: Halaman diekspor sebagai default
~ await params :: params ditunggu lebih dulu
* `params` adalah Promise.
## rx-framework | Memilih framework | Vite, Next.js, React Router, atau Expo. | 8 | creating-a-react-app,rr-modes,rr-spa,build-a-react-app-from-scratch
Dokumentasi React menyarankan memulai aplikasi baru dengan framework, dan memakai Vite kalau kebutuhanmu berbeda atau sedang belajar dasar React.
: Next.js (App Router) :: Dukungan Server Components paling lengkap. Cocok untuk situs publik dan toko.
: React Router (mode framework) :: Dibangun di atas Vite. Cocok kalau kamu sudah memakai React Router.
: Expo :: Aplikasi Android dan iOS dengan React Native. Komponennya `<View>` dan `<Text>`, bukan `<div>`.
: Vite tanpa framework :: Dasbor, alat internal, dan belajar.
: Astro :: Situs berisi tulisan, dengan sedikit bagian React yang interaktif.
### Perintah memulainya
```bash
npx create-next-app@latest
npx create-react-router@latest
npx create-expo-app@latest
npm create vite@latest
```
### Framework tidak selalu butuh server
Next.js, React Router, dan Expo semuanya bisa menghasilkan berkas statis. Kamu bisa mulai dari sana, lalu menambah fitur server kalau diperlukan.
### Pertanyaan penentu
1. Apakah halaman harus muncul di Google? Kalau ya, pilih yang bisa SSR atau SSG.
2. Apakah backend sudah ada, misalnya Laravel? Vite dengan API sudah cukup.
3. Apakah kamu butuh aplikasi di Play Store? Expo. Alternatifnya, bungkus aplikasi web dengan Tauri atau Capacitor.
4. Apakah hosting-mu hanya menerima berkas statis? Vite, atau ekspor statis.
### Untuk pemula
Selesaikan satu aplikasi dengan Vite dulu. Banyak kebingungan di Next.js sebenarnya berasal dari dasar React yang belum kuat.
?? rx-framework-mulai | tulis | Memulai proyek Next.js | 15 | bash
Tulis perintah untuk membuat proyek Next.js versi terbaru bernama `toko`.
```solve
npx create-next-app@latest toko
```
~ npx create-next-app@latest toko :: Membuat proyek Next.js
* Alatnya bernama `create-next-app`.
