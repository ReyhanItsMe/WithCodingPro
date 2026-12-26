# Keamanan
## be-owasp | Sepuluh celah API | Peta kesalahan yang paling sering terjadi. | 6 | owasp-api,owasp-rest
OWASP mengumpulkan celah API yang paling sering ditemukan. Daftar terakhir untuk API terbit tahun 2023.
: API1 Broken Object Level Authorization :: Bisa membuka data orang lain dengan mengganti id.
: API2 Broken Authentication :: Login atau token mudah dilewati.
: API3 Broken Object Property Level Authorization :: Kolom rahasia ikut terkirim, atau kolom terlarang bisa diisi.
: API4 Unrestricted Resource Consumption :: Tidak ada batas ukuran, jumlah, atau waktu.
: API5 Broken Function Level Authorization :: Pengguna biasa bisa memanggil rute admin.
: API6 Unrestricted Access to Sensitive Business Flows :: Bot memborong semua tiket.
: API7 Server Side Request Forgery :: Server dibujuk membuka alamat internal.
: API8 Security Misconfiguration :: Mode debug menyala, atau galat ditampilkan lengkap.
: API9 Improper Inventory Management :: API lama yang terlupakan masih menyala.
: API10 Unsafe Consumption of APIs :: Terlalu percaya pada data dari API orang lain.
Tiga dari lima teratas adalah soal **hak akses**, bukan peretasan yang rumit.
### Pertanyaan untuk setiap rute
1. Siapa yang boleh memanggilnya?
2. Apakah data ini memang miliknya?
3. Apa yang terjadi kalau isinya sangat besar atau aneh?
4. Kolom mana yang keluar?
5. Berapa kali boleh dipanggil?
### Pertahanan berlapis
Anggap satu lapis akan gagal. Query sudah aman dari injeksi, tetapi akun databasenya tetap tidak boleh menghapus tabel. Sandi sudah di-hash, tetapi tabelnya tetap tidak boleh dibaca semua orang.
> Uji hanya sistem milikmu sendiri, atau yang pemiliknya memberi izin tertulis.
?? be-owasp-rute | tulis | Rute tanpa penjaga | 35
`rute` berisi `{ path, penjaga }`. Tulis `terbuka(rute)` yang mengembalikan path berawalan `/admin` yang penjaganya tidak memuat `"admin"`.
```solve
function terbuka(rute) {
  return rute.filter((r) => r.path.startsWith("/admin") && !r.penjaga.includes("admin")).map((r) => r.path);
}
```
= terbuka([{ path: "/admin/menu", penjaga: ["login"] }, { path: "/admin/kas", penjaga: ["login", "admin"] }, { path: "/menu", penjaga: [] }]) ==> ["/admin/menu"]
* Saring dulu, lalu ambil `path`-nya dengan `map`.
## be-injeksi | Injeksi | Ketika data berubah menjadi perintah. | 7 | owasp-sql,owasp-input
Injeksi terjadi kalau masukan pengguna ditempel ke dalam sesuatu yang **dijalankan**: SQL, perintah terminal, HTML, atau nama file.
### SQL
```banding js
db.query(`SELECT * FROM pengguna WHERE email = '${email}'`);
---
db.query("SELECT * FROM pengguna WHERE email = $1", [email]);
---
Isi `' OR '1'='1` pada bentuk pertama membuka semua baris. Pada bentuk kedua, isinya hanya dianggap teks.
```
ORM juga punya jalan untuk SQL mentah. Aturannya sama di sana.
### Perintah terminal
```banding js
exec(`convert ${namaFile} hasil.png`);
---
execFile("convert", [namaFile, "hasil.png"]);
---
Nama file `a.jpg; rm -rf ~` menjadi dua perintah pada bentuk pertama. Bentuk kedua tidak lewat shell.
```
### Nama file
```node
import path from "node:path";

const FOLDER = "/data/unggahan";
function lokasi(nama) {
  const penuh = path.resolve(FOLDER, nama);
  return penuh.startsWith(FOLDER + path.sep) ? penuh : null;
}
console.log(lokasi("foto.png"));
console.log(lokasi("../../etc/passwd"));
```
Serangan ini disebut *path traversal*. Lebih aman lagi kalau nama filenya kamu buat sendiri, dan nama aslinya disimpan di database.
### HTML
Teks seperti `<script>` harus ditampilkan sebagai tulisan, bukan dijalankan. React, Blade, dan template modern melakukannya secara bawaan. Bahayanya muncul saat kamu mematikannya, misalnya dengan `dangerouslySetInnerHTML`.
### Satu prinsip untuk semuanya
Pisahkan perintah dan data. Kalau tidak bisa dipisahkan, pilih dari daftar yang diizinkan. Membersihkan karakter berbahaya satu per satu hampir selalu ada yang terlewat.
?? be-injeksi-perbaiki | perbaiki | Pencarian yang bocor | 35
Fungsi ini mengembalikan `[sql, isi]` untuk database. Perbaiki supaya `nama` tidak ditempel ke SQL.
```start
function cari(nama) {
  return [`SELECT id FROM menu WHERE nama = '${nama}'`, []];
}
```
```solve
function cari(nama) {
  return ["SELECT id FROM menu WHERE nama = $1", [nama]];
}
```
= cari("Kopi") ==> ["SELECT id FROM menu WHERE nama = $1",["Kopi"]]
= cari("' OR '1'='1")[0].includes("OR") ==> false :: Masukan tidak ada di dalam SQL
* Tulis `$1` tanpa kutip, dan masukkan nilainya ke array.
## be-asal | CORS dan CSRF | Dua aturan browser yang sering tertukar. | 8 | mdn-cors,owasp-csrf
### CORS: siapa boleh membaca
Browser melarang JavaScript di `toko.id` membaca jawaban dari `api.kedai.id`, kecuali server mengizinkan:
```text
Access-Control-Allow-Origin: https://toko.id
Access-Control-Allow-Credentials: true
Vary: Origin
```
Sebelum mengirim JSON atau method seperti `DELETE`, browser bertanya dulu lewat permintaan `OPTIONS` yang disebut **preflight**.
```node
const BOLEH = new Set(["https://kedai.id", "https://toko.id"]);
function cors(origin) {
  if (!BOLEH.has(origin)) return {};
  return { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Credentials": "true", Vary: "Origin" };
}
console.log(cors("https://toko.id"));
console.log(cors("https://jahat.id"));
```
```banding js
headers["Access-Control-Allow-Origin"] = req.headers.origin;
---
if (BOLEH.has(req.headers.origin)) headers["Access-Control-Allow-Origin"] = req.headers.origin;
---
Mengembalikan asal apa pun sama saja dengan mengizinkan semua situs membaca data pengguna yang sedang login.
```
CORS hanya berlaku di browser. curl dan server lain tidak mengikutinya, jadi CORS **bukan** pengganti login.
### CSRF: siapa yang mengirim
Sabrina sedang login di `kedai.id`, lalu membuka situs jahat. Situs itu mengirim formulir ke `kedai.id/transfer`. Browser ikut menyertakan cookie Sabrina.
Cegah dengan beberapa lapis:
- Cookie `SameSite=Lax` atau `Strict`.
- Jangan mengubah data lewat `GET`.
- Periksa header `Origin`, atau pakai token CSRF di formulir.
```node
function asalAman(method, headers) {
  if (["GET", "HEAD", "OPTIONS"].includes(method)) return true;
  if (headers["sec-fetch-site"]) return ["same-origin", "none"].includes(headers["sec-fetch-site"]);
  return headers.origin === "https://kedai.id";
}
console.log(asalAman("POST", { "sec-fetch-site": "same-origin" }));
console.log(asalAman("POST", { "sec-fetch-site": "cross-site" }));
```
API yang memakai header `Authorization`, bukan cookie, tidak terkena CSRF, karena browser tidak mengirim header itu dengan sendirinya.
! has been blocked by CORS policy | Browser menahan jawabannya. | Asal situsmu tidak ada di daftar server. | Tambahkan asal itu di server. Tidak bisa diperbaiki dari frontend.
?? be-asal-daftar | tulis | Asal yang diizinkan | 35
Tulis `izinAsal(origin, daftar)` yang mengembalikan `origin` kalau persis ada di `daftar`, atau `null` kalau tidak.
```solve
function izinAsal(origin, daftar) {
  return daftar.includes(origin) ? origin : null;
}
```
= izinAsal("https://kedai.id", ["https://kedai.id"]) ==> "https://kedai.id"
= izinAsal("https://kedai.id.jahat.com", ["https://kedai.id"]) ==> null :: Alamat yang mirip ditolak
* Bandingkan utuh. `startsWith` akan meloloskan `https://kedai.id.jahat.com`.
## be-ssrf | Server yang disuruh membuka alamat | Mencegah SSRF. | 7 | owasp-ssrf
Fitur *“ambil gambar dari tautan”* membuat servermu membuka alamat pilihan pengguna. Servermu ada di dalam jaringan, jadi ia bisa membuka hal yang tidak terjangkau dari luar:
```text
http://localhost:9200/
http://10.0.0.5/admin
http://169.254.169.254/latest/meta-data/
```
Alamat terakhir adalah layanan milik penyedia cloud yang bisa berisi kunci akses. Serangan ini bernama **Server-Side Request Forgery**.
### Pilihan terbaik: daftar yang diizinkan
```node
const HOST = new Set(["images.unsplash.com", "cdn.kedai.id"]);
function aman(teks) {
  let u;
  try { u = new URL(teks); } catch { return false; }
  return u.protocol === "https:" && HOST.has(u.hostname) && u.port === "" && !u.username;
}
console.log(aman("https://cdn.kedai.id/kopi.png"));
console.log(aman("http://169.254.169.254/latest/meta-data/"));
console.log(aman("https://cdn.kedai.id@jahat.id/"));
```
Alamat ketiga terlihat seperti `cdn.kedai.id`, padahal host sebenarnya `jahat.id`. Karena itu, baca alamat dengan `URL`, jangan dengan mencari potongan teks.
### Kalau harus menerima alamat apa pun
Contohnya webhook milik pelanggan.
1. Hanya terima `https`.
2. Cari IP-nya, lalu tolak IP pribadi, lokal, dan `169.254.0.0/16`, termasuk versi IPv6-nya.
3. Sambungkan ke IP yang **sudah diperiksa** itu. Kalau namanya dicari ulang, jawabannya bisa sudah diganti.
4. Jangan mengikuti pengalihan, atau periksa ulang setiap tujuannya.
5. Batasi waktu dan ukuran jawaban.
6. Jalankan di jaringan terpisah yang tidak bisa menjangkau layanan dalam.
?? be-ssrf-pribadi | tulis | Mengenali IP pribadi | 40
Tulis `pribadi(ip)` untuk IPv4. Hasilnya `true` untuk `10.x.x.x`, `127.x.x.x`, `192.168.x.x`, `169.254.x.x`, dan `172.16.x.x` sampai `172.31.x.x`.
```solve
function pribadi(ip) {
  const [a, b] = ip.split(".").map(Number);
  return a === 10 || a === 127 || (a === 192 && b === 168) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31);
}
```
= ["10.0.0.5", "127.0.0.1", "192.168.1.1", "169.254.169.254", "172.20.0.1"].map(pribadi) ==> [true,true,true,true,true]
= ["8.8.8.8", "172.32.0.1", "192.169.0.1"].map(pribadi) ==> [false,false,false] :: Alamat umum tidak ikut ditolak
* Pecah dengan titik, lalu bandingkan dua angka pertama.
## be-unggah | Menerima file | Ukuran, jenis, dan tempat menyimpan. | 7 | owasp-unggah
File dari pengguna adalah masukan yang paling berbahaya: bisa besar sekali, bisa berisi program, dan namanya bisa menipu.
### Yang diperiksa
: Ukuran :: Hentikan **saat** membaca, jangan setelah semuanya masuk memori.
: Jenis :: Dari isi filenya, bukan dari nama atau `Content-Type`.
: Nama :: Buat sendiri. Nama asli hanya untuk ditampilkan.
: Hak :: Siapa yang boleh mengunggah, dan siapa yang boleh melihat.
```node
import { randomUUID } from "node:crypto";

const JENIS = [
  { akhir: "png", awal: [0x89, 0x50, 0x4e, 0x47] },
  { akhir: "jpg", awal: [0xff, 0xd8, 0xff] },
  { akhir: "pdf", awal: [0x25, 0x50, 0x44, 0x46] },
];
const kenali = (isi) => JENIS.find((j) => j.awal.every((b, i) => isi[i] === b))?.akhir ?? null;

const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d]);
const palsu = Buffer.from("<?php system($_GET['x']); ?>");
console.log(kenali(png), kenali(palsu));
console.log(`${randomUUID()}.${kenali(png)}`.length);
```
Beberapa byte pertama hanya petunjuk. Untuk gambar, olah ulang dengan pustaka gambar: hasilnya bersih dari isi tambahan dan dari lokasi GPS.
### Simpan di mana?
Jangan di folder server. File itu hilang saat server diganti, dan salinan server lain tidak melihatnya. Pakai **object storage** seperti Amazon S3, Cloudflare R2, atau MinIO.
### Unggah langsung
1. Klien meminta izin ke servermu.
2. Server membuat alamat bertanda tangan (*presigned URL*) yang berlaku beberapa menit.
3. Klien mengirim file langsung ke penyimpanan.
4. Klien melapor, server memeriksa filenya, lalu menyimpan keterangannya.
Servermu tidak ikut dilewati file besar.
> Sajikan file pengguna dari domain terpisah, dengan header `X-Content-Type-Options: nosniff`. File HTML atau SVG buatan orang lain tidak boleh berjalan di domain utamamu.
?? be-unggah-periksa | tulis | Memeriksa kiriman | 35
Tulis `periksa({ jenis, ukuran })`. Kembalikan `413` kalau `ukuran` lebih dari 5.000.000, `415` kalau `jenis` bukan `"png"` atau `"jpg"`, dan `201` kalau semuanya baik. Periksa ukuran lebih dulu.
```solve
function periksa({ jenis, ukuran }) {
  if (ukuran > 5_000_000) return 413;
  if (!["png", "jpg"].includes(jenis)) return 415;
  return 201;
}
```
= periksa({ jenis: "png", ukuran: 1000 }) ==> 201
= periksa({ jenis: "exe", ukuran: 1000 }) ==> 415
= periksa({ jenis: "exe", ukuran: 9_000_000 }) ==> 413 :: Ukuran diperiksa lebih dulu
* `413` berarti terlalu besar, `415` berarti jenisnya tidak didukung.
## be-rahasia | Mengelola rahasia | Kunci yang tidak pernah masuk Git. | 6 | owasp-rahasia,12faktor-config
Sandi database, kunci API, dan kunci tanda tangan adalah rahasia. Yang paling sering terjadi: rahasia ikut ter-*commit* ke Git.
### Kalau sudah terlanjur
1. **Ganti kuncinya sekarang.** Anggap sudah dibaca orang.
2. Periksa apakah kuncinya sempat dipakai.
3. Baru bersihkan riwayat Git.
Menghapus filenya di commit berikutnya tidak menolong, karena riwayatnya masih ada.
### Tempat menyimpan
: Laptop :: File `.env` yang tercantum di `.gitignore`.
: CI :: Fitur *secrets* milik GitHub Actions atau sejenisnya.
: Produksi :: Pengelola rahasia, misalnya Vault, AWS Secrets Manager, atau milik penyedia hosting.
### Hak sekecil mungkin
- Akun database untuk aplikasi tidak perlu bisa menghapus tabel.
- Kunci untuk membaca laporan tidak perlu bisa menulis.
- Laptop, staging, dan produksi memakai kunci yang berbeda.
### Ganti tanpa mematikan layanan
```node
import { createHmac } from "node:crypto";

const tanda = (kunci, teks) => createHmac("sha256", kunci).update(teks).digest("hex");
const KUNCI = ["kunci-baru", "kunci-lama"];

const buat = (teks) => tanda(KUNCI[0], teks);
const sah = (teks, t) => KUNCI.some((k) => tanda(k, teks) === t);

console.log(sah("halo", tanda("kunci-lama", "halo")), sah("halo", buat("halo")), sah("halo", "ngarang"));
```
Tanda tangan baru memakai kunci pertama, tetapi keduanya masih diterima. Setelah semua token lama habis, hapus kunci lama.
### Jangan sampai masuk log
```node
const RAHASIA = /sandi|password|token|authorization|kunci/i;
const samarkan = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, RAHASIA.test(k) ? "***" : v]));
console.log(samarkan({ email: "a@b.id", sandi: "x", Authorization: "Bearer y" }));
```
?? be-rahasia-samar | perbaiki | Token di dalam log | 35
Fungsi ini hanya menyamarkan `sandi`. Perbaiki supaya kolom `token` ikut disamarkan, tanpa membedakan huruf besar dan kecil, dan objek aslinya tidak berubah.
```start
function samarkan(data) {
  if (data.sandi) data.sandi = "***";
  return data;
}
```
```solve
function samarkan(data) {
  return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, ["sandi", "token"].includes(k.toLowerCase()) ? "***" : v]));
}
```
= samarkan({ nama: "Sabrina", Token: "abc", sandi: "x" }) ==> {"nama":"Sabrina","Token":"***","sandi":"***"}
= (() => { const d = { sandi: "x" }; samarkan(d); return d.sandi; })() ==> "x" :: Data asli tidak ikut berubah
* `Object.entries` dan `Object.fromEntries` membuat objek baru.
## be-batas | Membatasi permintaan | Mencegah tebakan sandi dan penyalahgunaan. | 7 | owasp-api,mdn-429
Tanpa batas, satu orang bisa mencoba jutaan sandi, atau membuat tagihan cloud-mu membengkak.
### Ember token
Setiap pengguna punya ember berisi beberapa token. Satu permintaan memakai satu token, dan ember terisi pelan-pelan.
```node
function buatBatas({ isi, perDetik }) {
  const ember = new Map();
  return (kunci, sekarang) => {
    const e = ember.get(kunci) ?? { sisa: isi, pada: sekarang };
    const sisa = Math.min(isi, e.sisa + ((sekarang - e.pada) / 1000) * perDetik);
    const boleh = sisa >= 1;
    ember.set(kunci, { sisa: boleh ? sisa - 1 : sisa, pada: sekarang });
    return { boleh, tunggu: boleh ? 0 : Math.ceil((1 - sisa) / perDetik) };
  };
}
const batas = buatBatas({ isi: 2, perDetik: 1 });
for (const ms of [0, 10, 20, 1500]) console.log(ms, batas("sabrina", ms));
```
Cara ini mengizinkan lonjakan kecil, tetapi menjaga rata-ratanya.
### Jawaban saat ditolak
```text
HTTP/1.1 429 Too Many Requests
Retry-After: 30
```
### Batas menurut apa?
: Alamat IP :: Untuk pengunjung tanpa akun. Satu kantor bisa memakai satu IP, jadi jangan terlalu ketat.
: Pengguna atau kunci API :: Lebih adil untuk yang sudah login.
: Email tujuan :: Untuk login dan lupa sandi, supaya satu akun tidak diserang dari banyak IP.
Rute mahal seperti login, unggah, dan laporan diberi batas sendiri yang lebih ketat.
### Beberapa server
Hitungan di memori hanya berlaku untuk satu server. Kalau ada beberapa, simpan di Redis, atau pasang batasnya di proxy.
> Batas lain yang sama pentingnya: ukuran isi, jumlah hasil, lama query, dan jumlah sambungan.
?? be-batas-jendela | tulis | Maksimal tiga per menit | 45
Tulis `boleh(catatan, sekarang)`. `catatan` adalah array waktu (milidetik) permintaan yang diterima. Izinkan paling banyak 3 dalam 60.000 ms terakhir. Kalau boleh, tambahkan `sekarang` ke `catatan`.
```solve
function boleh(catatan, sekarang) {
  if (catatan.filter((t) => t > sekarang - 60_000).length >= 3) return false;
  catatan.push(sekarang);
  return true;
}
```
= (() => { const c = []; return [0, 1000, 2000, 3000, 61500].map((t) => boleh(c, t)); })() ==> [true,true,true,false,true]
= (() => { const c = [1, 2, 3]; boleh(c, 100); return c.length; })() ==> 3 :: Yang ditolak tidak dicatat
* Hitung dulu yang lebih baru dari `sekarang - 60_000`.
