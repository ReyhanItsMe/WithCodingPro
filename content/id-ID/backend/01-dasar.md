# Dasar backend
## be-apa | Apa yang dikerjakan backend | Bagian aplikasi yang tidak terlihat pengguna. | 6 | mdn-ikhtisar,mdn-server
Saat kamu memesan kopi lewat aplikasi, layarnya disebut **frontend**. Yang memeriksa stok, menghitung harga, dan menyimpan pesanan adalah **backend**. Ia berjalan di komputer lain yang selalu menyala, yaitu **server**.
### Tugas backend
- Menerima permintaan dan membalasnya.
- Memeriksa siapa yang meminta dan apa yang boleh dia lakukan.
- Menjalankan aturan, misalnya stok tidak boleh minus.
- Menyimpan dan mengambil data.
- Mengerjakan hal di belakang layar, misalnya mengirim email.
### Mengapa tidak dikerjakan di frontend saja?
```banding js
// Di browser: harga bisa diubah siapa pun
kirimPesanan({ menu: "Kopi", harga: 100 });
---
// Browser hanya menyebut barangnya, server yang tahu harganya
kirimPesanan({ menuId: 7, jumlah: 1 });
---
Semua yang ada di browser bisa dilihat dan diubah pengguna. Keputusan penting harus dibuat di server.
```
### Bagian-bagiannya
: Klien :: Yang meminta: browser, aplikasi HP, atau server lain.
: API :: Daftar permintaan yang diterima server beserta bentuk jawabannya.
: Database :: Tempat data disimpan supaya tidak hilang saat server dimatikan.
: Cache :: Salinan sementara di memori supaya jawaban lebih cepat.
: Antrean :: Daftar pekerjaan yang dikerjakan nanti.
Aplikasi kecil cukup memakai server dan database. Sisanya ditambahkan saat memang dibutuhkan.
### Bahasa apa yang dipakai?
Backend bisa ditulis dengan JavaScript, PHP, Java, Go, Python, Rust, dan banyak lagi. Yang kamu pelajari di sini berlaku untuk semuanya. Contohnya memakai JavaScript karena bisa langsung dijalankan di aplikasi ini.
> Kategori ini membahas cara berpikir backend. Cara memakai Node.js dan Express lebih dalam ada di kategori masing-masing.
?? be-apa-harga | perbaiki | Harga dari pembeli | 25
Server ini memakai harga yang dikirim klien. Perbaiki supaya memakai harga dari `MENU`.
```start
const MENU = { 7: { nama: "Kopi", harga: 18000 } };

function total(pesanan) {
  return pesanan.harga * pesanan.jumlah;
}
```
```solve
const MENU = { 7: { nama: "Kopi", harga: 18000 } };

function total(pesanan) {
  return MENU[pesanan.menuId].harga * pesanan.jumlah;
}
```
= total({ menuId: 7, jumlah: 2, harga: 100 }) ==> 36000 :: Harga kiriman klien diabaikan
= total({ menuId: 7, jumlah: 1 }) ==> 18000
* Cari menunya dengan `MENU[pesanan.menuId]`.
## be-jalan | Perjalanan satu permintaan | Dari alamat yang diketik sampai jawaban tiba. | 7 | mdn-ikhtisar,mdn-pesan
Kamu membuka `https://kedai.id/menu?urut=harga`. Sebelum kodemu berjalan, ada beberapa langkah.
1. **DNS** mengubah `kedai.id` menjadi alamat IP, misalnya `203.0.113.7`.
2. Browser membuka sambungan ke IP itu di port 443.
3. **TLS** mengamankan sambungan, sehingga isinya tidak bisa dibaca orang di tengah jalan.
4. Browser mengirim permintaan HTTP.
5. Server memprosesnya, lalu membalas.
### Membedah alamat
```node
const u = new URL("https://kedai.id/menu?urut=harga&hal=2");
console.log(u.protocol, u.hostname, u.port || "(bawaan)");
console.log(u.pathname);
console.log(Object.fromEntries(u.searchParams));
```
: protocol :: Cara bicaranya. `https` berarti HTTP di dalam sambungan aman.
: hostname :: Nama server yang dicari lewat DNS.
: port :: Pintu di server. Bawaannya 443 untuk `https` dan 80 untuk `http`.
: pathname :: Bagian yang dicocokkan dengan rute.
: searchParams :: Keterangan tambahan, misalnya urutan dan halaman.
### Isi permintaan dan jawaban
```text
GET /menu?urut=harga HTTP/1.1
Host: kedai.id
Accept: application/json

HTTP/1.1 200 OK
Content-Type: application/json

[{ "id": 7, "nama": "Kopi" }]
```
Baris pertama berisi inti pesannya, lalu header, satu baris kosong, dan isi. HTTP/2 dan HTTP/3 mengirimnya dalam bentuk biner, tetapi maknanya sama.
### Biasanya ada perantara
Di depan servermu sering ada **reverse proxy** seperti Nginx, atau layanan seperti Cloudflare. Perantara itu mengurus TLS, membagi beban, dan menyimpan salinan jawaban. Akibatnya, alamat IP yang dilihat servermu bisa jadi milik perantara, bukan pengunjung.
> Bagian setelah `#` di alamat tidak pernah dikirim ke server.
! ENOTFOUND kedai.id | Nama itu tidak ditemukan di DNS. | Salah ketik, belum didaftarkan, atau perubahan DNS belum menyebar. | Periksa ejaannya, lalu coba `nslookup kedai.id`.
! ECONNREFUSED | Servernya ada, tetapi pintunya tidak dijaga program apa pun. | Program server belum menyala atau memakai port lain. | Nyalakan server dan cocokkan portnya.
?? be-jalan-bedah | tulis | Membedah alamat | 30
Tulis `bedah(alamat)` yang mengembalikan `{ host, path, hal }`. `hal` berupa **angka** dari parameter `hal`, dan bernilai `1` kalau tidak ada.
```solve
function bedah(alamat) {
  const u = new URL(alamat);
  return { host: u.hostname, path: u.pathname, hal: Number(u.searchParams.get("hal") ?? 1) };
}
```
= bedah("https://kedai.id/menu?hal=3") ==> {"host":"kedai.id","path":"/menu","hal":3}
= bedah("https://kedai.id/menu") ==> {"host":"kedai.id","path":"/menu","hal":1} :: Tanpa parameter berarti halaman 1
* `searchParams.get` mengembalikan teks, atau `null` kalau tidak ada.
## be-request | Menjawab request | Method, path, dan kode status. | 9 | mdn-metode,mdn-status
Request membawa **method** dan **path**, misalnya `GET /catatan`. Server mencocokkannya, lalu membalas dengan kode status dan isi.
```node
function tangani(req) {
  if (req.method === "GET" && req.path === "/catatan") {
    return { status: 200, body: [] };
  }
  return { status: 404, body: "Tidak ditemukan" };
}
console.log(tangani({ method: "GET", path: "/catatan" }));
console.log(tangani({ method: "GET", path: "/xyz" }));
```
### Method
: GET :: Mengambil data. Tidak boleh mengubah apa pun.
: POST :: Membuat data baru, atau menjalankan sesuatu.
: PUT :: Mengganti data secara utuh.
: PATCH :: Mengubah sebagian data.
: DELETE :: Menghapus data.
### Aman dan idempoten
Method yang **aman** tidak mengubah data, misalnya `GET`. Method yang **idempoten** boleh diulang tanpa akibat tambahan: menghapus catatan nomor 3 dua kali hasilnya sama. `GET`, `PUT`, dan `DELETE` idempoten, sedangkan `POST` tidak.
Ini penting karena browser dan perantara boleh mengulang permintaan yang idempoten saat sambungan putus.
```banding text
GET /catatan/3/hapus
---
DELETE /catatan/3
---
Mesin pencari dan browser membuka tautan GET dengan sendirinya. Catatanmu bisa terhapus tanpa ada yang menekan tombol.
```
### Kode yang sering dipakai
: 200 :: Berhasil.
: 201 :: Data baru dibuat.
: 400 :: Input salah.
: 404 :: Tidak ditemukan.
: 500 :: Server bermasalah.
Angka pertama menunjukkan golongannya: `2` berhasil, `3` pindah, `4` kesalahan klien, `5` kesalahan server.
> Beberapa contoh di sini memakai fungsi biasa, supaya kamu bisa memusatkan perhatian pada aturannya. Server sungguhan memakai alur yang sama.
! 404 Not Found | Server hidup, tetapi path itu tidak ada. | Path salah eja atau method tidak cocok. | Bandingkan method dan path request dengan rute yang terdaftar.
! 500 Internal Server Error | Kode server gagal saat memproses request. | Ada error yang tidak ditangani. | Baca log server. Penyebabnya tidak dikirim ke klien.
?? be-fix-status | perbaiki | Gagal tetapi mengaku berhasil | 25
Rute yang tidak dikenal harus dibalas dengan status tidak ditemukan.
```start
function tangani(req) {
  if (req.path === "/catatan") {
    return { status: 200 };
  }
  return { status: 200 };
}
```
```solve
function tangani(req) {
  if (req.path === "/catatan") {
    return { status: 200 };
  }
  return { status: 404 };
}
```
= tangani({ path: "/catatan" }).status ==> 200 :: /catatan dibalas 200
= tangani({ path: "/xyz" }).status ==> 404 :: /xyz dibalas 404
* Kode untuk “tidak ditemukan” diawali angka 4.
?? be-scratch-buat | tulis | Buat catatan baru | 45
Tulis `buat(judul)`. Jika judul kosong, kembalikan `{ status: 400 }`. Selain itu kembalikan `{ status: 201, judul: judul }`.
```solve
function buat(judul) {
  if (judul === "") {
    return { status: 400 };
  }
  return { status: 201, judul: judul };
}
```
= buat("") ==> {"status":400} :: Judul kosong dibalas 400
= buat("Belajar") ==> {"status":201,"judul":"Belajar"} :: Judul terisi dibalas 201 beserta judulnya
* Tangani kasus gagal lebih dulu dengan if.
* Setelah `return` di dalam if, sisanya adalah kasus berhasil.
## be-json | Bertukar data dengan JSON | Mengubah teks menjadi data dan sebaliknya. | 8 | rfc-json,mdn-json
Server dan aplikasi bertukar data sebagai teks. JSON adalah format teks yang paling umum dipakai.
```json
{
  "nama": "Sabrina",
  "level": 2,
  "aktif": true,
  "alamat": null,
  "minat": ["kopi", "musik"]
}
```
`JSON.parse` mengubah teks menjadi objek. `JSON.stringify` melakukan kebalikannya.
```banding json
{ 'nama': 'Sabrina', }
---
{ "nama": "Sabrina" }
---
JSON hanya menerima kutip dua dan tidak mengizinkan koma di akhir.
```
### Yang tidak dikenal JSON
```node
const data = {
  dibuat: new Date("2026-12-23T07:00:00Z"),
  catatan: undefined,
  nilai: NaN,
};
const teks = JSON.stringify(data);
console.log(teks);
console.log(typeof JSON.parse(teks).dibuat);
```
: Tanggal :: Berubah menjadi teks, dan tetap teks setelah dibaca lagi. Ubah sendiri dengan `new Date(...)`.
: undefined :: Hilang dari hasilnya.
: NaN :: Berubah menjadi `null`.
### Angka yang terlalu besar
```node
console.log(JSON.parse('{"id": 9007199254740993}').id);
console.log(JSON.parse('{"id": "9007199254740993"}').id);
```
JavaScript hanya menyimpan bilangan bulat dengan tepat sampai 9007199254740991. Id yang lebih besar dari itu dikirim sebagai teks.
### Teks yang rusak
`JSON.parse` melempar galat kalau teksnya tidak sah. Di server, tangkap galat itu lalu balas `400`, karena yang salah adalah kiriman klien.
```node
function baca(teks) {
  try {
    return { status: 200, data: JSON.parse(teks) };
  } catch {
    return { status: 400, pesan: "Isi harus JSON yang sah" };
  }
}
console.log(baca('{"a": 1}'));
console.log(baca("{a: 1}"));
```
! SyntaxError: Expected property name or '}' in JSON | Teks itu bukan JSON yang sah. | Memakai kutip satu, atau nama tanpa kutip. | Pakai kutip dua untuk nama dan teks.
! SyntaxError: Unexpected token '<', "<!DOCTYPE "... is not valid JSON | Yang datang halaman HTML, bukan JSON. | Alamat salah, sehingga server membalas halaman galat. | Periksa status dan alamatnya sebelum membaca isi.
?? be-fix-json | perbaiki | JSON yang ditolak | 20
Perbaiki teks JSON agar bisa dibaca.
```start
const teks = '{"nama": "Sabrina", "level": 2,}';
const user = JSON.parse(teks);
console.log(user.nama);
```
```solve
const teks = '{"nama": "Sabrina", "level": 2}';
const user = JSON.parse(teks);
console.log(user.nama);
```
$ Sabrina
~ JSON.parse :: Data tetap dibaca lewat JSON.parse
* Perhatikan karakter tepat sebelum kurung tutup.
?? be-fill-stringify | isi | Siapkan data untuk dikirim | 15
Isi method yang mengubah objek menjadi teks JSON.
```start
const data = { id: 7 };
const kirim = JSON.___(data);
console.log(kirim);
```
```solve
const data = { id: 7 };
const kirim = JSON.stringify(data);
console.log(kirim);
```
$ {"id":7}
* Teks dalam pemrograman disebut string.
## be-header | Header | Keterangan yang menyertai setiap pesan. | 7 | mdn-header,mdn-pesan
Header adalah pasangan nama dan nilai. Nama header tidak membedakan huruf besar dan kecil.
### Dari klien
: Content-Type :: Bentuk isi yang dikirim, misalnya `application/json`.
: Accept :: Bentuk jawaban yang diinginkan.
: Authorization :: Bukti siapa pengirimnya.
: Cookie :: Cookie yang disimpan browser untuk situs ini.
### Dari server
: Location :: Alamat data baru, atau tujuan pindah.
: Set-Cookie :: Meminta browser menyimpan cookie.
: Cache-Control :: Berapa lama jawaban boleh disimpan.
: Retry-After :: Berapa lama klien sebaiknya menunggu sebelum mencoba lagi.
```node
const h = new Headers({ "Content-Type": "application/json; charset=utf-8" });
console.log(h.get("content-type"));

const [jenis] = h.get("content-type").split(";");
console.log(jenis.trim() === "application/json");
```
Setelah titik koma ada keterangan tambahan, jadi jangan membandingkan nilainya secara utuh.
### Isi harus cocok dengan Content-Type
Server memilih cara membaca isi dari header ini. Kalau klien mengirim JSON tanpa `Content-Type: application/json`, banyak framework mengabaikan isinya dan hasilnya kosong.
### Jangan percaya header begitu saja
```banding js
const admin = req.headers["x-admin"] === "true";
---
const admin = (await penggunaDariSesi(req))?.peran === "admin";
---
Klien bebas menulis header apa pun. Hak akses harus berasal dari data yang disimpan server.
```
Hal yang sama berlaku untuk `X-Forwarded-For`. Header itu hanya bisa dipercaya kalau ditulis oleh proxy milikmu sendiri.
! 415 Unsupported Media Type | Server tidak menerima bentuk isi itu. | `Content-Type` tidak ada atau salah. | Kirim `Content-Type: application/json` untuk JSON.
?? be-header-jenis | tulis | Apakah ini JSON? | 30
Tulis `adalahJson(headers)` untuk objek header biasa dengan nama huruf kecil. Hasilnya `true` hanya kalau jenisnya `application/json`, dengan atau tanpa keterangan setelah titik koma.
```solve
function adalahJson(headers) {
  const [jenis] = (headers["content-type"] ?? "").split(";");
  return jenis.trim().toLowerCase() === "application/json";
}
```
= adalahJson({ "content-type": "application/json" }) ==> true
= adalahJson({ "content-type": "application/json; charset=utf-8" }) ==> true :: Dengan charset tetap dikenali
= adalahJson({ "content-type": "text/plain" }) ==> false
= adalahJson({}) ==> false :: Tanpa header tidak menyebabkan galat
* Pakai `?? ""` supaya `split` tidak dipanggil pada `undefined`.
## be-curl | Mencoba API dengan curl | Mengirim permintaan tanpa membuat layar. | 6 | curl
`curl` mengirim permintaan HTTP dari terminal. Kamu bisa mencoba backend tanpa menunggu frontend selesai.
```bash
curl -i https://kedai.id/api/menu
```
`-i` ikut menampilkan status dan header.
### Mengirim data
```bash
curl -X POST https://kedai.id/api/menu \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"nama": "Teh", "harga": 10000}'
```
: -X POST :: Method yang dipakai. Boleh dihilangkan kalau ada `-d`.
: -H :: Satu header.
: -d :: Isi permintaan. Dengan `-d @data.json`, isinya diambil dari file.
: \ :: Perintahnya berlanjut di baris berikut.
Ada juga `--json '{"nama": "Teh"}'` yang sekaligus memasang header JSON.
### Mencari masalah
```bash
curl -v https://kedai.id/api/menu
curl -s -o /dev/null -w "%{http_code} %{time_total}s\n" https://kedai.id/api/menu
curl --max-time 5 https://kedai.id/api/menu
```
: -v :: Menampilkan seluruh percakapan, termasuk DNS dan TLS.
: -w :: Mencetak keterangan pilihanmu, misalnya status dan lamanya.
: --max-time 5 :: Berhenti setelah 5 detik.
### Alat bergambar
**Postman**, **Insomnia**, dan **Bruno** melakukan hal yang sama lewat jendela, dan bisa menyimpan kumpulan permintaan. Tab *Network* di DevTools browser juga bisa menyalin permintaan sebagai perintah curl.
> Di Command Prompt Windows, kutip satu tidak berlaku. Pakai kutip dua di luar dan `\"` di dalam, atau simpan isinya di file.
! curl: (7) Failed to connect | Tidak ada server di alamat itu. | Server mati atau portnya salah. | Nyalakan server, lalu cocokkan port.
! curl: (28) Operation timed out | Server terlalu lama menjawab. | Server macet, atau diblokir firewall. | Periksa log server dan aturan firewall.
?? be-curl-kirim | isi | Mengirim menu baru | 20 | bash
Lengkapi perintah untuk membuat menu baru dengan isi JSON.
```start
curl -X ___ http://localhost:3000/menu \
  ___ "Content-Type: application/___" \
  ___ '{"nama": "Teh"}'
```
```solve
curl -X POST http://localhost:3000/menu \
  -H "Content-Type: application/json" \
  -d '{"nama": "Teh"}'
```
~ -X POST :: Memakai method untuk membuat data
~ -H "Content-Type: application/json" :: Menyebutkan bentuk isinya
~ -d '{"nama": "Teh"}' :: Mengirim isinya
* `-H` untuk header, `-d` untuk data.
## be-stateless | Server yang tidak mengingat | Setiap permintaan berdiri sendiri. | 6 | mdn-ikhtisar,12faktor
HTTP tidak mengingat permintaan sebelumnya. Permintaan kedua dari orang yang sama tampak seperti dari orang baru, kecuali ia membawa tanda pengenal.
### Mengapa ingatan server berbahaya
```node
let keranjang = [];
function tambah(barang) {
  keranjang.push(barang);
  return keranjang;
}
console.log("Sabrina:", tambah("Kopi"));
console.log("Raihan:", tambah("Teh"));
```
Raihan melihat kopi milik Sabrina, karena variabel itu dipakai bersama semua pengunjung. Isinya juga hilang saat server dinyalakan ulang.
### Simpan menurut pemiliknya
```node
const keranjang = new Map();
function tambah(pengguna, barang) {
  const isi = [...(keranjang.get(pengguna) ?? []), barang];
  keranjang.set(pengguna, isi);
  return isi;
}
console.log("Sabrina:", tambah("sabrina", "Kopi"));
console.log("Raihan:", tambah("raihan", "Teh"));
```
Untuk aplikasi sungguhan, `Map` diganti dengan database atau Redis.
### Dua server, satu data
Saat pengunjung bertambah, kamu menjalankan beberapa salinan server. Permintaan pertama bisa masuk ke server A dan berikutnya ke server B. Kalau data ada di memori A, B tidak mengetahuinya.
Server yang **stateless** tidak menyimpan data penting di memorinya. Salinannya bebas ditambah, dimatikan, dan diganti.
: Boleh di memori :: Pengaturan, sambungan database, dan salinan data yang bisa diambil ulang.
: Jangan di memori :: Sesi, keranjang, file unggahan, dan pekerjaan yang belum selesai.
?? be-stateless-kunjungan | perbaiki | Hitungan yang tercampur | 30
Hitungan kunjungan ini tercampur antarpengguna. Perbaiki supaya setiap nama punya hitungan sendiri.
```start
let jumlah = 0;

function kunjungan(nama) {
  jumlah = jumlah + 1;
  return jumlah;
}
```
```solve
const jumlah = new Map();

function kunjungan(nama) {
  jumlah.set(nama, (jumlah.get(nama) ?? 0) + 1);
  return jumlah.get(nama);
}
```
= [kunjungan("sabrina"), kunjungan("sabrina"), kunjungan("raihan")] ==> [1,2,1]
* Simpan hitungannya di `Map` dengan nama sebagai kunci.
