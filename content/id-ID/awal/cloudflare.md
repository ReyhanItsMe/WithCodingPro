# Mulai dari sini
## cf-dasar | Cloudflare untuk situsmu | DNS, CDN, HTTPS, pengaman, dan kode di tepi jaringan. | 28 | cf-cara,cf-dns,cf-ssl,cf-cache,cf-rate,cf-turnstile,cf-workers,cf-assets,cf-limits,cf-secrets,cf-tunnel
**Cloudflare** berdiri di antara pengunjung dan servermu. Pengunjung dilayani oleh pusat data terdekat, dan permintaan yang mencurigakan disaring sebelum sampai kepadamu.
### Empat hal yang dikerjakannya
: DNS :: Mengubah `kedai.example` menjadi alamat IP.
: CDN :: Menyimpan salinan gambar, CSS, dan JavaScript di banyak kota.
: Keamanan :: HTTPS, penangkal DDoS, dan aturan penyaring.
: Workers :: Menjalankan kodemu di jaringan Cloudflare, tanpa server sendiri.
### Memasang domain
1. Buat akun, lalu tambahkan domainmu. Paket gratis cukup untuk belajar dan situs kecil.
2. Cloudflare membaca catatan DNS yang sudah ada. **Periksa semuanya**, terutama catatan email (MX).
3. Ganti *nameserver* di tempat kamu membeli domain dengan yang diberikan Cloudflare.
4. Tunggu sampai statusnya aktif. Bisa beberapa menit sampai sehari.
### Awan oranye dan abu-abu
: Proxied (oranye) :: Lalu lintas lewat Cloudflare. IP servermu tersembunyi, dan CDN bekerja.
: DNS only (abu-abu) :: Hanya memberi tahu alamat IP. Tidak ada perlindungan.
> Pakai abu-abu untuk catatan email dan SSH. Proxy biasa hanya meneruskan lalu lintas web.
Menyembunyikan IP hanya berguna kalau server **menolak** pengunjung yang datang langsung. Izinkan hanya alamat Cloudflare di firewall, atau pakai Tunnel.
### HTTPS yang benar
: Flexible :: Pengunjung ke Cloudflare aman, tetapi Cloudflare ke servermu **tidak**. Hindari.
: Full :: Keduanya terenkripsi, tetapi sertifikat servermu tidak diperiksa.
: Full (strict) :: Keduanya terenkripsi dan diperiksa. **Pilih ini.**
Sertifikat untuk servermu bisa dibuat gratis dari Cloudflare (*Origin CA*) atau Let's Encrypt.
### Apa yang disimpan CDN?
Cloudflare melihat **akhiran file**. Gambar, CSS, JavaScript, dan font disimpan. HTML dan JSON **tidak**, kecuali kamu membuat aturan.
```run
const DISIMPAN = new Set(["css", "js", "png", "jpg", "webp", "svg", "woff2", "pdf"]);

function kira(alamat, cacheControl = "") {
  if (/private|no-store|no-cache|max-age=0/.test(cacheControl)) return "tidak";
  const akhiran = new URL(alamat).pathname.split(".").at(-1);
  return DISIMPAN.has(akhiran) ? "disimpan" : "tidak";
}

console.log(kira("https://kedai.example/gaya.css"));
console.log(kira("https://kedai.example/menu"));
console.log(kira("https://kedai.example/foto.png", "private"));
```
Jawaban sebenarnya terlihat di header `cf-cache-status`:
: HIT :: Dikirim dari Cloudflare.
: MISS :: Belum ada, diambil dari servermu dulu.
: DYNAMIC :: Memang tidak disimpan.
: EXPIRED :: Sudah lewat umurnya, jadi diambil lagi.
### File berubah, tetapi pengunjung melihat yang lama
```banding html
<link rel="stylesheet" href="/gaya.css">
---
<link rel="stylesheet" href="/gaya.8f3a1c.css">
---
Beri nama baru setiap kali isinya berubah. File lama boleh disimpan setahun, dan yang baru langsung terambil. Alat seperti Vite melakukannya otomatis.
```
Untuk keadaan darurat ada tombol **Purge Cache**.
> Jangan pernah menyimpan halaman yang berbeda untuk tiap orang. Aturan “simpan semuanya” pada halaman profil bisa menampilkan data seseorang ke orang lain.
### Menyaring yang nakal
: DDoS :: Ditangkal otomatis, juga di paket gratis.
: Aturan khusus :: Misalnya tantang semua yang membuka `/admin` dari luar negeri.
: Rate limiting :: Misalnya paling banyak 5 percobaan ke `/masuk` dalam 10 detik.
: Turnstile :: Pengganti CAPTCHA yang jarang mengganggu orang.
Turnstile harus diperiksa **di server**. Widget di halaman saja tidak menjaga apa pun.
```js
async function lolosTurnstile(token, rahasia) {
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret: rahasia, response: token }),
  });
  return (await res.json()).success === true;
}
```
Aturan ini pelengkap. Pemeriksaan data dan hak akses tetap harus ada di kodemu.
### Workers: kode tanpa server
Worker adalah satu fungsi `fetch` yang menerima `Request` dan mengembalikan `Response`, sama seperti di browser.
```run
const worker = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/menu") return Response.json([{ nama: "Kopi", harga: 18000 }]);
    if (url.pathname === "/api/kunci") return Response.json({ ada: Boolean(env.KUNCI) });
    return new Response("Tidak ada", { status: 404 });
  },
};

for (const alamat of ["/api/menu", "/api/kunci", "/lain"]) {
  const r = await worker.fetch(new Request(`https://kedai.example${alamat}`), { KUNCI: "x" });
  console.log(alamat, r.status, await r.text());
}
```
Di proyek sungguhan, objeknya ditulis `export default { … }`.
### Memasang situs dan API
```bash
npm create cloudflare@latest -- kedai
cd kedai
npx wrangler dev
npx wrangler deploy
```
```json
{
  "name": "kedai",
  "main": "src/index.js",
  "compatibility_date": "2026-12-24",
  "assets": { "directory": "./public", "binding": "ASSETS" }
}
```
: wrangler dev :: Menjalankan di komputermu.
: wrangler deploy :: Memasang ke internet, dengan alamat `workers.dev`.
: assets.directory :: Folder HTML, CSS, dan gambar. File yang cocok dikirim langsung tanpa menjalankan kodemu.
: compatibility_date :: Mengunci perilaku runtime, supaya pembaruan tidak merusak kodemu.
### Batas paket gratis
: 100.000 permintaan per hari :: Untuk semua Worker di akunmu.
: 10 milidetik CPU per permintaan :: Menunggu `fetch` atau database tidak dihitung.
: 128 MB memori :: Per isolate.
: 20.000 file statis :: Masing-masing paling besar 25 MB.
Angka ini dari dokumentasi Desember 2026 dan bisa berubah, jadi periksa lagi sebelum merilis.
### Menyimpan rahasia
```bash
npx wrangler secret put KUNCI
```
Rahasia terbaca lewat `env.KUNCI`. Untuk mencoba di komputer, tulis di `.dev.vars`, dan masukkan file itu ke `.gitignore`.
### Menyimpan data
: KV :: Pasangan kunci dan nilai. Cepat dibaca, perubahannya butuh waktu untuk menyebar.
: D1 :: Database SQL dari keluarga SQLite.
: R2 :: Penyimpanan file besar.
### Tunnel: server di rumah tanpa membuka port
```bash
cloudflared tunnel --url http://localhost:3000
```
Perintah ini memberi alamat sementara untuk memamerkan proyekmu. Siapa pun yang tahu alamatnya bisa membukanya, jadi matikan setelah selesai.
### Ringkasan
- Awan oranye untuk web, abu-abu untuk email.
- Pilih **Full (strict)**.
- HTML dan JSON tidak disimpan kecuali diminta.
- Beri nama baru pada file yang berubah.
- Turnstile diperiksa di server.
! ERR_TOO_MANY_REDIRECTS | Pengalihan berputar terus. | Mode Flexible, sedangkan servermu memaksa HTTPS. | Ganti ke Full (strict), dan pasang sertifikat di server.
! Error 521 | Cloudflare ditolak servermu. | Server mati, atau firewall menutup alamat Cloudflare. | Nyalakan server, lalu izinkan alamat Cloudflare.
! Error 1102 | Worker melewati batas CPU. | Hitungan terlalu berat untuk paketnya. | Sederhanakan, atau pindahkan pekerjaan berat ke tempat lain.
?? cf-dasar-worker | tulis | Worker pertama | 40
Buat objek `worker` dengan fungsi `async fetch(request)`. Alamat `/halo` menjawab teks `Halo`. Alamat lain menjawab status 404.
```solve
const worker = {
  async fetch(request) {
    const { pathname } = new URL(request.url);
    if (pathname === "/halo") return new Response("Halo");
    return new Response("Tidak ada", { status: 404 });
  },
};
```
= worker.fetch(new Request("https://a.example/halo")).then(async (r) => [r.status, await r.text()]) ==> [200,"Halo"]
= worker.fetch(new Request("https://a.example/halo?x=1")).then((r) => r.status) ==> 200 :: Tambahan ?x=1 tidak mengganggu
= worker.fetch(new Request("https://a.example/lain")).then((r) => r.status) ==> 404
* `new URL(request.url).pathname` membuang bagian sesudah tanda tanya.
?? cf-dasar-cache | tulis | Umur simpan yang tepat | 35
Tulis `aturan(alamat)`. Kembalikan `"public, max-age=31536000, immutable"` untuk file dengan kode di namanya seperti `/app.8f3a1c.js` atau `/gaya.00ab12.css`. Untuk alamat yang diawali `/akun`, kembalikan `"private, no-store"`. Selain itu `"no-cache"`.
```solve
function aturan(alamat) {
  if (alamat.startsWith("/akun")) return "private, no-store";
  if (/\.[0-9a-f]{6,}\.(js|css)$/.test(alamat)) return "public, max-age=31536000, immutable";
  return "no-cache";
}
```
= aturan("/app.8f3a1c.js") ==> "public, max-age=31536000, immutable"
= aturan("/gaya.00ab12.css") ==> "public, max-age=31536000, immutable"
= aturan("/akun/profil") ==> "private, no-store" :: Data pribadi tidak disimpan
= aturan("/index.html") ==> "no-cache"
= aturan("/gaya.css") ==> "no-cache" :: Tanpa kode, selalu ditanyakan lagi
* Kode itu berupa huruf a sampai f dan angka, paling sedikit enam.
?? cf-dasar-atur | isi | Pengaturan Wrangler | 25 | json
Lengkapi supaya file di folder `public` ikut dipasang, dan kodenya diambil dari `src/index.js`.
```start
{
  "name": "kedai",
  "___": "src/index.js",
  "compatibility_date": "2026-12-24",
  "assets": { "___": "./public" }
}
```
```solve
{
  "name": "kedai",
  "main": "src/index.js",
  "compatibility_date": "2026-12-24",
  "assets": { "directory": "./public" }
}
```
~ "main": "src/index.js" :: Kode utamanya ditunjuk
~ "directory": "./public" :: Folder filenya ditunjuk
* Kunci kedua berarti “folder” dalam bahasa Inggris.
?? cf-dasar-rahasia | perbaiki | Kunci di dalam kode | 30
Kunci tertulis di kode. Perbaiki supaya diambil dari `env.KUNCI`, dan menjawab status 500 kalau belum diisi.
```start
const worker = {
  async fetch(request, env) {
    const kunci = "rahasia-123";
    return new Response(`panjang kunci ${kunci.length}`);
  },
};
```
```solve
const worker = {
  async fetch(request, env) {
    if (!env.KUNCI) return new Response("Belum diatur", { status: 500 });
    return new Response(`panjang kunci ${env.KUNCI.length}`);
  },
};
```
= worker.fetch(new Request("https://a.example/"), { KUNCI: "abcd" }).then((r) => r.text()) ==> "panjang kunci 4"
= worker.fetch(new Request("https://a.example/"), {}).then((r) => r.status) ==> 500
!~ rahasia-123 :: Tidak ada kunci di kode
* `env` adalah masukan kedua fungsi `fetch`.
