# Operasi harian

## cf-wrangler | Wrangler | dev, deploy, tail, secret, dan konfigurasi. | 20 | cf-wrangler-config,cf-wrangler-commands

**Wrangler** adalah CLI resmi Cloudflare untuk Worker-mu: mengembangkan lokal, memasang ke jaringan, membaca log, sampai mengatur rahasia. Konfigurasinya satu berkas `wrangler.jsonc` di akar proyek.
```json
{
  "name": "kedai",
  "main": "src/index.js",
  "compatibility_date": "2024-11-01",
  "workers_dev": true,
  "triggers": { "crons": ["0 3 * * *"] },
  "vars": { "MODE": "produksi" },
  "kv_namespaces": [
    { "binding": "STOK", "id": "abcd1234" }
  ],
  "d1_databases": [
    { "binding": "DB", "database_name": "kedai", "database_id": "..." }
  ],
  "r2_buckets": [
    { "binding": "BERKAS", "bucket_name": "berkas" }
  ],
  "queues": {
    "producers": [{ "binding": "ANTRE", "queue": "pesan" }],
    "consumers": [{ "queue": "pesan", "max_batch_size": 10 }]
  },
  "assets": { "directory": "./public", "binding": "ASSETS" },
  "ai": { "binding": "AI" }
}
```
```bash
npx wrangler dev
npx wrangler deploy
npx wrangler tail
npx wrangler secret put KUNCI
npx wrangler d1 create kedai
npx wrangler kv namespace create STOK
```
```out
dev hidup
node_modules wrangler.jsonc
```
: nama dan main :: name adalah nama Worker di dasbor, main adalah berkas pintu masuk kodemu.
: compatibility_date :: Tanggal perilaku runtime yang kamu minta. Ubah dengan sadar, karena perilaku bisa berubah mengikuti tanggal ini.
: bindings adalah deklarasi :: Server dari konfigurasi, bukan dari kode. Nama binding harus persis sama dengan yang dibaca env di kodemu.
: wrangler dev :: Menjalankan lokal penuh, termasuk D1 dan KV lokal. Membaca .dev.vars untuk rahasia lokal.
: wrangler deploy :: Memasang versi baru ke jaringan. wrangler tail membaca log langsung dari terminal.

! Binding undefined di produksi padahal lokalnya jalan | ID atau nama binding di konfigurasi tertukar | env hanya berisi yang dideklarasikan konfigurasi | Cocokkan nama binding dan id-nya dengan dasbor satu per satu

?? cf-wrangler-binding | isi | Nama binding KV | 20
Lengkapi supaya binding KV-nya bernama STOK.
```start
{ "binding": "___", "id": "abcd1234" }
```
```solve
{ "binding": "STOK", "id": "abcd1234" }
```
~ "binding": "STOK" :: Namanya STOK
* Baca dari kodemu: env.STOK.

?? cf-wrangler-deploy | tulis | Tiga perintah | 25
Tulis tiga baris perintah: npx wrangler dev, npx wrangler deploy, dan npx wrangler tail.
```start
// Tulis kodemu di bawah ini
```
```solve
npx wrangler dev
npx wrangler deploy
npx wrangler tail
```
~ npx wrangler dev :: Perintah dev lokalnya
~ npx wrangler deploy :: Perintah pasangnya
~ npx wrangler tail :: Perintah log langsungnya

## cf-route-utama | Route dan domain khusus | Pola route, custom domain, dan urutan menang. | 18 | cf-routes,cf-custom-domains

