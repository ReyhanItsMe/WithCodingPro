# Berkas dan folder
## nd-baca | Membaca file | readFile, encoding, dan file besar. | 6 | api-fs,learn-read
```node
import { readFile, writeFile } from "node:fs/promises";

await writeFile("menu.txt", "Kopi\nTeh\nRoti");

const isi = await readFile("menu.txt", "utf8");
console.log(isi.split("\n"));

const mentah = await readFile("menu.txt");
console.log(mentah.length, "byte:", mentah.subarray(0, 4));
```
Dengan `"utf8"`, hasilnya teks. Tanpa itu, hasilnya `Buffer`. Pakai `Buffer` untuk gambar, suara, dan file biner lain.
### Tiga gaya yang akan kamu temui
: node:fs/promises :: `await readFile(…)`. **Pakai ini.**
: fs.readFileSync :: Menunggu sambil memblokir. Hanya untuk skrip kecil atau saat program mulai.
: fs.readFile(…, callback) :: Gaya lama.
### Membaca JSON
```node
import { readFile, writeFile } from "node:fs/promises";

await writeFile("menu.json", '[{"nama":"Kopi","harga":18000}]');
const menu = JSON.parse(await readFile("menu.json", "utf8"));
console.log(menu[0].nama, menu[0].harga);
```
### Membaca baris demi baris
`readFile` memuat **seluruh** isi ke memori. Untuk file besar, misalnya catatan server ratusan MB, baca per baris:
```node
import { open, writeFile } from "node:fs/promises";

await writeFile("catatan.log", "INFO mulai\nGALAT koneksi putus\nINFO selesai\n");

const berkas = await open("catatan.log");
for await (const baris of berkas.readLines()) {
  if (baris.startsWith("GALAT")) console.log(baris);
}
```
Hanya beberapa baris yang ada di memori pada satu waktu.
### Sudah ada atau belum?
```banding js
if (existsSync("menu.json")) {
  data = await readFile("menu.json", "utf8");
}
---
try {
  data = await readFile("menu.json", "utf8");
} catch (e) {
  if (e.code !== "ENOENT") throw e;
}
---
Di antara pemeriksaan dan pembacaan, file bisa dihapus program lain. Lebih aman langsung membaca, lalu menangani kalau tidak ada.
```
! EISDIR: illegal operation on a directory, read | Yang dibaca ternyata folder. | Alamatnya menunjuk ke folder, bukan file. | Tambahkan nama filenya.
?? nd-baca-hitung | tulis | Menghitung baris galat | 35
Tulis fungsi async `hitungGalat(alamat)` yang mengembalikan jumlah baris yang diawali `GALAT`.
```file server.log
INFO mulai
GALAT koneksi putus
INFO tersambung lagi
GALAT waktu habis
```
```solve
import { readFile } from "node:fs/promises";

async function hitungGalat(alamat) {
  const isi = await readFile(alamat, "utf8");
  return isi.split("\n").filter((baris) => baris.startsWith("GALAT")).length;
}
```
= hitungGalat("server.log") ==> 2
~ await :: Hasil bacaan ditunggu
* Tanpa `"utf8"`, hasilnya `Buffer` dan tidak punya `split`.
## nd-tulis | Menulis file | Menimpa, menambah, dan menulis dengan aman. | 7 | api-fs,learn-write
```node
import { appendFile, readFile, writeFile } from "node:fs/promises";

await writeFile("catatan.txt", "baris pertama\n");
await appendFile("catatan.txt", "baris kedua\n");
console.log(await readFile("catatan.txt", "utf8"));

await writeFile("catatan.txt", "diganti");
console.log(await readFile("catatan.txt", "utf8"));
```
: writeFile :: Membuat file, atau **menimpa** seluruh isinya.
: appendFile :: Menambah di akhir. Dibuat kalau belum ada.
: flag: "wx" :: Hanya membuat file baru, dan gagal kalau sudah ada.
```node
import { writeFile } from "node:fs/promises";

await writeFile("nota-1.txt", "lunas", { flag: "wx" });
await writeFile("nota-1.txt", "batal", { flag: "wx" }).catch((e) => console.log(e.code));
```
### JSON yang enak dibaca
```node
console.log(JSON.stringify({ nama: "Kopi", harga: 18000 }, null, 2));
```
Angka `2` memberi jarak dua spasi. Untuk data yang dibaca mesin saja, tidak perlu.
### Menulis tanpa risiko rusak
Kalau listrik padam saat `writeFile` baru separuh jalan, isi lama hilang dan isi baru belum lengkap. Tulis ke file sementara, lalu ganti namanya.
```node
import { readFile, rename, writeFile } from "node:fs/promises";

async function simpanAman(alamat, isi) {
  const sementara = `${alamat}.${process.pid}.tmp`;
  await writeFile(sementara, isi);
  await rename(sementara, alamat);
}

await simpanAman("menu.json", '["Kopi"]');
console.log(await readFile("menu.json", "utf8"));
```
`rename` di disk yang sama terjadi sekaligus. Pembaca lain melihat isi lama atau isi baru, tidak pernah separuh.
### Dua tulisan bersamaan
```banding js
simpan(a);
simpan(b);
---
await simpan(a);
await simpan(b);
---
Tanpa `await`, dua tulisan ke file yang sama berjalan bersamaan. Hasil akhirnya tidak bisa ditebak.
```
! EACCES: permission denied, open '/etc/menu' | Tidak punya izin menulis di sana. | Alamatnya milik sistem. | Tulis di folder proyek atau folder rumahmu. Jangan memakai `sudo` untuk ini.
?? nd-tulis-tambah | perbaiki | Catatan yang selalu hilang | 20
Setiap `catat` menghapus catatan sebelumnya. Perbaiki supaya tulisannya bertambah.
```start
import { writeFile } from "node:fs/promises";

async function catat(teks) {
  await writeFile("harian.txt", teks + "\n");
}
```
```solve
import { appendFile } from "node:fs/promises";

async function catat(teks) {
  await appendFile("harian.txt", teks + "\n");
}
```
= (async () => { await catat("pagi"); await catat("sore"); return require("node:fs").readFileSync("harian.txt", "utf8"); })() ==> "pagi\nsore\n" :: Dua catatan tersimpan
* Nama fungsinya berarti “menambahkan di akhir”.
?? nd-tulis-aman | tulis | Simpan dengan aman | 40
Tulis `simpan(alamat, data)`. Tulis JSON dari `data` ke `alamat + ".tmp"`, lalu ganti namanya menjadi `alamat`.
```solve
import { rename, writeFile } from "node:fs/promises";

async function simpan(alamat, data) {
  await writeFile(`${alamat}.tmp`, JSON.stringify(data));
  await rename(`${alamat}.tmp`, alamat);
}
```
= (async () => { await simpan("a.json", [1, 2]); const fs = require("node:fs"); return [fs.readFileSync("a.json", "utf8"), fs.existsSync("a.json.tmp")]; })() ==> ["[1,2]",false] :: Isinya benar dan file sementaranya hilang
~ rename( :: Memakai rename
* `rename(dari, ke)`.
## nd-folder | Bekerja dengan folder | Membuat, melihat isi, dan menelusuri. | 7 | api-fs,learn-folder
```node
import { mkdir, readdir, writeFile } from "node:fs/promises";

await mkdir("data/2026/desember", { recursive: true });
await writeFile("data/menu.json", "[]");
await writeFile("data/2026/desember/nota.txt", "lunas");

console.log((await readdir("data")).toSorted());
```
`recursive: true` membuat semua folder di jalurnya, dan tidak gagal kalau sudah ada.
### Membedakan file dan folder
```node
import { mkdir, readdir, writeFile } from "node:fs/promises";

await mkdir("data/foto", { recursive: true });
await writeFile("data/menu.json", "[]");

const isi = await readdir("data", { withFileTypes: true });
for (const x of isi.toSorted((a, b) => a.name.localeCompare(b.name))) {
  console.log(x.isDirectory() ? "folder" : "file  ", x.name);
}
```
### Sampai ke dalam-dalamnya
```node
import { mkdir, readdir, writeFile } from "node:fs/promises";

await mkdir("situs/gambar", { recursive: true });
await writeFile("situs/index.html", "");
await writeFile("situs/gambar/kopi.png", "");

const semua = await readdir("situs", { recursive: true });
console.log(semua.toSorted());
```
### Mencari dengan pola
```js
// cari.mjs
import { glob, mkdir, writeFile } from "node:fs/promises";

await mkdir("src/bagian", { recursive: true });
await writeFile("src/a.js", "");
await writeFile("src/bagian/b.js", "");
await writeFile("src/catatan.md", "");

const hasil = await Array.fromAsync(glob("src/**/*.js"));
console.log(hasil.toSorted());
```
```out
[ 'src/a.js', 'src/bagian/b.js' ]
```
: * :: Nama apa saja di folder itu.
: ** :: Folder apa saja, sedalam apa pun.
: {js,ts} :: Salah satu dari pilihan.
### Folder sementara
```js
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const kerja = await mkdtemp(join(tmpdir(), "kedai-"));
try {
  await olah(kerja);
} finally {
  await rm(kerja, { recursive: true, force: true });
}
```
Namanya selalu baru, jadi dua program tidak saling mengganggu.
> Urutan hasil `readdir` tidak dijamin sama di semua sistem. Urutkan sendiri kalau urutannya penting.
! EEXIST: file already exists, mkdir 'data' | Foldernya sudah ada. | `mkdir` tanpa `recursive`. | Tambahkan `{ recursive: true }`.
?? nd-folder-gambar | tulis | Kumpulkan gambar | 40
Tulis `daftarGambar(folder)`. Kembalikan nama semua file `.png` dan `.jpg` di folder itu, **termasuk** di dalam subfolder, dalam urutan abjad.
```file foto/b.jpg
x
```
```file foto/a.png
x
```
```file foto/catatan.txt
x
```
```file foto/liburan/c.png
x
```
```solve
import { readdir } from "node:fs/promises";
import { extname } from "node:path";

async function daftarGambar(folder) {
  const semua = await readdir(folder, { recursive: true });
  return semua.filter((x) => [".png", ".jpg"].includes(extname(x))).toSorted();
}
```
= daftarGambar("foto") ==> ["a.png","b.jpg","liburan/c.png"]
* `readdir` menerima `{ recursive: true }`.
## nd-info | Keterangan, pindah, dan hapus | stat, rename, copyFile, dan rm. | 6 | api-fs,learn-stat
```node
import { stat, writeFile } from "node:fs/promises";

await writeFile("menu.txt", "Kopi ☕");
const info = await stat("menu.txt");

console.log(info.size, "byte");
console.log(info.isFile(), info.isDirectory());
console.log(info.mtime instanceof Date);
```
: size :: Ukuran dalam byte.
: mtime :: Kapan isinya terakhir diubah.
: birthtime :: Kapan dibuat.
### Memindah, menyalin, dan menghapus
```node
import { copyFile, readdir, rename, rm, writeFile } from "node:fs/promises";

await writeFile("draf.txt", "halo");
await copyFile("draf.txt", "cadangan.txt");
await rename("draf.txt", "final.txt");
console.log((await readdir(".")).filter((x) => x.endsWith(".txt")).toSorted());

await rm("cadangan.txt");
await rm("tidak-ada.txt", { force: true });
console.log((await readdir(".")).filter((x) => x.endsWith(".txt")));
```
: rm(x) :: Menghapus file.
: rm(x, { recursive: true }) :: Menghapus folder beserta **seluruh** isinya. Tidak ada tempat sampah.
: rm(x, { force: true }) :: Tidak gagal kalau filenya sudah tidak ada.
: cp(a, b, { recursive: true }) :: Menyalin folder.
> Sebelum menulis `rm` dengan `recursive`, cetak dulu alamatnya. Variabel kosong bisa membuat alamat itu menunjuk ke folder yang salah.
### Ukuran yang mudah dibaca
```node
function ukuran(byte) {
  const nama = ["B", "KB", "MB", "GB"];
  let i = 0;
  while (byte >= 1024 && i < nama.length - 1) { byte /= 1024; i++; }
  return `${byte.toFixed(i ? 1 : 0)} ${nama[i]}`;
}

console.log(ukuran(512), ukuran(1536), ukuran(5 * 1024 * 1024));
```
! EXDEV: cross-device link not permitted, rename | Tujuannya berada di disk lain. | `rename` hanya bekerja di disk yang sama. | Salin dengan `copyFile`, lalu hapus aslinya.
?? nd-info-total | tulis | Total ukuran folder | 45
Tulis `totalUkuran(folder)`. Jumlahkan ukuran semua file langsung di dalam folder itu. Subfolder dilewati.
```file data/a.txt
12345
```
```file data/b.txt
123
```
```file data/dalam/c.txt
jangan dihitung
```
```solve
import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";

async function totalUkuran(folder) {
  let total = 0;
  for (const nama of await readdir(folder)) {
    const info = await stat(join(folder, nama));
    if (info.isFile()) total += info.size;
  }
  return total;
}
```
= totalUkuran("data") ==> 8
* Nama dari `readdir` belum berisi foldernya. Sambung dengan `join`.
## nd-simpanan | Menyimpan data di file JSON | Gudang data kecil tanpa database. | 7 | api-fs
Untuk proyek kecil dengan satu proses, satu file JSON sudah cukup. Kuncinya adalah menulis bergantian.
```node
import { readFile, rename, writeFile } from "node:fs/promises";

class Gudang {
  #alamat;
  #antrean = Promise.resolve();

  constructor(alamat) { this.#alamat = alamat; }

  async baca() {
    try {
      return JSON.parse(await readFile(this.#alamat, "utf8"));
    } catch (e) {
      if (e.code === "ENOENT") return [];
      throw e;
    }
  }

  /** Menjalankan perubahan satu per satu, sesuai urutan datangnya. */
  ubah(perubahan) {
    const kerja = this.#antrean.then(async () => {
      const data = await this.baca();
      const hasil = perubahan(data);
      await writeFile(`${this.#alamat}.tmp`, JSON.stringify(data));
      await rename(`${this.#alamat}.tmp`, this.#alamat);
      return hasil;
    });
    this.#antrean = kerja.catch(() => {});
    return kerja;
  }
}

