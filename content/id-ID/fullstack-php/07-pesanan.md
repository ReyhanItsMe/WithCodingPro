# Pesanan
## fp-pesan | Membuat pesanan | Stok, harga, dan nota tersimpan bersama atau tidak sama sekali. | 14 | my-locking,pdo-transactions,php-randomint
Membuat pesanan mengubah tiga tabel: `pesanan`, `pesanan_item`, dan stok di `menu`. Kalau listrik mati di tengahnya, tidak boleh ada stok yang berkurang tanpa pesanan.
```php
<?php
// migrasi/005_pesanan.php
return [
    "CREATE TABLE pesanan (
        id INT AUTO_INCREMENT PRIMARY KEY,
        kode CHAR(10) NOT NULL UNIQUE,
        kunci CHAR(32) NOT NULL UNIQUE,
        pengguna_id INT NULL,
        nama VARCHAR(60) NOT NULL,
        meja TINYINT UNSIGNED NOT NULL,
        status ENUM('baru', 'dibayar', 'dimasak', 'siap', 'selesai', 'batal') NOT NULL DEFAULT 'baru',
        total INT NOT NULL CHECK (total >= 0),
        dibuat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        dibayar DATETIME NULL,
        FOREIGN KEY (pengguna_id) REFERENCES pengguna(id)
    )",
    "CREATE TABLE pesanan_item (
        pesanan_id INT NOT NULL,
        menu_id INT NOT NULL,
        nama VARCHAR(100) NOT NULL,
        harga INT NOT NULL,
        jumlah INT NOT NULL CHECK (jumlah > 0),
        PRIMARY KEY (pesanan_id, menu_id),
        FOREIGN KEY (pesanan_id) REFERENCES pesanan(id) ON DELETE CASCADE,
        FOREIGN KEY (menu_id) REFERENCES menu(id)
    )",
];
```
Nama dan harga disalin ke `pesanan_item`. Nota lama tetap benar walau menunya berubah.
```php
<?php
// src/Pesanan/TokoPesanan.php
declare(strict_types=1);

namespace Warung\Pesanan;

use PDO;
use PDOException;
use Throwable;
use Warung\Http\Galat;

final readonly class TokoPesanan
{
    public function __construct(private PDO $db)
    {
    }

    /**
     * @param array<int, int> $isi id menu dan jumlahnya
     * @return string kode pesanan
     */
    public function buat(array $isi, string $nama, int $meja, string $kunci, ?int $penggunaId = null): string
    {
        if (!$isi) throw new Galat(422, "Keranjangmu masih kosong");
        $this->db->beginTransaction();
        try {
            $menu = $this->kunciMenu(array_keys($isi));
            $total = 0;
            foreach ($isi as $id => $jumlah) {
                $m = $menu[$id] ?? throw new Galat(409, "Ada menu yang sudah tidak dijual. Periksa keranjangmu.");
                if ($m["stok"] < $jumlah) throw new Galat(409, $m["stok"] ? "{$m['nama']} tinggal {$m['stok']}" : "{$m['nama']} baru saja habis");
                $total += $m["harga"] * $jumlah;
            }

            $kode = $this->kodeBaru();
            $this->db->prepare("INSERT INTO pesanan (kode, kunci, pengguna_id, nama, meja, total) VALUES (?, ?, ?, ?, ?, ?)")
                ->execute([$kode, $kunci, $penggunaId, $nama, $meja, $total]);
            $pesananId = (int) $this->db->lastInsertId();

            $tulis = $this->db->prepare("INSERT INTO pesanan_item (pesanan_id, menu_id, nama, harga, jumlah) VALUES (?, ?, ?, ?, ?)");
            $kurangi = $this->db->prepare("UPDATE menu SET stok = stok - ? WHERE id = ?");
            foreach ($isi as $id => $jumlah) {
                $tulis->execute([$pesananId, $id, $menu[$id]["nama"], $menu[$id]["harga"], $jumlah]);
                $kurangi->execute([$jumlah, $id]);
            }
            $this->db->commit();
            return $kode;
        } catch (Throwable $e) {
            $this->db->rollBack();
            $kembar = $e instanceof PDOException && ($e->errorInfo[1] ?? 0) === 1062;
            return ($kembar ? $this->menurutKunci($kunci) : null) ?? throw $e;
        }
    }

    public function menurutKunci(string $kunci): ?string
    {
        $q = $this->db->prepare("SELECT kode FROM pesanan WHERE kunci = ?");
        $q->execute([$kunci]);
        return $q->fetchColumn() ?: null;
    }

    /** @return ?array<string, mixed> pesanan beserta isinya */
    public function menurutKode(string $kode): ?array
    {
        $q = $this->db->prepare("SELECT * FROM pesanan WHERE kode = ?");
        $q->execute([$kode]);
        $p = $q->fetch();
        return $p ? [...$p, "isi" => $this->isi([$p["id"]])[$p["id"]] ?? []] : null;
    }

    /** @return list<array<string, mixed>> yang belum selesai, dari yang paling lama menunggu */
    public function antrean(): array
    {
        $semua = $this->db->query("SELECT * FROM pesanan WHERE status IN ('baru', 'dibayar', 'dimasak', 'siap') ORDER BY id LIMIT 100")->fetchAll();
        $isi = $this->isi(array_column($semua, "id"));
        return array_map(fn (array $p) => [...$p, "isi" => $isi[$p["id"]] ?? []], $semua);
    }

    /** @return array<int, list<array<string, mixed>>> */
    private function isi(array $id): array
    {
        if (!$id) return [];
        $q = $this->db->prepare("SELECT pesanan_id, nama, harga, jumlah FROM pesanan_item WHERE pesanan_id IN (" . implode(", ", array_fill(0, count($id), "?")) . ") ORDER BY menu_id");
        $q->execute($id);
        return $q->fetchAll(PDO::FETCH_GROUP | PDO::FETCH_ASSOC);
    }

    private function kunciMenu(array $id): array
    {
        $q = $this->db->prepare("SELECT id, nama, harga, stok FROM menu WHERE aktif = 1 AND id IN (" . implode(", ", array_fill(0, count($id), "?")) . ") ORDER BY id FOR UPDATE");
        $q->execute($id);
        return $q->fetchAll(PDO::FETCH_UNIQUE | PDO::FETCH_ASSOC);
    }

    /** Tanpa huruf dan angka yang mirip, supaya mudah dibacakan. */
    private function kodeBaru(): string
    {
        $huruf = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
        $kode = "";
        for ($i = 0; $i < 10; $i++) $kode .= $huruf[random_int(0, strlen($huruf) - 1)];
        return $kode;
    }
}
```
### Mengunci baris
`FOR UPDATE` menahan baris menu sampai transaksinya selesai. Kalau dua orang memesan mangkuk terakhir di saat yang sama, yang kedua menunggu, lalu membaca stok yang sudah nol. Tanpa kunci, keduanya membaca "sisa 1" dan sama-sama berhasil.

