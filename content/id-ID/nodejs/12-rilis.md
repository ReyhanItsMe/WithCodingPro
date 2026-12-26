# Rilis dan operasi
## nd-log | Catatan server dengan Pino | Catatan JSON yang bisa dicari. | 6 | pino
`console.log` cukup saat belajar. Di server, kamu perlu waktu, tingkat, dan data yang bisa disaring.
```bash
npm install pino
```
```js
// catat.mjs
import pino from "pino";

const log = pino({
  level: process.env.LOG_LEVEL ?? "info",
  redact: ["sandi", "req.headers.authorization"],
  base: null,
  timestamp: false,
});

log.info({ pesanan: 7, ms: 12 }, "Pesanan dibuat");
log.warn({ email: "sabrina@contoh.id", sandi: "rahasia" }, "Gagal masuk");
log.debug("tidak tampil");

const permintaan = log.child({ nomor: "a1b2" });
permintaan.error({ err: { message: "Koneksi putus" } }, "Database gagal");
```
```out
{"level":30,"pesanan":7,"ms":12,"msg":"Pesanan dibuat"}
{"level":40,"email":"sabrina@contoh.id","sandi":"[Redacted]","msg":"Gagal masuk"}
{"level":50,"nomor":"a1b2","err":{"type":"Object","message":"Koneksi putus","stack":""},"msg":"Database gagal"}
```
: level :: Tingkat paling rendah yang ditulis. `info` bernilai 30, `warn` 40, `error` 50.
: redact :: Menyensor data rahasia.
: child :: Catatan turunan yang selalu membawa data tertentu, misalnya nomor permintaan.
Contoh ini mematikan `timestamp` supaya mudah dibaca. Di server, biarkan menyala.
### Aturan mencatat
1. Tulis ke `stdout`. Biarkan sistem yang menyimpan dan memutar filenya.
2. Jangan pernah mencatat kata sandi, token, atau nomor kartu.
3. Beri setiap permintaan satu nomor, lalu ikutkan di semua catatannya.
4. `error` hanya untuk hal yang perlu diperiksa orang.
Saat mengembangkan, `node server.js | npx pino-pretty` membuatnya enak dibaca.
?? nd-log-sensor | tulis | Menyensor data | 35
Tulis `sensor(data, rahasia)` yang mengembalikan **salinan** `data`, dengan nilai semua kunci di array `rahasia` diganti `"[rahasia]"`. Kunci yang tidak ada tidak boleh ditambahkan.
```solve
function sensor(data, rahasia) {
  return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, rahasia.includes(k) ? "[rahasia]" : v]));
}
```
= sensor({ nama: "Sabrina", sandi: "x" }, ["sandi", "token"]) ==> {"nama":"Sabrina","sandi":"[rahasia]"}
= (() => { const a = { sandi: "x" }; sensor(a, ["sandi"]); return a; })() ==> {"sandi":"x"} :: Data aslinya tidak berubah
* `Object.entries` lalu `Object.fromEntries`.
## nd-tutup | Berhenti dengan rapi | SIGTERM, koneksi yang tersisa, dan pemeriksaan kesehatan. | 8 | ex-tutup,api-process,api-http
Setiap kali versi baru dipasang, server lama dimatikan. Kalau berhenti mendadak, pesanan yang sedang diproses ikut hilang.
```js
// tutup.mjs
import { createServer } from "node:http";
import { once } from "node:events";
import { setTimeout as tunggu } from "node:timers/promises";

const server = createServer(async (req, res) => {
  await tunggu(200);
  res.end("pesanan tersimpan");
});
server.listen(3000);
await once(server, "listening");

async function berhenti(sinyal) {
  console.log(sinyal, "- tidak menerima permintaan baru");
  setTimeout(() => process.exit(1), 10_000).unref();
  await new Promise((selesai) => server.close(selesai));
  console.log("semua permintaan selesai, database ditutup");
}
process.once("SIGTERM", berhenti);
process.once("SIGINT", berhenti);

const jawaban = fetch("http://localhost:3000").then((r) => r.text());
await tunggu(50);
process.kill(process.pid, "SIGTERM");
console.log("pengunjung menerima:", await jawaban);
```
```out
SIGTERM - tidak menerima permintaan baru
pengunjung menerima: pesanan tersimpan
semua permintaan selesai, database ditutup
```
: SIGTERM :: Permintaan berhenti dari systemd, Docker, atau Kubernetes.
: SIGINT :: Ctrl+C.
: server.close :: Berhenti menerima yang baru, lalu menunggu yang lama selesai.
: unref() :: Pengatur waktu ini tidak menahan program supaya tetap hidup.
Batas 10 detik memastikan server tetap berhenti walaupun ada permintaan yang macet.
### Urutan yang benar
1. Berhenti menerima permintaan baru.
2. Tunggu yang sedang berjalan.
3. Hentikan jadwal dan antrean.
4. Tutup database.
### Pemeriksaan kesehatan
```js
app.get("/sehat", (req, res) => res.send("ok"));
app.get("/siap", async (req, res) => {
  await pool.query("SELECT 1");
  res.send("ok");
});
```
: /sehat :: Apakah prosesnya hidup? Jangan memeriksa database di sini. Kalau tidak, database yang tersendat membuat semua server dimatikan.
: /siap :: Apakah sudah boleh menerima pengunjung?
> SIGTERM tidak ada di Windows. Di sana program langsung dimatikan, jadi uji bagian ini di Linux atau Docker.
?? nd-tutup-urut | tulis | Menutup berurutan | 40
Tulis `async tutupSemua(daftar)`. `daftar` berisi fungsi async. Jalankan **berurutan**. Kalau satu gagal, lanjutkan ke berikutnya. Kembalikan jumlah yang gagal.
```solve
async function tutupSemua(daftar) {
  let gagal = 0;
  for (const tutup of daftar) {
    try {
      await tutup();
    } catch {
      gagal++;
    }
  }
  return gagal;
}
```
= (async () => { const u = []; const n = await tutupSemua([async () => { await null; await null; u.push("server"); }, async () => { u.push("database"); }]); return [u, n]; })() ==> [["server","database"],0] :: Berurutan
= (async () => { const u = []; const n = await tutupSemua([async () => { throw new Error("x"); }, async () => { u.push("database"); }]); return [u, n]; })() ==> [["database"],1] :: Yang gagal tidak menghentikan sisanya
* `for…of` dengan `await`, dan `try` di dalam perulangannya.
## nd-email | Mengirim email | Nodemailer dan antrean kecil. | 6 | nodemailer
```bash
npm install nodemailer
```
```js
import nodemailer from "nodemailer";

const pos = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: 465,
  secure: true,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

await pos.sendMail({
  from: "Kedai Sabrina <halo@kedai.example>",
  to: "budi@contoh.id",
  subject: "Pesanan 7 siap",
  text: "Pesananmu sudah bisa diambil.",
  html: "<p>Pesananmu sudah bisa diambil.</p>",
});
```
: text :: Versi tanpa HTML. Selalu sertakan, supaya tidak dianggap spam.
: from :: Harus dari domain milikmu yang sudah diberi SPF, DKIM, dan DMARC.
### Mencoba tanpa mengirim
```js
// surat.mjs
import nodemailer from "nodemailer";

const pos = nodemailer.createTransport({ jsonTransport: true });
const hasil = await pos.sendMail({ from: "a@contoh.id", to: "b@contoh.id", subject: "Uji", text: "Halo" });
const surat = JSON.parse(hasil.message);
console.log(surat.subject, "->", surat.to[0].address);
```
```out
Uji -> b@contoh.id
```
### Jangan membuat pengunjung menunggu
Mengirim email bisa butuh beberapa detik, dan kadang gagal. Simpan dulu tugasnya di tabel, jawab pengunjung, lalu kirim dari proses terpisah yang mencoba lagi kalau gagal. Untuk skala besar ada paket `bullmq` yang memakai Redis.
### Isi yang aman
Nama pengguna yang masuk ke HTML email harus di-escape, sama seperti di halaman web. Tautan ganti kata sandi memakai nomor acak, berlaku paling lama satu jam, dan hanya sekali pakai.
?? nd-email-ulang | tulis | Mencoba lagi | 45
Tulis `async cobaLagi(kerja, kali)`. Jalankan `kerja()`. Kalau gagal, ulangi sampai paling banyak `kali` percobaan. Kalau semuanya gagal, lempar galat yang terakhir.
```solve
async function cobaLagi(kerja, kali) {
  let terakhir;
  for (let i = 0; i < kali; i++) {
    try {
      return await kerja();
    } catch (e) {
      terakhir = e;
    }
  }
  throw terakhir;
}
```
= (async () => { let n = 0; const h = await cobaLagi(async () => { if (++n < 3) throw new Error("gagal"); return "terkirim"; }, 5); return [h, n]; })() ==> ["terkirim",3]
= (async () => { let n = 0; const p = await cobaLagi(async () => { throw new Error(`ke-${++n}`); }, 3).catch((e) => e.message); return [p, n]; })() ==> ["ke-3",3] :: Berhenti sesudah batasnya
* `return await` penting, supaya galatnya tertangkap oleh `try`.
## nd-cli | Membuat perintah terminal | Alat sendiri yang bisa dipasang dengan npm. | 7 | api-util,npm-json,npm-publish
```js
// catat.js
import { parseArgs } from "node:util";
import { appendFile, readFile } from "node:fs/promises";

const BANTUAN = `Pemakaian: catat <tambah|lihat> [teks] [--file nama]`;
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { file: { type: "string", short: "f", default: "catatan.txt" }, help: { type: "boolean", short: "h" } },
});
const [perintah, ...kata] = positionals;

if (values.help || !perintah) {
  console.log(BANTUAN);
} else if (perintah === "tambah") {
  await appendFile(values.file, `${kata.join(" ")}\n`);
  console.log("Tersimpan");
} else if (perintah === "lihat") {
  process.stdout.write(await readFile(values.file, "utf8"));
} else {
  console.error(`Perintah tidak dikenal: ${perintah}`);
  process.exitCode = 2;
}
```
```bash
node catat.js tambah beli kopi
node catat.js tambah -f belanja.txt gula
node catat.js lihat
node catat.js hapus; echo "kode: $?"
```
```out
Tersimpan
Tersimpan
beli kopi
Perintah tidak dikenal: hapus
kode: 2
```
### Menjadi perintah sungguhan
Tulis baris ini paling atas di `catat.js`, sebelum apa pun, supaya sistem tahu file itu dijalankan dengan Node.js:
```bash
#!/usr/bin/env node
```
Lalu daftarkan nama perintahnya di `package.json`:
```json
{
  "name": "catat-sabrina",
  "version": "1.0.0",
  "type": "module",
  "bin": { "catat": "./catat.js" },
  "files": ["catat.js"],
  "engines": { "node": ">=22" }
}
```
```bash
npm link
catat tambah halo
```
`npm link` memasang perintahnya di komputermu. Untuk dibagikan, `npm publish`.
### Perintah yang enak dipakai
1. `--help` selalu tersedia.
2. Hasil ditulis ke `stdout`, galat ke `stderr`.
3. Kode akhir 0 berarti berhasil, selain itu gagal.
4. Tanya dulu sebelum menghapus.
Untuk banyak perintah bertingkat, paket `commander` lebih praktis.
> Sebelum menerbitkan, jalankan `npm pack --dry-run` dan baca daftar filenya. Jangan sampai `.env` ikut terkirim.
?? nd-cli-baca | tulis | Membaca pilihan | 40
Tulis `baca(args)` dengan `parseArgs`. Pilihan `--jumlah` (`-n`) berupa teks dengan bawaan `"1"`, dan `--panas` berupa boolean. Kembalikan `{ menu, jumlah, panas }`. `menu` adalah kata pertama tanpa pilihan, `jumlah` berupa angka, dan `panas` bernilai `false` kalau tidak ditulis.
```solve
import { parseArgs } from "node:util";

function baca(args) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      jumlah: { type: "string", short: "n", default: "1" },
      panas: { type: "boolean", default: false },
    },
  });
  return { menu: positionals[0], jumlah: Number(values.jumlah), panas: values.panas };
}
```
= baca(["kopi", "-n", "3", "--panas"]) ==> {"menu":"kopi","jumlah":3,"panas":true}
= baca(["teh"]) ==> {"menu":"teh","jumlah":1,"panas":false}
* Kirim `args` ke `parseArgs` supaya tidak membaca `process.argv`.
## nd-docker | Node.js di Docker | Image kecil dan aman. | 7 | docker,learn-prod
```dockerfile
# Dockerfile
FROM node:26-slim AS paket
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:26-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=paket /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]
```
```text
# .dockerignore
node_modules
.env
.git
```
```bash
docker build -t kedai .
docker run -p 3000:3000 --env-file .env --init kedai
```
: npm ci --omit=dev :: Tanpa alat pengembangan.
: COPY package.json dulu :: Pemasangan paket tidak diulang kalau hanya kodemu yang berubah.
: USER node :: Tidak berjalan sebagai root.
: --init :: Memberi proses induk kecil yang meneruskan sinyal dengan benar.
```banding dockerfile
CMD npm start
---
CMD ["node", "src/server.js"]
---
Lewat `npm` atau bentuk teks biasa, SIGTERM sering tidak sampai ke programmu. Server lalu dimatikan paksa setelah 10 detik.
```
### NODE_ENV=production
Express memakai nilai ini untuk menyimpan tampilan di cache dan tidak menampilkan jejak galat. Pasang di semua server.
> Jangan menaruh rahasia di `Dockerfile`. Isinya ikut tersimpan di setiap lapisan image dan bisa dibaca siapa pun yang memilikinya.
?? nd-docker-isi | isi | Dockerfile yang rapi | 30 | dockerfile
Lengkapi supaya paket dipasang persis menurut file kunci tanpa alat pengembangan, dan program tidak berjalan sebagai root.
```start
FROM node:26-slim
ENV NODE_ENV=___
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ___ --omit=___
COPY src ./src
___ node
CMD ["node", "src/server.js"]
```
```solve
FROM node:26-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
USER node
CMD ["node", "src/server.js"]
```
~ NODE_ENV=production :: Mode produksi
~ npm ci --omit=dev :: Hanya paket yang dibutuhkan
~ USER node :: Bukan root
* `npm ci` membaca `package-lock.json`.
## nd-server | Memasang di server | systemd, Nginx, dan HTTPS. | 8 | ex-aman,pm2,learn-prod
Tiga hal harus ada: program yang selalu hidup, HTTPS di depannya, dan cara memperbarui tanpa bingung.
### Menjaga program tetap hidup
systemd sudah ada di hampir semua server Linux.
```ini
# /etc/systemd/system/kedai.service
[Unit]
Description=Kedai Sabrina
After=network.target

[Service]
User=kedai
WorkingDirectory=/srv/kedai
EnvironmentFile=/etc/kedai.env
Environment=NODE_ENV=production
ExecStart=/usr/bin/node src/server.js
Restart=on-failure
TimeoutStopSec=15

[Install]
WantedBy=multi-user.target
```
```bash
sudo systemctl enable --now kedai
journalctl -u kedai -f
```
Pilihan lain adalah PM2: `pm2 start src/server.js --name kedai`, lalu `pm2 save` dan `pm2 startup`.
### Nginx di depan
```nginx
server {
  server_name kedai.example;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
  }
}
```
```bash
sudo certbot --nginx -d kedai.example
```
Nginx mengurus HTTPS dan pengunjung yang lambat. Dua baris terakhir dibutuhkan WebSocket. Pastikan Node.js mendengarkan di `127.0.0.1`, supaya tidak bisa dibuka langsung dari luar.
### Memperbarui
```bash
git pull
npm ci --omit=dev
node migrasi.mjs
sudo systemctl restart kedai
curl -f http://127.0.0.1:3000/sehat
```
### Tanpa mengurus server
Railway, Render, dan Fly.io menerima repositori atau Dockerfile, lalu mengurus sisanya. Bacalah `process.env.PORT`, karena portnya ditentukan mereka. Periksa apakah penyimpanan filenya permanen, sebab banyak yang terhapus setiap kali dipasang ulang.
### Daftar periksa sebelum rilis
- [ ] `NODE_ENV=production` terpasang.
- [ ] Rahasia ada di pengaturan server, tidak di Git.
- [ ] HTTPS aktif, dan cookie memakai `secure`.
- [ ] Halaman masuk dibatasi jumlah percobaannya.
- [ ] Database dicadangkan, dan pemulihannya pernah dicoba.
- [ ] Ada pemantau yang memberi tahu kalau `/sehat` tidak menjawab.
- [ ] Versi Node.js masih LTS.
?? nd-server-unit | isi | Unit systemd | 30 | ini
Lengkapi supaya program berjalan sebagai pengguna `kedai`, dinyalakan lagi kalau gagal, dan ikut menyala saat server dinyalakan.
```start
[Service]
___=kedai
WorkingDirectory=/srv/kedai
ExecStart=/usr/bin/node src/server.js
___=on-failure

[Install]
___=multi-user.target
```
```solve
[Service]
User=kedai
WorkingDirectory=/srv/kedai
ExecStart=/usr/bin/node src/server.js
Restart=on-failure

[Install]
WantedBy=multi-user.target
```
~ User=kedai :: Tidak berjalan sebagai root
~ Restart=on-failure :: Dinyalakan lagi kalau gagal
~ WantedBy=multi-user.target :: Ikut menyala saat server dinyalakan
* Bagian `[Install]` dibaca oleh `systemctl enable`.
