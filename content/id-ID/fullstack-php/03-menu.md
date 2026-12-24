# Database dan halaman menu
## fp-migrasi | Migrasi dan data awal | Tabel yang sama di setiap komputer, dengan satu perintah. | 10 | my-create,pdo-exec,my-implicit
Kalau tabel dibuat dengan mengeklik di aplikasi database, temanmu dan servermu tidak akan pernah persis sama. **Migrasi** adalah file berurutan berisi perubahan tabel. Setiap file dijalankan tepat sekali.
```php
<?php
// src/Migrasi.php
declare(strict_types=1);

namespace Warung;

use PDO;

final readonly class Migrasi
{
    public function __construct(private PDO $db, private string $folder)
    {
    }

    /** @return list<string> nama file yang baru dijalankan */
    public function jalankan(): array
    {
        $this->db->exec("CREATE TABLE IF NOT EXISTS migrasi (nama VARCHAR(100) PRIMARY KEY, waktu TIMESTAMP DEFAULT CURRENT_TIMESTAMP)");
        $sudah = $this->db->query("SELECT nama FROM migrasi")->fetchAll(PDO::FETCH_COLUMN);
        $baru = [];
        foreach (glob("$this->folder/*.php") as $file) {
            $nama = basename($file);
            if (in_array($nama, $sudah, true)) continue;
            foreach (require $file as $sql) $this->db->exec($sql);
            $this->db->prepare("INSERT INTO migrasi (nama) VALUES (?)")->execute([$nama]);
            $baru[] = $nama;
        }
        return $baru;
    }
}
```
Setiap file mengembalikan daftar perintah SQL. Yang pertama:
```php
<?php
// migrasi/001_menu.php
return [
    "CREATE TABLE kategori (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nama VARCHAR(50) NOT NULL UNIQUE
    )",
    "CREATE TABLE menu (
        id INT AUTO_INCREMENT PRIMARY KEY,
        kategori_id INT NOT NULL,
        nama VARCHAR(100) NOT NULL,
        slug VARCHAR(110) NOT NULL UNIQUE,
        keterangan VARCHAR(300) NOT NULL DEFAULT '',
        harga INT NOT NULL CHECK (harga >= 0),
        stok INT NOT NULL DEFAULT 0 CHECK (stok >= 0),
        gambar VARCHAR(100) NULL,
        aktif BOOLEAN NOT NULL DEFAULT TRUE,
        FOREIGN KEY (kategori_id) REFERENCES kategori(id)
    )",
];
```
: slug UNIQUE :: Dua menu tidak bisa punya alamat yang sama.
: CHECK (stok >= 0) :: Benteng terakhir. Walau kode PHP salah hitung, MySQL menolak stok minus.
: gambar NULL :: Menu tanpa foto tetap sah.
### Data awal
```php
<?php
// bin/benih.php
return function (PDO $db): void {
    $db->exec("INSERT INTO kategori (nama) VALUES ('Minuman'), ('Makanan'), ('Camilan')");
    $menu = [
        [1, "Kopi susu", "Kopi robusta, susu, dan gula aren.", 18000, 20],
        [1, "Teh melati", "Hangat atau dingin.", 10000, 35],
        [1, "Es jeruk", "Jeruk peras asli.", 12000, 0],
        [2, "Nasi goreng", "Dengan telur dan acar.", 25000, 12],
        [2, "Mi ayam", "Mi buatan sendiri, ayam kecap.", 20000, 9],
        [3, "Roti bakar", "Cokelat atau keju.", 15000, 6],
        [3, "Pisang goreng", "Isi lima potong.", 12000, 15],
        [1, "Matcha latte", "Matcha dan susu segar.", 28000, 5],
    ];
    $q = $db->prepare("INSERT INTO menu (kategori_id, nama, slug, keterangan, harga, stok) VALUES (?, ?, ?, ?, ?, ?)");
    foreach ($menu as [$kategori, $nama, $keterangan, $harga, $stok]) $q->execute([$kategori, $nama, slug($nama), $keterangan, $harga, $stok]);
};
```
### Perintahnya
```php
<?php
// bin/migrasi.php
declare(strict_types=1);

require __DIR__ . "/../vendor/autoload.php";
$db = Warung\sambung((require __DIR__ . "/../.env.php")["db"]);

$baru = (new Warung\Migrasi($db, __DIR__ . "/../migrasi"))->jalankan();
echo $baru ? implode("\n", $baru) . "\n" : "Tidak ada yang baru\n";

if (in_array("--benih", $argv, true)) (require __DIR__ . "/benih.php")($db);
```
```bash
php bin/migrasi.php --benih
```
`--benih` cukup sekali, di komputermu saja.
```php
<?php
$m = new Warung\Migrasi($db, __DIR__ . "/migrasi");
echo implode(", ", $m->jalankan()), "\n";
echo count($m->jalankan()), " yang baru\n";
```
```out
001_menu.php
0 yang baru
```
### Tiga aturan
- File yang sudah dijalankan di tempat lain **tidak diubah lagi**. Buat file baru untuk perubahan berikutnya.
- Satu file untuk satu maksud. MySQL menyimpan setiap `CREATE` dan `ALTER` seketika, jadi tidak bisa dibatalkan dengan `ROLLBACK`.
- Tambah kolom dulu, baru pakai di kode. Menghapus kebalikannya: berhenti memakai dulu, baru hapus kolomnya.
! Table 'menu' already exists | Migrasinya berhenti di tengah pada percobaan sebelumnya. | Sebagian perintah sudah tersimpan. | Di komputermu, buang databasenya lalu ulangi. Di server, perbaiki dengan file migrasi baru.
?? fp-migrasi-kolom | tulis | Menambah kolom | 25
Tulis isi file migrasi yang mengembalikan satu perintah: `ALTER TABLE menu ADD pedas BOOLEAN NOT NULL DEFAULT FALSE`.
```solve
<?php

return [
    "ALTER TABLE menu ADD pedas BOOLEAN NOT NULL DEFAULT FALSE",
];
```
~ return [ :: File mengembalikan daftar
~ "ALTER TABLE menu ADD pedas BOOLEAN NOT NULL DEFAULT FALSE" :: Kolomnya ditambahkan dengan nilai bawaan
* Satu perintah tetap ditulis di dalam array.
## fp-toko-menu | Kelas untuk satu tabel | Semua SQL tentang menu berkumpul di satu tempat. | 11 | pdo-prepared,php-readonly,pdo-bindvalue
Halaman tidak menulis SQL. Halaman bertanya kepada kelas yang mengurus tabelnya.
```php
<?php
// src/Menu/Menu.php
declare(strict_types=1);

namespace Warung\Menu;

final readonly class Menu
{
    public function __construct(
        public int $id,
        public int $kategoriId,
        public string $nama,
        public string $slug,
        public string $keterangan,
        public int $harga,
        public int $stok,
        public ?string $gambar,
        public bool $aktif,
    ) {
    }

    public static function dari(array $b): self
    {
        return new self($b["id"], $b["kategori_id"], $b["nama"], $b["slug"], $b["keterangan"], $b["harga"], $b["stok"], $b["gambar"], (bool) $b["aktif"]);
    }

    public function habis(): bool
    {
        return $this->stok === 0;
    }
}
```
Dibanding array, objek ini memberi tahu saat kamu salah ketik. `$m->hrga` langsung menjadi peringatan, dan editormu bisa melengkapi namanya.
```php
<?php
// src/Menu/TokoMenu.php
declare(strict_types=1);

namespace Warung\Menu;

use PDO;

final readonly class TokoMenu
{
    public function __construct(private PDO $db)
    {
    }

    /** @return array<int, string> */
    public function kategori(): array
    {
        return $this->db->query("SELECT id, nama FROM kategori ORDER BY id")->fetchAll(PDO::FETCH_KEY_PAIR);
    }

    /** @return array{list<Menu>, bool} isi halaman ini, dan apakah masih ada halaman berikutnya */
    public function cari(string $teks = "", int $kategori = 0, int $halaman = 1, int $isi = 6): array
    {
        $syarat = ["aktif = 1"];
        $nilai = [];
        if ($teks !== "") {
            $syarat[] = "nama LIKE ?";
            $nilai[] = "%" . addcslashes($teks, "%_\\") . "%";
        }
        if ($kategori > 0) {
            $syarat[] = "kategori_id = ?";
            $nilai[] = $kategori;
        }
        $q = $this->db->prepare("SELECT * FROM menu WHERE " . implode(" AND ", $syarat) . " ORDER BY nama, id LIMIT ? OFFSET ?");
        foreach ([...$nilai, $isi + 1, ($halaman - 1) * $isi] as $i => $x) {
            $q->bindValue($i + 1, $x, is_int($x) ? PDO::PARAM_INT : PDO::PARAM_STR);
        }
        $q->execute();
        $baris = array_map(Menu::dari(...), $q->fetchAll());
        return [array_slice($baris, 0, $isi), count($baris) > $isi];
    }

    public function menurutSlug(string $slug): ?Menu
    {
        $q = $this->db->prepare("SELECT * FROM menu WHERE slug = ? AND aktif = 1");
        $q->execute([$slug]);
        $baris = $q->fetch();
        return $baris ? Menu::dari($baris) : null;
    }

    /**
     * @param list<int> $id
     * @return array<int, Menu> kuncinya id menu
     */
    public function banyak(array $id): array
    {
        if (!$id) return [];
        $q = $this->db->prepare("SELECT * FROM menu WHERE aktif = 1 AND id IN (" . implode(", ", array_fill(0, count($id), "?")) . ")");
        $q->execute($id);
        $menu = array_map(Menu::dari(...), $q->fetchAll());
        return array_combine(array_column($menu, "id"), $menu);
    }
}
```
```php
<?php
use Warung\Menu\TokoMenu;

$toko = new TokoMenu($db);
[$menu, $masih] = $toko->cari(isi: 3);
foreach ($menu as $m) echo "$m->nama ", rupiah($m->harga), $m->habis() ? " (habis)" : "", "\n";
var_dump($masih);

echo count($toko->cari("goreng")[0]), " ", $toko->menurutSlug("mi-ayam")?->nama, "\n";
var_dump($toko->menurutSlug("tidak-ada"));
```
```out
Es jeruk Rp12.000 (habis)
Kopi susu Rp18.000
Matcha latte Rp28.000
bool(true)
2 Mi ayam
NULL
```
### Mengambil satu lebih banyak
Untuk tahu apakah tombol **Berikutnya** perlu ditampilkan, ambil tujuh padahal hanya enam yang ditampilkan. Kalau dapat tujuh, masih ada halaman lagi. Kamu tidak perlu `COUNT(*)`.
### Syarat yang bertambah
`$syarat` berisi potongan SQL buatanmu sendiri, `$nilai` berisi isian pengguna. Keduanya tidak pernah bercampur, jadi aman dari SQL injection.
### Kapan tidak perlu kelas seperti ini?
Laporan yang hanya dipakai satu halaman boleh punya kelas sendiri dengan SQL-nya. Jangan memaksakan satu kelas untuk setiap tabel.
! Undefined property: Warung\Menu\Menu::$kategori_id | Nama properti berbeda dari nama kolom. | Kolom memakai garis bawah, properti memakai huruf besar. | Pakai `$m->kategoriId`.
?? fp-toko-menu-syarat | isi | Saringan harga | 30
Lengkapi supaya menu yang lebih mahal dari `$maks` tidak ikut tampil.
```start
<?php

if ($maks > 0) {
    $syarat[] = "harga <= ___";
    $nilai[] = ___;
}
```
```solve
<?php

if ($maks > 0) {
    $syarat[] = "harga <= ?";
    $nilai[] = $maks;
}
```
~ $syarat[] = "harga <= ?"; :: Perintahnya hanya berisi tanda tanya
~ $nilai[] = $maks; :: Nilainya dikirim terpisah
* Isian pengguna tidak pernah masuk ke teks SQL.
?? fp-toko-menu-null | perbaiki | Menu yang tidak ada | 25
Kalau slug-nya salah, `$menu` bernilai `null` dan halamannya gagal. Lempar `new Galat(404, "Menu tidak ada")` memakai `??`.
```start
<?php

$menu = $toko->menurutSlug($slug);
```
```solve
<?php

$menu = $toko->menurutSlug($slug) ?? throw new Galat(404, "Menu tidak ada");
```
~ $toko->menurutSlug( $slug ) ?? throw new Galat( 404 , "Menu tidak ada" ); :: Alamat yang salah dijawab 404
* `throw` boleh ditulis di sebelah kanan `??`.
## fp-katalog | Halaman daftar menu | Pencarian, saringan, dan tombol halaman tanpa JavaScript. | 11 | php-httpbuild,mdn-form,php-alt
Rutenya menghubungkan alamat, kelas, dan tampilan:
```php
<?php
// rute/menu.php
declare(strict_types=1);

use Warung\Http\{Galat, Jawaban, Permintaan, Rute};
use Warung\Menu\TokoMenu;
use Warung\{Tampilan, Wadah};

return function (Rute $r, Wadah $w): void {
    $r->get("/", function (Permintaan $p) use ($w) {
        $toko = $w->ambil(TokoMenu::class);
        $saring = ["cari" => mb_substr($p->cari("cari"), 0, 50), "kategori" => (int) $p->cari("kategori")];
        $halaman = min(500, max(1, (int) $p->cari("halaman")));
        [$menu, $masih] = $toko->cari($saring["cari"], $saring["kategori"], $halaman);
        return Jawaban::html($w->ambil(Tampilan::class)->halaman("katalog", [
            "judul" => "Menu · Warung", "menu" => $menu, "kategori" => $toko->kategori(),
            "saring" => $saring, "halaman" => $halaman, "masih" => $masih,
        ]));
    });

    $r->get("/menu/{slug}", function (Permintaan $p, string $slug) use ($w) {
        $menu = $w->ambil(TokoMenu::class)->menurutSlug($slug) ?? throw new Galat(404, "Menu tidak ada");
        return Jawaban::html($w->ambil(Tampilan::class)->halaman("satu", ["judul" => "$menu->nama · Warung", "menu" => $menu]));
    });
};
```
Isian dari alamat dirapikan sebelum dipakai: teksnya dipotong, kategorinya menjadi angka, dan halamannya dijaga di antara 1 dan 500. Alamat aneh seperti `?halaman=-5` tetap menghasilkan halaman yang benar.
### Tampilannya
```php
<?php // tampilan/katalog.php ?>
<h1>Mau makan apa?</h1>
<form class="saring" action="/" role="search">
  <label class="kolom">Cari <input type="search" name="cari" value="<?= e($saring["cari"]) ?>" maxlength="50"></label>
  <label class="kolom">Kategori
    <select name="kategori">
      <option value="0">Semua</option>
      <?php foreach ($kategori as $id => $nama): ?>
      <option value="<?= e($id) ?>"<?= $id === $saring["kategori"] ? " selected" : "" ?>><?= e($nama) ?></option>
      <?php endforeach ?>
    </select>
  </label>
  <button class="tombol">Cari</button>
</form>
<div id="hasil"><?= $this->potongan("daftar", ["menu" => $menu]) ?></div>
<nav class="halaman" aria-label="Halaman">
  <?php if ($halaman > 1): ?><a href="/?<?= e(http_build_query([...$saring, "halaman" => $halaman - 1])) ?>">Sebelumnya</a><?php endif ?>
  <?php if ($masih): ?><a href="/?<?= e(http_build_query([...$saring, "halaman" => $halaman + 1])) ?>">Berikutnya</a><?php endif ?>
</nav>
```
Daftarnya dipisah ke file sendiri karena nanti dipakai lagi oleh pencarian langsung:
```php
<?php // tampilan/daftar.php ?>
<?php if (!$menu): ?>
<p class="kosong">Tidak ada menu yang cocok. Coba kata lain.</p>
<?php else: ?>
<ul class="rak">
  <?php foreach ($menu as $m): ?>
  <li class="kartu">
    <?php if ($m->gambar): ?><img src="/unggahan/<?= e($m->gambar) ?>" alt="" width="400" height="300" loading="lazy"><?php endif ?>
    <h2><a href="/menu/<?= e($m->slug) ?>"><?= e($m->nama) ?></a></h2>
    <p><?= e($m->keterangan) ?></p>
    <p class="harga"><?= rupiah($m->harga) ?></p>
    <?= $this->potongan("tambah", ["m" => $m]) ?>
  </li>
  <?php endforeach ?>
</ul>
<?php endif ?>
```
```php
<?php // tampilan/tambah.php ?>
<?php if ($m->habis()): ?>
<p class="habis">Habis</p>
<?php endif ?>
```
```php
<?php // tampilan/satu.php ?>
<article class="satu">
  <?php if ($menu->gambar): ?><img src="/unggahan/<?= e($menu->gambar) ?>" alt="" width="800" height="600"><?php endif ?>
  <h1><?= e($menu->nama) ?></h1>
  <p><?= e($menu->keterangan) ?></p>
  <p class="harga"><?= rupiah($menu->harga) ?></p>
  <?= $this->potongan("tambah", ["m" => $menu]) ?>
</article>
```
### Formulir GET
Pencarian memakai `GET`, jadi isiannya masuk ke alamat. Hasilnya bisa dibagikan, disimpan, dan tombol kembali bekerja. Semua itu tanpa JavaScript sama sekali.
### Memeriksanya
```php
<?php
use Warung\Http\Permintaan;

$app = Warung\rakit([], fn () => $db);
$buka = fn (array $kueri) => $app->tangani(new Permintaan("GET", "/", $kueri))->isi;

preg_match_all("#<h2><a[^>]+>(.+?)</a>#", $buka(["cari" => "goreng"]), $ada);
echo implode(", ", $ada[1]), "\n";
echo str_contains($buka(["cari" => '"><script>']), "<script>") ? "bocor" : "aman", "\n";
echo $app->tangani(new Permintaan("GET", "/menu/tidak-ada"))->status, "\n";
```
```out
Nasi goreng, Pisang goreng
aman
404
```
### Alamat di dalam atribut
`http_build_query` mengubah spasi dan tanda khusus menjadi bentuk yang sah untuk alamat. Hasilnya tetap dibungkus `e()`, karena tanda `&` harus ditulis `&amp;` di dalam HTML.
?? fp-katalog-angka | perbaiki | Halaman minus | 25
`?halaman=-3` menghasilkan `OFFSET` minus dan MySQL menolaknya. Pakai `max` supaya paling kecil 1.
```start
<?php

$halaman = (int) $p->cari("halaman");
```
```solve
<?php

$halaman = max(1, (int) $p->cari("halaman"));
```
~ $halaman = max( 1 , (int) $p->cari( "halaman" ) ); :: Halaman terkecil adalah 1
* `max` memilih yang lebih besar dari dua angka.
?? fp-katalog-tautan | isi | Menjaga saringan | 25
Lengkapi tautan supaya kata pencariannya tetap terbawa ke halaman berikutnya.
```start
<a href="/?<?= e(___([...$saring, "halaman" => $halaman + ___])) ?>">Berikutnya</a>
```
```solve
<a href="/?<?= e(http_build_query([...$saring, "halaman" => $halaman + 1])) ?>">Berikutnya</a>
```
~ e( http_build_query( [ ...$saring , "halaman" => $halaman + 1 ] ) ) :: Saringan dan nomor halamannya terkirim
* Fungsinya mengubah array menjadi teks alamat.
## fp-rupa | Rupa yang nyaman di HP | Satu file CSS untuk seluruh aplikasi. | 10 | mdn-grid,mdn-target,mdn-custom
Pelanggan membuka Warung dari HP, sering sambil berjalan. Yang terpenting: tulisan terbaca, tombol mudah diketuk, dan halaman cepat tampil.
```css
/* public/gaya.css */
:root { --tinta: #1c1917; --kertas: #fffdf8; --garis: #ddd6c8; --redup: #6b6457; --utama: #9a3412; --baik: #166534; }
* { box-sizing: border-box; }
body { margin: 0; font: 16px/1.6 system-ui, sans-serif; color: var(--tinta); background: var(--kertas); }
img { display: block; max-width: 100%; height: auto; border-radius: 8px; }
a { color: var(--utama); }
.kepala { position: sticky; top: 0; z-index: 1; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 16px; padding: 8px 16px; background: var(--kertas); border-bottom: 1px solid var(--garis); }
.merek { margin-right: auto; font-size: 20px; font-weight: 700; text-decoration: none; }
.kepala a, .kepala button { min-height: 44px; display: inline-flex; align-items: center; }
.isi { max-width: 960px; margin: 0 auto; padding: 16px; }
h1 { font-size: 28px; line-height: 1.2; }
.kolom { display: grid; gap: 4px; margin-bottom: 12px; }
input, select, textarea, button { font: inherit; }
input:not([type="checkbox"]), select, textarea { width: 100%; min-height: 44px; padding: 8px 12px; border: 1px solid var(--garis); border-radius: 8px; background: white; }
.tombol { min-height: 44px; padding: 8px 20px; border: 0; border-radius: 8px; background: var(--utama); color: white; font-weight: 600; cursor: pointer; }
.tombol[aria-busy="true"] { opacity: 0.6; }
.saring { display: grid; gap: 0 12px; }
.rak { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr)); gap: 16px; padding: 0; list-style: none; }
.kartu { display: flex; flex-direction: column; padding: 16px; border: 1px solid var(--garis); border-radius: 12px; background: white; }
.kartu h2 { margin: 0; font-size: 19px; }
.kartu p { margin: 4px 0; }
.harga { font-weight: 700; }
.kartu form { margin-top: auto; }
.habis, .kosong { color: var(--redup); }
.pesan { padding: 12px 16px; border-radius: 8px; background: #dcfce7; color: var(--baik); }
.salah { color: #b91c1c; }
.halaman { display: flex; justify-content: space-between; }
table { width: 100%; border-collapse: collapse; }
th, td { padding: 10px 8px; border-bottom: 1px solid var(--garis); text-align: left; }
.angka { text-align: right; font-variant-numeric: tabular-nums; }
:focus-visible { outline: 3px solid var(--utama); outline-offset: 2px; }
@media (min-width: 640px) { .saring { grid-template-columns: 1fr 200px auto; align-items: end; } .saring .tombol { margin-bottom: 12px; } }
```
### Hasilnya
```live
<ul class="rak">
  <li class="kartu"><h2>Kopi susu</h2><p>Kopi robusta, susu, dan gula aren.</p><p class="harga">Rp18.000</p><form><button class="tombol">Tambah</button></form></li>
  <li class="kartu"><h2>Nasi goreng</h2><p>Dengan telur dan acar.</p><p class="harga">Rp25.000</p><form><button class="tombol">Tambah</button></form></li>
  <li class="kartu"><h2>Es jeruk</h2><p>Jeruk peras asli.</p><p class="harga">Rp12.000</p><p class="habis">Habis</p></li>
</ul>
---
document.addEventListener("submit", (e) => e.preventDefault());
---
body { margin: 0; padding: 12px; font: 16px/1.6 system-ui, sans-serif; color: #1c1917; background: #fffdf8; }
.rak { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr)); gap: 16px; padding: 0; margin: 0; list-style: none; }
.kartu { display: flex; flex-direction: column; padding: 16px; border: 1px solid #ddd6c8; border-radius: 12px; background: white; }
.kartu h2 { margin: 0; font-size: 19px; }
.kartu p { margin: 4px 0; }
.kartu form { margin-top: auto; }
.harga { font-weight: 700; }
.habis { color: #6b6457; }
.tombol { width: 100%; min-height: 44px; border: 0; border-radius: 8px; background: #9a3412; color: white; font: inherit; font-weight: 600; }
```
### Pilihan yang disengaja
: auto-fill dan minmax :: Jumlah kolom mengikuti lebar layar, tanpa media query. `min(100%, 240px)` mencegah kartu lebih lebar dari layar kecil.
: min-height 44px :: Cukup besar untuk jempol.
: margin-top: auto :: Tombol selalu di dasar kartu, walau keterangannya berbeda panjang.
: width dan height di img :: Browser menyisakan tempatnya, jadi tulisan tidak melompat saat foto selesai dimuat.
: font 16px di input :: Safari di iPhone memperbesar halaman kalau hurufnya lebih kecil.
### Uji di layar sempit
Buka alat pengembang, pilih tampilan HP, lalu atur lebarnya 360 piksel. Tidak boleh ada yang meluber ke samping. Coba juga berpindah dengan tombol `Tab`: garis fokusnya harus selalu terlihat.
?? fp-rupa-kolom | isi | Kolom yang menyesuaikan | 25 | css
Lengkapi supaya setiap kartu paling kecil 220px dan sisanya dibagi rata.
```start
.rak {
  display: grid;
  grid-template-columns: repeat(___, minmax(220px, ___));
}
```
```solve
.rak {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
}
```
~ repeat( auto-fill , minmax( 220px , 1fr ) ) :: Jumlah kolom mengikuti layar
* `1fr` berarti satu bagian dari sisa ruang.
