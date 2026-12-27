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

## rs-if-ekspresi | If sebagai ekspresi | if dan else if sebagai ekspresi penghasil nilai. | 15 | rs-alur,rs-book

Di banyak bahasa, if adalah statement: ia hanya menjalankan cabang. Di Rust if adalah **ekspresi**: setiap cabang menghasilkan nilai, dan nilai terakhir tanpa titik koma adalah hasil keseluruhan. Bentuknya sama dengan nilai kembali fungsi di materi sebelumnya.
```rust
fn main() {
    let stok = 3;
    let status = if stok == 0 {
        "habis"
    } else if stok <= 5 {
        "menipis"
    } else {
        "aman"
    };
    println!("{status}");
}
```
```out
menipis
```
: if sebagai nilai :: Cabang bloknya menghasilkan nilai; tanpa titik koma di akhir blok.
: else if :: Rantai kondisi diperiksa dari atas ke bawah.
: tipe cabang sama :: Semua cabang wajib menghasilkan tipe yang sama, kalau tidak kena E0308.
: kondisi harus bool :: Syarat if harus bool murni; angka tidak otomatis menjadi true.

! E0308: if and else have incompatible types | Cabang-cabangnya menghasilkan tipe berbeda | Satu cabang mengembalikan teks, cabang lain angka | Samakan tipe semua cabang, misalnya pakai format! untuk teks

