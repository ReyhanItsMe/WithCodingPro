# Generik dan kelas

## ts-generik | Generik pada fungsi dan tipe | <T>, interface generik, dan inferensi tipe. | 20 | ts-generics,ts-everyday

**Generik** membuat satu fungsi bekerja untuk banyak jenis tanpa kehilangan tipe. Parameternya ditulis <T> lalu dipakai di tanda tangan seperti jenis biasa.
```ts
function pertama<T>(arr: T[]): T {
    return arr[0];
}

interface Kotak<T> {
    isi: T;
}

const teks: Kotak<string> = { isi: "kopi" };
const angka: Kotak<number> = { isi: 18000 };

console.log(pertama([10000, 5000]), teks.isi);
console.log(teks.isi.toUpperCase(), angka.isi + 2000);
```
```out
10000 kopi
KOPI 20000
```
: <T> :: Parameter tipe bernama T. Hurufnya bebas, konvensinya T untuk type.
: arr[0] bertipe T :: Karena T belum tentu number, hasil arr[0] pun T. Compiller menjaga itu untukmu.
: Kotak<string> :: Interface generik diisi jenisnya di satu tempat, isinya mengikuti.
: inferensi tanpa kurung sudut :: pertama([10000, 5000]) menebak T = number dari argumennya. Menulis pertama<number>(...) boleh tetapi jarang perlu.
: toUpperCase aman pada string :: teks.isi sudah pasti string, jadi method string boleh dipanggil tanpa pemeriksaan tambahan.

! Argument of type 'string' is not assignable to parameter of type 'number' | Satu pemanggilan generik dicampur jenisnya | T ditebak dari argumen pertama yang terlihat | Beri array sejenis, atau tentukan T secara eksplisit pada pemanggilan itu

?? ts-generik-isi | isi | Parameter T pertama | 20
Lengkapi kepala fungsi pertama dengan parameter tipe T.
```start
function pertama<___>(arr: T[]): T {
```
```solve
function pertama<T>(arr: T[]): T {
```
~ pertama<T>(arr: T[]): T :: T menjadi parameter tipe
* Di dalam kurung sudut ditulis huruf T.

