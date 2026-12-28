# Server dan API

## fn-rute | Rute, router, dan urutan middleware | Urutan adalah arsitektur: statis, API, 404, baru penangan galat. | 14 | ex-routing,ex-pakai,ex-static,ex-galat
Middleware berjalan berurutan sampai ada yang menjawab. Urutan memasangnya menentukan hampir semua perilaku aplikasi.
```js
export function buatApp(simpanan) {
  const app = express();
  app.use(express.json({ limit: "10kb" }));
  app.use("/aset", express.static("public/aset"));
  app.use("/api", buatRouterMenu(simpanan));

  app.use("/api", (req, res) => res.status(404).json({ galat: "Alamat tidak ada" }));
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ galat: "Terjadi kesalahan di server" });
  });
  return app;
}
```
: express.json({ limit }) :: Membaca badan JSON sebelum rute. Tanpa ini `req.body` kosong untuk kiriman JSON.
: router /api :: Satu berkas rute menu dipasang di satu awalan, bukan tersebar di berkas utama.
: 404 untuk API :: Di bawah `/api` yang tidak cocok dijawab JSON 404, bukan halaman HTML.
: empat parameter :: Penangan galat dikenali dari jumlah parameternya. Tiga parameter berarti middleware biasa.
> Penangan galat harus terakhir. Penangan yang dipasang sebelum rute tidak pernah melihat galat dari rute sesudahnya.
Di Express 5, galat dari fungsi `async` diteruskan otomatis ke penangan galat. Di Express 4 pola yang sama butuh `try` dan `catch` sendiri.

?? fn-rute-cocok | tulis | Pencocok rute kecil | 25
Tulis `cocokkan(metode, jalur)`. `GET /api/menu` itu `"daftar"`, `POST /api/menu` itu `"tambah"`, `GET /api/menu/42` (id angka) itu `"detail"`. Selainnya `null`.
```solve
function cocokkan(metode, jalur) {
  if (jalur === "/api/menu" && metode === "GET") return "daftar";
  if (jalur === "/api/menu" && metode === "POST") return "tambah";
  if (metode === "GET" && /^\/api\/menu\/\d+$/.test(jalur)) return "detail";
  return null;
}
```
= cocokkan("GET", "/api/menu") ==> "daftar"
= cocokkan("POST", "/api/menu") ==> "tambah"
= cocokkan("GET", "/api/menu/42") ==> "detail"
= cocokkan("GET", "/api/menu/abc") ==> null :: Id bukan angka tidak cocok
* Periksa pola id sesudah dua alamat tetap.
?? fn-rute-galat | isi | Penangan galat terakhir | 20
Lengkapi penangan galatnya: status 500 dan JSON galat umum. Jangan teruskan dengan `next()`.
```start
app.use((err, req, res, next) => {
  res.status(___).json({ galat: "___" });
});
```
```solve
app.use((err, req, res, next) => {
  res.status(500).json({ galat: "Terjadi kesalahan di server" });
});
```
~ res.status(500).json({ galat: "Terjadi kesalahan di server" }) :: Jawaban 500-nya umum
!~ next() :: Galatnya tidak diteruskan
* Empat parameter membuat Express mengenalinya sebagai penangan galat.

## fn-validasi | Validasi di server, satu aturan | Pemeriksaan yang sama untuk browser dan server, galat per kolom. | 14 | zod-basics,zod-api,zod-errors,mdn-validation
Browser bisa dilewati dengan `curl`. Karena itu aturan yang menjaga data hidup di server, dan bentuk galatnya dibuat tetap supaya klien mudah menampilkannya.
```js
// src/periksa.js — tanpa impor Express, bisa dipakai di dua sisi
export function periksaPesanan(data) {
  const galat = {};
  const nama = typeof data?.nama === "string" ? data.nama.trim() : "";
  const menuId = data?.menuId;
  const jumlah = data?.jumlah;

  if (!nama || nama.length > 60) galat.nama = "Nama wajib diisi, paling panjang 60 huruf.";
  if (!Number.isInteger(menuId) || menuId < 1) galat.menuId = "Menu tidak dikenal.";
  if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 99) galat.jumlah = "Jumlah antara 1 dan 99.";

  return Object.keys(galat).length ? { galat } : { nilai: { nama, menuId, jumlah } };
}
```
: tipe yang ketat :: `Number.isInteger` menolak teks `"2"`. JSON bisa membawa teks, angka, dan bool sekaligus, dan ketiganya harus dibedakan.
: rapikan sekali :: Spasi tepi dibuang di sini, bukan di setiap pemakai. Nilai yang lulus selalu rapi.
: galat per kolom :: Klien menulis pesan di bawah isian yang disebut. Statusnya 422.
: Zod bila rumit :: Skema yang besar lebih nyaman dengan Zod, tetapi keluarannya tetap bentuk yang sama: nilai bersih atau galat per kolom.
> Bidang berlebih dari klien dibuang, bukan disimpan. Menyimpan apa pun yang dikirim berarti databasemu menuruti kiriman asing.

