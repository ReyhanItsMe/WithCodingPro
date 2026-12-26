# Formulir yang nyaman
## fe-validasi | Pesan kesalahan yang membantu | Memeriksa isian di waktu yang tepat, dengan kalimat yang jelas. | 18 | constraint,validity,aria-describedby
Formulir adalah tempat pengguna paling sering menyerah. Penyebabnya jarang jumlah kolomnya, melainkan pesan yang muncul terlalu cepat atau tidak menjelaskan apa pun.
```live
<form id="f" novalidate>
  <div class="kolom">
    <label for="nama">Nama</label>
    <input id="nama" name="nama" required minlength="3" autocomplete="name" aria-describedby="nama-galat">
    <p id="nama-galat" class="galat"></p>
  </div>
  <div class="kolom">
    <label for="email">Email</label>
    <input id="email" name="email" type="email" required autocomplete="email" aria-describedby="email-galat">
    <p id="email-galat" class="galat"></p>
  </div>
  <button>Daftar</button>
  <p id="info" role="status"></p>
</form>
---
const form = document.querySelector("#f");

function pesan(input) {
  const v = input.validity;
  const label = input.labels[0].textContent;
  if (v.valueMissing) return `${label} belum diisi`;
  if (v.tooShort) return `${label} paling sedikit ${input.minLength} huruf`;
  if (v.typeMismatch) return "Tulis alamat email lengkap, misalnya sabrina@contoh.id";
  return v.valid ? "" : input.validationMessage;
}
function periksa(input) {
  const galat = pesan(input);
  document.getElementById(`${input.id}-galat`).textContent = galat;
  input.setAttribute("aria-invalid", String(Boolean(galat)));
  return !galat;
}

form.addEventListener("focusout", (e) => { if (e.target.matches("input") && e.target.value) periksa(e.target); });
form.addEventListener("input", (e) => { if (e.target.getAttribute("aria-invalid") === "true") periksa(e.target); });
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const salah = [...form.querySelectorAll("input")].filter((x) => !periksa(x));
  if (salah.length) return salah[0].focus();
  document.querySelector("#info").textContent = `Terima kasih, ${form.elements.nama.value}`;
});
---
.kolom { margin-bottom: 14px; }
label { display: block; font-weight: 600; }
input { width: 100%; box-sizing: border-box; min-height: 48px; padding: 0 12px; border: 1px solid #64748b; border-radius: 8px; font: inherit; }
input[aria-invalid="true"] { border: 2px solid #b91c1c; }
.galat { margin: 4px 0 0; color: #b91c1c; }
button { min-height: 48px; padding: 0 20px; }
```
### Kapan pesan muncul?
1. Saat mengetik pertama kali: **jangan ganggu**.
2. Saat meninggalkan kolom yang sudah diisi: periksa.
3. Saat memperbaiki kolom yang merah: periksa setiap ketikan, supaya merahnya segera hilang.
4. Saat dikirim: periksa semuanya, lalu fokus ke kolom salah pertama.
### Bagian HTML yang bekerja untukmu
: required, minlength, type :: Aturannya ditulis di HTML, dan hasilnya terbaca di `input.validity`.
: novalidate :: Mematikan gelembung pesan bawaan, karena kita menampilkan pesan sendiri.
: autocomplete :: Browser mengisikan data yang sudah pernah ditulis.
: aria-describedby :: Pesannya dibacakan saat kolomnya difokus.
: inputmode="numeric" :: Menampilkan papan angka di HP, cocok untuk kode OTP.
### Kalimat yang membantu
```banding text
Input tidak valid.
---
Nomor HP diawali 08, misalnya 081234567890.
---
Sebutkan apa yang salah dan contoh yang benar. Jangan menyalahkan pengguna.
```
- Label selalu terlihat. `placeholder` bukan label, karena hilang saat diketik.
- Jangan hanya mengandalkan warna merah. Tulisannya harus cukup.
- Izinkan orang menempel, terutama di kolom kata sandi.
> Pemeriksaan di browser hanya untuk kenyamanan. Siapa pun bisa melewatinya, jadi server **harus** memeriksa ulang.
### Aturan yang tidak bisa ditulis di HTML
```js
ulang.setCustomValidity(ulang.value === sandi.value ? "" : "Kata sandinya belum sama");
```
Kirim teks kosong untuk menandai benar. Kalau lupa, formulirnya tidak pernah bisa dikirim.
! Formulir tidak mau terkirim, padahal semua benar | Ada `setCustomValidity` yang masih berisi. | Pesannya tidak pernah dikosongkan. | Panggil dengan `""` saat isiannya benar.
?? fe-validasi-pesan | tulis | Pesan yang tepat | 40
Tulis `pesan(nilai)` untuk kolom nomor HP. Kosong: `"Nomor HP belum diisi"`. Bukan 10 sampai 13 angka yang diawali `08`: `"Tulis nomor seperti 081234567890"`. Benar: `""`. Spasi dan tanda hubung diabaikan.
```solve
function pesan(nilai) {
  const angka = nilai.replace(/[\s-]/g, "");
  if (!angka) return "Nomor HP belum diisi";
  return /^08\d{8,11}$/.test(angka) ? "" : "Tulis nomor seperti 081234567890";
}
```
= pesan("  ") ==> "Nomor HP belum diisi"
= pesan("0812-3456-7890") ==> "" :: Tanda hubung diterima
= pesan("12345") ==> "Tulis nomor seperti 081234567890"
= pesan("08abc4567890") ==> "Tulis nomor seperti 081234567890"
* Buang spasi dan tanda hubung lebih dulu.
?? fe-validasi-tampil | tulis | Menandai kolom | 40
Tulis `tandai(input, galat)`. Isi `#<id>-galat` dengan pesannya, dan atur `aria-invalid` menjadi `"true"` atau `"false"`.
```page
<input id="nama" aria-describedby="nama-galat"><p id="nama-galat"></p>
```
```solve
function tandai(input, galat) {
  document.getElementById(`${input.id}-galat`).textContent = galat;
  input.setAttribute("aria-invalid", String(Boolean(galat)));
}
```
= (() => { const i = document.querySelector("#nama"); tandai(i, "Belum diisi"); return [document.querySelector("#nama-galat").textContent, i.getAttribute("aria-invalid")]; })() ==> ["Belum diisi","true"]
= (() => { const i = document.querySelector("#nama"); tandai(i, ""); return [document.querySelector("#nama-galat").textContent, i.getAttribute("aria-invalid")]; })() ==> ["","false"] :: Tandanya bisa hilang lagi
* `Boolean("")` bernilai `false`.
## fe-langkah | Formulir bertahap | Membagi isian panjang tanpa kehilangan data. | 17 | fieldset,formdata
Formulir dengan lima belas kolom terasa berat. Dibagi menjadi tiga langkah, pengguna hanya memikirkan satu hal.
```live
<form id="f">
  <p id="maju" role="status"></p>
  <fieldset>
    <legend>Pesanan</legend>
    <label>Menu <input name="menu" required value="Kopi susu"></label>
  </fieldset>
  <fieldset hidden>
    <legend>Pengiriman</legend>
    <label>Alamat <input name="alamat" required></label>
  </fieldset>
  <fieldset hidden>
    <legend>Periksa</legend>
    <dl id="ringkas"></dl>
  </fieldset>
  <button type="button" id="balik">Kembali</button>
  <button id="lanjut">Lanjut</button>
</form>
---
const form = document.querySelector("#f");
const langkah = [...form.querySelectorAll("fieldset")];
let kini = 0;

function gambar() {
  langkah.forEach((x, i) => { x.hidden = i !== kini; x.disabled = i > kini; });
  document.querySelector("#maju").textContent = `Langkah ${kini + 1} dari ${langkah.length}`;
  document.querySelector("#balik").hidden = kini === 0;
  document.querySelector("#lanjut").textContent = kini === langkah.length - 1 ? "Kirim pesanan" : "Lanjut";
  if (kini === langkah.length - 1) {
    document.querySelector("#ringkas").replaceChildren(...[...new FormData(form)].flatMap(([nama, nilai]) => {
      const dt = document.createElement("dt");
      const dd = document.createElement("dd");
      dt.textContent = nama;
      dd.textContent = nilai;
      return [dt, dd];
    }));
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (kini < langkah.length - 1) {
    kini += 1;
    gambar();
    langkah[kini].querySelector("input")?.focus();
  } else document.querySelector("#maju").textContent = "Pesanan terkirim";
});
document.querySelector("#balik").addEventListener("click", () => { kini -= 1; gambar(); });
gambar();
---
fieldset { border: 1px solid #cbd5e1; border-radius: 12px; margin: 0 0 12px; }
legend { font-weight: 700; }
input { display: block; width: 100%; box-sizing: border-box; min-height: 48px; font: inherit; }
button { min-height: 48px; padding: 0 18px; }
dt { color: #475569; text-transform: capitalize; }
dd { margin: 0 0 8px; font-weight: 600; }
```
> Perhatikan `x.disabled = i > kini`. Tanpa itu, tombol **Lanjut** tampak mati, tanpa pesan apa pun. Sebabnya ada di bawah.
### Kolom wajib yang tersembunyi
Saat menekan **Lanjut**, browser memeriksa **semua** kolom, juga yang belum terlihat. Matikan kelompok yang tidak aktif:
```banding js
bagian.hidden = i !== kini;
---
bagian.hidden = i !== kini;
bagian.disabled = i > kini;
---
`<fieldset disabled>` tidak diperiksa. Langkah yang **sudah** dilewati jangan dimatikan, karena kolom yang mati tidak ikut di `FormData`.
```
Coba selesaikan pesanan di contoh atas. Di langkah terakhir, menu dan alamatnya muncul bersama.
### Yang membuatnya nyaman
- Tulis “Langkah 2 dari 3”, supaya orang tahu berapa lagi.
- Tombol **Kembali** tidak boleh menghapus isian.
- Langkah terakhir menampilkan ringkasan sebelum dikirim.
- Mulai dari yang mudah, dan tanyakan yang sensitif di akhir.
### Menyimpan rancangan
```js
form.addEventListener("input", () => {
  const data = Object.fromEntries(new FormData(form));
  localStorage.setItem("rancangan", JSON.stringify(data));
});
```
Pasang kembali saat halaman dibuka, dan hapus setelah terkirim. Jangan menyimpan kata sandi atau nomor kartu.
### Ringkasan
- Satu `<form>`, beberapa `<fieldset>`.
- `disabled` untuk langkah yang belum sampai.
- Data tetap ada saat mundur.
! An invalid form control with name='' is not focusable | Browser menemukan kolom wajib yang tidak terlihat. | Kolom `required` ada di bagian tersembunyi. | Matikan `<fieldset>`-nya dengan `disabled`.
?? fe-langkah-atur | tulis | Mengatur langkah | 45
Tulis `buka(n)`. Hanya `<fieldset>` ke-`n` yang terlihat (dihitung dari 0). Yang sesudahnya `disabled`, yang sebelumnya tidak.
```page
<form><fieldset><input name="a" value="1"></fieldset><fieldset><input name="b" value="2"></fieldset><fieldset><input name="c" value="3"></fieldset></form>
```
```solve
function buka(n) {
  document.querySelectorAll("fieldset").forEach((x, i) => {
    x.hidden = i !== n;
    x.disabled = i > n;
  });
}
```
= (() => { buka(1); return [...document.querySelectorAll("fieldset")].map((x) => [x.hidden, x.disabled]); })() ==> [[true,false],[false,false],[true,true]]
= (() => { buka(1); return [...new FormData(document.querySelector("form")).keys()]; })() ==> ["a","b"] :: Isian langkah sebelumnya tetap ikut
* `forEach` memberi elemen dan nomornya.
?? fe-langkah-pulih | tulis | Memulihkan rancangan | 40
Tulis `pulihkan(form, data)`. Isi setiap kolom yang namanya ada di `data`, dan abaikan nama yang tidak dikenal.
```page
<form><input name="menu"><input name="alamat"></form>
```
```solve
function pulihkan(form, data) {
  for (const [nama, nilai] of Object.entries(data)) {
    const kolom = form.elements.namedItem(nama);
    if (kolom) kolom.value = nilai;
  }
}
```
= (() => { const f = document.querySelector("form"); pulihkan(f, { menu: "Teh", lain: "x" }); return [f.elements.menu.value, f.elements.alamat.value]; })() ==> ["Teh",""]
* `form.elements.namedItem(nama)` mengembalikan `null` kalau tidak ada.
## fe-kirim | Mengirim tanpa keraguan | Tombol sibuk, kegagalan, dan klik dua kali. | 16 | using-fetch,formdata,response-ok,aria-busy
Pengguna menekan **Kirim**, lalu tidak terjadi apa-apa selama tiga detik. Ia menekan lagi. Sekarang ada dua pesanan.
```live
<form id="f">
  <label>Pesan <input name="isi" required value="Halo"></label>
  <label class="uji"><input type="checkbox" id="gagal"> Buat gagal</label>
  <button id="kirim">Kirim</button>
  <p id="info" role="status"></p>
</form>
---
const form = document.querySelector("#f");
const tombol = document.querySelector("#kirim");
const info = document.querySelector("#info");
let sibuk = false;

// Pengganti server.
async function kirim(data) {
  await new Promise((r) => setTimeout(r, 1200));
  if (document.querySelector("#gagal").checked) throw new Error("jaringan putus");
  return { nomor: 17, ...data };
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (sibuk) return;
  sibuk = true;
  tombol.textContent = "Mengirim…";
  tombol.setAttribute("aria-disabled", "true");
  info.textContent = "";
  try {
    const hasil = await kirim(Object.fromEntries(new FormData(form)));
    info.textContent = `Terkirim dengan nomor ${hasil.nomor}`;
    form.reset();
  } catch (galat) {
    info.textContent = `Belum terkirim: ${galat.message}. Isianmu masih ada, coba lagi.`;
  } finally {
    sibuk = false;
    tombol.textContent = "Kirim";
    tombol.removeAttribute("aria-disabled");
  }
});
---
label { display: block; margin-bottom: 12px; }
input[name] { display: block; width: 100%; box-sizing: border-box; min-height: 48px; font: inherit; }
button { min-width: 130px; min-height: 48px; }
button[aria-disabled="true"] { opacity: .6; }
```
### Empat jaminan
1. **Tidak bisa ganda.** Penanda `sibuk` menahan klik kedua, juga saat Enter ditekan.
2. **Ada tanda bekerja.** Tulisan tombol berubah seketika.
3. **Isian tidak hilang** saat gagal. `reset` hanya dipanggil setelah berhasil.
4. **`finally`** selalu menyalakan tombol kembali, berhasil atau tidak.
`aria-disabled` dipakai, bukan `disabled`, supaya fokus keyboard tidak hilang dari tombol. Karena itu penanda `sibuk` tetap diperlukan.
### Dengan server sungguhan
```js
async function kirim(data) {
  const res = await fetch("/api/pesanan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(15_000),
  });
  if (res.status === 422) throw new Error((await res.json()).pesan);
  if (!res.ok) throw new Error(`server menjawab ${res.status}`);
  return res.json();
}
```
: 422 :: Isiannya ditolak. Tampilkan alasannya di samping kolom.
: 401 :: Sesinya habis. Minta masuk lagi, tetapi simpan isiannya.
: 500 :: Salah di server. Pengguna cukup mencoba lagi nanti.
> Jaringan bisa putus **setelah** server menyimpan. Untuk pembayaran, kirim kode unik dari `crypto.randomUUID()` bersama permintaan, supaya server mengenali kiriman ulang.
### Ringkasan
- Tahan kiriman kedua dengan penanda.
- Selalu pulihkan tombol di `finally`.
- Jangan membuang tulisan pengguna.
?? fe-kirim-sekali | tulis | Hanya sekali | 50
Tulis `sekali(fungsi)` untuk fungsi `async`. Selama panggilan pertama belum selesai, panggilan berikutnya diabaikan dan menghasilkan `undefined`. Setelah selesai atau gagal, boleh dipanggil lagi.
```solve
function sekali(fungsi) {
  let sibuk = false;
  return async (...isi) => {
    if (sibuk) return undefined;
    sibuk = true;
    try {
      return await fungsi(...isi);
    } finally {
      sibuk = false;
    }
  };
}
```
= (async () => { let n = 0; const f = sekali(async () => { n++; await new Promise((r) => setTimeout(r, 20)); }); await Promise.all([f(), f(), f()]); return n; })() ==> 1 :: Klik ganda hanya sekali
= (async () => { let n = 0; const f = sekali(async () => ++n); await f(); return await f(); })() ==> 2 :: Bisa dipakai lagi
= (async () => { let n = 0; const f = sekali(async () => { n++; throw new Error("x"); }); await f().catch(() => {}); await f().catch(() => {}); return n; })() ==> 2 :: Gagal pun bisa dicoba lagi
* `finally` berjalan dalam dua keadaan.
?? fe-kirim-hilang | perbaiki | Isian yang lenyap | 35
Saat gagal, tulisan pengguna ikut terhapus. Pindahkan `reset` ke tempat yang benar.
```page
<form><input name="isi" value="Halo"></form>
```
```start
async function proses(form, kirim) {
  const data = Object.fromEntries(new FormData(form));
  form.elements.isi.value = "";
  try {
    await kirim(data);
    return "terkirim";
  } catch {
    return "gagal";
  }
}
```
```solve
async function proses(form, kirim) {
  const data = Object.fromEntries(new FormData(form));
  try {
    await kirim(data);
    form.elements.isi.value = "";
    return "terkirim";
  } catch {
    return "gagal";
  }
}
```
= (async () => { const f = document.querySelector("form"); f.elements.isi.value = "Halo"; const r = await proses(f, async () => { throw new Error("x"); }); return [r, f.elements.isi.value]; })() ==> ["gagal","Halo"]
= (async () => { const f = document.querySelector("form"); f.elements.isi.value = "Halo"; const r = await proses(f, async () => {}); return [r, f.elements.isi.value]; })() ==> ["terkirim",""]
* Kosongkan hanya sesudah `await` berhasil.
## fe-unggah | Memilih dan melihat gambar | Pratinjau sebelum diunggah, seret dan lepas, serta batas ukuran. | 16 | file-input,object-url,dnd,file-api
```live
<label class="jatuh" id="jatuh">
  <input type="file" id="berkas" accept="image/png,image/jpeg,image/webp">
  <span>Pilih foto, atau seret ke sini. Paling besar 2 MB.</span>
</label>
<p id="info" role="status"></p>
<img id="lihat" alt="" hidden>
---
const berkas = document.querySelector("#berkas");
const jatuh = document.querySelector("#jatuh");
const lihat = document.querySelector("#lihat");
const info = document.querySelector("#info");
const JENIS = ["image/png", "image/jpeg", "image/webp"];
let alamat;

function terima(file) {
  if (!file) return;
  if (!JENIS.includes(file.type)) { info.textContent = "Pakai foto PNG, JPG, atau WebP."; return; }
  if (file.size > 2 * 1024 * 1024) { info.textContent = `Fotonya ${(file.size / 1024 / 1024).toFixed(1)} MB. Paling besar 2 MB.`; return; }
  if (alamat) URL.revokeObjectURL(alamat);
  alamat = URL.createObjectURL(file);
  lihat.src = alamat;
  lihat.alt = `Pratinjau ${file.name}`;
  lihat.hidden = false;
  info.textContent = `${file.name}, ${Math.ceil(file.size / 1024)} KB`;
}

berkas.addEventListener("change", () => terima(berkas.files[0]));
for (const jenis of ["dragenter", "dragover"]) jatuh.addEventListener(jenis, (e) => { e.preventDefault(); jatuh.classList.add("siap"); });
for (const jenis of ["dragleave", "drop"]) jatuh.addEventListener(jenis, () => jatuh.classList.remove("siap"));
jatuh.addEventListener("drop", (e) => { e.preventDefault(); terima(e.dataTransfer.files[0]); });
---
.jatuh { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 20px; border: 2px dashed #64748b; border-radius: 14px; background: white; }
.jatuh.siap { border-color: #b45309; background: #fffbeb; }
.jatuh:focus-within { outline: 3px solid #b45309; }
.jatuh input { max-width: 100%; min-height: 44px; }
#lihat { max-width: 100%; max-height: 220px; border-radius: 12px; }
```
### Cara kerjanya
: accept :: Menyaring pilihan di jendela file. Pengguna masih bisa melewatinya, jadi jenisnya tetap diperiksa.
: createObjectURL :: Membuat alamat sementara untuk file di perangkat. Tidak ada yang terkirim.
: revokeObjectURL :: Membebaskan memori foto sebelumnya.
: dragover + preventDefault :: Tanpa ini, browser membuka fotonya dan meninggalkan halamanmu.
### Seret dan lepas hanya tambahan
Tidak semua orang bisa menyeret, dan di HP hampir tidak ada yang melakukannya. Kolom `<input type="file">` harus selalu ada.
### Mengirim ke server
```js
const data = new FormData();
data.append("foto", berkas.files[0]);
await fetch("/api/foto", { method: "POST", body: data });
```
Jangan menulis `Content-Type` sendiri. Browser menambahkannya beserta batas antarbagian.
> Nama, ukuran, dan `file.type` semuanya datang dari pengguna. Server harus memeriksa isi file yang sebenarnya.
### Ringkasan
- Tolak dengan alasan dan batas yang jelas.
- Tampilkan pratinjau sebelum mengirim.
- Bebaskan alamat yang tidak dipakai lagi.
?? fe-unggah-periksa | tulis | Memeriksa file | 40
Tulis `periksa(file, maks)`. Kembalikan `"jenis"` kalau `type` tidak diawali `image/`, `"besar"` kalau `size` lebih dari `maks`, `"kosong"` kalau ukurannya 0, dan `null` kalau baik.
```solve
function periksa(file, maks) {
  if (!file.type.startsWith("image/")) return "jenis";
  if (file.size === 0) return "kosong";
  if (file.size > maks) return "besar";
  return null;
}
```
= periksa({ type: "application/pdf", size: 10 }, 100) ==> "jenis"
= periksa({ type: "image/png", size: 101 }, 100) ==> "besar"
= periksa({ type: "image/png", size: 0 }, 100) ==> "kosong"
= periksa({ type: "image/png", size: 100 }, 100) ==> null :: Tepat di batas masih boleh
* Kembalikan `null` di baris terakhir.
?? fe-unggah-ukuran | tulis | Ukuran yang enak dibaca | 30
Tulis `ukuran(byte)`. Di bawah 1024: `"500 B"`. Di bawah 1 MB: dibulatkan ke KB, `"2 KB"`. Selain itu MB dengan satu angka di belakang koma: `"1,5 MB"`.
```solve
function ukuran(byte) {
  if (byte < 1024) return `${byte} B`;
  if (byte < 1024 * 1024) return `${Math.round(byte / 1024)} KB`;
  return `${(byte / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
}
```
= ukuran(500) ==> "500 B"
= ukuran(2048) ==> "2 KB"
= ukuran(1572864) ==> "1,5 MB"
* `toFixed(1)` memakai titik, jadi ganti dengan koma.
