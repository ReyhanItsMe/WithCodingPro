# Kemampuan platform

## cf-cache-api | Cache API | caches.default, match, put, clone, dan waitUntil. | 20 | cf-cache-api,cf-cache-rules

Di luar aturan cache dasbor, Worker bisa menyimpan jawaban sendiri lewat **Cache API**. Polanya selalu sama: cocokkan kunci, jawab dari cache bila ada, atau buat jawaban asal lalu simpan.
```js
export default {
  async fetch(request, env, ctx) {
    const cache = caches.default;
    const kunci = new Request("https://kedai.example/api/menu");

    const tersimpan = await cache.match(kunci);
    if (tersimpan) return tersimpan;

    const jawaban = Response.json([{ nama: "Kopi", harga: 18000 }], {
      headers: { "cache-control": "public, max-age=60" },
    });
    ctx.waitUntil(cache.put(kunci, jawaban.clone()));
    return jawaban;
  },
};
```
```out
[{"nama":"Kopi","harga":18000}]
[{"nama":"Kopi","harga":18000}]
isi cache 1
```
: cache.match(kunci) :: undefined bila belum tersimpan. Kunci boleh Request lain, yang dilihat alamat dan caranya.
: jawaban.clone() :: Badan Response hanya bisa dibaca satu kali. Clone memberi satu salinan untuk cache dan satu untuk klien.
: ctx.waitUntil(cache.put(...)) :: Penyimpanan selesai belakangan tanpa menahan jawaban pertama. Tanpa waitUntil, put boleh putus di tengah.
: cache-control menentukan umur :: Objek yang tidak cacheable, misalnya private atau no-store, ditolak put secara diam-diam.
: aturan dasbor vs API :: Cache Rules mengatur lalu lintas yang melewati Cloudflare dari dasbor. Cache API diatur kodemu sendiri.

! Cache selalu kosong padahal put dipanggil | Header cache-control-nya melarang simpan | private, no-store, dan max-age=0 tidak bisa disimpan | Atur cache-control yang boleh disimpan, atau periksa headernya sebelum put

?? cf-cache-match | isi | Match cache | 20
Lengkapi supaya cache dicocokkan dengan kunci memakai match.
```start
const tersimpan = await cache.___(kunci);
```
```solve
const tersimpan = await cache.match(kunci);
```
~ cache.match(kunci) :: Kuncinya dicocokkan dengan match
* Method pencocok cache-nya bernama match.

?? cf-cache-put | tulis | Simpan dengan clone | 25
Tulis satu baris yang menyimpan clone jawaban ke kunci lewat ctx.waitUntil(cache.put(kunci, jawaban.clone())).
```start
// Tulis kodemu di bawah ini
```
```solve
ctx.waitUntil(cache.put(kunci, jawaban.clone()));
```
~ ctx.waitUntil(cache.put(kunci, jawaban.clone())) :: Clone-nya disimpan lewat waitUntil
* Salinannya jawaban.clone() yang disimpan, bukan aslinya.

## cf-cron | Cron triggers | Jadwal lima field UTC dan handler scheduled. | 18 | cf-cron,cf-scheduled

**Cron triggers** menembakkan handler scheduled pada jadwal yang kamu tulis. Cocok untuk membersihkan data lama, menarik laporan, dan pekerjaan antrean berkala.
```js
const BERSIH = "0 3 * * *";

export default {
  async scheduled(controller, env, ctx) {
    if (controller.cron !== BERSIH) return;
    ctx.waitUntil(env.ANTRE.send({ tipe: "bersih", cron: controller.cron }));
  },
};
```
```json
{
    "triggers": {
        "crons": ["0 3 * * *"]
    }
}
```
```out
terkirim bersih 0 3 * * * 1
```
: "0 3 * * *" :: Menit 0, jam 3, setiap hari, setiap bulan, setiap hari dalam seminggu. Urutannya menit jam tanggal bulan hari.
: semua jadwal UTC :: Tidak ada zona waktu lokal di cron Cloudflare. Jam 3 UTC adalah jam 10 pagi di Jakarta.
: controller.cron :: Pola jadwal yang menembak ini, berguna bila satu Worker punya banyak cron.
: controller.scheduledTime :: Waktu kejadian terjadwal dalam milidetik sejak epoch, untuk mencatat keterlambatan.
: handler scheduled berbeda :: Cron tidak melewati handler fetch sama sekali. Request HTTP tidak pernah tiba di pekerjaan ini.

