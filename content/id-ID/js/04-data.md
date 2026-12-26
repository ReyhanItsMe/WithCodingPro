# Array
## js-array-dasar | Dasar array | Membuat, membaca, menambah, dan menghapus. | 10 | arrays,arrayRef
Array menyimpan banyak nilai secara berurutan. Posisi pertama bernomor 0.
```run
const menu = ["Kopi", "Teh", "Roti"];

console.log(menu[0]);
console.log(menu.length);
console.log(menu.at(-1));
console.log(menu[9]);
```
Membaca nomor yang tidak ada menghasilkan `undefined`, bukan kesalahan.
### Menambah dan menghapus
```run
const antrean = ["Ani", "Budi"];
antrean.push("Citra");         // tambah di akhir
antrean.unshift("Dewi");       // tambah di awal
console.log(antrean);
console.log(antrean.pop());    // ambil dari akhir
console.log(antrean.shift());  // ambil dari awal
console.log(antrean);
```
### Di tengah
```run
const hari = ["Senin", "Rabu", "Kamis"];
hari.splice(1, 0, "Selasa"); // di posisi 1, hapus 0, sisipkan
console.log(hari);
hari.splice(2, 1);           // di posisi 2, hapus 1
console.log(hari);
```
### Menyalin dan menggabung
```run
const a = [1, 2];
const b = [...a, 3, 4];
console.log(b, b.slice(1, 3));
console.log(a);
```
: [...a, 3, 4] :: Membuka isi `a` ke dalam array baru.
: slice(1, 3) :: Mengambil sebagian tanpa mengubah aslinya.
### Mengubah atau membuat baru
: Mengubah aslinya :: `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`.
: Membuat baru :: `slice`, `concat`, `map`, `filter`, `toSorted`, `toReversed`, `with`.
> `slice` dan `splice` mirip namanya. `slice` hanya mengambil, `splice` mengubah.
! undefined saat membaca array | Tidak ada isi di nomor itu. | Nomornya melewati akhir. Isi terakhir berada di `length - 1`. | Pakai `at(-1)` untuk yang terakhir.
?? js-array-dasar-tambah | tulis | Kelola antrean | 25
Pada `antrean`, tambahkan `"Citra"` di akhir, lalu hapus orang pertama. Tampilkan antreannya.
```start
const antrean = ["Ani", "Budi"];
// Lanjutkan di sini
```
```solve
const antrean = ["Ani", "Budi"];
antrean.push("Citra");
antrean.shift();
console.log(antrean);
```
= antrean ==> ["Budi","Citra"]
* `push` menambah di akhir.
* `shift` mengambil dari awal.
?? js-array-dasar-salin | perbaiki | Aslinya ikut berubah | 30
Fungsi ini mengubah daftar milik pemanggil. Kembalikan array **baru** tanpa menyentuh aslinya.
```start
function tambah(daftar, x) {
  daftar.push(x);
  return daftar;
}
```
```solve
function tambah(daftar, x) {
  return [...daftar, x];
}
```
= tambah([1, 2], 3) ==> [1,2,3]
= (() => { const asli = [1]; tambah(asli, 2); return asli; })() ==> [1] :: Daftar asli tidak berubah
* Buka isinya dengan `...` di dalam array baru.

