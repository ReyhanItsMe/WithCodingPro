# Trait tingkat lanjut

## rs-trait-bawaan | Trait bawaan sehari-hari | Debug, Display, Clone, Copy, PartialEq, dan Ord. | 18 | rs-debug,rs-display,rs-clone,rs-copy,rs-ord,rs-partialord

Sebagian trait sudah lewat tanpa kamu sadari: setiap println!("{:?}") butuh Debug, dan setiap {} butuh Display. Materi trait sebelumnya mengajarkan cara membuat trait sendiri; sekarang giliran trait-trait bawaan yang dipakai hampir setiap hari.
```rust
use std::fmt;

#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord)]
struct Produk {
    nama: String,
    harga: u32,
}

impl fmt::Display for Produk {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{} (Rp{})", self.nama, self.harga)
    }
}

fn main() {
    let a = Produk { nama: "Kopi".into(), harga: 18_000 };
    let b = a.clone();
    println!("{a:?}");
    println!("{a}");
    println!("sama: {}", a == b);
    println!("lebih murah: {}", a.harga < b.harga);
}
```
```out
Produk { nama: "Kopi", harga: 18000 }
Kopi (Rp18000)
sama: true
lebih murah: false
```
: Debug :: Untuk pengembang, dihasilkan derive; dipakai format {:?}.
: Display :: Untuk pengguna, ditulis manual; dipakai format {}.
: Clone :: Salinan eksplisit lewat .clone(); tanpa derive, String dan Vec tidak bisa disalin begitu saja.
: Copy :: Clone super-ringan: penugasan menyalin isinya dan variabel asal tetap bisa dipakai. Syaratnya semua field Copy.
: PartialEq dan Eq :: Membuat == dan != benar untuk tipemu lewat derive.
: PartialOrd dan Ord :: Membuat <, >, sort, dan min/max masuk akal; Ord menuntut urutan total yang konsisten.

Copy layak untuk data kecil yang seluruhnya salin-byte, seperti koordinat titik:
```rust
#[derive(Clone, Copy)]
struct Titik { x: i32, y: i32 }

fn main() {
    let a = Titik { x: 2, y: 5 };
    let b = a;
    println!("{} {}", a.x + b.x, a.y);
}
```
```out
4 5
```
Trait Default juga bisa diturunkan untuk nilai awal dari `::default()`, polanya sama dengan derive lain.

! E0277: Produk is not Display | Mencetak dengan {} gagal | Hanya Debug yang diturunkan | Tulis impl Display manual untuk tampilan pengguna

?? rs-bawaan-debug | isi | Turunkan Debug | 20
Lengkapi derive supaya Produk bisa dicetak dengan {:?}.
```start
#[derive(___)]
struct Produk { nama: String, harga: u32 }
```
```solve
#[derive(Debug)]
struct Produk { nama: String, harga: u32 }
```
~ #[derive(Debug)] :: Debug diturunkan untuk Produk
* Debug adalah derive yang membuatnya bisa dicetak format debug.

?? rs-bawaan-copy | tulis | Titik yang bisa dicopy | 25
Tulis struct Titik dengan field x dan y bertipe i32, lengkap dengan derive Clone dan Copy. Lalu buat variabel a berisi Titik { x: 2, y: 5 }, salin ke b dengan penugasan biasa, dan cetak jumlah kedua x.
```start
// Tulis kodemu di bawah ini
```
```solve
#[derive(Clone, Copy)]
struct Titik { x: i32, y: i32 }

let a = Titik { x: 2, y: 5 };
let b = a;
println!("{}", a.x + b.x);
```
~ #[derive(Clone, Copy)] :: Clone dan Copy diturunkan
~ struct Titik :: Struct Titik dibuat
~ let b = a; :: Penugasan menyalin mengeksploitasi Copy
* Dengan Copy, penugasan biasa sudah menyalin isinya.

## rs-konversi | Konversi tipe dan operator | From/Into dan TryFrom untuk konversi, trait ops untuk operator overloading. | 18 | rs-from,rs-tryfrom,rs-add

