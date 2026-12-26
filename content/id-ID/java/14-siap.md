# Aman dan siap rilis
## jv-sp-masuk | Masuk dengan Spring Security | Sesi, sandi, dan CSRF. | 10 | jv-sec-mulai,jv-sec-csrf,jv-sec-sandi
Begitu **Spring Security** ditambahkan, semua alamat langsung terkunci. Kamu yang membuka satu per satu.
```sql
-- src/main/resources/db/migration/V1__akun.sql
CREATE TABLE akun (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(120) NOT NULL UNIQUE,
  sandi VARCHAR(200) NOT NULL,
  peran VARCHAR(20) NOT NULL
);
```
```java
// src/main/java/id/kedaisabrina/kedai/akun/Akun.java
package id.kedaisabrina.kedai.akun;

import jakarta.persistence.*;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

@Entity
class Akun {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;
    String email;
    String sandi;
    String peran;

    protected Akun() {}

    Akun(String email, String sandi, String peran) {
        this.email = email;
        this.sandi = sandi;
        this.peran = peran;
    }
}

interface AkunRepository extends JpaRepository<Akun, Long> {
    Optional<Akun> findByEmail(String email);
}
```
```java
// src/main/java/id/kedaisabrina/kedai/akun/Keamanan.java
package id.kedaisabrina.kedai.akun;

import org.springframework.context.annotation.*;
import org.springframework.http.*;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;

@Configuration
@EnableMethodSecurity
class Keamanan {
    @Bean
    SecurityFilterChain aturan(HttpSecurity http) {
        http
            .authorizeHttpRequests(a -> a
                .requestMatchers("/api/daftar", "/api/buka").permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated())
            .csrf(c -> c.spa())
            .formLogin(f -> f
                .loginProcessingUrl("/api/masuk")
                .usernameParameter("email")
                .passwordParameter("sandi")
                .successHandler((minta, jawab, siapa) -> jawab.setStatus(204))
                .failureHandler((minta, jawab, galat) -> jawab.setStatus(401)))
            .logout(l -> l
                .logoutUrl("/api/keluar")
                .logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler(HttpStatus.NO_CONTENT)))
            .exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)));
        return http.build();
    }

    @Bean
    PasswordEncoder pengacak() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }

    @Bean
    UserDetailsService pencari(AkunRepository akun) {
        return email -> akun.findByEmail(email)
            .map(a -> User.withUsername(a.email).password(a.sandi).roles(a.peran).build())
            .orElseThrow(() -> new UsernameNotFoundException("tidak ada"));
    }
}
```
```java
// src/main/java/id/kedaisabrina/kedai/akun/AkunController.java
package id.kedaisabrina.kedai.akun;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
class AkunController {
    record Pendaftaran(@NotBlank @Email String email, @NotNull @Size(min = 12, max = 72) String sandi) {}
    record Saya(String email) {}

    private final AkunRepository akun;
    private final PasswordEncoder pengacak;

    AkunController(AkunRepository akun, PasswordEncoder pengacak) {
        this.akun = akun;
        this.pengacak = pengacak;
    }

    @GetMapping("/api/buka")
    String buka() {
        return "08.00-22.00";
    }

    @PostMapping("/api/daftar")
    @ResponseStatus(HttpStatus.CREATED)
    void daftar(@Valid @RequestBody Pendaftaran isi) {
        akun.save(new Akun(isi.email().toLowerCase(), pengacak.encode(isi.sandi()), "PEMBELI"));
    }

    @GetMapping("/api/saya")
    Saya saya(Principal siapa) {
        return new Saya(siapa.getName());
    }

    @GetMapping("/api/admin/laporan")
    String laporan() {
        return "rahasia";
    }
}
```
```bash
alias c='curl -s -o /dev/null -w "%{http_code}\n" -b kue.txt -c kue.txt'
```
```bash
c localhost:8080/api/saya
c localhost:8080/api/daftar --json '{"email":"budi@contoh.id","sandi":"kopi-susu-gula"}'
c localhost:8080/api/buka
T=$(awk '/XSRF-TOKEN/ {print $7}' kue.txt)
c localhost:8080/api/daftar -H "X-XSRF-TOKEN: $T" --json '{"email":"budi@contoh.id","sandi":"kopi-susu-gula"}'
c localhost:8080/api/masuk -H "X-XSRF-TOKEN: $T" -d "email=budi@contoh.id&sandi=salah-salah-salah"
c localhost:8080/api/masuk -H "X-XSRF-TOKEN: $T" -d "email=budi@contoh.id&sandi=kopi-susu-gula"
c localhost:8080/api/saya
c localhost:8080/api/admin/laporan
```
```out
401
401
200
201
401
204
200
403
```
Baca dari atas: belum masuk (401), kiriman tanpa token CSRF (401, atau 403 kalau sudah masuk), halaman terbuka (200), daftar (201), sandi salah (401), masuk (204), data sendiri (200), dan halaman admin untuk pembeli (403).
: csrf(c -> c.spa()) :: Token CSRF dikirim lewat cookie. Frontend mengirimkannya kembali di header `X-XSRF-TOKEN`. Axios melakukannya otomatis.
: PasswordEncoder :: Sandi diacak satu arah dengan bcrypt. Awalan `{bcrypt}` memungkinkan ganti cara di kemudian hari.
: max = 72 :: Bcrypt hanya sanggup 72 byte.
: Urutan aturan :: Dibaca dari atas. `anyRequest()` selalu terakhir.
> Jangan mematikan CSRF kalau login memakai cookie. Banyak tutorial menulis `csrf.disable()`, dan itu hanya aman untuk API yang memakai token di header.
### Token untuk aplikasi lain
Kalau API dipakai aplikasi HP atau layanan lain, pasang **OAuth2 Resource Server**. Spring memeriksa JWT dari penyedia login seperti Keycloak atau Google. Jangan membuat sendiri pemeriksa JWT.
?? jv-sp-masuk-aturan | isi | Siapa boleh ke mana | 30
Lengkapi: menu terbuka untuk semua, `/api/admin/**` hanya untuk `ADMIN`, dan sisanya wajib masuk.
```start
void atur(HttpSecurity http) {
    http.authorizeHttpRequests(a -> a
        .requestMatchers("/api/menu").___()
        .requestMatchers("/api/admin/**").___("ADMIN")
        .___().authenticated());
}
```
```solve
void atur(HttpSecurity http) {
    http.authorizeHttpRequests(a -> a
        .requestMatchers("/api/menu").permitAll()
        .requestMatchers("/api/admin/**").hasRole("ADMIN")
        .anyRequest().authenticated());
}
```
~ requestMatchers("/api/menu").permitAll() :: Menu terbuka
~ .hasRole("ADMIN") :: Khusus admin
~ .anyRequest().authenticated() :: Sisanya wajib masuk
* `anyRequest` selalu ditulis terakhir.
## jv-sp-izin | Hak atas data | Milik siapa, dan aturan di method. | 6 | jv-sec-method,jv-owasp-izin
Sudah masuk bukan berarti boleh melihat semuanya. Kesalahan paling umum di API: mengganti `/api/pesanan/7` menjadi `/api/pesanan/8`, lalu melihat pesanan orang lain.
```banding java
@GetMapping("/api/pesanan/{id}")
Pesanan satu(@PathVariable long id) {
    return pesanan.findById(id).orElseThrow();
}
---
@GetMapping("/api/pesanan/{id}")
Pesanan satu(@PathVariable long id, Principal siapa) {
    return pesanan.findByIdAndPembeli(id, siapa.getName())
        .orElseThrow(() -> new TidakAda("Pesanan", id));
}
---
Pemiliknya ikut dalam query, jadi tidak bisa terlupa. Jawabannya 404, bukan 403, supaya orang tidak tahu nomor itu ada.
```
### Aturan di method
Dengan `@EnableMethodSecurity`, service ikut dijaga, dari mana pun ia dipanggil:
```java
@PreAuthorize("hasRole('ADMIN')")
public void hapusMenu(long id) { ... }

@PreAuthorize("#email == authentication.name")
public Profil profil(String email) { ... }
```
: hasRole('ADMIN') :: Memeriksa `ROLE_ADMIN`. Awalan `ROLE_` ditambahkan otomatis.
: #email :: Parameter method itu.
: authentication.name :: Pengguna yang sedang masuk.
Peran tidak boleh datang dari kiriman pengguna. Di `daftar` tadi, `"PEMBELI"` ditulis di server, dan record `Pendaftaran` tidak punya isian `peran`.
> Tulis tes untuk setiap larangan: pembeli A mencoba membuka milik B, dan harus gagal.
?? jv-sp-izin-method | tulis | Hanya admin | 25
Tulis method `public void hapus(long id)` berisi `menu.deleteById(id);` yang hanya boleh dipanggil peran `ADMIN`, memakai `@PreAuthorize`.
```solve
@PreAuthorize("hasRole('ADMIN')")
public void hapus(long id) {
    menu.deleteById(id);
}
```
~ @PreAuthorize("hasRole('ADMIN')") :: Memeriksa peran
~ public void hapus(long id) { :: Methodnya terbuka
~ menu.deleteById(id); :: Menghapus menunya
* Nama perannya di dalam petik tunggal.
## jv-sp-uji | Menguji Spring | Potongan kecil, database, dan seluruh aplikasi. | 9 | jv-sp-test,jv-sp-mvc-test
Menyalakan seluruh aplikasi untuk setiap tes itu lambat. Spring bisa menyalakan sebagian saja.
: Tanpa Spring :: Untuk aturan di service. Paling cepat, dan paling banyak.
: @WebMvcTest :: Hanya controller, validasi, dan keamanan.
: @DataJpaTest :: Hanya repository dan database.
: @SpringBootTest :: Semuanya. Untuk beberapa alur penting.
```java
// src/test/java/id/kedaisabrina/kedai/AlurAkunTest.java
package id.kedaisabrina.kedai;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AlurAkunTest {
    @Autowired
    MockMvcTester web;

    @Test
    void menolakSandiPendek() {
        assertThat(web.post().uri("/api/daftar").with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"email\":\"a@contoh.id\",\"sandi\":\"pendek\"}"))
            .hasStatus(400);
    }

    @Test
    void menampilkanDataSendiri() {
        assertThat(web.get().uri("/api/saya").with(user("budi@contoh.id")))
            .hasStatusOk()
            .bodyJson().extractingPath("$.email").isEqualTo("budi@contoh.id");
    }

    @Test
    void pembeliTidakBisaMembukaLaporan() {
        assertThat(web.get().uri("/api/admin/laporan").with(user("budi").roles("PEMBELI"))).hasStatus(403);
        assertThat(web.get().uri("/api/admin/laporan").with(user("sabrina").roles("ADMIN"))).hasStatusOk();
    }
}
```
```bash
./mvnw test | grep "Tests run" | tail -1
```
```out
[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
```
: MockMvcTester :: Mengirim permintaan tanpa membuka port.
: with(user(...)) :: Berpura-pura sudah masuk.
: with(csrf()) :: Menyertakan token CSRF yang sah.
: @Transactional di tes :: Perubahan dibatalkan setelah setiap tes.
### Mengganti bean
```java
@MockitoBean
Ongkir ongkir;
```
Layanan luar diganti yang palsu, sehingga tes tidak bergantung pada internet.
### Database yang sama dengan produksi
H2 mirip MySQL, tetapi tidak sama. **Testcontainers** menyalakan MySQL sungguhan di Docker selama tes berjalan. Pakai untuk query yang rumit.
?? jv-sp-uji-menu | isi | Tes menu terbuka | 30
Lengkapi tes yang memastikan `GET /api/menu` menjawab 200, dan menghapus tanpa hak menjawab 403.
```start
class MenuTest {
    MockMvcTester web;

    @Test
    void terbukaUntukSemua() {
        assertThat(web.get().uri("/api/menu")).___();
    }

    @Test
    void pembeliTidakBisaMenghapus() {
        assertThat(web.delete().uri("/api/menu/1").with(csrf()).with(user("budi").roles("PEMBELI")))
            .hasStatus(___);
    }
}
```
```solve
class MenuTest {
    MockMvcTester web;

    @Test
    void terbukaUntukSemua() {
        assertThat(web.get().uri("/api/menu")).hasStatusOk();
    }

    @Test
    void pembeliTidakBisaMenghapus() {
        assertThat(web.delete().uri("/api/menu/1").with(csrf()).with(user("budi").roles("PEMBELI")))
            .hasStatus(403);
    }
}
```
~ assertThat(web.get().uri("/api/menu")).hasStatusOk(); :: Menu menjawab 200
~ .hasStatus(403); :: Dilarang untuk pembeli
* "Statusnya OK" ditulis `hasStatusOk`.
## jv-sp-rilis | Merilis | JAR, Actuator, berhenti dengan rapi, dan Docker. | 9 | jv-sp-actuator,jv-sp-docker,jv-sp-tutup
```ini
management.endpoints.web.exposure.include=health,info,metrics
management.endpoint.health.probes.enabled=true
server.shutdown=graceful
spring.lifecycle.timeout-per-shutdown-phase=20s
logging.structured.format.console=ecs
```
Tambahkan **Spring Boot Actuator**, lalu izinkan `/actuator/health/**` di aturan keamanan:
```bash
curl localhost:8080/actuator/health/readiness; echo
curl -o /dev/null -w "%{http_code}\n" localhost:8080/actuator/metrics
```
```out
{"status":"UP"}
401
```
: health/liveness :: Programnya masih hidup? Kalau tidak, nyalakan ulang.
: health/readiness :: Siap menerima permintaan? Kalau tidak, jangan kirim pengunjung ke sini.
: metrics :: Angka memori, sambungan, dan lama permintaan. Jangan dibuka untuk umum.
: graceful :: Saat diminta berhenti, server menyelesaikan permintaan yang sedang berjalan. Ini bawaan sejak Spring Boot 3.4.
: ecs :: Catatan dalam bentuk JSON, siap dicari di alat pemantau.
### Membuat JAR
```bash
./mvnw -q package
java -jar target/kedai-0.0.1-SNAPSHOT.jar
```
Pustaka dan servernya sudah ada di dalam satu file ini.
### Docker
```dockerfile
# Dockerfile
FROM eclipse-temurin:25-jre AS pecah
WORKDIR /app
COPY target/*.jar app.jar
RUN java -Djarmode=tools -jar app.jar extract --layers --destination hasil

FROM eclipse-temurin:25-jre
WORKDIR /app
RUN useradd --system kedai
COPY --from=pecah /app/hasil/dependencies/ ./
COPY --from=pecah /app/hasil/spring-boot-loader/ ./
COPY --from=pecah /app/hasil/snapshot-dependencies/ ./
COPY --from=pecah /app/hasil/application/ ./
USER kedai
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
```
Pustaka yang jarang berubah ditaruh di lapisan sendiri, jadi mengirim versi baru hanya mengirim kodemu. Tanpa Dockerfile pun bisa: `./mvnw spring-boot:build-image`.
### Sebelum tayang
1. Sandi dan kunci datang dari variabel lingkungan.
2. Profil `produksi` aktif, dan `springdoc` atau konsol H2 mati.
3. Migrasi sudah dicoba pada salinan database.
4. HTTPS dipasang di depan, lalu `server.forward-headers-strategy=framework`.
5. Cadangan database pernah dicoba dipulihkan.
?? jv-sp-rilis-docker | perbaiki | Jalankan tanpa root | 25 | dockerfile
Wadah ini berjalan sebagai root. Buat pengguna sistem `kedai`, lalu pakai sebelum `ENTRYPOINT`.
```start
FROM eclipse-temurin:25-jre
WORKDIR /app
COPY target/kedai.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
```
```solve
FROM eclipse-temurin:25-jre
WORKDIR /app
COPY target/kedai.jar app.jar
RUN useradd --system kedai
USER kedai
ENTRYPOINT ["java", "-jar", "app.jar"]
```
~ RUN useradd --system kedai :: Penggunanya dibuat
~ USER kedai ENTRYPOINT :: Dipakai sebelum program berjalan
* Dua baris: `RUN useradd ...` lalu `USER ...`.
