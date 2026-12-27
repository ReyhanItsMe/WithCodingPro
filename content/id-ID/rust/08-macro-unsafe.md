# Macro dan unsafe

## rs-macro | macro_rules!: macro deklaratif | Mendefinisikan macro deklaratif dengan fragmen dan pengulangan. | 18 | rs-makro,rs-makroref

Sebagian macro sudah kamu pakai sejak awal: println! dan vec! adalah macro. Kali ini kamu membuatnya sendiri dengan **macro_rules!** — definisi deklaratif yang diperluas kompiler sebelum pemeriksaan tipe, menerima token, bukan nilai.
```rust
macro_rules! sapa {
    ($nama:expr) => {
        println!("Halo, {}!", $nama)
    };
}

fn main() {
    sapa!("Budi");
}
```
```out
Halo, Budi!
```
$nama menangkap satu ekspresi karena jenisnya :expr. Pengulangan untuk banyak unsur ditulis dengan $(...),*:
```rust
macro_rules! keranjang {
    ($($nama:expr),+) => { vec![$($nama),+] };
}

fn main() {
    let menu = keranjang!["kopi", "teh", "roti"];
    println!("{}", menu.len());
}
```
```out
3
```
: macro_rules! :: Mendefinisikan macro; isinya pasangan pola $... dan hasil perluasannya.
: $nama:expr :: Fragmen menangkap token sesuai jenisnya: expr, ident, item, pat, type, stmt.
: $(...),* :: Pengulangan: pola di dalam $(...) dengan pemisah setelah kurung tutup; * berarti nol atau lebih, + berarti satu atau lebih.
: hygiene :: Variabel lokal yang dibuat macro tidak bocor ke kode pemanggilnya.
: vs fungsi :: Macro tidak punya tipe dan argumennya tidak dievaluasi lebih dulu; itulah sebabnya println! bebas bentuk argumennya.

! no rules expected the token di makro | Argumen macro tidak cocok dengan pola mana pun | Jenis fragmen atau pemisahnya salah, misalnya lupa koma antar-unsur | Periksa jenis fragmen dan pemisah pada definisi dan pemanggilannya

?? rs-macro-fragmen | isi | Isi jenis fragmen | 20
Lengkapi supaya $nama menangkap satu ekspresi.
```start
macro_rules! sapa {
    ($nama:___) => { println!("Halo, {}!", $nama) };
}
```
```solve
macro_rules! sapa {
    ($nama:expr) => { println!("Halo, {}!", $nama) };
}
```
~ $nama:expr :: Fragmennya jenis expr
* Nama diikuti :expr untuk menangkap ekspresi.

?? rs-macro-tulis | tulis | Macro dua_kali | 25
Tulis macro_rules! bernama dua_kali yang menerima satu ekspresi $x dan menghasilkan $x + $x.
```start
// Tulis kodemu di bawah ini
```
```solve
macro_rules! dua_kali {
    ($x:expr) => { $x + $x };
}
```
~ macro_rules! dua_kali :: Macro-nya bernama dua_kali
~ ($x:expr) => { $x + $x }; :: Pola dan hasilnya benar
* Satu lengan macro: pola ($x:expr), lalu panah ke $x + $x.

## rs-macro-derive | Macro prosedural dan derive | Atribut derive dan tiga jenis macro prosedural di crate khusus. | 15 | rs-procmakro,rs-makro,rs-debug

Tidak semua macro deklaratif. **Macro prosedural** adalah fungsi sungguhan yang menerima TokenStream dan harus hidup di crate khusus proc-macro. Yang paling sering kamu temui adalah **derive macro** — #[derive(Debug)] dari materi trait bawaan adalah salah satunya.
```rust
#[derive(Debug, Clone)]
struct Produk { nama: String, harga: u32 }

fn main() {
    println!("{:?}", Produk { nama: "Kopi".into(), harga: 18_000 });
}
```
```out
Produk { nama: "Kopi", harga: 18000 }
```
Di dalam crate proc-macro, derive ditulis sebagai fungsi yang mengembalikan TokenStream:
```rust
// crate proc-macro milikmu sendiri
use proc_macro::TokenStream;

#[proc_macro_derive(Daftar)]
pub fn daftar_derive(_item: TokenStream) -> TokenStream {
    TokenStream::new()
}
```
: derive :: Menghasilkan impl trait dari definisi struct atau enum-mu, seperti Debug dan Clone.
: attribute macro :: Menempel pada item dan mengubahnya; #[tokio::main] dan #[instrument] contohnya.
: function-like :: Dipanggil seperti fungsi; format_args! dan query! di SQLx adalah contohnya.
: proc-macro crate :: Harus crate terpisah dengan proc-macro = true; ia berjalan di kompiler, bukan di programmu.

