# Keadaan
## tw-hover | Ditunjuk, difokus, ditekan | hover, focus-visible, dan active. | 9 | hover-focus-and-other-states,outline-style
```demo
<button class="rounded-lg bg-teal-700 px-4 py-2 font-medium text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 active:bg-teal-900">Pesan</button>
```
: hover: :: Saat kursor di atasnya.
: focus-visible: :: Saat difokus dengan keyboard.
: active: :: Saat sedang ditekan.
: focus: :: Saat difokus dengan cara apa pun. Untuk kolom isian.
: focus-within: :: Saat salah satu isinya difokus.
### Hover di layar sentuh
HP tidak punya kursor. Tailwind hanya menerapkan `hover:` pada perangkat yang mendukungnya, jadi jangan menyembunyikan hal penting di balik hover.
```banding html
<div class="group">Pesanan A-102
  <button class="opacity-0 group-hover:opacity-100">Hapus</button>
</div>
---
<div>Pesanan A-102
  <button class="text-slate-600 hover:text-rose-700">Hapus</button>
</div>
---
Tombol yang hanya muncul saat ditunjuk tidak akan pernah terlihat di HP dan sulit ditemukan pengguna keyboard.
```
### Jangan menghapus tanda fokus
Tanpa tanda fokus, pengguna keyboard tidak tahu sedang berada di mana.
: outline-hidden :: Menghilangkan garis fokus, tetapi tetap muncul di mode kontras tinggi Windows. Selalu beri pengganti.
: outline-none :: Benar-benar menghapus. Hindari.
```demo
<label class="block font-medium" for="nm">Nama</label>
<input id="nm" class="mt-1 w-full rounded-lg border border-slate-400 bg-white px-3 py-2 focus:border-teal-700 focus:outline-2 focus:outline-teal-700">
```
### Menumpuk varian
`dark:md:hover:bg-teal-600` berarti: mode gelap, layar minimal 768px, dan sedang ditunjuk. Semuanya harus terpenuhi.
! Hover tidak bekerja di HP | Perangkatnya tidak punya hover. | Ini perilaku versi 4 yang disengaja. | Pakai `active:` untuk umpan balik saat disentuh.
?? tw-hover-tombol | ganti | Tombol lengkap | 20
Tambahkan warna `teal-800` saat ditunjuk, `teal-900` saat ditekan, dan garis luar 2px saat difokus dengan keyboard.
```start
<button class="rounded-lg bg-teal-700 px-4 py-2 text-white">Simpan</button>
```
```solve
<button class="rounded-lg bg-teal-700 px-4 py-2 text-white hover:bg-teal-800 active:bg-teal-900 focus-visible:outline-2">Simpan</button>
```
@ button.hover\:bg-teal-800 :: Berubah saat ditunjuk
@ button.active\:bg-teal-900 :: Berubah saat ditekan
@ button.focus-visible\:outline-2 :: Ada tanda fokus
* Fokus dari keyboard memakai awalan `focus-visible:`.

