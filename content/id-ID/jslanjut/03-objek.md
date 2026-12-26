# Objek dan class
## jl-properti | Properti dari dalam | Descriptor, getter, setter, dan membekukan objek. | 11 | descriptors,objects
Setiap properti punya nilai **dan** tiga sakelar tersembunyi.
```run
const akun = { nama: "Sabrina" };
console.log(Object.getOwnPropertyDescriptor(akun, "nama"));

Object.defineProperty(akun, "id", { value: 7, enumerable: false, writable: false });
console.log(Object.keys(akun), akun.id);
try {
  akun.id = 8;
} catch (e) {
  console.log(e.message);
}
```
: writable :: Boleh diisi ulang?
: enumerable :: Muncul di `Object.keys`, `for…in`, dan spread?
: configurable :: Boleh dihapus atau diubah sakelarnya?
Dengan `defineProperty`, sakelar yang tidak ditulis bernilai `false`. Pada pengisian biasa, ketiganya `true`.
### Getter dan setter
```run
const suhu = {
  celsius: 25,
  get fahrenheit() { return this.celsius * 1.8 + 32; },
  set fahrenheit(f) { this.celsius = (f - 32) / 1.8; },
};
console.log(suhu.fahrenheit);
suhu.fahrenheit = 212;
console.log(suhu.celsius);
```
Dibaca seperti properti biasa, tetapi sebenarnya menjalankan fungsi. Pakai untuk nilai turunan, supaya tidak perlu disimpan dua kali.
### Mengunci objek
```run
const a = Object.freeze({ nama: "Kopi", info: { rasa: "pahit" } });
try { a.nama = "Teh"; } catch (e) { console.log(e.name); }
a.info.rasa = "manis";
console.log(a.info.rasa, Object.isFrozen(a));
```
: preventExtensions :: Tidak bisa menambah properti.
: seal :: Tidak bisa menambah atau menghapus.
: freeze :: Tidak bisa menambah, menghapus, atau mengubah.
`freeze` hanya berlaku **satu tingkat**.
! TypeError: Cannot assign to read only property | Properti ini terkunci. | Objeknya dibekukan, atau `writable` bernilai `false`. | Buat salinan baru dengan perubahan yang diinginkan.
! RangeError: Maximum call stack size exceeded pada setter | Setter memanggil dirinya sendiri. | `set nama(x) { this.nama = x; }`. | Simpan ke nama lain, misalnya `this._nama` atau `#nama`.
?? jl-properti-beku | tulis | Bekukan sampai dalam | 50
Tulis `bekukan(x)` yang membekukan objek beserta semua objek di dalamnya, lalu mengembalikannya.
```solve
function bekukan(x) {
  if (typeof x === "object" && x !== null && !Object.isFrozen(x)) {
    Object.freeze(x);
    Object.values(x).forEach(bekukan);
  }
  return x;
}
```
= Object.isFrozen(bekukan({ a: { b: { c: 1 } } }).a.b) ==> true
= Object.isFrozen(bekukan({ a: [1, 2] }).a) ==> true
= bekukan(5) ==> 5
* Gabungkan rekursi dengan `Object.freeze`.
?? jl-properti-getter | tulis | Nilai turunan | 30
Tambahkan getter `total` pada `keranjang`, hasil dari `harga * jumlah`.
```start
const keranjang = {
  harga: 18000,
  jumlah: 2,
};
```
```solve
const keranjang = {
  harga: 18000,
  jumlah: 2,
  get total() { return this.harga * this.jumlah; },
};
```
= keranjang.total ==> 36000
= (keranjang.jumlah = 3, keranjang.total) ==> 54000 :: Ikut berubah saat jumlahnya berubah
* Awali method dengan kata `get`.

