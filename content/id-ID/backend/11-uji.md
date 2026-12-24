# Pengujian
## be-uji | Menguji aturan | Tes kecil yang cepat. | 7 | mf-piramida,node-test
Tes adalah kode yang memeriksa kodemu. Manfaat terbesarnya terasa enam bulan lagi, saat kamu mengubah sesuatu dan ingin tahu apa yang rusak.
### Tiga tingkat
: Unit :: Satu fungsi tanpa jaringan dan database. Ribuan tes selesai dalam hitungan detik.
: Integrasi :: Beberapa bagian bersama, misalnya API dengan database sungguhan.
: Ujung ke ujung :: Seluruh sistem lewat browser. Lambat, jadi cukup untuk alur terpenting.
Perbanyak yang bawah, sedikit saja yang atas.
```node
import test from "node:test";
import assert from "node:assert/strict";

function ongkir(berat, total) {
  if (berat <= 0) throw new RangeError("Berat harus lebih dari 0");
  return total >= 100_000 ? 0 : Math.ceil(berat) * 9000;
}
test("berat dibulatkan ke atas", () => assert.equal(ongkir(1.2, 50_000), 18_000));
test("gratis mulai Rp100.000", () => assert.equal(ongkir(3, 100_000), 0));
test("belum gratis di Rp99.999", () => assert.equal(ongkir(1, 99_999), 9000));
test("berat nol ditolak", () => assert.throws(() => ongkir(0, 0), RangeError));
```
### Yang layak diuji
- Batas: tepat 100.000, satu di bawahnya, nol, dan kosong.
- Yang gagal, bukan hanya yang berhasil.
- Setiap bug yang pernah terjadi. Tulis tesnya dulu, baru perbaiki.
### Jangan menguji caranya
```banding js
assert.equal(layanan.panggilanInternal, 3);
---
assert.deepEqual(await layanan.daftar(), ["Kopi", "Teh"]);
---
Uji hasil yang dilihat pemakai. Kalau tidak, tes rusak setiap kali kode dirapikan walaupun hasilnya sama.
```
### Tiruan seperlunya
Ganti yang berada di luar kendalimu: jam, email, dan API orang lain. Jangan mengganti databasemu sendiri kalau query-nya yang ingin diuji.
> Tes yang kadang lulus dan kadang gagal lebih buruk daripada tidak ada, karena orang mulai mengabaikannya. Penyebabnya biasanya jam, urutan, atau data yang dipakai bersama.
?? be-uji-diskon | tulis | Menulis tes untuk batas | 40
`diskon(total)` memberi 10% mulai dari 50.000. Tulis **dua** tes dengan `test` dan `assert.equal`: satu untuk `50000` (hasil `5000`), satu untuk `49999` (hasil `0`).
```start
import test from "node:test";
import assert from "node:assert/strict";

const diskon = (total) => (total >= 50_000 ? total * 0.1 : 0);

```
```solve
import test from "node:test";
import assert from "node:assert/strict";

const diskon = (total) => (total >= 50_000 ? total * 0.1 : 0);

test("mulai dari 50.000", () => assert.equal(diskon(50000), 5000));
test("di bawah 50.000", () => assert.equal(diskon(49999), 0));
```
~ assert.equal(diskon(50000), 5000) :: Batasnya diuji
~ assert.equal(diskon(49999), 0) :: Tepat di bawah batas diuji
~ test( :: Memakai test
* Bentuknya `test("nama", () => assert.equal(hasil, harapan))`.
## be-uji-api | Menguji API | Mengirim permintaan sungguhan ke server uji. | 8 | node-test,mf-piramida
Tes API memeriksa rute, pemeriksaan data, dan hak akses sekaligus. Nilainya tinggi dibanding usahanya.
```node
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import express from "express";

function buatApp() {
  const app = express();
  const menu = [{ id: 1, nama: "Kopi" }];
  app.use(express.json());
  app.get("/menu/:id", (req, res) => {
    const m = menu.find((x) => x.id === Number(req.params.id));
    return m ? res.json(m) : res.sendStatus(404);
  });
  app.post("/menu", (req, res) => {
    if (req.get("authorization") !== "Bearer admin") return res.sendStatus(401);
    if (!req.body?.nama) return res.sendStatus(400);
    menu.push({ id: menu.length + 1, nama: req.body.nama });
    res.status(201).json(menu.at(-1));
  });
  return app;
}

let server;
const alamat = "http://localhost:3000";
before(() => new Promise((r) => { server = buatApp().listen(3000, r); }));
after(() => server.close());

const kirim = (isi, token) => fetch(`${alamat}/menu`, { method: "POST", headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) }, body: JSON.stringify(isi) });

test("menu yang ada", async () => assert.equal((await (await fetch(`${alamat}/menu/1`)).json()).nama, "Kopi"));
test("menu yang tidak ada", async () => assert.equal((await fetch(`${alamat}/menu/99`)).status, 404));
test("tanpa login ditolak", async () => assert.equal((await kirim({ nama: "Teh" })).status, 401));
test("isi kosong ditolak", async () => assert.equal((await kirim({}, "admin")).status, 400));
test("admin bisa menambah", async () => assert.equal((await kirim({ nama: "Teh" }, "admin")).status, 201));
```
`buatApp()` dipisahkan dari `listen`, supaya tes bisa menyalakannya sendiri.
### Database untuk tes
- Pakai database yang **sama jenisnya** dengan produksi, misalnya lewat Docker atau Testcontainers.
- Mulai dari keadaan yang diketahui. Jalankan setiap tes di dalam transaksi lalu batalkan, atau kosongkan tabelnya.
- Setiap tes membuat datanya sendiri.
### Daftar periksa untuk satu rute
1. Berhasil.
2. Tanpa login: `401`.
3. Login sebagai orang lain: `403` atau `404`.
4. Isi salah: `400`.
5. Data tidak ada: `404`.
### Tes kontrak
Kalau frontend dan backend dikerjakan terpisah, periksa jawaban API terhadap dokumen OpenAPI. Kolom yang hilang ketahuan sebelum dirilis.
! listen EADDRINUSE | Port tes sudah dipakai. | Server tes sebelumnya tidak ditutup. | Tutup di `after`, atau pakai `listen(0)` supaya port dipilih otomatis.
?? be-uji-api-tutup | isi | Server untuk tes | 35
Lengkapi supaya server dinyalakan sebelum tes, ditutup setelahnya, dan status rute yang tidak ada diperiksa.
```start
import test, { ___, ___ } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";

const server = createServer((req, res) => { res.statusCode = 404; res.end(); });
before(() => new Promise((r) => { server.listen(3000, r); }));
after(() => server.___());

test("rute asing", async () => {
  const r = await fetch("http://localhost:3000/xyz");
  assert.equal(r.___, 404);
});
```
```solve
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";

const server = createServer((req, res) => { res.statusCode = 404; res.end(); });
before(() => new Promise((r) => { server.listen(3000, r); }));
after(() => server.close());

test("rute asing", async () => {
  const r = await fetch("http://localhost:3000/xyz");
  assert.equal(r.status, 404);
});
```
~ { before, after } :: Mengimpor before dan after
~ server.close() :: Server ditutup
~ r.status, 404 :: Statusnya diperiksa
* Nama fungsinya sama dengan yang dipanggil di baris 6 dan 7.
## be-uji-beban | Uji beban | Berapa banyak yang sanggup dilayani? | 7 | k6,sre-pantau
Aplikasi yang cepat untuk satu orang bisa berhenti di 200 orang. Uji beban menunjukkan batasnya sebelum pengunjung menemukannya.
```js
// beban.js, dijalankan dengan: k6 run beban.js
import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  stages: [
    { duration: "1m", target: 50 },
    { duration: "3m", target: 50 },
    { duration: "1m", target: 0 },
  ],
  thresholds: {
    http_req_duration: ["p(95)<300"],
    http_req_failed: ["rate<0.01"],
  },
};
export default function () {
  const r = http.get("https://staging.kedai.id/api/menu");
  check(r, { "status 200": (x) => x.status === 200 });
  sleep(1);
}
```
: stages :: Naik ke 50 pengguna, bertahan, lalu turun.
: thresholds :: Tes gagal kalau batas ini terlewati.
: sleep(1) :: Jeda seperti orang sungguhan.
### Jenis ujian
: Beban :: Keramaian yang kamu perkirakan.
: Tekanan :: Dinaikkan terus sampai rusak, untuk mengetahui batas dan cara rusaknya.
: Lonjakan :: Naik mendadak, seperti saat promo dimulai.
: Rendam :: Beban sedang selama berjam-jam, untuk mencari kebocoran memori.
### Membaca hasilnya
Selama masih sanggup, permintaan per detik naik dan waktunya tetap. Saat jenuh, jumlahnya berhenti naik dan waktunya melonjak. Lihat apa yang penuh pada saat itu: prosesor, memori, atau sambungan database.
```node
const bersamaan = (perDetik, detik) => perDetik * detik;
console.log("100 per detik, 0,2 detik:", bersamaan(100, 0.2));
console.log("100 per detik, 2 detik:", bersamaan(100, 2));
```
Ini **hukum Little**: permintaan yang sedang berjalan sama dengan kedatangan dikali lamanya. Kalau setiap permintaan sepuluh kali lebih lambat, kamu butuh sepuluh kali lebih banyak sambungan.
> Uji hanya milikmu sendiri, dan jangan di produksi saat ramai. Datanya juga harus sebanyak data sungguhan, karena tabel kosong selalu cepat.
?? be-uji-beban-hukum | tulis | Berapa sambungan yang dibutuhkan? | 35
Tulis `butuh(perDetik, ms)`: jumlah permintaan yang berjalan bersamaan menurut hukum Little, dibulatkan ke atas. `ms` adalah lama setiap permintaan dalam milidetik.
```solve
function butuh(perDetik, ms) {
  return Math.ceil((perDetik * ms) / 1000);
}
```
= butuh(200, 50) ==> 10
= butuh(30, 50) ==> 2 :: 1,5 dibulatkan ke atas
* Ubah milidetik menjadi detik dengan membagi 1000.
