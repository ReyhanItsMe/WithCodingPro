# # Persiapan

## lv-dasar | Laravel dari nol | Membuat proyek, melihat folder, dan memahami alur satu permintaan. | 12 | lv-install

**Laravel** adalah kerangka kerja PHP. Rute, akses database, validasi, login, dan perlindungan keamanan sudah tersedia, jadi kamu bisa langsung mengerjakan bagian yang khas dari aplikasimu.
Materi ini memakai **Laravel 13**, versi yang berlaku sejak Maret 2026, dan membutuhkan PHP 8.3 ke atas.
> Kamu perlu dasar PHP, termasuk kelas dan array, serta sedikit SQL. Tanpa itu, banyak bagian Laravel sulit dipahami.

### Membuat proyek

Pasang PHP, Composer, Node.js, dan perintah `laravel` mengikuti halaman instalasi resmi. Lalu:
```bash
laravel new kedai
cd kedai
npm install && npm run build
composer run dev
```
Buka `http://localhost:8000`. `composer run dev` menjalankan server PHP, antrean, dan Vite sekaligus.
Untuk belajar, pakai SQLite supaya tidak perlu memasang database. Nanti bisa diganti ke MySQL lewat file `.env`.

### Folder yang paling sering dibuka

: routes/web.php :: Daftar alamat halaman.
: app/Http/Controllers :: Kode yang menjawab setiap alamat.
: app/Models :: Satu kelas untuk satu tabel.
: database/migrations :: Riwayat perubahan tabel.
: resources/views :: Halaman HTML dengan Blade.
: .env :: Pengaturan dan rahasia. Tidak masuk Git.

### Perjalanan satu permintaan

1. Browser membuka `/menu`.
2. **Rute** mencari siapa yang menjawab alamat itu.
3. **Controller** meminta data dan memutuskan jawabannya.
4. **Model** berbicara dengan database.
5. **View** mengubah data menjadi HTML.
Pembagian ini disebut **MVC**: Model, View, Controller.

