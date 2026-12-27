# Jantung Worker

## cf-request | Request dan URL | method, URL, headers, cf, dan membaca badan JSON. | 18 | cf-request,cf-fetch-handler

Setiap Worker menerima objek `Request` yang sama bentuknya dengan Request di browser, ditambah properti khusus Cloudflare. Dari sinilah seluruh keputusanmu dimulai.
```js
export default {
  async fetch(request) {
    const url = new URL(request.url);
    const menu = request.headers.get("x-menu") ?? "semua";
    const agen = request.headers.get("user-agent") ?? "";
    const jenis = agen.includes("Makanan") ? "aplikasi" : "browser";

    let badan = null;
    if (request.method === "POST") {
      badan = await request.json().catch(() => null);
    }

    return Response.json({
      metode: request.method,
      jalur: url.pathname,
      menu,
      jenis,
      badan,
    });
  },
};
```
```out
{"metode":"POST","jalur":"/api/pesan","menu":"teh","jenis":"aplikasi","badan":{"pesan":"kopi"}}
```
: request.method :: Cara permintaan dalam huruf besar: GET, POST, PUT, dan seterusnya.
: new URL(request.url) :: Memecah alamat menjadi pathname, searchParams, dan bagian lain. Membaca potongan alamat dengan split manual mudah salah.
: headers.get("x-menu") :: Header dibaca tanpa peduli huruf besar-kecil. Header yang tidak ada memberi null, jadi ?? memberi cadangan.
: request.json() :: Membaca badan permintaan sebagai JSON. Badan hanya bisa dibaca satu kali, dan .catch memberi null bila isinya bukan JSON.
: request.cf :: Properti khusus Cloudflare: colo pusat data yang melayani, negara, dan sifat permintaan. Berguna untuk mencatat lokasi tanpa memantau IP mentah.

! Badan JSON gagal dibaca | request.json() dipanggil dua kali atau badannya bukan JSON | Badan adalah stream sekali jalan | Baca sekali ke variabel, tangani kegagalannya dengan .catch atau try

?? cf-request-get | isi | Baca header | 20
Lengkapi supaya header x-menu dibaca dari request.headers.
```start
const menu = request.headers.___("x-menu");
```
```solve
const menu = request.headers.get("x-menu");
```
~ request.headers.get( "x-menu" ) :: Header x-menu dibaca dengan get
* Method pembaca headernya bernama get.

?? cf-request-badan | tulis | Baca badan POST | 25
Tulis blok if yang membaca badan JSON hanya untuk permintaan POST memakai await request.json().catch(() => null).
```start
// Tulis kodemu di bawah ini
```
```solve
if (request.method === "POST") {
  badan = await request.json().catch(() => null);
}
```
~ request.method === "POST" :: Hanya POST yang badannya dibaca
~ await request.json().catch(() => null) :: Badannya dibaca sekali dengan cadangan null

## cf-response | Response | Response.json, status, header, dan redirect. | 18 | cf-response,cf-fetch-handler

Worker menjawab dengan `Response`. Tiga bentuk yang paling sering dipakai: teks biasa, JSON lewat Response.json, dan pengalihan lewat Response.redirect.
```js
export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname === "/") {
      return new Response("Kedai siap", {
        headers: { "content-type": "text/plain; charset=utf-8", "x-kedai": "1" },
      });
    }
    if (url.pathname === "/menu") {
      return Response.json([{ nama: "Kopi", harga: 18000 }], {
        headers: { "x-kedai": "1" },
      });
    }
    if (url.pathname === "/lama") {
      return Response.redirect("https://kedai.example/menu", 301);
    }
    return new Response(JSON.stringify({ galat: "tidak ada" }), {
      status: 404,
      headers: { "content-type": "application/json" },
    });
  },
};
```
```out
200 Kedai siap
200 [{"nama":"Kopi","harga":18000}]
301 https://kedai.example/menu
```
: new Response("teks", { headers }) :: Jawaban teks dengan header tambahan. content-type menentukan cara klien membaca badan.
: Response.json(objek) :: Membuat jawaban JSON dengan content-type yang benar otomatis. Opsi kedua menerima status dan header tambahan.
: Response.redirect(alamat, 301) :: Pengalihan permanen 301 atau sementara 302. Alamat tujuan harus absolut.
: status bawaan 200 :: Response tanpa status berarti berhasil. 404, 500, dan seterusnya ditulis eksplisit di opsi.
: header huruf kecil :: Nama header selalu dibandingkan tanpa peduli huruf, tetapi konvensi menuliskannya huruf kecil semua.

