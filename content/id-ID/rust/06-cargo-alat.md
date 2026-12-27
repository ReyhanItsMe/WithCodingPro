# Cargo dan alat

## rs-cargo-toml | Cargo.toml dan dependensi | Anatomi Cargo.toml: package, dependensi, versi, dan crates.io. | 18 | rs-dependensi,rs-cargo,rs-paket

Cargo bukan sekadar pembangun proyek: ia pengelola paketnya. Satu berkas `Cargo.toml` menyatakan siapa kamu, edisi bahasa apa yang dipakai, dan dependensi apa yang dibutuhkan. Dari berkas inilah `cargo build` tahu segalanya.
```bash
cargo search serde
cargo add serde --features derive
```
Perintah kedua mengubah `Cargo.toml` dan `Cargo.lock` sekaligus: dependensi tertulis rapi, versinya terkunci.
```ini
[package]
name = "kedai"
version = "0.1.0"
edition = "2021"

[dependencies]
serde = "1"
tokio = { version = "1", features = ["full"] }
```
: [package] :: Nama, versi paket, dan edisi Rust yang dipakai (2021 untuk proyek sekarang).
: [dependencies] :: Daftar crate dari crates.io beserta versi yang diminta.
: versi "1" :: Artinya minimal 1.0.0 dan di bawah 2.0.0; tanda ^ adalah perilaku default Cargo.
: tabel inline :: { version = "1", features = [...] } untuk menyertakan opsi tambahan dalam satu baris.
: Cargo.lock :: Versi eksak hasil resolusi; ikut ter-commit untuk aplikasi biner supaya build semua orang sama persis.

crates.io adalah registry resmi Rust. Halaman tiap crate di sana menuliskan versi terbaru, contoh pakai, dan fitur yang tersedia — tempat pertama yang kamu kunjungi sebelum menambah dependensi.

! error: failed to select a version for the requirement | Versi dependensi saling bertabrakan | Dua crate menuntut versi yang tidak cocok satu sama lain | Samakan lewat cargo update atau pin versi yang kompatibel

?? rs-cargo-dependensi | isi | Tambah dependensi serde | 20
Lengkapi versi serde supaya Cargo mengambil versi besar 1 yang terbaru.
```start
[dependencies]
serde = "_"
```
```solve
[dependencies]
serde = "1"
```
~ serde = "1" :: Versi besar 1 diminta
* String "1" berarti seri 1.x yang terbaru.

?? rs-cargo-tokio | perbaiki | Tokio butuh fitur full | 20
Baris tokio ini membuat runtime dan macro-nya tidak ikut terbawa. Tulis ulang sebagai tabel inline dengan fitur full.
```start
[dependencies]
tokio = "1"
```
```solve
[dependencies]
tokio = { version = "1", features = ["full"] }
```
~ features = ["full"] :: Fitur full dinyalakan
* Tambahkan features = ["full"] lewat tabel inline.

## rs-cargo-workspace | Workspace dan feature flags | Workspace banyak crate dan feature flags untuk bagian opsional. | 20 | rs-workspace,rs-fitur,rs-cargo

Proyek yang tumbuh biasanya pecah jadi banyak crate dalam satu repo. **Workspace** membuat mereka berbagi satu Cargo.lock dan satu arah build, sementara **feature flags** menyalakan atau mematikan bagian opsional sebuah crate.
```ini
[workspace]
resolver = "2"
members = ["crates/api", "crates/cli"]

[workspace.dependencies]
serde = { version = "1", features = ["derive"] }
```
Crate anggota memakai versi bersama itu cukup dengan menulis `serde.workspace = true` di Cargo.toml-nya sendiri.
```ini
[features]
default = ["json"]
json = ["dep:serde", "dep:serde_json"]
```
```bash
cargo run -p api --features json
cargo build --workspace --all-features
```
: members :: Crate-crate anggota workspace; jalurnya relatif terhadap root repo.
: workspace.dependencies :: Versi bersama ditulis sekali di root; member cukup menunjuknya dengan .workspace = true.
: -p api :: Menargetkan satu crate anggota saja, bukan seluruh workspace.
: features :: Saklar opsional; bagian default adalah yang menyala bila tak ada --features.
: dep:serde :: Sintaks eksplisit agar dependensi serde hanya ikut terbawa saat fitur json menyala.

