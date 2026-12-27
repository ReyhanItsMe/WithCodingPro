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
