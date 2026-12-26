# Modul dan metaprogramming
## jl-modul | Modul | Membagi program ke banyak file. | 12 | modules,dynamicImport
Satu file berisi ribuan baris sulit dijaga. **Modul** membagi program menjadi file kecil yang saling meminjam.
```js
// harga.js
export const PAJAK = 0.1;
export function denganPajak(n) { return n * (1 + PAJAK); }
export default class Keranjang { }

// main.js
import Keranjang, { denganPajak, PAJAK as pajak } from "./harga.js";
import * as harga from "./harga.js";
```
: export :: Membuka sesuatu untuk file lain. Yang tidak diekspor tetap tersembunyi.
: { denganPajak } :: Nama harus sama. Ganti dengan `as`.
: Keranjang tanpa kurung :: Ekspor `default`. Hanya satu per file, dan namanya bebas.
: "./harga.js" :: Alamat file. Di browser, akhirannya wajib ditulis.
```html
<script type="module" src="main.js"></script>
```
### Yang berbeda dari skrip biasa
- Selalu mode ketat.
- Variabel teratas tidak menjadi global.
- Ditunda otomatis sampai HTML selesai dibaca.
- Dijalankan **sekali**, walaupun diimpor dari banyak tempat.
- Boleh memakai `await` di tingkat teratas.
- Harus dibuka lewat server. Membuka file langsung (`file://`) akan ditolak.
### Impor adalah sambungan langsung
```js
// hitung.js
export let n = 0;
export const tambah = () => { n++; };

// main.js
import { n, tambah } from "./hitung.js";
tambah();
console.log(n); // 1, ikut berubah
n = 5;          // TypeError: pengimpor hanya boleh membaca
```
Impor bukan salinan nilai. Ia menunjuk ke variabel di modul asalnya.
### Memuat saat dibutuhkan
```js
tombol.addEventListener("click", async () => {
  const { gambarGrafik } = await import("./grafik.js");
  gambarGrafik(data);
});
```
`import()` menghasilkan promise. File berat baru diunduh saat pengguna benar-benar membukanya. Cara ini disebut *code splitting*.
### Impor melingkar
Kalau `a.js` mengimpor `b.js` dan sebaliknya, salah satunya berjalan sebelum yang lain selesai. Membaca `const` milik yang belum selesai menghasilkan `ReferenceError`. Pindahkan bagian yang dipakai bersama ke file ketiga.
> Di proyek lama kamu akan melihat `require()` dan `module.exports`. Itu **CommonJS**, sistem modul lama milik Node.js. Untuk kode baru, pakai `import`.
! SyntaxError: Cannot use import statement outside a module | Filenya dibaca sebagai skrip biasa. | `type="module"` belum ditulis. | Tambahkan pada tag `script`. Di Node.js, tulis `"type": "module"` di `package.json`.
! does not provide an export named 'x' | Nama itu tidak diekspor. | Salah nama, atau ekspornya `default`. | Periksa pemakaian kurung kurawal.
?? jl-modul-impor | isi | Ambil dari file lain | 20
File `./uang.js` mengekspor fungsi `rupiah`. Impor fungsi itu.
```start
import ___ from "./uang.js";
```
```solve
import { rupiah } from "./uang.js";
```
~ import { rupiah } from "./uang.js" :: Mengimpor rupiah dengan kurung kurawal
* Ekspor bernama selalu diimpor dengan kurung kurawal.
?? jl-modul-malas | ganti | Muat belakangan | 30
Ubah impor di atas menjadi impor yang baru berjalan saat `buka` dipanggil.
```start
import { gambar } from "./grafik.js";
async function buka() {
  gambar();
}
```
```solve
async function buka() {
  const { gambar } = await import("./grafik.js");
  gambar();
}
```
~ await import("./grafik.js") :: Memakai impor dinamis
!~ import { gambar } from :: Impor di atas sudah dihapus
* `import()` menghasilkan promise berisi semua ekspornya.