## tw-isian | Keadaan formulir | disabled, checked, invalid, dan placeholder. | 10 | hover-focus-and-other-states,accent-color,appearance
```demo
<form class="max-w-sm space-y-4 rounded-xl bg-white p-5">
  <div>
    <label for="em" class="block font-medium">Email</label>
    <input id="em" type="email" required placeholder="sabrina@contoh.id" class="mt-1 w-full rounded-lg border border-slate-400 px-3 py-2 placeholder:text-slate-500 user-invalid:border-rose-700 user-invalid:bg-rose-50">
  </div>
  <label class="flex items-center gap-2"><input type="checkbox" class="size-5 accent-teal-700" checked> Kirim kabar terbaru</label>
  <button disabled class="rounded-lg bg-teal-700 px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-50">Kirim</button>
</form>
```
Isi email dengan teks asal, lalu ketuk di luar kolom. Kolomnya menjadi merah.
: disabled: :: Elemen dimatikan.
: checked: :: Kotak centang atau pilihan sedang dipilih.
: required: :: Wajib diisi.
: user-invalid: :: Salah, **dan** pengguna sudah mengisinya.
: user-valid: :: Benar, dan sudah diisi pengguna.
: invalid: :: Salah, bahkan sebelum disentuh. Kolom kosong langsung merah.
: placeholder: :: Gaya tulisan contoh.
: read-only: :: Hanya bisa dibaca.
### Warna bawaan kotak centang
`accent-teal-700` mewarnai kotak centang, pilihan, dan penggeser tanpa membuatnya dari nol.
### Bentuk sendiri
```demo
<label class="flex items-center gap-3">
  <input type="checkbox" class="relative h-7 w-12 appearance-none rounded-full bg-slate-400 transition-colors before:absolute before:top-1 before:left-1 before:size-5 before:rounded-full before:bg-white before:transition-transform checked:bg-teal-700 checked:before:translate-x-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">
  Antar ke rumah
</label>
```
`appearance-none` menghapus bentuk bawaan. Elemennya tetap kotak centang asli, jadi keyboard dan pembaca layar tetap bekerja.
> Placeholder bukan pengganti `<label>`. Tulisannya hilang begitu pengguna mengetik.
! Kolom merah sejak halaman dibuka | Memakai `invalid:` pada kolom `required`. | Kolom kosong memang tidak sah. | Ganti dengan `user-invalid:`.
?? tw-isian-email | perbaiki | Merah terlalu cepat | 20
Kolom ini merah bahkan sebelum diisi. Buat merah hanya setelah pengguna mengisinya, dan buat tombolnya pudar 50 persen saat dimatikan.
```start
<input type="email" required aria-label="Email" class="border border-slate-400 invalid:border-rose-700">
<button disabled class="bg-teal-700 text-white">Kirim</button>
```
```solve
<input type="email" required aria-label="Email" class="border border-slate-400 user-invalid:border-rose-700">
<button disabled class="bg-teal-700 text-white disabled:opacity-50">Kirim</button>
```
@ input.user-invalid\:border-rose-700 :: Merah setelah diisi
@ button.disabled\:opacity-50 :: Tombol mati terlihat pudar
* Awalannya `user-invalid:`.

## tw-group | Bereaksi pada induk | group untuk mengubah isi saat wadahnya ditunjuk. | 8 | hover-focus-and-other-states
Beri wadah kelas `group`. Isinya bisa memakai `group-hover:`.
```demo
<a href="#" class="group block max-w-xs rounded-xl bg-white p-5 shadow-sm hover:bg-teal-700">
  <h3 class="font-semibold group-hover:text-white">Kopi susu</h3>
  <p class="text-slate-600 group-hover:text-teal-100">Lihat rinciannya <span class="inline-block transition-transform group-hover:translate-x-1">→</span></p>
</a>
```
Semua keadaan bisa dipakai: `group-focus:`, `group-active:`, `group-open:`, `group-disabled:`.
### Memberi nama pada group
Kalau ada `group` di dalam `group`, beri nama setelah garis miring.
```demo
<ul class="group/daftar rounded-lg bg-white p-3">
  <li class="group/baris flex justify-between rounded p-2 hover:bg-slate-100">
    <span>Kopi</span><span class="text-slate-600 group-hover/baris:font-bold group-hover/baris:text-teal-700">Ubah</span>
  </li>
  <li class="group/baris flex justify-between rounded p-2 hover:bg-slate-100">
    <span>Teh</span><span class="text-slate-600 group-hover/baris:font-bold group-hover/baris:text-teal-700">Ubah</span>
  </li>
</ul>
```
### Tanpa menandai wadah
`in-hover:` bereaksi kalau **leluhur mana pun** sedang ditunjuk. Lebih singkat, tetapi kurang tepat. Kalau ragu, pakai `group`.
### Syarat sendiri
`group-[.aktif]:block` berlaku kalau wadahnya punya kelas `aktif`.
! `group-hover:` tidak berpengaruh | Wadahnya belum diberi `group`. | Awalan itu mencari leluhur dengan kelas `group`. | Tambahkan `group` pada wadah, bukan pada elemen yang sama.
?? tw-group-kartu | isi | Panah yang bergerak | 20
Saat kartu ditunjuk, judulnya menjadi `text-teal-700` dan panahnya bergeser `translate-x-1`.
```start
<a href="#" class="___ block p-4">
  <h3 class="___">Menu</h3>
  <span class="inline-block ___">→</span>
</a>
```
```solve
<a href="#" class="group block p-4">
  <h3 class="group-hover:text-teal-700">Menu</h3>
  <span class="inline-block group-hover:translate-x-1">→</span>
</a>
```
@ a.group :: Wadahnya ditandai group
@ h3.group-hover\:text-teal-700 :: Judul berubah warna
@ span.group-hover\:translate-x-1 :: Panah bergeser
* Kelas `group` ditulis di elemen `<a>`.

