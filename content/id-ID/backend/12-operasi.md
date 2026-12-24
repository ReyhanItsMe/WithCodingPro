# Menjalankan di produksi
## be-log | Log yang berguna | Terstruktur, bernomor, dan tanpa rahasia. | 7 | owasp-log,node-async
Pengguna berkata *“tadi gagal”*. Tanpa log, kamu hanya bisa menebak.
### Satu baris JSON untuk satu kejadian
```node
const log = (tingkat, pesan, data = {}) => console.log(JSON.stringify({ tingkat, pesan, ...data }));
log("info", "pesanan dibuat", { idPermintaan: "r-81", pesananId: 7, ms: 42 });
log("error", "pembayaran gagal", { idPermintaan: "r-82", pesananId: 8, kode: "TIMEOUT" });
```
Mesin bisa mencari `pesananId = 8` tanpa menebak bentuk kalimatnya.
```banding js
console.log("Gagal memproses pesanan " + id + " untuk " + email);
---
log.error("pesanan gagal", { pesananId: id, penggunaId });
---
Kalimat tetap dan data terpisah mudah dikelompokkan. Email tidak perlu ada di log.
```
### Tingkat
: debug :: Rincian saat mengembangkan. Biasanya dimatikan di produksi.
: info :: Kejadian biasa yang penting.
: warn :: Aneh, tetapi masih tertangani.
: error :: Gagal, dan seseorang perlu melihatnya.
### Nomor permintaan
Buat satu id di awal, sertakan di semua log, dan kirim balik lewat header `X-Request-Id`. `AsyncLocalStorage` membawanya tanpa harus menitipkannya ke setiap fungsi:
```js
import { AsyncLocalStorage } from "node:async_hooks";

const konteks = new AsyncLocalStorage();
const log = (pesan) => console.log(`[${konteks.getStore()?.id ?? "-"}] ${pesan}`);

async function simpan() { log("menyimpan"); }

await konteks.run({ id: "r-1" }, simpan);
await konteks.run({ id: "r-2" }, simpan);
```
```out
[r-1] menyimpan
[r-2] menyimpan
```
### Yang tidak boleh dicatat
Sandi, token, cookie, nomor kartu, dan data pribadi yang tidak perlu. Tentukan juga berapa lama log disimpan.
> Tulis log ke layar (stdout), bukan mengelola file sendiri. Docker, systemd, atau platform hosting yang mengumpulkannya.
?? be-log-tingkat | tulis | Menyaring menurut tingkat | 35
Urutannya `debug`, `info`, `warn`, `error`. Tulis `dicatat(tingkat, minimum)` yang benar kalau `tingkat` sama atau lebih penting dari `minimum`.
```solve
const TINGKAT = ["debug", "info", "warn", "error"];

function dicatat(tingkat, minimum) {
  return TINGKAT.indexOf(tingkat) >= TINGKAT.indexOf(minimum);
}
```
= [dicatat("debug", "info"), dicatat("info", "info"), dicatat("error", "info")] ==> [false,true,true]
* Bandingkan letaknya di dalam array.
## be-pantau | Metrik, jejak, dan peringatan | Tahu ada masalah sebelum pengguna mengeluh. | 8 | otel,sre-slo
: Log :: Apa yang terjadi pada satu permintaan.
: Metrik :: Angka menurut waktu, misalnya permintaan per detik.
: Jejak (trace) :: Perjalanan satu permintaan melewati beberapa layanan, beserta lama setiap langkahnya.
**OpenTelemetry** adalah standar terbuka untuk mengirim ketiganya ke alat pilihanmu, misalnya Grafana, Jaeger, atau layanan berbayar.
### Empat sinyal emas
1. **Lama**: berapa p95 dan p99-nya?
2. **Lalu lintas**: berapa permintaan per detik?
3. **Galat**: berapa persen yang gagal?
4. **Kejenuhan**: seberapa penuh prosesor, memori, disk, dan pool?
```node
const catatan = [];
const ukur = (status, ms) => catatan.push({ status, ms });
for (let i = 0; i < 95; i++) ukur(200, 40 + i);
for (let i = 0; i < 5; i++) ukur(503, 900);

const urut = catatan.map((x) => x.ms).sort((a, b) => a - b);
console.log({
  permintaan: catatan.length,
  galatPersen: (catatan.filter((x) => x.status >= 500).length / catatan.length) * 100,
  p50: urut[49],
  p99: urut[98],
});
```
### Target yang disepakati
: SLI :: Yang diukur, misalnya persen permintaan berhasil.
: SLO :: Targetnya, misalnya 99,9% dalam 30 hari.
: Error budget :: Sisa yang boleh gagal. Untuk 99,9%, sekitar 43 menit sebulan.
Kalau jatahnya masih ada, kamu boleh merilis dengan berani. Kalau habis, dahulukan perbaikan.
### Peringatan yang baik
- Berdasarkan yang dirasakan pengguna: galat naik atau jawaban lambat. Prosesor 90% belum tentu masalah.
- Setiap peringatan harus bisa ditindaklanjuti dan punya petunjuk.
- Kalau peringatan sering diabaikan, hapus atau perbaiki.
> Jangan memakai id pengguna sebagai label metrik. Setiap nilai baru membuat deret baru, dan penyimpananmu meledak. Id seperti itu tempatnya di log atau jejak.
?? be-pantau-jatah | tulis | Menghitung jatah galat | 40
Tulis `sisaJatah({ total, gagal }, slo)` dengan `slo` seperti `0.999`. Kembalikan berapa permintaan lagi yang boleh gagal, dibulatkan ke bilangan terdekat. Hasilnya boleh minus.
```solve
function sisaJatah({ total, gagal }, slo) {
  return Math.round(total * (1 - slo)) - gagal;
}
```
= sisaJatah({ total: 1_000_000, gagal: 400 }, 0.999) ==> 600
= sisaJatah({ total: 10_000, gagal: 25 }, 0.999) ==> -15 :: Minus berarti jatahnya habis
* Yang boleh gagal adalah `total * (1 - slo)`.
## be-sehat | Pemeriksaan kesehatan dan mati dengan rapi | Rilis tanpa memutus pengguna. | 7 | k8s-sehat,node-proses
### Dua pertanyaan yang berbeda
: Hidup? (liveness) :: Kalau tidak, nyalakan ulang. Jangan memeriksa database di sini.
: Siap? (readiness) :: Kalau tidak, jangan dikirimi permintaan dulu. Boleh memeriksa database.
Kalau pemeriksaan *hidup* ikut memeriksa database, gangguan database membuat semua server dinyalakan ulang bersamaan, dan keadaan makin parah.
```node
import { createServer } from "node:http";
import { once } from "node:events";

let siap = true;
const server = createServer((req, res) => {
  if (req.url === "/hidup") return res.writeHead(200).end("ok");
  if (req.url === "/siap") return res.writeHead(siap ? 200 : 503).end();
  res.end("halo");
});
server.listen(3000);
await once(server, "listening");

const status = async (path) => (await fetch(`http://localhost:3000${path}`)).status;
console.log(await status("/hidup"), await status("/siap"));
siap = false;
console.log(await status("/hidup"), await status("/siap"));
server.close();
```
### Mati dengan rapi
Saat merilis, sistem mengirim sinyal `SIGTERM`, menunggu sebentar (di Docker 10 detik), lalu mematikan paksa. Manfaatkan waktu itu:
1. Jawab *tidak siap* supaya permintaan baru dialihkan.
2. Berhenti menerima sambungan baru.
3. Selesaikan yang sedang berjalan.
4. Tutup database dan antrean.
5. Keluar.
```js
process.once("SIGTERM", async () => {
  siap = false;
  await new Promise((r) => setTimeout(r, 3000)); // beri waktu pembagi beban
  const paksa = setTimeout(() => process.exit(1), 8000);
  server.close(async () => {
    await pool.end();
    clearTimeout(paksa);
  });
});
```
Sesuaikan angkanya supaya totalnya lebih pendek dari batas platformmu.
> Di Docker, tulis `CMD ["node", "server.js"]`. Lewat `npm start` atau bentuk teks biasa, sinyalnya sering tidak sampai ke programmu.
?? be-sehat-siap | tulis | Status kesiapan | 35
`cek` berisi objek `{ nama: boolean }`. Tulis `kesiapan(cek)` yang mengembalikan `{ status: 200 }` kalau semuanya benar, atau `{ status: 503, gagal: [nama…] }`.
```solve
function kesiapan(cek) {
  const gagal = Object.keys(cek).filter((nama) => !cek[nama]);
  return gagal.length ? { status: 503, gagal } : { status: 200 };
}
```
= kesiapan({ database: true, redis: true }) ==> {"status":200}
= kesiapan({ database: false, redis: true }) ==> {"status":503,"gagal":["database"]}
* Kumpulkan nama yang gagal, lalu lihat apakah daftarnya kosong.
## be-docker | Membungkus dengan Docker | Lingkungan yang sama di mana pun. | 8 | docker,docker-compose
**Image** berisi programmu beserta semua yang dibutuhkannya. **Container** adalah image yang sedang berjalan.
```dockerfile
FROM node:26-slim AS bangun
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:26-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=bangun /app/node_modules ./node_modules
COPY --from=bangun /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]
```
: AS bangun :: Tahap pertama untuk membuat hasil. Alatnya tidak ikut ke image akhir.
: COPY package*.json :: Disalin lebih dulu supaya `npm ci` tidak diulang kalau hanya kodemu yang berubah.
: USER node :: Tidak berjalan sebagai root.
: EXPOSE :: Hanya keterangan. Portnya baru terbuka dengan `-p`.
### Beberapa layanan dengan Compose
```yaml
services:
  api:
    build: .
    ports: ["3000:3000"]
    environment:
      DATABASE_URL: postgres://kedai:rahasia@db:5432/kedai
    depends_on:
      db: { condition: service_healthy }
  db:
    image: postgres:17
    environment:
      POSTGRES_USER: kedai
      POSTGRES_PASSWORD: rahasia
      POSTGRES_DB: kedai
    volumes: ["data:/var/lib/postgresql/data"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U kedai"]
      interval: 3s
volumes:
  data:
```
```bash
docker compose up --build
docker compose logs -f api
docker compose down
```
Nama layanan menjadi alamatnya. Dari `api`, database ada di `db:5432`, bukan `localhost`.
`volumes` menyimpan data di luar container. Tanpa itu, data hilang saat containernya dihapus.
### Kebiasaan baik
- Buat `.dockerignore` berisi `node_modules`, `.git`, dan `.env`.
- Tulis versi yang jelas, jangan `latest`.
- Jangan memasukkan rahasia dengan `ENV` atau `COPY`. Lapisannya bisa dibaca siapa pun yang punya imagenya.
> Sandi di contoh Compose hanya untuk laptop. Di server, ambil dari pengelola rahasia.
! connect ECONNREFUSED 127.0.0.1:5432 | Di dalam container, localhost berarti container itu sendiri. | Alamat databasenya masih localhost. | Pakai nama layanan, misalnya `db`.
?? be-docker-lengkap | isi | Dockerfile kecil | 35 | dockerfile
Lengkapi: pasang paket dari lockfile, jalankan sebagai pengguna `node`, dan nyalakan `server.js` supaya sinyalnya sampai.
```start
FROM node:26-slim
WORKDIR /app
COPY package*.json ./
RUN npm ___ --omit=dev
COPY . .
___ node
CMD ["___", "server.js"]
```
```solve
FROM node:26-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
USER node
CMD ["node", "server.js"]
```
~ RUN npm ci --omit=dev :: Memasang persis menurut lockfile
~ USER node :: Tidak berjalan sebagai root
~ CMD ["node", "server.js"] :: Program dijalankan langsung
* `npm ci` memasang tepat seperti yang tertulis di lockfile.
## be-ci | Dari commit ke server | Tes, bangun, dan rilis otomatis. | 7 | gh-actions
**CI** menjalankan tes di setiap perubahan. **CD** meneruskannya sampai rilis. Orang boleh lupa, mesin tidak.
```yaml
# .github/workflows/api.yml
name: API
on:
  push: { branches: [main] }
  pull_request:
permissions:
  contents: read
jobs:
  tes:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:17
        env: { POSTGRES_PASSWORD: tes }
        ports: ["5432:5432"]
        options: >-
          --health-cmd pg_isready --health-interval 5s
          --health-timeout 5s --health-retries 10
    env:
      DATABASE_URL: postgres://postgres:tes@localhost:5432/postgres
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v6
        with: { node-version: 26, cache: npm }
      - run: npm ci
      - run: npm run migrasi
      - run: npm test
```
: services :: Database sungguhan yang hidup selama tes.
: permissions :: Hak sekecil mungkin untuk token otomatisnya.
### Isi jalur yang lengkap
1. Periksa gaya dan tipe.
2. Jalankan tes.
3. Bangun **satu** image dan beri nama menurut commit, misalnya `kedai:3f9c1b`.
4. Pasang di staging, lalu periksa.
5. Pasang image yang **sama** di produksi.
Kalau dibangun ulang untuk produksi, yang kamu rilis bukan yang kamu uji.
### Buat cepat
Kalau jalurnya lebih dari 10 menit, orang mulai menumpuk perubahan. Simpan cache paket, dan jalankan bagian yang tidak saling bergantung secara bersamaan.
> Aksi buatan orang lain ikut membaca rahasiamu. Pakai yang tepercaya, dan kunci ke satu commit untuk bagian yang sensitif.
?? be-ci-urut | tulis | Berhenti saat gagal | 40
Tulis `async jalur(langkah)`. `langkah` berisi `{ nama, jalan }` dengan `jalan` async. Kerjakan berurutan. Kembalikan `{ lulus: true, selesai }` atau, begitu ada yang gagal, `{ lulus: false, selesai, gagal: nama }`. `selesai` adalah daftar nama yang berhasil.
```solve
async function jalur(langkah) {
  const selesai = [];
  for (const { nama, jalan } of langkah) {
    try {
      await jalan();
    } catch {
      return { lulus: false, selesai, gagal: nama };
    }
    selesai.push(nama);
  }
  return { lulus: true, selesai };
}
```
= jalur([{ nama: "tes", jalan: async () => {} }, { nama: "bangun", jalan: async () => {} }]) ==> {"lulus":true,"selesai":["tes","bangun"]}
= jalur([{ nama: "tes", jalan: async () => {} }, { nama: "bangun", jalan: async () => { throw new Error("x"); } }, { nama: "rilis", jalan: async () => {} }]) ==> {"lulus":false,"selesai":["tes"],"gagal":"bangun"} :: Rilis tidak dijalankan
* `return` di dalam `catch` menghentikan perulangan.
## be-rilis | Merilis dengan aman | Rolling, blue-green, canary, dan saklar fitur. | 7 | sre-canary,mf-saklar
: Rolling :: Server diganti satu per satu. Umum dan hemat. Dua versi hidup bersamaan.
: Blue-green :: Versi baru disiapkan lengkap di samping yang lama, lalu lalu lintas dipindahkan sekaligus. Mudah dikembalikan, tetapi butuh dua kali sumber daya.
: Canary :: Versi baru menerima 1% pengunjung dulu, lalu naik kalau angkanya baik.
### Saklar fitur
Memasang kode dan membuka fitur adalah dua hal berbeda. Dengan saklar, kode baru sudah ada di produksi tetapi belum terlihat.
```node
import { createHash } from "node:crypto";

function menyala(fitur, penggunaId, persen) {
  const angka = createHash("sha256").update(`${fitur}:${penggunaId}`).digest().readUInt32BE(0) % 100;
  return angka < persen;
}
const jumlah = (persen) => Array.from({ length: 1000 }, (_, i) => menyala("checkout-baru", i, persen)).filter(Boolean).length;
console.log(jumlah(0), jumlah(100));
console.log(jumlah(10) > 70 && jumlah(10) < 130);
console.log(menyala("checkout-baru", 7, 50) === menyala("checkout-baru", 7, 50));
```
Pengguna yang sama selalu mendapat jawaban yang sama, jadi tampilannya tidak berganti-ganti. Hapus saklarnya setelah fitur terbuka untuk semua.
### Kembali ke versi lama
Siapkan caranya **sebelum** merilis, dan pastikan cukup satu perintah. Yang sering menghalangi adalah database: kalau kolom sudah dihapus, versi lama tidak bisa berjalan. Karena itu migrasinya dibuat bertahap.
### Setelah merilis
Amati galat dan waktu jawab selama beberapa menit. Rilis kecil yang sering lebih aman daripada rilis besar sebulan sekali, karena penyebab masalahnya mudah ditemukan.
> Jangan merilis lalu langsung pulang.
?? be-rilis-canary | tulis | Naik, tahan, atau kembali | 40
Tulis `putusan(lama, baru)`. Keduanya berisi `{ total, gagal }`. Kalau `baru.total` kurang dari 100, kembalikan `"tahan"`. Kalau tingkat gagal versi baru lebih dari dua kali versi lama, `"kembali"`. Selain itu `"naik"`.
```solve
function putusan(lama, baru) {
  if (baru.total < 100) return "tahan";
  return baru.gagal / baru.total > 2 * (lama.gagal / lama.total) ? "kembali" : "naik";
}
```
= putusan({ total: 10000, gagal: 100 }, { total: 500, gagal: 4 }) ==> "naik"
= putusan({ total: 10000, gagal: 100 }, { total: 500, gagal: 50 }) ==> "kembali"
= putusan({ total: 10000, gagal: 100 }, { total: 20, gagal: 20 }) ==> "tahan" :: Data masih terlalu sedikit
* Bandingkan tingkatnya (gagal dibagi total), bukan jumlahnya.
## be-cadangan | Cadangan dan pemulihan | Data yang benar-benar bisa kembali. | 6 | pg-cadangan
Server bisa dibuat ulang dalam sepuluh menit. Data tidak.
```bash
pg_dump --format=custom --file=kedai.dump "$DATABASE_URL"
createdb kedai_coba
pg_restore --dbname=kedai_coba --no-owner kedai.dump
psql kedai_coba -c "SELECT count(*) FROM pesanan"
```
: pg_dump :: Salinan pada satu saat. Aplikasi tetap bisa dipakai.
: pg_restore :: Mengembalikan ke database lain untuk diperiksa.
### Dua angka yang harus ditentukan
: RPO :: Berapa banyak data yang boleh hilang? Cadangan harian berarti bisa kehilangan 24 jam.
: RTO :: Berapa lama boleh mati?
Untuk RPO yang kecil, simpan juga catatan perubahan (*WAL*) secara terus-menerus. Dengan itu kamu bisa kembali ke detik tertentu. Kebanyakan database terkelola menyediakannya dengan nama *point-in-time recovery*.
### Aturan 3-2-1
Tiga salinan, di dua tempat berbeda, dan satu di lokasi lain. Salinan di server yang sama ikut hilang bersama servernya.
### Replika bukan cadangan
`DELETE` tanpa `WHERE` langsung ikut dijalankan di replika. Cadangan melindungimu dari kesalahan manusia, replika tidak.
### Latihan memulihkan
Cadangan yang belum pernah dipulihkan hanyalah harapan. Jadwalkan latihan, catat berapa lama, dan tulis langkahnya.
> Cadangan berisi semua data pengguna. Enkripsi, batasi siapa yang bisa membukanya, dan hapus yang sudah terlalu lama.
?? be-cadangan-simpan | tulis | Cadangan mana yang dihapus? | 40
`daftar` berisi tanggal seperti `"2026-12-23"`. Tulis `hapus(daftar, simpan)` yang mengembalikan tanggal yang harus dihapus: semua kecuali `simpan` tanggal **terbaru**, terurut dari yang paling lama.
```solve
function hapus(daftar, simpan) {
  const urut = [...daftar].sort();
  return urut.slice(0, Math.max(0, urut.length - simpan));
}
```
= hapus(["2026-12-23", "2026-12-20", "2026-12-22", "2026-12-21"], 2) ==> ["2026-12-20","2026-12-21"]
= hapus(["2026-12-23"], 7) ==> [] :: Tidak menghapus kalau masih sedikit
* Tanggal ISO bisa diurutkan sebagai teks.
## be-insiden | Saat produksi bermasalah | Pulihkan dulu, cari sebab kemudian. | 6 | sre-insiden
### Urutannya
1. **Kabari.** Satu orang memimpin, dan satu tempat untuk berkoordinasi.
2. **Pulihkan.** Kembali ke versi lama, matikan saklar fitur, atau tambah server.
3. **Kabari pengguna** dengan jujur dan berkala.
4. **Cari sebabnya** setelah keadaan tenang.
Godaan terbesar adalah mencari sebab sementara pengguna masih terdampak.
### Pertanyaan pertama
- Kapan mulainya?
- Apa yang berubah tepat sebelum itu? Rilis, pengaturan, atau lonjakan pengunjung?
- Siapa yang terkena: semua, satu wilayah, atau satu fitur?
```node
const kejadian = [
  { jam: "13:40", apa: "rilis 3f9c1b" },
  { jam: "13:42", apa: "galat naik menjadi 12%" },
  { jam: "13:10", apa: "ganti pengaturan cache" },
];
const mulai = "13:42";
console.log(kejadian.filter((k) => k.jam < mulai).sort((a, b) => b.jam.localeCompare(a.jam)));
```
Perubahan terakhir sebelum masalah adalah tersangka pertama.
### Catatan setelah kejadian
Tulis tanpa menyalahkan orang: apa yang terjadi, dampaknya, garis waktu, mengapa sistem membiarkannya terjadi, dan tindakan yang punya pemilik serta tenggat.
```banding text
Penyebab: Budi salah menghapus tabel.
---
Penyebab: akun untuk membaca laporan juga bisa menghapus tabel produksi.
---
Orang selalu bisa salah. Yang bisa diperbaiki adalah sistemnya.
```
> Simpan langkah pemulihan (*runbook*) di tempat yang tetap bisa dibuka saat servermu mati.
?? be-insiden-tersangka | tulis | Perubahan terakhir | 35
`perubahan` berisi `{ pada, apa }` dengan `pada` berupa angka. Tulis `tersangka(perubahan, mulai)` yang mengembalikan `apa` dari perubahan terbaru sebelum atau tepat pada `mulai`, atau `null`.
```solve
function tersangka(perubahan, mulai) {
  const sebelum = perubahan.filter((p) => p.pada <= mulai).sort((a, b) => b.pada - a.pada);
  return sebelum[0]?.apa ?? null;
}
```
= tersangka([{ pada: 10, apa: "cache" }, { pada: 40, apa: "rilis" }, { pada: 50, apa: "indeks" }], 42) ==> "rilis"
= tersangka([{ pada: 50, apa: "indeks" }], 42) ==> null :: Tidak ada perubahan sebelumnya
* Saring yang sebelum `mulai`, lalu urutkan dari yang terbaru.
