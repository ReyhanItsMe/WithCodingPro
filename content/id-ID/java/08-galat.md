# Galat, file, dan waktu
## jv-tangkap | try dan catch | Menangkap galat di tempat yang tepat. | 7 | jv-galat
```java
int baca(String teks) {
    try {
        return Integer.parseInt(teks);
    } catch (NumberFormatException e) {
        IO.println("Bukan angka: " + e.getMessage());
        return 0;
    } finally {
        IO.println("selesai membaca " + teks);
    }
}

void main() {
    IO.println(baca("12") + baca("dua"));
}
```
```out
selesai membaca 12
Bukan angka: For input string: "dua"
selesai membaca dua
12
```
: try :: Kode yang mungkin gagal.
: catch :: Berjalan kalau galatnya cocok. Tulis jenis yang spesifik.
: finally :: Selalu berjalan, berhasil atau gagal.
: A | B :: Satu `catch` untuk dua jenis: `catch (IOException | SQLException e)`.
### Dua keluarga galat
: Tidak diperiksa (RuntimeException) :: Kesalahan program: `null`, indeks, parameter salah. Perbaiki kodenya, jangan ditangkap di mana-mana.
: Diperiksa (Exception lain) :: Gangguan dari luar: file hilang, jaringan putus. Kompiler memaksa kamu menangani atau meneruskannya.
```java
String isi(String nama) {
    return Files.readString(Path.of(nama));
}

void main() {}
```
```out
Main.java:2: error: unreported exception IOException; must be caught or declared to be thrown
    return Files.readString(Path.of(nama));
                           ^
1 error
error: compilation failed
```
Tulis `throws IOException` di belakang nama method untuk meneruskan, atau tangkap dengan `try`.
### Jangan ditelan
```banding java
try {
    simpan(pesanan);
} catch (Exception e) {
}
---
try {
    simpan(pesanan);
} catch (IOException e) {
    throw new UncheckedIOException("Gagal menyimpan pesanan " + pesanan.id(), e);
}
---
Galat yang ditelan membuat data hilang tanpa jejak. Sertakan galat aslinya (`e`) supaya penyebabnya terbaca.
```
> Tangkap hanya kalau kamu bisa berbuat sesuatu. Kalau tidak, biarkan naik ke satu tempat yang mencatat semuanya.
?? jv-tangkap-angka | tulis | Angka dengan cadangan | 25
Tulis `int angka(String teks, int cadangan)` yang mengembalikan `Integer.parseInt(teks)`, atau `cadangan` kalau terjadi `NumberFormatException`.
```solve
int angka(String teks, int cadangan) {
    try {
        return Integer.parseInt(teks);
    } catch (NumberFormatException e) {
        return cadangan;
    }
}
```
~ int angka(String teks, int cadangan) { :: Bentuk methodnya benar
~ try { return Integer.parseInt(teks); :: Mencoba mengubah
~ catch (NumberFormatException :: Jenis yang spesifik
~ return cadangan; :: Nilai cadangan
* Jangan tangkap `Exception`, terlalu luas.
## jv-galat-sendiri | Galat buatan sendiri | Memberi nama pada masalah di kedaimu. | 6 | jv-galat
```java
class StokHabis extends RuntimeException {
    final int sisa;

    StokHabis(String menu, int sisa) {
        super("Stok " + menu + " tinggal " + sisa);
        this.sisa = sisa;
    }
}

void jual(int stok, int jumlah) {
    if (jumlah > stok) throw new StokHabis("kopi", stok);
    IO.println("Terjual " + jumlah);
}

void main() {
    try {
        jual(2, 5);
    } catch (StokHabis e) {
        IO.println(e.getMessage() + ", tawarkan " + e.sisa);
    }
    try {
        Integer.parseInt("x");
    } catch (NumberFormatException e) {
        throw new IllegalStateException("File harga rusak di baris 7", e);
    }
}
```
```out
Stok kopi tinggal 2, tawarkan 2
Exception in thread "main" java.lang.IllegalStateException: File harga rusak di baris 7
	at Main.main(Main.java:24)
Caused by: java.lang.NumberFormatException: For input string: "x"
	at java.base/java.lang.NumberFormatException.forInputString(NumberFormatException.java:67)
	at java.base/java.lang.Integer.parseInt(Integer.java:565)
	at java.base/java.lang.Integer.parseInt(Integer.java:662)
	at Main.main(Main.java:22)
	at java.base/jdk.internal.reflect.DirectMethodHandleAccessor.invoke(DirectMethodHandleAccessor.java:104)
	...
```
`Caused by` muncul karena `e` dikirim sebagai parameter kedua. Pesan luar menjelaskan **apa yang sedang dikerjakan**, pesan dalam menjelaskan **sebabnya**.
### Memilih yang sudah ada
: IllegalArgumentException :: Parameternya salah.
: IllegalStateException :: Waktunya salah, misalnya membayar pesanan yang sudah batal.
: NoSuchElementException :: Yang dicari tidak ada.
: UnsupportedOperationException :: Memang tidak didukung.
Buat jenis sendiri kalau pemanggil perlu **membedakannya**, misalnya untuk mengirim status 409.
### Galat bukan untuk alur biasa
Pengguna tidak ditemukan saat mencari adalah hal wajar. Kembalikan `Optional`. Sandi salah juga wajar. Simpan galat untuk hal yang tidak seharusnya terjadi.
?? jv-galat-sendiri-tutup | tulis | Kedai sudah tutup | 25
Tulis `class KedaiTutup extends RuntimeException` dengan konstruktor yang menerima `int jam` dan mengirim pesan `"Kedai tutup pukul "` ditambah jam ke induknya.
```solve
class KedaiTutup extends RuntimeException {
    KedaiTutup(int jam) {
        super("Kedai tutup pukul " + jam);
    }
}
```
~ class KedaiTutup extends RuntimeException { :: Turunan RuntimeException
~ KedaiTutup(int jam) { :: Konstruktor menerima jam
~ super("Kedai tutup pukul " + jam); :: Pesannya dikirim ke induk
* Pesan dikirim dengan `super(...)`.
## jv-tutup | try-with-resources | Menutup file dan sambungan otomatis. | 5 | jv-galat,jv-api-autoclose
```java
class Sambungan implements AutoCloseable {
    final String nama;

    Sambungan(String nama) {
        this.nama = nama;
        IO.println("buka " + nama);
    }

    void kirim(String isi) {
        if (isi.isEmpty()) throw new IllegalArgumentException("kosong");
        IO.println(nama + ": " + isi);
    }

    @Override
    public void close() {
        IO.println("tutup " + nama);
    }
}

void main() {
    try (var a = new Sambungan("db"); var b = new Sambungan("berkas")) {
        a.kirim("halo");
        b.kirim("");
    } catch (IllegalArgumentException e) {
        IO.println("galat " + e.getMessage());
    }
}
```
```out
buka db
buka berkas
db: halo
tutup berkas
tutup db
galat kosong
```
Keduanya tertutup walaupun ada galat, dimulai dari yang terakhir dibuka, dan **sebelum** `catch` berjalan.
Apa pun yang punya `close()` harus dibuka seperti ini: file, sambungan database, `HttpClient`, dan `Stream` dari `Files.lines`. Kalau lupa, server kehabisan sambungan setelah beberapa jam.
?? jv-tutup-file | ganti | Tutup otomatis | 25
Ubah kode ini menjadi try-with-resources, tanpa `finally`.
```start
String barisPertama(Path file) throws IOException {
    BufferedReader baca = Files.newBufferedReader(file);
    try {
        return baca.readLine();
    } finally {
        baca.close();
    }
}
```
```solve
String barisPertama(Path file) throws IOException {
    try (BufferedReader baca = Files.newBufferedReader(file)) {
        return baca.readLine();
    }
}
```
~ try (BufferedReader baca = Files.newBufferedReader(file)) { :: Dibuka di dalam kurung try
~ return baca.readLine(); :: Isinya tetap dibaca
!~ finally :: finally tidak diperlukan
!~ .close() :: Tidak ditutup sendiri
* Pindahkan pembuatannya ke dalam kurung setelah `try`.
## jv-file | File dan folder | Path, Files, dan membaca CSV. | 7 | jv-file-doc,jv-api-files
```java
void main() throws IOException {
    Path folder = Files.createTempDirectory("kedai");
    Path file = folder.resolve("menu.csv");

    Files.writeString(file, "kopi,18000\nteh,10000\n");
    Files.writeString(file, "roti,x\n", StandardOpenOption.APPEND);
    IO.println(Files.exists(file) + " " + Files.size(file) + " " + file.getFileName());

    long total = 0;
    try (Stream<String> baris = Files.lines(file)) {
        for (var b : (Iterable<String>) baris::iterator) {
            String[] kolom = b.split(",");
            try {
                total += Long.parseLong(kolom[1]);
            } catch (NumberFormatException e) {
                IO.println("Lewati: " + b);
            }
        }
    }
    IO.println(total);

    try (var isi = Files.list(folder)) {
        IO.println(isi.map(p -> p.getFileName().toString()).toList());
    }
}
```
```out
true 28 menu.csv
Lewati: roti,x
28000
[menu.csv]
```
: Path.of("data", "menu.csv") :: Menyusun alamat dengan pemisah yang benar di setiap sistem.
: Files.readString :: Seluruh isi file kecil.
: Files.readAllLines :: Daftar baris.
: Files.lines :: Membaca sedikit demi sedikit. Cocok untuk file besar, dan harus ditutup.
: Files.createDirectories :: Membuat folder beserta induknya.
### Menulis dengan aman
Program bisa mati di tengah penulisan. Tulis ke file sementara dulu, lalu pindahkan:
```java
void main() throws IOException {
    Path tujuan = Files.createTempDirectory("kedai").resolve("stok.txt");
    Path sementara = tujuan.resolveSibling("stok.txt.tmp");
    Files.writeString(sementara, "kopi=5");
    Files.move(sementara, tujuan, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
    IO.println(Files.readString(tujuan) + " " + Files.exists(sementara));
}
```
```out
kopi=5 false
```
> Nama file dari pengguna bisa berisi `../../`. Panggil `folder.resolve(nama).normalize()`, lalu pastikan hasilnya masih `startsWith(folder)`.
! java.nio.file.NoSuchFileException: menu.csv | File tidak ditemukan. | Alamatnya dihitung dari folder tempat program dijalankan. | Cetak `Path.of("menu.csv").toAbsolutePath()` untuk melihat yang dicari.
?? jv-file-hitung | tulis | Menghitung baris | 25
Tulis `long jumlahBaris(Path file) throws IOException` yang membuka `Files.lines(file)` dengan try-with-resources bernama `baris`, lalu mengembalikan `baris.count()`.
```solve
long jumlahBaris(Path file) throws IOException {
    try (Stream<String> baris = Files.lines(file)) {
        return baris.count();
    }
}
```
~ long jumlahBaris(Path file) throws IOException { :: Galatnya diteruskan
~ baris = Files.lines(file)) { :: Dibuka di dalam try
~ try ( :: Ditutup otomatis
~ return baris.count(); :: Menghitung baris
* Jenisnya `Stream<String>`, atau tulis `var`.
## jv-waktu | Tanggal dan waktu | LocalDate, ZonedDateTime, Instant, dan Duration. | 7 | jv-api-time,jv-waktu-doc
```java
void main() {
    var buka = LocalDate.of(2026, 12, 23);
    IO.println(buka.plusDays(10) + " " + buka.getDayOfWeek());
    IO.println(buka.isLeapYear() + " " + buka.withDayOfMonth(1));

    var id = Locale.of("id", "ID");
    var bentuk = DateTimeFormatter.ofPattern("EEEE, d MMMM uuuu", id);
    IO.println(buka.format(bentuk));

    IO.println(ChronoUnit.DAYS.between(buka, LocalDate.of(2027, 1, 1)) + " hari lagi");
    IO.println(Duration.between(LocalTime.of(8, 0), LocalTime.of(17, 30)).toMinutes() + " menit");
}
```
```out
2027-01-02 WEDNESDAY
false 2026-12-01
Rabu, 23 Desember 2026
9 hari lagi
570 menit
```
: LocalDate :: Tanggal tanpa jam. Untuk ulang tahun dan jatuh tempo.
: LocalDateTime :: Tanggal dan jam tanpa zona.
: ZonedDateTime :: Dengan zona. Untuk ditampilkan ke orang.
: Instant :: Satu titik waktu di dunia. **Ini yang disimpan** ke database.
: Duration, Period :: Selisih jam dan menit, atau selisih hari dan bulan.
### Zona waktu
```java
void main() {
    Instant dibuat = Instant.parse("2026-12-23T18:30:00Z");
    IO.println(dibuat.atZone(ZoneId.of("Asia/Jakarta")));
    IO.println(dibuat.atZone(ZoneId.of("Asia/Jayapura")).toLocalDate());
    IO.println(dibuat.atZone(ZoneId.of("Asia/Jakarta")).toLocalDate().atStartOfDay(ZoneId.of("Asia/Jakarta")).toInstant());
}
```
```out
2026-12-24T01:30+07:00[Asia/Jakarta]
2026-12-24
2026-12-23T17:00:00Z
```
Pukul 18.30 UTC sudah tanggal 24 di Indonesia. Laporan "penjualan hari ini" harus menyebut zonanya.
> `Date`, `Calendar`, dan `SimpleDateFormat` adalah cara lama yang banyak jebakannya. Pakai `java.time`.
?? jv-waktu-tempo | tulis | Jatuh tempo | 25
Tulis `boolean terlambat(LocalDate dipinjam, LocalDate hariIni)` yang bernilai `true` kalau `hariIni` sudah melewati `dipinjam` ditambah 7 hari. Pakai `plusDays` dan `isAfter`.
```solve
boolean terlambat(LocalDate dipinjam, LocalDate hariIni) {
    return hariIni.isAfter(dipinjam.plusDays(7));
}
```
~ boolean terlambat(LocalDate dipinjam, LocalDate hariIni) { :: Bentuk methodnya benar
~ hariIni.isAfter( :: Membandingkan tanggal
~ dipinjam.plusDays(7) :: Tenggatnya tujuh hari
* `hariIni` dikirim dari luar supaya mudah dites.
## jv-http | Memanggil API | HttpClient dan batas waktu. | 7 | jv-api-http
Java punya pemanggil HTTP sendiri. Contoh ini menyalakan server kecil di program yang sama supaya bisa dicoba tanpa internet.
```java
import com.sun.net.httpserver.HttpServer;
import java.net.http.*;

void main() throws Exception {
    var server = HttpServer.create(new InetSocketAddress(9090), 0);
    server.createContext("/menu", tukar -> {
        byte[] isi = "{\"nama\":\"Kopi\"}".getBytes();
        tukar.getResponseHeaders().set("Content-Type", "application/json");
        tukar.sendResponseHeaders(200, isi.length);
        try (var keluar = tukar.getResponseBody()) { keluar.write(isi); }
    });
    server.start();

    try (var klien = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build()) {
        var minta = HttpRequest.newBuilder(URI.create("http://localhost:9090/menu"))
            .timeout(Duration.ofSeconds(5))
            .header("Accept", "application/json")
            .build();
        var jawab = klien.send(minta, HttpResponse.BodyHandlers.ofString());
        IO.println(jawab.statusCode() + " " + jawab.body());

        var salah = HttpRequest.newBuilder(URI.create("http://localhost:9090/entah")).build();
        IO.println(klien.send(salah, HttpResponse.BodyHandlers.ofString()).statusCode());
    } finally {
        server.stop(0);
    }
}
```
```out
200 {"nama":"Kopi"}
404
```
: connectTimeout, timeout :: Tanpa keduanya, program bisa menunggu selamanya.
: statusCode :: Status 404 dan 500 **bukan** galat di sini. Periksa sendiri.
: sendAsync :: Tidak menunggu. Hasilnya `CompletableFuture`.
### Mengirim data
```java
var kirim = HttpRequest.newBuilder(URI.create("http://localhost:9090/menu"))
    .header("Content-Type", "application/json")
    .POST(HttpRequest.BodyPublishers.ofString("{\"nama\":\"Teh\"}"))
    .build();
```
JSON disusun dan dibaca dengan pustaka seperti Jackson, yang kita pasang di bab proyek. Jangan menyusun JSON dari potongan teks untuk data pengguna.
> Buat satu `HttpClient` untuk seluruh aplikasi. Ia menyimpan sambungan supaya panggilan berikutnya lebih cepat.
?? jv-http-batas | isi | Permintaan dengan batas | 25
Lengkapi supaya permintaannya menyerah setelah 5 detik, lalu dibangun.
```start
HttpRequest minta(String alamat) {
    return HttpRequest.newBuilder(URI.create(alamat))
        .___(Duration.___(5))
        .___();
}
```
```solve
HttpRequest minta(String alamat) {
    return HttpRequest.newBuilder(URI.create(alamat))
        .timeout(Duration.ofSeconds(5))
        .build();
}
```
~ .timeout(Duration.ofSeconds(5)) :: Batas waktunya lima detik
~ .build(); :: Permintaan jadi
* Pembangun selalu ditutup dengan `build()`.
