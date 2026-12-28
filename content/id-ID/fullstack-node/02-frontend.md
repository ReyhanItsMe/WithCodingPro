# Frontend yang jujur

## fn-halaman | Halaman dan aset statis | HTML untuk struktur, aset dari public, dan cache yang tidak membuat pengguna terjebak versi lama. | 12 | ex-static,mdn-cache,mdn-status
Halaman pertamanya cukup HTML yang bisa dibaca tanpa JavaScript. CSS dan JS adalah peningkatan, bukan syarat untuk melihat menu.
```js
import express from "express";

const app = express();
app.use("/aset", express.static("public/aset", {
  maxAge: "1d",
  setHeaders(res, jalur) {
    if (/\.[0-9a-f]{8,}\.(js|css)$/.test(jalur)) {
      res.setHeader("cache-control", "public, max-age=31536000, immutable");
    }
  },
}));
app.get("/", (req, res) => res.sendFile("index.html", { root: "public" }));
```
: express.static :: Mengirim berkas dari folder yang kamu tunjuk, hanya folder itu.
: nama berkas ber-hash :: `app.8f3a1c2e.js` berubah isinya selalu berubah namanya. Berkas semacam ini aman disimpan browser selama setahun.
: no-cache untuk HTML :: HTML yang disimpan browser harus dicek ulang ke server, supaya rujukan ke berkas baru selalu ditemukan.
: 404 yang jujur :: Alamat yang tidak ada dijawab 404. Mengembalikan HTML untuk semua alamat membuat galat tampil sebagai halaman kosong.
> Di proyek nyata, perintah build seperti Vite memberi nama ber-hash otomatis. Aturan cache-nya tetap dua: aset ber-hash boleh lama, HTML harus segar.

?? fn-halaman-cache | tulis | Memilih cache | 25
Tulis `cacheControl(jalur)`. Berkas JS atau CSS dengan hash panjang: `"public, max-age=31536000, immutable"`. Yang berakhiran `.html` atau tepat `/`: `"no-cache"`. Selainnya `"public, max-age=3600"`.
```solve
function cacheControl(jalur) {
  if (/\.[0-9a-f]{8,}\.(js|css)$/.test(jalur)) return "public, max-age=31536000, immutable";
  if (jalur === "/" || jalur.endsWith(".html")) return "no-cache";
  return "public, max-age=3600";
}
```
= cacheControl("/aset/app.8f3a1c2e.js") ==> "public, max-age=31536000, immutable"
= cacheControl("/") ==> "no-cache"
= cacheControl("/foto-kopi.jpg") ==> "public, max-age=3600"
* Hash yang panjang menandakan berkas itu tidak akan berubah nama.
?? fn-halaman-statis | isi | Melayani folder statis | 20
Lengkapi supaya Express melayani folder `public` sebagai aset statis.
```start
app.use(express.___("public"));
```
```solve
app.use(express.static("public"));
```
~ express.static("public") :: Folder public dilayani sebagai statis
* Pembuatnya bernama static, bukan serve.

## fn-formulir | Formulir yang tetap bekerja tanpa JavaScript | FormData, peningkatan progresif, dan galat di bawah isian. | 14 | mdn-form,mdn-formdata,mdn-validation,mdn-fetch
Formulir yang baik bekerja dua kali: polos dengan HTML, lalu lebih cepat dengan JavaScript. Pengguna tanpa JS tetap bisa memesan, pengguna dengan JS tidak perlu halaman dimuat ulang.
```html
<form id="pesan" method="post" action="/api/pesanan" novalidate>
  <label for="nama">Nama</label>
  <input id="nama" name="nama" autocomplete="name" aria-describedby="g-nama">
  <p class="galat" id="g-nama"></p>
  <button>Kirim pesanan</button>
</form>
```
```js
const form = document.querySelector("#pesan");
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const tombol = form.querySelector("button");
  tombol.disabled = true;
  try {
    const res = await fetch("/api/pesanan", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const data = await res.json().catch(() => null);
    tampilkanGalat(data?.galat ?? {});
  } finally {
    tombol.disabled = false;
  }
});
```
: name pada isian :: `FormData` mengumpulkan menurut `name`, bukan menurut `id`. Isian tanpa `name` tidak ikut terkirim.
: novalidate :: Mematikan pemeriksaan bawaan browser supaya galatmu sendiri yang tampil. Server tetap memeriksa ulang semuanya.
: tombol dimatikan :: Mencegah kiriman ganda dari ketukan kedua. `finally` menghidupkannya lagi walau gagal.
: galat per isian :: Jawaban `422` berisi pesan per kolom, lalu pesan itu ditulis di bawah isian yang bersangkutan.
> Di sisi browser, data dari server selalu diperlakukan sebagai teks. Menulisnya dengan `textContent` mencegah pesan pengguna menjadi skrip jahat di halaman orang lain.

