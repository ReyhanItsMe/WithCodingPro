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