## jl-prototype | Prototype | Rantai yang mendasari semua objek. | 14 | prototypes
Setiap objek punya hubungan tersembunyi ke objek lain, yaitu **prototype**-nya. Saat sebuah properti tidak ditemukan, pencarian berlanjut ke sana.
```run
const hewan = {
  bernapas: true,
  suara() { return `${this.nama} bersuara`; },
};
const kucing = Object.create(hewan);
kucing.nama = "Oyen";

console.log(kucing.suara());
console.log(kucing.bernapas);
console.log(Object.hasOwn(kucing, "bernapas"));
console.log(Object.getPrototypeOf(kucing) === hewan);
```
`suara` ditemukan di `hewan`, tetapi `this` tetap `kucing`, karena kucinglah yang berada di kiri titik.
### Rantainya
```run
const daftar = [1, 2];
let x = daftar;
const rantai = [];
while ((x = Object.getPrototypeOf(x))) rantai.push(x.constructor.name);
console.log(rantai);
```
`daftar` → `Array.prototype` → `Object.prototype` → `null`. Karena itu semua array punya `map`, dan semua objek punya `toString`.
### Membaca naik, menulis tidak
```run
const induk = { skor: 0 };
const anak = Object.create(induk);
anak.skor += 1;
console.log(anak.skor, induk.skor);
```
Pembacaan menelusuri rantai, tetapi pengisian membuat properti baru di objek itu sendiri.
```run
const induk = { isi: [] };
const a = Object.create(induk);
const b = Object.create(induk);
a.isi.push("kopi");
console.log(b.isi);
```
Ini berbeda: tidak ada pengisian di sini, hanya mengubah array yang **dipakai bersama**.
### new membuka prototype
```run
function Kopi(nama) {
  this.nama = nama;
}
Kopi.prototype.sajikan = function () { return `${this.nama} siap`; };

const k = new Kopi("Latte");
console.log(k.sajikan());
console.log(Object.getPrototypeOf(k) === Kopi.prototype);
```
Yang dilakukan `new`:
1. Membuat objek kosong.
2. Menghubungkannya ke `Kopi.prototype`.
3. Menjalankan fungsinya dengan `this` = objek itu.
4. Mengembalikan objek itu, kecuali fungsinya mengembalikan objek lain.
> `prototype` adalah properti milik **fungsi**. Hubungan milik **objek** dibaca dengan `Object.getPrototypeOf`. Dua hal ini paling sering tertukar.
! TypeError: Cannot set properties of undefined | Fungsi pembuat dipanggil tanpa `new`. | `this` bernilai `undefined`. | Tambahkan `new`, atau pakai `class`.
?? jl-prototype-new | tulis | Buat new sendiri | 60
Tulis `baru(F, ...args)` yang meniru `new`: hubungkan ke `F.prototype`, jalankan `F`, dan hormati objek yang dikembalikan `F`. Jangan memakai `new`.
```solve
function baru(F, ...args) {
  const objek = Object.create(F.prototype);
  const hasil = F.apply(objek, args);
  return typeof hasil === "object" && hasil !== null ? hasil : objek;
}
```
= (() => { function K(n) { this.n = n; } K.prototype.dobel = function () { return this.n * 2; }; const k = baru(K, 4); return [k.n, k.dobel(), k instanceof K]; })() ==> [4,8,true]
= (() => { function K() { return { lain: 1 }; } return baru(K).lain; })() ==> 1 :: Objek yang dikembalikan dipakai
!~ new F :: Tidak memakai new
* `Object.create(F.prototype)` mengerjakan dua langkah pertama.
* `F.apply(objek, args)` mengerjakan langkah ketiga.
?? jl-prototype-bersama | perbaiki | Keranjang yang tercampur | 35
Barang di keranjang A muncul di keranjang B. Beri setiap keranjang array miliknya sendiri.
```start
function Keranjang() {}
Keranjang.prototype.isi = [];
Keranjang.prototype.tambah = function (x) { this.isi.push(x); };
```
```solve
function Keranjang() {
  this.isi = [];
}
Keranjang.prototype.tambah = function (x) { this.isi.push(x); };
```
= (() => { const a = new Keranjang(); const b = new Keranjang(); a.tambah("kopi"); return [a.isi.length, b.isi.length]; })() ==> [1,0]
* Data dibuat di dalam fungsi pembuat, bukan di prototype.

