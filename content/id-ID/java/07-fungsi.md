# Lambda dan stream
## jv-lambda | Lambda | Fungsi sebagai nilai. | 7 | jv-lambda-doc,jv-api-function
```java
void main() {
    Function<String, Integer> panjang = s -> s.length();
    Predicate<Integer> murah = h -> h < 15_000;
    Supplier<String> salam = () -> "Selamat pagi";
    Consumer<String> cetak = s -> IO.println("> " + s);
    BiFunction<Long, Integer, Long> total = (harga, jumlah) -> harga * jumlah;
    UnaryOperator<String> besar = String::toUpperCase;

    IO.println(panjang.apply("kopi") + " " + murah.test(10_000));
    cetak.accept(salam.get());
    IO.println(total.apply(18_000L, 2) + " " + besar.apply("teh"));
    IO.println(murah.negate().test(10_000) + " " + panjang.andThen(n -> n * 10).apply("kopi"));
}
```
```out
4 true
> Selamat pagi
36000 TEH
false 40
```
: Function<A, B> :: Menerima A, menghasilkan B.
: Predicate<A> :: Menghasilkan `true` atau `false`.
: Supplier<A> :: Tidak menerima apa-apa, menghasilkan A.
: Consumer<A> :: Menerima A, tidak menghasilkan apa-apa.
: String::toUpperCase :: Merujuk method yang sudah ada.
### Mengirim fungsi ke method
```java
long hitung(List<Long> harga, UnaryOperator<Long> aturan) {
    long hasil = 0;
    for (long h : harga) hasil += aturan.apply(h);
    return hasil;
}

void main() {
    var harga = List.of(18_000L, 10_000L);
    IO.println(hitung(harga, h -> h));
    IO.println(hitung(harga, h -> h * 90 / 100));
}
```
```out
28000
25200
```
Perulangannya ditulis sekali. Aturannya dikirim dari luar.
### Variabel dari luar
```java
void main() {
    int nomor = 0;
    List.of("a", "b").forEach(x -> nomor++);
}
```
```out
Main.java:3: error: local variables referenced from a lambda expression must be final or effectively final
    List.of("a", "b").forEach(x -> nomor++);
                                   ^
1 error
error: compilation failed
```
Lambda hanya boleh membaca variabel lokal yang tidak pernah berubah. Untuk menghitung, pakai stream atau perulangan biasa.
?? jv-lambda-aturan | tulis | Aturan sebagai nilai | 25
Buat `Predicate<String> kosong` yang memakai `String::isBlank`, dan `Function<Integer, Integer> gandakan` yang mengalikan dengan 2.
```solve
Predicate<String> kosong = String::isBlank;
Function<Integer, Integer> gandakan = n -> n * 2;
```
~ Predicate<String> kosong = String::isBlank; :: Merujuk method yang ada
~ Function<Integer, Integer> gandakan = :: Menerima dan menghasilkan angka
~ * 2; :: Dikalikan dua
* Rujukan method memakai `::` tanpa kurung.
## jv-stream-dasar | Stream | Menyaring, mengubah, dan menjumlah. | 8 | jv-stream,jv-api-stream
```java
record Menu(String nama, String jenis, long harga) {}

void main() {
    var menu = List.of(
        new Menu("Kopi", "minuman", 18_000),
        new Menu("Teh", "minuman", 10_000),
        new Menu("Roti", "makanan", 15_000));

    List<String> minuman = menu.stream()
        .filter(m -> m.jenis().equals("minuman"))
        .sorted(Comparator.comparingLong(Menu::harga))
        .map(Menu::nama)
        .toList();
    IO.println(minuman);

    IO.println(menu.stream().mapToLong(Menu::harga).sum());
    IO.println(menu.stream().mapToLong(Menu::harga).average().orElse(0));
    IO.println(menu.stream().anyMatch(m -> m.harga() < 12_000));
    IO.println(menu.stream().max(Comparator.comparingLong(Menu::harga)).map(Menu::nama));
    IO.println(IntStream.rangeClosed(1, 4).map(n -> n * n).sum());
}
```
```out
[Teh, Kopi]
43000
14333.333333333334
true
Optional[Kopi]
30
```
: filter :: Menyisakan yang memenuhi syarat.
: map :: Mengubah setiap isi.
: sorted, distinct, limit, skip :: Mengurutkan, membuang yang kembar, membatasi, melewati.
: toList, sum, max, anyMatch, count :: Langkah **akhir** yang menghasilkan jawaban.
Baca dari atas ke bawah seperti kalimat: ambil menu, saring minuman, urutkan harga, ambil namanya.
### Malas, dan sekali pakai
```java
void main() {
    var s = Stream.of("kopi", "teh", "roti")
        .filter(x -> { IO.println("periksa " + x); return x.length() == 3; });
    IO.println("belum ada yang berjalan");
    IO.println(s.findFirst().get());
    s.count();
}
```
```out
belum ada yang berjalan
periksa kopi
periksa teh
teh
Exception in thread "main" java.lang.IllegalStateException: stream has already been operated upon or closed
	at java.base/java.util.stream.AbstractPipeline.evaluate(AbstractPipeline.java:260)
	at java.base/java.util.stream.ReferencePipeline.count(ReferencePipeline.java:750)
	at Main.main(Main.java:6)
```
Tidak ada yang dikerjakan sebelum langkah akhir, dan berhenti begitu jawabannya ketemu. `roti` tidak pernah diperiksa. Stream yang sudah dipakai tidak bisa dipakai lagi.
> `filter` dan `map` jangan mengubah data lain. Kalau butuh efek samping, perulangan biasa lebih jelas.
?? jv-stream-dasar-murah | tulis | Nama yang murah | 30
Tulis `List<String> murah(List<Menu> menu, long batas)`: saring yang harganya kurang dari `batas`, ambil namanya, urutkan dengan `sorted()`, lalu jadikan daftar.
```solve
List<String> murah(List<Menu> menu, long batas) {
    return menu.stream()
        .filter(m -> m.harga() < batas)
        .map(Menu::nama)
        .sorted()
        .toList();
}
```
~ menu.stream() :: Mulai dari stream
~ .filter( :: Menyaring
~ .harga() < batas :: Dibandingkan dengan batas
~ .map( :: Mengambil nama
~ .sorted() :: Diurutkan
~ .toList(); :: Dijadikan daftar
* Saring dulu selagi masih berupa `Menu`, baru ambil namanya.
## jv-kumpul | Mengumpulkan | Collectors: kelompok, peta, dan gabungan. | 7 | jv-api-collectors
```java
record Pesanan(String kota, String menu, long total) {}

void main() {
    var data = List.of(
        new Pesanan("Bandung", "Kopi", 36_000),
        new Pesanan("Garut", "Teh", 10_000),
        new Pesanan("Bandung", "Teh", 20_000));

    Map<String, Long> perKota = data.stream()
        .collect(Collectors.groupingBy(Pesanan::kota, TreeMap::new, Collectors.summingLong(Pesanan::total)));
    IO.println(perKota);

    var menuPerKota = data.stream().collect(Collectors.groupingBy(
        Pesanan::kota, TreeMap::new, Collectors.mapping(Pesanan::menu, Collectors.toList())));
    IO.println(menuPerKota);

    IO.println(data.stream().collect(Collectors.partitioningBy(p -> p.total() > 15_000, Collectors.counting())));
    IO.println(data.stream().map(Pesanan::menu).distinct().collect(Collectors.joining(", ", "[", "]")));
}
```
```out
{Bandung=56000, Garut=10000}
{Bandung=[Kopi, Teh], Garut=[Teh]}
{false=1, true=2}
[Kopi, Teh]
```
: groupingBy :: Mengelompokkan menurut kunci. Parameter terakhir menentukan apa yang dihitung di setiap kelompok.
: partitioningBy :: Dua kelompok: `true` dan `false`.
: joining :: Menyambung teks dengan pemisah.
: summarizingLong :: Jumlah, rata-rata, terkecil, dan terbesar sekaligus.
### Menjadi peta
```java
record Menu(String kode, long harga) {}

void main() {
    var a = List.of(new Menu("K1", 18_000), new Menu("T1", 10_000));
    IO.println(new TreeMap<>(a.stream().collect(Collectors.toMap(Menu::kode, Menu::harga))));

    var b = List.of(new Menu("K1", 18_000), new Menu("K1", 20_000));
    IO.println(b.stream().collect(Collectors.toMap(Menu::kode, Menu::harga, Math::max)));
    b.stream().collect(Collectors.toMap(Menu::kode, Menu::harga));
}
```
```out
{K1=18000, T1=10000}
{K1=20000}
Exception in thread "main" java.lang.IllegalStateException: Duplicate key K1 (attempted merging values 18000 and 20000)
	at java.base/java.util.stream.Collectors.duplicateKeyException(Collectors.java:135)
	...
	at Main.main(Main.java:9)
```
`toMap` menolak kunci kembar. Tentukan pemenangnya di parameter ketiga.
### Membuka lapisan
```java
void main() {
    var perMeja = List.of(List.of("kopi", "roti"), List.of("teh"));
    IO.println(perMeja.stream().flatMap(List::stream).toList());
}
```
```out
[kopi, roti, teh]
```
?? jv-kumpul-jenis | isi | Jumlah per jenis | 30
Lengkapi supaya hasilnya berapa banyak menu di setiap jenis.
```start
Map<String, Long> perJenis(List<Menu> menu) {
    return menu.stream()
        .___(Collectors.___(Menu::jenis, Collectors.___()));
}
```
```solve
Map<String, Long> perJenis(List<Menu> menu) {
    return menu.stream()
        .collect(Collectors.groupingBy(Menu::jenis, Collectors.counting()));
}
```
~ .collect(Collectors.groupingBy(Menu::jenis, :: Dikelompokkan menurut jenis
~ Collectors.counting() :: Dihitung per kelompok
* Langkah akhirnya bernama `collect`.
* Yang terakhir berarti "menghitung".
## jv-opsional | Optional | Hasil yang mungkin tidak ada. | 6 | jv-api-optional
```java
record Menu(String nama, long harga) {}

List<Menu> MENU = List.of(new Menu("Kopi", 18_000));

Optional<Menu> cari(String nama) {
    return MENU.stream().filter(m -> m.nama().equals(nama)).findFirst();
}

void main() {
    IO.println(cari("Kopi").map(Menu::harga).orElse(0L));
    IO.println(cari("Susu").map(Menu::harga).orElse(0L));
    cari("Kopi").ifPresentOrElse(
        m -> IO.println("Ada " + m.nama()),
        () -> IO.println("Tidak ada"));
    IO.println(cari("Susu").isPresent());
}
```
```out
18000
0
Ada Kopi
false
```
Jenis kembalinya memberi tahu pemanggil: siapkan dirimu untuk hasil kosong. `null` tidak memberi peringatan apa pun.
### Menuntut hasil
```java
void main() {
    Optional<String> kosong = Optional.empty();
    IO.println(kosong.or(() -> Optional.of("cadangan")).get());
    kosong.orElseThrow(() -> new NoSuchElementException("Menu tidak ada"));
}
```
```out
cadangan
Exception in thread "main" java.util.NoSuchElementException: Menu tidak ada
	at Main.lambda$main$1(Main.java:4)
	at java.base/java.util.Optional.orElseThrow(Optional.java:403)
	at Main.main(Main.java:4)
```
### Yang sering keliru
```banding java
Optional<Menu> hasil = cari("Kopi");
if (hasil.isPresent()) {
    return hasil.get().harga();
}
return 0;
---
return cari("Kopi").map(Menu::harga).orElse(0L);
---
`isPresent` lalu `get` sama panjangnya dengan memeriksa `null`. Pakai `map` dan `orElse`.
```
: Pakai untuk :: Nilai kembali method yang mencari sesuatu.
: Jangan untuk :: Parameter, isian kelas, dan daftar. Daftar kosong sudah cukup.
?? jv-opsional-harga | ganti | Rantai Optional | 25
Ringkas method ini dengan `map` dan `orElse`, tanpa `isPresent` dan `get`.
```start
String namaMenu(String kode) {
    Optional<Menu> hasil = cari(kode);
    if (hasil.isPresent()) {
        return hasil.get().nama();
    }
    return "-";
}
```
```solve
String namaMenu(String kode) {
    return cari(kode).map(Menu::nama).orElse("-");
}
```
~ cari(kode).map( :: Mengubah isinya kalau ada
~ .orElse("-"); :: Nilai cadangan
!~ isPresent :: Tanpa isPresent
!~ .get() :: Tanpa get
* `map` tidak melakukan apa-apa kalau isinya kosong.
## jv-stream-lanjut | Stream lanjutan | Jendela, reduce, dan kapan berhenti memakai stream. | 6 | jv-gatherers,jv-api-stream
```java
void main() {
    var jualan = List.of(5, 8, 2, 9, 4);
    IO.println(jualan.stream().gather(Gatherers.windowFixed(2)).toList());
    IO.println(jualan.stream().gather(Gatherers.windowSliding(3))
        .map(w -> w.stream().mapToInt(Integer::intValue).sum()).toList());
    IO.println(jualan.stream().gather(Gatherers.scan(() -> 0, Integer::sum)).toList());
    IO.println(jualan.stream().reduce(1, (a, b) -> a * b));
    IO.println(jualan.stream().takeWhile(n -> n > 4).toList());
    IO.println(Stream.iterate(1, n -> n < 100, n -> n * 3).toList());
}
```
```out
[[5, 8], [2, 9], [4]]
[15, 19, 15]
[5, 13, 15, 24, 28]
2880
[5, 8]
[1, 3, 9, 27, 81]
```
: windowFixed(2) :: Memotong menjadi kelompok berisi dua. Cocok untuk mengirim data bertahap.
: windowSliding(3) :: Jendela yang bergeser, misalnya untuk rata-rata tiga hari.
: scan :: Jumlah berjalan.
: reduce :: Menggabung semuanya menjadi satu nilai.
Gatherers ada sejak Java 24.
### Stream paralel
`parallelStream()` membagi pekerjaan ke beberapa inti prosesor. Untuk daftar kecil, pembagiannya lebih mahal daripada pekerjaannya. Jangan dipakai untuk memanggil database atau jaringan. Ukur dulu sebelum memakainya.
### Kapan perulangan lebih baik
- Kamu butuh nomor urut dan isi sebelumnya sekaligus.
- Ada galat yang harus ditangani di setiap langkah.
- Rantainya sudah lebih dari enam langkah dan sulit dibaca.
?? jv-stream-lanjut-kirim | tulis | Kirim bertahap | 25
Tulis `List<List<String>> bagi(List<String> email)` yang memotong daftar menjadi kelompok berisi 100 dengan `Gatherers.windowFixed`.
```solve
List<List<String>> bagi(List<String> email) {
    return email.stream().gather(Gatherers.windowFixed(100)).toList();
}
```
~ email.stream() :: Mulai dari stream
~ .gather(Gatherers.windowFixed(100)) :: Kelompok berisi 100
~ .toList(); :: Dijadikan daftar
* Hasilnya daftar berisi daftar.