## jl-proxy | Proxy dan Reflect | Menyela operasi pada objek. | 14 | proxy
**Proxy** membungkus objek dan menyela setiap operasi: membaca, menulis, menghapus, bahkan memanggil.
```run
const akun = { nama: "Sabrina", umur: 20 };
const dijaga = new Proxy(akun, {
  get(target, kunci, penerima) {
    if (!(kunci in target)) throw new Error(`Tidak ada properti "${String(kunci)}"`);
    return Reflect.get(target, kunci, penerima);
  },
  set(target, kunci, nilai, penerima) {
    if (kunci === "umur" && !Number.isInteger(nilai)) throw new TypeError("Umur harus bilangan bulat");
    return Reflect.set(target, kunci, nilai, penerima);
  },
});
dijaga.umur = 21;
console.log(dijaga.nama, akun.umur);
try { dijaga.umur = "dua"; } catch (e) { console.log(e.message); }
try { dijaga.nma; } catch (e) { console.log(e.message); }
```
: target :: Objek aslinya.
: get, set, has, deleteProperty :: Disebut **trap**. Setiap operasi punya trap sendiri.
: Reflect :: Menjalankan perilaku aslinya. Punya method dengan nama yang sama seperti setiap trap.
: penerima :: Objek yang benar-benar diakses. Teruskan, supaya getter melihat `this` yang benar.
### Dasar sistem reaktif
Pustaka seperti Vue memakai cara ini. Saat data dibaca, catat siapa yang membacanya. Saat ditulis, jalankan ulang pembacanya.
```run
let aktif = null;
function reaktif(objek) {
  const pembaca = new Map();
  return new Proxy(objek, {
    get(t, k, r) {
      if (aktif) {
        if (!pembaca.has(k)) pembaca.set(k, new Set());
        pembaca.get(k).add(aktif);
      }
      return Reflect.get(t, k, r);
    },
    set(t, k, v, r) {
      const berhasil = Reflect.set(t, k, v, r);
      pembaca.get(k)?.forEach((f) => f());
      return berhasil;
    },
  });
}
function efek(f) {
  aktif = f;
  f();
  aktif = null;
}

const data = reaktif({ n: 1, lain: 0 });
efek(() => console.log("n sekarang", data.n));
data.n = 2;
data.lain = 9; // tidak ada yang membacanya
data.n++;
```
Perubahan `lain` tidak mencetak apa pun, karena efeknya tidak pernah membaca `lain`.
### Batasnya
- `proxy === target` bernilai `false`.
- Hanya satu tingkat. Objek di dalamnya perlu dibungkus juga.
- `Map`, `Date`, dan isian `#rahasia` bermasalah, karena method-nya dijalankan pada proxy.
- Lebih lambat daripada objek biasa.
! TypeError: 'set' on proxy: trap returned falsish | Trap `set` tidak mengembalikan `true`. | Lupa `return`. | Kembalikan hasil `Reflect.set(…)`.
?? jl-proxy-bawaan | tulis | Nilai bawaan | 40
Tulis `denganBawaan(objek, bawaan)` yang mengembalikan proxy. Properti yang tidak ada menghasilkan `bawaan`.
```solve
function denganBawaan(objek, bawaan) {
  return new Proxy(objek, {
    get: (t, k, r) => (k in t ? Reflect.get(t, k, r) : bawaan),
  });
}
```
= denganBawaan({ kopi: 3 }, 0).kopi ==> 3
= denganBawaan({ kopi: 3 }, 0).teh ==> 0
= denganBawaan({ kopi: undefined }, 0).kopi === undefined ==> true :: Yang ada tetap dihormati
* Periksa dengan `k in t`.
?? jl-proxy-catat | tulis | Catat perubahan | 50
Tulis `diawasi(objek, lapor)` yang memanggil `lapor(kunci, lama, baru)` setiap kali nilai sebuah properti **benar-benar berubah**.
```solve
function diawasi(objek, lapor) {
  return new Proxy(objek, {
    set(t, k, v, r) {
      const lama = t[k];
      const berhasil = Reflect.set(t, k, v, r);
      if (!Object.is(lama, v)) lapor(k, lama, v);
      return berhasil;
    },
  });
}
```
= (() => { const c = []; const o = diawasi({ n: 1 }, (...a) => c.push(a)); o.n = 2; o.n = 2; o.n = 5; return c; })() ==> [["n",1,2],["n",2,5]]
* Simpan nilai lama sebelum menulis.