## jl-class | Class | Penulisan yang rapi di atas prototype. | 11 | classes,private
```run
class Menu {
  static jumlah = 0;
  stok = 0;

  constructor(nama, harga) {
    this.nama = nama;
    this.harga = harga;
    Menu.jumlah++;
  }
  get label() { return `${this.nama} (Rp${this.harga})`; }
  tambah(n) {
    this.stok += n;
    return this;
  }
  static bandingkan(a, b) { return a.harga - b.harga; }
}

const kopi = new Menu("Kopi", 18000);
const teh = new Menu("Teh", 10000);
console.log(kopi.label, kopi.tambah(2).tambah(3).stok);
console.log([kopi, teh].sort(Menu.bandingkan).map((m) => m.nama));
console.log(Menu.jumlah);
```
: constructor :: Berjalan saat `new`.
: stok = 0 :: Isian awal untuk setiap objek.
: static :: Milik class, bukan milik setiap objek.
: return this :: Supaya pemanggilan bisa disambung.
### Tetap prototype
```run
class K { sapa() { return "hai"; } }
const k = new K();
console.log(typeof K, Object.hasOwn(k, "sapa"), k.sapa === K.prototype.sapa);
```
Method disimpan **sekali** di `K.prototype` dan dipakai bersama. Isian seperti `stok = 0` disimpan di setiap objek.
### Benar-benar rahasia
```run
class Rekening {
  #saldo = 0;
  setor(n) {
    if (n <= 0) throw new RangeError("Jumlah harus positif");
    this.#saldo += n;
    return this;
  }
  get saldo() { return this.#saldo; }
  static ada(o) { return #saldo in o; }
}
const r = new Rekening().setor(500);
console.log(r.saldo, r, Rekening.ada(r), Rekening.ada({}));
```
Nama dengan `#` hanya bisa disentuh dari dalam badan class. Menulis `r.#saldo` di luar adalah kesalahan penulisan, jadi program tidak akan berjalan sama sekali.
### Bedanya dengan fungsi pembuat
- Wajib dipanggil dengan `new`.
- Isinya selalu mode ketat.
- Tidak bisa dipakai sebelum barisnya, seperti `let`.
! TypeError: Class constructor Menu cannot be invoked without 'new' | Class dipanggil seperti fungsi biasa. | Lupa `new`. | Tulis `new Menu(…)`.
! SyntaxError: Private field '#saldo' must be declared in an enclosing class | Isian rahasia disentuh dari luar, atau belum dideklarasikan. | Tidak ada `#saldo` di badan class. | Tulis `#saldo;` di bagian atas class.
?? jl-class-antrean | tulis | Antrean | 45
Buat class `Antrean` dengan isian rahasia `#isi`, method `masuk(x)` yang bisa disambung, `keluar()` yang mengambil dari depan, dan getter `panjang`.
```solve
class Antrean {
  #isi = [];
  masuk(x) {
    this.#isi.push(x);
    return this;
  }
  keluar() { return this.#isi.shift(); }
  get panjang() { return this.#isi.length; }
}
```
= (() => { const a = new Antrean().masuk("x").masuk("y"); return [a.keluar(), a.panjang]; })() ==> ["x",1]
= Object.keys(new Antrean()) ==> [] :: Isinya tidak terlihat dari luar
~ #isi :: Memakai isian rahasia
* `return this` membuat `masuk` bisa disambung.

