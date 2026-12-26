# Data dengan Spring
## jv-sp-flyway | Migrasi database | Skema yang tercatat dan bisa diulang. | 7 | jv-sp-flyway-doc,jv-flyway
Tambahkan tiga hal di start.spring.io: **Spring Data JPA**, **Flyway Migration**, dan **MySQL Driver**. Untuk belajar, tambahkan juga **H2 Database**, supaya tidak perlu memasang MySQL.
```ini
# src/main/resources/application.properties
spring.datasource.url=jdbc:h2:mem:kedai;MODE=MySQL
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.open-in-view=false
```
```sql
-- src/main/resources/db/migration/V1__menu_dan_pesanan.sql
CREATE TABLE menu (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(80) NOT NULL UNIQUE,
  harga BIGINT NOT NULL CHECK (harga > 0),
  stok INT NOT NULL CHECK (stok >= 0)
);

CREATE TABLE pesanan (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  pembeli VARCHAR(80) NOT NULL,
  dibuat TIMESTAMP(6) NOT NULL
);

CREATE TABLE baris_pesanan (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  pesanan_id BIGINT NOT NULL REFERENCES pesanan (id),
  menu_id BIGINT NOT NULL REFERENCES menu (id),
  jumlah INT NOT NULL CHECK (jumlah > 0),
  harga BIGINT NOT NULL
);
```
```sql
-- src/main/resources/db/migration/V2__isi_awal.sql
INSERT INTO menu (nama, harga, stok) VALUES ('Kopi', 18000, 10), ('Teh', 10000, 5), ('Roti', 15000, 0);
```
Nyalakan servernya, dan lihat catatannya:
```bash
cat m.txt
```
```out
Successfully validated 2 migrations
Migrating schema "PUBLIC" to version "1 - menu dan pesanan"
Migrating schema "PUBLIC" to version "2 - isi awal"
Successfully applied 2 migrations to schema "PUBLIC", now at version v2
```
Flyway mencatat file yang sudah dijalankan di tabel `flyway_schema_history`. File baru dijalankan saat server menyala, dan yang lama dilewati.
: V1__nama.sql :: Nomor versi, **dua** garis bawah, lalu keterangan.
: ddl-auto=validate :: Hibernate hanya mencocokkan kelas dengan tabel, tidak mengubah apa pun.
: open-in-view=false :: Database tidak dipakai diam-diam setelah service selesai.
### Aturan yang menyelamatkan
- Jangan mengubah file yang sudah pernah dijalankan. Buat `V3__...`.
- Jangan memakai `ddl-auto=update` di produksi. Perubahannya tidak tercatat dan tidak bisa ditinjau.
- Untuk menghapus kolom: rilis dulu kode yang tidak memakainya, baru hapus.
### Memakai MySQL
```ini
spring.datasource.url=jdbc:mysql://localhost:3306/kedai
spring.datasource.username=kedai
spring.datasource.password=${DB_SANDI}
```
! Migration checksum mismatch for migration version 1 | Isi `V1` berubah setelah dijalankan. | File lama disunting. | Kembalikan isinya, lalu tulis perubahannya di versi baru.
?? jv-sp-flyway-kolom | tulis | Kolom baru | 20 | sql
Isi file `V3__keterangan_menu.sql`: tambahkan kolom `keterangan` berjenis `VARCHAR(200)` ke tabel `menu`.
```solve
ALTER TABLE menu ADD COLUMN keterangan VARCHAR(200);
```
~ ALTER TABLE menu :: Mengubah tabel menu
~ ADD COLUMN keterangan VARCHAR(200) :: Menambah kolomnya
* Tabel yang sudah ada diubah dengan `ALTER TABLE`.
## jv-sp-jpa | Entity dan repository | Tabel menjadi kelas, query dari nama method. | 8 | jv-sp-jpa-doc,jv-sp-query
```java
// src/main/java/id/kedaisabrina/kedai/menu/Menu.java
package id.kedaisabrina.kedai.menu;

import jakarta.persistence.*;

@Entity
public class Menu {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String nama;
    private long harga;
    private int stok;

    protected Menu() {}

    public Menu(String nama, long harga, int stok) {
        this.nama = nama;
        this.harga = harga;
        this.stok = stok;
    }

    public void ambil(int jumlah) {
        if (jumlah > stok) throw new IllegalStateException("Stok " + nama + " tinggal " + stok);
        stok -= jumlah;
    }

    public Long id() { return id; }
    public String nama() { return nama; }
    public long harga() { return harga; }
    public int stok() { return stok; }
}
```
```java
// src/main/java/id/kedaisabrina/kedai/menu/MenuRepository.java
package id.kedaisabrina.kedai.menu;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.*;

public interface MenuRepository extends JpaRepository<Menu, Long> {
    Optional<Menu> findByNama(String nama);

    List<Menu> findByHargaLessThanAndStokGreaterThanOrderByHarga(long harga, int stok);

    @Query("select m from Menu m where lower(m.nama) like lower(concat('%', :kata, '%')) order by m.nama")
    List<Menu> cari(String kata);
}
```
Kamu tidak menulis isinya. Spring Data membuatkan dari **nama methodnya**, atau dari `@Query`.
```java
// src/main/java/id/kedaisabrina/kedai/Coba.java
package id.kedaisabrina.kedai;

import id.kedaisabrina.kedai.menu.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.*;

@Configuration
class Coba {
    @Bean
    CommandLineRunner jalankan(MenuRepository menu) {
        return args -> {
            var baru = menu.save(new Menu("Kopi Susu", 20_000, 7));
            System.out.println("> id baru " + baru.id() + ", semua " + menu.count());
            System.out.println("> " + menu.findByNama("Teh").map(Menu::harga));
            System.out.println("> " + menu.findByHargaLessThanAndStokGreaterThanOrderByHarga(20_000, 0).stream().map(Menu::nama).toList());
            System.out.println("> " + menu.cari("KOPI").stream().map(Menu::nama).toList());
        };
    }
}
```
```bash
grep "^>" log.txt
```
```out
> id baru 4, semua 4
> Optional[10000]
> [Teh, Kopi]
> [Kopi, Kopi Susu]
```
: @Entity :: Kelas ini mewakili satu tabel.
: @Id, @GeneratedValue :: Kunci utama, nomornya dibuat database.
: protected Menu() {} :: Konstruktor kosong untuk Hibernate. Kodemu tidak memakainya.
: JpaRepository :: Memberi `save`, `findById`, `findAll`, `count`, `deleteById`, dan lainnya.
> Entity bukan record, karena Hibernate perlu mengubah isinya. Untuk jawaban API, ubah entity menjadi record.
### Melihat SQL-nya
Tambahkan `logging.level.org.hibernate.SQL=debug`. Biasakan melihatnya saat mengembangkan, supaya query yang berlebihan ketahuan.
! No property 'hrga' found for type 'Menu' | Nama method tidak cocok dengan isian. | Salah ketik di `findBy...`. | Samakan dengan nama isian di entity.
?? jv-sp-jpa-method | tulis | Query dari nama | 30
Tulis `interface PelangganRepository` turunan `JpaRepository<Pelanggan, Long>` dengan method `Optional<Pelanggan> findByEmail(String email)` dan `boolean existsByTelepon(String telepon)`.
```solve
interface PelangganRepository extends JpaRepository<Pelanggan, Long> {
    Optional<Pelanggan> findByEmail(String email);

    boolean existsByTelepon(String telepon);
}
```
~ interface PelangganRepository extends JpaRepository<Pelanggan, Long> { :: Repository untuk Pelanggan
~ Optional<Pelanggan> findByEmail(String email); :: Mencari satu
~ boolean existsByTelepon(String telepon); :: Memeriksa keberadaan
* Isinya tidak perlu ditulis.
## jv-sp-relasi | Relasi dan N+1 | Pesanan dengan barisnya, tanpa ratusan query. | 9 | jv-persist,jv-sp-query
```java
// src/main/java/id/kedaisabrina/kedai/pesanan/Pesanan.java
package id.kedaisabrina.kedai.pesanan;

import id.kedaisabrina.kedai.menu.Menu;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.*;

@Entity
public class Pesanan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String pembeli;
    private Instant dibuat;

    @OneToMany(mappedBy = "pesanan", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<BarisPesanan> baris = new ArrayList<>();

    protected Pesanan() {}

    public Pesanan(String pembeli, Instant dibuat) {
        this.pembeli = pembeli;
        this.dibuat = dibuat;
    }

    public void tambah(Menu menu, int jumlah) {
        baris.add(new BarisPesanan(this, menu, jumlah));
    }

    public long total() {
        return baris.stream().mapToLong(BarisPesanan::subtotal).sum();
    }

    public Long id() { return id; }
    public String pembeli() { return pembeli; }
}
```
```java
// src/main/java/id/kedaisabrina/kedai/pesanan/BarisPesanan.java
package id.kedaisabrina.kedai.pesanan;

import id.kedaisabrina.kedai.menu.Menu;
import jakarta.persistence.*;

@Entity
class BarisPesanan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    private Pesanan pesanan;

    @ManyToOne(fetch = FetchType.LAZY)
    private Menu menu;
    private int jumlah;
    private long harga;

    protected BarisPesanan() {}

    BarisPesanan(Pesanan pesanan, Menu menu, int jumlah) {
        this.pesanan = pesanan;
        this.menu = menu;
        this.jumlah = jumlah;
        this.harga = menu.harga();
    }

    long subtotal() {
        return harga * jumlah;
    }
}
```
Harga **disalin** ke baris pesanan. Kalau besok harganya naik, pesanan lama tidak ikut berubah.
: mappedBy :: Yang menyimpan kunci tamunya adalah `BarisPesanan`.
: cascade :: Menyimpan pesanan ikut menyimpan barisnya.
: LAZY :: Isinya diambil saat dipakai. Tulis selalu pada `@ManyToOne`, karena bawaannya langsung mengambil.
### Masalah N+1
```java
// src/main/java/id/kedaisabrina/kedai/pesanan/PesananRepository.java
package id.kedaisabrina.kedai.pesanan;

import java.util.List;
import org.springframework.data.jpa.repository.*;

public interface PesananRepository extends JpaRepository<Pesanan, Long> {
    @Query("select distinct p from Pesanan p join fetch p.baris order by p.id")
    List<Pesanan> denganBaris();
}
```
```java
// src/main/java/id/kedaisabrina/kedai/Coba.java
package id.kedaisabrina.kedai;

import id.kedaisabrina.kedai.menu.MenuRepository;
import id.kedaisabrina.kedai.pesanan.*;
import jakarta.persistence.EntityManagerFactory;
import java.time.Instant;
import java.util.List;
import java.util.function.Supplier;
import org.hibernate.SessionFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.*;
import org.springframework.transaction.support.TransactionTemplate;

@Configuration
class Coba {
    @Bean
    CommandLineRunner jalankan(MenuRepository menu, PesananRepository pesanan, TransactionTemplate transaksi, EntityManagerFactory pabrik) {
        return args -> {
            transaksi.executeWithoutResult(_ -> {
                var kopi = menu.findByNama("Kopi").orElseThrow();
                for (var nama : List.of("Budi", "Siti", "Joko", "Ayu")) {
                    var p = new Pesanan(nama, Instant.now());
                    p.tambah(kopi, 2);
                    pesanan.save(p);
                }
            });
            var hitung = pabrik.unwrap(SessionFactory.class).getStatistics();
            hitung.setStatisticsEnabled(true);
            for (Supplier<List<Pesanan>> cara : List.<Supplier<List<Pesanan>>>of(pesanan::findAll, pesanan::denganBaris)) {
                hitung.clear();
                long total = transaksi.execute(_ -> cara.get().stream().mapToLong(Pesanan::total).sum());
                System.out.println("> total " + total + " dengan " + hitung.getPrepareStatementCount() + " query");
            }
        };
    }
}
```
```bash
grep "^>" log.txt
```
```out
> total 144000 dengan 5 query
> total 144000 dengan 1 query
```
`findAll` mengambil empat pesanan, lalu satu query **lagi** untuk baris setiap pesanan. Dengan seribu pesanan, itu seribu satu query. `join fetch` mengambil semuanya sekaligus.
! org.hibernate.LazyInitializationException: Cannot lazily initialize collection | Relasinya dibaca setelah transaksi selesai. | Barisnya belum diambil, lalu dipakai di controller. | Ambil dengan `join fetch`, dan ubah menjadi record di dalam service.
?? jv-sp-relasi-ambil | isi | Satu query saja | 30
Lengkapi query supaya pelanggan diambil **bersama** alamatnya, dan relasinya tidak diambil otomatis.
```start
@Entity
class Alamat {
    @Id Long id;

    @ManyToOne(fetch = FetchType.___)
    Pelanggan pelanggan;
}

@Entity
class Pelanggan {
    @Id Long id;

    @OneToMany(___ = "pelanggan")
    List<Alamat> alamat;
}

interface PelangganRepository extends JpaRepository<Pelanggan, Long> {
    @Query("select distinct p from Pelanggan p join ___ p.alamat")
    List<Pelanggan> denganAlamat();
}
```
```solve
@Entity
class Alamat {
    @Id Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    Pelanggan pelanggan;
}

@Entity
class Pelanggan {
    @Id Long id;

    @OneToMany(mappedBy = "pelanggan")
    List<Alamat> alamat;
}

interface PelangganRepository extends JpaRepository<Pelanggan, Long> {
    @Query("select distinct p from Pelanggan p join fetch p.alamat")
    List<Pelanggan> denganAlamat();
}
```
~ FetchType.LAZY :: Tidak diambil otomatis
~ mappedBy = "pelanggan" :: Pemilik relasinya disebut
~ join fetch p.alamat :: Diambil bersama
* Kata setelah `join` berarti "ambil".
## jv-sp-transaksi | Transaksi dan rebutan stok | @Transactional, kunci, dan yang sering gagal. | 8 | jv-sp-tx,jv-sp-lock
```java
// src/main/java/id/kedaisabrina/kedai/pesanan/PesananService.java
package id.kedaisabrina.kedai.pesanan;

import id.kedaisabrina.kedai.menu.MenuRepository;
import java.time.Instant;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PesananService {
    public record Hasil(long id, long total) {}

    private final MenuRepository menu;
    private final PesananRepository pesanan;

    PesananService(MenuRepository menu, PesananRepository pesanan) {
        this.menu = menu;
        this.pesanan = pesanan;
    }

    @Transactional
    public Hasil buat(String pembeli, long menuId, int jumlah) {
        var dipilih = menu.kunci(menuId).orElseThrow();
        dipilih.ambil(jumlah);
        var baru = new Pesanan(pembeli, Instant.now());
        baru.tambah(dipilih, jumlah);
        pesanan.save(baru);
        return new Hasil(baru.id(), baru.total());
    }
}
```
Tambahkan ke `MenuRepository`:
```java
@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("select m from Menu m where m.id = :id")
Optional<Menu> kunci(long id);
```
Lima puluh orang memesan kopi yang tinggal 10, pada saat yang sama:
```java
// src/main/java/id/kedaisabrina/kedai/Coba.java
package id.kedaisabrina.kedai;

import id.kedaisabrina.kedai.menu.*;
import id.kedaisabrina.kedai.pesanan.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.*;

@Configuration
class Coba {
    @Bean
    CommandLineRunner jalankan(MenuRepository menu, PesananRepository pesanan, PesananService layanan) {
        return args -> {
            var kopi = menu.findByNama("Kopi").orElseThrow().id();
            var berhasil = new AtomicInteger();
            var ditolak = new AtomicInteger();
            try (var kerja = Executors.newVirtualThreadPerTaskExecutor()) {
                for (int i = 0; i < 50; i++) {
                    int nomor = i;
                    kerja.submit(() -> {
                        try {
                            layanan.buat("Pembeli " + nomor, kopi, 1);
                            berhasil.incrementAndGet();
                        } catch (IllegalStateException e) {
                            ditolak.incrementAndGet();
                        }
                    });
                }
            }
            System.out.println("> berhasil " + berhasil + ", ditolak " + ditolak);
            System.out.println("> sisa " + menu.findById(kopi).orElseThrow().stok() + ", pesanan " + pesanan.count());
        };
    }
}
```
```bash
grep "^>" log.txt
```
```out
> berhasil 10, ditolak 40
> sisa 0, pesanan 10
```
: @Transactional :: Semua perubahan disimpan bersama, atau dibatalkan bersama.
: Tidak ada menu.save(...) :: Entity yang diambil di dalam transaksi disimpan otomatis saat isinya berubah.
: PESSIMISTIC_WRITE :: Baris itu dikunci (`FOR UPDATE`) sampai transaksi selesai.
: @Version :: Cara lain tanpa kunci. Yang terlambat mendapat galat, lalu mencoba lagi. Cocok kalau rebutan jarang.
### Yang sering gagal
- Method `@Transactional` dipanggil dari **kelas yang sama**. Pembungkusnya terlewati, jadi tidak ada transaksi.
- Galat yang diperiksa, seperti `IOException`, **tidak** membatalkan. Tulis `@Transactional(rollbackFor = Exception.class)`.
- Memanggil API lain di dalam transaksi. Sambungan database tertahan selama menunggu.
?? jv-sp-transaksi-pindah | tulis | Pindah saldo | 30
Tulis method `void pindah(Akun dari, Akun ke, long jumlah)` dengan `public` dan `@Transactional`, yang memanggil `dari.kurangi(jumlah)` lalu `ke.tambah(jumlah)`.
```solve
@Transactional
public void pindah(Akun dari, Akun ke, long jumlah) {
    dari.kurangi(jumlah);
    ke.tambah(jumlah);
}
```
~ @Transactional public void pindah(Akun dari, Akun ke, long jumlah) { :: Dibungkus transaksi
~ dari.kurangi(jumlah); :: Saldo berkurang
~ ke.tambah(jumlah); :: Saldo bertambah
* Kalau langkah kedua gagal, langkah pertama ikut batal.
## jv-sp-halaman | Halaman dan proyeksi | Mengambil secukupnya. | 6 | jv-sp-paging,jv-sp-proyeksi
```java
// src/main/java/id/kedaisabrina/kedai/menu/MenuController.java
package id.kedaisabrina.kedai.menu;

import java.util.List;
import org.springframework.data.domain.*;
import org.springframework.web.bind.annotation.*;

@RestController
class MenuController {
    record Halaman<T>(List<T> isi, int halaman, long total, boolean adaLagi) {}

    private final MenuRepository menu;

    MenuController(MenuRepository menu) {
        this.menu = menu;
    }

    @GetMapping("/api/menu")
    Halaman<MenuRingkas> semua(@RequestParam(defaultValue = "1") int halaman, @RequestParam(defaultValue = "20") int ukuran) {
        var minta = PageRequest.of(Math.max(halaman, 1) - 1, Math.clamp(ukuran, 1, 100), Sort.by("harga").and(Sort.by("id")));
        Page<MenuRingkas> hasil = menu.findAllBy(minta);
        return new Halaman<>(hasil.getContent(), hasil.getNumber() + 1, hasil.getTotalElements(), hasil.hasNext());
    }
}
```
```java
// src/main/java/id/kedaisabrina/kedai/menu/MenuRingkas.java
package id.kedaisabrina.kedai.menu;

public record MenuRingkas(Long id, String nama, long harga) {}
```
Lalu di `MenuRepository`, tambahkan `Page<MenuRingkas> findAllBy(Pageable halaman);`.
```bash
curl "localhost:8080/api/menu?ukuran=2"; echo
curl "localhost:8080/api/menu?ukuran=2&halaman=2"; echo
```
```out
{"isi":[{"id":2,"nama":"Teh","harga":10000},{"id":3,"nama":"Roti","harga":15000}],"halaman":1,"total":3,"adaLagi":true}
{"isi":[{"id":1,"nama":"Kopi","harga":18000}],"halaman":2,"total":3,"adaLagi":false}
```
: Pageable :: Nomor halaman, ukuran, dan urutan. Halaman Spring dimulai dari **0**.
: Page :: Isi beserta jumlah seluruhnya. Butuh satu query `count` tambahan.
: Slice :: Hanya tahu apakah masih ada lagi. Lebih murah untuk "muat lebih banyak".
: MenuRingkas :: **Proyeksi**. Kolom yang tidak disebut tidak ikut diambil dari database.
> Selalu batasi ukurannya. Tanpa `Math.clamp`, satu permintaan `?ukuran=1000000` bisa membuat server kehabisan memori.
Urutkan juga dengan `id`, supaya menu berharga sama tidak muncul dua kali di halaman berbeda.
?? jv-sp-halaman-batas | isi | Batasi ukurannya | 25
Lengkapi supaya halaman pertama dari pengguna (1) menjadi 0, dan ukurannya antara 1 dan 50.
```start
PageRequest minta(int halaman, int ukuran) {
    return PageRequest.___(Math.max(halaman, 1) - ___, Math.___(ukuran, 1, 50));
}
```
```solve
PageRequest minta(int halaman, int ukuran) {
    return PageRequest.of(Math.max(halaman, 1) - 1, Math.clamp(ukuran, 1, 50));
}
```
~ PageRequest.of(Math.max(halaman, 1) - 1, :: Halaman dimulai dari nol
~ Math.clamp(ukuran, 1, 50) :: Ukurannya dijepit
* Method penjepitnya bernama `clamp`.