?? ts-generik-kotak | tulis | Interface Kotak generik | 20
Tulis interface Kotak<T> dengan satu properti isi bertipe T.
```start
// Tulis kodemu di bawah ini
```
```solve
interface Kotak<T> {
    isi: T;
}
```
~ interface Kotak<T> { :: Kotaknya generik
~ isi: T; :: isinya bertipe T

## ts-constraint | Constraint dan keyof | extends, keyof, typeof, dan akses indeks T[K]. | 20 | ts-generics,ts-advanced

Constraint membatasi T hanya pada jenis yang punya kemampuan tertentu. `keyof` dan `typeof` mengambil nama properti dan jenis dari nilai yang sudah ada.
```ts
function panjang<T extends { length: number }>(x: T): number {
    return x.length;
}

type Produk = { nama: string; harga: number };
type KunciProduk = keyof Produk;
const kunci: KunciProduk = "harga";

type Menu = { kopi: number; teh: number };
type HargaKopi = Menu["kopi"];
const contoh: HargaKopi = 18000;

console.log(kunci, panjang("kopi"));
console.log(contoh, panjang([1, 2, 3]));
```
```out
harga 4
18000 3
```
: T extends { length: number } :: T wajib punya properti length angka. String dan array lolos, number telanjang ditolak.
: keyof Produk :: Menghasilkan union nama propertinya: "nama" | "harga". Isi selain itu ditolak.
: Menu["kopi"] :: Akses indeks tipe mengambil jenis properti "kopi", di sini number.
: typeof menu :: Mengambil jenis dari sebuah nilai yang sudah ada, jembatan dari nilai ke tipe.
: T[K] pola umum :: Pada tipe generik, T extends keyof ... dipasangkan dengan T[K] untuk membaca jenis properti secara dinamis.

! Type 'number' does not satisfy the constraint ... | Argumen tidak punya properti yang dituntut constraint | panjang(5) tidak masuk akal karena number tanpa length | Beri argumen yang memenuhi constraint, atau longgarkan constraint-nya

?? ts-constraint-extends | isi | Constraint length | 20
Lengkapi constraint panjang supaya T wajib punya length: number.
```start
function panjang<T ___ { length: number }>(x: T): number {
```
```solve
function panjang<T extends { length: number }>(x: T): number {
```
~ <T extends { length: number }> :: Constraint extends-nya dipasang
* Kata kuncinya extends sebelum kurung kurawal bentuknya.

?? ts-constraint-keyof | tulis | Keyof Produk | 20
Tulis satu baris type KunciProduk = keyof Produk; dengan type Produk sudah ada di konteks.
```start
// Tulis kodemu di bawah ini
```
```solve
type KunciProduk = keyof Produk;
```
~ type KunciProduk = keyof Produk; :: Kuncinya diambil dari Produk
* Operatornya keyof sebelum nama tipenya.

## ts-utility | Tipe utilitas | Partial, Pick, Omit, Record, dan Readonly. | 18 | ts-utility,ts-objects

Pustaka bawaan TypeScript menyediakan tipe transformasi siap pakai. Daripada menulis bentuk duplikat untuk tiap variasi, turunkan dari tipe asalnya.
```ts
interface Produk {
    nama: string;
    harga: number;
    stok: number;
}

type Ringkas = Pick<Produk, "nama" | "harga">;
type Sebagian = Partial<Produk>;
type Kamus = Record<string, number>;
type Beku = Readonly<Produk>;

const ringkas: Ringkas = { nama: "Kopi", harga: 18000 };
const ubah: Sebagian = { harga: 10000 };
const stok: Kamus = { kopi: 3 };
const beku: Beku = { nama: "Teh", harga: 10000, stok: 5 };

console.log(ringkas.nama, ubah.harga, stok.kopi);
console.log(beku.nama);
```
```out
Kopi 10000 3
Teh
```
: Pick<Produk, "nama" | "harga"> :: Mengambil properti pilihan saja dari Produk.
: Partial<Produk> :: Semua propertinya opsional. Pasangan resmi untuk data perubahan yang tidak lengkap.
: Record<string, number> :: Kamus kunci teks ke angka, untuk data bentuk bebas.
: Readonly<Produk> :: Semua properti menjadi readonly. Menugaskannya kembali ditolak.
: Omit lawannya Pick :: Omit membuang properti pilihan, sisanya dipertahankan.

! Property 'stok' does not exist on type 'Ringkas' | Properti di luar Pick dibaca | Pick hanya membawa properti yang dipilih | Tambahkan "stok" ke daftar Pick, atau pakai tipe asalnya

?? ts-utility-pick | isi | Pick dua properti | 20
Lengkapi tipe utilitasnya supaya Ringkas hanya membawa nama dan harga dari Produk.
```start
type Ringkas = ___<Produk, "nama" | "harga">;
```
```solve
type Ringkas = Pick<Produk, "nama" | "harga">;
```
~ Pick<Produk, "nama" | "harga"> :: Pick-nya memilih dua properti
* Tipe pemilih propertinya bernama Pick.

?? ts-utility-tulis | tulis | Partial dan Record | 20
Tulis dua definisi: type Sebagian = Partial<Produk>; dan type Kamus = Record<string, number>; dengan interface Produk sudah ada di konteks.
```start
// Tulis kodemu di bawah ini
```
```solve
type Sebagian = Partial<Produk>;
type Kamus = Record<string, number>;
```
~ Partial<Produk> :: Sebagian opsionalnya dibuat
~ Record<string, number> :: Kamusnya Record teks ke angka

## ts-kelas | Kelas bertipe | Field, implements, modifier akses, dan parameter property. | 20 | ts-classes,ts-interfaces

Kelas TypeScript adalah JavaScript biasa ditambah jenis field, jenis parameter konstruktor, dan modifier akses yang hanya diperiksa saat compile.
```ts
class Produk {
    nama: string;
    private stok: number;
    readonly kode: string;

    constructor(nama: string, stok: number, kode: string) {
        this.nama = nama;
        this.stok = stok;
        this.kode = kode;
    }

    get sisa(): number {
        return this.stok;
    }

    habiskan(): void {
        this.stok--;
    }
}

interface Pengirim {
    kirim(): string;
}

class Kurir implements Pengirim {
    constructor(private nama: string) {}

    kirim(): string {
        return "diserahkan ke " + this.nama;
    }
}

const kopi = new Produk("Kopi", 3, "KPI-1");
kopi.habiskan();
console.log(kopi.nama, kopi.sisa, kopi.kode);
console.log(new Kurir("Kilat").kirim());
```
```out
Kopi 2 KPI-1
diserahkan ke Kilat
```
: private stok :: Hanya bisa dibaca kode di dalam kelasnya. kopi.stok dari luar ditolak kompiler.
: readonly kode :: Hanya bisa diisi di konstruktor, sesudah itu tetap.
: parameter property :: constructor(private nama: string) membuat field dan mengisinya sekaligus, tanpa menulis this.nama.
: implements Pengirim :: Kelas menyatakan ia memenuhi Pengirim. Kurang satu method saja langsung galat.
: getter sisa :: get sisa(): number terbaca seperti properti, tetapi menghitung dari field privatnya.

! Property 'stok' is private ... | Field privat dibaca dari luar kelas | private hanya janji compile, bukan enkripsi | Sediakan getter publik seperti sisa, atau buat fieldnya publik bila memang bebas dibaca

?? ts-kelas-implements | isi | implements Pengirim | 20
Lengkapi supaya Kurir menyatakan memenuhi interface Pengirim.
```start
class Kurir ___ Pengirim {
```
```solve
class Kurir implements Pengirim {
```
~ class Kurir implements Pengirim { :: Pernyataan implements-nya ada
* Kata kuncinya implements sesudah nama kelas.

?? ts-kelas-private | tulis | Field privat dan readonly | 20
Tulis kelas Produk kecil berisi field private stok: number dan readonly kode: string saja, lengkap dengan kurung kurawal tutupnya.
```start
// Tulis kodemu di bawah ini
```
```solve
class Produk {
    private stok: number;
    readonly kode: string;
}
```
~ private stok: number; :: stok-nya privat
~ readonly kode: string; :: kodenya readonly
