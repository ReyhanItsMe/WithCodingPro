# Tipe data
## js-tipe | Jenis-jenis nilai | Tujuh tipe dasar, objek, dan typeof. | 9 | types,data
Setiap nilai punya **tipe**. Tipe menentukan apa yang bisa kamu lakukan dengannya.
```run
console.log(typeof "Kopi");
console.log(typeof 18000);
console.log(typeof true);
console.log(typeof undefined);
console.log(typeof 10n);
console.log(typeof Symbol("id"));
console.log(typeof null);
console.log(typeof { nama: "Kopi" });
```
: string :: Teks.
: number :: Angka, bulat maupun desimal.
: boolean :: Hanya `true` atau `false`.
: undefined :: Belum diisi. JavaScript yang memberikannya.
: null :: Sengaja dikosongkan. Kamu yang mengisinya.
: bigint :: Bilangan bulat yang sangat besar, ditulis dengan akhiran `n`.
: symbol :: Tanda pengenal yang selalu unik. Jarang dipakai pemula.
: object :: Kumpulan data: objek, array, tanggal, dan lainnya.
Tujuh yang pertama disebut **tipe primitif**. Selain itu adalah objek.
> `typeof null` menghasilkan `"object"`. Ini kekeliruan sejak versi pertama JavaScript yang tidak bisa diperbaiki tanpa merusak situs lama.
### Tipe milik nilai, bukan variabel
```run
let isi = 5;
console.log(typeof isi);
isi = "lima";
console.log(typeof isi);
```
JavaScript mengizinkannya, tetapi hindari. Satu nama sebaiknya selalu berisi satu jenis nilai.
### undefined atau null
Pakai `null` untuk mengatakan “memang tidak ada”. Biarkan `undefined` sebagai tanda “belum diisi”.
### Memeriksa tipe
: typeof x === "string" :: Untuk tipe primitif selain `null`.
: x === null :: Untuk `null`.
: Array.isArray(x) :: Untuk array, karena `typeof []` juga `"object"`.
! TypeError: harga.toUpperCase is not a function | Nilai itu tidak punya kemampuan tersebut. | `harga` berisi angka, sedangkan `toUpperCase` milik teks. | Periksa tipenya dengan `typeof`.
?? js-tipe-cek | tulis | Kenali teks | 25
Tulis fungsi `apakahTeks(x)` yang mengembalikan `true` hanya kalau `x` berupa string.
```start
function apakahTeks(x) {
  // Lengkapi di sini
}
```
```solve
function apakahTeks(x) {
  return typeof x === "string";
}
```
= apakahTeks("kopi") ==> true
= apakahTeks(5) ==> false
= apakahTeks(null) ==> false
* Pakai `typeof`.
* Hasil `typeof` adalah teks, jadi bandingkan dengan `"string"`.
?? js-tipe-array | ganti | Array juga objek | 20
`typeof` tidak bisa membedakan array dan objek. Ganti pemeriksaannya.
```start
function apakahDaftar(x) {
  return typeof x === "array";
}
```
```solve
function apakahDaftar(x) {
  return Array.isArray(x);
}
```
= apakahDaftar([1, 2]) ==> true
= apakahDaftar({}) ==> false
* Ada fungsi khusus milik `Array`.