## jl-warisan | Pewarisan dan komposisi | extends, super, mixin, dan kapan tidak memakainya. | 12 | inherit,mixins,classes
```run
class Produk {
  constructor(nama, harga) {
    this.nama = nama;
    this.harga = harga;
  }
  hargaAkhir() { return this.harga; }
  label() { return `${this.nama}: ${this.hargaAkhir()}`; }
}

class ProdukDiskon extends Produk {
  constructor(nama, harga, diskon) {
    super(nama, harga);
    this.diskon = diskon;
  }
  hargaAkhir() { return super.hargaAkhir() * (1 - this.diskon); }
}

const p = new ProdukDiskon("Kopi", 20000, 0.25);
console.log(p.label());
console.log(p instanceof ProdukDiskon, p instanceof Produk);
```
: extends :: Menghubungkan prototype anak ke prototype induk.
: super(…) :: Menjalankan constructor induk. Wajib sebelum memakai `this`.
: super.hargaAkhir() :: Memanggil method induk yang sudah ditimpa.
`label` ditulis di induk, tetapi memanggil `hargaAkhir` milik anak, karena `this` tetap objek anaknya. Ini disebut **polimorfisme**.
### Jebakan urutan isian
```run
class A {
  constructor() { console.log("A melihat", this.nama); }
}
class B extends A {
  nama = "B";
}
console.log("setelah selesai:", new B().nama);
```
Isian anak baru dipasang **setelah** `super()` selesai. Constructor induk belum bisa melihatnya.
### Mixin
```run
const BisaDisimpan = (Dasar) => class extends Dasar {
  simpan() { return `${this.nama} disimpan`; }
};
class Akun { nama = "Sabrina"; }
class AkunLengkap extends BisaDisimpan(Akun) {}
console.log(new AkunLengkap().simpan());
```
JavaScript hanya mengizinkan satu induk. Mixin menambahkan kemampuan dari beberapa sumber.
### Pilih komposisi lebih dulu
```run
const terbang = (x) => ({ terbang: () => `${x.nama} terbang` });
const berenang = (x) => ({ berenang: () => `${x.nama} berenang` });
function buatBebek(nama) {
  const x = { nama };
  return Object.assign(x, terbang(x), berenang(x));
}
const b = buatBebek("Kwek");
console.log(b.terbang(), "|", b.berenang());
```
Pewarisan menjawab “X **adalah** Y”. Komposisi menjawab “X **punya kemampuan** Y”. Pohon warisan yang dalam sulit diubah, jadi batasi satu atau dua tingkat.
! ReferenceError: Must call super constructor in derived class | `this` dipakai sebelum waktunya. | `super()` belum dipanggil. | Taruh `super(…)` di baris pertama constructor.
?? jl-warisan-bentuk | tulis | Bentuk dan luas | 45
Diberikan `Bentuk`. Buat `Persegi` (sisi) dan `Lingkaran` (r) yang mewarisinya dan menimpa `luas()`. Luas lingkaran dibulatkan dengan `Math.round`.
```start
class Bentuk {
  constructor(nama) { this.nama = nama; }
  luas() { return 0; }
  info() { return `${this.nama}: ${this.luas()}`; }
}
```
```solve
class Bentuk {
  constructor(nama) { this.nama = nama; }
  luas() { return 0; }
  info() { return `${this.nama}: ${this.luas()}`; }
}
class Persegi extends Bentuk {
  constructor(sisi) {
    super("Persegi");
    this.sisi = sisi;
  }
  luas() { return this.sisi ** 2; }
}
class Lingkaran extends Bentuk {
  constructor(r) {
    super("Lingkaran");
    this.r = r;
  }
  luas() { return Math.round(Math.PI * this.r ** 2); }
}
```
= new Persegi(4).info() ==> "Persegi: 16"
= new Lingkaran(2).info() ==> "Lingkaran: 13"
= new Persegi(1) instanceof Bentuk ==> true
* Constructor anak memanggil `super("Persegi")`.

