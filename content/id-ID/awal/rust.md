# Fondasi

## rs-dasar | Rust pertamamu | Memasang Rust dan variabel pertamamu. | 18 | rs-book,rs-vars,rs-cargo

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

! E0384: cannot assign twice to immutable variable | Variabelnya tidak boleh diubah. | Lupa `mut`. | Tulis `let mut`.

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

## rs-tipe | Tipe data bawaan | Integer, float, bool, char, tuple, dan array. | 18 | rs-tipe

Selain variabel umum, Rust punya deretan tipe data bawaan. Dua kelompok besarnya: **skalar** (satu nilai: integer, float, bool, char) dan **majemuk** (beberapa nilai: tuple dan array).

### Integer dan overflow

```rust
let a: u8 = 255;
let b = a.wrapping_add(1);
println!("{}", b);
```
```out
0
```
: u8, i32, u64 :: Integer dengan lebar bit dan tanda berbeda: u8 hanya positif sampai 255, i32 negatif sampai positif. i32 adalah yang paling sering dipakai.
: Overflow :: Di mode debug program berhenti jelas saat batas terlampaui. wrapping_add membungkus ke nol secara sadar dalam mode apa pun.
: Literal 1_000_000 :: Garis bawah membuat angka panjang mudah dibaca; nilainya sama dengan 1000000.

### float, bool, char

```rust
let pi = 3.14;
let lulus = true;
let huruf = 'S';
let teks = "Sabrina";
println!("{} {} {} {}", pi, lulus, huruf, teks);
```
```out
3.14 true S Sabrina
```
: f64 :: Float 64-bit bawaan untuk angka berkoma.
: bool :: Hanya true atau false.
: char :: Satu karakter Unicode dalam kutip satu, misalnya 'S'. Berbeda dari string "S".

### Tuple dan array

```rust
let titik = (3, 4);
println!("{}", titik.0 + titik.1);

let harga = [10000, 5000, 4000];
let total = harga[0] + harga[1] + harga[2];
println!("{}", total);
```
```out
7
19000
```
: Tuple :: Kumpulan berbagai tipe dengan panjang tetap. Unsurnya diakses dengan titik lalu nomor: titik.0.
: Array :: Kumpulan satu tipe yang panjangnya tetap dan diketahui saat kompilasi.

?? rs-tipe-tuple | isi | Unsur kedua tuple | 20
Lengkapi indeksnya supaya program mencetak unsur kedua dari tuple titik.
```start
let titik = (3, 4);
println!("{}", titik.___);
```
```solve
let titik = (3, 4);
println!("{}", titik.1);
```
~ titik.1 :: Unsur kedua berindeks 1
* Tuple diakses dengan titik lalu nomor unsurnya.

?? rs-tipe-array | tulis | Total dari array | 25
Jumlahkan ketiga unsur array harga lewat indeksnya, simpan ke total, lalu cetak.
```start
// Tulis kodemu di bawah ini
```
```solve
let harga = [10000, 5000, 4000];
let total = harga[0] + harga[1] + harga[2];
println!("{}", total);
```
~ harga[0] + harga[1] + harga[2] :: Ketiga unsur dijumlahkan lewat indeks
~ let total :: Hasilnya disimpan ke total
* Array diakses dengan kurung siku dan nomor posisinya.

## rs-fungsi | Fungsi dan ekspresi | Nilai kembali, statement, dan blok. | 15 | rs-book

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

! E0308: mismatched types … expected u32, found () | Fungsinya tidak mengembalikan apa pun. | Ada titik koma di baris terakhir. | Hapus titik komanya.

?? rs-fungsi-kembali | isi | Ekspresi terakhir | 20
Lengkapi supaya fungsi mengembalikan 5 sebagai nilai terakhir badannya, tanpa kata kunci return.
```start
fn lima() -> i32 {
    return ___;
}
```
```solve
fn lima() -> i32 {
    return 5;
}
```
~ return 5; :: Nilai 5 dikembalikan eksplisit
* Kembalikan angka 5.

?? rs-fungsi-keliling | tulis | Keliling persegi | 25
Tulis fungsi keliling yang menerima sisi bertipe i32 dan mengembalikan empat kali sisi.
```start
// Tulis kodemu di bawah ini
```
```solve
fn keliling(sisi: i32) -> i32 {
    sisi * 4
}
```
~ fn keliling(sisi: i32) -> i32 :: Tanda tangan fungsi keliling
~ sisi * 4 :: Keliling adalah sisi dikali empat
* Badan fungsi adalah satu ekspresi tanpa titik koma.

# Kepemilikan dan data

## rs-milik | Kepemilikan | Siapa pemilik nilai dan aturan berpindahnya. | 20 | rs-own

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

! E0382: borrow of moved value | Nilainya sudah berpindah pemilik. | Dipakai lagi setelah diberikan ke tempat lain. | Pinjamkan dengan `&`, atau salin dengan `.clone()`.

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

