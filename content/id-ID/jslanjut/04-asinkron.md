# Asinkron
## jl-event-loop | Event loop | Bagaimana satu thread mengerjakan banyak hal. | 15 | eventLoop,microtasks,execution
JavaScript mengerjakan satu hal pada satu waktu, tetapi halaman tetap bisa menunggu data sambil menerima klik. Rahasianya adalah **event loop**.
```run
console.log("1. mulai");
setTimeout(() => console.log("5. timer"), 0);
Promise.resolve()
  .then(() => console.log("3. microtask"))
  .then(() => console.log("4. microtask berikutnya"));
console.log("2. selesai");
```
### Tiga tempat
: Call stack :: Kode yang sedang berjalan.
: Antrean microtask :: Lanjutan promise dan `queueMicrotask`.
: Antrean task :: Timer, klik, pesan, dan hasil jaringan. Sering disebut *macrotask*.
### Aturannya
1. Jalankan satu task sampai call stack kosong.
2. Jalankan **semua** microtask, termasuk yang baru ditambahkan di tengahnya.
3. Gambar ulang layar kalau perlu.
4. Ambil task berikutnya, dan ulangi.
Karena itu timer 0 milidetik tetap kalah dari promise.
### Uji pemahamanmu
```run
setTimeout(() => {
  console.log("A");
  Promise.resolve().then(() => console.log("B"));
}, 0);
setTimeout(() => console.log("C"), 0);

(async () => {
  console.log("D");
  await null;
  console.log("E");
})();
console.log("F");
```
Kode sebelum `await` berjalan langsung, sehingga `D` muncul lebih dulu. Setelah `await`, sisanya menjadi microtask. `B` mendahului `C` karena microtask dikosongkan setelah setiap task.
### Satu task yang panjang menghentikan semuanya
```live
<button id="berat">Kerja 1 detik</button>
<button id="cicil">Dicicil</button>
<p id="p">Siap</p>
<input placeholder="Coba ketik selama bekerja">
---
const p = document.querySelector("#p");
const kerja = (ms) => { const akhir = Date.now() + ms; while (Date.now() < akhir); };

document.querySelector("#berat").addEventListener("click", () => {
  p.textContent = "Bekerja…"; // tidak sempat terlihat
  kerja(1000);
  p.textContent = "Selesai";
});

document.querySelector("#cicil").addEventListener("click", async () => {
  for (let i = 1; i <= 20; i++) {
    kerja(50);
    p.textContent = `${i * 5}%`;
    await new Promise((r) => setTimeout(r)); // beri giliran
  }
});
```
Versi yang dicicil mengembalikan giliran ke browser di antara potongan kerja. Layar bisa digambar dan ketikan tetap masuk. Pekerjaan di atas 50 milidetik sudah dianggap task panjang.
> Microtask yang terus menambah microtask baru juga membuat halaman macet, karena layar tidak pernah mendapat giliran.
! setTimeout 0 tidak langsung berjalan | Ia menunggu stack dan semua microtask selesai. | Mengira 0 berarti sekarang. | Angka itu adalah waktu tunggu **minimal**.
?? jl-loop-urutan | tulis | Tebak lalu buktikan | 40
Susun kode supaya tampil `satu`, `dua`, `tiga`. Kata `tiga` harus lewat `setTimeout`, dan `dua` lewat promise. Tulis baris `setTimeout` **paling atas**.
```solve
setTimeout(() => console.log("tiga"), 0);
Promise.resolve().then(() => console.log("dua"));
console.log("satu");
```
$ satu
$ dua
$ tiga
~ setTimeout( :: Memakai setTimeout
~ .then( :: Memakai promise
* Kode biasa selalu selesai lebih dulu.

## jl-promise | Promise | Janji akan sebuah hasil. | 13 | promises
**Promise** mewakili hasil yang belum ada. Statusnya hanya bisa berubah sekali.
: pending :: Masih menunggu.
: fulfilled :: Berhasil, dan punya nilai.
: rejected :: Gagal, dan punya alasan.
```run
const tunggu = (ms, nilai) => new Promise((selesai) => setTimeout(() => selesai(nilai), ms));

const janji = tunggu(30, "Kopi siap");
console.log("Menunggu…");
janji.then((x) => console.log(x));
```
### Membuat yang bisa gagal
```run
function pesan(stok) {
  return new Promise((berhasil, gagal) => {
    setTimeout(() => (stok > 0 ? berhasil("Diantar") : gagal(new Error("Habis"))), 20);
  });
}
pesan(1).then((x) => console.log(x));
pesan(0).catch((e) => console.log("Gagal:", e.message)).finally(() => console.log("Selesai"));
```
### Rantai
```run
Promise.resolve(2)
  .then((x) => x * 5)
  .then((x) => new Promise((r) => setTimeout(() => r(x + 1), 10)))
  .then((x) => { throw new Error(`berhenti di ${x}`); })
  .then(() => console.log("tidak pernah berjalan"))
  .catch((e) => { console.log(e.message); return "pulih"; })
  .then((x) => console.log(x));
```
1. Setiap `then` menghasilkan promise **baru**.
2. Mengembalikan nilai biasa meneruskannya.
3. Mengembalikan promise membuat rantai menunggunya.
4. Kesalahan melompati semua `then` sampai `catch` terdekat.
5. Setelah `catch`, rantai kembali normal.
```banding
ambilAkun().then((akun) => {
  ambilPesanan(akun.id).then((pesanan) => { });
});
---
ambilAkun()
  .then((akun) => ambilPesanan(akun.id))
  .then((pesanan) => { });
---
Kembalikan promise di dalamnya. Rantainya tetap rata, dan satu `catch` cukup untuk semuanya.
```
! Uncaught (in promise) Error | Promise gagal tanpa penangan. | Tidak ada `catch` di ujung rantai. | Tambahkan `.catch(…)`, atau `try/catch` dengan `await`.
! undefined di then berikutnya | Nilainya tidak diteruskan. | Memakai `{ }` tanpa `return`. | Tambahkan `return`.
?? jl-promise-tunggu | tulis | Batas waktu | 50
Tulis `batasi(janji, ms)` yang mengikuti hasil `janji`, tetapi gagal dengan `Error("Terlalu lama")` kalau melewati `ms`.
```solve
function batasi(janji, ms) {
  const waktu = new Promise((_, gagal) => setTimeout(() => gagal(new Error("Terlalu lama")), ms));
  return Promise.race([janji, waktu]);
}
```
= batasi(new Promise((r) => setTimeout(() => r("ok"), 5)), 60) ==> "ok"
= batasi(new Promise((r) => setTimeout(() => r("ok"), 200)), 20).catch((e) => e.message) ==> "Terlalu lama"
= batasi(Promise.reject(new Error("x")), 60).catch((e) => e.message) ==> "x"
* Buat promise kedua yang gagal setelah `ms`.
* `Promise.race` mengikuti yang tercepat.
?? jl-promise-rantai | perbaiki | Rantai yang putus | 30
Hasilnya `undefined` karena satu nilai tidak diteruskan. Perbaiki.
```start
const total = Promise.resolve([18000, 10000])
  .then((daftar) => { daftar.reduce((a, b) => a + b); })
  .then((x) => x + 2000);
```
```solve
const total = Promise.resolve([18000, 10000])
  .then((daftar) => daftar.reduce((a, b) => a + b))
  .then((x) => x + 2000);
```
= total ==> 30000
* Kurung kurawal membutuhkan `return`.

## jl-async | async dan await | Kode asinkron yang dibaca seperti biasa. | 12 | async,promises
```run
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

async function seduh(nama) {
  console.log(`Menyeduh ${nama}`);
  await tunggu(20);
  return `${nama} siap`;
}

const hasil = await seduh("Kopi");
console.log(hasil);
```
: async :: Fungsi ini selalu mengembalikan promise.
: await :: Menjeda **fungsi ini**, bukan seluruh program, sampai promise selesai.
`await` hanya boleh di dalam fungsi `async`, atau di tingkat teratas sebuah modul.
### Kesalahan ditangani seperti biasa
```run
async function muat(ada) {
  if (!ada) throw new Error("Tidak ditemukan");
  return "Data";
}
try {
  await muat(false);
} catch (e) {
  console.log(e.message);
} finally {
  console.log("Tutup indikator");
}
```
### Berurutan atau bersamaan
```run
const tunggu = (ms, x) => new Promise((r) => setTimeout(() => r(x), ms));

let t = Date.now();
await tunggu(80);
await tunggu(80);
console.log("berurutan lebih dari 150 ms:", Date.now() - t > 150);

t = Date.now();
await Promise.all([tunggu(80), tunggu(80)]);
console.log("bersamaan lebih dari 150 ms:", Date.now() - t > 150);
```
Kalau dua pekerjaan tidak saling bergantung, mulai keduanya bersamaan.
### await di dalam perulangan
```banding
daftar.forEach(async (id) => {
  await kirim(id);
});
console.log("Semua terkirim");
---
for (const id of daftar) {
  await kirim(id);
}
console.log("Semua terkirim");
---
`forEach` tidak menunggu promise. Pesannya muncul sebelum apa pun terkirim. Pakai `for…of` untuk berurutan, atau `Promise.all(daftar.map(kirim))` untuk bersamaan.
```
### return await di dalam try
`return janji` di dalam `try` langsung keluar sebelum janjinya selesai, sehingga `catch` tidak menangkap kegagalannya. Tulis `return await janji`.
! Hasilnya Promise {} | Promise belum ditunggu. | Lupa `await`. | Tambahkan `await` di depan pemanggilannya.
! SyntaxError: await is only valid in async functions | `await` berada di fungsi biasa. | Callback di dalamnya tidak ditandai `async`. | Tambahkan `async` pada fungsi terdekat.
?? jl-async-coba | tulis | Coba lagi | 55
Tulis `cobaLagi(f, kali)` yang menjalankan fungsi asinkron `f` sampai berhasil, paling banyak `kali` percobaan. Kalau semua gagal, lempar kesalahan terakhir.
```solve
async function cobaLagi(f, kali) {
  let terakhir;
  for (let i = 0; i < kali; i++) {
    try {
      return await f();
    } catch (e) {
      terakhir = e;
    }
  }
  throw terakhir;
}
```
= (() => { let n = 0; return cobaLagi(async () => { if (++n < 3) throw new Error("x"); return n; }, 5); })() ==> 3
= cobaLagi(async () => { throw new Error("gagal"); }, 2).catch((e) => e.message) ==> "gagal"
= (async () => { let n = 0; await cobaLagi(async () => { n++; throw new Error("x"); }, 3).catch(() => {}); return n; })() ==> 3 :: Berhenti setelah jumlah percobaan habis
* Pakai `return await` di dalam `try`.
?? jl-async-foreach | perbaiki | Tidak menunggu | 40
`jumlahkan` selalu menghasilkan 0 karena `forEach` tidak menunggu. Perbaiki.
```start
async function jumlahkan(ambil, id) {
  let total = 0;
  id.forEach(async (x) => { total += await ambil(x); });
  return total;
}
```
```solve
async function jumlahkan(ambil, id) {
  let total = 0;
  for (const x of id) total += await ambil(x);
  return total;
}
```
= jumlahkan(async (x) => x * 10, [1, 2, 3]) ==> 60
* Ganti dengan `for…of`.

## jl-gabung | Menggabungkan promise | all, allSettled, race, any, dan pembatas jumlah. | 13 | promiseApi,promises
: Promise.all :: Semua harus berhasil. Gagal begitu ada satu yang gagal.
: Promise.allSettled :: Menunggu semuanya, lalu melaporkan hasil setiap promise.
: Promise.race :: Mengikuti yang pertama **selesai**, berhasil atau gagal.
: Promise.any :: Mengikuti yang pertama **berhasil**. Gagal hanya kalau semuanya gagal.
```run
const t = (ms, x) => new Promise((r) => setTimeout(() => r(x), ms));
const gagal = (ms, x) => new Promise((_, r) => setTimeout(() => r(new Error(x)), ms));

console.log(await Promise.all([t(30, "lambat"), t(10, "cepat")]));
console.log(await Promise.all([t(10, "a"), gagal(5, "rusak")]).catch((e) => e.message));

const laporan = await Promise.allSettled([t(10, "a"), gagal(5, "rusak")]);
console.log(laporan.map((x) => x.status));

console.log(await Promise.race([t(30, "lambat"), t(10, "cepat")]));
console.log(await Promise.any([gagal(5, "x"), t(20, "berhasil")]));
```
Hasil `Promise.all` selalu mengikuti **urutan masukan**, bukan urutan selesai.
> Kegagalan pada `Promise.all` tidak membatalkan yang lain. Pekerjaannya tetap berjalan, hanya hasilnya diabaikan.
### Membatasi yang berjalan bersamaan
Seratus permintaan sekaligus membebani server. Pola ini menjalankan paling banyak `batas` pekerjaan pada satu waktu.
```run
async function kerjakan(tugas, batas) {
  const hasil = [];
  let berikut = 0;
  const pekerja = async () => {
    while (berikut < tugas.length) {
      const i = berikut++;
      hasil[i] = await tugas[i]();
    }
  };
  await Promise.all(Array.from({ length: batas }, pekerja));
  return hasil;
}

let aktif = 0;
let puncak = 0;
const tugas = [1, 2, 3, 4, 5].map((n) => async () => {
  puncak = Math.max(puncak, ++aktif);
  await new Promise((r) => setTimeout(r, 10));
  aktif--;
  return n * n;
});
console.log(await kerjakan(tugas, 2), "puncak:", puncak);
```
Dua “pekerja” mengambil tugas dari antrean yang sama. `berikut++` aman tanpa kunci, karena tidak ada kode lain yang bisa menyela di antara dua `await`.
### Memegang kendali dari luar
```run
const { promise, resolve } = Promise.withResolvers();
setTimeout(() => resolve("dibuka"), 10);
console.log(await promise);
```
! AggregateError: All promises were rejected | Semua pilihan gagal di `Promise.any`. | Tidak ada satu pun yang berhasil. | Baca alasannya di `error.errors`.
?? jl-gabung-all | tulis | Promise.all buatan sendiri | 65
Tulis `semua(janji)` yang meniru `Promise.all`. Jangan memakai `Promise.all`. Ingat urutan hasil, nilai biasa, dan array kosong.
```solve
function semua(janji) {
  return new Promise((berhasil, gagal) => {
    const hasil = [];
    let sisa = janji.length;
    if (sisa === 0) berhasil(hasil);
    janji.forEach((x, i) => {
      Promise.resolve(x).then((nilai) => {
        hasil[i] = nilai;
        if (--sisa === 0) berhasil(hasil);
      }, gagal);
    });
  });
}
```
= semua([new Promise((r) => setTimeout(() => r("a"), 20)), "b"]) ==> ["a","b"]
= semua([]) ==> []
= semua([Promise.reject(new Error("x")), Promise.resolve(1)]).catch((e) => e.message) ==> "x"
!~ Promise.all( :: Tidak memakai Promise.all
* Simpan hasil di `hasil[i]`, bukan dengan `push`.
* Hitung mundur berapa yang belum selesai.
?? jl-gabung-aman | tulis | Ambil yang berhasil | 40
Tulis `yangBerhasil(janji)` yang menunggu semuanya, lalu mengembalikan array nilai yang berhasil saja.
```solve
async function yangBerhasil(janji) {
  const laporan = await Promise.allSettled(janji);
  return laporan.filter((x) => x.status === "fulfilled").map((x) => x.value);
}
```
= yangBerhasil([Promise.resolve(1), Promise.reject(new Error("x")), Promise.resolve(3)]) ==> [1,3]
* Pakai `Promise.allSettled`.

## jl-fetch | Mengambil data dengan fetch | GET, POST, status, dan kesalahan. | 13 | fetch
Aplikasi ini berjalan tanpa internet, jadi `fetch` di contoh dijawab oleh server tiruan di alamat `/api/…`. Penulisannya sama dengan yang asli.
```run
const jawaban = await fetch("/api/menu");
console.log(jawaban.status, jawaban.ok);
const menu = await jawaban.json();
console.log(menu.map((m) => m.nama));
```
Ada **dua** `await`. Yang pertama menunggu kepala jawaban, yang kedua menunggu isinya selesai dibaca.
### Status 404 bukan kesalahan bagi fetch
```run
const r = await fetch("/api/menu/99");
console.log(r.ok, r.status);

try {
  await fetch("https://tidak-ada.contoh");
} catch (e) {
  console.log(e.name, e.message);
}
```
`fetch` hanya gagal kalau **jaringannya** bermasalah. Untuk 404 atau 500, kamu harus memeriksa `ok` sendiri.
```run
async function ambil(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}
console.log((await ambil("/api/menu/1")).nama);
console.log(await ambil("/api/rusak").catch((e) => e.message));
```
### Mengirim data
```run
const r = await fetch("/api/menu", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ nama: "Kue", harga: 9000 }),
});
console.log(r.status, await r.json());
```
: method :: `GET` membaca, `POST` membuat, `PUT` dan `PATCH` mengubah, `DELETE` menghapus.
: headers :: Keterangan tambahan, misalnya jenis isinya.
: body :: Isinya. Objek harus dijadikan teks dulu.
### Tiga keadaan di layar
```live
<button id="muat">Muat menu</button>
<p id="status" role="status"></p>
<ul id="menu"></ul>
---
const status = document.querySelector("#status");
document.querySelector("#muat").addEventListener("click", async () => {
  status.textContent = "Memuat…";
  try {
    const r = await fetch("/api/lambat");
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const menu = await r.json();
    status.textContent = menu.length ? "" : "Belum ada menu";
    document.querySelector("#menu").replaceChildren(...menu.map((m) => {
      const li = document.createElement("li");
      li.textContent = `${m.nama}, Rp${m.harga}`;
      return li;
    }));
  } catch {
    status.textContent = "Gagal memuat. Coba lagi.";
  }
});
```
Selalu siapkan tampilan untuk memuat, gagal, dan kosong.
! TypeError: Failed to fetch | Permintaan tidak pernah selesai. | Internet mati, alamat salah, atau server menolak situsmu lewat aturan CORS. | Buka tab Network di alat pengembang.
! SyntaxError: Unexpected token '<' | Yang datang HTML, bukan JSON. | Alamatnya salah dan server mengirim halaman 404. | Periksa `r.ok` sebelum memanggil `json()`.
?? jl-fetch-nama | tulis | Nama menu dari server | 40
Tulis fungsi `namaMenu(id)` yang mengambil `/api/menu/ID` dan mengembalikan namanya. Kalau statusnya tidak `ok`, kembalikan `"Tidak ditemukan"`.
```solve
async function namaMenu(id) {
  const r = await fetch(`/api/menu/${id}`);
  if (!r.ok) return "Tidak ditemukan";
  return (await r.json()).nama;
}
```
= namaMenu(1) ==> "Kopi"
= namaMenu(99) ==> "Tidak ditemukan"
* Periksa `r.ok` sebelum membaca isinya.
?? jl-fetch-kirim | perbaiki | Pesanan yang rusak | 35
`tambah` mengirim objek mentah. Perbaiki isinya, dan jadikan `POST`.
```start
async function tambah(menu) {
  const r = await fetch("/api/menu", {
    headers: { "Content-Type": "application/json" },
    body: menu,
  });
  return r.status;
}
```
```solve
async function tambah(menu) {
  const r = await fetch("/api/menu", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(menu),
  });
  return r.status;
}
```
= tambah({ nama: "Kue", harga: 9000 }) ==> 201
~ JSON.stringify(menu) :: Isinya dijadikan JSON
* Tambahkan `method`.
* Ubah objeknya dengan `JSON.stringify`.

## jl-batal | Membatalkan dan balapan data | AbortController dan race condition. | 13 | abort,fetch
### Masalah: jawaban datang tidak berurutan
Pengguna mengetik “k”, lalu “kopi”. Kalau jawaban untuk “k” datang belakangan, ia menimpa hasil yang benar. Ini disebut **race condition**.
```run
const cari = (teks, ms) => new Promise((r) => setTimeout(() => r(`hasil ${teks}`), ms));
let layar = "";
cari("k", 40).then((x) => { layar = x; });
cari("kopi", 10).then((x) => { layar = x; });
await new Promise((r) => setTimeout(r, 70));
console.log(layar);
```
### Solusi: batalkan yang lama
```run
let kendali;
async function muat(url) {
  kendali?.abort();
  kendali = new AbortController();
  try {
    const r = await fetch(url, { signal: kendali.signal });
    return (await r.json()).length;
  } catch (e) {
    if (e.name === "AbortError") return "dibatalkan";
    throw e;
  }
}
console.log(await Promise.all([muat("/api/lambat"), muat("/api/menu")]));
```
: new AbortController() :: Sakelar pembatalan. Satu untuk satu pekerjaan.
: signal :: Diberikan ke `fetch`, `addEventListener`, dan kode milikmu.
: abort() :: Menekan sakelarnya. Semua yang memakai `signal` itu berhenti.
Pembatalan muncul sebagai kesalahan `AbortError`. Itu bukan kegagalan, jadi jangan tampilkan pesan salah kepada pengguna.
### Batas waktu
```run
try {
  await fetch("/api/lambat", { signal: AbortSignal.timeout(50) });
} catch (e) {
  console.log(e.name);
}
```
`AbortSignal.any([a, b])` menggabungkan beberapa sinyal, misalnya tombol batal dan batas waktu.
### Membuat fungsimu bisa dibatalkan
```run
function tunggu(ms, { signal } = {}) {
  return new Promise((selesai, gagal) => {
    signal?.throwIfAborted();
    const timer = setTimeout(selesai, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      gagal(signal.reason);
    }, { once: true });
  });
}
const c = new AbortController();
setTimeout(() => c.abort(), 10);
await tunggu(1000, { signal: c.signal }).catch((e) => console.log("berhenti:", e.name));
```
> Pembatalan di browser tidak menjamin server berhenti bekerja. Untuk pembayaran, server perlu mengenali permintaan yang sama supaya tidak diproses dua kali.
! Pesan gagal muncul setiap kali mengetik | Pembatalan dianggap kegagalan. | `AbortError` tidak dipisahkan. | Abaikan kalau `e.name === "AbortError"`.
?? jl-batal-terbaru | tulis | Hanya yang terbaru | 60
Tulis `terbaru(f)` yang membungkus fungsi asinkron. Kalau dipanggil lagi sebelum selesai, panggilan lama menghasilkan `null`, dan hanya yang terakhir memberi hasil aslinya.
```solve
function terbaru(f) {
  let nomor = 0;
  return async (...args) => {
    const milikku = ++nomor;
    const hasil = await f(...args);
    return milikku === nomor ? hasil : null;
  };
}
```
= (() => { const g = terbaru((x, ms) => new Promise((r) => setTimeout(() => r(x), ms))); return Promise.all([g("lama", 40), g("baru", 10)]); })() ==> [null,"baru"]
= (async () => { const g = terbaru(async (x) => x); return [await g(1), await g(2)]; })() ==> [1,2] :: Panggilan berurutan tidak dibuang
* Beri nomor pada setiap panggilan.
* Setelah `await`, bandingkan nomornya dengan nomor terakhir.

## jl-async-iterasi | Iterasi asinkron | for await dan async generator. | 11 | asyncIteration,protocols
Beberapa data datang sedikit demi sedikit: halaman demi halaman, atau potongan file. **Async generator** menggabungkan `yield` dan `await`.
```run
const HALAMAN = [["Kopi", "Teh"], ["Roti"], []];
const ambil = (n) => new Promise((r) => setTimeout(() => r(HALAMAN[n]), 10));

async function* semuaMenu() {
  for (let n = 0; ; n++) {
    const isi = await ambil(n);
    if (isi.length === 0) return;
    yield* isi;
  }
}

for await (const nama of semuaMenu()) console.log(nama);
```
Pemakainya tidak perlu tahu soal halaman. Kalau ia berhenti dengan `break`, halaman berikutnya tidak pernah diminta.
### Membersihkan saat berhenti
```run
async function* baca() {
  try {
    yield 1;
    yield 2;
  } finally {
    console.log("sambungan ditutup");
  }
}
for await (const x of baca()) {
  console.log(x);
  break;
}
```
`break`, `return`, dan kesalahan di dalam perulangan menjalankan `finally` di generator.
### Kontraknya
: [Symbol.asyncIterator]() :: Mengembalikan iterator asinkron.
: next() :: Mengembalikan **promise** berisi `{ value, done }`.
### Mengumpulkan semuanya
`Array.fromAsync(sumber)` menjadikannya array. Method ini masuk standar pada ES2026.
```banding
for await (const r of [fetch("/a"), fetch("/b")]) { }
---
for (const r of await Promise.all([fetch("/a"), fetch("/b")])) { }
---
Untuk array promise yang sudah berjalan, `Promise.all` lebih tepat. Dengan `for await`, kegagalan promise kedua bisa tidak tertangani selama yang pertama ditunggu.
```
! TypeError: x is not async iterable | Kontraknya tidak dipenuhi. | Memakai hasil `fetch` langsung. | Pakai isi yang memang bisa ditelusuri, atau bungkus dengan async generator.
?? jl-async-iter-ambil | tulis | Ambil sebagian saja | 50
Tulis fungsi `ambilN(sumber, n)` yang mengembalikan array berisi `n` nilai pertama dari iterable asinkron, tanpa meminta lebih dari itu.
```solve
async function ambilN(sumber, n) {
  const hasil = [];
  if (n <= 0) return hasil;
  for await (const x of sumber) {
    hasil.push(x);
    if (hasil.length >= n) break;
  }
  return hasil;
}
```
= (async () => { let diminta = 0; async function* s() { while (true) yield ++diminta; } return [await ambilN(s(), 3), diminta]; })() ==> [[1,2,3],3]
= ambilN((async function* () { yield 1; })(), 5) ==> [1]
* Pakai `for await`, dan `break` begitu cukup.

# Menangani kesalahan
## jl-try | try, catch, dan finally | Menangani kegagalan dengan sengaja. | 11 | tryCatch,flow
```run
function baca(teks) {
  try {
    const data = JSON.parse(teks);
    return data.nama ?? "tanpa nama";
  } catch (e) {
    console.log(`${e.name} ditangani`);
    return null;
  } finally {
    console.log("selalu berjalan");
  }
}
console.log(baca('{"nama":"Sabrina"}'));
console.log(baca("rusak"));
```
: try :: Kode yang mungkin gagal.
: catch (e) :: Berjalan hanya saat ada kesalahan.
: finally :: Selalu berjalan, bahkan setelah `return`. Untuk membersihkan.
### Melempar sendiri
```run
function setor(n) {
  if (typeof n !== "number") throw new TypeError("Jumlah harus angka");
  if (n <= 0) throw new RangeError("Jumlah harus positif");
  return n;
}
try {
  setor(-5);
} catch (e) {
  console.log(e instanceof RangeError, e.message);
}
```
Selalu lempar objek `Error`, bukan teks. Hanya `Error` yang membawa **stack trace**.
### Yang tidak tertangkap
```run
try {
  setTimeout(() => {
    try { throw new Error("di dalam timer"); } catch (e) { console.log("ditangkap di dalam:", e.message); }
  }, 0);
} catch {
  console.log("tidak pernah sampai sini");
}
```
`try` hanya menjaga kode yang berjalan **saat itu**. Callback timer berjalan nanti, setelah `try` selesai. Untuk promise, pakai `await` di dalam `try`.
```banding
try { simpan(); } catch { }
---
try {
  simpan();
} catch (e) {
  if (!(e instanceof JaringanError)) throw e;
  tampilkanPesan("Sedang luring. Akan dicoba lagi.");
}
---
Menelan semua kesalahan membuat bug tidak terlihat. Tangani hanya yang kamu mengerti, dan lempar ulang sisanya.
```
! Kesalahan hilang tanpa jejak | Ditangkap lalu diabaikan. | `catch` kosong. | Catat atau lempar ulang.
?? jl-try-bagi | tulis | Hasil atau kesalahan | 40
Tulis `coba(f)` yang menjalankan `f` dan mengembalikan `{ ok: true, nilai }` kalau berhasil, atau `{ ok: false, pesan }` kalau gagal.
```solve
function coba(f) {
  try {
    return { ok: true, nilai: f() };
  } catch (e) {
    return { ok: false, pesan: e.message };
  }
}
```
= coba(() => 5) ==> {"ok":true,"nilai":5}
= coba(() => { throw new Error("rusak"); }) ==> {"ok":false,"pesan":"rusak"}
* Panggil `f()` di dalam `try`.

## jl-error-khusus | Kesalahan buatan sendiri | Membedakan jenis kegagalan. | 10 | customErrors,tryCatch
```run
class ValidasiError extends Error {
  constructor(kolom, pesan) {
    super(pesan);
    this.name = "ValidasiError";
    this.kolom = kolom;
  }
}

function daftar({ email }) {
  if (!email?.includes("@")) throw new ValidasiError("email", "Alamat email belum benar");
  return "ok";
}

try {
  daftar({ email: "sabrina" });
} catch (e) {
  if (e instanceof ValidasiError) console.log(e.kolom, "→", e.message);
  else throw e;
}
```
Dengan class sendiri, pemanggil bisa membedakan “isiannya salah” dari “programnya rusak” tanpa membaca teks pesan.
### Menyimpan sebab aslinya
```run
function bacaPengaturan(teks) {
  try {
    return JSON.parse(teks);
  } catch (e) {
    throw new Error("Pengaturan tidak bisa dibaca", { cause: e });
  }
}
try {
  bacaPengaturan("{");
} catch (e) {
  console.log(e.message, "| sebab:", e.cause.name);
}
```
Pesan untuk pengguna tetap sederhana, sedangkan sebab teknisnya tidak hilang.
### Jaring terakhir
```js
window.addEventListener("error", (e) => laporkan(e.error));
window.addEventListener("unhandledrejection", (e) => laporkan(e.reason));
```
Dua event ini menangkap yang lolos dari semua `try`. Pakai untuk mencatat, bukan untuk menyembunyikan.
! instanceof selalu false | Kesalahannya bukan dari class itu. | Kesalahan dibuat di iframe lain, atau yang dilempar teks. | Lempar objek `Error`, dan periksa `e.name`. Browser terbaru punya `Error.isError(e)`.
?? jl-error-http | tulis | HttpError | 45
Buat class `HttpError` yang mewarisi `Error`, menerima `status`, berpesan `HTTP 404`, punya properti `status`, dan getter `bisaDicoba` yang benar untuk status 500 ke atas.
```solve
class HttpError extends Error {
  constructor(status) {
    super(`HTTP ${status}`);
    this.name = "HttpError";
    this.status = status;
  }
  get bisaDicoba() { return this.status >= 500; }
}
```
= new HttpError(404).message ==> "HTTP 404"
= new HttpError(404).bisaDicoba ==> false
= new HttpError(503).bisaDicoba ==> true
= [new HttpError(1) instanceof Error, new HttpError(1).name] ==> [true,"HttpError"]
* Pesannya dikirim lewat `super(…)`.
