# Modul inti
## nd-process | process: program yang sedang berjalan | Masukan, keluaran, dan kode akhir. | 7 | api-process
`process` tersedia di mana saja tanpa impor. Isinya keterangan tentang program yang sedang berjalan.
```node
console.log(process.version.startsWith("v"));
console.log(typeof process.pid);
console.log(process.argv.length);
```
: process.argv :: Kata-kata yang diketik saat menjalankan program.
: process.env :: Pengaturan dari sistem, selalu berupa teks.
: process.cwd() :: Folder tempat perintah dijalankan.
: process.platform :: `"linux"`, `"win32"`, `"darwin"`, atau `"android"`.
: process.uptime() :: Lama program berjalan, dalam detik.
### Kode akhir
Setiap program meninggalkan satu angka saat selesai. **0** berarti berhasil, angka lain berarti gagal. CI, `&&`, dan skrip lain membaca angka ini.
```js
// periksa.mjs
const berkas = process.argv[2];
if (!berkas) {
  console.error("Pakai: node periksa.mjs <berkas>");
  process.exitCode = 1;
} else {
  console.log("Memeriksa", berkas);
}
```
```bash
node periksa.mjs || echo "kode akhir: $?"
```
```out
Pakai: node periksa.mjs <berkas>
kode akhir: 1
```
```banding js
process.exit(1);
---
process.exitCode = 1;
---
`process.exit()` berhenti saat itu juga, sehingga tulisan yang belum selesai bisa hilang. `exitCode` menunggu program selesai dengan wajar.
```
### Keluaran biasa dan keluaran galat
`console.log` menulis ke **stdout**, dan `console.error` ke **stderr**. Keduanya tampak sama di layar, tetapi bisa dipisahkan:
```bash
node laporan.mjs > hasil.txt
```
Hasilnya masuk ke file, sedangkan pesan galat tetap muncul di layar.
### Menulis tanpa ganti baris
```js
process.stdout.write("Memuat");
process.stdout.write("...\n");
```
### Tanda dari luar
Saat kamu menekan Ctrl+C, program menerima tanda `SIGINT`. Server sebaiknya menangkap `SIGTERM` untuk berhenti dengan rapi. Caranya ada di materi Berhenti dengan rapi.
```node
process.once("SIGTERM", () => console.log("diminta berhenti"));
process.emit("SIGTERM");
```
> `process.cwd()` adalah folder **tempat kamu mengetik**, bukan folder file programnya. Untuk mencari file di samping programmu, pakai `import.meta.dirname`.
?? nd-process-kode | tulis | Kode akhir yang benar | 25
Tulis `kodeAkhir(galat)`. `galat` adalah array pesan. Kembalikan `0` kalau kosong, atau `1` kalau ada isinya.
```solve
function kodeAkhir(galat) {
  return galat.length === 0 ? 0 : 1;
}
```
= kodeAkhir([]) ==> 0 :: Tidak ada galat berarti 0
= kodeAkhir(["harga kosong"]) ==> 1
* Nol berarti berhasil.
## nd-env | Pengaturan dan rahasia | process.env dan file .env. | 8 | api-env,learn-env,api-util
Kata sandi database, kunci API, dan nomor port berbeda di setiap tempat. Simpan di **variabel lingkungan**, bukan di kode.
```bash
PORT=4000 node server.js
```
```text
# .env
PORT=4000
DATABASE_URL=mysql://kedai:rahasia@localhost/kedai
MODE=pengembangan
```
```bash
node --env-file=.env server.js
```
Tidak perlu paket `dotenv`. Pakai `--env-file-if-exists` kalau filenya boleh tidak ada, misalnya di server.
### Nilainya selalu teks
```node
process.env.PORT = "4000";
process.env.DEBUG = "false";

console.log(process.env.PORT + 1);
console.log(Boolean(process.env.DEBUG));
console.log(process.env.TIDAK_ADA);
```
`"false"` adalah teks yang tidak kosong, jadi dianggap benar. Bandingkan dengan teksnya: `process.env.DEBUG === "true"`.
### Periksa di satu tempat
Baca semua pengaturan saat program mulai. Kalau ada yang kurang, berhenti dengan pesan yang jelas.
```node
function bacaPengaturan(env) {
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT harus angka 1 sampai 65535");
  if (!env.DATABASE_URL) throw new Error("DATABASE_URL belum diisi");
  return { port, databaseUrl: env.DATABASE_URL, rilis: env.NODE_ENV === "production" };
}

console.log(bacaPengaturan({ PORT: "4000", DATABASE_URL: "mysql://…" }));
try {
  bacaPengaturan({ PORT: "abc" });
} catch (e) {
  console.log(e.message);
}
```
File lain cukup mengimpor hasilnya, dan tidak menyentuh `process.env` lagi.
### Aturan menjaga rahasia
1. Masukkan `.env` ke `.gitignore` **sebelum** commit pertama.
2. Simpan `.env.example` berisi nama tanpa nilainya, supaya teman tahu apa yang harus diisi.
3. Di server, isi lewat halaman pengaturan milik penyedia hosting.
4. Kalau rahasia sudah telanjur masuk Git, **ganti rahasianya**. Menghapus filenya tidak cukup, karena riwayatnya masih ada.
! .env: not found | File yang disebut `--env-file` tidak ada. | Kamu berada di folder lain, atau belum membuat filenya. | Salin dari `.env.example`, atau pakai `--env-file-if-exists`.
?? nd-env-port | tulis | Membaca port | 30
Tulis `ambilPort(env)`. Kembalikan `env.PORT` sebagai angka. Kalau tidak ada atau bukan bilangan bulat 1 sampai 65535, kembalikan `3000`.
```solve
function ambilPort(env) {
  const port = Number(env.PORT);
  return Number.isInteger(port) && port >= 1 && port <= 65535 ? port : 3000;
}
```
= ambilPort({ PORT: "4000" }) ==> 4000
= ambilPort({}) ==> 3000
= ambilPort({ PORT: "abc" }) ==> 3000
= ambilPort({ PORT: "99999" }) ==> 3000
* `Number(undefined)` menghasilkan `NaN`.
?? nd-env-benar | perbaiki | Mode debug yang selalu menyala | 20
`DEBUG=false` tetap menyalakan debug. Perbaiki supaya hanya teks `true` yang menyalakannya.
```start
function debugMenyala(env) {
  return Boolean(env.DEBUG);
}
```
```solve
function debugMenyala(env) {
  return env.DEBUG === "true";
}
```
= debugMenyala({ DEBUG: "false" }) ==> false
= debugMenyala({ DEBUG: "true" }) ==> true
= debugMenyala({}) ==> false
* Bandingkan dengan teksnya.
## nd-path | Alamat file dengan path | Menyusun dan membedah alamat. | 7 | api-path,api-url
Windows memakai `\`, sistem lain memakai `/`. Modul `node:path` mengurus perbedaannya.
```node
import path from "node:path";

