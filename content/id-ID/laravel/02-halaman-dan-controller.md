# # Halaman dan controller

## lv-rute | Rute pertama | Mengarahkan alamat ke fungsi, dengan parameter opsional dan nama rute. | 12 | lv-routing

### Rute pertama

```php
<?php
// routes/web.php
use Illuminate\Support\Facades\Route;

Route::get('/halo/{nama}', function (string $nama) {
    return "Halo, {$nama}!";
});
```
Bagian di dalam `{ }` diberikan ke fungsi. Lihat semua rute dengan `php artisan route:list`.

### Parameter opsional, nama rute, dan batasan

Rute pertama tadi hanya contoh dasar. Tiga tambahan ini yang paling sering dipakai:

```php
<?php
Route::get('/halo/{nama?}', function (string $nama = 'Pengunjung') {
    return "Halo, {$nama}!";
})->name('sapa');

Route::get('/menu/{id}', function (string $id) {
    return 'Menu ke-' . $id;
})->whereNumber('id');
```

: {nama?} :: Parameter opsional. Bila alamatnya hanya `/halo`, nilai bawaan fungsi yang dipakai.
: ->name('sapa') :: Memberi nama rute, supaya alamatnya bisa dibuat dengan `route('sapa', ...)` dari mana saja.
: whereNumber('id') :: `{id}` hanya cocok bila angka. Alamat lain dijawab 404 oleh Laravel.

Di Blade, `route('sapa', ['nama' => 'Budi'])` menghasilkan `/halo/Budi` tanpa mengetik ulang alamatnya. Nama rute juga dipakai saat mengalihkan dari controller.

! Route [menu.index] not defined | Nama rute itu tidak ada. | Salah tulis, atau rutenya belum dibuat. | Periksa dengan `php artisan route:list`.

?? lv-dasar-rute | tulis | Rute sapaan | 25 | php
Buat rute GET `/sapa/{nama}` yang mengembalikan `"Halo, {$nama}"`. Parameternya bertipe `string`.
```solve
<?php

Route::get('/sapa/{nama}', function (string $nama) {
    return "Halo, {$nama}";
});
```
~ Route::get( '/sapa/{nama}' , function ( string $nama ) :: Rute GET dengan parameter nama
~ return "Halo, {$nama}"; :: Mengembalikan sapaan
* Bagian di dalam `{ }` menjadi parameter fungsi.

?? lv-rute-nama | isi | Beri nama rute sapa | 20
Lengkapi supaya rute `/halo/{nama}` bisa dipanggil dengan nama `sapa`.
```start
<?php
Route::get('/halo/{nama}', function (string $nama) {
    return "Halo, {$nama}";
})->___('sapa');
```
```solve
<?php
Route::get('/halo/{nama}', function (string $nama) {
    return "Halo, {$nama}";
})->name('sapa');
```
~ })->name( 'sapa' ); :: Rute diberi nama sapa
* Nama rute dipasang dengan `name()`.

## lv-controller | Controller | Satu kelas untuk menjawab alamat, dari index sampai destroy. | 15 | lv-controllers

### Controller

```php
<?php
// app/Http/Controllers/MenuController.php
namespace App\Http\Controllers;

use App\Models\Menu;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class MenuController extends Controller
{
    public function index(): View
    {
        return view('menu.index', ['menu' => Menu::orderBy('nama')->paginate(20)]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'nama' => ['required', 'string', 'max:100', 'unique:menus,nama'],
            'harga' => ['required', 'integer', 'min:0'],
        ]);

        Menu::create($data);

        return redirect()->route('menu.index')->with('pesan', 'Menu tersimpan.');
    }

    public function destroy(Menu $menu): RedirectResponse
    {
        $menu->delete();

        return redirect()->route('menu.index')->with('pesan', 'Menu dihapus.');
    }
}
```
```php
<?php
// routes/web.php
use App\Http\Controllers\MenuController;
use Illuminate\Support\Facades\Route;

Route::resource('menu', MenuController::class)->only(['index', 'store', 'destroy']);
```
: validate([...]) :: Kalau gagal, pengunjung otomatis dikembalikan ke formulir dengan pesan dan isian lamanya.
: Menu $menu :: Laravel mencari menu dari angka di alamat. Kalau tidak ada, jawabannya 404.
: with('pesan', …) :: Pesan yang muncul satu kali di halaman berikutnya.
: Route::resource :: Membuat rute standar sekaligus, dengan nama seperti `menu.index`.
Beri `$data` hasil validasi ke `create`, bukan `$request->all()`.

?? lv-dasar-aman | perbaiki | Terlalu percaya | 30 | php
Kode ini menyimpan semua yang dikirim pengguna. Simpan hanya hasil validasinya.
```start
<?php
$data = $request->validate(['nama' => ['required']]);
Menu::create($request->all());
```
```solve
<?php
$data = $request->validate(['nama' => ['required']]);
Menu::create($data);
```
~ Menu::create( $data ); :: Hanya data yang sudah diperiksa
!~ $request->all() :: Tidak lagi menyimpan semuanya
* Hasil `validate` sudah ada di sebuah variabel.

?? lv-controller-show | tulis | Method show | 25
Tulis method `show` yang menerima `Menu $menu` dari alamat, lalu mengembalikan view `menu.show` dengan data menu.
```solve
<?php
public function show(Menu $menu): View
{
    return view('menu.show', ['menu' => $menu]);
}
```
~ public function show( Menu $menu ) :: Method show menerima model dari alamat
~ view( 'menu.show' , [ 'menu' => $menu ] ) :: Menampilkan view menu.show
* Laravel mengisi `$menu` dari angka di alamat.