! Pekerjaan jalan pada jam yang salah | Zona waktu lokal diasumsikan | Cron selalu dibaca sebagai UTC | Konversikan jam Jakarta ke UTC lebih dulu, jam 10 di Jakarta adalah jam 3 UTC

?? cf-cron-config | isi | Jadwal di konfigurasi | 20
Lengkapi supaya cron terdaftar untuk pola "0 3 * * *" di bagian triggers.
```start
{
  "triggers": {
    "crons": [___]
  }
}
```
```solve
{
  "triggers": {
    "crons": ["0 3 * * *"]
  }
}
```
~ "crons": ["0 3 * * *"] :: Pola cron-nya terdaftar
* Pola jam tiga pagi hariannya "0 3 * * *".

?? cf-cron-scheduled | tulis | Guard cron | 25
Tulis dua baris handler scheduled: bila controller.cron bukan BERSIH langsung pulang, selainnya jadwalkan env.ANTRE.send({ tipe: "bersih", cron: controller.cron }) dengan ctx.waitUntil.
```start
// Tulis kodemu di bawah ini
```
```solve
if (controller.cron !== BERSIH) return;
ctx.waitUntil(env.ANTRE.send({ tipe: "bersih", cron: controller.cron }));
```
~ controller.cron !== BERSIH) :: Jadwal lain dilewati
~ ctx.waitUntil(env.ANTRE.send({ tipe: "bersih", cron: controller.cron })) :: Pekerjaannya dijadwalkan hidup

## cf-durable | Durable Objects | Satu objek per nama, storage, dan stub RPC. | 22 | cf-do-what,cf-do-start,cf-do-rules

**Durable Objects** adalah satu instance yang hidup untuk satu identitas, dengan storage sendiri dan jaminan hanya satu yang berjalan pada satu waktu untuk identitas itu. Penghitung, sesi permainan, dan dokumen kolaboratif adalah rumah alaminya.
```js
export class Penghitung {
  constructor(ctx, env) {
    this.ctx = ctx;
  }

  async tambah() {
    const sekarang = (await this.ctx.storage.get("hitung")) ?? 0;
    const baru = sekarang + 1;
    await this.ctx.storage.put("hitung", baru);
    return baru;
  }
}

export default {
  async fetch(request, env) {
    const id = env.PENGHITUNG.idFromName("kedai");
    const stub = env.PENGHITUNG.get(id);
    const hitung = await stub.tambah();
    return Response.json({ hitung });
  },
};
```
```out
{"hitung":1}
{"hitung":2}
```
: idFromName("kedai") :: Identitas bernama. Nama yang sama selalu memberi objek yang sama, nama lain objek lain.
: env.PENGHITUNG.get(id) :: Pintu masuk ke satu instance, disebut stub. Stub-nya tinggal di jaringan Cloudflare, bukan di proses Worker pemanggil.
: method RPC tambah() :: Cara modern memanggil Durable Object: panggil method kelasnya langsung. Cara lama lewat stub.fetch dan handler fetch di kelas.
: ctx.storage get dan put :: Storage persisten khusus instance itu. Nilainya hidup lebih lama dari Worker mana pun yang memanggilnya.
: satu per satu per identitas :: Semua panggilan ke identitas yang sama berjalan bergantian tanpa race. Penghitung di atas tidak butuh mutex.
Atur kelasnya di konfigurasi: durable_objects bindings dengan name PENGHITUNG dan class_name Penghitung. Migrasi pertama untuk kelas baru ditulis sebagai new_sqlite_classes pada proyek yang memakai SQLite storage.

