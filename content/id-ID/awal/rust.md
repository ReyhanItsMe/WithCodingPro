# Mulai dari sini
## rs-dasar | Rust dari nol | Kepemilikan, peminjaman, dan kesalahan yang ditangani. | 40 | rs-book,rs-vars,rs-own,rs-borrow,rs-struct,rs-enum,rs-error,rs-iter,rs-thread,rs-cargo,rs-test
**Rust** menghasilkan program yang kecepatannya setara C, tetapi mencegah kesalahan memori yang sering terjadi di C. Aturannya diperiksa **sebelum** program dijalankan, oleh kompiler yang pesannya jelas.
Rust dipakai untuk alat terminal, sistem operasi, server, permainan, dan aplikasi desktop. Aplikasi yang sedang kamu baca ini juga memakai Rust di dalamnya.
### Memasang
Ikuti petunjuk di rustup.rs, lalu:
```bash
rustc --version
cargo new kedai
cd kedai
cargo run
```
**Cargo** membuat proyek, memasang paket, membangun, dan menguji. Kode utamamu ada di `src/main.rs`.
: cargo run :: Membangun lalu menjalankan.
: cargo check :: Hanya memeriksa. Lebih cepat.
: cargo build --release :: Hasil akhir yang cepat.
: cargo clippy :: Saran perbaikan.
### Variabel
```rust
fn main() {
    let nama = "Kopi";
    let mut stok = 5;
    stok -= 1;
    let harga: u32 = 18_000;
    println!("{nama}: {stok} tersisa, Rp{harga}");
}
```
```out
Kopi: 4 tersisa, Rp18000
```
: let :: Membuat variabel. Aslinya **tidak bisa diubah**.
: let mut :: Boleh diubah.
: u32 :: Bilangan bulat tanpa minus. Ada juga `i32`, `f64`, `bool`, dan `char`.
: println! :: Tanda `!` berarti macro, bukan fungsi biasa.
### Fungsi dan ekspresi
```rust
fn ongkir(jarak: u32) -> u32 {
    if jarak <= 3 { 0 } else { jarak * 2_000 }
}

fn main() {
    println!("{} {}", ongkir(2), ongkir(5));
}
```
```out
0 10000
```
Baris terakhir **tanpa titik koma** menjadi hasil fungsi. Kalau ditambah titik koma, hasilnya hilang dan kompiler akan protes.
### Kepemilikan
Ini ide terpenting di Rust. Aturannya tiga:
1. Setiap nilai punya **satu** pemilik.
2. Kalau pemiliknya selesai, nilainya dihapus dari memori.
3. Memberikan nilai ke variabel lain **memindahkan** kepemilikan.
```rust
fn main() {
    let a = String::from("Kopi");
    let b = a; // kepemilikan pindah ke b
    println!("{b}");
}
```
```out
Kopi
```
Setelah pindah, `a` tidak boleh dipakai lagi. Kalau kamu mencoba, kompiler menjawab:
```text
error[E0382]: borrow of moved value: `a`
```
Karena hanya ada satu pemilik, memori tidak pernah dihapus dua kali, dan kamu tidak perlu menghapusnya sendiri. Angka, `bool`, dan `char` cukup disalin, jadi tetap bisa dipakai setelah diberikan.
### Meminjam
Memindahkan terus-menerus itu merepotkan. Biasanya kamu cukup **meminjamkan** dengan `&`.
```rust
fn panjang(teks: &str) -> usize {
    teks.chars().count()
}

fn tambah_gula(pesanan: &mut String) {
    pesanan.push_str(" + gula");
}

fn main() {
    let mut pesanan = String::from("Kopi");
    println!("{}", panjang(&pesanan));
    tambah_gula(&mut pesanan);
    println!("{pesanan}");
}
```
```out
4
Kopi + gula
```
: &pesanan :: Meminjam untuk dibaca. Boleh banyak sekaligus.
: &mut pesanan :: Meminjam untuk diubah. Hanya boleh **satu**, dan tidak boleh ada peminjam lain.
: String :: Teks yang dimiliki dan bisa bertambah.
: &str :: Teks yang dipinjam. Cocok untuk parameter.
Aturan “banyak pembaca atau satu pengubah” mencegah data berubah saat sedang dibaca, termasuk antar thread.
### Struct dan method
```rust
#[derive(Debug, Clone)]
struct Menu {
    nama: String,
    harga: u32,
}

impl Menu {
    fn baru(nama: &str, harga: u32) -> Self {
        Self { nama: nama.to_string(), harga }
    }

    fn diskon(&self, persen: u32) -> u32 {
        self.harga * (100 - persen) / 100
    }
}

fn main() {
    let kopi = Menu::baru("Kopi", 18_000);
    println!("{} jadi {}", kopi.nama, kopi.diskon(10));
    println!("{kopi:?}");
}
```
```out
Kopi jadi 16200
Menu { nama: "Kopi", harga: 18000 }
```
: impl :: Tempat menulis fungsi milik `Menu`.
: &self :: Method yang hanya membaca.
: Menu::baru :: Fungsi tanpa `self`, biasanya untuk membuat nilai baru.
: derive(Debug) :: Membuat `{:?}` bisa dipakai untuk memeriksa isi.
### Enum dan match
Enum di Rust bisa membawa data. `match` memaksa kamu menangani **semua** kemungkinan.
```rust
enum Bayar {
    Tunai(u32),
    Qris { kode: String },
    Belum,
}

fn pesan(b: &Bayar) -> String {
    match b {
        Bayar::Tunai(uang) if *uang >= 100_000 => format!("Tunai besar {uang}"),
        Bayar::Tunai(uang) => format!("Tunai {uang}"),
        Bayar::Qris { kode } => format!("QRIS {kode}"),
        Bayar::Belum => "Belum dibayar".to_string(),
    }
}

fn main() {
    for b in [Bayar::Tunai(20_000), Bayar::Qris { kode: "A7".into() }, Bayar::Belum] {
        println!("{}", pesan(&b));
    }
}
```
```out
Tunai 20000
QRIS A7
Belum dibayar
```
Kalau nanti kamu menambah `Bayar::Kartu`, kompiler menunjukkan setiap `match` yang perlu diperbarui.
### Tidak ada null
Nilai yang mungkin kosong memakai `Option`: isinya `Some(nilai)` atau `None`.
```rust
fn cari(menu: &[(&str, u32)], nama: &str) -> Option<u32> {
    menu.iter().find(|(n, _)| *n == nama).map(|(_, harga)| *harga)
}

fn main() {
    let menu = [("Kopi", 18_000), ("Teh", 10_000)];
    if let Some(harga) = cari(&menu, "Teh") {
        println!("Teh Rp{harga}");
    }
    println!("{}", cari(&menu, "Roti").unwrap_or(0));
}
```
```out
Teh Rp10000
0
```
Karena jenisnya `Option<u32>`, kamu tidak bisa lupa memeriksa. Kompiler menolak memakainya langsung sebagai angka.
### Kesalahan dengan Result
```rust
#[derive(Debug)]
enum Galat {
    BukanAngka(String),
    Kosong,
}

fn angka(teks: &str) -> Result<u32, Galat> {
    teks.trim().parse().map_err(|_| Galat::BukanAngka(teks.trim().to_string()))
}

fn total(teks: &str) -> Result<u32, Galat> {
    if teks.trim().is_empty() {
        return Err(Galat::Kosong);
    }
    let mut jumlah = 0;
    for bagian in teks.split(',') {
        jumlah += angka(bagian)?;
    }
    Ok(jumlah)
}

fn main() {
    println!("{:?}", total("18000, 10000"));
    for teks in ["18000, kopi", " "] {
        match total(teks) {
            Ok(n) => println!("{n}"),
            Err(Galat::BukanAngka(isi)) => println!("{isi} bukan angka"),
            Err(Galat::Kosong) => println!("Tidak ada isinya"),
        }
    }
}
```
```out
Ok(28000)
kopi bukan angka
Tidak ada isinya
```
Tanda `?` berarti: kalau berhasil, ambil nilainya. Kalau gagal, langsung kembalikan kesalahannya. `map_err` mengubah kesalahan bawaan menjadi milikmu.
```banding rust
let n: u32 = teks.parse().unwrap();
---
let n: u32 = teks.parse()?;
---
`unwrap` menghentikan program kalau gagal. Itu boleh saat mencoba atau di pengujian, tetapi jangan untuk masukan pengguna.
```
### Kumpulan data dan iterator
```rust
use std::collections::HashMap;

fn main() {
    let pesanan = vec!["kopi", "teh", "kopi", "roti", "kopi"];

    let mut hitung: HashMap<&str, u32> = HashMap::new();
    for nama in &pesanan {
        *hitung.entry(nama).or_insert(0) += 1;
    }

    let mut urut: Vec<_> = hitung.into_iter().collect();
    urut.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(b.0)));
    println!("{urut:?}");

    let besar: Vec<String> = pesanan.iter().filter(|n| n.len() == 4).map(|n| n.to_uppercase()).collect();
    println!("{besar:?}");
}
```
```out
[("kopi", 3), ("roti", 1), ("teh", 1)]
["KOPI", "KOPI", "ROTI", "KOPI"]
```
`map` dan `filter` mirip dengan JavaScript, tetapi baru berjalan saat `collect` atau `sum` memintanya. Isi `HashMap` tidak berurutan, jadi diurutkan dulu sebelum ditampilkan.
### Bekerja bersamaan tanpa takut
```rust
use std::thread;

fn main() {
    let angka: Vec<u64> = (1..=1_000).collect();
    let jumlah: u64 = thread::scope(|s| {
        let tugas: Vec<_> = angka.chunks(250).map(|bagian| s.spawn(move || bagian.iter().sum::<u64>())).collect();
        tugas.into_iter().map(|t| t.join().unwrap()).sum()
    });
    println!("{jumlah}");
}
```
```out
500500
```
Empat thread membaca bagian yang berbeda dari data yang sama. Kalau kamu mencoba mengubah data itu dari dua thread sekaligus tanpa pengaman, kompiler menolaknya. Di banyak bahasa lain, kesalahan seperti ini baru muncul sesekali saat program sudah berjalan.
### Menguji
```rust
fn ongkir(jarak: u32) -> u32 {
    if jarak <= 3 { 0 } else { jarak * 2_000 }
}

fn main() {
    println!("{}", ongkir(4));
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn dekat_itu_gratis() {
        assert_eq!(ongkir(3), 0);
        assert_eq!(ongkir(4), 8_000);
    }
}
```
```out
8000
```
Jalankan dengan `cargo test`. Pengujian boleh ditulis di file yang sama, dan tidak ikut ke hasil akhir.
### Belajar dari kompiler
Pesan kompiler Rust sering berisi saran perbaikan. Baca dari atas, perbaiki kesalahan **pertama**, lalu jalankan `cargo check` lagi. Untuk penjelasan panjang, tulis `rustc --explain E0382`.
Kalau terjebak karena kepemilikan saat baru belajar, memakai `.clone()` itu wajar. Rapikan setelah programnya jalan.
### Ringkasan
- Satu nilai, satu pemilik. Pinjamkan dengan `&` atau `&mut`.
- `Option` untuk yang mungkin kosong, `Result` untuk yang mungkin gagal, dan `?` untuk meneruskan.
- `match` memastikan semua kemungkinan ditangani.
! E0382: borrow of moved value | Nilainya sudah berpindah pemilik. | Dipakai lagi setelah diberikan ke tempat lain. | Pinjamkan dengan `&`, atau salin dengan `.clone()`.
! E0502: cannot borrow … as mutable because it is also borrowed as immutable | Sedang dibaca dan diubah bersamaan. | Peminjam lama masih dipakai di bawahnya. | Selesaikan pembacaannya dulu, baru ubah.
! E0384: cannot assign twice to immutable variable | Variabelnya tidak boleh diubah. | Lupa `mut`. | Tulis `let mut`.
! E0308: mismatched types … expected u32, found () | Fungsinya tidak mengembalikan apa pun. | Ada titik koma di baris terakhir. | Hapus titik komanya.
?? rs-dasar-mut | perbaiki | Stok yang tidak bisa berkurang | 20
Kompiler menolak kode ini. Tambahkan satu kata.
```start
fn main() {
    let stok = 5;
    stok -= 1;
    println!("{stok}");
}
```
```solve
fn main() {
    let mut stok = 5;
    stok -= 1;
    println!("{stok}");
}
```
~ let mut stok = 5; :: Variabelnya boleh diubah
* Variabel Rust aslinya tidak bisa diubah.
?? rs-dasar-pinjam | perbaiki | Nilai yang sudah pindah | 30
`cetak` mengambil kepemilikan, sehingga `nama` tidak bisa dipakai lagi. Ubah `cetak` supaya menerima `&str`, dan pinjamkan `nama` saat memanggilnya.
```start
fn cetak(teks: String) {
    println!("{teks}");
}

fn main() {
    let nama = String::from("Kopi");
    cetak(nama);
    println!("{nama}");
}
```
```solve
fn cetak(teks: &str) {
    println!("{teks}");
}

fn main() {
    let nama = String::from("Kopi");
    cetak(&nama);
    println!("{nama}");
}
```
~ fn cetak( teks : &str ) :: cetak hanya meminjam
~ cetak( &nama ); :: nama dipinjamkan
* Tanda pinjam adalah `&`.
?? rs-dasar-hasil | perbaiki | Hasil yang hilang | 20
Fungsi ini seharusnya mengembalikan angka. Perbaiki baris isinya tanpa memakai `return`.
```start
fn dua_kali(n: u32) -> u32 {
    n * 2;
}
```
```solve
fn dua_kali(n: u32) -> u32 {
    n * 2
}
```
~ { n * 2 } :: Baris terakhir menjadi hasil
* Perhatikan satu tanda di akhir baris.
?? rs-dasar-tanya | isi | Meneruskan kesalahan | 30
Lengkapi supaya kesalahan `parse` diteruskan ke pemanggil, dan hasil yang berhasil dibungkus.
```start
fn gandakan(teks: &str) -> Result<u32, std::num::ParseIntError> {
    let n: u32 = teks.parse()___;
    ___(n * 2)
}
```
```solve
fn gandakan(teks: &str) -> Result<u32, std::num::ParseIntError> {
    let n: u32 = teks.parse()?;
    Ok(n * 2)
}
```
~ teks.parse()?; :: Kesalahan diteruskan
~ Ok( n * 2 ) :: Hasilnya dibungkus Ok
* Satu tanda baca untuk meneruskan kesalahan.
?? rs-dasar-match | tulis | Semua ukuran | 40
Tulis `enum Ukuran` berisi `Kecil` dan `Besar`, lalu fungsi `fn harga(u: Ukuran) -> u32` yang memakai `match`: Kecil 15000, Besar 20000.
```solve
enum Ukuran {
    Kecil,
    Besar,
}

fn harga(u: Ukuran) -> u32 {
    match u {
        Ukuran::Kecil => 15000,
        Ukuran::Besar => 20000,
    }
}
```
~ enum Ukuran { Kecil , Besar :: Enum punya dua pilihan
~ fn harga( u : Ukuran ) -> u32 :: Bentuk fungsinya benar
~ match u { :: Memakai match
~ Ukuran::Kecil => 15000 :: Harga kecil benar
~ Ukuran::Besar => 20000 :: Harga besar benar
* Setiap cabang ditulis `Pola => hasil,`.
