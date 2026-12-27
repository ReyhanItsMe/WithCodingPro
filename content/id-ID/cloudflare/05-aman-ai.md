# Aman dan AI

## cf-headers | Header keamanan | HSTS, CSP, nosniff, dan referrer-policy dari Worker. | 18 | cf-response,cf-workers

Banyak perlindungan situs adalah header jawaban. Worker bisa menambahkannya ke setiap Response, termasuk jawaban dari aset statis, dalam satu tempat.
```js
export default {
  async fetch(request, env, ctx) {
    const jawaban = await env.ASAL.fetch(request);
    const aman = new Response(jawaban.body, jawaban);

    aman.headers.set("strict-transport-security", "max-age=31536000; includeSubDomains");
    aman.headers.set("x-content-type-options", "nosniff");
    aman.headers.set("referrer-policy", "strict-origin-when-cross-origin");
    aman.headers.set("content-security-policy", "default-src 'self'");

    return aman;
  },
};
```
```out
max-age=31536000; includeSubDomains
nosniff
strict-origin-when-cross-origin
default-src 'self'
```
: new Response(jawaban.body, jawaban) :: Menyalin jawaban asal menjadi Response yang headernya boleh diubah. Header Response asli bersifat read-only.
: strict-transport-security :: HSTS. Browser dipaksa selalu HTTPS selama umur yang ditulis.
: x-content-type-options nosniff :: Browser dilarang menebak jenis isi. Berkas yang dikirim sebagai teks tidak dijalankan sebagai skrip.
: content-security-policy :: default-src 'self' hanya mengizinkan sumber dari domain sendiri. Skrip inline dan CDN luar wajib didaftarkan satu per satu.
: referrer-policy :: Mengatur seberapa banyak alamat asal yang bocor ke tautan keluar.

! Situs rusak sesudah CSP dipasang | Kebijakan terlalu ketat untuk skrip dan gaya yang ada | default-src 'self' menolak semua sumber luar | Daftarkan domain CDN yang dipakai, dan uji CSP mode report-only lebih dulu

?? cf-headers-set | isi | Set header | 20
Lengkapi method-nya supaya header keamanan diset pada aman.headers.
```start
aman.headers.___("x-content-type-options", "nosniff");
```
```solve
aman.headers.set("x-content-type-options", "nosniff");
```
~ aman.headers.set("x-content-type-options", "nosniff") :: Headernya diset dengan set
* Method penambah header-nya bernama set.

?? cf-headers-csp | tulis | Header CSP | 20
Tulis satu baris yang menyetel content-security-policy ke default-src 'self' pada aman.headers.
```start
// Tulis kodemu di bawah ini
```
```solve
aman.headers.set("content-security-policy", "default-src 'self'");
```
~ aman.headers.set("content-security-policy", "default-src 'self'") :: CSP default-src self disetel
* Nama headernya content-security-policy semua huruf kecil.

## cf-turnstile-cek | Turnstile diverifikasi di server | Widget di klien, siteverify di Worker, rahasia di env. | 20 | cf-turnstile,cf-workers

Widget Turnstile di halaman hanya menghasilkan token. Yang menjaga rumahmu adalah pemeriksaan token itu di server lewat endpoint siteverify, dengan rahasia yang tidak pernah tampil di klien.
```html
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
<div class="cf-turnstile" data-sitekey="KUNCI-SITUSMU"></div>
```
```js
async function lolosTurnstile(token, rahasia) {
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret: rahasia, response: token }),
  });
  const data = await res.json();
  return data.success === true;
}

export default {
  async fetch(request, env) {
    if (request.method !== "POST") {
      return new Response("metode salah", { status: 405 });
    }
    const badan = await request.json().catch(() => null);
    const lolos = await lolosTurnstile(badan?.token ?? "", env.TURNSTILE_SECRET);
    if (!lolos) {
      return Response.json({ galat: "turnstile gagal" }, { status: 403 });
    }
    return Response.json({ ok: true });
  },
};
```
```out
{"ok":true}
rahasia-uji
```
: data-sitekey :: Kunci situs publik di widget. Aman terlihat semua orang, memang untuk itu.
: env.TURNSTILE_SECRET :: Rahasia pasangan situs, dipasang dengan wrangler secret put. Tidak pernah ke klien.
: body secret dan response :: Token jawaban formulir dikirim sebagai response. Nama fieldnya persis begitu di siteverify.
: data.success === true :: Hanya true yang lolos. Jawaban gagal, timeout, dan reuse token semuanya false.
: periksa sebelum kerja mahal :: Verifikasi dilakukan sebelum menyimpan data atau memanggil layanan berbayar, supaya bot tidak membakar kuotamu.

! Semua pengiriman ditolak walau widgetnya lolos | Rahasia di env kosong atau tertukar dengan kunci situs | Kunci situs publik tidak bisa memverifikasi apa pun | Pasang rahasia pasangannya dengan wrangler secret put dan baca lewat env

?? cf-turnstile-cek-isi | isi | Periksa success | 20
Lengkapi supaya hanya data.success true yang meloloskan.
```start
return data.___ === true;
```
```solve
return data.success === true;
```
~ data.success === true :: Flag success-nya diperiksa
* Field hasilnya bernama success.

?? cf-turnstile-env | tulis | Verifikasi dari env | 25
Variabel badan sudah berisi JSON formulir di konteks. Tulis satu baris const lolos = await lolosTurnstile(badan?.token ?? "", env.TURNSTILE_SECRET);.
```start
// Tulis kodemu di bawah ini
```
```solve
const lolos = await lolosTurnstile(badan?.token ?? "", env.TURNSTILE_SECRET);
```
~ lolosTurnstile(badan?.token ?? "", env.TURNSTILE_SECRET) :: Token diverifikasi dengan rahasia env
* Rahasianya dibaca dari env.TURNSTILE_SECRET, bukan dari klien.

