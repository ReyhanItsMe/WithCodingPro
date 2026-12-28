# Fitur yang bertahan

## fn-unggah | Mengunggah berkas dengan aman | Ukuran, jenis isi, nama acak, dan tempat simpan yang tidak bisa dieksekusi. | 15 | mw-multer,owasp-upload,ex-static
Unggahan adalah kiriman berkas dari orang asing. Perlakukan isinya sebagai data busuk sampai terbukti sebaliknya, dan jangan pernah simpan dengan nama yang dibuat pengirim.
```js
import multer from "multer";

const unggah = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(req, file, cb) {
    const boleh = ["image/png", "image/jpeg", "image/webp"].includes(file.mimetype);
    cb(boleh ? null : new Error("Jenis berkas tidak didukung"), boleh);
  },
});

app.post("/api/foto", wajibMasuk, unggah.single("foto"), async (req, res) => {
  const nama = `${randomBytes(12).toString("hex")}.png`;
  await simpanan.simpanFoto(req.pengguna.id, nama, req.file.buffer);
  res.status(201).json({ nama });
});
```
: limits fileSize :: Berkas raksasa ditolak saat masih di jalan masuk, bukan sesudah memenuhi memori server.
: jenis isi diperiksa :: Ekstensi nama bisa dipalsukan, jadi jenis dari isi berkasnya yang diperiksa. Berkas foto yang ternyata skrip ditolak.
: nama acak :: Nama asli seperti `../../server.js` tidak pernah menyentuh sistem berkas. Nama baru dibuat server.
: simpan di luar public :: Foto profil yang perlu izin disimpan privat dan dilayani lewat rute yang memeriksa pemilik. Yang publik pun tidak boleh bisa dieksekusi server.
> Berkas yang tampil di halaman orang lain selalu potensi penularan. Kirim sebagai data dengan content-type yang benar, dan jangan pernah menjalankannya sebagai kode.

?? fn-unggah-periksa | tulis | Berkas yang boleh masuk | 25
Tulis `periksaBerkas(berkas)`. Benar bila `size` bilangan bulat lebih dari 0 dan paling besar 5 MB (5 * 1024 * 1024), dan `mime` salah satu dari `image/png`, `image/jpeg`, `image/webp`.
```solve
function periksaBerkas(berkas) {
  const mimeBoleh = ["image/png", "image/jpeg", "image/webp"].includes(berkas?.mime);
  const ukuranBoleh = Number.isInteger(berkas?.size) && berkas.size > 0 && berkas.size <= 5 * 1024 * 1024;
  return mimeBoleh && ukuranBoleh;
}
```
= periksaBerkas({ size: 1000, mime: "image/png" }) ==> true
= periksaBerkas({ size: 6 * 1024 * 1024, mime: "image/png" }) ==> false :: Kebesaran
= periksaBerkas({ size: 1000, mime: "text/html" }) ==> false :: Jenisnya berbahaya
= periksaBerkas({ size: 0, mime: "image/png" }) ==> false
* Ekstensi nama berkas tidak termasuk yang diperiksa di sini.
?? fn-unggah-nama | perbaiki | Nama berkas buatan server | 25
`namaAman(acak, ext)` harus memakai nama acak dari server dan hanya mempertahankan extensi gambar yang diizinkan. Selainnya menjadi `.bin`.
```start
function namaAman(acak, ext) {
  return acak + "." + ext;
}
```
```solve
function namaAman(acak, ext) {
  const boleh = ["png", "jpg", "jpeg", "webp"];
  const bersih = String(ext ?? "").toLowerCase();
  return `${acak}.${boleh.includes(bersih) ? bersih : "bin"}`;
}
```
= namaAman("abc123", "png") ==> "abc123.png"
= namaAman("abc123", "PNG") ==> "abc123.png"
= namaAman("abc123", "exe") ==> "abc123.bin" :: Aplikasi tidak pernah lolos
= namaAman("../../jahat", "png") ==> "../../jahat.png" :: Nama acak dari server tidak berisi jalur dari pengguna
* Nama asli dari pengguna tidak dipakai sama sekali.

## fn-latar | Pekerjaan latar dan antrean | Email dan laporan dikerjakan belakangan, dengan percobaan ulang yang terbatas. | 15 | nd-sqlite,mdn-idempoten
Mengirim email atau membuat laporan bisa menunggu detik sampai menit. Pengguna tidak boleh menunggu itu di halaman yang sama.
```js
export const simpananKerja = {
  antre(jenis, data) {
    db.prepare("INSERT INTO pekerjaan (jenis, data, status) VALUES (?, ?, 'pending')")
      .run(jenis, JSON.stringify(data));
  },
};

async function pekerja() {
  const job = ambilBerikutnya();
  if (!job) return;
  try {
    await kerjakan(job);
    tandaiSelesai(job.id);
  } catch (e) {
    jadwalkanUlang(job.id, jedaCoba(job.percobaan));
  }
}
```
: pekerjaan persisten :: Antrean disimpan di tabel database, bukan hanya di memori. Server yang mati di tengah jalan tidak menghilangkan email yang belum terkirim.
: kerjakan di luar respons :: Rute hanya mencatat pekerjaan lalu langsung menjawab. Pekerja berkala mengambilnya sesudahnya.
: jeda bertambah :: Percobaan ulang diberi jeda yang membesar, bukan menghantam layanan yang sedang sakit berkali-kali.
: batas percobaan :: Pekerjaan yang selalu gagal berhenti dan masuk daftar periksa manusia, bukan berputar selamanya.
> Pekerja boleh mengambil pekerjaan yang sama dua kali. Kerjakan selalu dengan kunci idempotency, sama seperti kiriman pesanan.

