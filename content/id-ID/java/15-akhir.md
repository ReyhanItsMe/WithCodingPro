# Proyek akhir
## jv-akhir-rancang | Merancang API perpustakaan | Kebutuhan, tabel, dan alamatnya. | 8 | jv-sp-starter,jv-sp-flyway-doc
Kita membuat API untuk **Perpustakaan Desa**: mencari buku, meminjam, dan mengembalikan.
### Aturannya
1. Siapa pun boleh mencari buku.
2. Hanya petugas yang mencatat pinjaman dan pengembalian.
3. Buku yang eksemplarnya habis tidak bisa dipinjam.
4. Satu anggota paling banyak meminjam tiga buku sekaligus.
5. Lama pinjam 7 hari. Terlambat dikenai Rp1.000 per hari.
### Alamatnya
: GET /api/buku?cari=kopi :: Mencari menurut judul.
: POST /api/pinjaman :: Meminjam. 201, 404, atau 409.
: POST /api/pinjaman/{id}/kembali :: Mengembalikan, menjawab dendanya.
### Proyeknya
Di start.spring.io pilih Java 25, paket `id.desa.pustaka`, lalu **Spring Web**, **Validation**, **Spring Data JPA**, **Flyway Migration**, **Spring Security**, dan **H2 Database**.
```text
src/main/java/id/desa/pustaka/
  PustakaApplication.java
  Pengaturan.java            jam dan keamanan
  Galat.java                 semua jawaban galat
  buku/                      Buku, BukuRepository, BukuController
  pinjaman/                  Pinjaman, repository, service, controller
```
```ini
# src/main/resources/application.properties
spring.datasource.url=jdbc:h2:mem:pustaka;MODE=MySQL
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.open-in-view=false
pustaka.sandi-petugas=${PETUGAS_SANDI:hanya-untuk-belajar}
```
```sql
-- src/main/resources/db/migration/V1__awal.sql
CREATE TABLE buku (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  judul VARCHAR(150) NOT NULL,
  penulis VARCHAR(100) NOT NULL,
  tersedia INT NOT NULL CHECK (tersedia >= 0)
);

CREATE TABLE pinjaman (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  buku_id BIGINT NOT NULL REFERENCES buku (id),
  anggota VARCHAR(80) NOT NULL,
  tempo DATE NOT NULL,
  kembali DATE
);
CREATE INDEX pinjaman_anggota ON pinjaman (anggota, kembali);

INSERT INTO buku (judul, penulis, tersedia) VALUES
  ('Merawat Kopi', 'Ayu Lestari', 1),
  ('Kopi dan Hujan', 'Joko Purnomo', 2),
  ('Sungai Kecil', 'Siti Aminah', 3);
```
`CHECK (tersedia >= 0)` adalah penjaga terakhir. Kalau kodenya salah, database tetap menolak.
> Tulis aturan dan alamatnya dulu di kertas. Mengubah kalimat jauh lebih murah daripada mengubah kode.
?? jv-akhir-rancang-tabel | tulis | Tabel anggota | 25 | sql
Tulis `CREATE TABLE anggota` dengan `id BIGINT AUTO_INCREMENT PRIMARY KEY`, `nama VARCHAR(80) NOT NULL`, dan `telepon VARCHAR(20) NOT NULL UNIQUE`.
```solve
CREATE TABLE anggota (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(80) NOT NULL,
  telepon VARCHAR(20) NOT NULL UNIQUE
);
```
~ CREATE TABLE anggota ( :: Tabelnya dibuat
~ id BIGINT AUTO_INCREMENT PRIMARY KEY :: Kunci utama
~ nama VARCHAR(80) NOT NULL :: Nama wajib
~ telepon VARCHAR(20) NOT NULL UNIQUE :: Telepon tidak boleh kembar
* Kolom dipisah koma, yang terakhir tidak.
## jv-akhir-buku | Buku dan pencarian | Entity, repository, dan controller pertama. | 8 | jv-sp-jpa-doc,jv-sp-paging
```java
// src/main/java/id/desa/pustaka/PustakaApplication.java
package id.desa.pustaka;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class PustakaApplication {
    public static void main(String[] args) {
        SpringApplication.run(PustakaApplication.class, args);
    }
}
```
```java
// src/main/java/id/desa/pustaka/buku/Buku.java
package id.desa.pustaka.buku;

import jakarta.persistence.*;

@Entity
public class Buku {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String judul;
    private String penulis;
    private int tersedia;

    protected Buku() {}

    public Buku(String judul, String penulis, int tersedia) {
        this.judul = judul;
        this.penulis = penulis;
        this.tersedia = tersedia;
    }

    /** Mengurangi satu eksemplar, atau menolak kalau sudah habis. */
    public void keluarkan() {
        if (tersedia == 0) throw new IllegalStateException("Semua eksemplar " + judul + " sedang dipinjam");
        tersedia--;
    }

    public void terima() {
        tersedia++;
    }

    public Long id() { return id; }
    public String judul() { return judul; }
    public int tersedia() { return tersedia; }
}
```
```java
// src/main/java/id/desa/pustaka/buku/BukuRepository.java
package id.desa.pustaka.buku;

import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;

public interface BukuRepository extends JpaRepository<Buku, Long> {
    record Ringkas(Long id, String judul, String penulis, int tersedia) {}

    Slice<Ringkas> findByJudulContainingIgnoreCase(String kata, Pageable halaman);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from Buku b where b.id = :id")
    Optional<Buku> kunci(long id);
}
```
```java
// src/main/java/id/desa/pustaka/buku/BukuController.java
package id.desa.pustaka.buku;

import java.util.List;
import org.springframework.data.domain.*;
import org.springframework.web.bind.annotation.*;

@RestController
class BukuController {
    record Halaman(List<BukuRepository.Ringkas> isi, boolean adaLagi) {}

    private final BukuRepository buku;

    BukuController(BukuRepository buku) {
        this.buku = buku;
    }

    @GetMapping("/api/buku")
    Halaman cari(@RequestParam(defaultValue = "") String cari, @RequestParam(defaultValue = "1") int halaman) {
        var minta = PageRequest.of(Math.max(halaman, 1) - 1, 20, Sort.by("judul", "id"));
        var hasil = buku.findByJudulContainingIgnoreCase(cari, minta);
        return new Halaman(hasil.getContent(), hasil.hasNext());
    }
}
```
```java
// src/main/java/id/desa/pustaka/Pengaturan.java
package id.desa.pustaka;

import java.time.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
class Pengaturan {
    @Bean
    Clock jam() {
        return Clock.system(ZoneId.of("Asia/Jakarta"));
    }

    @Bean
    SecurityFilterChain aturan(HttpSecurity http) {
        return http
            .authorizeHttpRequests(a -> a
                .requestMatchers(HttpMethod.GET, "/api/buku").permitAll()
                .requestMatchers("/error").permitAll()
                .anyRequest().hasRole("PETUGAS"))
            .httpBasic(Customizer.withDefaults())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .csrf(c -> c.disable())
            .build();
    }

    @Bean
    PasswordEncoder pengacak() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }

    @Bean
    UserDetailsService petugas(PasswordEncoder pengacak, @Value("${pustaka.sandi-petugas}") String sandi) {
        return new InMemoryUserDetailsManager(
            User.withUsername("petugas").password(pengacak.encode(sandi)).roles("PETUGAS").build());
    }
}
```
```bash
curl "localhost:8080/api/buku?cari=kopi"; echo
curl -o /dev/null -w "%{http_code}\n" -X POST localhost:8080/api/pinjaman
```
```out
{"isi":[{"id":2,"judul":"Kopi dan Hujan","penulis":"Joko Purnomo","tersedia":2},{"id":1,"judul":"Merawat Kopi","penulis":"Ayu Lestari","tersedia":1}],"adaLagi":false}
401
```
CSRF boleh mati di sini, karena API ini **tidak memakai cookie**. Petugas mengirim nama dan sandi di setiap permintaan lewat HTTPS.
`Clock` dijadikan bean supaya tes bisa memajukan tanggal.
?? jv-akhir-buku-penulis | tulis | Cari menurut penulis | 25
Tulis `interface PencarianBuku` turunan `JpaRepository<Buku, Long>` dengan method `List<Buku> findByPenulisContainingIgnoreCaseOrderByJudul(String kata)`.
```solve
interface PencarianBuku extends JpaRepository<Buku, Long> {
    List<Buku> findByPenulisContainingIgnoreCaseOrderByJudul(String kata);
}
```
~ interface PencarianBuku extends JpaRepository<Buku, Long> { :: Repository untuk Buku
~ List<Buku> findByPenulisContainingIgnoreCaseOrderByJudul(String kata); :: Query dari nama method
* Cukup satu baris di dalamnya.
## jv-akhir-pinjam | Meminjam dan mengembalikan | Aturan di satu service. | 10 | jv-sp-tx,jv-sp-problem
```java
// src/main/java/id/desa/pustaka/pinjaman/Pinjaman.java
package id.desa.pustaka.pinjaman;

import id.desa.pustaka.buku.Buku;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Entity
class Pinjaman {
    static final int LAMA_HARI = 7;
    static final long DENDA_PER_HARI = 1_000;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    private Buku buku;
    private String anggota;
    private LocalDate tempo;
    private LocalDate kembali;

    protected Pinjaman() {}

    Pinjaman(Buku buku, String anggota, LocalDate hariIni) {
        this.buku = buku;
        this.anggota = anggota;
        this.tempo = hariIni.plusDays(LAMA_HARI);
    }

    long selesai(LocalDate hariIni) {
        if (kembali != null) throw new IllegalStateException("Pinjaman ini sudah dikembalikan");
        kembali = hariIni;
        buku.terima();
        return Math.max(0, ChronoUnit.DAYS.between(tempo, hariIni)) * DENDA_PER_HARI;
    }

    Long id() { return id; }
    Long bukuId() { return buku.id(); }
    LocalDate tempo() { return tempo; }
}
```
```java
// src/main/java/id/desa/pustaka/pinjaman/PinjamanRepository.java
package id.desa.pustaka.pinjaman;

import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.jpa.repository.*;

interface PinjamanRepository extends JpaRepository<Pinjaman, Long> {
    long countByAnggotaAndKembaliIsNull(String anggota);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Pinjaman p where p.id = :id")
    Optional<Pinjaman> kunci(long id);
}
```
```java
// src/main/java/id/desa/pustaka/pinjaman/PinjamanService.java
package id.desa.pustaka.pinjaman;

import id.desa.pustaka.buku.BukuRepository;
import java.time.*;
import java.util.NoSuchElementException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class PinjamanService {
    static final int MAKS_PINJAMAN = 3;

    record Bukti(long id, String judul, LocalDate tempo) {}
    record Selesai(long id, long denda) {}

    private final PinjamanRepository pinjaman;
    private final BukuRepository buku;
    private final Clock jam;

    PinjamanService(PinjamanRepository pinjaman, BukuRepository buku, Clock jam) {
        this.pinjaman = pinjaman;
        this.buku = buku;
        this.jam = jam;
    }

    @Transactional
    Bukti pinjam(long bukuId, String anggota) {
        var dipilih = buku.kunci(bukuId).orElseThrow(() -> new NoSuchElementException("Buku " + bukuId + " tidak ada"));
        if (pinjaman.countByAnggotaAndKembaliIsNull(anggota) >= MAKS_PINJAMAN) {
            throw new IllegalStateException(anggota + " sudah meminjam " + MAKS_PINJAMAN + " buku");
        }
        dipilih.keluarkan();
        var baru = pinjaman.save(new Pinjaman(dipilih, anggota, LocalDate.now(jam)));
        return new Bukti(baru.id(), dipilih.judul(), baru.tempo());
    }

    @Transactional
    Selesai kembalikan(long id) {
        var dicari = pinjaman.kunci(id).orElseThrow(() -> new NoSuchElementException("Pinjaman " + id + " tidak ada"));
        buku.kunci(dicari.bukuId()).orElseThrow();
        return new Selesai(id, dicari.selesai(LocalDate.now(jam)));
    }
}
```
```java
// src/main/java/id/desa/pustaka/pinjaman/PinjamanController.java
package id.desa.pustaka.pinjaman;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pinjaman")
class PinjamanController {
    record Baru(@NotNull Long bukuId, @NotBlank @Size(max = 80) String anggota) {}

    private final PinjamanService layanan;

    PinjamanController(PinjamanService layanan) {
        this.layanan = layanan;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    PinjamanService.Bukti pinjam(@Valid @RequestBody Baru isi) {
        return layanan.pinjam(isi.bukuId(), isi.anggota().strip());
    }

    @PostMapping("/{id}/kembali")
    PinjamanService.Selesai kembalikan(@PathVariable long id) {
        return layanan.kembalikan(id);
    }
}
```
```java
// src/main/java/id/desa/pustaka/Galat.java
package id.desa.pustaka;

import java.util.NoSuchElementException;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@RestControllerAdvice
class Galat extends ResponseEntityExceptionHandler {
    @ExceptionHandler
    ProblemDetail tidakAda(NoSuchElementException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler
    ProblemDetail bentrok(IllegalStateException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());
    }
}
```
```bash
p() { curl -s -u petugas:hanya-untuk-belajar "$@"; echo; }
p localhost:8080/api/pinjaman --json '{"bukuId":1,"anggota":"Budi"}' | sed 's/20..-..-../(7 hari lagi)/'
p localhost:8080/api/pinjaman --json '{"bukuId":1,"anggota":"Siti"}'
p localhost:8080/api/pinjaman --json '{"bukuId":99,"anggota":"Siti"}'
p localhost:8080/api/pinjaman --json '{"anggota":""}'
p -X POST localhost:8080/api/pinjaman/1/kembali
p -X POST localhost:8080/api/pinjaman/1/kembali
```
```out
{"id":1,"judul":"Merawat Kopi","tempo":"(7 hari lagi)"}
{"detail":"Semua eksemplar Merawat Kopi sedang dipinjam","status":409,"title":"Conflict"}
{"detail":"Buku 99 tidak ada","status":404,"title":"Not Found"}
{"detail":"Invalid request content.","status":400,"title":"Bad Request"}
{"id":1,"denda":0}
{"detail":"Pinjaman ini sudah dikembalikan","status":409,"title":"Conflict"}
```
: Buku.keluarkan :: Aturan stok tinggal di `Buku`.
: Pinjaman.selesai :: Aturan denda tinggal di `Pinjaman`.
: PinjamanService :: Merangkai semuanya dalam satu transaksi.
: Controller :: Hanya menerjemahkan HTTP.
: kunci(...) :: Pengembalian mengunci pinjamannya, lalu bukunya. Tombol yang tertekan dua kali tidak menambah stok dua kali.
> Proyek kecil ini memakai galat bawaan Java. Kalau pustaka lain juga bisa melempar `IllegalStateException`, buat jenis galat sendiri supaya tidak salah menjadi 409.
### Masih ada celah
Dua petugas yang meminjamkan **buku berbeda** untuk anggota yang sama, pada detik yang sama, bisa melewati batas tiga. Kunci kita hanya di buku. Kalau aturan itu penting, buat tabel `anggota` dan kunci barisnya juga.
?? jv-akhir-pinjam-denda | tulis | Menghitung denda | 30
Tulis `long denda(LocalDate tempo, LocalDate hariIni)`: jumlah hari dari `tempo` ke `hariIni` dengan `ChronoUnit.DAYS.between`, paling kecil 0 dengan `Math.max`, lalu dikali 1000.
```solve
long denda(LocalDate tempo, LocalDate hariIni) {
    return Math.max(0, ChronoUnit.DAYS.between(tempo, hariIni)) * 1000;
}
```
~ long denda(LocalDate tempo, LocalDate hariIni) { :: Bentuk methodnya benar
~ ChronoUnit.DAYS.between(tempo, hariIni) :: Selisih hari dari tempo
~ Math.max( :: Tidak pernah minus
~ * 1000 :: Seribu per hari
* Kalau dikembalikan lebih awal, selisihnya minus.
## jv-akhir-uji | Menguji perpustakaan | Aturan murni, lalu alur lengkap. | 9 | jv-sp-test,jv-junit-doc
```java
// src/test/java/id/desa/pustaka/pinjaman/PinjamanTest.java
package id.desa.pustaka.pinjaman;

import static org.junit.jupiter.api.Assertions.*;

import id.desa.pustaka.buku.Buku;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class PinjamanTest {
    private final LocalDate awal = LocalDate.of(2026, 12, 23);
    private final Buku buku = new Buku("Merawat Kopi", "Ayu", 1);

    @ParameterizedTest
    @CsvSource({"3, 0", "7, 0", "8, 1000", "17, 10000"})
    void menghitungDenda(int hariKe, long denda) {
        assertEquals(denda, new Pinjaman(buku, "Budi", awal).selesai(awal.plusDays(hariKe)));
    }

    @Test
    void tidakBisaDikembalikanDuaKali() {
        var p = new Pinjaman(buku, "Budi", awal);
        p.selesai(awal);
        assertThrows(IllegalStateException.class, () -> p.selesai(awal));
        assertEquals(2, buku.tersedia());
    }
}
```
Tes ini tidak menyalakan Spring, jadi selesai dalam hitungan milidetik.
```java
// src/test/java/id/desa/pustaka/AlurPinjamTest.java
package id.desa.pustaka;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.*;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AlurPinjamTest {
    @Autowired
    MockMvcTester web;

    private MvcTestResult pinjam(long buku, String anggota) {
        return web.post().uri("/api/pinjaman").with(user("sabrina").roles("PETUGAS"))
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"bukuId\":%d,\"anggota\":\"%s\"}".formatted(buku, anggota)).exchange();
    }

    @Test
    void menolakSaatEksemplarHabis() {
        assertThat(pinjam(1, "Budi")).hasStatus(201);
        assertThat(pinjam(1, "Siti")).hasStatus(409)
            .bodyJson().extractingPath("$.detail").asString().contains("sedang dipinjam");
    }

    @Test
    void membatasiTigaBukuPerAnggota() {
        assertThat(pinjam(2, "Budi")).hasStatus(201);
        assertThat(pinjam(3, "Budi")).hasStatus(201);
        assertThat(pinjam(3, "Budi")).hasStatus(201);
        assertThat(pinjam(1, "Budi")).hasStatus(409);
        assertThat(pinjam(1, "Siti")).hasStatus(201);
    }

    @Test
    void pengunjungHanyaBolehMencari() {
        assertThat(web.get().uri("/api/buku?cari=sungai")).hasStatusOk()
            .bodyJson().extractingPath("$.isi.length()").isEqualTo(1);
        assertThat(web.post().uri("/api/pinjaman/1/kembali")).hasStatus(401);
    }
}
```
```bash
./mvnw test | grep "Tests run" | tail -1
```
```out
[INFO] Tests run: 8, Failures: 0, Errors: 0, Skipped: 0
```
Perhatikan pembagiannya: banyak tes kecil untuk aturan, sedikit tes besar untuk alur dan hak akses.
?? jv-akhir-uji-habis | isi | Tes eksemplar habis | 30
Lengkapi tes yang memastikan buku tanpa eksemplar tidak bisa dikeluarkan.
```start
class BukuTest {
    @___
    void menolakSaatHabis() {
        var buku = new Buku("Sungai Kecil", "Siti", ___);
        ___(IllegalStateException.class, () -> buku.keluarkan());
    }
}
```
```solve
class BukuTest {
    @Test
    void menolakSaatHabis() {
        var buku = new Buku("Sungai Kecil", "Siti", 0);
        assertThrows(IllegalStateException.class, () -> buku.keluarkan());
    }
}
```
~ @Test void menolakSaatHabis() { :: Ditandai sebagai tes
~ "Siti", 0) :: Eksemplarnya nol
~ assertThrows(IllegalStateException.class, () -> buku.keluarkan()); :: Galatnya diharapkan muncul
* Yang diperiksa adalah munculnya galat.
## jv-akhir-lanjut | Setelah ini | Mengembangkan proyek dan memilih arah. | 5 | jv-sp-starter,jv-dev
Proyekmu sudah punya aturan, database, hak akses, dan tes. Kembangkan sendiri dengan urutan ini:
1. Tambah tabel `anggota`, dan kunci barisnya saat meminjam.
2. Buat `GET /api/pinjaman?terlambat=true` untuk petugas.
3. Pindahkan akun petugas ke database.
4. Ganti H2 dengan MySQL, lalu jalankan tes dengan Testcontainers.
5. Tambahkan dokumentasi API otomatis dengan **springdoc-openapi**.
6. Tayangkan dengan Docker.
### Memilih arah
: Server :: Perdalam Spring Security, pesan antrean seperti Kafka, dan pemantauan.
: Android :: Belajar **Kotlin**. Bahasanya berjalan di JVM dan bisa memakai semua pustaka Java.
: Data :: Apache Spark dan Flink ditulis untuk JVM.
### Kebiasaan yang membedakan
- Baca kode pustaka yang kamu pakai. Di IntelliJ, cukup Ctrl+klik.
- Perbarui Java ke LTS berikutnya. Biasanya jauh lebih mudah dari yang dibayangkan.
- Jalankan tes sebelum setiap `git push`.
- Tulis README: cara menjalankan, variabel yang diperlukan, dan contoh permintaan.
> Selesaikan satu proyek kecil sampai tayang dan dipakai orang. Itu lebih berharga daripada sepuluh tutorial yang berhenti di tengah.
?? jv-akhir-lanjut-terlambat | tulis | Yang terlambat | 30
Tulis method `List<Pinjaman> terlambat(List<Pinjaman> semua, LocalDate hariIni)`: saring yang `kembali()` bernilai `null` dan `tempo().isBefore(hariIni)`, lalu jadikan daftar.
```solve
List<Pinjaman> terlambat(List<Pinjaman> semua, LocalDate hariIni) {
    return semua.stream()
        .filter(p -> p.kembali() == null && p.tempo().isBefore(hariIni))
        .toList();
}
```
~ semua.stream() :: Mulai dari semua pinjaman
~ .kembali() == null && :: Belum dikembalikan
~ .tempo().isBefore(hariIni) :: Sudah lewat tempo
~ .toList(); :: Dijadikan daftar
* Dua syarat digabung dengan `&&`.
