# Kinerja
## nd-anak | Menjalankan program lain | spawn, execFile, dan keluarannya. | 7 | api-child
Node.js bisa menjalankan program lain, seperti `git` atau `ffmpeg`, lalu membaca hasilnya.
```js
// anak.mjs
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";

const jalankan = promisify(execFile);
const { stdout } = await jalankan("node", ["-p", "6 * 7"]);
console.log("hasil:", stdout.trim());

try {
  await jalankan("node", ["-e", "process.exit(3)"]);
} catch (e) {
  console.log("kode akhir:", e.code);
}

const anak = spawn("node", ["-e", "console.log('satu'); console.log('dua')"]);
for await (const potongan of anak.stdout) process.stdout.write(potongan);
```
```out
hasil: 42
kode akhir: 3
satu
dua
```
: execFile :: Menunggu sampai selesai, lalu memberi seluruh keluarannya. Untuk hasil yang kecil.
: spawn :: Keluarannya berupa stream. Untuk pekerjaan lama atau keluaran besar.
: exec :: Lewat terminal, sehingga `|` dan `>` berlaku. **Jangan** memakainya dengan masukan pengguna.
: fork :: Menjalankan file Node.js lain yang bisa bertukar pesan.
### Batasi waktunya
```js
await jalankan("ffmpeg", ["-i", masuk, keluar], { timeout: 30_000, maxBuffer: 10 * 1024 * 1024 });
```
Tanpa batas, satu video rusak bisa membuat proses menggantung selamanya.
! spawn ffmpeg ENOENT | Programnya tidak ditemukan. | Belum dipasang di komputer itu, atau tidak ada di PATH. | Pasang programnya, atau tulis alamat lengkapnya.
?? nd-anak-aman | ganti | Tanpa terminal | 30
Ganti `exec` dengan `execFile` supaya nama cabang dari pengguna tidak bisa menyisipkan perintah. Latihan ini memeriksa tulisan kodenya.
```start
import { exec } from "node:child_process";

export function catatan(cabang, selesai) {
  exec(`git log --oneline ${cabang}`, selesai);
}
```
```solve
import { execFile } from "node:child_process";

export function catatan(cabang, selesai) {
  execFile("git", ["log", "--oneline", cabang], selesai);
}
```
~ execFile("git", ["log", "--oneline", cabang] :: Programnya dan masukannya dipisah
!~ ${cabang} :: Masukan tidak ditempel ke perintah
* Masukan pertama nama program, yang kedua array.
## nd-worker | Worker threads | Memindahkan hitungan berat dari jalur utama. | 8 | api-worker,learn-block
Satu hitungan 2 detik membuat **semua** pengunjung menunggu 2 detik. Worker menjalankannya di jalur lain.
```js
// hitung.mjs
import { parentPort, workerData } from "node:worker_threads";

let jumlah = 0;
for (let i = 2; i < workerData.batas; i++) {
  let prima = true;
  for (let j = 2; j * j <= i; j++) if (i % j === 0) { prima = false; break; }
  if (prima) jumlah++;
}
parentPort.postMessage(jumlah);
```
```js
// utama.mjs
import { once } from "node:events";
import { Worker } from "node:worker_threads";

async function hitungPrima(batas) {
  const worker = new Worker(new URL("./hitung.mjs", import.meta.url), { workerData: { batas } });
  const [hasil] = await once(worker, "message");
  return hasil;
}

let detak = 0;
const jam = setInterval(() => detak++, 5);
console.log("prima:", await hitungPrima(300_000));
clearInterval(jam);
console.log("jalur utama tetap hidup:", detak > 0);
```
```out
prima: 25997
jalur utama tetap hidup: true
```
: workerData :: Data awal. Disalin, bukan dibagi.
: postMessage :: Mengirim pesan ke sisi lain.
: once(worker, "message") :: Menunggu satu pesan. Kalau worker gagal, `await` ikut melempar galat.
### Kapan memakai worker?
: Cocok :: Mengolah gambar, membaca file besar yang rumit, dan hitungan panjang.
: Tidak perlu :: Menunggu database, file, atau jaringan. Itu sudah tidak memblokir.
Membuat worker butuh puluhan milidetik. Untuk server, siapkan beberapa worker di awal lalu pakai bergantian. Paket `piscina` sudah mengurusnya.
> Jangan membuat lebih banyak worker daripada inti prosesor. Jumlahnya ada di `os.availableParallelism()`.
?? nd-worker-bagi | tulis | Membagi pekerjaan | 40
Tulis `bagi(jumlah, worker)` yang membagi angka 0 sampai `jumlah` menjadi beberapa rentang `[mulai, sampai]`, satu untuk tiap worker. `sampai` tidak ikut dihitung. Sisa pembagian diberikan ke worker paling depan.
```solve
function bagi(jumlah, worker) {
  const dasar = Math.floor(jumlah / worker);
  const sisa = jumlah % worker;
  let mulai = 0;
  return Array.from({ length: worker }, (_, i) => {
    const sampai = mulai + dasar + (i < sisa ? 1 : 0);
    const rentang = [mulai, sampai];
    mulai = sampai;
    return rentang;
  });
}
```
= bagi(10, 2) ==> [[0,5],[5,10]]
= bagi(10, 3) ==> [[0,4],[4,7],[7,10]] :: Sisa satu masuk ke yang pertama
= bagi(8, 4) ==> [[0,2],[2,4],[4,6],[6,8]]
* `jumlah % worker` memberi sisa yang harus dibagikan.
## nd-cluster | Memakai semua inti prosesor | Beberapa proses untuk satu port. | 6 | api-cluster,ex-kinerja
Satu proses Node.js memakai satu inti untuk JavaScript. Server dengan 4 inti bisa menjalankan 4 proses yang berbagi port yang sama.
```js
// kelompok.mjs
import cluster from "node:cluster";
import { createServer } from "node:http";
import { once } from "node:events";

if (cluster.isPrimary) {
  const anak = [cluster.fork(), cluster.fork()];
  await Promise.all(anak.map((a) => once(a, "listening")));
  const nomor = new Set();
  for (let i = 0; i < 6; i++) {
    const r = await fetch("http://localhost:3000", { headers: { Connection: "close" } });
    nomor.add(await r.text());
  }
  console.log("proses yang menjawab:", nomor.size);
  for (const a of anak) a.kill();
} else {
  createServer((req, res) => res.end(String(process.pid))).listen(3000);
}
```
```out
proses yang menjawab: 2
```
### Memori tidak dibagi
Setiap proses punya memorinya sendiri. Sesi yang disimpan di `Map` hanya ada di satu proses, sehingga pengguna tampak keluar masuk secara acak. Simpan data bersama di database atau Redis.
### Di server sungguhan
Kamu jarang menulis kode cluster sendiri. Pengelola proses seperti PM2 melakukannya dengan satu perintah, dan di Docker atau Kubernetes orang menambah jumlah kontainernya.
```bash
pm2 start server.js -i max
```
> Tambah proses hanya kalau prosesornya memang penuh. Kalau yang lambat adalah database, menambah proses justru memperberatnya.
?? nd-cluster-tepat | perbaiki | Hitungan yang tidak sama | 35
Tiap proses punya `kunjungan` sendiri, jadi angkanya kacau. Ubah supaya hitungannya disimpan lewat `gudang.tambah(kunci)`, yang mengembalikan promise berisi angka terbaru.
```start
let kunjungan = 0;

async function catatKunjungan(gudang) {
  kunjungan++;
  return kunjungan;
}
```
```solve
async function catatKunjungan(gudang) {
  return gudang.tambah("kunjungan");
}
```
= (async () => { const isi = { kunjungan: 41 }; const g = { tambah: async (k) => ++isi[k] }; return [await catatKunjungan(g), await catatKunjungan(g)]; })() ==> [42,43]
!~ let kunjungan :: Tidak ada hitungan di memori proses
* Fungsinya cukup satu baris.
## nd-cache | Menyimpan hasil sementara | Cache dengan umur, dan permintaan yang digabung. | 7 | mdn-cache,ex-kinerja
Kalau menu dibaca seribu kali tetapi hanya berubah sekali sehari, simpan hasilnya sebentar.
```node
import { setTimeout as tunggu } from "node:timers/promises";

function buatCache(umur) {
  const isi = new Map();
  return async (kunci, ambil) => {
    const ada = isi.get(kunci);
    if (ada && ada.habis > Date.now()) return ada.janji;
    const janji = ambil();
    isi.set(kunci, { janji, habis: Date.now() + umur });
    janji.catch(() => isi.delete(kunci));
    return janji;
  };
}

let kali = 0;
const ambilMenu = async () => { kali++; await tunggu(20); return ["Kopi", "Teh"]; };

const cache = buatCache(100);
await Promise.all([cache("menu", ambilMenu), cache("menu", ambilMenu), cache("menu", ambilMenu)]);
console.log("sesudah 3 permintaan bersamaan:", kali);
await tunggu(150);
await cache("menu", ambilMenu);
console.log("sesudah kedaluwarsa:", kali);
```
Yang disimpan adalah **promise**-nya, bukan hasilnya. Tiga permintaan yang datang bersamaan menunggu satu pekerjaan yang sama.
### Yang harus dipikirkan
1. **Umur.** Berapa lama data lama masih bisa diterima?
2. **Kunci.** Data milik pengguna harus memakai id pengguna di kuncinya. Kalau tidak, orang melihat data orang lain.
3. **Batas.** `Map` yang terus tumbuh akan menghabiskan memori. Pakai paket `lru-cache` untuk membatasinya.
4. **Galat.** Jangan menyimpan kegagalan.
### Cache di browser
```js
res.set("Cache-Control", "public, max-age=3600");
res.set("Cache-Control", "private, no-cache");
```
: public, max-age=3600 :: Boleh disimpan siapa saja selama satu jam.
: private, no-cache :: Hanya di browser pengguna, dan selalu ditanyakan dulu apakah masih berlaku.
: no-store :: Tidak boleh disimpan sama sekali. Untuk data rahasia.
Express mengirim `ETag` otomatis. Kalau isinya sama, jawabannya hanya status 304 tanpa isi.
?? nd-cache-umur | tulis | Cache dengan umur | 45
Tulis `buatCache(umur)` yang mengembalikan `{ simpan(kunci, nilai, waktu), ambil(kunci, waktu) }`. `ambil` mengembalikan `undefined` kalau belum ada atau umurnya sudah lewat (`waktu - waktu simpan >= umur`).
```solve
function buatCache(umur) {
  const isi = new Map();
  return {
    simpan(kunci, nilai, waktu) {
      isi.set(kunci, { nilai, waktu });
    },
    ambil(kunci, waktu) {
      const ada = isi.get(kunci);
      if (!ada) return undefined;
      if (waktu - ada.waktu >= umur) {
        isi.delete(kunci);
        return undefined;
      }
      return ada.nilai;
    },
  };
}
```
= (() => { const c = buatCache(100); c.simpan("a", 1, 0); return [c.ambil("a", 50), c.ambil("a", 99)]; })() ==> [1,1]
= (() => { const c = buatCache(100); c.simpan("a", 1, 0); return String(c.ambil("a", 100)); })() ==> "undefined" :: Sudah kedaluwarsa
= (() => { const c = buatCache(100); c.simpan("a", 0, 0); return c.ambil("a", 1); })() ==> 0 :: Nilai 0 tetap dianggap ada
* Simpan nilai bersama waktu penyimpanannya.
## nd-profil | Mengukur sebelum memperbaiki | Profil, memori bocor, dan event loop. | 7 | learn-profil,learn-memori,api-perf
Jangan menebak bagian yang lambat. Ukur dulu.
```node
import { performance } from "node:perf_hooks";

const mulai = performance.now();
const daftar = Array.from({ length: 20_000 }, (_, i) => i);
const kumpulan = new Set(daftar);
const lewatSet = daftar.filter((x) => kumpulan.has(x)).length;
const lama = performance.now() - mulai;
console.log(lewatSet, "selesai:", lama < 1000);
```
### Melihat fungsi yang paling lama
```bash
node --cpu-prof server.js
```
Setelah program berhenti, muncul file `.cpuprofile`. Buka di tab Performance Chrome DevTools. Batang terlebar adalah fungsi yang paling banyak memakan waktu.
### Memberi beban
```bash
npx autocannon -c 50 -d 10 http://localhost:3000/api/menu
```
Lihat `p99`, bukan rata-rata. Angka 200 ms berarti satu dari seratus permintaan butuh 200 ms atau lebih.
### Memori yang bocor
Tandanya: pemakaian memori naik terus dan tidak pernah turun. Penyebab yang paling sering:
1. `Map` atau array global yang hanya diisi, tidak pernah dihapus.
2. Pendengar acara yang dipasang di setiap permintaan.
3. `setInterval` yang tidak dihentikan.
```bash
node --heapsnapshot-signal=SIGUSR2 server.js
```
Ambil dua potret dengan jarak beberapa menit, lalu bandingkan di tab Memory.
### Apakah event loop tersendat?
```js
// tersendat.mjs
import { monitorEventLoopDelay } from "node:perf_hooks";
import { setTimeout as tunggu } from "node:timers/promises";

const ukur = monitorEventLoopDelay({ resolution: 10 });
ukur.enable();
await tunggu(50);
const sampai = Date.now() + 200;
while (Date.now() < sampai);
await tunggu(50);
console.log("pernah tersendat lebih dari 100 ms:", ukur.max / 1e6 > 100);
```
```out
pernah tersendat lebih dari 100 ms: true
```
### Urutan yang biasanya paling berhasil
1. Tambahkan indeks database, dan hilangkan pencarian berulang.
2. Kirim data lebih sedikit, per halaman.
3. Pasang cache.
4. Baru sesudah itu mengubah kode JavaScript.
?? nd-profil-persen | tulis | Menghitung persentil | 40
Tulis `persentil(angka, p)`. Urutkan dari kecil ke besar, lalu ambil isi di posisi `Math.ceil(p / 100 * banyaknya) - 1`. Jangan mengubah array aslinya.
```solve
function persentil(angka, p) {
  const urut = angka.toSorted((a, b) => a - b);
  return urut[Math.ceil((p / 100) * urut.length) - 1];
}
```
= persentil([5, 1, 4, 2, 3], 50) ==> 3
= persentil([10, 9, 100, 8, 7], 99) ==> 100 :: Diurutkan sebagai angka
= (() => { const a = [3, 1, 2]; persentil(a, 50); return a; })() ==> [3,1,2] :: Array aslinya tetap
* `toSorted((a, b) => a - b)` mengurutkan angka dengan benar.
