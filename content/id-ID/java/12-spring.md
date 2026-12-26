# Spring Boot
## jv-sp-mulai | Server pertama | start.spring.io, controller, dan cara menyalakannya. | 8 | jv-sp-quick,jv-sp-syarat,jv-sp-starter
**Spring Boot** adalah kerangka server yang paling banyak dipakai di Java. Server, JSON, dan catatan sudah terpasang dan siap jalan.
1. Buka start.spring.io.
2. Pilih Maven, Java, Spring Boot 4.2 (bukan SNAPSHOT), dan Java 25.
3. Isi Group `id.kedaisabrina` dan Artifact `kedai`.
4. Tambahkan **Spring Web** dan **Validation**.
5. Unduh, buka zip-nya, lalu buka foldernya di editor.
Isi `pom.xml` jauh lebih pendek, karena `spring-boot-starter-parent` sudah menentukan versi ratusan pustaka yang cocok satu sama lain.
```java
// src/main/java/id/kedaisabrina/kedai/KedaiApplication.java
package id.kedaisabrina.kedai;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class KedaiApplication {
    public static void main(String[] args) {
        SpringApplication.run(KedaiApplication.class, args);
    }
}
```
```java
// src/main/java/id/kedaisabrina/kedai/SapaController.java
package id.kedaisabrina.kedai;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
class SapaController {
    record Sapaan(String pesan, int panjang) {}

    @GetMapping("/sapa")
    Sapaan sapa(@RequestParam(defaultValue = "tamu") String nama) {
        return new Sapaan("Halo, " + nama, nama.length());
    }
}
```
Nyalakan dengan `./mvnw spring-boot:run`, atau `mvnw.cmd spring-boot:run` di Windows. Lalu dari terminal lain:
```bash
curl "localhost:8080/sapa?nama=Budi"
echo
curl -i localhost:8080/sapa
```
```out
{"pesan":"Halo, Budi","panjang":4}
HTTP/1.1 200
Content-Type: application/json
Content-Length: 34

{"pesan":"Halo, tamu","panjang":4}
```
: @SpringBootApplication :: Mencari kelas lain di paket ini **dan di bawahnya**.
: @RestController :: Kelas ini menjawab permintaan. Hasilnya menjadi JSON.
: @GetMapping("/sapa") :: Melayani GET ke `/sapa`.
: @RequestParam :: Nilai setelah `?` di alamat.
### Muat ulang otomatis
Tambahkan **Spring Boot DevTools** saat membuat proyek. Server menyala ulang sendiri setelah kodenya dikompilasi.
! Web server failed to start. Port 8080 was already in use. | Port 8080 sedang dipakai. | Server sebelumnya belum dimatikan. | Hentikan dengan Ctrl+C, atau tulis `server.port=8081` di `application.properties`.
! Whitelabel Error Page ... status=404 | Tidak ada controller untuk alamat itu. | Salah alamat, atau controllernya di luar paket utama. | Taruh kelasnya di dalam paket yang sama dengan kelas utama.
?? jv-sp-mulai-waktu | tulis | Controller kecil | 25
Tulis `@RestController class JamController` dengan method `String buka()` yang melayani `GET /jam` dan mengembalikan `"08.00-22.00"`.
```solve
@RestController
class JamController {
    @GetMapping("/jam")
    String buka() {
        return "08.00-22.00";
    }
}
```
~ @RestController class JamController { :: Controllernya ditandai
~ @GetMapping("/jam") :: Alamatnya benar
~ String buka() { :: Methodnya ada
~ return "08.00-22.00"; :: Isinya benar
* Dua anotasi: satu di atas kelas, satu di atas method.
## jv-sp-suntik | Dependency injection | Spring yang membuat dan memasangkan objek. | 7 | jv-sp-di
Kamu tidak menulis `new MenuService()`. Tandai kelasnya, minta lewat konstruktor, dan Spring yang memasangkan.
```java
// src/main/java/id/kedaisabrina/kedai/menu/Menu.java
package id.kedaisabrina.kedai.menu;

public record Menu(long id, String nama, long harga) {}
```
```java
// src/main/java/id/kedaisabrina/kedai/menu/MenuService.java
package id.kedaisabrina.kedai.menu;

import java.util.Comparator;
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
        return data.values().stream().sorted(Comparator.comparingLong(Menu::id)).toList();
    }

    public Optional<Menu> cari(long id) {
        return Optional.ofNullable(data.get(id));
    }

    public Menu tambah(String nama, long harga) {
        var menu = new Menu(nomor.incrementAndGet(), nama, harga);
        data.put(menu.id(), menu);
        return menu;
    }

    public boolean hapus(long id) {
        return data.remove(id) != null;
    }
}
```
```java
@RestController
class MenuController {
    private final MenuService menu;

    MenuController(MenuService menu) {
        this.menu = menu;
    }
}
```
: @Service :: Objeknya dibuat Spring dan disebut **bean**. Hanya satu untuk seluruh aplikasi.
: Konstruktor :: Spring mencari bean yang jenisnya cocok, lalu memasukkannya.
: @Component, @Repository :: Sama, dengan nama yang menjelaskan tugasnya.
Karena satu bean dipakai banyak permintaan sekaligus, jangan menyimpan data milik satu pengguna di isiannya. Itulah kenapa contoh ini memakai `ConcurrentHashMap`.
### Bean dari kelas milik orang lain
Kamu tidak bisa menempelkan `@Service` pada `Clock`. Buat lewat `@Bean`:
```java
// src/main/java/id/kedaisabrina/kedai/Alat.java
package id.kedaisabrina.kedai;

import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
class Alat {
    @Bean
    Clock jam() {
        return Clock.systemUTC();
    }
}
```
```banding java
@Autowired
private MenuService menu;
---
private final MenuService menu;

MenuController(MenuService menu) {
    this.menu = menu;
}
---
Lewat konstruktor, isiannya bisa `final`, dan di tes kamu cukup menulis `new MenuController(palsu)`.
```
! Parameter 0 of constructor in ... required a bean of type 'MenuService' that could not be found. | Spring tidak punya bean jenis itu. | Lupa `@Service`, atau kelasnya di luar paket utama. | Tambahkan anotasinya dan periksa paketnya.
?? jv-sp-suntik-layanan | isi | Pasang lewat konstruktor | 25
Lengkapi supaya Spring membuat `StrukService` dan memberinya `Clock`.
```start
@___
class StrukService {
    private final Clock jam;

    StrukService(___ jam) {
        this.jam = jam;
    }

    Instant dibuat() {
        return jam.instant();
    }
}
```
```solve
@Service
class StrukService {
    private final Clock jam;

    StrukService(Clock jam) {
        this.jam = jam;
    }

    Instant dibuat() {
        return jam.instant();
    }
}
```
~ @Service class StrukService { :: Dijadikan bean
~ StrukService(Clock jam) { :: Diminta lewat konstruktor
* Anotasinya sama dengan `MenuService`.
## jv-sp-rute | API lengkap | GET, POST, DELETE, dan statusnya. | 8 | jv-sp-map,jv-sp-respon
```java
// src/main/java/id/kedaisabrina/kedai/menu/MenuController.java
package id.kedaisabrina.kedai.menu;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponentsBuilder;

@RestController
@RequestMapping("/api/menu")
class MenuController {
    record MenuBaru(String nama, long harga) {}

    private final MenuService menu;

    MenuController(MenuService menu) {
        this.menu = menu;
    }

    @GetMapping
    List<Menu> semua(@RequestParam(defaultValue = "0") long minimal) {
        return menu.semua().stream().filter(m -> m.harga() >= minimal).toList();
    }

    @GetMapping("/{id}")
    ResponseEntity<Menu> satu(@PathVariable long id) {
        return ResponseEntity.of(menu.cari(id));
    }

    @PostMapping
    ResponseEntity<Menu> tambah(@RequestBody MenuBaru isi, UriComponentsBuilder alamat) {
        var baru = menu.tambah(isi.nama(), isi.harga());
        return ResponseEntity.created(alamat.path("/api/menu/{id}").build(baru.id())).body(baru);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void hapus(@PathVariable long id) {
        menu.hapus(id);
    }
}
```
```bash
curl -i localhost:8080/api/menu --json '{"nama":"Kopi","harga":18000}'
```
```out
HTTP/1.1 201
Location: http://localhost:8080/api/menu/1
Content-Type: application/json

{"id":1,"nama":"Kopi","harga":18000}
```
```bash
curl -o /dev/null --json '{"nama":"Teh","harga":10000}' localhost:8080/api/menu
curl "localhost:8080/api/menu?minimal=15000"; echo
curl -o /dev/null -w "%{http_code}\n" localhost:8080/api/menu/99
curl -o /dev/null -w "%{http_code}\n" -X DELETE localhost:8080/api/menu/2
curl -o /dev/null -w "%{http_code}\n" localhost:8080/api/menu/abc
```
```out
[{"id":1,"nama":"Kopi","harga":18000}]
404
204
400
```
: @PathVariable :: Bagian dari alamat. `abc` bukan angka, jadi langsung dijawab 400.
: @RequestBody :: JSON kiriman menjadi record.
: ResponseEntity.of :: 200 kalau ada isinya, 404 kalau `Optional` kosong.
: ResponseEntity.created :: 201 beserta header `Location`.
: @ResponseStatus :: Status tetap untuk method ini.
> Kembalikan record khusus untuk jawaban, jangan objek database. Kolom baru tidak ikut bocor ke pengguna.
?? jv-sp-rute-hapus | isi | Rute untuk pesanan | 30
Lengkapi: `GET /api/pesanan/7` mengambil angka dari alamat, dan `POST /api/pesanan` membaca JSON lalu menjawab 201.
```start
@RestController
@RequestMapping("/api/pesanan")
class PesananController {
    @GetMapping("/{id}")
    Pesanan satu(@___ long id) {
        return new Pesanan(id);
    }

    @___
    @ResponseStatus(HttpStatus.___)
    Pesanan buat(@___ PesananBaru isi) {
        return new Pesanan(1);
    }
}
```
```solve
@RestController
@RequestMapping("/api/pesanan")
class PesananController {
    @GetMapping("/{id}")
    Pesanan satu(@PathVariable long id) {
        return new Pesanan(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Pesanan buat(@RequestBody PesananBaru isi) {
        return new Pesanan(1);
    }
}
```
~ @PathVariable long id :: Dari alamat
~ @PostMapping :: Melayani POST
~ HttpStatus.CREATED :: Status 201
~ @RequestBody PesananBaru isi :: Dari JSON kiriman
* 201 bernama `CREATED`.
## jv-sp-periksa | Memeriksa kiriman | Aturan di record dan @Valid. | 7 | jv-sp-valid,jv-jakarta-valid
Controller tadi menerima harga minus dan nama kosong. Tulis aturannya di record:
```java
// src/main/java/id/kedaisabrina/kedai/menu/MenuBaru.java
package id.kedaisabrina.kedai.menu;

import jakarta.validation.constraints.*;

public record MenuBaru(
    @NotBlank(message = "Nama wajib diisi") @Size(max = 60) String nama,
    @Positive(message = "Harga harus lebih dari 0") @Max(10_000_000) long harga) {}
```
Hapus record `MenuBaru` lama dari controller, lalu tambahkan `@Valid`:
```java
@PostMapping
ResponseEntity<Menu> tambah(@Valid @RequestBody MenuBaru isi, UriComponentsBuilder alamat) {
```
```bash
curl localhost:8080/api/menu --json '{"nama":" ","harga":-5}'; echo
```
```out
{"timestamp":"2026-12-24T19:27:25.444Z","status":400,"error":"Bad Request","path":"/api/menu"}
```
Permintaannya ditolak sebelum menyentuh service. Jawaban bawaan ini belum menyebut isian mana yang salah. Kita perbaiki di pelajaran berikutnya.
: @NotBlank :: Teks tidak boleh kosong atau hanya spasi.
: @NotNull :: Wajib ada. Untuk angka, pakai `Long`, bukan `long`, supaya yang tidak dikirim ketahuan.
: @Size, @Min, @Max, @Positive :: Batas panjang dan nilai.
: @Email, @Pattern :: Bentuk teks.
: @Valid di dalam record :: Memeriksa objek dan daftar di dalamnya juga: `List<@Valid Baris> baris`.
> Aturan yang butuh database, seperti "nama belum dipakai", diperiksa di service. Anotasi cukup untuk bentuk datanya.
! @Valid tidak berpengaruh | Data yang salah tetap masuk. | Pustaka Validation belum terpasang, atau `@Valid` lupa ditulis di parameter. | Tambahkan `spring-boot-starter-validation`.
?? jv-sp-periksa-daftar | tulis | Aturan pendaftaran | 30
Tulis `record Pendaftaran` dengan `String email` yang diberi `@NotBlank` dan `@Email`, lalu `String sandi` yang diberi `@Size(min = 12, max = 72)`.
```solve
record Pendaftaran(
    @NotBlank @Email String email,
    @Size(min = 12, max = 72) String sandi) {}
```
~ record Pendaftaran( :: Recordnya ada
~ @NotBlank :: Email wajib diisi
~ @Email :: Bentuk email diperiksa
~ @Size(min = 12, max = 72) String sandi :: Panjang sandi dibatasi
* Anotasi ditulis di depan setiap isian.
## jv-sp-galat | Jawaban galat | ProblemDetail dan satu tempat untuk semua galat. | 8 | jv-sp-ex,jv-sp-problem,jv-rfc9457
```java
// src/main/java/id/kedaisabrina/kedai/PenangananGalat.java
package id.kedaisabrina.kedai;

import java.util.Map;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@RestControllerAdvice
class PenangananGalat extends ResponseEntityExceptionHandler {
    private static final Logger log = LoggerFactory.getLogger(PenangananGalat.class);

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException e, HttpHeaders header, HttpStatusCode status, WebRequest minta) {
        Map<String, String> salah = e.getBindingResult().getFieldErrors().stream()
            .collect(Collectors.toMap(f -> f.getField(), f -> String.valueOf(f.getDefaultMessage()), (a, b) -> a));
        var isi = ProblemDetail.forStatusAndDetail(status, "Ada isian yang salah");
        isi.setProperty("isian", salah);
        return handleExceptionInternal(e, isi, header, status, minta);
    }

    @ExceptionHandler
    ProblemDetail tidakAda(TidakAda e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler
    ProblemDetail lainnya(Exception e) {
        log.error("Galat yang tidak ditangani", e);
        return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Ada masalah di server");
    }
}
```
```java
// src/main/java/id/kedaisabrina/kedai/TidakAda.java
package id.kedaisabrina.kedai;

public class TidakAda extends RuntimeException {
    public TidakAda(String apa, long id) {
        super(apa + " " + id + " tidak ada");
    }
}
```
Controller menjadi lebih pendek, karena cukup melempar galat:
```java
@GetMapping("/{id}")
Menu satu(@PathVariable long id) {
    return menu.cari(id).orElseThrow(() -> new TidakAda("Menu", id));
}
```
```bash
curl -i localhost:8080/api/menu --json '{"nama":" ","harga":-5}'; echo
curl localhost:8080/api/menu/99; echo
curl localhost:8080/api/menu/rusak; echo
```
```out
HTTP/1.1 400
Content-Type: application/problem+json

{"detail":"Ada isian yang salah","status":400,"title":"Bad Request","isian":{"nama":"Nama wajib diisi","harga":"Harga harus lebih dari 0"}}
{"detail":"Menu 99 tidak ada","status":404,"title":"Not Found"}
{"detail":"Ada masalah di server","status":500,"title":"Internal Server Error"}
```
`/rusak` sengaja melempar galat yang berisi rahasia. Pengguna hanya melihat kalimat umum, sedangkan rincian lengkapnya ada di catatan server.
: ProblemDetail :: Bentuk galat standar, RFC 9457. Jenis isinya `application/problem+json`.
: @RestControllerAdvice :: Berlaku untuk semua controller.
: ResponseEntityExceptionHandler :: Menangani galat bawaan Spring, seperti JSON rusak dan metode yang tidak didukung.
?? jv-sp-galat-stok | tulis | Stok habis menjadi 409 | 30
Di dalam kelas penangan galat, tulis method `ProblemDetail habis(StokHabis e)` yang diberi `@ExceptionHandler` dan mengembalikan `ProblemDetail.forStatusAndDetail` dengan `HttpStatus.CONFLICT` dan pesan galatnya.
```solve
@ExceptionHandler
ProblemDetail habis(StokHabis e) {
    return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage());
}
```
~ @ExceptionHandler ProblemDetail habis(StokHabis e) { :: Menangani StokHabis
~ HttpStatus.CONFLICT :: Status 409
~ e.getMessage() :: Pesannya dikirim
* Bentuknya sama dengan `tidakAda` di atas.
## jv-sp-konfig | Pengaturan | application.properties, profil, dan variabel lingkungan. | 7 | jv-sp-config,jv-sp-profil
```ini
# src/main/resources/application.properties
spring.application.name=kedai
spring.threads.virtual.enabled=true
kedai.nama=Kedai Sabrina
kedai.buka=08:00
kedai.ongkir=12000
```
```ini
# src/main/resources/application-produksi.properties
kedai.ongkir=15000
```
```java
// src/main/java/id/kedaisabrina/kedai/PengaturanKedai.java
package id.kedaisabrina.kedai;

import jakarta.validation.constraints.*;
import java.time.LocalTime;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("kedai")
public record PengaturanKedai(@NotBlank String nama, @NotNull LocalTime buka, @Min(0) long ongkir) {}
```
Tambahkan `@ConfigurationPropertiesScan` di atas kelas utama, lalu minta lewat konstruktor seperti bean lain.
```java
// src/main/java/id/kedaisabrina/kedai/InfoController.java
package id.kedaisabrina.kedai;

import org.springframework.web.bind.annotation.*;

@RestController
class InfoController {
    private final PengaturanKedai kedai;

    InfoController(PengaturanKedai kedai) {
        this.kedai = kedai;
    }

    @GetMapping("/api/info")
    PengaturanKedai info() {
        return kedai;
    }
}
```
```bash
cat a.txt; echo
cat b.txt; echo
```
```out
{"nama":"Kedai Sabrina","buka":"08:00:00","ongkir":12000}
{"nama":"Kedai Sabrina Garut","buka":"08:00:00","ongkir":15000}
```
Baris pertama dari `application.properties`. Baris kedua dijalankan dengan `SPRING_PROFILES_ACTIVE=produksi` dan `KEDAI_NAMA="Kedai Sabrina Garut"`.
### Siapa yang menang
Dari yang paling kuat:
1. Pilihan di terminal: `--kedai.ongkir=0`.
2. Variabel lingkungan: `KEDAI_ONGKIR=0`.
3. `application-produksi.properties`.
4. `application.properties`.
Kalau nilainya melanggar aturan di record, server **menolak menyala**. Itu lebih baik daripada gagal saat ada pembeli.
> Sandi database tidak ditulis di file yang masuk Git. Isi lewat variabel lingkungan: `SPRING_DATASOURCE_PASSWORD`.
: spring.threads.virtual.enabled=true :: Setiap permintaan dilayani thread virtual. Cocok untuk server yang banyak menunggu database.
?? jv-sp-konfig-email | tulis | Pengaturan email | 25
Tulis `record PengaturanEmail(String pengirim, int maksimal)` yang diberi `@ConfigurationProperties("email")`.
```solve
@ConfigurationProperties("email")
record PengaturanEmail(String pengirim, int maksimal) {}
```
~ @ConfigurationProperties("email") :: Awalan namanya `email`
~ record PengaturanEmail(String pengirim, int maksimal) :: Dua isian
* Isian `pengirim` diisi dari `email.pengirim`.
## jv-sp-klien | Memanggil layanan lain | RestClient, batas waktu, dan mencoba ulang. | 7 | jv-sp-restclient,jv-sp-tahan
```java
// src/main/java/id/kedaisabrina/kedai/Ongkir.java
package id.kedaisabrina.kedai;

import java.net.http.HttpClient;
import java.time.Duration;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.*;

@Service
public class Ongkir {
    public record Tarif(String kota, long harga) {}

    private final RestClient klien;

    Ongkir() {
        var pabrik = new JdkClientHttpRequestFactory(HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build());
        pabrik.setReadTimeout(Duration.ofSeconds(3));
        klien = RestClient.builder().baseUrl("http://localhost:8080/kurir").requestFactory(pabrik).build();
    }

    public long untuk(String kota) {
        try {
            Tarif tarif = klien.get().uri("/tarif/{kota}", kota).retrieve().body(Tarif.class);
            return tarif == null ? 0 : tarif.harga();
        } catch (HttpClientErrorException.NotFound e) {
            throw new IllegalArgumentException("Kurir tidak melayani " + kota);
        }
    }
}
```
Untuk mencoba, kita tiru layanan kurirnya di server yang sama:
```java
// src/main/java/id/kedaisabrina/kedai/KurirTiruan.java
package id.kedaisabrina.kedai;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
class KurirTiruan {
    private final Ongkir ongkir;

    KurirTiruan(Ongkir ongkir) {
        this.ongkir = ongkir;
    }

    @GetMapping("/kurir/tarif/{kota}")
    ResponseEntity<Ongkir.Tarif> tarif(@PathVariable String kota) {
        return kota.equals("Garut") ? ResponseEntity.ok(new Ongkir.Tarif(kota, 22_000)) : ResponseEntity.notFound().build();
    }

    @GetMapping("/api/ongkir")
    String cek(@RequestParam String kota) {
        try {
            return "Rp" + ongkir.untuk(kota);
        } catch (IllegalArgumentException e) {
            return e.getMessage();
        }
    }
}
```
```bash
curl "localhost:8080/api/ongkir?kota=Garut"; echo
curl "localhost:8080/api/ongkir?kota=Bulan"; echo
```
```out
Rp22000
Kurir tidak melayani Bulan
```
: uri("/tarif/{kota}", kota) :: Nilainya di-*encode*. Jangan menyambung teks ke alamat.
: retrieve() :: Status 4xx dan 5xx menjadi galat.
: Batas waktu :: Wajib. Layanan lain yang lambat tidak boleh ikut membuat servermu macet.
### Mencoba ulang
```java
@Retryable(maxRetries = 3, delay = 200, multiplier = 2)
public long untuk(String kota) { ... }
```
Anotasi ini ada di Spring Framework 7. Nyalakan dengan `@EnableResilientMethods` di kelas konfigurasi. Hanya ulangi permintaan yang aman diulang, seperti GET.
> Tutorial lama memakai `RestTemplate`. Untuk kode baru, pakai `RestClient`.
?? jv-sp-klien-ambil | isi | Mengambil kurs | 25
Lengkapi supaya `GET /kurs/USD` diubah menjadi `Kurs`.
```start
Kurs ambil(RestClient klien, String kode) {
    return klien.___()
        .___("/kurs/{kode}", kode)
        .___()
        .body(Kurs.___);
}
```
```solve
Kurs ambil(RestClient klien, String kode) {
    return klien.get()
        .uri("/kurs/{kode}", kode)
        .retrieve()
        .body(Kurs.class);
}
```
~ klien.get() :: Metode GET
~ .uri("/kurs/{kode}", kode) :: Alamat dengan variabel
~ .retrieve() :: Mengirim dan memeriksa status
~ .body(Kurs.class) :: Isinya menjadi Kurs
* Urutannya: metode, alamat, kirim, baca.
