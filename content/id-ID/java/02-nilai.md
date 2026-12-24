# Nilai dan variabel
## jv-variabel | Variabel dan jenis dasar | int, long, double, boolean, char, dan var. | 7 | jv-dasar,jv-primitif
Setiap variabel punya jenis, dan jenisnya tidak pernah berubah.
```java
void main() {
    int stok = 12;
    long pendapatan = 4_500_000_000L;
    double beratKg = 0.25;
    boolean buka = true;
    char ukuran = 'L';
    String nama = "Kopi Susu";
    var meja = 7;

    stok = stok - 2;
    IO.println(nama + " " + ukuran + ", sisa " + stok);
    IO.println(pendapatan + " " + beratKg + " " + buka + " " + meja);
}
```
```out
Kopi Susu L, sisa 10
4500000000 0.25 true 7
```
: int :: Bilangan bulat sampai sekitar 2,1 miliar.
: long :: Bilangan bulat yang jauh lebih besar. Tambahkan `L` di akhir angkanya.
: double :: Bilangan pecahan.
: boolean :: `true` atau `false`.
: char :: Satu huruf, dengan petik tunggal.
: String :: Teks, dengan petik ganda.
: var :: Jenisnya ditebak dari nilai awal. Tetap tidak bisa berubah.
### Nilai yang tidak berubah
```java
void main() {
    final int KAPASITAS = 40;
    KAPASITAS = 50;
}
```
```out
Main.java:3: error: cannot assign a value to final variable KAPASITAS
    KAPASITAS = 50;
    ^
1 error
error: compilation failed
```
`final` mencegah variabel diisi ulang. Pakai untuk nilai yang memang tetap.
### Nama
Variabel dan method memakai `camelCase`, kelas memakai `PascalCase`, dan tetapan memakai `HURUF_BESAR`. Seluruh dunia Java mengikuti aturan ini.
?? jv-variabel-menu | tulis | Data satu menu | 15
Buat tiga variabel di dalam `main`: `String nama` berisi `"Teh"`, `int harga` berisi `10000`, dan `boolean ada` berisi `true`.
```solve
void main() {
    String nama = "Teh";
    int harga = 10000;
    boolean ada = true;
}
```
~ String nama = "Teh"; :: Nama berupa teks
~ int harga = 10000; :: Harga berupa bilangan bulat
~ boolean ada = true; :: Ketersediaan berupa boolean
* `String` diawali huruf besar, `int` dan `boolean` tidak.
## jv-angka | Berhitung | Pembagian bulat, sisa bagi, dan luapan. | 7 | jv-operator,jv-math
```java
void main() {
    IO.println(7 / 2);
    IO.println(7 / 2.0);
    IO.println(7 % 2);
    IO.println(2 + 3 * 4);

    int jumlah = 5;
    jumlah += 3;
    jumlah++;
    IO.println(jumlah);
    IO.println(Math.max(3, 9) + " " + Math.round(2.6) + " " + Math.ceilDiv(10, 4));
}
```
```out
3
3.5
1
14
9
9 3 3
```
: 7 / 2 :: Dua bilangan bulat menghasilkan bilangan bulat. Pecahannya dibuang.
: % :: Sisa pembagian. `n % 2 == 0` berarti genap.
: ++ :: Menambah satu.
: Math.ceilDiv :: Membagi lalu membulatkan ke atas. Cocok untuk menghitung jumlah halaman.
### Angka yang meluap
```java
void main() {
    int terbesar = Integer.MAX_VALUE;
    IO.println(terbesar);
    IO.println(terbesar + 1);
    IO.println(1_000_000 * 3_000);
    IO.println(1_000_000L * 3_000);
}
```
```out
2147483647
-2147483648
-1294967296
3000000000
```
Tidak ada galat. Nilainya diam-diam berputar ke minus. Pakai `long` untuk uang dan hitungan besar.
### Menolak luapan
```java
void main() {
    IO.println(Math.multiplyExact(1_000_000, 3_000));
}
```
```out
Exception in thread "main" java.lang.ArithmeticException: integer overflow
	at java.base/java.lang.Math.multiplyExact(Math.java:996)
	at Main.main(Main.java:2)
```
`addExact` dan `multiplyExact` menghentikan program daripada menyimpan angka yang salah.
?? jv-angka-rata | perbaiki | Rata-rata yang benar | 20
Rata-rata `7` dan `8` seharusnya `7.5`, tetapi hasilnya `7.0`. Ubah pembaginya menjadi `2.0`.
```start
double rata(int a, int b) {
    return (a + b) / 2;
}
```
```solve
double rata(int a, int b) {
    return (a + b) / 2.0;
}
```
~ (a + b) / 2.0 :: Dibagi dengan pecahan
* Dua bilangan bulat menghasilkan bilangan bulat, walaupun hasilnya disimpan di `double`.
## jv-uang | Menghitung uang | Kenapa bukan double, dan kapan BigDecimal. | 6 | jv-bigdecimal
```java
void main() {
    IO.println(0.1 + 0.2);
    IO.println(1.1 * 3);
}
```
```out
0.30000000000000004
3.3000000000000003
```
`double` menyimpan pecahan sebagai pendekatan. Selisih kecilnya menumpuk, dan laporan keuangan jadi tidak cocok.
### Pilihan pertama: long
Rupiah tidak memakai sen, jadi simpan sebagai bilangan bulat.
```java
void main() {
    long harga = 18_000;
    long subtotal = harga * 3;
    long pajak = subtotal * 11 / 100;
    IO.println(subtotal + pajak);
}
```
```out
59940
```
Kalikan dulu, baru bagi. Kalau dibalik, `11 / 100` menghasilkan 0.
### Kalau perlu pecahan tepat: BigDecimal
```java
void main() {
    var kurs = new BigDecimal("16250.75");
    var dolar = new BigDecimal("12.99");
    BigDecimal rupiah = kurs.multiply(dolar).setScale(0, RoundingMode.HALF_UP);
    IO.println(rupiah);
    IO.println(new BigDecimal(0.1));
}
```
```out
211097
0.1000000000000000055511151231257827021181583404541015625
```
Buat `BigDecimal` dari **teks**. Kalau dari `double`, pendekatannya ikut terbawa, seperti baris terakhir.
: setScale :: Menentukan jumlah angka di belakang koma dan cara membulatkannya.
: compareTo :: Pakai ini untuk membandingkan. `equals` menganggap `2.0` dan `2.00` berbeda.
?? jv-uang-diskon | tulis | Potongan persen | 20
Tulis method `long potong(long harga, int persen)` yang mengembalikan harga setelah dipotong. Kalikan dulu, baru bagi 100.
```solve
long potong(long harga, int persen) {
    return harga - harga * persen / 100;
}
```
~ long potong(long harga, int persen) { :: Bentuk methodnya benar
~ harga * persen / 100 :: Dikalikan sebelum dibagi
~ harga - :: Mengurangi harga awal
* Potongannya `harga * persen / 100`.
## jv-teks | Bekerja dengan teks | Method String, membandingkan, dan menggabung. | 8 | jv-string,jv-api-string
```java
void main() {
    String s = "  Kopi Susu  ";
    IO.println("[" + s.strip() + "]");
    IO.println(s.strip().toLowerCase());
    IO.println(s.strip().length());

    String kode = "KOPI-017";
    IO.println(kode.startsWith("KOPI") + " " + kode.contains("17"));
    IO.println(kode.substring(5) + " " + kode.charAt(0) + " " + kode.indexOf("-"));
    IO.println(kode.replace("-", "/"));
    IO.println(Arrays.toString("kopi,teh,roti".split(",")));
    IO.println(String.join(" + ", "kopi", "teh"));
    IO.println("=".repeat(10) + " " + "   ".isBlank());
}
```
```out
[Kopi Susu]
kopi susu
9
true true
017 K 4
KOPI/017
[kopi, teh, roti]
kopi + teh
========== true
```
Indeks dimulai dari 0. `substring(5)` berarti dari huruf keenam sampai habis.
### Teks tidak bisa diubah
```java
void main() {
    String nama = "kopi";
    nama.toUpperCase();
    IO.println(nama);
    nama = nama.toUpperCase();
    IO.println(nama);
}
```
```out
kopi
KOPI
```
Setiap method menghasilkan teks **baru**. Simpan hasilnya, atau hilang begitu saja.
### Membandingkan
```java
void main() {
    String a = "kopi";
    String b = new String("kopi");
    IO.println(a == b);
    IO.println(a.equals(b));
    IO.println("KOPI".equalsIgnoreCase(a));
    IO.println("apel".compareTo("kopi") < 0);
}
```
```out
false
true
true
true
```
Untuk objek, `==` bertanya apakah keduanya benda yang **sama di memori**. `equals` bertanya apakah **isinya** sama. Ini kesalahan pemula yang paling sering di Java.
> `==` kadang tampak benar karena teks yang ditulis langsung di kode dipakai bersama. Teks dari pengguna atau database tidak begitu, jadi kesalahannya baru muncul di sana.
?? jv-teks-bersih | tulis | Merapikan kode voucher | 25
Tulis method `String rapikan(String kode)`: buang spasi di tepi dengan `strip`, lalu jadikan huruf besar.
```solve
String rapikan(String kode) {
    return kode.strip().toUpperCase();
}
```
~ String rapikan(String kode) { :: Bentuk methodnya benar
~ .strip() :: Membuang spasi di tepi
~ .toUpperCase() :: Menjadi huruf besar
~ return kode :: Hasilnya dikembalikan
* Method teks bisa disambung dengan titik.
## jv-format | Menyusun teks | formatted, blok teks, dan StringBuilder. | 7 | jv-blok-teks,jv-formatter,jv-sb
### Mengisi pola
```java
void main() {
    IO.println("%s x%d".formatted("Kopi", 2));
    IO.println("%-10s|%6d|".formatted("Kopi", 18000));
    IO.println("%.2f %05d %d%%".formatted(3.14159, 42, 10));
    var id = Locale.of("id", "ID");
    IO.println(String.format(id, "Rp%,d", 1_250_000));
}
```
```out
Kopi x2
Kopi      | 18000|
3.14 00042 10%
Rp1.250.000
```
: %s :: Teks atau objek apa pun.
: %d :: Bilangan bulat. `%,d` memberi pemisah ribuan.
: %.2f :: Pecahan dengan dua angka di belakang koma.
: %-10s :: Rata kiri, lebar 10. Tanpa minus berarti rata kanan.
: Locale :: Indonesia memakai titik untuk ribuan.
### Blok teks
```java
void main() {
    String json = """
        {
          "nama": "%s",
          "harga": %d
        }
        """.formatted("Kopi", 18000);
    IO.print(json);
}
```
```out
{
  "nama": "Kopi",
  "harga": 18000
}
```
Diawali dan diakhiri tiga tanda petik. Spasi di kiri yang sama untuk semua baris dibuang otomatis.
### Menggabung banyak potongan
```java
void main() {
    var struk = new StringBuilder();
    for (int i = 1; i <= 3; i++) {
        struk.append("Baris ").append(i).append('\n');
    }
    struk.setLength(struk.length() - 1);
    IO.println(struk.toString());
}
```
```out
Baris 1
Baris 2
Baris 3
```
Di dalam perulangan, `+` membuat teks baru setiap kali. `StringBuilder` menambah ke tempat yang sama, jadi jauh lebih cepat untuk ribuan potongan.
! java.util.IllegalFormatConversionException: d != java.lang.String | Tanda formatnya tidak cocok dengan nilainya. | `%d` diberi teks. | Pakai `%s` untuk teks, `%d` untuk bilangan bulat, `%f` untuk pecahan.
?? jv-format-struk | isi | Baris struk | 20
Lengkapi supaya nama rata kiri selebar 12, dan harga berupa bilangan bulat rata kanan selebar 8.
```start
String baris(String nama, long harga) {
    return "%___s%___d".formatted(nama, harga);
}
```
```solve
String baris(String nama, long harga) {
    return "%-12s%8d".formatted(nama, harga);
}
```
~ "%-12s%8d" :: Lebar dan arahnya benar
* Rata kiri memakai tanda minus.
## jv-ubah | Mengubah jenis | Teks ke angka, angka ke teks, dan cast. | 6 | jv-primitif,jv-api-integer
```java
void main() {
    int jumlah = Integer.parseInt("12");
    long besar = Long.parseLong("4500000000");
    double berat = Double.parseDouble("0.25");
    String teks = String.valueOf(jumlah);
    IO.println(jumlah + 1);
    IO.println(teks + 1);
    IO.println(besar + " " + berat);
}
```
```out
13
121
4500000000 0.25
```
`jumlah + 1` menghitung, `teks + 1` menyambung. Kalau salah satu sisi `+` berupa teks, hasilnya teks.
### Melebar dan menyempit
```java
void main() {
    int kecil = 300;
    long lebar = kecil;
    double pecahan = kecil;
    IO.println(lebar + " " + pecahan);

    IO.println((int) 9.99);
    IO.println((byte) 300);
    IO.println((char) ('A' + 2));
}
```
```out
300 300.0
9
44
C
```
: Melebar :: `int` ke `long` aman, jadi otomatis.
: Menyempit :: Bisa kehilangan isi, jadi kamu harus menulis `(int)` sebagai tanda sadar.
`(int)` membuang pecahan, tidak membulatkan. `(byte) 300` menghasilkan angka yang sama sekali lain.
! java.lang.NumberFormatException: For input string: "12a" | Teksnya bukan angka. | Ada huruf, spasi, atau titik ribuan di dalamnya. | Panggil `strip()`, dan tangkap galatnya kalau teksnya dari pengguna.
?? jv-ubah-jumlah | perbaiki | Menjumlah, bukan menyambung | 20
`tambah("2", "3")` menghasilkan `23`. Ubah keduanya menjadi angka supaya hasilnya `5`.
```start
int tambah(String a, String b) {
    return Integer.parseInt(a + b);
}
```
```solve
int tambah(String a, String b) {
    return Integer.parseInt(a) + Integer.parseInt(b);
}
```
~ Integer.parseInt(a) :: a diubah sendiri
~ + Integer.parseInt(b) :: b diubah sendiri, lalu dijumlahkan
* Ubah dulu masing-masing, baru jumlahkan.
## jv-null | Nilai kosong | null, NullPointerException, dan pembungkus angka. | 7 | jv-npe,jv-objects
`null` berarti "tidak menunjuk ke objek apa pun". Memanggil method padanya menghentikan program.
```java
record Pelanggan(String nama, String telepon) {}

void main() {
    var p = new Pelanggan("Budi", null);
    IO.println(p.nama().length());
    IO.println(p.telepon().length());
}
```
```out
4
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.length()" because the return value of "Main$Pelanggan.telepon()" is null
	at Main.main(Main.java:6)
```
Pesannya menyebut persis apa yang kosong. Baca dulu sebelum menebak.
### Bertahan dari null
```java
String tampil(String telepon) {
    if (telepon == null) return "belum diisi";
    return telepon;
}

void main() {
    String kosong = null;
    IO.println(tampil(kosong));
    IO.println(Objects.requireNonNullElse(kosong, "-"));
    IO.println("admin".equals(kosong));
}
```
```out
belum diisi
-
false
```
Periksa `null` di **pintu masuk**, misalnya saat data dibuat. Kode di dalam tidak perlu ragu lagi.
### Pembungkus
`int` tidak bisa `null`, tetapi `Integer` bisa. `Integer` dipakai di koleksi seperti `List<Integer>`.
```java
void main() {
    Integer a = 1000, b = 1000;
    IO.println(a == b);
    IO.println(a.equals(b));
    Integer stok = null;
    int sisa = stok;
}
```
```out
false
true
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because "<local3>" is null
	at Main.main(Main.java:6)
```
`Integer` adalah objek, jadi bandingkan dengan `equals`. Mengubah `Integer` yang `null` menjadi `int` juga menghentikan program.
> Pakai `int`, `long`, dan `double` kecuali memang butuh `null` atau koleksi.
?? jv-null-sapa | tulis | Sapaan yang aman | 25
Tulis method `String sapa(String nama)`. Kalau `nama` bernilai `null`, kembalikan `"Halo, tamu"`. Selain itu, kembalikan `"Halo, "` ditambah namanya.
```solve
String sapa(String nama) {
    if (nama == null) return "Halo, tamu";
    return "Halo, " + nama;
}
```
~ String sapa(String nama) { :: Bentuk methodnya benar
~ nama == null :: Memeriksa nilai kosong
~ "Halo, tamu" :: Sapaan untuk yang kosong
~ "Halo, " + nama :: Sapaan dengan nama
* Untuk `null`, `==` memang cara yang benar.
