# Proyek akhir
## be-proyek-rancang | Merancang pesan antar | Dari kebutuhan menjadi tabel dan rute. | 7 | az-api,pg-aturan
Di bab ini kamu membangun backend pesan antar kecil yang memakai hampir semua yang sudah dipelajari: rute, pemeriksaan data, login, hak akses, idempotensi, stok, dan kejadian.
### Kebutuhannya
- Siapa pun bisa melihat menu.
- Pembeli yang login bisa memesan dan melihat pesanannya sendiri.
- Kurir bisa mengubah status pesanan.
- Pesanan yang sama tidak boleh tercatat dua kali.
### Rute
: GET /menu :: Umum.
: POST /pesanan :: Pembeli, dengan `Idempotency-Key`.
: GET /pesanan/:id :: Pemilik pesanan atau kurir.
: POST /pesanan/:id/status :: Kurir.
### Perpindahan status
```node
const LANJUT = { baru: ["diantar", "batal"], diantar: ["sampai"], sampai: [], batal: [] };
const boleh = (dari, ke) => LANJUT[dari]?.includes(ke) ?? false;
console.log(boleh("baru", "diantar"), boleh("sampai", "baru"), boleh("baru", "sampai"));
```
Menulis perpindahan yang sah dalam satu tabel disebut **state machine**. Pesanan yang sudah sampai tidak akan pernah kembali menjadi baru.
### Tabel
```sql
CREATE TABLE menu (
  id bigint PRIMARY KEY, nama text NOT NULL,
  harga integer NOT NULL CHECK (harga > 0), stok integer NOT NULL CHECK (stok >= 0)
);
CREATE TABLE pesanan (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pembeli_id bigint NOT NULL,
  kunci text NOT NULL,
  status text NOT NULL DEFAULT 'baru' CHECK (status IN ('baru', 'diantar', 'sampai', 'batal')),
  total integer NOT NULL,
  dibuat_pada timestamptz NOT NULL DEFAULT now(),
  UNIQUE (pembeli_id, kunci)
);
CREATE TABLE barang (
  pesanan_id bigint NOT NULL REFERENCES pesanan (id) ON DELETE CASCADE,
  menu_id bigint NOT NULL REFERENCES menu (id),
  jumlah integer NOT NULL CHECK (jumlah BETWEEN 1 AND 20),
  harga integer NOT NULL,
  PRIMARY KEY (pesanan_id, menu_id)
);
CREATE INDEX pesanan_pembeli ON pesanan (pembeli_id, dibuat_pada DESC);
INSERT INTO pesanan (pembeli_id, kunci, total) VALUES (3, 'k-1', 36000);
INSERT INTO pesanan (pembeli_id, kunci, total) VALUES (3, 'k-1', 36000);
```
```out
ERROR:  duplicate key value violates unique constraint "pesanan_pembeli_id_kunci_key"
DETAIL:  Key (pembeli_id, kunci)=(3, k-1) already exists.
```
Aturan terakhir memastikan kunci yang sama tidak menghasilkan dua pesanan, bahkan kalau dua server menerimanya bersamaan.
?? be-proyek-rancang-status | tulis | Mengubah status | 40
Pakai `LANJUT` untuk menulis `pindah(pesanan, ke)`. Kalau boleh, kembalikan pesanan **baru** dengan status itu. Kalau tidak, lempar galat dengan `status` 409.
```start
const LANJUT = { baru: ["diantar", "batal"], diantar: ["sampai"], sampai: [], batal: [] };

```
```solve
const LANJUT = { baru: ["diantar", "batal"], diantar: ["sampai"], sampai: [], batal: [] };

function pindah(pesanan, ke) {
  if (!LANJUT[pesanan.status].includes(ke)) throw Object.assign(new Error(`${pesanan.status} tidak bisa menjadi ${ke}`), { status: 409 });
  return { ...pesanan, status: ke };
}
```
= pindah({ id: 1, status: "baru" }, "diantar") ==> {"id":1,"status":"diantar"}
= (() => { try { pindah({ id: 1, status: "sampai" }, "baru"); } catch (e) { return e.status; } })() ==> 409
= (() => { const p = { status: "baru" }; pindah(p, "batal"); return p.status; })() ==> "baru" :: Pesanan asli tidak berubah
* `Object.assign(new Error(…), { status: 409 })` menambahkan status ke galat.
## be-proyek-layanan | Aturan pesanan | Service yang bisa diuji tanpa HTTP. | 9 | mf-bdd,outbox
Gudang di bawah memakai memori supaya bisa dijalankan di sini. Semua isinya async, jadi menggantinya dengan PostgreSQL tidak mengubah service.
```node
class Galat extends Error {
  constructor(status, pesan) { super(pesan); this.status = status; }
}
function buatGudang() {
  const menu = new Map([[1, { id: 1, nama: "Kopi", harga: 18000, stok: 3 }], [2, { id: 2, nama: "Roti", harga: 15000, stok: 5 }]]);
  const pesanan = [], outbox = [];
  return {
    outbox,
    menu: async (id) => menu.get(id),
    cariKunci: async (pembeliId, kunci) => pesanan.find((p) => p.pembeliId === pembeliId && p.kunci === kunci),
    // Di PostgreSQL: satu transaksi berisi UPDATE bersyarat, INSERT pesanan, dan INSERT outbox.
    async simpan(baru) {
      for (const b of baru.barang) if (menu.get(b.menuId).stok < b.jumlah) throw new Galat(409, `Stok ${menu.get(b.menuId).nama} tidak cukup`);
      for (const b of baru.barang) menu.get(b.menuId).stok -= b.jumlah;
      const p = { id: pesanan.length + 1, status: "baru", ...baru };
      pesanan.push(p);
      outbox.push({ kejadian: "pesanan.dibuat", id: p.id });
      return p;
    },
  };
}
const buatLayanan = (gudang) => ({
  async pesan(pembeliId, kunci, isi) {
    const lama = await gudang.cariKunci(pembeliId, kunci);
    if (lama) return lama;
    const barang = [];
    for (const { menuId, jumlah } of isi) {
      const m = await gudang.menu(menuId);
      if (!m) throw new Galat(404, `Menu ${menuId} tidak ada`);
      barang.push({ menuId, jumlah, harga: m.harga });
    }
    const total = barang.reduce((n, b) => n + b.harga * b.jumlah, 0);
    return gudang.simpan({ pembeliId, kunci, barang, total });
  },
});

const gudang = buatGudang();
const layanan = buatLayanan(gudang);
const p = await layanan.pesan(3, "k-1", [{ menuId: 1, jumlah: 2 }, { menuId: 2, jumlah: 1 }]);
console.log(p.id, p.total, p.status);
console.log("diulang:", (await layanan.pesan(3, "k-1", [{ menuId: 1, jumlah: 2 }])).id);
await layanan.pesan(4, "k-2", [{ menuId: 1, jumlah: 2 }]).catch((e) => console.log(e.status, e.message));
console.log(gudang.outbox);
```
Perhatikan:
- Harga diambil dari gudang, tidak pernah dari pembeli.
- Kunci dicari bersama `pembeliId`, jadi kunci orang lain tidak bisa dipakai mengintip.
- Stok semua barang diperiksa sebelum ada yang dikurangi.
- Kejadian disimpan bersama pesanannya.
### Di PostgreSQL
Kalau dua permintaan berkunci sama datang bersamaan, keduanya bisa lolos dari pencarian awal. Yang kedua akan ditolak oleh `UNIQUE`. Tangkap galat itu, lalu ambil pesanan yang sudah ada.
?? be-proyek-layanan-total | tulis | Menyusun barang | 45
Tulis `susun(isi, menu)`. `isi` berupa `[{ menuId, jumlah }]` dan `menu` berupa `Map` id ke `{ harga }`. Kembalikan `{ barang, total }` dengan `harga` dari `menu`. Kalau menu tidak ada, lempar galat `"Menu … tidak ada"`.
```solve
function susun(isi, menu) {
  const barang = isi.map(({ menuId, jumlah }) => {
    const m = menu.get(menuId);
    if (!m) throw new Error(`Menu ${menuId} tidak ada`);
    return { menuId, jumlah, harga: m.harga };
  });
  return { barang, total: barang.reduce((n, b) => n + b.harga * b.jumlah, 0) };
}
```
= susun([{ menuId: 1, jumlah: 2, harga: 1 }], new Map([[1, { harga: 18000 }]])) ==> {"barang":[{"menuId":1,"jumlah":2,"harga":18000}],"total":36000} :: Harga dari pembeli diabaikan
= (() => { try { susun([{ menuId: 9, jumlah: 1 }], new Map()); } catch (e) { return e.message; } })() ==> "Menu 9 tidak ada"
* Ambil hanya `menuId` dan `jumlah` dari kiriman.
## be-proyek-http | Memasang ke HTTP | Rute, login, pemeriksaan, dan galat. | 9 | ex-galat,owasp-rest
Bagian ini menerjemahkan HTTP ke service dan sebaliknya. Tidak ada aturan bisnis di sini.
```node
import express from "express";
import { z } from "zod";
import { once } from "node:events";

const TOKEN = { "t-sabrina": { id: 3, peran: "pembeli" }, "t-raihan": { id: 4, peran: "pembeli" }, "t-kurir": { id: 9, peran: "kurir" } };
const Pesan = z.object({ barang: z.array(z.object({ menuId: z.int().positive(), jumlah: z.int().min(1).max(20) })).min(1).max(30) });
const galat = (status, title) => Object.assign(new Error(title), { status });
const pesanan = [];

const app = express();
app.use(express.json({ limit: "50kb" }));
app.use((req, res, next) => {
  req.pengguna = TOKEN[req.get("authorization")?.replace("Bearer ", "")];
  next();
});
const login = (req, res, next) => next(req.pengguna ? undefined : galat(401, "Silakan masuk"));

app.post("/pesanan", login, (req, res) => {
  if (!req.get("idempotency-key")) throw galat(400, "Idempotency-Key wajib ada");
  const { barang } = Pesan.parse(req.body);
  const baru = { id: pesanan.length + 1, pembeliId: req.pengguna.id, barang, status: "baru" };
  pesanan.push(baru);
  res.status(201).location(`/pesanan/${baru.id}`).json({ id: baru.id, status: baru.status });
});
app.get("/pesanan/:id", login, (req, res) => {
  const p = pesanan.find((x) => x.id === Number(req.params.id));
  if (!p || (p.pembeliId !== req.pengguna.id && req.pengguna.peran !== "kurir")) throw galat(404, "Pesanan tidak ada");
  res.json({ id: p.id, status: p.status, barang: p.barang });
});
app.use((e, req, res, next) => {
  const status = e instanceof z.ZodError ? 400 : e.status ?? 500;
  res.status(status).type("application/problem+json").json({ title: status === 500 ? "Kesalahan server" : status === 400 && e instanceof z.ZodError ? "Isi tidak sesuai aturan" : e.message, status });
});

const server = app.listen(3000);
await once(server, "listening");
const coba = async (method, path, token, isi) => {
  const r = await fetch(`http://localhost:3000${path}`, { method, headers: { "Content-Type": "application/json", "Idempotency-Key": "k", ...(token && { Authorization: `Bearer ${token}` }) }, body: isi && JSON.stringify(isi) });
  console.log(method, path, token ?? "-", "->", r.status, JSON.stringify(await r.json()));
};
await coba("POST", "/pesanan", undefined, {});
await coba("POST", "/pesanan", "t-sabrina", { barang: [] });
await coba("POST", "/pesanan", "t-sabrina", { barang: [{ menuId: 1, jumlah: 2 }] });
await coba("GET", "/pesanan/1", "t-raihan");
await coba("GET", "/pesanan/1", "t-kurir");
server.close();
```
Raihan mendapat `404`, bukan `403`, supaya ia tidak tahu pesanan itu ada.
Token tetap di contoh ini hanya untuk mencoba. Gantilah dengan sesi dari bab *Login dan hak akses*, lalu sambungkan rutenya ke service dari pelajaran sebelumnya.
### Sebelum dirilis
- Batas permintaan di login dan pemesanan.
- Header keamanan dan CORS dengan daftar asal.
- Rute `/hidup` dan `/siap`.
- Log dengan nomor permintaan.
?? be-proyek-http-pemilik | perbaiki | Pesanan milik orang lain | 45
Siapa pun yang login bisa melihat pesanan siapa pun. Perbaiki `lihat` supaya hanya pemilik atau kurir yang bisa. Selain itu, atau kalau pesanannya tidak ada, balas `{ status: 404 }`.
```start
const pesanan = [{ id: 1, pembeliId: 3 }];