## tw-peer | Bereaksi pada saudara | peer untuk pesan kesalahan dan pilihan kartu. | 9 | hover-focus-and-other-states
`peer` seperti `group`, tetapi untuk elemen yang **bersebelahan**.
```demo
<label for="mail" class="block font-medium">Email</label>
<input id="mail" type="email" required placeholder="nama@contoh.id" class="peer mt-1 w-full rounded-lg border border-slate-400 bg-white px-3 py-2 user-invalid:border-rose-700">
<p class="mt-1 hidden text-sm text-rose-700 peer-user-invalid:block">Tulis alamat email yang lengkap.</p>
```
Isi `sabrina`, lalu ketuk di luar kolom. Pesannya muncul tanpa JavaScript.
> `peer` harus ditulis **sebelum** elemen yang bereaksi, dan keduanya punya induk yang sama. CSS tidak bisa melihat saudara di atasnya.
### Kartu yang bisa dipilih
```demo
<fieldset class="grid grid-cols-2 gap-3">
  <legend class="mb-2 font-medium">Ukuran</legend>
  <label><input type="radio" name="uk" class="peer sr-only" checked><span class="block rounded-lg border-2 border-slate-300 bg-white p-4 text-center peer-checked:border-teal-700 peer-checked:bg-teal-50 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-700">Kecil</span></label>
  <label><input type="radio" name="uk" class="peer sr-only"><span class="block rounded-lg border-2 border-slate-300 bg-white p-4 text-center peer-checked:border-teal-700 peer-checked:bg-teal-50 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-700">Besar</span></label>
</fieldset>
```
Radio aslinya disembunyikan dengan `sr-only`, bukan `hidden`. Jadi masih bisa difokus dan dipilih dengan tombol panah.
### Lebih dari satu peer
Beri nama: `peer/draf` pada elemennya, lalu `peer-checked/draf:block`.
! `peer-checked:` tidak bekerja | Urutannya terbalik, atau beda induk. | Selector saudara hanya melihat ke bawah. | Letakkan `<input class="peer">` lebih dulu, di dalam induk yang sama.
?? tw-peer-pesan | perbaiki | Pesan yang tidak muncul | 25
Pesan harus muncul saat isian salah. Tandai kolomnya, letakkan sebelum pesan, lalu tampilkan pesannya dengan `peer-user-invalid:block`.
```start
<div>
  <p class="hidden text-rose-700">Nomor harus angka.</p>
  <input pattern="[0-9]+" aria-label="Nomor HP" class="border">
</div>
```
```solve
<div>
  <input pattern="[0-9]+" aria-label="Nomor HP" class="peer border">
  <p class="hidden text-rose-700 peer-user-invalid:block">Nomor harus angka.</p>
</div>
```
@ input.peer + p :: Kolom ditandai peer dan berada sebelum pesan
@ p.hidden.peer-user-invalid\:block :: Pesan muncul saat isian salah
* Pindahkan `<input>` ke atas `<p>`.

