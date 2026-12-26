# Kelas dan objek
## jv-objek-pertama | Kelas pertama | Cetakan, objek, isian, dan konstruktor. | 8 | jv-kelas
**Kelas** adalah cetakan. **Objek** adalah hasil cetakannya. Data dan perilakunya dijadikan satu.
```java
class Menu {
    String nama;
    int stok;

    Menu(String nama, int stok) {
        this.nama = nama;
        this.stok = stok;
    }

    void jual(int jumlah) {
        stok -= jumlah;
    }

    String info() {
        return nama + ", sisa " + stok;
    }
}

void main() {
    var kopi = new Menu("Kopi", 5);
    var teh = new Menu("Teh", 9);
    kopi.jual(2);
    IO.println(kopi.info());
    IO.println(teh.info());
}
```
```out
Kopi, sisa 3
Teh, sisa 9
```
: String nama; :: **Isian** (*field*). Setiap objek punya salinannya sendiri.
: Menu(...) :: **Konstruktor**. Dijalankan saat `new`. Namanya sama dengan kelas, tanpa jenis kembali.
: this.nama :: Isian milik objek ini. Tanpa `this`, yang dimaksud parameternya.
Menjual kopi tidak mengubah teh, karena keduanya objek yang berbeda.
### Dua nama, satu objek
```java
class Meja {
    int tamu;
}

void main() {
    var a = new Meja();
    var b = a;
    b.tamu = 4;
    IO.println(a.tamu + " " + (a == b));
}
```
```out
4 true
```
`b = a` tidak menyalin mejanya. Variabel objek hanya menunjuk ke benda yang sama.
### Konstruktor bawaan
`Meja` tidak punya konstruktor, jadi Java membuatkan yang kosong. Begitu kamu menulis satu, yang bawaan hilang.
! error: constructor Menu in class Menu cannot be applied to given types | Isi `new` tidak cocok dengan konstruktornya. | Parameter kurang, lebih, atau urutannya terbalik. | Bandingkan baris `required:` dan `found:` di pesannya.
?? jv-objek-pertama-meja | tulis | Kelas Meja | 30
Tulis kelas `Meja` dengan isian `int nomor` dan `int tamu`. Konstruktornya menerima `int nomor` dan menyimpannya. Tambahkan method `void duduk(int jumlah)` yang menambah `tamu`.
```solve
class Meja {
    int nomor;
    int tamu;

    Meja(int nomor) {
        this.nomor = nomor;
    }

    void duduk(int jumlah) {
        tamu += jumlah;
    }
}
```
~ class Meja { :: Kelasnya ada
~ Meja(int nomor) { :: Konstruktor menerima nomor
~ this.nomor = nomor; :: Nomor disimpan di objek
~ void duduk(int jumlah) { :: Method duduk
~ tamu += jumlah; :: Tamu bertambah
* Konstruktor tidak punya `void`.
## jv-kapsul | Menjaga isi objek | private, method, dan aturan yang selalu benar. | 7 | jv-kelas,jv-akses
Di pelajaran sebelumnya, siapa pun bisa menulis `kopi.stok = -100`. Kelas yang baik tidak mengizinkannya.
```java
class Menu {
    private final String nama;
    private int stok;

    Menu(String nama, int stok) {
        if (stok < 0) throw new IllegalArgumentException("Stok tidak boleh minus");
        this.nama = nama;
        this.stok = stok;
    }

    boolean jual(int jumlah) {
        if (jumlah <= 0 || jumlah > stok) return false;
        stok -= jumlah;
        return true;
    }

    int stok() {
        return stok;
    }
}

void main() {
    var kopi = new Menu("Kopi", 5);
    IO.println(kopi.jual(3) + " " + kopi.stok());
    IO.println(kopi.jual(9) + " " + kopi.stok());
}
```
```out
true 2
false 2
```
Satu-satunya jalan mengurangi stok adalah `jual`, jadi stok **tidak mungkin** minus. Ini disebut **enkapsulasi**.
### Siapa boleh melihat
: private :: Hanya kelas ini.
: (tanpa kata) :: Kelas dalam paket yang sama.
: protected :: Paket yang sama, ditambah kelas turunannya.
: public :: Semua orang.
Mulai dari `private`. Membuka belakangan mudah, menutup belakangan merusak kode orang lain.
### Jangan membuat setter untuk segalanya
```banding java
menu.setStok(menu.getStok() - 3);
---
menu.jual(3);
---
Dengan setter, aturan stok harus diulang di setiap tempat. Dengan `jual`, aturannya hanya ada di satu tempat.
```
> `getNama()` dan `setNama()` tetap akan sering kamu temui, karena beberapa pustaka mencarinya. Buat hanya kalau memang diperlukan.
?? jv-kapsul-saldo | perbaiki | Saldo yang bocor | 30
Saldo bisa diubah dari luar, dan setoran minus diterima. Jadikan `saldo` `private`, dan lempar `IllegalArgumentException` kalau `jumlah <= 0`.
```start
class Dompet {
    long saldo;

    void setor(long jumlah) {
        saldo += jumlah;
    }
}
```
```solve
class Dompet {
    private long saldo;

    void setor(long jumlah) {
        if (jumlah <= 0) throw new IllegalArgumentException("Jumlah harus lebih dari 0");
        saldo += jumlah;
    }
}
```
~ private long saldo; :: Saldo tertutup dari luar
~ if (jumlah <= 0) :: Memeriksa jumlah
~ throw new IllegalArgumentException( :: Menolak jumlah yang salah
~ saldo += jumlah; :: Setoran tetap bekerja
* Pemeriksaannya ditulis sebelum saldo berubah.
## jv-static | static | Milik kelas, bukan milik objek. | 6 | jv-kelas
```java
class Pesanan {
    static final int MAKS_PORSI = 20;
    private static int terakhir = 0;

    final int nomor;

    Pesanan() {
        terakhir++;
        nomor = terakhir;
    }

    static boolean wajar(int porsi) {
        return porsi > 0 && porsi <= MAKS_PORSI;
    }
}

void main() {
    var a = new Pesanan();
    var b = new Pesanan();
    IO.println(a.nomor + " " + b.nomor);
    IO.println(Pesanan.wajar(50) + " " + Pesanan.MAKS_PORSI);
}
```
```out
1 2
false 20
```
: static int terakhir :: Satu nilai untuk semua objek.
: static final :: Tetapan. Namanya huruf besar.
: static boolean wajar :: Method yang tidak butuh objek. Dipanggil lewat nama kelasnya.
### Galat yang pasti kamu temui
```java
public class Main {
    int harga = 18_000;

    public static void main(String[] args) {
        System.out.println(harga);
    }
}
```
```out
Main.java:5: error: non-static variable harga cannot be referenced from a static context
        System.out.println(harga);
                           ^
1 error
error: compilation failed
```
`main` milik kelas, sedangkan `harga` milik objek. Objek yang mana? Buat dulu objeknya, atau jadikan `harga` `static final` kalau memang tetapan.
> Hindari `static` untuk data yang berubah. Semua bagian program ikut berbagi, sehingga sulit dites dan rawan saat dipakai bersamaan.
?? jv-static-pajak | isi | Tetapan dan alat bantu | 20
Lengkapi supaya `PERSEN` menjadi tetapan milik kelas, dan `hitung` bisa dipanggil sebagai `Pajak.hitung(100)`.
```start
class Pajak {
    ___ ___ int PERSEN = 11;

    ___ long hitung(long nilai) {
        return nilai * PERSEN / 100;
    }
}
```
```solve
class Pajak {
    static final int PERSEN = 11;

    static long hitung(long nilai) {
        return nilai * PERSEN / 100;
    }
}
```
~ static final int PERSEN = 11; :: Tetapan milik kelas
~ static long hitung(long nilai) { :: Dipanggil tanpa objek
* Tetapan butuh dua kata: milik kelas, dan tidak bisa berubah.
## jv-rekaman | Record | Kelas untuk membawa data, dalam satu baris. | 7 | jv-record
```java
record Menu(String nama, long harga) {}

void main() {
    var a = new Menu("Kopi", 18_000);
    var b = new Menu("Kopi", 18_000);
    IO.println(a.nama() + " " + a.harga());
    IO.println(a);
    IO.println(a.equals(b) + " " + (a.hashCode() == b.hashCode()));
}
```
```out
Kopi 18000
Menu[nama=Kopi, harga=18000]
true true
```
Konstruktor, pembaca isian, `equals`, `hashCode`, dan `toString` dibuatkan. Isinya tidak bisa diganti setelah dibuat.
### Memeriksa isi
```java
record Pesanan(String menu, int jumlah, long harga) {
    Pesanan {
        if (jumlah < 1) throw new IllegalArgumentException("Jumlah minimal 1, dapat " + jumlah);
        menu = menu.strip();
    }

    long total() {
        return jumlah * harga;
    }

    Pesanan denganJumlah(int baru) {
        return new Pesanan(menu, baru, harga);
    }
}

void main() {
    var p = new Pesanan(" Kopi ", 2, 18_000);
    IO.println(p + " " + p.total());
    IO.println(p.denganJumlah(3).total());
    p.denganJumlah(0);
}
```
```out
Pesanan[menu=Kopi, jumlah=2, harga=18000] 36000
54000
Exception in thread "main" java.lang.IllegalArgumentException: Jumlah minimal 1, dapat 0
	at Main$Pesanan.<init>(Main.java:3)
	at Main$Pesanan.denganJumlah(Main.java:12)
	at Main.main(Main.java:20)
```
Konstruktor tanpa kurung parameter disebut **konstruktor ringkas**. Isinya berjalan sebelum nilai disimpan. Untuk "mengubah", buat objek baru.
### Daftar di dalam record
Record tidak membekukan isi daftar di dalamnya. Salin di konstruktor:
```java
record Struk(List<String> baris) {
    Struk {
        baris = List.copyOf(baris);
    }
}

void main() {
    var asal = new ArrayList<>(List.of("kopi"));
    var struk = new Struk(asal);
    asal.add("diselundupkan");
    IO.println(struk.baris());
}
```
```out
[kopi]
```
> Pakai record untuk data: kiriman API, baris database, hasil hitungan. Pakai kelas biasa untuk yang keadaannya berubah.
?? jv-rekaman-rating | tulis | Record dengan aturan | 25
Tulis `record Rating(int bintang)`. Di konstruktor ringkas, lempar `IllegalArgumentException` kalau `bintang < 1 || bintang > 5`.
```solve
record Rating(int bintang) {
    Rating {
        if (bintang < 1 || bintang > 5) throw new IllegalArgumentException("Bintang 1 sampai 5");
    }
}
```
~ record Rating(int bintang) { :: Record dengan satu isian
~ Rating { :: Konstruktor ringkas
~ bintang < 1 || bintang > 5 :: Memeriksa dua batas
~ throw new IllegalArgumentException( :: Menolak nilai yang salah
* Konstruktor ringkas ditulis `Rating { ... }`, tanpa kurung biasa.
## jv-enum | Enum | Pilihan yang jumlahnya tetap. | 6 | jv-enum-doc
Status yang ditulis sebagai teks mudah salah ketik. `enum` membatasi pilihannya.
```java
enum Status { BARU, DIBAYAR, DIKIRIM }

void main() {
    Status s = Status.DIBAYAR;
    IO.println(s + " " + s.ordinal());
    IO.println(s == Status.DIBAYAR);
    IO.println(Status.valueOf("DIKIRIM"));
    IO.println(Arrays.toString(Status.values()));

    String pesan = switch (s) {
        case BARU -> "Menunggu dibayar";
        case DIBAYAR -> "Sedang disiapkan";
        case DIKIRIM -> "Di jalan";
    };
    IO.println(pesan);
}
```
```out
DIBAYAR 1
true
DIKIRIM
[BARU, DIBAYAR, DIKIRIM]
Sedang disiapkan
```
Untuk enum, `==` aman karena setiap pilihan hanya punya satu objek. `switch` tidak butuh `default`: kompiler tahu semua pilihannya, dan mengeluh kalau kamu menambah status tanpa menanganinya.
### Enum dengan data
```java
enum Ukuran {
    KECIL(0), SEDANG(3_000), BESAR(6_000);

    private final int tambahan;

    Ukuran(int tambahan) {
        this.tambahan = tambahan;
    }

    long harga(long dasar) {
        return dasar + tambahan;
    }
}

void main() {
    for (var u : Ukuran.values()) IO.println(u + " " + u.harga(15_000));
}
```
```out
KECIL 15000
SEDANG 18000
BESAR 21000
```
Tambahan harga menempel di pilihannya, jadi tidak ada `if` yang tersebar.
> Simpan `name()` ke database, jangan `ordinal()`. Kalau urutannya diubah, semua angka lama menunjuk ke pilihan yang salah.
! java.lang.IllegalArgumentException: No enum constant Status.dikirim | Tidak ada pilihan dengan nama itu. | Huruf besar kecilnya berbeda, atau nilainya memang salah. | Ubah ke huruf besar dulu, dan tangkap galatnya untuk data dari luar.
?? jv-enum-peran | tulis | Peran pengguna | 25
Tulis `enum Peran` dengan pilihan `PEMBELI`, `KASIR`, dan `ADMIN`, serta method `boolean bolehUbahMenu()` yang mengembalikan `this == ADMIN`.
```solve
enum Peran {
    PEMBELI, KASIR, ADMIN;

    boolean bolehUbahMenu() {
        return this == ADMIN;
    }
}
```
~ enum Peran { :: Enum Peran
~ PEMBELI, KASIR, ADMIN; :: Tiga pilihan, ditutup titik koma
~ boolean bolehUbahMenu() { :: Methodnya ada
~ return this == ADMIN; :: Hanya admin
* Titik koma setelah pilihan terakhir wajib kalau ada method di bawahnya.
## jv-paket | Paket dan import | Mengelompokkan kelas dalam folder. | 6 | jv-paket-doc
Program besar dibagi ke banyak file. **Paket** mengelompokkannya, dan foldernya harus sama dengan nama paketnya.
```java
// src/kedai/menu/Menu.java
package kedai.menu;

public record Menu(String nama, long harga) {}
```
```java
// src/kedai/Aplikasi.java
package kedai;

import java.util.List;
import kedai.menu.Menu;

public class Aplikasi {
    public static void main(String[] args) {
        List<Menu> daftar = List.of(new Menu("Kopi", 18_000));
        System.out.println(daftar);
    }
}
```
```bash
javac -d hasil src/kedai/*.java src/kedai/menu/*.java
java -cp hasil kedai.Aplikasi
```
```out
[Menu[nama=Kopi, harga=18000]]
```
: package :: Baris pertama file. Biasanya nama domain yang dibalik, seperti `id.kedaisabrina.menu`.
: import :: Memakai kelas dari paket lain tanpa menulis nama lengkapnya.
: public :: Tanpa ini, `Menu` hanya terlihat di dalam `kedai.menu`.
: -d hasil :: Tempat menaruh file `.class`.
: -cp hasil :: **Classpath**, yaitu tempat JVM mencari kelas.
`String`, `Math`, dan `Integer` ada di `java.lang`, yang selalu tersedia. `List` ada di `java.util`, jadi harus diimpor. Editor menuliskannya untukmu.
### Import satu modul
```java
import module java.base;
```
Sejak Java 25, satu baris ini mengenalkan `List`, `Map`, `Path`, dan isi modul dasar lainnya. Di proyek tim, kebanyakan orang tetap menulis satu per satu supaya asalnya jelas.
! Error: Could not find or load main class kedai.Aplikasi | JVM tidak menemukan kelasnya. | Classpath salah, atau menulis path file bukan nama kelas. | Jalankan dari folder yang tepat, dengan nama lengkap memakai titik.
?? jv-paket-impor | isi | Memakai kelas lain | 20
Lengkapi file di folder `id/kedai/pesanan` ini supaya bisa memakai `Menu` dari paket `id.kedai.menu`.
```start
___ id.kedai.pesanan;

___ id.kedai.menu.Menu;

public record Pesanan(Menu menu, int jumlah) {}
```
```solve
package id.kedai.pesanan;

import id.kedai.menu.Menu;

public record Pesanan(Menu menu, int jumlah) {}
```
~ package id.kedai.pesanan; :: Paketnya sesuai folder
~ import id.kedai.menu.Menu; :: Menu diimpor
* Baris pertama menyebut paket file ini sendiri.