! Badan jawaban kosong padahal statusnya benar | Response.json diberi string yang sudah jadi JSON | Objeknya terenkripsi dua kali menjadi teks bertanda kutip | Beri objeknya langsung, biarkan Response.json yang mengenkode

?? cf-response-json | isi | Jawaban JSON | 20
Lengkapi supaya jawaban dibuat dengan Response.json.
```start
return Response.___({ ada: true });
```
```solve
return Response.json({ ada: true });
```
~ Response.json({ ada: true }) :: Jawabannya JSON
* Pembuat jawaban JSON-nya Response.json.

?? cf-response-404 | tulis | Jawaban 404 | 20
Tulis satu baris return yang menjawab teks "Tidak ada" dengan status 404.
```start
// Tulis kodemu di bawah ini
```
```solve
return new Response("Tidak ada", { status: 404 });
```
~ new Response( "Tidak ada", { status: 404 } ) :: Status 404-nya dipasang

## cf-routing | Routing pola | Tabel rute regex, dispatch method, dan 404 JSON. | 20 | cf-routes,cf-fetch-handler

Tanpa framework pun Worker bisa rapi: daftar rute berisi pola dan penangannya, lalu satu loop mencari yang cocok. Ini pola yang sama yang dipakai router kecil mana pun.
```js
const rute = [
  {
    metode: "GET",
    pola: /^\/menu\/(\d+)$/,
    tangani: (m) => Response.json({ id: m[1] }),
  },
  {
    metode: "GET",
    pola: /^\/$/,
    tangani: () => new Response("beranda"),
  },
];

export default {
  async fetch(request) {
    const url = new URL(request.url);
    for (const r of rute) {
      if (r.metode !== request.method) continue;
      const m = url.pathname.match(r.pola);
      if (m) return r.tangani(m);
    }
    return Response.json({ galat: "tidak ditemukan" }, { status: 404 });
  },
};
```
```out
200 {"id":"42"}
404 {"galat":"tidak ditemukan"}
200 beranda
```
: pola: /^\/menu\/(\d+)$/ :: Regex untuk alamat /menu/42. Kurung tangkap pertama menjadi m[1].
: r.metode !== request.method :: Cara yang berbeda dilewati, jadi POST ke /menu/42 jatuh ke 404.
: urutan daftar penting :: Rute pertama yang cocok menang. Taruh pola khusus sebelum pola umum.
: tangani(m) :: Hasil match diserahkan ke penangannya, lengkap dengan tangkapan regex-nya.
: 404 JSON di akhir :: Satu jawaban galat yang konsisten untuk semua alamat yang tidak terdaftar.

! Rute khusus selalu kalah oleh rute umum | Urutan tabel rutenya terbalik | Pencocokan berhenti pada yang pertama cocok | Taruh pola yang paling khusus di urutan paling atas

?? cf-routing-match | isi | Cocokkan pola | 20
Lengkapi supaya pathname dicocokkan dengan pola r memakai match.
```start
const m = url.pathname.___(r.pola);
```
```solve
const m = url.pathname.match(r.pola);
```
~ url.pathname.match(r.pola) :: Polanya dicocokkan dengan match
* Pencocok regex pada string bernama match.

