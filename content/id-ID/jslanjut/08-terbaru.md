# Browser dan interaksi
## jl-history | History API | pushState, replaceState, dan popstate untuk SPA tanpa muat ulang. | 9 | historyApi,pushState
Setiap tab menyimpan daftar riwayatnya: halaman-halaman yang pernah dibuka di tab itu. Tombol Back dan Forward bergerak di daftar itu. **History API** membiarkan JavaScript menambah dan mengganti entri daftar itu sendiri, sehingga aplikasi satu halaman (SPA) punya URL yang bisa dibagikan dan bisa di-Back — tanpa memuat ulang halaman.
```js
history.pushState({ halaman: "menu" }, "", "/menu");
history.replaceState({ halaman: "menu" }, "", "/menu?promo=1");
```
: pushState(state, title, url) :: Tambah entri baru ke daftar riwayat. Argumen title diabaikan browser modern; state boleh objek apa pun yang bisa disalin.
: replaceState(state, title, url) :: Ganti entri saat ini, bukan menambah. Untuk filter dan tab yang tidak layak mengotori riwayat Back.
: url harus seasal :: Path relatif atau absolut seasal dengan halaman. URL beda origin melempar SecurityError.
URL berubah layar, halaman tidak bergerak. Sisi lain percakapan:
```js
addEventListener("popstate", (event) => {
  tampilkan(event.state?.halaman ?? "beranda");
});
```
: event popstate :: Terjadi saat pengguna menekan Back/Forward — **dan hanya saat itu**. pushState sendiri tidak memicunya.
: event.state :: State entri yang dituju, atau null untuk entri awal.
### Pola SPA minimal
1. Klik tautan internal dicegah (preventDefault), tampilkan halaman tujuan, lalu pushState alamatnya.
2. Saat popstate, tampilkan halaman sesuai event.state.
3. Tanpa langkah kedua, tombol Back mengubah URL tetapi layar diam di tempat.
> Di materi Frontend kamu memakai pola yang sama di dalam router React/Vue. Di sini mekanismenya telanjang, tanpa framework.
! Back mengubah URL tapi tampilan tidak berubah | Tidak ada pendengar popstate. | pushState tidak memicu popstate, jadi hanya Back yang memicunya. | Pasang pendengar popstate yang menggambar ulang dari event.state.
! SecurityError saat pushState | URL tujuan beda asal dengan halaman. | pushState dibatasi seasal demi keamanan. | Pakai path seasal, misalnya "/menu" atau "?halaman=menu".
?? jl-history-jalan | isi | Tambah entri riwayat | 25
Lengkapi supaya klik tombol menambah entri riwayat untuk halaman menu tanpa memuat ulang.
```start
document.querySelector("#menu").addEventListener("click", () => {
  tampilkan("menu");
  history.___({ halaman: "menu" }, "", "/menu");
});
```
```solve
document.querySelector("#menu").addEventListener("click", () => {
  tampilkan("menu");
  history.pushState({ halaman: "menu" }, "", "/menu");
});
```
~ history.pushState( :: Menambah entri baru
* Entri baru memakai pushState; replaceState untuk menimpa yang ada.
?? jl-history-kembali | perbaiki | Back tanpa pendengar | 25
Tombol Back mengubah URL tetapi tampilan tidak berubah. Tambahkan pendengar popstate yang menggambar ulang dari state.
```start
function mulai() {
  tampilkan("beranda");
}
```
```solve
function mulai() {
  tampilkan("beranda");
  addEventListener("popstate", (event) => {
    tampilkan(event.state?.halaman ?? "beranda");
  });
}
```
~ addEventListener("popstate" :: Mendengar Back/Forward
~ event.state :: Menggambar dari state entri
* pushState tidak memicu popstate. Hanya Back/Forward yang memicunya.
## jl-dragdrop | Drag and Drop API | dragstart, drop, dan dataTransfer untuk menyeret di browser. | 10 | dragDrop
HTML5 memberi API seret-tarik bawaan: elemen bisa diseret, area tujuan menerima jatuhan, dan data berpindah lewat `dataTransfer`. Ini versi native dari interaksi yang di materi Frontend kamu bangun dengan pointer event.
```live
<div id="kartu" draggable="true">Seret saya</div>
<div id="zona">Jatuhkan di sini</div>
---
const kartu = document.querySelector("#kartu");
const zona = document.querySelector("#zona");

kartu.addEventListener("dragstart", (event) => {
  event.dataTransfer.setData("text/plain", kartu.id);
});

zona.addEventListener("dragover", (event) => {
  event.preventDefault();
});

zona.addEventListener("drop", (event) => {
  event.preventDefault();
  const id = event.dataTransfer.getData("text/plain");
  zona.append(document.getElementById(id));
});
```
: draggable="true" :: Menjadikan elemen bisa diseret. Tanpa atribut ini tidak ada yang bergerak.
: dragstart dan setData :: Saat seretan dimulai, simpan data di dataTransfer. Hanya teks yang bisa disimpan.
: dragover wajib preventDefault :: Tanpa mencegah bawaan dragover, event drop tidak akan pernah terjadi.
: drop dan getData :: Di sinilah data dibaca, lalu DOM digerakkan sesuai isinya.
### Dari berkas pengguna
Seretan dari sistem berkas membawa `dataTransfer.files`, FileList yang sama dengan input file di materi Membaca berkas:
```js
addEventListener("drop", (event) => {
  event.preventDefault();
  const file = event.dataTransfer.files[0];
  if (file) tampilkanIsi(file);
});
```
> Area tujuan seretan yang baik memberi umpan balik saat dragover, misalnya class yang menyala. Dan ingat: semua interaksi ini hanya lewat mouse/sentuh yang mendukung drag HTML — sediakan tombol sebagai jalur alternatif untuk pengguna keyboard.
! Drop tidak pernah terjadi | dragover tidak dicegah. | Browser menganggap dragover yang tidak dicegah berarti "tidak boleh dijatuhkan". | Panggil event.preventDefault() di dragover area tujuan.
! Data kosong di drop | getData dipanggil terlalu awal. | dataTransfer hanya membuka data saat drop (dan dragenter/dragover untuk types-nya). | Baca isinya di handler drop, bukan di dragstart.
?? jl-dragdrop-jatuh | isi | Terima di zona | 25
Lengkapi supaya kartu bisa dijatuhkan: zona mengizinkan jatuhan, lalu kartu dipindah ke dalamnya.
```start
const zona = document.querySelector("#zona");
zona.addEventListener("dragover", (event) => {
  event.___();
});
zona.addEventListener("drop", (event) => {
  event.preventDefault();
  const id = event.dataTransfer.___("text/plain");
  zona.append(document.getElementById(id));
});
```
```solve
const zona = document.querySelector("#zona");
zona.addEventListener("dragover", (event) => {
  event.preventDefault();
});
zona.addEventListener("drop", (event) => {
  event.preventDefault();
  const id = event.dataTransfer.getData("text/plain");
  zona.append(document.getElementById(id));
});
```
~ event.preventDefault() :: Mengizinkan jatuhan dan mencegah bawaan
~ dataTransfer.getData( :: Membaca data seretan
* Tanpa preventDefault di dragover, drop tidak akan pernah datang.
* Isi dataTransfer dibaca lewat getData("text/plain").
?? jl-dragdrop-mulai | perbaiki | Seretan tanpa data | 25
Kartu bisa diseret tampilannya, tetapi tidak membawa data apa pun, jadi zona tujuan tidak tahu kartu mana yang tiba. Tambahkan pengiriman datanya di dragstart.
```start
kartu.addEventListener("dragstart", (event) => {
  console.log("mulai menyeret");
});
```
```solve
kartu.addEventListener("dragstart", (event) => {
  event.dataTransfer.setData("text/plain", kartu.id);
});
```
~ dataTransfer.setData( :: Menyimpan id kartu
* Simpan pengenalnya sebagai teks lewat setData.
## jl-web-animations | Web Animations API | element.animate() menggerakkan elemen dari JavaScript, tanpa @keyframes CSS. | 9 | waapi,animateEl
CSS @keyframes sudah kamu kenal. **Web Animations API** adalah saudara JavaScript-nya: animasi dibuat dari kode, bisa diputar, dijeda, dibalik, dan dibaca progresnya seperti objek biasa.
```live
<div id="kotak">Geser</div>
<button id="putar">Putar</button>
---
const kotak = document.querySelector("#kotak");
document.querySelector("#putar").addEventListener("click", () => {
  kotak.animate(
    [
      { transform: "translateX(0)" },
      { transform: "translateX(180px)" }
    ],
    { duration: 700, iterations: 2, direction: "alternate" }
  );
});
```
: element.animate(keyframes, opsi) :: Keyframes sebagai array objek {proper teranimasi: nilai}. Opsi seperti CSS: duration, delay, iterations, direction, easing, fill.
: Mengembalikan Animation :: Objeknya bisa dipause(), play(), reverse(), cancel(), dan finish().
: fill: "forwards" :: Menahan keadaan akhir setelah animasi selesai, sama seperti fill-mode di CSS.
### Membaca dan mengendalikan
```js
const animasi = kotak.animate(
  [{ opacity: 0 }, { opacity: 1 }],
  { duration: 500, fill: "forwards" }
);

animasi.onfinish = () => console.log("selesai");
console.log(animasi.playState); // "running", "paused", "finished", ...
```
: animasi.playState :: Keadaan terkini animasi.
: animasi.commitStyles() :: Menulis nilai akhir ke style inline elemen, lalu animasinya bisa dibatalkan tanpa tampilan meloncat balik.
> Untuk gerak dekoratif yang tetap, @keyframes CSS lebih ringkas. WAAPI menang saat animasinya programatik: menghitung tujuan dari data, membalik saat arah berubah, atau membaca progres untuk sinkron dengan yang lain.
! Animasi balik ke awal setelah selesai | fill tidak disetel. | Keadaan akhir hanya bertahan selama animasi berjalan. | Tambahkan fill: "forwards" di opsi.
! Beberapa klik menumpuk animasi | Setiap klik membuat Animation baru di elemen yang sama. | animate() tidak menimpa yang lama secara otomatis. | Simpan animasinya dan pakai ulang, atau cancel() yang lama dulu.
?? jl-webanim-jalan | isi | Animasikan dari kode | 25
Lengkapi supaya klik tombol menggeser kotak 180px dan kembali, dua kali bolak-balik.
```start
kotak.___(
  [
    { transform: "translateX(0)" },
    { transform: "translateX(180px)" }
  ],
  { duration: 700, iterations: 2, direction: "alternate" }
);
```
```solve
kotak.animate(
  [
    { transform: "translateX(0)" },
    { transform: "translateX(180px)" }
  ],
  { duration: 700, iterations: 2, direction: "alternate" }
);
```
~ .animate( :: Animasi dibuat dari kode
~ direction: "alternate" :: Bolak-balik dua iterasi
* Metodenya animate pada elemennya, keyframes berupa array objek.
?? jl-webanim-tahan | perbaiki | Keadaan akhir tidak ditahan | 25
Opacity kembali ke 0 begitu animasi selesai. Tahan keadaan akhirnya lewat opsi fill.
```start
const animasi = kotak.animate(
  [{ opacity: 0 }, { opacity: 1 }],
  { duration: 500 }
);
```
```solve
const animasi = kotak.animate(
  [{ opacity: 0 }, { opacity: 1 }],
  { duration: 500, fill: "forwards" }
);
```
~ fill: "forwards" :: Menahan keadaan akhir
* fill: "forwards" membuat nilai terakhir animasi tetap berlaku setelahnya.
## jl-viewtransition | View Transition API dari JavaScript | document.startViewTransition membungkus perubahan halaman dalam animasi di satu dokumen. | 10 | startViewTrans,viewTransApi
Di bab CSS kamu sudah memakai view transitions antarhalaman dengan `@view-transition`. Versi JavaScript-nya bekerja **di dalam satu halaman**: bungkus perubahan DOM dengan `document.startViewTransition(kallback)`, dan browser menganimasikannya — foto pindah grid, halaman berganti, daftar berubah posisi — tanpa kamu menulis animasi satu per satu.
```js
document.querySelector("#detail").addEventListener("click", () => {
  document.startViewTransition(() => tampilkanDetail());
});
```
: startViewTransition(kallback) :: Kallback menjalankan perubahan DOM-nya. Browser mengambil tangkapan sebelum dan sesudah, lalu menganimasikan perbedaannya.
: Mengembalikan ViewTransition :: Punya promise ready, updateCallbackDone, dan finished untuk menunggu momen tertentu.
: view-transition-name di CSS :: Elemen yang bernama sama sebelum dan sesudah berubah posisi/ukuran dengan mulus — sama seperti versi CSS antarhalaman.
### Rute yang berubah
```js
async function pindahKe(id) {
  const transisi = document.startViewTransition(() => {
    tampilkanHalaman(id);
  });
  await transisi.finished;
  location.hash = id;
}
```
URL dan layar berubah dalam satu gerakan yang sama, jadi tombol Back tetap masuk akal bila dipadukan dengan History API dari materi sebelumnya.
> Dokument startViewTransition belum ada di semua browser. Periksa dukungannya dan jalankan kallbacknya langsung bila tidak ada: `if (document.startViewTransition) { ... } else { tampilkanDetail(); }`. Perubahan halamannya tidak boleh bergantung pada animasinya.
! Perubahan tidak terjadi sama sekali | Kallback melempar galat atau tidak pernah dipanggil karena API tidak ada. | Menganggap startViewTransition selalu tersedia. | Sediakan jalur langsung: panggil fungsi tampilnya sendiri bila API tidak didukung.
! Animasinya kasar terpotong | Elemen kunci berubah nama di tengah jalan. | view-transition-name harus stabil antara tangkapan sebelum dan sesudah. | Beri nama yang sama pada elemen yang sama di kedua keadaan.
?? jl-viewtrans-bungkus | isi | Bungkus perubahan DOM | 25
Lengkapi supaya perubahan halaman dibungkus startViewTransition.
```start
document.querySelector("#detail").addEventListener("click", () => {
  document.___(() => tampilkanDetail());
});
```
```solve
document.querySelector("#detail").addEventListener("click", () => {
  document.startViewTransition(() => tampilkanDetail());
});
```
~ document.startViewTransition( :: Membungkus perubahan
* Metodenya startViewTransition pada document, isinya kallback perubahan.
?? jl-viewtrans-cadangan | perbaiki | Cadangan tanpa API | 25
Di browser tanpa View Transition API, klik tidak melakukan apa-apa. Tambahkan jalur cadangan yang menjalankan perubahan langsung.
```start
document.querySelector("#detail").addEventListener("click", () => {
  document.startViewTransition(() => tampilkanDetail());
});
```
```solve
document.querySelector("#detail").addEventListener("click", () => {
  if (document.startViewTransition) {
    document.startViewTransition(() => tampilkanDetail());
  } else {
    tampilkanDetail();
  }
});
```
~ if (document.startViewTransition) :: Memeriksa dukungan dulu
~ tampilkanDetail() :: Jalur langsung tanpa animasi
* API-nya opsional: tanpa dukungan, panggil saja fungsi tampilnya.
## jl-socket | WebSocket dan EventSource dari browser | Pesan dua arah dengan WebSocket, dan kiriman satu arah dengan EventSource. | 11 | websocket,eventsource
HTTP adalah tanya-jawab bergantian. Untuk obrolan hidup dan notifikasi langsung ada dua alat browser: **WebSocket** untuk dua arah penuh, dan **EventSource** untuk server yang hanya mengirim.
### WebSocket: dua arah
```js
const soket = new WebSocket("wss://kedai.id/obrolan");

soket.addEventListener("open", () => {
  soket.send("Halo!");
});
soket.addEventListener("message", (event) => {
  console.log("pesan:", event.data);
});
soket.addEventListener("close", () => console.log("terputus"));
```
: new WebSocket(url) :: Membuka koneksi persisten. Mulai dengan wss: untuk https.
: send(data) :: Mengirim teks atau data biner ke server.
: event message :: Pesan masuk dari server. event.data sudah berupa teks bila server mengirim teks.
: close() :: Menutup dengan sopan. Server yang hilang memicu event error lalu close.
### EventSource: satu arah dari server
Server-Sent Events (SSE): koneksi HTTP biasa yang dibiarkan terbuka, server menulis pesan satu per satu.
```js
const sumber = new EventSource("/acara");

sumber.addEventListener("message", (event) => {
  console.log("acara:", event.data);
});
sumber.addEventListener("error", () => console.log("terputus, mencoba lagi"));
```
: new EventSource(url) :: Tersambung ulang otomatis oleh browser bila putus — itu bawaan SSE.
: addEventListener("message") :: Tiap baris `data:` dari server menjadi satu pesan.
: Pilih EventSource bila :: Server hanya mengirim (harga saham, log, status). Lebih sederhana dari WebSocket dan otomatis reconnect.
> Di materi Node.js dan Backend kamu menulis sisi server keduanya. Dari sisi browser di sini polanya sama: objek koneksi, beberapa pendengar, satu metode kirim untuk WebSocket.
! Pesan masuk tidak pernah tampil | Pendengar dipasang setelah pesan pertama datang, atau salah nama event. | WebSocket tidak menahan pesan untuk yang belum mendengar. | Pasang semua pendengar segera setelah objek dibuat, sebelum open.
! Koneksi wss ditolak | Alamat ws:// dipakai di halaman https, atau soket ditutup lalu send dipanggil. | Browser campuran konten memblokir ws di halaman aman. | Pakai wss: untuk halaman https, dan kirim hanya setelah event open.
?? jl-socket-obrolan | isi | Buka dan kirim soket | 25
Lengkapi supaya soket WebSocket dibuka dan mengirim sapaan begitu koneksi open.
```start
const soket = new ___("wss://kedai.id/obrolan");
soket.addEventListener("open", () => {
  soket.___("Halo!");
});
```
```solve
const soket = new WebSocket("wss://kedai.id/obrolan");
soket.addEventListener("open", () => {
  soket.send("Halo!");
});
```
~ new WebSocket( :: Membuka koneksi dua arah
~ soket.send( :: Mengirim pesan
* Kelasnya WebSocket, dan kirim hanya aman setelah open.
?? jl-socket-acara | perbaiki | Acara dari server | 25
Aliran harga hanya perlu satu arah dari server. Ganti WebSocket-nya menjadi EventSource, dan dengarkan event message-nya.
```start
const sumber = new WebSocket("/harga");
sumber.addEventListener("open", () => console.log("terbuka"));
```
```solve
const sumber = new EventSource("/harga");
sumber.addEventListener("message", (event) => {
  console.log("harga:", event.data);
});
```
~ new EventSource( :: Satu arah dari server
~ addEventListener("message" :: Menerima kiriman server
* Satu arah dari server memakai EventSource, event-nya "message".
## jl-serviceworker | Service Worker dan halaman offline | SW mencegat permintaan jaringan, menyimpan cache, dan membuat situs tetap bisa dibuka tanpa internet. | 12 | serviceWorker
**Service worker** adalah skrip yang berjalan di belakang halaman: ia mencegat semua permintaan fetch halamanmu sebelum sampai ke jaringan. Dari situ lahir tiga hal: cache untuk offline, kontrol penuh atas respons, dan notifikasi push (materi berikutnya yang lebih jauh).
### Mendaftarkan
```js
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js");
}
```
: register(url) :: Mendaftarkan berkas sw.js. Harus seasal dan disajikan sebagai JavaScript.
: Hanya https/localhost :: Konteks aman wajib, sama seperti clipboard dan geolocation.
Berkas sw.js itu sendiri hidup di dunia tanpa DOM: tidak ada document, hanya event fetch:
```js
const CACHE = "kedai-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll([
      "/",
      "/gaya.css",
      "/app.js"
    ]))
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then(
      (cadangan) => cadangan || fetch(event.request)
    )
  );
});
```
: event install + waitUntil :: Saat pertama dipasang, simpan berkas inti ke cache. waitUntil menahan langkah ini sampai selesai.
: caches.match(request) :: Cari dulu di cache. Ada: pakai itu (jadi halaman terbuka tanpa jaringan).
: fetch(request) :: Tidak ada di cache: lanjut ke jaringan sungguhan.
### Memperbarui cache
Nama cache berversi ("kedai-v1"). Saat versi naik, cache lama dibersihkan di event activate:
```js
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((kunci) =>
      Promise.all(kunci.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
});
```
- Versi baru tidak otomatis mengambil alih: tab lama masih memakai SW lama sampai semua tertutup atau kamu memanggil skipWaiting() di install.
- Strategi cache-first di atas cepat untuk aset statis, tetapi data API sebaiknya network-first: ambil dari jaringan bila bisa, cache hanya cadangan.
> Di materi Frontend kamu memakai service worker lewat plugin dan kerangka kerja. Di sini mekanismenya telanjang: register, install, fetch, activate.
! Halaman tetap online-only | SW tidak mengontrol halaman pertama yang memuatnya. | Register terjadi setelah load; halaman itu sendiri baru dikontrol pada kunjungan berikut. | Muat ulang sekali untuk menguji, dan catat perilaku kunjungan pertama ini.
! Pengguna melihat versi lama selamanya | Cache versi lama tidak pernah dihapus dan SW baru menunggu. | Nama CACHE tidak berubah antar rilis. | Naikkan versi nama cache setiap rilis, dan hapus cache lain di activate.
?? jl-serviceworker-daftar | isi | Daftarkan sw.js | 25
Lengkapi pendaftaran service worker dengan pemeriksaan dukungan.
```start
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.___("/sw.js");
}
```
```solve
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js");
}
```
~ serviceWorker.register( :: Mendaftarkan berkas SW
~ "serviceWorker" in navigator :: Memeriksa dukungan dulu
* Daftarkan dengan register, hanya bila navigator.serviceWorker ada.
?? jl-serviceworker-cache | perbaiki | Cache dulu, jaringan cadangan | 25
Strategi fetch ini selalu ke jaringan, jadi offline tidak jalan. Balik urutannya: cache dulu, jaringan sebagai cadangan.
```start
self.addEventListener("fetch", (event) => {
  event.respondWith(fetch(event.request));
});
```
```solve
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then(
      (cadangan) => cadangan || fetch(event.request)
    )
  );
});
```
~ caches.match( :: Cari di cache lebih dulu
~ respondWith( :: Mengambil alih respons
* caches.match dulu; fetch hanya bila tidak ada di cache.