const gudang = new Gudang("menu.json");
await Promise.all(["Kopi", "Teh", "Roti"].map((nama) => gudang.ubah((data) => data.push({ nama }))));
console.log(await gudang.baca());
```
### Mengapa perlu antrean?
Tanpa antrean, tiga perubahan membaca isi lama yang sama. Lalu masing-masing menulis, dan hanya yang terakhir tersisa. Masalah ini disebut *race condition*.
1. Setiap perubahan ditempel di ujung janji sebelumnya dengan `then`.
2. `catch(() => {})` membuat antrean tetap jalan walaupun satu perubahan gagal.
3. Pemanggil tetap menerima galatnya, karena yang dikembalikan adalah `kerja`.
### Kapan harus pindah ke database?
- Datanya lebih dari beberapa ribu baris.
- Lebih dari satu proses menulis ke file yang sama.
- Kamu butuh mencari, mengurutkan, atau menggabungkan data.
Langkah berikutnya yang paling mudah adalah **SQLite**, yang juga hanya satu file. Dibahas di bab Database.
?? nd-simpanan-antre | perbaiki | Data yang saling menimpa | 45
Tiga `tambah` yang berjalan bersamaan hanya menyisakan satu nama. Perbaiki supaya semuanya tersimpan. Pakai variabel `antrean` yang sudah disediakan.
```file nama.json
[]
```
```start
import { readFile, writeFile } from "node:fs/promises";

