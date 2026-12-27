# Dasar TypeScript

## ts-halo | Halo, TypeScript | Anotasi tipe, inference, dan tipe yang hilang saat runtime. | 15 | ts-handbook-intro,ts-everyday

**TypeScript** adalah JavaScript dengan tipe. Kamu menulis anotasi seperti `string` dan `number`, kompiler `tsc` memeriksanya, lalu kode yang dijalankan browser atau Node adalah JavaScript biasa tanpa anotasi.
```ts
const pesan: string = "Halo, TS!";
console.log(pesan);

let harga = 18000;
console.log(harga + 2000);

const aktif: boolean = true;
console.log(aktif);
```
```out
Halo, TS!
20000
true
```
: const pesan: string :: Anotasi sesudah nama variabel. Tanda titik dua lalu jenisnya.
: let harga tanpa anotasi :: Jenisnya **diinferensi** dari nilai awal: number. Menulis anotasi untuk hal yang jelas itu boleh, tetapi tidak wajib.
: boolean, number, string :: Tiga jenis dasar yang paling sering dipakai. Huruf kecil semua, beda dengan String dan Number objek lama.
: anotasi hilang :: Baris di atas menjadi JavaScript polos setelah compile. Tipe hanya hidup saat pengembangan.
: tsc :: Kompiler TypeScript. Ia melaporkan salah tipe sebelum program sempat dijalankan.

! Type 'string' is not assignable to type 'number' | Anotasi dan isinya tidak cocok | Variabelnya sudah dijanjikan number tetapi diisi teks | Samakan anotasi dengan nilai awalnya, atau biarkan inference yang bekerja

?? ts-halo-isi | isi | Anotasi string | 20
Lengkapi anotasi variabel pesan menjadi string.
```start
const pesan: ___ = "Halo, TS!";
```
```solve
const pesan: string = "Halo, TS!";
```
~ const pesan: string = :: Jenis pesannya string
* Jenis teksnya string dengan huruf kecil.

?? ts-halo-tulis | tulis | Variabel harga number | 20
Tulis dua baris: deklarasikan harga bertipe number senilai 18000 dengan anotasi eksplisit, lalu cetak isinya.
```start
// Tulis kodemu di bawah ini
```
```solve
let harga: number = 18000;
console.log(harga);
```
~ let harga: number = 18000; :: harga dianotasi number
~ console.log( harga ); :: Isinya dicetak
* Anotasinya number sesudah tanda titik dua.

## ts-fungsi | Tipe pada fungsi | Jenis parameter, jenis kembali, opsional, dan void. | 18 | ts-functions,ts-everyday