?? fn-formulir-baca | tulis | Membaca isian formulir | 25
Tulis `bacaForm(data)`. Kembalikan `{ nama, isi }` dengan dua nilai itu dirapikan spasi tepinya. Data boleh kosong atau berisi nilai bukan teks.
```solve
function bacaForm(data) {
  const teks = (v) => (typeof v === "string" ? v.trim() : "");
  return { nama: teks(data?.nama), isi: teks(data?.isi) };
}
```
= bacaForm({ nama: " Sabrina ", isi: " Enak! " }) ==> {"nama":"Sabrina","isi":"Enak!"}
= bacaForm({ nama: 5 }) ==> {"nama":"","isi":""} :: Bukan teks menjadi kosong
= bacaForm(undefined) ==> {"nama":"","isi":""} :: Tanpa data tidak berhenti
* Rapikan di satu tempat supaya aturan sama dengan server.
?? fn-formulir-ganda | perbaiki | Kiriman ganda | 20
Fungsi ini dipakai untuk menolak pengiriman kedua selama yang pertama masih berjalan. Perbaiki supaya hanya kiriman pertama yang lolos.
```start
function bolehKirim(sedangBerjalan) {
  return true;
}
```
```solve
function bolehKirim(sedangBerjalan) {
  return !sedangBerjalan;
}
```
= bolehKirim(false) ==> true
= bolehKirim(true) ==> false :: Yang kedua ditolak
* Tombol yang mati dan gerbang ini menahan hal yang sama.

## fn-fetch | Klien API yang tangguh | fetch dengan timeout, JSON aman, dan percobaan ulang hanya untuk yang aman diulang. | 14 | mdn-fetch,mdn-abort,mdn-status
`fetch` tidak punya batas waktu bawaan. Permintaan yang menggantung membuat pengguna menatap layar kosong, jadi pasang timeout dan bentuk galat yang jelas.
```js
async function mintaJSON(url, opsi = {}) {
  const kendali = new AbortController();
  const timer = setTimeout(() => kendali.abort(), 8000);
  try {
    const res = await fetch(url, { ...opsi, signal: kendali.signal });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw { status: res.status, data };
    return data;
  } finally {
    clearTimeout(timer);
  }
}
```
: AbortController :: Memberi sinyal batal. Waktu habis atau pengguna pergi, permintaan dihentikan di tengah jalan.
: res.json().catch :: Badan yang bukan JSON tidak membuat program berhenti. Galatnya tetap terbawa sebagai status.
: throw { status, data } :: Satu bentuk galat untuk semua kegagalan, supaya penangap di atasnya sederhana.
: percobaan ulang :: Hanya untuk permintaan yang aman diulang: GET dan HEAD. POST pesanan yang diulang bisa menjadi dua pesanan.
> Kalau POST harus aman dari pengulangan, kirim kunci idempotency dan biarkan server menolak duplikatnya. Jaringan yang putus bukan alasan untuk menggandakan pesanan.

?? fn-fetch-ulang | tulis | Boleh mencoba lagi | 25
Tulis `bolehUlang(metode, status, percobaan)`. Hanya GET atau HEAD, status 429, 502, 503, atau 504, dan percobaan kurang dari 3.
```solve
function bolehUlang(metode, status, percobaan) {
  const aman = metode === "GET" || metode === "HEAD";
  const sementara = [429, 502, 503, 504].includes(status);
  return aman && sementara && percobaan < 3;
}
```
= bolehUlang("GET", 503, 1) ==> true
= bolehUlang("POST", 503, 1) ==> false :: POST tidak diulang
= bolehUlang("GET", 404, 1) ==> false :: 404 tidak akan berubah
= bolehUlang("GET", 429, 3) ==> false :: Percobaannya sudah habis
* Baca ulang tidak mengubah apa pun, jadi aman dicoba lagi.
?? fn-fetch-pesan | perbaiki | Pesan galat yang berguna | 25
Perbaiki `pesanDari` supaya status penting mendapat pesan sendiri, dan selainnya memakai `data.galat` bila ada.
```start
function pesanDari(status, data) {
  return data?.galat ?? "Terjadi kesalahan";
}
```
```solve
function pesanDari(status, data) {
  const khusus = {
    401: "Masuk dulu untuk melanjutkan",
    403: "Kamu tidak punya izin",
    404: "Yang dicari tidak ada",
    429: "Terlalu cepat, tunggu sebentar",
  };
  return khusus[status] ?? data?.galat ?? "Terjadi kesalahan";
}
```
= pesanDari(401, {}) ==> "Masuk dulu untuk melanjutkan"
= pesanDari(422, { galat: "Nama wajib diisi" }) ==> "Nama wajib diisi"
= pesanDari(500, null) ==> "Terjadi kesalahan"
* Status yang jelas mengalahkan teks umum dari server.
