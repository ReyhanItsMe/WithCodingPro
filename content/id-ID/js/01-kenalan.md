# Kenalan dengan JavaScript
## js-kenalan | Apa itu JavaScript | Bahasa yang membuat halaman bisa bereaksi. | 7 | intro,what
HTML memberi isi, CSS memberi tampilan, dan JavaScript memberi **perilaku**. JavaScript adalah bahasa pemrograman: kamu menulis perintah, lalu komputer menjalankannya satu per satu dari atas ke bawah.
```run
console.log("Halo, dunia");
console.log(2 + 3);
```
: console.log( ) :: Perintah untuk menampilkan sesuatu di konsol. Ini alat pertamamu untuk melihat isi program.
: "Halo, dunia" :: Teks. Selalu diapit tanda kutip.
: 2 + 3 :: Dihitung lebih dulu, lalu hasilnya ditampilkan.
: ; :: Titik koma mengakhiri satu perintah.
### Dipakai untuk apa
- Menu yang membuka, formulir yang diperiksa, dan data yang dimuat tanpa pindah halaman.
- Server, dengan Node.js, Deno, atau Bun.
- Aplikasi HP dan desktop. Tampilan aplikasi ini juga dibuat dengan JavaScript.
### Mesin dan lingkungannya
Mesin JavaScript membaca dan menjalankan kodemu. Chrome memakai V8, Firefox memakai SpiderMonkey, dan Safari memakai JavaScriptCore. Lingkungannya menambahkan kemampuan lain: browser memberi `document` untuk mengubah halaman, sedangkan Node.js memberi akses ke file.
### JavaScript, Java, dan ECMAScript
JavaScript **bukan** Java. Namanya mirip karena alasan pemasaran pada tahun 1995. Standar resminya bernama **ECMAScript**, dan versi barunya terbit setiap tahun. ES6 atau ES2015 adalah pembaruan terbesarnya. Versi terbaru saat materi ini ditulis adalah ES2026.
> Semua contoh di sini bisa kamu ubah. Tekan **Coba ubah** di bawah contoh, ganti isinya, lalu jalankan.
! ReferenceError: consol is not defined | JavaScript tidak mengenal nama itu. | Salah ketik, misalnya `consol`. | Samakan ejaannya: `console.log`.
! ReferenceError: Console is not defined | Huruf besar dan kecil dianggap berbeda. | `Console` ditulis dengan huruf besar. | Pakai huruf kecil semua.
?? js-halo | tulis | Perintah pertamamu | 15
Tampilkan teks `Halo, JavaScript` di konsol.
```start
// Tulis perintahnya di bawah ini
```
```solve
console.log("Halo, JavaScript");
```
$ Halo, JavaScript
* Perintahnya `console.log`.
* Teks ditulis di dalam kurung dan diapit tanda kutip.
?? js-halo-eja | perbaiki | Salah ketik | 15
Program ini berhenti dengan kesalahan. Cari dua salah ketiknya.
```start
consol.log("Buka");
console.Log("Tutup");
```
```solve
console.log("Buka");
console.log("Tutup");
```
$ Buka
$ Tutup
* Baris pertama kurang satu huruf.
* Di baris kedua, `log` memakai huruf kecil.