# Koleksi dan iterasi
## jl-map-set | Map dan Set | Kapan lebih baik daripada objek dan array. | 10 | mapSet
```run
const stok = new Map([["kopi", 4], ["teh", 0]]);
stok.set("roti", 7);
console.log(stok.get("kopi"), stok.has("susu"), stok.size);
for (const [nama, n] of stok) console.log(nama, n);

const objek = { id: 1 };
stok.set(objek, "kunci boleh apa saja");
console.log(stok.get(objek));
```
: Map dibanding objek :: Kuncinya boleh bertipe apa saja, urutannya selalu urutan pemasangan, punya `size`, dan tidak mewarisi apa pun dari prototype.
### Set: tanpa kembaran
```run
const topping = new Set(["boba", "keju", "boba"]);
console.log(topping.size, topping.has("keju"));
console.log([...new Set([3, 1, 3, 2, 1])]);
```
`Set.has` jauh lebih cepat daripada `array.includes` untuk data besar, karena tidak memeriksa satu per satu.
### Operasi himpunan
```run
const a = new Set(["kopi", "teh", "roti"]);
const b = new Set(["teh", "kue"]);
console.log(a.intersection(b));
console.log(a.difference(b));
console.log(a.union(b).size, a.isSupersetOf(new Set(["kopi"])));
```
Method ini masuk standar pada ES2025.
### Kesamaan kunci
```run
const m = new Map();
m.set({ a: 1 }, "x");
console.log(m.get({ a: 1 }));
m.set(NaN, "bisa");
console.log(m.get(NaN));
```
Objek dibandingkan alamatnya. `{ a: 1 }` yang ditulis dua kali adalah dua kunci berbeda.
> `JSON.stringify` menghasilkan `{}` untuk `Map` dan `Set`. Ubah dulu dengan `[...m]` atau `Object.fromEntries(m)`.
! undefined dari map.kopi | `Map` tidak dibaca dengan titik. | Memakai `stok.kopi`. | Pakai `stok.get("kopi")`.
?? jl-map-hitung | tulis | Hitung kata | 40
Tulis `hitungKata(teks)` yang mengembalikan `Map` dari kata (huruf kecil) ke jumlah kemunculannya. Kata dipisah satu spasi.
```solve
function hitungKata(teks) {
  const hasil = new Map();
  for (const kata of teks.toLowerCase().split(" ")) {
    hasil.set(kata, (hasil.get(kata) ?? 0) + 1);
  }
  return hasil;
}
```
= [...hitungKata("Kopi teh kopi")] ==> [["kopi",2],["teh",1]]
= hitungKata("a") instanceof Map ==> true
* Ambil jumlah lama dengan `get`, dan pakai `?? 0`.
?? jl-map-unik | tulis | Buang kembaran menurut id | 40
Tulis `unik(daftar)` yang membuang objek dengan `id` yang sudah pernah muncul. Yang pertama dipertahankan.
```solve
function unik(daftar) {
  const pernah = new Set();
  return daftar.filter((x) => {
    if (pernah.has(x.id)) return false;
    pernah.add(x.id);
    return true;
  });
}
```
= unik([{ id: 1, n: "a" }, { id: 2, n: "b" }, { id: 1, n: "c" }]).map((x) => x.n) ==> ["a","b"]
* Simpan `id` yang sudah dilihat di `Set`.

