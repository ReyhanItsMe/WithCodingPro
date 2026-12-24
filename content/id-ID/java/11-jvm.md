# JVM dan database
## jv-memori | Memori dan pengumpul sampah | Heap, stack, dan bocor memori. | 7 | jv-gc,jv-jvm-alat
: Stack :: Milik setiap thread. Berisi panggilan method dan variabel lokal. Hilang begitu method selesai.
: Heap :: Dipakai bersama. Semua objek dari `new` ada di sini.
**Garbage collector** (GC) membuang objek yang tidak lagi dirujuk siapa pun. Kamu tidak perlu menghapusnya sendiri.
### Stack yang habis
```java
int turun(int n) {
    return turun(n + 1) + 1;
}

void main() {
    turun(0);
}
```
```out
Exception in thread "main" java.lang.StackOverflowError
	at Main.turun(Main.java:2)
	at Main.turun(Main.java:2)
	...
```
Fungsi yang memanggil dirinya sendiri harus punya titik berhenti.
### Bocor di bahasa yang punya GC
```java
class Cache {
    private final Map<Integer, byte[]> isi = new LinkedHashMap<>(16, 0.75f, true) {
        @Override
        protected boolean removeEldestEntry(Map.Entry<Integer, byte[]> tertua) {
            return size() > 3;
        }
    };

    byte[] ambil(int id) {
        return isi.computeIfAbsent(id, _ -> new byte[1024]);
    }
}

void main() {
    var cache = new Cache();
    for (int id : List.of(1, 2, 3, 1, 4)) cache.ambil(id);
    IO.println(cache.isi.keySet());
}
```
```out
[3, 1, 4]
```
GC tidak membuang yang masih dirujuk. Peta `static` yang terus bertambah adalah kebocoran yang paling umum. Cache ini membatasi diri: yang paling lama tidak dipakai (2) dibuang.
### Mengatur dan melihat
```bash
java -Xmx512m -XX:+HeapDumpOnOutOfMemoryError -jar kedai.jar
jps
jcmd 12345 GC.heap_info
jcmd 12345 Thread.print
```
: -Xmx512m :: Batas heap. Di dalam wadah Docker, `-XX:MaxRAMPercentage=75` lebih praktis.
: jps :: Program Java yang sedang berjalan beserta nomornya.
: jcmd :: Bertanya ke program yang sedang berjalan, tanpa mematikannya.
! java.lang.OutOfMemoryError: Java heap space | Heap penuh. | Memuat terlalu banyak sekaligus, atau ada koleksi yang tidak pernah dikosongkan. | Proses sedikit demi sedikit, dan periksa heap dump sebelum menambah `-Xmx`.
?? jv-memori-berhenti | perbaiki | Titik berhenti | 20
`mundur(3)` berakhir dengan `StackOverflowError`. Tambahkan `if (n == 0) return;` di awal.
```start
void mundur(int n) {
    IO.println(n);
    mundur(n - 1);
}
```
```solve
void mundur(int n) {
    if (n == 0) return;
    IO.println(n);
    mundur(n - 1);
}
```
~ void mundur(int n) { if (n == 0) return; :: Berhenti di nol
~ mundur(n - 1); :: Tetap memanggil dirinya sendiri
* Pemeriksaannya harus baris pertama.
## jv-kinerja | Mengukur kinerja | Ukur dulu, baru ubah. | 6 | jv-jfr,jv-jmh
### Pilihan struktur data lebih penting daripada trik
```java
void main() {
    int n = 20_000;
    var daftar = new ArrayList<Integer>();
    for (int i = 0; i < n; i++) daftar.add(i);
    var himpunan = new HashSet<>(daftar);

    long a = System.nanoTime();
    int ketemu = 0;
    for (int i = 0; i < n; i++) if (daftar.contains(i)) ketemu++;
    long b = System.nanoTime();
    for (int i = 0; i < n; i++) if (himpunan.contains(i)) ketemu++;
    long c = System.nanoTime();

    IO.println(ketemu);
    IO.println((b - a) > 10 * (c - b) ? "HashSet lebih dari 10 kali lebih cepat" : "hampir sama");
}
```
```out
40000
HashSet lebih dari 10 kali lebih cepat
```
### Kenapa stopwatch bisa menipu
JVM mengoptimalkan kode setelah dipakai berkali-kali. Putaran pertama selalu lambat, dan hasil yang tidak dipakai bisa dihapus. Untuk mengukur potongan kecil, pakai **JMH**.
### Mencari yang lambat di program sungguhan
```bash
java -XX:StartFlightRecording=duration=60s,filename=rekam.jfr -jar kedai.jar
jfr summary rekam.jfr
```
**Java Flight Recorder** mencatat method yang sibuk, GC, dan kunci dengan beban kecil. Buka file `.jfr` dengan JDK Mission Control.
### Urutan yang masuk akal
1. Ukur di program sungguhan.
2. Periksa database dulu. Biasanya di situ penyebabnya.
3. Ganti struktur data atau algoritmanya.
4. Baru pikirkan trik kecil dan pengaturan JVM.
> Kode yang jelas biasanya sudah cepat. JVM lebih pandai mengoptimalkan kode sederhana daripada kode yang berbelit.
?? jv-kinerja-set | ganti | Pencarian cepat | 25
Method ini lambat untuk daftar besar. Buat `var diblokir = new HashSet<>(blokir);` lalu cari di sana.
```start
List<String> saring(List<String> nomor, List<String> blokir) {
    return nomor.stream().filter(n -> !blokir.contains(n)).toList();
}
```
```solve
List<String> saring(List<String> nomor, List<String> blokir) {
    var diblokir = new HashSet<>(blokir);
    return nomor.stream().filter(n -> !diblokir.contains(n)).toList();
}
```
~ var diblokir = new HashSet<>(blokir); :: Himpunan dibuat sekali
~ !diblokir.contains( :: Mencari di himpunan
* Buat himpunannya di luar lambda.
## jv-jdbc | Database dengan JDBC | Sambungan, parameter, dan transaksi. | 9 | jv-jdbc-doc,jv-h2
**JDBC** adalah cara dasar Java berbicara dengan database. Contoh ini memakai H2, database yang berjalan di dalam program. Untuk MySQL, ganti alamatnya dan pustakanya.
```java
// Jdbc.java
import java.sql.*;

long tambah(Connection db, String nama, long harga) throws SQLException {
    try (var perintah = db.prepareStatement(
            "INSERT INTO menu (nama, harga) VALUES (?, ?)", Statement.RETURN_GENERATED_KEYS)) {
        perintah.setString(1, nama);
        perintah.setLong(2, harga);
        perintah.executeUpdate();
        try (var kunci = perintah.getGeneratedKeys()) {
            kunci.next();
            return kunci.getLong(1);
        }
    }
}

record Menu(long id, String nama, long harga) {}

List<Menu> cari(Connection db, String kata) throws SQLException {
    try (var perintah = db.prepareStatement(
            "SELECT id, nama, harga FROM menu WHERE nama LIKE ? ORDER BY harga")) {
        perintah.setString(1, "%" + kata + "%");
        try (var hasil = perintah.executeQuery()) {
            var isi = new ArrayList<Menu>();
            while (hasil.next()) isi.add(new Menu(hasil.getLong("id"), hasil.getString("nama"), hasil.getLong("harga")));
            return isi;
        }
    }
}

void main() throws SQLException {
    try (var db = DriverManager.getConnection("jdbc:h2:mem:kedai")) {
        try (var perintah = db.createStatement()) {
            perintah.execute("CREATE TABLE menu (id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, nama VARCHAR(80) NOT NULL UNIQUE, harga BIGINT NOT NULL)");
        }
        IO.println(tambah(db, "Kopi Susu", 20_000) + " " + tambah(db, "Kopi Hitam", 15_000));
        IO.println(cari(db, "Kopi"));
        IO.println(cari(db, "' OR 1=1 --"));

        db.setAutoCommit(false);
        try {
            tambah(db, "Teh", 10_000);
            tambah(db, "Kopi Susu", 1);
            db.commit();
        } catch (SQLIntegrityConstraintViolationException e) {
            db.rollback();
            IO.println("Dibatalkan, teh: " + cari(db, "Teh"));
        }
    }
}
```
```bash
java -cp h2.jar Jdbc.java
```
```out
1 2
[Menu[id=2, nama=Kopi Hitam, harga=15000], Menu[id=1, nama=Kopi Susu, harga=20000]]
[]
Dibatalkan, teh: []
```
: ? :: Tempat nilai. **Jangan pernah** menyambung nilai ke teks SQL, karena itu membuka celah SQL injection.
: setAutoCommit(false) :: Memulai transaksi. Semua berhasil dengan `commit`, atau semua batal dengan `rollback`.
: try (...) :: Sambungan, perintah, dan hasil semuanya harus ditutup.
### Kolam sambungan
Membuka sambungan itu lambat. Server memakai **HikariCP**, yang menyimpan beberapa sambungan siap pakai. Spring Boot sudah memasangnya.
> Di proyek besar, JDBC mentah terasa panjang. Bab Data dengan Spring memakai Spring Data untuk menghilangkan pengulangan ini.
! java.sql.SQLException: No suitable driver found for jdbc:mysql://localhost/kedai | Pustaka databasenya tidak ada di classpath. | Belum menambah `mysql-connector-j`. | Tambahkan dependensinya, lalu jalankan ulang.
?? jv-jdbc-aman | perbaiki | Celah di pencarian | 30
Nilai `email` disambung ke SQL. Pakai `?` dan `setString(1, email)`.
```start
boolean ada(Connection db, String email) throws SQLException {
    try (var p = db.prepareStatement("SELECT 1 FROM akun WHERE email = '" + email + "'")) {
        return p.executeQuery().next();
    }
}
```
```solve
boolean ada(Connection db, String email) throws SQLException {
    try (var p = db.prepareStatement("SELECT 1 FROM akun WHERE email = ?")) {
        p.setString(1, email);
        return p.executeQuery().next();
    }
}
```
~ WHERE email = ?" :: Nilainya menjadi parameter
~ p.setString(1, email); :: Diisi lewat setString
!~ + email :: Tidak ada penyambungan teks
* Tanda `?` ditulis tanpa petik.