?? lv-dasar-sapa | tulis | Rute halo pertama | 20
Buat rute GET `/halo` yang menjawab tulisan sapaan tanpa parameter.
```solve
<?php

Route::get('/halo', function () {
    return 'Halo, selamat datang!';
});
```
~ Route::get( '/halo' , function () :: Rute halo dibuat
~ return 'Halo, selamat datang!'; :: Jawabannya tulisan sapaan
* Rute tanpa `{ }` tidak butuh parameter fungsi.

?? lv-dasar-env | isi | Database untuk belajar | 15
Lengkapi berkas `.env` supaya Laravel memakai SQLite.
```start
APP_NAME=Kedai
DB_CONNECTION=___
APP_DEBUG=true
```
```solve
APP_NAME=Kedai
DB_CONNECTION=sqlite
APP_DEBUG=true
```
~ DB_CONNECTION=sqlite :: Databasenya SQLite
* Untuk belajar cukup satu baris ini, tanpa memasang server database.

## lv-konfigurasi | .env dan config | Mengatur nama aplikasi, mode debug, dan database lewat .env. | 10 | lv-env

Berkas `.env` berisi pengaturan yang berbeda di setiap mesin: nama aplikasi, mode debug, dan penghubung database. Nilai di sini dibaca Laravel saat aplikasi berjalan.

```text
APP_NAME=Kedai
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000
DB_CONNECTION=sqlite
```

: APP_NAME :: Nama aplikasi yang tampil di judul dan email.
: APP_ENV :: `local` untuk belajar, `production` untuk tayang.
: APP_DEBUG :: `true` hanya untuk pengembangan, karena pesan galatnya membocorkan isi server.
: APP_KEY :: Kunci enkripsi aplikasi. Dibuat sekali dengan `php artisan key:generate`.
: DB_CONNECTION :: Penggerak database. SQLite dulu untuk belajar, nanti bisa diganti `mysql`.

### Membaca pengaturan di kode

Berkas `config/app.php` membaca `.env` lewat `env('APP_NAME')`, lalu kode kita membaca hasilnya lewat `config()`:

```php
<?php
$nama = config('app.name');
$debug = config('app.debug');
```

> `.env` berisi rahasia, jadi tidak masuk Git. Untuk contoh, salin isinya ke `.env.example` tanpa nilai aslinya.
> Setelah menjalankan `php artisan config:cache` untuk tayang, mengubah `.env` tidak langsung berpengaruh. Jalankan `php artisan config:clear` dulu.

! No application encryption key has been specified | Kunci aplikasinya belum dibuat. | `.env` disalin dari contoh. | Jalankan `php artisan key:generate`.

?? lv-konfigurasi-baca | isi | Baca nama aplikasi | 20
Lengkapi supaya nama aplikasi dibaca dari config.
```start
<?php
$nama = config('___');
```
```solve
<?php
$nama = config('app.name');
```
~ config( 'app.name' ) :: Nama aplikasi dibaca dari config
* Berkasnya `config/app.php`, kuncinya `name`.

?? lv-konfigurasi-kunci | ganti | Jangan tulis kunci di kode | 25
Kunci aplikasi tidak boleh ditulis langsung. Ganti supaya dibaca dari `.env`.
```start
<?php
$kunci = 'kunci-rahasia-kedai';
```
```solve
<?php
$kunci = env('APP_KEY');
```
~ env( 'APP_KEY' ) :: Kunci dibaca dari .env
!~ kunci-rahasia-kedai :: Kunci lama tidak lagi tertulis di kode
* Pembaca `.env` adalah `env()`.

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

# # Database

## lv-migrasi | Migrasi | Tabel database sebagai kode yang bisa dijalankan berulang. | 12 | lv-migrations

### Migrasi: tabel sebagai kode

```php
<?php
// database/migrations/…_create_menus_table.php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('menus', function (Blueprint $table) {
            $table->id();
            $table->string('nama')->unique();
            $table->unsignedInteger('harga');
            $table->boolean('tersedia')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('menus');
    }
};
```
```bash
php artisan migrate
```
Setiap anggota tim menjalankan perintah yang sama dan mendapat tabel yang sama. Kalau migrasi sudah dipakai orang lain, jangan mengubah filenya. Buat migrasi baru.

! SQLSTATE … no such table: menus | Tabelnya belum ada. | Migrasi belum dijalankan. | Jalankan `php artisan migrate`.

?? lv-migrasi-kolom | isi | Kolom nama yang unik | 20
Lengkapi supaya kolom `nama` menolak nilai ganda.
```start
<?php
Schema::table('menus', function (Blueprint $table) {
    $table->string('nama')->___();
});
```
```solve
<?php
Schema::table('menus', function (Blueprint $table) {
    $table->string('nama')->unique();
});
```
~ $table->string( 'nama' )->unique(); :: Kolom nama menjadi unik
* Panggil `unique()` agar tidak ada nama menu kembar.

?? lv-migrasi-down | tulis | Turunkan tabel menus | 20
Tulis method `down` yang menghapus tabel `menus` bila ada.
```solve
<?php
public function down(): void
{
    Schema::dropIfExists('menus');
}
```
~ Schema::dropIfExists( 'menus' ); :: Tabel dihapus bila ada
* `down` adalah kebalikan `up` pada migrasi yang sama.

## lv-model | Model | Satu kelas untuk satu tabel, dan cara aman mengisi kolom sekaligus. | 12 | lv-eloquent

### Model, migrasi, dan controller sekaligus

```bash
php artisan make:model Menu --migration --controller --resource
```
**Artisan** adalah alat perintah Laravel. Perintah ini membuat tiga file yang saling tersambung.

### Model

```php
<?php
// app/Models/Menu.php
namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['nama', 'harga', 'tersedia'])]
class Menu extends Model
{
    protected function casts(): array
    {
        return ['tersedia' => 'boolean'];
    }
}
```
Kelas `Menu` otomatis memakai tabel `menus`, bentuk jamak dalam bahasa Inggris. Kalau nama tabelmu berbeda, tulis `protected $table = 'daftar_menu';`.
`Fillable` adalah daftar kolom yang boleh diisi sekaligus. Tanpa daftar ini, orang bisa menyelipkan kolom seperti `is_admin` ke dalam formulir.
> Di tutorial lama kamu akan melihat `protected $fillable = ['nama'];`. Fungsinya sama.

! Add [nama] to fillable property to allow mass assignment | Kolom itu belum boleh diisi sekaligus. | Tidak terdaftar di `Fillable`. | Tambahkan nama kolomnya.

?? lv-model-fillable | isi | Izinkan harga diisi | 20
Lengkapi daftar Fillable supaya kolom `harga` boleh diisi sekaligus.
```start
<?php
#[Fillable(['nama', '___'])]
class Menu extends Model
{
}
```
```solve
<?php
#[Fillable(['nama', 'harga'])]
class Menu extends Model
{
}
```
~ #[Fillable(['nama', 'harga'])] :: Harga terdaftar boleh diisi
* Setiap kolom yang diizinkan ditulis namanya di daftar ini.

?? lv-model-cast | tulis | Ubah tersedia jadi boolean | 25
Tulis method `casts` yang mengubah kolom `tersedia` menjadi boolean.
```solve
<?php
protected function casts(): array
{
    return ['tersedia' => 'boolean'];
}
```
~ protected function casts(): array :: Method casts ditulis
~ 'tersedia' => 'boolean' :: Tersedia menjadi boolean
* Pasangan kunci dan jenisnya ditulis dalam satu array.

## lv-eloquent | Query Eloquent | Mencari, membuat, mengubah, dan menghapus data tanpa menulis SQL. | 15 | lv-eloquent

### Eloquent: database tanpa menulis SQL

```php
<?php
use App\Models\Menu;

$kopi = Menu::create(['nama' => 'Kopi susu', 'harga' => 18000]);

$murah = Menu::where('harga', '<=', 15000)->orderBy('nama')->get();
$satu = Menu::findOrFail(1);

$satu->update(['harga' => 20000]);
$satu->delete();
```
: get() :: Semua hasil.
: findOrFail(1) :: Satu baris, atau otomatis menjawab 404.
: paginate(20) :: Hasil per halaman, lengkap dengan tautannya.
Semua nilai otomatis dikirim terpisah, jadi aman dari SQL injection. Pengecualiannya `DB::raw` dan `whereRaw`. Jangan memasukkan tulisan pengguna langsung ke sana.
Coba semuanya langsung di terminal dengan `php artisan tinker`.

?? lv-eloquent-cari | isi | Cari satu atau 404 | 20
Lengkapi supaya kode ini mengambil satu menu, atau menjawab 404 bila tidak ada.
```start
<?php
$satu = Menu::___(1);
```
```solve
<?php
$satu = Menu::findOrFail(1);
```
~ Menu::findOrFail(1); :: Mencari satu menu atau gagal 404
* `find` mengembalikan null, saudaranya melempar galat.

?? lv-eloquent-urut | tulis | Menu murah urut nama | 25
Ambil semua menu berharga paling kecil 15000, diurutkan menurut nama menaik.
```solve
<?php
$murah = Menu::where('harga', '<=', 15000)->orderBy('nama')->get();
```
~ Menu::where( 'harga' , '<=' , 15000 ) :: Menyaring berdasarkan harga
~ ->orderBy( 'nama' )->get(); :: Urut nama lalu ambil semua
* where, orderBy, dan get ditulis berantai dalam satu baris.

## lv-koleksi | Collection | Mengolah hasil query di memori: pluck, filter, dan jumlah. | 10 | lv-collections

Hasil `->get()` dari Eloquent adalah **Collection**: daftar model yang sudah ada di memori dan bisa diolah lebih lanjut tanpa query baru.

```php
<?php
$menu = Menu::all();

$nama = $menu->pluck('nama');
$mahal = $menu->where('harga', '>', 15000);
$pertama = $menu->first();

$total = Pesanan::all()->sum('harga');
```

: pluck('nama') :: Mengambil satu kolom dari semua item menjadi daftar tunggal.
: where('harga', ...) :: Menyaring collection yang sudah terambil di memori.
: sum('harga') :: Menjumlahkan satu kolom, misalnya total belanja semua pesanan.
: first() :: Item pertama, atau `null` bila koleksinya kosong.

> Bedanya dengan `where()` pada query (sebelum `get()`): versi query menyaring di database, versi collection menyaring yang sudah terambil. Untuk menyaring data besar, utamakan versi query.

?? lv-koleksi-pluck | isi | Ambil kolom nama saja | 20
Lengkapi supaya dari collection `$menu` hanya diambil kolom `nama` dari semua item.
```start
<?php
$nama = Menu::all()->___('nama');
```
```solve
<?php
$nama = Menu::all()->pluck('nama');
```
~ ->pluck( 'nama' ); :: Hanya kolom nama yang diambil
* `pluck` mengambil satu kolom dari semua item.

?? lv-koleksi-total | tulis | Total semua harga | 25
Hitung total kolom `harga` dari collection `$pesanan` dan simpan ke `$total`.
```solve
<?php
$total = $pesanan->sum('harga');
```
~ $pesanan->sum( 'harga' ); :: Total harga dijumlahkan
* `sum('harga')` menjumlahkan satu kolom.

## lv-hubungan | Relasi antar tabel | belongsTo dan hasMany: pesanan punya menu, menu punya banyak pesanan. | 12 | lv-eloquent

### Hubungan antar tabel

```php
<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Pesanan extends Model
{
    protected $table = 'pesanan';

    public function menu(): BelongsTo
    {
        return $this->belongsTo(Menu::class);
    }
}
```
```banding php
<?php
foreach (Pesanan::all() as $p) echo $p->menu->nama;
---
<?php
foreach (Pesanan::with('menu')->get() as $p) echo $p->menu->nama;
---
Versi pertama menjalankan satu permintaan database **untuk setiap pesanan**. 100 pesanan berarti 101 permintaan. `with` mengambil semuanya dalam dua permintaan.
```

### Sisi sebaliknya: punya banyak

Relasi di atas baru satu arah: `Pesanan` tahu menunya lewat `belongsTo`. Dari sisi model `Menu`, satu menu bisa punya banyak pesanan dengan `hasMany`:

```php
<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Menu extends Model
{
    public function pesanan(): HasMany
    {
        return $this->hasMany(Pesanan::class);
    }
}
```

Sesudah itu pesanan milik satu menu bisa dibaca langsung, dan relasinya bisa dimuat sekaligus dengan `with` seperti sebelumnya:

```php
<?php
$menu = Menu::findOrFail(1);
$daftar = $menu->pesanan;
```

: hasMany(Pesanan::class) :: Satu menu punya banyak pesanan. Laravel mencari kolom `menu_id` di tabel pesanan.
: $menu->pesanan :: Semua pesanan milik menu itu, sebagai Collection.

> Dua arah ini adalah pasangan: `belongsTo` membaca dari sisi anak (pesanan), `hasMany` dari sisi induk (menu). Keduanya menunjuk kunci asing yang sama.

?? lv-dasar-n1 | perbaiki | 101 permintaan database | 30 | php
Muat menu untuk semua pesanan sekaligus.
```start
<?php
$pesanan = Pesanan::all();
```
```solve
<?php
$pesanan = Pesanan::with('menu')->get();
```
~ Pesanan::with( 'menu' )->get(); :: Relasi menu dimuat sekaligus
* Pakai `with`, lalu `get`.

?? lv-hubungan-has | tulis | Menu punya banyak pesanan | 25
Di model `Menu`, tulis relasi `pesanan` yang menunjukkan satu menu punya banyak pesanan.
```solve
<?php
public function pesanan(): HasMany
{
    return $this->hasMany(Pesanan::class);
}
```
~ public function pesanan(): HasMany :: Relasi hasMany dideklarasikan
~ $this->hasMany( Pesanan::class ); :: Satu menu ke banyak pesanan
* Ini kebalikan `belongsTo` di model Pesanan.

## lv-banyak | Relasi banyak-ke-banyak | Produk dan tag saling terhubung lewat tabel pivot. | 12 | lv-eloquent

Sampai sekarang satu pesanan punya satu menu. Keadaan lain: satu **produk** bisa punya banyak **tag**, dan satu tag bisa menempel ke banyak produk. Hubungan dua arah seperti ini disebut **banyak-ke-banyak**, dan jembatannya adalah tabel pivot.

```php
<?php
// database/migrations/..._create_produk_tag_table.php
Schema::create('produk_tag', function (Blueprint $table) {
    $table->foreignId('produk_id')->constrained()->cascadeOnDelete();
    $table->foreignId('tag_id')->constrained()->cascadeOnDelete();
});
```

Kedua model menunjuk satu sama lain dengan `belongsToMany`:

```php
<?php
// di model Produk
public function tags(): BelongsToMany
{
    return $this->belongsToMany(Tag::class);
}

// di model Tag
public function produks(): BelongsToMany
{
    return $this->belongsToMany(Produk::class);
}
```

Lalu penghubungannya diatur dari salah satu sisi:

```php
<?php
$produk->tags()->attach($tag->id);
$produk->tags()->detach($tag->id);
$produk->tags()->sync([$tag1->id, $tag2->id]);
```

: Tabel pivot `produk_tag` :: Tabel jembatan berisi dua kunci asing: `produk_id` dan `tag_id`.
: belongsToMany(Tag::class) :: Produk terhubung ke banyak tag lewat pivot, dan sebaliknya.
: attach(...) :: Menempelkan satu hubungan baru.
: detach(...) :: Melepas satu hubungan.
: sync([...]) :: Menjadikan daftar tag persis seperti yang ditulis: sisanya dilepas, yang baru ditambahkan.

> Nama pivotnya adalah gabungan alfabetis kedua tabel tunggal: `produk_tag`, bukan `tag_produk`. Salah nama membuat Laravel tidak menemukan jembatannya.

?? lv-banyak-relasi | tulis | Produk punya banyak tag | 25
Tulis relasi `tags` di model Produk yang menunjukkan produk terhubung ke banyak tag.
```solve
<?php
public function tags(): BelongsToMany
{
    return $this->belongsToMany(Tag::class);
}
```
~ public function tags(): BelongsToMany :: Relasi belongsToMany dideklarasikan
~ $this->belongsToMany( Tag::class ); :: Produk terhubung ke banyak tag
* Jembatannya tabel pivot `produk_tag`.

?? lv-banyak-tempel | isi | Tempelkan tag ke produk | 20
Lengkapi supaya tag `$tag` ditempelkan ke `$produk`.
```start
<?php
$produk->tags()->___($tag->id);
```
```solve
<?php
$produk->tags()->attach($tag->id);
```
~ $produk->tags()->attach($tag->id); :: Tag ditempelkan ke produk
* `attach` menambah satu baris di tabel pivot.

## lv-cari | Mencari dan membagi halaman | Kotak pencarian dan paginate supaya daftar panjang tetap ringan. | 12 | lv-queries,lv-pagination

Daftar menu bisa panjang. Dua kebutuhan muncul: menyaring menurut kata kunci, dan membagi hasil per halaman. Keduanya bertemu di controller index.

```php
<?php
public function index(): View
{
    $q = request('q');

    $menu = Menu::when($q, function ($query) use ($q) {
        $query->where('nama', 'like', "%{$q}%");
    })
    ->orderBy('nama')
    ->paginate(10);

    return view('menu.index', ['menu' => $menu, 'q' => $q]);
}
```

Kotak pencariannya adalah formulir GET, supaya hasilnya bisa dibagikan lewat alamat dan tombol back browser tetap masuk akal:

```html
<form method="get" action="{{ route('menu.index') }}">
  <input name="q" value="{{ request('q') }}" placeholder="Cari menu">
  <button>Cari</button>
</form>
```

: request('q') :: Nilai parameter `q` dari alamat, misalnya `/menu?q=teh`.
: when($q, ...) :: Blok query hanya berjalan bila `$q` terisi. Tanpa kata kunci, semua menu ditampilkan.
: like "%{$q}%" :: Pencarian SQL LIKE. Tanda `%` artinya huruf apa pun di sisi itu.
: paginate(10) :: Mengambil 10 data per halaman dan menyiapkan tautan halamannya.

Di tampilan, tulis `{{ $menu->withQueryString()->links() }}` supaya kata kunci pencarian tidak hilang saat pindah halaman. Formulir GET tidak butuh `@csrf` karena tidak mengubah data.

?? lv-cari-kata | isi | Pola pencarian LIKE | 25
Lengkapi pola LIKE-nya supaya pencarian berjalan bila `q` terisi.
```start
<?php
$q = request('q');
$menu = Menu::when($q, function ($query) use ($q) {
    $query->where('nama', 'like', ___);
})->paginate(10);
```
```solve
<?php
$q = request('q');
$menu = Menu::when($q, function ($query) use ($q) {
    $query->where('nama', 'like', "%{$q}%");
})->paginate(10);
```
~ 'like', "%{$q}%" :: Pola LIKE membungkus kata kunci
* Tanda `%` di kedua sisi artinya ada huruf apa pun di luar kata kunci.

?? lv-cari-halaman | isi | Sepuluh per halaman | 15
Lengkapi supaya hasil diurut nama lalu dibagi 10 per halaman.
```start
<?php
$menu = Menu::orderBy('nama')->___(10);
```
```solve
<?php
$menu = Menu::orderBy('nama')->paginate(10);
```
~ ->paginate(10); :: Hasil dibagi 10 per halaman
* Tautan halamannya ditampilkan dengan `links()` di Blade.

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

# # Fitur dan rilis

## lv-seeder | Data contoh: seeder dan factory | Mengisi database dengan data buatan untuk belajar dan pengujian. | 12 | lv-seeding,lv-factories

Untuk belajar dan testing, database perlu data contoh tanpa mengetik satu per satu. **Factory** mendefinisikan resep data buatan, **seeder** menjalankannya.

```bash
php artisan make:factory MenuFactory
php artisan make:seeder MenuSeeder
```

Isi resepnya di factory. `fake()` adalah pembuat data acak bawaan Laravel:

```php
<?php
// database/factories/MenuFactory.php
namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class MenuFactory extends Factory
{
    public function definition(): array
    {
        return [
            'nama' => fake()->word(),
            'harga' => fake()->numberBetween(5000, 50000),
            'tersedia' => true,
        ];
    }
}
```

Lalu seeder memakai factory itu:

```php
<?php
// database/seeders/MenuSeeder.php
namespace Database\Seeders;

use App\Models\Menu;
use Illuminate\Database\Seeder;

class MenuSeeder extends Seeder
{
    public function run(): void
    {
        Menu::factory()->count(10)->create();
    }
}
```

```bash
php artisan db:seed --class=MenuSeeder
php artisan migrate:fresh --seed
```

: definition() :: Resep satu baris data. Factory memanggilnya untuk setiap baris yang dibuat.
: fake()->word() :: Kata acak. Ada juga `fake()->name()`, `fake()->email()`, dan `fake()->unique()->word()` agar tidak kembar.
: count(10)->create() :: Membuat 10 baris sekaligus dari resep yang sama.
: migrate:fresh --seed :: Menghapus semua tabel, menjalankan migrasi dari nol, lalu menjalankan seeder. Perintah kedua di atas hanya mengisi tanpa menghapus.

> `migrate:fresh` menghapus seluruh isi database. Pakai untuk belajar, jangan pernah di database yang ada data penggunanya.

?? lv-seeder-sepuluh | isi | Buat sepuluh menu | 20
Lengkapi seeder ini supaya membuat 10 menu dari factory.
```start
<?php
Menu::factory()->___(10)->create();
```
```solve
<?php
Menu::factory()->count(10)->create();
```
~ Menu::factory()->count(10)->create(); :: Sepuluh menu dibuat
* `count(10)` menentukan jumlah baris yang dibuat.

?? lv-seeder-fake | isi | Nama acak dari Faker | 20
Lengkapi definisi factory ini supaya kolom `nama` diisi kata acak.
```start
<?php
return [
    'nama' => ___,
    'harga' => 15000,
];
```
```solve
<?php
return [
    'nama' => fake()->word(),
    'harga' => 15000,
];
```
~ 'nama' => fake()->word(), :: Nama acak dari Faker
* `fake()->word()` memberi satu kata acak.

## lv-unggah | Unggah berkas | Menyimpan foto menu dengan Storage dan disk public. | 12 | lv-filesystem

Formulir berkas butuh satu tambahan di HTML, lalu berkas disimpan lewat facade **Storage**:

```html
<form method="post" action="{{ route('menu.store') }}" enctype="multipart/form-data">
  @csrf
  <input type="file" name="foto">
  <button>Simpan</button>
</form>
```

```php
<?php
public function store(Request $request): RedirectResponse
{
    $data = $request->validate([
        'nama' => ['required', 'string', 'max:100'],
        'foto' => ['required', 'image', 'max:2048'],
    ]);

    $data['foto'] = $request->file('foto')->store('foto', 'public');

    Menu::create($data);

    return redirect()->route('menu.index');
}
```

`store(...)` mengembalikan path seperti `foto/9f2abc.jpg`. Path itulah yang disimpan ke kolom `foto`, bukan berkasnya sendiri. Supaya berkas di disk `public` bisa dibuka browser, tautkan sekali saja:

```bash
php artisan storage:link
```

Lalu tampilkan dari path tersebut:

```html
<img src="{{ asset('storage/' . $menu->foto) }}" alt="Foto {{ $menu->nama }}">
```

: enctype="multipart/form-data" :: Wajib agar berkas ikut terkirim. Tanpa baris ini, `$request->file('foto')` bernilai null.
: store('foto', 'public') :: Menyimpan ke `storage/app/public/foto` dengan nama acak, dan mengembalikan path-nya.
: image :: Hanya berkas gambar yang lolos validasi.
: max:2048 :: Ukuran berkas terbesar 2048 kilobyte, sekitar 2 MB.

> Disk `public` hanya untuk berkas yang memang boleh dilihat siapa pun, seperti foto menu. Dokumen pribadi simpan di disk bawaan `local` dan jangan tautkan foldernya.

?? lv-unggah-simpan | isi | Simpan foto ke disk public | 25
Lengkapi supaya berkas `foto` dari request disimpan ke folder `foto` di disk `public`.
```start
<?php
$path = $request->file('foto')->___('foto', 'public');
```
```solve
<?php
$path = $request->file('foto')->store('foto', 'public');
```
~ ->store( 'foto', 'public' ); :: Berkas disimpan di disk public
* Hasil `store(...)` adalah path yang disimpan ke database.

?? lv-unggah-tampil | isi | Tampilkan foto menu | 20
Lengkapi alamat gambar supaya foto menu bisa dibuka dari folder penyimpanan.
```start
<img src="{{ asset('___' . $menu->foto) }}" alt="Foto menu">
```
```solve
<img src="{{ asset('storage/' . $menu->foto) }}" alt="Foto menu">
```
~ asset( 'storage/' . $menu->foto ) :: Alamat foto dibangun dari storage
* Folder `public/storage` adalah tautan ke `storage/app/public`.

## lv-login | Login tanpa membuat sendiri | Starter kit menangani daftar, masuk, dan keluar; kamu tinggal melindungi rute. | 10 | lv-auth,lv-install

### Login

Jangan membuat login sendiri. Saat `laravel new`, pilih **starter kit** React, Vue, Svelte, atau Livewire. Pendaftaran, login, dan ganti kata sandi langsung tersedia. Breeze dan Jetstream dari tutorial lama tidak lagi diperbarui.

### Melindungi rute sesudah starter kit terpasang

Starter kit membuat halaman daftar, masuk, dan keluar. Tugasmu tinggal menentukan halaman mana yang hanya boleh dibuka pengguna yang sudah masuk, dengan middleware `auth`:

```php
<?php
Route::middleware('auth')->group(function () {
    Route::get('/profil', function () {
        return 'Halaman khusus pengguna masuk';
    });
});
```

Di Blade atau controller, pengguna yang sedang masuk dibaca dengan `auth()->user()`:

```php
<?php
$nama = auth()->user()->name;
```

: middleware('auth') :: Pengunjung yang belum masuk dialihkan ke halaman login.
: auth()->user() :: Objek pengguna yang sedang masuk, atau `null` bila belum.

> Starter kit juga mengurus hal-hal yang rawan salah buat sendiri: hash kata sandi, verifikasi email, dan lupa kata sandi. Itulah alasannya login tidak pernah dibuat dari nol.

?? lv-login-auth | isi | Lindungi halaman profil | 20
Lengkapi supaya halaman `/profil` hanya bisa dibuka pengguna yang sudah masuk.
```start
<?php
Route::middleware('___')->group(function () {
    Route::get('/profil', function () {
        return 'Profilku';
    });
});
```
```solve
<?php
Route::middleware('auth')->group(function () {
    Route::get('/profil', function () {
        return 'Profilku';
    });
});
```
~ Route::middleware( 'auth' ) :: Rute dilindungi login
* Middleware `auth` mengalihkan tamu ke halaman masuk.

?? lv-login-user | isi | Nama pengguna masuk | 20
Lengkapi supaya nama pengguna yang sedang masuk terbaca.
```start
<?php
$nama = auth()->user()->___;
```
```solve
<?php
$nama = auth()->user()->name;
```
~ auth()->user()->name; :: Nama pengguna masuk dibaca
* `auth()->user()` adalah pengguna yang sedang login.

## lv-api | Route API dan JSON | Satu controller, dua bentuk jawaban: halaman web atau JSON. | 12 | lv-routing,lv-responses,lv-resources

Halaman web menjawab HTML. **API** menjawab JSON untuk aplikasi lain: aplikasi mobile, atau halaman JavaScript. Laravel menyediakannya lewat berkas `routes/api.php`, semua rutenya otomatis berawalan `/api`. Bila berkasnya belum ada, pasang sekali dengan `php artisan install:api`.

```php
<?php
// routes/api.php
use App\Http\Controllers\MenuController;
use Illuminate\Support\Facades\Route;

Route::apiResource('menu', MenuController::class);
```

Controller yang sama bisa menjawab JSON:

```php
<?php
public function index()
{
    return response()->json(Menu::orderBy('nama')->get());
}

public function store(Request $request)
{
    $data = $request->validate([
        'nama' => ['required', 'string', 'max:100'],
        'harga' => ['required', 'integer', 'min:0'],
    ]);

    $menu = Menu::create($data);

    return response()->json($menu, 201);
}
```

: Route::apiResource :: Sama seperti `resource`, tetapi tanpa rute halaman create dan edit.
: response()->json($data) :: Membalas JSON. Status bawaannya 200 (OK).
: 201 :: Created, dipakai untuk data baru yang berhasil dibuat.

### Membentuk jawaban dengan Resource

JSON dari model langsung membawa semua kolom. Bila hanya beberapa kolom yang boleh keluar, bentuklah lewat **API Resource**:

```bash
php artisan make:resource MenuResource
```

```php
<?php
namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MenuResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nama' => $this->nama,
            'harga' => $this->harga,
        ];
    }
}
```

Controller mengembalikan `new MenuResource($menu)` untuk satu data, atau `MenuResource::collection($menu)` untuk banyak data. Kolom yang tidak ditulis di `toArray` tidak ikut terkirim, cocok untuk menyembunyikan catatan internal.

?? lv-api-rute | tulis | Resource API menu | 25
Daftarkan resource API `menu` agar alamat `/api/menu` menjawab JSON.
```solve
<?php
Route::apiResource('menu', MenuController::class);
```
~ Route::apiResource( 'menu', MenuController::class ); :: Resource API terdaftar
* `apiResource` sama seperti resource tanpa halaman create dan edit.

?? lv-api-json | isi | Jawaban 201 Created | 20
Lengkapi supaya menu baru dibalas sebagai JSON berstatus 201.
```start
<?php
return response()->___(['message' => 'Menu tersimpan.'], 201);
```
```solve
<?php
return response()->json(['message' => 'Menu tersimpan.'], 201);
```
~ response()->json( [ 'message' => 'Menu tersimpan.' ], 201 ); :: JSON dibalas dengan status 201
* 201 artinya data baru berhasil dibuat.

## lv-uji | Menguji aplikasi | Feature test memastikan rute dan formulir benar-benar bekerja. | 12 | lv-testing

### Menguji

```php
<?php
// tests/Feature/MenuTest.php
use App\Models\Menu;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('menyimpan menu', function () {
    $this->post('/menu', ['nama' => 'Teh', 'harga' => 10000])->assertRedirect('/menu');
    expect(Menu::where('nama', 'Teh')->exists())->toBeTrue();
});

it('menolak harga minus', function () {
    $this->post('/menu', ['nama' => 'Teh', 'harga' => -1])->assertSessionHasErrors('harga');
});
```
Jalankan dengan `php artisan test`. Contoh ini memakai Pest.

?? lv-uji-buka | tulis | Uji halaman menu terbuka | 25
Tulis feature test yang membuka `/menu` dan memastikan jawabannya OK.
```solve
<?php
$this->get('/menu')->assertOk();
```
~ $this->get( '/menu' )->assertOk(); :: Halaman menu terbuka dengan OK
* `get` membuka alamat, `assertOk` memeriksa status 200.

?? lv-uji-galat | isi | Uji harga minus ditolak | 20
Lengkapi pemeriksaan supaya test ini memastikan galatnya ada di kolom `harga`.
```start
<?php
$this->post('/menu', ['nama' => 'Teh', 'harga' => -1])
    ->___('harga');
```
```solve
<?php
$this->post('/menu', ['nama' => 'Teh', 'harga' => -1])
    ->assertSessionHasErrors('harga');
```
~ ->assertSessionHasErrors( 'harga' ); :: Galat harga terdeteksi
* Nama kolomnya ditulis agar galatnya tertuju ke sana.

## lv-artisan | Perintah Artisan penting | make, migrate, route:list, tinker: alat harian pengembang Laravel. | 10 | lv-artisan

**Artisan** adalah alat perintah bawaan Laravel. Hampir semua pekerjaan harian punya perintahnya sendiri, jadi kamu tidak menulis berkas dari nol.

```bash
php artisan make:model Produk --migration --controller --resource
php artisan make:factory MenuFactory
php artisan make:seeder MenuSeeder
php artisan migrate
php artisan route:list
php artisan test
```

: make:model --migration --controller --resource :: Membuat model, migrasi, dan resource controller sekaligus untuk satu nama.
: migrate :: Menjalankan migrasi yang belum pernah dijalankan.
: route:list :: Mencetak semua rute beserta nama dan controllernya. Alat pertama saat `route not defined`.
: test :: Menjalankan seluruh pengujian.

Dua perintah lain yang paling sering membantu saat belajar:

```bash
php artisan tinker
php artisan migrate:fresh --seed
```

: tinker :: Membuka REPL untuk mencoba query langsung. Contoh: `Menu::where('harga', '<=', 15000)->count()`.
: migrate:fresh --seed :: Menghapus semua tabel lalu mengisinya lagi dari nol. Hanya untuk database belajar.

> Lupa flag sebuah perintah? `php artisan help make:model` menampilkan semua pilihan yang tersedia.

?? lv-artisan-buat | isi | Buat model lengkap | 20
Lengkapi perintah Artisan ini supaya model `Produk` dibuat sekaligus migrasi dan controller resourcenya.
```start
php artisan make:model Produk ___ ___
```
```solve
php artisan make:model Produk --migration --controller --resource
```
~ php artisan make:model Produk --migration --controller --resource :: Model, migrasi, dan controller dibuat sekaligus
* Tiga flag ini yang dipakai di materi model.

?? lv-artisan-segar | tulis | Database segar terisi | 20
Tulis perintah Artisan untuk membuat ulang database dari nol lalu mengisinya dengan seeder.
```solve
php artisan migrate:fresh --seed
```
~ php artisan migrate:fresh --seed :: Database segar lalu diisi seeder
* Perintah ini menghapus isi database belajar sebelum mengisi ulang.

## lv-tayang | Sebelum tayang | Mode production, kunci aplikasi, dan perintah setiap deploy. | 10 | lv-install,lv-env

### Sebelum tayang

- `APP_DEBUG=false` dan `APP_ENV=production` di `.env`.
- Arahkan server web ke folder `public`, bukan ke folder proyek.
- Jalankan `php artisan migrate --force` dan `php artisan optimize` setiap kali memperbarui.

### Cache untuk tayang

Perintah `optimize` menjalankan cache config, route, dan view sekaligus. Cache membuat server tidak membaca ulang berkas konfigurasi dan rute di setiap permintaan.

```bash
php artisan optimize
```

> Sesudah konfigurasi di-cache, mengubah `.env` tidak langsung berpengaruh. Jalankan `php artisan config:clear` bila nilai lama masih terpakai, atau jalankan `optimize` ulang saat deploy.

?? lv-tayang-debug | isi | Matikan mode debug | 15
Lengkapi `.env` produksi ini supaya pesan galat server tidak bocor ke pengunjung.
```start
APP_ENV=production
APP_DEBUG=___
```
```solve
APP_ENV=production
APP_DEBUG=false
```
~ APP_DEBUG=false :: Mode debug mati untuk tayang
* Di production debug harus `false`.

?? lv-tayang-optimize | tulis | Optimize untuk tayang | 20
Tulis perintah Artisan yang memasang cache config, route, dan view untuk tayang.
```solve
php artisan optimize
```
~ php artisan optimize :: Optimasi production dijalankan
* Jalankan perintah ini setiap kali selesai memperbarui aplikasi.

## lv-proyek | Proyek mini: kedai lengkap | Merangkai rute, controller, model, validasi, dan tampilan jadi satu aplikasi. | 15 | lv-routing,lv-controllers,lv-eloquent

Satu aplikasi kecil memakai semua materi di atas sekaligus. Anggap ini daftar periksa proyek kedai pertamamu:

1. Buat proyek dengan `laravel new kedai`, pilih SQLite untuk belajar, dan jalankan `composer run dev`.
2. Buat migrasi `menus` dan `pesanan`, lalu jalankan `php artisan migrate`.
3. Buat model `Menu` dan `Pesanan`, hubungkan dengan `belongsTo` dan `hasMany`.
4. Buat resource controller untuk keduanya dan daftarkan dengan `Route::resource`.
5. Buat layout bersama, halaman daftar dan formulir dengan `@csrf`, `@error`, dan `old()`.
6. Validasi semua store dan update. Simpan hanya variabel `$data` hasil validasi.
7. Isi 10 menu contoh lewat factory dan seeder, dan tambahkan foto menu lewat unggahan berkas.
8. Tambahkan pencarian dan `paginate(10)` di daftar.
9. Tulis feature test: menu tersimpan, dan harga minus ditolak.

> Setiap langkah di daftar ini adalah satu materi di bab-bab sebelumnya. Bila proyek terasa macet, kembali ke materi langkah itu saja, bukan mengulang dari awal.

### Ringkasan

- Rute menunjuk ke controller, controller memakai model, dan view menampilkan hasilnya.
- Migrasi membuat perubahan tabel tercatat.
- Validasi dulu, lalu simpan hanya hasil validasinya.
- `@csrf` ada di setiap formulir POST.

?? lv-proyek-rute | tulis | Resource pesanan | 25
Di proyek kedai, daftarkan resource `pesanan` ke `PesananController`.
```solve
<?php
Route::resource('pesanan', PesananController::class);
```
~ Route::resource( 'pesanan', PesananController::class ); :: Resource pesanan terdaftar
* Satu baris ini membuat tujuh rute standar pesanan.

?? lv-proyek-simpan | isi | Simpan data tervalidasi | 20
Lengkapi supaya hanya data hasil validasi yang disimpan sebagai pesanan baru.
```start
<?php
Pesanan::___($data);
return redirect()->route('pesanan.index');
```
```solve
<?php
Pesanan::create($data);
return redirect()->route('pesanan.index');
```
~ Pesanan::create($data); :: Hanya data validasi yang disimpan
* Pola yang sama dengan menyimpan menu di bab controller.
