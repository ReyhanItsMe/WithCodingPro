# Pekerjaan di belakang layar
## be-antrean | Antrean pekerjaan | Menjawab dulu, mengerjakan kemudian. | 8 | az-antrean,rabbit
Mengirim email butuh dua detik, dan layanan emailnya kadang gagal. Pembeli tidak perlu menunggu itu. Simpan pekerjaannya di **antrean**, lalu jawab langsung.
: Produsen :: Yang memasukkan pekerjaan, biasanya server API.
: Antrean :: Tempat pekerjaan menunggu.
: Pekerja (worker) :: Program terpisah yang mengambil dan mengerjakannya.
```node
const antrean = [];
function pesan(id) {
  antrean.push({ jenis: "email", pesananId: id });
  return { status: 202, id };
}
async function pekerja() {
  while (antrean.length) {
    const kerja = antrean.shift();
    await new Promise((r) => setTimeout(r, 5));
    console.log("email terkirim untuk pesanan", kerja.pesananId);
  }
}
console.log(pesan(7), pesan(8));
await pekerja();
```
Antrean di memori hilang saat server mati. Yang sungguhan disimpan di Redis, RabbitMQ, layanan cloud, atau database.
### PostgreSQL sebagai antrean
```sql
CREATE TABLE kerja (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  jenis text NOT NULL,
  isi jsonb NOT NULL,
  jalan_pada timestamptz NOT NULL DEFAULT now(),
  percobaan int NOT NULL DEFAULT 0
);
INSERT INTO kerja (jenis, isi) VALUES ('email', '{"pesanan": 7}'), ('email', '{"pesanan": 8}');

BEGIN;
SELECT id, isi FROM kerja WHERE jalan_pada <= now() ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;
DELETE FROM kerja WHERE id = 1;
COMMIT;
SELECT count(*) AS sisa FROM kerja;
```
```out
 id |      isi
----+----------------
  1 | {"pesanan": 7}
(1 row)

 sisa
------
    1
(1 row)
```
`SKIP LOCKED` membuat pekerja lain melewati baris yang sedang dikerjakan, jadi sepuluh pekerja tidak mengambil pekerjaan yang sama. Cara ini cukup untuk banyak aplikasi, dan tidak menambah layanan baru.
### Pekerjaan bisa berjalan dua kali
Pekerja mengirim email, lalu mati sebelum melapor selesai. Antrean memberikan pekerjaan itu lagi. Hampir semua antrean menjanjikan *paling sedikit sekali*, bukan *tepat sekali*. Karena itu pekerjaan harus **idempoten**: catat apa yang sudah selesai, dan lewati kalau sudah.
> Masukkan id ke antrean, bukan seluruh datanya. Pekerja mengambil data terbaru saat mengerjakannya.
?? be-antrean-ulang | tulis | Pekerjaan yang aman diulang | 40
`sudah` adalah `Set`. Tulis `kerjakan(kerja, sudah, kirim)`: kalau `kerja.id` ada di `sudah`, kembalikan `"dilewati"`. Kalau belum, panggil `kirim(kerja)`, catat id-nya, lalu kembalikan `"selesai"`.
```solve
function kerjakan(kerja, sudah, kirim) {
  if (sudah.has(kerja.id)) return "dilewati";
  kirim(kerja);
  sudah.add(kerja.id);
  return "selesai";
}
```
= (() => { const s = new Set(); let n = 0; const k = () => n++; return [kerjakan({ id: 1 }, s, k), kerjakan({ id: 1 }, s, k), n]; })() ==> ["selesai","dilewati",1]
= (() => { const s = new Set(); try { kerjakan({ id: 1 }, s, () => { throw new Error("x"); }); } catch {} return s.size; })() ==> 0 :: Yang gagal tidak dianggap selesai
* Catat id **setelah** pengirimannya berhasil.
## be-ulang | Mencoba lagi dengan sabar | Jeda yang makin lama dan antrean gagal. | 7 | az-ulang,aws-ulang
Gangguan jaringan sering hilang dalam hitungan detik. Mencoba lagi masuk akal, asal tidak membanjiri layanan yang sedang sakit.
### Jeda berlipat dan acak
```node
const jeda = (ke, dasar = 500, maks = 30_000) => Math.min(maks, dasar * 2 ** ke);
console.log([0, 1, 2, 3, 4, 5, 6, 7].map((ke) => jeda(ke)));

const acak = (ke) => Math.random() * jeda(ke);
console.log(acak(3) <= 4000);
```
Tanpa bagian acak (*jitter*), seribu klien yang gagal bersamaan akan mencoba lagi bersamaan pula.
### Fungsi lengkapnya
```node
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));

async function ulangi(kerja, { maks = 4, dasar = 5, boleh = () => true } = {}) {
  for (let ke = 1; ; ke++) {
    try {
      return await kerja(ke);
    } catch (e) {
      if (ke >= maks || !boleh(e)) throw e;
      await tidur(Math.random() * dasar * 2 ** ke);
    }
  }
}
console.log(await ulangi(async (ke) => { if (ke < 3) throw new Error("gangguan"); return `berhasil di percobaan ${ke}`; }));
await ulangi(async (ke) => { console.log("coba", ke); throw Object.assign(new Error("isi salah"), { status: 400 }); }, { boleh: (e) => e.status >= 500 }).catch((e) => console.log(e.message));
```
### Yang boleh diulang
- Hanya kegagalan sementara: batas waktu, `429`, `502`, `503`, dan `504`.
- Hanya pekerjaan yang idempoten, atau yang memakai kunci idempotensi.
- Ikuti `Retry-After` kalau ada.
- Ulangi di **satu** lapisan. Tiga lapisan yang masing-masing mencoba 3 kali menghasilkan 27 permintaan.
### Dead letter queue
Setelah beberapa kali gagal, pindahkan pekerjaannya ke tempat terpisah dan beri tahu manusia. Kalau tidak, satu pekerjaan rusak bisa berputar selamanya.
?? be-ulang-nasib | tulis | Coba lagi atau menyerah | 40
Tulis `berikutnya({ percobaan }, maks)`. Kalau `percobaan` sudah mencapai `maks`, kembalikan `{ ke: "gagal" }`. Kalau belum, kembalikan `{ ke: "antrean", tunggu }` dengan `tunggu` sebesar `1000 * 2 ** percobaan`, paling besar 60000.
```solve
function berikutnya({ percobaan }, maks) {
  if (percobaan >= maks) return { ke: "gagal" };
  return { ke: "antrean", tunggu: Math.min(60_000, 1000 * 2 ** percobaan) };
}
```
= berikutnya({ percobaan: 2 }, 5) ==> {"ke":"antrean","tunggu":4000}
= berikutnya({ percobaan: 8 }, 10) ==> {"ke":"antrean","tunggu":60000} :: Jeda punya batas atas
= berikutnya({ percobaan: 5 }, 5) ==> {"ke":"gagal"}
* Tangani kasus menyerah lebih dulu.
## be-jadwal | Pekerjaan terjadwal | Cron dan kunci supaya tidak dobel. | 6 | crontab,pg-kunci
Laporan harian, pengingat, dan pembersihan data berjalan menurut jadwal. Format yang umum bernama **cron**:
```text
┌ menit (0-59)
│ ┌ jam (0-23)
│ │ ┌ tanggal (1-31)
│ │ │ ┌ bulan (1-12)
│ │ │ │ ┌ hari (0-6, 0 = Minggu)
0 7 * * *     setiap hari pukul 07.00
*/15 * * * *  setiap 15 menit
0 0 1 * *     setiap tanggal 1
0 9 * * 1-5   Senin sampai Jumat pukul 09.00
```
### Tiga masalah yang sering muncul
: Zona waktu :: Server biasanya memakai UTC. Pukul 07.00 UTC sama dengan pukul 14.00 WIB.
: Berjalan ganda :: Tiga salinan server berarti tiga kali laporan terkirim.
: Terlewat :: Server mati pada pukul 07.00, jadi laporan hari itu tidak pernah dibuat.
### Supaya hanya satu yang berjalan
```sql
CREATE TABLE laporan (hari date PRIMARY KEY, dibuat timestamptz DEFAULT now());
INSERT INTO laporan (hari) VALUES ('2026-12-23') ON CONFLICT DO NOTHING;
INSERT INTO laporan (hari) VALUES ('2026-12-23') ON CONFLICT DO NOTHING;
```
```out
INSERT 0 1
INSERT 0 0
```
Server yang mendapat `INSERT 0 1` mengerjakan laporannya. Yang mendapat `INSERT 0 0` berhenti. Baris itu juga menjadi catatan hari mana yang sudah selesai, jadi yang terlewat mudah dicari.
### Kerjakan yang terlewat
```node
function terlewat(terakhir, hariIni) {
  const hasil = [];
  for (let t = Date.parse(terakhir) + 86_400_000; t <= Date.parse(hariIni); t += 86_400_000) hasil.push(new Date(t).toISOString().slice(0, 10));
  return hasil;
}
console.log(terlewat("2026-12-20", "2026-12-23"));
```
> Jadwal sebaiknya hanya memasukkan pekerjaan ke antrean. Kalau pengerjaannya gagal, antrean yang mengurus percobaan ulangnya.
?? be-jadwal-cron | isi | Setiap Senin pagi | 25 | bash
Jalankan `laporan.sh` setiap hari Senin pukul 06.30 menurut jam server.
```start
___ ___ * * ___ /srv/kedai/laporan.sh
```
```solve
30 6 * * 1 /srv/kedai/laporan.sh
```
~ 30 6 * * 1 :: Menit, jam, dan harinya tepat
* Urutannya: menit, jam, tanggal, bulan, hari.
## be-outbox | Outbox dan saga | Dua sistem yang harus sepakat. | 8 | outbox,az-kompensasi
Kamu menyimpan pesanan, lalu memasukkan pekerjaan email ke antrean. Kalau server mati di antaranya, pesanan ada tetapi email tidak pernah terkirim. Kalau urutannya dibalik, email terkirim untuk pesanan yang gagal disimpan.
### Simpan keduanya di satu transaksi
```sql
CREATE TABLE pesanan (id int PRIMARY KEY, total int NOT NULL);
CREATE TABLE outbox (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, kejadian text, isi jsonb, terkirim timestamptz);

BEGIN;
INSERT INTO pesanan VALUES (7, 36000);
INSERT INTO outbox (kejadian, isi) VALUES ('pesanan.dibuat', '{"id": 7}');
COMMIT;

SELECT id, kejadian, isi FROM outbox WHERE terkirim IS NULL ORDER BY id;
```
```out
 id |    kejadian    |    isi
----+----------------+-----------
  1 | pesanan.dibuat | {"id": 7}
(1 row)
```
Program kecil membaca `outbox`, mengirimnya ke antrean, lalu mengisi `terkirim`. Kalau program itu mati, baris yang belum terkirim dibaca lagi. Pola ini disebut **transactional outbox**.
### Saga: membatalkan langkah demi langkah
Memesan perjalanan berarti memesan hotel, pesawat, lalu membayar. Ketiganya milik layanan berbeda, jadi tidak ada satu transaksi untuk semuanya.
```node
async function saga(langkah) {
  const selesai = [];
  for (const l of langkah) {
    try {
      await l.jalan();
      selesai.push(l);
      console.log("ok   ", l.nama);
    } catch (e) {
      console.log("gagal", l.nama);
      for (const s of selesai.toReversed()) { await s.batal(); console.log("batal", s.nama); }
      return false;
    }
  }
  return true;
}
const beres = async () => {};
await saga([
  { nama: "hotel", jalan: beres, batal: beres },
  { nama: "pesawat", jalan: beres, batal: beres },
  { nama: "bayar", jalan: async () => { throw new Error("saldo kurang"); }, batal: beres },
]);
```
Setiap langkah punya pembatalnya, dan dibatalkan dari yang terakhir. Untuk aplikasi sungguhan, simpan kemajuan saga di database supaya bisa dilanjutkan setelah server mati.
?? be-outbox-kirim | tulis | Mengosongkan outbox | 45
Tulis `async kosongkan(outbox, kirim)`. Untuk setiap baris yang `terkirim`-nya `false`, menurut urutan, panggil `await kirim(baris)` lalu ubah menjadi `true`. Kalau satu gagal, **berhenti** supaya urutannya terjaga. Kembalikan jumlah yang terkirim.
```solve
async function kosongkan(outbox, kirim) {
  let jumlah = 0;
  for (const baris of outbox) {
    if (baris.terkirim) continue;
    try {
      await kirim(baris);
    } catch {
      break;
    }
    baris.terkirim = true;
    jumlah++;
  }
  return jumlah;
}
```
= (async () => { const o = [{ id: 1, terkirim: true }, { id: 2, terkirim: false }, { id: 3, terkirim: false }]; const k = []; const n = await kosongkan(o, async (b) => { k.push(b.id); }); return [n, k, o.every((b) => b.terkirim)]; })() ==> [2,[2,3],true]
= (async () => { const o = [{ id: 1, terkirim: false }, { id: 2, terkirim: false }, { id: 3, terkirim: false }]; const n = await kosongkan(o, async (b) => { if (b.id === 2) throw new Error("x"); }); return [n, o.map((b) => b.terkirim)]; })() ==> [1,[true,false,false]] :: Berhenti di yang gagal
* Tandai terkirim setelah `kirim` berhasil, dan pakai `break` saat gagal.
