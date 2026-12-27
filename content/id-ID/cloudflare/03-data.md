# Data di tepi

## cf-kv | Workers KV | get, put, delete, list, dan kesabaran eventually consistent. | 20 | cf-kv-api,cf-kv-how,cf-kv-start

**KV** adalah penyimpanan kunci-nilai global: tulis sekali, terbaca cepat dari mana pun. Harganya, perubahan butuh waktu untuk menyebar ke semua pusat data — namanya eventually consistent.
```js
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/stok/kopi" && request.method === "PUT") {
      await env.STOK.put("kopi", "3", { expirationTtl: 3600 });
      return new Response("tersimpan");
    }

    const stok = await env.STOK.get("kopi");
    return Response.json({ kopi: stok });
  },
};
```
```bash
npx wrangler kv namespace create STOK
npx wrangler kv key put --namespace-id=ID kopi 3
```
```out
tersimpan
{"kopi":"3"}
```
: env.STOK.put(kunci, nilai) :: Menulis teks. Nilai selain teks harus dienkode sendiri, misalnya JSON.stringify.
: expirationTtl: 3600 :: Umur kunci dalam detik, di sini satu jam. Tanpa ttl kunci tidak kedaluwarsa.
: env.STOK.get(kunci) :: Membaca teks, atau null bila kunci tidak ada. Opsi type: "json" membuatkan JSON.parse otomatis.
: delete dan list :: delete(kunci) menghapus. list({ prefix: "kopi" }) memberi semua kunci berawalan tertentu.
: sebaran butuh waktu :: Nilai baru bisa beberapa puluh detik sampai satu menit sebelum terbaca di semua tempat. KV untuk data konfigurasi dan sesi, bukan penghitung uang.

! Nilai baru tidak muncul padahal put berhasil | Pembacanya di kota lain atau cache lamanya hidup | Penyebaran KV memang tidak seketika | Baca ulang setelah jeda, atau pakai D1 dan Durable Objects untuk yang butuh langsung konsisten

?? cf-kv-put | isi | Tulis KV | 20
Lengkapi supaya env.STOK menulis nilai ke kunci kopi.
```start
await env.STOK.___("kopi", "3");
```
```solve
await env.STOK.put("kopi", "3");
```
~ env.STOK.put( "kopi", "3" ) :: Nilainya ditulis dengan put
* Method penulis KV-nya bernama put.

?? cf-kv-get | tulis | Baca KV | 20
Tulis satu baris yang membaca kunci kopi dari env.STOK ke variabel stok dengan await.
```start
// Tulis kodemu di bawah ini
```
```solve
const stok = await env.STOK.get("kopi");
```
~ await env.STOK.get( "kopi" ) :: Kuncinya dibaca dengan get await
* Pembacaan KV selalu async, jadi pakai await.

## cf-d1 | Database D1 | prepare, bind, first, all, dan migrasi. | 22 | cf-d1-api,cf-d1-start,cf-d1-migrations

**D1** adalah SQLite terkelola di jaringan Cloudflare. Kuerinya ditulis SQL biasa, dan selalu lewat prepare lalu bind — bukan ditempel teks.
```js
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/menu") {
      const { results } = await env.DB
        .prepare("SELECT nama, harga FROM menu ORDER BY harga")
        .all();
      return Response.json(results);
    }

    if (url.pathname === "/stok") {
      const baris = await env.DB
        .prepare("SELECT stok FROM menu WHERE nama = ?")
        .bind("kopi")
        .first();
      return Response.json(baris ?? { stok: 0 });
    }

    return Response.json({ galat: "tidak ditemukan" }, { status: 404 });
  },
};
```
```bash
npx wrangler d1 create kedai
npx wrangler d1 migrations apply kedai --local
```
```out
[{"nama":"Teh","harga":10000},{"nama":"Kopi","harga":18000}]
{"stok":3}
```
: prepare(sql) :: Menyiapkan pernyataan bertanda ?. Teks pengguna tidak pernah masuk ke SQL-nya langsung.
: bind("kopi") :: Mengisi tanda ? dengan nilai aman. Inilah penangkal injeksi SQL bawaan D1.
: .all() :: Semua baris menjadi results. .first() satu baris pertama atau null. .run() untuk INSERT, UPDATE, DELETE dan memberi info perubahan.
: batch :: env.DB.batch([stmt1, stmt2]) menjalankan banyak pernyataan sebagai satu transaksi.
: migrations folder :: Berkas SQL bernomor di folder migrations diterapkan dengan perintah di atas. Pakai untuk perubahan skema yang bisa diulang.

