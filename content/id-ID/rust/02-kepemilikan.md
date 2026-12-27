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
