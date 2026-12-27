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