?? cf-routing-loop | tulis | Loop rute | 25
Tulis loop for const r of rute yang melewati rute yang metodenya berbeda dengan request.method memakai continue.
```start
// Tulis kodemu di bawah ini
```
```solve
for (const r of rute) {
  if (r.metode !== request.method) continue;
}
```
~ for (const r of rute) { :: Loop rutenya berjalan
~ r.metode !== request.method :: Metode yang berbeda dilewati

## cf-handler | Tiga jenis handler | fetch, scheduled, dan queue dalam satu modul. | 18 | cf-fetch-handler,cf-scheduled,cf-queue-handler

Satu berkas Worker boleh mengekspor banyak handler. `fetch` untuk permintaan HTTP, `scheduled` untuk cron, dan `queue` untuk pesan antrean — semuanya properti objek default yang sama.
```js
export default {
  async fetch() {
    return new Response("hidup");
  },

  async scheduled(controller, env, ctx) {
    ctx.waitUntil(env.ANTRE.send({ tipe: "bersih", cron: controller.cron }));
  },

  async queue(batch, env) {
    for (const pesan of batch.messages) {
      pesan.ack();
    }
  },
};
```
```out
hidup
bersih 0 3 * * *
diack 2
```
: async fetch() :: Handler utama untuk lalu lintas HTTP dan WebSocket.
: scheduled(controller, env, ctx) :: Handler cron. controller.cron berisi pola jadwal yang menembak, controller.scheduledTime berisi waktu kejadiannya.
: ctx.waitUntil(janji) :: Menjadwalkan pekerjaan sesudah jawaban selesai. Tanpa ini, runtime boleh berhenti sebelum pekerjaan selesai.
: async queue(batch, env) :: Handler konsumen antrean. batch.messages adalah daftar pesan yang datang bersama.
: pesan.ack() :: Menandai satu pesan selesai. Pesan yang tidak diack akan dicoba lagi pengirimannya.

! Pekerjaan latar hilang sesekali | Janji tidak dibungkus ctx.waitUntil | Runtime mengakhiri isolate sesudah jawaban terkirim | Bungkus pekerjaan sesudah respons dengan ctx.waitUntil

?? cf-handler-wait | isi | waitUntil | 20
Lengkapi supaya pengiriman antrean dijadwalkan hidup sesudah jawaban dengan waitUntil.
```start
ctx.___(env.ANTRE.send({ tipe: "bersih" }));
```
```solve
ctx.waitUntil(env.ANTRE.send({ tipe: "bersih" }));
```
~ ctx.waitUntil(env.ANTRE.send({ tipe: "bersih" })) :: Kerja sesudah responsnya dijadwalkan
* Method penundanya ctx.waitUntil.

?? cf-handler-queue | tulis | Handler queue ack | 25
Tulis handler queue yang mengakui tiap pesan: async queue(batch) lalu loop batch.messages memanggil pesan.ack().
```start
// Tulis kodemu di bawah ini
```
```solve
async queue(batch) {
  for (const pesan of batch.messages) {
    pesan.ack();
  }
}
```
~ async queue( batch ) { :: Handler queue-nya dibuka
~ pesan.ack() :: Tiap pesan diakui

## cf-env | env dan bindings | Variabel biasa, rahasia, dan binding di parameter kedua. | 18 | cf-bindings,cf-secrets,cf-wrangler-config

Parameter kedua `fetch(request, env, ctx)` adalah seluruh dunia luar Worker-mu: variabel konfigurasi, rahasia, dan binding ke KV, D1, R2, antrean, dan AI. Namanya ditentukan konfigurasi, bukan kodemu.
```js
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/pengaturan") {
      return Response.json({
        mode: env.MODE ?? "produksi",
        punyaKunci: Boolean(env.KUNCI),
        punyaKV: Boolean(env.STOK),
      });
    }
    return new Response("ok");
  },
};
```
```bash
npx wrangler secret put KUNCI
npx wrangler dev
```
```out
{"mode":"dev","punyaKunci":true,"punyaKV":true}
```
Variabel lokal untuk wrangler dev dibaca dari berkas `.dev.vars`, yang wajib masuk `.gitignore`.
: env.MODE dari vars :: Nilai teks biasa di konfigurasi. Aman dibaca siapa pun, cocok untuk nama lingkungan.
: env.KUNCI dari secret :: Rahasia tidak pernah ditulis di konfigurasi teks. Ia dipasang dengan wrangler secret put dan tidak bisa dibaca balik.
: env.STOK dari binding :: Binding KV bernama STOK di konfigurasi muncul sebagai env.STOK yang siap dipanggil.
: Boolean(env.KUNCI) :: Cara aman melaporkan keberadaan rahasia tanpa membocorkan isinya. Jangan pernah mengembalikan rahasia ke klien.
: .dev.vars lokal :: Untuk komputer sendiri, tulis pasangan nama=nilai di .dev.vars. Berkas ini tidak ikut terpasang.

! Rahasia terbaca di cabang repo | Kunci ditulis langsung di kode atau konfigurasi | Kode terpasang dan terlihat semua yang punya akses repo | Pindah ke wrangler secret put, baca lewat env setiap kali perlu

?? cf-env-mode | isi | Baca env.MODE | 20
Lengkapi supaya mode dibaca dari env.MODE dengan cadangan "produksi".
```start
mode: env.___ ?? "produksi",
```
```solve
mode: env.MODE ?? "produksi",
```
~ env.MODE ?? "produksi" :: Mode dibaca dari env dengan cadangan
* Nama variabelnya MODE seperti tertulis di konfigurasi.

?? cf-env-rahasia | tulis | Tolak bila kunci kosong | 25
Tulis dua baris: bila env.KUNCI kosong kembalikan Response "Belum diatur" status 500. Logika sesudahnya tidak perlu ditulis.
```start
// Tulis kodemu di bawah ini
```
```solve
if (!env.KUNCI) return new Response("Belum diatur", { status: 500 });
```
~ if (!env.KUNCI) return new Response("Belum diatur", { status: 500 }); :: Kunci kosong ditolak dengan 500