console.log(path.join("data", "2026", "menu.json"));
console.log(path.join("data", "..", "gambar", "kopi.png"));
console.log(path.basename("/data/menu.json"));
console.log(path.basename("/data/menu.json", ".json"));
console.log(path.extname("foto.liburan.jpg"));
console.log(path.dirname("/data/menu.json"));
```
: join :: Menyambung bagian, dan merapikan `..`.
: resolve :: Menghasilkan alamat **lengkap** dari akar.
: basename :: Nama filenya saja.
: extname :: Akhiran, termasuk titiknya.
: relative :: Jalan dari satu folder ke yang lain.
```node
import path from "node:path";

console.log(path.resolve("/kedai", "data", "menu.json"));
console.log(path.resolve("/kedai", "/etc/passwd"));
console.log(path.relative("/kedai/src", "/kedai/data/menu.json"));
console.log(path.parse("/data/menu.json"));
```
Perhatikan baris kedua. `resolve` mengabaikan semua yang ada sebelum bagian yang diawali `/`.
### Alamat yang tidak bergantung pada tempat menjalankan
```js
import { join } from "node:path";
import { readFile } from "node:fs/promises";

const menu = await readFile(join(import.meta.dirname, "menu.json"), "utf8");
```
`"./menu.json"` di `readFile` dihitung dari `process.cwd()`. Kalau program dijalankan dari folder lain, filenya tidak ketemu.
### Menjaga pengguna tetap di folder yang benar
Nama file dari pengguna bisa berisi `../` untuk keluar dari folder yang kamu izinkan.
```node
import path from "node:path";

function amankan(folder, nama) {
  const lengkap = path.resolve(folder, nama);
  return lengkap.startsWith(folder + path.sep) ? lengkap : null;
}