## js-angka | Angka | Hitungan, pembulatan, dan jebakan desimal. | 11 | number,numbers
JavaScript memakai satu tipe untuk bilangan bulat dan desimal. Koma desimal ditulis dengan titik.
```run
const harga = 18000;
const pajak = 0.11;
const besar = 1_500_000; // garis bawah hanya untuk mempermudah membaca

console.log(harga * pajak);
console.log(besar);
console.log(7 / 2);
```
### Membulatkan
```run
console.log(Math.round(2.5));  // terdekat
console.log(Math.floor(2.9));  // ke bawah
console.log(Math.ceil(2.1));   // ke atas
console.log(Math.trunc(-2.9)); // buang desimalnya
console.log((3.14159).toFixed(2)); // hasilnya teks
```
### Fungsi Math lain
```run
console.log(Math.max(4, 9, 2), Math.min(4, 9, 2));
console.log(Math.abs(-5), Math.sqrt(16), 2 ** 10);

const dadu = Math.floor(Math.random() * 6) + 1;
console.log(dadu >= 1 && dadu <= 6);
```
: Math.random() :: Angka acak dari 0 sampai sebelum 1.
: * 6 :: Menjadi 0 sampai sebelum 6.
: Math.floor( ) + 1 :: Menjadi bilangan bulat 1 sampai 6.
### Jebakan desimal
```run
console.log(0.1 + 0.2);
console.log(0.1 + 0.2 === 0.3);
console.log(Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON);
```
Komputer menyimpan angka dalam biner. Beberapa desimal, seperti 0,1, tidak bisa ditulis tepat, mirip dengan 1/3 dalam angka biasa. Untuk uang, hitung dalam satuan terkecil, misalnya rupiah utuh.
### Angka yang bukan angka
```run
console.log(Number("dua"));
console.log(1 / 0);
console.log(NaN === NaN);
console.log(Number.isNaN(Number("dua")));
```
: NaN :: “Not a Number”. Hasil hitungan yang tidak masuk akal. Satu-satunya nilai yang tidak sama dengan dirinya sendiri.
: Infinity :: Tak hingga, misalnya dari pembagian dengan nol.
: Number.isNaN(x) :: Cara yang benar untuk memeriksa NaN.
### Menampilkan uang
```run
const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
console.log(rupiah.format(1250000).replace(/\s/g, " "));
```
> Bilangan bulat hanya tepat sampai `Number.MAX_SAFE_INTEGER`, sekitar 9 kuadriliun. Di atas itu, pakai BigInt.
! Hasil hitungan menjadi NaN | Ada bagian yang bukan angka. | Menghitung `undefined` atau teks yang bukan angka. | Tampilkan setiap bagian dengan `console.log` untuk mencari sumbernya.
! Hasilnya 0.30000000000000004 | Pembulatan biner, bukan kesalahan programmu. | Menghitung dengan desimal. | Bulatkan saat ditampilkan, atau hitung dengan bilangan bulat.
?? js-angka-bulat | tulis | Bagi rata tagihan | 30
Tulis fungsi `patungan(total, orang)` yang membagi tagihan lalu membulatkannya **ke atas**.
```solve
function patungan(total, orang) {
  return Math.ceil(total / orang);
}
```
= patungan(100000, 3) ==> 33334
= patungan(90000, 3) ==> 30000
* Bagi dulu dengan `/`.
* Pembulatan ke atas adalah `Math.ceil`.
?? js-angka-nan | ganti | Pemeriksaan yang selalu gagal | 20
`NaN === NaN` selalu `false`. Perbaiki cara memeriksanya.
```start
function gagalDihitung(x) {
  return x === NaN;
}
```
```solve
function gagalDihitung(x) {
  return Number.isNaN(x);
}
```
= gagalDihitung(NaN) ==> true
= gagalDihitung(5) ==> false
* Pakai fungsi milik `Number`.