! Dua penghitung untuk satu kedai | Nama identitasnya berbeda-beda tiap panggilan | idFromName("kedai") dan idFromName("Kedai") adalah dua objek | Pakai satu nama identitas yang konsisten persis hurufnya

?? cf-do-id | isi | idFromName | 20
Lengkapi supaya identitas kedai diambil dengan idFromName.
```start
const id = env.PENGHITUNG.___("kedai");
```
```solve
const id = env.PENGHITUNG.idFromName("kedai");
```
~ env.PENGHITUNG.idFromName("kedai") :: Identitasnya dibuat dari nama kedai
* Method pembuat identitas bernama idFromName.

?? cf-do-stub | tulis | Ambil stub | 20
Variabel env sudah ada. Tulis dua baris: buat id kedai dengan idFromName, lalu ambil stub-nya dengan env.PENGHITUNG.get(id).
```start
// Tulis kodemu di bawah ini
```
```solve
const id = env.PENGHITUNG.idFromName("kedai");
const stub = env.PENGHITUNG.get(id);
```
~ env.PENGHITUNG.get(id) :: Stubnya diambil dari identitasnya
* Method pengambil instance bernama get.

## cf-pages | Pages dan Functions | Satu berkas satu rute, context, params, dan _routes.json. | 20 | cf-pages-guide,cf-pages-functions,cf-pages-routing,cf-pages-context

**Pages** memasang situs statis dari Git atau unggahan, dan folder `functions` mengubahnya menjadi aplikasi penuh: satu berkas menjadi satu rute, tanpa server sendiri.
```js
export async function onRequestGet(context) {
  const { env, params } = context;
  const nama = params.nama ?? "semua";
  return Response.json({ nama, mode: env.MODE ?? "produksi" });
}
```
```out
{"nama":"kopi","mode":"dev"}
```
Berkas itu tinggal di `functions/api/menu/[nama].js`. Peta berkasnya:
- functions/index.js menjadi alamat /
- functions/api/kopi.js menjadi alamat /api/kopi
- functions/api/menu/[nama].js menjadi alamat /api/menu/isi-nama
- functions/api/menu/index.js menjadi alamat /api/menu
Berkas `_routes.json` di folder functions mengatur rute mana yang benar-benar menjalankan Function:
```json
{
    "version": 1,
    "include": ["/api/*"],
    "exclude": []
}
```
: onRequestGet :: Nama ekspor menentukan cara HTTP. onRequestPost, onRequestPut, dan onRequest untuk semua cara.
: context.params :: Potongan [nama] dari alamat masuk sebagai params.nama.
: context.env :: Binding yang sama seperti Worker, tertulis di konfigurasi Pages atau wrangler.
: context.next() :: Meneruskan ke aset statis berikutnya, berguna untuk membungkus halaman biasa.
: _routes.json bukan dekorasi :: Tanpa aturan include yang cocok, Function tidak dijalankan untuk aset statis. Sisanya dilayani langsung dari tepi tanpa biaya fungsi.

! Function tidak pernah jalan padahal berkasnya ada | _routes.json tidak mencakup rutenya | Pages melewati Function dan langsung melayani aset | Tambahkan pola rutenya ke include di _routes.json

?? cf-pages-get | isi | onRequestGet | 20
Lengkapi nama ekspornya supaya hanya GET yang ditangani.
```start
export async function onRequest___(context) {
```
```solve
export async function onRequestGet(context) {
```
~ onRequestGet(context) :: Penangan GET-nya diekspor
* Cara HTTP ditulis menempel sesudah onRequest.

?? cf-pages-params | tulis | Baca params nama | 20
Tulis satu baris yang membaca params.nama dengan cadangan "semua" ke variabel nama.
```start
// Tulis kodemu di bawah ini
```
```solve
const nama = params.nama ?? "semua";
```
~ params.nama ?? "semua" :: Parameter jalurnya dibaca dengan cadangan
