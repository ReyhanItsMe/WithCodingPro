# Browser tingkat lanjut
## jl-clipboard | Clipboard API | Menyalin dan menempel lewat navigator.clipboard, pengganti execCommand yang usang. | 9 | clipboard
Tombol "Salin" dulu memakai `document.execCommand("copy")` yang sekarang usang. Penggantinya adalah **Clipboard API**: sinkron tidak, tetapi jujur — ia mengembalikan Promise dan bisa gagal dengan alasan yang jelas. Clipboard API hanya tersedia di konteks aman (https atau localhost) dan menulis biasanya harus dari gestur pengguna.
```live
<input id="teks" value="Kode promo: BELAJAR10">
<button id="salin">Salin kode</button>
<p id="status"></p>
---
const status = document.querySelector("#status");
document.querySelector("#salin").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(document.querySelector("#teks").value);
    status.textContent = "Tersalin!";
  } catch {
    status.textContent = "Gagal menyalin di contoh ini. Clipboard API butuh konteks aman dan izin.";
  }
});
```
: writeText(teks) :: Menyalin teks ke papan klip. Mengembalikan Promise.
: readText() :: Membaca teks dari papan klip. Browser biasanya meminta izin dulu.
: ClipboardItem :: Menyalin lebih dari teks, misalnya gambar PNG dan teks sekaligus.
### Menempel
```js
document.querySelector("#tempel").addEventListener("click", async () => {
  const teks = await navigator.clipboard.readText();
  document.querySelector("#hasil").textContent = teks;
});
```
Tulisannya asinkron: tempelkan `await` atau `.then`, jangan membaca hasilnya seolah-olah langsung ada.
> Jangan tinggalkan jalur gagal tanpa pesan. Di lingkungan tanpa clipboard (http biasa, iframe terisolasi), `navigator.clipboard` bisa tidak ada sama sekali — tangani dengan try/catch dan tampilkan cadangan seperti memilih teksnya.
! Menyalin ditolak | Clipboard hanya boleh ditulis dari gestur pengguna di konteks aman. | Memanggil writeText saat halaman dimuat. | Panggil dari handler klik, dan tangani Promise yang gagal.
! Membaca selalu kosong | Izin membaca clipboard belum diberikan untuk situs ini. | Browser meminta izin per situs sebelum readText berhasil. | Panggil dari klik pengguna dan tampilkan pesan bila ditolak.
?? jl-clipboard-salin | isi | Salin lewat API | 25
Lengkapi supaya fungsi `salin` menyalin teks ke papan klip lewat Clipboard API.
```start
async function salin(teks) {
  await navigator.clipboard.___(teks);
}
```
```solve
async function salin(teks) {
  await navigator.clipboard.writeText(teks);
}
```
~ navigator.clipboard.writeText( :: Memakai writeText
* Nama metodenya writeText, pasangannya readText.
?? jl-clipboard-usang | perbaiki | Buang execCommand | 25
Cara lama dengan textarea sementara dan `execCommand` sudah usang. Ganti isinya menjadi satu panggilan Clipboard API.
```start
function salin(teks) {
  const kotak = document.createElement("textarea");
  kotak.value = teks;
  document.body.append(kotak);
  kotak.select();
  document.execCommand("copy");
  kotak.remove();
}
```
```solve
async function salin(teks) {
  await navigator.clipboard.writeText(teks);
}
```
~ navigator.clipboard.writeText( :: Clipboard API modern
!~ execCommand :: Perintah usang dibuang
* Satu panggilan writeText menggantikan seluruh blok textarea.
## jl-canvas | Canvas 2D | Menggambar bentuk, teks, gambar, dan animasi di elemen canvas. | 12 | canvas,canvasCtx
Elemen `<canvas>` adalah kanvas kosong. Konteks `"2d"` adalah kuasnya: kamu menggambar bentuk, garis, teks, dan gambar dengan koordinat piksel. Titik (0, 0) adalah pojok kiri atas, dan sumbu y makin besar makin ke bawah.
```live
<canvas id="lukis" width="300" height="150"></canvas>
---
const kanvas = document.querySelector("#lukis");
const ctx = kanvas.getContext("2d");
if (ctx) {
  ctx.fillStyle = "teal";
  ctx.fillRect(10, 10, 90, 60);
  ctx.beginPath();
  ctx.arc(200, 75, 45, 0, Math.PI * 2);
  ctx.fillStyle = "tomato";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(20, 130);
  ctx.lineTo(150, 105);
  ctx.lineTo(280, 130);
  ctx.strokeStyle = "#223";
  ctx.lineWidth = 4;
  ctx.stroke();
}
```
Baris `if (ctx)` menjaga contoh tetap aman di lingkungan yang konteks 2D-nya tidak tersedia.
: getContext("2d") :: Meminta kuas 2D dari kanvas. Satu kanvas, satu konteks.
: fillRect(x, y, w, h) :: Kotak terisi mulai dari (x, y) selebar w dan setinggi h.
: beginPath(), moveTo(), lineTo() :: Mulai jalur baru dan sambung titik-titiknya. Tanpa beginPath, jalur lama ikut tersambung.
: arc(x, y, r, awal, akhir) :: Lingkaran atau busur. Sudut dalam radian; Math.PI * 2 untuk penuh.
: fill() dan stroke() :: Mewarnai jalur yang ada: isi dalamnya, atau garis tepinya.
: fillStyle, strokeStyle, lineWidth :: Gaya kuas. Atur sebelum menggambar, berlaku untuk bentuk berikutnya.
### Teks dan gambar
```js
ctx.font = "bold 20px sans-serif";
ctx.fillText("Halo, kanvas!", 16, 40);

const img = new Image();
img.onload = () => ctx.drawImage(img, 100, 60, 120, 80);
img.src = "kucing.png";
```
: fillText(teks, x, y) :: Menulis teks pada (x, y) dengan font yang sedang aktif.
: drawImage(img, x, y, w, h) :: Menggambar gambar. Gambarnya baru bisa digambar setelah selesai dimuat (onload), bukan seketika.
### Tajam di layar retina
Atribut width/height kanvas adalah piksel menggambar yang asli, berbeda dari ukuran tampilannya di CSS. Di layar retina hasilnya buram bila keduanya disamakan.
```js
const rasio = window.devicePixelRatio || 1;
kanvas.width = kanvas.clientWidth * rasio;
kanvas.height = kanvas.clientHeight * rasio;
ctx.scale(rasio, rasio);
```
Atur ukuran piksel aslinya sebesar rasio layar, lalu menggambarlah dalam koordinat CSS seperti biasa: `ctx.scale` memperbesar hasilnya.
### Animasi
Untuk bergerak, gambar ulang tiap frame dengan **requestAnimationFrame** (sudah kamu kenal di Menggambar dengan lancar). Hapus dulu dengan clearRect, geser posisi, lalu gambar lagi.
```js
let x = 0;
function gambar() {
  ctx.clearRect(0, 0, kanvas.width, kanvas.height);
  ctx.beginPath();
  ctx.arc(x, 60, 20, 0, Math.PI * 2);
  ctx.fill();
  x = (x + 2) % 300;
  requestAnimationFrame(gambar);
}
requestAnimationFrame(gambar);
```
> Semua yang digambar canvas adalah piksel mati: ia tidak tahu tombol mana yang bisa diklik. Untuk grafik, gim, dan visualisasi canvas menang; untuk antarmuka, DOM tetap jauh lebih praktis.
! Garis aneh menyambungkan dua bentuk | Jalur sebelumnya tidak ditutup dengan beginPath. | Menggambar jalur kedua langsung setelah yang pertama. | Panggil ctx.beginPath() sebelum setiap jalur baru.
! Gambar buram di ponsel mahal | Kanvas digambar pada resolusi CSS di layar beresolusi tinggi. | width kanvas sama dengan clientWidth tanpa devicePixelRatio. | Kalikan ukuran kanvas dengan devicePixelRatio lalu panggil ctx.scale(rasio, rasio).
?? jl-canvas-bentuk | isi | Kotak dan lingkaran | 25
Lengkapi supaya muncul kotak teal dan sebuah lingkaran.
```start
const ctx = kanvas.getContext("2d");
ctx.fillStyle = "teal";
ctx.___(10, 10, 80, 50);
ctx.___();
ctx.arc(120, 60, 30, 0, Math.PI * 2);
ctx.___();
```
```solve
const ctx = kanvas.getContext("2d");
ctx.fillStyle = "teal";
ctx.fillRect(10, 10, 80, 50);
ctx.beginPath();
ctx.arc(120, 60, 30, 0, Math.PI * 2);
ctx.fill();
```
~ ctx.fillRect( :: Kotak terisi
~ ctx.beginPath() :: Jalur baru sebelum lingkaran
~ ctx.fill() :: Lingkaran diisi
* Kotak memakai fillRect, mewarnai jalur memakai fill setelah beginPath.
?? jl-canvas-jalur | perbaiki | Jalur yang menyambung | 25
Dua segitiga tersambung garis diagonal karena jalur keduanya tidak dimulai ulang. Tambahkan pemisahnya.
```start
ctx.moveTo(10, 10);
ctx.lineTo(60, 10);
ctx.lineTo(35, 50);
ctx.stroke();
ctx.moveTo(100, 10);
ctx.lineTo(150, 10);
ctx.lineTo(125, 50);
ctx.stroke();
```
```solve
ctx.beginPath();
ctx.moveTo(10, 10);
ctx.lineTo(60, 10);
ctx.lineTo(35, 50);
ctx.stroke();
ctx.beginPath();
ctx.moveTo(100, 10);
ctx.lineTo(150, 10);
ctx.lineTo(125, 50);
ctx.stroke();
```
~ ctx.beginPath() :: Setiap jalur dimulai ulang
* beginPath() memutus jalur lama sebelum moveTo berikutnya.
## jl-indexeddb | IndexedDB | Basis data di browser untuk data besar dan terstruktur, jauh di atas localStorage. | 14 | indexedDB,storage
Di materi Menyimpan di perangkat kamu sudah tahu batas localStorage: hanya teks, sinkron, dan sekitar 5 MB. **IndexedDB** adalah basis data penuh per asal situs: menyimpan objek apa adanya, bekerja async, dan kapasitasnya jauh lebih besar. Harganya: API-nya berbasis event, bukan Promise bawaan.
### Membuka basis data
```js
function bukaDB() {
  return new Promise((resolve, reject) => {
    const minta = indexedDB.open("toko", 1);
    minta.onupgradeneeded = () => {
      const db = minta.result;
      db.createObjectStore("barang", { keyPath: "id", autoIncrement: true });
    };
    minta.onsuccess = () => resolve(minta.result);
    minta.onerror = () => reject(minta.error);
  });
}
const db = await bukaDB();
```
: indexedDB.open(nama, versi) :: Membuka atau membuat basis data. Versi wajib naik setiap struktur berubah.
: onupgradeneeded :: Terjadi hanya saat pembuatan atau naik versi. Di sinilah object store dibuat.
: createObjectStore(nama, opsi) :: "Tabel"-nya IndexedDB. keyPath: "id" berarti nilai id objek menjadi kuncinya.
: autoIncrement: true :: Id diisi otomatis bila objek tidak membawanya.
### Semua tulis lewat transaksi
```js
async function tambah(db, barang) {
  const tx = db.transaction("barang", "readwrite");
  const store = tx.objectStore("barang");
  await new Promise((resolve, reject) => {
    const minta = store.add(barang);
    minta.onsuccess = () => resolve();
    minta.onerror = () => reject(minta.error);
  });
}
```
: transaction(nama, mode) :: "readwrite" untuk menulis, "readonly" (bawaan) untuk membaca.
: add(objek) :: Menambah. Gagal bila kuncinya sudah ada.
: put(objek) :: Menambah atau menimpa berdasarkan kunci.
: get(kunci), getAll(), delete(kunci) :: Membaca satu, membaca semua, menghapus satu.
Request IndexedDB berbasis event, bukan Promise. Membungkusnya dengan `new Promise` seperti di atas adalah pola yang selalu dipakai. Pustaka kecil **idb** membungkus API ini menjadi async/await langsung bila kamu memakainya.
### Index untuk mencari
Store hanya bisa dicari lewat kuncinya. Untuk kolom lain, buat **index**:
```js
// di dalam onupgradeneeded:
const store = db.createObjectStore("barang", { keyPath: "id" });
store.createIndex("kategori", "kategori");

// di tempat lain:
const minuman = await db.transaction("barang").objectStore("barang")
  .index("kategori")
  .getAll("minuman");
```
: createIndex(nama, kunci) :: Jalur pencarian lain di atas satu kolom.
: index(nama).getAll(nilai) :: Semua objek yang kolomnya sama dengan nilai.
> IndexedDB per asal dan per browser: data toko di Chrome tidak terlihat di Firefox, dan pengguna bisa menghapusnya kapan saja. Jangan simpan sandi atau token di sini, sama seperti di localStorage.
! ObjectStoreNotFoundError | Store dibuka sebelum dibuat, atau namanya salah eja. | createObjectStore hanya sah di onupgradeneeded pada versi yang baru. | Naikkan nomor versi di open, dan buat store saat upgrade.
! Transaksi inactive | Transaksi berakhir di tengah jalan. | Menyisipkan await ke hal lain (fetch, timer) di antara dua request satu transaksi. | Selesaikan semua request transaksi berurutan, atau buat transaksi baru untuk tahap berikutnya.
?? jl-indexeddb-buka | isi | Buka dan buat store | 25
Lengkapi supaya basis data "toko" dibuka, dan store "barang" dibuat saat naik versi.
```start
function bukaDB() {
  return new Promise((resolve, reject) => {
    const minta = indexedDB.___("toko", 1);
    minta.onupgradeneeded = () => {
      minta.result.___("barang", { keyPath: "id" });
    };
    minta.onsuccess = () => resolve(minta.result);
    minta.onerror = () => reject(minta.error);
  });
}
```
```solve
function bukaDB() {
  return new Promise((resolve, reject) => {
    const minta = indexedDB.open("toko", 1);
    minta.onupgradeneeded = () => {
      minta.result.createObjectStore("barang", { keyPath: "id" });
    };
    minta.onsuccess = () => resolve(minta.result);
    minta.onerror = () => reject(minta.error);
  });
}
```
~ indexedDB.open( :: Membuka basis data
~ createObjectStore( :: Membuat store
~ onupgradeneeded :: Dibuat saat naik versi
* Membukanya indexedDB.open, membuat store-nya createObjectStore.
?? jl-indexeddb-tulis | perbaiki | Objek apa adanya | 25
Objek larinya menjadi teks "[object Object]" karena ditulis ke localStorage. Pindahkan penulisannya ke transaksi IndexedDB readwrite dengan put.
```start
async function simpan(db, barang) {
  localStorage.setItem("barang", barang);
}
```
```solve
async function simpan(db, barang) {
  const store = db.transaction("barang", "readwrite").objectStore("barang");
  await new Promise((resolve, reject) => {
    const minta = store.put(barang);
    minta.onsuccess = () => resolve();
    minta.onerror = () => reject(minta.error);
  });
}
```
~ transaction("barang", "readwrite") :: Transaksi tulis
~ store.put( :: Menulis objek apa adanya
!~ localStorage.setItem :: Tidak lagi ke localStorage
* Tulis lewat transaksi readwrite, bukan ke penyimpanan teks.
## jl-tab | Bercakap antar-tab | BroadcastChannel dan event storage menyamakan keadaan di semua tab. | 9 | broadcast,storage
Punya beberapa tab situs yang sama? Tema diganti di satu tab sebaiknya tampil di tab lain, status masuk sebaiknya sinkron. Ada dua alat: event `storage` bawaan localStorage, dan **BroadcastChannel** yang dibuat khusus untuk ini.
### BroadcastChannel
```js
const saluran = new BroadcastChannel("pengaturan");

saluran.postMessage({ tema: "gelap" });

saluran.onmessage = (event) => {
  document.body.dataset.tema = event.data.tema;
};
```
: new BroadcastChannel(nama) :: Saluran bernama. Hanya bisa antar-tab dan window seasal.
: postMessage(data) :: Mengirim data (structured clone) ke penerima lain. Tab pengirim sendiri tidak menerima pesannya.
: event.data :: Isi pesan di sisi penerima.
: close() :: Menutup saluran saat sudah tidak dipakai.
### Event storage
Di materi Menyimpan di perangkat kamu sudah membaca ini sekilas: perubahan localStorage di satu tab memicu event `storage` di tab **lain**.
```js
addEventListener("storage", (event) => {
  if (event.key === "tema") {
    document.body.dataset.tema = event.newValue;
  }
});
```
: event.key :: Kunci yang berubah, atau `null` saat clear() dipanggil.
: event.newValue :: Nilai baru dalam teks, atau `null` saat dihapus.
Keduanya tidak mengantar ke pengirim: tab yang menulis tidak akan menerima event storage-nya sendiri, dan penampil BroadcastChannel tidak menerima pesannya sendiri. Uji selalu dengan dua tab.
> BroadcastChannel belum tersedia di sebagian browser lama. Periksa `typeof BroadcastChannel === "function"` dan siapkan event storage sebagai cadangan.
! Pesan tidak sampai ke tab sendiri | BroadcastChannel dan storage memang tidak mengantar ke pengirim. | Menunggu pesanmu sendiri sebagai bukti berhasil. | Kirim perubahan langsung di tab pengirim, dan terima sisanya dari saluran.
! Data pesan menjadi undefined | Yang dikirim tidak bisa disalin (fungsi, elemen DOM). | postMessage hanya menerima data structured clone. | Kirim data murni, misalnya teks, angka, dan objek JSON.
?? jl-tab-sambung | isi | Saluran "pengaturan" | 25
Lengkapi supaya saluran bernama "pengaturan" dibuat dan pesan tema dikirim, lalu diterima lewat onmessage.
```start
const saluran = new ___("pengaturan");
saluran.___({ tema: "gelap" });
saluran.onmessage = (event) => {
  console.log(event.data.tema);
};
```
```solve
const saluran = new BroadcastChannel("pengaturan");
saluran.postMessage({ tema: "gelap" });
saluran.onmessage = (event) => {
  console.log(event.data.tema);
};
```
~ new BroadcastChannel( :: Saluran bernama
~ postMessage( :: Mengirim pesan
* Kelasnya BroadcastChannel, metodenya postMessage.
?? jl-tab-sebelah | perbaiki | Bukan untuk tab sendiri | 25
Fungsi ini menunggu event storage dari tulisannya sendiri, padahal event itu tidak pernah menyala di tab yang menulis. Ganti pendengarnya menjadi BroadcastChannel bernama "pesan".
```start
function terima(callback) {
  addEventListener("storage", (event) => {
    if (event.key === "pesan") callback(event.newValue);
  });
}
```
```solve
function terima(callback) {
  const saluran = new BroadcastChannel("pesan");
  saluran.onmessage = (event) => callback(event.data);
}
```
~ new BroadcastChannel( :: Mendengar lewat BroadcastChannel
~ onmessage :: Menerima pesan
* Event storage tidak menyala di tab penulis; BroadcastChannel memang untuk pesan antar-tab.
## jl-berkas | Membaca berkas pilihan pengguna | FileReader dan file.text() membaca isi berkas dari perangkat. | 10 | fileReader,blobText
Di materi Frontend (Formulir) dan Data biner kamu sudah memakai `URL.createObjectURL(file)` untuk menampilkan gambar pilihan tanpa mengunggah. Berikut sisi isinya: membaca teks berkas itu sendiri. File dari `<input type="file">` adalah turunan Blob, jadi ia membawa semua metode Blob.
```live
<input type="file" id="berkas" accept=".txt">
<pre id="isi"></pre>
---
document.querySelector("#berkas").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (file) document.querySelector("#isi").textContent = await file.text();
});
```
: event.target.files[0] :: FileList dari input file. [0] adalah pilihan pertama.
: file.text() :: Promise berisi seluruh isi sebagai teks. Untuk .txt, .csv, .json.
: file.arrayBuffer() :: Isi sebagai ArrayBuffer, untuk gambar dan biner.
```run
const berkas = new Blob(["Halo, ", "dunia"]);
console.log(await berkas.text());
```
Blob biasa yang dibuat sendiri juga bisa: semua metode baca bekerja sama.
### FileReader: cara lama yang tetap berguna
Sebelum Promise menjadi standar, berkas dibaca lewat event FileReader. Ia masih dipakai untuk progress dan untuk membaca sebagai data URL:
```js
const reader = new FileReader();
reader.onload = () => {
  document.querySelector("#isi").textContent = reader.result;
};
reader.readAsText(file);
```
: readAsText(file) :: Baca sebagai teks. Saudaranya: readAsDataURL (base64, untuk pratinjau img) dan readAsArrayBuffer.
: reader.result :: Hanya terisi di dalam onload. Sebelum itu nilainya null.
: reader.onprogress :: Kabar kemajuan untuk berkas besar.
> Membaca berkas di browser tidak mengirim apa pun ke server. Isi berkas baru bergerak bila kamu sendiri yang mengirimnya, misalnya lewat fetch atau FormData.
! reader.result selalu null | onload belum terjadi saat result dibaca. | Membaca result tepat setelah readAsText. | Ambil hasilnya di dalam onload, atau pakai file.text() yang ber-Promise.
! Isi berkas tampil acak | Berkas biner dibaca sebagai teks. | readAsText dipakai pada gambar atau PDF. | Pakai arrayBuffer() untuk biner, readAsDataURL untuk pratinjau.
?? jl-berkas-teks | isi | Baca sebagai teks | 25
Lengkapi supaya fungsi mengembalikan isi berkas sebagai teks secara asinkron.
```start
async function isiBerkas(file) {
  const teks = await file.___();
  return teks;
}
```
```solve
async function isiBerkas(file) {
  const teks = await file.text();
  return teks;
}
```
= (async () => await isiBerkas(new Blob(["halo"])))() ==> "halo"
~ .text() :: Membaca sebagai teks
* File adalah Blob, dan Blob punya text() yang ber-Promise.
?? jl-berkas-segera | perbaiki | Hasil dibaca terlalu cepat | 25
`reader.result` dibaca tepat setelah readAsText, padahal pembacaan selesai belakangan di onload. Pindahkan pengambilan hasilnya ke onload lewat Promise.
```page
<p>Pembaca berkas</p>
```
```start
function baca(file) {
  const reader = new FileReader();
  reader.readAsText(file);
  return reader.result;
}
```
```solve
function baca(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsText(file);
  });
}
```
= (async () => await baca(new Blob(["halo"])))() ==> "halo"
~ reader.onload :: Hasil diambil saat selesai
* result hanya terisi di dalam onload. Bungkus dengan Promise bila perlu async/await.
## jl-izin | Izin pengguna: lokasi, notifikasi, berbagi | Geolocation, Notification, dan Web Share meminta izin dengan sopan. | 12 | geolocation,notifications,webShare
Tiga API ini berbagi satu pola: butuh konteks aman, butuh izin pengguna, dan hanya boleh diminta dari gestur pengguna seperti klik. Periksa dukungannya, minta izinnya, lalu tangani berhasil dan gagalnya.
### Lokasi pengguna (Geolocation)
```js
navigator.geolocation.getCurrentPosition(
  (pos) => console.log(pos.coords.latitude, pos.coords.longitude),
  (err) => console.log("Gagal:", err.message),
  { enableHighAccuracy: true, timeout: 8000 }
);
```
: getCurrentPosition(ok, gagal, opsi) :: Meminta posisi sekali. timeout membatasi waktu tunggu, maximumAge memakai cache posisi.
: watchPosition(ok, gagal) :: Meminta posisi terus-menerus. Mengembalikan id untuk clearWatch(id).
: err.code :: 1 izin ditolak, 2 posisi tidak tersedia, 3 timeout.
### Notifikasi (Notification)
```js
async function beriTahu() {
  const izin = await Notification.requestPermission();
  if (izin === "granted") {
    new Notification("Pesananmu siap", { body: "Ambil di meja kasir." });
  }
}
```
: Notification.permission :: "default" (belum ditanya), "granted", atau "denied".
: requestPermission() :: Promise berisi izin terbaru. Panggil dari klik, bukan saat halaman dimuat.
: new Notification(judul, opsi) :: Notifikasi dari halaman yang terbuka. Untuk yang tetap muncul saat halaman tertutup, ada Push API dan service worker.
### Berbagi (Web Share)
```js
async function bagikan() {
  if (navigator.share) {
    await navigator.share({ title: "Artikel", text: "Baca ini", url: location.href });
  }
}
```
: navigator.share(data) :: Memunculkan lembar berbagi bawaan sistem operasi. Wajib dari gestur pengguna.
: navigator.canShare(data) :: Memeriksa apakah data itu bisa dibagikan, sebelum kamu menawarkan tombolnya.
> Izin yang ditolak adalah jawaban. Jangan memintanya berulang-ulang setiap halaman dimuat, dan selalu siapkan jalan tanpa fitur ini: koordinat diketik manual, pengingat di dalam halaman, tautan disalin biasa.
! Tidak bisa membaca getCurrentPosition | navigator.geolocation tidak ada (konteks tidak aman atau browser lama). | Memanggilnya tanpa memeriksa dukungan. | Periksa "geolocation" in navigator dulu, dan siapkan cadangan.
! Notifikasi tidak muncul padahal kode jalan | Izin masih "default" atau "denied". | Membuat Notification sebelum requestPermission selesai. | Minta izin dari klik, lalu buat notifikasi hanya saat hasilnya "granted".
?? jl-izin-lokasi | isi | Minta posisi sekali | 25
Lengkapi supaya posisi diminta sekali lewat getCurrentPosition, dan koordinatnya dikembalikan sebagai Promise.
```start
function cariLokasi() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.___(
      (pos) => resolve(pos.coords),
      reject
    );
  });
}
```
```solve
function cariLokasi() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(pos.coords),
      reject
    );
  });
}
```
~ getCurrentPosition( :: Meminta posisi sekali
~ pos.coords :: Mengambil koordinat
* Sekali minta memakai getCurrentPosition, terus-menerus memakai watchPosition.
?? jl-izin-notifikasi | perbaiki | Izin dulu, baru notifikasi | 25
Notifikasi dibuat sebelum izin diminta, jadi pada kunjungan pertama ia tidak pernah muncul. Balik urutannya: minta izin, buat hanya bila granted.
```start
async function beriTahu() {
  new Notification("Halo!");
  await Notification.requestPermission();
}
```
```solve
async function beriTahu() {
  const izin = await Notification.requestPermission();
  if (izin === "granted") new Notification("Halo!");
}
```
~ requestPermission() :: Minta izin terlebih dulu
~ "granted" :: Buat hanya bila diizinkan
* new Notification sebelum izin "granted" tidak akan ditampilkan siapa pun.
## jl-matchmedia | matchMedia di JavaScript | Membaca dan mendengarkan media query langsung dari kode. | 8 | matchMedia
Di CSS, media query hidup di dalam @media. Di JavaScript, `window.matchMedia` memberi objek yang sama untuk dibaca program — berguna saat keputusan harus dibuat kode, bukan hanya tampilan.
```live
<p id="status"></p>
---
const gelap = matchMedia("(prefers-color-scheme: dark)");
const status = document.querySelector("#status");
const tampil = () => {
  status.textContent = gelap.matches ? "Sistemmu: gelap" : "Sistemmu: terang";
};
gelap.addEventListener("change", tampil);
tampil();
```
: matchMedia(query) :: MediaQueryList untuk query yang sama persis dengan @media di CSS.
: .matches :: true kalau query cocok saat ini.
: addEventListener("change", fn) :: Dipanggil setiap query berubah antara cocok dan tidak.
### Untuk apa di JavaScript
- Mengganti tema mengikuti prefers-color-scheme tanpa mengandalkan CSS saja.
- Mematikan autoplay video di layar kecil atau saat prefers-reduced-data menyala.
- Menyesuaikan strategi kanvas atau galeri dengan lebar layar.
> addListener adalah cara lama memasang pendengar yang sama. addEventListener("change", ...) adalah cara modernnya, dan satu-satunya yang konsisten dengan semua API browser lain.
! Handler change tidak pernah dipanggil | Pendengar dipasang di window, atau dengan nama event lain. | Mengira matchMedia adalah event window. | Pasang di MediaQueryList-nya dengan addEventListener("change", ...).
?? jl-matchmedia-gelap | isi | Baca preferensi sistem | 25
Lengkapi supaya mode mengikuti preferensi sistem, dan berubah saat sistemnya berubah.
```page
<p>Mode</p>
```
```start
const gelap = matchMedia("(prefers-color-scheme: dark)");
function mode() {
  return gelap.___ ? "gelap" : "terang";
}
gelap.addEventListener(___, mode);
```
```solve
const gelap = matchMedia("(prefers-color-scheme: dark)");
function mode() {
  return gelap.matches ? "gelap" : "terang";
}
gelap.addEventListener("change", mode);
```
= mode() ==> "terang"
~ gelap.matches :: Membaca kecocokan query
~ addEventListener("change" :: Mendengar perubahan
* Kecocokan dibaca di .matches, perubahannya di event "change".
?? jl-matchmedia-lama | perbaiki | Cara lama addListener | 25
addListener masih bekerja di sebagian browser, tetapi ia cara lama tanpa event standar. Ganti cara memasang pendengarnya.
```start
function ikuti(pantau) {
  const mql = matchMedia("(min-width: 700px)");
  mql.addListener(pantau);
  return mql;
}
```
```solve
function ikuti(pantau) {
  const mql = matchMedia("(min-width: 700px)");
  mql.addEventListener("change", pantau);
  return mql;
}
```
~ addEventListener("change" :: Cara modern memasang pendengar
!~ addListener( :: Cara lama dibuang
* Pasang dengan addEventListener("change", pantau) pada MediaQueryList.
# Pelengkap bahasa
## jl-weakref | WeakRef dan FinalizationRegistry | Referensi lemah untuk cache yang boleh dibuang garbage collector. | 10 | weakRef,finalization,weak
Di materi Memori dan kebocoran, WeakMap dan WeakSet sudah diperkenalkan: kuncinya boleh dikumpulkan GC sehingga catatan ikut hilang. **WeakRef** melangkah satu jauh lagi: referensinya ke objek itu sendiri yang dibuat lemah.
```run
const arsip = { nama: "Buku tua" };
const ref = new WeakRef(arsip);
console.log(ref.deref().nama);
```
: new WeakRef(objek) :: Referensi lemah ke objek. Tidak menahannya dari GC.
: ref.deref() :: Objeknya bila masih hidup, atau undefined bila sudah dikumpulkan.
Selama masih ada variabel kuat yang menunjuk objeknya, deref() mengembalikan objek yang sama. Setelah semua referensi kuat lepas, GC boleh membuangnya kapan saja, dan deref() mulai mengembalikan undefined. Kapan pastinya tidak pernah bisa dijanjikan.
### FinalizationRegistry: kabar setelah dibuang
```js
const registry = new FinalizationRegistry((info) => {
  console.log("dibersihkan:", info);
});
const arsip = { nama: "Buku tua" };
registry.register(arsip, arsip.nama);
```
: register(target, heldValue) :: target adalah objek yang dipantau, heldValue data yang diterima callback nanti.
: unregister(target) :: Berhenti memantau sebelum target dibuang.
: callback(heldValue) :: Dipanggil setelah target benar-benar dibuang. heldValue tidak boleh menunjuk balik target itu sendiri, atau target tidak akan pernah bisa dibuang.
> Jangan bangun logika penting di atas keduanya. WeakRef cocok untuk cache "best effort" (pakai bila masih ada), bukan untuk mengendalikan saat objek hilang. Waktu pengumpulannya tidak deterministik.
! deref() kadang undefined padahal baru dibuat | Objek hanya dipegang oleh WeakRef itu saja. | Tidak ada referensi kuat di tempat lain. | Pegang referensi kuat selama objek dipakai; WeakRef hanya untuk cache.
! Callback FinalizationRegistry tidak pernah jalan | heldValue menunjuk target yang dipantau. | Kedua objek saling menahan. | Simpan hanya data murni (teks id, angka) sebagai heldValue.
?? jl-weakref-baca | tulis | Baca lewat referensi lemah | 35
Tulis `baca(ref)` yang mengembalikan nama objeknya, atau teks "hilang" bila referensinya sudah tidak menunjuk apa-apa.
```solve
function baca(ref) {
  const objek = ref.deref();
  return objek ? objek.nama : "hilang";
}
```
= baca(new WeakRef({ nama: "arsip" })) ==> "arsip"
~ .deref() :: Membuka referensi lemah
* deref() mengembalikan objeknya atau undefined.
* Ternary memeriksa keduanya dalam satu baris.
?? jl-weakref-cache | perbaiki | Cache yang tidak menahan | 25
Cache Map menahan semua objek selamanya. Itu pola kebocoran dari materi Memori. Ganti isi cache menjadi WeakRef, dan buka kembali dengan deref() saat diambil.
```start
const cache = new Map();
function simpan(id, objek) {
  cache.set(id, objek);
}
function ambil(id) {
  return cache.get(id) ?? null;
}
```
```solve
const cache = new Map();
function simpan(id, objek) {
  cache.set(id, new WeakRef(objek));
}
function ambil(id) {
  return cache.get(id)?.deref() ?? null;
}
```
= (() => { const o = { nama: "x" }; simpan("a", o); return ambil("a").nama; })() ==> "x"
~ new WeakRef( :: Referensi lemah di cache
~ deref() :: Dibuka saat diambil
* Simpan WeakRef-nya, bukan objeknya. Ambil dengan ?.deref().
## jl-statik | Blok static di class | Blok static { } menjalankan kode sekali saat class didefinisikan. | 7 | staticBlock,classes
Di materi Class kamu sudah memakai method dan field static. **Blok static** adalah tempat untuk inisialisasi yang butuh beberapa baris pernyataan, bukan cukup satu ekspresi.
```run
class Katalog {
  static semua = [];
  static {
    Katalog.semua.push("Buku", "Pensil", "Tas");
  }
}
console.log(Katalog.semua.join(", "));
```
: static { … } :: Berjalan sekali, tepat saat class didefinisikan. Bukan per objek.
: di dalam blok :: this adalah class itu sendiri, dan semua field static bisa diakses langsung.
Field static dan blok static berjalan **berurutan sesuai urutan penulisannya** saat class didefinisikan:
```run
class Urut {
  static nilai = 1;
  static {
    Urut.nilai += 10;
  }
  static {
    Urut.nilai *= 2;
  }
}
console.log(Urut.nilai);
```
Hasilnya 22: dimulai 1, ditambah 10 oleh blok pertama, lalu dikali 2 oleh blok berikutnya.
### Untuk apa
- Mengisi registry atau peta dari beberapa panggilan register(...) berurutan.
- Menghitung konstanta turunan dari data awal.
- Memvalidasi beberapa field static sekaligus sekali jalan.
> Blok static berjalan sebelum class bisa dipakai sama sekali, jadi kode berat di dalamnya menunda seluruh pemuatan class. Bila hanya satu nilai, field static biasa tetap lebih sederhana.
! Blok static tidak berjalan | Berharap ia berjalan per objek. | Blok static berjalan sekali saat definisi class. | Untuk kode per objek, pakai constructor.
?? jl-statik-daftar | tulis | Isi lewat blok static | 35
Tulis class `Laci` dengan field static `isi` berupa array kosong. Isi lewat blok static dengan "Buku" dan "Pulpen". Tanpa constructor.
```solve
class Laci {
  static isi = [];
  static {
    Laci.isi.push("Buku", "Pulpen");
  }
}
```
= Laci.isi ==> ["Buku", "Pulpen"]
~ static { :: Memakai blok static
* Isi array-nya dari blok static, bukan dari constructor.
* Tulis persis: static lalu { ... } di dalam class.
?? jl-statik-pindah | perbaiki | Sekali saja | 25
Daftar diisi ulang di constructor, jadi setiap objek baru menambahkannya lagi. Pindahkan pengisiannya ke blok static agar terjadi sekali saja.
```start
class Laci {
  static isi = [];
  constructor() {
    Laci.isi.push("Buku", "Pulpen");
  }
}
```
```solve
class Laci {
  static isi = [];
  static {
    Laci.isi.push("Buku", "Pulpen");
  }
}
```
= (() => { new Laci(); new Laci(); return Laci.isi.length; })() ==> 2
~ static { :: Sekali di blok static
* Pengisian daftar adalah kerja sekali jalan untuk class, bukan per objek.
## jl-jsdoc | JSDoc dan // @ts-check | Pemeriksaan tipe untuk JavaScript biasa, tanpa pindah ke TypeScript. | 10 | jsdoc,tsCheck
Selama proyekmu masih JavaScript murni, editor tetap bisa memeriksa tipe dari komentar **JSDoc**. Tidak perlu build step: VS Code membaca anotasi ini secara bawaan, dan `tsc --checkJs` memeriksa berkas yang sama tanpa mengubahnya menjadi TypeScript.
```js
/**
 * Menghitung total belanja dari daftar barang.
 * @param {Array<{ nama: string, harga: number, jumlah: number }>} items
 * @returns {number}
 */
function totalBelanja(items) {
  return items.reduce((sum, x) => sum + x.harga * x.jumlah, 0);
}
```
: @param {tipe} nama :: Tipe satu parameter. Tipe objek ditulis kurung kurawal di dalamnya, misalnya { nama: string }.
: @returns {tipe} :: Tipe nilai yang dikembalikan fungsi.
: @type {tipe} :: Tipe variabel atau properti, ditulis di komentar tepat di atas deklarasinya.
### Menghidupkan pemeriksaan
Satu baris di paling atas berkas menghidupkan pemeriksaan ala TypeScript untuk berkas itu:
```js
// @ts-check

/**
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
function jumlah(a, b) {
  return a + b;
}
```
: // @ts-check :: Baris pertama berkas: periksa berkas ini seperti TypeScript.
: // @ts-ignore :: Membungkam satu baris berikutnya yang memang disengaja. Pakai hemat-hemat.
Begitu aktif, editor langsung menandai kesalahan tipe saat kamu mengetik, misalnya `jumlah("a", 1)`. Di baris perintah, `tsc --checkJs` memeriksa berkas yang sama.
> JSDoc yang berbohong lebih buruk daripada tanpa JSDoc: editor akan mempercayainya. Perbarui anotasi setiap kali tanda tangan fungsi berubah, sama seperti merawat tipe di TypeScript.
! Editor tidak menandai apa-apa | // @ts-check bukan baris pertama, atau checkJs mati. | Anotasi JSDoc tidak pernah dibaca. | Taruh // @ts-check di baris teratas dan hidupkan checkJs untuk proyek.
?? jl-jsdoc-total | tulis | Anotasi total pesanan | 35
Tulis `totalPesanan(items)` beserta JSDoc-nya: satu `@param` untuk array berisi objek {nama, harga}, dan `@returns {number}`. Fungsi menjumlah harga semua item.
```solve
/**
 * @param {Array<{ nama: string, harga: number }>} items
 * @returns {number}
 */
function totalPesanan(items) {
  return items.reduce((sum, x) => sum + x.harga, 0);
}
```
= totalPesanan([{ nama: "Buku", harga: 12000 }, { nama: "Pulpen", harga: 3000 }]) ==> 15000
~ @param :: Ada anotasi parameter
~ @returns {number} :: Ada anotasi kembalian
* Tipe arraynya Array<{ nama: string, harga: number }>.
* @returns {number} menuliskan kembalian sebagai angka.
?? jl-jsdoc-waspada | perbaiki | Anotasi yang tertukar | 25
`// @ts-check` sudah aktif, tetapi anotasi jumlah tertukar: jumlah bertipe string padahal dipakai berhitung, dan harga belum dianotasi sama sekali. Perbaiki anotasi, bukan rumusnya.
```start
// @ts-check
/**
 * @param {string} jumlah
 * @returns {number}
 */
function kaliHarga(harga, jumlah) {
  return harga * jumlah;
}
```
```solve
// @ts-check
/**
 * @param {number} harga
 * @param {number} jumlah
 * @returns {number}
 */
function kaliHarga(harga, jumlah) {
  return harga * jumlah;
}
```
= kaliHarga(2000, 3) ==> 6000
~ @param {number} harga :: harga teranotasi number
~ @param {number} jumlah :: jumlah teranotasi number
* Kedua parameter berhitung, artinya keduanya number.
* Tambahkan baris @param untuk harga yang belum ada.