## js-teks | Teks dan template literal | Tiga jenis kutip dan cara menyisipkan nilai. | 8 | string,numbers
Teks boleh diapit kutip tunggal, kutip ganda, atau **backtick**.
```run
const nama = "Sabrina";
const umur = 20;

console.log("Halo, " + nama + ". Umurmu " + umur + ".");
console.log(`Halo, ${nama}. Umurmu ${umur}.`);
console.log(`Tahun depan ${umur + 1}.`);
```
: "…" dan '…' :: Sama saja. Pilih satu gaya untuk satu proyek.
: `…` :: Template literal. Bisa menyisipkan nilai dan pindah baris.
: ${ } :: Isinya kode JavaScript. Hasilnya dimasukkan ke dalam teks.
### Beberapa baris
```run
const struk = `Kedai Sabrina
Kopi   18000
Teh    10000`;
console.log(struk);
```
### Tanda khusus
```run
console.log("Baris satu\nBaris dua");
console.log("Ia berkata \"halo\"");
console.log('Hari ini Jum\'at');
```
: \n :: Pindah baris.
: \" :: Tanda kutip di dalam teks.
: \\ :: Garis miring terbalik.
### Panjang dan huruf tertentu
```run
const kata = "Kopi";
console.log(kata.length);
console.log(kata[0], kata.at(-1));
```
Huruf pertama bernomor 0. `at(-1)` mengambil huruf terakhir.
### Teks tidak bisa diubah
Setiap perubahan menghasilkan teks **baru**. `kata[0] = "T"` tidak berhasil, dan pada mode ketat menghasilkan kesalahan.
! Tulisan ${nama} muncul apa adanya | Penyisipan tidak dikerjakan. | Memakai kutip biasa, bukan backtick. | Ganti kutipnya menjadi backtick, biasanya di kiri angka 1.
?? js-teks-sisip | ganti | Kutip yang salah | 20
Nilainya tidak tersisip. Ganti jenis kutipnya.
```start
const menu = "Es kopi";
console.log("Pesanan: ${menu}");
```
```solve
const menu = "Es kopi";
console.log(`Pesanan: ${menu}`);
```
$ Pesanan: Es kopi
* Pakai backtick di kedua ujungnya.
?? js-teks-sapa | tulis | Kalimat sapaan | 25
Tulis fungsi `sapa(nama, meja)` yang mengembalikan `Halo Sabrina, silakan ke meja 4.`
```solve
function sapa(nama, meja) {
  return `Halo ${nama}, silakan ke meja ${meja}.`;
}
```
= sapa("Sabrina", 4) ==> "Halo Sabrina, silakan ke meja 4."
= sapa("Raihan", 7) ==> "Halo Raihan, silakan ke meja 7."
* Pakai backtick dan `${ }`.
* Titik di akhir kalimat ikut dihitung.

## js-metode-teks | Mengolah teks | Mencari, memotong, mengganti, dan memecah. | 10 | string,numbers
Teks punya banyak kemampuan bawaan yang disebut **method**. Panggil dengan titik.
```run
const judul = "  Es Kopi Susu  ";
const rapi = judul.trim();

console.log(rapi.toUpperCase());
console.log(rapi.toLowerCase());
console.log(rapi.includes("Kopi"));
console.log(rapi.startsWith("Es"), rapi.endsWith("Teh"));
console.log(rapi.indexOf("Kopi"));
```
: trim() :: Membuang spasi di kedua ujung. Penting untuk isian formulir.
: includes(x) :: Apakah teks ini berisi `x`? Huruf besar-kecil dibedakan.
: indexOf(x) :: Letak pertama `x`, atau `-1` kalau tidak ada.
### Memotong
```run
const kode = "BDG-2026-0042";
console.log(kode.slice(0, 3));
console.log(kode.slice(4, 8));
console.log(kode.slice(-4));
```
`slice(awal, akhir)` tidak menyertakan huruf di posisi `akhir`. Angka negatif dihitung dari belakang.
### Mengganti
```run
const teks = "teh, teh, dan teh";
console.log(teks.replace("teh", "kopi"));
console.log(teks.replaceAll("teh", "kopi"));
```
### Memecah dan menyambung
```run
const daftar = "kopi,teh,roti".split(",");
console.log(daftar);
console.log(daftar.join(" + "));
console.log("7".padStart(3, "0"));
console.log("=".repeat(10));
```
### Digabung berurutan
```run
const slug = "  Es Kopi Susu  ".trim().toLowerCase().replaceAll(" ", "-");
console.log(slug);
```
Setiap method mengembalikan teks baru, jadi bisa langsung disambung. Bacalah dari kiri ke kanan.
### Membandingkan tanpa peduli huruf besar
```run
const cari = "KOPI";
console.log("Es Kopi".toLowerCase().includes(cari.toLowerCase()));
```
! Teks tidak berubah setelah replace() | Hasilnya tidak disimpan. | Method teks tidak mengubah teks asalnya. | Tulis `teks = teks.replace(…)` atau simpan ke nama baru.
?? js-metode-slug | tulis | Alamat dari judul | 30
Tulis fungsi `slug(judul)` yang membuang spasi di ujung, membuat huruf kecil, dan mengganti semua spasi dengan `-`.
```solve
function slug(judul) {
  return judul.trim().toLowerCase().replaceAll(" ", "-");
}
```
= slug(" Es Kopi Susu ") ==> "es-kopi-susu"
= slug("Teh Jahe") ==> "teh-jahe"
* Mulai dengan `trim()`.
* Sambung dengan `toLowerCase()` dan `replaceAll()`.
?? js-metode-simpan | perbaiki | Hasil yang terbuang | 20
Spasinya tidak hilang karena hasil `trim()` tidak disimpan.
```start
let email = " sabrina@contoh.id ";
email.trim();
console.log(email);
```
```solve
let email = " sabrina@contoh.id ";
email = email.trim();
console.log(email);
```
$ sabrina@contoh.id
* Isi ulang `email` dengan hasilnya.