## cf-ai | Workers AI | env.AI.run, model teks, dan bentuk hasil yang berbeda. | 20 | cf-ai-rest,cf-ai-models,cf-ai-features

**Workers AI** menjalankan model di jaringan Cloudflare lewat binding `AI`. Dari Worker kamu memanggil env.AI.run(model, input), dan bentuk hasilnya bergantung pada modelnya.
```js
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== "/ringkas") {
      return new Response("tidak ada", { status: 404 });
    }

    const { teks } = await request.json().catch(() => ({}));
    if (!teks) {
      return Response.json({ galat: "teks kosong" }, { status: 400 });
    }

    const hasil = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
      prompt: `Ringkas satu kalimat: ${teks}`,
    });
    return Response.json({ ringkasan: hasil.response });
  },
};
```
Atur binding-nya sekali di konfigurasi:
```json
{
    "ai": { "binding": "AI" }
}
```
```out
{"ringkasan":"Kopi hangat siap pagi ini."}
@cf/meta/llama-3.1-8b-instruct
```
: env.AI.run(model, input) :: model adalah id katalog Workers AI, input adalah objek berisi prompt atau data sesuai modelnya.
: hasil.response :: Model teks penghasil jawaban menaruh teksnya di field response. Model lain bisa menaruh di result atau field khusus.
: katalog models berubah :: Id model seperti di contoh bisa diganti versi baru. Periksa katalog model sebelum merilis, jangan hafalkan.
: binding bukan token REST :: Lewat binding tidak ada kunci API yang berkeliaran. Token REST hanya untuk panggilan dari luar Cloudflare.
: biaya per neuron :: Workers AI dihitung dari kerja modelnya. Validasi input sebelum run, seperti teks kosong di atas, menghemat tagihan.

! Galat bentuk hasil AI | Field jawaban modelnya dibaca dari kunci yang salah | Tiap model punya bentuk hasil sendiri | Baca dokumentasi model itu: response, result, atau field khususnya

?? cf-ai-run | isi | Panggil model AI | 20
Lengkapi supaya model dijalankan lewat env.AI.run.
```start
const hasil = await env.AI.___("@cf/meta/llama-3.1-8b-instruct", { prompt });
```
```solve
const hasil = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", { prompt });
```
~ env.AI.run( :: Modelnya dijalankan dengan run
* Method pengjalan model binding-nya bernama run.

?? cf-ai-hasil | tulis | Panggil dan ambil response | 25
Variabel prompt sudah berisi teks. Tulis dua baris: jalankan model llama lewat env.AI.run ke variabel hasil, lalu kembalikan Response.json berisi ringkasan dari hasil.response.
```start
// Tulis kodemu di bawah ini
```
```solve
const hasil = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", { prompt });
return Response.json({ ringkasan: hasil.response });
```
~ env.AI.run( :: Modelnya dijalankan
~ hasil.response :: Teks hasilnya diambil dari response

## cf-statis | Workers Static Assets | Folder public, binding ASSETS, dan fallback Worker. | 18 | cf-assets,cf-workers

**Static Assets** memasang folder HTML, CSS, dan gambar langsung bersama Worker. Berkas yang cocok dilayani Cloudflare tanpa menjalankan kodemu, dan Worker hanya menangani yang tersisa bila diatur begitu.
```js
export default {
  async fetch(request, env) {
    const aset = await env.ASSETS.fetch(request);
    if (aset.status !== 404) return aset;
    return new Response("halaman tidak ada", { status: 404 });
  },
};
```
```json
{
    "assets": {
        "directory": "./public",
        "binding": "ASSETS"
    }
}
```
```out
200 file
404 halaman tidak ada
```
: assets.directory :: Folder yang dipasang apa adanya ke tepi jaringan.
: assets.binding ASSETS :: Nama binding yang muncul sebagai env.ASSETS. Tanpa binding, Worker tidak ikut campur sama sekali.
: env.ASSETS.fetch(request) :: Bertanya ke tumpukan aset statis. Pola di atas adalah fallback manual ala Worker-first.
: _headers dan _redirects :: Berkas khusus di folder aset untuk header dan pengalihan tanpa kode, diwarisi dari Pages.
: run_worker_first :: Pengaturan untuk menjalankan Worker sebelum aset selalu, kebalikan dari bawaan. Baca sebelum memilih.

! Worker tidak pernah terpanggil untuk halaman | Berkas statisnya cocok dan Worker bukan yang pertama | Static Assets melayani yang cocok tanpa menjalankan kode | Atur run_worker_first, atau panggil env.ASSETS.fetch(req) sendiri sebagai fallback

?? cf-statis-fetch | isi | Ambil aset | 20
Lengkapi supaya aset diminta dari env.ASSETS.fetch.
```start
const aset = await env.ASSETS.___(request);
```
```solve
const aset = await env.ASSETS.fetch(request);
```
~ env.ASSETS.fetch(request) :: Asetnya diminta dengan fetch
* Binding aset dipanggil dengan method fetch.

?? cf-statis-config | tulis | Konfigurasi assets | 20
Tulis objek konfigurasi assets dengan directory "./public" dan binding "ASSETS".
```start
// Tulis kodemu di bawah ini
```
```solve
"assets": {
    "directory": "./public",
    "binding": "ASSETS"
}
```
~ "binding": "ASSETS" :: Binding asetnya ASSETS
~ "directory": "./public" :: Folder publiknya
