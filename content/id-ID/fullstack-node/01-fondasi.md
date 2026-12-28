# Fondasi aplikasi utuh

## fn-apa | Peta aplikasi fullstack | Siapa mengerjakan apa: browser, server, API, database. | 10 | ex-hello,ex-routing,mdn-fetch,mdn-status
Fullstack berarti satu aplikasi yang dikerjakan dari layar sampai database. Di Node.js semua bagiannya memakai JavaScript, jadi kamu tidak perlu berganti bahasa di tengah jalan.
```text
Browser                     Server Express              Database
  |  minta /menu              |                            |
  |-------------------------->|                            |
  |  HTML + CSS + JS (statis) |                            |
  |  fetch /api/menu          |                            |
  |-------------------------->|  simpanan.semua()          |
  |                           |--------------------------->|
  |  JSON [{...}, {...}]      |<---------------------------|
  |<--------------------------|                            |
```
: browser :: Menggambar antarmuka, membaca isian, dan meminta data dengan `fetch`. Ia tidak pernah dipercaya memeriksa apa pun.
: server :: Menjalankan aturan aplikasi: siapa boleh apa, data mana yang sah, dan jawaban mana yang dikirim.
: API :: Pintu server berbentuk alamat dan metode, misalnya `GET /api/menu` menjawab JSON.
: database :: Menyimpan data lebih lama dari umur server. Server yang berhenti tidak menghapusnya.
### Satu server untuk awalnya
Untuk proyek belajar, sajikan halaman dan API dari **satu server** yang sama. Tidak ada CORS yang perlu diatur, tidak ada alamat ganda, dan menayangkannya cukup satu proses.
Pisahkan frontend dan backend menjadi dua alamat hanya kalau memang ada alasan: tim terpisah, aplikasi HP sendiri, atau API untuk publik. Itu keputusan arsitektur, bukan syarat sah menjadi fullstack.
> Aturan praktisnya: browser menampilkan, server memutuskan, database mengingat. Kalau tiga tugas itu tertukar, bug keamanan biasanya lahir di sana.

?? fn-apa-tahap | tulis | Golongkan alamat | 20
Tulis `jenis(jalur)`. Alamat yang berawalan `/api/` itu `"api"`. Alamat yang berakhiran `.css`, `.js`, atau `.png` itu `"statis"`. Selainnya `"halaman"`.
```solve
function jenis(jalur) {
  if (jalur.startsWith("/api/")) return "api";
  if (/\.(css|js|png)$/.test(jalur)) return "statis";
  return "halaman";
}
```
= jenis("/api/menu") ==> "api" :: Alamat API dikenali
= jenis("/aset/gaya.css") ==> "statis" :: Aset statis dikenali
= jenis("/menu") ==> "halaman" :: Halaman dikenali
* Periksa awalan `/api/` lebih dulu.
?? fn-apa-aman | perbaiki | Metode yang aman | 20
Fungsi ini harus hanya mengizinkan GET dan HEAD. Metode lain bisa mengubah data, jadi tidak boleh lolos sebagai pembacaan.
```start
function bolehBaca(metode) {
  return metode === "GET" || metode === "POST";
}
```
```solve
function bolehBaca(metode) {
  return metode === "GET" || metode === "HEAD";
}
```
= bolehBaca("GET") ==> true
= bolehBaca("HEAD") ==> true
= bolehBaca("POST") ==> false :: POST bisa mengubah data
* HEAD itu GET tanpa badan jawaban.

## fn-rancang | Merancang sebelum menulis kode | Cerita pengguna menjadi halaman, endpoint, tabel, dan status. | 12 | ex-routing,mdn-status,mdn-metode
Aplikasi yang rapi lahir dari daftar pendek, bukan dari editor yang langsung dibuka. Tulis empat daftar ini sebelum menyentuh kode, masing-masing satu halaman catatan.
1. Cerita pengguna: "Sebagai pengunjung, saya melihat menu dan memesan kopi."
2. Halaman: `/` daftar menu, `/pesanan` formulir, `/masuk` login.
3. Endpoint: `GET /api/menu`, `POST /api/pesanan`, dan seterusnya.
4. Tabel: kolom, jenisnya, dan aturan seperti `harga > 0` atau nama yang unik.
```text
GET     /api/menu            200  daftar menu
POST    /api/pesanan         201  pesanan baru, header Location
GET     /api/pesanan/:id     200  satu pesanan, atau 404
DELETE  /api/pesanan/:id     204  terhapus tanpa badan jawaban
```
: cerita pengguna :: Satu kalimat tentang siapa melakukan apa. Kalau tidak terbayang penggunanya, fitur itu mungkin tidak perlu dibuat.
: endpoint :: Pasangan metode dan alamat. Metode yang sama di alamat berbeda adalah pekerjaan berbeda.
: skema :: Bentuk tabel dan aturannya, ditulis sebelum ada data pertamanya.
: status jawaban :: Bagian dari kontrak. Klien menulis kode berdasarkan status, bukan menebak-nebak dari isi.
> Tulis juga yang sengaja tidak dibuat. "Pengunjung belum bisa menghapus pesanan orang lain" adalah keputusan, bukan kelupaan.