! Fungsinya hilang setelah build | Fitur yang memuatnya sedang mati | Kode di balik #[cfg(feature = "json")] dibuang kompiler | Nyalakan fitur itu dengan --features json saat build

?? rs-workspace-member | isi | Daftarkan member workspace | 20
Lengkapi daftar members supaya crate api ikut menjadi anggota workspace.
```start
[workspace]
members = ["crates/_"]
```
```solve
[workspace]
members = ["crates/api"]
```
~ "crates/api" :: Member api didaftarkan
* Jalur crate api adalah crates/api relatif terhadap root.

?? rs-workspace-fitur | perbaiki | Nyalakan fitur json | 20
Perintah ini menjalankan api tanpa fitur json, padahal kegiatan utamanya butuh JSON. Tambahkan pilihan fiturnya.
```start
cargo run -p api
```
```solve
cargo run -p api --features json
```
~ --features json :: Fitur json dinyalakan
* Tambahkan --features json di belakang nama crate-nya.

## rs-cargo-alat | rustfmt, clippy, dan cargo doc | rustfmt, clippy, cargo doc, dan doc-test dari komentar ///. | 15 | rs-fmt,rs-clippy,rs-dok,rs-doktes

Tiga alat bawaan menjaga kode tetap rapi dan terdokumentasi: **rustfmt** memformat, **clippy** melint, dan **cargo doc** mengubah komentar /// menjadi dokumentasi HTML yang contohnya ikut dites.
```bash
cargo fmt
cargo clippy
cargo doc --open
```
Komentar /// di atas fungsi menjadi halaman dokumentasi, dan contoh kode di dalamnya adalah test sungguhan:
```rust
/// Jumlahkan dua harga dalam rupiah.
///
/// # Contoh
///
/// ```
/// let total = jumlah(10_000, 5_000);
/// assert_eq!(total, 15_000);
/// ```
fn jumlah(a: u32, b: u32) -> u32 { a + b }
```
: cargo fmt :: Menulis ulang kode dengan gaya resmi rustfmt; tidak ada lagi debat soal indentasi.
: cargo clippy :: Lint tambahan di atas peringatan kompiler; di CI biasanya dipaksa bersih dengan -D warnings.
: cargo doc :: Menghasilkan HTML dari ///; tambahkan --open untuk langsung membukanya di browser.
: doc-test :: cargo test --doc menjalankan contoh di dalam /// sebagai test sungguhan.

! Contoh di /// gagal saat cargo test | assert pada doc-test tidak cocok dengan hasil fungsi | Contohnya sudah basi setelah fungsi berubah | Betulkan contohnya; ia bagian dari rangkaian test

?? rs-alat-fmt | isi | Periksa format proyek | 20
Lengkapi perintahnya supaya proyek diperiksa formatnya tanpa mengubah berkas. Mode --check dipakai CI untuk menolak kode yang belum diformat.
```start
cargo ___ --check
```
```solve
cargo fmt --check
```
~ cargo fmt --check :: Periksa format tanpa menulis
* rustfmt-nya Cargo bernama fmt.

?? rs-alat-doc | perbaiki | Contoh doc harus benar | 20
Contoh dokumentasi di /// inilah yang gagal saat doc-test jalan: jumlah(10_000, 5_000) bukan 14_000. Baris di bawah adalah isi contohnya; betulkan angka harapannya.
```start
let total = jumlah(10_000, 5_000);
assert_eq!(total, 14_000);
```
```solve
let total = jumlah(10_000, 5_000);
assert_eq!(total, 15_000);
```
~ assert_eq!(total, 15_000); :: Harapan yang benar adalah 15_000
* 10_000 ditambah 5_000 adalah 15_000.