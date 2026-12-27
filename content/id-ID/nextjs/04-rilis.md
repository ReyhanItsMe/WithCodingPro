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
