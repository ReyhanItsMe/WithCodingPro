# Mutu dan rilis

## fn-uji | Menguji aplikasi utuh | Unit untuk aturan kecil, integrasi untuk rute, database yang terisolasi. | 15 | nd-test,supertest,ex-galat
Aplikasi fullstack punya dua lapis kebenaran: aturan kecil benar di unit, dan rute benar-benar menjawab di integrasi. Keduanya murah karena `buatApp` menerima penyimpanan tiruan.
```js
import test from "node:test";
import assert from "node:assert/strict";

test("pesanan kosong ditolak dengan 422", async (t) => {
  const server = buatApp(simpananTiruan()).listen(0);
  t.after(() => server.close());
  await new Promise((r) => server.once("listening", r));
  const alamat = `http://127.0.0.1:${server.address().port}`;

  const res = await fetch(`${alamat}/api/pesanan`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ nama: "", menuId: 0, jumlah: 0 }),
  });
  assert.equal(res.status, 422);
  assert.equal((await res.json()).galat.nama, "Nama wajib diisi, paling panjang 60 huruf.");
});
```
: unit test :: Memanggil `periksaPesanan` langsung. Cepat dan tepat menunjukkan baris aturan yang rusak.
: integrasi :: Menyalakan aplikasi sungguhan di port kosong dan berbicara lewat HTTP. Urutan middleware ikut teruji.
: simpanan tiruan :: Objek dengan method yang sama seperti repository asli. Tes tidak menyentuh database betulan.
: isolasi :: Tiap tes mendapat aplikasi dan simpanan baru. Tes yang bergantung urutan jalan akan rusak acak.
> `listen(0)` meminta port kosong mana pun. Tes yang memakai port tetap akan bentrok dengan server yang sedang berjalan.

?? fn-uji-alamat | tulis | Alamat uji dari server | 20
Tulis `alamatUji(server)`. Hasilnya alamat HTTP di 127.0.0.1 dengan port dari `server.address().port`.
```solve
function alamatUji(server) {
  return `http://127.0.0.1:${server.address().port}`;
}
```
= alamatUji({ address: () => ({ port: 49152 }) }) ==> "http://127.0.0.1:49152"
* Port kosong yang diberikan sistem dibaca dari address().
?? fn-uji-port | isi | Port kosong dan penutup rapi | 20
Lengkapi tes integrasi: server mendengar di port kosong lalu ditutup sesudah tes dengan `t.after`.
```start
const server = buatApp(simpananTiruan()).___(0);
t.after(() => server.___());
```
```solve
const server = buatApp(simpananTiruan()).listen(0);
t.after(() => server.close());
```
~ listen(0) :: Port kosong diminta sistem
~ server.close() :: Servernya ditutup sesudah tes
* Port tetap adalah sumber bentrok antar-tes.

## fn-rilis | Rilis dan operasi | Satu proses sehat: header aman, healthcheck, log, berhenti anggun, HTTPS di depan. | 16 | helmet,ex-aman,ex-tutup,docker,nd-test
Materi selesai bukan aplikasi selesai. Bagian ini memastikan server yang berjalan bisa dipercaya, diamati, dan dimatikan dengan rapi.
```js
import helmet from "helmet";
import rateLimit from "express-rate-limit";

app.use(helmet());
app.use("/api", rateLimit({ windowMs: 60000, limit: 120 }));
app.get("/sehat", (req, res) => res.json({ siap: true }));

const server = buatApp(simpanan).listen(port);
process.on("SIGTERM", () => {
  server.close(() => process.exit(0));
});
```
```bash
NODE_ENV=production npm start
curl -fsS https://kedai.example/sehat
```
: helmet :: Paket header keamanan: HSTS, nosniff, dan kawan-kawan dalam satu baris. Header ini dilayani browser, bukan servermu.
: rate limit :: Membatasi percobaan per alamat. Login dan kiriman formulir adalah yang paling sering disalahgunakan.
: /sehat :: Healthcheck ringan tanpa query database. Penjaga proses membacanya untuk tahu server masih hidup.
: berhenti anggun :: SIGTERM menutup server dulu, membiarkan permintaan berjalan selesai, baru keluar. Mematikan paksa memotong jawaban di tengah.
: production :: `NODE_ENV=production` mematikan rincian galat untuk pengunjung. Jejak lengkap tetap masuk log server.
> Di belakang Nginx atau penyedia HTTPS, atur `trust proxy` hanya bila memang ada proxy. Mempercayainya di mana-mana membuat alamat IP palsu bisa dipalsukan klien.

?? fn-rilis-header | tulis | Header keamanan dasar | 25
Tulis `headerAman()`. Kembalikan objek dengan tiga header: `x-content-type-options` bernilai `nosniff`, `strict-transport-security` bernilai `max-age=31536000; includeSubDomains`, dan `referrer-policy` bernilai `strict-origin-when-cross-origin`.
```solve
function headerAman() {
  return {
    "x-content-type-options": "nosniff",
    "strict-transport-security": "max-age=31536000; includeSubDomains",
    "referrer-policy": "strict-origin-when-cross-origin",
  };
}
```
= headerAman() ==> {"x-content-type-options":"nosniff","strict-transport-security":"max-age=31536000; includeSubDomains","referrer-policy":"strict-origin-when-cross-origin"}
* Header keamanan dikirim setiap jawaban, bukan hanya halaman masuk.
?? fn-rilis-siap | perbaiki | Kesiapan yang jujur | 20
`siap` hanya boleh benar bila database menjawab ok. Server yang database-nya mati harus mengaku belum siap.
```start
function siap({ db }) {
  return true;
}
```
```solve
function siap({ db }) {
  return db === "ok";
}
```
= siap({ db: "ok" }) ==> true
= siap({ db: "mati" }) ==> false :: Healthcheck harus gagal
* Hidup dan siap itu dua hal berbeda.
