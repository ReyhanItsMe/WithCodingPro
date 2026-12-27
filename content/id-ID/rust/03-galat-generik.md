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

## rs-error-kustom | Error kustom yang idiomatik | Enum error kustom dengan Display, Error, dan From agar ? tetap mengalir. | 20 | rs-errorstd,rs-error

Result dan ? sudah kamu kenal di materi galat sebelumnya. Di aplikasi nyata, galatnya bukan satu jenis: saldo kurang, metode tidak didukung, angka rusak. Cara idiomatiknya: buat **enum error sendiri**, bungkus tiap penyebab sebagai varian, lalu implementasikan Display dan `std::error::Error` supaya enum itu ikut mengalir dengan ?.
```rust
use std::fmt;
use std::error::Error;

#[derive(Debug)]
enum GalatPembayaran {
    SaldoKurang { butuh: u32, ada: u32 },
    MetodeTidakDidukung(String),
}

impl fmt::Display for GalatPembayaran {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            GalatPembayaran::SaldoKurang { butuh, ada } =>
                write!(f, "saldo kurang: butuh {butuh}, ada {ada}"),
            GalatPembayaran::MetodeTidakDidukung(m) =>
                write!(f, "metode tidak didukung: {m}"),
        }
    }
}

impl Error for GalatPembayaran {}

fn bayar(saldo: u32, harga: u32) -> Result<(), GalatPembayaran> {
    if saldo < harga {
        return Err(GalatPembayaran::SaldoKurang { butuh: harga, ada: saldo });
    }
    Ok(())
}

fn main() {
    match bayar(10_000, 25_000) {
        Ok(()) => println!("terbayar"),
        Err(e) => println!("gagal: {e}"),
    }
}
```
```out
gagal: saldo kurang: butuh 25000, ada 10000
```
: enum varian :: Setiap penyebab menjadi satu varian, membawa data seperlunya.
: Display :: Penjelasan untuk manusia; inilah yang dibaca saat galat dicetak dengan {e}.
: Debug :: Turunan derive untuk pengembang; yang dipakai format {e:?}.
: std::error::Error :: Trait penanda dari std; implementasinya boleh kosong bila galat lain tidak perlu dirantai.
: From :: Konversi otomatis dari error lain membuat ? bisa meneruskan galat lintas enum.

Agar ? bisa meneruskan error dari `parse()`, tuliskan From-nya sekali:
```rust
impl From<std::num::ParseIntError> for GalatAngka {
    fn from(_e: std::num::ParseIntError) -> Self {
        GalatAngka::BukanAngka
    }
}

fn baca(s: &str) -> Result<u32, GalatAngka> {
    Ok(s.trim().parse()?)
}
```
Dengan From itu, ? pada parse() langsung mengubah ParseIntError menjadi GalatAngka; tidak perlu map_err manual.

! E0277: GalatPembayaran is not Display | Galatnya tidak bisa dicetak dengan {e} | Hanya Error yang diimplementasikan, Display lupa | Implementasikan fmt::Display untuk enum error-mu

?? rs-error-tanda | isi | Tandai sebagai Error | 20
Lengkapi penanda std::error::Error untuk GalatPembayaran. Bentuk kosongnya memang disengaja, karena galat ini tidak merantai galat lain.
```start
impl Error for ___ {}
```
```solve
impl Error for GalatPembayaran {}
```
~ impl Error for GalatPembayaran {} :: Enum GalatPembayaran ditandai Error
* Enum error kustom ditandai untuk trait Error dari std.

?? rs-error-from | tulis | From untuk ParseIntError | 25
Tulis impl From<std::num::ParseIntError> untuk enum GalatAngka yang menghasilkan varian BukanAngka, supaya ? di pemanggil bekerja otomatis.
```start
// Tulis kodemu di bawah ini
```
```solve
impl From<std::num::ParseIntError> for GalatAngka {
    fn from(_e: std::num::ParseIntError) -> Self {
        GalatAngka::BukanAngka
    }
}
```
~ impl From<std::num::ParseIntError> for GalatAngka :: Konversinya menuju GalatAngka
~ GalatAngka::BukanAngka :: Hasil konversinya varian BukanAngka
* From menerima error asal dan mengembalikan varian barumu.