?? rs-if-label | isi | Label dari if | 20
Lengkapi supaya label terisi "lulus" bila nilai mencapai 60, dan "belum" selain itu. Semua cabang if wajib menghasilkan tipe yang sama.
```start
let label = if nilai >= 60 { "lulus" } ___ { "belum" };
```
```solve
let label = if nilai >= 60 { "lulus" } else { "belum" };
```
~ } else { :: Cabang satunya memakai else
* Kata penghubung cabangnya else.

?? rs-if-status | tulis | Tentukan status stok | 25
Tulis fungsi status yang menerima stok bertipe i32. Kembalikan "habis" bila stok 0, "menipis" bila sampai 5, selainnya "aman" — semuanya sebagai nilai if, tanpa variabel antara.
```start
// Tulis kodemu di bawah ini
```
```solve
fn status(stok: i32) -> &'static str {
    if stok == 0 { "habis" } else if stok <= 5 { "menipis" } else { "aman" }
}
```
~ if stok == 0 { "habis" } :: Stok nol berarti habis
~ "menipis" :: Batas menipis sampai lima
~ "aman" :: Sisanya aman
* Jadikan rantai if badan fungsi; biarkan ia menjadi nilai akhirnya.

## rs-loop-while | Loop, while, dan label loop | loop dengan break membawa nilai, while, dan label loop. | 18 | rs-alur

Dua alat perulangan lagi: `loop` yang berjalan terus sampai `break`, dan `while` yang memeriksa kondisi di setiap putaran.
```rust
fn main() {
    let mut n = 2;
    let ketemu = loop {
        if n % 7 == 0 { break n; }
        n += 1;
    };
    println!("{ketemu}");
}
```
```out
7
```
```rust
fn main() {
    let mut n = 3;
    while n > 0 {
        println!("{n}");
        n -= 1;
    }
    println!("selesai");
}
```
```out
3
2
1
selesai
```
: loop :: Berputar tanpa henti sampai ada break yang tercapai.
: break nilai :: break n menjadikan n nilai loop-nya; ini khusus loop, bukan while atau for.
: while :: Kondisi diperiksa dulu; putarannya bisa langsung nol kali bila awalnya sudah salah.
: label loop :: Tanda 'luar: di depan loop untuk keluar dari loop dalam, sekaligus membawa nilai pulang.

Loop bersarang memakai label supaya satu break bisa keluar dua lapisan sekaligus:
```rust
fn main() {
    let hasil = 'cari: loop {
        for n in 2..50 {
            if n % 6 == 0 && n % 8 == 0 { break 'cari n; }
        }
        break 0;
    };
    println!("{hasil}");
}
```
```out
24
```

! Program berjalan tanpa akhir | loop tidak pernah mencapai break | Kondisi keluarnya tidak pernah benar | Tulis break di dalam if yang pasti tercapai, atau pakai while

?? rs-loop-nilai | isi | Break membawa nilai | 20
Variabel n sudah berisi 2. Lengkapi kondisi supaya loop berhenti saat n mencapai 7 dan menghasilkan n lewat break.
```start
let mut n = 2;
let ketemu = loop {
    if n == ___ { break n; }
    n += 1;
};
```
```solve
let mut n = 2;
let ketemu = loop {
    if n == 7 { break n; }
    n += 1;
};
```
~ if n == 7 { break n; } :: Berhenti di tujuh sambil membawa nilainya
* Loop berhenti saat n sama dengan 7.

?? rs-loop-label | perbaiki | Keluar langsung dari loop dalam | 20
Perulangan bersarang ini dimaksudkan berhenti total begitu barang mencapai 2, tetapi break biasa hanya keluar dari loop barang dalam. Pakai label loop luar.
```start
'luar: loop {
    for barang in 1..=3 {
        if barang == 2 { break; }
        println!("{barang}");
    }
}
```
```solve
'luar: loop {
    for barang in 1..=3 {
        if barang == 2 { break 'luar; }
        println!("{barang}");
    }
}
```
~ break 'luar; :: Keluar dari loop berlabel luar
!~ break; :: break polos dibuang
* Label ditulis di depan break untuk keluar dua lapisan.

## rs-for-range | for dan range | for di atas range dan koleksi, termasuk .rev(). | 15 | rs-alur,rs-vec

Cara paling idiomatik mengulang dalam Rust adalah **for** di atas range atau iterator: kompiler yang mengatur indeksnya, jadi tidak ada kesalahan batas seperti menghitung manual.
```rust
fn main() {
    for n in 1..=3 {
        println!("rak {n}");
    }
    let menu = ["kopi", "teh"];
    for nama in &menu {
        println!("{}", nama.to_uppercase());
    }
}
```
```out
rak 1
rak 2
rak 3
KOPI
TEH
```
: 1..5 :: Dari 1 sampai sebelum 5; angka 5 tidak ikut.
: 1..=5 :: Dari 1 sampai 5; angka 5 ikut.
: &vec :: Meminjam tiap unsur sebagai referensi; vec asalnya tetap utuh setelah loop.
: vec :: Memindahkan tiap unsur; vec habis setelah loop selesai.

Range mundur seperti `5..1` **tidak menghasilkan apa-apa** dan tidak error. Untuk menghitung mundur, balik rangenya dengan `.rev()`: `(1..=5).rev()`.

! Loop tidak mencetak apa-apa | Rangenya kosong sejak awal | 5..1 berjalan mundur secara kosong | Tulis (1..=5).rev() untuk mundur yang nyata

?? rs-for-inklusif | isi | Range inklusif | 20
Lengkapi supaya perulangan mencakup 3 juga, bukan berhenti sebelum 3.
```start
for n in 1___3 {
    println!("{n}");
}
```
```solve
for n in 1..=3 {
    println!("{n}");
}
```
~ for n in 1..=3 { :: Rentangnya inklusif sampai 3
* Tanda inklusifnya ..= bukan ...

?? rs-for-total | tulis | Jumlahkan satu sampai empat | 25
Tulis kode yang memakai for untuk menjumlahkan bilangan 1 sampai 4 ke variabel total, lalu mencetak totalnya.
```start
// Tulis kodemu di bawah ini
```
```solve
let mut total = 0;
for n in 1..=4 {
    total += n;
}
println!("{total}");
```
~ for n in 1..=4 { :: Rentang satu sampai empat
~ total += n; :: Setiap bilangan ditambahkan
~ println!("{total}") :: Total dicetak di akhir