## js-pasang | Memasang JavaScript di halaman | Elemen script, defer, dan konsol browser. | 8 | scripts,wrong
JavaScript dipasang di HTML dengan elemen `<script>`.
```html
<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <title>Kedai Sabrina</title>
  <script src="app.js" defer></script>
</head>
<body>
  <h1>Kedai Sabrina</h1>
</body>
</html>
```
: src="app.js" :: Alamat file JavaScript-mu.
: defer :: File diunduh bersama halaman, lalu dijalankan setelah seluruh HTML selesai dibaca. Pilihan aman untuk hampir semua situs.
: </script> :: Tetap wajib ditulis, walaupun isinya kosong.
### Mengapa letaknya penting
Tanpa `defer`, browser berhenti membaca HTML saat bertemu `<script>`. Kode langsung berjalan, padahal elemen di bawahnya belum ada.
: <script src> :: HTML berhenti dibaca sampai skrip selesai.
: <script defer src> :: Berjalan setelah HTML selesai, sesuai urutan di file.
: <script async src> :: Berjalan begitu selesai diunduh, dan urutannya tidak pasti. Untuk skrip yang berdiri sendiri.
: <script type="module" src> :: File modul. Selalu bersifat `defer`.
### Langsung di dalam HTML
```live
<button id="sapa">Sapa</button>
<p id="hasil"></p>
---
const tombol = document.querySelector("#sapa");
const hasil = document.querySelector("#hasil");

tombol.addEventListener("click", () => {
  hasil.textContent = "Halo juga!";
});
```
Kamu belum perlu memahami semuanya. Intinya: cari tombol, tunggu sampai ditekan, lalu ubah teksnya. Bagian ini dibahas tuntas di **JavaScript Lanjutan**.
### Membuka konsol
1. Di komputer, tekan F12 atau Ctrl + Shift + J di Chrome. Di Mac, Command + Option + J.
2. Pilih tab **Console**.
3. Ketik kode, lalu tekan Enter.
4. Di aplikasi ini, pakai layar **Coba**.
! TypeError: Cannot read properties of null (reading 'addEventListener') | Elemen yang dicari tidak ditemukan. | Skrip berjalan sebelum HTML selesai dibaca, atau `id`-nya salah. | Tambahkan `defer`, lalu cocokkan `id`.
?? js-pasang-urut | perbaiki | Urutan perintah | 15
Program berjalan dari atas ke bawah. Susun supaya tampil `1`, `2`, lalu `3`.
```start
console.log(2);
console.log(1);
console.log(3);
```
```solve
console.log(1);
console.log(2);
console.log(3);
```
$ 1
$ 2
$ 3
* Tukar dua baris pertama.

## js-aturan | Aturan menulis kode | Pernyataan, komentar, dan penamaan. | 8 | structure,grammar,style,strict
Satu perintah disebut **pernyataan**. Biasanya satu baris berisi satu pernyataan.
```run
// Komentar satu baris. Tidak dijalankan.
console.log("Buka"); // Boleh juga di ujung baris

/*
  Komentar beberapa baris.
  Berguna untuk penjelasan panjang.
*/
console.log("Tutup");
```
> Komentar yang baik menjelaskan **alasan**. Kodenya sendiri sudah menjelaskan apa yang dilakukan.
### Titik koma
JavaScript sering bisa menebak titik koma yang hilang, tetapi tebakannya kadang salah. Tulis selalu titik komanya sampai kamu paham aturannya.
```banding
function harga() {
  return
    18000;
}
---
function harga() {
  return 18000;
}
---
JavaScript menambahkan titik koma tepat setelah `return`, jadi fungsi pertama mengembalikan `undefined`.
```
### Kurung kurawal dan spasi
Kurung `{ }` mengelompokkan beberapa pernyataan menjadi satu **blok**. Spasi di awal baris tidak memengaruhi hasil, tetapi sangat membantu membaca. Pakai dua spasi untuk setiap tingkat.
### Memberi nama
: namaPengguna :: Gaya camelCase, kebiasaan di JavaScript untuk variabel dan fungsi.
: NamaKelas :: Huruf besar di awal, untuk class.
: BATAS_MAKSIMAL :: Huruf besar semua, untuk nilai tetap yang sudah diketahui sejak awal.
: nama1, _nama, $nama :: Boleh. Angka tidak boleh di awal.
: 1nama, nama-lengkap, class :: Tidak boleh. Diawali angka, memakai tanda hubung, dan kata yang sudah dipakai JavaScript.
### Mode ketat
Baris `"use strict";` di awal file membuat JavaScript lebih tegas. Kesalahan yang biasanya diam menjadi pesan yang jelas. Modul, class, dan contoh di aplikasi ini sudah otomatis memakai mode ketat.
! SyntaxError: Invalid or unexpected token | Ada tanda yang tidak dimengerti. | Tanda kutip melengkung dari aplikasi pesan, atau kutip yang belum ditutup. | Pakai kutip lurus `"` dan pastikan berpasangan.
! SyntaxError: Unexpected end of input | Kode habis sebelum selesai. | Ada `}` atau `)` yang hilang. | Hitung pasangan setiap kurung.
?? js-aturan-komentar | hapus | Bukan perintah | 15
Satu baris ini hanya catatan, tetapi ditulis tanpa tanda komentar. Hapus baris itu.
```start
console.log("Es kopi");
ini harga pokok, jangan ditampilkan
console.log("Rp18.000");
```
```solve
console.log("Es kopi");
console.log("Rp18.000");
```
$ Es kopi
$ Rp18.000
* Cari baris yang tidak berbentuk perintah.
?? js-aturan-return | perbaiki | Return yang terputus | 20
Fungsi ini mengembalikan `undefined`. Perbaiki supaya `total()` menghasilkan `30000`.
```start
function total() {
  return
    30000;
}
```
```solve
function total() {
  return 30000;
}
```
= total() ==> 30000
* Nilainya harus berada di baris yang sama dengan `return`.

