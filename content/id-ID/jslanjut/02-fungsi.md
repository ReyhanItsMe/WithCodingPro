# Fungsi mendalam
## jl-closure | Closure | Fungsi yang mengingat tempat lahirnya. | 13 | closures,closure
Fungsi membawa serta variabel di sekitar tempat ia **ditulis**, bahkan setelah fungsi luarnya selesai. Gabungan fungsi dan lingkungannya itu disebut **closure**.
```run
function buatPenghitung() {
  let n = 0;
  return () => ++n;
}

const a = buatPenghitung();
const b = buatPenghitung();
console.log(a(), a(), a());
console.log(b());
```
1. `buatPenghitung()` dipanggil dan membuat lingkungan baru berisi `n`.
2. Fungsi yang dikembalikan menyimpan hubungan ke lingkungan itu.
3. `n` tidak dibuang dari memori selama fungsinya masih bisa dijangkau.
4. Panggilan kedua membuat lingkungan **lain**. Karena itu `a` dan `b` tidak saling memengaruhi.
### Yang disimpan adalah variabelnya, bukan nilainya
```run
let nama = "Sabrina";
const sapa = () => `Halo ${nama}`;
nama = "Raihan";
console.log(sapa());
```
Closure melihat isi variabel **saat dijalankan**, bukan saat dibuat.
### Jebakan klasik dengan var
```run
const f = [];
for (var i = 0; i < 3; i++) f.push(() => i);
console.log(f.map((x) => x()));

const g = [];
for (let j = 0; j < 3; j++) g.push(() => j);
console.log(g.map((x) => x()));
```
`var` hanya punya satu `i` untuk seluruh perulangan. Saat fungsinya dijalankan, `i` sudah 3. `let` membuat `j` baru di setiap putaran.
### Data yang tersembunyi
```run
function buatRekening(saldo) {
  return {
    setor: (n) => { saldo += n; },
    lihat: () => saldo,
  };
}
const r = buatRekening(1000);
r.setor(500);
console.log(r.lihat(), r.saldo);
```
Tidak ada cara mengubah `saldo` dari luar selain lewat fungsi yang disediakan.
> Closure menahan memori. Fungsi pendengar yang masih terpasang juga menahan semua variabel yang dipakainya.
! Semua tombol memberi angka yang sama | Semuanya berbagi satu variabel. | Perulangan memakai `var`. | Ganti dengan `let`.
?? jl-closure-sekali | tulis | Hanya sekali | 40
Tulis fungsi `sekali(f)` yang mengembalikan fungsi baru. Fungsi itu menjalankan `f` pada panggilan pertama saja, lalu selalu mengembalikan hasil pertama.
```solve
function sekali(f) {
  let sudah = false;
  let hasil;
  return (...args) => {
    if (!sudah) {
      sudah = true;
      hasil = f(...args);
    }
    return hasil;
  };
}
```
= (() => { let n = 0; const g = sekali(() => ++n); g(); g(); return [g(), n]; })() ==> [1,1]
= sekali((a, b) => a + b)(2, 3) ==> 5 :: Argumen diteruskan
* Simpan dua hal di luar fungsi yang dikembalikan: sudah atau belum, dan hasilnya.
?? jl-closure-var | ganti | Tiga angka berbeda | 25
`fungsi[0]()` seharusnya 0, tetapi semuanya menghasilkan 3. Ganti satu kata.
```start
const fungsi = [];
for (var i = 0; i < 3; i++) {
  fungsi.push(() => i);
}
```
```solve
const fungsi = [];
for (let i = 0; i < 3; i++) {
  fungsi.push(() => i);
}
```
= fungsi.map((f) => f()) ==> [0,1,2]
* Kata kunci mana yang membuat variabel baru di setiap putaran?