## rs-error-ekosistem | thiserror dan anyhow | thiserror untuk enum error library, anyhow dan Context untuk biner. | 15 | rs-thiserror,rs-anyhow,rs-errorstd

Menulis Display dan Error secara manual itu berulang. Ekosistem Rust punya dua alat: **thiserror** untuk membuat enum error di library, dan **anyhow** untuk aplikasi biner. Keduanya menghasilkan pekerjaan yang sama seperti materi sebelumnya, hanya lebih singkat.
```bash
cargo add thiserror
cargo add anyhow
```
Dengan thiserror, enum error ditulis lewat atribut:
```rust
use thiserror::Error;

#[derive(Error, Debug)]
enum Galat {
    #[error("saldo kurang: butuh {butuh}, ada {ada}")]
    SaldoKurang { butuh: u32, ada: u32 },
    #[error("tidak bisa membaca berkas: {0}")]
    Baca(#[from] std::io::Error),
}
```
Dengan anyhow, fungsi main boleh mengembalikan satu tipe penampung:
```rust
use anyhow::{Context, Result};

fn main() -> Result<()> {
    let isi = std::fs::read_to_string("menu.txt")
        .context("membaca menu.txt gagal")?;
    println!("{}", isi.len());
    Ok(())
}
```
: thiserror :: Derive Error menghasilkan Display dan std::error::Error dari atribut #[error("...")].
: #[from] :: thiserror menuliskan impl From untuk varian itu, sama seperti yang kamu tulis manual tadi.
: anyhow::Error :: Satu tipe penampung untuk semua error di tepian aplikasi; variannya tidak bisa di-match pemanggil.
: Context :: .context("...") menambah kalimat sebab di atas error asalnya saat naik lewat ?.
: bail! :: Jalan pintas membuat error baru dari string di tengah fungsi.

> Aturan praktisnya: library yang dipakai orang lain memakai thiserror supaya pemanggil bisa menangani tiap penyebab; aplikasi milik sendiri memakai anyhow di ujungnya. Di tengah aplikasi keduanya tetap Result dan ? seperti biasa.

! Pemanggil tidak bisa menangani error library-mu | Tipe error publiknya anyhow::Error | anyhow memang menyembunyikan variannya dari pemanggil | Kembalikan enum thiserror dari library; anyhow hanya di biner

?? rs-error-derive | isi | Derive thiserror | 20
Lengkapi derive thiserror supaya enum Galat mendapat Display dan Error otomatis.
```start
#[derive(___, Debug)]
enum Galat {
    #[error("saldo kurang")]
    SaldoKurang,
}
```
```solve
#[derive(Error, Debug)]
enum Galat {
    #[error("saldo kurang")]
    SaldoKurang,
}
```
~ #[derive(Error, Debug)] :: Derive Error dari thiserror
* thiserror menyediakan campuran derive bernama Error.

?? rs-error-kontek | perbaiki | Tambahkan konteks pada galat baca | 20
Galat baca berkas ini naik telanjang lewat ?, jadi penggunanya tak tahu berkas mana yang gagal. Tambahkan konteks yang jelas dengan Context (jangan lupa mengimpor anyhow::Context di kepala berkas).
```start
fn main() -> anyhow::Result<()> {
    let isi = std::fs::read_to_string("menu.txt")?;
    println!("isi: {} karakter", isi.len());
    Ok(())
}
```
```solve
fn main() -> anyhow::Result<()> {
    let isi = std::fs::read_to_string("menu.txt")
        .context("membaca menu.txt gagal")?;
    println!("isi: {} karakter", isi.len());
    Ok(())
}
```
~ .context("membaca menu.txt gagal") :: Konteks ditambahkan di atas error asli
* Context menempelkan penjelasan pada error yang sedang naik.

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