# Variabel
## js-variabel | Menyimpan nilai | Kapan memakai const dan let. | 10 | variables,let
Variabel adalah nama untuk sebuah nilai. Dengan nama, nilai yang sama bisa dipakai lagi tanpa ditulis ulang.
```run
const nama = "Sabrina";
let skor = 0;

skor = skor + 10;
console.log(nama, skor);
```
: const :: Membuat nama yang tidak bisa diisi ulang.
: let :: Membuat nama yang boleh diisi ulang.
: = :: Mengisi nilai. Dibaca “diisi dengan”, bukan “sama dengan”.
: skor = skor + 10 :: Sisi kanan dihitung dulu, lalu hasilnya disimpan ke `skor`.
### Pilih yang mana?
Mulai dengan `const`. Ganti ke `let` hanya kalau nilainya memang akan diganti. Pembaca kodemu langsung tahu mana yang berubah.
```banding
const skor = 0;
skor = 10;
---
let skor = 0;
skor = 10;
---
`const` menolak pengisian ulang. Skor berubah, jadi pakai `let`.
```
### const bukan berarti isinya beku
```run
const menu = ["Kopi"];
menu.push("Teh");
console.log(menu);
```
`const` mengunci **nama**-nya, bukan isi yang ditunjuk. Array dan objek di dalamnya tetap bisa berubah.
### Belum diisi
```run
let alamat;
console.log(alamat);
```
Variabel `let` tanpa nilai berisi `undefined`. `const` wajib langsung diisi.
### Beberapa pola yang sering dipakai
```run
let jumlah = 5;
jumlah += 2; // sama dengan jumlah = jumlah + 2
jumlah++;    // tambah satu
console.log(jumlah);

let a = 1;
let b = 2;
[a, b] = [b, a]; // menukar dua nilai
console.log(a, b);
```
! TypeError: Assignment to constant variable. | Kamu mengisi ulang nama yang dibuat dengan const. | Nilai yang berubah dideklarasikan dengan `const`. | Ganti `const` menjadi `let` pada deklarasinya.
! ReferenceError: skr is not defined | Tidak ada variabel dengan nama itu. | Salah eja, atau dipakai sebelum dibuat. | Samakan ejaannya dengan saat deklarasi, termasuk huruf besar-kecil.
! SyntaxError: Identifier 'skor' has already been declared | Nama yang sama dibuat dua kali. | `let skor` ditulis lagi di tempat yang sama. | Hapus `let` pada pengisian kedua.
?? js-fill-let | isi | Skor yang bisa berubah | 15
Isi kata kunci yang tepat agar skor bisa bertambah.
```start
___ skor = 0;
skor = skor + 10;
console.log(skor);
```
```solve
let skor = 0;
skor = skor + 10;
console.log(skor);
```
$ 10
~ let skor :: skor dibuat dengan let
* Nilai skor diisi ulang di baris 2.
* Kata kuncinya tiga huruf.
?? js-ganti-var | ganti | Tinggalkan var | 15
Nama aplikasi tidak pernah berubah. Ganti `var` dengan kata kunci yang lebih tepat.
```start
var aplikasi = "WithCodingPro";
console.log(aplikasi);
```
```solve
const aplikasi = "WithCodingPro";
console.log(aplikasi);
```
$ WithCodingPro
~ const aplikasi :: aplikasi dibuat dengan const
* Pilih kata kunci yang menolak pengisian ulang.
?? js-variabel-tukar | tulis | Total belanja | 25
Buat `const harga` berisi `18000` dan `const jumlah` berisi `2`. Buat `const total` dari hasil kalinya, lalu tampilkan.
```solve
const harga = 18000;
const jumlah = 2;
const total = harga * jumlah;
console.log(total);
```
$ 36000
= harga ==> 18000
= jumlah ==> 2
~ harga * jumlah :: total dihitung dari variabel
* Tanda kali adalah `*`.
* Jangan menulis `36000` langsung.