## tw-has | has, not, dan in | Gaya yang bergantung pada isi. | 8 | hover-focus-and-other-states
`has-*` mengubah **induk** menurut isinya.
```demo
<fieldset class="space-y-2">
  <legend class="mb-2 font-medium">Pembayaran</legend>
  <label class="flex items-center gap-3 rounded-lg border-2 border-slate-300 bg-white p-3 has-checked:border-teal-700 has-checked:bg-teal-50"><input type="radio" name="by" class="accent-teal-700" checked> Tunai</label>
  <label class="flex items-center gap-3 rounded-lg border-2 border-slate-300 bg-white p-3 has-checked:border-teal-700 has-checked:bg-teal-50"><input type="radio" name="by" class="accent-teal-700"> QRIS</label>
</fieldset>
```
Bandingkan dengan `peer`: di sini tidak perlu elemen tambahan, dan radio aslinya tetap terlihat.
: has-checked: :: Ada isi yang dipilih.
: has-[img]: :: Ada gambar di dalamnya.
: has-focus-visible: :: Ada isi yang sedang difokus.
: group-has-checked: :: Wadah `group` berisi sesuatu yang dipilih.
### Kebalikan dengan not
```demo
<ul class="rounded-lg bg-white">
  <li class="p-3 not-last:border-b not-last:border-slate-200">Kopi</li>
  <li class="p-3 not-last:border-b not-last:border-slate-200">Teh</li>
  <li class="p-3 not-last:border-b not-last:border-slate-200">Roti</li>
</ul>
```
`not-last:` berlaku untuk semua kecuali yang terakhir. Bentuk lain: `not-hover:`, `not-first:`, `not-disabled:`.
### Kapan memakai yang mana
- Isi mengikuti wadah: `group`.
- Elemen mengikuti saudara di atasnya: `peer`.
- Wadah mengikuti isinya: `has`.
! `has-checked:` tidak berpengaruh | Ditulis di `<input>`, bukan di pembungkusnya. | `has` memeriksa isi di dalam elemen itu. | Tulis di `<label>` yang membungkus.
?? tw-has-pilihan | isi | Pilihan yang menyala | 20
Saat radio di dalamnya dipilih, garis tepi label menjadi `teal-700` dan latarnya `teal-50`.
```start
<label class="block border-2 p-3 ___ ___">
  <input type="radio" name="antar"> Ambil sendiri
</label>
```
```solve
<label class="block border-2 p-3 has-checked:border-teal-700 has-checked:bg-teal-50">
  <input type="radio" name="antar"> Ambil sendiri
</label>
```
@ label.has-checked\:border-teal-700 :: Garis berubah saat dipilih
@ label.has-checked\:bg-teal-50 :: Latar berubah saat dipilih
* Awalannya `has-checked:`.

## tw-urutan | Yang pertama, terakhir, dan selang-seling | first, last, odd, nth, dan empty. | 7 | hover-focus-and-other-states
```demo
<ul class="rounded-lg bg-white">
  <li class="p-3 first:rounded-t-lg first:font-bold odd:bg-slate-100">Kopi</li>
  <li class="p-3 first:rounded-t-lg first:font-bold odd:bg-slate-100">Teh</li>
  <li class="p-3 first:rounded-t-lg first:font-bold odd:bg-slate-100">Roti</li>
  <li class="p-3 first:rounded-t-lg first:font-bold odd:bg-slate-100">Kue</li>
</ul>
```
: first:, last: :: Anak pertama dan terakhir.
: odd:, even: :: Urutan ganjil dan genap.
: nth-3: :: Anak ketiga.
: nth-[3n+1]: :: Pola sendiri, misalnya setiap tiga.
: only: :: Satu-satunya anak.
: empty: :: Tidak punya isi.
Semua baris memakai kelas yang **sama**, jadi cocok dengan daftar dari perulangan. Kamu tidak perlu menulis pengecekan “apakah ini baris pertama”.
### Pesan saat daftar kosong
```demo
<ul class="rounded-lg bg-white p-4 empty:before:content-['Belum_ada_pesanan']"></ul>
```
Benar-benar harus kosong. Satu spasi di antara `<ul>` dan `</ul>` sudah membuatnya tidak kosong. Untuk pesan penting, tulis teksnya di HTML.
! `first:` tidak berpengaruh | Elemennya bukan anak pertama. | Ada judul atau elemen lain di atasnya, di dalam induk yang sama. | Pakai `first-of-type:`, atau pindahkan judulnya keluar.
?? tw-urutan-tabel | ganti | Baris selang-seling | 15
Beri latar `slate-100` pada baris genap, dan hapus garis bawah pada baris terakhir dengan `border-b-0`.
```start
<table>
  <tbody>
    <tr class="border-b"><td>Kopi</td></tr>
  </tbody>
</table>
```
```solve
<table>
  <tbody>
    <tr class="border-b even:bg-slate-100 last:border-b-0"><td>Kopi</td></tr>
  </tbody>
</table>
```
@ tr.even\:bg-slate-100 :: Baris genap punya latar
@ tr.last\:border-b-0 :: Baris terakhir tanpa garis
* Genap memakai awalan `even:`.

