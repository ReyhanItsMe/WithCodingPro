# Mulai
## nd-apa | Apa itu Node.js | JavaScript yang berjalan di luar browser. | 6 | learn-intro,api-globals
**Node.js** adalah program yang menjalankan JavaScript di luar browser. Dengan Node.js, JavaScript bisa membaca file, membuat server, mengolah data, dan menjadi perintah terminal.
Mesin JavaScript-nya sama dengan Chrome, yaitu V8. Yang berbeda adalah benda-benda di sekitarnya.
: Browser :: Punya `document`, `window`, dan `localStorage`. Tidak boleh menyentuh file di komputer.
: Node.js :: Punya akses ke file, jaringan, dan proses. Tidak punya `document`.
: Keduanya :: Punya `console`, `setTimeout`, `fetch`, `URL`, `crypto`, `structuredClone`, dan seluruh bahasa JavaScript.
```node
console.log(typeof document);
console.log(typeof process);
console.log(typeof fetch);
```
### Dipakai untuk apa
- Membuat server dan API untuk aplikasi web atau HP.
- Alat bantu frontend. Vite, TypeScript, dan ESLint semuanya berjalan di Node.js.
- Skrip kecil, misalnya mengganti nama ratusan file atau mengolah CSV.
- Aplikasi waktu nyata, misalnya obrolan dan notifikasi.
### Satu jalur, banyak tamu
Node.js menjalankan kodemu di **satu jalur**. Saat menunggu file atau database, jalur itu tidak diam. Ia melayani pekerjaan lain, lalu kembali saat hasilnya datang.
Bayangkan satu pelayan di kedai kopi. Ia mencatat pesanan meja satu, menyerahkannya ke dapur, lalu langsung ke meja dua. Ia tidak berdiri menunggu di dapur.
```node
setTimeout(() => console.log("kopi meja 1 selesai"), 20);
console.log("terima pesanan meja 1");
console.log("terima pesanan meja 2");
```
> Karena jalurnya hanya satu, hitungan yang sangat berat membuat semua tamu menunggu. Cara mengatasinya dibahas di bab Asinkron dan bab Kinerja.
### Contoh di kategori ini
Contoh yang punya tombol **Coba ubah** berjalan langsung di aplikasi, dengan tiruan modul Node.js. File dan servernya hanya ada di memori. Contoh lainnya perlu dijalankan di komputer atau Termux.
! document is not defined | Kode ini mencari halaman web. | Kode khusus browser dijalankan dengan Node.js. | Pindahkan kode itu ke file yang dimuat browser.
?? nd-apa-tempat | tulis | Kenali tempatnya | 20
Tulis fungsi `tempat()` yang mengembalikan `"browser"` kalau `document` ada, atau `"node"` kalau tidak ada.
```solve
function tempat() {
  return typeof document === "undefined" ? "node" : "browser";
}
```
= tempat() ==> "node" :: Di sini tidak ada document
~ typeof document :: Memeriksa document dengan typeof
* `typeof` aman dipakai pada nama yang tidak ada. Hasilnya `"undefined"`.
## nd-pasang | Memasang Node.js | Memilih versi, memasangnya, dan memakainya di HP. | 6 | nd-download,nd-releases
Pasang versi **LTS** (*Long Term Support*), yaitu versi yang dirawat lama. Pada Desember 2026 versinya **26**, dengan nama Lithium.
### Di laptop
1. Buka nodejs.org, lalu unduh pemasang LTS untuk Windows atau macOS.
2. Pasang seperti aplikasi biasa.
3. Buka terminal **baru**, lalu periksa versinya.
```bash
node --version
npm --version
```
`npm` ikut terpasang. Tugasnya memasang paket buatan orang lain.
### Lebih dari satu versi
Proyek lama kadang membutuhkan versi lama. Pengelola versi seperti **nvm** (Linux dan macOS) atau **fnm** (semua sistem) memudahkan berpindah.
```bash
nvm install 26
nvm use 26
```
Tulis nomor versinya di file `.nvmrc`, supaya teman satu tim cukup mengetik `nvm use`.
```text
26
```
### Di HP Android
Pasang **Termux** dari F-Droid, lalu jalankan:
```bash
pkg update
pkg install nodejs-lts
node --version
```
Versi di Termux bisa sedikit tertinggal. Hampir semua materi di sini tetap berjalan di versi 24.
### Mengenal jadwal rilis
: Current :: Versi terbaru. Fiturnya paling baru, tetapi umurnya pendek.
: LTS :: Dirawat sekitar 30 bulan. Pakai ini untuk server.
: EOL :: Tidak dirawat lagi. Celah keamanannya tidak ditambal, jadi segera pindah.
> Sampai versi 26, hanya nomor **genap** yang menjadi LTS. Mulai versi 27, rilis besar cukup setahun sekali dan semuanya menjadi LTS.
### Kalau ingin memaksa versi tertentu
```json
{
  "engines": { "node": ">=24" }
}
```
npm memberi peringatan kalau versi Node.js pemasang tidak cocok.
! 'node' is not recognized as an internal or external command | Terminal tidak menemukan program `node`. | Terminalnya dibuka sebelum pemasangan selesai. | Tutup terminal, lalu buka lagi.
?? nd-pasang-versi | tulis | Cukup baru atau tidak | 30
Tulis `cukupBaru(versi, minimal)`. `versi` berbentuk `"v26.15.1"` dan `minimal` berupa angka versi besar. Kembalikan `true` kalau versinya sama atau lebih baru.
```solve
function cukupBaru(versi, minimal) {
  const besar = Number(versi.replace("v", "").split(".")[0]);
  return besar >= minimal;
}
```
= cukupBaru("v26.15.1", 24) ==> true
= cukupBaru("v24.0.0", 24) ==> true
= cukupBaru("v9.11.2", 24) ==> false :: Versi 9 lebih lama dari 24
= cukupBaru("v100.0.0", 24) ==> true :: Dibandingkan sebagai angka
* Ambil bagian sebelum titik pertama, buang huruf `v`, lalu ubah menjadi angka.
## nd-jalan | Menjalankan kode | File, REPL, dan mode pantau. | 7 | api-cli,api-repl,learn-run
Buat file `halo.mjs`:
```js
// halo.mjs
const nama = process.argv[2] ?? "teman";
console.log(`Halo, ${nama}!`);
```
Lalu jalankan dari folder yang sama:
```bash
node halo.mjs Sabrina
```
```out
Halo, Sabrina!
```
: process.argv[0] :: Alamat program Node.js.
: process.argv[1] :: Alamat file yang dijalankan.
: process.argv[2] :: Kata pertama yang kamu ketik sesudah nama file.
### Mencoba cepat dengan REPL
Ketik `node` saja. Muncul tanda `>`, dan setiap baris langsung dihitung.
```text
> 2 ** 10
1024
> [3, 1, 2].toSorted()
[ 1, 2, 3 ]
> .exit
```
`_` berisi hasil terakhir. `Ctrl+C` dua kali juga keluar dari REPL.
### Satu baris tanpa file
```bash
node -p "new Date(0).toISOString()"
```
```out
1970-01-01T00:00:00.000Z
```
`-e` menjalankan kode, dan `-p` menjalankan lalu mencetak hasilnya.
### Jalankan ulang otomatis
```bash
node --watch server.js
```
Program dimulai ulang setiap kali file yang dipakainya disimpan. Kamu tidak perlu memasang `nodemon` lagi.
: node app.js :: Menjalankan sekali.
: node --watch app.js :: Menjalankan ulang saat file berubah.
: node --check app.js :: Memeriksa penulisan tanpa menjalankan.
: node --env-file=.env app.js :: Memuat pengaturan dari file.
: node --test :: Menjalankan semua tes.
### Menghentikan program
Tekan **Ctrl+C**. Program biasa berhenti sendiri setelah tidak ada lagi yang ditunggu. Server tidak berhenti sendiri, karena selalu menunggu tamu.
! Cannot find module '/home/kamu/halo.js' | File itu tidak ada di folder ini. | Salah folder atau salah nama. | Periksa isi folder dengan `ls`, lalu pindah dengan `cd`.
?? nd-jalan-argv | tulis | Membaca masukan terminal | 25
Tulis `sapa(argv)`. Parameternya berbentuk seperti `process.argv`. Kembalikan `"Halo, Sabrina!"` sesuai masukan pertama, atau `"Halo, teman!"` kalau tidak ada masukan.
```solve
function sapa(argv) {
  const nama = argv[2] ?? "teman";
  return `Halo, ${nama}!`;
}
```
= sapa(["node", "halo.mjs", "Sabrina"]) ==> "Halo, Sabrina!"
= sapa(["node", "halo.mjs"]) ==> "Halo, teman!"
* Dua isi pertama adalah alamat Node.js dan alamat file.
## nd-proyek | Proyek dan package.json | Kartu identitas sebuah proyek. | 7 | npm-json,api-packages
Setiap proyek Node.js punya file `package.json`. Isinya nama proyek, perintah, dan daftar paket yang dibutuhkan.
```bash
mkdir kedai
cd kedai
npm init -y
npm pkg set type=module
```
Isi `package.json` kira-kira seperti ini:
```json
{
  "name": "kedai",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "main": "index.js",
  "scripts": {
    "start": "node index.js",
    "dev": "node --watch index.js",
    "test": "node --test"
  },
  "engines": { "node": ">=24" }
}
```
: name :: Huruf kecil, tanpa spasi. Harus unik kalau diterbitkan ke npm.
: "private": true :: Mencegah proyek terbit ke npm tanpa sengaja.
: "type": "module" :: Semua file `.js` memakai `import` dan `export`.
: scripts :: Singkatan perintah, dijalankan dengan `npm run`.
: engines :: Versi Node.js yang didukung.
### Susunan folder yang umum
```text
kedai/
  src/
    server.js
    menu.js
  test/
    menu.test.js
  .env            rahasia, jangan masuk Git
  .gitignore
  package.json
  package-lock.json
```
Isi `.gitignore` paling sedikit dua baris:
```text
node_modules
.env
```
### Kenapa perlu "type": "module"?
Tanpa baris itu, Node.js menganggap file `.js` memakai gaya lama, yaitu CommonJS. Node.js versi baru bisa menebak dari isi file, tetapi menuliskannya membuat hasilnya pasti dan lebih cepat.
> `package.json` adalah JSON biasa. Kunci harus memakai kutip dua, dan tidak boleh ada koma setelah isi terakhir.
! npm error code EJSONPARSE | `package.json` rusak. | Ada koma berlebih atau kutip yang hilang. | Buka filenya di editor, lalu perbaiki baris yang disebut.
?? nd-proyek-isi | isi | Melengkapi package.json | 20 | json
Lengkapi supaya file `.js` memakai `import`, proyek tidak bisa terbit tanpa sengaja, dan `npm run dev` memantau perubahan file.
```start
{
  "name": "kedai",
  "private": ___,
  "type": "___",
  "scripts": { "dev": "node ___ server.js" }
}
```
```solve
{
  "name": "kedai",
  "private": true,
  "type": "module",
  "scripts": { "dev": "node --watch server.js" }
}
```
~ "private": true :: Proyek ditandai pribadi
~ "type": "module" :: Memakai modul ES
~ "node --watch server.js" :: Memantau perubahan
* `true` ditulis tanpa kutip, karena bukan teks.
## nd-npm | Memasang paket dengan npm | Dependensi, versi, dan file kunci. | 9 | npm-install,npm-semver,npm-ci
npm punya jutaan paket siap pakai. Memasang satu paket cukup satu perintah.
```bash
npm install express
npm install --save-dev eslint
```
: dependencies :: Dibutuhkan saat program berjalan, misalnya `express`.
: devDependencies :: Hanya untuk membuat program, misalnya `eslint`.
: node_modules :: Isi semua paket. Jangan masuk Git, karena bisa dibuat ulang.
: package-lock.json :: Versi persis setiap paket. **Harus** masuk Git.
### Membaca nomor versi
Nomor versi terdiri dari tiga angka: `5.3.0` berarti besar, kecil, dan perbaikan.
: 5.3.0 → 5.3.1 :: Perbaikan bug.
: 5.3.0 → 5.4.0 :: Fitur baru, kode lama tetap jalan.
: 5.3.0 → 6.0.0 :: Ada yang berubah dan bisa merusak kodemu.
Tanda di depan nomor menentukan versi mana yang boleh dipasang:
: ^5.3.0 :: `5.3.0` sampai sebelum `6.0.0`. Ini bawaan npm.
: ~5.3.0 :: `5.3.0` sampai sebelum `5.4.0`.
: 5.3.0 :: Persis versi itu.
Untuk versi `0.x`, tanda `^` lebih ketat. `^0.5.2` hanya sampai sebelum `0.6.0`, karena versi nol dianggap belum stabil.
### install atau ci?
```bash
npm install
npm ci
```
`npm install` boleh memperbarui file kunci. `npm ci` memasang persis isi file kunci, dan gagal kalau tidak cocok. Pakai `npm ci` di server dan di CI.
### Perintah sehari-hari
: npm outdated :: Melihat paket yang punya versi baru.
: npm update :: Memperbarui sesuai batas di `package.json`.
: npm uninstall nama :: Melepas paket.
: npm ls nama :: Melihat siapa yang membawa paket itu.
: npm audit :: Memeriksa celah keamanan yang sudah diketahui.
### Memakai paketnya
```js
import express from "express";
```
Nama tanpa `./` berarti Node.js mencarinya di `node_modules`.
> Sebelum memasang, tanyakan dulu: apakah Node.js sudah bisa? `fetch`, `.env`, tes, dan pantau file dulu butuh paket. Sekarang semuanya bawaan.
! npm error ERESOLVE could not resolve | Dua paket meminta versi yang berlawanan. | Salah satu paket terlalu lama. | Perbarui paket yang lama. Hindari `--force` kalau belum tahu akibatnya.
! Cannot find package 'express' imported from | Paketnya belum terpasang di proyek ini. | Lupa `npm install`, atau berada di folder lain. | Jalankan `npm install` di folder yang ada `package.json`-nya.
?? nd-npm-caret | tulis | Bolehkah versi ini? | 40
Tulis `boleh(minimal, versi)` untuk tanda `^` dengan versi besar **di atas 0**. Contohnya `boleh("5.3.0", "5.4.1")`. Hasilnya `true` kalau angka besarnya sama dan versinya tidak lebih lama.
```solve
function boleh(minimal, versi) {
  const [a1, a2, a3] = minimal.split(".").map(Number);
  const [b1, b2, b3] = versi.split(".").map(Number);
  if (a1 !== b1) return false;
  if (a2 !== b2) return b2 > a2;
  return b3 >= a3;
}
```
= boleh("5.3.0", "5.4.1") ==> true
= boleh("5.3.0", "5.3.0") ==> true
= boleh("5.3.2", "5.3.1") ==> false :: Lebih lama
= boleh("5.3.0", "6.0.0") ==> false :: Versi besarnya berbeda
= boleh("5.3.9", "5.10.0") ==> true :: 10 lebih besar dari 3
* Bandingkan dari kiri, dan ubah menjadi angka dulu.
?? nd-npm-ci | ganti | Pemasangan di server | 15 | bash
Ganti perintah ini supaya server memasang versi persis dari file kunci.
```start
npm install
```
```solve
npm ci
```
~ npm ci :: Memakai npm ci
!~ npm install :: Tidak memakai npm install
* Perintahnya hanya dua huruf.
## nd-skrip | Skrip npm dan npx | Menjalankan perintah proyek dengan nama pendek. | 6 | npm-scripts,npm-npx,api-cli
Perintah panjang disimpan di `scripts`, lalu dipanggil dengan nama pendek.
```json
{
  "scripts": {
    "dev": "node --watch --env-file=.env src/server.js",
    "test": "node --test",
    "lint": "eslint .",
    "check": "npm run lint && npm test"
  }
}
```
```bash
npm run dev
npm test
npm run check
```
`npm start` dan `npm test` boleh tanpa `run`. Yang lain harus memakai `run`.
: && :: Perintah kedua hanya jalan kalau yang pertama berhasil.
: npm run lint -- --fix :: Tanda `--` meneruskan `--fix` ke `eslint`.
: pretest, posttest :: Berjalan otomatis sebelum dan sesudah `test`.
### Program milik paket
Di dalam `scripts`, kamu cukup menulis `eslint`, karena npm mencarinya di `node_modules/.bin`. Di terminal biasa, pakai `npx`:
```bash
npx eslint .
npx cowsay "Halo"
```
Kalau paketnya belum ada, `npx` mengunduhnya sementara.
### Lebih cepat dengan node --run
```bash
node --run dev
```
Node.js bisa membaca `scripts` sendiri tanpa memulai npm. Hasilnya lebih cepat, tetapi `pre` dan `post` tidak dijalankan.
> Periksa ejaan sebelum menjalankan `npx nama`. Nama yang salah satu huruf bisa saja milik orang jahat.
! npm error Missing script: "dev" | Nama itu tidak ada di `scripts`. | Salah ketik, atau berada di folder lain. | Jalankan `npm run` tanpa nama untuk melihat daftarnya.
?? nd-skrip-cek | isi | Skrip pemeriksa | 20 | json
Lengkapi `check` supaya menjalankan `lint` dulu, lalu tes. Tes tidak boleh jalan kalau `lint` gagal.
```start
{
  "scripts": {
    "lint": "eslint .",
    "test": "node --test",
    "check": "___ ___ npm test"
  }
}
```
```solve
{
  "scripts": {
    "lint": "eslint .",
    "test": "node --test",
    "check": "npm run lint && npm test"
  }
}
```
~ npm run lint && npm test :: Lint dulu, lalu tes
* Penghubungnya `&&`.
## nd-modul | Modul: import dan export | Membagi kode ke banyak file. | 8 | api-esm,learn-esm
Satu file adalah satu modul. Isinya pribadi, kecuali yang kamu `export`.
```js
// harga.js
export const PAJAK = 0.11;

export function rupiah(angka) {
  return `Rp${angka.toLocaleString("id-ID")}`;
}

export default function total(isi) {
  return isi.reduce((n, x) => n + x.harga * x.jumlah, 0);
}
```
```js
// index.js
import total, { rupiah, PAJAK } from "./harga.js";
import { basename } from "node:path";

const isi = [{ harga: 18000, jumlah: 2 }];
console.log(rupiah(total(isi)), PAJAK, basename("/data/menu.json"));
```
```out
Rp36.000 0.11 menu.json
```
: export function :: Ekspor bernama. Diimpor dengan kurung kurawal dan nama yang sama.
: export default :: Satu per file. Diimpor tanpa kurung, dengan nama bebas.
: import * as harga :: Mengambil semuanya sebagai satu objek.
: import { rupiah as rp } :: Memberi nama lain.
### Tiga jenis alamat
: "./harga.js" :: File milikmu. Harus diawali `./` atau `../`, dan akhiran `.js` **wajib** ditulis.
: "node:fs" :: Modul bawaan Node.js.
: "express" :: Paket dari `node_modules`.
### Memuat saat dibutuhkan
```node
if (process.platform !== "win32") {
  const { basename } = await import("node:path");
  console.log(basename("/data/menu.json"));
}
```
`import()` mengembalikan promise. Pakai untuk modul besar yang jarang dibutuhkan.
### await langsung di modul
Di modul ES, `await` boleh ditulis tanpa fungsi `async`. Modul lain yang mengimpornya akan menunggu.
### Alamat file ini sendiri
```js
// lokasi.js
import { basename, join } from "node:path";

console.log(basename(import.meta.filename));
console.log(join(import.meta.dirname, "data.json").endsWith("data.json"));
if (import.meta.main) console.log("dijalankan langsung");
```
```out
lokasi.js
true
dijalankan langsung
```
: import.meta.dirname :: Folder tempat file ini berada.
: import.meta.filename :: Alamat lengkap file ini.
: import.meta.main :: `true` kalau file ini yang dijalankan, bukan yang diimpor.
### Mengimpor JSON
```js
import menu from "./menu.json" with { type: "json" };
```
`with { type: "json" }` wajib ditulis. Tanpa itu Node.js menolak.
> Setiap modul hanya dijalankan **sekali**, walaupun diimpor dari sepuluh file. Semua memakai isi yang sama.
! ERR_MODULE_NOT_FOUND | Filenya tidak ditemukan. | Lupa `./` atau `.js`. | Tulis alamat lengkap: `./harga.js`.
! does not provide an export named 'rupiah' | Modulnya ada, tetapi nama itu tidak diekspor. | Salah ketik, atau itu ekspor bawaan. | Cocokkan nama dan kurung kurawalnya.
?? nd-modul-alamat | perbaiki | Dua impor yang gagal | 20
Yang pertama file milikmu di folder yang sama. Yang kedua modul bawaan Node.js. Perbaiki alamatnya, lalu simpan `rupiah(5000)` di `hasil`.
```file harga.js
export function rupiah(angka) {
  return `Rp${angka}`;
}
```
```start
import { rupiah } from "harga";
import { join } from "node/path";

const alamat = join("data", "menu.json");
const hasil = "";
```
```solve
import { rupiah } from "./harga.js";
import { join } from "node:path";

const alamat = join("data", "menu.json");
const hasil = rupiah(5000);
```
~ from "./harga.js" :: File sendiri memakai ./ dan .js
~ from "node:path" :: Modul bawaan memakai node:
= hasil ==> "Rp5000"
* Modul bawaan memakai titik dua, bukan garis miring.
?? nd-modul-ekspor | tulis | Modul buatan sendiri | 25
Ekspor fungsi bernama `luas(p, l)` dan ekspor **bawaan** berupa teks `"ukuran"`.
```solve
export function luas(p, l) {
  return p * l;
}

export default "ukuran";
```
= module.exports.luas(3, 4) ==> 12 :: luas diekspor dan hasilnya benar
= module.exports.default ==> "ukuran" :: Ekspor bawaannya benar
* Ekspor bawaan ditulis `export default` tanpa nama.
## nd-cjs | CommonJS: gaya lama | require, module.exports, dan cara mencampurnya. | 7 | api-modules,api-esm
Sebelum ada `import`, Node.js memakai **CommonJS**. Kamu masih akan menemukannya di banyak tutorial dan paket.
```js
// diskon.cjs
function diskon(harga, persen) {
  return harga - (harga * persen) / 100;
}
module.exports = { diskon };
```
```js
// kasir.cjs
const { diskon } = require("./diskon.cjs");
const path = require("node:path");

console.log(diskon(20000, 10), path.basename(__filename));
```
```out
18000 kasir.cjs
```
: require("./x.cjs") :: Sama seperti `import`, tetapi langsung dan boleh di mana saja.
: module.exports = {…} :: Yang dibagikan ke file lain.
: __dirname, __filename :: Folder dan alamat file. Di modul ES namanya `import.meta.dirname`.
### Siapa memakai gaya apa?
: .mjs :: Selalu modul ES.
: .cjs :: Selalu CommonJS.
: .js :: Mengikuti `"type"` di `package.json` terdekat.
### Mencampur keduanya
Modul ES boleh mengimpor CommonJS:
```js
// campur.mjs
import kasir from "./diskon.cjs";
import { diskon } from "./diskon.cjs";

console.log(kasir.diskon(1000, 50), diskon(1000, 25));
```
```out
500 750
```
Sebaliknya, `require()` sekarang juga bisa memuat modul ES, asalkan modul itu tidak memakai `await` di tingkat atas.
```js
// lama.cjs
const { basename } = require("node:path");
const baru = require("./baru.mjs");
console.log(basename("a/b.txt"), baru.nama, baru.default);
```
### Kode baru pakai yang mana?
Pakai modul ES. Bentuknya sama dengan di browser, bisa `await` di tingkat atas, dan alat bantu bisa membuang kode yang tidak dipakai.
```banding js
const { readFile } = require("node:fs/promises");
module.exports = { baca };
---
import { readFile } from "node:fs/promises";
export { baca };
---
Dua gaya di satu file tidak bisa. Pilih satu untuk seluruh proyek.
```
! require is not defined in ES module scope | `require` tidak ada di modul ES. | Kode lama ditempel di proyek `"type": "module"`. | Ganti dengan `import`, atau beri nama file `.cjs`.
! Cannot use import statement outside a module | File dibaca sebagai CommonJS. | `"type": "module"` belum ada. | Tambahkan di `package.json`, atau beri nama `.mjs`.
?? nd-cjs-pindah | ganti | Pindah ke modul ES | 25
Ubah file CommonJS ini menjadi modul ES. `bersih` tetap diekspor dengan nama yang sama.
```start
const { basename } = require("node:path");

function bersih(alamat) {
  return basename(alamat).toLowerCase();
}
module.exports = { bersih };
```
```solve
import { basename } from "node:path";

export function bersih(alamat) {
  return basename(alamat).toLowerCase();
}
```
!~ require( :: Tidak memakai require lagi
!~ module.exports :: Tidak memakai module.exports lagi
~ import { basename } from "node:path" :: Mengimpor basename
= module.exports.bersih("/data/MENU.JSON") ==> "menu.json" :: bersih diekspor
* `export` bisa ditulis langsung di depan `function`.