## js-lingkup | Lingkup variabel | Di mana sebuah nama bisa dipakai. | 9 | let,oldVar,hoisting
**Lingkup** adalah bagian kode tempat sebuah nama dikenal. Variabel `let` dan `const` hanya hidup di dalam blok `{ }` tempat ia dibuat.
```run
const kota = "Bandung";

if (kota === "Bandung") {
  const pesan = "Dekat dari sini";
  console.log(kota, pesan);
}

console.log(typeof pesan);
```
Di dalam blok, `kota` dari luar tetap terlihat. Di luar blok, `pesan` sudah tidak ada. `typeof` pada nama yang tidak ada menghasilkan `"undefined"`.
### Nama yang sama di dalam
```run
const status = "tutup";
{
  const status = "buka";
  console.log("dalam:", status);
}
console.log("luar:", status);
```
Ini disebut **shadowing**. Nama di dalam menutupi nama di luar untuk sementara. Boleh, tetapi mudah membingungkan.
### Belum boleh disentuh
```run
console.log(harga);
const harga = 5000;
```
Dari awal blok sampai baris pembuatannya, `let` dan `const` berada di **temporal dead zone**. Menyentuhnya menghasilkan kesalahan.
### Mengapa bukan var
`var` adalah cara lama. Ia mengabaikan blok, dan boleh dibaca sebelum diisi. Dua hal ini sering menyembunyikan kesalahan.
```run
console.log(nilai);
var nilai = 10;

if (true) {
  var bocor = "aku keluar dari blok";
}
console.log(bocor);
```
Pembuatan `var` diangkat ke atas fungsinya dengan isi `undefined`. Perilaku ini disebut **hoisting**. Kamu akan menemukan `var` di kode lama. Untuk kode baru, pakai `const` dan `let`.
! ReferenceError: Cannot access 'harga' before initialization | Variabel dipakai sebelum baris pembuatannya. | Urutan kodenya terbalik. | Pindahkan pembuatannya ke atas.
! ReferenceError: pesan is not defined | Nama itu tidak dikenal di tempat ini. | Variabel dibuat di dalam blok, tetapi dipakai di luarnya. | Buat variabelnya sebelum blok.
?? js-lingkup-luar | perbaiki | Terjebak di dalam blok | 20
`pesan` dibuat di dalam blok, jadi tidak terlihat di luar. Buat `let pesan` sebelum `if`, lalu isi di dalamnya.
```start
const buka = true;
if (buka) {
  let pesan = "Silakan masuk";
}
console.log(pesan);
```
```solve
const buka = true;
let pesan;
if (buka) {
  pesan = "Silakan masuk";
}
console.log(pesan);
```
$ Silakan masuk
* Di dalam blok, jangan tulis `let` lagi.
?? js-lingkup-urut | perbaiki | Dipakai terlalu cepat | 15
Perbaiki urutannya.
```start
console.log(diskon);
const diskon = 10;
```
```solve
const diskon = 10;
console.log(diskon);
```
$ 10
* Buat dulu, baru pakai.