let antrean = Promise.resolve();

async function simpan(nama) {
  const data = JSON.parse(await readFile("nama.json", "utf8"));
  data.push(nama);
  await writeFile("nama.json", JSON.stringify(data));
}

function tambah(nama) {
  return simpan(nama);
}
```
```solve
import { readFile, writeFile } from "node:fs/promises";

let antrean = Promise.resolve();

async function simpan(nama) {
  const data = JSON.parse(await readFile("nama.json", "utf8"));
  data.push(nama);
  await writeFile("nama.json", JSON.stringify(data));
}

function tambah(nama) {
  antrean = antrean.then(() => simpan(nama));
  return antrean;
}
```
= (async () => { await Promise.all([tambah("a"), tambah("b"), tambah("c")]); return JSON.parse(require("node:fs").readFileSync("nama.json", "utf8")); })() ==> ["a","b","c"] :: Ketiganya tersimpan
* Sambungkan pekerjaan baru di ujung `antrean` dengan `then`.
## nd-pantau | Memantau perubahan file | watch dan cara menghindari kabar berulang. | 5 | api-fs,api-cli
Alat seperti Vite tahu kapan kamu menyimpan file, karena sistem memberi kabar.
```js
// pantau.mjs
import { watch } from "node:fs/promises";

const batal = new AbortController();
process.once("SIGINT", () => batal.abort());