## jl-iterator | Iterator dan iterable | Kontrak di balik for…of. | 13 | protocols,iterators
`for…of`, spread, destructuring, dan `Array.from` memakai satu kontrak yang sama. Objek apa pun yang memenuhinya bisa ditelusuri.
: Iterable :: Punya method `[Symbol.iterator]()` yang mengembalikan iterator.
: Iterator :: Punya method `next()` yang mengembalikan `{ value, done }`.
```run
const huruf = ["a", "b"][Symbol.iterator]();
console.log(huruf.next());
console.log(huruf.next());
console.log(huruf.next());
```
### Membuat sendiri
```run
const rentang = {
  dari: 1,
  sampai: 3,
  [Symbol.iterator]() {
    let n = this.dari;
    const akhir = this.sampai;
    return {
      next: () => (n <= akhir ? { value: n++, done: false } : { value: undefined, done: true }),
    };
  },
};
console.log([...rentang]);
for (const n of rentang) console.log(n);
const [satu, dua] = rentang;
console.log(satu, dua);
```
Setiap penelusuran membuat iterator **baru**, jadi `rentang` bisa ditelusuri berkali-kali.
### Malas itu bagus
Iterator menghasilkan nilai hanya saat diminta. Datanya tidak perlu ada di memori sekaligus, bahkan boleh tidak ada habisnya.
### Method bawaan iterator
```run
const kunci = new Map([["a", 1], ["b", 2], ["c", 3], ["d", 4]]).entries();
const hasil = kunci
  .filter(([, n]) => n % 2 === 0)
  .map(([k]) => k)
  .take(1)
  .toArray();
console.log(hasil);
```
Sejak ES2025, iterator punya `map`, `filter`, `take`, `drop`, dan lainnya. Berbeda dari array, setiap isi diproses satu per satu sampai akhir rantai, dan berhenti begitu cukup.
! TypeError: x is not iterable | Kontraknya tidak dipenuhi. | Objek biasa dipakai di `for…of` atau spread array. | Pakai `Object.entries(x)`, atau tambahkan `[Symbol.iterator]`.
?? jl-iterator-mundur | tulis | Menelusuri dari belakang | 55
Tulis `mundur(daftar)` yang mengembalikan iterable dari isi terakhir ke pertama, tanpa menyalin arraynya. Hasilnya harus bisa ditelusuri dua kali.
```solve
function mundur(daftar) {
  return {
    [Symbol.iterator]() {
      let i = daftar.length;
      return {
        next: () => (i > 0 ? { value: daftar[--i], done: false } : { value: undefined, done: true }),
      };
    },
  };
}
```
= [...mundur([1, 2, 3])] ==> [3,2,1]
= (() => { const m = mundur(["a", "b"]); return [[...m], [...m]]; })() ==> [["b","a"],["b","a"]] :: Bisa ditelusuri dua kali
!~ reverse :: Tidak memakai reverse
* Buat penghitung **di dalam** `[Symbol.iterator]()`.

## jl-generator | Generator | Fungsi yang bisa dijeda. | 13 | generators,iterators
Menulis iterator dengan tangan itu panjang. **Generator** melakukannya untukmu.
```run
function* langkah() {
  console.log("mulai");
  yield 1;
  console.log("lanjut");
  yield 2;
  return "selesai";
}
const g = langkah();
console.log(g.next());
console.log(g.next());
console.log(g.next());
```
: function* :: Tanda generator.
: yield 1 :: Memberikan nilai, lalu **berhenti di tempat** sampai diminta lagi.
: langkah() :: Belum menjalankan apa pun. Hanya membuat iteratornya.
### Barisan tanpa akhir
```run
function* bilangan(dari = 1) {
  while (true) yield dari++;
}
function* ambil(sumber, n) {
  let i = 0;
  if (n <= 0) return;
  for (const x of sumber) {
    yield x;
    if (++i >= n) return;
  }
}
console.log([...ambil(bilangan(10), 3)]);
```
`while (true)` tidak membuat macet, karena setiap `yield` menjedanya.
### Meneruskan ke generator lain
```run
function* telusuri(x) {
  yield x.nama;
  for (const anak of x.isi ?? []) yield* telusuri(anak);
}
const menu = { nama: "Menu", isi: [{ nama: "Minum", isi: [{ nama: "Kopi" }] }, { nama: "Makan" }] };
console.log([...telusuri(menu)]);
```
`yield*` menyerahkan giliran ke iterable lain sampai habis. Penelusuran pohon menjadi sangat pendek.
### Dua arah
```run
function* tanya() {
  const nama = yield "Siapa namamu?";
  const kota = yield `Halo ${nama}. Dari mana?`;
  return `${nama} dari ${kota}`;
}
const t = tanya();
console.log(t.next().value);
console.log(t.next("Sabrina").value);
console.log(t.next("Bandung").value);
```
Nilai yang dikirim lewat `next(x)` menjadi hasil dari `yield`. Sebelum ada `async/await`, pustaka memakai cara ini untuk kode asinkron.
> Generator hanya bisa ditelusuri **sekali**. Panggil fungsinya lagi untuk mengulang.
! Hasil spread kosong pada pemakaian kedua | Generatornya sudah habis. | Objek generator yang sama dipakai dua kali. | Panggil fungsi generatornya lagi.
?? jl-generator-potong | tulis | Potong per halaman | 45
Tulis generator `potong(daftar, n)` yang memberikan array berisi paling banyak `n` isi setiap kali.
```solve
function* potong(daftar, n) {
  for (let i = 0; i < daftar.length; i += n) yield daftar.slice(i, i + n);
}
```
= [...potong([1, 2, 3, 4, 5], 2)] ==> [[1,2],[3,4],[5]]
= [...potong([], 3)] ==> []
~ yield :: Memakai yield
* Melompatlah sejauh `n`, lalu `slice`.
?? jl-generator-fib | tulis | Fibonacci tanpa akhir | 45
Tulis generator `fib()` yang memberikan 0, 1, 1, 2, 3, 5, … tanpa akhir.
```solve
function* fib() {
  let [a, b] = [0, 1];
  while (true) {
    yield a;
    [a, b] = [b, a + b];
  }
}
```
= (() => { const f = fib(); return Array.from({ length: 8 }, () => f.next().value); })() ==> [0,1,1,2,3,5,8,13]
* Simpan dua angka terakhir, dan tukar dengan destructuring.