`ORDER BY id` membuat semua transaksi mengunci dengan urutan yang sama. Ini memperkecil kemungkinan dua transaksi saling menunggu, yang disebut *deadlock*.
```php
<?php
use Warung\Pesanan\TokoPesanan;

(new Warung\Migrasi($db, __DIR__ . "/migrasi"))->jalankan();
$toko = new TokoPesanan($db);
$kode = $toko->buat([1 => 2, 4 => 1], "Sabrina", 7, str_repeat("a", 32));
$p = $toko->menurutKode($kode);

echo strlen($kode), " huruf, meja {$p['meja']}, ", rupiah($p["total"]), ", {$p['status']}\n";
foreach ($p["isi"] as $x) echo "{$x['nama']} x{$x['jumlah']}\n";

try {
    $toko->buat([1 => 1, 8 => 9], "Budi", 2, str_repeat("b", 32));
} catch (Warung\Http\Galat $g) {
    echo $g->status, " ", $g->getMessage(), "\n";
}
echo implode(", ", $db->query("SELECT stok FROM menu WHERE id IN (1, 8)")->fetchAll(PDO::FETCH_COLUMN)), "\n";
```
```out
10 huruf, meja 7, Rp61.000, baru
Kopi susu x2
Nasi goreng x1
409 Matcha latte tinggal 5
18, 5
```
Pesanan Budi gagal seluruhnya. Stok kopi tidak ikut berkurang, walau kopinya cukup.
### Tampilan notanya
```php
<?php // tampilan/pesanan.php ?>
<h1>Pesanan <?= e($p["kode"]) ?></h1>
<div data-segar="/potongan/pesanan/<?= e($p["kode"]) ?>"><?= $this->potongan("pesanan-isi", ["p" => $p]) ?></div>
```
```php
<?php // tampilan/pesanan-isi.php ?>
<?php $kini = Warung\Pesanan\Status::from($p["status"]) ?>
<p class="pesan"><?= e($kini->kabar()) ?></p>
<table>
  <tbody>
    <?php foreach ($p["isi"] as $x): ?>
    <tr><td><?= e($x["nama"]) ?> × <?= e($x["jumlah"]) ?></td><td class="angka"><?= rupiah($x["harga"] * $x["jumlah"]) ?></td></tr>
    <?php endforeach ?>
  </tbody>
  <tfoot><tr><th scope="row">Total</th><td class="angka harga"><?= rupiah($p["total"]) ?></td></tr></tfoot>
</table>
<p>Meja <?= e($p["meja"]) ?>, atas nama <?= e($p["nama"]) ?>.</p>
```
Enum `Status` yang dipakai di sini dibuat dua materi lagi.
! Deadlock found when trying to get lock | Dua transaksi saling menunggu. | Baris dikunci dengan urutan berbeda. | Kunci dengan urutan yang sama, dan ulangi transaksinya sekali lagi kalau tetap terjadi.
?? fp-pesan-kunci | isi | Mangkuk terakhir | 30
Lengkapi supaya pesanan lain menunggu sampai transaksi ini selesai.
```start
<?php

$db->___();
$q = $db->prepare("SELECT stok FROM menu WHERE id = ? ___");
$q->execute([$id]);
```
```solve
<?php

$db->beginTransaction();
$q = $db->prepare("SELECT stok FROM menu WHERE id = ? FOR UPDATE");
$q->execute([$id]);
```
~ $db->beginTransaction( ); :: Transaksinya dimulai
~ WHERE id = ? FOR UPDATE :: Barisnya dikunci
* Kunci hanya berlaku di dalam transaksi.
?? fp-pesan-batal | perbaiki | Stok berkurang tanpa pesanan | 30
Kalau gagal di tengah, perubahan sebelumnya harus dibatalkan. Tambahkan `rollBack` sebelum kesalahannya dilempar lagi.
```start
<?php

$db->beginTransaction();
try {
    kurangiStok($db, $isi);
    simpanPesanan($db, $isi);
    $db->commit();
} catch (Throwable $e) {
    throw $e;
}
```
```solve
<?php

$db->beginTransaction();
try {
    kurangiStok($db, $isi);
    simpanPesanan($db, $isi);
    $db->commit();
} catch (Throwable $e) {
    $db->rollBack();
    throw $e;
}
```
~ $db->rollBack( ); throw $e; :: Semua perubahan dibatalkan lebih dulu
* `rollBack` harus dipanggil sebelum `throw`.
## fp-ganda | Pesanan yang tidak menjadi dua | Kunci unik untuk satu niat memesan. | 9 | mdn-idempoten,my-errors,mdn-303
Sinyal di warung sering putus. Pelanggan mengetuk **Pesan**, layar diam, lalu ia mengetuk lagi. Permintaan pertama sebenarnya sampai, hanya jawabannya yang hilang.