try {
  for await (const { eventType, filename } of watch("src", { recursive: true, signal: batal.signal })) {
    console.log(eventType, filename);
  }
} catch (e) {
  if (e.name !== "AbortError") throw e;
  console.log("berhenti memantau");
}
```
```text
change menu.js
change menu.js
rename baru.js
```
: change :: Isinya berubah.
: rename :: File dibuat, dihapus, atau diganti namanya.
### Satu simpanan, beberapa kabar
Banyak editor menulis dalam beberapa langkah, sehingga satu simpanan menghasilkan dua atau tiga kabar. Tunggu sampai tenang dulu:
```node
function tunggu(kerja, ms) {
  let id;
  return (...isi) => {
    clearTimeout(id);
    id = setTimeout(() => kerja(...isi), ms);
  };
}

const bangun = tunggu((nama) => console.log("membangun ulang karena", nama), 20);
bangun("a.js");
bangun("a.js");
bangun("b.js");
```
Teknik ini disebut *debounce*. Hanya kabar terakhir yang dikerjakan.
### Lebih mudah lagi
```bash
node --watch-path=./src --watch-path=./data server.js
```
Untuk memulai ulang program saat file berubah, kamu tidak perlu menulis kode sama sekali.
?? nd-pantau-tenang | isi | Tunggu sampai tenang | 30
Lengkapi supaya `kerja` hanya dijalankan sekali, sesudah 20 ms tanpa panggilan baru.
```start
function tunggu(kerja) {
  let id;
  return (x) => {
    ___(id);
    id = ___(() => kerja(x), ___);
  };
}
```
```solve
function tunggu(kerja) {
  let id;
  return (x) => {
    clearTimeout(id);
    id = setTimeout(() => kerja(x), 20);
  };
}
```
= (async () => { const isi = []; const f = tunggu((x) => isi.push(x)); f(1); f(2); f(3); await new Promise((ok) => setTimeout(ok, 60)); return isi; })() ==> [3] :: Hanya panggilan terakhir yang dikerjakan
* Batalkan timer lama sebelum membuat yang baru.