## js-ubah-tipe | Mengubah tipe | Dari teks ke angka, dan sebaliknya. | 9 | convert,coercion
Isian formulir selalu berupa teks, walaupun isinya angka. Kamu perlu mengubahnya sebelum menghitung.
```run
const isian = "5";
console.log(isian + 1);
console.log(Number(isian) + 1);
```
Tanda `+` dengan teks berarti **menyambung**. Karena itu `"5" + 1` menjadi `"51"`.
### Ke angka
```run
console.log(Number("42"));
console.log(Number("12px"));
console.log(parseInt("12px", 10));
console.log(parseFloat("3.5 kg"));
console.log(Number(""));
```
: Number(x) :: Seluruh teks harus berupa angka. Kalau tidak, hasilnya `NaN`.
: parseInt(x, 10) :: Membaca bilangan bulat dari depan, lalu berhenti di tanda pertama yang bukan angka. `10` berarti bilangan desimal biasa.
: Number("") :: Hasilnya 0, bukan `NaN`. Periksa isian kosong secara terpisah.
### Ke teks
```run
console.log(String(42), typeof String(42));
console.log((255).toString(16));
```
### Ke boolean
```run
console.log(Boolean("ada"), Boolean(""));
console.log(Boolean(1), Boolean(0));
console.log(Boolean("0"), Boolean([]));
```
Hanya beberapa nilai yang dianggap salah atau **falsy**: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, dan `NaN`. Semua yang lain **truthy**, termasuk `"0"` dan array kosong.
### Perubahan diam-diam
```run
console.log("6" * "2");
console.log("6" + "2");
console.log("6" - 2);
console.log(true + 1);
```
Selain `+`, tanda hitung mengubah teks menjadi angka. Jangan mengandalkannya. Ubah sendiri dengan `Number()` supaya maksudmu jelas.
! Total menjadi 1800010000 | Angkanya disambung, bukan dijumlah. | Salah satunya masih berupa teks. | Bungkus dengan `Number()` sebelum menjumlah.
?? js-ubah-jumlah | perbaiki | Tersambung, bukan terjumlah | 20
`tambah("5", "7")` menghasilkan `"57"`. Perbaiki supaya menghasilkan `12`.
```start
function tambah(a, b) {
  return a + b;
}
```
```solve
function tambah(a, b) {
  return Number(a) + Number(b);
}
```
= tambah("5", "7") ==> 12
= tambah("10", "0.5") ==> 10.5
* Ubah **keduanya** menjadi angka.
?? js-ubah-aman | tulis | Isian yang aman | 35
Tulis fungsi `bacaAngka(teks)`. Kembalikan angkanya, atau `null` kalau teksnya kosong atau bukan angka.
```solve
function bacaAngka(teks) {
  if (teks.trim() === "") return null;
  const angka = Number(teks);
  return Number.isNaN(angka) ? null : angka;
}
```
= bacaAngka("42") ==> 42
= bacaAngka("abc") ==> null
= bacaAngka("  ") ==> null
= bacaAngka("0") ==> 0
* Tangani teks kosong lebih dulu.
* Periksa dengan `Number.isNaN`.