## jl-this | Misteri this | Nilainya ditentukan saat dipanggil. | 14 | this,arrow
`this` bukan “objek tempat fungsi ditulis”. Nilainya bergantung pada **cara fungsi dipanggil**.
```run
const kedai = {
  nama: "Kedai Sabrina",
  sapa() { return this?.nama; },
};
console.log(kedai.sapa());

const lepas = kedai.sapa;
console.log(lepas());

const lain = { nama: "Kedai Raihan", sapa: kedai.sapa };
console.log(lain.sapa());
```
Fungsinya sama persis. Yang berbeda adalah objek di kiri titik saat pemanggilan.
### Empat aturan, dari yang terkuat
: new Kelas() :: `this` adalah objek baru.
: f.call(x), f.apply(x), f.bind(x) :: `this` adalah `x`.
: objek.f() :: `this` adalah `objek`, yaitu apa pun di kiri titik terakhir.
: f() :: `undefined` di mode ketat. Di mode lama, objek global.
### Fungsi panah tidak ikut aturan itu
```run
const toko = {
  nama: "Toko",
  barang: ["Kopi", "Teh"],
  daftar() {
    return this.barang.map((b) => `${this.nama}: ${b}`);
  },
};
console.log(toko.daftar());
```
Fungsi panah tidak punya `this`. Ia memakai `this` dari kode di sekelilingnya, seperti variabel biasa. Karena itu cocok untuk callback di dalam method.
```banding
const kedai = {
  nama: "Sabrina",
  sapa: () => this.nama,
};
---
const kedai = {
  nama: "Sabrina",
  sapa() { return this.nama; },
};
---
Kurung kurawal objek tidak membuat `this` baru. Fungsi panah di sini memakai `this` dari luar objek.
```
### this yang hilang
```run
class Penghitung {
  n = 0;
  tambah() { this.n++; return this.n; }
}
const p = new Penghitung();
const f = p.tambah;
try {
  f();
} catch (e) {
  console.log(e.message);
}
const aman = () => p.tambah();
console.log(aman());
```
Ini terjadi setiap kali method dikirim sebagai callback: `setTimeout(p.tambah)`, `addEventListener("click", p.tambah)`, atau `daftar.map(p.tambah)`. Yang terkirim hanya fungsinya, tanpa objeknya.
### Di pendengar event
Pada fungsi biasa, `this` adalah elemen tempat pendengar dipasang. Pada fungsi panah tidak. Supaya jelas, pakai `event.currentTarget`.
! TypeError: Cannot read properties of undefined (reading 'n') | `this` kosong saat fungsi berjalan. | Method dikirim tanpa objeknya. | Bungkus dengan `() => objek.method()` atau `objek.method.bind(objek)`.
?? jl-this-hilang | perbaiki | Method yang tersesat | 35
`jalankan` menerima fungsi dan memanggilnya. `total` harus tetap menemukan `this`. Ubah hanya baris `const hasil`.
```start
const jalankan = (f) => f();
const keranjang = {
  isi: [18000, 10000],
  total() { return this.isi.reduce((a, b) => a + b, 0); },
};
const hasil = jalankan(keranjang.total);
```
```solve
const jalankan = (f) => f();
const keranjang = {
  isi: [18000, 10000],
  total() { return this.isi.reduce((a, b) => a + b, 0); },
};
const hasil = jalankan(() => keranjang.total());
```
= hasil ==> 28000
* Kirim fungsi panah yang memanggil `keranjang.total()`.
?? jl-this-panah | perbaiki | Panah di tempat yang salah | 30
`akun.sapa()` gagal membaca `nama`. Perbaiki bentuk method-nya.
```start
const akun = {
  nama: "Sabrina",
  sapa: () => `Halo ${this.nama}`,
};
```
```solve
const akun = {
  nama: "Sabrina",
  sapa() { return `Halo ${this.nama}`; },
};
```
= akun.sapa() ==> "Halo Sabrina"
* Fungsi panah tidak punya `this` sendiri.