console.log(amankan("/kedai/foto", "kopi.png"));
console.log(amankan("/kedai/foto", "../../etc/passwd"));
```
`path.sep` ditambahkan supaya folder `/kedai/foto-rahasia` tidak ikut lolos.
! ENOENT: no such file or directory, open 'menu.json' | File tidak ada di tempat yang dicari. | Alamatnya dihitung dari folder tempat kamu mengetik perintah. | Pakai `join(import.meta.dirname, "menu.json")`.
?? nd-path-ganti | tulis | Ganti akhiran | 30
Tulis `gantiAkhiran(alamat, akhiran)`. Contohnya `gantiAkhiran("foto/kopi.png", ".webp")` menghasilkan `"foto/kopi.webp"`. Pakai `node:path`.
```solve
import path from "node:path";

function gantiAkhiran(alamat, akhiran) {
  const nama = path.basename(alamat, path.extname(alamat));
  return path.join(path.dirname(alamat), nama + akhiran);
}
```
= gantiAkhiran("foto/kopi.png", ".webp") ==> "foto/kopi.webp"
= gantiAkhiran("a/b.c/liburan.bali.jpg", ".png") ==> "a/b.c/liburan.bali.png" :: Hanya akhiran terakhir yang diganti
~ node:path :: Memakai node:path
* `basename` menerima akhiran yang ingin dibuang.
?? nd-path-aman | perbaiki | Folder yang bocor | 40
Fungsi ini membiarkan pengguna membuka file di luar `/kedai/foto`. Kembalikan `null` kalau hasilnya berada di luar folder itu.
```start
import path from "node:path";

function amankan(nama) {
  return path.join("/kedai/foto", nama);
}
```
```solve
import path from "node:path";

function amankan(nama) {
  const lengkap = path.resolve("/kedai/foto", nama);
  return lengkap.startsWith("/kedai/foto/") ? lengkap : null;
}
```
= amankan("kopi.png") ==> "/kedai/foto/kopi.png"
= amankan("../../etc/passwd") ==> null
= amankan("../foto-rahasia/a.png") ==> null :: Folder yang namanya mirip juga ditolak
= amankan("a/../kopi.png") ==> "/kedai/foto/kopi.png" :: Titik dua yang tetap di dalam boleh
* Periksa sesudah alamatnya dirapikan, bukan sebelumnya.
## nd-buffer | Buffer: data mentah | Byte, teks, dan base64. | 7 | api-buffer
Teks, gambar, dan suara semuanya disimpan sebagai **byte**, yaitu angka 0 sampai 255. `Buffer` adalah wadah byte di Node.js.
```node
const data = Buffer.from("Kopi");
console.log(data);
console.log(data[0], data.length);
console.log(data.toString("utf8"));
```
Angka yang tampil memakai basis 16. `4b` sama dengan 75, yaitu kode huruf K.
### Panjang teks tidak sama dengan jumlah byte
```node
const teks = "Kopi ☕";
console.log(teks.length);
console.log(Buffer.byteLength(teks));
```
Satu emoji bisa memakan 3 atau 4 byte. Untuk ukuran file dan `Content-Length`, yang dipakai adalah jumlah byte.
### Mengubah bentuk
```node
const data = Buffer.from("sabrina:rahasia");
console.log(data.toString("base64"));
console.log(data.toString("base64url"));
console.log(data.toString("hex"));
console.log(Buffer.from("c2FicmluYTpyYWhhc2lh", "base64").toString());
```
: base64 :: Byte menjadi huruf biasa, supaya bisa ditempel di JSON atau email.
: base64url :: Sama, tetapi aman untuk alamat web.
: hex :: Dua huruf untuk setiap byte.
> Base64 **bukan** enkripsi. Siapa pun bisa membalikkannya, seperti di baris terakhir.
### Menyambung dan memotong
```node
const a = Buffer.from("Kopi ");
const b = Buffer.from("susu");
const semua = Buffer.concat([a, b]);
console.log(semua.toString(), semua.subarray(0, 4).toString());
console.log(a.equals(Buffer.from("Kopi ")));
```
`subarray` tidak menyalin. Mengubah potongannya berarti mengubah aslinya.
### Mengenali jenis file dari isinya
```node
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]);
const tanda = Buffer.from("89504e470d0a1a0a", "hex");
console.log(png.subarray(0, 8).equals(tanda));
```
Nama file bisa bohong, tetapi delapan byte pertama gambar PNG selalu sama.
! The first argument must be of type string or an instance of Buffer | Datanya bukan teks atau byte. | Mengirim objek langsung ke `Buffer.from` atau `res.end`. | Ubah dulu dengan `JSON.stringify(data)`.
?? nd-buffer-basic | tulis | Membuka tanda pengenal | 35
Header `Authorization` gaya Basic berisi `Basic ` lalu base64 dari `nama:sandi`. Tulis `bukaBasic(header)` yang mengembalikan `{ nama, sandi }`, atau `null` kalau tidak diawali `Basic `. Sandi boleh memuat titik dua.
```solve
function bukaBasic(header) {
  if (!header.startsWith("Basic ")) return null;
  const teks = Buffer.from(header.slice(6), "base64").toString("utf8");
  const batas = teks.indexOf(":");
  return { nama: teks.slice(0, batas), sandi: teks.slice(batas + 1) };
}
```
= bukaBasic("Basic c2FicmluYTpyYWhhc2lh") ==> {"nama":"sabrina","sandi":"rahasia"}
= bukaBasic("Bearer abc") ==> null
= bukaBasic("Basic " + Buffer.from("a:b:c").toString("base64")) ==> {"nama":"a","sandi":"b:c"} :: Sandi yang memuat titik dua tetap utuh
* Cari titik dua pertama dengan `indexOf`.
## nd-events | EventEmitter: kabar dan pendengar | Dasar dari server, stream, dan proses. | 8 | api-events,learn-events
Banyak bagian Node.js bekerja dengan **kejadian**. Server memberi kabar `request`, stream memberi kabar `data`. Semuanya turunan `EventEmitter`.
```node
import { EventEmitter } from "node:events";

