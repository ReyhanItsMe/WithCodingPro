# Performa
## jl-tugas-panjang | Memecah pekerjaan berat | Menjaga halaman tetap merespons. | 11 | longTasks,eventLoop
Pekerjaan di atas **50 milidetik** disebut *long task*. Selama ia berjalan, klik dan ketikan harus menunggu.
### Menyerahkan giliran
```run
const beriGiliran = () =>
  globalThis.scheduler?.yield ? scheduler.yield() : new Promise((r) => setTimeout(r, 0));

async function olah(daftar, kerja, batas = 40) {
  const hasil = [];
  let mulai = performance.now();
  for (const x of daftar) {
    hasil.push(kerja(x));
    if (performance.now() - mulai > batas) {
      await beriGiliran();
      mulai = performance.now();
    }
  }
  return hasil;
}
const hasil = await olah([1, 2, 3], (x) => x * x);
console.log(hasil);
```
Giliran diserahkan menurut **waktu**, bukan jumlah data. Perangkat cepat jarang berhenti, dan perangkat lambat tetap merespons.
> `await` pada promise yang sudah selesai **tidak** memberi giliran ke layar, karena ia hanya microtask.
### Ukur dulu, baru perbaiki
```js
performance.mark("mulai");
hitungLaporan();
performance.measure("laporan", "mulai");
console.log(performance.getEntriesByName("laporan")[0].duration);
```
Di alat pengembang Chrome, buka panel **Performance**, tekan rekam, lalu lakukan hal yang lambat. Kotak dengan sudut merah adalah long task.
### Sering kali masalahnya di algoritma
```run
const pesanan = Array.from({ length: 2000 }, (_, i) => ({ id: i, akun: i % 500 }));
const akun = Array.from({ length: 500 }, (_, i) => ({ id: i, nama: `A${i}` }));

let langkah = 0;
pesanan.forEach((p) => akun.find((a) => { langkah++; return a.id === p.akun; }));
console.log("find di dalam perulangan:", langkah);

const menurutId = new Map(akun.map((a) => [a.id, a]));
console.log("dengan Map:", akun.length + pesanan.length);
console.log(menurutId.get(7).nama);
```
Mencari di dalam perulangan melipatgandakan pekerjaan. Membuat `Map` sekali membuatnya ratusan kali lebih ringan.
! Halaman macet sesaat setelah diklik | Satu task terlalu lama. | Banyak data diolah sekaligus. | Pecah, pindahkan ke worker, atau perbaiki algoritmanya.
?? jl-tugas-gabung | perbaiki | Perulangan di dalam perulangan | 45
Hasil `gabung` benar, tetapi lambat untuk data besar. Pakai `Map` supaya tidak ada `find`.
```start
function gabung(pesanan, akun) {
  return pesanan.map((p) => ({
    ...p,
    nama: akun.find((a) => a.id === p.akun)?.nama ?? "?",
  }));
}
```
```solve
function gabung(pesanan, akun) {
  const menurutId = new Map(akun.map((a) => [a.id, a]));
  return pesanan.map((p) => ({
    ...p,
    nama: menurutId.get(p.akun)?.nama ?? "?",
  }));
}
```
= gabung([{ id: 1, akun: 5 }, { id: 2, akun: 9 }], [{ id: 5, nama: "Sabrina" }]) ==> [{"id":1,"akun":5,"nama":"Sabrina"},{"id":2,"akun":9,"nama":"?"}]
!~ .find( :: Tidak memakai find
~ new Map( :: Memakai Map
* Buat `Map` sebelum perulangannya.

## jl-render | Menggambar dengan lancar | requestAnimationFrame dan layout thrashing. | 12 | raf,thrashing
Layar biasanya digambar 60 kali per detik, jadi setiap gambar hanya punya sekitar 16 milidetik.
### Urutan kerja browser
1. **JavaScript** mengubah DOM.
2. **Style** menghitung CSS setiap elemen.
3. **Layout** menghitung ukuran dan posisi.
4. **Paint** mengisi warna.
5. **Composite** menumpuk lapisannya.
Mengubah `width` atau `top` mengulang dari Layout. Mengubah `transform` dan `opacity` biasanya cukup sampai Composite.
### requestAnimationFrame
```live
<div id="k" style="width:40px;height:40px;background:#ffd60a;border:2px solid #111"></div>
<button id="b">Jalankan</button>
---
const kotak = document.querySelector("#k");
let id = 0;
document.querySelector("#b").addEventListener("click", () => {
  cancelAnimationFrame(id);
  const mulai = performance.now();
  function gambar(sekarang) {
    const t = Math.min(Math.max((sekarang - mulai) / 800, 0), 1); // 0 sampai 1
    const halus = 1 - (1 - t) ** 3;
    kotak.style.transform = `translateX(${halus * 160}px)`;
    if (t < 1) id = requestAnimationFrame(gambar);
  }
  id = requestAnimationFrame(gambar);
});
```
: requestAnimationFrame :: Menjalankan fungsi tepat sebelum gambar berikutnya, dan berhenti saat tab tidak terlihat.
: sekarang - mulai :: Gerak dihitung dari **waktu**, bukan jumlah gambar. Kecepatannya sama di layar 60 Hz maupun 120 Hz.
### Layout thrashing
```banding
for (const el of kotak) {
  el.style.width = `${induk.offsetWidth / 2}px`;
}
---
const lebar = induk.offsetWidth / 2;
for (const el of kotak) {
  el.style.width = `${lebar}px`;
}
---
Membaca ukuran setelah menulis gaya memaksa browser menghitung layout saat itu juga, di setiap putaran. Baca semuanya dulu, baru tulis.
```
### Kurangi pekerjaan
- Susun elemen di `DocumentFragment`, lalu pasang sekali.
- Untuk ribuan baris, gambar hanya yang terlihat.
- `content-visibility: auto` membuat browser melewatkan bagian di luar layar.
- Pakai animasi CSS kalau cukup. JavaScript hanya untuk yang perlu dihitung.
- Hormati `prefers-reduced-motion`.
! Animasi patah-patah | Satu gambar melewati batas waktunya. | Menganimasikan `width` atau `top`, atau ada long task. | Pakai `transform`, dan periksa panel Performance.
?? jl-render-baca | perbaiki | Baca dulu, tulis kemudian | 40
`samakan` membaca dan menulis bergantian. Kumpulkan semua tinggi lebih dulu, lalu beri setiap elemen tinggi yang terbesar.
```start
function samakan(daftar) {
  for (const a of daftar) {
    for (const b of daftar) {
      if (b.offsetHeight > a.offsetHeight) a.style.height = `${b.offsetHeight}px`;
    }
  }
}
```
```solve
function samakan(daftar) {
  const tinggi = Math.max(...daftar.map((x) => x.offsetHeight));
  for (const a of daftar) a.style.height = `${tinggi}px`;
}
```
= (() => { let baca = 0; const el = (h) => ({ style: {}, get offsetHeight() { baca++; return h; } }); const d = [el(10), el(30), el(20)]; samakan(d); return [d.map((x) => x.style.height), baca]; })() ==> [["30px","30px","30px"],3] :: Setiap ukuran dibaca satu kali
* `Math.max(...daftar.map(…))` membaca semuanya sekaligus.

## jl-worker | Web Worker | Bekerja di thread lain. | 11 | worker,execution
**Worker** menjalankan JavaScript di thread terpisah. Halaman tetap lancar walaupun hitungannya berat.
```js
// main.js
const worker = new Worker("hitung.js", { type: "module" });
worker.addEventListener("message", (e) => tampilkan(e.data));
worker.addEventListener("error", (e) => console.error(e.message));
worker.postMessage({ jenis: "prima", sampai: 5_000_000 });

// hitung.js
self.addEventListener("message", (e) => {
  if (e.data.jenis === "prima") self.postMessage(cariPrima(e.data.sampai));
});
```
: postMessage :: Mengirim pesan. Kedua sisi hanya bicara lewat pesan.
: e.data :: **Salinan** datanya, bukan objek yang sama.
: worker.terminate() :: Menghentikannya.
### Yang tidak ada di worker
Tidak ada `document`, `window`, atau elemen. Yang tersedia antara lain `fetch`, timer, IndexedDB, dan `OffscreenCanvas`.
### Apa yang bisa dikirim
```run
const asli = { tanggal: new Date(0), isi: new Set([1]), dalam: { a: 1 } };
const salinan = structuredClone(asli);
console.log(salinan.dalam === asli.dalam, salinan.isi.has(1));
try {
  structuredClone({ f() {} });
} catch (e) {
  console.log(e.name);
}
```
Pesan memakai aturan `structuredClone`. Fungsi dan elemen DOM tidak bisa dikirim.
### Memindahkan tanpa menyalin
```run
const memori = new ArrayBuffer(8);
const pindah = structuredClone(memori, { transfer: [memori] });
console.log(memori.byteLength, pindah.byteLength);
```
Dengan `worker.postMessage(memori, [memori])`, data besar berpindah pemilik tanpa disalin. Pengirimnya tidak bisa memakainya lagi.
> Membuat worker dan menyalin data juga butuh waktu. Untuk pekerjaan beberapa milidetik, worker justru lebih lambat.
### Bukan service worker
**Service worker** berbeda: ia menjadi perantara jaringan untuk situs yang bisa dibuka tanpa internet.
! DataCloneError | Ada isi yang tidak bisa disalin. | Mengirim fungsi, elemen, atau proxy. | Kirim data polos saja.
?? jl-worker-janji | tulis | Worker sebagai promise | 60
Tulis `buatKlien(worker)` yang mengembalikan fungsi `minta(isi)`. Setiap permintaan dikirim sebagai `{ id, isi }`, dan selesai saat datang pesan `{ id, hasil }` dengan `id` yang sama.
```solve
function buatKlien(worker) {
  const menunggu = new Map();
  let id = 0;
  worker.addEventListener("message", (e) => {
    menunggu.get(e.data.id)?.(e.data.hasil);
    menunggu.delete(e.data.id);
  });
  return (isi) => new Promise((selesai) => {
    menunggu.set(++id, selesai);
    worker.postMessage({ id, isi });
  });
}
```
= (() => { let dengar; const w = { addEventListener: (_, f) => { dengar = f; }, postMessage: ({ id, isi }) => setTimeout(() => dengar({ data: { id, hasil: isi * 2 } }), 40 - isi) }; const minta = buatKlien(w); return Promise.all([minta(1), minta(30)]); })() ==> [2,60] :: Jawaban yang datang terbalik tetap cocok
* Simpan fungsi `selesai` di `Map` menurut `id`.
* Hapus setelah dijawab, supaya memori tidak menumpuk.

# Merancang aplikasi
## jl-pola | Pola yang sering dipakai | Observer, strategy, command, dan factory. | 13 | closure,classes
**Design pattern** adalah nama untuk penyelesaian yang berulang kali muncul. Pakai kalau masalahnya memang ada, bukan supaya terlihat canggih.
### Observer: memberi tahu yang berkepentingan
```run
function buatPemancar() {
  const pendengar = new Map();
  return {
    on(nama, f) {
      if (!pendengar.has(nama)) pendengar.set(nama, new Set());
      pendengar.get(nama).add(f);
      return () => pendengar.get(nama).delete(f);
    },
    emit(nama, ...isi) {
      for (const f of [...(pendengar.get(nama) ?? [])]) f(...isi);
    },
  };
}
const toko = buatPemancar();
const berhenti = toko.on("terjual", (x) => console.log("kasir:", x));
toko.on("terjual", (x) => console.log("gudang:", x));
toko.emit("terjual", "kopi");
berhenti();
toko.emit("terjual", "teh");
```
Kode penjualan tidak perlu mengenal kasir atau gudang. `on` mengembalikan fungsi untuk berhenti.
### Strategy: aturan yang bisa diganti
```run
const ongkir = {
  hemat: (kg) => 8000 * kg,
  kilat: (kg) => 15000 * kg + 5000,
};
const hitung = (jenis, kg) => {
  if (!Object.hasOwn(ongkir, jenis)) throw new RangeError(`Tidak ada pengiriman ${jenis}`);
  return ongkir[jenis](kg);
};
console.log(hitung("hemat", 2), hitung("kilat", 2));
```
Menambah aturan baru cukup satu baris, tanpa menyentuh rangkaian `if`.
### Command: bisa dibatalkan
```run
function buatRiwayat(awal) {
  let lalu = [], kini = awal, depan = [];
  return {
    get kini() { return kini; },
    ubah(baru) { lalu.push(kini); kini = baru; depan = []; },
    undo() { if (lalu.length) { depan.push(kini); kini = lalu.pop(); } },
    redo() { if (depan.length) { lalu.push(kini); kini = depan.pop(); } },
  };
}
const teks = buatRiwayat("");
teks.ubah("a");
teks.ubah("ab");
teks.undo();
console.log(teks.kini);
teks.redo();
console.log(teks.kini);
```
Perubahan baru menghapus `depan`, sama seperti di editor teks.
### Factory
Fungsi yang membuat dan mengembalikan objek, seperti `buatPemancar` di atas. Rahasianya disimpan di closure, dan pemakainya tidak perlu `new`.
> Kalau satu fungsi biasa sudah cukup, itulah pola terbaiknya.
! Pendengar terpanggil berkali-kali | Terdaftar lebih dari sekali. | `on` dipanggil setiap menggambar ulang. | Simpan dan jalankan fungsi berhentinya.
?? jl-pola-sekali | tulis | Pemancar dengan once | 60
Tulis `buatPemancar()` dengan `on`, `emit`, dan `once`. Pendengar `once` hanya berjalan sekali. `on` mengembalikan fungsi berhenti.
```solve
function buatPemancar() {
  const pendengar = new Map();
  const on = (nama, f) => {
    if (!pendengar.has(nama)) pendengar.set(nama, new Set());
    pendengar.get(nama).add(f);
    return () => pendengar.get(nama).delete(f);
  };
  return {
    on,
    once(nama, f) {
      const berhenti = on(nama, (...isi) => {
        berhenti();
        f(...isi);
      });
      return berhenti;
    },
    emit(nama, ...isi) {
      for (const f of [...(pendengar.get(nama) ?? [])]) f(...isi);
    },
  };
}
```
= (() => { const p = buatPemancar(); const c = []; p.once("x", (n) => c.push(n)); p.emit("x", 1); p.emit("x", 2); return c; })() ==> [1]
= (() => { const p = buatPemancar(); const c = []; const s = p.on("x", (n) => c.push(n)); p.emit("x", 1); s(); p.emit("x", 2); return c; })() ==> [1]
= (() => { const p = buatPemancar(); p.emit("kosong"); return "aman"; })() ==> "aman" :: Nama tanpa pendengar tidak gagal
* `once` bisa memakai `on` di dalamnya.
* Berhenti dulu, baru jalankan fungsinya.

## jl-status | Mengelola data aplikasi | Data tidak berubah, reducer, dan store. | 12 | objectCopy,closure
Aplikasi menjadi membingungkan saat data yang sama diubah dari banyak tempat. Solusinya: satu sumber data, dan satu pintu untuk mengubahnya.
### Mengubah tanpa merusak
```run
const lama = { nama: "Sabrina", isi: [{ id: 1, n: 1 }, { id: 2, n: 1 }] };
const baru = {
  ...lama,
  isi: lama.isi.map((x) => (x.id === 2 ? { ...x, n: x.n + 1 } : x)),
};
console.log(lama.isi[1].n, baru.isi[1].n);
console.log(lama === baru, lama.isi[0] === baru.isi[0]);
console.log([3, 1, 2].toSorted(), ["a", "b"].with(1, "z"));
```
Hanya jalur yang berubah yang disalin. Sisanya dipakai bersama. Untuk tahu apakah ada perubahan, cukup bandingkan dengan `===`.
### Reducer
```run
function kurangi(status, aksi) {
  switch (aksi.jenis) {
    case "tambah": return { ...status, isi: [...status.isi, aksi.nama] };
    case "hapus": return { ...status, isi: status.isi.filter((x) => x !== aksi.nama) };
    default: return status;
  }
}
const aksi = [{ jenis: "tambah", nama: "Kopi" }, { jenis: "tambah", nama: "Teh" }, { jenis: "hapus", nama: "Kopi" }];
console.log(aksi.reduce(kurangi, { isi: [] }));
```
**Reducer** adalah fungsi murni: status lama dan aksi masuk, status baru keluar. Mudah diuji, dan urutan aksinya bisa diputar ulang untuk mencari bug.
### Store kecil
```live
<button data-n="-1">−</button> <output id="n">0</output> <button data-n="1">+</button>
<p id="info"></p>
---
function buatStore(kurangi, status) {
  const pendengar = new Set();
  return {
    baca: () => status,
    kirim(aksi) {
      const baru = kurangi(status, aksi);
      if (baru === status) return;
      status = baru;
      pendengar.forEach((f) => f());
    },
    ikuti(f) {
      pendengar.add(f);
      return () => pendengar.delete(f);
    },
  };
}
const store = buatStore((s, a) => ({ n: Math.max(0, s.n + a.n) }), { n: 0 });
const gambar = () => {
  const { n } = store.baca();
  document.querySelector("#n").textContent = n;
  document.querySelector("#info").textContent = n > 4 ? "Banyak sekali!" : "";
};
store.ikuti(gambar);
gambar();
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-n]");
  if (b) store.kirim({ n: Number(b.dataset.n) });
});
```
Alurnya satu arah: klik → aksi → status baru → gambar ulang. React, Redux, dan Zustand memakai gagasan yang sama.
### Jangan simpan yang bisa dihitung
Simpan `isi`, tetapi hitung `total` saat dibutuhkan. Dua data yang harus selalu cocok pasti suatu hari tidak cocok.
! Layar tidak berubah | Status lama diubah langsung. | `status.isi.push(x)` menghasilkan objek yang sama. | Kembalikan objek dan array baru.
?? jl-status-reducer | tulis | Reducer keranjang | 60
Tulis `keranjang(status, aksi)`. Status berupa array `{ id, n }`. Aksi `{ jenis: "tambah", id }` menambah `n`, atau memasang dengan `n: 1`. Aksi `{ jenis: "hapus", id }` membuangnya. Aksi lain mengembalikan status **yang sama**. Jangan mengubah status lama.
```solve
function keranjang(status, aksi) {
  switch (aksi.jenis) {
    case "tambah":
      return status.some((x) => x.id === aksi.id)
        ? status.map((x) => (x.id === aksi.id ? { ...x, n: x.n + 1 } : x))
        : [...status, { id: aksi.id, n: 1 }];
    case "hapus":
      return status.filter((x) => x.id !== aksi.id);
    default:
      return status;
  }
}
```
= [{ jenis: "tambah", id: 1 }, { jenis: "tambah", id: 2 }, { jenis: "tambah", id: 1 }, { jenis: "hapus", id: 2 }].reduce(keranjang, []) ==> [{"id":1,"n":2}]
= (() => { const a = Object.freeze([Object.freeze({ id: 1, n: 1 })]); keranjang(a, { jenis: "tambah", id: 1 }); return a[0].n; })() ==> 1 :: Status lama tidak berubah
= (() => { const a = []; return keranjang(a, { jenis: "?" }) === a; })() ==> true
* `map` menghasilkan array baru, dan `{ ...x }` objek baru.

## jl-uji | Menguji kode | Membuktikan programmu benar, otomatis. | 12 | testing
Tes adalah program kecil yang memeriksa programmu. Setiap kali kode berubah, semuanya diperiksa ulang dalam hitungan detik.
```run
function uji(nama, f) {
  try {
    f();
    console.log("LULUS", nama);
  } catch (e) {
    console.log("GAGAL", nama, "→", e.message);
  }
}
function sama(hasil, harapan) {
  if (JSON.stringify(hasil) !== JSON.stringify(harapan)) {
    throw new Error(`dapat ${JSON.stringify(hasil)}, seharusnya ${JSON.stringify(harapan)}`);
  }
}

const rata = (d) => d.reduce((a, b) => a + b, 0) / d.length;
uji("rata-rata biasa", () => sama(rata([2, 4]), 3));
uji("daftar kosong", () => sama(rata([]), 0));
```
Tes kedua menemukan bug sungguhan: `0 / 0` menghasilkan `NaN`, yang menjadi `null` di JSON.
### Susunan tes yang baik
1. **Siapkan** datanya.
2. **Jalankan** satu hal.
3. **Periksa** hasilnya.
Uji **perilaku**, bukan cara kerjanya. Tes yang rusak setiap kali kode dirapikan hanya menambah beban.
### Kasus yang sering terlewat
- Kosong: `[]`, `""`, `0`, `null`.
- Satu isi saja, dan tepat di batas.
- Urutan terbalik, dan data kembar.
- Kegagalan: apakah melempar kesalahan yang benar?
### Kirim ketergantungannya
```banding
const sapa = () => new Date().getHours() < 11 ? "Pagi" : "Siang";
---
const sapa = (jam = new Date().getHours()) => jam < 11 ? "Pagi" : "Siang";
---
Versi pertama hanya bisa diuji pada jam tertentu. Terima waktu, `fetch`, atau angka acak sebagai parameter, supaya tes bisa menggantinya.
```
### Alat sungguhan
```js
import { expect, test } from "vitest";
import { rata } from "./rata.js";

test("daftar kosong menghasilkan 0", () => {
  expect(rata([])).toBe(0);
});
```
: Unit :: Satu fungsi. Cepat, dan jumlahnya paling banyak.
: Integration :: Beberapa bagian bersama.
: End to end :: Browser sungguhan, seperti pengguna. Contohnya Playwright.
! Tes kadang lulus kadang gagal | Tesnya bergantung pada waktu, urutan, atau jaringan. | Ada data bersama atau jeda yang ditebak. | Kirim ketergantungannya, dan siapkan data baru di setiap tes.
?? jl-uji-mata | tulis | Fungsi tiruan | 50
Tulis `tiruan(hasil)` yang mengembalikan sebuah fungsi. Fungsi itu selalu mengembalikan `hasil`, dan mencatat setiap argumennya di properti `panggilan`.
```solve
function tiruan(hasil) {
  const f = (...args) => {
    f.panggilan.push(args);
    return hasil;
  };
  f.panggilan = [];
  return f;
}
```
= (() => { const f = tiruan(7); return [f(1, 2), f("a"), f.panggilan]; })() ==> [7,7,[[1,2],["a"]]]
= tiruan(0).panggilan ==> []
* Fungsi adalah objek, jadi boleh diberi properti.
?? jl-uji-perbaiki | perbaiki | Kasus kosong | 25
Perbaiki `rata` supaya daftar kosong menghasilkan 0.
```start
function rata(d) {
  return d.reduce((a, b) => a + b, 0) / d.length;
}
```
```solve
function rata(d) {
  if (d.length === 0) return 0;
  return d.reduce((a, b) => a + b, 0) / d.length;
}
```
= rata([]) ==> 0
= rata([2, 4]) ==> 3
* Tangani kasus kosong lebih dulu.

## jl-aman | Keamanan JavaScript | Prototype pollution, eval, dan rahasia. | 11 | protoPollution,xss
Kamu sudah mengenal XSS di materi DOM. Ini bahaya lain yang khas JavaScript.
### Prototype pollution
```run
function gabung(tujuan, sumber) {
  for (const k in sumber) {
    if (typeof sumber[k] === "object") gabung((tujuan[k] ??= {}), sumber[k]);
    else tujuan[k] = sumber[k];
  }
  return tujuan;
}
gabung({}, JSON.parse('{"__proto__":{"admin":true}}'));
console.log({}.admin);
delete Object.prototype.admin;
```
Data dari luar mengubah `Object.prototype`, sehingga **semua** objek menjadi admin. Yang rawan adalah penggabungan dan pengisian properti dengan nama dari pengguna.
### Cara mencegah
- Tolak kunci `__proto__`, `constructor`, dan `prototype`.
- Pakai `Map`, atau `Object.create(null)`, untuk kunci dari pengguna.
- Periksa dengan `Object.hasOwn`, bukan `in` atau `if (o[k])`.
- Periksa bentuk datanya sebelum dipakai.
### Jangan menjalankan teks
```banding
const hasil = eval(isianPengguna);
setTimeout("simpan()", 100);
---
const hasil = Number(isianPengguna);
setTimeout(() => simpan(), 100);
---
`eval`, `new Function`, dan timer berisi teks menjalankan apa pun yang diberikan. Hampir selalu ada cara lain.
```
### Tidak ada rahasia di browser
Semua kode dan data di browser bisa dibaca pengguna.
- Kunci API rahasia hanya boleh ada di server.
- Pemeriksaan di browser hanya untuk kenyamanan. Server **wajib** memeriksa ulang.
- Isi `localStorage` bisa dibaca setiap skrip di halaman itu. Untuk sesi masuk, pakai cookie `HttpOnly` dari server.
### Paket dari orang lain
Setiap paket menjalankan kodenya dengan hak yang sama seperti kodemu. Pasang seperlunya, simpan `package-lock.json`, dan jalankan `npm audit`.
### Jaring pengaman
**Content Security Policy** adalah aturan dari server tentang skrip mana yang boleh berjalan. Kalaupun ada celah XSS, skrip penyerang tidak bisa dijalankan.
! Semua objek tiba-tiba punya properti aneh | `Object.prototype` tercemar. | Penggabungan tanpa menyaring kunci. | Tolak kunci berbahaya.
?? jl-aman-gabung | perbaiki | Gabungkan dengan aman | 55
Perbaiki `gabung` supaya kunci `__proto__`, `constructor`, dan `prototype` dilewati.
```start
function gabung(tujuan, sumber) {
  for (const k of Object.keys(sumber)) {
    if (typeof sumber[k] === "object" && sumber[k] !== null) gabung((tujuan[k] ??= {}), sumber[k]);
    else tujuan[k] = sumber[k];
  }
  return tujuan;
}
```
```solve
const BAHAYA = new Set(["__proto__", "constructor", "prototype"]);
function gabung(tujuan, sumber) {
  for (const k of Object.keys(sumber)) {
    if (BAHAYA.has(k)) continue;
    if (typeof sumber[k] === "object" && sumber[k] !== null) gabung((tujuan[k] ??= {}), sumber[k]);
    else tujuan[k] = sumber[k];
  }
  return tujuan;
}
```
= gabung({ a: { x: 1 } }, { a: { y: 2 }, b: 3 }) ==> {"a":{"x":1,"y":2},"b":3}
= (() => { gabung({}, JSON.parse('{"__proto__":{"retas":1}}')); const kena = "retas" in {}; delete Object.prototype.retas; return kena; })() ==> false :: Object.prototype tidak tercemar
* Lewati kunci berbahaya dengan `continue`.

# Menyatukan semuanya
## jl-komponen | Web component | Membuat tag HTML sendiri. | 11 | classes,dom
Browser mengizinkan kamu membuat elemen baru dengan class. Tidak perlu framework.
```live
<penghitung-kecil nama="Kopi" nilai="2"></penghitung-kecil>
<penghitung-kecil nama="Teh"></penghitung-kecil>
---
class PenghitungKecil extends HTMLElement {
  static observedAttributes = ["nilai"];
  #akar = this.attachShadow({ mode: "open" });

  connectedCallback() {
    this.#akar.innerHTML = `
      <style>button { font: inherit; padding: 8px 14px; }</style>
      <button type="button"></button>`;
    this.#akar.querySelector("button").addEventListener("click", () => { this.nilai++; });
    this.#gambar();
  }
  attributeChangedCallback() { this.#gambar(); }

  get nilai() { return Number(this.getAttribute("nilai") ?? 0); }
  set nilai(n) { this.setAttribute("nilai", n); }

  #gambar() {
    const tombol = this.#akar.querySelector("button");
    if (tombol) tombol.textContent = `${this.getAttribute("nama")}: ${this.nilai}`;
  }
}
customElements.define("penghitung-kecil", PenghitungKecil);
```
: connectedCallback :: Berjalan saat elemen masuk ke halaman.
: disconnectedCallback :: Berjalan saat dilepas. Tempat membersihkan timer dan pendengar.
: observedAttributes :: Atribut yang perubahannya ingin diketahui.
: attachShadow :: Membuat **shadow DOM**. Gaya di dalamnya tidak bocor keluar, dan gaya luar tidak masuk.
: customElements.define :: Mendaftarkan tag. Namanya wajib memakai tanda hubung.
`nama` dipasang dengan `textContent`, bukan `innerHTML`, supaya tidak ada celah XSS.
### Mengirim kabar keluar
```js
this.dispatchEvent(new CustomEvent("berubah", { detail: { nilai: 3 }, bubbles: true, composed: true }));
```
`composed: true` membuat event bisa keluar dari shadow DOM.
! NotSupportedError: the name has already been used | Tag didaftarkan dua kali. | Skripnya berjalan ulang. | Periksa dulu dengan `customElements.get("nama-tag")`.
?? jl-komponen-event | tulis | Event buatan sendiri | 40
Tulis `kabari(el, nilai)` yang mengirim `CustomEvent` bernama `berubah` dari `el`, naik ke induknya, dengan `detail` berisi `{ nilai }`.
```page
<div id="induk"><button id="b">Kirim</button></div>
```
```solve
function kabari(el, nilai) {
  el.dispatchEvent(new CustomEvent("berubah", { detail: { nilai }, bubbles: true }));
}
```
= (() => { let isi; document.querySelector("#induk").addEventListener("berubah", (e) => { isi = e.detail.nilai; }); kabari(document.querySelector("#b"), 5); return isi; })() ==> 5
* `bubbles: true` membuatnya naik ke induk.

## jl-proyek | Proyek: daftar belanja | Menyatukan DOM, status, dan event. | 18 | dom,delegation
Bangun aplikasi kecil yang rapi: satu sumber data, satu fungsi gambar, dan satu pendengar.
### Rencana
1. **Data**: array `{ id, nama, beli }`.
2. **Aksi**: tambah, tandai, hapus, dan saring.
3. **Gambar**: seluruh daftar dibuat dari data.
4. **Event**: dipasang di induk dengan delegasi.
```live
<form id="f">
  <label>Barang <input name="nama" required maxlength="40"></label>
  <button>Tambah</button>
</form>
<p><label><input type="checkbox" id="sisa"> Hanya yang belum dibeli</label></p>
<ul id="daftar"></ul>
<p id="info" role="status"></p>
---
let isi = [
  { id: 1, nama: "Kopi", beli: true },
  { id: 2, nama: "Gula", beli: false },
];
let hanyaSisa = false;
let nomor = 3;
const $ = (x) => document.querySelector(x);

function baris({ id, nama, beli }) {
  const li = document.createElement("li");
  li.dataset.id = id;
  const label = document.createElement("label");
  const cek = Object.assign(document.createElement("input"), { type: "checkbox", checked: beli });
  const teks = document.createElement(beli ? "s" : "span");
  teks.textContent = ` ${nama} `;
  label.append(cek, teks);
  const hapus = Object.assign(document.createElement("button"), { type: "button", textContent: "Hapus" });
  hapus.setAttribute("aria-label", `Hapus ${nama}`);
  li.append(label, hapus);
  return li;
}
function gambar() {
  const tampil = hanyaSisa ? isi.filter((x) => !x.beli) : isi;
  $("#daftar").replaceChildren(...tampil.map(baris));
  $("#info").textContent = `${isi.filter((x) => !x.beli).length} belum dibeli`;
}

$("#f").addEventListener("submit", (e) => {
  e.preventDefault();
  const nama = new FormData(e.target).get("nama").trim();
  if (!nama) return;
  isi = [...isi, { id: nomor++, nama, beli: false }];
  e.target.reset();
  gambar();
});
$("#daftar").addEventListener("change", (e) => {
  const id = Number(e.target.closest("li").dataset.id);
  isi = isi.map((x) => (x.id === id ? { ...x, beli: !x.beli } : x));
  gambar();
});
$("#daftar").addEventListener("click", (e) => {
  const tombol = e.target.closest("button");
  if (!tombol) return;
  isi = isi.filter((x) => x.id !== Number(tombol.closest("li").dataset.id));
  gambar();
});
$("#sisa").addEventListener("change", (e) => {
  hanyaSisa = e.target.checked;
  gambar();
});
gambar();
```
### Mengapa disusun begini
: baris :: Hanya membuat elemen. Tidak mengubah data.
: gambar :: Satu-satunya yang menyentuh daftar, jadi layar selalu cocok dengan data.
: textContent :: Nama dari pengguna aman dari XSS.
: aria-label :: Pembaca layar menyebut barang mana yang dihapus.
: isi = … :: Selalu array baru, sehingga mudah ditambah fitur undo.
### Tantangan berikutnya
- Simpan ke `localStorage` dengan `try/catch`.
- Tambahkan tombol **Urungkan** setelah menghapus.
- Kembalikan fokus ke tempat yang masuk akal setelah menggambar ulang.
- Pindahkan data dan aksinya ke modul sendiri, lalu tulis tesnya.
! Pendengar hilang setelah menggambar ulang | Elemen lamanya sudah diganti. | Pendengar dipasang di setiap baris. | Pasang di induknya.
?? jl-proyek-rapi | tulis | Gambar dari data | 60
Tulis `gambar(isi)` yang mengisi `#daftar` dengan satu `li` untuk setiap barang (teksnya `nama`, kelas `beli` kalau sudah dibeli), dan mengisi `#info` dengan `N belum dibeli`. Dipanggil dua kali tidak boleh menggandakan isinya.
```page
<ul id="daftar"></ul><p id="info"></p>
```
```solve
function gambar(isi) {
  document.querySelector("#daftar").replaceChildren(...isi.map((x) => {
    const li = document.createElement("li");
    li.textContent = x.nama;
    li.classList.toggle("beli", x.beli);
    return li;
  }));
  document.querySelector("#info").textContent = `${isi.filter((x) => !x.beli).length} belum dibeli`;
}
```
= (() => { const d = [{ nama: "Kopi", beli: true }, { nama: "<b>Gula</b>", beli: false }]; gambar(d); gambar(d); return [...document.querySelectorAll("#daftar li")].map((x) => [x.textContent, x.classList.contains("beli")]); })() ==> [["Kopi",true],["<b>Gula</b>",false]]
= (() => { gambar([{ nama: "a", beli: false }]); return document.querySelector("#info").textContent; })() ==> "1 belum dibeli"
!~ innerHTML :: Tidak memakai innerHTML
* `replaceChildren` membuang isi lama sekaligus memasang yang baru.

## jl-tantangan | Tantangan wawancara | Soal yang sering dipakai untuk menguji pemahaman. | 20 | tutorial,reference
Kerjakan tanpa melihat materi. Kalau buntu lebih dari 20 menit, baca petunjuknya, lalu ulangi besok dari nol.
### Cara mengerjakan
1. Ulangi soalnya dengan kalimatmu sendiri.
2. Tulis dua contoh masukan dan hasilnya, termasuk kasus kosong.
3. Mulai dari cara paling sederhana.
4. Baru perbaiki kecepatannya kalau perlu.
### Jelaskan dengan kata-katamu
- Mengapa `var` di dalam perulangan bersama `setTimeout` mencetak angka yang sama?
- Apa yang menentukan nilai `this`?
- Mengapa promise berjalan lebih dulu daripada `setTimeout(…, 0)`?
- Apa bedanya salinan dangkal dan dalam?
- Mengapa `[] == false` bernilai `true`?
Kalau ada yang belum bisa kamu jelaskan, itulah materi yang perlu dibuka lagi.
### Langkah setelah ini
: TypeScript :: Memeriksa tipe sebelum program berjalan.
: React, Vue, atau Svelte :: Menggambar layar dari data. Kamu sudah tahu gagasan dasarnya.
: Node.js :: JavaScript di server. Lanjutkan ke materi Backend.
: Alat :: Git, npm, Vite, dan ESLint.
?? jl-tantangan-ratakan | tulis | Ratakan array | 45
Tulis `ratakan(x)` yang membuka array bertingkat sedalam apa pun. Jangan memakai `flat`.
```solve
function ratakan(x) {
  return x.reduce((h, y) => (Array.isArray(y) ? [...h, ...ratakan(y)] : [...h, y]), []);
}
```
= ratakan([1, [2, [3, [4]], []]]) ==> [1,2,3,4]
= ratakan([]) ==> []
!~ .flat( :: Tidak memakai flat
* Rekursi: ratakan setiap isi yang berupa array.
?? jl-tantangan-kurung | tulis | Kurung yang seimbang | 55
Tulis `seimbang(teks)`: `true` kalau setiap `(`, `[`, `{` ditutup dengan jenis dan urutan yang benar.
```solve
function seimbang(teks) {
  const pasangan = { ")": "(", "]": "[", "}": "{" };
  const tumpukan = [];
  for (const c of teks) {
    if ("([{".includes(c)) tumpukan.push(c);
    else if (c in pasangan && tumpukan.pop() !== pasangan[c]) return false;
  }
  return tumpukan.length === 0;
}
```
= seimbang("f(a[0]) { }") ==> true
= seimbang("([)]") ==> false
= seimbang("((") ==> false
= seimbang(")") ==> false
* Pakai array sebagai tumpukan.
* Penutup harus cocok dengan pembuka **terakhir**.
?? jl-tantangan-sama | tulis | Sama sampai dalam | 70
Tulis `samaDalam(a, b)` yang membandingkan nilai, array, dan objek polos sampai ke dalam. `NaN` dianggap sama dengan `NaN`.
```solve
function samaDalam(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const k = Object.keys(a);
  return k.length === Object.keys(b).length && k.every((x) => Object.hasOwn(b, x) && samaDalam(a[x], b[x]));
}
```
= samaDalam({ a: [1, { b: NaN }] }, { a: [1, { b: NaN }] }) ==> true
= samaDalam({ a: 1 }, { a: 1, b: undefined }) ==> false
= samaDalam({ a: undefined }, { b: undefined }) ==> false
= samaDalam([], {}) ==> false
= samaDalam(null, {}) ==> false
* Selesaikan nilai sederhana dulu dengan `Object.is`.
* Bandingkan jumlah kunci sebelum isinya.
?? jl-tantangan-antre | tulis | Satu per satu | 60
Tulis `berurutan(tugas)` yang menjalankan array fungsi asinkron satu per satu, lalu mengembalikan semua hasilnya.
```solve
async function berurutan(tugas) {
  const hasil = [];
  for (const f of tugas) hasil.push(await f());
  return hasil;
}
```
= (async () => { const c = []; const t = (n, ms) => async () => { c.push(`mulai ${n}`); await new Promise((r) => setTimeout(r, ms)); c.push(`selesai ${n}`); return n; }; const h = await berurutan([t(1, 20), t(2, 1)]); return [h, c]; })() ==> [[1,2],["mulai 1","selesai 1","mulai 2","selesai 2"]]
* `await` di dalam `for…of`.