## jl-bind | call, apply, dan bind | Menentukan this sendiri, dan membungkus fungsi. | 11 | bind,decorators
```run
function sapa(salam, tanda) {
  return `${salam}, ${this.nama}${tanda}`;
}
const sabrina = { nama: "Sabrina" };

console.log(sapa.call(sabrina, "Halo", "!"));
console.log(sapa.apply(sabrina, ["Hai", "?"]));

const sapaSabrina = sapa.bind(sabrina, "Pagi");
console.log(sapaSabrina("."));
```
: call(x, a, b) :: Memanggil sekarang, dengan `this` = `x`.
: apply(x, [a, b]) :: Sama, tetapi argumennya berupa array.
: bind(x, a) :: Tidak memanggil. Mengembalikan fungsi baru dengan `this` dan argumen awal yang terkunci.
`bind` tidak bisa ditimpa. `sapaSabrina.call({ nama: "Raihan" })` tetap memakai Sabrina.
### Membungkus fungsi
Fungsi yang menambahkan kemampuan pada fungsi lain disebut **decorator**. Supaya bisa dipakai untuk method, `this` harus diteruskan.
```run
function catat(f) {
  return function (...args) {
    const hasil = f.apply(this, args);
    console.log(`${f.name}(${args.join(", ")}) = ${hasil}`);
    return hasil;
  };
}

const kasir = {
  pajak: 0.1,
  hitung(harga) { return harga + harga * this.pajak; },
};
kasir.hitung = catat(kasir.hitung);
kasir.hitung(10000);
```
Pembungkusnya memakai `function`, bukan panah, supaya menerima `this` dari pemanggil lalu meneruskannya dengan `apply`.
### Meminjam method
```run
const mirip = { 0: "a", 1: "b", length: 2 };
console.log(Array.prototype.map.call(mirip, (x) => x.toUpperCase()));
```
Method array hanya butuh `length` dan nomor. Dengan `call`, ia bisa dipakai pada objek yang mirip array.
! Decorator membuat this menjadi undefined | Pembungkus tidak meneruskan `this`. | Memanggil `f(...args)` di dalam pembungkus. | Pakai `f.apply(this, args)`.
?? jl-bind-kunci | tulis | bind buatan sendiri | 50
Tulis `ikat(f, objek, ...awal)` yang meniru `bind`: mengembalikan fungsi dengan `this` = `objek` dan argumen awal terkunci. Jangan memakai `.bind`.
```solve
function ikat(f, objek, ...awal) {
  return (...sisa) => f.apply(objek, [...awal, ...sisa]);
}
```
= ikat(function (a, b) { return this.x + a + b; }, { x: 1 }, 10)(100) ==> 111
= ikat(function () { return this.nama; }, { nama: "Sabrina" })() ==> "Sabrina"
!~ .bind( :: Tidak memakai bind
* Kumpulkan argumen awal dengan `...awal`.
* Panggil dengan `f.apply(objek, …)`.
?? jl-bind-bungkus | perbaiki | Pembungkus yang bocor | 40
`dobel` membungkus fungsi supaya hasilnya dikali dua, tetapi gagal untuk method. Perbaiki.
```start
function dobel(f) {
  return (...args) => f(...args) * 2;
}
```
```solve
function dobel(f) {
  return function (...args) { return f.apply(this, args) * 2; };
}
```
= dobel((x) => x + 1)(4) ==> 10
= (() => { const o = { n: 5, ambil() { return this.n; } }; o.ambil = dobel(o.ambil); return o.ambil(); })() ==> 10 :: Bekerja untuk method
* Pembungkusnya harus `function` biasa.
* Teruskan `this` dengan `apply`.

## jl-tingkat-tinggi | Fungsi tingkat tinggi | Currying, compose, debounce, throttle, dan memoize. | 15 | currying,decorators,closures
Fungsi yang menerima atau mengembalikan fungsi disebut **higher-order function**. Lima pola ini paling sering dipakai, dan sering ditanyakan saat wawancara kerja.
### Currying
```run
const curry = (f) => function lanjut(...a) {
  return a.length >= f.length ? f(...a) : (...b) => lanjut(...a, ...b);
};
const volume = curry((p, l, t) => p * l * t);
console.log(volume(2)(3)(4), volume(2, 3)(4), volume(2)(3, 4));
```
`f.length` adalah jumlah parameter. Selama argumennya kurang, fungsi mengembalikan fungsi lain yang menunggu sisanya.
### Compose dan pipe
```run
const pipe = (...f) => (x) => f.reduce((hasil, g) => g(hasil), x);

const slug = pipe(
  (s) => s.trim(),
  (s) => s.toLowerCase(),
  (s) => s.replaceAll(" ", "-"),
);
console.log(slug("  Es Kopi Susu "));
```
Hasil satu fungsi menjadi masukan berikutnya. `pipe` membaca dari kiri ke kanan, `compose` dari kanan ke kiri.
### Memoize
```run
function memo(f) {
  const simpan = new Map();
  return (x) => {
    if (!simpan.has(x)) simpan.set(x, f(x));
    return simpan.get(x);
  };
}
let dihitung = 0;
const kuadrat = memo((x) => { dihitung++; return x * x; });
console.log(kuadrat(9), kuadrat(9), kuadrat(9), "dihitung:", dihitung);
```
Hanya aman untuk **fungsi murni**, yaitu yang hasilnya selalu sama untuk masukan yang sama.
### Debounce
Menunggu sampai pengguna **berhenti**, lalu berjalan sekali. Untuk kotak pencarian.
```run
function debounce(f, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => f(...args), ms);
  };
}
const cari = debounce((teks) => console.log("Mencari", teks), 50);
cari("k");
cari("ko");
cari("kopi");
```
### Throttle
Berjalan paling banyak sekali dalam jangka tertentu. Untuk guliran dan gerakan mouse.
```run
function throttle(f, ms) {
  let siap = true;
  return (...args) => {
    if (!siap) return;
    siap = false;
    setTimeout(() => { siap = true; }, ms);
    f(...args);
  };
}
const gulir = throttle((n) => console.log("posisi", n), 50);
gulir(1);
gulir(2);
gulir(3);
setTimeout(() => gulir(4), 80);
```
! Debounce tidak pernah menunda | Setiap kejadian memakai timer baru. | `debounce(f, 300)` dipanggil di dalam pendengar. | Buat sekali di luar, lalu pakai hasilnya.
?? jl-tinggi-pipe | tulis | Susun pipa | 40
Tulis `pipe(...f)` yang menjalankan fungsi dari kiri ke kanan. Tanpa fungsi, nilainya dikembalikan apa adanya.
```solve
const pipe = (...f) => (x) => f.reduce((hasil, g) => g(hasil), x);
```
= pipe((x) => x + 1, (x) => x * 2)(3) ==> 8
= pipe((x) => x * 2, (x) => x + 1)(3) ==> 7
= pipe()(5) ==> 5
* `reduce` dengan nilai awal `x`.
?? jl-tinggi-debounce | tulis | Debounce | 50
Tulis `debounce(f, ms)`. Hanya panggilan terakhir yang dijalankan, setelah `ms` milidetik tanpa panggilan baru.
```solve
function debounce(f, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => f(...args), ms);
  };
}
```
= new Promise((selesai) => { const log = []; const g = debounce((x) => log.push(x), 30); g(1); g(2); g(3); setTimeout(() => selesai(log), 90); }) ==> [3] :: Hanya panggilan terakhir yang berjalan
= (() => { let n = 0; debounce(() => n++, 10)(); return n; })() ==> 0 :: Tidak langsung berjalan
* Simpan timer di closure.
* Batalkan timer lama sebelum membuat yang baru.

## jl-rekursi | Rekursi | Fungsi yang memanggil dirinya sendiri. | 12 | recursion
Rekursi memecah masalah menjadi masalah yang sama dengan ukuran lebih kecil.
```run
function faktorial(n) {
  if (n <= 1) return 1;
  return n * faktorial(n - 1);
}
console.log(faktorial(5));
```
: if (n <= 1) return 1 :: **Kasus dasar**. Tempat berhenti. Wajib ada.
: n * faktorial(n - 1) :: **Langkah rekursif**. Harus mendekati kasus dasar.
### Yang terjadi di tumpukan
```run
function hitung(n, jarak = "") {
  console.log(`${jarak}masuk ${n}`);
  if (n > 1) hitung(n - 1, jarak + "  ");
  console.log(`${jarak}keluar ${n}`);
}
hitung(3);
```
Setiap pemanggilan menunggu pemanggilan di dalamnya selesai. Semua yang menunggu disimpan di **call stack**.
### Cocok untuk data bercabang
```run
const folder = {
  nama: "proyek",
  isi: [
    { nama: "index.html", ukuran: 2 },
    { nama: "gambar", isi: [{ nama: "a.png", ukuran: 40 }, { nama: "b.png", ukuran: 35 }] },
  ],
};
const ukuran = (x) => x.ukuran ?? x.isi.reduce((n, y) => n + ukuran(y), 0);
console.log(ukuran(folder));
```
Kedalaman foldernya tidak diketahui, jadi perulangan biasa akan rumit. DOM, komentar berbalas, dan JSON juga berbentuk pohon.
### Mahal kalau menghitung ulang
```run
let panggil = 0;
const fib = (n) => { panggil++; return n < 2 ? n : fib(n - 1) + fib(n - 2); };
console.log(fib(20), "dipanggil", panggil, "kali");

let panggilMemo = 0;
const fibCepat = (n, simpan = {}) => {
  panggilMemo++;
  return n < 2 ? n : (simpan[n] ??= fibCepat(n - 1, simpan) + fibCepat(n - 2, simpan));
};
console.log(fibCepat(20), "dipanggil", panggilMemo, "kali");
```
### Batas kedalaman
Tumpukan ada batasnya, biasanya sekitar sepuluh ribu tingkat. Untuk data yang sangat dalam, ubah menjadi perulangan dengan array sebagai tumpukan sendiri.
! RangeError: Maximum call stack size exceeded | Tumpukannya penuh. | Kasus dasar tidak pernah tercapai, atau datanya terlalu dalam. | Periksa syarat berhenti, atau pakai perulangan.
?? jl-rekursi-rata | tulis | Ratakan array | 45
Tulis `ratakan(daftar)` yang mengeluarkan semua isi array bersarang sedalam apa pun. Jangan memakai `.flat`.
```solve
function ratakan(daftar) {
  return daftar.reduce((hasil, x) => hasil.concat(Array.isArray(x) ? ratakan(x) : [x]), []);
}
```
= ratakan([1, [2, [3, [4]]]]) ==> [1,2,3,4]
= ratakan([]) ==> []
!~ .flat( :: Tidak memakai flat
* Kalau isinya array, ratakan dulu isinya.
?? jl-rekursi-dalam | tulis | Kedalaman komentar | 45
Setiap komentar punya `balasan`, yaitu array komentar. Tulis `kedalaman(k)`: komentar tanpa balasan bernilai 1.
```solve
function kedalaman(k) {
  return 1 + Math.max(0, ...k.balasan.map(kedalaman));
}
```
= kedalaman({ balasan: [] }) ==> 1
= kedalaman({ balasan: [{ balasan: [] }, { balasan: [{ balasan: [] }] }] }) ==> 3
* Kedalamannya adalah 1 ditambah kedalaman balasan terdalam.
* `Math.max(0, ...[])` menghasilkan 0.

# Di balik layar
## jl-eksekusi | Execution context dan hoisting | Apa yang dikerjakan mesin sebelum baris pertama. | 12 | execution,hoisting
Mesin JavaScript tidak langsung menjalankan baris pertama. Untuk setiap skrip dan setiap pemanggilan fungsi, ia membuat **execution context** dalam dua tahap.
1. **Persiapan**: mendaftarkan semua nama di lingkup itu.
2. **Pelaksanaan**: menjalankan baris demi baris.
### Isi pendaftaran berbeda-beda
: function nama() {} :: Terdaftar lengkap dengan isinya. Bisa dipanggil sebelum barisnya.
: var x :: Terdaftar dengan isi `undefined`.
: let x, const x, class X :: Terdaftar, tetapi belum boleh disentuh sampai barisnya dijalankan.
```run
console.log(typeof satu, typeof dua);
try {
  tiga;
} catch (e) {
  console.log(e.message);
}

function satu() {}
var dua = 2;
let tiga = 3;
```
### Pendaftaran terjadi di setiap lingkup
```run
let x = "luar";
{
  try {
    console.log(x);
  } catch (e) {
    console.log(e.name);
  }
  let x = "dalam";
}
```
Kalau `let` tidak didaftarkan lebih dulu, baris itu akan menampilkan `"luar"`. Kesalahan ini membuktikan bahwa blok sudah tahu ada `x` miliknya sendiri.
### Rantai lingkup
Saat mencari sebuah nama, mesin memeriksa lingkup sekarang, lalu lingkup di luarnya, sampai lingkup global. Rantai ini ditentukan oleh **letak penulisan**, bukan tempat pemanggilan. Ini disebut **lexical scope**.
```run
const x = "global";
function cetak() { console.log(x); }
function lain() {
  const x = "lokal";
  cetak();
}
lain();
```
### Call stack
Setiap pemanggilan menaruh satu konteks di atas tumpukan, dan mengambilnya saat selesai. JavaScript hanya punya **satu** tumpukan untuk setiap halaman, jadi hanya mengerjakan satu hal pada satu waktu. Pesan kesalahan menampilkan isi tumpukan ini sebagai *stack trace*. Bacalah dari atas: baris pertama adalah tempat kejadian.
! ReferenceError di dalam blok padahal variabelnya ada di luar | Ada variabel bernama sama di bawahnya. | `let` di blok itu menutupi yang di luar sejak awal blok. | Ganti namanya, atau pindahkan pembuatannya ke atas.
?? jl-eksekusi-urut | perbaiki | Undefined yang diam | 30
`harga()` menghasilkan `NaN` karena `var` sudah terdaftar tetapi belum terisi. Perbaiki urutannya, dan pakai `const`.
```start
function harga() {
  var total = pokok + 2000;
  var pokok = 10000;
  return total;
}
```
```solve
function harga() {
  const pokok = 10000;
  const total = pokok + 2000;
  return total;
}
```
= harga() ==> 12000
!~ var :: Tidak memakai var
* `pokok` harus terisi sebelum dipakai.

## jl-koersi | Koersi tipe sampai tuntas | Mengapa [] + {} menghasilkan sesuatu yang aneh. | 13 | coercion,primitive,equality
**Koersi** adalah perubahan tipe yang dilakukan JavaScript sendiri. Hasilnya terlihat acak, padahal mengikuti aturan yang tetap.
```run
console.log([] + []);
console.log([] + {});
console.log([1, 2] + [3]);
console.log("5" - 2, "5" + 2);
console.log(true + true, null + 1, undefined + 1);
console.log([] == false, null == 0, null >= 0);
```
### Objek menjadi primitif
Saat objek dipakai di operasi, mesin memanggil method-nya berurutan.
1. `Symbol.toPrimitive`, kalau ada.
2. Untuk teks: `toString()`, lalu `valueOf()`.
3. Untuk angka atau tujuan umum: `valueOf()`, lalu `toString()`.
Array biasa menjadi teks isinya yang dipisah koma, dan objek biasa menjadi `"[object Object]"`. Karena itu `[] + {}` adalah `""` disambung `"[object Object]"`.
```run
const harga = {
  nilai: 18000,
  [Symbol.toPrimitive](tujuan) {
    return tujuan === "string" ? `Rp${this.nilai}` : this.nilai;
  },
};
console.log(`${harga}`, harga + 2000, harga > 10000);
```
### Aturan tanda +
Setelah kedua sisi menjadi primitif: kalau **salah satunya** teks, keduanya disambung. Kalau tidak, keduanya dijadikan angka. Operator hitung lain selalu menjadikan angka.
### Aturan ==
1. Tipenya sama: bandingkan seperti `===`.
2. `null` dan `undefined` hanya sama satu dengan lainnya.
3. Boolean dijadikan angka.
4. Teks dan angka: teksnya dijadikan angka.
5. Objek dan primitif: objeknya dijadikan primitif.
Jadi `[] == false` menjadi `"" == 0`, lalu `0 == 0`.
### null yang ganjil
`null >= 0` benar karena `>=` mengubah `null` menjadi 0, sedangkan `null == 0` salah karena aturan nomor 2.
### Tiga cara menilai kesamaan
```run
console.log(NaN === NaN, Object.is(NaN, NaN), [NaN].includes(NaN));
console.log(0 === -0, Object.is(0, -0));
```
> Kamu tidak perlu menghafal semuanya untuk bekerja. Pakai `===`, ubah tipe secara terang-terangan, dan koersi tidak akan mengejutkanmu.
! TypeError: Cannot convert object to primitive value | Objek tidak punya cara menjadi primitif. | `toString` dan `valueOf` mengembalikan objek, atau dibuat dengan `Object.create(null)`. | Tambahkan `toString()` yang mengembalikan teks.
?? jl-koersi-uang | tulis | Objek yang bisa dihitung | 50
Tulis fungsi `uang(n)` yang mengembalikan objek. Di dalam teks hasilnya `Rp` diikuti angka, dan dalam hitungan hasilnya angka.
```solve
function uang(n) {
  return {
    [Symbol.toPrimitive](tujuan) {
      return tujuan === "string" ? `Rp${n}` : n;
    },
  };
}
```
= `${uang(5000)}` ==> "Rp5000"
= uang(5000) + uang(2000) ==> 7000
= uang(3000) > uang(2000) ==> true
* Pakai `[Symbol.toPrimitive](tujuan)`.
* `tujuan` berisi `"string"`, `"number"`, atau `"default"`.

## jl-memori | Memori dan kebocoran | Garbage collector, dan cara kode menahannya. | 12 | memory,weak
JavaScript membersihkan memori sendiri lewat **garbage collector**. Aturannya satu: yang masih **bisa dijangkau** tidak dibuang.
1. Mulai dari akar: variabel global dan fungsi yang sedang berjalan.
2. Tandai semua yang bisa dijangkau dari sana, terus sampai dalam.
3. Buang yang tidak ditandai.
Cara ini bernama **mark-and-sweep**. Dua objek yang saling menunjuk tetap dibuang kalau tidak ada jalan dari akar.
### Empat kebocoran yang umum
: Pendengar yang tertinggal :: Pendengar di `window` atau `document` menahan semua variabel di closure-nya. Lepas dengan `signal`.
: Timer yang terus berjalan :: `setInterval` tanpa `clearInterval` menahan isinya selamanya.
: Cache tanpa batas :: `Map` yang hanya bertambah. Beri batas, atau pakai `WeakMap`.
: DOM yang sudah dilepas :: Elemen sudah dihapus dari halaman, tetapi masih disimpan di array atau variabel.
```live
<button id="b">Mulai dan berhenti</button><p id="p">0</p>
---
let timer = null;
let n = 0;
document.querySelector("#b").addEventListener("click", () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
    return;
  }
  timer = setInterval(() => { document.querySelector("#p").textContent = ++n; }, 200);
});
```
### WeakMap dan WeakSet
```run
const catatan = new WeakMap();
let akun = { nama: "Sabrina" };
catatan.set(akun, { dilihat: 3 });
console.log(catatan.get(akun));
akun = null; // objek dan catatannya boleh dibuang
console.log(typeof catatan.size);
```
Kunci `WeakMap` tidak dihitung sebagai jangkauan. Begitu objeknya tidak dipakai di tempat lain, catatannya ikut hilang. Karena waktunya tidak pasti, `WeakMap` tidak punya `size` dan tidak bisa ditelusuri.
### Mencari kebocoran
1. Buka alat pengembang Chrome, lalu panel **Memory**.
2. Ambil *heap snapshot*.
3. Lakukan hal yang dicurigai beberapa kali, lalu ambil lagi.
4. Bandingkan. Cari jumlah objek yang terus bertambah, terutama *Detached* pada elemen DOM.
! Halaman makin lambat setelah lama dibuka | Memori tidak pernah dilepas. | Pendengar atau timer terpasang berulang. | Pasangkan setiap `add` dan `set` dengan pelepasnya.
?? jl-memori-cache | tulis | Cache berbatas | 55
Tulis `buatCache(batas)` dengan `ambil(k)` dan `simpan(k, v)`. Saat penuh, buang yang **paling lama tidak dipakai**. `ambil` juga dihitung sebagai pemakaian, dan mengembalikan `null` kalau tidak ada.
```solve
function buatCache(batas) {
  const isi = new Map();
  return {
    ambil(k) {
      if (!isi.has(k)) return null;
      const v = isi.get(k);
      isi.delete(k);
      isi.set(k, v);
      return v;
    },
    simpan(k, v) {
      isi.delete(k);
      isi.set(k, v);
      if (isi.size > batas) isi.delete(isi.keys().next().value);
    },
  };
}
```
= (() => { const c = buatCache(2); c.simpan("a", 1); c.simpan("b", 2); c.ambil("a"); c.simpan("c", 3); return [c.ambil("a"), c.ambil("b"), c.ambil("c")]; })() ==> [1,null,3]
= buatCache(1).ambil("x") ==> null
* `Map` mengingat urutan pemasangan.
* Hapus lalu pasang lagi untuk memindahkan ke urutan terakhir.
* Kunci tertua: `isi.keys().next().value`.
