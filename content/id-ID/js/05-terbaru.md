# Logika singkat dan debugging
## js-penugasan-logika | Penugasan logika ||= dan &&= | Isi nilai syarat: kalau kosong, kalau falsy, atau kalau benar. | 7 | logicalOr,logicalAnd,logicalNullish,nullish
Di materi Logika kamu sudah mengenal `??=` untuk mengisi nilai yang `null` atau `undefined`. Dua saudaranya melengkapi keluarga ini: `||=` mengisi hanya kalau nilai sekarang **falsy**, dan `&&=` mengisi hanya kalau nilai sekarang **truthy**.
```run
let nama = "";
nama ||= "Tamu";
console.log(nama);

let jumlah = 0;
jumlah ||= 10;
console.log(jumlah);
```
Perhatikan baris kedua: `0` dianggap falsy, jadi ikut terisi 10. Itu benar untuk nama kosong, tetapi bisa jadi salah untuk angka yang memang 0.
: a ||= b :: Isi a dengan b kalau a falsy: `""`, `0`, `false`, `null`, `undefined`, atau `NaN`.
: a &&= b :: Isi a dengan b kalau a truthy.
: a ??= b :: Isi a dengan b hanya kalau a `null` atau `undefined`. Dari materi Logika.
### Sisi kanan hanya berjalan bila perlu
Seperti `||` dan `&&`, ketiga operator ini berhenti lebih awal. Sisi kanan tidak dievaluasi kalau syaratnya tidak terpenuhi, jadi aman untuk nilai default yang mahal.
```run
let siap = false;
function jalan() {
  console.log("dijalankan");
  return true;
}
siap &&= jalan();
console.log("siap:", siap);
```
`jalan()` tidak pernah dipanggil karena `siap` sudah falsy.
```banding
if (!pengaturan.tema) pengaturan.tema = "terang";
---
pengaturan.tema ||= "terang";
---
Sama persis, satu baris. Sisi kanan hanya dievaluasi bila tema masih kosong.
```
### Kapan yang mana
```run
let diskon = 0;
diskon ??= 10;
console.log(diskon);
```
: Pakai ??= :: Kalau `0` atau `""` adalah jawaban yang sah, misalnya diskon 0% dan stok kosong.
: Pakai ||= :: Kalau yang kosong memang semua nilai falsy, misalnya nama pengguna yang belum diisi.
: Pakai &&= :: Kalau nilai sekarang yang menentukan, misalnya hasil hanya boleh ditimpa setelah pemeriksaan lolos.
> Perhatikan baik-baik: `||=` untuk `x` yang tadinya `0` akan menimpanya. Kalau kemudian kamu bingung kenapa diskonmu jadi 10, operatornyalah penyebabnya.
! Diskon 0 berubah menjadi 10 | ||= menganggap 0 belum diisi. | Memakai ||= untuk nilai yang 0-nya sah. | Ganti dengan ??= bila yang kosong hanya null dan undefined.
! Fungsi sampingan selalu berjalan | Sisi kanan dievaluasi padahal syaratnya tidak terpenuhi. | Menulis x = x || hitung() bukan x ||= hitung(). | Pakai bentuk penugasannya agar berhenti lebih awal.
?? js-logika-isi | isi | Isi nama dan sambutan | 20
Lengkapi supaya nama kosong terisi "Tamu", dan `sudahMasuk` hanya ditimpa hasil `sapa()` karena ia sudah true.
```start
let nama = "";
let sudahMasuk = true;
function sapa() {
  return "Halo, sudah masuk";
}
nama ___ "Tamu";
sudahMasuk ___ sapa();
```
```solve
let nama = "";
let sudahMasuk = true;
function sapa() {
  return "Halo, sudah masuk";
}
nama ||= "Tamu";
sudahMasuk &&= sapa();
```
= nama ==> "Tamu"
= sudahMasuk ==> "Halo, sudah masuk"
* Nama kosong itu falsy, jadi operatornya ||=.
* sudahMasuk sudah true, jadi &&= yang menimpanya.
?? js-logika-nolbenar | perbaiki | Nol adalah jawaban | 30
`persen(0)` berubah menjadi 10 karena operatornya salah pilih. Ganti supaya 0 tetap 0, tetapi null tetap diisi 10.
```start
function persen(x) {
  x ||= 10;
  return x;
}
```
```solve
function persen(x) {
  x ??= 10;
  return x;
}
```
= persen(0) ==> 0
= persen(null) ==> 10
= persen("") ==> ""
* Yang kosong di sini hanya null dan undefined, jadi pilihannya ??=.
## js-tagged | Template bertanda dan String.raw | Fungsi tag mengolah template literal, dan String.raw menjaga garis miring apa adanya. | 8 | templateLiterals,stringRaw,string
Di materi Teks kamu sudah memakai template literal dengan `${nilai}` untuk menyisipkan variabel. Sebuah fungsi boleh ditempelkan di depan template: fungsi itu adalah **tag**, dan ia menerima potongan teks serta nilai-nilainya secara terpisah.
```run
function rupiah(strings, nilai) {
  return strings[0] + nilai.toLocaleString("id-ID") + strings[1];
}
console.log(rupiah`Harganya ${15000} rupiah.`);
```
: strings :: Array berisi potongan teks statis di antara ${...}. Panjangnya selalu satu lebih banyak dari jumlah nilai.
: ...nilai :: Nilai-nilai dari ${...}, berurutan dari kiri.
: nilai kembali :: Apa pun yang dikembalikan fungsi tag. Boleh teks, boleh elemen, boleh apa saja.
### Tag untuk keamanan
Tag cocok untuk memastikan nilai tidak disisipkan mentah-mentah. Tag berikut meng-escape tanda < dan > agar teks pengguna tidak menjadi HTML:
```run
function aman(strings, ...nilai) {
  const bersih = (teks) => String(teks).replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  let hasil = strings[0];
  for (let i = 0; i < nilai.length; i++) hasil += bersih(nilai[i]) + strings[i + 1];
  return hasil;
}
console.log(aman`Komentar: ${"<script>alert(1)</script>"}`);
```
### String.raw
`String.raw` adalah tag bawaan yang tidak mengolah escape sama sekali. Teksnya persis seperti yang kamu ketik.
```run
console.log(String.raw`baris\nbaru`);
console.log("baris\nbaru");
```
: String.raw`...` :: \n tetap dua karakter: garis miring dan huruf n. Cocok untuk regex dan path Windows.
: strings.raw :: Saudara strings yang berisi potongan mentah, dipakai di dalam tag buatan sendiri.
> Untuk path seperti `C:\Users\Budi\baru`, template biasa mengubah \b menjadi backspace. String.raw menampilkannya apa adanya.
! Nilai tag tertukar | Argumen pertama adalah array strings, bukan nilai. | Mengira tag menerima nilai lebih dulu. | Ambil nilai dari argumen sesudah strings.
! Path Windows rusak | \b dan \n diolah sebagai escape. | Memakai template literal biasa untuk path. | Pakai String.raw, atau tulis garis miring ganda.
?? js-tagged-tebal | tulis | Tag tebal | 30
Tulis fungsi tag `tebal` yang membungkus setiap nilai dengan `<strong>...</strong>`, dan teks di antara nilai tetap apa adanya.
```solve
function tebal(strings, ...nilai) {
  let hasil = strings[0];
  for (let i = 0; i < nilai.length; i++) {
    hasil += "<strong>" + nilai[i] + "</strong>" + strings[i + 1];
  }
  return hasil;
}
```
= tebal`Total ${3} barang` ==> "Total <strong>3</strong> barang"
* strings[i] adalah teks sebelum nilai ke-i, strings[i + 1] sesudahnya.
* Kumpulkan semuanya menjadi satu teks, lalu kembalikan.
?? js-tagged-raw | isi | Path yang utuh | 20
Lengkapi supaya path Windows tidak rusak oleh escape. Kosongkan satu kata: tag yang cocok.
```start
const path = ___`C:\Users\Budi\baru`;
```
```solve
const path = String.raw`C:\Users\Budi\baru`;
```
= path ==> "C:\\Users\\Budi\\baru"
~ String.raw` :: Tag mentah String.raw
* Tag bawaannya bernama String.raw.
## js-devtools | Debugging di DevTools | Breakpoint, panel Sources, dan melangkah baris per baris di browser. | 10 | devtools,debuggingChrome,wrong
Di materi Membaca kesalahan kamu sudah memakai `debugger;` dan `console.table`/`console.assert`. Berikutnya alat visualnya: **DevTools**, panel pengembang yang dibuka dengan F12 atau Ctrl+Shift+I (di Mac: Cmd+Option+I). Selama materi ini, bayangkan kamu membuka halamanmu sendiri di browser.
### Tab Console: REPL halaman
Tab Console bukan cuma tempat pesan log. Ketik ekspresi di sana dan tekan Enter: ia dijalankan pada halaman yang sedang terbuka, persis seperti di REPL. Nilai terakhir yang kamu ketik tersimpan di `$_`, dan `copy(x)` menyalin nilai ke clipboard.
### Breakpoint di tab Sources
1. Buka tab **Sources**, lalu pilih berkas JavaScript milikmu di panel kiri.
2. Klik nomor baris untuk memasang **breakpoint**. Klik lagi untuk melepasnya.
3. Muat ulang halaman. Program berhenti tepat di baris itu, sebelum barisnya dijalankan.
`debugger;` di kode melakukan hal yang sama tanpa klik:
```js
function total(harga, jumlah) {
  debugger; // berhenti di sini saat DevTools terbuka
  return harga * jumlah;
}
```
: Breakpoint kondisional :: Klik kanan nomor baris, isi syarat seperti `i === 3`. Hanya berhenti kalau syaratnya benar.
: Logpoint :: Breakpoint yang mencatat nilai tanpa berhenti. Bisa dimatikan semua sekaligus.
: Pause on exceptions :: Berhenti otomatis di baris yang akan melempar galat, sebelum pesan merahnya muncul.
> `debugger;` hanya berhenti kalau DevTools terbuka; tanpa DevTools baris itu dilewati begitu saja. Jangan tinggalkan `debugger;` di kode produksi.
### Melangkah saat berhenti
Saat program berhenti, kamu bebas memeriksa keadaan. Panel kanan menunjukkan **Scope** (semua variabel lokal dan isinya), **Watch** (ekspresi buatanmu yang dipantau setiap berhenti), dan **Call Stack** (rantai pemanggilan yang membawamu ke sini).
: F10 — Step over :: Jalankan baris ini lalu berhenti di baris berikut. Panggilan fungsi dijalankan sekaligus.
: F11 — Step into :: Masuk ke dalam fungsi yang dipanggil di baris ini.
: Shift+F11 — Step out :: Selesaikan fungsi yang sedang berjalan, lalu berhenti di pemanggilnya.
: F8 — Resume :: Lanjut sampai breakpoint berikutnya.
! Program tidak berhenti di breakpoint | DevTools belum terbuka saat halaman dimuat, atau berkas di Sources bukan yang dijalankan. | Breakpoint dipasang setelah halaman dimuat. | Buka Sources dulu, pasang breakpoint, lalu muat ulang halaman.
! Nilai di Watch berubah sendiri | Ekspresi watch berisi panggilan fungsi yang mengubah data. | Watch mengevaluasi ulang setiap program berhenti. | Pantau variabelnya saja, bukan panggilan fungsi.
?? js-debug-langkah | perbaiki | debugger; menandai baris | 30
`total(10000, 2)` selalu lebih besar dari seharusnya: ada barang yang dihitung dua kali. `debugger;` menandai baris yang sedang diperiksa, pertahankan. Perbaiki rumusnya.
```start
function total(harga, jumlah) {
  debugger;
  return harga * jumlah + jumlah;
}
```
```solve
function total(harga, jumlah) {
  debugger;
  return harga * jumlah;
}
```
= total(10000, 2) ==> 20000
~ debugger; :: Breakpoint di kode tetap dipasang
* `debugger;` tidak berpengaruh di latihan ini, tetapi di browser ia menandai tempatmu berhenti.
* Bandingkan hasil `total(10000, 2)` dengan 20000 yang kamu harapkan.
?? js-debug-assert | isi | assert sebelum bagi | 20
Lengkapi `console.assert` supaya pembagi nol ketahuan lewat pesan, sebelum pembagian benar-benar terjadi.
```start
function bagi(a, b) {
  console.___(b !== 0, "Pembagi tidak boleh 0");
  return a / b;
}
```
```solve
function bagi(a, b) {
  console.assert(b !== 0, "Pembagi tidak boleh 0");
  return a / b;
}
```
= bagi(10, 2) ==> 5
~ console.assert( :: Memakai assert
* assert("syarat", "pesan") mencatat pesan hanya kalau syaratnya false.
