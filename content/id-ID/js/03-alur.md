# Mengambil keputusan
## js-kondisi | Mengambil keputusan | if, else, dan else if. | 10 | flow
`if` menjalankan kode hanya ketika syaratnya bernilai benar. `else` menangani kasus lainnya.
```run
const nilai = 80;

if (nilai >= 75) {
  console.log("Lulus");
} else {
  console.log("Coba lagi");
}
```
### Lebih dari dua kemungkinan
```run
const suhu = 28;

if (suhu >= 32) {
  console.log("Panas");
} else if (suhu >= 24) {
  console.log("Hangat");
} else {
  console.log("Sejuk");
}
```
Syarat diperiksa dari atas, dan hanya **satu** blok yang berjalan. Karena itu `else if` kedua tidak perlu menulis `suhu < 32` lagi.
```banding
if (suhu >= 24) { console.log("Hangat"); }
else if (suhu >= 32) { console.log("Panas"); }
---
if (suhu >= 32) { console.log("Panas"); }
else if (suhu >= 24) { console.log("Hangat"); }
---
Suhu 35 sudah cocok dengan syarat pertama, jadi “Panas” tidak pernah tercapai. Mulai dari syarat yang paling ketat.
```
### Satu, dua, atau tiga tanda sama dengan
`=` mengisi nilai. `===` membandingkan nilai beserta tipenya. `==` mengubah tipe lebih dulu dan sering mengejutkan.
```banding
if (status = "aktif") { }
---
if (status === "aktif") { }
---
Yang pertama mengganti isi status, lalu selalu dianggap benar.
```
### Keluar lebih awal
```run
function pesan(stok, uang) {
  if (stok === 0) return "Habis";
  if (uang < 18000) return "Uang kurang";
  return "Silakan";
}
console.log(pesan(0, 50000));
console.log(pesan(3, 10000));
console.log(pesan(3, 20000));
```
Menangani kasus gagal di atas membuat kode utama tidak terkubur di dalam banyak kurung.
! Blok if selalu berjalan | Syaratnya selalu benar. | Memakai `=` di dalam kurung if. | Ganti menjadi `===`.
! SyntaxError: Unexpected token 'else' | JavaScript menemukan else tanpa pasangan if. | Kurung `}` hilang atau ada titik koma setelah syarat. | Pastikan urutannya `if (…) { … } else { … }`.
?? js-fix-banding | perbaiki | Semua orang jadi admin | 25
Fungsi ini selalu menjawab true. Perbaiki perbandingannya.
```start
function isAdmin(peran) {
  if (peran = "admin") {
    return true;
  }
  return false;
}
```
```solve
function isAdmin(peran) {
  if (peran === "admin") {
    return true;
  }
  return false;
}
```
= isAdmin("admin") ==> true
= isAdmin("tamu") ==> false
* Lihat tanda di dalam kurung if.
* Satu `=` mengisi nilai, bukan membandingkan.
?? js-ganti-batas | ganti | Nilai 75 seharusnya lulus | 20
Batas lulus adalah 75, termasuk 75. Ganti operatornya.
```start
function lulus(nilai) {
  return nilai > 75;
}
```
```solve
function lulus(nilai) {
  return nilai >= 75;
}
```
= lulus(75) ==> true :: Nilai 75 lulus
= lulus(74) ==> false :: Nilai 74 tidak lulus
= lulus(90) ==> true :: Nilai 90 lulus
* Kamu butuh “lebih besar atau sama dengan”.
?? js-kondisi-huruf | tulis | Nilai huruf | 35
Tulis fungsi `huruf(nilai)`: 85 ke atas `"A"`, 70 ke atas `"B"`, 55 ke atas `"C"`, selain itu `"D"`.
```solve
function huruf(nilai) {
  if (nilai >= 85) return "A";
  if (nilai >= 70) return "B";
  if (nilai >= 55) return "C";
  return "D";
}
```
= huruf(90) ==> "A"
= huruf(85) ==> "A"
= huruf(70) ==> "B"
= huruf(60) ==> "C"
= huruf(20) ==> "D"
* Mulai dari batas tertinggi.

