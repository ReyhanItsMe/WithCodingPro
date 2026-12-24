# Proyek dan rangkuman
## fp-dasar | Rangkuman: papan tugas | HTML, CSS, JavaScript, PHP, dan MySQL dalam satu proyek kecil. | 35 | php-server,pdo-prepare,mdn-fetch,mdn-status,my-tutorial,owasp-xss,owasp-csrf
Proyek kecil ini berdiri sendiri, terpisah dari Warung. Pakai untuk mengulang seluruh alurnya dalam satu duduk.
**Fullstack** berarti mengerjakan bagian yang dilihat pengguna sekaligus bagian yang berjalan di server. Di sini kamu membuat **papan tugas**: pengguna menambah tugas, menandainya selesai, dan datanya tersimpan di MySQL.
### Siapa mengerjakan apa
: HTML dan CSS :: Susunan dan rupa halaman.
: JavaScript :: Menangani ketukan, mengirim permintaan, dan memperbarui layar.
: PHP :: Memeriksa data dan menjawab dengan JSON.
: MySQL :: Menyimpan data.
Browser **tidak pernah** berbicara langsung dengan MySQL. PHP berada di tengah sebagai penjaga.
### Rancang dulu perjanjiannya
Sebelum menulis kode, tentukan alamat yang dipakai JavaScript dan PHP untuk bertukar data. Perjanjian ini disebut **API**.
```text
GET    /api/tugas        → 200 [{ id, judul, selesai }]
POST   /api/tugas        { judul }    → 201 { id, judul, selesai }
PATCH  /api/tugas/7      { selesai }  → 200 { id, judul, selesai }
DELETE /api/tugas/7      → 204
Kesalahan                → 4xx { galat: "…" }
```
: 200 :: Berhasil.
: 201 :: Berhasil dibuat.
: 204 :: Berhasil, tanpa isi.
: 404 :: Tidak ditemukan.
: 422 :: Isiannya tidak sah.
### Susunan proyek
```text
tugas/
  .env.php             rahasia
  skema.sql
  src/api.php          aturan dan SQL
  public/index.php     satu pintu masuk
  public/halaman.html
  public/app.js
  public/gaya.css
```
### 1. Database
```sql
CREATE TABLE tugas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  judul VARCHAR(120) NOT NULL,
  selesai BOOLEAN NOT NULL DEFAULT FALSE,
  dibuat TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```
