# Stream
## nd-stream | Mengenal stream | Data yang mengalir sedikit demi sedikit. | 7 | api-stream,learn-stream
Bayangkan memindahkan air satu kolam. Kamu bisa mengangkat kolamnya sekaligus, atau memakai selang. **Stream** adalah selangnya.
`readFile` memuat file 2 GB ke memori. Dengan stream, yang ada di memori hanya potongan 64 KB pada satu waktu.
```node
import { writeFileSync, createReadStream } from "node:fs";

writeFileSync("besar.txt", "x".repeat(150_000));

let potongan = 0, byte = 0;
for await (const isi of createReadStream("besar.txt")) {
  potongan++;
  byte += isi.length;
}
console.log(potongan, "potongan,", byte, "byte");
```
: Readable :: Sumber data. File yang dibaca, permintaan yang masuk, `process.stdin`.
: Writable :: Tujuan data. File yang ditulis, jawaban server, `process.stdout`.
: Transform :: Di tengah. Mengubah data yang lewat, misalnya memampatkan.
### Membuat stream dari data biasa
```node
import { Readable } from "node:stream";

const sumber = Readable.from(["Kopi", "Teh", "Roti"]);
for await (const x of sumber) console.log(x);
```
Fungsi generator juga bisa, jadi datanya dibuat saat dibutuhkan:
```node
import { Readable } from "node:stream";

async function* halaman() {
  for (let n = 1; n <= 3; n++) yield { halaman: n };
}
console.log(await Readable.from(halaman()).toArray());
```
### Memakai kejadian
Cara lama memakai `data`, `end`, dan `error`. Kamu masih akan melihatnya:
```node
import { Readable } from "node:stream";

Readable.from(["a", "b"])
  .on("data", (x) => console.log("data", x))
  .on("end", () => console.log("habis"))
  .on("error", (e) => console.log(e.message));
```
`for await` lebih mudah, karena galatnya bisa ditangkap dengan `try`.
### Mengumpulkan semuanya
```node
import { Readable } from "node:stream";
import { json, text } from "node:stream/consumers";

console.log(await text(Readable.from(["ko", "pi"])));
console.log(await json(Readable.from(['{"harga":', "18000}"])));
```
> Potongan bisa terputus di tengah huruf atau di tengah baris. Jangan menganggap satu potongan berisi satu baris utuh.
?? nd-stream-hitung | tulis | Ukuran tanpa memuat semua | 35
Tulis `hitungByte(stream)` yang menjumlahkan panjang setiap potongan, tanpa menyimpan isinya.
```solve
async function hitungByte(stream) {
  let total = 0;
  for await (const potongan of stream) total += potongan.length;
  return total;
}
```
= hitungByte(require("node:stream").Readable.from([Buffer.from("kopi"), Buffer.from("teh")])) ==> 7
~ for await :: Membaca potongan satu per satu
* `for await (const potongan of stream)`.
## nd-pipeline | Menyambung dengan pipeline | Dari sumber ke tujuan, dengan galat yang tertangkap. | 7 | api-stream,api-zlib
`pipeline` menyambungkan sumber, pengubah, dan tujuan. Kalau salah satu gagal, semuanya ditutup.
```node
import { createReadStream, createWriteStream, readFileSync, writeFileSync } from "node:fs";
import { pipeline } from "node:stream/promises";

writeFileSync("asal.txt", "kopi susu");
await pipeline(createReadStream("asal.txt"), createWriteStream("salinan.txt"));
console.log(readFileSync("salinan.txt", "utf8"));
```
### Memampatkan file
```js
// pampat.mjs
import { createReadStream, createWriteStream, statSync, writeFileSync } from "node:fs";
import { pipeline } from "node:stream/promises";
import { createGzip, createGunzip } from "node:zlib";

writeFileSync("catatan.log", "INFO permintaan masuk\n".repeat(5000));

await pipeline(createReadStream("catatan.log"), createGzip(), createWriteStream("catatan.log.gz"));
await pipeline(createReadStream("catatan.log.gz"), createGunzip(), createWriteStream("kembali.log"));

console.log(statSync("catatan.log").size, statSync("kembali.log").size);
console.log("lebih kecil:", statSync("catatan.log.gz").size < 1000);
```
```out
110000 110000
lebih kecil: true
```
File 110 KB menjadi kurang dari 1 KB, tanpa pernah memuat seluruhnya ke memori.
### Pengubah dari fungsi generator
```node
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

await pipeline(
  Readable.from(["kopi", "teh", "roti"]),
  async function* (sumber) {
    for await (const nama of sumber) if (nama.length === 4) yield nama.toUpperCase();
  },
  async (sumber) => {
    for await (const nama of sumber) console.log(nama);
  },
);
```
### Mengapa tidak .pipe() saja?
```banding js
sumber.pipe(gzip).pipe(tujuan);
---
await pipeline(sumber, gzip, tujuan);
---
Dengan `.pipe()`, galat di `sumber` tidak diteruskan. `tujuan` tetap terbuka, dan filenya tidak pernah ditutup.
```
! ERR_STREAM_PREMATURE_CLOSE | Aliran ditutup sebelum selesai. | Koneksi putus, atau stream dihancurkan di tengah jalan. | Tangkap dengan `try` di sekitar `pipeline`, lalu hapus hasil yang belum lengkap.
?? nd-pipeline-salin | isi | Menyalin file besar | 25
Lengkapi supaya file disalin lewat stream dan ditunggu sampai selesai.
```file asal.txt
kopi hangat
```
```start
import { createReadStream, createWriteStream } from "node:fs";
import { ___ } from "node:stream/promises";

async function salin(dari, ke) {
  await ___(___(dari), ___(ke));
}
```
```solve
import { createReadStream, createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";

async function salin(dari, ke) {
  await pipeline(createReadStream(dari), createWriteStream(ke));
}
```
= (async () => { await salin("asal.txt", "b.txt"); return require("node:fs").readFileSync("b.txt", "utf8"); })() ==> "kopi hangat"
= salin("tidak-ada.txt", "c.txt").then(() => "diam", (e) => e.code) ==> "ENOENT" :: Galatnya sampai ke pemanggil
* Urutannya: sumber, lalu tujuan.
## nd-transform | Membuat pengubah sendiri | Kelas Transform dan mode objek. | 7 | api-stream
`Transform` menerima potongan, mengubahnya, lalu meneruskannya.
```node
import { Readable, Transform } from "node:stream";

const kapital = new Transform({
  transform(potongan, encoding, selesai) {
    selesai(null, potongan.toString().toUpperCase());
  },
});

let hasil = "";
for await (const x of Readable.from(["kopi ", "susu"]).pipe(kapital)) hasil += x;
console.log(hasil);
```
: potongan :: Data yang masuk, biasanya `Buffer`.
: selesai(galat, hasil) :: Dipanggil **sekali** untuk setiap potongan.
: this.push(x) :: Mengeluarkan data. Boleh berkali-kali.
: flush(selesai) :: Dipanggil di akhir, untuk sisa yang masih disimpan.
### Mode objek
Stream biasa hanya membawa byte dan teks. Dengan `objectMode: true`, isinya boleh objek apa saja.
```node
import { Readable, Transform } from "node:stream";

const denganPajak = new Transform({
  objectMode: true,
  transform(menu, _, selesai) {
    selesai(null, { ...menu, total: menu.harga * 1.11 });
  },
});

const sumber = Readable.from([{ nama: "Kopi", harga: 10000 }, { nama: "Teh", harga: 20000 }]);
for await (const x of sumber.pipe(denganPajak)) console.log(x.nama, Math.round(x.total));
```
### Menyimpan sisa: memecah per baris
Potongan bisa berhenti di tengah baris. Simpan sisanya sampai potongan berikutnya datang.
```node
import { Readable, Transform } from "node:stream";

function perBaris() {
  let sisa = "";
  return new Transform({
    readableObjectMode: true,
    transform(potongan, _, selesai) {
      const baris = (sisa + potongan).split("\n");
      sisa = baris.pop();
      for (const b of baris) this.push(b);
      selesai();
    },
    flush(selesai) {
      if (sisa) this.push(sisa);
      selesai();
    },
  });
}

console.log(await Readable.from(["kopi\nte", "h\nro", "ti"]).pipe(perBaris()).toArray());
```
### Cara singkat untuk hal sederhana
```node
import { Readable } from "node:stream";

const hasil = await Readable.from([1, 2, 3, 4, 5])
  .filter((x) => x % 2 === 1)
  .map((x) => x * 10)
  .toArray();
console.log(hasil);
```
! Callback called multiple times | `selesai` dipanggil lebih dari sekali. | Lupa `return` sesudah memanggilnya di dalam `if`. | Tulis `return selesai(…)`.
?? nd-transform-diskon | tulis | Pengubah diskon | 40
Buat fungsi `diskon(persen)` yang mengembalikan `Transform` mode objek. Setiap objek diteruskan dengan `harga` yang sudah dipotong.
```solve
import { Transform } from "node:stream";

function diskon(persen) {
  return new Transform({
    objectMode: true,
    transform(menu, _, selesai) {
      selesai(null, { ...menu, harga: menu.harga * (1 - persen / 100) });
    },
  });
}
```
= require("node:stream").Readable.from([{ nama: "Kopi", harga: 20000 }, { nama: "Teh", harga: 10000 }]).pipe(diskon(50)).toArray() ==> [{"nama":"Kopi","harga":10000},{"nama":"Teh","harga":5000}]
* Parameter pertama `selesai` adalah galat. Isi dengan `null`.
## nd-tekanan | Backpressure | Saat tujuan lebih lambat dari sumber. | 6 | api-stream,learn-backpressure
Disk membaca 500 MB per detik, tetapi internet pengguna hanya 1 MB per detik. Kalau sumber tidak direm, 499 MB per detik menumpuk di memori.
**Backpressure** adalah rem itu. `write()` memberi tahu lewat hasilnya:
```node
import { Writable } from "node:stream";

const lambat = new Writable({
  objectMode: true,
  highWaterMark: 2,
  write(x, _, selesai) { setTimeout(selesai, 5); },
});

console.log(lambat.write("a"));
console.log(lambat.write("b"));
lambat.once("drain", () => console.log("sudah longgar"));
```
: true :: Silakan lanjut.
: false :: Penuh. Tunggu kabar `drain` sebelum menulis lagi.
: highWaterMark :: Batas penampungan. Bawaannya 64 KB untuk byte dan 16 untuk objek.
Data yang ditulis saat `false` **tidak hilang**. Ia hanya menumpuk di memori.
### Menulis dengan sopan
```node
import { once } from "node:events";
import { Writable } from "node:stream";

let diterima = 0;
const tujuan = new Writable({ highWaterMark: 10, write(x, _, selesai) { diterima += x.length; setTimeout(selesai, 1); } });

for (let i = 0; i < 5; i++) {
  if (!tujuan.write("12345678")) await once(tujuan, "drain");
}
tujuan.end();
await once(tujuan, "finish");
console.log(diterima, "byte terkirim");
```
### Yang mengurusnya untukmu
`pipeline`, `.pipe()`, dan `for await` sudah mengerem sendiri. Kamu hanya perlu memikirkannya saat memanggil `write()` langsung di dalam perulangan.
```banding js
for await (const x of sumber) tujuan.write(x);
---
await pipeline(sumber, tujuan);
---
Yang pertama mengabaikan hasil `write()`. Untuk data besar, memori akan membengkak.
```
?? nd-tekanan-tunggu | perbaiki | Penulis yang tidak sabar | 40
`kirim` mengabaikan tanda penuh. Perbaiki supaya menunggu `drain` setiap kali `write` mengembalikan `false`.
```start
import { once } from "node:events";

async function kirim(tujuan, daftar) {
  for (const x of daftar) {
    tujuan.write(x);
  }
}
```
```solve
import { once } from "node:events";

async function kirim(tujuan, daftar) {
  for (const x of daftar) {
    if (!tujuan.write(x)) await once(tujuan, "drain");
  }
}
```
= (async () => { const { Writable } = require("node:stream"); let puncak = 0; const w = new Writable({ objectMode: true, highWaterMark: 2, write(x, _, ok) { puncak = Math.max(puncak, w.writableLength); setTimeout(ok, 1); } }); await kirim(w, [1, 2, 3, 4, 5, 6]); w.end(); await require("node:events").once(w, "finish"); return puncak <= 2; })() ==> true :: Penampungannya tidak pernah lewat batas
* `once` mengembalikan promise.
## nd-baris | CSV dan data per baris | Mengolah file besar tanpa menghabiskan memori. | 7 | api-readline,api-stream
```node
import { createReadStream, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";

writeFileSync("penjualan.csv", "menu,jumlah,harga\nKopi,3,18000\nTeh,5,10000\nKopi,2,18000\n");

const total = {};
let judul = true;
for await (const baris of createInterface({ input: createReadStream("penjualan.csv") })) {
  if (judul) { judul = false; continue; }
  const [menu, jumlah, harga] = baris.split(",");
  total[menu] = (total[menu] ?? 0) + Number(jumlah) * Number(harga);
}
console.log(total);
```
File 10 GB pun bisa diolah dengan cara ini, karena hanya totalnya yang disimpan.
### CSV yang sebenarnya lebih rumit
`"Kopi, panas",3` adalah dua kolom, bukan tiga, karena koma di dalam kutip bukan pemisah. Untuk data dari Excel, pakai paket `csv-parse`.
```js
import { parse } from "csv-parse";

await pipeline(createReadStream("data.csv"), parse({ columns: true }), async (baris) => {
  for await (const x of baris) await simpan(x);
});
```
### JSON per baris
Untuk data besar, tulis satu objek JSON di setiap baris. Bentuk ini disebut **NDJSON**. Menambah data cukup dengan `appendFile`, dan membacanya cukup per baris.
```node
import { appendFile, open } from "node:fs/promises";

for (const x of [{ id: 1, nama: "Kopi" }, { id: 2, nama: "Teh" }]) {
  await appendFile("menu.ndjson", JSON.stringify(x) + "\n");
}

const berkas = await open("menu.ndjson");
for await (const baris of berkas.readLines()) console.log(JSON.parse(baris).nama);
```
### Bertanya di terminal
```js
import { createInterface } from "node:readline/promises";

const tanya = createInterface({ input: process.stdin, output: process.stdout });
const nama = await tanya.question("Siapa namamu? ");
console.log(`Halo, ${nama}!`);
tanya.close();
```
Kalau lupa `close()`, program tidak pernah selesai karena masih menunggu papan ketik.
?? nd-baris-total | tulis | Total dari CSV | 45
Tulis `terlaris(alamat)`. File CSV berisi kolom `menu,jumlah` dengan baris judul. Jumlahkan per menu, lalu kembalikan **nama** menu dengan jumlah terbanyak.
```file jual.csv
menu,jumlah
Kopi,3
Teh,10
Kopi,9
```
```solve
import { open } from "node:fs/promises";

async function terlaris(alamat) {
  const total = {};
  const berkas = await open(alamat);
  let judul = true;
  for await (const baris of berkas.readLines()) {
    if (judul) { judul = false; continue; }
    const [menu, jumlah] = baris.split(",");
    total[menu] = (total[menu] ?? 0) + Number(jumlah);
  }
  return Object.entries(total).toSorted((a, b) => b[1] - a[1])[0][0];
}
```
= terlaris("jual.csv") ==> "Kopi" :: Kopi 12, Teh 10
* Jumlahnya teks. Ubah dengan `Number` sebelum dijumlahkan.
