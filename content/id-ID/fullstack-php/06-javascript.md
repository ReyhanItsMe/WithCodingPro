# JavaScript dan PHP bekerja sama
## fp-keranjang | Keranjang belanja | Tersimpan di sesi, dihitung dari harga di database. | 11 | php-sessions,php-readonly,mdn-303
Keranjang hanya menyimpan **id menu dan jumlahnya**. Nama dan harga selalu dibaca ulang dari database, jadi tidak pernah basi dan tidak bisa diakali.
```php
<?php
// src/Pesanan/Baris.php
declare(strict_types=1);

namespace Warung\Pesanan;

use Warung\Menu\Menu;

final readonly class Baris
{
    public function __construct(public Menu $menu, public int $jumlah)
    {
    }

    public function subtotal(): int
    {
        return $this->menu->harga * $this->jumlah;
    }
}
```
```php
<?php
// src/Pesanan/Keranjang.php
declare(strict_types=1);

namespace Warung\Pesanan;

use Warung\Menu\TokoMenu;
use Warung\Sesi;

final readonly class Keranjang
{
    public const int MAKS = 20;

    public function __construct(private Sesi $sesi, private TokoMenu $menu)
    {
    }

    /** @return array<int, int> id menu dan jumlahnya */
    public function jumlah(): array
    {
        return $this->sesi->ambil("keranjang", []);
    }

    public function tambah(int $id): void
    {
        $this->ubah($id, ($this->jumlah()[$id] ?? 0) + 1);
    }

    public function ubah(int $id, int $jumlah): void
    {
        $isi = $this->jumlah();
        if ($jumlah > 0) $isi[$id] = min(self::MAKS, $jumlah);
        else unset($isi[$id]);
        $this->sesi->isi("keranjang", $isi);
    }

    /** @return list<Baris> menu yang sudah disembunyikan tidak ikut */
    public function isi(): array
    {
        $jumlah = $this->jumlah();
        $baris = [];
        foreach ($this->menu->banyak(array_keys($jumlah)) as $id => $menu) $baris[] = new Baris($menu, $jumlah[$id]);
        return $baris;
    }

    public function total(): int
    {
        return array_sum(array_map(fn (Baris $b) => $b->subtotal(), $this->isi()));
    }

    public function kosongkan(): void
    {
        $this->sesi->hapus("keranjang");
    }
}
```
```php
<?php
use Warung\Pesanan\Keranjang;

$data = [];
$k = new Keranjang(new Warung\Sesi($data), new Warung\Menu\TokoMenu($db));
$k->tambah(1);
$k->tambah(1);
$k->ubah(4, 1);
$k->ubah(99, 3);

foreach ($k->isi() as $b) echo $b->menu->nama, " x$b->jumlah = ", rupiah($b->subtotal()), "\n";
echo rupiah($k->total()), "\n";
```
```out
Kopi susu x2 = Rp36.000
Nasi goreng x1 = Rp25.000
Rp61.000
```
Id 99 tidak ada di tabel, jadi diabaikan.
### Rutenya
```php
<?php
// rute/keranjang.php
declare(strict_types=1);

use Warung\Http\{Galat, Jawaban, Permintaan, Rute};
use Warung\Menu\TokoMenu;
use Warung\Pesanan\Keranjang;
use Warung\{Sesi, Tampilan, Wadah};

return function (Rute $r, Wadah $w): void {
    $r->get("/keranjang", function () use ($w) {
        $k = $w->ambil(Keranjang::class);
        $sesi = $w->ambil(Sesi::class);
        if (!$sesi->ambil("kunci_pesan")) $sesi->isi("kunci_pesan", bin2hex(random_bytes(16)));
        return Jawaban::html($w->ambil(Tampilan::class)->halaman("keranjang", [
            "judul" => "Keranjang", "baris" => $k->isi(), "total" => $k->total(), "kunci" => $sesi->ambil("kunci_pesan"), "nilai" => [], "galat" => [],
        ]));
    });

    $r->post("/keranjang", function (Permintaan $p) use ($w) {
        $id = (int) $p->teks("id");
        $menu = $w->ambil(TokoMenu::class)->banyak([$id])[$id] ?? throw new Galat(404, "Menu ini sudah tidak dijual");
        $k = $w->ambil(Keranjang::class);
        if ($p->teks("jumlah") === "") $k->tambah($id);
        else $k->ubah($id, (int) $p->teks("jumlah"));

        if ($p->mauJson()) {
            return Jawaban::json(["pesan" => "$menu->nama ada di keranjang", "jumlah" => array_sum($k->jumlah()), "total" => rupiah($k->total())]);
        }
        $w->ambil(Sesi::class)->isi("pesan", "Keranjang diperbarui");
        return Jawaban::alihkan($p->teks("jumlah") === "" ? "/" : "/keranjang");
    });
};
```
Satu alamat, dua jawaban. Browser biasa dialihkan, JavaScript mendapat JSON.
### Tampilannya
Isi tombol di setiap kartu:
```php
<?php // tampilan/tambah.php ?>
<?php if ($m->habis()): ?>
<p class="habis">Habis</p>
<?php else: ?>
<form method="post" action="/keranjang" data-kirim>
  <?= $csrf->kolom() ?>
  <input type="hidden" name="id" value="<?= e($m->id) ?>">
  <button class="tombol" aria-label="Tambah <?= e($m->nama) ?>">Tambah</button>
</form>
<?php endif ?>
```
```php
<?php // tampilan/keranjang.php ?>
<h1>Keranjang</h1>
<?php if (!$baris): ?>
<p class="kosong">Keranjangmu kosong. <a href="/">Lihat menu</a></p>
<?php else: ?>
<table>
  <thead><tr><th scope="col">Menu</th><th scope="col">Jumlah</th><th scope="col" class="angka">Harga</th></tr></thead>
  <tbody>
    <?php foreach ($baris as $b): ?>
    <tr>
      <td><?= e($b->menu->nama) ?></td>
      <td>
        <form method="post" action="/keranjang">
          <?= $csrf->kolom() ?>
          <input type="hidden" name="id" value="<?= e($b->menu->id) ?>">
          <button name="jumlah" value="<?= $b->jumlah - 1 ?>" aria-label="Kurangi <?= e($b->menu->nama) ?>">−</button>
          <?= e($b->jumlah) ?>
          <button name="jumlah" value="<?= $b->jumlah + 1 ?>" aria-label="Tambah <?= e($b->menu->nama) ?>">+</button>
        </form>
      </td>
      <td class="angka"><?= rupiah($b->subtotal()) ?></td>
    </tr>
    <?php endforeach ?>
  </tbody>
  <tfoot><tr><th scope="row" colspan="2">Total</th><td class="angka harga"><?= rupiah($total) ?></td></tr></tfoot>
</table>
<h2>Pesan</h2>
<form method="post" action="/pesan">
  <?= $csrf->kolom() ?>
  <input type="hidden" name="kunci" value="<?= e($kunci) ?>">
  <?= $this->potongan("kolom", ["nama" => "nama", "label" => "Nama pemesan", "lengkapi" => "name", "nilai" => $nilai, "galat" => $galat]) ?>
  <?= $this->potongan("kolom", ["nama" => "meja", "label" => "Nomor meja", "jenis" => "number", "nilai" => $nilai, "galat" => $galat]) ?>
  <button class="tombol">Pesan sekarang</button>
</form>
<?php endif ?>
```
Tombol tambah dan kurang adalah tombol kirim biasa dengan nilai berbeda. Semuanya berjalan tanpa JavaScript.
### Sesi atau database?
: Sesi :: Cukup untuk keranjang yang boleh hilang. Tidak perlu akun.
: Tabel :: Kalau keranjang harus ikut pindah dari HP ke laptop.
?? fp-keranjang-isi | tulis | Menghitung total | 30 | javascript
Tulis `total(keranjang, harga)`. `keranjang` berisi id dan jumlahnya, `harga` berisi id dan harganya. Id yang tidak ada di `harga` dihitung nol.
```solve
function total(keranjang, harga) {
  return Object.entries(keranjang).reduce((n, [id, jumlah]) => n + (harga[id] ?? 0) * jumlah, 0);
}
```
= total({ 1: 2, 4: 1 }, { 1: 18000, 4: 25000 }) ==> 61000 :: Harga dikali jumlahnya
= total({ 99: 3 }, { 1: 18000 }) ==> 0 :: Id yang tidak dikenal diabaikan
* `Object.entries` memberi pasangan id dan jumlah.
## fp-bertahap | Ditingkatkan, bukan digantikan | Formulir biasa yang menjadi lebih cepat dengan JavaScript. | 11 | mdn-pe,mdn-formdata,mdn-fetch
Tombol Tambah sudah bekerja, tetapi memuat ulang seluruh halaman. JavaScript bisa memperbaikinya tanpa mengubah PHP. Kalau JavaScript gagal dimuat, formulirnya tetap jalan seperti semula. Cara ini disebut **progressive enhancement**.
### Satu fungsi untuk bicara dengan server
```js
// public/js/api.js
const token = () => document.querySelector('meta[name="csrf"]').content;

/** Mengirim atau membaca data. Kegagalan selalu menjadi Error dengan pesan yang bisa ditampilkan. */
export async function api(alamat, { body, ...pilihan } = {}) {
  let res;
  try {
    res = await fetch(alamat, {
      method: body ? "POST" : "GET",
      ...pilihan,
      body,
      headers: { Accept: "application/json", ...(body && { "X-Csrf": token() }) },
    });
  } catch (e) {
    if (e.name === "AbortError") throw e;
    throw new Error("Tidak ada sambungan. Periksa internetmu.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.galat ?? `Server menjawab ${res.status}`);
  return data;
}

export function kabari(teks, gagal = false) {
  const info = document.querySelector("#info");
  info.className = gagal ? "pesan salah" : "pesan";
  info.textContent = teks;
}
```
### Mencegat formulir
```js
// public/js/kirim.js
import { api, kabari } from "./api.js";

document.addEventListener("submit", async (e) => {
  const form = e.target.closest("form[data-kirim]");
  if (!form) return;
  e.preventDefault();
  const tombol = e.submitter ?? form.querySelector("button");
  if (tombol.getAttribute("aria-busy") === "true") return;
  tombol.setAttribute("aria-busy", "true");
  try {
    const data = await api(form.action, { body: new FormData(form, e.submitter) });
    document.querySelector("#jumlah").textContent = data.jumlah;
    kabari(data.pesan);
  } catch (salah) {
    kabari(salah.message, true);
  } finally {
    tombol.removeAttribute("aria-busy");
  }
});
```
```js
// public/app.js
import "./js/kirim.js";
import "./js/cari.js";
import "./js/segar.js";
```
Dua file terakhir dibuat di materi berikutnya. Sementara ini, buat dulu file kosong untuk keduanya.
1. Pendengarnya dipasang di `document`, jadi kartu yang muncul belakangan ikut berfungsi.
2. `FormData` mengambil semua isian, termasuk yang tersembunyi. Nama kolomnya tidak perlu ditulis ulang.
3. `aria-busy` mencegah ketukan ganda dan memberi tahu pembaca layar.
4. `Accept: application/json` membuat PHP menjawab dengan JSON.
### Coba di sini
Server diganti tiruan. Ketuk tombolnya beberapa kali, termasuk yang stoknya habis.
```live
<p>Keranjang (<span id="jumlah">0</span>)</p>
<p id="info" role="status"></p>
<form data-kirim><input type="hidden" name="id" value="1"><button>Tambah Kopi susu</button></form>
<form data-kirim><input type="hidden" name="id" value="3"><button>Tambah Es jeruk</button></form>
---
// Tiruan server.
let isi = 0;
async function api(body) {
  await new Promise((r) => setTimeout(r, 400));
  if (body.get("id") === "3") throw new Error("Es jeruk sudah habis");
  isi++;
  return { jumlah: isi, pesan: "Kopi susu ada di keranjang" };
}

const info = document.querySelector("#info");
document.addEventListener("submit", async (e) => {
  const form = e.target.closest("form[data-kirim]");
  if (!form) return;
  e.preventDefault();
  const tombol = form.querySelector("button");
  if (tombol.getAttribute("aria-busy") === "true") return;
  tombol.setAttribute("aria-busy", "true");
  try {
    const data = await api(new FormData(form));
    document.querySelector("#jumlah").textContent = data.jumlah;
    info.textContent = data.pesan;
  } catch (salah) {
    info.textContent = salah.message;
  } finally {
    tombol.removeAttribute("aria-busy");
  }
});
---
body { font: 16px system-ui; padding: 12px; }
button { min-height: 44px; width: 100%; margin-bottom: 8px; border: 0; border-radius: 8px; background: #9a3412; color: white; font: inherit; }
button[aria-busy="true"] { opacity: 0.5; }
```
! Failed to resolve module specifier | Browser tidak mengenali alamat modulnya. | Ditulis tanpa `./` di depan. | Tulis `"./js/kirim.js"` lengkap dengan akhirannya.
! Unexpected token '<' | Jawabannya HTML, bukan JSON. | Header `Accept` tidak terkirim, atau PHP mencetak peringatan. | Lihat isi jawabannya di tab Network.
?? fp-bertahap-cegah | perbaiki | Halaman yang tetap memuat ulang | 30 | javascript
Tambahkan perintah yang mencegah browser mengirim formulirnya sendiri, sebelum `kirim` dipanggil.
```start
async function tangani(e, kirim) {
  const data = await kirim();
  return data.pesan;
}
```
```solve
async function tangani(e, kirim) {
  e.preventDefault();
  const data = await kirim();
  return data.pesan;
}
```
= (async () => { const catatan = []; const p = await tangani({ preventDefault: () => catatan.push("cegah") }, async () => { catatan.push("kirim"); return { pesan: "ok" }; }); return [...catatan, p]; })() ==> ["cegah","kirim","ok"] :: Dicegah dulu, baru dikirim
* Harus dipanggil sebelum `await` pertama.
?? fp-bertahap-pesan | tulis | Pesan dari jawaban | 30 | javascript
Tulis `pesanGalat(status, data)`. Kembalikan `data.galat` kalau ada. Kalau tidak, kembalikan `Server menjawab ` diikuti statusnya.
```solve
function pesanGalat(status, data) {
  return data.galat ?? `Server menjawab ${status}`;
}
```
= [pesanGalat(409, { galat: "Stok habis" }), pesanGalat(502, {})] ==> ["Stok habis","Server menjawab 502"] :: Pesan server didahulukan
* Pakai `??`.
## fp-api | API JSON | Data menu untuk aplikasi lain. | 9 | php-jsonserialize,mdn-status,mdn-cors
Aplikasi HP atau situs lain tidak butuh HTML. Beri mereka data.
```php
<?php
// rute/api.php
declare(strict_types=1);

use Warung\Http\{Galat, Jawaban, Permintaan, Rute};
use Warung\Menu\{Menu, TokoMenu};
use Warung\Wadah;

return function (Rute $r, Wadah $w): void {
    $bentuk = fn (Menu $m) => [
        "slug" => $m->slug, "nama" => $m->nama, "keterangan" => $m->keterangan, "harga" => $m->harga,
        "tersedia" => !$m->habis(), "gambar" => $m->gambar ? "/unggahan/$m->gambar" : null,
    ];
    $r->get("/api/menu", function (Permintaan $p) use ($w, $bentuk) {
        $halaman = min(500, max(1, (int) $p->cari("halaman")));
        [$menu, $masih] = $w->ambil(TokoMenu::class)->cari(mb_substr($p->cari("cari"), 0, 50), halaman: $halaman, isi: 20);
        return Jawaban::json(["isi" => array_map($bentuk, $menu), "berikutnya" => $masih ? $halaman + 1 : null]);
    });
    $r->get("/api/menu/{slug}", function (Permintaan $p, string $slug) use ($w, $bentuk) {
        return Jawaban::json($bentuk($w->ambil(TokoMenu::class)->menurutSlug($slug) ?? throw new Galat(404, "Menu tidak ada")));
    });
};
```
```php
<?php
use Warung\Http\Permintaan;

$data = [];
$app = Warung\rakit([], fn () => $db, new Warung\Sesi($data));
echo $app->tangani(new Permintaan("GET", "/api/menu/kopi-susu"))->isi, "\n";
echo $app->tangani(new Permintaan("GET", "/api/menu/hilang"))->isi, "\n";
echo $app->tangani(new Permintaan("POST", "/api/menu"))->status, "\n";
```
```out
{"slug":"kopi-susu","nama":"Kopi susu","keterangan":"Kopi robusta, susu, dan gula aren.","harga":18000,"tersedia":true,"gambar":null}
{"galat":"Menu tidak ada"}
403
```
Permintaan terakhir berhenti di penjaga CSRF, sebelum sampai ke router.
### Pilih kolomnya satu per satu
Mengirim objek apa adanya memang singkat, tetapi kolom baru di tabel ikut terkirim diam-diam. `$bentuk` mengirim hanya yang disebut. Jumlah stok pun diganti menjadi `tersedia`, karena angkanya bukan urusan pengunjung.
### Bentuk yang tetap
- Yang berhasil selalu berisi data. Yang gagal selalu `{ "galat": "…" }` dengan status 4xx atau 5xx.
- Harga berupa angka, bukan `"Rp18.000"`. Bentuk tampilannya urusan penerima.
- Daftar dibungkus `isi`, supaya keterangan lain bisa ditambahkan nanti.
### Dari situs lain
Browser melarang situs lain membaca jawabanmu, kecuali kamu mengizinkannya dengan CORS. Untuk data yang memang umum:
```php
return Jawaban::json($data)->dengan(["Access-Control-Allow-Origin" => "*"]);
```
Jangan memakai `*` untuk data yang butuh masuk. Aplikasi HP tidak terkena aturan ini, karena CORS hanya berlaku di browser.
?? fp-api-bentuk | perbaiki | Kolom yang ikut bocor | 30
Kirim hanya `nama` dan `peran`. Hash kata sandi tidak boleh ikut.
```start
<?php

return Jawaban::json($baris);
```
```solve
<?php

return Jawaban::json(["nama" => $baris["nama"], "peran" => $baris["peran"]]);
```
~ Jawaban::json( [ "nama" => $baris["nama"] , "peran" => $baris["peran"] ] ) :: Hanya kolom yang disebut
* Tulis setiap kolom yang boleh dilihat.
## fp-cari | Pencarian langsung | Hasil muncul sambil mengetik, tanpa membanjiri server. | 11 | mdn-abort,mdn-history,mdn-insert
Server sudah punya potongan tampilan `daftar`. Kirim potongan itu saja, lalu tempel di halaman. HTML-nya dibuat di satu tempat, tidak ditulis dua kali.
```php
<?php
// rute/potongan.php
declare(strict_types=1);

use Warung\Http\{Jawaban, Permintaan, Rute};
use Warung\Menu\TokoMenu;
use Warung\{Tampilan, Wadah};

return function (Rute $r, Wadah $w): void {
    $r->get("/potongan/menu", function (Permintaan $p) use ($w) {
        [$menu] = $w->ambil(TokoMenu::class)->cari(mb_substr($p->cari("cari"), 0, 50), (int) $p->cari("kategori"));
        return Jawaban::html($w->ambil(Tampilan::class)->potongan("daftar", ["menu" => $menu]));
    });
};
```
```js
// public/js/cari.js
const form = document.querySelector("form.saring");
let jeda;
let batal = new AbortController();

async function cari() {
  batal.abort();
  batal = new AbortController();
  const saring = new URLSearchParams(new FormData(form));
  try {
    const res = await fetch(`/potongan/menu?${saring}`, { signal: batal.signal });
    if (!res.ok) return;
    document.querySelector("#hasil").innerHTML = await res.text();
    document.querySelector(".halaman").hidden = true;
    history.replaceState(null, "", `/?${saring}`);
  } catch (e) {
    if (e.name !== "AbortError") form.submit();
  }
}

form?.addEventListener("input", () => {
  clearTimeout(jeda);
  jeda = setTimeout(cari, 250);
});
```
### Tiga masalah yang diselesaikan
: Terlalu banyak permintaan :: `setTimeout` menunggu 250 milidetik setelah ketukan terakhir. Mengetik "goreng" menghasilkan satu permintaan, bukan enam.
: Jawaban yang datang terbalik :: Hasil untuk "go" bisa tiba setelah hasil "goreng". `abort` membuang permintaan yang lama.
: Alamat yang tidak ikut berubah :: `replaceState` memperbarui alamat, jadi hasilnya bisa dibagikan dan dimuat ulang.
### Aman memakai innerHTML?
Di sini aman, karena HTML-nya dibuat tampilanmu sendiri dan setiap isinya melewati `e()`. Jangan pernah memasukkan teks dari pengguna langsung ke `innerHTML`.
### Coba di sini
```live
<label>Cari <input id="q" type="search"></label>
<p id="info" role="status"></p>
<ul id="hasil"></ul>
---
const MENU = ["Kopi susu", "Teh melati", "Nasi goreng", "Mi ayam", "Roti bakar", "Pisang goreng"];
let permintaan = 0;
// Tiruan server: semakin pendek katanya, semakin lambat jawabannya.
const ambil = (teks, signal) => new Promise((ok, gagal) => {
  permintaan++;
  const t = setTimeout(() => ok(MENU.filter((m) => m.toLowerCase().includes(teks))), teks.length < 3 ? 900 : 200);
  signal.addEventListener("abort", () => { clearTimeout(t); gagal(new DOMException("batal", "AbortError")); });
});

const q = document.querySelector("#q");
let jeda;
let batal = new AbortController();
async function cari() {
  batal.abort();
  batal = new AbortController();
  try {
    const hasil = await ambil(q.value.trim().toLowerCase(), batal.signal);
    document.querySelector("#hasil").replaceChildren(...hasil.map((m) => Object.assign(document.createElement("li"), { textContent: m })));
    document.querySelector("#info").textContent = `${hasil.length} menu, ${permintaan} permintaan terkirim`;
  } catch (e) {
    if (e.name !== "AbortError") throw e;
  }
}
q.addEventListener("input", () => { clearTimeout(jeda); jeda = setTimeout(cari, 250); });
cari();
---
body { font: 16px system-ui; padding: 12px; }
input { width: 100%; min-height: 44px; font: inherit; }
```
Ketik "goreng" dengan cepat, lalu perhatikan jumlah permintaannya.
?? fp-cari-jeda | tulis | Fungsi penunda | 35 | javascript
Tulis `tunda(fungsi, ms)`. Hasilnya fungsi baru yang baru menjalankan `fungsi` setelah `ms` tanpa panggilan lain. Masukan dari panggilan terakhir yang dipakai.
```solve
function tunda(fungsi, ms) {
  let jeda;
  return (...isi) => {
    clearTimeout(jeda);
    jeda = setTimeout(() => fungsi(...isi), ms);
  };
}
```
= (async () => { const hasil = []; const f = tunda((x) => hasil.push(x), 30); f("g"); f("go"); f("goreng"); await new Promise((r) => setTimeout(r, 90)); return hasil; })() ==> ["goreng"] :: Hanya panggilan terakhir yang dijalankan
* Simpan nomor `setTimeout` di luar fungsi yang dikembalikan.
