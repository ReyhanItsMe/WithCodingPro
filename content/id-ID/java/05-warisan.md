# Interface dan pewarisan
## jv-janji | Interface | Janji yang bisa dipenuhi banyak kelas. | 7 | jv-antarmuka
**Interface** menyebut *apa* yang bisa dilakukan, tanpa menyebut *caranya*.
```java
interface Pembayaran {
    String bayar(long jumlah);

    default String struk(long jumlah) {
        return "[" + bayar(jumlah) + "]";
    }
}

class Tunai implements Pembayaran {
    @Override
    public String bayar(long jumlah) {
        return "Tunai Rp" + jumlah;
    }
}

record Qris(String merchant) implements Pembayaran {
    @Override
    public String bayar(long jumlah) {
        return "QRIS ke " + merchant + " Rp" + jumlah;
    }
}

void main() {
    List<Pembayaran> cara = List.of(new Tunai(), new Qris("Kedai Sabrina"));
    for (Pembayaran p : cara) IO.println(p.struk(18_000));
}
```
```out
[Tunai Rp18000]
[QRIS ke Kedai Sabrina Rp18000]
```
Perulangannya tidak peduli jenis pembayarannya. Ini disebut **polimorfisme**. Menambah cara bayar baru tidak mengubah kode lama.
: implements :: Memenuhi janji interface. Boleh lebih dari satu, dipisah koma.
: @Override :: Meminta kompiler memeriksa bahwa method ini memang ada di induknya.
: default :: Method yang sudah ada isinya. Boleh diganti, boleh tidak.
: public :: Wajib, karena janji di interface selalu terbuka.
### Bergantung pada janji
```banding java
class Kasir {
    private final Qris bayar = new Qris("Kedai Sabrina");
}
---
class Kasir {
    private final Pembayaran bayar;

    Kasir(Pembayaran bayar) {
        this.bayar = bayar;
    }
}
---
Kasir kedua menerima cara bayar apa pun, termasuk yang palsu untuk tes. Spring memakai pola ini di mana-mana.
```
! error: Tunai is not abstract and does not override abstract method bayar(long) | Janjinya belum dipenuhi. | Methodnya belum ditulis, atau parameternya berbeda. | Salin bentuk method dari interface, lalu isi.
?? jv-janji-kirim | tulis | Dua cara memberi tahu | 30
Tulis `interface Notifikasi` dengan method `String kirim(String pesan)`. Lalu tulis `class Sms implements Notifikasi` yang mengembalikan `"SMS: "` ditambah pesannya.
```solve
interface Notifikasi {
    String kirim(String pesan);
}

class Sms implements Notifikasi {
    @Override
    public String kirim(String pesan) {
        return "SMS: " + pesan;
    }
}
```
~ interface Notifikasi { String kirim(String pesan); :: Janjinya ditulis
~ class Sms implements Notifikasi { :: Sms memenuhi janji
~ public String kirim(String pesan) { :: Methodnya terbuka
~ "SMS: " + pesan :: Isinya benar
* Di interface, method diakhiri titik koma tanpa isi.
* Di kelas, tulis `public`.
## jv-turunan | Pewarisan | extends, super, dan kelas abstrak. | 7 | jv-warisan
```java
abstract class Pegawai {
    private final String nama;

    Pegawai(String nama) {
        this.nama = nama;
    }

    abstract long gaji();

    String info() {
        return nama + ": " + gaji();
    }
}

class Tetap extends Pegawai {
    Tetap(String nama) {
        super(nama);
    }

    @Override
    long gaji() {
        return 5_000_000;
    }
}

class Harian extends Pegawai {
    private final int hari;

    Harian(String nama, int hari) {
        super(nama);
        this.hari = hari;
    }

    @Override
    long gaji() {
        return hari * 150_000L;
    }

    @Override
    String info() {
        return super.info() + " (" + hari + " hari)";
    }
}

void main() {
    for (Pegawai p : List.of(new Tetap("Sabrina"), new Harian("Budi", 20))) IO.println(p.info());
}
```
```out
Sabrina: 5000000
Budi: 3000000 (20 hari)
```
: extends :: Mewarisi satu kelas. Hanya boleh satu.
: abstract class :: Tidak bisa dibuat langsung dengan `new`.
: abstract long gaji() :: Setiap turunan wajib mengisinya.
: super(nama) :: Menjalankan konstruktor induknya.
: super.info() :: Memanggil method milik induknya.
### Kapan mewarisi?
Hanya kalau kalimat "X **adalah** Y" selalu benar. Kalau hanya ingin meminjam kemampuan, simpan objeknya sebagai isian:
```banding java
class Pesanan extends ArrayList<String> { }
---
class Pesanan {
    private final List<String> isi = new ArrayList<>();

    void tambah(String menu) {
        isi.add(menu);
    }
}
---
Pesanan pertama ikut mewarisi puluhan method, termasuk `clear`. Yang kedua hanya membuka yang perlu. Ini disebut **komposisi**.
```
> Dahulukan interface dan komposisi. Tambahkan `final` di depan `class` kalau kelas itu tidak dirancang untuk diwarisi.
?? jv-turunan-premium | isi | Turunan pertama | 25
Lengkapi supaya `Premium` mewarisi `Anggota`, mengirim nama ke induknya, dan mengganti `potongan`.
```start
class Anggota {
    final String nama;

    Anggota(String nama) { this.nama = nama; }

    int potongan() { return 0; }
}

class Premium ___ Anggota {
    Premium(String nama) {
        ___(nama);
    }

    @___
    int potongan() { return 10; }
}
```
```solve
class Anggota {
    final String nama;

    Anggota(String nama) { this.nama = nama; }

    int potongan() { return 0; }
}

class Premium extends Anggota {
    Premium(String nama) {
        super(nama);
    }

    @Override
    int potongan() { return 10; }
}
```
~ class Premium extends Anggota { :: Mewarisi Anggota
~ super(nama); :: Nama dikirim ke induk
~ @Override int potongan() :: Diperiksa oleh kompiler
* Kata untuk mewarisi kelas berbeda dari kata untuk interface.
## jv-sealed | Sealed dan pola | Kemungkinan yang terbatas, diperiksa kompiler. | 8 | jv-pola,jv-sealed-doc
`sealed` membatasi siapa yang boleh memenuhi sebuah interface.
```java
sealed interface Status permits Menunggu, Dikirim, Batal {}
record Menunggu() implements Status {}
record Dikirim(String resi, int hari) implements Status {}
record Batal(String alasan) implements Status {}

String pesan(Status s) {
    return switch (s) {
        case Menunggu _ -> "Sedang disiapkan";
        case Dikirim(String resi, int hari) when hari > 3 -> "Terlambat, resi " + resi;
        case Dikirim(String resi, _) -> "Dikirim, resi " + resi;
        case Batal(var alasan) -> "Batal: " + alasan;
    };
}

void main() {
    IO.println(pesan(new Dikirim("A17", 1)));
    IO.println(pesan(new Dikirim("B02", 5)));
    IO.println(pesan(new Batal("stok habis")));
}
```
```out
Dikirim, resi A17
Terlambat, resi B02
Batal: stok habis
```
: Dikirim(String resi, int hari) :: Membongkar record menjadi variabel.
: when :: Syarat tambahan. Urutannya penting, jadi yang khusus di atas.
: _ :: Bagian yang tidak dipakai.
Setiap status hanya membawa data yang masuk akal. Tidak ada `resi` kosong pada pesanan yang batal.
### Saat status bertambah
```java
sealed interface Status permits Menunggu, Batal {}
record Menunggu() implements Status {}
record Batal(String alasan) implements Status {}

String pesan(Status s) {
    return switch (s) {
        case Menunggu _ -> "Sedang disiapkan";
    };
}

void main() {}
```
```out
Main.java:6: error: the switch expression does not cover all possible input values
    return switch (s) {
           ^
1 error
error: compilation failed
```
Kompiler menunjukkan setiap `switch` yang belum lengkap. Karena itu jangan menulis `default` di sini.
### Memeriksa jenis
```java
String jelaskan(Object x) {
    if (x instanceof String s && !s.isBlank()) return "teks " + s.length() + " huruf";
    if (x instanceof Integer n) return "angka " + (n + 1);
    return "lainnya";
}

void main() {
    IO.println(jelaskan("kopi") + ", " + jelaskan(41) + ", " + jelaskan(2.5));
}
```
```out
teks 4 huruf, angka 42, lainnya
```
`instanceof String s` memeriksa sekaligus memberi nama. Tidak perlu cast lagi.
?? jv-sealed-hasil | tulis | Berhasil atau gagal | 35
Tulis `sealed interface Hasil permits Sukses, Gagal {}`, lalu `record Sukses(long nomor)` dan `record Gagal(String alasan)` yang memenuhinya. Tulis juga `String tampil(Hasil h)` dengan `switch`: `"Nomor "` ditambah nomornya, atau alasannya saja.
```solve
sealed interface Hasil permits Sukses, Gagal {}
record Sukses(long nomor) implements Hasil {}
record Gagal(String alasan) implements Hasil {}

String tampil(Hasil h) {
    return switch (h) {
        case Sukses(long nomor) -> "Nomor " + nomor;
        case Gagal(String alasan) -> alasan;
    };
}
```
~ sealed interface Hasil permits Sukses, Gagal :: Kemungkinannya dibatasi
~ record Sukses(long nomor) implements Hasil :: Hasil yang berhasil
~ record Gagal(String alasan) implements Hasil :: Hasil yang gagal
~ return switch (h) { :: Memilih menurut jenis
~ case Sukses( :: Menangani Sukses
~ case Gagal( :: Menangani Gagal
!~ default :: Tidak memakai default
* Record yang kosong isinya tetap butuh `{}`.
* Pola record: `case Sukses(long nomor) ->`.
## jv-sama | equals, hashCode, toString | Yang diwarisi semua objek. | 7 | jv-api-object,jv-kelas
Semua kelas mewarisi `Object`. Tiga methodnya sering perlu diganti.
```java
class Meja {
    final int nomor;
    Meja(int nomor) { this.nomor = nomor; }
}

void main() {
    var a = new Meja(5);
    IO.println(a.equals(new Meja(5)));
    IO.println(new HashSet<>(List.of(a)).contains(new Meja(5)));
}
```
```out
false
false
```
Bawaannya membandingkan **alamat**, jadi dua meja bernomor 5 dianggap berbeda.
### Menulis sendiri
```java
class Meja {
    final int nomor;
    Meja(int nomor) { this.nomor = nomor; }

    @Override
    public boolean equals(Object lain) {
        return lain instanceof Meja m && m.nomor == nomor;
    }

    @Override
    public int hashCode() {
        return Objects.hash(nomor);
    }

    @Override
    public String toString() {
        return "Meja " + nomor;
    }
}

void main() {
    var a = new Meja(5);
    IO.println(a.equals(new Meja(5)));
    IO.println(new HashSet<>(List.of(a)).contains(new Meja(5)));
    IO.println(a);
}
```
```out
true
true
Meja 5
```
**Aturannya:** kalau `equals` diganti, `hashCode` harus ikut. `HashMap` dan `HashSet` mencari lewat `hashCode` dulu, jadi objek yang sama harus punya kode yang sama.
> Untuk data, pakai `record`. Ketiganya sudah dibuatkan dengan benar.
?? jv-sama-kupon | tulis | Kupon yang sama | 35
Di kelas `Kupon`, tulis `equals` dan `hashCode` berdasarkan `kode`. Pakai pola `lain instanceof Kupon k`, `k.kode.equals(kode)`, dan `kode.hashCode()`.
```start
class Kupon {
    final String kode;
    Kupon(String kode) { this.kode = kode; }

}
```
```solve
class Kupon {
    final String kode;
    Kupon(String kode) { this.kode = kode; }

    @Override
    public boolean equals(Object lain) {
        return lain instanceof Kupon k && k.kode.equals(kode);
    }

    @Override
    public int hashCode() {
        return kode.hashCode();
    }
}
```
~ public boolean equals(Object lain) { :: Parameternya Object
~ lain instanceof Kupon k && :: Memeriksa jenis
~ k.kode.equals(kode) :: Membandingkan isi
~ public int hashCode() { :: hashCode ikut diganti
~ return kode.hashCode(); :: Dihitung dari isian yang sama
* Parameternya harus `Object`, bukan `Kupon`.
## jv-dalam | Kelas di dalam kelas | Nested, anonim, dan kapan dipakai. | 5 | jv-kelas,jv-lambda-doc
```java
class Struk {
    private final List<Baris> isi = new ArrayList<>();

    private record Baris(String nama, long harga) {}

    void tambah(String nama, long harga) {
        isi.add(new Baris(nama, harga));
    }

    long total() {
        long hasil = 0;
        for (var b : isi) hasil += b.harga();
        return hasil;
    }
}

void main() {
    var s = new Struk();
    s.tambah("Kopi", 18_000);
    s.tambah("Roti", 15_000);
    IO.println(s.total());
}
```
```out
33000
```
`Baris` hanya berarti bagi `Struk`, jadi ditaruh di dalam dan dibuat `private`.
: static class :: Pilihan pertama untuk kelas di dalam kelas. Berdiri sendiri. Record dan enum otomatis begini.
: class (tanpa static) :: Terikat pada satu objek luar, dan ikut menahannya di memori.
### Kelas tanpa nama
```java
interface Sapaan {
    String untuk(String nama);
}

void main() {
    Sapaan lama = new Sapaan() {
        @Override
        public String untuk(String nama) {
            return "Halo, " + nama;
        }
    };
    Sapaan baru = nama -> "Hai, " + nama;
    IO.println(lama.untuk("Budi") + ". " + baru.untuk("Siti"));
}
```
```out
Halo, Budi. Hai, Siti
```
Bentuk pertama banyak di kode lama. Kalau interfacenya hanya punya satu method, **lambda** di baris kedua cukup. Lambda dibahas di bab Lambda dan stream.
?? jv-dalam-ringkas | ganti | Ringkas dengan lambda | 25
Ubah kelas tanpa nama ini menjadi lambda satu baris.
```start
interface Potongan {
    long hitung(long harga);
}

Potongan separuh = new Potongan() {
    @Override
    public long hitung(long harga) {
        return harga / 2;
    }
};
```
```solve
interface Potongan {
    long hitung(long harga);
}

Potongan separuh = harga -> harga / 2;
```
~ Potongan separuh = harga -> harga / 2; :: Lambda satu baris
!~ new Potongan() :: Kelas tanpa nama sudah hilang
* Tulis parameternya, panah, lalu hasilnya.
