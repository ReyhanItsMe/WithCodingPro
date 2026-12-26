# Mulai
## jv-apa | Apa itu Java | Bahasa, JVM, dan JDK dalam satu gambaran. | 6 | jv-mulai,jv-dukung
**Java** adalah bahasa pemrograman yang dipakai di server bank, toko online, sistem perusahaan, dan aplikasi Android. Program lama tetap berjalan di versi baru, jadi kode Java sering hidup belasan tahun.
### Dari tulisan ke program
```text
Main.java  --javac-->  Main.class  --java-->  program berjalan
(kode kamu)            (bytecode)             (di dalam JVM)
```
: JVM :: Mesin yang menjalankan bytecode. Ada untuk Windows, macOS, dan Linux, jadi satu program jalan di semuanya.
: JDK :: Paket lengkap untuk membuat program: kompiler, JVM, dan alat bantunya. Ini yang kamu pasang.
: Bytecode :: Bentuk antara yang dibaca JVM, bukan manusia.
JVM juga mengubah bagian yang sering dipakai menjadi kode mesin saat program berjalan. Karena itu server Java cepat setelah beberapa menit menyala.
### Versi mana?
Versi baru keluar setiap enam bulan. Versi **LTS** didukung bertahun-tahun, dan itulah yang dipakai perusahaan.
: Java 25 :: LTS terbaru. Dipakai di materi ini.
: Java 21, 17 :: LTS sebelumnya. Masih banyak ditemui di tempat kerja.
: Java 27 :: Paling baru pada akhir 2026, tetapi dukungannya hanya enam bulan.
### Java bukan JavaScript
Namanya mirip, isinya berbeda. JavaScript berjalan di peramban dan jenis nilainya bebas. Java dikompilasi dulu, dan jenis setiap nilai diperiksa sebelum program berjalan.
```java
void main() {
    int harga = "delapan belas ribu";
    IO.println(harga);
}
```
```out
Main.java:2: error: incompatible types: String cannot be converted to int
    int harga = "delapan belas ribu";
                ^
1 error
error: compilation failed
```
Program ini tidak pernah berjalan. Kompiler menolaknya, jadi pelanggan tidak sempat bertemu kesalahannya.
> Kode Java tidak dijalankan di dalam aplikasi ini. Semua keluaran berasal dari JDK 25 yang sebenarnya. Latihannya memeriksa tulisan kodemu.
?? jv-apa-jenis | perbaiki | Jenis yang cocok | 15
Kompiler menolak kode ini karena teks dimasukkan ke variabel angka. Perbaiki nilainya menjadi angka 18000.
```start
void main() {
    int harga = "18000";
    IO.println(harga);
}
```
```solve
void main() {
    int harga = 18000;
    IO.println(harga);
}
```
~ int harga = 18000; :: Nilainya berupa angka
* Angka ditulis tanpa tanda petik.
## jv-pasang | Memasang JDK dan editor | JDK 25, lalu VS Code atau IntelliJ. | 7 | jv-temurin,jv-vscode,jv-idea
Pasang **Temurin 25**, JDK gratis dari Eclipse Adoptium.
### Windows
```powershell
winget install EclipseAdoptium.Temurin.25.JDK
```
### macOS dan Linux
```bash
# macOS dengan Homebrew
brew install --cask temurin@25

# Ubuntu atau Debian yang sudah menyediakan paketnya
sudo apt install openjdk-25-jdk
```
Kalau paketnya belum ada, unduh pemasangnya dari adoptium.net. Buka terminal **baru**, lalu periksa:
```bash
java -version
javac -version
```
```out
openjdk version "25.0.5.1" 2026-11-17 LTS
OpenJDK Runtime Environment Temurin-25.0.5.1+2 (build 25.0.5.1+2-LTS)
OpenJDK 64-Bit Server VM Temurin-25.0.5.1+2 (build 25.0.5.1+2-LTS, mixed mode, sharing)
javac 25.0.5.1
```
Keduanya harus menampilkan angka yang sama. Kalau berbeda, ada dua JDK terpasang dan `PATH` menunjuk ke yang lama.
### Editor
: IntelliJ IDEA :: Paling lengkap untuk Java. Fitur dasarnya gratis.
: VS Code :: Pasang ekstensi "Extension Pack for Java". Lebih ringan untuk laptop dengan RAM kecil.
Keduanya menandai kesalahan jenis saat kamu mengetik, sebelum programnya dijalankan.
### JAVA_HOME
Beberapa alat, seperti Maven, mencari JDK lewat variabel `JAVA_HOME`. Isinya folder JDK, **bukan** folder `bin` di dalamnya.
```bash
export JAVA_HOME=/usr/lib/jvm/java-25-openjdk-amd64
```
! 'java' is not recognized as an internal or external command | Terminal tidak menemukan Java. | JDK belum terpasang, atau terminalnya dibuka sebelum pemasangan. | Tutup terminal, buka lagi, lalu coba `java -version`.
! error: release version 25 not supported | Kompilernya lebih tua dari yang diminta. | Masih memakai JDK lama. | Periksa `javac -version` dan `JAVA_HOME`.
?? jv-pasang-periksa | tulis | Periksa pemasangan | 10 | bash
Tulis dua perintah: tampilkan versi `java`, lalu versi `javac`.
```solve
java -version
javac -version
```
~ java -version :: Versi JVM
~ javac -version :: Versi kompiler
* Pilihannya sama: `-version`.
## jv-pertama | Program pertama | Menulis, menjalankan, dan mengenal dua bentuknya. | 7 | jv-512,jv-mulai
Buat file `Main.java`:
```java
void main() {
    IO.println("Halo, Kedai Sabrina!");
}
```
```out
Halo, Kedai Sabrina!
```
Jalankan dari foldernya:
```bash
java Main.java
```
: void main() :: Titik mulai program. `void` berarti tidak mengembalikan nilai.
: IO.println(...) :: Menampilkan satu baris. `IO.print` tidak pindah baris.
: { } :: Membungkus isi `main`.
: ; :: Wajib di akhir setiap pernyataan.
### Bentuk lengkap
Bentuk singkat tadi resmi sejak Java 25. Di proyek dan tutorial lain, kamu akan melihat bentuk lengkapnya:
```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Halo, Kedai Sabrina!");
    }
}
```
```out
Halo, Kedai Sabrina!
```
: public class Main :: Semua kode ada di dalam kelas. Pada bentuk singkat, kelas ini dibuatkan.
: static :: Bisa dipanggil tanpa membuat objek.
: String[] args :: Kata-kata tambahan dari terminal.
: System.out.println :: Sama dengan `IO.println`, dan ada di semua versi.
Materi ini memakai bentuk singkat supaya kamu fokus ke pelajarannya. Mulai bab proyek, kita memakai bentuk lengkap.
### Komentar
```java
// Satu baris.

/* Beberapa
   baris. */

/** Dokumentasi untuk method di bawahnya. Muncul di editor. */
String sapa(String nama) {
    return "Halo, " + nama;
}

void main() {
    IO.println(sapa("Budi"));
}
```
```out
Halo, Budi
```
> Bentuk singkat otomatis mengenal `List`, `Map`, dan isi `java.base` lainnya. Di kelas biasa, kamu perlu menulis `import` sendiri.
?? jv-pertama-halo | tulis | Sapaan pertama | 15
Tulis program lengkap dengan bentuk singkat yang menampilkan `Selamat pagi`.
```solve
void main() {
    IO.println("Selamat pagi");
}
```
~ void main() { :: Titik mulai program
~ IO.println("Selamat pagi"); :: Menampilkan sapaannya
* Mulai dengan `void main() { }`.
* Jangan lupa titik koma.
## jv-jshell | Mencoba di JShell | Coret-coret tanpa membuat file. | 5 | jv-jshell-doc
**JShell** menjalankan potongan Java satu per satu. Cocok untuk menjawab "hasilnya apa ya?".
```bash
jshell
```
```text
jshell> int harga = 18_000
harga ==> 18000

jshell> harga * 3
$2 ==> 54000

jshell> "kopi susu".toUpperCase()
$3 ==> "KOPI SUSU"
```
Titik koma boleh dihilangkan di sini. Hasil tanpa nama disimpan di `$2`, `$3`, dan seterusnya.
: /vars :: Semua variabel yang ada.
: /edit :: Membuka editor kecil.
: /open Main.java :: Memuat isi file.
: /reset :: Mulai dari awal.
: /exit :: Keluar.
Tekan Tab setelah titik untuk melihat semua method. Ketik `"kopi".` lalu Tab, dan daftarnya muncul.
> Pakai JShell untuk mencoba satu ide. Begitu kodenya lebih dari sepuluh baris, pindahkan ke file.
?? jv-jshell-coba | tulis | Hitung di JShell | 15
Tulis dua baris seperti di JShell, lengkap dengan titik koma: variabel `int jumlah` berisi `3`, lalu variabel `int total` berisi `jumlah` dikali `18_000`.
```solve
int jumlah = 3;
int total = jumlah * 18_000;
```
~ int jumlah = 3; :: Variabel jumlah
~ int total = jumlah * 18_000; :: Total dihitung dari jumlah
* Garis bawah di angka hanya memudahkan membaca.
## jv-baca-galat | Membaca pesan galat | Galat kompiler dan galat saat berjalan. | 7 | jv-mulai,jv-galat
Ada dua macam galat, dan cara membacanya berbeda.
### Galat kompiler
Program belum berjalan sama sekali.
```java
void main() {
    int stok = 5
    IO.println("Sisa " + stok);
}
```
```out
Main.java:2: error: ';' expected
    int stok = 5
                ^
1 error
error: compilation failed
```
: Main.java:2 :: Nama file dan nomor barisnya.
: ';' expected :: Yang diharapkan kompiler.
: ^ :: Letak persisnya.
Perbaiki galat **paling atas** dulu. Satu titik koma yang hilang bisa memunculkan banyak pesan lain di bawahnya.
### Galat saat berjalan
```java
int hargaPer(int total, int jumlah) {
    return total / jumlah;
}

void main() {
    IO.println("Mulai");
    IO.println(hargaPer(36_000, 0));
}
```
```out
Mulai
Exception in thread "main" java.lang.ArithmeticException: / by zero
	at Main.hargaPer(Main.java:2)
	at Main.main(Main.java:7)
```
Baris pertama menyebut jenis galat dan alasannya. Baris `at` adalah **jejaknya**: paling atas tempat kejadiannya, di bawahnya siapa yang memanggil.
1. Baca jenis dan pesannya.
2. Cari baris `at` pertama yang menyebut file **milikmu**.
3. Buka nomor barisnya.
4. Kalau ada `Caused by:`, baca yang paling bawah. Itu penyebab awalnya.
! error: cannot find symbol | Kompiler tidak mengenal nama itu. | Salah ketik, belum dibuat, atau lupa `import`. | Lihat baris `symbol:` untuk nama yang dicari.
! error: missing return statement | Ada jalan tanpa `return`. | Salah satu cabang tidak mengembalikan nilai. | Pastikan setiap cabang berakhir dengan `return` atau `throw`.
! error: reached end of file while parsing | File berakhir terlalu cepat. | Kurung kurawal penutup kurang. | Rapikan indentasi, lalu cocokkan setiap `{` dengan `}`.
?? jv-baca-galat-titik | perbaiki | Dua galat kecil | 20
Kompiler menyebut `';' expected` dan `cannot find symbol`. Perbaiki keduanya.
```start
void main() {
    int stok = 5
    IO.println("Sisa " + stock);
}
```
```solve
void main() {
    int stok = 5;
    IO.println("Sisa " + stok);
}
```
~ int stok = 5; :: Titik koma sudah ada
~ IO.println("Sisa " + stok); :: Nama variabelnya cocok
* Periksa akhir baris pertama.
* Bandingkan ejaan nama variabelnya.