## tw-pseudo | Before, after, dan bagian khusus | Hiasan tanpa elemen tambahan. | 8 | hover-focus-and-other-states,content
```demo
<label for="hp" class="font-medium after:ml-1 after:text-rose-700 after:content-['*']">Nomor HP</label>
<input id="hp" required class="mt-1 block w-full rounded-lg border border-slate-400 bg-white px-3 py-2">
<blockquote class="mt-5 border-l-4 border-teal-700 pl-4 before:text-3xl before:text-teal-700 before:content-['“']">Kopinya bikin betah.</blockquote>
```
Di Tailwind, `before:` dan `after:` otomatis punya `content: ""`. Kamu hanya perlu menulis `content-[...]` kalau ada tulisannya.
### Bagian lain yang bisa diatur
```demo
<p class="selection:bg-amber-300">Blok tulisan ini dengan jari atau tetikus.</p>
<p class="mt-3 text-slate-600 first-letter:float-left first-letter:mr-2 first-letter:text-4xl first-letter:font-bold first-letter:text-teal-700">Sabrina membuka kedai kecil di ujung gang pada tahun 2019.</p>
<input type="file" aria-label="Unggah foto" class="mt-3 w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-teal-700 file:px-4 file:py-2 file:text-white">
```
: selection: :: Tulisan yang sedang diblok.
: first-letter:, first-line: :: Huruf dan baris pertama.
: marker: :: Titik atau angka daftar.
: file: :: Tombol pada kolom unggah file.
: backdrop: :: Latar di belakang `<dialog>`.
> Jangan menaruh informasi penting di `content`. Tulisannya tidak bisa disalin, dan pembaca layar tidak selalu membacanya.
! Hiasan `before:` tidak terlihat | Elemennya tidak punya ukuran. | Isinya kosong, dan bawaannya sebaris. | Tambahkan `before:block` atau `before:absolute`, lalu ukurannya.
?? tw-pseudo-wajib | isi | Tanda wajib diisi | 15
Tambahkan tanda `*` berwarna `rose-700` setelah tulisan label.
```start
<label class="___ ___">Nama</label>
```
```solve
<label class="after:content-['*'] after:text-rose-700">Nama</label>
```
@ label[class*="after:content-['*']"] :: Ada tanda bintang setelah label
@ label.after\:text-rose-700 :: Warnanya rose-700
* Isinya ditulis `after:content-['*']`.

## tw-data | Atribut data, aria, dan open | Tampilan yang mengikuti keadaan sebenarnya. | 9 | hover-focus-and-other-states
Daripada JavaScript memasang banyak kelas, cukup ubah **satu atribut**. Tampilannya mengikuti.
```live
<button id="suka" aria-pressed="false" class="rounded-lg border-2 border-slate-300 bg-white px-4 py-2 font-medium aria-pressed:border-rose-700 aria-pressed:bg-rose-700 aria-pressed:text-white">Suka</button>
---
const tombol = document.querySelector("#suka");
tombol.addEventListener("click", () => {
  const aktif = tombol.getAttribute("aria-pressed") === "true";
  tombol.setAttribute("aria-pressed", String(!aktif));
});
```
Keuntungannya ganda: pembaca layar ikut tahu keadaannya.
: aria-expanded: :: Menu atau panel sedang terbuka.
: aria-selected: :: Tab yang dipilih.
: aria-[current=page]: :: Tautan ke halaman ini.
: aria-invalid: :: Isian salah menurut kodemu. Ada sejak versi 4.
: data-aktif: :: Atribut `data-aktif` ada.
: data-[status=habis]: :: Nilainya tepat `habis`.
### Menu halaman aktif
```demo
<nav class="flex gap-2 rounded-lg bg-white p-2">
  <a href="#" aria-current="page" class="rounded px-3 py-2 aria-[current=page]:bg-teal-700 aria-[current=page]:text-white">Menu</a>
  <a href="#" class="rounded px-3 py-2 aria-[current=page]:bg-teal-700 aria-[current=page]:text-white">Cerita</a>
</nav>
```
### Elemen yang terbuka
```demo
<details class="group rounded-lg bg-white p-4 open:shadow-md">
  <summary class="flex cursor-pointer list-none justify-between font-medium">Bisa diantar? <span class="transition-transform group-open:rotate-45">+</span></summary>
  <p class="mt-2 text-slate-600">Bisa, sampai 5 kilometer.</p>
</details>
```
`open:` bekerja untuk `<details>`, `<dialog>`, dan popover.
! `data-[status=habis]:` tidak bekerja | Nilainya berbeda sedikit. | Atributnya berisi `Habis` dengan huruf besar. | Samakan persis, termasuk huruf besar dan kecil.
?? tw-data-tab | isi | Tab yang dipilih | 20
Tab yang dipilih harus tebal dan bergaris bawah `teal-700`, berdasarkan atribut `aria-selected`.
```start
<button role="tab" aria-selected="true" class="border-b-2 border-transparent ___ ___">Minuman</button>
```
```solve
<button role="tab" aria-selected="true" class="border-b-2 border-transparent aria-selected:font-bold aria-selected:border-teal-700">Minuman</button>
```
@ button.aria-selected\:font-bold :: Tebal saat dipilih
@ button.aria-selected\:border-teal-700 :: Garis berwarna saat dipilih
* Awalannya `aria-selected:`.

