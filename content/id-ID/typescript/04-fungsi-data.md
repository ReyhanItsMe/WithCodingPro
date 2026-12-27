# Fungsi, data, dan async

## ts-callback | Tipe fungsi dan callback | (n: number) => number dan inference pada map. | 18 | ts-functions,ts-generics

Jenis sebuah fungsi ditulis seperti panggilan ringkasnya: parameter dalam kurung, tanda panah, lalu jenis kembali. Callback bawaan seperti map menginferensikan jenis parameternya untukmu.
```ts
function peta(angka: number[], ubah: (n: number) => number): number[] {
    const hasil: number[] = [];
    for (const n of angka) {
        hasil.push(ubah(n));
    }
    return hasil;
}

const kurang: (n: number) => number = (n) => n - 500;
const ganda = [1, 2, 3].map((n) => n * 2);

console.log(peta([10000, 5000], kurang));
console.log(ganda);
console.log(kurang(18000));
```
```out
[ 9500, 4500 ]
[ 2, 4, 6 ]
17500
```
: (n: number) => number :: Jenis fungsi satu argumen angka yang mengembalikan angka.
: parameter tanpa anotasi pada kurang :: Jenis n ditebak dari jenis variabel kurang yang sudah ditulis.
: map menginferensikan :: Pada [1, 2, 3].map itu, n sudah number, jadi anotasi tidak perlu ditulis.
: push terperiksa jenis :: hasil.push(ubah(n)) aman karena hasil dijanjikan number[] dan ubah kembali number.
: urutan panggilan :: Fungsi peta memanggil ubah satu per satu sesuai urutan angka, bukan bersamaan.

! Argument of type '(string) => string' is not assignable ... | Callback yang diberikan jenisnya tidak cocok | Tanda tangan yang dituntut peta adalah angka ke angka | Samakan parameter dan kembali callback-nya dengan yang dituntut

?? ts-callback-tipe | isi | Jenis kembali callback | 20
Lengkapi jenis fungsi variabel kurang supaya mengembalikan number.
```start
const kurang: (n: number) => ___ = (n) => n - 500;
```
```solve
const kurang: (n: number) => number = (n) => n - 500;
```
~ (n: number) => number :: Jenis fungsinya angka ke angka
* Jenis kembali sesudah panah adalah number.

?? ts-callback-map | tulis | Map ganda | 20
Tulis dua baris: buat ganda dari [1, 2, 3].map((n) => n * 2), lalu cetak ganda.
```start
// Tulis kodemu di bawah ini
```
```solve
const ganda = [1, 2, 3].map((n) => n * 2);
console.log(ganda);
```
~ .map((n) => n * 2) :: Pemetaannya memakai map
~ console.log( ganda ); :: Hasilnya dicetak

## ts-assert | Assertion dan satisfies | as, as const, satisfies, !, dan type guard. | 20 | ts-advanced,ts-everyday,ts-compat

Empat alat untuk meyakinkan kompiler — semuanya berbahaya bila dipakai sembarangan, karena kompiler berhenti memeriksa sesudah kamu memutuskan sendiri.
```ts
type Produk = { nama: string; harga: number };

const mentah = '{"nama":"Kopi","harga":18000}';
const kopi = JSON.parse(mentah) as Produk;
console.log(kopi.nama);

const menu = { kopi: 18000 } as const;
console.log(menu.kopi);

const stok = { kopi: 3, teh: 1 } satisfies Record<string, number>;
console.log(stok.kopi);

function adalahString(x: unknown): x is string {
    return typeof x === "string";
}

function tampil(teks: string | undefined): void {
    console.log(teks!.length);
}
tampil("kopi");

const data: unknown = "teh";
if (adalahString(data)) {
    console.log(data.length);
}
```
```out
Kopi
18000
3
4
3
```
: as Produk :: Assertion. Kamu berjanji bentuknya Produk, kompiler menurut. Salah janji menjadi bug runtime.
: as const :: Membuat literal menjadi readonly dan jenis harfiahnya dipertahankan, seperti tuple tetap.
: satisfies Record :: Memeriksa bentuk tanpa mengubah jenis variabelnya. stok tetap { kopi: number, teh: number }.
: teks! non-null assertion :: Janji teks tidak null-undefined. Aman hanya bila kamu sudah memeriksanya di tempat lain.
: x is string type guard :: Fungsi yang mengembalikan predikat ini menyempitkan unknown menjadi string khusus di cabang true.

! Conversion of type ... may be a mistake | Assertion melompati jenis yang terlalu jauh | as tidak bisa melompat dari number ke string secara langsung | Periksa runtime lebih dulu, atau assert ke unknown lalu ke jenis tujuan

?? ts-assert-as | isi | Assertion Produk | 20
Lengkapi supaya hasil JSON.parse diasertakan menjadi Produk dengan as.
```start
const kopi = JSON.parse(mentah) ___ Produk;
```
```solve
const kopi = JSON.parse(mentah) as Produk;
```
~ as Produk; :: Assertion as-nya dipasang
* Kata assertion-nya as sebelum nama tipenya.

?? ts-assert-satisfies | tulis | satisfies Record | 20
Tulis satu baris membuat stok dari { kopi: 3 } yang memenuhi Record<string, number> dengan satisfies.
```start
// Tulis kodemu di bawah ini
```
```solve
const stok = { kopi: 3 } satisfies Record<string, number>;
```
~ satisfies Record<string, number> :: Pemeriksaan satisfies-nya dipasang
* Kata kuncinya satisfies sebelum Record-nya.

