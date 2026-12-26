# Arsitektur
## be-monolit | Satu aplikasi atau banyak layanan | Monolit, modul, dan microservices. | 7 | mf-monolit,mf-micro
**Monolit** adalah satu aplikasi berisi semua fitur, dirilis bersama. **Microservices** memecahnya menjadi beberapa layanan yang dirilis sendiri-sendiri.
### Yang berubah saat dipecah
```banding text
Panggil fungsi: hampir seketika, selalu sampai
Satu transaksi untuk semua tabel
Satu log, satu rilis
---
Panggil lewat jaringan: beberapa milidetik, bisa gagal
Saga dan outbox untuk menyamakan data
Log tersebar, rilis terpisah
---
Keduanya sah. Yang kanan memberi kebebasan kepada banyak tim, dengan harga kerumitan yang harus dibayar terus-menerus.
```
### Mulai dari monolit yang rapi
Bagi kode menurut bidangnya: `menu`, `pesanan`, `pembayaran`. Setiap modul punya pintu masuk yang jelas dan tidak mengintip tabel modul lain.
```js
// pesanan/layanan.js
import { kurangiStok } from "../menu/index.js"; // pintu resmi
// jangan: import { db } dari "../menu/gudang.js"
```
Kalau suatu hari satu modul harus dipisah, garis potongnya sudah ada.
### Kapan memecah?
- Beberapa tim saling menunggu untuk merilis.
- Satu bagian butuh sumber daya yang jauh berbeda, misalnya mengolah video.
- Satu bagian harus tetap hidup saat yang lain mati.
Tim kecil dengan ribuan pengguna jarang membutuhkannya.
> Kalau semua layanan harus dirilis bersama dan memakai database yang sama, kamu mendapat kerumitan keduanya tanpa keuntungannya. Itu disebut *distributed monolith*.
### Mengganti sistem lama
Jangan menulis ulang semuanya sekaligus. Letakkan proxy di depan, lalu pindahkan satu rute demi satu rute ke sistem baru sampai yang lama kosong. Polanya bernama **strangler fig**.
?? be-monolit-batas | tulis | Penjaga batas modul | 45
Tulis `pelanggaran(impor)`. Setiap isi berupa `{ dari, ke }`, misalnya `{ dari: "pesanan/layanan.js", ke: "menu/gudang.js" }`. Kembalikan yang mengimpor file modul **lain** selain `index.js`-nya.
```solve
function pelanggaran(impor) {
  return impor.filter(({ dari, ke }) => {
    const [modulAsal] = dari.split("/");
    const [modulTujuan, file] = ke.split("/");
    return modulAsal !== modulTujuan && file !== "index.js";
  });
}
```
= pelanggaran([{ dari: "pesanan/layanan.js", ke: "menu/gudang.js" }, { dari: "pesanan/layanan.js", ke: "menu/index.js" }, { dari: "menu/layanan.js", ke: "menu/gudang.js" }]) ==> [{"dari":"pesanan/layanan.js","ke":"menu/gudang.js"}]
* Modul adalah bagian sebelum garis miring.
## be-acara | Bekerja dengan kejadian | Memisahkan yang terjadi dari yang menanggapinya. | 7 | rabbit,outbox
Saat pesanan dibayar: kirim email, tambah poin, beri tahu dapur, catat laporan. Kalau semuanya ditulis di fungsi `bayar`, fungsi itu membengkak setiap ada fitur baru.
```node
const pendengar = new Map();
const dengar = (nama, fungsi) => pendengar.set(nama, [...(pendengar.get(nama) ?? []), fungsi]);
async function terbitkan(nama, isi) {
  for (const h of await Promise.allSettled((pendengar.get(nama) ?? []).map(async (f) => f(isi))))
    if (h.status === "rejected") console.log("gagal:", h.reason.message);
}
dengar("pesanan.dibayar", ({ id }) => console.log("dapur menerima", id));
dengar("pesanan.dibayar", () => { throw new Error("layanan email mati"); });
dengar("pesanan.dibayar", ({ id }) => console.log("poin ditambah untuk", id));

await terbitkan("pesanan.dibayar", { id: 7 });
```
Yang menerbitkan tidak tahu siapa yang mendengar. Satu pendengar yang gagal tidak menghentikan yang lain.
### Nama kejadian memakai bentuk lampau
```banding text
kirimEmail
---
pesanan.dibayar
---
Kejadian menceritakan apa yang sudah terjadi. Perintah menyuruh satu pihak tertentu. Keduanya berguna, tetapi jangan tertukar.
```
### Dari memori ke perantara
Contoh di atas berada di satu program. Antarlayanan, kejadian dikirim lewat **message broker**:
: Antrean (RabbitMQ, SQS) :: Satu pesan dikerjakan satu pekerja, lalu hilang.
: Log (Kafka, Redis Streams) :: Pesan disimpan. Banyak kelompok bisa membacanya, bahkan mengulang dari awal.
### Harga yang dibayar
- Data tersebar baru sama setelah beberapa saat (*eventual consistency*).
- Alurnya lebih sulit diikuti. Sertakan id yang sama di semua log.
- Bentuk kejadian adalah kontrak, jadi ubah sehati-hati mengubah API.
?? be-acara-bus | tulis | Penerbit kecil | 40
Buat `dengar(nama, fungsi)` dan `terbitkan(nama, isi)`. `terbitkan` memanggil semua pendengar nama itu dan mengembalikan berapa yang dipanggil. Tanpa pendengar hasilnya `0`.
```solve
const daftar = {};

function dengar(nama, fungsi) {
  (daftar[nama] ??= []).push(fungsi);
}
function terbitkan(nama, isi) {
  const semua = daftar[nama] ?? [];
  for (const fungsi of semua) fungsi(isi);
  return semua.length;
}
```
= (() => { const c = []; dengar("a", (x) => c.push(x)); dengar("a", (x) => c.push(x * 2)); return [terbitkan("a", 5), c]; })() ==> [2,[5,10]]
= terbitkan("kosong", 1) ==> 0
* Simpan array fungsi untuk setiap nama.
## be-skala | Melayani lebih banyak orang | Menambah server dan membagi data. | 8 | nginx-beban,pg-tersedia
### Ke atas atau ke samping
: Vertikal :: Ganti mesin yang lebih besar. Mudah, tetapi ada batasnya.
: Horizontal :: Tambah mesin. Butuh server yang tidak menyimpan data di memorinya.
Mesin yang lebih besar sering menjadi pilihan termurah kalau waktumu ikut dihitung.
### Pembagi beban
```nginx
upstream kedai {
  least_conn;
  server 10.0.0.11:3000;
  server 10.0.0.12:3000;
}
server {
  listen 80;
  location / {
    proxy_pass http://kedai;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  }
}
```
: upstream :: Kumpulan server di belakang.
: least_conn :: Pilih yang sambungannya paling sedikit. Bawaannya bergiliran.
```node
const server = ["A", "B", "C"];
let ke = 0;
const pilih = (sehat) => {
  for (let i = 0; i < server.length; i++) {
    const s = server[ke++ % server.length];
    if (sehat(s)) return s;
  }
  return null;
};
console.log(Array.from({ length: 6 }, () => pilih((s) => s !== "B")));
```
Server B sedang sakit, jadi dilewati.
### Database biasanya yang pertama kewalahan
1. Perbaiki query dan indeks.
2. Pasang cache.
3. Tambah **replika baca**: salinan yang hanya melayani pembacaan.
4. Pisahkan tabel yang sangat besar menurut waktu (*partitioning*).
5. **Sharding**: membagi data ke beberapa database menurut kunci. Pilihan terakhir, karena JOIN dan transaksi lintas bagian menjadi sulit.
### Replika sedikit terlambat
Sabrina mengganti nama, lalu halamannya dibaca dari replika yang belum menerima perubahan. Ia mengira perubahannya gagal. Solusinya: setelah seseorang menulis, baca dari database utama untuk orang itu selama beberapa detik.
### CAP
Saat jaringan antarserver putus, kamu harus memilih: menolak permintaan supaya data tetap **konsisten**, atau tetap **menjawab** dengan data yang mungkin basi. Saldo memilih yang pertama, jumlah suka memilih yang kedua.
?? be-skala-replika | tulis | Memilih database | 40
Tulis `pilihDb({ menulis, terakhirMenulis }, sekarang)`. Kembalikan `"utama"` kalau `menulis` benar, atau kalau `terakhirMenulis` kurang dari 5000 ms yang lalu. Selain itu `"replika"`.
```solve
function pilihDb({ menulis, terakhirMenulis }, sekarang) {
  if (menulis) return "utama";
  if (terakhirMenulis !== undefined && sekarang - terakhirMenulis < 5000) return "utama";
  return "replika";
}
```
= pilihDb({ menulis: true }, 0) ==> "utama"
= pilihDb({ menulis: false, terakhirMenulis: 1000 }, 3000) ==> "utama" :: Baru saja menulis
= [pilihDb({ menulis: false, terakhirMenulis: 1000 }, 9000), pilihDb({ menulis: false }, 9000)] ==> ["replika","replika"]
* Orang yang belum pernah menulis tidak punya `terakhirMenulis`.