Mengalihkan setelah `POST` tidak menolong di sini. Yang menolong adalah **kunci** yang dibuat saat formulirnya ditampilkan. Dua kiriman dari formulir yang sama membawa kunci yang sama.
```text
Kiriman 1   kunci 9f3a…   →  disimpan, kode K7Q2…   (jawaban hilang)
Kiriman 2   kunci 9f3a…   →  kunci sudah ada, kembalikan kode K7Q2…
```
Kolom `kunci` di tabel bersifat `UNIQUE`. MySQL yang memutuskan siapa yang pertama, jadi tidak ada celah walau keduanya tiba bersamaan.
```php
<?php
use Warung\Pesanan\TokoPesanan;

$toko = new TokoPesanan($db);
$kunci = bin2hex(random_bytes(16));
$satu = $toko->buat([1 => 2], "Sabrina", 7, $kunci);
$dua = $toko->buat([1 => 2], "Sabrina", 7, $kunci);

var_dump($satu === $dua);
echo $db->query("SELECT COUNT(*) FROM pesanan")->fetchColumn(), " pesanan, stok ", $db->query("SELECT stok FROM menu WHERE id = 1")->fetchColumn(), "\n";
```
```out
bool(true)
1 pesanan, stok 18
```
### Rutenya
```php
<?php
// rute/pesan.php
declare(strict_types=1);

use Warung\Akun\Akun;
use Warung\Http\{Galat, Jawaban, Permintaan, Rute};
use Warung\Pesanan\{Keranjang, TokoPesanan};
use Warung\{Periksa, Sesi, Tampilan, Wadah};

return function (Rute $r, Wadah $w): void {
    $r->post("/pesan", function (Permintaan $p) use ($w) {
        $toko = $w->ambil(TokoPesanan::class);
        $k = $w->ambil(Keranjang::class);
        $sesi = $w->ambil(Sesi::class);
        $kunci = $p->teks("kunci");
        if (!preg_match("/^[0-9a-f]{32}$/D", $kunci)) throw new Galat(422, "Buka keranjang lagi, lalu pesan dari sana");
        if ($lama = $toko->menurutKunci($kunci)) return Jawaban::alihkan("/pesanan/$lama");

        $cek = (new Periksa($p))->teks("nama", "Nama", 60)->angka("meja", "Nomor meja", 1, 40);
        if (!$cek->sah()) {
            return Jawaban::html($w->ambil(Tampilan::class)->halaman("keranjang", [
                "judul" => "Keranjang", "baris" => $k->isi(), "total" => $k->total(), "kunci" => $kunci, "nilai" => $cek->nilai, "galat" => $cek->galat,
            ]), 422);
        }
        $kode = $toko->buat($k->jumlah(), $cek->nilai["nama"], $cek->nilai["meja"], $kunci, $w->ambil(Akun::class)->sekarang()?->id);
        $k->kosongkan();
        $sesi->hapus("kunci_pesan");
        return Jawaban::alihkan("/pesanan/$kode");
    });

    $r->get("/pesanan/{kode}", function (Permintaan $p, string $kode) use ($w) {
        $pesanan = $w->ambil(TokoPesanan::class)->menurutKode($kode) ?? throw new Galat(404, "Pesanan tidak ditemukan");
        return Jawaban::html($w->ambil(Tampilan::class)->halaman("pesanan", ["judul" => "Pesanan $kode", "p" => $pesanan]));
    });
};
```
Kuncinya diperiksa **sebelum** keranjang. Setelah pesanan pertama berhasil, keranjangnya sudah kosong, jadi kiriman kedua akan salah dianggap memesan keranjang kosong.
### Siapa boleh melihat nota?
Tamu tidak punya akun, jadi kodenya yang menjadi kunci. Sepuluh huruf acak dari 31 pilihan terlalu banyak untuk ditebak. Perlakukan alamat itu seperti rahasia kecil: jangan menampilkan email atau nomor telepon di halamannya.
### Bantuan di browser
Mematikan tombol setelah diketuk tetap berguna, supaya pelanggan tahu ketukannya diterima. Tetapi itu kenyamanan, bukan jaminan.
?? fp-ganda-kunci | tulis | Menyimpan sekali saja | 35 | javascript
Tulis `simpan(tabel, kunci, buat)`. `tabel` adalah `Map`. Kalau kuncinya sudah ada, kembalikan isinya. Kalau belum, panggil `buat()`, simpan hasilnya, lalu kembalikan.
```solve
function simpan(tabel, kunci, buat) {
  if (!tabel.has(kunci)) tabel.set(kunci, buat());
  return tabel.get(kunci);
}
```
= (() => { let n = 0; const t = new Map(); const buat = () => `pesanan-${++n}`; return [simpan(t, "a", buat), simpan(t, "a", buat), simpan(t, "b", buat), n]; })() ==> ["pesanan-1","pesanan-1","pesanan-2",2] :: Kunci yang sama tidak membuat pesanan baru
* `Map` punya `has`, `get`, dan `set`.
## fp-status | Perjalanan status | Enum yang hanya mengizinkan langkah yang masuk akal. | 9 | php-enum,php-match,my-update
Pesanan yang sudah selesai tidak boleh kembali menjadi baru. Tulis aturannya di satu tempat:
```php
<?php
// src/Pesanan/Status.php
declare(strict_types=1);

namespace Warung\Pesanan;

enum Status: string
{
    case Baru = "baru";
    case Dibayar = "dibayar";
    case Dimasak = "dimasak";
    case Siap = "siap";
    case Selesai = "selesai";
    case Batal = "batal";

    /** @return list<self> */
    public function berikutnya(): array
    {
        return match ($this) {
            self::Baru => [self::Dibayar, self::Batal],
            self::Dibayar => [self::Dimasak],
            self::Dimasak => [self::Siap],
            self::Siap => [self::Selesai],
            self::Selesai, self::Batal => [],
        };
    }

    public function kabar(): string
    {
        return match ($this) {
            self::Baru => "Menunggu pembayaran",
            self::Dibayar => "Sudah dibayar, menunggu dapur",
            self::Dimasak => "Sedang dimasak",
            self::Siap => "Siap diantar ke mejamu",
            self::Selesai => "Selesai. Selamat makan!",
            self::Batal => "Pesanan ini dibatalkan",
        };
    }

    /** Tulisan di tombol dapur. */
    public function perintah(): string
    {
        return match ($this) {
            self::Baru => "Buka lagi",
            self::Dibayar => "Sudah bayar",
            self::Dimasak => "Mulai masak",
            self::Siap => "Siap",
            self::Selesai => "Sudah diantar",
            self::Batal => "Batalkan",
        };
    }
}
```
```php
<?php
use Warung\Pesanan\Status;

foreach (Status::cases() as $s) {
    echo str_pad($s->value, 8), " → ", implode(", ", array_map(fn ($x) => $x->value, $s->berikutnya())) ?: "tamat", "\n";
}
var_dump(Status::tryFrom("hilang"));
```
```out
baru     → dibayar, batal
dibayar  → dimasak
dimasak  → siap
siap     → selesai
selesai  → tamat
batal    → tamat
NULL
```
Kalau kamu menambah status baru dan lupa mengisinya di `match`, PHP langsung melempar kesalahan. Itu lebih baik daripada diam-diam salah.
### Mengubahnya di database
```php
<?php
// src/Pesanan/UbahStatus.php
declare(strict_types=1);

namespace Warung\Pesanan;

use PDO;
use Throwable;
use Warung\Http\Galat;

final readonly class UbahStatus
{
    public function __construct(private PDO $db)
    {
    }

    public function jalankan(int $id, Status $ke): void
    {
        $this->db->beginTransaction();
        try {
            $q = $this->db->prepare("SELECT status FROM pesanan WHERE id = ? FOR UPDATE");
            $q->execute([$id]);
            $dari = Status::tryFrom((string) $q->fetchColumn()) ?? throw new Galat(404, "Pesanan tidak ada");
            if (!in_array($ke, $dari->berikutnya(), true)) throw new Galat(409, "Pesanan ini sudah berstatus {$dari->value}");

            $this->db->prepare("UPDATE pesanan SET status = ?, dibayar = IF(? = 'dibayar', NOW(), dibayar) WHERE id = ?")->execute([$ke->value, $ke->value, $id]);
            if ($ke === Status::Batal) {
                $this->db->prepare("UPDATE menu JOIN pesanan_item ON menu.id = menu_id SET stok = stok + jumlah WHERE pesanan_id = ?")->execute([$id]);
            }
            $this->db->commit();
        } catch (Throwable $e) {
            $this->db->rollBack();
            throw $e;
        }
    }
}
```
Dua orang di dapur bisa mengetuk tombol yang sama. Yang kedua mendapat **409**, bukan mengulang pekerjaannya. Pembatalan mengembalikan stok di transaksi yang sama.
```php
<?php
use Warung\Pesanan\{Status, TokoPesanan, UbahStatus};

(new TokoPesanan($db))->buat([1 => 2], "Sabrina", 7, str_repeat("a", 32));
$ubah = new UbahStatus($db);
$stok = fn () => $db->query("SELECT stok FROM menu WHERE id = 1")->fetchColumn();

echo $stok(), "\n";
$ubah->jalankan(1, Status::Batal);
echo $stok(), "\n";
try {
    $ubah->jalankan(1, Status::Dimasak);
} catch (Warung\Http\Galat $g) {
    echo $g->status, " ", $g->getMessage(), "\n";
}
```
```out
18
20
409 Pesanan ini sudah berstatus batal
```
! Unhandled match case | Ada status yang tidak disebut di `match`. | Status baru ditambahkan di enum saja. | Lengkapi setiap `match` di enum itu.
?? fp-status-match | isi | Langkah berikutnya | 30
Lengkapi: dari `Dimasak` hanya boleh ke `Siap`, dan `Selesai` tidak boleh ke mana-mana.
```start
<?php

$ke = match ($status) {
    Status::Dimasak => [Status::___],
    Status::Selesai => ___,
};
```
```solve
<?php

$ke = match ($status) {
    Status::Dimasak => [Status::Siap],
    Status::Selesai => [],
};
```
~ Status::Dimasak => [ Status::Siap ] :: Setelah dimasak, siap diantar
~ Status::Selesai => [ ] :: Tidak ada langkah lagi
* Daftar kosong ditulis `[]`.
## fp-dapur | Layar dapur yang segar sendiri | Antrean yang memperbarui diri tanpa membebani server. | 12 | mdn-etag,mdn-visibility,mdn-sse
Dapur tidak punya waktu menekan tombol muat ulang. Cara paling sederhana yang bisa diandalkan adalah **polling**: bertanya setiap beberapa detik. Supaya hemat, server menjawab "belum berubah" tanpa mengirim isinya.
```php
<?php
// src/Http/Etag.php
declare(strict_types=1);

namespace Warung\Http;

final class Etag
{
    /** Menjawab 304 kalau browser sudah memegang isi yang sama. */
    public static function pasang(Permintaan $p, Jawaban $j): Jawaban
    {
        $tanda = '"' . hash("xxh128", $j->isi) . '"';
        $kepala = ["ETag" => $tanda, "Cache-Control" => "private, no-cache"];
        if (($p->kepala["if-none-match"] ?? "") === $tanda) return new Jawaban("", 304, $kepala);
        return $j->dengan($kepala);
    }
}
```
**ETag** adalah sidik isi jawaban. Browser mengirimnya kembali lewat `If-None-Match`. Kalau sidiknya sama, jawabannya hanya header.
### Rute dan tampilannya
```php
<?php
// rute/dapur.php
declare(strict_types=1);

use Warung\Akun\{Jaga, Peran};
use Warung\Http\{Etag, Galat, Jawaban, Permintaan, Rute};
use Warung\Pesanan\{Status, TokoPesanan, UbahStatus};
use Warung\{Tampilan, Wadah};

return function (Rute $r, Wadah $w): void {
    $jaga = [$w->ambil(Jaga::class)->peran(Peran::Dapur, Peran::Admin)];
    $antrean = fn () => ["semua" => $w->ambil(TokoPesanan::class)->antrean()];

    $r->get("/dapur", fn () => Jawaban::html($w->ambil(Tampilan::class)->halaman("dapur", ["judul" => "Dapur", ...$antrean()])), $jaga);
    $r->get("/potongan/dapur", fn (Permintaan $p) => Etag::pasang($p, Jawaban::html($w->ambil(Tampilan::class)->potongan("dapur-isi", $antrean()))), $jaga);
    $r->get("/potongan/pesanan/{kode}", function (Permintaan $p, string $kode) use ($w) {
        $pesanan = $w->ambil(TokoPesanan::class)->menurutKode($kode) ?? throw new Galat(404, "Pesanan tidak ditemukan");
        return Etag::pasang($p, Jawaban::html($w->ambil(Tampilan::class)->potongan("pesanan-isi", ["p" => $pesanan])));
    });
    $r->post("/dapur/{id}", function (Permintaan $p, string $id) use ($w) {
        $ke = Status::tryFrom($p->teks("status")) ?? throw new Galat(422, "Status tidak dikenal");
        $w->ambil(UbahStatus::class)->jalankan((int) $id, $ke);
        return Jawaban::alihkan("/dapur");
    }, $jaga);
};
```
```php
<?php // tampilan/dapur.php ?>
<h1>Antrean dapur</h1>
<div data-segar="/potongan/dapur"><?= $this->potongan("dapur-isi", ["semua" => $semua]) ?></div>
```
```php
<?php // tampilan/dapur-isi.php ?>
<?php if (!$semua): ?>
<p class="kosong">Belum ada pesanan. Halaman ini memperbarui diri setiap 5 detik.</p>
<?php else: ?>
<ul class="rak">
  <?php foreach ($semua as $p): $kini = Warung\Pesanan\Status::from($p["status"]); ?>
  <li class="kartu">
    <h2>Meja <?= e($p["meja"]) ?>, <?= e($p["nama"]) ?></h2>
    <p><?= e($kini->kabar()) ?></p>
    <ul><?php foreach ($p["isi"] as $x): ?><li><?= e($x["jumlah"]) ?> × <?= e($x["nama"]) ?></li><?php endforeach ?></ul>
    <form method="post" action="/dapur/<?= e($p["id"]) ?>">
      <?= $csrf->kolom() ?>
      <?php foreach ($kini->berikutnya() as $ke): ?><button class="tombol" name="status" value="<?= e($ke->value) ?>"><?= e($ke->perintah()) ?></button><?php endforeach ?>
    </form>
  </li>
  <?php endforeach ?>
</ul>
<?php endif ?>
```
### Yang bertanya di browser
```js
// public/js/segar.js
const tempat = document.querySelector("[data-segar]");
let terakhir;

async function segarkan() {
  if (document.hidden) return;
  try {
    const res = await fetch(tempat.dataset.segar);
    if (!res.ok) return;
    const isi = await res.text();
    // Jangan mengganti isinya saat pengguna sedang memilih tombol dengan papan ketik.
    if (isi !== terakhir && !tempat.contains(document.activeElement)) tempat.innerHTML = terakhir = isi;
  } catch {
    // Sinyal putus. Dicoba lagi pada giliran berikutnya.
  }
}

if (tempat) {
  setInterval(segarkan, 5000);
  document.addEventListener("visibilitychange", segarkan);
}
```
1. `document.hidden` menghentikan pertanyaan saat tabnya tidak dilihat. Begitu dibuka lagi, isinya langsung disegarkan.
2. Header `If-None-Match` dikirim browser dengan sendirinya. Untuk JavaScript, hasilnya tetap 200 berisi salinan lama.
3. File yang sama dipakai halaman pelanggan. Yang berbeda hanya alamat di `data-segar`.
```php
<?php
use Warung\Http\Permintaan;
use Warung\Pesanan\{Status, TokoPesanan, UbahStatus};

$kode = (new TokoPesanan($db))->buat([1 => 1], "Sabrina", 7, str_repeat("a", 32));
$data = [];
$app = Warung\rakit([], fn () => $db, new Warung\Sesi($data));
$buka = fn (string $tanda = "") => $app->tangani(new Permintaan("GET", "/potongan/pesanan/$kode", kepala: ["if-none-match" => $tanda]));

$tanda = $buka()->kepala["ETag"];
echo $buka($tanda)->status, " ", strlen($buka($tanda)->isi), " byte\n";
(new UbahStatus($db))->jalankan(1, Status::Dibayar);
echo $buka($tanda)->status, "\n";
echo $app->tangani(new Permintaan("GET", "/dapur"))->kepala["Location"], "\n";
```
```out
304 0 byte
200
/masuk?ke=%2Fdapur
```
### Mengapa bukan WebSocket?
: Polling :: Setiap pertanyaan selesai dalam sekejap. Berjalan di hosting mana pun. Terlambat paling lama lima detik.
: Server-Sent Events :: Lebih cepat, tetapi satu pengunjung menahan satu proses PHP selama halamannya terbuka. Sepuluh proses habis oleh sepuluh orang.
: WebSocket :: Butuh server terpisah di samping PHP-FPM.