?? fn-validasi-pesan | tulis | Memeriksa pesanan | 30
Tulis `periksaPesanan(data)` dengan aturan pada materi: nama teks 1 sampai 60 sesudah dirapikan, menuId bilangan bulat dari 1, jumlah bilangan bulat 1 sampai 99. Berhasil kembalikan `{ nilai: {...} }`, gagal `{ galat: {...} }`.
```solve
function periksaPesanan(data) {
  const galat = {};
  const nama = typeof data?.nama === "string" ? data.nama.trim() : "";
  if (!nama || nama.length > 60) galat.nama = "Nama wajib diisi, paling panjang 60 huruf.";
  if (!Number.isInteger(data?.menuId) || data.menuId < 1) galat.menuId = "Menu tidak dikenal.";
  if (!Number.isInteger(data?.jumlah) || data.jumlah < 1 || data.jumlah > 99) galat.jumlah = "Jumlah antara 1 dan 99.";
  return Object.keys(galat).length ? { galat } : { nilai: { nama, menuId: data.menuId, jumlah: data.jumlah } };
}
```
= periksaPesanan({ nama: " Sabrina ", menuId: 2, jumlah: 3 }) ==> {"nilai":{"nama":"Sabrina","menuId":2,"jumlah":3}}
= periksaPesanan({ nama: "", menuId: 0, jumlah: 0 }) ==> {"galat":{"nama":"Nama wajib diisi, paling panjang 60 huruf.","menuId":"Menu tidak dikenal.","jumlah":"Jumlah antara 1 dan 99."}}
= periksaPesanan({ nama: "A", menuId: "2", jumlah: 1 }) ==> {"galat":{"menuId":"Menu tidak dikenal."}} :: Teks ditolak sebagai id
* `Number.isInteger` menolak teks dan desimal sekaligus.
?? fn-validasi-angka | perbaiki | Angka yang lolos diam-diam | 25
`jumlahSah` hanya boleh menerima angka bilangan bulat 1 sampai 99. Teks `"2"`, `true`, dan `2.5` harus ditolak.
```start
function jumlahSah(v) {
  return Number(v) > 0;
}
```
```solve
function jumlahSah(v) {
  return Number.isInteger(v) && v >= 1 && v <= 99;
}
```
= jumlahSah(2) ==> true
= jumlahSah("2") ==> false :: Teks bukan angka JSON
= jumlahSah(true) ==> false :: true bukan satu
= jumlahSah(2.5) ==> false
* Mengubah dulu dengan Number membuat semua nilai tampak bisa dipakai.

## fn-kontrak | Kontrak JSON dan status | Bentuk jawaban yang bisa diandalkan klien lain, bukan hanya browsermu. | 13 | mdn-status,api-res,ex-routing
API yang baik punya kontrak yang bisa ditebak sebelum dibaca isinya. Klien lain, termasuk aplikasi HP besok hari, hanya butuh file ini.
```js
app.post("/api/menu", async (req, res) => {
  const { galat, nilai } = periksaMenu(req.body);
  if (galat) return res.status(422).json({ galat });

  const baru = await simpanan.tambah(nilai);
  return res.status(201).location(`/api/menu/${baru.id}`).json(baru);
});

app.get("/api/menu", async (req, res) => {
  const { data, total, page, limit } = await simpanan.daftar(req.query);
  res.json({ data, meta: { total, page, limit } });
});
```
: 201 dengan Location :: Data baru lahir di alamat baru. Klien langsung tahu alamatnya tanpa menebak dari daftar lagi.
: daftar dibungkus meta :: `data` selalu larik, `meta` membawa total dan halaman. Klien tidak perlu mengira dari panjang larik.
: 204 tanpa isi :: Berhasil tanpa jawaban memakai 204 dan `.end()`. Mengirim badan kosong sebagai JSON adalah galat.
: galat tanpa rincian dalam :: Pesan galatnya untuk manusia, bukan jejak tumpukan server. Rincian lengkap hanya masuk log.
> Jaga kontrak tetap stabil. Mengubah nama field adalah perubahan besar untuk semua klien, walau terlihat sepele di server.

