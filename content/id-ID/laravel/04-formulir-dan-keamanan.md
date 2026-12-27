# # Formulir dan keamanan

## lv-validasi | Validasi | Aturan data masuk, pesan galat, dan hanya menyimpan yang lolos. | 12 | lv-validation

**Validasi** adalah penjaga pintu data masuk. Semua yang dikirim formulir diperiksa dulu; yang lolos saja yang boleh disimpan.

```php
<?php
$data = $request->validate([
    'nama' => ['required', 'string', 'max:100', 'unique:menus,nama'],
    'harga' => ['required', 'integer', 'min:0'],
    'email' => ['nullable', 'email'],
]);
```

`$data` hanya berisi kunci yang ada aturannya dan lolos pemeriksaan. Itulah satu-satunya yang aman diberikan ke `Menu::create($data)`.

: required :: Wajib diisi, tidak boleh kosong.
: string dan integer :: Jenis datanya harus cocok. Angka dari formulir tetap bisa lolos `integer` selama tulisannya bilangan bulat.
: min:0 dan max:100 :: Batas terkecil dan terbesar: nilai untuk angka, panjang untuk teks.
: unique:menus,nama :: Nilai belum ada di tabel `menus` kolom `nama`.
: nullable :: Boleh kosong. Aturan sesudahnya hanya diperiksa bila ada isinya.
: email :: Isinya menyerupai alamat email yang masuk akal.

Bila ada aturan yang gagal, Laravel otomatis mengembalikan pengunjung ke formulir sebelumnya: pesan galat tersedia sebagai `$errors` (ditampilkan dengan `@error` seperti di materi Blade), dan isian lama bisa dibaca dengan `old('nama')`.

> Validasi melindungi database dari data busuk dan pengguna dari pesan galat server yang membingungkan. Jangan lewati langkah ini walau formulirnya sudah punya `required` di HTML, karena formulir bisa dipalsukan dari luar situsmu.

?? lv-dasar-validasi | isi | Aturan validasi | 30 | php
Lengkapi: `nama` wajib dan paling panjang 100 huruf, `harga` wajib berupa bilangan bulat paling kecil 0.
```start
<?php
$data = $request->___([
    'nama' => ['required', 'string', '___'],
    'harga' => ['required', '___', '___'],
]);
```
```solve
<?php
$data = $request->validate([
    'nama' => ['required', 'string', 'max:100'],
    'harga' => ['required', 'integer', 'min:0'],
]);
```
~ $request->validate( [ :: Memanggil validate
~ 'nama' => [ 'required', 'string', 'max:100' ] :: Aturan nama benar
~ 'harga' => [ 'required', 'integer', 'min:0' ] :: Aturan harga benar
* Batas panjang memakai `max:`, batas nilai kecil memakai `min:`.

?? lv-validasi-unik | isi | Nama tidak boleh kembar | 25
Lengkapi aturan `nama` supaya nilainya belum ada di tabel `menus` kolom `nama`.
```start
<?php
$data = $request->validate([
    'nama' => ['required', 'string', 'max:100', ___],
]);
```
```solve
<?php
$data = $request->validate([
    'nama' => ['required', 'string', 'max:100', 'unique:menus,nama'],
]);
```
~ 'unique:menus,nama' :: Nama tidak boleh ganda
* Formatnya `unique:nama_tabel,nama_kolom`.

## lv-formulir | Formulir yang aman | Token CSRF, method palsu untuk DELETE, dan pesan sekali tampil. | 10 | lv-csrf,lv-blade

Setiap formulir POST di Laravel membawa bukti bahwa ia dikirim dari situsmu sendiri. Bukti itu disebut **token CSRF**, dan tanpanya Laravel menjawab 419.

```html
<form method="post" action="{{ route('menu.destroy', $menu) }}">
  @csrf
  @method('DELETE')
  <button>Hapus</button>
</form>
```

: @csrf :: Menulis token keamanan sebagai isian tersembunyi. Laravel membandingkannya dengan token di sesi.
: @method('DELETE') :: Formulir HTML hanya mengenal GET dan POST, jadi perintah ini memberitahu Laravel bahwa POST ini sebenarnya DELETE.

Sesudah berhasil mengubah data, pola umumnya bukan menampilkan halaman baru, melainkan mengalihkan kembali sambil membawa pesan sekali tampil:

```php
<?php
return redirect()->route('menu.index')->with('pesan', 'Menu tersimpan.');
```

```html
@if (session('pesan'))
  <p>{{ session('pesan') }}</p>
@endif
```

: with('pesan', ...) :: Menyimpan pesan di sesi untuk satu permintaan berikutnya saja.
: session('pesan') :: Membaca pesan kilas itu di Blade. Sesudah tampil sekali, pesannya hilang sendiri.

> Token tidak perlu ditulis tangan: `@csrf` menuliskannya untukmu. Yang perlu diingat hanya satu aturan, setiap formulir yang mengubah data wajib memilikinya.

! 419 Page Expired | Token formulir tidak ada atau kedaluwarsa. | Lupa `@csrf`. | Tambahkan di dalam `<form>`.

?? lv-dasar-csrf | perbaiki | Formulir 419 | 25 | html
Formulir hapus ini ditolak dengan 419. Setelah tokennya ada pun, permintaannya masih POST, bukan DELETE. Tambahkan dua perintah Blade yang kurang.
```start
<form method="post" action="/menu/3">
  <button>Hapus</button>
</form>
```
```solve
<form method="post" action="/menu/3">
  @csrf
  @method('DELETE')
  <button>Hapus</button>
</form>
```
~ @csrf :: Token keamanan ada
~ @method( 'DELETE' ) :: Permintaannya menjadi DELETE
* Yang pertama token, yang kedua cara permintaannya.

?? lv-formulir-pesan | isi | Bawa pesan kilas | 20
Lengkapi supaya sesudah menyimpan, pengunjung kembali ke daftar sambil membaca pesan sekali tampil.
```start
<?php
return redirect()->route('menu.index')___('pesan', 'Menu tersimpan.');
```
```solve
<?php
return redirect()->route('menu.index')->with('pesan', 'Menu tersimpan.');
```
~ ->with( 'pesan', 'Menu tersimpan.' ); :: Pesan kilas dibawa ke halaman berikut
* `with()` menempelkan pesan flash pada redirect.