Konversi antar-tipe adalah pekerjaan sehari-hari yang disediakan trait konversi standar. Kuncinya: implementasikan satu arah yang paling dasar, sisanya datang gratis.
```rust
struct Meter(i32);

impl From<u32> for Meter {
    fn from(n: u32) -> Self { Meter(n as i32) }
}

fn main() {
    let m: Meter = 12u32.into();
    println!("{}", m.0);
}
```
```out
12
```
: From :: Konversi yang selalu berhasil; Into lahir otomatis darinya, jadi cukup implementasikan From.
: TryFrom :: Konversi yang bisa gagal, misalnya angka di luar rentang; tipe errornya bebas kamu pilih.
: TryInto :: Pasangannya TryFrom; didapat gratis juga.
: ToString :: Diperoleh gratis dari Display untuk mengubah nilai menjadi String.

```rust
#[derive(Debug)]
struct Persen(u8);

impl TryFrom<i32> for Persen {
    type Error = String;
    fn try_from(n: i32) -> Result<Self, Self::Error> {
        if (0..=100).contains(&n) {
            Ok(Persen(n as u8))
        } else {
            Err(format!("di luar 0..=100: {n}"))
        }
    }
}

fn main() {
    println!("{:?}", Persen::try_from(80).map(|p| p.0));
    println!("{:?}", Persen::try_from(120));
}
```
```out
Ok(80)
Err("di luar 0..=100: 120")
```
Operator overloading adalah trait juga: tanda + pada tipemu adalah panggilan `Add::add`, dan kamu yang menulis isinya.
```rust
use std::ops::Add;

#[derive(Debug, Clone, Copy)]
struct Uang(i32);

impl Add for Uang {
    type Output = Uang;
    fn add(self, lain: Uang) -> Uang { Uang(self.0 + lain.0) }
}

fn main() {
    let total = Uang(10_000) + Uang(5_000);
    println!("{:?}", total);
}
```
```out
Uang(15000)
```
: operator traits :: std::ops::Add, Sub, Mul, dan kawan-kawannya; kuncinya associated type Output.

! E0119: conflicting implementations of trait Into | Into tidak bisa ditulis manual | From sudah menghasilkan Into lewat impl blanket | Tulis From saja, Into menyusul otomatis

?? rs-konversi-masuk | isi | Hasil konversi Into | 20
impl From<u8> untuk Meter sudah ada dari contoh di atas. Lengkapi pemanggilan supaya angka 250u8 berubah menjadi Meter lewat Into.
```start
let m: Meter = 250u8.___;
```
```solve
let m: Meter = 250u8.into();
```
~ 250u8.into() :: Into mengubahnya menjadi Meter
* Metode hasil gratisannya bernama into().

?? rs-konversi-add | tulis | Tambahkan operator pada Uang | 25
Tulis impl Add untuk Uang(i32) dengan Output = Uang, yang menjumlahkan isi kedua nilai.
```start
// Tulis kodemu di bawah ini
```
```solve
impl Add for Uang {
    type Output = Uang;
    fn add(self, lain: Uang) -> Uang {
        Uang(self.0 + lain.0)
    }
}
```
~ impl Add for Uang :: Add diimplementasikan untuk Uang
~ type Output = Uang; :: Hasil tambahnya tetap Uang
~ self.0 + lain.0 :: Isi kedua nilai dijumlahkan
* Operator + memanggil fn add dengan self dan lawannya.

## rs-dispatch | impl Trait dan dyn Trait | Static dispatch lawan dynamic dispatch, plus associated types. | 20 | rs-impltrait,rs-dyn,rs-trait

Trait bisa dipanggil dengan dua cara dispatch. **Static dispatch**: tipe persisnya dikenal saat compile. **Dynamic dispatch**: tipenya baru diketahui saat jalan lewat trait object. Rust memberi dua bentuk penulisan, dan memilihnya adalah keputusan desain.
```rust
fn label_menu() -> impl Iterator<Item = String> {
    ["kopi", "teh"].into_iter().map(|n| n.to_uppercase())
}

fn main() {
    for label in label_menu() {
        println!("{label}");
    }
}
```
```out
KOPI
TEH
```
: argumen impl Trait :: fn f(x: impl Judul) adalah gula sintaks untuk fn f<T: Judul>(x: T); satu tipe konkret per panggilan.
: return impl Trait :: Pemanggil tidak perlu tahu tipe persisnya; yang penting ia memenuhi trait tersebut.
: dyn Trait :: Trait object: satu nilai bertipe dyn Trait; metodenya dipanggil lewat vtable saat runtime.
: associated types :: Tipe yang menempel pada trait, seperti Item pada Iterator dan Output pada Add.