! Hasil kueri kosong padahal tabelnya ada | Migrasi belum diterapkan ke database yang dibaca | --local dan jarak jauh adalah dua database berbeda | Jalankan migrations apply untuk lingkungan yang dimaksud, lalu periksa lagi

?? cf-d1-bind | isi | Bind parameter | 20
Lengkapi supaya nilai "kopi" di-bind ke pernyataan D1.
```start
const baris = await env.DB.prepare("SELECT stok FROM menu WHERE nama = ?").___("kopi").first();
```
```solve
const baris = await env.DB.prepare("SELECT stok FROM menu WHERE nama = ?").bind("kopi").first();
```
~ .bind("kopi").first() :: Nilainya di-bind lalu diambil pertama
* Method pengisi tanda tanyanya bind.

?? cf-d1-first | tulis | Ambil satu baris | 20
Variabel env sudah ada. Tulis satu baris yang menampung baris pertama stok kopi ke variabel baris memakai prepare, bind("kopi"), dan first().
```start
// Tulis kodemu di bawah ini
```
```solve
const baris = await env.DB.prepare("SELECT stok FROM menu WHERE nama = ?").bind("kopi").first();
```
~ prepare("SELECT stok FROM menu WHERE nama = ?") :: Pernyataannya disiapkan dengan tanda tanya
~ .bind("kopi").first() :: Di-bind lalu diambil baris pertama

## cf-r2 | Penyimpanan R2 | put, get, head, httpMetadata, dan uang muka objek besar. | 20 | cf-r2-api,cf-r2-start

**R2** menyimpan berkas dan objek besar tanpa biaya keluar data. Dari Worker kamu membaca dan menulis lewat binding bucket, sama sopannya seperti KV tetapi untuk isi berkas.
```js
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/foto" && request.method === "PUT") {
      await env.BERKAS.put("kopi.txt", await request.text(), {
        httpMetadata: { contentType: "text/plain" },
      });
      return new Response("terunggah");
    }

    const objek = await env.BERKAS.get("kopi.txt");
    if (!objek) return new Response("tidak ada", { status: 404 });
    return new Response(await objek.text(), {
      headers: { "content-type": objek.httpMetadata?.contentType ?? "application/octet-stream" },
    });
  },
};
```
```out
terunggah
Halo R2
text/plain
```
: env.BERKAS.put(kunci, isi) :: Menulis objek. Isinya boleh teks, ArrayBuffer, atau stream.
: httpMetadata :: Info penayangan seperti content-type yang ikut tersimpan bersama objek dan dikembalikan saat get.
: env.BERKAS.get(kunci) :: Objek dengan text(), arrayBuffer(), dan blob(). Tidak ada berarti null, beda dengan KV yang memberi teks kosong pada kunci hilang tertentu.
: head dan delete :: head(kunci) memeriksa metadata tanpa mengunduh isi. delete(kunci) menghapus objek.
: jangan publikkan sembarangan :: Bucket privat secara bawaan. Menyalakannya ke publik berarti aturan aksesmu yang menjaga, bukan R2-nya.

! Objek terunduh tetapi tampilannya rusak | content-type-nya salah atau tidak diset | httpMetadata tidak diberikan saat put | Set contentType yang benar saat put, atau perbaiki dari header jawaban saat get

?? cf-r2-put | isi | Simpan objek | 20
Lengkapi supaya env.BERKAS.put menyimpan isi ke kunci kopi.txt.
```start
await env.BERKAS.___("kopi.txt", isi);
```
```solve
await env.BERKAS.put("kopi.txt", isi);
```
~ env.BERKAS.put( "kopi.txt", isi ) :: Objeknya ditulis dengan put
* Method penulis R2-nya bernama put.

