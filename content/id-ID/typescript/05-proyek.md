# Alat dan proyek TS

## ts-module | Modul dan import type | export, import type, dan jenis yang terhapus. | 18 | ts-modules,ts-decl

Berkas TypeScript adalah modul bila punya export atau import di level atas. Jenis yang diimpor dengan `import type` hilang sepenuhnya setelah compile, dan itu disengaja.
```ts
export interface Produk {
    nama: string;
    harga: number;
}

export function sapa(p: Produk): string {
    return "Halo, " + p.nama;
}

console.log(sapa({ nama: "Kopi", harga: 18000 }));
```
```out
Halo, Kopi
```
Di berkas lain, cara memakainya:
```ts
import type { Produk } from "./produk";
import { sapa } from "./produk";
```
: export interface :: Berkas ini mengekspor jenis Produk untuk diimpor berkas lain.
: import type :: Mengimpor jenis saja. Baris ini dihapus compiler, tidak ada beban runtime.
: import biasa :: Nilai dan fungsi diimpor normal. Mencampur keduanya dalam satu import menghamburkan pemeriksaan verbatimModuleSyntax.
: "./produk" tanpa akhiran :: Resolusi modul bundler biasanya menebak akhiran .ts sendiri. Aturan proyekmu bisa menuntut akhiran eksplisit.
: satu berkas satu modul :: Tidak ada global otomatis untuk nama di berkas modul. Semua berbagi lewat import dan export.

! 'Produk' is declared but its value is never read | import biasa untuk jenis yang tidak dipakai sebagai nilai | Verbose module syntax menuntut impor jenis terpisah | Pakai import type untuk jenis, import biasa khusus nilai