Dengan dyn, satu daftar bisa menampung tipe-tipe berbeda yang sama-sama memenuhi trait:
```rust
trait Sapa { fn sapa(&self) -> String; }
struct Tamu;
impl Sapa for Tamu {
    fn sapa(&self) -> String { "halo".into() }
}

fn main() {
    let pembicara: Vec<Box<dyn Sapa>> = vec![Box::new(Tamu)];
    for p in &pembicara {
        println!("{}", p.sapa());
    }
}
```
```out
halo
```
Catatan: dyn hanya bisa untuk trait yang **object-safe** — metodenya tidak boleh punya parameter generic sendiri dan Self harus berukuran tertentu.

! E0038: the trait is not object safe | dyn Trait-nya ditolak kompiler | Ada metode generic atau Self berukuran tidak tetap di traitnya | Pakai generic biasa (static dispatch) atau buat traitnya object-safe

?? rs-dispatch-balik | isi | Kembalikan impl Iterator | 20
Lengkapi tanda tangan supaya fungsi mengembalikan iterator Item String tanpa menyebut tipe persisnya.
```start
fn label_menu() -> ___<Item = String> {
    ["kopi", "teh"].into_iter().map(|n| n.to_uppercase())
}
```
```solve
fn label_menu() -> impl Iterator<Item = String> {
    ["kopi", "teh"].into_iter().map(|n| n.to_uppercase())
}
```
~ impl Iterator<Item = String> :: Return impl Trait untuk iteratornya
* Kata kuncinya impl sebelum nama trait-nya.

?? rs-dispatch-objek | perbaiki | Jadikan trait object yang sah | 20
Daftar pembicara dimaksudkan menampung berbagai tipe yang bisa menyapa. Betulkan deklarasinya menjadi trait object dyn Sapa. (Trait Sapa dan struct Tamu sudah ada di konteks.)
```start
let pembicara: Vec<Box<Sapa>> = vec![Box::new(Tamu)];
```
```solve
let pembicara: Vec<Box<dyn Sapa>> = vec![Box::new(Tamu)];
```
~ Vec<Box<dyn Sapa>> :: Tipe objeknya dyn Sapa
!~ Box<Sapa> :: Bentuk tanpa dyn dibuang
* Trait object ditulis dyn di depan nama trait-nya.

## rs-iterator-kustom | Iterator buatan sendiri | Mengimplementasikan next dan associated type Item. | 20 | rs-iteratorstd,rs-iter

Di rs-koleksi kamu memakai iterator bawaan dari Vec dan array. Sekarang buat iterator sendiri: kamu hanya wajib menyediakan satu metode. Sisanya — map, filter, sum, dan kawan-kawannya — datang gratis dari trait Iterator.
```rust
struct HitungMundur { mulai: u32 }

impl Iterator for HitungMundur {
    type Item = u32;
    fn next(&mut self) -> Option<u32> {
        if self.mulai == 0 {
            None
        } else {
            self.mulai -= 1;
            Some(self.mulai + 1)
        }
    }
}

fn main() {
    let mundur = HitungMundur { mulai: 3 };
    for n in mundur {
        println!("{n}");
    }
}
```
```out
3
2
1
```
: next :: Satu-satunya metode wajib; mengembalikan Some(nilai berikut) atau None bila habis.
: type Item :: Associated type, tipe unsur yang dihasilkan iterator-mu.
: None berarti selesai :: Setelah None sebaiknya selalu None lagi; trait FusedIterator menandai iterator yang berlaku demikian.
: IntoIterator :: for loop sebenarnya memanggil IntoIterator; Iterator mengimplementasikannya untuk tipe apa pun.

! Program tidak berhenti di dalam for iterator | next terus mengembalikan Some | Nilai state tidak pernah mencapai akhir | Pastikan setiap next memajukan state menuju None

?? rs-iter-item | isi | Tentukan Item | 20
Lengkapi associated type Iterator untuk Langkah supaya unsur-unsurnya bertipe u32.
```start
struct Langkah { sekarang: u32, akhir: u32 }

impl Iterator for Langkah {
    type Item = ___;
```
```solve
struct Langkah { sekarang: u32, akhir: u32 }

impl Iterator for Langkah {
    type Item = u32;
```
~ type Item = u32; :: Item-nya u32
* Langkah menghitung maju bilangan u32.