## js-array | Mengolah daftar data | filter dan map. | 12 | arrayMethods,arrays
Dua pekerjaan paling umum: **memilih** sebagian isi, dan **mengubah** setiap isi.
```run
const harga = [5000, 12000, 8000];

const murah = harga.filter((h) => h < 10000);
const diskon = harga.map((h) => h * 0.9);

console.log(murah);
console.log(diskon);
console.log(harga);
```
: filter((h) => h < 10000) :: Menjalankan fungsi untuk setiap isi, dan menyimpan yang hasilnya benar.
: map((h) => h * 0.9) :: Menjalankan fungsi untuk setiap isi, dan mengumpulkan hasilnya. Panjangnya selalu sama.
Keduanya membuat array baru dan membiarkan data asal utuh.
### Daftar berisi objek
```run
const menu = [
  { nama: "Kopi", harga: 18000, ada: true },
  { nama: "Teh", harga: 10000, ada: false },
  { nama: "Roti", harga: 12000, ada: true },
];

const nama = menu
  .filter((m) => m.ada)
  .map((m) => m.nama);
console.log(nama);
```
Baca seperti kalimat: dari menu, ambil yang ada, lalu ambil namanya.
### Hanya menjalankan
```run
["a", "b"].forEach((x, i) => console.log(i, x));
```
`forEach` tidak menghasilkan apa-apa dan tidak bisa dihentikan. Kalau butuh `break`, pakai `for…of`.
```banding
const hasil = [];
harga.forEach((h) => hasil.push(h * 2));
---
const hasil = harga.map((h) => h * 2);
---
Kalau tujuannya array baru, `map` lebih pendek dan maksudnya jelas.
```
! TypeError: Cannot read properties of undefined | Kamu membaca isi dari sesuatu yang tidak ada. | Indeks melewati panjang array, atau data belum terisi. | Cetak array dan panjangnya sebelum baris yang error.
! TypeError: data.map is not a function | `data` bukan array. | Data berupa objek atau teks. | Cek dengan `Array.isArray(data)`.
! map menghasilkan [undefined, undefined] | Fungsinya tidak mengembalikan nilai. | Memakai `{ }` tanpa `return`. | Tambahkan `return` atau hapus kurung kurawalnya.
?? js-fill-filter | isi | Pilih tugas yang selesai | 20
Isi nama method untuk mengambil tugas yang sudah selesai saja.
```start
const tugas = [
  { nama: "HTML", selesai: true },
  { nama: "CSS", selesai: false },
  { nama: "JS", selesai: true },
];
const beres = tugas.___((t) => t.selesai);
console.log(beres.length);
```
```solve
const tugas = [
  { nama: "HTML", selesai: true },
  { nama: "CSS", selesai: false },
  { nama: "JS", selesai: true },
];
const beres = tugas.filter((t) => t.selesai);
console.log(beres.length);
```
$ 2
* Method ini menyaring item.
?? js-fix-indeks | perbaiki | Item terakhir hilang | 30
Fungsi harus mengembalikan item terakhir, tetapi hasilnya undefined.
```start
function terakhir(daftar) {
  return daftar[daftar.length];
}
```
```solve
function terakhir(daftar) {
  return daftar[daftar.length - 1];
}
```
= terakhir(["a", "b", "c"]) ==> "c" :: Item terakhir dari a, b, c adalah c
= terakhir([9]) ==> 9 :: Berlaku juga untuk satu item
* Array dengan 3 item punya indeks 0, 1, 2.
?? js-array-daftar | tulis | Daftar harga | 35
Tulis fungsi `daftarMurah(menu, batas)` yang mengembalikan **nama** menu dengan harga paling banyak `batas`.
```solve
function daftarMurah(menu, batas) {
  return menu.filter((m) => m.harga <= batas).map((m) => m.nama);
}
```
= daftarMurah([{ nama: "Kopi", harga: 18000 }, { nama: "Teh", harga: 10000 }], 10000) ==> ["Teh"]
= daftarMurah([], 5000) ==> []
* Saring dulu, baru ambil namanya.

## js-array-cari | Mencari dan memeriksa | find, some, every, dan includes. | 8 | arrayMethods,arrayRef
```run
const menu = [
  { id: 1, nama: "Kopi", stok: 4 },
  { id: 2, nama: "Teh", stok: 0 },
];

console.log(menu.find((m) => m.id === 2));
console.log(menu.find((m) => m.id === 9));
console.log(menu.findIndex((m) => m.nama === "Teh"));
console.log(menu.some((m) => m.stok === 0));
console.log(menu.every((m) => m.stok > 0));
console.log(["a", "b"].includes("b"));
```
: find :: Isi **pertama** yang cocok, atau `undefined`.
: findIndex :: Nomornya, atau `-1`.
: some :: Adakah minimal satu yang cocok?
: every :: Apakah semuanya cocok? Array kosong menghasilkan `true`.
: includes :: Apakah nilai ini ada? Untuk angka dan teks.
Semua berhenti begitu jawabannya pasti, jadi lebih hemat daripada `filter`.
```banding
const ada = menu.filter((m) => m.id === 2).length > 0;
---
const ada = menu.some((m) => m.id === 2);
---
`filter` memeriksa semua isi dan membuat array baru, padahal yang dibutuhkan hanya ya atau tidak.
```
### Hasil find bisa kosong
```run
const menu = [{ id: 1, nama: "Kopi" }];
const pilihan = menu.find((m) => m.id === 5);
console.log(pilihan?.nama ?? "Tidak ditemukan");
```
`?.` berhenti dengan aman kalau di kirinya `null` atau `undefined`.
! TypeError: Cannot read properties of undefined (reading 'nama') | Yang dicari tidak ditemukan. | Hasil `find` langsung dipakai. | Periksa dulu, atau pakai `?.`.
?? js-array-cari-id | tulis | Cari menurut nomor | 25
Tulis fungsi `namaMenu(menu, id)` yang mengembalikan nama menu, atau `"Tidak ada"` kalau tidak ditemukan.
```solve
function namaMenu(menu, id) {
  return menu.find((m) => m.id === id)?.nama ?? "Tidak ada";
}
```
= namaMenu([{ id: 1, nama: "Kopi" }], 1) ==> "Kopi"
= namaMenu([{ id: 1, nama: "Kopi" }], 7) ==> "Tidak ada"
* Pakai `find`.
* Sambung dengan `?.nama` dan `??`.
?? js-array-cari-semua | ganti | Semua harus lunas | 20
Fungsi ini benar kalau **salah satu** lunas. Ganti method-nya supaya **semua** harus lunas.
```start
const semuaLunas = (daftar) => daftar.some((x) => x.lunas);
```
```solve
const semuaLunas = (daftar) => daftar.every((x) => x.lunas);
```
= semuaLunas([{ lunas: true }, { lunas: false }]) ==> false
= semuaLunas([{ lunas: true }, { lunas: true }]) ==> true
* Dalam bahasa Inggris, “setiap” adalah *every*.