?? fn-latar-backoff | tulis | Jeda percobaan ulang | 25
Tulis `jedaCoba(percobaan)`. Hasilnya `1000 * 2^percobaan` milidetik, paling besar 60000. Percobaan mulai dari 0.
```solve
function jedaCoba(percobaan) {
  const n = Number.isInteger(percobaan) && percobaan > 0 ? percobaan : 0;
  return Math.min(60000, 1000 * 2 ** n);
}
```
= jedaCoba(0) ==> 1000
= jedaCoba(3) ==> 8000
= jedaCoba(99) ==> 60000 :: Ada batasnya
= jedaCoba(-1) ==> 1000 :: Negatif dianggap percobaan pertama
* Jeda yang membesar memberi layanan yang sakit waktu bernapas.
?? fn-latar-siap | perbaiki | Pekerjaan yang siap diambil | 20
`pekerjaanSiap` hanya benar bila statusnya `pending` dan jadwalnya sudah lewat atau sekarang.
```start
function pekerjaanSiap(job) {
  return job.status === "pending";
}
```
```solve
function pekerjaanSiap(job, sekarang) {
  return job.status === "pending" && job.jadwal <= sekarang;
}
```
= pekerjaanSiap({ status: "pending", jadwal: 50 }, 100) ==> true
= pekerjaanSiap({ status: "pending", jadwal: 150 }, 100) ==> false :: Belum waktunya
= pekerjaanSiap({ status: "selesai", jadwal: 50 }, 100) ==> false
* Pekerja yang bangun terlalu cepat tidak boleh mengambil kerjaan masa depan.

## fn-realtime | Realtime ringan: polling, SSE, WebSocket | Memilih cara layar segar sendiri tanpa membebani server. | 13 | mdn-sse,ex-ws,mdn-fetch
Layar yang segar sendiri tidak selalu butuh WebSocket. Pilih yang paling sederhana yang menyelesaikan masalahnya.
```js
app.get("/api/acara", async (req, res) => {
  res.setHeader("content-type", "text/event-stream");
  res.setHeader("cache-control", "no-cache");
  const kabar = (pesan) => res.write(`data: ${JSON.stringify(pesan)}\n\n`);
  daftarAcara.add(kabar);
  req.on("close", () => daftarAcara.delete(kabar));
});
```
```js
const sumber = new EventSource("/api/acara");
sumber.onmessage = (e) => gambar(JSON.parse(e.data));
sumber.onerror = () => setTimeout(() => sumber.close(), 5000);
```
: polling :: Browser bertanya tiap beberapa detik. Paling sederhana, boros sedikit, cukup untuk dapur dan laporan.
: SSE :: Server mengirim acara satu arah lewat HTTP biasa. `EventSource` menyambung ulang sendiri saat putus.
: WebSocket :: Dua arah penuh untuk chat dan kolaborasi. Lebih berat dan perlu penjaga sambungan yang rajin.
: nomor urut pesan :: Setiap acara diberi seq. Klien yang menyambung ulang meminta yang sesudah seq terakhirnya, bukan menerima duplikat.
> Mulai dari polling. Naik ke SSE atau WebSocket hanya bila jeda polling benar-benar terasa oleh pengguna.

?? fn-realtime-urutan | tulis | Pesan sesudah seq terakhir | 25
Tulis `sesudah(seqTerakhir, daftar)`. Kembalikan pesan yang `seq`-nya lebih besar dari seqTerakhir, dengan urutan menaik.
```solve
function sesudah(seqTerakhir, daftar) {
  return daftar
    .filter((p) => p.seq > seqTerakhir)
    .sort((a, b) => a.seq - b.seq);
}
```
= sesudah(2, [{ seq: 3 }, { seq: 1 }, { seq: 4 }]) ==> [{"seq":3},{"seq":4}]
= sesudah(9, [{ seq: 3 }]) ==> []
* Klien yang putus meminta dari seq terakhirnya.
?? fn-realtime-gabung | perbaiki | Menggabung tanpa duplikat | 25
`gabungPesan` menggabung dua daftar pesan dan mengurutkan seq. Pesan dengan seq yang sama hanya boleh tampil sekali.
```start
function gabungPesan(lama, baru) {
  return [...lama, ...baru].sort((a, b) => a.seq - b.seq);
}
```
```solve
function gabungPesan(lama, baru) {
  const peta = new Map();
  for (const p of [...lama, ...baru]) peta.set(p.seq, p);
  return [...peta.values()].sort((a, b) => a.seq - b.seq);
}
```
= gabungPesan([{ seq: 1 }, { seq: 2 }], [{ seq: 2 }, { seq: 3 }]) ==> [{"seq":1},{"seq":2},{"seq":3}]
= gabungPesan([], [{ seq: 5 }]) ==> [{"seq":5}]
* Map dengan kunci seq menyatukan yang ganda.