?? rs-iter-next | tulis | Iterator HitungMundur | 25
Tulis impl Iterator untuk HitungMundur { mulai: u32 }: kembalikan None bila mulai sudah 0; selain itu kembalikan nilai mulai saat ini, lalu kurangi mulai untuk panggilan berikutnya.
```start
// Tulis kodemu di bawah ini
```
```solve
impl Iterator for HitungMundur {
    type Item = u32;
    fn next(&mut self) -> Option<u32> {
        if self.mulai == 0 {
            None
        } else {
            self.mulai -= 1;
            Some(self.mulai + 1)
        }
    }
}
```
~ impl Iterator for HitungMundur :: Iterator diimplementasikan untuk HitungMundur
~ fn next(&mut self) -> Option<u32> :: next wajib ada dengan tanda tangan ini
~ None :: Akhir ditandai None
* State berada di field mulai; next memajukannya satu langkah.

## rs-iterator-adaptor | Adaptor iterator lanjutan | fold, flat_map, enumerate, zip, dan chain. | 18 | rs-iteratorstd,rs-closure

map dan filter dari rs-koleksi baru permukaannya. Trait Iterator membawa belasan adaptor yang mengubah aliran nilai tanpa loop manual. Kunci utamanya satu: adaptor itu **malas** — tidak ada yang berjalan sampai iterator dikonsumsi for, collect, atau satu agregator.
```rust
fn main() {
    let harga = [10_000, 5_000, 4_000];
    let total = harga.iter().fold(0, |acc, h| acc + h);
    println!("{total}");

    let rak = vec![vec!["kopi", "teh"], vec!["roti"]];
    for nama in rak.iter().flat_map(|r| r.iter()) {
        println!("{}", nama.to_uppercase());
    }

    let menu = ["kopi", "teh", "roti"];
    for (i, nama) in menu.iter().enumerate() {
        println!("{}. {}", i + 1, nama);
    }
}
```
```out
19000
KOPI
TEH
ROTI
1. kopi
2. teh
3. roti
```
: fold :: Melipat seluruh aliran menjadi satu nilai; fold(0, |acc, x| acc + x) adalah sum versi umum.
: flat_map :: Petakan tiap unsur menjadi iterator, lalu ratakan seluruhnya jadi satu aliran.
: enumerate :: Pasangkan tiap unsur dengan indeksnya yang mulai dari 0.
: zip :: Pasangkan dua iterator unsur demi unsur; berhenti di iterator yang terpendek.
: chain :: Sambung dua iterator sejenis menjadi satu aliran berurutan.

! Kode map/filter tidak menghasilkan apa-apa | Iteratornya malas dan tidak pernah dikonsumsi | Tak ada collect, for, atau agregator di ujung rantai | Akhiri rantai dengan collect(), for, atau satu agregator seperti sum

?? rs-adaptor-lipat | isi | Lipat dengan fold | 20
Lengkapi supaya harga dijumlahkan dengan fold mulai dari 0.
```start
let total = harga.iter().___(0, |acc, h| acc + h);
```
```solve
let total = harga.iter().fold(0, |acc, h| acc + h);
```
~ .fold(0, |acc, h| acc + h) :: fold melipatnya mulai dari 0
* Adaptor pelipatnya bernama fold.

?? rs-adaptor-rata | tulis | Ratakan rak menu | 25
Variabel rak sudah berisi vec![vec!["kopi", "teh"], vec!["roti"]]. Tulis loop for yang meratakan rak dengan flat_map lalu mencetak tiap nama dengan huruf besar.
```start
let rak = vec![vec!["kopi", "teh"], vec!["roti"]];
// Tulis kodemu di bawah ini
```
```solve
let rak = vec![vec!["kopi", "teh"], vec!["roti"]];
for nama in rak.iter().flat_map(|r| r.iter()) {
    println!("{}", nama.to_uppercase());
}
```
~ .flat_map(|r| r.iter()) :: Tiap rak diratakan jadi satu aliran
~ nama.to_uppercase() :: Nama dicetak huruf besar
* flat_map menerima vektor dalam dan menjadikannya satu aliran nama.