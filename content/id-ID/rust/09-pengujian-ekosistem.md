# Pengujian dan ekosistem

## rs-pengujian-lanjut | Integration test dan struktur test | Integration test di folder tests/ yang hanya melihat API publik. | 18 | rs-integt,rs-test,rs-doktes

rs-uji mengajarkan unit test di berkas yang sama dengan #[cfg(test)]. Skala berikutnya adalah **integration test**: berkas terpisah di folder tests/ yang memakai crate-mu seperti pengguna luar — hanya API publik yang terlihat.
```bash
kedai/src/lib.rs
kedai/tests/pesanan.rs
```
Isi integration test pada dasarnya program kecil yang mengimpor crate-mu:
```rust
use kedai::{Keranjang, total};

#[test]
fn keranjang_kosong_nol() {
    assert_eq!(total(&Keranjang::baru()), 0);
}
```
: unit vs integration :: Unit test melihat isi privat; integration test hanya API pub, seperti pemakai sungguhan.
: folder tests/ :: Tiap berkas di sana menjadi crate test sendiri yang mengimpor crate utamamu dengan nama paketnya.
: src/lib.rs wajib :: Biner di main.rs tidak bisa diimpor; integration test butuh pustaka lib.
: dev-dependencies :: Dependensi khusus test saja, tidak ikut ke build akhir.
: doc-test :: Contoh di /// juga test; sudah dibahas di materi alat Cargo.

! E0432: unresolved import kedai | Crate tidak ditemukan oleh integration test | Belum ada src/lib.rs, proyeknya hanya main.rs biner | Tambahkan lib.rs yang mengekspor API publikmu

?? rs-integ-impor | isi | Impor API publik | 20
Lengkapi impor supaya fungsi total ikut terbawa dari crate kedai.
```start
use kedai::{Keranjang, ___};
```
```solve
use kedai::{Keranjang, total};
```
~ Keranjang, total :: total ikut diimpor
* Tambahkan total di daftar impornya.

?? rs-integ-letak | perbaiki | Letak integration test | 20
Integration test harus tinggal langsung di folder tests/ di root crate supaya cargo menemukannya. Betulkan konstanta letak berkas ini.
```start
const LETAK_TEST: &str = "src/tests/pesanan.rs";
```
```solve
const LETAK_TEST: &str = "tests/pesanan.rs";
```
~ "tests/pesanan.rs" :: Letaknya di tests/ yang benar
!~ "src/tests :: Letak lama di dalam src dibuang
* Integration test tinggal langsung di tests/, bukan di dalam src.

## rs-benchmark | Benchmark dasar dengan Criterion | Mengukur performa dengan Criterion dan black_box. | 15 | rs-bench

assert_eq! menjawab benar atau salah; ia tidak menjawab cepat atau lambat. Untuk ukuran kecepatan yang bisa dibandingkan antar-perubahan, Rust memakai **Criterion**: ia menjalankan fungsi berkali-kali, menjaga hasil pengukuran tidak dibuang optimasi, dan melaporkan mediannya.
```bash
cargo add --dev criterion
cargo bench
```
Criterion butuh bench dengan harness dimatikan:
```ini
[[bench]]
name = "total"
harness = false
```
```rust
use criterion::{Criterion, criterion_group, criterion_main};

fn bench_total(c: &mut Criterion) {
    let harga = vec![10_000, 5_000, 4_000];
    c.bench_function("total", |b| b.iter(|| harga.iter().sum::<i32>()));
}

criterion_group!(benches, bench_total);
criterion_main!(benches);
```
: bench_function :: Mengukur satu closure bernama; iter di dalamnya berulang memanggilnya.
: black_box :: Menandai nilai penting agar tidak dioptimasi habis oleh kompiler.
: harness = false :: Mengganti test harness bawaan Cargo dengan main-nya Criterion.
: baseline :: Criterion menyimpan hasil lari sebelumnya untuk perbandingan antar-commit.

! Waktu bench mendekati nol | Hasil pengukuran dioptimasi habis kompiler | Nilai yang diukur tidak pernah benar-benar dipakai | Bungkus input dan hasil dengan black_box