## js-array-urut | Mengurutkan dan meringkas | sort dan reduce. | 12 | arrayMethods,arrayRef
### Mengurutkan
```run
console.log([10, 9, 100, 1].toSorted());
console.log([10, 9, 100, 1].toSorted((a, b) => a - b));
console.log([10, 9, 100, 1].toSorted((a, b) => b - a));
```
Tanpa fungsi, isinya dibandingkan sebagai **teks**. Karena itu `100` muncul sebelum `9`.
: (a, b) => a - b :: Hasil negatif berarti `a` lebih dulu, positif berarti `b` lebih dulu, dan 0 berarti setara.
: sort() :: Sama, tetapi mengubah array aslinya.
: toSorted() :: Membuat array baru. Tersedia sejak ES2023.
```run
const menu = [{ nama: "teh", harga: 10000 }, { nama: "Kopi", harga: 18000 }, { nama: "Roti", harga: 10000 }];
const urut = menu.toSorted((a, b) => a.harga - b.harga || a.nama.localeCompare(b.nama, "id"));
console.log(urut.map((m) => m.nama));
```
Kalau harganya sama, hasil pengurangannya 0, lalu `||` melanjutkan ke perbandingan nama.
### Meringkas dengan reduce
```run
const harga = [18000, 10000, 5000];
const total = harga.reduce((jumlah, h) => jumlah + h, 0);
console.log(total);
```
: jumlah :: Hasil sementara dari putaran sebelumnya.
: h :: Isi yang sedang diproses.
: 0 :: Nilai awal. Selalu tulis, karena array kosong tanpa nilai awal menghasilkan kesalahan.
```run
const pesanan = ["Kopi", "Teh", "Kopi", "Kopi"];
const hitungan = pesanan.reduce((hasil, nama) => {
  hasil[nama] = (hasil[nama] ?? 0) + 1;
  return hasil;
}, {});
console.log(hitungan);
```
### Mengelompokkan
```run
const menu = [{ nama: "Kopi", jenis: "minum" }, { nama: "Roti", jenis: "makan" }, { nama: "Teh", jenis: "minum" }];
const grup = Object.groupBy(menu, (m) => m.jenis);
console.log(Object.keys(grup), grup.minum.length);
```
> `reduce` bisa mengerjakan apa saja, tetapi cepat menjadi sulit dibaca. Kalau butuh lebih dari dua baris, `for…of` sering lebih jelas.
! TypeError: Reduce of empty array with no initial value | Tidak ada isi untuk memulai. | Nilai awal tidak ditulis, dan arraynya kosong. | Tambahkan nilai awal sebagai argumen kedua.
! Angka terurut 1, 10, 100, 9 | Diurutkan sebagai teks. | `sort()` dipanggil tanpa fungsi. | Tambahkan `(a, b) => a - b`.
?? js-array-urut-harga | perbaiki | Urutan yang aneh | 25
Urutkan dari yang terkecil sebagai **angka**.
```start
const urutkan = (angka) => angka.toSorted();
```
```solve
const urutkan = (angka) => angka.toSorted((a, b) => a - b);
```
= urutkan([10, 9, 100, 1]) ==> [1,9,10,100]
* Beri fungsi pembanding.
?? js-array-urut-total | tulis | Total keranjang | 35
Tulis fungsi `totalKeranjang(isi)` yang menjumlahkan `harga * jumlah` dari setiap barang dengan `reduce`.
```solve
function totalKeranjang(isi) {
  return isi.reduce((total, x) => total + x.harga * x.jumlah, 0);
}
```
= totalKeranjang([{ harga: 18000, jumlah: 2 }, { harga: 5000, jumlah: 1 }]) ==> 41000
= totalKeranjang([]) ==> 0
~ .reduce( :: Memakai reduce
* Jangan lupa nilai awal `0`.

# Objek
## js-objek | Dasar objek | Data dengan nama. | 10 | objects
Array cocok untuk daftar. **Objek** cocok untuk satu hal dengan banyak keterangan.
```run
const menu = {
  nama: "Es kopi susu",
  harga: 18000,
  "kode-rasa": "gula aren",
};

console.log(menu.nama);
console.log(menu["kode-rasa"]);
console.log(menu.stok);
```
: nama: "Es kopi susu" :: Satu **properti**: nama dan nilainya.
: menu.nama :: Membaca dengan titik.
: menu["kode-rasa"] :: Membaca dengan kurung siku. Wajib kalau namanya bukan nama variabel yang sah.
: menu.stok :: Properti yang tidak ada menghasilkan `undefined`.
### Nama yang disimpan di variabel
```run
const bahasa = { id: "Halo", en: "Hello" };
const pilihan = "en";
console.log(bahasa[pilihan]);
console.log(bahasa.pilihan);
```
Titik mencari properti yang benar-benar bernama `pilihan`. Kurung siku memakai isi variabelnya.
### Mengubah, menambah, menghapus
```run
const akun = { nama: "Sabrina" };
akun.umur = 20;
akun.nama = "Sabrina Putri";
delete akun.umur;
console.log(akun, "nama" in akun, "umur" in akun);
```
### Method
```run
const kedai = {
  nama: "Kedai Sabrina",
  menu: ["Kopi", "Teh"],
  sapa() {
    return `Selamat datang di ${this.nama}`;
  },
};
console.log(kedai.sapa());
console.log(kedai.menu.length);
```
Fungsi di dalam objek disebut **method**. `this` menunjuk objek di depan titik saat method dipanggil.
### Singkatan
```run
const nama = "Teh";
const harga = 10000;
console.log({ nama, harga });
```
! TypeError: Cannot read properties of undefined (reading 'kota') | Kamu masuk terlalu dalam. | `akun.alamat` belum ada, lalu `.kota` dibaca. | Pakai `akun.alamat?.kota`.
?? js-objek-buat | tulis | Data produk | 20
Buat objek `produk` dengan `nama` berisi `"Kopi"`, `harga` berisi `18000`, dan `ada` berisi `true`.
```solve
const produk = {
  nama: "Kopi",
  harga: 18000,
  ada: true,
};
```
= produk ==> {"nama":"Kopi","harga":18000,"ada":true}
* Pisahkan setiap properti dengan koma.
?? js-objek-kunci | perbaiki | Kunci dari variabel | 25
`ambil(akun, "nama")` menghasilkan `undefined`. Perbaiki cara membacanya.
```start
function ambil(objek, kunci) {
  return objek.kunci;
}
```
```solve
function ambil(objek, kunci) {
  return objek[kunci];
}
```
= ambil({ nama: "Sabrina" }, "nama") ==> "Sabrina"
= ambil({ umur: 20 }, "umur") ==> 20
* Titik tidak membaca isi variabel.

## js-objek-telusur | Menelusuri objek | keys, values, entries, dan optional chaining. | 9 | objects,chaining
```run
const stok = { kopi: 4, teh: 0, roti: 7 };

console.log(Object.keys(stok));
console.log(Object.values(stok));
console.log(Object.entries(stok));

for (const [nama, jumlah] of Object.entries(stok)) {
  console.log(`${nama}: ${jumlah}`);
}
```
Ketiganya menghasilkan array, jadi semua kemampuan array bisa dipakai.
### Mengolah lalu menyusun kembali
```run
const harga = { kopi: 18000, teh: 10000 };
const naik = Object.fromEntries(
  Object.entries(harga).map(([nama, h]) => [nama, h + 1000]),
);
console.log(naik);
```
### Membaca bertingkat dengan aman
```run
const akun = { nama: "Sabrina", alamat: null };
console.log(akun.alamat?.kota);
console.log(akun.alamat?.kota ?? "Belum diisi");
console.log(akun.sapa?.());
```
: a?.b :: Berhenti dengan `undefined` kalau `a` adalah `null` atau `undefined`.
: a?.[0] :: Untuk array dan nama dari variabel.
: a?.() :: Memanggil hanya kalau fungsinya ada.
> Jangan menaburkan `?.` di mana-mana. Kalau sesuatu seharusnya selalu ada, kesalahan yang jelas lebih baik daripada `undefined` yang diam.
! Urutan isi objek berubah | Kunci berupa bilangan bulat selalu diurutkan di depan. | Memakai angka sebagai kunci dan berharap urutannya tetap. | Pakai array atau `Map`.
?? js-objek-habis | tulis | Yang sudah habis | 35
Tulis fungsi `habis(stok)` yang mengembalikan array nama dengan jumlah `0`.
```solve
function habis(stok) {
  return Object.entries(stok).filter(([, jumlah]) => jumlah === 0).map(([nama]) => nama);
}
```
= habis({ kopi: 4, teh: 0, roti: 0 }) ==> ["teh","roti"]
= habis({ kopi: 1 }) ==> []
* Mulai dari `Object.keys` atau `Object.entries`.
* Saring yang jumlahnya `0`.
?? js-objek-aman | ganti | Alamat yang kosong | 20
Akun tanpa alamat membuat program berhenti. Buat pembacaannya aman, dan hasilkan `"-"` kalau kotanya tidak ada.
```start
const kota = (akun) => akun.alamat.kota;
```
```solve
const kota = (akun) => akun.alamat?.kota ?? "-";
```
= kota({ alamat: { kota: "Bandung" } }) ==> "Bandung"
= kota({}) ==> "-"
* Pakai `?.`, lalu `??`.

## js-destruktur | Destructuring dan spread | Membongkar dan menyusun data. | 10 | destructuring,spread
**Destructuring** mengeluarkan isi objek atau array langsung ke variabel.
```run
const menu = { nama: "Kopi", harga: 18000, info: { rasa: "pahit" } };

const { nama, harga } = menu;
const { stok = 0, info: { rasa } } = menu;
const { nama: judul } = menu;
console.log(nama, harga, stok, rasa, judul);
```
: { nama, harga } :: Mengambil properti dengan nama yang sama.
: stok = 0 :: Nilai cadangan kalau propertinya `undefined`.
: info: { rasa } :: Masuk ke objek di dalamnya.
: nama: judul :: Mengambil `nama`, tetapi menyimpannya sebagai `judul`.
### Array
```run
const [pertama, , ketiga = "-"] = ["a", "b"];
const [kepala, ...sisa] = [1, 2, 3];
console.log(pertama, ketiga, kepala, sisa);
```
### Di parameter
```run
const kartu = ({ nama, harga }) => `${nama}: Rp${harga}`;
console.log(kartu({ nama: "Teh", harga: 10000, stok: 5 }));
```
### Spread
```run
const dasar = { gula: "normal", es: true };
const pesanan = { ...dasar, gula: "sedikit", menu: "Kopi" };
console.log(pesanan);

const { es, ...tanpaEs } = pesanan;
console.log(tanpaEs);
console.log(Math.max(...[3, 9, 4]));
```
Properti yang ditulis belakangan menang. Karena itu nilai bawaan ditaruh di depan.
```banding
const hasil = { ...pilihan, warna: "gray" };
---
const hasil = { warna: "gray", ...pilihan };
---
Di versi pertama, `"gray"` selalu menimpa pilihan pengguna.
```
! TypeError: Cannot destructure property 'nama' of 'undefined' | Tidak ada objek untuk dibongkar. | Data belum datang, atau argumennya tidak dikirim. | Beri cadangan: `const { nama } = data ?? {}`.
?? js-destruktur-bawaan | perbaiki | Pilihan yang diabaikan | 25
Pilihan pengguna selalu tertimpa. Perbaiki urutannya.
```start
const atur = (pilihan) => ({ ...pilihan, tema: "terang", ukuran: 16 });
```
```solve
const atur = (pilihan) => ({ tema: "terang", ukuran: 16, ...pilihan });
```
= atur({ tema: "gelap" }).tema ==> "gelap"
= atur({}).ukuran ==> 16
* Yang ditulis belakangan menang.
?? js-destruktur-tanpa | tulis | Buang sandi | 30
Tulis fungsi `aman(akun)` yang mengembalikan semua isi akun **kecuali** `sandi`, tanpa mengubah aslinya.
```solve
function aman({ sandi, ...sisa }) {
  return sisa;
}
```
= aman({ nama: "Sabrina", sandi: "123" }) ==> {"nama":"Sabrina"}
= (() => { const a = { nama: "R", sandi: "1" }; aman(a); return a.sandi; })() ==> "1" :: Akun asli tetap utuh
* Pisahkan `sandi`, dan kumpulkan lainnya dengan `...`.

## js-referensi | Nilai dan referensi | Mengapa salinanmu ikut berubah. | 10 | objectCopy,data
Tipe primitif disalin **nilainya**. Objek dan array disalin **alamatnya**.
```run
let a = 5;
let b = a;
b = 9;
console.log(a, b);

const x = { nilai: 5 };
const y = x;
y.nilai = 9;
console.log(x.nilai, y.nilai);
```
Bayangkan `x` dan `y` sebagai dua kertas dengan alamat rumah yang sama. Mengecat rumahnya lewat `y` terlihat juga dari `x`.
### Fungsi juga menerima alamat
```run
function naikkan(menu) {
  menu.harga += 1000;
}
const kopi = { nama: "Kopi", harga: 18000 };
naikkan(kopi);
console.log(kopi.harga);
```
### Menyalin satu tingkat
```run
const asli = { nama: "Kopi", info: { rasa: "pahit" } };
const salin = { ...asli };
salin.nama = "Teh";
salin.info.rasa = "manis";
console.log(asli);
```
`nama` aman, tetapi `info` masih alamat yang sama. Ini disebut **shallow copy**.
### Menyalin sampai dalam
```run
const asli = { nama: "Kopi", info: { rasa: "pahit" } };
const salin = structuredClone(asli);
salin.info.rasa = "manis";
console.log(asli.info.rasa);
```
`structuredClone` menyalin semua tingkat, termasuk tanggal, `Map`, dan objek melingkar. Fungsi tidak bisa disalin.
### Mengubah tanpa menyentuh aslinya
```run
const keranjang = [{ id: 1, jumlah: 1 }, { id: 2, jumlah: 1 }];
const baru = keranjang.map((x) => (x.id === 2 ? { ...x, jumlah: x.jumlah + 1 } : x));
console.log(keranjang[1].jumlah, baru[1].jumlah);
```
Pola ini dipakai di mana-mana, termasuk di React. Hanya objek yang berubah yang dibuat ulang.
! Data berubah padahal tidak kuubah | Ada nama lain yang menunjuk objek yang sama. | Objek disalin dengan `=`. | Salin dengan `{ ...x }`, `[...x]`, atau `structuredClone(x)`.
?? js-referensi-harga | perbaiki | Harga asli berubah | 30
Fungsi ini mengubah menu aslinya. Kembalikan objek baru dengan harga yang sudah dipotong 10%.
```start
function diskon(menu) {
  menu.harga = menu.harga * 0.9;
  return menu;
}
```
```solve
function diskon(menu) {
  return { ...menu, harga: menu.harga * 0.9 };
}
```
= diskon({ nama: "Kopi", harga: 20000 }) ==> {"nama":"Kopi","harga":18000}
= (() => { const m = { harga: 20000 }; diskon(m); return m.harga; })() ==> 20000 :: Menu asli tidak berubah
* Buka isi `menu` di objek baru, lalu timpa harganya.
?? js-referensi-dalam | ganti | Salin sampai dalam | 25
`salin` hanya menyalin satu tingkat. Ganti supaya objek di dalamnya ikut tersalin.
```start
const salin = (data) => ({ ...data });
```
```solve
const salin = (data) => structuredClone(data);
```
= (() => { const a = { x: { n: 1 } }; salin(a).x.n = 9; return a.x.n; })() ==> 1 :: Objek di dalam ikut disalin
* Ada fungsi bawaan yang menyalin seluruhnya.

# Bekal pemula
## js-json | JSON | Menyimpan dan bertukar data sebagai teks. | 8 | json
**JSON** adalah cara menulis data sebagai teks. Hampir semua layanan di internet memakainya.
```run
const akun = { nama: "Sabrina", umur: 20, hobi: ["kopi"], catatan: undefined };

const teks = JSON.stringify(akun);
console.log(teks);
console.log(typeof teks);

const kembali = JSON.parse(teks);
console.log(kembali.nama);
```
: JSON.stringify(x) :: Dari data JavaScript menjadi teks.
: JSON.parse(teks) :: Dari teks menjadi data JavaScript.
### Aturan penulisannya
- Nama properti wajib memakai kutip ganda.
- Tidak boleh ada koma di akhir, dan tidak boleh ada komentar.
- `undefined` dan fungsi dibuang. `Date` menjadi teks.
### Dibuat rapi
```run
console.log(JSON.stringify({ nama: "Kopi", harga: 18000 }, null, 2));
```
### Teks yang rusak
```run
function baca(teks) {
  try {
    return JSON.parse(teks);
  } catch {
    return null;
  }
}
console.log(baca('{"a": 1}'));
console.log(baca("{a: 1}"));
```
`try` mencoba, dan `catch` menangani kalau gagal. Selalu siapkan ini untuk data dari luar.
! SyntaxError: Unexpected token … is not valid JSON | Teksnya bukan JSON yang sah. | Kutip tunggal, koma di akhir, atau server mengirim HTML. | Tampilkan teks aslinya sebelum di-parse.
! [object Object] | Objek diubah menjadi teks begitu saja. | Objek disambung dengan `+`. | Pakai `JSON.stringify`.
?? js-json-salin | tulis | Simpan dan baca | 25
Tulis fungsi `simpan(data)` yang mengubah data menjadi teks JSON, dan `muat(teks)` yang mengembalikannya.
```solve
const simpan = (data) => JSON.stringify(data);
const muat = (teks) => JSON.parse(teks);
```
= simpan({ a: 1 }) ==> "{\"a\":1}"
= muat("[1,2]") ==> [1,2]
* `stringify` untuk menjadi teks, `parse` untuk membacanya.

## js-tanggal | Tanggal dan waktu | Membuat, membaca, dan menampilkan tanggal. | 9 | date,dates
```run
const hari = new Date(2026, 7, 17, 10, 30);
console.log(hari.getFullYear(), hari.getMonth(), hari.getDate());
console.log(hari.getDay());
```
: new Date() :: Waktu saat ini.
: new Date(2026, 7, 17) :: Tahun, bulan, tanggal. **Bulan dimulai dari 0**, jadi 7 berarti Agustus.
: getMonth() :: 0 sampai 11.
: getDay() :: Hari dalam minggu. 0 berarti Minggu, dan 1 berarti Senin.
### Menampilkan
```run
const hari = new Date(2026, 7, 17);
console.log(hari.toLocaleDateString("id-ID", { dateStyle: "full" }));
console.log(hari.toLocaleDateString("id-ID", { day: "numeric", month: "short" }));
```
### Menghitung selisih
```run
const mulai = new Date(2026, 0, 1);
const akhir = new Date(2026, 0, 31);
const sehari = 24 * 60 * 60 * 1000;
console.log(Math.round((akhir - mulai) / sehari));

const nanti = new Date(2026, 0, 30);
nanti.setDate(nanti.getDate() + 5);
console.log(nanti.getMonth() + 1, nanti.getDate());
```
Mengurangkan dua tanggal menghasilkan **milidetik**. Tanggal yang berlebih otomatis pindah ke bulan berikutnya.
> `new Date("2026-08-17")` dibaca sebagai tengah malam UTC, sedangkan `new Date(2026, 7, 17)` memakai waktu perangkat. Bedanya bisa membuat tanggal mundur sehari di sebagian negara.
Pengganti `Date` yang lebih rapi bernama **Temporal**. Ia baru tersedia di semua browser utama sejak Desember 2026, dan dibahas di JavaScript Lanjutan.
! Bulan meleset satu | Bulan dihitung dari 0. | Menulis 8 untuk Agustus. | Kurangi satu, atau pakai teks tanggal lengkap dengan jam.
! Invalid Date | Teks tanggalnya tidak dimengerti. | Memakai bentuk seperti `17/08/2026`. | Pakai bentuk `2026-08-17T00:00`.
?? js-tanggal-selisih | tulis | Berapa hari lagi | 35
Tulis fungsi `selisihHari(a, b)` yang menerima dua `Date` dan mengembalikan jumlah hari dari `a` ke `b`.
```solve
function selisihHari(a, b) {
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}
```
= selisihHari(new Date(2026, 0, 1), new Date(2026, 0, 11)) ==> 10
= selisihHari(new Date(2026, 1, 28), new Date(2026, 2, 1)) ==> 1
* Kurangkan, lalu bagi dengan jumlah milidetik sehari.

## js-debug | Membaca kesalahan | Cara mencari sebabnya, bukan menebak. | 9 | wrong,errors
Pesan kesalahan terdiri dari tiga bagian: **jenis**, **penjelasan**, dan **letak**.
```run
const akun = { nama: "Sabrina" };
console.log("sebelum");
console.log(akun.alamat.kota);
console.log("sesudah");
```
Baris terakhir tidak berjalan. Program berhenti di kesalahan pertama yang tidak ditangani.
: SyntaxError :: Penulisannya salah. Tidak ada satu baris pun yang berjalan.
: ReferenceError :: Nama yang dipakai tidak ada.
: TypeError :: Nilainya ada, tetapi tidak bisa dipakai seperti itu.
: RangeError :: Angkanya di luar batas yang diizinkan.
### Langkah mencari
1. Baca pesannya sampai selesai, lalu buka barisnya.
2. Tampilkan nilai tepat **sebelum** baris itu: `console.log({ akun })`.
3. Bandingkan dengan yang kamu harapkan.
4. Mundur sampai menemukan tempat nilainya mulai salah.
5. Perbaiki satu hal, lalu coba lagi.
### Alat konsol lain
```run
console.table([{ nama: "Kopi", harga: 18000 }, { nama: "Teh", harga: 10000 }]);
console.assert(1 === 2, "Seharusnya sama");
console.count("dipanggil");
console.count("dipanggil");
```
### Berhenti di tengah jalan
Tulis `debugger;` di kode, lalu buka alat pengembang browser. Program berhenti di baris itu, dan kamu bisa melihat semua variabel serta maju satu baris setiap kali.
### Kesalahan yang diam
Program tanpa pesan kesalahan belum tentu benar. Uji dengan masukan yang tidak biasa: teks kosong, angka 0, angka negatif, dan daftar kosong.
! TypeError: x is not a function | Yang dipanggil bukan fungsi. | Salah nama, atau kelebihan `()`. | Tampilkan `typeof x`.
! RangeError: Maximum call stack size exceeded | Fungsi memanggil dirinya tanpa henti. | Tidak ada syarat berhenti. | Tambahkan syarat yang mengakhiri pemanggilan.
?? js-debug-rata | perbaiki | Daftar kosong | 30
`rata([])` menghasilkan `NaN`. Buat hasilnya `0` untuk daftar kosong.
```start
function rata(angka) {
  let total = 0;
  for (const x of angka) total += x;
  return total / angka.length;
}
```
```solve
function rata(angka) {
  if (angka.length === 0) return 0;
  let total = 0;
  for (const x of angka) total += x;
  return total / angka.length;
}
```
= rata([]) ==> 0
= rata([80, 90]) ==> 85
* 0 dibagi 0 adalah `NaN`.
* Tangani daftar kosong di baris pertama.
?? js-debug-tiga | perbaiki | Tiga kesalahan | 35
Fungsi ini seharusnya menghitung total barang yang tersedia. Ada tiga kesalahan.
```start
function total(barang) {
  const hasil = 0;
  for (const x in barang) {
    if (x.ada = true) hasil += x.harga;
  }
  return hasil;
}
```
```solve
function total(barang) {
  let hasil = 0;
  for (const x of barang) {
    if (x.ada === true) hasil += x.harga;
  }
  return hasil;
}
```
= total([{ ada: true, harga: 5 }, { ada: false, harga: 9 }, { ada: true, harga: 2 }]) ==> 7
= total([]) ==> 0
* Apakah `hasil` berubah?
* `in` atau `of`?
* `=` atau `===`?

## js-kasir | Latihan akhir: kasir | Menggabungkan semua yang sudah kamu pelajari. | 15 | tutorial,reference
Kita menyusun program kasir kecil. Perhatikan cara masalah besar dipecah menjadi beberapa fungsi pendek.
```run
const MENU = [
  { kode: "K1", nama: "Es kopi", harga: 18000 },
  { kode: "T1", nama: "Teh jahe", harga: 10000 },
  { kode: "R1", nama: "Roti bakar", harga: 12000 },
];

const cari = (kode) => MENU.find((m) => m.kode === kode);

function buatBaris({ kode, jumlah = 1 }) {
  const menu = cari(kode);
  if (!menu) return null;
  return { ...menu, jumlah, subtotal: menu.harga * jumlah };
}

function hitung(pesanan, { anggota = false } = {}) {
  const baris = pesanan.map(buatBaris).filter(Boolean);
  const total = baris.reduce((n, x) => n + x.subtotal, 0);
  const potongan = anggota && total >= 50000 ? total * 0.1 : 0;
  return { baris, total, potongan, bayar: total - potongan };
}

function struk({ baris, potongan, bayar }) {
  const isi = baris.map((x) => `${x.jumlah} x ${x.nama} = ${x.subtotal}`);
  if (potongan) isi.push(`Potongan = ${potongan}`);
  return [...isi, `Bayar = ${bayar}`].join("\n");
}

const pesanan = [{ kode: "K1", jumlah: 2 }, { kode: "R1", jumlah: 2 }, { kode: "X9" }];
console.log(struk(hitung(pesanan, { anggota: true })));
```
: cari :: Satu tugas: menemukan menu.
: buatBaris :: Mengubah pesanan menjadi baris struk. Kode yang tidak dikenal menjadi `null`.
: filter(Boolean) :: Membuang `null` dan nilai falsy lain.
: hitung :: Semua hitungan, tanpa menampilkan apa pun.
: struk :: Semua tampilan, tanpa menghitung.
Karena hitungan dan tampilan terpisah, kamu bisa menguji `hitung` sendiri, atau menampilkan struk di halaman web tanpa mengubah rumusnya.
### Kembangkan sendiri
- Tambahkan pajak.
- Tolak jumlah yang nol atau negatif.
- Hitung kembalian.
### Setelah ini
Buka **JavaScript Lanjutan**: mengubah halaman dengan DOM, closure, `this`, promise, dan cara kerja mesin JavaScript.
! Total menjadi NaN | Ada baris tanpa harga atau jumlah. | Kode menu tidak ditemukan, tetapi tetap dihitung. | Saring hasil yang kosong sebelum menjumlah.
?? js-kasir-kembalian | tulis | Kembalian | 45
Tulis fungsi `kembalian(bayar, uang)`. Kalau uangnya kurang, kembalikan `null`. Kalau cukup, kembalikan array pecahan dari yang terbesar. Pecahannya `50000`, `20000`, `10000`, `5000`, `2000`, `1000`.
```start
const PECAHAN = [50000, 20000, 10000, 5000, 2000, 1000];

function kembalian(bayar, uang) {
  // Lengkapi di sini
}
```
```solve
const PECAHAN = [50000, 20000, 10000, 5000, 2000, 1000];

function kembalian(bayar, uang) {
  let sisa = uang - bayar;
  if (sisa < 0) return null;
  const hasil = [];
  for (const p of PECAHAN) {
    while (sisa >= p) {
      hasil.push(p);
      sisa -= p;
    }
  }
  return hasil;
}
```
= kembalian(18000, 50000) ==> [20000,10000,2000]
= kembalian(10000, 10000) ==> []
= kembalian(20000, 10000) ==> null
= kembalian(6000, 10000) ==> [2000,2000]
* Hitung sisanya dulu.
* Untuk setiap pecahan, ulangi selama sisanya masih cukup.
?? js-kasir-laris | tulis | Menu terlaris | 45
Tulis fungsi `terlaris(pesanan)` yang menerima array nama menu, dan mengembalikan nama yang paling sering muncul. Untuk array kosong, kembalikan `null`.
```solve
function terlaris(pesanan) {
  const hitungan = {};
  for (const nama of pesanan) hitungan[nama] = (hitungan[nama] ?? 0) + 1;
  const urut = Object.entries(hitungan).toSorted((a, b) => b[1] - a[1]);
  return urut[0]?.[0] ?? null;
}
```
= terlaris(["Kopi", "Teh", "Kopi"]) ==> "Kopi"
= terlaris(["Roti"]) ==> "Roti"
= terlaris([]) ==> null
* Hitung dulu jumlah setiap nama di sebuah objek.
* Urutkan `Object.entries` dari yang terbanyak.