?? fn-rancang-status | tulis | Memilih status | 25
Tulis `statusUntuk(kasus)` dengan pemetaan: `baca` 200, `terbuat` 201, `validasi` 422, `masuk` 401, `izin` 403, `tidak-ada` 404, `bentrok` 409, selainnya 500.
```solve
function statusUntuk(kasus) {
  const peta = {
    baca: 200, terbuat: 201, validasi: 422, masuk: 401,
    izin: 403, "tidak-ada": 404, bentrok: 409,
  };
  return peta[kasus] ?? 500;
}
```
= statusUntuk("terbuat") ==> 201
= statusUntuk("validasi") ==> 422
= statusUntuk("izin") ==> 403
= statusUntuk("aneh") ==> 500 :: Tak dikenal jatuh ke galat server
* Validasi yang ditolak itu 422, bukan 400.
?? fn-rancang-rute | isi | Melengkapi endpoint | 20
Lengkapi endpoint tambah menu supaya cocok dengan rancangan: POST ke `/api/menu`.
```start
const rute = {
  baca: "GET /api/menu",
  tambah: "___",
};
```
```solve
const rute = {
  baca: "GET /api/menu",
  tambah: "POST /api/menu",
};
```
~ "POST /api/menu" :: Tambahnya POST ke menu
* Membuat data baru memakai POST.

## fn-folder | Struktur proyek dan konfigurasi | Memisahkan aplikasi, server, simpanan, dan rahasia. | 12 | ex-pasang,nd-env,ex-static
Proyek fullstack yang sehat bisa ditebak isinya tanpa dibuka satu per satu. Folder untuk pengunjung, folder untuk server, dan rahasia di luar keduanya.
```text
kedai/
  package.json     skrip dan dependensi
  .env             rahasia, tidak masuk Git
  server.js        menyalakan server saja
  src/app.js       merakit aplikasi Express
  src/rute.js      alamat dan penanganannya
  src/simpanan.js  semua SQL dalam satu tempat
  src/periksa.js   aturan isian yang dipakai ulang
  public/          HTML, CSS, dan JS untuk browser
```
```js
// server.js — satu-satunya berkas yang menyalakan port
import { buatApp } from "./src/app.js";
import { simpanan } from "./src/simpanan.js";

const port = portDari(process.env);
buatApp(simpanan).listen(port, () => console.log(`Siap di port ${port}`));
```
: buatApp(simpanan) :: Aplikasi menerima penyimpanannya dari luar. Saat diuji, kamu memberinya penyimpanan tiruan tanpa menyalakan database.
: process.env :: Nilai konfigurasi yang berbeda tiap tempat: port, alamat database, rahasia sesi. Kode tidak tahu nilainya, hanya namanya.
: public :: Satu-satunya folder yang dilihat browser. Berkas di luar folder ini, termasuk `.env`, tidak pernah bisa diminta pengunjung.
: simpanan.js :: Semua SQL berkumpul di sini. Rute tidak menulis SQL, penyimpanan tidak tahu HTTP.
> `.env` wajib masuk `.gitignore` sejak commit pertama. Rahasia yang pernah terpasang ke Git harus dianggap bocor, walau kemudian dihapus.

?? fn-folder-port | tulis | Port yang masuk akal | 25
Tulis `portDari(env)`. Ambil `env.PORT` sebagai angka. Kalau bulat dan antara 1 sampai 65535, pakai itu. Selainnya 3000.
```solve
function portDari(env) {
  const port = Number(env?.PORT);
  return Number.isInteger(port) && port >= 1 && port <= 65535 ? port : 3000;
}
```
= portDari({ PORT: "8080" }) ==> 8080
= portDari({ PORT: "abc" }) ==> 3000 :: Bukan angka jatuh ke bawaan
= portDari({ PORT: "0" }) ==> 3000 :: Nol bukan port yang bisa didengar
= portDari(undefined) ==> 3000 :: Tanpa env tetap aman
* `Number(undefined)` itu NaN, dan NaN bukan bilangan bulat.
?? fn-folder-publik | perbaiki | Hanya folder aset yang publik | 25
`bolehStatis` hanya boleh meloloskan alamat di bawah `/aset/`. Alamat lain, termasuk yang mencoba naik folder dengan `..`, harus ditolak.
```start
function bolehStatis(jalur) {
  return !jalur.includes(".env");
}
```
```solve
function bolehStatis(jalur) {
  return jalur.startsWith("/aset/") && !jalur.includes("..");
}
```
= bolehStatis("/aset/app.js") ==> true
= bolehStatis("/src/server.js") ==> false :: Kode server bukan untuk browser
= bolehStatis("/aset/../src/server.js") ==> false :: Naik folder ditolak
= bolehStatis("/.env") ==> false
* Izinkan daftarnya, jangan melarang satu per satu.