const kedai = new EventEmitter();

kedai.on("pesanan", (nama, jumlah) => console.log(`Dapur: ${jumlah} ${nama}`));
kedai.on("pesanan", (nama) => console.log(`Kasir: catat ${nama}`));

kedai.emit("pesanan", "kopi", 2);
console.log("selesai");
```
Perhatikan urutannya. `emit` memanggil semua pendengar **saat itu juga**, satu per satu, sebelum lanjut ke baris berikutnya.
: on(nama, fungsi) :: Mendengarkan terus.
: once(nama, fungsi) :: Mendengarkan satu kali saja.
: off(nama, fungsi) :: Berhenti mendengarkan. Fungsinya harus yang sama.
: emit(nama, ...isi) :: Memberi kabar. Hasilnya `true` kalau ada pendengarnya.
### Membuat kelas yang bisa memberi kabar
```node
import { EventEmitter } from "node:events";

class Stok extends EventEmitter {
  #isi = new Map([["kopi", 3]]);

  ambil(nama, jumlah) {
    const sisa = (this.#isi.get(nama) ?? 0) - jumlah;
    this.#isi.set(nama, sisa);
    if (sisa <= 1) this.emit("menipis", { nama, sisa });
  }
}

const stok = new Stok();
stok.on("menipis", ({ nama, sisa }) => console.log(`${nama} tinggal ${sisa}`));
stok.ambil("kopi", 1);
stok.ambil("kopi", 1);
```
Kelas `Stok` tidak perlu tahu siapa yang mendengar. Bagian yang mengirim email atau menulis catatan cukup ikut mendengarkan.
### Kejadian error itu istimewa
Kalau `error` dikabarkan dan tidak ada yang mendengar, program **berhenti**.
```node
import { EventEmitter } from "node:events";

const kerja = new EventEmitter();
try {
  kerja.emit("error", new Error("mesin rusak"));
} catch (e) {
  console.log("Tidak ada pendengar:", e.message);
}
kerja.on("error", (e) => console.log("Ditangani:", e.message));
kerja.emit("error", new Error("mesin rusak"));
```
### Menunggu satu kejadian
```node
import { EventEmitter, once } from "node:events";

const unduhan = new EventEmitter();
setTimeout(() => unduhan.emit("selesai", "menu.json"), 10);

const [berkas] = await once(unduhan, "selesai");
console.log("Dapat", berkas);
```
> Pendengar yang ditambahkan di dalam perulangan tanpa pernah dilepas akan menumpuk. Node.js memberi peringatan setelah 10 pendengar di kejadian yang sama.
! Unhandled 'error' event | Ada kabar `error` tanpa pendengar. | Server atau stream gagal, dan kamu belum menulis `.on("error", …)`. | Tambahkan pendengar `error`.
! MaxListenersExceededWarning | Terlalu banyak pendengar di satu kejadian. | `on` dipanggil berulang tanpa `off`. | Daftarkan sekali di luar perulangan, atau pakai `once`.
?? nd-events-sekali | ganti | Sapaan pertama saja | 20
Pendengar ini hanya boleh menyapa pelanggan pertama. Ganti cara mendengarnya.
```start
import { EventEmitter } from "node:events";

const pintu = new EventEmitter();
pintu.on("masuk", (nama) => console.log(`Selamat datang, ${nama}`));

pintu.emit("masuk", "Sabrina");
pintu.emit("masuk", "Raihan");
```
```solve
import { EventEmitter } from "node:events";

const pintu = new EventEmitter();
pintu.once("masuk", (nama) => console.log(`Selamat datang, ${nama}`));

pintu.emit("masuk", "Sabrina");
pintu.emit("masuk", "Raihan");
```
$ Selamat datang, Sabrina
* Artinya “satu kali” dalam bahasa Inggris.
?? nd-events-suhu | tulis | Alarm suhu | 40
Buat kelas `Sensor` turunan `EventEmitter`. Metode `ukur(suhu)` memberi kabar `"panas"` dengan isi `suhu` kalau suhunya **di atas** 80.
```solve
import { EventEmitter } from "node:events";

class Sensor extends EventEmitter {
  ukur(suhu) {
    if (suhu > 80) this.emit("panas", suhu);
  }
}
```
= (() => { const s = new Sensor(); const isi = []; s.on("panas", (x) => isi.push(x)); [70, 80, 81, 95].forEach((x) => s.ukur(x)); return isi; })() ==> [81,95] :: Hanya 81 dan 95 yang dikabarkan
* Di dalam kelas, kabar dikirim dengan `this.emit`.
## nd-util | Alat bantu di node:util | Menampilkan data, memberi warna, dan membaca pilihan terminal. | 8 | api-util,api-console
### Melihat isi objek sampai dalam
`console.log` hanya menampilkan tiga lapis. Lapisan berikutnya menjadi `[Object]`.
```node
import { inspect } from "node:util";

const data = { a: { b: { c: { d: 1 } } } };
console.log(data);
console.log(inspect(data, { depth: null }));
```
Cara singkatnya: `console.dir(data, { depth: null })`.
### Tabel
```node
console.table([
  { nama: "Kopi", harga: 18000 },
  { nama: "Teh", harga: 10000 },
]);
```
### Warna di terminal
```js
import { styleText } from "node:util";

console.log(styleText("green", "Berhasil"), styleText(["bold", "red"], "Gagal"));
```
Tidak perlu paket `chalk`. `styleText` juga mengikuti pengaturan `NO_COLOR` milik pengguna.
### Membaca pilihan seperti --porsi 2
```node
import { parseArgs } from "node:util";

const { values, positionals } = parseArgs({
  args: ["kopi", "--porsi", "2", "-p"],
  options: {
    porsi: { type: "string", default: "1" },
    panas: { type: "boolean", short: "p" },
  },
  allowPositionals: true,
});

console.log(values.porsi, values.panas, positionals);
```
Di program sungguhan, `args` tidak perlu ditulis. Isinya diambil dari `process.argv`.
: type: "string" :: Pilihan yang diikuti nilai.
: type: "boolean" :: Pilihan yang cukup disebut.
: short: "p" :: Nama pendek, jadi `-p`.
: allowPositionals :: Mengizinkan kata tanpa tanda `--`.
Pilihan yang tidak dikenal membuat `parseArgs` melempar galat. Itu bagus, karena salah ketik langsung ketahuan.
### Membandingkan isi
```node
import { isDeepStrictEqual } from "node:util";

console.log({ a: [1, 2] } === { a: [1, 2] });
console.log(isDeepStrictEqual({ a: [1, 2] }, { a: [1, 2] }));
```
### Mengukur lama
```js
console.time("baca");
await bacaSemua();
console.timeEnd("baca");
```
! Unknown option '--porsii' | Pilihan itu tidak terdaftar. | Salah ketik, atau belum ditulis di `options`. | Periksa ejaannya, atau tambahkan ke `options`.
?? nd-util-pilihan | isi | Pilihan terminal | 30
Lengkapi supaya `--kota` diikuti nilai, dan `--ringkas` cukup disebut dengan nama pendek `r`.
```start
import { parseArgs } from "node:util";

function baca(args) {
  const { values } = parseArgs({
    args,
    options: {
      kota: { type: "___" },
      ringkas: { type: "___", ___: "r" },
    },
  });
  return [values.kota, values.ringkas];
}
```
```solve
import { parseArgs } from "node:util";

function baca(args) {
  const { values } = parseArgs({
    args,
    options: {
      kota: { type: "string" },
      ringkas: { type: "boolean", short: "r" },
    },
  });
  return [values.kota, values.ringkas];
}
```
= baca(["--kota", "Bandung", "-r"]) ==> ["Bandung",true]
= baca(["--ringkas", "--kota=Garut"]) ==> ["Garut",true]
* Pilihan yang hanya disebut berjenis `boolean`.
## nd-url | Alamat web dengan URL | Membaca dan menyusun alamat dengan aman. | 6 | api-url
`URL` adalah alat yang sama dengan di browser. Pakai ini, jangan memotong alamat dengan `split`.
```node
const u = new URL("https://kedai.id:8443/menu/kopi?ukuran=besar&gula=0#harga");

console.log(u.hostname, u.port);
console.log(u.pathname);
console.log(u.searchParams.get("ukuran"));
console.log(u.searchParams.get("es"));
```
### Menyusun alamat
```node
const u = new URL("/cari", "https://kedai.id");
u.searchParams.set("q", "kopi & roti");
u.searchParams.append("tag", "panas");
u.searchParams.append("tag", "manis");

console.log(u.href);
console.log(u.searchParams.getAll("tag"));
```
Spasi dan `&` diubah otomatis. Kalau menyambung teks sendiri, tanda `&` di dalam nilai akan dianggap pemisah.
### Memeriksa masukan pengguna
```node
for (const teks of ["https://kedai.id", "javascript:alert(1)", "bukan alamat"]) {
  const u = URL.parse(teks);
  console.log(teks, "→", u?.protocol === "https:");
}
```
`new URL()` melempar galat kalau alamatnya rusak. `URL.parse()` mengembalikan `null`, jadi tidak perlu `try`.
### Dari URL menjadi alamat file
```node
import { fileURLToPath, pathToFileURL } from "node:url";

console.log(fileURLToPath("file:///data/menu%20baru.json"));
console.log(pathToFileURL("/data/menu baru.json").href);
```
> `url.parse()` yang lama sudah ditinggalkan karena punya masalah keamanan. Kalau kamu melihatnya di tutorial, ganti dengan `new URL()`.
! ERR_INVALID_URL | Alamatnya tidak lengkap atau rusak. | `new URL("/menu")` tidak punya alamat dasar. | Beri dasar: `new URL("/menu", "https://kedai.id")`.
?? nd-url-halaman | tulis | Alamat halaman berikutnya | 35
Tulis `halamanBerikut(alamat)`. Naikkan parameter `hal` sebanyak satu. Kalau belum ada, anggap sekarang halaman 1. Parameter lain tidak boleh hilang.
```solve
function halamanBerikut(alamat) {
  const u = new URL(alamat);
  const hal = Number(u.searchParams.get("hal") ?? 1);
  u.searchParams.set("hal", hal + 1);
  return u.href;
}
```
= halamanBerikut("https://kedai.id/menu?hal=2") ==> "https://kedai.id/menu?hal=3"
= halamanBerikut("https://kedai.id/menu?q=kopi") ==> "https://kedai.id/menu?q=kopi&hal=2"
= halamanBerikut("https://kedai.id/menu?hal=9&q=a") ==> "https://kedai.id/menu?hal=10&q=a" :: Dihitung sebagai angka
* `set` mengganti nilai lama dan membiarkan yang lain.
## nd-galat | Galat dan cara menanganinya | Kode galat, sebab, dan yang tidak tertangkap. | 9 | api-errors,api-process
Galat dari Node.js punya `code`. Periksa kodenya, jangan pesannya, karena pesan bisa berubah.
```node
import { readFile } from "node:fs/promises";

async function bacaMenu(alamat) {
  try {
    return JSON.parse(await readFile(alamat, "utf8"));
  } catch (e) {
    if (e.code === "ENOENT") return [];
    throw e;
  }
}

console.log(await bacaMenu("belum-ada.json"));
```
Hanya “file tidak ada” yang ditangani. JSON rusak dilempar lagi, supaya tidak tersembunyi.
: ENOENT :: File atau folder tidak ada.
: EACCES :: Tidak punya izin.
: EEXIST :: Sudah ada.
: EADDRINUSE :: Port sedang dipakai program lain.
: ECONNREFUSED :: Tidak ada yang menjawab di alamat itu.
: ETIMEDOUT :: Terlalu lama menunggu.
### Galat buatan sendiri
```node
class GalatAplikasi extends Error {
  constructor(pesan, { status = 500, kode = "GALAT", cause } = {}) {
    super(pesan, { cause });
    this.name = "GalatAplikasi";
    this.status = status;
    this.kode = kode;
  }
}

try {
  throw new GalatAplikasi("Menu tidak ada", { status: 404, kode: "MENU_TIDAK_ADA" });
} catch (e) {
  console.log(e.status, e.kode, e.message, e instanceof Error);
}
```
### Menyimpan sebab aslinya
```node
try {
  try {
    JSON.parse("{rusak");
  } catch (e) {
    throw new Error("Pengaturan tidak bisa dibaca", { cause: e });
  }
} catch (e) {
  console.log(e.message);
  console.log(e.cause.name);
}
```
Pesan luar menjelaskan apa yang gagal, dan `cause` menjelaskan mengapa.
### Dua jenis masalah
: Masalah yang wajar :: File tidak ada, jaringan putus, masukan salah. Tangani di tempatnya.
: Kesalahan program :: Memanggil fungsi pada `undefined`. Jangan disembunyikan. Perbaiki kodenya.
### Kalau ada yang lolos
Galat atau promise gagal yang tidak ditangani membuat Node.js **berhenti**. Itu sikap yang benar, karena keadaan program sudah tidak bisa dipercaya. Catat, lalu biarkan pengelola server menjalankan ulang.
```js
process.on("uncaughtException", (galat) => {
  console.error("Tidak tertangani:", galat);
  process.exit(1);
});
```
```banding js
process.on("uncaughtException", () => {});
---
process.on("uncaughtException", (galat) => {
  console.error(galat);
  process.exit(1);
});
---
Menelan semua galat membuat program terus berjalan dengan data yang mungkin sudah rusak.
```
! unhandledRejection | Promise gagal dan tidak ada yang menangkap. | Lupa `await` atau `.catch()`. | Tambahkan `await` di dalam `try`, atau `.catch()` di ujung rantainya.
?? nd-galat-kode | perbaiki | Galat yang tertelan | 30
Fungsi ini menyembunyikan **semua** galat, termasuk JSON rusak. Tangani hanya file yang tidak ada, dan lempar sisanya.
```file rusak.json
{ "nama": 
```
```start
import { readFile } from "node:fs/promises";

async function baca(alamat) {
  try {
    return JSON.parse(await readFile(alamat, "utf8"));
  } catch (e) {
    return {};
  }
}
```
```solve
import { readFile } from "node:fs/promises";

async function baca(alamat) {
  try {
    return JSON.parse(await readFile(alamat, "utf8"));
  } catch (e) {
    if (e.code === "ENOENT") return {};
    throw e;
  }
}
```
= baca("tidak-ada.json") ==> {} :: File yang tidak ada menghasilkan objek kosong
= baca("rusak.json").then(() => "diam", (e) => e.name) ==> "SyntaxError" :: JSON rusak tetap dilaporkan
* Kode untuk file yang tidak ada adalah `ENOENT`.
?? nd-galat-sebab | isi | Menyertakan sebab | 20
Sertakan galat aslinya sebagai sebab.
```start
function muat(teks) {
  try {
    return JSON.parse(teks);
  } catch (e) {
    throw new Error("Data rusak", { ___: ___ });
  }
}
```
```solve
function muat(teks) {
  try {
    return JSON.parse(teks);
  } catch (e) {
    throw new Error("Data rusak", { cause: e });
  }
}
```
= (() => { try { muat("{"); } catch (e) { return [e.message, e.cause?.name]; } })() ==> ["Data rusak","SyntaxError"] :: Pesannya jelas dan sebabnya ikut
* Kata Inggris untuk “sebab”.