## tw-anak | Memberi gaya pada isi | Varian * dan ** serta selector sendiri. | 7 | hover-focus-and-other-states,adding-custom-styles
Kadang isi datang dari tempat lain dan tidak bisa diberi kelas. Atur dari wadahnya.
```demo
<ul class="*:rounded-full *:bg-teal-100 *:px-3 *:py-1 flex flex-wrap gap-2">
  <li>Kopi</li><li>Teh</li><li>Roti</li>
</ul>
```
: *: :: Semua anak langsung.
: **: :: Semua keturunan di dalamnya.
: **:data-avatar: :: Keturunan yang punya atribut `data-avatar`.
### Selector sendiri
Tulis di dalam `[ ]`. Tanda `&` berarti elemen ini.
```demo
<div class="rounded-lg bg-white p-4 [&_a]:text-teal-700 [&_a]:underline [&>p]:mt-2">
  <p>Paragraf pertama dengan <a href="#">tautan</a>.</p>
  <p>Paragraf kedua.</p>
</div>
```
: [&>p]:mt-2 :: Setiap `<p>` yang menjadi anak langsung.
: [&_a]:underline :: Setiap `<a>` di dalamnya. Garis bawah berarti spasi.
: [&.aktif]:bg-teal-100 :: Elemen ini, kalau punya kelas `aktif`.
: [@media(min-height:700px)]:py-10 :: Media query sendiri.
### Pakai seperlunya
Gaya dari wadah sulit ditimpa dari isinya, karena keduanya bisa sama kuat. Kalau kamu yang menulis isinya, beri kelas langsung di elemennya. Untuk isi panjang dari CMS, pakai `prose`.
! Kelas di anak kalah dari `*:` di wadah | Aturan `*:` dibuat dengan kekuatan yang sama lalu ditempatkan setelah kelas biasa. | Mencoba mengecualikan satu anak dengan `bg-red-100`. | Pindahkan kelas dari wadah ke masing-masing anak.
?? tw-anak-isi | tulis | Gaya untuk isi artikel | 20
Buat `<article>` yang memberi garis bawah pada semua `<a>` di dalamnya dan `font-bold` pada `<h2>` yang menjadi anak langsungnya. Isi dengan satu `<h2>` dan satu `<p>` berisi `<a>`, tanpa kelas.
```solve
<article class="[&_a]:underline [&>h2]:font-bold">
  <h2>Cerita</h2>
  <p>Baca <a href="#">selengkapnya</a>.</p>
</article>
```
@ article[class*="[&_a]:underline"] :: Semua tautan bergaris bawah
@ article[class*="[&>h2]:font-bold"] :: Judul langsung menjadi tebal
@ article > h2:not([class]) :: Judulnya tanpa kelas
@ article > p > a:not([class]) :: Tautannya tanpa kelas
* `_` berarti spasi, `>` berarti anak langsung.
