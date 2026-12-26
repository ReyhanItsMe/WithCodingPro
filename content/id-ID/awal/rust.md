# Fondasi

## rs-dasar | Rust pertamamu | Memasang Rust, variabel, dan fungsi pertamamu. | 20 | rs-book,rs-vars,rs-cargo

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

## rs-milik | Kepemilikan dan pinjaman | Siapa pemilik nilai dan cara meminjamnya. | 25 | rs-own,rs-borrow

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

! E0382: borrow of moved value | Nilainya sudah berpindah pemilik. | Dipakai lagi setelah diberikan ke tempat lain. | Pinjamkan dengan `&`, atau salin dengan `.clone()`.
! E0502: cannot borrow … as mutable because it is also borrowed as immutable | Sedang dibaca dan diubah bersamaan. | Peminjam lama masih dipakai di bawahnya. | Selesaikan pembacaannya dulu, baru ubah.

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

## rs-struct | Struct dan method | Mengelompokkan data dan perilakunya. | 20 | rs-struct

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

?? rs-struct-persegi | isi | Luas persegi | 20
Lengkapi badan method luasnya: luas persegi adalah sisi dikali sisi.
```start
struct Persegi {
    sisi: u32,
}

impl Persegi {
    fn luas(&self) -> u32 {
        self.sisi * ___
    }
}
```
```solve
struct Persegi {
    sisi: u32,
}

impl Persegi {
    fn luas(&self) -> u32 {
        self.sisi * self.sisi
    }
}
```
~ self.sisi * self.sisi :: Luas adalah sisi kali sisi
* Sisi kedua dibaca dari self yang sama.

