# Mulai dari sini
## lv-dasar | Laravel dari nol | Rute, controller, model, dan halaman Blade. | 35 | lv-install,lv-routing,lv-controllers,lv-migrations,lv-eloquent,lv-validation,lv-blade,lv-testing,lv-releases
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
### Model, migrasi, dan controller sekaligus
```bash
php artisan make:model Menu --migration --controller --resource
```
**Artisan** adalah alat perintah Laravel. Perintah ini membuat tiga file yang saling tersambung.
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
### Login
Jangan membuat login sendiri. Saat `laravel new`, pilih **starter kit** React, Vue, Svelte, atau Livewire. Pendaftaran, login, dan ganti kata sandi langsung tersedia. Breeze dan Jetstream dari tutorial lama tidak lagi diperbarui.
### Sebelum tayang
- `APP_DEBUG=false` dan `APP_ENV=production` di `.env`.
- Arahkan server web ke folder `public`, bukan ke folder proyek.
- Jalankan `php artisan migrate --force` dan `php artisan optimize` setiap kali memperbarui.
### Ringkasan
- Rute menunjuk ke controller, controller memakai model, dan view menampilkan hasilnya.
- Migrasi membuat perubahan tabel tercatat.
- Validasi dulu, lalu simpan hanya hasil validasinya.
- `@csrf` ada di setiap formulir POST.
! 419 Page Expired | Token formulir tidak ada atau kedaluwarsa. | Lupa `@csrf`. | Tambahkan di dalam `<form>`.
! No application encryption key has been specified | Kunci aplikasinya belum dibuat. | `.env` disalin dari contoh. | Jalankan `php artisan key:generate`.
! SQLSTATE … no such table: menus | Tabelnya belum ada. | Migrasi belum dijalankan. | Jalankan `php artisan migrate`.
! Add [nama] to fillable property to allow mass assignment | Kolom itu belum boleh diisi sekaligus. | Tidak terdaftar di `Fillable`. | Tambahkan nama kolomnya.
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
