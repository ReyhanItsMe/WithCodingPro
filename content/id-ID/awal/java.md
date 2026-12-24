# Mulai dari sini
## jv-dasar | Java dari nol | Dasar bahasa, OOP, koleksi, lalu API dengan Spring Boot. | 50 | jv-mulai,jv-dasar,jv-kelas,jv-record,jv-warisan,jv-antarmuka,jv-koleksi,jv-stream,jv-galat,jv-pola,jv-512,sp-mulai,sp-rest,sp-syarat,sp-valid,sp-galat
**Java** dipakai di server bank, toko online, dan banyak sistem perusahaan. Setiap nilai punya jenis yang jelas, dan kesalahan jenis ditemukan **sebelum** program berjalan.
Program Java diubah menjadi *bytecode*, lalu dijalankan oleh **JVM**. Karena itu program yang sama bisa berjalan di Windows, Linux, dan macOS.
### Memasang
Pasang **JDK 25**, versi dengan dukungan jangka panjang (LTS) terbaru, misalnya dari adoptium.net. Lalu periksa:
```bash
java -version
java Main.java
```
: java Main.java :: Langsung menjalankan satu file. Cocok untuk belajar.
: javac Main.java :: Hanya mengubahnya menjadi bytecode, `Main.class`.
> Kode Java tidak dijalankan di dalam aplikasi ini. Keluaran di bawah setiap contoh berasal dari JDK 25 yang sebenarnya.
### Program pertama
```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Halo, Kedai Rani!");
    }
}
```
```out
Halo, Kedai Rani!
```
: public class Main :: Semua kode ada di dalam kelas. Nama file publiknya harus sama: `Main.java`.
: static void main :: Titik mulai program. `void` berarti tidak mengembalikan nilai.
: System.out.println :: Menampilkan satu baris.
Mulai Java 25, bentuk singkat ini juga boleh:
```java
void main() {
    IO.println("Halo, Kedai Rani!");
}
```
```out
Halo, Kedai Rani!
```
Bentuk singkat cocok untuk belajar. Di proyek dan di tutorial lain kamu akan lebih sering menemui bentuk lengkapnya, jadi materi ini memakai yang lengkap.
### Variabel dan jenis data
```java
public class Main {
    public static void main(String[] args) {
        String nama = "Kopi";
        int harga = 18_000;
        double diskon = 0.1;
        boolean ada = true;
        var jumlah = 2;

        double total = harga * jumlah * (1 - diskon);
        System.out.println(nama + ": " + total + ", tersedia: " + ada);
        System.out.printf("Rp%.0f%n", total);
        System.out.println(7 / 2 + " dan " + 7 / 2.0);
    }
}
```
```out
Kopi: 32400.0, tersedia: true
Rp32400
3 dan 3.5
```
: int, long :: Bilangan bulat. `long` untuk yang lebih dari sekitar 2 miliar.
: double :: Bilangan pecahan. Jangan dipakai untuk uang yang harus tepat. Simpan rupiah sebagai `long`, atau pakai `BigDecimal`.
: boolean :: `true` atau `false`.
: String :: Teks, dengan tanda petik ganda. Tanda petik tunggal untuk satu huruf (`char`).
: var :: Jenisnya ditebak dari nilai awalnya, dan tidak bisa berubah sesudahnya.
Perhatikan `7 / 2`: dua bilangan bulat menghasilkan bilangan bulat, jadi pecahannya dibuang.
### Membandingkan teks
```java
public class Main {
    public static void main(String[] args) {
        String a = "kopi";
        String b = new String("kopi");
        System.out.println(a == b);
        System.out.println(a.equals(b));
    }
}
```
```out
false
true
```
Untuk objek, `==` memeriksa apakah keduanya objek yang **sama di memori**. Untuk membandingkan isinya, pakai `equals`. Ini kesalahan pemula yang paling sering di Java.
### Kondisi dan perulangan
```java
public class Main {
    static String ukuran(int ml) {
        if (ml >= 400) return "besar";
        else if (ml >= 250) return "sedang";
        return "kecil";
    }

    public static void main(String[] args) {
        for (int ml = 200; ml <= 400; ml += 100) {
            System.out.println(ml + " ml: " + ukuran(ml));
        }

        int kode = 2;
        String hari = switch (kode) {
            case 1 -> "Senin";
            case 2 -> "Selasa";
            default -> "Hari lain";
        };
        System.out.println(hari);
    }
}
```
```out
200 ml: kecil
300 ml: sedang
400 ml: besar
Selasa
```
`switch` dengan tanda `->` menghasilkan nilai, dan tidak perlu `break`.
### Kelas dan objek
**OOP** berarti menyusun program dari objek: data dan perilakunya dijadikan satu. **Kelas** adalah cetakannya, **objek** adalah hasil cetakannya.
```java
class Menu {
    private final String nama;
    private int stok;

    Menu(String nama, int stok) {
        this.nama = nama;
        this.stok = stok;
    }

    boolean jual(int jumlah) {
        if (jumlah <= 0 || jumlah > stok) return false;
        stok -= jumlah;
        return true;
    }

    String info() {
        return nama + ", sisa " + stok;
    }
}

public class Main {
    public static void main(String[] args) {
        Menu kopi = new Menu("Kopi", 5);
        System.out.println(kopi.jual(3));
        System.out.println(kopi.jual(9));
        System.out.println(kopi.info());
    }
}
```
```out
true
false
Kopi, sisa 2
```
: private :: Hanya bisa dipakai dari dalam kelas ini.
: final :: Nilainya tidak bisa diganti setelah diisi.
: Menu(...) :: **Konstruktor**, dijalankan saat `new Menu(...)`.
: this :: Objek yang sedang dipakai.
Karena `stok` bersifat `private`, satu-satunya cara menguranginya adalah lewat `jual`. Stok pun tidak mungkin menjadi minus. Ini disebut **enkapsulasi**.
### Record untuk data
Kalau sebuah kelas hanya membawa data, `record` jauh lebih ringkas.
```java
record Pesanan(String menu, int jumlah, long harga) {
    Pesanan {
        if (jumlah < 1) throw new IllegalArgumentException("Jumlah minimal 1");
    }

    long total() {
        return jumlah * harga;
    }
}

public class Main {
    public static void main(String[] args) {
        var p = new Pesanan("Kopi", 2, 18_000);
        System.out.println(p.menu() + " " + p.total());
        System.out.println(p);
        System.out.println(p.equals(new Pesanan("Kopi", 2, 18_000)));
    }
}
```
```out
Kopi 36000
Pesanan[menu=Kopi, jumlah=2, harga=18000]
true
```
Konstruktor, `equals`, dan `toString` dibuat otomatis. Isi record tidak bisa diubah setelah dibuat.
### Interface dan pewarisan
**Interface** adalah janji: siapa pun yang memakainya harus punya method tertentu.
```java
import java.util.List;

interface Pembayaran {
    String bayar(long jumlah);
}

class Tunai implements Pembayaran {
    @Override
    public String bayar(long jumlah) {
        return "Tunai Rp" + jumlah;
    }
}

class Qris implements Pembayaran {
    @Override
    public String bayar(long jumlah) {
        return "QRIS Rp" + jumlah;
    }
}

public class Main {
    public static void main(String[] args) {
        List<Pembayaran> cara = List.of(new Tunai(), new Qris());
        for (Pembayaran p : cara) System.out.println(p.bayar(18_000));
    }
}
```
```out
Tunai Rp18000
QRIS Rp18000
```
Perulangan tadi tidak peduli jenis pembayarannya. Ini disebut **polimorfisme**. Menambah cara bayar baru tidak mengubah kode lama.
: implements :: Memenuhi janji sebuah interface. Boleh lebih dari satu.
: extends :: Mewarisi kelas lain. Hanya boleh satu.
: @Override :: Meminta kompiler memeriksa bahwa method ini memang ada di induknya.
> Dahulukan interface. Pewarisan kelas yang bertingkat-tingkat sulit diubah di kemudian hari.
### Sealed dan pola
`sealed` membatasi siapa yang boleh memakai interface. Kompiler jadi tahu semua kemungkinannya.
```java
sealed interface Status permits Menunggu, Dikirim, Batal {}
record Menunggu() implements Status {}
record Dikirim(String resi) implements Status {}
record Batal(String alasan) implements Status {}

public class Main {
    static String pesan(Status s) {
        return switch (s) {
            case Menunggu m -> "Sedang disiapkan";
            case Dikirim(String resi) -> "Dikirim, resi " + resi;
            case Batal(String alasan) -> "Batal: " + alasan;
        };
    }

    public static void main(String[] args) {
        System.out.println(pesan(new Dikirim("A17")));
        System.out.println(pesan(new Batal("stok habis")));
    }
}
```
```out
Dikirim, resi A17
Batal: stok habis
```
Tidak ada `default`. Kalau nanti kamu menambah status baru, kompiler menunjukkan setiap `switch` yang belum menanganinya.
### Koleksi
```java
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public class Main {
    public static void main(String[] args) {
        List<String> pesanan = new ArrayList<>(List.of("kopi", "teh", "kopi"));
        pesanan.add("roti");
        System.out.println(pesanan.get(0) + ", " + pesanan.size());

        Map<String, Integer> hitung = new TreeMap<>();
        for (String nama : pesanan) hitung.merge(nama, 1, Integer::sum);
        System.out.println(hitung);

        System.out.println(new HashSet<>(pesanan).size() + " jenis");
    }
}
```
```out
kopi, 4
{kopi=2, roti=1, teh=1}
3 jenis
```
: ArrayList :: Daftar berurutan. Pilihan pertama untuk kebanyakan kasus.
: HashMap :: Pasangan kunci dan nilai, tanpa urutan yang pasti.
: TreeMap :: Seperti `HashMap`, tetapi urut menurut kunci.
: HashSet :: Kumpulan tanpa yang kembar.
: List.of(...) :: Daftar yang **tidak bisa diubah**. Bungkus dengan `new ArrayList<>(...)` kalau perlu diubah.
Yang di dalam `<>` disebut **generic**. `List<String>` menolak angka sejak dikompilasi. Untuk angka, tulis `Integer`, bukan `int`.
### Stream
```java
import java.util.List;

record Menu(String nama, String jenis, long harga) {}

public class Main {
    public static void main(String[] args) {
        var menu = List.of(
            new Menu("Kopi", "minuman", 18_000),
            new Menu("Teh", "minuman", 10_000),
            new Menu("Roti", "makanan", 15_000));

        List<String> minuman = menu.stream()
            .filter(m -> m.jenis().equals("minuman"))
            .map(Menu::nama)
            .sorted()
            .toList();
        long total = menu.stream().mapToLong(Menu::harga).sum();
        System.out.println(minuman + " " + total);
    }
}
```
```out
[Kopi, Teh] 43000
```
Mirip `filter` dan `map` di JavaScript. `m -> ...` disebut **lambda**, dan `Menu::nama` adalah singkatan dari `m -> m.nama()`.
### Menangani galat
```java
import java.util.Map;
import java.util.Optional;

public class Main {
    static final Map<String, Integer> HARGA = Map.of("kopi", 18_000);

    static Optional<Integer> cari(String nama) {
        return Optional.ofNullable(HARGA.get(nama));
    }

    static int angka(String teks) {
        try {
            return Integer.parseInt(teks);
        } catch (NumberFormatException e) {
            System.out.println("Bukan angka: " + teks);
            return 0;
        }
    }

    public static void main(String[] args) {
        System.out.println(angka("12") + angka("dua"));
        System.out.println(cari("kopi").orElse(0));
        System.out.println(cari("susu").isPresent());
    }
}
```
```out
Bukan angka: dua
12
18000
false
```
`Optional` menandai bahwa hasilnya mungkin kosong, sehingga pemanggil ingat memeriksanya. Memakai `null` begitu saja berakhir dengan `NullPointerException`.
Untuk file dan sambungan, pakai `try (var file = ...) { }`. Isinya ditutup otomatis, juga saat terjadi galat.
### Spring Boot: API pertama
**Spring Boot** adalah kerangka server yang paling banyak dipakai di Java. Versi 4 butuh Java 17 atau lebih baru.
1. Buka start.spring.io.
2. Pilih Maven, Java, dan versi Spring Boot terbaru yang bukan SNAPSHOT.
3. Isi Group `id.kedai` dan Artifact `kedai`.
4. Tambahkan **Spring Web** dan **Validation**.
5. Unduh, buka zip-nya, lalu jalankan `./mvnw spring-boot:run`. Di Windows: `mvnw.cmd spring-boot:run`.
Tulis datanya sebagai record, lengkap dengan aturannya:
```java
// src/main/java/id/kedai/MenuBaru.java
package id.kedai;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

public record MenuBaru(@NotBlank String nama, @Positive long harga) {}
```
```java
// src/main/java/id/kedai/Menu.java
package id.kedai;

public record Menu(long id, String nama, long harga) {}
```
**Service** berisi pekerjaannya, terpisah dari urusan HTTP:
```java
// src/main/java/id/kedai/MenuService.java
package id.kedai;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.stereotype.Service;

@Service
public class MenuService {
    private final Map<Long, Menu> data = new ConcurrentHashMap<>();
    private final AtomicLong nomor = new AtomicLong();

    public List<Menu> semua() {
        return List.copyOf(data.values());
    }

    public Optional<Menu> cari(long id) {
        return Optional.ofNullable(data.get(id));
    }

    public Menu tambah(MenuBaru isi) {
        var menu = new Menu(nomor.incrementAndGet(), isi.nama(), isi.harga());
        data.put(menu.id(), menu);
        return menu;
    }
}
```
**Controller** menerima permintaan dan mengirim jawaban:
```java
// src/main/java/id/kedai/MenuController.java
package id.kedai;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/menu")
public class MenuController {
    private final MenuService service;

    public MenuController(MenuService service) {
        this.service = service;
    }

    @GetMapping
    public List<Menu> semua() {
        return service.semua();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Menu> satu(@PathVariable long id) {
        return ResponseEntity.of(service.cari(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Menu tambah(@Valid @RequestBody MenuBaru isi) {
        return service.tambah(isi);
    }
}
```
: @RestController :: Kelas ini melayani permintaan, dan hasilnya dikirim sebagai JSON.
: @GetMapping("/{id}") :: Melayani GET, misalnya `/api/menu/5`.
: @PathVariable :: Mengambil `id` dari alamat.
: @RequestBody :: Mengubah JSON kiriman menjadi record.
: @Valid :: Memeriksa aturan di record. Kalau melanggar, jawabannya 400.
: ResponseEntity.of :: 200 kalau ada isinya, 404 kalau kosong.
Kamu tidak pernah menulis `new MenuService()`. Spring yang membuatnya, lalu memberikannya lewat konstruktor. Ini disebut **dependency injection**.
Coba dari terminal lain:
```bash
curl -i localhost:8080/api/menu -H "Content-Type: application/json" -d '{"nama":"Kopi","harga":18000}'
curl localhost:8080/api/menu/1
curl -i localhost:8080/api/menu/99
curl -i localhost:8080/api/menu -H "Content-Type: application/json" -d '{"nama":"","harga":-5}'
```
```out
HTTP/1.1 201
{"id":1,"nama":"Kopi","harga":18000}
{"id":1,"nama":"Kopi","harga":18000}
HTTP/1.1 404
HTTP/1.1 400
```
Keluaran di atas diringkas, tanpa header lain. Data masih disimpan di memori, jadi hilang saat server dimatikan. Langkah berikutnya biasanya **Spring Data JPA** dengan database.
### Jebakan yang sering terjadi
```banding java
if (nama == "admin") { }
---
if ("admin".equals(nama)) { }
---
`==` membandingkan alamat objek, bukan isinya. Menaruh teks tetap di depan juga aman kalau `nama` bernilai `null`.
```
```banding java
try {
    simpan();
} catch (Exception e) {
}
---
try {
    simpan();
} catch (IOException e) {
    log.error("Gagal menyimpan", e);
    throw new UncheckedIOException(e);
}
---
Galat yang ditelan diam-diam sangat sulit dicari. Tangkap jenis yang spesifik, catat, lalu teruskan.
```
### Ringkasan
- Setiap nilai punya jenis. Bandingkan teks dengan `equals`.
- `record` untuk data, kelas biasa untuk yang punya keadaan, `interface` untuk janji.
- `List`, `Map`, dan stream untuk kumpulan data.
- Di Spring Boot: controller untuk HTTP, service untuk pekerjaannya, `@Valid` untuk memeriksa kiriman.
! error: ';' expected | Ada titik koma yang kurang. | Setiap pernyataan harus diakhiri titik koma. | Lihat baris yang disebut, lalu akhir baris **sebelumnya**.
! error: incompatible types: String cannot be converted to int | Jenisnya tidak cocok. | Teks dimasukkan ke variabel angka. | Ubah dengan `Integer.parseInt(teks)`.
! java.lang.NullPointerException | Memanggil method pada nilai kosong. | Variabelnya masih `null`. | Baca nama variabel di pesannya, lalu cari kenapa belum diisi.
! java.lang.UnsupportedOperationException | Daftarnya tidak bisa diubah. | Memanggil `add` pada `List.of(...)`. | Pakai `new ArrayList<>(List.of(...))`.
! Web server failed to start. Port 8080 was already in use. | Port 8080 sedang dipakai. | Server sebelumnya belum dimatikan. | Hentikan dengan Ctrl+C, atau tulis `server.port=8081` di `application.properties`.
?? jv-dasar-teks | perbaiki | Membandingkan isi teks | 20
Kode ini kadang salah walaupun isinya sama. Perbaiki perbandingannya.
```start
boolean admin(String peran) {
    return peran == "admin";
}
```
```solve
boolean admin(String peran) {
    return "admin".equals(peran);
}
```
~ equals( :: Memakai equals
!~ == :: Tidak memakai == lagi
* Teks dibandingkan dengan `equals`.
* Bentuknya `"admin".equals(peran)`.
?? jv-dasar-record | tulis | Record pertama | 25
Tulis `record Menu` dengan dua isian: `String nama`, lalu `long harga`.
```solve
record Menu(String nama, long harga) {}
```
~ record Menu( String nama , long harga ) { :: Record dengan dua isian
* Isiannya ditulis di dalam kurung, seperti parameter.
?? jv-dasar-kelas | isi | Stok yang aman | 30
Lengkapi supaya `stok` hanya bisa diubah dari dalam kelas, dan konstruktor mengisi stok milik objek ini.
```start
class Menu {
    ___ int stok;

    Menu(int stok) {
        ___.stok = stok;
    }
}
```
```solve
class Menu {
    private int stok;

    Menu(int stok) {
        this.stok = stok;
    }
}
```
~ private int stok; :: Stok tidak bisa diubah dari luar
~ this.stok = stok; :: Konstruktor mengisi stok objek ini
* Kata pertama lawan dari `public`.
* Kata kedua berarti “objek ini”.
?? jv-dasar-stream | tulis | Nama menu murah | 40
Tulis method `List<String> murah(List<Menu> menu)` yang mengembalikan nama menu dengan harga di bawah 15000. Pakai stream dengan `filter`, `map`, dan `toList`. `Menu` adalah record dengan `nama` dan `harga`.
```solve
List<String> murah(List<Menu> menu) {
    return menu.stream()
        .filter(m -> m.harga() < 15000)
        .map(Menu::nama)
        .toList();
}
```
~ List<String> murah( List<Menu> menu ) { :: Bentuk methodnya benar
~ .stream() :: Memakai stream
~ .harga() < 15000 :: Menyaring harga
~ .map( :: Mengambil namanya
~ .toList() :: Hasilnya berupa daftar
* Mulai dengan `return menu.stream()`.
* Isian record dibaca sebagai method: `m.harga()`.
?? jv-dasar-spring | isi | Rute GET di Spring | 30
Lengkapi controller ini supaya melayani `GET /api/menu/5` dan mengambil angkanya dari alamat.
```start
@___
@RequestMapping("/api/menu")
class MenuController {
    @___("/{id}")
    Menu satu(@___ long id) {
        return service.ambil(id);
    }
}
```
```solve
@RestController
@RequestMapping("/api/menu")
class MenuController {
    @GetMapping("/{id}")
    Menu satu(@PathVariable long id) {
        return service.ambil(id);
    }
}
```
~ @RestController :: Hasilnya dikirim sebagai JSON
~ @GetMapping("/{id}") :: Melayani GET dengan id
~ @PathVariable long id :: id diambil dari alamat
* Yang pertama membuat hasilnya menjadi JSON.
* `id` adalah bagian dari alamat (path).
