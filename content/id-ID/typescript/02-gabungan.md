# Gabungan tipe

## ts-union | Union dan literal | string atau number, literal "kopi" atau "teh", dan boolean. | 18 | ts-unions,ts-literals,ts-enums

Tanda `|` adalah **union**: nilai boleh salah satu jenisnya. Anaknya yang paling berguna adalah union literal, pilihan terbatas yang ditulis satu per satu.
```ts
function label(id: string | number): string {
    if (typeof id === "string") {
        return "teks:" + id;
    }
    return "angka:" + id;
}

type Metode = "antar" | "ambil";
const metode: Metode = "antar";

console.log(label("kopi"));
console.log(label(42));
console.log(metode);
```
```out
teks:kopi
angka:42
antar
```
: string | number :: Boleh teks atau angka. Di dalam cabang typeof, jenisnya menyempit sendiri.
: "antar" | "ambil" :: Union dari dua literal teks. Nilai lain seperti "jalan" ditolak kompiler.
: boolean itu union :: boolean sebenarnya adalah union true | false, jadi literal boolean bisa ditulis apa adanya.
: operasi harus sah untuk semua :: Metode yang hanya ada pada string tidak bisa dipanggil pada string | number sebelum disaring.
: enum-like tanpa enum :: Gabungan literal inilah cara modern membuat daftar pilihan terbatas untuk konfigurasi dan status.

! toUpperCase tidak dikenal pada union | Method string dipanggil pada union yang masih lebar | Hanya operasi yang sah untuk semua anggota yang diizinkan | Saring dulu dengan typeof id === "string"

?? ts-union-literal | isi | Tambah anggota union | 20
Lengkapi union Metode dengan anggota kedua "ambil".
```start
type Metode = "antar" ___ "ambil";
```
```solve
type Metode = "antar" | "ambil";
```
~ "antar" | "ambil" :: Union keduanya terdaftar
* Pemisah anggota union-nya tanda pipe.