## rs-pinjam | Meminjam dan referensi | Pinjam baca dan pinjam ubah tanpa berpindah. | 20 | rs-borrow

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

! E0502: cannot borrow … as mutable because it is also borrowed as immutable | Sedang dibaca dan diubah bersamaan. | Peminjam lama masih dipakai di bawahnya. | Selesaikan pembacaannya dulu, baru ubah.

?? rs-pinjam-mut | isi | Pinjam untuk diubah | 25
Lengkapi supaya x dipinjam sebagai &mut saat masuk ke tambah.
```start
fn tambah(n: &mut i32) {
    *n += 1;
}

let mut x = 5;
tambah(___x);
```
```solve
fn tambah(n: &mut i32) {
    *n += 1;
}

let mut x = 5;
tambah(&mut x);
```
~ tambah(&mut x) :: Pinjaman &mut diteruskan
* Pinjaman mut ditulis &mut sebelum nama variabelnya.

?? rs-pinjam-dua | perbaiki | Dua pinjaman bertabrakan | 30
Kompiler menolak dua pinjaman &mut yang hidup bersamaan. Susun ulang: pakai pinjaman pertama sampai selesai, baru buat pinjaman kedua.
```start
let mut pesan = String::from("halo");
let a = &mut pesan;
let b = &mut pesan;
println!("{} {}", a, b);
```
```solve
let mut pesan = String::from("halo");
let a = &mut pesan;
println!("{}", a);
let b = &mut pesan;
println!("{}", b);
```
~ println!("{}", a); :: Pinjaman pertama dipakai dan selesai
!~ {} {} :: Kedua pinjaman tidak lagi hidup bersama
* Setelah a selesai dipakai, pinjaman b boleh dibuat.

## rs-irisan | Slice dan potongan | Meminjam potongan teks dan array. | 15 | rs-irisan

**Slice** adalah potongan dari sebuah kumpulan yang dipinjam, tanpa menyalin isinya. Teks paling sering memakai &str; list dan Vec memakai &[T].

```rust
let teks = String::from("kedai sabrina");
let nama = &teks[6..];
println!("{}", nama);
```
```out
sabrina
```
: &[a..b] :: Potongan dari indeks a sampai sebelum b.
: [a..] dan [..b] :: Dari a sampai akhir, atau dari awal sampai sebelum b.

### Kata pertama, pola klasiknya

```rust
fn kata_pertama(s: &str) -> &str {
    match s.find(' ') {
        Some(indeks) => &s[..indeks],
        None => s,
    }
}

println!("{}", kata_pertama("kedai sabrina"));
```
```out
kedai
```
: find(' ') :: Posisi spasi pertama sebagai Option<usize>; None artinya tidak ada spasi.
: Hasil &str :: Potongan masih meminjam dari masukan, jadi umurnya mengikuti aturan lifetime.

### Slice pada array

```rust
let harga = [10000, 5000, 4000, 3000];
println!("{:?}", &harga[1..3]);
```
```out
[5000, 4000]
```

> Slice teks hanya boleh berhenti di batas karakter yang utuh. Memotong di tengah karakter multibita membuat program panic — sebabnya ada di materi String.

?? rs-irisan-potong | isi | Empat huruf pertama | 20
Lengkapi slicenya supaya empat huruf pertama teks masuk ke variabel potong.
```start
let teks = String::from("kedai");
let potong = &teks[___];
println!("{}", potong);
```
```solve
let teks = String::from("kedai");
let potong = &teks[..4];
println!("{}", potong);
```
~ &teks[..4] :: Potongan dari awal sampai sebelum indeks 4
* ..4 berarti dari awal sampai sebelum unsur keempat.