## js-switch | Ternary dan switch | Pilihan singkat, dan pilihan yang banyak. | 9 | flow,operators
### Ternary
```run
const stok = 3;
const label = stok > 0 ? "Tersedia" : "Habis";
console.log(label);
```
: stok > 0 :: Syaratnya.
: ? "Tersedia" :: Hasil kalau benar.
: : "Habis" :: Hasil kalau salah.
Ternary menghasilkan **nilai**, jadi bisa langsung disimpan atau disisipkan. Jangan menumpuk tiga ternary sekaligus. Pakai `if` supaya tetap mudah dibaca.
### switch
```run
const hari = "minggu";

switch (hari) {
  case "sabtu":
  case "minggu":
    console.log("Buka 09.00");
    break;
  case "senin":
    console.log("Tutup");
    break;
  default:
    console.log("Buka 08.00");
}
```
: switch (hari) :: Nilai yang dicocokkan, dengan `===`.
: case "sabtu": :: Satu kemungkinan. Dua `case` berurutan berbagi isi yang sama.
: break :: Keluar dari `switch`. Tanpa ini, isi `case` berikutnya ikut berjalan.
: default :: Kalau tidak ada yang cocok.
```run
const ukuran = "S";
switch (ukuran) {
  case "S":
    console.log("Kecil");
  case "M":
    console.log("Sedang");
}
```
Kedua baris muncul karena `break` lupa ditulis.
### Pengganti yang lebih ringkas
```run
const harga = { S: 12000, M: 15000, L: 18000 };
console.log(harga["M"] ?? "Ukuran tidak ada");
```
Kalau setiap pilihan hanya menghasilkan satu nilai, objek lebih pendek daripada `switch`.
! Beberapa case berjalan sekaligus | Program meneruskan ke case berikutnya. | `break` atau `return` belum ditulis. | Tambahkan `break` di akhir setiap case.
?? js-switch-break | perbaiki | Kebablasan | 20
`harga("S")` seharusnya 12000, tetapi hasilnya 18000. Tambahkan `break` di tempat yang kurang.
```start
function harga(ukuran) {
  let hasil = 0;
  switch (ukuran) {
    case "S":
      hasil = 12000;
    case "L":
      hasil = 18000;
  }
  return hasil;
}
```
```solve
function harga(ukuran) {
  let hasil = 0;
  switch (ukuran) {
    case "S":
      hasil = 12000;
      break;
    case "L":
      hasil = 18000;
      break;
  }
  return hasil;
}
```
= harga("S") ==> 12000
= harga("L") ==> 18000
= harga("X") ==> 0
* Isi `case "S"` diteruskan ke `case "L"`.
?? js-switch-ternary | tulis | Pilihan satu baris | 20
Tulis fungsi `ongkir(total)` yang mengembalikan `0` kalau total minimal 100000, dan `15000` kalau kurang. Pakai ternary.
```solve
function ongkir(total) {
  return total >= 100000 ? 0 : 15000;
}
```
= ongkir(100000) ==> 0
= ongkir(50000) ==> 15000
~ ? 0 : 15000 :: Memakai ternary
* Bentuknya: `syarat ? kalauBenar : kalauSalah`.