Fungsi adalah tempat anotasi paling berharga: siapa pun yang memanggil fungsimu langsung tahu apa yang wajib ia beri dan apa yang akan kembali. Jenis kembali yang tidak ditulis akan diinferensi dari return-nya.
```ts
function total(harga: number, jumlah: number): number {
    return harga * jumlah;
}

function sapa(nama: string, salam?: string): string {
    return (salam ?? "Halo") + ", " + nama + "!";
}

function laporkan(pesan: string): void {
    console.log(pesan);
}

console.log(total(18000, 2));
console.log(sapa("Kopi"));
console.log(sapa("Teh", "Selamat pagi"));
laporkan("siap");
```
```out
36000
Halo, Kopi!
Selamat pagi, Teh!
siap
```
: harga: number, jumlah: number :: Parameter wajib berjenis. Argumen teks di sini langsung ditolak kompiler.
: ): number { :: Jenis kembali ditulis sesudah daftar parameter, sebelum kurung kurawal.
: salam?: string :: Tanda tanya membuat parameter boleh tidak diisi. Nilainya menjadi string | undefined di dalam fungsi.
: ?? operator :: Mengambil nilai kiri bila kanan kirinya null atau undefined. Di sini menjadi salam bawaan "Halo".
: void :: Fungsi yang tidak mengembalikan nilai berarti. Memakai hasilnya di tempat lain adalah galat tipe.

! Argument of type 'string' is not assignable to parameter of type 'number' | Pemanggil memberi argumen yang salah jenis | Tanda tangan fungsi menuntut number | Samakan argumennya dengan jenis parameter, atau longgarkan tanda tangannya secara sadar

?? ts-fungsi-tipe | isi | Jenis parameter pertama | 20
Lengkapi jenis parameter harga menjadi number.
```start
function total(harga: ___, jumlah: number): number {
```
```solve
function total(harga: number, jumlah: number): number {
```
~ total(harga: number, jumlah: number): number :: Jenis harga dan kembalinya number
* Parameter pertama bertipe number seperti jumlah.

?? ts-fungsi-opsional | tulis | Parameter opsional | 20
Tulis kepala fungsi sapa yang menerima nama: string wajib dan salam?: string opsional, lalu mengembalikan string.
```start
// Tulis kodemu di bawah ini
```
```solve
function sapa(nama: string, salam?: string): string {
    return (salam ?? "Halo") + ", " + nama + "!";
}
```
~ salam?: string :: salam opsional dengan tanda tanya
~ ): string { :: Jenis kembalinya string

## ts-objek | Tipe objek | Bentuk objek, properti opsional, dan readonly. | 18 | ts-objects,ts-everyday

Tipe objek menggambarkan **bentuk**: properti apa saja yang ada dan jenisnya. Objek yang bentuknya kurang atau lebih dari yang dijanjikan ditolak sejak variabelnya dibuat dari literal.
```ts
type Produk = {
    nama: string;
    harga: number;
    stok?: number;
    readonly kode: string;
};

const kopi: Produk = { nama: "Kopi", harga: 18000, kode: "KPI-1" };

console.log(kopi.nama, kopi.harga, kopi.stok);
console.log(kopi.kode);
```
```out
Kopi 18000 undefined
KPI-1
```
: nama: string; harga: number :: Dua properti wajib dengan jenisnya masing-masing.
: stok?: number :: Properti opsional. Membacanya memberi number | undefined, di sini undefined karena tidak diisi.
: readonly kode :: Properti tidak bisa diubah sesudah dibuat. kopi.kode = "X" ditolak kompiler.
: literal langsung diperiksa :: Objek literal langsung dibandingkan dengan Produk, jadi properti asing seperti warna akan ditolak di tempat.
: type Produk kartu nama :: type menamai bentuk ini supaya bisa dipakai ulang di banyak tempat.

! Object literal may only specify known properties | Ada properti yang tidak dikenal bentuknya | Objek literal diperiksa ketat terhadap tipenya | Hapus properti asingnya, atau tambahkan ke definisi tipenya

?? ts-objek-opsional | isi | Properti opsional | 20
Di dalam type Produk, lengkapi stok menjadi properti opsional bertipe number.
```start
type Produk = {
    nama: string;
    stok___: number;
};
```
```solve
type Produk = {
    nama: string;
    stok?: number;
};
```
~ stok?: number; :: stok-nya opsional
* Tanda tanya sesudah nama properti membuatnya opsional.

?? ts-objek-readonly | tulis | Field readonly | 20
Tulis definisi type Produk kecil yang hanya berisi properti readonly kode bertipe string.
```start
// Tulis kodemu di bawah ini
```
```solve
type Produk = {
    readonly kode: string;
};
```
~ readonly kode: string; :: kodenya readonly string
* Kata readonly ditulis sebelum nama propertinya.

## ts-array | Array dan tuple | number[], Array<T>, tuple, dan readonly array. | 18 | ts-everyday,ts-objects

Array bertipe berarti semua unsurnya satu jenis. **Tuple** satu langkah lebih jauh: panjang dan jenis tiap posisi diketahui pasti.
```ts
const harga: number[] = [10000, 5000, 4000];
const menu: Array<string> = ["kopi", "teh"];

type Titik = [number, number];
const titik: Titik = [2, 5];

console.log(harga[0], menu[1]);
console.log(titik);

const hanyaBaca: readonly number[] = harga;
console.log(hanyaBaca.length);
```
```out
10000 teh
[ 2, 5 ]
3
```
: number[] :: Array angka. Array<string> bentuk lainnya, sama persis artinya.
: pushing teks ditolak :: harga.push("kopi") adalah galat tipe, karena unsurnya dijanjikan number.
: [number, number] tuple :: Pasangan dua angka dengan urutan posisi yang berarti. Tertukar jenisnya langsung ketahuan.
: readonly number[] :: Array yang tidak bisa diubah lewat nama ini. push dan penugasan indeks ditolak.
: panjang tuple tetap :: titik.push(9) ditolak, karena panjang Titik sudah pasti dua.

! Tuple ... has no element at index 2 ... | Indeks di luar panjang tuple dibaca | Tuple panjangnya tetap dan urutannya berarti | Baca hanya indeks yang dijanjikan tipenya, atau pakai array biasa

?? ts-array-jenis | isi | Array number | 20
Lengkapi anotasi harga menjadi array number.
```start
const harga: ___ = [10000, 5000];
```
```solve
const harga: number[] = [10000, 5000];
```
~ const harga: number[] = :: harga adalah array number
* Tulis number lalu kurung siku kosong sesudahnya.

?? ts-tuple-tulis | tulis | Tuple Titik | 20
Tulis dua baris: definisi type Titik sebagai tuple [number, number], lalu variabel titik bertipe Titik bernilai [2, 5].
```start
// Tulis kodemu di bawah ini
```
```solve
type Titik = [number, number];
const titik: Titik = [2, 5];
```
~ type Titik = [number, number]; :: Tupel titiknya didefinisikan
~ titik: Titik = [2, 5] :: titik memakai tuple itu