## jl-symbol | Symbol | Kunci unik dan pengait bahasa. | 8 | symbol,protocols
```run
const id = Symbol("id");
const akun = { nama: "Sabrina", [id]: 7 };
console.log(akun[id], Object.keys(akun), JSON.stringify(akun));
console.log(Symbol("a") === Symbol("a"));
console.log(Symbol.for("app") === Symbol.for("app"));
```
: Symbol("id") :: Selalu unik, walaupun keterangannya sama. Tidak mungkin bentrok dengan properti lain.
: Symbol.for("app") :: Symbol bersama yang dicari menurut nama.
Properti dengan kunci symbol tidak muncul di `Object.keys` atau JSON, tetapi **bukan** rahasia. `Object.getOwnPropertySymbols` tetap menemukannya.
### Symbol milik bahasa
JavaScript memakai symbol sebagai pengait, sehingga objekmu bisa mengatur perilaku bawaan.
: Symbol.iterator :: Dipakai `for…of` dan spread.
: Symbol.asyncIterator :: Dipakai `for await…of`.
: Symbol.toPrimitive :: Dipakai saat koersi.
: Symbol.hasInstance :: Dipakai `instanceof`.
: Symbol.toStringTag :: Dipakai `Object.prototype.toString`.
```run
class Genap {
  static [Symbol.hasInstance](n) { return n % 2 === 0; }
}
console.log(4 instanceof Genap, 5 instanceof Genap);

class Struk { get [Symbol.toStringTag]() { return "Struk"; } }
console.log(String(new Struk()));
```
! TypeError: Cannot convert a Symbol value to a string | Symbol tidak bisa disambung dengan teks. | Memakai `"id: " + simbol`. | Pakai `simbol.toString()` atau `simbol.description`.
?? jl-symbol-pohon | tulis | Playlist yang bisa ditelusuri | 40
Lengkapi class `Playlist` supaya `for…of` memberikan judul lagunya satu per satu.
```start
class Playlist {
  constructor(lagu) { this.lagu = lagu; }
  // Lengkapi di sini
}
```
```solve
class Playlist {
  constructor(lagu) { this.lagu = lagu; }
  *[Symbol.iterator]() {
    for (const x of this.lagu) yield x.judul;
  }
}
```
= [...new Playlist([{ judul: "A" }, { judul: "B" }])] ==> ["A","B"]
* Generator boleh menjadi method: `*[Symbol.iterator]() { … }`.