## lv-tampilan | Halaman Blade | Menampilkan data dengan aman: kurung kurawal, perulangan, dan pesan galat. | 15 | lv-blade

### Tampilan Blade

```html
{{-- resources/views/menu/index.blade.php --}}
<h1>Menu</h1>

@if (session('pesan'))
  <p role="status">{{ session('pesan') }}</p>
@endif

@forelse ($menu as $m)
  <div>
    {{ $m->nama }}, Rp{{ number_format($m->harga, 0, ',', '.') }}
    <form method="post" action="{{ route('menu.destroy', $m) }}">
      @csrf
      @method('DELETE')
      <button>Hapus</button>
    </form>
  </div>
@empty
  <p>Belum ada menu.</p>
@endforelse

{{ $menu->links() }}

<form method="post" action="{{ route('menu.store') }}">
  @csrf
  <label for="nama">Nama</label>
  <input id="nama" name="nama" value="{{ old('nama') }}">
  @error('nama') <p>{{ $message }}</p> @enderror

  <label for="harga">Harga</label>
  <input id="harga" name="harga" inputmode="numeric" value="{{ old('harga') }}">
  @error('harga') <p>{{ $message }}</p> @enderror

  <button>Simpan</button>
</form>
```
: {{ … }} :: Menampilkan nilai dan otomatis mengamankannya dari XSS.
: {!! … !!} :: Menampilkan apa adanya. Jangan pakai untuk tulisan pengguna.
: @csrf :: Token yang membuktikan formulir berasal dari situsmu. Tanpa ini Laravel menjawab 419.
: @method('DELETE') :: Formulir HTML hanya mengenal GET dan POST, jadi Laravel dibantu dengan ini.
: @forelse … @empty :: Perulangan dengan tampilan kosong.
: old('nama') :: Isian sebelumnya, supaya tidak perlu diketik ulang.

?? lv-tampilan-escape | perbaiki | Nama menu harus diamankan | 25
Nama menu berasal dari pengguna, jadi baris kedua berbahaya. Perbaiki supaya keduanya ditampilkan dengan cara yang aman.
```start
<p>{{ $pelanggan }}</p>
<p>{!! $namaMenu !!}</p>
```
```solve
<p>{{ $pelanggan }}</p>
<p>{{ $namaMenu }}</p>
```
~ <p>{{ $namaMenu }}</p> :: Nama menu diamankan kurung kurawal
!~ {!! $namaMenu !!} :: Pencetakan mentah sudah diganti
* `{{ }}` meng-escape, `{!! !!}` menaruh apa adanya.

?? lv-tampilan-empty | isi | Cabang kosong forelse | 20
Lengkapi perulangan `@forelse` ini dengan cabang bila datanya kosong.
```start
@forelse ($menu as $m)
  <p>{{ $m->nama }}</p>
___
```
```solve
@forelse ($menu as $m)
  <p>{{ $m->nama }}</p>
@empty
  <p>Belum ada menu.</p>
@endforelse
```
~ @empty :: Cabang kosong ada
~ Belum ada menu. :: Pesan kosongnya tampil
~ @endforelse :: Perulangan ditutup
* `@empty` adalah cabang untuk koleksi kosong.

## lv-layout | Layout Blade | Satu kerangka untuk semua halaman dengan @extends dan @yield. | 10 | lv-blade

Hampir semua halaman berbagi kerangka yang sama: kepala dokumen, judul, dan tempat isi. Tulis kerangka itu sekali di `resources/views/layouts/app.blade.php`, halaman lain tinggal mengisinya.

```text
resources/views/layouts/app.blade.php   kerangka bersama
resources/views/menu/index.blade.php    halaman menu
```

```html
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <title>@yield('title', 'Kedai')</title>
</head>
<body>
  <header>Kedai</header>
  @yield('content')
</body>
</html>
```

Lalu halaman menu cukup menulis bagian yang berubah:

```html
@extends('layouts.app')

@section('title', 'Daftar Menu')

@section('content')
  <h1>Daftar Menu</h1>
  {{-- daftar menu di sini --}}
@endsection
```

: @extends('layouts.app') :: Halaman memakai kerangka `layouts/app.blade.php`.
: @section('content') :: Isi halaman, disisipkan ke `@yield('content')` pada kerangka.
: @yield('title', 'Kedai') :: Tempat judul. Tulisan sesudah koma adalah bawaan bila halaman tidak mengisi `title`.

> Kerangka menulis `<html>` sekali untuk semua halaman. Ubah navigasi di satu tempat, semua halaman ikut berubah.

?? lv-layout-extends | isi | Pakai layout utama | 20
Lengkapi baris pertama halaman ini supaya memakai kerangka `layouts/app`.
```start
@extends('___')

@section('content')
  <h1>Menu</h1>
@endsection
```
```solve
@extends('layouts.app')

@section('content')
  <h1>Menu</h1>
@endsection
```
~ @extends( 'layouts.app' ) :: Halaman memakai layout utama
* Berkasnya `resources/views/layouts/app.blade.php`.

?? lv-layout-title | tulis | Isi judul halaman | 20
Tulis section `title` berisi tulisan Daftar Menu.
```solve
@section('title')
  Daftar Menu
@endsection
```
~ @section( 'title' ) :: Section title dibuka
~ Daftar Menu :: Isi judulnya tertulis
~ @endsection :: Section ditutup
* Layout menaruhnya dengan `@yield('title')`.
