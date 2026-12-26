# Mulai dari sini
## ai-dasar | Membuat chatbot AI | Cara model bahasa bekerja, memanggilnya dari kode, dan menjaganya tetap aman. | 28 | ai-ollama,ai-openai,ai-gemini,ai-claude,ai-owasp
Chatbot AI modern memakai **model bahasa** (LLM). Model membaca teks, lalu menebak kelanjutannya sedikit demi sedikit. Ia sangat pandai menyusun kalimat, tetapi tidak menyimpan daftar kebenaran untuk diperiksa.
Contoh di materi ini memakai model tiruan, jadi semuanya bisa dijalankan tanpa internet dan tanpa biaya. Cara memanggil model sungguhan ada di bagian berikutnya.
### Istilah yang akan sering muncul
: Token :: Potongan teks, kira-kira sebagian kata. Biaya dan batas panjang dihitung dengan token.
: Prompt :: Semua teks yang kamu kirim ke model.
: Context window :: Jumlah token paling banyak yang bisa dibaca sekaligus.
: Temperature :: Pengaturan keragaman jawaban. Rendah berarti lebih ajek. Tidak semua model menyediakannya.
: Halusinasi :: Jawaban yang terdengar yakin, tetapi salah.
### Percakapan hanyalah sebuah array
Model **tidak mengingat** apa pun. Setiap kali bertanya, kamu mengirim ulang seluruh percakapan.
```run
const pesan = [{ role: "system", content: "Kamu pelayan Kedai Sabrina. Jawab singkat." }];

function modelTiruan(semua) {
  const nama = semua.map((p) => p.content.match(/namaku (\w+)/i)?.[1]).find(Boolean);
  const akhir = semua.at(-1).content;
  if (/siapa namaku/i.test(akhir)) return nama ? `Namamu ${nama}.` : "Aku belum tahu.";
  return "Halo! Mau pesan apa?";
}

function tanya(teks) {
  pesan.push({ role: "user", content: teks });
  const jawaban = modelTiruan(pesan);
  pesan.push({ role: "assistant", content: jawaban });
  return jawaban;
}

console.log(tanya("Hai, namaku Budi"));
console.log(tanya("Siapa namaku?"));
console.log(pesan.length, "pesan dikirim di giliran berikutnya");
```
: system :: Aturan dari pembuat aplikasi. Beberapa layanan memberinya nama lain atau tempat tersendiri.
: user :: Yang diketik pengguna.
: assistant :: Jawaban model sebelumnya.
### Memanggil model sungguhan
**Ollama** menjalankan model di komputermu sendiri, tanpa kunci dan tanpa biaya. Komputernya perlu cukup kuat.
```bash
ollama run gemma4
```
```js
const res = await fetch("http://localhost:11434/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ model: "gemma4", messages: pesan, stream: false }),
});
if (!res.ok) throw new Error(`Model menjawab ${res.status}`);
const { message } = await res.json();
console.log(message.content);
```
Layanan di internet seperti OpenAI, Google Gemini, dan Claude mirip: kirim daftar pesan, terima jawaban. Bentuk datanya berbeda-beda, jadi ikuti dokumentasi masing-masing.
### Kunci API hanya boleh di server
```banding text
Browser  ->  layanan AI   (kunci ada di JavaScript halaman)
---
Browser  ->  server milikmu  ->  layanan AI   (kunci ada di .env)
---
Semua yang ada di browser bisa dibaca pengunjung. Kunci yang bocor akan dipakai orang lain, dan tagihannya datang kepadamu.
```
Pasang juga batas pemakaian di akun layanan, dan batasi jumlah pertanyaan per pengguna.
### Menulis petunjuk yang jelas
```banding text
Jawab pertanyaan pelanggan dengan baik.
---
Kamu membantu pelanggan Kedai Sabrina.
- Jawab dalam bahasa Indonesia, paling banyak dua kalimat.
- Pakai hanya data di bagian DATA. Kalau tidak ada, katakan tidak tahu dan sarankan menghubungi kasir.
- Jangan menjanjikan diskon.
---
Sebutkan peran, bentuk jawaban, sumber data, dan apa yang dilakukan saat tidak tahu. Satu atau dua contoh jawaban sering lebih ampuh daripada penjelasan panjang.
```
### Jawaban yang muncul bertahap
Menunggu sepuluh detik di layar kosong terasa rusak. Dengan **streaming**, potongan jawaban ditampilkan begitu tiba.
```run
async function* modelMengalir() {
  for (const potongan of ["Kopi ", "susu ", "harganya ", "Rp18.000."]) {
    await new Promise((r) => setTimeout(r, 20));
    yield potongan;
  }
}

let layar = "";
for await (const potongan of modelMengalir()) {
  layar += potongan;
  console.log(layar);
}
```
Sediakan juga tombol berhenti, dengan `AbortController`.
### Menjawab dari datamu sendiri
Model tidak tahu harga di kedaimu. Cari dulu data yang cocok, lalu sertakan di prompt. Cara ini bernama **RAG** (*retrieval-augmented generation*).
```run
const data = [
  "Kopi susu Rp18.000, tersedia panas dan dingin.",
  "Teh melati Rp10.000.",
  "Kedai buka setiap hari pukul 08.00 sampai 21.00.",
];

function cari(pertanyaan, banyak = 1) {
  const kata = pertanyaan.toLowerCase().match(/\w{3,}/g) ?? [];
  return data
    .map((teks) => ({ teks, nilai: kata.filter((k) => teks.toLowerCase().includes(k)).length }))
    .filter((x) => x.nilai > 0)
    .toSorted((a, b) => b.nilai - a.nilai)
    .slice(0, banyak)
    .map((x) => x.teks);
}

console.log(cari("Berapa harga kopi susu?"));
console.log(cari("Kapan kedai buka?"));
console.log(cari("Apakah bisa parkir mobil?"));
```
Contoh ini mencocokkan kata. Aplikasi yang lebih besar memakai **embedding**, yaitu angka yang mewakili makna, supaya “jam operasional” juga menemukan “buka”.
Hasil kosong adalah kabar penting. Jangan memanggil model tanpa data. Jawab saja bahwa informasinya belum ada.
### Meminta jawaban berbentuk data
Kalau jawabannya dipakai oleh kode, mintalah JSON menurut skema. Banyak layanan menyediakannya. Tetap periksa hasilnya sebelum dipakai.
```run
function bacaPesanan(teks) {
  let data;
  try { data = JSON.parse(teks); } catch { return { galat: "Bukan JSON" }; }
  if (typeof data?.menu !== "string" || !Number.isInteger(data.jumlah) || data.jumlah < 1) return { galat: "Isinya tidak sesuai" };
  return { menu: data.menu, jumlah: data.jumlah };
}
console.log(bacaPesanan('{"menu":"kopi","jumlah":2}'));
console.log(bacaPesanan('{"menu":"kopi","jumlah":"dua"}'));
console.log(bacaPesanan("Tentu! Ini pesanannya: kopi 2"));
```
### Percakapan yang terlalu panjang
Semakin panjang percakapan, semakin mahal dan lambat. Simpan petunjuk sistem, lalu kirim hanya beberapa pesan terakhir. Bagian lama bisa diringkas dulu.
### Risiko yang harus dijaga
: Prompt injection :: Teks dari pengguna, dokumen, atau halaman web menyuruh model melanggar aturan. Belum ada cara yang menutupnya sepenuhnya, jadi batasi apa yang **bisa** dilakukan aplikasi.
: Jawaban salah :: Tampilkan sumbernya. Untuk kesehatan, hukum, dan uang, arahkan ke orang yang berwenang.
: Data pribadi :: Jangan mengirim data yang tidak perlu. Baca aturan penyimpanan layanannya.
: Hasil tak tepercaya :: Tampilkan jawaban dengan `textContent`, bukan `innerHTML`. Jangan menjalankan SQL atau perintah dari model begitu saja.
> Petunjuk sistem bukan tempat menyimpan rahasia. Anggap saja suatu hari pengguna bisa membacanya.
### Bagaimana tahu chatbot-nya bagus?
Kumpulkan 20 sampai 50 pertanyaan sungguhan beserta jawaban yang benar. Jalankan semuanya setiap kali kamu mengubah prompt atau model. Tanpa ini, perbaikan di satu pertanyaan diam-diam merusak yang lain.
### Ringkasan
- Model tidak punya ingatan. Kamu yang mengirim percakapannya.
- Kunci API tinggal di server.
- Beri data yang benar, dan izinkan model berkata tidak tahu.
- Periksa semua hasil sebelum dipakai kode.
! 401 Unauthorized | Kuncinya tidak diterima. | Kunci salah, sudah dicabut, atau `.env` belum terbaca. | Periksa nama variabelnya, lalu buat kunci baru kalau perlu.
! 429 Too Many Requests | Permintaan atau pemakaian melewati batas. | Terlalu cepat bertanya, atau kuota habis. | Tunggu lalu coba lagi dengan jeda yang makin panjang.
! Chatbot lupa pertanyaan sebelumnya | Hanya pesan terakhir yang dikirim. | Riwayatnya tidak ikut. | Kirim seluruh array `messages`.
?? ai-dasar-riwayat | tulis | Percakapan yang diingat | 35
Tulis `buatObrolan(model)`. Hasilnya fungsi `tanya(teks)` yang menambahkan pesan `user`, memanggil `model(pesan)` dengan seluruh percakapan, menyimpan jawabannya sebagai `assistant`, lalu mengembalikan jawaban itu.
```solve
function buatObrolan(model) {
  const pesan = [];
  return (teks) => {
    pesan.push({ role: "user", content: teks });
    const jawaban = model(pesan);
    pesan.push({ role: "assistant", content: jawaban });
    return jawaban;
  };
}
```
= (() => { const t = buatObrolan((p) => `${p.length}`); return [t("a"), t("b"), t("c")]; })() ==> ["1","3","5"] :: Seluruh percakapan ikut dikirim
= (() => { let akhir; const t = buatObrolan((p) => { akhir = structuredClone(p); return "ya"; }); t("a"); t("b"); return akhir; })() ==> [{"role":"user","content":"a"},{"role":"assistant","content":"ya"},{"role":"user","content":"b"}]
* Simpan array `pesan` di fungsi luar.
?? ai-dasar-potong | tulis | Memotong percakapan | 35
Tulis `ringkas(pesan, banyak)`. Pertahankan pesan `system` di awal, lalu ambil hanya `banyak` pesan terakhir dari sisanya.
```solve
function ringkas(pesan, banyak) {
  const sistem = pesan.filter((p) => p.role === "system");
  const lain = pesan.filter((p) => p.role !== "system");
  return [...sistem, ...lain.slice(-banyak)];
}
```
= ringkas([{ role: "system", content: "s" }, { role: "user", content: "1" }, { role: "assistant", content: "2" }, { role: "user", content: "3" }], 2).map((p) => p.content) ==> ["s","2","3"]
= ringkas([{ role: "user", content: "1" }], 5).length ==> 1
* `slice(-2)` mengambil dua yang terakhir.
?? ai-dasar-prompt | tulis | Prompt dengan data | 35
Tulis `susun(pertanyaan, data)`. `data` berupa array teks. Kalau kosong, kembalikan `null`. Kalau ada, kembalikan `"DATA:\n- …\n- …\n\nPERTANYAAN: …"`.
```solve
function susun(pertanyaan, data) {
  if (data.length === 0) return null;
  return `DATA:\n${data.map((x) => `- ${x}`).join("\n")}\n\nPERTANYAAN: ${pertanyaan}`;
}
```
= susun("Jam buka?", ["Buka 08.00", "Tutup 21.00"]) ==> "DATA:\n- Buka 08.00\n- Tutup 21.00\n\nPERTANYAAN: Jam buka?"
= susun("Parkir?", []) ==> null :: Tanpa data, model tidak dipanggil
* Tangani daftar kosong lebih dulu.
?? ai-dasar-aman | perbaiki | Menampilkan jawaban | 25
Jawaban model ditampilkan sebagai HTML, sehingga bisa menyisipkan kode. Perbaiki.
```page
<div id="jawaban"></div>
```
```start
function tampil(teks) {
  document.querySelector("#jawaban").innerHTML = teks;
}
```
```solve
function tampil(teks) {
  document.querySelector("#jawaban").textContent = teks;
}
```
= (() => { tampil("<b>halo</b>"); return [document.querySelector("#jawaban").textContent, document.querySelectorAll("#jawaban b").length]; })() ==> ["<b>halo</b>",0] :: Tag tampil sebagai tulisan
* Ganti satu properti saja.