?? rs-struct-buku | tulis | Struct buku pertamamu | 25
Buat struct Buku dengan field judul bertipe String dan halaman bertipe u32, lalu method tebal yang mengembalikan halaman.
```start
// Tulis kodemu di bawah ini
```
```solve
struct Buku {
    judul: String,
    halaman: u32,
}

impl Buku {
    fn tebal(&self) -> u32 {
        self.halaman
    }
}
```
~ struct Buku { :: Struct Buku didefinisikan
~ fn tebal(&self) -> u32 :: Method tebal mengembalikan halaman
* Tulis field di dalam kurung kurawal, method di dalam blok impl.

## rs-enum | Enum, match, dan Option | Pilihan nilai tanpa adanya null. | 20 | rs-enum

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

?? rs-enum-baru | isi | Nilai dolar | 20
Lengkapi lengan match untuk Koin::Dolar dengan nilai 15000.
```start
enum Koin {
    Rupiah,
    Dolar,
}

fn nilai(k: Koin) -> u32 {
    match k {
        Koin::Rupiah => 1,
        Koin::Dolar => ___,
    }
}
```
```solve
enum Koin {
    Rupiah,
    Dolar,
}

fn nilai(k: Koin) -> u32 {
    match k {
        Koin::Rupiah => 1,
        Koin::Dolar => 15000,
    }
}
```
~ Koin::Dolar => 15000 :: Dolar bernilai 15000 rupiah
* Isi kotak kosong dengan angka 15000.

# Kepemilikan dan data

## rs-string | String dan teks | String, &str, dan menyambung teks. | 15 | rs-string

Dua jenis teks dipakai sehari-hari: **String** yang bisa berubah dan **&str** yang hanya meminjam potongan teks dari mana pun. Aturan praktisnya: variabel yang isinya diubah pakai String; parameter fungsi yang hanya membaca pakai &str.

```rust
let mut pesan = String::from("Halo");
pesan.push_str(", Sabrina!");
println!("{}", pesan);
println!("{}", pesan.to_uppercase());
```
```out
Halo, Sabrina!
HALO, SABRINA!
```
: String :: Teks yang bisa tumbuh dan berubah, pemilik datanya.
: &str :: Potongan teks yang meminjam dari String atau literal teks.
: push_str :: Menambah teks di akhir String. String baru dibuat dengan String::from.

### format! dan teks dari mana pun

```rust
fn sapa(nama: &str) -> String {
    format!("Halo, {}!", nama)
}

println!("{}", sapa("Budi"));
```
```out
Halo, Budi!
```
: format! :: Menyusun teks baru dari potongan dan nilai, seperti print! tetapi hasilnya String.
: to_string :: Mengubah banyak hal menjadi String bila perlu.

### Huruf multibita

String adalah UTF-8. Memotongnya di tengah karakter multibita bisa membuat program panic, jadi penerimaan per byte tidak aman untuk teks manusia.

```rust
let teks = "héllo";
println!("{}", teks.chars().count());
```
```out
5
```
: chars() :: Mengulang per karakter Unicode, aman dari batas byte.
: len :: Panjang dalam byte, bukan jumlah huruf — bisa berbeda untuk teks beraksen.

> Teks tidak bisa diindeks seperti list: teks[0] ditolak kompiler. Ambil karakter dengan chars().next(), atau potongan dengan get bila perlu.

?? rs-string-sambung | isi | Menyambung nama | 20
Lengkapi supaya nama Sabrina disambung ke akhir pesan memakai push_str.
```start
let mut pesan = String::from("Halo");
pesan.___(" Sabrina");
```
```solve
let mut pesan = String::from("Halo");
pesan.push_str(", Sabrina");
```
~ push_str :: push_str menambah teks di akhir
* Method penambah akhir String adalah push_str.

?? rs-string-format | tulis | Fungsi sapa dengan format! | 25
Tulis fungsi sapa yang menerima nama bertipe &str dan mengembalikan String hasil format! berisi Halo, lalu nama, lalu tanda seru.
```start
// Tulis kodemu di bawah ini
```
```solve
fn sapa(nama: &str) -> String {
    format!("Halo, {}!", nama)
}
```
~ fn sapa(nama: &str) -> String :: Tanda tangan fungsi sapa
~ format!("Halo, {}!", nama) :: format! menyusun teks sapaan
* format! bekerja seperti print! tetapi hasilnya String.

## rs-koleksi | Koleksi dan iterator | Vec, HashMap, dan memproses deretan nilai. | 20 | rs-iter,rs-vec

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

?? rs-koleksi-push | isi | Masukkan nasi | 20
Lengkapi supaya teks Nasi masuk ke akhir Vec keranjang.
```start
let mut keranjang: Vec<String> = Vec::new();
keranjang.___("Nasi");
```
```solve
let mut keranjang: Vec<String> = Vec::new();
keranjang.push("Nasi");
```
~ keranjang.push("Nasi") :: push menambah unsur di akhir Vec
* Method penambah akhir Vec adalah push.

?? rs-koleksi-sum | tulis | Jumlahkan dengan iterator | 25
Jumlahkan semua unsur array harga memakai iterator sum, lalu cetak totalnya.
```start
// Tulis kodemu di bawah ini
```
```solve
let harga = [10000, 5000, 4000];
let total: i32 = harga.iter().sum();
println!("{}", total);
```
~ .iter().sum() :: Iterator menjumlahkan semua unsur
~ let total: i32 :: Total disimpan sebagai i32
* iter() memberi pinjaman tiap unsur, sum() menjumlahkannya.

# Galat dan generic

## rs-error | Galat yang bisa dipulihkan | Result, operator ?, dan kapan panic. | 20 | rs-error,rs-panic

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

### Kapan panic, kapan Result

**Panic** untuk bug dan keadaan yang memang tidak mungkin dipulihkan oleh pemanggil: indeks keluar batas, asumsi yang dilanggar program sendiri. **Result** untuk kegagalan yang wajar dipulihkan: berkas tidak ada, jaringan putus, teks bukan angka.

```rust
let hasil = "42".parse::<i32>();
match hasil {
    Ok(n) => println!("angka {}", n),
    Err(_) => println!("bukan angka"),
}
```
```out
angka 42
```
: unwrap :: Membuka Result dan panic bila Err. Hanya untuk keadaan yang benar-benar mustahil salah.
: expect :: Seperti unwrap, tetapi dengan pesan sendiri yang jelas saat panic.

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

## rs-generic | Generic dan trait | Satu definisi untuk banyak tipe. | 20 | rs-generic,rs-trait

**Generic** membuat satu definisi berlaku untuk banyak tipe. Kompiler membuatkan versi konkretnya untuk tiap tipe yang benar-benar dipakai — disebut monomorfisasi — jadi tidak ada biaya runtime karena generic.

```rust
fn terbesar<T: PartialOrd>(daftar: &[T]) -> &T {
    &daftar[0]
}

let a = terbesar(&[3, 9, 2]);
let b = terbesar(&['a', 'z', 'm']);
println!("{} {}", a, b);
```
```out
9 z
```

```rust
struct Titik<T> {
    x: T,
    y: T,
}

impl<T> Titik<T> {
    fn x(&self) -> &T {
        &self.x
    }
}

let t = Titik { x: 3, y: 4 };
println!("{}", t.x());
```
```out
3
```
: T :: Nama umum parameter tipe. Boleh nama apa pun; T dan E paling lazim.
: PartialOrd :: Trait batas: tipe yang bisa dibandingkan sebagian. Tanpa batas ini kompiler menolak operator perbandingan di dalam fungsi.
: impl<T> :: Blok method yang berlaku untuk semua versi generik dari Titik.

### Trait: method yang dipakai bersama

**Trait** adalah daftar method yang bisa dipakai banyak tipe. Definisikan dengan kata kunci trait, wujudkan untuk tipe tertentu dengan impl.

```rust
trait Salam {
    fn halo(&self) -> String;
}

struct Tamu {
    nama: String,
}

impl Salam for Tamu {
    fn halo(&self) -> String {
        format!("Halo, {}!", self.nama)
    }
}

let t = Tamu { nama: String::from("Sabrina") };
println!("{}", t.halo());
```
```out
Halo, Sabrina!
```
: impl Salam for Tamu :: Mewujudkan trait Salam khusus untuk Tamu.
: Trait bound di parameter :: T: Display pada fungsi berarti tipe apa pun yang bisa ditampilkan dengan {}.

> Pilih generic bila bentuknya sama untuk banyak tipe. Bila memang hanya ada dua atau tiga bentuk tetap, enum sering lebih jelas daripada parameter tipe.

?? rs-generic-bound | isi | Batas yang bisa dibandingkan | 25
Lengkapi batas generiknya supaya terbesar boleh membandingkan unsur dengan operator perbandingan.
```start
fn terbesar<T: ___>(daftar: &[T]) -> &T {
    &daftar[0]
}
```
```solve
fn terbesar<T: PartialOrd>(daftar: &[T]) -> &T {
    &daftar[0]
}
```
~ T: PartialOrd :: Batas PartialOrd mengizinkan perbandingan
* Trait perbandingan sebagian bernama PartialOrd.

?? rs-generic-titik | tulis | Titik generik | 25
Buat struct Titik<T> dengan dua field x dan y, lalu blok impl<T> Titik<T> berisi method x yang mengembalikan pinjaman field x.
```start
// Tulis kodemu di bawah ini
```
```solve
struct Titik<T> {
    x: T,
    y: T,
}

impl<T> Titik<T> {
    fn x(&self) -> &T {
        &self.x
    }
}
```
~ struct Titik<T> { :: Struct generik Titik dibuat
~ impl<T> Titik<T> { :: Method untuk semua versi generik
* Parameter tipe ditulis lagi pada blok impl-nya.

## rs-umur | Lifetime | Umur pinjaman agar kompiler tenang. | 20 | rs-lifetime

**Lifetime** menamai umur pinjaman. Kompiler menolak pinjaman yang hidup lebih lama daripada pemiliknya, sehingga referensi menggantung (*dangling reference*) berhenti sejak kompilasi, bukan saat program berjalan.

```banding rust
fn ambil() -> &str {
    let pesan = String::from("halo");
    &pesan
}
---
fn ambil() -> &'static str {
    "halo"
}
---
Versi pertama meminjam variabel lokal yang mati di akhir fungsi; kompiler menolak mengembalikannya. Literal teks hidup selama program berjalan, jadi &'static aman diberikan.
```

### Lifetime pada dua pinjaman

```rust
fn terpanjang<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() > y.len() {
        x
    } else {
        y
    }
}

println!("{}", terpanjang("kedai", "warung kopi"));
```
```out
warung kopi
```
: 'a :: Nama umur pinjaman. Semua &'a pada parameter dan hasil berbagi umur yang sama.
: 'static :: Umur sepanjang program hidup, untuk literal teks dan data global.
: Elision :: Bila hanya ada satu pinjaman masukan, umur hasil mengikutinya otomatis. Kebanyakan fungsi sehari-hari tidak perlu anotasi sama sekali.

> Bila kompiler mengeluh soal lifetime, bacalah dari atas: variabel mana yang mati lebih dulu, lalu samakan umurnya dengan anotasi — bukan menambah .clone() membabi buta.

?? rs-umur-terpanjang | isi | Umur hasil | 25
Lengkapi tipe pengembaliannya: hasilnya adalah pinjaman berumur 'a karena memilih dari dua pinjaman berumur sama.
```start
fn terpanjang<'a>(x: &'a str, y: &'a str) -> ___ {
    x
}
```
```solve
fn terpanjang<'a>(x: &'a str, y: &'a str) -> &'a str {
    x
}
```
~ -> &'a str :: Hasil berumur 'a yang sama
* Kembalikan umur yang sama: &'a str.

?? rs-umur-gantung | perbaiki | Pinjaman yang menggantung | 30
Fungsi ini mengembalikan pinjaman ke variabel lokal yang mati di akhir fungsi. Perbaiki dengan mengembalikan literal teks langsung.
```start
fn ambil() -> &'static str {
    let pesan = String::from("halo");
    &pesan
}
```
```solve
fn ambil() -> &'static str {
    "halo"
}
```
~ "halo" :: Literal teks hidup selama program
!~ &pesan :: Pinjaman lokal tidak lagi dikembalikan
* Literal teks bertipe &'static str dan hidup selamanya.

## rs-closure | Closure | Fungsi kecil yang menangkap lingkungannya. | 18 | rs-closure

**Closure** adalah fungsi ringan yang ditulis langsung di tempat pakai. Bedanya dengan fungsi biasa: closure bisa **menangkap** variabel dari lingkungannya.

```rust
let faktor = 3;
let kali_faktor = |x| x * faktor;

println!("{}", kali_faktor(7));
```
```out
21
```

### Closure bersama iterator

Iterator adalah tempat closure paling sering muncul: memfilter, memetakan, dan melipat deretan nilai.

```rust
let angka = [1, 2, 3, 4];
let hasil: Vec<i32> = angka
    .iter()
    .filter(|x| **x % 2 == 0)
    .map(|x| x * 10)
    .copied()
    .collect();
println!("{:?}", hasil);
```
```out
[20, 40]
```
: |x| ... | :: Parameter closure di antara dua garis tegak; tanda kurung dan tipe boleh hilang bila jelas.
: Menangkap :: kali_faktor memakai faktor dari lingkungannya tanpa meneruskannya sebagai parameter.
: FnOnce, FnMut, Fn :: Sifat closure menurut cara ia memakai tangkapannya: boleh sekali, boleh mengubah isinya, atau hanya membaca.

> Closure yang mengubah variabel tangkapannya membuat variabel itu harus mut. Biarkan pesan kompiler menuntun: ia akan menyebut sifat yang dibutuhkan dengan tepat.

?? rs-closure-tangkap | isi | Menangkap faktor | 20
Lengkapi badan closure-nya supaya mengalikan masukan dengan variabel faktor dari lingkungannya.
```start
let faktor = 3;
let kali = |x| x * ___;
println!("{}", kali(7));
```
```solve
let faktor = 3;
let kali = |x| x * faktor;
println!("{}", kali(7));
```
~ |x| x * faktor :: Closure menangkap variabel faktor
* Tulis nama variabel tangkapannya di tempat hasil.

?? rs-closure-iter | tulis | Filter lalu kali | 30
Proses array angka menjadi Vec yang hanya berisi angka genap yang sudah dikali 10, memakai iter, filter, map, copied, dan collect.
```start
// Tulis kodemu di bawah ini
```
```solve
let angka = [1, 2, 3, 4];
let hasil: Vec<i32> = angka
    .iter()
    .filter(|x| **x % 2 == 0)
    .map(|x| x * 10)
    .copied()
    .collect();
println!("{:?}", hasil);
```
~ .map(|x| x * 10) :: Setiap angka dikali 10 lewat closure
~ .filter( :: Hanya angka genap yang lolos
~ .collect() :: Hasil iterator dikumpul menjadi Vec
* filter menyaring genap dahulu, map mengubah sisanya.

## rs-pintar | Smart pointer | Box, Rc, dan RefCell untuk data di heap. | 18 | rs-box,rs-dalam

Nilai pada umumnya tinggal di stack dan kepemilikannya mengikuti aturan biasa. **Smart pointer** menaruh data di heap dengan perilaku pemilik yang sama — siap pakai untuk data besar, rekursif, atau yang pemiliknya banyak.

```rust
let x = Box::new(5);
println!("{}", x + 1);
```
```out
6
```

```rust
enum Daftar {
    Akhir,
    Satu(i32, Box<Daftar>),
}

let daftar = Daftar::Satu(1, Box::new(Daftar::Akhir));
println!("terbuat");
```
: Box<T> :: Menaruh nilai di heap. Satu pemilik; diakses seperti nilai biasa lewat deref otomatis.
: Rekursif :: Enum yang menampung dirinya sendiri butuh Box agar ukurannya diketahui kompiler.

### Banyak pemilik: Rc dan RefCell

```rust
use std::rc::Rc;

let a = Rc::new(String::from("kedai"));
let b = Rc::clone(&a);
println!("{} {}", a, b);
```
```out
kedai kedai
```

```rust
use std::cell::RefCell;

let jumlah = RefCell::new(0);
*jumlah.borrow_mut() += 1;
println!("{}", jumlah.borrow());
```
```out
1
```
: Rc<T> :: *Reference counting*: banyak pemilik bersama; data dibuang saat hitungannya mencapai nol.
: RefCell :: Memeriksa aturan pinjaman saat program berjalan, bukan saat kompilasi — namanya interior mutability.
: borrow dan borrow_mut :: Cara mengakses isi RefCell sebagai pinjaman baca atau tulis.

> Rc<RefCell<T>> adalah pasangan favorit untuk struktur bersama yang diubah: Rc membagi kepemilikan, RefCell memberi jalan mengubah isinya. Dua-duanya satu thread; versi banyak thread adalah Arc dan Mutex di materi lanjutan.

?? rs-pintar-box | isi | Daftar rekursif | 25
Lengkapi tipe simpul berikutnya supaya enum Daftar bisa menampung dirinya sendiri lewat Box.
```start
enum Daftar {
    Akhir,
    Satu(i32, Box<___>),
}
```
```solve
enum Daftar {
    Akhir,
    Satu(i32, Box<Daftar>),
}
```
~ Box<Daftar> :: Box menampung Daftar di heap
* Ukuran Daftar diketahui karena isinya di heap lewat Box.

?? rs-pintar-rc | isi | Ganda pemilik Rc | 20
Lengkapi supaya variabel b ikut menjadi pemilik bersama dari nilai Rc yang sama.
```start
use std::rc::Rc;

let a = Rc::new(5);
let b = a.___();
```
```solve
use std::rc::Rc;

let a = Rc::new(5);
let b = Rc::clone(&a);
```
~ Rc::clone(&a) :: Hitungan pemilik Rc bertambah satu
* Clone khusus Rc ditulis Rc::clone dan mengambil pinjaman.

# Paralel dan proyek

## rs-thread | Thread dan channel | Mengerjakan banyak hal bersamaan tanpa race. | 20 | rs-thread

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

?? rs-thread-channel | isi | Buat kanal | 20
Lengkapi pembuatan kanal mpsc supaya thread bisa mengirim pesan lewat tx dan menerima lewat rx.
```start
use std::sync::mpsc;

let (tx, rx) = mpsc::___();
```
```solve
use std::sync::mpsc;

let (tx, rx) = mpsc::channel();
```
~ mpsc::channel() :: Kanal dibuat untuk kirim dan terima
* Fungsi pembuat kanal mpsc bernama channel.

?? rs-thread-kirim | tulis | Kirim dari thread lain | 30
Buat kanal mpsc, spawn thread yang memindahkan tx dan mengirim teks halo, lalu cetak pesan yang diterima di thread utama.
```start
// Tulis kodemu di bawah ini
```
```solve
use std::thread;
use std::sync::mpsc;

let (tx, rx) = mpsc::channel();
thread::spawn(move || {
    tx.send("halo").unwrap();
});
println!("{}", rx.recv().unwrap());
```
~ thread::spawn(move || :: Thread anak dibuat sambil membawa tx
~ tx.send( :: Pesan dikirim lewat kanal
* Kata kunci move membuat closure membawa milik tx ke thread anak.

## rs-async | Async dan await | Tugas tak-serentak di Rust. | 18 | rs-async

Mengunggah berkas atau menunggu jaringan membosankan bila memblokir thread. **async dan await** membuat Rust menangguhkan tugas di titik tunggu: fiber berhenti, thread bebas mengerjakan yang lain, lalu tugas disambung saat hasilnya siap.

```rust
async fn sapa() -> String {
    "halo".to_string()
}

async fn jalankan() {
    let pesan = sapa().await;
    println!("{}", pesan);
}
```

```rust
async fn ambil() -> String {
    let mentah = ambil_mentah().await;
    mentah.to_uppercase()
}
```
: async fn :: Fungsi yang bisa ditangguhkan di titik await. Memanggilnya menghasilkan future.
: .await :: Menunggu future selesai tanpa memblokir thread yang menjalankannya.
: Future :: Nilai yang belum jadi; baru benar-benar berjalan saat di-await oleh executor.

> async tidak berjalan sendiri. Di aplikasi nyata, fungsi main async diserahkan ke runtime seperti Tokio dengan atribut #[tokio::main], dan di situlah .await menghidupkan semuanya.

?? rs-async-await | isi | Tunggu future | 20
Lengkapi supaya pesan menunggu hasil sapa() selesai dengan .await.
```start
async fn jalankan() {
    let pesan = sapa().___;
    println!("{}", pesan);
}
```
```solve
async fn jalankan() {
    let pesan = sapa().await;
    println!("{}", pesan);
}
```
~ sapa().await :: Future menunggu sampai selesai
* Titik tunggunya ditulis .await setelah panggilan async.

?? rs-async-ambil | tulis | Fungsi ambil async | 25
Tulis fungsi async ambil yang mengembalikan String: tunggu ambil_mentah dengan await, lalu upper-case-kan hasilnya.
```start
// Tulis kodemu di bawah ini
```
```solve
async fn ambil() -> String {
    let mentah = ambil_mentah().await;
    mentah.to_uppercase()
}
```
~ async fn ambil :: Fungsi async pengambil data
~ ambil_mentah().await :: Hasil mentah ditunggu dahulu
* Tunggu dengan .await sebelum mengolah hasilnya.

## rs-uji | Menguji kode Rust | #[test], assert, dan membaca pesan kompiler. | 15 | rs-test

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

?? rs-uji-satu | isi | Uji dua kali | 20
Lengkapi assert_eq! supaya ia memeriksa dua_kali(3) sama dengan 6.
```start
#[test]
fn dua_kali_benar() {
    assert_eq!(dua_kali(3), ___);
}
```
```solve
#[test]
fn dua_kali_benar() {
    assert_eq!(dua_kali(3), 6);
}
```
~ assert_eq!(dua_kali(3), 6) :: Nilai harapannya 6
* Dua dikali tiga adalah enam.

?? rs-uji-modul | tulis | Modul tests | 30
Tulis modul tests standar: dibatasi #[cfg(test)], mengimpor semua isi modul induk, dan berisi satu test bernama total_kosong yang memeriksa total dari daftar kosong sama dengan 0.
```start
// Tulis kodemu di bawah ini
```
```solve
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn total_kosong() {
        assert_eq!(total(&[]), 0);
    }
}
```
~ #[cfg(test)] :: Modul hanya untuk pengujian
~ mod tests { :: Modul tests dibuat
~ assert_eq!(total(&[]), 0) :: Daftar kosong berjumlah nol
* Pola standar Rust adalah mod tests di berkas yang sama.
