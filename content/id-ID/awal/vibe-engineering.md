# Mulai dari sini
## ve-dasar | Membangun bersama AI dengan benar | Rencana, tes, tinjauan, dan rilis saat kodenya ditulis AI. | 26 | ve-simon,ve-agents,ve-copilot,gh-flow,ai-owasp
Asisten AI bisa menulis ratusan baris dalam semenit. Yang lambat sekarang bukan mengetik, tetapi memastikan hasilnya **benar**.
### Dua cara yang berbeda
: Vibe coding :: Minta, jalankan, terima, tanpa membaca kodenya. Cukup untuk percobaan yang boleh dibuang.
: Vibe engineering :: Kamu tetap merancang, menguji, dan bertanggung jawab. AI mempercepat pengerjaannya.
Istilah kedua diperkenalkan Simon Willison pada Oktober 2025. Sekarang banyak orang menyebutnya *agentic engineering*. Namanya boleh berubah, kebiasaannya tetap sama.
### Alur satu fitur
1. **Tulis tujuan** dan syarat selesainya.
2. **Minta rencana** dulu, tanpa kode. Perbaiki rencananya.
3. **Kerjakan sepotong kecil** di cabang Git tersendiri.
4. **Jalankan tes**, lalu coba sendiri di layar.
5. **Baca perubahannya** baris demi baris.
6. **Commit**, baru lanjut ke potongan berikutnya.
Menemukan salah paham di langkah dua hanya butuh satu menit. Menemukannya di langkah lima bisa seharian.
### Permintaan yang bisa dikerjakan
```banding text
Buatkan fitur diskon.
---
Tambahkan kode diskon di keranjang.
Tujuan: potongan persen dari subtotal, sebelum ongkir.
Aturan:
- Kode tidak dikenal: tampilkan "Kode tidak berlaku", total tidak berubah.
- Hasil dibulatkan ke rupiah penuh, dan tidak pernah di bawah 0.
Batas: ubah hanya src/keranjang.js dan tesnya. Jangan menambah paket.
Selesai kalau: npm test lulus, termasuk kasus keranjang kosong.
---
Semua yang tidak kamu tulis akan ditebak. Sebutkan tujuan, aturan, batas, dan cara memeriksanya.
```
### Beri konteks lewat AGENTS.md
Banyak alat membaca file `AGENTS.md` di folder proyek. Isinya hal yang juga perlu diketahui rekan baru.
```text
# Kedai Sabrina

## Perintah
- Jalankan: npm run dev
- Tes: npm test
- Periksa tulisan: npm run lint

## Aturan
- JavaScript biasa, tanpa framework.
- Uang disimpan sebagai bilangan bulat rupiah.
- Tulisan dari pengguna selalu lewat textContent.

## Jangan
- Jangan mengubah folder migrasi/ yang sudah dirilis.
- Jangan menghapus tes supaya lulus.
```
Tulis pendek. File yang terlalu panjang membuat aturan pentingnya tenggelam.
### Tes sebagai pagar
Minta tesnya ditulis lebih dulu, dan baca **tesnya** dengan teliti. Setelah itu, AI bisa mencoba berulang kali sampai lulus.
```run
function pakaiDiskon(subtotal, persen) {
  if (!(persen >= 0 && persen <= 100)) throw new RangeError("Diskon 0 sampai 100");
  return Math.round(subtotal * (1 - persen / 100));
}

const kasus = [
  [[10000, 25], 7500],
  [[0, 50], 0],
  [[9999, 10], 8999],
  [[10000, 100], 0],
];
for (const [masukan, harapan] of kasus) {
  const hasil = pakaiDiskon(...masukan);
  console.log(hasil === harapan ? "lulus" : "GAGAL", masukan, hasil);
}
```
> Waspada kalau AI mengubah tes, menambah `skip`, atau menangkap semua galat supaya terlihat hijau. Tes yang lulus karena dilemahkan lebih berbahaya daripada tes yang gagal.
### Membaca kode buatan AI
Periksa dalam urutan ini:
1. **Apakah memang ini yang diminta?** Lihat juga file yang seharusnya tidak disentuh.
2. **Kasus pinggir:** kosong, nol, sangat besar, dan dua kali klik.
3. **Keamanan:** masukan pengguna, hak akses, dan rahasia yang tertulis di kode.
4. **Paket baru:** benar ada? Masih dirawat? AI kadang mengarang nama paket, dan orang jahat bisa mendaftarkan nama itu.
5. **Apakah kamu bisa menjelaskannya?** Kalau tidak, minta dijelaskan atau disederhanakan. Jangan gabungkan kode yang tidak kamu pahami.
### Contoh yang tampak benar
```banding js
app.get("/nota/:id", async (req, res) => {
  res.json(await db.nota(req.params.id));
});
---
app.get("/nota/:id", wajibMasuk, async (req, res) => {
  const nota = await db.nota(req.params.id);
  if (nota?.pemilik !== req.pengguna.id) return res.sendStatus(404);
  res.json(nota);
});
---
Versi pertama berjalan mulus saat dicoba. Tetapi siapa pun bisa membuka nota orang lain dengan mengganti angkanya. Tidak ada galat yang memberi tahu.
```
### Git adalah tombol batal
- Commit sebelum meminta perubahan besar.
- Satu tugas, satu cabang.
- Kalau hasilnya melenceng dua kali, buang dan mulai lagi dengan permintaan yang lebih jelas. Biasanya lebih cepat daripada menambal.
- Buka percakapan baru untuk tugas baru, supaya konteks lama tidak mengganggu.
### Yang tetap harus kamu jaga
: Rahasia :: Jangan menempel kunci API, kata sandi, atau data pelanggan ke percakapan.
: Izin alat :: Setujui perintah yang menghapus atau mengirim data satu per satu.
: Lisensi :: Perhatikan potongan panjang yang tampak disalin utuh dari proyek lain.
: Kemampuanmu :: Sesekali tulis sendiri dari awal. Kamu tidak bisa menilai apa yang tidak kamu mengerti.
### Build, ship, vibe
Rilis kecil dan sering: gabungkan ke `main`, tes otomatis berjalan, pasang ke alamat percobaan, lihat dengan mata sendiri, baru ke pengguna. Siapkan cara kembali ke versi lama **sebelum** merilis.
### Kapan tidak memakai AI?
Saat kamu sedang belajar dasarnya, saat permintaannya lebih panjang daripada kodenya, dan saat kesalahannya tidak bisa kamu periksa.
### Ringkasan
- Kamu yang bertanggung jawab, siapa pun yang mengetik.
- Rencana dulu, potongan kecil, tes, baca, commit.
- Tulis aturan proyek di `AGENTS.md`.
- Jangan menggabungkan kode yang tidak kamu pahami.
! Cannot find package | Paket yang diimpor tidak ada. | AI mengarang nama, atau paketnya belum dipasang. | Cari di npmjs.com dulu sebelum menjalankan `npm install`.
! Tes lulus, tetapi fiturnya salah | Tesnya memeriksa hal yang keliru. | Tes ditulis mengikuti kode, bukan mengikuti aturan. | Tulis harapan dari aturan, lalu lihat tesnya gagal dulu.
?? ve-dasar-tes | tulis | Menemukan bug lewat kasus | 35
Tulis `periksa(fungsi, kasus)`. `kasus` berupa array `[masukan, harapan]`. Kembalikan array `masukan` yang hasilnya tidak sama dengan harapan.
```solve
function periksa(fungsi, kasus) {
  return kasus.filter(([masukan, harapan]) => fungsi(masukan) !== harapan).map(([masukan]) => masukan);
}
```
= periksa((n) => n * 2, [[1, 2], [3, 6]]) ==> []
= periksa((n) => n * n, [[1, 2], [2, 4], [5, 10]]) ==> [1,5] :: Kasus yang gagal dilaporkan
* `filter` yang gagal, lalu `map` ke masukannya.
?? ve-dasar-tinjau | perbaiki | Meninjau kode AI | 40
Kode ini tampak benar, tetapi keranjang kosong menghasilkan `NaN` dan diskon 150 menghasilkan harga negatif. Perbaiki: keranjang kosong bernilai 0, dan diskon dibatasi 0 sampai 100.
```start
function rataHarga(harga, diskon) {
  const rata = harga.reduce((a, b) => a + b, 0) / harga.length;
  return Math.round(rata * (1 - diskon / 100));
}
```
```solve
function rataHarga(harga, diskon) {
  if (harga.length === 0) return 0;
  const potongan = Math.min(100, Math.max(0, diskon));
  const rata = harga.reduce((a, b) => a + b, 0) / harga.length;
  return Math.round(rata * (1 - potongan / 100));
}
```
= rataHarga([10000, 20000], 10) ==> 13500
= rataHarga([], 10) ==> 0 :: Keranjang kosong
= rataHarga([10000], 150) ==> 0 :: Diskon tidak melewati 100
= rataHarga([10000], -20) ==> 10000 :: Diskon negatif diabaikan
* `Math.min(100, Math.max(0, x))` membatasi angka.
?? ve-dasar-agents | isi | Menulis AGENTS.md | 25 | text
Lengkapi supaya AI tahu cara menjalankan tes, dan dilarang menghapus tes.
```start
## Perintah
- Tes: npm ___

## Jangan
- Jangan ___ tes supaya lulus.
```
```solve
## Perintah
- Tes: npm test

## Jangan
- Jangan menghapus tes supaya lulus.
```
~ Tes: npm test :: Perintah tesnya tertulis
~ Jangan menghapus tes :: Larangannya jelas
* Perintah tes bawaan npm hanya satu kata.
?? ve-dasar-rahasia | tulis | Menyaring rahasia | 40
Tulis `samarkan(teks)` yang mengganti setiap kunci berawalan `sk-` diikuti paling sedikit 8 huruf, angka, `-`, atau `_` dengan `[rahasia]`, sebelum teksnya dikirim ke AI.
```solve
function samarkan(teks) {
  return teks.replace(/sk-[\w-]{8,}/g, "[rahasia]");
}
```
= samarkan("KEY=sk-abc123DEF456 dan sk-zyx987_wvu654") ==> "KEY=[rahasia] dan [rahasia]"
= samarkan("task-list tidak rahasia") ==> "task-list tidak rahasia" :: Kata biasa tidak berubah
* Regex `[\w-]{8,}` berarti paling sedikit delapan karakter.