?? ts-union-cek | tulis | Fungsi label union | 25
Tulis fungsi label yang menerima id: string | number dan mengembalikan string, dengan cabang typeof id === "string" yang mengembalikan "teks:" ditambah id.
```start
// Tulis kodemu di bawah ini
```
```solve
function label(id: string | number): string {
    if (typeof id === "string") {
        return "teks:" + id;
    }
    return "angka:" + id;
}
```
~ function label( id: string | number ): string { :: Tanda tangan union-nya benar
~ typeof id === "string" :: Cabang penyaring typeof-nya ada

## ts-narrowing | Narrowing | typeof, diskriminan jenis, in, dan instanceof. | 20 | ts-narrowing,ts-unions

**Narrowing** adalah penyempitan jenis oleh alur kode: sesudah pemeriksaan, TypeScript tahu jenis yang lebih sempit pada cabang itu saja. Di luar cabang, jenis lebarnya kembali.
```ts
type Hasil =
    | { jenis: "sukses"; data: string }
    | { jenis: "gagal"; pesan: string };

function tampilkan(h: Hasil): string {
    if (h.jenis === "sukses") {
        return h.data;
    }
    return h.pesan;
}

const a: Hasil = { jenis: "gagal", pesan: "stok habis" };
console.log(tampilkan(a));

function describeBarang(b: { stok: number } | { nama: string }): string {
    if ("stok" in b) {
        return "stok " + b.stok;
    }
    return b.nama;
}
console.log(describeBarang({ stok: 3 }));
```
```out
stok habis
stok 3
```
: diskriminan jenis :: Properti literal "sukses" | "gagal" membedakan anggota union. Memeriksanya menyempitkan seluruh objek.
: cabang else ikut menyempit :: Sesudah cabang sukses dilewati, yang tersisa hanya anggota gagal di dalam return terakhir.
: operator in :: `"stok" in b` menyaring union berdasarkan ada tidaknya properti.
: instanceof :: Menyaring berdasarkan kelas pembuatnya, misalnya err instanceof Error.
: Array.isArray :: Penyaring khusus array yang bekerja pada union berisi array.

! Property 'data' does not exist on type ... | Properti anggota lain dibaca sebelum disaring | Diskriminan belum diperiksa pada cabang itu | Baca h.jenis lebih dulu, cabang yang cocok baru aman membaca propertinya

?? ts-narrow-jenis | isi | Periksa diskriminan | 20
Lengkapi properti diskriminan yang diperiksa supaya cabang sukses menyempit.
```start
if (h.___ === "sukses") {
```
```solve
if (h.jenis === "sukses") {
```
~ h.jenis === "sukses" :: Diskriminan jenisnya diperiksa
* Properti pembedanya bernama jenis.

?? ts-narrow-tulis | tulis | Fungsi tampilkan | 25
Tulis fungsi tampilkan(h: Hasil): string yang mengembalikan h.data pada cabang sukses dan h.pesan selebihnya.
```start
// Tulis kodemu di bawah ini
```
```solve
function tampilkan(h: Hasil): string {
    if (h.jenis === "sukses") {
        return h.data;
    }
    return h.pesan;
}
```
~ function tampilkan( h: Hasil ): string { :: Tanda tangannya benar
~ return h.pesan :: Cabang gagalnya mengembalikan pesan

## ts-alias | Alias vs interface | type untuk union, interface untuk objek yang berkembang. | 18 | ts-interfaces,ts-unions,ts-advanced

`type` dan `interface` sama-sama menamai bentuk objek, tetapi tidak identik. Pilihannya sederhana: butuh union atau nama untuk primitif, pakai type. Butuh objek yang bisa diperluas bertahap, pakai interface.
```ts
interface Produk {
    nama: string;
    harga: number;
}

interface Promo extends Produk {
    diskon: number;
}

type ID = string | number;

const kopi: Promo = { nama: "Kopi", harga: 18000, diskon: 1000 };
const id: ID = 42;

console.log(kopi.nama, kopi.diskon);
console.log(id);
```
```out
Kopi 1000
42
```
: type ID = string | number :: Alias boleh menamai union dan primitif apa pun.
: interface Promo extends Produk :: Interface mewarisi bentuk interface lain dan menambahkannya.
: declaration merging :: Interface dengan nama sama yang ditulis dua kali akan menyatu. Type tidak bisa.
: objek saja :: Interface hanya untuk bentuk objek dan kelas, tidak untuk menamai union angka dan teks.
: rekomendasi handbook :: Handbook menganjurkan interface bila memungkinkan untuk bentuk objek, karena ia terbuka untuk diperluas.

! Interface cannot be used to ... | interface dipakai menamai union primitif | Interface hanya bisa menamai bentuk objek | Pakai type alias untuk union, angka, dan teks

?? ts-alias-extends | isi | extends Produk | 20
Lengkapi supaya interface Promo mewarisi Produk.
```start
interface Promo ___ Produk {
```
```solve
interface Promo extends Produk {
```
~ interface Promo extends Produk { :: Promo mewarisi Produk
* Kata pewarisannya extends sesudah nama interface.

?? ts-alias-tulis | tulis | ID dan Produk | 20
Tulis dua definisi: type ID untuk string | number, lalu interface Produk dengan nama: string dan harga: number.
```start
// Tulis kodemu di bawah ini
```
```solve
type ID = string | number;

interface Produk {
    nama: string;
    harga: number;
}
```
~ type ID = string | number; :: Alias union ID dibuat
~ interface Produk { :: Interface Produk dibuka

## ts-null | null, undefined, unknown, any, dan never | Mode strict dan kejujuran tipe yang tidak diketahui. | 18 | ts-everyday,ts-narrowing,ts-advanced

Mode strict membuat null dan undefined menjadi warga kelas satu — dan memaksamu jujur soal nilai yang sesungguhnya tidak diketahui jenisnya.
```ts
function cari(nama: string): string | undefined {
    if (nama === "kopi") {
        return "kopi";
    }
    return undefined;
}

const stok: number | null = null;
console.log(cari("susu"));
console.log(stok === null);

const data: unknown = "kopi";
if (typeof data === "string") {
    console.log(data.toUpperCase());
}

function gagal(pesan: string): never {
    throw new Error(pesan);
}

try {
    gagal("habis");
} catch (e) {
    if (e instanceof Error) {
        console.log(e.message);
    }
}
```
```out
undefined
true
KOPI
habis
```
: string | undefined :: Hasil cari boleh tidak menemukan apa pun. Pemanggil wajib memeriksa sebelum memakai.
: null dan undefined :: null adalah nilai kosong yang disengaja, undefined adalah belum terisi. Keduanya hanya masuk bila ditulis di union tipenya.
: unknown :: Lawannya any: nilai tidak diketahui yang wajib disaring dulu sebelum dipakai. JSON.parse menghasilkan any, jadi langsung tampung ke unknown.
: any mematikan pemeriksaan :: Nilai any lolos ke operasi mana pun tanpa galat. Pakai hanya di perbatasan lama yang belum bisa diubah.
: never :: TValue yang tidak pernah kembali, contohnya fungsi yang selalu melempar. Berguna sebagai penanda cabang yang mustahil.

! Object is possibly 'undefined' | Hasil opsional dipakai tanpa pemeriksaan | strictNullChecks menuntut ada tidaknya diperiksa | Periksa undefined lebih dulu, atau beri nilai cadangan dengan ??

?? ts-null-isi | isi | Bandingkan null | 20
Lengkapi perbandingan stok agar bernilai true untuk stok null.
```start
if (stok === ___) {
```
```solve
if (stok === null) {
```
~ stok === null :: null kosongnya dibandingkan
* Nilai kosong yang disengaja ditulis null.

?? ts-unknown-tulis | tulis | Saring unknown | 20
Variabel data bertipe unknown sudah ada di konteks. Tulis blok if typeof data === "string" yang mencetak data.toUpperCase().
```start
// Tulis kodemu di bawah ini
```
```solve
if (typeof data === "string") {
    console.log(data.toUpperCase());
}
```
~ typeof data === "string" :: Pemeriksaan typeof-nya ada
~ data.toUpperCase() :: Nilai tersaringnya dipakai sebagai string
saringnya dipakai sebagai string