## ts-async | Promise dan async/await | Promise<T>, async function, dan await bertipe. | 18 | ts-functions,ts-everyday

Fungsi `async` selalu mengembalikan Promise. Jenis hasil dalamnya ditulis di dalam kurung sudut Promise, dan await mengembalikannya menjadi nilai biasa yang jenisnya sama.
```ts
async function ambilHarga(nama: string): Promise<number> {
    return nama === "kopi" ? 18000 : 10000;
}

async function totalHarga(): Promise<number> {
    const kopi = await ambilHarga("kopi");
    const teh = await ambilHarga("teh");
    return kopi + teh;
}

async function main(): Promise<void> {
    console.log(await ambilHarga("kopi"));
    console.log(await totalHarga());
}

main();
```
```out
18000
28000
```
: Promise<number> :: Janji nilai number yang datang belakangan. Jenis kembali fungsi async ditulis begini, bukan number telanjang.
: await ambilHarga(...) :: Membuka Promise menjadi number. Sesudah baris ini kopi pasti number, bukan Promise.
: async main(): Promise<void> :: Fungsi utama async mengembalikan janji kosong, pola aman menjalankan await tanpa top-level await.
: return di fungsi async :: Nilai return dibungkus Promise secara otomatis oleh JavaScript dan TypeScript.
: galat menjadi penolakan :: throw di dalam fungsi async menolak Promise-nya, ditangkap dengan try dan catch di pemanggil.

! await hanya boleh di dalam fungsi async | await ditulis di level atas berkas biasa | Top-level await butuh konfigurasi modul khusus | Bungkus dengan fungsi async main lalu panggil seperti contoh di atas

?? ts-async-promise | isi | Promise number | 20
Lengkapi jenis kembali ambilHarga menjadi Promise yang berisi number.
```start
async function ambilHarga(nama: string): ___<number> {
```
```solve
async function ambilHarga(nama: string): Promise<number> {
```
~ Promise<number> :: Janjinya Promise berisi number
* Pembungkus async-nya bernama Promise.

?? ts-async-await | tulis | Await ambil harga | 20
Di dalam fungsi async main yang sudah ada, tulis satu baris const harga = await ambilHarga("kopi");.
```start
// Tulis kodemu di bawah ini
```
```solve
const harga = await ambilHarga("kopi");
```
~ await ambilHarga( "kopi" ) :: Harga dinanti sampai datang
* Kata tunggunya await sebelum panggilan async.

## ts-json-dom | JSON dan DOM bertipe | unknown untuk JSON.parse, getElementById, dan guard. | 18 | ts-dom,ts-advanced,ts-everyday

Data luar selalu tidak terpercaya: JSON.parse memberi any, dan DOM memberi elemen yang mungkin tidak ada. Tampung keduanya ke unknown atau posisi nullable, lalu saring.
```ts
const mentah = '{"nama":"Kopi","harga":18000}';
const data: unknown = JSON.parse(mentah);

if (typeof data === "object" && data !== null && "nama" in data) {
    console.log(String(data.nama));
}
```
```out
Kopi
```
Bagian yang kedua bergantung pada halaman. Di halaman yang punya elemen ber-id judul:
```ts
const judul = document.getElementById("judul");
if (judul !== null) {
    judul.textContent = "Menu";
}
judul?.addEventListener("click", () => {
    console.log("klik");
});
```
: const data: unknown :: JSON.parse sebenarnya any, ditampung ke unknown supaya wajib disaring sebelum dipakai.
: typeof data === "object" dan bukan null :: typeof object pada JavaScript juga menangkap null, jadi pemeriksaan null wajib menyertainya.
: "nama" in data :: Menyaring objek yang punya properti nama sebelum dibaca.
: getElementById mengembalikan HTMLElement | null :: Tanpa pemeriksaan, mengubah textContent-nya adalah galat. Optional chaining ?. menjalankan listener hanya bila elemen ada.
: textContent, bukan innerHTML :: Menulis teks dengan textContent aman dari injeksi HTML. innerHTML menafsirkan markup.

! Object is possibly 'null' | Elemen dipakai tanpa pemeriksaan ada | getElementById bisa mengembalikan null | Periksa !== null lebih dulu, atau pakai ?. pada pemakaian opsionalnya

?? ts-json-unknown | isi | Tampung unknown | 20
Lengkapi anotasi data menjadi unknown agar hasil JSON.parse wajib disaring.
```start
const data: ___ = JSON.parse(mentah);
```
```solve
const data: unknown = JSON.parse(mentah);
```
~ const data: unknown = :: data ditampung sebagai unknown
* Jenis tidak diketahuinya bernama unknown.

?? ts-dom-guard | tulis | Guard elemen | 20
Tulis dua baris: ambil elemen ber-id "judul" ke variabel judul, lalu buka blok if (judul !== null) {.
```start
// Tulis kodemu di bawah ini
```
```solve
const judul = document.getElementById("judul");
if (judul !== null) {
```
~ document.getElementById( "judul" ) :: Elemennya diambil menurut id
~ judul !== null :: Pemeriksaan tidak null-nya dibuka