# Perulangan
## js-loop | Mengulang dengan for | Awal, batas, dan langkah perulangan. | 10 | loops
Perulangan `for` punya tiga bagian: nilai awal, syarat untuk lanjut, dan perubahan setelah tiap putaran.
```run
for (let i = 1; i <= 3; i++) {
  console.log("Putaran", i);
}
```
: let i = 1 :: Dikerjakan sekali, di awal.
: i <= 3 :: Diperiksa sebelum setiap putaran. Begitu salah, perulangan berhenti.
: i++ :: Dikerjakan setelah setiap putaran.
### Menjumlah
```run
let total = 0;
for (let i = 1; i <= 100; i++) {
  total += i;
}
console.log(total);
```
Penampungnya dibuat **di luar** perulangan. Kalau di dalam, isinya kembali ke 0 di setiap putaran.
### Mundur dan melompat
```run
for (let i = 3; i > 0; i--) console.log(i);
for (let i = 0; i <= 20; i += 10) console.log(i);
```
```banding
for (let i = 1; i < 5; i++) { }
---
for (let i = 1; i <= 5; i++) { }
---
Jika angka 5 harus ikut, pakai `<=`. Kesalahan satu putaran ini disebut **off-by-one**.
```
! Program terlalu lama dan dihentikan | Perulangan tidak pernah selesai. | Nilai `i` tidak bergerak menuju batas, misalnya lupa `i++`. | Pastikan bagian ketiga membuat syarat akhirnya bernilai salah.
! Hasil kurang atau lebih satu | Batas perulangan meleset satu angka. | Tertukar antara `<` dan `<=`. | Cek apakah angka batas harus ikut dihitung.
?? js-fix-loop | perbaiki | Angka 5 menghilang | 25
Perbaiki perulangan agar mencetak 1 sampai 5.
```start
for (let i = 1; i < 5; i++) {
  console.log(i);
}
```
```solve
for (let i = 1; i <= 5; i++) {
  console.log(i);
}
```
$ 1
$ 2
$ 3
$ 4
$ 5
* Periksa syarat berhentinya.
* Apakah 5 < 5 bernilai benar?
?? js-hapus-lompat | hapus | Hitungan yang melompat | 20
Kode ini harus mencetak 1, 2, 3, 4. Hapus baris yang membuatnya melompat.
```start
for (let i = 1; i <= 4; i++) {
  console.log(i);
  i++;
}
```
```solve
for (let i = 1; i <= 4; i++) {
  console.log(i);
}
```
$ 1
$ 2
$ 3
$ 4
* Berapa kali `i` bertambah dalam satu putaran?
?? js-loop-faktorial | tulis | Kalikan semuanya | 35
Tulis fungsi `faktorial(n)` yang mengalikan semua bilangan dari 1 sampai `n`. `faktorial(0)` adalah 1.
```solve
function faktorial(n) {
  let hasil = 1;
  for (let i = 2; i <= n; i++) hasil *= i;
  return hasil;
}
```
= faktorial(5) ==> 120
= faktorial(1) ==> 1
= faktorial(0) ==> 1
* Penampung untuk perkalian dimulai dari 1, bukan 0.

## js-while | while, break, dan continue | Mengulang sampai sesuatu terjadi. | 9 | loops
`for` cocok kalau jumlah putarannya diketahui. `while` cocok kalau kamu hanya tahu **kapan harus berhenti**.
```run
let tabungan = 100000;
let bulan = 0;

while (tabungan < 500000) {
  tabungan += 150000;
  bulan++;
}
console.log(bulan, tabungan);
```
### do…while
```run
let n = 10;
do {
  console.log("berjalan sekali");
  n++;
} while (n < 5);
```
Syaratnya diperiksa di akhir, jadi isinya pasti berjalan minimal satu kali.
### Berhenti dan melewati
```run
for (let i = 1; i <= 10; i++) {
  if (i === 6) break;       // keluar dari perulangan
  if (i % 2 === 0) continue; // lewati angka genap
  console.log(i);
}
```
### Berhenti dari dua tingkat
```run
luar: for (let baris = 1; baris <= 3; baris++) {
  for (let kursi = 1; kursi <= 3; kursi++) {
    if (baris * kursi === 4) {
      console.log(`Ketemu di ${baris}-${kursi}`);
      break luar;
    }
  }
}
```
`luar:` adalah label. `break luar` keluar dari kedua perulangan sekaligus. Jarang dibutuhkan, dan sering lebih rapi kalau perulangannya dijadikan fungsi dengan `return`.
> Perulangan tanpa akhir membuat halaman macet, karena browser tidak bisa mengerjakan hal lain. Di layar Coba, kode seperti itu dihentikan otomatis.
! Halaman macet total | Syarat while tidak pernah menjadi salah. | Nilai yang diperiksa tidak diubah di dalam perulangan. | Pastikan setiap putaran mendekati akhir.
?? js-while-macet | perbaiki | Tidak pernah selesai | 25
Hitung mundur ini tidak pernah berhenti. Tambahkan baris yang kurang.
```start
let sisa = 3;
while (sisa > 0) {
  console.log(sisa);
}
console.log("Mulai");
```
```solve
let sisa = 3;
while (sisa > 0) {
  console.log(sisa);
  sisa--;
}
console.log("Mulai");
```
$ 3
$ 2
$ 1
$ Mulai
* `sisa` harus berkurang di setiap putaran.
?? js-while-digit | tulis | Jumlah angka | 35
Tulis fungsi `jumlahDigit(n)` yang menjumlahkan setiap angka di `n`. Contoh: 472 menjadi 13.
```solve
function jumlahDigit(n) {
  let hasil = 0;
  while (n > 0) {
    hasil += n % 10;
    n = Math.floor(n / 10);
  }
  return hasil;
}
```
= jumlahDigit(472) ==> 13
= jumlahDigit(5) ==> 5
= jumlahDigit(1001) ==> 2
* `n % 10` memberi angka terakhir.
* `Math.floor(n / 10)` membuang angka terakhir.