?? ts-module-export | isi | export interface | 20
Lengkapi supaya interface Produk diekspor dari berkas ini.
```start
___ interface Produk {
```
```solve
export interface Produk {
```
~ export interface Produk { :: Interface-nya diekspor
* Kata ekspornya export sebelum interface.

?? ts-module-import | tulis | import type Produk | 20
Tulis satu baris mengimpor jenis Produk saja dari "./produk" dengan import type.
```start
// Tulis kodemu di bawah ini
```
```solve
import type { Produk } from "./produk";
```
~ import type { Produk } from "./produk"; :: Jenis Produk diimpor sebagai type
* Tulis import type sebelum kurung kurawal jenisnya.

## ts-strict | Mode strict dan tsconfig | strict, noUncheckedIndexedAccess, dan berkas tsconfig.json. | 18 | ts-tsconfig,ts-everyday

Hampir semua kebaikan TypeScript modern lahir dari satu kata: `"strict": true`. Ia menghidupkan satu paket pemeriksaan yang sebaiknya tidak pernah dimatikan satu per satu tanpa alasan tertulis.
```json
{
    "compilerOptions": {
        "target": "ES2022",
        "strict": true,
        "noUncheckedIndexedAccess": true
    }
}
```
```ts
function cari(menu: Record<string, number>, nama: string): number | undefined {
    return menu[nama];
}

console.log(cari({ kopi: 3 }, "susu"));
```
```out
undefined
```
: strict satu paket :: strictNullChecks, noImplicitAny, strictFunctionTypes, dan kawan-kawannya menyala bersamaan.
: noUncheckedIndexedAccess :: Membaca menu[nama] memberi number | undefined, karena kunci bebas memang bisa tidak ada.
: number | undefined pada cari :: Dengan flag di atas, menu[nama] jujur bertipe demikian, jadi tanda tangan cari wajib menuliskannya.
: target ES2022 :: Menentukan JavaScript hasil compile memakai fitur setingkat ECMAScript 2022.
: tsconfig.json :: Pengaturan proyek. Jalankan tsc tanpa argumen berkas dan ia membaca berkas ini.

! Element implicitly has an 'any' type | Indeks bebas dibaca pada objek tanpa jenis indeks | noImplicitAny menolak tebakan any untuk akses bebas | Beri Record<string, number> sebagai jenis objeknya, atau periksa kunci dengan in

?? ts-strict-isi | isi | Nyalakan strict | 20
Di berkas tsconfig.json, lengkapi supaya strict bernilai true.
```start
"strict": ___,
```
```solve
"strict": true,
```
~ "strict": true, :: strict menyala
* Nilai hidupnya adalah true tanpa tanda kutip.

?? ts-strict-cari | tulis | Tanda tangan cari | 20
Tulis kepala fungsi cari yang menerima menu: Record<string, number> dan nama: string, mengembalikan number | undefined.
```start
// Tulis kodemu di bawah ini
```
```solve
function cari(menu: Record<string, number>, nama: string): number | undefined {
    return menu[nama];
}
```
~ function cari( menu: Record<string, number>, nama: string ): number | undefined { :: Tanda tangan jujurnya benar
~ return menu[nama]; :: Isi kamusnya dikembalikan

## ts-deklarasi | Berkas deklarasi .d.ts | declare module, declare function, dan janji tanpa isi. | 18 | ts-decl,ts-modules

Berkas `.d.ts` hanya berisi janji jenis untuk kode JavaScript yang sudah ada. Tidak ada badan fungsi, tidak ada nilai, hanya tanda tangan yang dipercaya compiler.
```ts
declare module "kedai" {
    export function ongkir(berat: number): number;
}

declare function versi(): string;
```
: declare module "kedai" :: Mendeklarasikan jenis untuk modul JavaScript berisi nama itu.
: export function tanpa badan :: Hanya tanda tangan. Implementasinya ada di JavaScript lain yang tidak dilihat compiler.
: declare function versi :: Fungsi global yang dijanjikan ada oleh pustaka luar.
: hanya jenis, tanpa runtime :: Berkas .d.ts tidak menghasilkan JavaScript apa pun. Memang khusus untuk itu.
: global augmentation :: Di berkas modul, declare global { interface Window { ... } } menambah jenis global yang sudah ada.

! Cannot find module 'kedai' | Jenis modul luarnya belum dideklarasikan | Compiler tidak punya tanda tangan untuk impor itu | Tambahkan berkas .d.ts dengan declare module, atau pasang paket @types-nya

?? ts-decl-module | isi | declare module | 20
Lengkapi kepala deklarasinya supaya modul "kedai" dideklarasikan.
```start
___ module "kedai" {
```
```solve
declare module "kedai" {
```
~ declare module "kedai" { :: Modul luarnya dideklarasikan
* Kata deklarasinya declare sebelum module.

?? ts-decl-typedef | tulis | declare function versi | 20
Tulis satu baris deklarasi fungsi global versi yang mengembalikan string, tanpa badan.
```start
// Tulis kodemu di bawah ini
```
```solve
declare function versi(): string;
```
~ declare function versi(): string; :: Tandatangannya dideklarasikan tanpa badan
* Tulis declare, tanda tangan, lalu titik koma.

## ts-proyek | Proyek: katalog menu bertipe | Interface, Partial, generik, dan async dalam satu berkas. | 30 | ts-generics,ts-utility,ts-interfaces,ts-everyday

Satu berkas kecil yang menyatukan materi: interface produk, perubahan Partial, fungsi termurah generik, dan sumber data async yang mengembalikan Promise.
```ts
interface Produk {
    nama: string;
    harga: number;
    stok: number;
}

type Perubahan = Partial<Produk>;

function ubah(p: Produk, c: Perubahan): Produk {
    return { ...p, ...c };
}

function termurah<T extends Produk>(daftar: T[]): T {
    return daftar.reduce((a, b) => (a.harga < b.harga ? a : b));
}

async function ambilMenu(): Promise<Produk[]> {
    return [
        { nama: "Kopi", harga: 18000, stok: 3 },
        { nama: "Teh", harga: 10000, stok: 5 },
    ];
}

async function main(): Promise<void> {
    const menu = await ambilMenu();
    const murah = termurah(menu);
    const promo = ubah(murah, { harga: 9000 });
    console.log(murah.nama, promo.harga);
}

main();
```
```out
Teh 9000
```
: T extends Produk :: termurah bekerja untuk Produk dan semua jenis yang memperluasnya.
: reduce bertipe :: a dan b ditebak T dari array-nya, jadi a.harga aman tanpa anotasi tambahan.
: {...p, ...c} :: Sebaran objek menerapkan perubahan Partial di atas produk asal tanpa mengubah asalnya.
: Promise<Produk[]> :: ambilMenu menjanjikan array produk. await membukanya menjadi Produk[] biasa.
: main(): Promise<void> :: Pola async utama yang sama seperti materi async, aman untuk top-level.

! reduce awalnya tidak punya jenis yang cocok | Array kosong atau reduce tanpa nilai awal pada array generik | reduce menuntut nilai awal sejenis bila array bisa kosong | Data contoh dijamin tidak kosong, atau beri nilai awal yang jelas

?? ts-proyek-generic | isi | Constraint Produk | 20
Lengkapi constraint termurah supaya T wajib memperluas Produk.
```start
function termurah<T extends ___>(daftar: T[]): T {
```
```solve
function termurah<T extends Produk>(daftar: T[]): T {
```
~ <T extends Produk> :: Constraint Produk dipasang pada T
* Batasannya adalah interface Produk.

?? ts-proyek-ubah | tulis | Pakai ubah dengan Partial | 25
Fungsi ubah dan variabel murah sudah ada di konteks. Tulis dua baris: type Perubahan = Partial<Produk>; lalu const promo = ubah(murah, { harga: 9000 });.
```start
// Tulis kodemu di bawah ini
```
```solve
type Perubahan = Partial<Produk>;
const promo = ubah(murah, { harga: 9000 });
```
~ Partial<Produk> :: Jenis perubahannya Partial
~ ubah( murah, { harga: 9000 } ) :: promo dibuat dari murah dengan harga baru