! cannot find derive macro Daftar | Derive proseduralnya tak ditemukan | Crate pemakai dan crate proc-macro dicampur, atau crate-nya bukan proc-macro | Pisahkan crate proc-macro dan dependensikan dari crate pemakai

?? rs-proc-true | isi | Tandai crate proc-macro | 20
Lengkapi Cargo.toml supaya crate ini dikenali sebagai crate proc-macro.
```start
[lib]
proc-macro = ___
```
```solve
[lib]
proc-macro = true
```
~ proc-macro = true :: Crate ini crate proc-macro
* Tandanya proc-macro = true di bawah [lib].

?? rs-derive-besar | perbaiki | Nama derive harus persis | 20
Derive ini gagal karena namanya huruf kecil semua. Betulkan menjadi nama trait yang benar.
```start
#[derive(debug)]
struct Produk { nama: String }
```
```solve
#[derive(Debug)]
struct Produk { nama: String }
```
~ #[derive(Debug)] :: Nama derive yang benar
!~ #[derive(debug)] :: Huruf kecilnya dibuang
* Identitas derive peka huruf besar-kecil: Debug.

## rs-unsafe | unsafe: raw pointer dan FFI dasar | Lima kemampuan unsafe, raw pointer, dan memanggil fungsi C. | 20 | rs-unsafe,rs-ffi,rs-borrow

Rust aman adalah sebab utama bahasa ini dipilih. Tetapi ada situasi yang tidak bisa dijangkau kompiler: memanggil pustaka C, membaca alamat memori perangkat, atau algoritme yang invariantnya kamu jamin sendiri. Untuk itu ada **unsafe** — blok kecil tempat kamu mengambil alih tanggung jawab.
```rust
fn main() {
    let stok = [10, 20, 30];
    let kedua = &stok[1] as *const i32;
    unsafe {
        println!("isi kedua: {}", *kedua);
    }
}
```
```out
isi kedua: 20
```
Di dalam blok unsafe kamu boleh melakukan lima hal yang dilarang di kode aman: dereferensi raw pointer, memanggil fungsi unsafe, memutasi static mut, mengimplementasikan trait unsafe, dan mengakses field union. Aturan pinjaman dan kepemilikan tetap berlaku di luar itu.
Memanggil C ditulis dengan extern "C", jembatan stringnya CString:
```rust
use std::ffi::{c_char, CString};

extern "C" {
    fn strlen(s: *const c_char) -> usize;
}

fn panjang(teks: &str) -> usize {
    let c = CString::new(teks).unwrap();
    unsafe { strlen(c.as_ptr()) }
}
```
: *const dan *mut :: Raw pointer; membuatnya aman, membacanya butuh blok unsafe.
: extern "C" :: Deklarasi fungsi dari bahasa lain dengan konvensi panggil C.
: CString dan CStr :: Jembatan antara String Rust dan teks berakhir nol milik C.
: tanggung jawabmu :: Invariant seperti pointer ini valid tidak lagi diperiksa kompiler di dalam unsafe.

! Hasil program berubah-ubah setelah unsafe | Terjadi undefined behavior, apa pun bisa terjadi | Pointer menggantung atau invariant yang dilanggar programmer | Kecilkan blok unsafe sekecil mungkin dan dokumentasikan invariantnya

?? rs-unsafe-blok | isi | Buka blok unsafe | 20
Variabel penunjuk berisi *const i32 sudah ada di konteks. Lengkapi supaya isinya dibaca lewat dereferensi di dalam blok unsafe.
```start
let isi = unsafe { ___ *penunjuk };
```
```solve
let isi = unsafe { *penunjuk };
```
~ unsafe { *penunjuk } :: Dereferensi di dalam blok unsafe
* Baca isinya dengan * tepat di dalam kurung kurawal unsafe.

?? rs-unsafe-alamat | tulis | Ambil alamat sebagai raw pointer | 25
Stok seperti pada contoh sudah dideklarasikan di baris pertama. Tulis satu baris yang menyimpan alamat unsur kedua sebagai raw pointer *const i32 ke variabel mentah.
```start
let stok = [10, 20, 30];
// Tulis kodemu di bawah ini
```
```solve
let stok = [10, 20, 30];
let mentah = &stok[1] as *const i32;
```
~ let mentah = &stok[1] as *const i32; :: Alamat unsur kedua jadi *const i32
* Ambil referensinya lalu corotkan (cast) dengan as *const i32.