## js-for-of | for…of dan perulangan bertingkat | Menelusuri daftar, dan perulangan di dalam perulangan. | 9 | loops,arrays
Untuk menelusuri array atau teks, `for…of` lebih ringkas daripada menghitung nomornya.
```run
const menu = ["Kopi", "Teh", "Roti"];

for (const nama of menu) {
  console.log(nama);
}
for (const huruf of "Hai") console.log(huruf);
```
### Kalau butuh nomornya
```run
const menu = ["Kopi", "Teh"];
for (const [i, nama] of menu.entries()) {
  console.log(`${i + 1}. ${nama}`);
}
```
### of bukan in
```run
const daftar = ["a", "b"];
for (const x in daftar) console.log(typeof x, x);
```
`for…in` menelusuri **nama properti**, dan untuk array hasilnya nomor berupa teks. Pakai untuk objek, bukan array.
### Perulangan di dalam perulangan
```run
for (let a = 1; a <= 3; a++) {
  let baris = "";
  for (let b = 1; b <= 3; b++) {
    baris += `${a * b} `;
  }
  console.log(baris.trim());
}
```
Untuk setiap satu putaran luar, putaran dalam berjalan sampai selesai. Total 3 × 3 = 9 kali. Dua daftar berisi seribu berarti sejuta kali, jadi hati-hati dengan data besar.
! TypeError: harga is not iterable | Nilai itu tidak bisa ditelusuri dengan for…of. | Objek biasa atau angka dipakai di `for…of`. | Untuk objek, pakai `Object.entries(harga)`.
?? js-for-of-total | tulis | Total belanja | 25
Tulis fungsi `total(daftar)` yang menjumlahkan semua angka di array dengan `for…of`.
```solve
function total(daftar) {
  let hasil = 0;
  for (const angka of daftar) hasil += angka;
  return hasil;
}
```
= total([18000, 10000, 5000]) ==> 33000
= total([]) ==> 0
* Buat penampung sebelum perulangan.
?? js-for-of-segitiga | tulis | Segitiga bintang | 35
Tampilkan segitiga dengan tiga baris: `*`, `**`, lalu `***`. Pakai perulangan.
```solve
for (let i = 1; i <= 3; i++) {
  console.log("*".repeat(i));
}
```
$ *
$ **
$ ***
~ for ( :: Memakai perulangan
* `"*".repeat(2)` menghasilkan `**`.

# Fungsi
## js-fungsi | Membuat fungsi | Parameter, return, dan pemakaian ulang. | 10 | functions
Fungsi membungkus langkah kerja agar bisa dipanggil berkali-kali. Parameter adalah masukannya, `return` mengirim hasilnya kembali.
```run
function luas(panjang, lebar) {
  return panjang * lebar;
}

console.log(luas(4, 3));
console.log(luas(10, 2));
```
: function luas :: Membuat fungsi bernama `luas`.
: (panjang, lebar) :: **Parameter**: nama untuk nilai yang akan masuk.
: return :: Mengirim hasil, sekaligus mengakhiri fungsi.
: luas(4, 3) :: Memanggil fungsi. `4` dan `3` disebut **argumen**.
### return dan console.log berbeda
```run
function tampil(x) { console.log(x * 2); }
function hitung(x) { return x * 2; }

const a = tampil(5);
const b = hitung(5);
console.log(a, b);
```
`console.log` hanya menampilkan. Kalau hasilnya perlu dipakai lagi, kembalikan dengan `return`.
```banding
function tambah(a, b) {
  a + b;
}
---
function tambah(a, b) {
  return a + b;
}
---
Tanpa return, hasilnya dihitung lalu dibuang. Pemanggil menerima `undefined`.
```
### Variabel di dalam fungsi
Variabel yang dibuat di dalam fungsi tidak terlihat dari luar, dan dibuat baru di setiap pemanggilan.
### Fungsi yang baik
- Mengerjakan satu hal.
- Namanya kata kerja: `hitungTotal`, `ambilMenu`, `apakahBuka`.
- Hasilnya hanya bergantung pada masukannya, sejauh mungkin.
! undefined | Fungsi berjalan, tetapi tidak mengirim hasil. | Lupa `return`. | Tambahkan `return` di depan nilai yang ingin dikirim.
! TypeError: hitung is not a function | Nama itu ada, tetapi isinya bukan fungsi. | Nama fungsi tertimpa oleh variabel lain. | Beri nama berbeda untuk variabel dan fungsi.
?? js-fill-return | isi | Kirim hasilnya | 15
Isi kata kunci agar fungsi mengembalikan hasil penjumlahan.
```start
function tambah(a, b) {
  ___ a + b;
}
```
```solve
function tambah(a, b) {
  return a + b;
}
```
= tambah(2, 3) ==> 5
= tambah(-1, 1) ==> 0
* Kata ini berarti “kembalikan” dalam bahasa Inggris.
?? js-scratch-genap | tulis | Pengecek bilangan genap | 40
Tulis fungsi `genap(n)` yang mengembalikan `true` jika n genap dan `false` jika ganjil.
```start
// Tulis fungsi genap(n) di bawah ini
```
```solve
function genap(n) {
  return n % 2 === 0;
}
```
= genap(4) ==> true
= genap(7) ==> false
= genap(0) ==> true
* Bilangan genap habis dibagi 2.
* Operator `%` memberi sisa pembagian.
* Bandingkan `n % 2` dengan 0, lalu kembalikan hasilnya.

## js-parameter | Parameter lebih jauh | Nilai bawaan, parameter sisa, dan objek pilihan. | 9 | functions,spread
### Nilai bawaan
```run
function pesan(menu, jumlah = 1) {
  return `${jumlah} ${menu}`;
}
console.log(pesan("Kopi"));
console.log(pesan("Teh", 3));
```
Nilai bawaan dipakai kalau argumennya tidak dikirim atau `undefined`. `null` tidak memicunya.
### Kurang atau kelebihan argumen
JavaScript tidak protes. Yang kurang menjadi `undefined`, dan yang berlebih diabaikan.
### Mengumpulkan sisanya
```run
function total(nama, ...harga) {
  let hasil = 0;
  for (const h of harga) hasil += h;
  return `${nama}: ${hasil}`;
}
console.log(total("Sabrina", 18000, 10000, 5000));
```
`...harga` mengumpulkan semua argumen setelah `nama` menjadi satu array. Harus ditulis paling akhir.
### Pilihan yang banyak
```banding
buatTombol("Pesan", true, false, 12, "teal");
---
buatTombol("Pesan", { besar: true, sudut: 12, warna: "teal" });
---
Lebih dari tiga argumen sulit diingat urutannya. Kirim satu objek dengan nama yang jelas.
```
```run
function buatTombol(teks, { besar = false, warna = "gray" } = {}) {
  return `${teks} | ${besar ? "besar" : "biasa"} | ${warna}`;
}
console.log(buatTombol("Batal"));
console.log(buatTombol("Pesan", { besar: true, warna: "teal" }));
```
: { besar = false, warna = "gray" } :: Mengambil isi objek langsung ke dalam variabel, lengkap dengan nilai bawaannya.
: = {} :: Supaya pemanggilan tanpa objek tidak gagal.
! TypeError: Cannot destructure property 'besar' of 'undefined' | Objek pilihannya tidak dikirim. | Parameter objek tidak punya nilai bawaan. | Tambahkan `= {}` setelah pola parameternya.
?? js-parameter-bawaan | ganti | Porsi bawaan | 20
Kalau `gula` tidak dikirim, pakai `"normal"`. Tambahkan nilai bawaannya di parameter.
```start
function kopi(gula) {
  return `Kopi, gula ${gula}`;
}
```
```solve
function kopi(gula = "normal") {
  return `Kopi, gula ${gula}`;
}
```
= kopi() ==> "Kopi, gula normal"
= kopi("sedikit") ==> "Kopi, gula sedikit"
* Tulis `= "normal"` setelah nama parameternya.
?? js-parameter-maks | tulis | Terbesar dari semuanya | 35
Tulis fungsi `terbesar(...angka)` yang menerima berapa pun angka dan mengembalikan yang terbesar. Jangan pakai `Math.max`.
```solve
function terbesar(...angka) {
  let hasil = -Infinity;
  for (const x of angka) if (x > hasil) hasil = x;
  return hasil;
}
```
= terbesar(3, 9, 4) ==> 9
= terbesar(-5, -2) ==> -2
!~ Math.max :: Tidak memakai Math.max
* Mulai dari `-Infinity`, bukan 0, supaya angka negatif ikut benar.

## js-panah | Fungsi panah dan callback | Fungsi adalah nilai. | 11 | arrow,functions
Di JavaScript, fungsi adalah nilai seperti angka dan teks. Ia bisa disimpan, dikirim, dan dikembalikan.
```run
const kali = function (a, b) { return a * b; };
const bagi = (a, b) => { return a / b; };
const kuadrat = (x) => x * x;

console.log(kali(2, 3), bagi(6, 2), kuadrat(5));
```
: function (a, b) { } :: Fungsi tanpa nama yang disimpan ke variabel.
: (a, b) => { } :: **Fungsi panah**, bentuk yang lebih pendek.
: (x) => x * x :: Tanpa kurung kurawal, hasilnya langsung dikembalikan.
### Mengembalikan objek
```banding
const buat = (nama) => { nama: nama };
---
const buat = (nama) => ({ nama: nama });
---
Kurung kurawal pertama dianggap isi fungsi, bukan objek. Bungkus objeknya dengan kurung biasa.
```
### Callback
Fungsi yang dikirim ke fungsi lain disebut **callback**. Penerimanya yang menentukan kapan ia dijalankan.
```run
function ulangi(kali, kerjakan) {
  for (let i = 1; i <= kali; i++) kerjakan(i);
}
ulangi(3, (i) => console.log(`Tugas ${i}`));
```
### Mengirim, bukan memanggil
```banding
tombol.addEventListener("click", simpan());
---
tombol.addEventListener("click", simpan);
---
Dengan `()`, fungsi dijalankan saat itu juga, dan yang dikirim adalah hasilnya.
```
### Dipanggil sebelum ditulis
```run
console.log(sapa());
function sapa() { return "Halo"; }

console.log(typeof pamit);
var pamit = () => "Dah";
```
Fungsi dengan `function nama` bisa dipanggil sebelum barisnya. Fungsi yang disimpan di variabel mengikuti aturan variabel.
> Fungsi panah tidak punya `this` sendiri. Bedanya dibahas di JavaScript Lanjutan.
! undefined dari fungsi panah | Hasilnya tidak dikembalikan. | Memakai `{ }` tanpa `return`. | Hapus kurung kurawalnya, atau tambahkan `return`.
?? js-panah-singkat | ganti | Persingkat | 20
Ubah menjadi fungsi panah satu baris tanpa kurung kurawal.
```start
const dobel = function (x) {
  return x * 2;
};
```
```solve
const dobel = (x) => x * 2;
```
= dobel(4) ==> 8
~ => x * 2 :: Memakai fungsi panah singkat
* Bentuknya: `(x) => hasil`.
?? js-panah-objek | perbaiki | Objek yang hilang | 25
`buat("Kopi")` menghasilkan `undefined`. Perbaiki supaya mengembalikan objek.
```start
const buat = (nama) => { nama: nama };
```
```solve
const buat = (nama) => ({ nama: nama });
```
= buat("Kopi") ==> {"nama":"Kopi"}
* Bungkus objeknya dengan kurung biasa.
?? js-panah-terapkan | tulis | Jalankan dua kali | 35
Tulis fungsi `duaKali(f, x)` yang menjalankan `f` pada `x`, lalu menjalankannya lagi pada hasilnya.
```solve
const duaKali = (f, x) => f(f(x));
```
= duaKali((n) => n + 1, 5) ==> 7
= duaKali((n) => n * 3, 2) ==> 18
* Hasil `f(x)` menjadi masukan `f` berikutnya.