?? rs-irisan-kata | tulis | Kata pertama | 30
Tulis fungsi kata_pertama yang menerima &str dan mengembalikan potongan &str sampai spasi pertama, atau seluruh teks bila tidak ada spasi. Petunjuk: match pada find.
```start
// Tulis kodemu di bawah ini
```
```solve
fn kata_pertama(s: &str) -> &str {
    match s.find(' ') {
        Some(indeks) => &s[..indeks],
        None => s,
    }
}
```
~ fn kata_pertama(s: &str) -> &str :: Tanda tangan kata pertama
~ s.find( :: Posisi spasi dicari dahulu
* find mengembalikan Option indeks; potong dengan &s[..indeks].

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

## rs-tuple | Tuple struct dan unit struct | Struct ringkas dan newtype. | 12 | rs-struct

Struct juga bisa ditulis seperti tuple, atau tanpa field sama sekali — berguna untuk menandai makna nilai yang tipenya sama dengan nilai lain.

```rust
struct Koordinat(i32, i32);
struct Meter(u32);
struct MenuUtama;

let titik = Koordinat(3, 4);
let jarak = Meter(12);
let _menu = MenuUtama;
println!("{} {}", titik.0, jarak.0);
```
```out
3 12
```
: Tuple struct :: Fieldnya diakses dengan .0, .1, dan seterusnya. Tipenya jelas walaupun isinya angka.
: Unit struct :: Struct tanpa field, berguna sebagai penanda tipe.
: Newtype :: Meter(u32) membungkus u32 agar panjang dalam meter tidak tertukar dengan sentimeter secara tidak sengaja.

?? rs-tuple-akses | isi | Unsur pertama koordinat | 20
Lengkapi supaya program mencetak unsur pertama dari tuple struct Koordinat.
```start
struct Koordinat(i32, i32);

let k = Koordinat(3, 4);
println!("{}", k.___);
```
```solve
struct Koordinat(i32, i32);

let k = Koordinat(3, 4);
println!("{}", k.0);
```
~ k.0 :: Unsur pertama tuple struct berindeks 0
* Tuple struct diakses dengan titik lalu nomor.

?? rs-tuple-unit | tulis | Unit struct dan meter | 25
Definisikan tuple struct Meter(u32) dan unit struct MenuUtama, lalu buat satu nilai dari masing-masing.
```start
// Tulis kodemu di bawah ini
```
```solve
struct Meter(u32);
struct MenuUtama;

let jarak = Meter(12);
let _menu = MenuUtama;
```
~ struct Meter(u32); :: Tuple struct Meter satu unsur
~ struct MenuUtama; :: Unit struct tanpa field
* Unit struct hanya nama dan titik koma.

## rs-enum | Enum dan match | Pilihan nilai yang diperiksa kompiler. | 20 | rs-enum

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

## rs-option | Option tanpa null | Nilai yang mungkin ada atau kosong. | 15 | rs-enum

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

?? rs-option-or | isi | Cadangan bila kosong | 20
Lengkapi supaya nilai cadangan tidak ada diberikan oleh unwrap_or bila kunci Susu tidak ditemukan.
```start
let nama = menu.get("Susu").___("tidak ada");
```
```solve
let nama = menu.get("Susu").unwrap_or("tidak ada");
```
~ unwrap_or("tidak ada") :: Cadangan dipakai bila None
* Method pemberi cadangan adalah unwrap_or.

?? rs-option-cari | tulis | Cari di menu | 25
Tulis fungsi cari yang menerima daftar menu dan nama, lalu mengembalikan Some teks nama bila ditemukan dan None bila tidak.
```start
// Tulis kodemu di bawah ini
```
```solve
fn cari(menu: &[&str], nama: &str) -> Option<String> {
    if menu.contains(&nama) {
        Some(nama.to_string())
    } else {
        None
    }
}
```
~ -> Option<String> :: Hasilnya Option berisi String
~ Some( :: Ditemukan dibungkus Some
* Bungkus hasil temuan dengan Some dan teksnya dengan to_string().

## rs-pola | Pattern, if let, dan let-else | Mencocokkan bentuk nilai dengan ringkas. | 18 | rs-pola,rs-iflet

**Pattern** adalah bentuk yang dicocokkan pada match dan destrukturisasi. Dua pintasannya — if let dan let-else — menangani kasus "hanya pola ini" tanpa lengan match lain.

```rust
enum Pesan {
    Halo(String),
    Diam,
}

let pesan = Pesan::Halo(String::from("kedai"));
if let Pesan::Halo(isi) = pesan {
    println!("{}", isi);
}

let sisi: Option<i32> = Some(7);
if let Some(n) = sisi {
    println!("sisi {}", n);
}
```
```out
kedai
sisi 7
```
: if let :: Berjalan hanya bila nilainya cocok dengan satu pola; selain itu dilewati diam-diam.
: Destrukturisasi :: Membongkar nilai sekaligus saat pencocokan; Halo(isi) mengambil isi String-nya.

### let-else: berhenti awal bila tak cocok

```rust
fn pertama(daftar: &[i32]) -> i32 {
    let Some(nilai) = daftar.first() else {
        return 0;
    };
    *nilai
}

println!("{}", pertama(&[9, 8]));
println!("{}", pertama(&[]));
```
```out
9
0
```
: let-else :: Bila pola gagal, blok else berjalan dan **wajib** mengalihkan alur: return, break, continue, atau panic. Bila cocok, variabelnya lanjut dipakai.
: daftar.first() :: Unsur pertama sebagai Option<&i32>; None untuk daftar kosong.

> Pilih let-else bila pola yang gagal berarti fungsi harus berhenti. Pilih if let bila sisanya memang tidak perlu dikerjakan.

?? rs-pola-iflet | isi | Pola halo | 20
Lengkapi polanya supaya variabel isi terikat pada isi Pesan::Halo.
```start
enum Pesan {
    Halo(String),
    Diam,
}

let pesan = Pesan::Halo(String::from("kedai"));
if let Pesan::___(isi) = pesan {
    println!("{}", isi);
}
```
```solve
enum Pesan {
    Halo(String),
    Diam,
}

let pesan = Pesan::Halo(String::from("kedai"));
if let Pesan::Halo(isi) = pesan {
    println!("{}", isi);
}
```
~ Pesan::Halo(isi) :: Isi terikat dari varian Halo
* Varian yang menampung teks adalah Halo.

?? rs-pola-else | tulis | Ambil pertama dengan let-else | 30
Tulis fungsi pertama memakai let-else: ambil unsur pertama daftar, dan kembalikan 0 bila daftar kosong.
```start
// Tulis kodemu di bawah ini
```
```solve
fn pertama(daftar: &[i32]) -> i32 {
    let Some(nilai) = daftar.first() else {
        return 0;
    };
    *nilai
}
```
~ let Some(nilai) = daftar.first() :: Pola let-else pada unsur pertama
~ return 0; :: Daftar kosong berhenti dengan 0
* Blok else wajib mengalihkan alur: di sini return 0.

## rs-string | String dan &str | Teks yang bisa berubah dan yang dipinjam. | 15 | rs-string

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

## rs-format | format! dan huruf Unicode | Menyusun teks dan aman multibita. | 12 | rs-string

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

?? rs-format-posisi | isi | Dua nilai sebaris | 20
Lengkapi argumen kedua format! supaya nama dan harga sama-sama tersisip.
```start
let nama = "Nasi";
let harga = 10000;
let teks = format!("{} {}", nama, ___);
```
```solve
let nama = "Nasi";
let harga = 10000;
let teks = format!("{} {}", nama, harga);
```
~ format!("{} {}", nama, harga) :: Kedua nilai tersisip berurutan
* Argumen terakhir format! adalah harga.

## rs-vec | Vec: list yang tumbuh | push, indeks, get, dan iterasi Vec. | 15 | rs-vec

**Vec<T>** adalah list yang bisa tumbuh dan menyusut. Pasangannya adalah array yang panjangnya tetap — hampir semua daftar dinamis memakai Vec.

```rust
let mut keranjang: Vec<String> = Vec::new();
keranjang.push(String::from("Nasi"));
keranjang.push(String::from("Teh"));
println!("{}", keranjang.len());
println!("{}", keranjang[0]);
println!("{:?}", keranjang.get(5));
```
```out
2
Nasi
None
```
: Vec::new() :: Membuat Vec kosong. Tipe unsurnya ditentukan dari pemakaian pertama.
: vec![] :: Makro pembuat Vec langsung dari daftar: vec![1, 2, 3].
: Indeks [0] :: Mengambil unsur secara langsung; di luar batas program panic.
: get :: Mengambil sebagai Option — cara aman untuk indeks yang belum pasti.

```rust
let mut angka = vec![3, 1, 2];
angka.sort();
let teks: Vec<String> = angka.iter().map(|n| n.to_string()).collect();
println!("{}", teks.join("-"));
```
```out
1-2-3
```
: sort :: Mengurutkan Vec di tempat; butuh unsur yang bisa dibandingkan.
: iter() :: Mengulang pinjaman tiap unsur tanpa memindahkan Vec-nya.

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

?? rs-vec-get | isi | Unsur pertama Vec | 20
Lengkapi indeksnya supaya program mencetak unsur pertama keranjang.
```start
let keranjang = vec!["Nasi", "Teh"];
println!("{}", keranjang[___]);
```
```solve
let keranjang = vec!["Nasi", "Teh"];
println!("{}", keranjang[0]);
```
~ keranjang[0] :: Unsur pertama berindeks 0
* Vec diindeks mulai dari 0 seperti array.

## rs-hashmap | HashMap | Pasangan kunci-nilai dan pola entry. | 15 | rs-hashmap

**HashMap<K, V>** menyimpan pasangan kunci-nilai yang ditemukan cepat dari kuncinya. Berbeda dengan Vec yang dicari lewat nomor, HashMap dicari lewat kunci — dan urutan isinya tidak ditentukan.

```rust
use std::collections::HashMap;

let mut stok: HashMap<&str, u32> = HashMap::new();
stok.insert("Nasi", 10);
stok.insert("Teh", 25);
println!("{}", stok["Teh"]);
println!("{:?}", stok.get("Kopi"));
```
```out
25
None
```
: insert :: Menambah pasangan baru atau menimpa nilai kunci yang sama.
: Kunci dimiliki :: Kunci String berpindah menjadi milik HashMap. Kunci &str meminjam dari data yang hidup lebih lama.
: get vs indeks :: get aman dan memberi Option; indeks stok["Teh"] panic bila kunci tidak ada.

### entry: pola hitung dalam satu langkah

```rust
let belanja = ["Nasi", "Teh", "Nasi"];
let mut hitung: HashMap<&str, u32> = HashMap::new();
for nama in belanja {
    *hitung.entry(nama).or_insert(0) += 1;
}
println!("{}", hitung["Nasi"]);
```
```out
2
```
: entry :: Pintu pola "tambah bila ada, buat dengan nilai awal bila belum" tanpa memeriksa dua kali.
: or_insert :: Memberi nilai awal hanya bila kunci belum ada.

> Urutan iterasi HashMap tidak ditentukan dan bisa berubah antar pemanggilan. Bila tampilanmu butuh urutan tetap, kumpulkan ke Vec lalu urutkan — seperti contoh terpadu di materi berikutnya.

?? rs-hashmap-entry | isi | entry hitung | 25
Lengkapi panggilan entry-nya supaya kunci baru mulai dari 0 lewat or_insert.
```start
*hitung.entry(nama).___(0) += 1;
```
```solve
*hitung.entry(nama).or_insert(0) += 1;
```
~ .or_insert(0) :: Kunci baru mulai dari nol
* Method nilai awal pada entry adalah or_insert.

?? rs-hashmap-hitung | tulis | Hitung tiga pesanan | 30
Buat HashMap kosong, hitung kemunculan pesanan ["kopi", "teh", "kopi"] memakai entry, lalu cetak hitungan teh.
```start
// Tulis kodemu di bawah ini
```
```solve
use std::collections::HashMap;

let pesanan = ["kopi", "teh", "kopi"];
let mut hitung: HashMap<&str, u32> = HashMap::new();
for nama in pesanan {
    *hitung.entry(nama).or_insert(0) += 1;
}
println!("{}", hitung["teh"]);
```
~ HashMap::new() :: Peta kosong dibuat
~ hitung["teh"] :: Hitungan teh dicetak lewat indeks
* Impor HashMap dari collections, lalu pakai pola entry.

## rs-koleksi | Contoh: kumpulan data dan iterator | Vec, HashMap, dan iterator dalam satu contoh. | 18 | rs-iter,rs-hashmap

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

## rs-error | Galat yang bisa dipulihkan | Result dan meneruskan galat dengan ?. | 20 | rs-error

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

## rs-panic | Panic: kapan dan bagaimana | Memilih panic, bukan untuk galat biasa. | 15 | rs-panic,rs-panik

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

### panic! secara eksplisit

```rust
fn batas(n: i32) {
    if n < 0 {
        panic!("tidak boleh negatif: {}", n);
    }
    println!("aman {}", n);
}

batas(3);
```
```out
aman 3
```
: panic! :: Menghentikan thread dengan pesan. Untuk keadaan yang menurut logika program memang mustahil — bukan untuk galat pengguna.
: assert! dan assert_eq! :: Memeriksa syarat; gagal berarti panic dengan pesan jelas. Keduanya adalah jantung test di materi pengujian.

?? rs-panik-unwrap | perbaiki | Jangan panic karena teks | 25
Program ini panic bila teksnya bukan angka karena unwrap. Ganti dengan unwrap_or(0) yang memberi cadangan aman.
```start
let angka: i32 = "abc".parse().unwrap();
println!("{}", angka);
```
```solve
let angka: i32 = "abc".parse().unwrap_or(0);
println!("{}", angka);
```
~ unwrap_or(0) :: Cadangan 0 menggantikan panic
!~ .unwrap() :: unwrap polos sudah diganti
* unwrap_or menerima nilai cadangan dan tidak pernah panic.

?? rs-panik-assert | isi | Periksa total | 20
Lengkapi assert_eq!-nya supaya ia memeriksa total sama dengan 7.
```start
let total = 3 + 4;
___!(total, 7);
```
```solve
let total = 3 + 4;
assert_eq!(total, 7);
```
~ assert_eq!(total, 7) :: Total dibandingkan dengan 7
* Macro pemeriksa kesamaan adalah assert_eq!.

## rs-generic | Generic | Satu definisi untuk banyak tipe. | 18 | rs-generic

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

## rs-trait | Trait | Method bersama untuk banyak tipe. | 18 | rs-trait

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

?? rs-trait-impl | tulis | Wujudkan trait Berlabel | 30
Definisikan trait Berlabel dengan method label, struct Produk dengan field nama, lalu impl Berlabel untuk Produk yang mengembalikan nama sebagai String.
```start
// Tulis kodemu di bawah ini
```
```solve
trait Berlabel {
    fn label(&self) -> String;
}

struct Produk {
    nama: String,
}

impl Berlabel for Produk {
    fn label(&self) -> String {
        self.nama.clone()
    }
}
```
~ impl Berlabel for Produk { :: Trait diwujudkan untuk Produk
~ fn label(&self) -> String :: Method label sesuai trait
* Blok impl untuk trait ditulis impl NamaTrait for NamaTipe.

?? rs-trait-bound | isi | Batas Display | 20
Lengkapi batas generiknya supaya cetak boleh menerima tipe apa pun yang bisa ditampilkan dengan {}.
```start
fn cetak<T: ___>(nilai: T) {
    println!("{}", nilai);
}
```
```solve
fn cetak<T: Display>(nilai: T) {
    println!("{}", nilai);
}
```
~ T: Display> :: Batas Display pada parameter tipe
* Trait tampilan untuk {} adalah Display.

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

## rs-box | Box dan data rekursif | Data di heap dengan satu pemilik. | 15 | rs-box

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

## rs-rc | Rc, RefCell, Deref, dan Drop | Banyak pemilik dan bersih-bersih otomatis. | 18 | rs-dalam,rs-deref,rs-drop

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

### Deref dan Drop

```rust
let kotak = Box::new(String::from("nasi"));

fn tampil(teks: &str) {
    println!("{}", teks);
}

tampil(&kotak);
```
```out
nasi
```
: Deref :: Smart pointer berperilaku seperti nilai di dalamnya, jadi &Box<String> otomatis menjadi &str bila dibutuhkan.
: Deref coercion :: Penyesuaian otomatis inilah yang membuat Box dan Rc terasa seperti nilai biasa.

```rust
struct Penjaga;

impl Drop for Penjaga {
    fn drop(&mut self) {
        println!("bebaskan");
    }
}

{
    let _j = Penjaga;
    println!("pakai");
}
```
```out
pakai
bebaskan
```
: Drop :: Berjalan saat nilai mati — menutup berkas, melepas kunci, membersihkan sumber daya.
: Urutan mati :: Variabel terhapus dari yang terakhir dibuat, kebalikan urutan pembuatannya.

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

?? rs-rc-refcell | isi | Ubah isi RefCell | 25
Lengkapi supaya jumlah di dalam RefCell ditambah satu lewat borrow_mut.
```start
let jumlah = RefCell::new(0);
*jumlah.___() += 1;
```
```solve
let jumlah = RefCell::new(0);
*jumlah.borrow_mut() += 1;
```
~ jumlah.borrow_mut() :: Pinjaman tulis dari RefCell
* Ubah isi RefCell lewat borrow_mut.

# Modul dan proyek

## rs-modul | Paket, crate, dan modul | Menyusun program besar dan visibilitas pub. | 18 | rs-paket,rs-modul

Program besar dipecah menjadi berkas dan folder. Di Rust, satu **crate** adalah paketnya; di dalamnya ada **modul** — ruang nama yang mengatur apa yang boleh diakses dari luar.

```rust
mod dapur {
    pub fn sapa() -> String {
        String::from("dari dapur")
    }

    fn rahasia() {
        println!("tidak terlihat dari luar");
    }
}

println!("{}", dapur::sapa());
```
```out
dari dapur
```
: mod :: Mendefinisikan modul sebaris blok; untuk berkas terpisah tulis mod dapur; lalu simpan di dapur.rs atau dapur/mod.rs.
: pub :: Membuat item terlihat dari luar modulnya. Tanpa pub, item privat secara bawaan.
: :: :: Memisahkan jalur item: dapur::sapa berarti fungsi sapa di dalam modul dapur.

### Berkas terpisah, jalur relatif, dan use

```rust
mod luar {
    pub mod dalam {
        pub fn pesan() -> String {
            super::super::dari_induk()
        }
    }
}

fn dari_induk() -> String {
    String::from("halo")
}

println!("{}", luar::dalam::pesan());
```
```out
halo
```
: use :: Membawa jalur panjang menjadi nama pendek di berkas ini, misalnya use std::collections::HashMap.
: super :: Naik satu tingkat modul induk. self adalah modul ini sendiri.
: lib.rs dan main.rs :: lib.rs adalah pustaka crate yang bisa diimpor berkas lain; main.rs adalah programnya. Keduanya boleh hidup bersama dalam satu crate.

?? rs-modul-dapur | tulis | Modul dapur | 25
Buat modul dapur dengan fungsi pub sapa yang mengembalikan teks dari dapur, lalu cetak hasilnya lewat dapur::sapa().
```start
// Tulis kodemu di bawah ini
```
```solve
mod dapur {
    pub fn sapa() -> String {
        String::from("dari dapur")
    }
}

println!("{}", dapur::sapa());
```
~ mod dapur { :: Modul dapur didefinisikan
~ pub fn sapa :: Fungsi publik di dalam modul
~ dapur::sapa() :: Dipanggil lewat jalurnya
* Tanpa pub, fungsi tidak terlihat dari luar modul.

?? rs-modul-use | isi | Impor HashMap | 20
Lengkapi supaya HashMap bisa ditulis langsung tanpa awalan jalurnya.
```start
___ std::collections::HashMap;

let mut hitung = HashMap::new();
```
```solve
use std::collections::HashMap;

let mut hitung = HashMap::new();
```
~ use std::collections::HashMap; :: use membawa HashMap ke lingkup berkas
* Kata kunci pembawa jalur adalah use.

## rs-uji | Menguji kode Rust | #[test], assert, dan modul tests. | 15 | rs-test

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

## rs-cli | Proyek CLI mini | Argumen baris perintah dan membaca berkas. | 20 | rs-cli

Materi proyek kecil dari The Rust Book: program yang menerima argumen baris perintah lalu membaca berkas. Pola ini fondasi hampir semua alat terminal.

```rust
use std::env;

fn main() {
    let args: Vec<String> = env::args().collect();
    println!("argumen: {:?}", &args[1..]);
}
```
Menjalankan `cargo run kedai catatan.txt` mencetak ["kedai", "catatan.txt"] karena unsur pertama env::args adalah nama programnya sendiri.

```rust
use std::{env, fs, process};

fn main() {
    let args: Vec<String> = env::args().collect();
    if args.len() < 3 {
        eprintln!("Pemakaian: {} <pencarian> <berkas>", args[0]);
        process::exit(1);
    }
    let isi = fs::read_to_string(&args[2]).unwrap_or_default();
    for baris in isi.lines() {
        if baris.contains(&args[1]) {
            println!("{}", baris);
        }
    }
}
```
: env::args :: Iterator argumen baris perintah, termasuk nama program di unsur pertama.
: fs::read_to_string :: Membaca seluruh berkas menjadi String. Galatnya Result yang di kode kecil ini ditangani dengan unwrap_or_default.
: eprintln! :: Menulis ke stderr — tempat pesan galat dan cara pemakaian, bukan stdout.
: process::exit(1) :: Berhenti dengan kode galat tak-nol agar skrip atau pipeline pemanggil tahu ada yang salah.

?? rs-cli-args | isi | Ambil argumen | 20
Lengkapi supaya argumen baris perintah dikumpulkan menjadi Vec<String>.
```start
let args: Vec<String> = std::env::___().collect();
```
```solve
let args: Vec<String> = std::env::args().collect();
```
~ std::env::args().collect() :: Argumen dikumpulkan dari env
* Iterator argumennya adalah env::args().

?? rs-cli-baca | tulis | Baca berkas catatan | 25
Impor fs dari std, baca berkas catatan.txt menjadi String dengan read_to_string, lalu cetak isinya.
```start
// Tulis kodemu di bawah ini
```
```solve
use std::fs;

fn main() {
    let isi = fs::read_to_string("catatan.txt").unwrap();
    println!("{}", isi);
}
```
~ fs::read_to_string("catatan.txt") :: Berkas dibaca seluruhnya
~ println! :: Isinya dicetak
* read_to_string memberi Result<String>, tangani dengan unwrap di kode kecil ini.

## rs-kompiler | Membaca pesan kompiler | Galat pertama dulu, saran perbaikan, dan ringkasan. | 12 | rs-book

### Belajar dari kompiler
Pesan kompiler Rust sering berisi saran perbaikan. Baca dari atas, perbaiki kesalahan **pertama**, lalu jalankan `cargo check` lagi. Untuk penjelasan panjang, tulis `rustc --explain E0382`.
Kalau terjebak karena kepemilikan saat baru belajar, memakai `.clone()` itu wajar. Rapikan setelah programnya jalan.

### Ringkasan
- Satu nilai, satu pemilik. Pinjamkan dengan `&` atau `&mut`.
- `Option` untuk yang mungkin kosong, `Result` untuk yang mungkin gagal, dan `?` untuk meneruskan.
- `match` memastikan semua kemungkinan ditangani.

?? rs-kompiler-mut | perbaiki | Kompiler menolak ubah variabel | 20
Kompiler menolak stok += 1 karena variabelnya tidak mut. Perbaiki deklarasinya.
```start
let stok = 5;
stok += 1;
println!("{}", stok);
```
```solve
let mut stok = 5;
stok += 1;
println!("{}", stok);
```
~ let mut stok = 5; :: Variabelnya boleh diubah
* Satu kata mut menyelesaikan galat E0384 ini.

?? rs-kompiler-tipe | perbaiki | Jenis yang tertukar | 20
Kompiler menolak nama: i32 karena isinya teks. Perbaiki jenis anotasi variabelnya menjadi &str.
```start
let nama: i32 = "Sabrina";
println!("{}", nama);
```
```solve
let nama: &str = "Sabrina";
println!("{}", nama);
```
~ let nama: &str :: Jenisnya teks pinjaman
* Teks literal bertipe &str, bukan i32.

# Paralel dan async

## rs-thread | Thread dan scope | Menjalankan pekerjaan paralel dengan aman. | 20 | rs-thread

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

?? rs-thread-join | tulis | Hasil dari thread anak | 25
Spawn thread yang menghitung 40 + 2, lalu cetak hasil gabungannya lewat join.
```start
// Tulis kodemu di bawah ini
```
```solve
use std::thread;

fn main() {
    let anak = thread::spawn(|| 40 + 2);
    println!("{}", anak.join().unwrap());
}
```
~ thread::spawn( :: Thread anak dibuat
~ .join().unwrap() :: Hasil thread anak diambil
* join menunggu thread selesai dan memberi hasilnya.

?? rs-thread-scope | isi | Spawn dalam scope | 25
Lengkapi supaya thread tercakup (scoped) dibuat di dalam thread::scope.
```start
thread::scope(|s| {
    s.___(|| {
        println!("halo");
    });
});
```
```solve
thread::scope(|s| {
    s.spawn(|| {
        println!("halo");
    });
});
```
~ s.spawn( :: Thread anak dibuat dalam scope
* Di dalam scope, buat thread lewat s.spawn.

## rs-channel | Kanal mpsc | Mengirim pesan antar-thread. | 18 | rs-channel

Thread berkomunikasi paling aman lewat pesan, bukan berbagi variabel yang berubah-ubah. **Kanal mpsc** dari std::sync::mpsc menyediakan antrean: satu ujung mengirim (tx), ujung lain menerima (rx).

```rust
use std::sync::mpsc;

let (tx, rx) = mpsc::channel();
tx.send(String::from("halo dari utama")).unwrap();
let pesan = rx.recv().unwrap();
println!("{}", pesan);
```
```out
halo dari utama
```
: channel() :: Membuat pasangan pengirim dan penerima.
: send :: Mengirim nilai; kepemilikannya berpindah ke kanal.
: recv :: Menunggu lalu menerima nilai berikutnya; menjadi Err setelah semua pengirim hilang.

### Banyak pengirim, satu penerima

```rust
use std::sync::mpsc;
use std::thread;

let (tx, rx) = mpsc::channel();
for nama in ["Nasi", "Teh"] {
    let tx2 = tx.clone();
    thread::spawn(move || {
        tx2.send(nama).unwrap();
    });
}
let mut diterima = vec![];
while let Ok(nama) = rx.recv() {
    diterima.push(nama);
    if diterima.len() == 2 {
        break;
    }
}
println!("{}", diterima.len());
```
```out
2
```
: tx.clone() :: Membuat pengirim baru untuk thread lain; rx selesai hanya saat semua tx hilang.
: move :: Closure thread mengambil kepemilikan tx2 agar bisa dikirim ke thread anak.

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

?? rs-channel-clone | isi | Pengirim kedua | 20
Lengkapi supaya tx digandakan menjadi tx2 untuk pengirim kedua.
```start
let (tx, rx) = mpsc::channel();
let tx2 = tx.___();
```
```solve
let (tx, rx) = mpsc::channel();
let tx2 = tx.clone();
```
~ tx.clone() :: Pengirim digandakan untuk thread lain
* Pengirim kanal digandakan dengan clone.

## rs-mutex | Mutex dan shared state | Berbagi data yang diubah dengan tertib. | 18 | rs-mutex

Berbagi data yang bisa diubah antar-thread butuh pengaman: **Mutex** memastikan hanya satu thread memegang data dalam satu waktu. Bungkus dengan Arc agar banyak thread bisa memilikinya bersama.

```rust
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let hitung = Arc::new(Mutex::new(0));
    thread::scope(|s| {
        for _ in 0..3 {
            let h = Arc::clone(&hitung);
            s.spawn(move || {
                *h.lock().unwrap() += 1;
            });
        }
    });
    println!("{}", hitung.lock().unwrap());
}
```
```out
3
```
: Mutex :: Kunci eksklusif; lock() menunggu giliran lalu memberi pinjaman &mut atas isinya.
: Arc :: Versi Rc untuk banyak thread; hitungan pemiliknya diperbarui secara atomik.
: Poison :: Bila thread panic saat memegang kunci, lock berikutnya menjadi Err. unwrap membuat program berhenti dengan jelas alih-alih diam-diam melanjutkan dari keadaan rusak.

> Konflik data antar-thread adalah bug yang hilang-muncul di bahasa tanpa pengaman. Mutex mengubahnya menjadi tertib antre: setiap thread mengubah data satu per satu.

?? rs-mutex-lock | isi | Kunci mutexnya | 20
Lengkapi supaya pegangan mut diperoleh dari lock() pada data.
```start
let data = Arc::new(Mutex::new(0));
let mut pegang = data.___().unwrap();
```
```solve
let data = Arc::new(Mutex::new(0));
let mut pegang = data.lock().unwrap();
```
~ data.lock().unwrap() :: Kunci diperoleh dan dibuka
* Mutex dibuka dengan lock().

?? rs-mutex-bersama | tulis | Hitung bersama dua thread | 30
Buat Arc<Mutex<i32>> bernilai 0, jalankan dua scoped thread yang masing-masing menambah satu lewat clone Arc, lalu cetak hasilnya.
```start
// Tulis kodemu di bawah ini
```
```solve
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let hitung = Arc::new(Mutex::new(0));
    thread::scope(|s| {
        for _ in 0..2 {
            let h = Arc::clone(&hitung);
            s.spawn(move || {
                *h.lock().unwrap() += 1;
            });
        }
    });
    println!("{}", hitung.lock().unwrap());
}
```
~ Arc::new(Mutex::new(0)) :: Data bersama dalam Arc dan Mutex
~ .lock().unwrap() :: Isi diubah sambil memegang kunci
* Clone Arc untuk tiap thread, kunci sebelum mengubah.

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