?? cf-r2-get | tulis | Baca objek | 25
Tulis dua baris: ambil objek kopi.txt dari env.BERKAS ke variabel objek, lalu kembalikan 404 teks "tidak ada" bila objeknya null.
```start
// Tulis kodemu di bawah ini
```
```solve
const objek = await env.BERKAS.get("kopi.txt");
if (!objek) return new Response("tidak ada", { status: 404 });
```
~ await env.BERKAS.get( "kopi.txt" ) :: Objeknya diambil dengan get
~ if (!objek) return new Response("tidak ada", { status: 404 }); :: Tidak ada dijawab 404

## cf-queue | Queues | Produsen send, konsumen batch, ack, dan retry. | 20 | cf-queue-handler,cf-queues-start,cf-queues-config

**Queues** memisahkan datangnya pekerjaan dari pengerjaannya. Produsen mengirim pesan, konsumen menerima berkelompok lewat handler queue, dan pesan yang gagal boleh dicoba lagi.
```js
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/pesan" && request.method === "POST") {
      const badan = await request.json();
      await env.ANTRE.send({ jenis: "pesan-baru", isi: badan.isi });
      return Response.json({ terkirim: true });
    }
    return new Response("ok");
  },

  async queue(batch, env) {
    for (const pesan of batch.messages) {
      if (pesan.body.jenis === "pesan-baru") {
        await env.STOK.put(pesan.id, pesan.body.isi);
      }
      pesan.ack();
    }
  },
};
```
```json
{
  "queues": {
    "producers": [{ "binding": "ANTRE", "queue": "pesan" }],
    "consumers": [{ "queue": "pesan", "max_batch_size": 10 }]
  }
}
```
```out
{"terkirim":true}
kopi
```
: env.ANTRE.send(isi) :: Produsen mengirim satu pesan yang langsung dijawab terkirim, pekerjaannya dikerjakan belakangan.
: sendBatch :: Mengirim banyak pesan dalam satu panggilan, untuk pekerjaan menumpuk.
: batch.messages :: Pesan datang berkelompok sampai max_batch_size. pesan.body adalah isi yang dikirim produsen.
: pesan.ack() :: Menandai pesan beres. Tanpa ack, pesan dikirim ulang — pengiriman Queues bersifat at-least-once, jadi konsumen wajib idempotent.
: pesan.retry() :: Meminta pengiriman ulang dengan jeda. Pesan yang selalu gagal akhirnya masuk dead letter queue bila diatur.
Konsumen yang menyimpan dua kali untuk pesan yang sama adalah bug klasik at-least-once. Simpan dengan kunci pesan.id seperti contoh, supaya pengiriman ulang menimpa nilai yang sama.

?? cf-queue-send | isi | Kirim pesan | 20
Lengkapi supaya produsen mengirim objek pesan-baru lewat env.ANTRE.
```start
await env.ANTRE.___({ jenis: "pesan-baru", isi: badan.isi });
```
```solve
await env.ANTRE.send({ jenis: "pesan-baru", isi: badan.isi });
```
~ env.ANTRE.send({ jenis: "pesan-baru", isi: badan.isi }) :: Pesannya dikirim dengan send
* Method pengirim pesan antreannya bernama send.

?? cf-queue-ack | tulis | Konsumen ack | 25
Tulis handler queue(batch, env) yang untuk tiap pesan di batch.messages menyimpan isi ke env.STOK dengan kunci pesan.id lalu memanggil pesan.ack().
```start
// Tulis kodemu di bawah ini
```
```solve
async queue(batch, env) {
  for (const pesan of batch.messages) {
    await env.STOK.put(pesan.id, pesan.body.isi);
    pesan.ack();
  }
}
```
~ async queue( batch, env ) { :: Handler konsumennya dibuka
~ pesan.body.isi :: Isi pesannya dibaca dari body
~ pesan.ack() :: Pesannya diakui sesudah tersimpan
