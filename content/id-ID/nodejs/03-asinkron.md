# Asinkron
## nd-callback | Dari callback ke promise | Pola lama Node.js dan cara mengubahnya. | 7 | learn-callback,api-util
Sebelum ada promise, Node.js memakai **callback**: fungsi yang dipanggil setelah pekerjaan selesai. Parameter pertamanya selalu galat.
```node
import fs from "node:fs";

fs.writeFileSync("menu.txt", "Kopi");

fs.readFile("menu.txt", "utf8", (galat, isi) => {
  if (galat) return console.log("Gagal:", galat.code);
  console.log("Isi:", isi);
});
fs.readFile("tidak-ada.txt", "utf8", (galat, isi) => {
  if (galat) return console.log("Gagal:", galat.code);
  console.log("Isi:", isi);
});
```
Pola ini disebut *error-first callback*. `galat` berisi `null` kalau berhasil.
### Masalahnya
```js
fs.readFile("a.txt", "utf8", (g1, a) => {
  if (g1) return selesai(g1);
  fs.readFile("b.txt", "utf8", (g2, b) => {
    if (g2) return selesai(g2);
    fs.writeFile("c.txt", a + b, (g3) => {
      if (g3) return selesai(g3);
      selesai(null);
    });
  });
});
```
Kodenya makin menjorok, dan setiap langkah harus memeriksa galat sendiri. Dengan promise, isinya menjadi tiga baris:
```js
const a = await readFile("a.txt", "utf8");
const b = await readFile("b.txt", "utf8");
await writeFile("c.txt", a + b);
```
### Mengubah fungsi lama
`promisify` mengubah fungsi bergaya callback menjadi fungsi yang mengembalikan promise.
```node
import { promisify } from "node:util";

function hitungLama(a, b, selesai) {
  setTimeout(() => {
    if (b === 0) selesai(new Error("Tidak bisa dibagi 0"));
    else selesai(null, a / b);
  }, 5);
}

const hitung = promisify(hitungLama);
console.log(await hitung(10, 4));
await hitung(1, 0).catch((e) => console.log(e.message));
```
### Modul bawaan sudah menyediakan versi promise
: node:fs/promises :: Pengganti `fs.readFile(…, callback)`.
: node:timers/promises :: `setTimeout` yang bisa ditunggu.
: node:stream/promises :: `pipeline` yang bisa ditunggu.
: node:readline/promises :: Pertanyaan di terminal yang bisa ditunggu.
! The "cb" argument must be of type function. Received undefined | Fungsi versi callback dipanggil tanpa callback. | Mengimpor `readFile` dari `node:fs`, lalu memakai `await`. | Impor dari `node:fs/promises`.
?? nd-callback-ubah | tulis | Bungkus dengan promise | 40
`timbang(nama, selesai)` memakai callback. Buat `timbangP(nama)` yang mengembalikan promise, tanpa mengubah `timbang`.
```start
function timbang(nama, selesai) {
  setTimeout(() => {
    if (nama === "") selesai(new Error("Nama kosong"));
    else selesai(null, nama.length * 10);
  }, 5);
}
```
```solve
import { promisify } from "node:util";

function timbang(nama, selesai) {
  setTimeout(() => {
    if (nama === "") selesai(new Error("Nama kosong"));
    else selesai(null, nama.length * 10);
  }, 5);
}

const timbangP = promisify(timbang);
```
= timbangP("kopi") ==> 40
= timbangP("").catch((e) => e.message) ==> "Nama kosong" :: Galat menjadi promise yang gagal
* `promisify` ada di `node:util`.
## nd-bersamaan | Menunggu banyak pekerjaan | Berurutan, bersamaan, dan dengan batas. | 9 | learn-async,api-timers-promises
```node
import { setTimeout as tidur } from "node:timers/promises";

const masak = async (nama, ms) => { await tidur(ms); return nama; };

let mulai = Date.now();
await masak("kopi", 60);
await masak("roti", 60);
console.log("berurutan lebih dari 110 ms:", Date.now() - mulai > 110);

mulai = Date.now();
const hasil = await Promise.all([masak("kopi", 60), masak("roti", 60)]);
console.log("bersamaan di bawah 110 ms:", Date.now() - mulai < 110, hasil);
```
Kalau pekerjaan kedua tidak membutuhkan hasil yang pertama, kerjakan bersamaan.
: Promise.all :: Menunggu semua. Satu gagal, semuanya gagal.
: Promise.allSettled :: Menunggu semua, lalu melaporkan mana yang gagal.
: Promise.race :: Memakai yang pertama selesai, berhasil atau gagal.
: Promise.any :: Memakai yang pertama **berhasil**.
```node
const kirim = async (ke) => {
  if (ke === "budi") throw new Error("alamat salah");
  return `terkirim ke ${ke}`;
};

const hasil = await Promise.allSettled(["sabrina", "budi", "sari"].map(kirim));
for (const h of hasil) console.log(h.status, h.value ?? h.reason.message);
```
### Jangan terlalu banyak sekaligus
Membuka 5.000 file atau permintaan sekaligus bisa menghabiskan memori, dan server tujuan bisa menolakmu. Beri batas.
```node
import { setTimeout as tidur } from "node:timers/promises";

async function petakan(daftar, batas, kerja) {
  const hasil = new Array(daftar.length);
  let berikut = 0;
  const pekerja = async () => {
    while (berikut < daftar.length) {
      const i = berikut++;
      hasil[i] = await kerja(daftar[i]);
    }
  };
  await Promise.all(Array.from({ length: batas }, pekerja));
  return hasil;
}

let jalan = 0, puncak = 0;
const hasil = await petakan([1, 2, 3, 4, 5, 6], 2, async (x) => {
  puncak = Math.max(puncak, ++jalan);
  await tidur(5);
  jalan--;
  return x * 10;
});
console.log(hasil, "paling banyak bersamaan:", puncak);
```
Ada dua “pekerja”. Masing-masing mengambil tugas berikutnya setelah tugasnya selesai. Urutan hasilnya tetap sama dengan masukannya.
### Jebakan forEach
```banding js
daftar.forEach(async (x) => { await simpan(x); });
console.log("selesai");
---
for (const x of daftar) await simpan(x);
console.log("selesai");
---
`forEach` tidak menunggu. Tulisan “selesai” muncul sebelum satu pun tersimpan, dan galatnya tidak tertangkap.
```
! EMFILE: too many open files | Terlalu banyak file dibuka sekaligus. | `Promise.all` untuk ribuan file. | Batasi jumlah yang berjalan bersamaan.
?? nd-bersamaan-cepat | ganti | Dua permintaan sekaligus | 25
`menu` dan `promo` tidak saling membutuhkan. Ambil keduanya bersamaan dengan `Promise.all`.
```start
const ambil = (nama) => new Promise((ok) => setTimeout(() => ok(nama), 40));

async function beranda() {
  const menu = await ambil("menu");
  const promo = await ambil("promo");
  return [menu, promo];
}
```
```solve
const ambil = (nama) => new Promise((ok) => setTimeout(() => ok(nama), 40));

async function beranda() {
  const [menu, promo] = await Promise.all([ambil("menu"), ambil("promo")]);
  return [menu, promo];
}
```
~ Promise.all( :: Memakai Promise.all
= beranda() ==> ["menu","promo"]
= (async () => { const m = Date.now(); await beranda(); return Date.now() - m < 75; })() ==> true :: Berjalan bersamaan
* `Promise.all` menerima array, dan hasilnya array dengan urutan yang sama.
?? nd-bersamaan-lapor | tulis | Laporan pengiriman | 40
Tulis `kirimSemua(daftar, kirim)`. Jalankan `kirim(x)` untuk semua isi secara bersamaan. Kembalikan `{ berhasil, gagal }` berisi **jumlah** masing-masing, tanpa pernah melempar galat.
```solve
async function kirimSemua(daftar, kirim) {
  const hasil = await Promise.allSettled(daftar.map((x) => kirim(x)));
  const berhasil = hasil.filter((h) => h.status === "fulfilled").length;
  return { berhasil, gagal: hasil.length - berhasil };
}
```
= kirimSemua([1, 2, 3], async (x) => { if (x === 2) throw new Error("x"); }) ==> {"berhasil":2,"gagal":1}
= kirimSemua([], async () => {}) ==> {"berhasil":0,"gagal":0} :: Daftar kosong
* Setiap hasil `allSettled` punya `status`: `"fulfilled"` atau `"rejected"`.
## nd-loop | Event loop | Urutan kerja di dalam Node.js. | 9 | learn-loop,learn-nexttick
**Event loop** adalah pengatur giliran. Ia menjalankan kodemu, lalu mengambil pekerjaan berikutnya yang sudah siap.
```js
// urutan.mjs
setTimeout(() => console.log("timer"), 0);
Promise.resolve().then(() => console.log("promise"));
process.nextTick(() => console.log("nextTick"));
console.log("kode biasa");
```
```out
kode biasa
nextTick
promise
timer
```
Baris biasa selalu selesai dulu. Setelah itu antrean kecil dikosongkan, yaitu promise dan `nextTick`. Pekerjaan besar seperti timer datang terakhir. Kalau ada `await` di tingkat atas modul, promise bisa mendahului `nextTick`, jadi jangan bergantung pada urutan keduanya.
### Putaran yang dilalui
1. **Timer**: `setTimeout` dan `setInterval` yang waktunya sudah lewat.
2. **Poll**: hasil baca file, jaringan, dan permintaan masuk. Di sinilah Node.js menunggu.
3. **Check**: `setImmediate`.
4. **Close**: penutupan koneksi.
Di antara setiap pekerjaan, antrean kecil selalu dikosongkan sampai habis.
: process.nextTick :: Antrean khusus Node.js, dikosongkan bersama antrean kecil.
: Promise.then, await :: Antrean kecil, bersama `queueMicrotask`.
: setTimeout(…, 0) :: Putaran timer berikutnya, paling cepat 1 ms.
: setImmediate :: Sesudah hasil jaringan dan file diproses.
### Di mana urutannya pasti?
Di dalam callback baca file, `setImmediate` selalu lebih dulu dari `setTimeout(…, 0)`:
```js
// pasti.mjs
import { readFile } from "node:fs";

readFile(import.meta.filename, () => {
  setTimeout(() => console.log("timer"), 0);
  setImmediate(() => console.log("immediate"));
});
```
```out
immediate
timer
```
Di luar itu urutan keduanya bisa berubah-ubah, jadi jangan bergantung padanya.
### Mengapa perlu tahu?
- Timer tidak pernah tepat waktu kalau ada kode berat yang sedang berjalan.
- `nextTick` yang memanggil dirinya terus-menerus membuat permintaan masuk tidak pernah dilayani.
- `await` memberi kesempatan antrean kecil jalan, tetapi **tidak** memberi giliran ke jaringan. Untuk itu, pakai `setImmediate`.
```node
setTimeout(() => console.log("timer"), 0);
Promise.resolve().then(() => console.log("promise"));
console.log("biasa");
```
> `process.nextTick` jarang dibutuhkan di kode aplikasi. Untuk menunda sebentar, pakai `queueMicrotask` atau `setImmediate`.
?? nd-loop-urut | perbaiki | Urutan yang salah | 25
Program harus mencetak `satu`, `dua`, `tiga`. Sekarang `dua` muncul terakhir. Ganti cara menundanya, tanpa mengubah urutan baris.
```start
setTimeout(() => console.log("dua"), 5);
setTimeout(() => console.log("tiga"), 0);
console.log("satu");
```
```solve
queueMicrotask(() => console.log("dua"));
setTimeout(() => console.log("tiga"), 0);
console.log("satu");
```
$ satu
$ dua
$ tiga
!~ setTimeout(() => console.log("dua") :: "dua" tidak memakai setTimeout
* Antrean kecil selalu lebih dulu dari timer. Pakai `queueMicrotask` atau `Promise.resolve().then`.
## nd-blokir | Jangan memblokir jalur utama | Kode berat, versi Sync, dan cara membaginya. | 7 | learn-block,learn-blocking
Selama satu fungsi berjalan, server tidak bisa melayani siapa pun. Fungsi yang memakan 2 detik berarti **semua** pengguna menunggu 2 detik.
```node
const mulai = Date.now();
setTimeout(() => console.log("timer 10 ms terlambat:", Date.now() - mulai >= 100), 10);

while (Date.now() - mulai < 100);
console.log("hitungan berat selesai");
```
Timer yang seharusnya jalan setelah 10 ms terpaksa menunggu 100 ms.
### Yang sering memblokir
: readFileSync, execSync, scryptSync :: Semua fungsi berakhiran `Sync`.
: JSON.parse untuk data puluhan MB :: Waktunya sebanding dengan ukuran.
: Perulangan di dalam perulangan :: 10.000 kali 10.000 berarti 100 juta langkah.
: Regex yang berulang di dalam pengulangan :: Teks tertentu bisa membuatnya berjalan sangat lama.
```banding js
app.get("/laporan", (req, res) => {
  res.send(readFileSync("laporan.html"));
});
---
app.get("/laporan", async (req, res) => {
  res.send(await readFile("laporan.html"));
});
---
Versi `Sync` boleh saat program baru mulai, atau di skrip yang dijalankan sekali. Di dalam permintaan, pakai versi async.
```
### Membagi pekerjaan menjadi potongan
```node
import { setImmediate as napas } from "node:timers/promises";

async function jumlahkan(daftar, potongan = 1000) {
  let total = 0;
  for (let i = 0; i < daftar.length; i++) {
    total += daftar[i];
    if (i % potongan === potongan - 1) await napas();
  }
  return total;
}

const daftar = Array.from({ length: 5000 }, (_, i) => i);
console.log(await jumlahkan(daftar));
```
Setiap 1.000 langkah, program memberi giliran kepada pekerjaan lain.
### Kalau memang berat
Pindahkan ke **worker thread** atau proses lain. Caranya ada di bab Kinerja. Untuk menghitung sesuatu di atas data banyak, biasanya database lebih cepat daripada JavaScript.
### Memeriksa apakah tersendat
```js
import { monitorEventLoopDelay } from "node:perf_hooks";

const ukur = monitorEventLoopDelay();
ukur.enable();
setInterval(() => console.log("tersendat", Math.round(ukur.max / 1e6), "ms"), 5000);
```
?? nd-blokir-async | ganti | Berhenti memakai Sync | 25
Ubah `baca` supaya tidak memblokir. Hasilnya tetap teks isi file.
```file laporan.txt
Penjualan naik
```
```start
import { readFileSync } from "node:fs";

async function baca() {
  return readFileSync("laporan.txt", "utf8");
}
```
```solve
import { readFile } from "node:fs/promises";

async function baca() {
  return await readFile("laporan.txt", "utf8");
}
```
!~ readFileSync :: Tidak memakai readFileSync
~ node:fs/promises :: Memakai versi promise
= baca() ==> "Penjualan naik"
* Versi promise ada di `node:fs/promises`.
## nd-batal | Membatalkan dan membatasi waktu | AbortController dan AbortSignal. | 7 | api-globals,api-timers-promises,api-events
Pekerjaan yang tidak dibatasi waktunya bisa menggantung selamanya. Hampir semua fungsi async Node.js menerima `signal` untuk dibatalkan.
```node
import { setTimeout as tidur } from "node:timers/promises";

const batal = new AbortController();
setTimeout(() => batal.abort(), 10);

try {
  await tidur(5000, null, { signal: batal.signal });
} catch (e) {
  console.log(e.name, e.code);
}
```
: new AbortController() :: Membuat tombol batal.
: batal.signal :: Diberikan ke pekerjaan yang ingin bisa dibatalkan.
: batal.abort() :: Menekan tombolnya.
: signal.aborted :: `true` kalau sudah dibatalkan.
### Batas waktu
```node
import { createServer } from "node:http";
import { once } from "node:events";

const server = createServer(() => { /* tidak pernah menjawab */ }).listen(3000);
await once(server, "listening");

try {
  await fetch("http://localhost:3000", { signal: AbortSignal.timeout(50) });
} catch (e) {
  console.log(e.name);
}
server.closeAllConnections();
server.close();
```
Setiap `fetch` ke layanan lain **harus** punya batas waktu. Tanpa itu, satu layanan yang lambat membuat servermu ikut penuh.
### Menggabungkan dua sebab
```js
const signal = AbortSignal.any([AbortSignal.timeout(5000), batal.signal]);
```
Batal kalau waktunya habis **atau** pengguna menutup halaman.
### Mendukung pembatalan di fungsimu
```node
async function olah(daftar, { signal } = {}) {
  let n = 0;
  for (const x of daftar) {
    signal?.throwIfAborted();
    await null;
    n += x;
    if (n >= 3) batal.abort(new Error("cukup"));
  }
  return n;
}

const batal = new AbortController();
await olah([1, 2, 3, 4], { signal: batal.signal }).catch((e) => console.log("berhenti:", e.message));
```
### Mencoba lagi
Gangguan sebentar sering hilang sendiri. Coba lagi dengan jeda yang makin panjang.
```node
import { setTimeout as tidur } from "node:timers/promises";

async function cobaLagi(kerja, kali = 3, jeda = 5) {
  for (let i = 1; ; i++) {
    try {
      return await kerja(i);
    } catch (e) {
      if (i === kali) throw e;
      await tidur(jeda * 2 ** (i - 1));
    }
  }
}

console.log(await cobaLagi(async (ke) => {
  console.log("percobaan", ke);
  if (ke < 3) throw new Error("gagal");
  return "berhasil";
}));
```
> Hanya ulangi pekerjaan yang aman diulang. Mengulang “bayar pesanan” bisa menagih dua kali.
! TimeoutError: The operation was aborted due to timeout | Batas waktunya habis. | Layanan tujuan lambat, atau batasnya terlalu pendek. | Tangkap galatnya dan beri jawaban cadangan.
?? nd-batal-waktu | isi | Batas dua detik | 20
Beri batas waktu 2 detik pada permintaan ini.
```start
async function ambil(alamat) {
  const res = await fetch(alamat, { ___: AbortSignal.___(___) });
  return res.json();
}
```
```solve
async function ambil(alamat) {
  const res = await fetch(alamat, { signal: AbortSignal.timeout(2000) });
  return res.json();
}
```
~ signal: AbortSignal.timeout(2000) :: Batasnya 2000 milidetik
* Waktunya ditulis dalam milidetik.
?? nd-batal-ulang | tulis | Mencoba lagi | 45
Tulis `cobaLagi(kerja, kali)`. Jalankan `kerja()` sampai berhasil, paling banyak `kali` kali. Kalau semuanya gagal, lempar galat yang **terakhir**.
```solve
async function cobaLagi(kerja, kali) {
  for (let i = 1; ; i++) {
    try {
      return await kerja();
    } catch (e) {
      if (i === kali) throw e;
    }
  }
}
```
= (async () => { let n = 0; const h = await cobaLagi(async () => { if (++n < 3) throw new Error("x"); return "ok"; }, 5); return [h, n]; })() ==> ["ok",3] :: Berhenti begitu berhasil
= (async () => { let n = 0; try { await cobaLagi(async () => { throw new Error("ke-" + ++n); }, 3); } catch (e) { return [e.message, n]; } })() ==> ["ke-3",3] :: Menyerah setelah 3 kali
* `return await` di dalam `try` membuat galatnya tertangkap di sana.
## nd-konteks | AsyncLocalStorage | Membawa nomor permintaan ke semua fungsi. | 6 | api-async-context
Server melayani banyak permintaan sekaligus, jadi catatannya bercampur. Bagaimana tahu catatan mana milik siapa, tanpa mengoper `id` ke setiap fungsi?
```js
// konteks.mjs
import { AsyncLocalStorage } from "node:async_hooks";
import { setTimeout as tidur } from "node:timers/promises";

const konteks = new AsyncLocalStorage();
const catat = (teks) => console.log(`[${konteks.getStore().id}] ${teks}`);

async function simpan() {
  await tidur(5);
  catat("tersimpan");
}

await Promise.all(["a1", "b2"].map((id) => konteks.run({ id }, async () => {
  catat("mulai");
  await simpan();
})));
```
```out
[a1] mulai
[b2] mulai
[a1] tersimpan
[b2] tersimpan
```
Fungsi `simpan` tidak menerima `id`, tetapi `catat` di dalamnya tetap tahu.
: konteks.run(isi, fungsi) :: Menjalankan fungsi dengan isi tertentu.
: konteks.getStore() :: Membaca isi itu, dari kedalaman mana pun. Di luar `run`, hasilnya `undefined`.
### Di server
```js
import { randomUUID } from "node:crypto";

app.use((req, res, next) => {
  const id = randomUUID();
  res.set("X-Request-Id", id);
  konteks.run({ id }, next);
});
```
Kalau pengguna melaporkan masalah dan menyebut nomor ini, kamu bisa mencari semua catatannya.
> Pakai untuk hal yang benar-benar ada di mana-mana, seperti nomor permintaan. Data biasa tetap lebih jelas kalau dioper sebagai parameter.
?? nd-konteks-id | isi | Nomor di setiap catatan | 25
Lengkapi supaya `next` berjalan dengan isi `{ id }`, dan `catat` membacanya. Latihan ini memeriksa tulisan kodenya.
```start
import { AsyncLocalStorage } from "node:async_hooks";

const konteks = new ___();
const catat = (teks) => console.log(konteks.___()?.id, teks);

function pasangId(req, res, next) {
  const id = crypto.randomUUID();
  konteks.___({ id }, next);
}
```
```solve
import { AsyncLocalStorage } from "node:async_hooks";

const konteks = new AsyncLocalStorage();
const catat = (teks) => console.log(konteks.getStore()?.id, teks);

function pasangId(req, res, next) {
  const id = crypto.randomUUID();
  konteks.run({ id }, next);
}
```
~ new AsyncLocalStorage() :: Tempat penyimpanannya dibuat
~ konteks.getStore() :: Isinya dibaca dengan getStore
~ konteks.run({ id }, next) :: Permintaan dijalankan di dalam run
* Tiga namanya ada di contoh pertama.
