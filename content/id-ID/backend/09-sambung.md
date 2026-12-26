# Berbicara dengan sistem lain
## be-panggil | Memanggil API orang lain | Batas waktu dan pemutus arus. | 8 | az-pemutus,aws-ulang
API milik orang lain akan lambat atau mati suatu hari nanti. Pertanyaannya: apakah aplikasimu ikut mati?
### Selalu pasang batas waktu
```node
import { createServer } from "node:http";
import { once } from "node:events";

const lambat = createServer((req, res) => { setTimeout(() => res.end("ok"), 300); });
lambat.listen(3000);
await once(lambat, "listening");

try {
  await fetch("http://localhost:3000", { signal: AbortSignal.timeout(50) });
} catch (e) {
  console.log(e.name);
}
lambat.close();
```
Tanpa batas, satu layanan lambat menahan semua sambungan sampai aplikasimu berhenti menjawab.
### Periksa status dan bentuk isinya
```js
const r = await fetch(url, { signal: AbortSignal.timeout(3000) });
if (!r.ok) throw new Error(`Layanan ongkir membalas ${r.status}`);
const data = SkemaOngkir.parse(await r.json());
```
`fetch` tidak menganggap `500` sebagai galat. Data dari luar juga diperiksa seperti masukan pengguna.
### Pemutus arus
Kalau layanan itu gagal berkali-kali, berhenti memanggilnya sebentar. Pola ini disebut **circuit breaker**.
```node
function pemutus(panggil, { batas = 3, istirahat = 1000 } = {}) {
  let gagal = 0, buka = 0;
  return async (sekarang) => {
    if (gagal >= batas && sekarang < buka) throw new Error("diputus");
    try {
      const hasil = await panggil(sekarang);
      gagal = 0;
      return hasil;
    } catch (e) {
      if (++gagal >= batas) buka = sekarang + istirahat;
      throw e;
    }
  };
}
const ongkir = pemutus(async (t) => { if (t < 500) throw new Error("mati"); return "Rp9.000"; });
for (const t of [0, 1, 2, 3, 1200]) console.log(t, await ongkir(t).catch((e) => e.message));
```
: Tertutup :: Keadaan biasa. Panggilan diteruskan.
: Terbuka :: Langsung ditolak tanpa memanggil.
: Setengah terbuka :: Setelah istirahat, satu panggilan dicoba. Kalau berhasil, kembali tertutup.
### Siapkan rencana cadangan
Ongkir tidak bisa dihitung? Tampilkan perkiraan. Rekomendasi mati? Tampilkan yang terlaris. Pembayaran mati? Katakan terus terang, jangan berpura-pura berhasil.
### Bungkus di satu file
Semua panggilan ke layanan ongkir ada di `ongkir.js`. Kalau berganti penyedia, hanya file itu yang berubah, dan mudah diganti tiruan saat diuji.
?? be-panggil-cadangan | tulis | Nilai cadangan | 40
Tulis `async denganCadangan(panggil, cadangan, ms)`. Kembalikan hasil `panggil()`. Kalau gagal, atau lebih lama dari `ms`, kembalikan `cadangan`.
```solve
async function denganCadangan(panggil, cadangan, ms) {
  const batas = new Promise((selesai) => setTimeout(() => selesai(cadangan), ms));
  return Promise.race([panggil().catch(() => cadangan), batas]);
}
```
= denganCadangan(async () => 9000, 15000, 100) ==> 9000
= denganCadangan(async () => { throw new Error("mati"); }, 15000, 100) ==> 15000 :: Gagal memakai cadangan
= denganCadangan(() => new Promise((r) => setTimeout(() => r(9000), 300)), 15000, 20) ==> 15000 :: Terlalu lama memakai cadangan
* `Promise.race` mengambil yang selesai lebih dulu.
## be-webhook | Webhook dan pembayaran | Ketika layanan lain memanggilmu. | 8 | gh-webhook,stripe
Pembeli membayar lewat QRIS. Kapan pesanannya lunas? Layanan pembayaran akan mengirim `POST` ke alamatmu. Itulah **webhook**.
### Siapa pun bisa mengirim ke alamat itu
Karena itu pengirimnya menandatangani isi dengan kunci rahasia bersama. Nama header dan cara menandatanganinya berbeda di setiap layanan, jadi ikuti dokumentasinya. Bentuk yang umum:
```node
import { createHmac, timingSafeEqual } from "node:crypto";

const RAHASIA = "rahasia-webhook";
function sah(isiMentah, tanda) {
  const harus = createHmac("sha256", RAHASIA).update(isiMentah).digest();
  const asli = Buffer.from(tanda ?? "", "hex");
  return asli.length === harus.length && timingSafeEqual(asli, harus);
}
const isi = '{"id":"ev_1","status":"lunas"}';
const tanda = createHmac("sha256", RAHASIA).update(isi).digest("hex");
console.log(sah(isi, tanda));
console.log(sah(isi.replace("ev_1", "ev_2"), tanda));
```
Pakai isi **mentah**, sebelum `JSON.parse`. Spasi yang berubah sudah membuat tandanya berbeda.
### Aturan menerima webhook
1. Periksa tanda tangan.
2. Simpan kejadiannya dengan id unik. Kalau sudah ada, balas `200` dan berhenti.
3. Balas secepatnya, lalu kerjakan lewat antrean.
4. Jangan mengandalkan urutan. *Dibatalkan* bisa datang sebelum *dibuat*.
```sql
CREATE TABLE kejadian (id text PRIMARY KEY, isi jsonb NOT NULL);
INSERT INTO kejadian VALUES ('ev_1', '{"status": "lunas"}') ON CONFLICT DO NOTHING;
INSERT INTO kejadian VALUES ('ev_1', '{"status": "lunas"}') ON CONFLICT DO NOTHING;
```
```out
INSERT 0 1
INSERT 0 0
```
### Khusus pembayaran
- Status lunas hanya boleh berasal dari webhook yang sah atau dari bertanya ke API pembayaran. Halaman *“terima kasih”* bisa dibuka siapa saja.
- Cocokkan jumlah dan mata uangnya dengan pesanan.
- Buat pengecekan berkala untuk pesanan yang lama menggantung, karena webhook bisa hilang.
- Jangan menyimpan nomor kartu. Serahkan ke penyedia pembayaran.
- Catat setiap perubahan uang sebagai baris baru, jangan menimpa yang lama.
> Untuk mencoba di laptop, pakai terowongan seperti `cloudflared` atau `ngrok`, atau alat baris perintah milik penyedianya.
?? be-webhook-lunas | perbaiki | Webhook yang terlalu percaya | 45
Perbaiki `terima` supaya: kejadian yang id-nya sudah ada di `sudah` diabaikan, dan pesanan hanya menjadi `"lunas"` kalau `kejadian.jumlah` sama dengan `pesanan.total`. Setiap kejadian baru dicatat di `sudah`.
```start
const sudah = new Set();

function terima(kejadian, pesanan) {
  pesanan.status = "lunas";
  pesanan.poin += 10;
}
```
```solve
const sudah = new Set();

function terima(kejadian, pesanan) {
  if (sudah.has(kejadian.id)) return;
  sudah.add(kejadian.id);
  if (kejadian.jumlah !== pesanan.total) return;
  pesanan.status = "lunas";
  pesanan.poin += 10;
}
```
= (() => { const p = { total: 5000, status: "baru", poin: 0 }; terima({ id: "a", jumlah: 5000 }, p); terima({ id: "a", jumlah: 5000 }, p); return [p.status, p.poin]; })() ==> ["lunas",10] :: Kiriman ganda dihitung sekali
= (() => { const p = { total: 5000, status: "baru", poin: 0 }; terima({ id: "b", jumlah: 1 }, p); return p.status; })() ==> "baru" :: Jumlah yang berbeda tidak dianggap lunas
* Dua pemeriksaan, masing-masing dengan `return` lebih awal.
## be-realtime | Data yang datang sendiri | Polling, SSE, dan WebSocket. | 8 | mdn-sse,mdn-ws
Status pesanan berubah dari *dimasak* menjadi *siap*. Bagaimana layar pembeli mengetahuinya?
: Polling :: Klien bertanya setiap beberapa detik. Paling mudah, dan sering cukup.
: Server-Sent Events :: Server mengirim terus lewat satu jawaban HTTP. Satu arah.
: WebSocket :: Sambungan dua arah. Untuk obrolan, permainan, dan mengetik bersama.
### Server-Sent Events
```node
import { createServer } from "node:http";
import { once } from "node:events";

const server = createServer(async (req, res) => {
  res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
  for (const [id, status] of [[1, "dimasak"], [2, "siap"]]) res.write(`id: ${id}\ndata: ${JSON.stringify({ status })}\n\n`);
  res.end();
});
server.listen(3000);
await once(server, "listening");
console.log(await (await fetch("http://localhost:3000")).text());
server.close();
```
Di browser cukup `new EventSource("/pesanan/7/status")`. Kalau putus, browser menyambung lagi dan mengirim `Last-Event-ID`, sehingga server bisa melanjutkan dari yang terakhir.
### WebSocket
```js
import { WebSocketServer } from "ws";

const wss = new WebSocketServer({ port: 8080 });
wss.on("connection", (ws) => {
  ws.on("message", (data) => {
    for (const lain of wss.clients) if (lain !== ws && lain.readyState === lain.OPEN) lain.send(data.toString());
  });
});
```
Yang harus kamu urus sendiri: menyambung ulang, mendeteksi sambungan mati, memeriksa login dan header `Origin`, serta membatasi ukuran pesan.
### Beberapa server
Sabrina tersambung ke server A dan Raihan ke server B. Pesan Sabrina harus sampai ke B. Biasanya lewat **pub/sub** milik Redis: A menerbitkan pesan, lalu semua server meneruskannya ke klien masing-masing.
### Memilih
Mulai dari polling 10 detik. Pindah ke SSE kalau harus terasa langsung. Pakai WebSocket hanya kalau klien juga sering mengirim.
?? be-realtime-format | tulis | Menulis pesan SSE | 35
Tulis `sse(id, data)` yang menghasilkan `id: …`, lalu `data: …` berisi JSON, masing-masing di barisnya sendiri dan ditutup satu baris kosong.
```solve
function sse(id, data) {
  return `id: ${id}\ndata: ${JSON.stringify(data)}\n\n`;
}
```
= sse(3, { status: "siap" }) ==> "id: 3\ndata: {\"status\":\"siap\"}\n\n"
* Baris kosong berarti dua `\n` di akhir.
## be-gaya-api | GraphQL dan gRPC | Pilihan lain selain REST. | 7 | graphql,grpc
REST cocok untuk kebanyakan API. Dua gaya lain menyelesaikan masalah yang lebih khusus.
### GraphQL
Satu alamat, dan klien menyebutkan persis kolom yang dibutuhkan.
```text
query {
  pesanan(id: 7) {
    total
    pelanggan { nama }
    barang { jumlah menu { nama } }
  }
}
```
```json
{ "data": { "pesanan": { "total": 36000, "pelanggan": { "nama": "Sabrina" }, "barang": [{ "jumlah": 2, "menu": { "nama": "Kopi" } }] } } }
```
: Kelebihan :: Satu permintaan untuk banyak data. Bentuknya bertipe jelas.
: Biayanya :: Cache HTTP lebih sulit, mudah terkena N+1, dan query rakus harus dibatasi.
Cocok kalau banyak layar berbeda membutuhkan potongan data yang berbeda-beda.
### gRPC
Bentuk pesannya ditulis di file `.proto`, lalu kode klien dan server dibuat otomatis untuk banyak bahasa.
```text
syntax = "proto3";

service Menu {
  rpc Ambil (Permintaan) returns (Balasan);
}
message Permintaan { int64 id = 1; }
message Balasan { string nama = 1; int64 harga = 2; }
```
: Kelebihan :: Pesannya kecil dan cepat, dan mendukung aliran dua arah.
: Biayanya :: Tidak bisa langsung dipanggil dari browser, dan sulit dibaca dengan mata.
Cocok untuk percakapan antarlayanan di dalam jaringanmu.
> Angka `= 1` adalah nomor kolom, bukan nilainya. Jangan pernah memakai ulang nomor yang sudah dihapus.
### Memilih
Untuk API umum dan aplikasi kecil, mulai dari REST. Ketiganya boleh hidup berdampingan.
?? be-gaya-api-pilih | tulis | Hanya kolom yang diminta | 40
Tulis `ambil(data, kolom)` yang meniru GraphQL satu tingkat: kembalikan objek berisi kolom di array `kolom` saja. Kolom yang tidak ada menyebabkan galat `"Kolom tidak dikenal: …"`.
```solve
function ambil(data, kolom) {
  return Object.fromEntries(kolom.map((k) => {
    if (!Object.hasOwn(data, k)) throw new Error(`Kolom tidak dikenal: ${k}`);
    return [k, data[k]];
  }));
}
```
= ambil({ id: 1, nama: "Kopi", harga: 18000 }, ["nama", "harga"]) ==> {"nama":"Kopi","harga":18000}
= (() => { try { return ambil({ id: 1 }, ["warna"]); } catch (e) { return e.message; } })() ==> "Kolom tidak dikenal: warna"
* `Object.hasOwn(data, k)` memeriksa apakah kolomnya ada.