# Operator
## js-operator | Operator hitung | Menghitung, sisa bagi, dan urutan pengerjaan. | 8 | operators
```run
console.log(10 + 3, 10 - 3, 10 * 3);
console.log(10 / 4);
console.log(10 % 3);
console.log(2 ** 3);
```
: % :: Sisa pembagian. 10 dibagi 3 bersisa 1.
: ** :: Pangkat.
### Gunanya sisa bagi
```run
console.log(8 % 2 === 0);      // genap?
console.log(125 % 60);         // sisa detik dari 125 detik
console.log((5 + 1) % 6);      // kembali ke awal setelah posisi terakhir
```
### Urutan pengerjaan
```run
console.log(2 + 3 * 4);
console.log((2 + 3) * 4);
```
Pangkat dikerjakan lebih dulu, lalu kali, bagi, dan sisa, baru tambah dan kurang. Kalau ragu, pakai kurung.
### Singkatan pengisian
```run
let stok = 10;
stok -= 3;
stok *= 2;
console.log(stok);
stok++;
console.log(stok);
```
### ++ di depan atau di belakang
```run
let n = 5;
console.log(n++); // tampilkan dulu, baru tambah
console.log(++n); // tambah dulu, baru tampilkan
```
Supaya tidak membingungkan, tulis `n++` di barisnya sendiri.
! Hasil rata-rata terlalu besar | Pembagian dikerjakan sebelum penjumlahan. | `a + b / 2` hanya membagi `b`. | Tulis `(a + b) / 2`.
?? js-operator-rata | perbaiki | Rata-rata yang keliru | 20
Rata-rata 80 dan 90 seharusnya 85. Perbaiki urutannya.
```start
function rata(a, b) {
  return a + b / 2;
}
```
```solve
function rata(a, b) {
  return (a + b) / 2;
}
```
= rata(80, 90) ==> 85
= rata(10, 20) ==> 15
* Penjumlahan harus dikerjakan dulu.
?? js-operator-waktu | tulis | Menit dan detik | 30
Tulis fungsi `waktu(detik)` yang mengembalikan teks seperti `2:05`. Detiknya selalu dua angka.
```solve
function waktu(detik) {
  const menit = Math.floor(detik / 60);
  const sisa = String(detik % 60).padStart(2, "0");
  return `${menit}:${sisa}`;
}
```
= waktu(125) ==> "2:05"
= waktu(60) ==> "1:00"
= waktu(42) ==> "0:42"
* Menit: bagi 60, bulatkan ke bawah.
* Detik: `% 60`, lalu `padStart(2, "0")`.

## js-banding | Membandingkan | Sama, berbeda, lebih besar, dan lebih kecil. | 8 | equality,operators
Perbandingan selalu menghasilkan `true` atau `false`.
```run
console.log(5 > 3, 5 >= 5, 5 < 3);
console.log(5 === 5, 5 !== 3);
```
### Dua atau tiga tanda sama dengan
```run
console.log(5 === "5");
console.log(5 == "5");
console.log(0 == "", null == undefined);
```
`===` membandingkan nilai **dan** tipenya. `==` mengubah tipe dulu, dengan aturan yang sulit diingat. Pakai `===` dan `!==`.
> Satu pengecualian yang umum: `x == null` bernilai benar untuk `null` dan `undefined` sekaligus.
### Membandingkan teks
```run
console.log("apel" < "jeruk");
console.log("Zebra" < "apel");
console.log("10" < "9");
console.log("Zebra".localeCompare("apel", "id") > 0);
```
Teks dibandingkan huruf demi huruf menurut nomor kodenya. Huruf besar lebih kecil daripada huruf kecil. Untuk mengurutkan bahasa manusia, pakai `localeCompare`.
### Objek dibandingkan alamatnya
```run
console.log({ a: 1 } === { a: 1 });
const x = { a: 1 };
const y = x;
console.log(x === y);
```
Dua objek dengan isi yang sama tetap dianggap berbeda. Keduanya hanya sama kalau memang objek yang itu juga.
### Di antara dua angka
```banding
if (18 <= umur <= 60) { }
---
if (umur >= 18 && umur <= 60) { }
---
Yang pertama membandingkan `true` atau `false` dengan 60, jadi selalu benar.
```
! Perbandingan selalu false padahal terlihat sama | Tipenya berbeda. | Satu berupa teks dan satu angka, misalnya dari isian. | Samakan tipenya dengan `Number()` atau `String()`.
?? js-banding-ketat | ganti | Lebih teliti | 15
`"0"` dianggap sama dengan `0`. Ganti operatornya supaya tipe ikut dibandingkan.
```start
function nol(x) {
  return x == 0;
}
```
```solve
function nol(x) {
  return x === 0;
}
```
= nol(0) ==> true
= nol("0") ==> false
= nol("") ==> false
* Tambah satu tanda sama dengan.
?? js-banding-antara | tulis | Di dalam rentang | 25
Tulis fungsi `antara(x, min, maks)` yang bernilai `true` kalau `x` berada di antara `min` dan `maks`, termasuk keduanya.
```solve
function antara(x, min, maks) {
  return x >= min && x <= maks;
}
```
= antara(5, 1, 10) ==> true
= antara(10, 1, 10) ==> true
= antara(11, 1, 10) ==> false
* Dua perbandingan dihubungkan dengan `&&`.