Alamat mana yang ditangani Worker diatur oleh daftar route dan custom domain. Satu alamat hanya ditangani satu Worker, dan pola yang lebih khusus menang lebih dulu.
```json
{
  "routes": [
    { "pattern": "kedai.example/api/*", "zone_name": "kedai.example" },
    { "pattern": "kedai.example", "zone_name": "kedai.example" }
  ]
}
```
```js
export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.hostname === "api.kedai.example") {
      return Response.json({ ok: true });
    }

    return new Response("kedai utama");
  },
};
```
```out
{"ok":true}
kedai utama
```
: pattern api/* :: Semua alamat di bawah /api/ kedai.example masuk ke Worker ini.
: zone_name :: Zona DNS tempat route ini berlaku. Route tanpa zona berlaku untuk seluruh akun.
: custom domain :: Pengikatan nama domain khusus ke Worker lewat dasbor atau API. Domainnya harus berada di zona yang dikelola Cloudflare.
: urutan menang route :: Route yang cocok pertama dalam daftar aktif menang. Pola spesifik didahulukan.
: hostname di kode adalah pemeriksa kedua :: Route memilih siapa yang menangani. Hostname di handler memilih bagian mana yang dikerjakan.

! Dua Worker berebut satu alamat | Route keduanya cocok | Hanya satu yang hidup untuk pola yang sama | Hapus salah satu route, atau persempit polanya agar tidak tumpang tindih

?? cf-route-pattern | isi | Pola route | 20
Lengkapi supaya pola route mencakup semua alamat /api/ di kedai.example.
```start
{ "pattern": "kedai.example___", "zone_name": "kedai.example" }
```
```solve
{ "pattern": "kedai.example/api/*", "zone_name": "kedai.example" }
```
~ "pattern": "kedai.example/api/*" :: Polanya mencakup api bintang
* Pola semua alamat api memakai /* di ujung.

?? cf-route-host | tulis | Periksa hostname | 20
Tulis satu blok if yang memeriksa url.hostname === "api.kedai.example" lalu mengembalikan Response.json({ ok: true }).
```start
// Tulis kodemu di bawah ini
```
```solve
if (url.hostname === "api.kedai.example") {
  return Response.json({ ok: true });
}
```
~ url.hostname === "api.kedai.example" :: Hostname apinya diperiksa

## cf-observability | Observability dan versi | Log, tail, metrics, dan rollback versi. | 18 | cf-logs,cf-versions

Galat di produksi itu biasa; yang penting kamu bisa melihatnya dan kembali ke versi sebelumnya dengan cepat. Cloudflare mencatat log setiap pemanggilan Worker dan menyimpan versi-versi deploy.
```js
export default {
  async fetch(request, env) {
    console.log("masuk", request.method, new URL(request.url).pathname);

    try {
      return Response.json({ ok: true });
    } catch (e) {
      console.error("galat", e.message);
      return new Response("galat internal", { status: 500 });
    }
  },
};
```
```bash
npx wrangler tail --status error
npx wrangler versions list
npx wrangler rollback
```
```out
masuk GET /api/menu
{"ok":true}
galat rusak
```
: console.log dan console.error :: Tercatat di Workers Logs. tail menariknya langsung ke terminal, termasuk yang error saja.
: try dan catch di handler :: Jatuhnya pengecualian tidak tertangani membuat jawaban 500 dari runtime. Menangkap dan menjawab sendiri memberi pesan yang jelas ke klien.
: versions list dan rollback :: Setiap deploy adalah versi. Rollback memasang kembali versi terakhir yang sehat.
: observability aktifkan :: Aktifkan Observability di konfigurasi supaya log dan metrik tersimpan dan bisa dicari di dasbor.

! Galat produksi tidak terlihat di dasbor | Observability belum diaktifkan | Log tidak tersimpan tanpa pengaktifan itu | Aktifkan observability di konfigurasi lalu deploy ulang

?? cf-obs-log | isi | console.error | 20
Lengkapi supaya galat dicatat dengan console.error.
```start
console.___("galat", e.message);
```
```solve
console.error("galat", e.message);
```
~ console.error("galat", e.message) :: Galatnya dicatat dengan error
* Pencatat galatnya console.error.

?? cf-obs-catch | tulis | Tangkap galat | 25
Tulis blok catch (e) yang mencatat console.error("galat", e.message) lalu mengembalikan Response "galat internal" status 500.
```start
// Tulis kodemu di bawah ini
```
```solve
} catch (e) {
  console.error("galat", e.message);
  return new Response("galat internal", { status: 500 });
}
```
~ catch (e) { :: Galatnya ditangkap
~ return new Response("galat internal", { status: 500 }); :: Jawaban 500-nya eksplisit

## cf-proyek | Proyek pemendek URL | KV untuk tautan pendek, redirect 301, dan klik tercatat. | 25 | cf-kv-api,cf-request,cf-response

Semua yang sudah dipelajari bertemu di sini: Worker menerima permintaan, membaca dan menulis KV, dan menjawab pengalihan. Pemendek URL utuh dalam satu berkas.
```js
function kodeDari(panjang = 6) {
  const huruf = "abcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from({ length: panjang }, () =>
    huruf[Math.floor(Math.random() * huruf.length)]
  ).join("");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/buat" && request.method === "POST") {
      const { tujuan } = await request.json().catch(() => ({}));
      if (!tujuan) return Response.json({ galat: "tujuan kosong" }, { status: 400 });
      const kode = kodeDari();
      await env.TAUTAN.put(kode, tujuan);
      return Response.json({ kode, url: "https://kedai.example/" + kode });
    }

    const kode = url.pathname.slice(1);
    const tujuan = await env.TAUTAN.get(kode);
    if (!tujuan) return new Response("tidak ada", { status: 404 });
    return Response.redirect(tujuan, 301);
  },
};
```
```bash
curl -X POST https://kedai.example/buat -d '{"tujuan":"https://example.com/panjang"}' -H 'content-type: application/json'
curl -sI https://kedai.example/abc123 | head -1
```
```out
{"kode":"dhkosv","url":"https://kedai.example/dhkosv"}
301 https://example.com/panjang
```
: POST /buat :: Membuat kode pendek dan menyimpan tujuan ke KV. Balasannya berisi kode dan URL penuhnya.
: GET /kode :: Membaca tujuan dari KV dan menjawab 301 ke alamat asli. Inilah inti pemendek URL mana pun.
: kode acak 6 karakter :: Gabungan huruf dan angka, kemungkinan bertabrakan kecil. Proyek nyata memeriksa tabrakan sebelum put.
: redirect 301 permanen :: Browser mengingatnya. Untuk tautan yang tujuannya bisa diubah nanti, 307 sementara lebih aman.
: klik tercatat, opsional :: Tambahkan ctx.waitUntil(env.TAUTAN.put(kode + ":klik", ...)) bila butuh hitungan klik.

! Kode pendek menimpa tautan lama | Kode acaknya sama dengan yang sudah ada | Ruang 36^6 besar tetapi tabrakan tetap mungkin | Periksa get(kode) dulu dan buat ulang bila sudah terisi

?? cf-proyek-put | isi | Simpan tautan | 20
Lengkapi supaya tujuan disimpan ke env.TAUTAN dengan kunci kode.
```start
await env.TAUTAN.___(kode, tujuan);
```
```solve
await env.TAUTAN.put(kode, tujuan);
```
~ env.TAUTAN.put(kode, tujuan) :: Tautannya disimpan dengan put
* Method penulis KV-nya bernama put.

?? cf-proyek-redirect | tulis | Redirect tautan | 20
Variabel tujuan sudah berisi alamat asli. Tulis satu baris yang mengembalikan Response.redirect(tujuan, 301).
```start
// Tulis kodemu di bawah ini
```
```solve
return Response.redirect(tujuan, 301);
```
~ Response.redirect(tujuan, 301) :: Redirect permanennya dibuat
