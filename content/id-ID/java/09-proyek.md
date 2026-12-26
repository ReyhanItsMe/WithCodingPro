# Proyek dan pengujian
## jv-maven | Proyek Maven | pom.xml, susunan folder, dan perintahnya. | 8 | jv-maven-doc,jv-maven-susun
Program satu file cukup untuk belajar. Untuk proyek, kamu butuh alat yang mengunduh pustaka, mengompilasi, menjalankan tes, dan membungkus hasilnya. **Maven** adalah yang paling banyak dipakai.
```text
kedai/
  pom.xml
  src/main/java/id/kedaisabrina/      kode
  src/main/resources/              file pengaturan
  src/test/java/id/kedaisabrina/      tes
  target/                          hasil, jangan masuk Git
```
Mulai bab ini kita memakai kelas biasa dengan `package`, `public`, dan `import`.
```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>

  <groupId>id.kedaisabrina</groupId>
  <artifactId>kedai</artifactId>
  <version>1.0.0</version>

  <properties>
    <maven.compiler.release>25</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>

  <dependencies>
    <dependency>
      <groupId>org.junit.jupiter</groupId>
      <artifactId>junit-jupiter</artifactId>
      <version>6.1.3</version>
      <scope>test</scope>
    </dependency>
  </dependencies>

  <build>
    <plugins>
      <plugin>
        <artifactId>maven-compiler-plugin</artifactId>
        <version>3.15.0</version>
      </plugin>
      <plugin>
        <artifactId>maven-surefire-plugin</artifactId>
        <version>3.7.0</version>
      </plugin>
    </plugins>
  </build>
</project>
```
```java
// src/main/java/id/kedaisabrina/Aplikasi.java
package id.kedaisabrina;

public class Aplikasi {
    public static void main(String[] args) {
        System.out.println("Kedai siap");
    }
}
```
```bash
mvn -q compile
java -cp target/classes id.kedaisabrina.Aplikasi
```
```out
Kedai siap
```
: groupId, artifactId, version :: Alamat proyekmu. Pustaka orang lain juga ditulis dengan tiga hal ini.
: mvn compile :: Mengompilasi ke `target/classes`.
: mvn test :: Mengompilasi, lalu menjalankan tes.
: mvn package :: Semua di atas, lalu membuat file `.jar`.
: mvn clean :: Menghapus `target`.
: -q :: Hanya menampilkan masalah.
Setiap perintah menjalankan langkah sebelumnya juga. `package` tidak akan jadi kalau ada tes yang gagal.
### Memasang
Di Windows, unduh dari maven.apache.org, lalu tambahkan folder `bin` ke `PATH`, atau pakai Maven bawaan IntelliJ. Di macOS `brew install maven`, di Ubuntu `sudo apt install maven`.
Banyak proyek menyertakan `mvnw`. Jalankan `./mvnw test` dan versi Maven yang tepat diunduh sendiri.
! No compiler is provided in this environment. Perhaps you are running on a JRE rather than a JDK? | Maven memakai Java tanpa kompiler. | `JAVA_HOME` menunjuk ke JRE atau folder yang salah. | Arahkan `JAVA_HOME` ke folder JDK, lalu periksa dengan `mvn -version`.
?? jv-maven-rilis | isi | Tes saja | 20 | html
Lengkapi supaya JUnit hanya tersedia saat tes, tidak ikut ke hasil akhirnya.
```start
<dependency>
  <groupId>org.junit.jupiter</groupId>
  <___>junit-jupiter</artifactId>
  <version>6.1.3</version>
  <scope>___</scope>
</dependency>
```
```solve
<dependency>
  <groupId>org.junit.jupiter</groupId>
  <artifactId>junit-jupiter</artifactId>
  <version>6.1.3</version>
  <scope>test</scope>
</dependency>
```
~ <artifactId>junit-jupiter</artifactId> :: Nama pustakanya
~ <scope>test</scope> :: Hanya untuk tes
* Tag pembuka harus sama dengan tag penutupnya.
## jv-pustaka | Memakai pustaka | Maven Central, JSON dengan Jackson, dan versi. | 7 | jv-central,jv-jackson
Pustaka diambil dari **Maven Central**. Cari namanya di central.sonatype.com, lalu salin potongan `dependency`-nya.
```xml
<dependency>
  <groupId>tools.jackson.core</groupId>
  <artifactId>jackson-databind</artifactId>
  <version>3.1.9</version>
</dependency>
```
Tambahkan ke bagian `<dependencies>`, lalu pakai:
```java
// src/main/java/id/kedaisabrina/ContohJson.java
package id.kedaisabrina;

import java.util.List;
import tools.jackson.databind.json.JsonMapper;

public class ContohJson {
    record Menu(String nama, long harga, List<String> label) {}

    public static void main(String[] args) {
        JsonMapper json = JsonMapper.builder().build();

        String teks = json.writeValueAsString(new Menu("Kopi", 18_000, List.of("panas")));
        System.out.println(teks);

        Menu menu = json.readValue("{\"nama\":\"Teh\",\"harga\":10000,\"label\":[]}", Menu.class);
        System.out.println(menu);
        System.out.println(json.readTree("{\"kota\":{\"nama\":\"Bandung\"}}").at("/kota/nama").asString());
    }
}
```
```bash
cat keluar.txt
```
```out
{"nama":"Kopi","harga":18000,"label":["panas"]}
Menu[nama=Teh, harga=10000, label=[]]
Bandung
```
Record langsung bisa menjadi JSON dan sebaliknya.
> Tutorial lama memakai `com.fasterxml.jackson.databind.ObjectMapper` dari Jackson 2. Jackson 3 pindah ke `tools.jackson`, dan galatnya tidak lagi wajib ditangkap.
### Melihat yang terpasang
```bash
mvn dependency:tree
mvn versions:display-dependency-updates
```
Perintah pertama menampilkan pustaka beserta pustaka yang dibawanya. Yang kedua menunjukkan versi baru.
### Sebelum menambah pustaka
- Apakah JDK sudah punya? `HttpClient`, `java.time`, dan `Files` sudah ada.
- Kapan rilis terakhirnya?
- Berapa banyak pustaka lain yang ikut terbawa?
! Could not find artifact id.contoh:pustaka:jar:9.9.9 in central | Pustaka atau versinya tidak ada. | Salah ketik, atau versinya belum dirilis. | Salin ulang dari halaman Maven Central.
?? jv-pustaka-baca | isi | JSON menjadi record | 25
Lengkapi supaya teks JSON diubah menjadi `Menu`.
```start
record Menu(String nama, long harga) {}

Menu baca(String teks) {
    var json = JsonMapper.___().build();
    return json.___(teks, Menu.___);
}
```
```solve
record Menu(String nama, long harga) {}

Menu baca(String teks) {
    var json = JsonMapper.builder().build();
    return json.readValue(teks, Menu.class);
}
```
~ JsonMapper.builder().build() :: Membuat pembaca JSON
~ json.readValue(teks, Menu.class) :: Menjadi Menu
* Jenis tujuannya ditulis dengan `.class`.
## jv-junit | Menulis tes | JUnit: susun, jalankan, periksa. | 8 | jv-junit-doc
```java
// src/main/java/id/kedaisabrina/Kasir.java
package id.kedaisabrina;

public class Kasir {
    public long total(long harga, int jumlah) {
        if (jumlah < 1) throw new IllegalArgumentException("Jumlah minimal 1");
        long hasil = harga * jumlah;
        return jumlah >= 5 ? hasil * 90 / 100 : hasil;
    }
}
```
```java
// src/test/java/id/kedaisabrina/KasirTest.java
package id.kedaisabrina;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class KasirTest {
    private final Kasir kasir = new Kasir();

    @Test
    @DisplayName("menolak jumlah nol")
    void menolakNol() {
        var e = assertThrows(IllegalArgumentException.class, () -> kasir.total(18_000, 0));
        assertEquals("Jumlah minimal 1", e.getMessage());
    }

    @ParameterizedTest
    @CsvSource({"1, 18000", "4, 72000", "5, 81000"})
    void menghitungTotal(int jumlah, long harapan) {
        assertEquals(harapan, kasir.total(18_000, jumlah));
    }
}
```
```bash
mvn -B test | grep "Tests run" | tail -1
```
```out
[INFO] Tests run: 4, Failures: 0, Errors: 0, Skipped: 0
```
: @Test :: Satu kasus. Namanya menjelaskan perilaku yang diharapkan.
: assertEquals(harapan, hasil) :: Harapan ditulis **dulu**.
: assertThrows :: Memastikan galatnya muncul.
: @ParameterizedTest :: Satu tes untuk banyak nilai. Batas 4 dan 5 sengaja diuji.
: @BeforeEach :: Berjalan sebelum setiap tes, untuk menyiapkan keadaan.
### Saat gagal
Ubah `>= 5` menjadi `> 5`, lalu jalankan lagi:
```bash
mvn -B test | grep -A2 "FAILURE!$" | grep -v "Tests run"
```
```out
[ERROR] id.kedaisabrina.KasirTest.menghitungTotal(int, long)[3] -- Time elapsed: 0.026 s <<< FAILURE!
org.opentest4j.AssertionFailedError: expected: <81000> but was: <90000>
	at org.junit.jupiter.api.Assertions.assertEquals(Assertions.java:673)
```
Tesnya menyebut nilai yang diharapkan dan yang didapat, jadi salahnya cepat ketemu.
> Tes yang belum pernah gagal belum tentu memeriksa apa pun. Rusak kodenya sebentar, dan pastikan tesnya merah.
?? jv-junit-diskon | tulis | Tes pertama | 30
Tulis kelas `HargaTest` dengan satu tes `memotongSepuluhPersen()` yang memastikan `Harga.potong(20_000)` menghasilkan `18_000`.
```solve
class HargaTest {
    @Test
    void memotongSepuluhPersen() {
        assertEquals(18_000, Harga.potong(20_000));
    }
}
```
~ class HargaTest { :: Kelas tesnya
~ @Test void memotongSepuluhPersen() { :: Ditandai sebagai tes
~ assertEquals(18_000, Harga.potong(20_000)); :: Harapan dulu, lalu hasil
* `@Test` ditulis di atas methodnya.
## jv-tiruan | Mengganti ketergantungan | Kelas palsu dan Mockito. | 7 | jv-mockito,jv-junit-doc
Tes tidak boleh mengirim SMS sungguhan. Karena `Layanan` menerima **interface**, kita bisa memberinya yang palsu.
```java
// src/main/java/id/kedaisabrina/Layanan.java
package id.kedaisabrina;

public class Layanan {
    public interface Gudang {
        int stok(String menu);
        void kurangi(String menu, int jumlah);
    }

    public interface Pengirim {
        void kirim(String pesan);
    }

    private final Gudang gudang;
    private final Pengirim pengirim;

    public Layanan(Gudang gudang, Pengirim pengirim) {
        this.gudang = gudang;
        this.pengirim = pengirim;
    }

    public boolean pesan(String menu, int jumlah) {
        if (gudang.stok(menu) < jumlah) return false;
        gudang.kurangi(menu, jumlah);
        pengirim.kirim("Pesanan " + jumlah + " " + menu + " diterima");
        return true;
    }
}
```
```java
// src/test/java/id/kedaisabrina/LayananTest.java
package id.kedaisabrina;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class LayananTest {
    @Mock
    Layanan.Gudang gudang;

    @Test
    void mengabariSetelahStokBerkurang() {
        when(gudang.stok("kopi")).thenReturn(5);
        List<String> terkirim = new ArrayList<>();

        assertTrue(new Layanan(gudang, terkirim::add).pesan("kopi", 2));

        verify(gudang).kurangi("kopi", 2);
        assertEquals(List.of("Pesanan 2 kopi diterima"), terkirim);
    }

    @Test
    void tidakMengubahApaPunSaatStokKurang() {
        when(gudang.stok("kopi")).thenReturn(1);

        assertFalse(new Layanan(gudang, _ -> fail("tidak boleh mengirim")).pesan("kopi", 2));

        verify(gudang, never()).kurangi(anyString(), anyInt());
    }
}
```
```bash
mvn -B test 2>/dev/null | grep "Tests run" | tail -1
```
```out
[INFO] Tests run: 6, Failures: 0, Errors: 0, Skipped: 0
```
: terkirim::add :: Pengirim palsu buatan sendiri. Cukup satu baris, karena interfacenya satu method.
: @Mock :: Objek palsu buatan Mockito.
: when(...).thenReturn(...) :: Mengatur jawabannya.
: verify :: Memastikan method itu dipanggil.
Kelas palsu buatan sendiri lebih mudah dibaca. Pakai Mockito kalau interfacenya besar.
> Jangan memalsukan semuanya. Kalau record dan perhitungan ikut dipalsukan, tesnya hanya memeriksa kepalsuan.
Kalau yang dites bergantung pada jam, kirim `Clock` lewat konstruktor. Di tes, pakai `Clock.fixed(...)`.
?? jv-tiruan-atur | isi | Mengatur jawaban palsu | 25
Lengkapi supaya gudang palsu menjawab stok 3, lalu pastikan `kurangi` dipanggil.
```start
void contoh() {
    Gudang gudang = mock(Gudang.class);
    ___(gudang.stok("teh")).___(3);

    new Layanan(gudang).pesan("teh", 1);

    ___(gudang).kurangi("teh", 1);
}
```
```solve
void contoh() {
    Gudang gudang = mock(Gudang.class);
    when(gudang.stok("teh")).thenReturn(3);

    new Layanan(gudang).pesan("teh", 1);

    verify(gudang).kurangi("teh", 1);
}
```
~ when(gudang.stok("teh")).thenReturn(3); :: Jawaban palsu diatur
~ verify(gudang).kurangi("teh", 1); :: Panggilannya diperiksa
* "Ketika dipanggil, kembalikan".
## jv-catatan | Mencatat | SLF4J, tingkat, dan isi catatan yang berguna. | 5 | jv-slf4j,jv-logback
`System.out.println` tidak punya waktu, tingkat, atau nama kelas. Proyek memakai **SLF4J** sebagai pintu dan **Logback** sebagai penulisnya.
```java
// src/main/java/id/kedaisabrina/ContohCatatan.java
package id.kedaisabrina;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class ContohCatatan {
    private static final Logger log = LoggerFactory.getLogger(ContohCatatan.class);

    public static void main(String[] args) {
        log.debug("Tidak tampil kalau tingkatnya INFO");
        log.info("Pesanan {} dibuat, total {}", 17, 36_000);
        try {
            Integer.parseInt("x");
        } catch (NumberFormatException e) {
            log.warn("Baris {} dilewati: {}", 7, e.getMessage());
        }
    }
}
```
```xml
<configuration>
  <appender name="LAYAR" class="ch.qos.logback.core.ConsoleAppender">
    <encoder>
      <pattern>%d{HH:mm:ss} %-5level %logger{0} - %msg%n</pattern>
    </encoder>
  </appender>
  <root level="INFO">
    <appender-ref ref="LAYAR" />
  </root>
</configuration>
```
```bash
cat keluar.txt
```
```out
02:40:54 INFO  ContohCatatan - Pesanan 17 dibuat, total 36000
02:40:54 WARN  ContohCatatan - Baris 7 dilewati: For input string: "x"
```
: {} :: Diisi dari parameter berikutnya. Kalau tingkatnya mati, teksnya tidak pernah disusun.
: log.error("...", e) :: Galat ditaruh **terakhir**, tanpa `{}`. Jejaknya ikut tercatat.
: Tingkat :: `debug` untuk mencari masalah, `info` untuk kejadian penting, `warn` untuk yang janggal, `error` untuk yang perlu ditangani.
> Jangan mencatat sandi, token, atau nomor kartu. Catatan sering dibaca banyak orang dan disimpan lama.
?? jv-catatan-ganti | ganti | Dari println ke log | 20
Ganti `println` dengan `log.info` memakai tanda `{}` untuk nomornya.
```start
class Pembuat {
    private static final Logger log = LoggerFactory.getLogger(Pembuat.class);

    void buat(long nomor) {
        System.out.println("Pesanan " + nomor + " dibuat");
    }
}
```
```solve
class Pembuat {
    private static final Logger log = LoggerFactory.getLogger(Pembuat.class);

    void buat(long nomor) {
        log.info("Pesanan {} dibuat", nomor);
    }
}
```
~ log.info("Pesanan {} dibuat", nomor); :: Nomornya menjadi parameter
!~ System.out.println :: println sudah hilang
* Teksnya tetap satu, nomornya dipisah koma.
## jv-jar | Membungkus menjadi JAR | Satu file yang bisa dijalankan. | 6 | jv-shade,jv-jpackage
File `.jar` adalah zip berisi kelas. Supaya bisa dijalankan sendirian, pustakanya harus ikut dan kelas utamanya disebut. Tambahkan ke `<plugins>`:
```xml
<plugin>
  <artifactId>maven-shade-plugin</artifactId>
  <version>3.6.2</version>
  <executions>
    <execution>
      <phase>package</phase>
      <goals><goal>shade</goal></goals>
      <configuration>
        <transformers>
          <transformer implementation="org.apache.maven.plugins.shade.resource.ManifestResourceTransformer">
            <mainClass>id.kedaisabrina.Aplikasi</mainClass>
          </transformer>
        </transformers>
      </configuration>
    </execution>
  </executions>
</plugin>
```
```bash
mvn -q -B package 2>/dev/null >/dev/null
java -jar target/kedai-1.0.0.jar
```
```out
Kedai siap
```
Kirim satu file ini ke komputer mana pun yang punya Java 25.
### Untuk orang yang tidak punya Java
`jpackage` membuat pemasang `.msi`, `.dmg`, atau `.deb` yang sudah berisi Java:
```bash
jpackage --name Kedai --input target --main-jar kedai-1.0.0.jar
```
Pemasang Windows harus dibuat di Windows, dan begitu juga untuk sistem lain.
! no main manifest attribute, in kedai-1.0.0.jar | JAR-nya tidak menyebut kelas utama. | Dibuat tanpa pengaturan `mainClass`. | Tambahkan plugin di atas, atau jalankan dengan `java -cp`.
! java.lang.UnsupportedClassVersionError | Java yang menjalankan lebih tua dari yang mengompilasi. | Komputer tujuan memakai versi lama. | Pasang Java 25, atau turunkan `maven.compiler.release`.
?? jv-jar-jalan | tulis | Bungkus lalu jalankan | 15 | bash
Tulis dua perintah: buat paketnya dengan Maven, lalu jalankan `target/kedai-1.0.0.jar`.
```solve
mvn package
java -jar target/kedai-1.0.0.jar
```
~ mvn package :: Membuat paket
~ java -jar target/kedai-1.0.0.jar :: Menjalankan JAR
* Pilihannya `-jar`, bukan `-cp`.
## jv-gradle | Gradle | Alat pembangun lain yang sering kamu temui. | 5 | jv-gradle-doc
**Gradle** dipakai di Android dan banyak proyek besar. Susunan foldernya sama dengan Maven, hanya file pengaturannya berbeda.
```text
rootProject.name = "kedai"
```
```text
plugins {
    application
}

repositories {
    mavenCentral()
}

dependencies {
    implementation("tools.jackson.core:jackson-databind:3.1.9")
    implementation("ch.qos.logback:logback-classic:1.6.8")
    testImplementation("org.junit.jupiter:junit-jupiter:6.1.3")
    testImplementation("org.mockito:mockito-junit-jupiter:5.24.0")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

java {
    toolchain { languageVersion = JavaLanguageVersion.of(25) }
}

application {
    mainClass = "id.kedaisabrina.Aplikasi"
}

tasks.test {
    useJUnitPlatform()
}
```
```bash
./gradlew -q run
```
```out
Kedai siap
```
: implementation :: Dipakai oleh kodemu. Sama dengan `dependency` biasa di Maven.
: testImplementation :: Hanya untuk tes.
: ./gradlew :: Pembungkus yang mengunduh versi Gradle yang tepat. Selalu pakai ini, bukan `gradle` yang terpasang.
: ./gradlew build :: Mengompilasi, menjalankan tes, dan membuat JAR.
### Maven atau Gradle?
: Maven :: Pengaturannya kaku dan mudah ditebak. Pilihan aman untuk server.
: Gradle :: Lebih cepat untuk proyek besar dan bisa ditulis seperti program. Wajib untuk Android.
Ikuti yang sudah dipakai timmu. Jangan memakai keduanya di satu proyek.
?? jv-gradle-tambah | isi | Pustaka di Gradle | 20 | text
Lengkapi supaya Jackson dipakai oleh kode, dan JUnit hanya untuk tes.
```start
dependencies {
    ___("tools.jackson.core:jackson-databind:3.1.9")
    ___("org.junit.jupiter:junit-jupiter:6.1.3")
}
```
```solve
dependencies {
    implementation("tools.jackson.core:jackson-databind:3.1.9")
    testImplementation("org.junit.jupiter:junit-jupiter:6.1.3")
}
```
~ implementation("tools.jackson.core:jackson-databind:3.1.9") :: Dipakai oleh kode
~ testImplementation("org.junit.jupiter:junit-jupiter:6.1.3") :: Hanya untuk tes
* Yang kedua diawali kata `test`.