Untuk antrean dapur, lima detik sudah lebih dari cukup.
?? fp-dapur-etag | isi | Jawaban tanpa isi | 30
Lengkapi supaya server menjawab "belum berubah" kalau sidiknya sama.
```start
<?php

if (($p->kepala["___"] ?? "") === $tanda) {
    return new Jawaban("", ___, ["ETag" => $tanda]);
}
```
```solve
<?php

if (($p->kepala["if-none-match"] ?? "") === $tanda) {
    return new Jawaban("", 304, ["ETag" => $tanda]);
}
```
~ $p->kepala["if-none-match"] :: Sidik milik browser dibaca
~ new Jawaban( "" , 304 , :: Jawabannya tanpa isi
* Statusnya bernama Not Modified.
## fp-bayar | Pembayaran dan webhook | Kabar dari server lain yang harus dibuktikan keasliannya. | 13 | midtrans,php-hashhmac,php-hashequals
Jangan pernah menerima nomor kartu di situsmu. Serahkan ke layanan pembayaran, lalu tunggu kabarnya.
```text
1. Pelanggan  →  Warung    pesan
2. Warung     →  Layanan   buat tagihan Rp61.000 untuk K7Q2…
3. Pelanggan  →  Layanan   membayar di halaman mereka
4. Layanan    →  Warung    POST /webhook/bayar "K7Q2… lunas"
```
Langkah keempat disebut **webhook**. Alamatnya terbuka untuk umum, jadi siapa pun bisa mengirim "lunas" palsu. Buktikan dengan **tanda tangan**: hash dari isi pesan dan rahasia yang hanya diketahui kedua server.

> Setiap layanan punya rumus tanda tangan sendiri. Contoh ini memakai HMAC-SHA256 dari waktu dan isi. Midtrans, misalnya, memakai SHA-512 dari nomor pesanan, kode status, jumlah, dan kunci server. Ikuti dokumentasi layananmu.
```php
<?php
// migrasi/006_bayar.php
return [
    "CREATE TABLE kabar_bayar (
        id VARCHAR(100) PRIMARY KEY,
        pesanan_id INT NOT NULL,
        waktu DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (pesanan_id) REFERENCES pesanan(id)
    )",
];
```
```php
<?php
// src/Pesanan/KabarBayar.php
declare(strict_types=1);

namespace Warung\Pesanan;

use PDO;
use Warung\Http\{Galat, Permintaan};

final readonly class KabarBayar
{
    public function __construct(private PDO $db, private UbahStatus $ubah, private string $rahasia)
    {
    }

    public static function tanda(string $rahasia, string $waktu, string $isi): string
    {
        return hash_hmac("sha256", "$waktu.$isi", $rahasia);
    }

    public function terima(Permintaan $p): void
    {
        $waktu = $p->kepala["x-waktu"] ?? "";
        if (!hash_equals(self::tanda($this->rahasia, $waktu, $p->mentah), $p->kepala["x-tanda"] ?? "")) throw new Galat(401, "Tanda tangan salah");
        if (abs(time() - (int) $waktu) > 300) throw new Galat(401, "Kabar ini sudah terlalu lama");

        ["id" => $id, "kode" => $kode, "jumlah" => $jumlah, "status" => $status] = $p->isian + ["id" => "", "kode" => "", "jumlah" => 0, "status" => ""];
        if ($status !== "lunas") return;
        $q = $this->db->prepare("SELECT id, total, status FROM pesanan WHERE kode = ?");
        $q->execute([$kode]);
        $pesanan = $q->fetch() ?: throw new Galat(404, "Pesanan tidak ada");
        if ($pesanan["total"] !== $jumlah) throw new Galat(422, "Jumlahnya tidak cocok");

        $q = $this->db->prepare("INSERT IGNORE INTO kabar_bayar (id, pesanan_id) VALUES (?, ?)");
        $q->execute([$id, $pesanan["id"]]);
        if ($pesanan["status"] === Status::Baru->value) $this->ubah->jalankan($pesanan["id"], Status::Dibayar);
    }
}
```
```php
<?php
// rute/webhook.php
declare(strict_types=1);

use Warung\Http\{Jawaban, Permintaan, Rute};
use Warung\Pesanan\{KabarBayar, UbahStatus};
use Warung\Wadah;

return function (Rute $r, Wadah $w, array $atur): void {
    $w->pasang(KabarBayar::class, fn (Wadah $w) => new KabarBayar($w->ambil(PDO::class), $w->ambil(UbahStatus::class), $atur["rahasia_bayar"]));
    $r->post("/webhook/bayar", function (Permintaan $p) use ($w) {
        $w->ambil(KabarBayar::class)->terima($p);
        return Jawaban::json(["diterima" => true]);
    });
};
```
### Lima hal yang diperiksa
1. **Tanda tangan**, dihitung dari isi mentah. JSON yang sudah dibaca lalu ditulis ulang bisa berbeda satu spasi, dan hash-nya ikut berbeda.
2. **Waktu**, supaya kabar lama tidak bisa dikirim ulang oleh orang yang menyadapnya.
3. **Jumlah**, harus sama persis dengan totalmu.
4. **Status pesanan**. Layanan mengirim ulang kalau jawabanmu lambat, jadi kabar yang sama bisa datang dua kali. Yang kedua dijawab 200 tanpa mengubah apa pun.
5. **Jawaban 2xx** hanya kalau kabarnya benar-benar tersimpan. Selain itu, layanan akan mencoba lagi.
```php
<?php
use Warung\Http\Permintaan;
use Warung\Pesanan\{KabarBayar, TokoPesanan};

(new Warung\Migrasi($db, __DIR__ . "/migrasi"))->jalankan();
$kode = (new TokoPesanan($db))->buat([1 => 2], "Sabrina", 7, str_repeat("a", 32));
$data = [];
$app = Warung\rakit(["rahasia_bayar" => "rahasia"], fn () => $db, new Warung\Sesi($data));

$kabar = function (int $jumlah, string $rahasia, int $lalu = 0) use ($app, $kode) {
    $isi = json_encode(["id" => "k-1", "kode" => $kode, "jumlah" => $jumlah, "status" => "lunas"]);
    $waktu = (string) (time() - $lalu);
    $j = $app->tangani(new Permintaan("POST", "/webhook/bayar", isian: json_decode($isi, true), mentah: $isi, kepala: [
        "accept" => "application/json", "x-waktu" => $waktu, "x-tanda" => KabarBayar::tanda($rahasia, $waktu, $isi),
    ]));
    echo $j->status, " ", $j->isi, "\n";
};
$kabar(36000, "tebakan");
$kabar(36000, "rahasia", lalu: 3600);
$kabar(1, "rahasia");
$kabar(36000, "rahasia");
$kabar(36000, "rahasia");
echo $db->query("SELECT CONCAT(status, ', ', (SELECT COUNT(*) FROM kabar_bayar), ' kabar') FROM pesanan")->fetchColumn(), "\n";
```
```out
401 {"galat":"Tanda tangan salah"}
401 {"galat":"Kabar ini sudah terlalu lama"}
422 {"galat":"Jumlahnya tidak cocok"}
200 {"diterima":true}
200 {"diterima":true}
dibayar, 1 kabar
```
Kalau pesanannya sudah terlanjur dibatalkan, statusnya tidak berubah, tetapi uangnya sudah masuk. Catatannya ada di `kabar_bayar`, supaya kamu bisa mengembalikannya.
### Mencobanya di komputermu
Layanan pembayaran tidak bisa mencapai `localhost`. Pakai mode uji mereka lewat terowongan seperti Cloudflare Tunnel, atau kirim kabar buatan sendiri:
```php
<?php
// bin/bayar-coba.php
declare(strict_types=1);

require __DIR__ . "/../vendor/autoload.php";
$atur = require __DIR__ . "/../.env.php";
if ($atur["mode"] !== "belajar") exit("Hanya untuk belajar\n");

[, $kode, $jumlah] = $argv;
$isi = json_encode(["id" => uniqid("coba-"), "kode" => $kode, "jumlah" => (int) $jumlah, "status" => "lunas"]);
$waktu = (string) time();
$c = curl_init("{$atur['alamat']}/webhook/bayar");
curl_setopt_array($c, [CURLOPT_POSTFIELDS => $isi, CURLOPT_RETURNTRANSFER => true, CURLOPT_HTTPHEADER => [
    "Content-Type: application/json", "Accept: application/json", "X-Waktu: $waktu",
    "X-Tanda: " . Warung\Pesanan\KabarBayar::tanda($atur["rahasia_bayar"], $waktu, $isi),
]]);
echo curl_exec($c), "\n";
```
```bash
php bin/bayar-coba.php K7Q2MNPR4T 61000
```
### Halaman "terima kasih" bukan bukti
Layanan mengembalikan pelanggan ke situsmu setelah membayar. Alamat itu bisa dibuka siapa saja tanpa membayar. Hanya webhook yang boleh mengubah status.
! 401 padahal rahasianya benar | Hash dihitung dari isi yang berbeda. | Yang dipakai hasil `json_encode` ulang, bukan isi mentah. | Pakai `php://input` apa adanya.
?? fp-bayar-tanda | perbaiki | Webhook tanpa pemeriksaan | 35
Hitung `hash_hmac` SHA-256 dari `$mentah` dengan `$rahasia`, bandingkan dengan `$tanda` memakai `hash_equals`, dan hentikan dengan `exit` kalau berbeda.
```start
<?php

$data = json_decode($mentah, true);
tandaiLunas($data["kode"]);
```
```solve
<?php

if (!hash_equals(hash_hmac("sha256", $mentah, $rahasia), $tanda)) exit;
$data = json_decode($mentah, true);
tandaiLunas($data["kode"]);
```
~ hash_hmac( "sha256" , $mentah , $rahasia ) :: Tanda tangan dihitung dari isi mentah
~ if ( !hash_equals( hash_hmac( :: Dibandingkan dengan waktu yang tetap
~ ) exit; :: Kabar palsu dihentikan
* Urutan `hash_hmac`: cara, isi, rahasia.
## fp-laporan | Laporan penjualan | Angka harian, menu terlaris, dan grafik tanpa pustaka. | 11 | my-datetime,php-dateperiod,mdn-table
```php
<?php
// src/Pesanan/Laporan.php
declare(strict_types=1);

namespace Warung\Pesanan;

use DateInterval;
use DatePeriod;
use DateTimeImmutable;
use PDO;

final readonly class Laporan
{
    public function __construct(private PDO $db)
    {
    }

    /** @return array<string, int> tanggal dan pemasukannya, termasuk hari yang kosong */
    public function perHari(DateTimeImmutable $dari, int $hari): array
    {
        $sampai = $dari->modify("+$hari days");
        $q = $this->db->prepare("SELECT DATE(dibayar) AS hari, SUM(total) FROM pesanan WHERE dibayar >= ? AND dibayar < ? AND status <> 'batal' GROUP BY hari");
        $q->execute([$dari->format("Y-m-d"), $sampai->format("Y-m-d")]);
        $ada = $q->fetchAll(PDO::FETCH_KEY_PAIR);
        $hasil = [];
        foreach (new DatePeriod($dari, new DateInterval("P1D"), $sampai) as $h) $hasil[$h->format("Y-m-d")] = (int) ($ada[$h->format("Y-m-d")] ?? 0);
        return $hasil;
    }

    /** @return list<array{nama: string, terjual: string}> */
    public function terlaris(DateTimeImmutable $dari, int $hari): array
    {
        $q = $this->db->prepare(
            "SELECT MAX(i.nama) AS nama, SUM(i.jumlah) AS terjual
             FROM pesanan_item AS i JOIN pesanan AS p ON p.id = i.pesanan_id
             WHERE p.dibayar >= ? AND p.dibayar < ? AND p.status <> 'batal'
             GROUP BY i.menu_id ORDER BY terjual DESC, nama LIMIT 5"
        );
        $q->execute([$dari->format("Y-m-d"), $dari->modify("+$hari days")->format("Y-m-d")]);
        return $q->fetchAll();
    }
}
```
### Hari yang kosong
`GROUP BY` hanya menghasilkan hari yang ada penjualannya. Hari tutup hilang dari daftar, dan grafiknya menyesatkan. `DatePeriod` mengisi semua tanggal, lalu yang kosong bernilai nol.
### Rentang, bukan fungsi
`WHERE dibayar >= ? AND dibayar < ?` bisa memakai indeks. `WHERE DATE(dibayar) = ?` memaksa MySQL menghitung setiap baris.
```php
<?php
$db->exec("INSERT INTO pesanan (kode, kunci, nama, meja, status, total, dibayar) VALUES
    ('A', 'a', 'Sabrina', 1, 'selesai', 61000, '2026-12-01 09:00:00'),
    ('B', 'b', 'Budi', 2, 'selesai', 18000, '2026-12-01 23:59:00'),
    ('C', 'c', 'Sari', 3, 'selesai', 40000, '2026-12-03 12:00:00')");
$db->exec("INSERT INTO pesanan_item VALUES (1, 1, 'Kopi susu', 18000, 2), (1, 4, 'Nasi goreng', 25000, 1), (2, 1, 'Kopi susu', 18000, 1), (3, 5, 'Mi ayam', 20000, 2)");

$l = new Warung\Pesanan\Laporan($db);
$dari = new DateTimeImmutable("2026-12-01");
foreach ($l->perHari($dari, 3) as $hari => $total) echo "$hari ", rupiah($total), "\n";
foreach ($l->terlaris($dari, 3) as $x) echo "{$x['nama']}: {$x['terjual']}\n";
```
```out
2026-12-01 Rp79.000
2026-12-02 Rp0
2026-12-03 Rp40.000
Kopi susu: 3
Mi ayam: 2
Nasi goreng: 1
```
### Rute dan grafiknya
```php
<?php
// rute/laporan.php
declare(strict_types=1);

use Warung\Http\{Jawaban, Permintaan, Rute};
use Warung\Pesanan\Laporan;
use Warung\{Tampilan, Wadah};

return function (Rute $r, Wadah $w): void {
    $r->get("/admin/laporan", function (Permintaan $p) use ($w) {
        $hari = $p->cari("hari") === "30" ? 30 : 7;
        $dari = new DateTimeImmutable("today")->modify("-" . ($hari - 1) . " days");
        $l = $w->ambil(Laporan::class);
        return Jawaban::html($w->ambil(Tampilan::class)->halaman("laporan", [
            "judul" => "Laporan", "hari" => $hari, "perHari" => $l->perHari($dari, $hari), "terlaris" => $l->terlaris($dari, $hari),
        ]));
    });
};
```
```php
<?php // tampilan/laporan.php ?>
<?php $puncak = max(1, ...array_values($perHari)); ?>
<h1>Penjualan <?= e($hari) ?> hari terakhir</h1>
<p><a href="?hari=7">7 hari</a> <a href="?hari=30">30 hari</a></p>
<p class="harga"><?= rupiah(array_sum($perHari)) ?></p>
<table>
  <thead><tr><th scope="col">Tanggal</th><th scope="col">Pemasukan</th></tr></thead>
  <tbody>
    <?php foreach ($perHari as $tanggal => $total): ?>
    <tr>
      <th scope="row"><?= e(date("j/n", strtotime($tanggal))) ?></th>
      <td><meter min="0" max="<?= e($puncak) ?>" value="<?= e($total) ?>"></meter> <?= rupiah($total) ?></td>
    </tr>
    <?php endforeach ?>
  </tbody>
</table>
<h2>Terlaris</h2>
<ol><?php foreach ($terlaris as $x): ?><li><?= e($x["nama"]) ?>, <?= e($x["terjual"]) ?> porsi</li><?php endforeach ?></ol>
```
Grafik batangnya memakai elemen `<meter>` bawaan browser. Angkanya tetap terbaca di dalam tabel, juga oleh pembaca layar.
?? fp-laporan-kosong | tulis | Mengisi hari kosong | 35 | javascript
Tulis `lengkapi(tanggal, ada)`. Hasilnya array angka untuk setiap isi `tanggal`, dengan nol kalau tidak ada di objek `ada`.
```solve
function lengkapi(tanggal, ada) {
  return tanggal.map((t) => ada[t] ?? 0);
}
```
= lengkapi(["2026-12-01", "2026-12-02", "2026-12-03"], { "2026-12-01": 79000, "2026-12-03": 40000 }) ==> [79000,0,40000] :: Hari tanpa penjualan bernilai nol
* `??` memberi nilai pengganti.
?? fp-laporan-rentang | perbaiki | Laporan yang lambat | 30 | sql
Ubah syaratnya menjadi rentang dari `'2026-12-01'` sampai sebelum `'2026-12-02'`, supaya indeksnya terpakai.
```start
SELECT SUM(total) FROM pesanan
WHERE DATE(dibayar) = '2026-12-01';
```
```solve
SELECT SUM(total) FROM pesanan
WHERE dibayar >= '2026-12-01' AND dibayar < '2026-12-02';
```
~ WHERE dibayar >= '2026-12-01' AND dibayar < '2026-12-02' :: Kolomnya tidak dibungkus fungsi
* Batas akhirnya memakai `<`, bukan `<=`.