?? rs-bench-nama | isi | Nama benchmark | 20
Lengkapi nama benchmark-nya supaya cocok dengan nama bench "total" di Cargo.toml.
```start
c.bench_function(___, |b| b.iter(|| harga.iter().sum::<i32>()));
```
```solve
c.bench_function("total", |b| b.iter(|| harga.iter().sum::<i32>()));
```
~ bench_function("total" :: Benchmark bernama total
* Nama bench-nya string "total".

?? rs-bench-harness | perbaiki | Matikan harness bawaan | 20
Konfigurasi ini masih memakai harness bawaan Cargo sehingga main Criterion tidak pernah jalan. Matikan harness-nya.
```start
[[bench]]
name = "total"
harness = true
```
```solve
[[bench]]
name = "total"
harness = false
```
~ harness = false :: Harness bawaan dimatikan
!~ harness = true :: Harness lama dibuang
* Criterion butuh harness = false agar main-nya yang dipakai.

## rs-serde | Serde: JSON naik turun | Serialize dan Deserialize derive dengan serde_json. | 18 | rs-serde,rs-serdejson

**Serde** adalah pasangan serialize dan deserialize standar Rust. Dari satu struct kamu dapatkan JSON keluar dan masuk; format lain tinggal mengganti crate pendampingnya.
```bash
cargo add serde --features derive
cargo add serde_json
```
```rust
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug)]
struct Produk {
    nama: String,
    harga: u32,
    #[serde(default)]
    stok: u32,
}

fn main() {
    let p = Produk { nama: "Kopi".into(), harga: 18_000, stok: 4 };
    println!("{}", serde_json::to_string(&p).unwrap());
}
```
```out
{"nama":"Kopi","harga":18000,"stok":4}
```
: Serialize :: Mengubah struct menjadi JSON lewat to_string.
: Deserialize :: Membaca JSON menjadi struct lewat from_str; field wajib yang hilang adalah error.
: fitur derive :: Macro turunannya butuh fitur derive aktif di Cargo.toml.
: #[serde(default)] :: Field boleh hilang di JSON; ia terisi nilai Default-nya.

! missing field stok | Deserialize menolak JSON-nya | Field stok wajib tetapi JSON tidak membawanya | Beri #[serde(default)] pada field yang boleh absen

?? rs-serde-derive | isi | Derive Deserialize | 20
Lengkapi derive supaya Produk bisa dibaca dari JSON juga, bukan hanya ditulis.
```start
#[derive(Serialize, ___)]
struct Produk { nama: String, harga: u32 }
```
```solve
#[derive(Serialize, Deserialize)]
struct Produk { nama: String, harga: u32 }
```
~ #[derive(Serialize, Deserialize)] :: Dua arah serde diturunkan
* Pasangan Serialize adalah Deserialize.

?? rs-serde-baca | tulis | Baca JSON menjadi struct | 25
Variabel teks sudah berisi JSON produk dan struct Produk sudah ada di konteks. Ubah teks itu menjadi Produk bernama p dengan serde_json::from_str, lalu unwrap hasilnya.
```start
// Tulis kodemu di bawah ini
```
```solve
let p: Produk = serde_json::from_str(teks).unwrap();
```
~ serde_json::from_str(teks) :: JSON diubah menjadi Produk
~ .unwrap() :: Hasilnya dibuka dari Result
* from_str mengembalikan Result; unwrap-nya yang kamu pakai untuk contoh ini.

## rs-axum | Server HTTP dengan Axum | Router, handler JSON di atas Tokio, dan klien reqwest. | 20 | rs-axum,rs-reqwest,rs-tokio

**Axum** adalah framework web di atas Tokio: Router merakit rute, handler async menjawab, dan extractor seperti Json mengubah request dan response menjadi tipe Rust. Pasangannya di sisi klien ada **reqwest**.
```bash
cargo add axum
```
```rust
use axum::{Json, Router, routing::get};
use serde::Serialize;

#[derive(Serialize)]
struct Menu { nama: String, harga: u32 }

async fn daftar_menu() -> Json<Vec<Menu>> {
    Json(vec![Menu { nama: "Kopi".into(), harga: 18_000 }])
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/menu", get(daftar_menu));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
```
Kliennya menunggu seperti future biasa:
```rust
let body = reqwest::get("http://127.0.0.1:3000/menu")
    .await
    .unwrap()
    .text()
    .await
    .unwrap();
println!("{body}");
```
: Router dan route :: Router::new().route("/menu", get(handler)) memasang satu endpoint.
: handler :: Fungsi async; kembalian Json<T> otomatis menjadi response JSON.
: TcpListener dan serve :: Axum tidak membuka soketnya sendiri; kamu yang bind lalu menyerahkan listener ke axum::serve.
: reqwest :: Klien HTTP async; get lalu .text() atau .json() ditunggu dengan await.

! Server macet padahal handler-nya async | Kerja sinkron berat ikut memblokir thread runtime | Thread Tokio ikut berhenti mengerjakan tugas lain | Pindahkan kerja berat ke spawn_blocking; handler tetap async yang ringan

?? rs-axum-route | isi | Pasang route menu | 20
Lengkapi supaya handler daftar_menu terpasang di jalur /menu.
```start
let app = Router::new().route(___, get(daftar_menu));
```
```solve
let app = Router::new().route("/menu", get(daftar_menu));
```
~ route("/menu", :: Rutenya /menu untuk handler ini
* Jalurnya string "/menu".

?? rs-axum-json | perbaiki | Kembalikan sebagai Json | 20
Handler ini mengembalikan Vec<Menu> polos; Axum tidak tahu cara mengubahnya menjadi response. Bungkus dengan Json pada tipe kembalian dan pada nilainya.
```start
async fn daftar_menu() -> Vec<Menu> {
    vec![Menu { nama: "Kopi".into(), harga: 18_000 }]
}
```
```solve
async fn daftar_menu() -> Json<Vec<Menu>> {
    Json(vec![Menu { nama: "Kopi".into(), harga: 18_000 }])
}
```
~ Json<Vec<Menu>> :: Tipe kembaliannya Json
~ Json(vec![ :: Nilainya dibungkus Json juga
* Extractor sekaligus penanda responsnya bernama Json.

## rs-sqlx | Database dengan SQLx | Pool PgPool, query makro terverifikasi, dan parameter bind. | 18 | rs-sqlx,rs-tokio

**SQLx** berbicara dengan database dari Rust async: pool koneksi, query makro yang diverifikasi kompiler saat build, dan tanpa ORM. Halaman docs.rs-nya adalah titik masuk resminya.
```bash
cargo add sqlx --features postgres,runtime-tokio-tls
```
```rust
use sqlx::PgPool;

#[tokio::main]
async fn main() -> Result<(), sqlx::Error> {
    let pool = PgPool::connect("postgres://kedai@localhost/kedai").await?;
    let total: i64 = sqlx::query_scalar!("SELECT COUNT(*) FROM pesanan")
        .fetch_one(&pool)
        .await?;
    println!("pesanan: {total}");
    Ok(())
}
```
: PgPool :: Pool koneksi yang bisa di-clone murah ke banyak tugas async.
: query_scalar! :: Makro yang memeriksa SQL terhadap databasenya saat compile; butuh DATABASE_URL ketika build.
: mode offline :: Cache .sqlx memungkinkan build tanpa database yang hidup, misalnya di CI.
: bind :: Parameter dikirim terpisah dari SQL; jangan pernah menggabungkan string untuk nilai dari pengguna.

! error: DATABASE_URL must be set | Makro query! gagal saat build | Verifikasi compile-time butuh koneksi ke database | Sediakan DATABASE_URL saat build, atau aktifkan mode offline .sqlx

?? rs-sqlx-pool | isi | Sambung pool | 20
Lengkapi supaya pool dibuat dari URL koneksi yang diberikan.
```start
let pool = PgPool::___("postgres://kedai@localhost/kedai").await?;
```
```solve
let pool = PgPool::connect("postgres://kedai@localhost/kedai").await?;
```
~ PgPool::connect( :: Pool disambung lewat connect
* Metode pembuat pool-nya connect.

?? rs-sqlx-bind | perbaiki | Parameterkan query | 20
Query ini menggabungkan id langsung ke string SQL — celah SQL injection. Tulis ulang sebagai kueri berparameter $1 dengan .bind(id).
```start
let sql = format!("SELECT nama FROM pesanan WHERE id = {id}");
```
```solve
let pesanan = sqlx::query("SELECT nama FROM pesanan WHERE id = $1")
    .bind(id);
```
~ .bind(id) :: id dikirim sebagai parameter
!~ format!( :: Gabungan string dibuang
* Nilai pengguna selalu lewat bind, tidak pernah format! ke SQL.

## rs-tracing | Logging terstruktur dengan tracing | Subscriber, level, field terstruktur, dan #[instrument]. | 15 | rs-tracing

println! di library tidak bisa dimatikan penggunanya dan tidak membawa konteks. **tracing** adalah logging terstruktur dari ekosistem async Rust: event dengan level, field key=value yang bisa difilter alat, dan span yang melacak satu operasi dari awal sampai akhir.
```bash
cargo add tracing tracing-subscriber
```
```rust
use tracing::{info, instrument};

#[instrument]
async fn checkout(id: u64, total: u32) {
    info!(id, total, "pesanan masuk");
}

fn main() {
    tracing_subscriber::fmt::init();
    info!("kedai jalan");
}
```
: level :: error, warn, info, debug, trace — dari yang terpenting; subscriber memfilter sisanya.
: field terstruktur :: info!(id, total, "...") menempelkan data yang bisa dicari alat log, bukan teks bebas.
: span :: Konteks satu operasi, misalnya satu checkout; event di dalamnya mewarisi span tersebut.
: #[instrument] :: Otomatis membuat span untuk satu panggilan fungsi beserta argumen pentingnya.

! Log banjir di produksi | Levelnya terlalu rendah untuk semua orang | debug dan trace menyala di mana-mana | Saring lewat env RUST_LOG di subscriber; info hanya untuk kejadian penting

?? rs-tracing-init | isi | Pasang subscriber | 20
Lengkapi supaya subscriber fmt tracing mulai bekerja.
```start
tracing_subscriber::fmt::___();
```
```solve
tracing_subscriber::fmt::init();
```
~ tracing_subscriber::fmt::init() :: Subscriber fmt dipasang
* Fungsi pemasangannya bernama init.

?? rs-tracing-event | perbaiki | Event terstruktur, bukan println | 20
Baris ini mencetak dari kode library dengan println!, tak bisa dimatikan pemakai dan tak membawa id sebagai field. Ganti menjadi event info! terstruktur.
```start
println!("pesanan {} masuk", id);
```
```solve
info!(id, "pesanan masuk");
```
~ info!(id, :: Event info dengan field id
!~ println!( :: println! dibuang
* Macro event-nya info! dengan id sebagai field pertamanya.