?? fn-kontrak-galat | tulis | Bentuk galat 422 | 20
Tulis `jawabGalat(kolom, pesan).` Hasilnya `{ status: 422, body: { galat: { [kolom]: pesan } } }`.
```solve
function jawabGalat(kolom, pesan) {
  return { status: 422, body: { galat: { [kolom]: pesan } } };
}
```
= jawabGalat("nama", "Nama wajib diisi") ==> {"status":422,"body":{"galat":{"nama":"Nama wajib diisi"}}}
* Nama kolom menjadi kunci objek galat.
?? fn-kontrak-lokasi | isi | Header Location | 20
Lengkapi supaya jawaban 201 membawa header Location ke data baru.
```start
return res.status(201).___("/api/menu/" + baru.id).json(baru);
```
```solve
return res.status(201).location("/api/menu/" + baru.id).json(baru);
```
~ .location("/api/menu/" + baru.id) :: Location menunjuk data baru
* Method header alamatnya bernama location.

## fn-cari | Pencarian, saringan, halaman | Query yang dibaca server: kata, urut, page, limit yang dijepit aman. | 15 | api-req,nd-sqlite,ex-routing
`req.query` adalah teks dari alamat. Apa pun yang dibaca darinya masih data asing: dijepit batasnya, dipilih dari daftar, dan tidak ditempel ke SQL.
```js
const URUTAN = { termurah: "harga ASC", termahal: "harga DESC", nama: "nama ASC" };

function polaLike(kata) {
  return `%${kata.replace(/[\\%_]/g, "\\$&")}%`;
}

export function daftar({ kata = "", urut = "nama", page = 1, limit = 20 }) {
  const kunci = Object.hasOwn(URUTAN, urut) ? urut : "nama";
  const aman = Math.min(100, Math.max(1, Number(limit) || 20));
  const offset = (Math.max(1, Number(page) || 1) - 1) * aman;
  return db.prepare(
    `SELECT id, nama, harga FROM menu
     WHERE nama LIKE ? ESCAPE '\\'
     ORDER BY ${URUTAN[kunci]}, id
     LIMIT ? OFFSET ?`
  ).all(polaLike(String(kata)), aman, offset);
}
```
: limit dijepit :: Minta 100000 baris dijawab 100. Tanpa jepitan, satu permintaan bisa mengunduh seluruh tabel.
: urut dari daftar :: Nama kolom dari pengguna tidak masuk SQL. Pengguna hanya memilih kunci, server yang menulis SQL-nya.
: LIKE dengan ESCAPE :: Tanda `%` dan `_` pada kata pencarian adalah wildcard. Diganti dengan garis miring supaya artinya teks biasa.
: urut stabil :: `, id` di belakang urutan membuat halaman tidak meloncat saat dua harga sama.
> Selalu kembalikan total keseluruhan di meta. Tanpa itu, klien tidak tahu masih ada halaman berikutnya atau tidak.

?? fn-cari-hal | tulis | Menjepit halaman dan limit | 25
Tulis `halamanDari(q)`. `page` bilangan bulat dari 1, selainnya 1. `limit` bilangan bulat 1 sampai 100, di atas 100 menjadi 100, selainnya 20. Hasil `{ page, limit, offset }`.
```solve
function halamanDari(q) {
  const page = Number.isInteger(q?.page) && q.page >= 1 ? q.page : 1;
  const limit = Number.isInteger(q?.limit) && q.limit >= 1 ? Math.min(100, q.limit) : 20;
  return { page, limit, offset: (page - 1) * limit };
}
```
= halamanDari({ page: 3, limit: 10 }) ==> {"page":3,"limit":10,"offset":20}
= halamanDari({ page: 0, limit: 500 }) ==> {"page":1,"limit":100,"offset":0}
= halamanDari({}) ==> {"page":1,"limit":20,"offset":0}
* Jepit limit di server, bukan berharap klien patuh.
?? fn-cari-pola | perbaiki | Pola LIKE yang aman | 25
Kata pencarian yang berisi `%` sekarang cocok dengan semua baris. Perbaiki supaya `%`, `_`, dan garis miring diperlakukan sebagai teks biasa.
```start
function polaLike(kata) {
  return `%${kata}%`;
}
```
```solve
function polaLike(kata) {
  return "%" + kata.replace(/[\\%_]/g, "\\$&") + "%";
}
```
= polaLike("kopi") ==> "%kopi%"
= polaLike("100%") ==> "%100\\%%" :: Persen bukan wildcard lagi
= polaLike("a_b\\c") ==> "%a\\_b\\\\c%" :: Garis bawah dan miring ikut diamankan
* Pasang `ESCAPE '\\'` di SQL-nya supaya garis miringnya berfungsi.
