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