### 2. Logika di PHP
```php
<?php
// src/api.php
declare(strict_types=1);

final class Galat extends RuntimeException {}

function rapikan(array $t): array
{
    return ["id" => (int) $t["id"], "judul" => $t["judul"], "selesai" => (bool) $t["selesai"]];
}

function cekJudul(mixed $judul): string
{
    $judul = is_string($judul) ? trim($judul) : "";
    if ($judul === "") throw new Galat("Judul wajib diisi", 422);
    if (mb_strlen($judul) > 120) throw new Galat("Judul paling panjang 120 huruf", 422);
    return $judul;
}

function ambil(PDO $db, int $id): array
{
    $q = $db->prepare("SELECT id, judul, selesai FROM tugas WHERE id = ?");
    $q->execute([$id]);
    return rapikan($q->fetch() ?: throw new Galat("Tugas tidak ada", 404));
}

/** @return array{int, mixed} status dan isi jawaban */
function jawab(PDO $db, string $method, string $jalur, array $isi): array
{
    if ($jalur === "/api/tugas") {
        if ($method === "GET") {
            $semua = $db->query("SELECT id, judul, selesai FROM tugas ORDER BY id DESC")->fetchAll();
            return [200, array_map(rapikan(...), $semua)];
        }
        if ($method === "POST") {
            $db->prepare("INSERT INTO tugas (judul) VALUES (?)")->execute([cekJudul($isi["judul"] ?? null)]);
            return [201, ambil($db, (int) $db->lastInsertId())];
        }
        throw new Galat("Cara ini tidak didukung", 405);
    }
    if (preg_match("#^/api/tugas/(\d+)$#", $jalur, $m)) {
        $id = (int) $m[1];
        ambil($db, $id);
        if ($method === "PATCH") {
            if (!is_bool($isi["selesai"] ?? null)) throw new Galat("selesai harus true atau false", 422);
            $db->prepare("UPDATE tugas SET selesai = ? WHERE id = ?")->execute([(int) $isi["selesai"], $id]);
            return [200, ambil($db, $id)];
        }
        if ($method === "DELETE") {
            $db->prepare("DELETE FROM tugas WHERE id = ?")->execute([$id]);
            return [204, null];
        }
        throw new Galat("Cara ini tidak didukung", 405);
    }
    throw new Galat("Alamat tidak ada", 404);
}
```
1. `cekJudul` memeriksa jenis, isi, dan panjang. Data dari luar tidak pernah dipercaya.
2. `ambil` melempar 404 kalau tugasnya tidak ada, jadi pemanggilnya tidak perlu memeriksa lagi.
3. `rapikan` mengubah `0` dan `1` dari MySQL menjadi `true` dan `false` di JSON.
4. `jawab` mengembalikan status dan isi, tanpa mencetak apa pun. Karena itu mudah diuji.
```php
<?php
echo json_encode(jawab($db, "POST", "/api/tugas", ["judul" => "  Beli kopi "])), "\n";
echo json_encode(jawab($db, "PATCH", "/api/tugas/1", ["selesai" => true])), "\n";
echo json_encode(jawab($db, "GET", "/api/tugas", [])), "\n";
try {
    jawab($db, "POST", "/api/tugas", ["judul" => " "]);
} catch (Galat $g) {
    echo $g->getCode(), " ", $g->getMessage(), "\n";
}
```
```out
[201,{"id":1,"judul":"Beli kopi","selesai":false}]
[200,{"id":1,"judul":"Beli kopi","selesai":true}]
[200,[{"id":1,"judul":"Beli kopi","selesai":true}]]
422 Judul wajib diisi
```
### 3. Satu pintu masuk
```php
<?php
// public/index.php
declare(strict_types=1);

$jalur = parse_url($_SERVER["REQUEST_URI"], PHP_URL_PATH);
if (PHP_SAPI === "cli-server" && is_file(__DIR__ . $jalur)) return false;

if (!str_starts_with($jalur, "/api/")) {
    readfile(__DIR__ . "/halaman.html");
    exit;
}

require __DIR__ . "/../src/api.php";
header("Content-Type: application/json; charset=utf-8");
try {
    $isi = [];
    if (in_array($_SERVER["REQUEST_METHOD"], ["POST", "PATCH"], true)) {
        if (!str_starts_with($_SERVER["CONTENT_TYPE"] ?? "", "application/json")) throw new Galat("Kirim sebagai JSON", 415);
        $isi = json_decode(file_get_contents("php://input"), true);
        if (!is_array($isi)) throw new Galat("Isi harus JSON", 400);
    }
    $atur = require __DIR__ . "/../.env.php";
    $db = new PDO("mysql:host={$atur['host']};dbname={$atur['nama']};charset=utf8mb4", $atur["pengguna"], $atur["sandi"], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    [$status, $data] = jawab($db, $_SERVER["REQUEST_METHOD"], $jalur, $isi);
    http_response_code($status);
    if ($status !== 204) echo json_encode($data, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
} catch (Galat $g) {
    http_response_code($g->getCode());
    echo json_encode(["galat" => $g->getMessage()]);
} catch (Throwable $e) {
    error_log((string) $e);
    http_response_code(500);
    echo json_encode(["galat" => "Terjadi kesalahan di server"]);
}
```
Kesalahan yang kita kenal (`Galat`) dijelaskan ke pengguna. Kesalahan lain hanya dicatat di server, karena isinya bisa berupa nama tabel atau alamat file.
Baris dengan `cli-server` hanya untuk server belajar. Artinya: kalau yang diminta file biasa seperti `app.js`, kirim apa adanya.
### 4. Halaman dan penghubungnya
```html
<!-- public/halaman.html -->
<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Papan tugas</title>
    <link rel="stylesheet" href="/gaya.css">
    <script src="/app.js" type="module"></script>
  </head>
  <body>
    <h1>Papan tugas</h1>
    <form id="f"><label for="judul">Tugas baru</label><input id="judul" maxlength="120" required><button>Tambah</button></form>
    <p id="info" role="status"></p>
    <ul id="daftar"></ul>
  </body>
</html>
```
```js
// public/app.js
async function api(method, alamat, isi) {
  const res = await fetch(alamat, {
    method,
    headers: isi ? { "Content-Type": "application/json" } : {},
    body: isi ? JSON.stringify(isi) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.galat ?? `Server menjawab ${res.status}`);
  return data;
}
```
Satu fungsi untuk semua permintaan. Pesan kesalahan dari PHP langsung menjadi `Error` di JavaScript.
### Coba di sini
Bagian PHP diganti tiruan supaya bisa dicoba tanpa server. Bagian lainnya sama dengan proyek aslinya.
```live
<h1>Papan tugas</h1>
<form id="f"><label for="judul">Tugas baru</label><input id="judul" maxlength="120"><button>Tambah</button></form>
<p id="info" role="status"></p>
<ul id="daftar"></ul>
---
// Tiruan server. Di proyek asli, ganti dengan fungsi api() yang memakai fetch.
let simpanan = [{ id: 1, judul: "Beli kopi", selesai: true }];
let nomor = 2;
async function api(method, alamat, isi) {
  await new Promise((r) => setTimeout(r, 200));
  const id = Number(alamat.split("/")[3]);
  if (method === "GET") return simpanan.map((t) => ({ ...t }));
  if (method === "POST") {
    if (!isi.judul.trim()) throw new Error("Judul wajib diisi");
    const baru = { id: nomor++, judul: isi.judul.trim(), selesai: false };
    simpanan.unshift(baru);
    return baru;
  }
  if (method === "PATCH") simpanan = simpanan.map((t) => (t.id === id ? { ...t, ...isi } : t));
  if (method === "DELETE") simpanan = simpanan.filter((t) => t.id !== id);
  return null;
}

const daftar = document.querySelector("#daftar");
const info = document.querySelector("#info");

function baris(t) {
  const li = document.createElement("li");
  const label = document.createElement("label");
  const cek = document.createElement("input");
  cek.type = "checkbox";
  cek.checked = t.selesai;
  cek.addEventListener("change", () => kerjakan(() => api("PATCH", `/api/tugas/${t.id}`, { selesai: cek.checked })));
  label.append(cek, " ", t.judul);
  const hapus = document.createElement("button");
  hapus.textContent = "Hapus";
  hapus.setAttribute("aria-label", `Hapus ${t.judul}`);
  hapus.addEventListener("click", () => kerjakan(() => api("DELETE", `/api/tugas/${t.id}`)));
  li.append(label, hapus);
  return li;
}

async function muat() {
  const tugas = await api("GET", "/api/tugas");
  daftar.replaceChildren(...tugas.map(baris));
  info.textContent = tugas.length ? `${tugas.filter((t) => !t.selesai).length} belum selesai` : "Belum ada tugas";
}

async function kerjakan(aksi) {
  try {
    await aksi();
    await muat();
  } catch (e) {
    info.textContent = e.message;
  }
}

document.querySelector("#f").addEventListener("submit", (e) => {
  e.preventDefault();
  const isian = document.querySelector("#judul");
  kerjakan(async () => {
    await api("POST", "/api/tugas", { judul: isian.value });
    isian.value = "";
  });
});
kerjakan(async () => {});
---
body { font-family: system-ui, sans-serif; }
li { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid #e2e8f0; }
ul { padding: 0; }
button { min-height: 40px; }
```
1. Setiap tindakan melewati `kerjakan`, jadi penanganan kesalahan hanya ditulis sekali.
2. Setelah berhasil, daftar dimuat ulang dari server. Yang terlihat selalu sama dengan yang tersimpan.
3. Isian baru dikosongkan **setelah** berhasil, supaya tulisan pengguna tidak hilang saat gagal.
4. Judul masuk lewat `append`, bukan `innerHTML`, sehingga aman dari XSS.
### 5. Jalankan
```bash
mysql -uroot -p kedai < skema.sql
php -S localhost:8000 -t public public/index.php
```
Buka `http://localhost:8000`, lalu tambahkan satu tugas dan muat ulang halamannya. Kalau tugasnya masih ada, semua bagian sudah tersambung.
### Mencari letak kesalahan
Buka tab **Network** di alat pengembang, lalu lihat permintaannya.
: Tidak ada permintaan :: Masalahnya di JavaScript. Lihat Console.
: Status 4xx :: Data yang dikirim salah. Baca isi `galat`.
: Status 500 :: Masalahnya di PHP atau MySQL. Baca catatan di terminal server.
: Status 200 tetapi layar salah :: Masalahnya di fungsi yang menggambar.
### Kalau ada login
Begitu memakai login dengan cookie, tambahkan token CSRF untuk setiap POST, PATCH, dan DELETE, dan beri cookie `HttpOnly`, `Secure`, serta `SameSite=Lax`. Setiap SQL juga harus memeriksa pemiliknya: `WHERE id = ? AND pengguna_id = ?`.
### Ringkasan
- Tentukan API sebelum menulis kode.
- Pemeriksaan di browser untuk kenyamanan, pemeriksaan di server untuk keamanan. Keduanya diperlukan.
- Pisahkan logika dari pintu masuknya, supaya mudah diuji.
! Unexpected token '<', "<br />… is not valid JSON | Server menjawab HTML, bukan JSON. | Ada pesan kesalahan PHP yang ikut tercetak. | Lihat isi jawabannya di tab Network.
! 404 untuk /api/tugas | Permintaannya tidak sampai ke `index.php`. | Server web tidak mengarahkan semua alamat ke sana. | Tambahkan aturan rewrite di Nginx atau `.htaccess`.
! $_POST selalu kosong | Isinya dikirim sebagai JSON. | `$_POST` hanya membaca formulir biasa. | Baca dari `php://input`, lalu `json_decode`.
?? fp-dasar-status | tulis | Pilih status yang tepat | 30 | javascript
Tulis `status(kejadian)`. Hasilnya 201 untuk `"dibuat"`, 204 untuk `"dihapus"`, 404 untuk `"tidak ada"`, 422 untuk `"isian salah"`, dan 200 untuk lainnya.
```solve
function status(kejadian) {
  const daftar = { dibuat: 201, dihapus: 204, "tidak ada": 404, "isian salah": 422 };
  return daftar[kejadian] ?? 200;
}
```
= ["dibuat", "dihapus", "tidak ada", "isian salah", "dibaca"].map((k) => status(k)) ==> [201,204,404,422,200] :: Semua status benar
* Objek dan `??` cukup untuk menyelesaikannya.
?? fp-dasar-periksa | tulis | Pemeriksa judul di server | 35 | php
Tulis fungsi `sah(string $judul): bool`. Buang spasi tepinya dengan `trim` ke dalam `$judul`, lalu kembalikan apakah tidak kosong **dan** `mb_strlen`-nya paling banyak 120.
```solve
<?php

function sah(string $judul): bool
{
    $judul = trim($judul);
    return $judul !== "" && mb_strlen($judul) <= 120;
}
```
~ function sah( string $judul ) : bool :: Bentuk fungsinya benar
~ $judul = trim( $judul ); :: Spasi tepi dibuang
~ return $judul !== "" && mb_strlen( $judul ) <= 120; :: Dua syarat diperiksa
* Gabungkan dua syarat dengan `&&`.
?? fp-dasar-json | perbaiki | Data yang tidak sampai | 30 | php
JavaScript mengirim JSON, tetapi `$isi` selalu kosong. Baca dari tempat yang benar.
```start
<?php
$isi = $_POST;
$judul = $isi["judul"] ?? "";
```
```solve
<?php
$isi = json_decode(file_get_contents("php://input"), true);
$judul = $isi["judul"] ?? "";
```
~ json_decode( file_get_contents( "php://input" ), true ) :: Isi permintaan dibaca sebagai JSON
* `true` membuat hasilnya array.
?? fp-dasar-galat | perbaiki | Kesalahan yang tidak ditangkap | 35 | javascript
`fetch` tidak menganggap 404 sebagai kegagalan. Lempar `Error` berisi `data.galat` kalau jawabannya tidak berhasil.
```start
async function baca(ambil) {
  const res = await ambil();
  const data = await res.json();
  return data;
}
```
```solve
async function baca(ambil) {
  const res = await ambil();
  const data = await res.json();
  if (!res.ok) throw new Error(data.galat);
  return data;
}
```
= baca(async () => ({ ok: true, json: async () => [1, 2] })) ==> [1,2] :: Jawaban berhasil dikembalikan
= baca(async () => ({ ok: false, json: async () => ({ galat: "Tidak ada" }) })).catch((e) => e.message) ==> "Tidak ada" :: Jawaban gagal menjadi kesalahan
* Periksa `res.ok`.