# Data tingkat lanjut
## jl-regex | Pola teks dengan regex | Mencari, memeriksa, dan mengganti teks. | 14 | regex,regexInfo
**Regular expression** adalah pola untuk mencocokkan teks.
```run
const pola = /^\d{4}-\d{2}-\d{2}$/;
console.log(pola.test("2026-12-23"), pola.test("23/12/2026"));
console.log("Meja 4, meja 12".match(/\d+/g));
console.log("a  b   c".split(/\s+/));
console.log("0812-3456-7890".replace(/\D/g, ""));
```
### Kamus kecil
: \d \w \s :: Angka, huruf Latin/angka/garis bawah, dan spasi. Huruf besar berarti kebalikannya.
: . :: Karakter apa pun kecuali baris baru.
: [aiueo] [^0-9] :: Salah satu dari ini, dan apa pun selain ini.
: + * ? {2,4} :: Satu atau lebih, nol atau lebih, boleh tidak ada, dua sampai empat.
: ^ $ \b :: Awal, akhir, dan batas kata.
: (…) (?:…) :: Kelompok yang disimpan, dan yang tidak disimpan.
: a|b :: a atau b.
### Bendera
: g :: Semua kecocokan.
: i :: Huruf besar dan kecil dianggap sama.
: m :: `^` dan `$` berlaku per baris.
: u, v :: Mengenal karakter Unicode seperti emoji.
### Kelompok bernama
```run
const pola = /(?<nama>\w+) x(?<n>\d+)/g;
for (const m of "Kopi x2, Teh x1".matchAll(pola)) {
  console.log(m.groups.nama, Number(m.groups.n));
}
console.log("2026-12-23".replace(/(\d+)-(\d+)-(\d+)/, "$3/$2/$1"));
console.log("harga 5000 dan 700".replace(/\d+/g, (x) => x * 2));
```
### Rakus dan malas
```run
const html = "<b>satu</b> dan <b>dua</b>";
console.log(html.match(/<b>.*<\/b>/)[0]);
console.log(html.match(/<b>.*?<\/b>/)[0]);
```
`*` mengambil sebanyak mungkin. Tambahkan `?` supaya mengambil sesedikit mungkin.
### Melihat tanpa mengambil
```run
console.log("18000000".replace(/\B(?=(\d{3})+$)/g, "."));
console.log("Rp500 $20".match(/(?<=\$)\d+/)[0]);
```
: (?=…) (?!…) :: Setelah posisi ini harus ada, atau tidak boleh ada.
: (?<=…) (?<!…) :: Sebelum posisi ini harus ada, atau tidak boleh ada.
> Jangan membaca HTML dengan regex, dan jangan memeriksa email dengan pola yang rumit. Untuk email, cukup periksa bentuk dasarnya, lalu kirim email konfirmasi.
### Dua bahaya
```run
const pola = /a/g;
console.log(pola.test("a"), pola.test("a"));
```
Regex dengan `g` **mengingat posisi terakhir** di `lastIndex`. Jangan memakai `g` untuk `test`.
Pola bertumpuk seperti `/^(a+)+$/` bisa memakan waktu sangat lama untuk teks tertentu. Serangan yang memanfaatkannya disebut **ReDoS**. Hindari pengulangan di dalam pengulangan.
! SyntaxError: Invalid regular expression | Polanya tidak sah. | Kurung tidak ditutup, atau tanda khusus belum diberi `\`. | Tulis `\(`, `\.`, `\?` untuk tanda aslinya.
?? jl-regex-hp | tulis | Nomor ponsel | 35
Tulis `nomorSah(teks)`: diawali `08`, lalu 8 sampai 11 angka lagi, dan tidak ada karakter lain.
```solve
function nomorSah(teks) {
  return /^08\d{8,11}$/.test(teks);
}
```
= nomorSah("081234567890") ==> true
= nomorSah("0812") ==> false
= nomorSah("081234567890a") ==> false
= nomorSah("x081234567890") ==> false
* Pakai `^` dan `$` supaya seluruh teks diperiksa.
?? jl-regex-slug | tulis | Judul menjadi alamat | 40
Tulis `slug(judul)`: huruf kecil, semua selain huruf a–z dan angka menjadi satu `-`, tanpa `-` di awal atau akhir.
```solve
function slug(judul) {
  return judul.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
```
= slug("Kopi Susu, Enak!") ==> "kopi-susu-enak"
= slug("  Top 10  ") ==> "top-10"
* Ganti rangkaiannya sekaligus dengan `+`.
* Buang garis di ujung dengan `^-|-$`.

## jl-bigint | Batas angka dan BigInt | Presisi, bit, dan bilangan sangat besar. | 9 | bigint,numbers
Semua `number` disimpan dalam 64 bit pecahan biner. Bilangan bulat hanya aman sampai 9.007.199.254.740.991.
```run
console.log(Number.MAX_SAFE_INTEGER);
console.log(9007199254740992 === 9007199254740993);
console.log(9007199254740993n + 1n);
console.log(2n ** 100n);
```
Dua angka berbeda dianggap sama, karena keduanya disimpan sebagai angka yang sama.
### Aturan BigInt
```run
console.log(7n / 2n, 10n > 5, 2n == 2, 2n === 2);
try { console.log(1n + 1); } catch (e) { console.log(e.name); }
try { JSON.stringify({ id: 1n }); } catch (e) { console.log(e.name); }
console.log(BigInt("12345678901234567890"), Number(5n) + 1);
```
- Pembagian membuang pecahan.
- Tidak bisa dicampur dengan `number` dalam hitungan. Ubah dulu.
- Tidak bisa langsung menjadi JSON. Kirim sebagai teks.
> ID dari server sering melebihi batas aman. Minta server mengirimnya sebagai **teks**. Mengubahnya setelah `JSON.parse` sudah terlambat, karena digitnya sudah hilang.
### Uang
```run
console.log(0.1 + 0.2, 1.005 * 100);
const sen = [1999, 501];
console.log((sen[0] + sen[1]) / 100);
```
Hitung uang dalam satuan terkecil sebagai bilangan bulat. Bagi hanya saat ditampilkan.
### Operasi bit
```run
const BACA = 1, TULIS = 2, HAPUS = 4;
let izin = BACA | TULIS;
console.log(izin, (izin & TULIS) !== 0, (izin & HAPUS) !== 0);
izin &= ~TULIS;
console.log(izin.toString(2).padStart(3, "0"));
```
Setiap bit menjadi satu sakelar. Operasi bit mengubah angka menjadi 32 bit, jadi jangan dipakai untuk membulatkan angka besar.
! TypeError: Cannot mix BigInt and other types | Dua jenis angka dicampur. | `1n + 1`. | Pakai `1n + 1n`, atau `BigInt(x)`.
?? jl-bigint-faktorial | tulis | Faktorial besar | 35
Tulis `faktorial(n)` yang menerima `number` dan mengembalikan `BigInt` yang tepat.
```solve
function faktorial(n) {
  let hasil = 1n;
  for (let i = 2n; i <= BigInt(n); i++) hasil *= i;
  return hasil;
}
```
= String(faktorial(25)) ==> "15511210043330985984000000"
= typeof faktorial(0) ==> "bigint"
= String(faktorial(0)) ==> "1"
* Mulai dari `1n`, dan pakai penghitung BigInt.

## jl-biner | Data biner | ArrayBuffer, typed array, dan Blob. | 11 | typed
Gambar, suara, dan file adalah deretan **byte**, yaitu angka 0 sampai 255.
```run
const memori = new ArrayBuffer(4);
const byte = new Uint8Array(memori);
byte[0] = 255;
byte[1] = 256;
console.log(byte, byte.length);

const angka16 = new Uint16Array(memori);
console.log(angka16.length, angka16[0]);
```
: ArrayBuffer :: Sepotong memori mentah. Tidak bisa dibaca langsung.
: Uint8Array :: Kacamata untuk melihatnya sebagai angka 8 bit.
: Uint16Array, Float32Array :: Kacamata lain untuk memori **yang sama**.
`256` tidak muat dalam satu byte, sehingga berputar kembali ke 0. Panjang typed array tetap, jadi tidak ada `push`.
### Teks menjadi byte
```run
const byte = new TextEncoder().encode("Hé☕");
console.log(byte.length, "Hé☕".length);
console.log(new TextDecoder().decode(byte));
```
Dalam UTF-8, `H` memakai 1 byte, `é` 2 byte, dan `☕` 3 byte.
### Urutan byte
```run
const lihat = new DataView(new ArrayBuffer(4));
lihat.setUint16(0, 258);
console.log(lihat.getUint8(0), lihat.getUint8(1));
console.log(lihat.getUint16(0), lihat.getUint16(0, true));
```
`DataView` membaca format file dengan urutan byte yang jelas. `true` berarti byte kecil dulu (*little-endian*).
### Membuat dan mengunduh file
```js
const file = new Blob([JSON.stringify(data)], { type: "application/json" });
const url = URL.createObjectURL(file);
const a = Object.assign(document.createElement("a"), { href: url, download: "data.json" });
a.click();
URL.revokeObjectURL(url);
```
`revokeObjectURL` melepas memorinya. Untuk file pilihan pengguna, pakai `await file.text()` atau `await file.arrayBuffer()`.
! RangeError: offset is out of bounds | Isinya tidak muat. | Menulis melewati panjang memori. | Buat `ArrayBuffer` yang lebih besar.
?? jl-biner-hex | tulis | Byte ke heksadesimal | 40
Tulis `keHex(byte)` yang mengubah `Uint8Array` menjadi teks heksadesimal, dua digit untuk setiap byte.
```solve
function keHex(byte) {
  return Array.from(byte, (x) => x.toString(16).padStart(2, "0")).join("");
}
```
= keHex(new Uint8Array([255, 0, 10])) ==> "ff000a"
= keHex(new Uint8Array()) ==> ""
* `toString(16)` menghasilkan heksadesimal.
* `Uint8Array.map` selalu menghasilkan angka, jadi pakai `Array.from`.

## jl-intl | Intl | Angka, tanggal, dan bahasa sesuai negara. | 10 | intl
Jangan menyusun format uang dan tanggal sendiri. `Intl` sudah mengenal aturan ratusan bahasa.
```run
const rapikan = (x) => x.replace(/\s/g, " ");
const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
console.log(rapikan(rupiah.format(18000)));
console.log(new Intl.NumberFormat("id-ID", { notation: "compact" }).format(1250000).replace(/\s/g, " "));
console.log(new Intl.NumberFormat("id-ID", { style: "percent" }).format(0.25));
```
Hasil asli memakai spasi khusus yang tidak bisa terpotong baris. Karena itu, membandingkannya dengan spasi biasa menghasilkan `false`.
### Tanggal
```run
const waktu = new Date("2026-12-23T02:00:00Z");
const format = new Intl.DateTimeFormat("id-ID", { dateStyle: "full", timeZone: "Asia/Jakarta" });
console.log(format.format(waktu));
for (const timeZone of ["Asia/Jakarta", "Asia/Tokyo", "Europe/London"]) {
  console.log(timeZone, new Intl.DateTimeFormat("en-GB", { timeStyle: "short", timeZone }).format(waktu));
}
```
### Waktu relatif dan daftar
```run
const relatif = new Intl.RelativeTimeFormat("id-ID", { numeric: "auto" });
console.log(relatif.format(-1, "day"), "|", relatif.format(3, "week"));
console.log(new Intl.ListFormat("id-ID").format(["Kopi", "Teh", "Roti"]));
```
### Mengurutkan dan memotong teks
```run
console.log(["file10", "file2", "File1"].sort(new Intl.Collator("id", { numeric: true }).compare));
const potong = new Intl.Segmenter("id", { granularity: "grapheme" });
console.log("👨‍👩‍👧".length, [...potong.segment("👨‍👩‍👧")].length);
```
`Collator` mengurutkan `file2` sebelum `file10`. `Segmenter` menghitung karakter seperti yang dilihat manusia.
> Membuat formatter itu mahal. Buat sekali di luar perulangan, lalu pakai berulang.
! RangeError: Invalid time zone specified | Nama zona waktunya salah. | Menulis `WIB`. | Pakai nama IANA, misalnya `Asia/Jakarta`.
?? jl-intl-lalu | tulis | Berapa lama yang lalu | 50
Tulis `yangLalu(detik)`: di bawah 60 memakai detik, di bawah 3600 menit, selain itu jam. Bulatkan ke bawah, dan pakai `Intl.RelativeTimeFormat("id-ID")`.
```solve
function yangLalu(detik) {
  const f = new Intl.RelativeTimeFormat("id-ID");
  if (detik < 60) return f.format(-Math.floor(detik), "second");
  if (detik < 3600) return f.format(-Math.floor(detik / 60), "minute");
  return f.format(-Math.floor(detik / 3600), "hour");
}
```
= yangLalu(30) ==> "30 detik yang lalu"
= yangLalu(150) ==> "2 menit yang lalu"
= yangLalu(7300) ==> "2 jam yang lalu"
~ Intl.RelativeTimeFormat :: Memakai Intl
* Angka negatif berarti masa lalu.

## jl-temporal | Temporal | Tanggal dan waktu yang akhirnya benar. | 12 | temporal,baseline
`Date` punya banyak masalah: bulan dimulai dari 0, isinya bisa berubah, dan hanya mengenal UTC serta zona waktu perangkat. **Temporal** dibuat untuk menggantikannya.
> Temporal tersedia di semua browser utama sejak Desember 2026 dan resmi masuk ES2027. Perangkat yang belum diperbarui mungkin belum punya. Periksa dulu dengan `typeof Temporal !== "undefined"`, atau pasang polyfill. Karena itu, contoh di sini hanya untuk dibaca.
### Pilih jenis menurut kebutuhan
: Temporal.PlainDate :: Tanggal saja. Ulang tahun, tenggat.
: Temporal.PlainTime :: Jam saja. Alarm setiap pagi.
: Temporal.PlainDateTime :: Tanggal dan jam, tanpa zona waktu.
: Temporal.ZonedDateTime :: Tanggal, jam, dan zona waktu. Jadwal rapat.
: Temporal.Instant :: Satu titik waktu di seluruh dunia. Catatan server.
: Temporal.Duration :: Lama waktu.
### Berhitung
```js
const gajian = Temporal.PlainDate.from("2026-01-31");
gajian.add({ months: 1 }).toString();   // "2026-02-28"
gajian.toString();                      // "2026-01-31", tidak berubah
gajian.month;                           // 1, bukan 0

const hariIni = Temporal.PlainDate.from("2026-12-23");
hariIni.until("2027-01-01").days;       // 9
hariIni.dayOfWeek;                      // 3, Rabu (Senin = 1)
```
Setiap operasi menghasilkan objek baru. 31 Januari ditambah satu bulan menjadi 28 Februari, sedangkan `Date` akan meloncat ke Maret.
### Zona waktu
```js
const rapat = Temporal.ZonedDateTime.from("2026-12-23T09:00[Asia/Jakarta]");
rapat.withTimeZone("Europe/London").toString();
// "2026-12-23T02:00:00+00:00[Europe/London]"
```
### Membandingkan
```js
const a = Temporal.PlainDate.from("2026-12-23");
const b = Temporal.PlainDate.from("2027-01-01");
Temporal.PlainDate.compare(a, b); // -1, cocok untuk sort
a.equals(b);                      // false
a < b;                            // TypeError
```
Temporal sengaja menolak `<` supaya kamu tidak salah membandingkan jenis yang berbeda.
### Pindah dari Date
```js
const t = new Date().toTemporalInstant();
t.toZonedDateTimeISO("Asia/Jakarta");
```
! ReferenceError: Temporal is not defined | Browsernya belum punya Temporal. | Versi lama. | Pasang polyfill, atau tetap pakai `Date`.
! TypeError: Do not use Temporal.PlainDate.prototype.valueOf | Dibandingkan dengan `<` atau `>`. | Kebiasaan dari `Date`. | Pakai `compare` atau `equals`.
?? jl-temporal-bulan | tulis | Tambah bulan dengan Date | 60
Tirulah cara Temporal memakai `Date`. Tulis `tambahBulan(iso, n)` yang menerima `"2026-01-31"` dan mengembalikan tanggal dengan bentuk yang sama. Kalau tanggalnya tidak ada di bulan tujuan, pakai hari terakhirnya.
```solve
function tambahBulan(iso, n) {
  const [y, m, d] = iso.split("-").map(Number);
  const terakhir = new Date(Date.UTC(y, m + n, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + n, Math.min(d, terakhir))).toISOString().slice(0, 10);
}
```
= tambahBulan("2026-01-31", 1) ==> "2026-02-28"
= tambahBulan("2028-01-31", 1) ==> "2028-02-29" :: Tahun kabisat
= tambahBulan("2026-12-15", 1) ==> "2027-01-15"
* Hari ke-0 suatu bulan adalah hari terakhir bulan sebelumnya.
* Pakai `Date.UTC` supaya zona waktu tidak ikut campur.

## jl-baru | Fitur JavaScript terbaru | ES2024 sampai ES2027, dan cara memakainya dengan aman. | 12 | finished,baseline
JavaScript diperbarui setiap tahun oleh kelompok bernama **TC39**. Fitur yang selesai masuk ke edisi berikutnya.
: ES2024 :: `Object.groupBy`, `Map.groupBy`, `Promise.withResolvers`, bendera regex `v`.
: ES2025 :: Method iterator, operasi `Set`, `Promise.try`, `RegExp.escape`, impor JSON.
: ES2026 :: `Map.getOrInsert`, `Iterator.concat`, `Array.fromAsync`, `Error.isError`, `Math.sumPrecise`, base64 untuk `Uint8Array`.
: ES2027 :: Temporal, `using`, dan `await using`.
### Mengelompokkan
```run
const menu = [{ n: "Kopi", j: "minum" }, { n: "Roti", j: "makan" }, { n: "Teh", j: "minum" }];
const grup = Object.groupBy(menu, (x) => x.j);
console.log(Object.keys(grup), grup.minum.length);
```
### ES2026 yang paling berguna
```js
const grup = new Map();
grup.getOrInsert("minum", []).push("Kopi"); // tidak perlu has() lalu set()

Math.sumPrecise([1e20, 0.1, -1e20]);        // 0.1, dengan reduce hasilnya 0
Error.isError(new Error());                 // true, juga untuk kesalahan dari iframe
new Uint8Array([72, 105]).toBase64();       // "SGk="
```
`Math.sumPrecise([0.1, 0.2])` tetap menghasilkan `0.30000000000000004`. Ia menghilangkan kesalahan yang menumpuk saat menjumlahkan, bukan batas penyimpanan angkanya.
### using: membersihkan otomatis
```js
{
  using file = bukaFile("data.txt");
  file.baca();
} // file[Symbol.dispose]() dipanggil di sini, walaupun terjadi kesalahan
```
Dukungan browsernya belum merata. Untuk sekarang, pakai `try…finally`.
### Apakah aman dipakai?
1. Cari fiturnya di MDN, lalu lihat tanda **Baseline**.
2. *Newly available*: ada di semua browser utama versi terbaru.
3. *Widely available*: sudah tersedia selama 30 bulan. Aman untuk hampir semua orang.
4. Untuk yang lebih baru, periksa dulu keberadaannya.
```run
const jumlah = (daftar) =>
  typeof Math.sumPrecise === "function" ? Math.sumPrecise(daftar) : daftar.reduce((a, b) => a + b, 0);
console.log(jumlah([1, 2, 3]));
```
: Transpiler :: Mengubah **penulisan** baru menjadi penulisan lama. Contohnya Babel.
: Polyfill :: Menambahkan **fungsi** yang belum ada, ditulis dengan JavaScript biasa.
! TypeError: Object.groupBy is not a function | Browsernya belum punya fitur itu. | Versi lama. | Periksa dulu, atau pasang polyfill.
?? jl-baru-isi | tulis | getOrInsert sendiri | 35
Tulis `ambilAtauIsi(map, kunci, bawaan)`: kembalikan nilai yang ada, atau pasang `bawaan` lalu kembalikan. Nilai `undefined` yang sudah tersimpan harus dihormati.
```solve
function ambilAtauIsi(map, kunci, bawaan) {
  if (!map.has(kunci)) map.set(kunci, bawaan);
  return map.get(kunci);
}
```
= (() => { const m = new Map(); ambilAtauIsi(m, "a", []).push(1); ambilAtauIsi(m, "a", []).push(2); return m.get("a"); })() ==> [1,2]
= ambilAtauIsi(new Map([["a", undefined]]), "a", 5) === undefined ==> true
* Periksa dengan `has`, bukan `get`.