## js-logika | Logika | dan, atau, bukan, serta nilai cadangan. | 9 | logic,nullish
```run
const umur = 20;
const punyaKartu = false;

console.log(umur >= 17 && punyaKartu);
console.log(umur >= 17 || punyaKartu);
console.log(!punyaKartu);
```
: && :: Dan. Benar kalau **keduanya** benar.
: || :: Atau. Benar kalau **salah satu** benar.
: ! :: Bukan. Membalik nilainya.
### Berhenti lebih awal
`&&` berhenti di nilai falsy pertama, dan `||` berhenti di nilai truthy pertama. Yang dikembalikan adalah **nilainya**, bukan selalu `true` atau `false`.
```run
console.log("Sabrina" && "Raihan");
console.log("" && "Raihan");
console.log("" || "Tamu");
console.log("Sabrina" || "Tamu");
```
### Nilai cadangan
```run
const jumlah = 0;
console.log(jumlah || 10);
console.log(jumlah ?? 10);
```
: a || b :: Memakai `b` kalau `a` falsy, termasuk `0` dan `""`.
: a ?? b :: Memakai `b` hanya kalau `a` adalah `null` atau `undefined`.
Kalau `0` atau teks kosong adalah jawaban yang sah, pakai `??`.
### Mengisi kalau belum ada
```run
let warna = null;
warna ??= "teal";
warna ??= "merah";
console.log(warna);
```
### Kurung untuk gabungan
```run
const anggota = true;
const total = 40000;
const promo = false;
console.log((anggota && total > 30000) || promo);
```
`&&` dikerjakan sebelum `||`. Kurung membuatnya jelas. `??` tidak boleh dicampur dengan keduanya tanpa kurung.
! SyntaxError: Unexpected token '??' | Operator dicampur tanpa kurung. | Menulis `a || b ?? c`. | Tulis `(a || b) ?? c`.
?? js-logika-nol | ganti | Nol adalah jawaban | 20
Stok `0` berubah menjadi `"belum diisi"`. Ganti operatornya.
```start
function stok(x) {
  return x || "belum diisi";
}
```
```solve
function stok(x) {
  return x ?? "belum diisi";
}
```
= stok(0) ==> 0
= stok(null) ==> "belum diisi"
= stok(5) ==> 5
* Pilih operator yang hanya peduli `null` dan `undefined`.
?? js-logika-diskon | tulis | Siapa yang dapat diskon | 30
Tulis fungsi `diskon(anggota, total)`. Hasilnya `true` kalau ia anggota **dan** totalnya minimal 50000, **atau** totalnya minimal 200000.
```solve
function diskon(anggota, total) {
  return (anggota && total >= 50000) || total >= 200000;
}
```
= diskon(true, 50000) ==> true
= diskon(true, 40000) ==> false
= diskon(false, 60000) ==> false
= diskon(false, 200000) ==> true
* Tulis syarat pertama di dalam kurung.
