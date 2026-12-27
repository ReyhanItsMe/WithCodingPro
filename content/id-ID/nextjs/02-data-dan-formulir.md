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