function lihat(id, pengguna) {
  const p = pesanan.find((x) => x.id === id);
  return { status: 200, isi: p };
}
```
```solve
const pesanan = [{ id: 1, pembeliId: 3 }];

function lihat(id, pengguna) {
  const p = pesanan.find((x) => x.id === id);
  if (!p || (p.pembeliId !== pengguna.id && pengguna.peran !== "kurir")) return { status: 404 };
  return { status: 200, isi: p };
}
```
= [lihat(1, { id: 3, peran: "pembeli" }).status, lihat(1, { id: 9, peran: "kurir" }).status] ==> [200,200]
= [lihat(1, { id: 4, peran: "pembeli" }), lihat(99, { id: 3, peran: "pembeli" })] ==> [{"status":404},{"status":404}] :: Orang lain dan pesanan kosong mendapat jawaban yang sama
* Periksa dulu apakah `p` ada, baru pemiliknya.
## be-proyek-rilis | Daftar periksa sebelum rilis | Memastikan tidak ada yang terlewat. | 7 | 12faktor,owasp-api
Sebelum alamatnya dibagikan, jalankan daftar ini.
### Data
- Aturan ada di tabel: `NOT NULL`, `UNIQUE`, `CHECK`, dan `REFERENCES`.
- Query yang sering dipakai punya indeks.
- Cadangan otomatis menyala, dan pernah dicoba dipulihkan.
### Keamanan
- Setiap rute memeriksa login **dan** kepemilikan.
- Sandi di-hash dengan Argon2id, scrypt, atau bcrypt.
- Rahasia tidak ada di Git maupun image.
- Batas ukuran, jumlah, dan waktu terpasang.
- Hanya HTTPS, dan port database tidak terbuka ke internet.
### Tahan gangguan
- Semua panggilan keluar punya batas waktu.
- Pekerjaan lama lewat antrean, dan aman kalau berjalan dua kali.
- Server mati dengan rapi.
### Terlihat
- Log terstruktur dengan nomor permintaan.
- Ada peringatan untuk galat dan jawaban lambat.
- Cara kembali ke versi lama sudah dicoba.
### Tempat menjalankan
: Platform (Render, Railway, Fly.io) :: Paling mudah. Cukup hubungkan Git.
: VPS :: Murah dan bebas. Kamu yang mengurus pembaruan, firewall, dan cadangan.
: Container terkelola (Cloud Run, ECS) :: Naik turun otomatis, dengan pengaturan lebih banyak.
: Kubernetes :: Untuk banyak layanan dan tim yang khusus mengurusnya.
Untuk aplikasi pertamamu, platform atau satu VPS dengan database terkelola sudah lebih dari cukup.
?? be-proyek-rilis-cek | tulis | Boleh dirilis? | 40
`daftar` berisi `{ nama, wajib, lulus }`. Tulis `hasil(daftar)` yang mengembalikan `{ rilis, penghalang, saran }`. `penghalang` adalah nama wajib yang gagal, `saran` nama tidak wajib yang gagal, dan `rilis` benar kalau tidak ada penghalang.
```solve
function hasil(daftar) {
  const gagal = daftar.filter((x) => !x.lulus);
  const penghalang = gagal.filter((x) => x.wajib).map((x) => x.nama);
  const saran = gagal.filter((x) => !x.wajib).map((x) => x.nama);
  return { rilis: penghalang.length === 0, penghalang, saran };
}
```
= hasil([{ nama: "cadangan", wajib: true, lulus: false }, { nama: "jejak", wajib: false, lulus: false }, { nama: "https", wajib: true, lulus: true }]) ==> {"rilis":false,"penghalang":["cadangan"],"saran":["jejak"]}
= hasil([{ nama: "https", wajib: true, lulus: true }]) ==> {"rilis":true,"penghalang":[],"saran":[]}
* Saring yang gagal dulu, lalu pisahkan menurut `wajib`.
## be-lanjut | Setelah ini | Jalan belajar dan kebiasaan seorang backend. | 5 | 12faktor
Kamu sudah melewati seluruh jalur backend: dari satu permintaan sampai menjalankannya di produksi.
### Pilih satu bahasa dan dalami
: Node.js dan Express :: JavaScript yang sudah kamu kenal, untuk API dan realtime.
: PHP dan Laravel :: Cepat membuat aplikasi lengkap, dan banyak lowongannya di Indonesia.
: Java dan Spring Boot :: Umum di bank dan perusahaan besar.
: Go :: Ringan, untuk layanan jaringan dan alat infrastruktur.
Dasarnya sama. Bahasa kedua jauh lebih cepat dipelajari daripada yang pertama.
### Perdalam yang dipakai setiap hari
1. **SQL.** Kemampuan ini bertahan lebih lama daripada framework mana pun.
2. **Git dan terminal.**
3. **Membaca log dan mencari sebab.**
4. **Menulis dengan jelas**: dokumentasi, pesan commit, dan catatan rancangan.
### Proyek untuk latihan
: Pemendek tautan :: Rute, pengalihan, indeks, cache, dan batas permintaan.
: Kasir kecil :: Transaksi, stok, laporan, dan hak akses.
: Obrolan :: WebSocket, riwayat dengan cursor, dan pub/sub.
: Pengingat tagihan :: Jadwal, antrean, email, dan percobaan ulang.
Selesaikan satu sampai benar-benar bisa dipakai orang lain. Itu mengajarkan lebih banyak daripada lima proyek setengah jadi.
### Kebiasaan yang membedakan
- Bertanya *“apa yang terjadi kalau ini gagal di tengah jalan?”* untuk setiap langkah.
- Memilih cara paling sederhana yang memenuhi kebutuhan.
- Mengukur sebelum mempercepat.
- Menganggap data pengguna sebagai titipan.
?? be-lanjut-pendek | tulis | Pemendek tautan | 50
Tulis `buatPemendek()` yang mengembalikan `{ simpan(alamat), buka(kode) }`. `simpan` menolak selain `https:` dengan galat, dan memberi kode baru, tetapi alamat yang sama mendapat kode yang sama. `buka` menghasilkan `{ status: 302, ke }` atau `{ status: 404 }`.
```solve
function buatPemendek() {
  const kodeKe = new Map(), alamatKe = new Map();
  return {
    simpan(alamat) {
      if (new URL(alamat).protocol !== "https:") throw new Error("Hanya https");
      if (!alamatKe.has(alamat)) {
        const kode = (alamatKe.size + 1).toString(36);
        alamatKe.set(alamat, kode);
        kodeKe.set(kode, alamat);
      }
      return alamatKe.get(alamat);
    },
    buka(kode) {
      return kodeKe.has(kode) ? { status: 302, ke: kodeKe.get(kode) } : { status: 404 };
    },
  };
}
```
= (() => { const p = buatPemendek(); const k = p.simpan("https://kedai.id/menu"); return p.buka(k); })() ==> {"status":302,"ke":"https://kedai.id/menu"}
= (() => { const p = buatPemendek(); const a = p.simpan("https://a.id/"), b = p.simpan("https://a.id/"), c = p.simpan("https://b.id/"); return [a === b, a === c]; })() ==> [true,false] :: Alamat sama, kode sama
= (() => { try { buatPemendek().simpan("javascript:alert(1)"); return "diterima"; } catch { return "ditolak"; } })() ==> "ditolak"
= buatPemendek().buka("zz") ==> {"status":404}
* Pakai dua `Map`: satu dari kode ke alamat, satu sebaliknya.
