# Bekerja bersamaan
## jv-utas | Thread | Dua pekerjaan dalam satu waktu. | 6 | jv-utas-doc,jv-api-thread
**Thread** menjalankan kode bersamaan dengan kode lain. Tanpa itu, satu pekerjaan lambat menahan semuanya.
```java
void masak(String menu, int ms) {
    try {
        Thread.sleep(ms);
        IO.println(menu + " siap");
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
}

void main() throws InterruptedException {
    long mulai = System.nanoTime();
    var a = Thread.ofVirtual().start(() -> masak("nasi goreng", 300));
    var b = Thread.ofVirtual().start(() -> masak("kopi", 100));
    a.join();
    b.join();
    long ms = (System.nanoTime() - mulai) / 1_000_000;
    IO.println(ms < 400 ? "kurang dari 400 ms" : "berurutan");
}
```
```out
kopi siap
nasi goreng siap
kurang dari 400 ms
```
: start :: Mulai berjalan, tanpa menunggu.
: join :: Menunggu sampai selesai.
: InterruptedException :: Ada yang meminta thread ini berhenti. Kembalikan tandanya, lalu keluar.
### Dua macam thread
: Virtual :: Sangat ringan, bisa jutaan. Untuk pekerjaan yang banyak **menunggu**: database, jaringan, file.
: Platform :: Satu untuk satu thread sistem operasi. Untuk pekerjaan yang banyak **menghitung**, sebanyak inti prosesor.
Kode di dalam thread virtual ditulis biasa, dari atas ke bawah. Saat menunggu, tempatnya dipakai thread lain.
```java
void main() throws InterruptedException {
    var hitung = new AtomicInteger();
    var semua = new ArrayList<Thread>();
    for (int i = 0; i < 10_000; i++) {
        semua.add(Thread.startVirtualThread(() -> {
            try { Thread.sleep(200); } catch (InterruptedException e) { return; }
            hitung.incrementAndGet();
        }));
    }
    for (var t : semua) t.join();
    IO.println(hitung.get());
}
```
```out
10000
```
Sepuluh ribu thread yang masing-masing menunggu 200 ms selesai dalam waktu singkat di laptop biasa.
?? jv-utas-tunggu | isi | Mulai lalu tunggu | 20
Lengkapi supaya `kirim` berjalan di thread virtual dan program menunggunya selesai.
```start
void jalankan() throws InterruptedException {
    Thread t = Thread.___().start(() -> kirim());
    t.___();
}
```
```solve
void jalankan() throws InterruptedException {
    Thread t = Thread.ofVirtual().start(() -> kirim());
    t.join();
}
```
~ Thread.ofVirtual().start( :: Thread virtual
~ t.join(); :: Menunggu selesai
* Menunggu ditulis `join`.
## jv-eksekutor | ExecutorService | Menyerahkan banyak tugas dan mengambil hasilnya. | 7 | jv-api-executor
Jangan mengatur thread satu per satu. Serahkan tugasnya ke **executor**.
```java
String ambil(String toko) throws Exception {
    Thread.sleep(100);
    if (toko.equals("Tutup")) throw new IOException(toko + " tidak menjawab");
    return toko + " 18000";
}

void main() throws Exception {
    try (var kerja = Executors.newVirtualThreadPerTaskExecutor()) {
        Future<String> a = kerja.submit(() -> ambil("Bandung"));
        Future<String> b = kerja.submit(() -> ambil("Garut"));
        Future<String> c = kerja.submit(() -> ambil("Tutup"));
        IO.println(a.get(2, TimeUnit.SECONDS));
        IO.println(b.get(2, TimeUnit.SECONDS));
        c.get(2, TimeUnit.SECONDS);
    }
}
```
```out
Bandung 18000
Garut 18000
Exception in thread "main" java.util.concurrent.ExecutionException: java.io.IOException: Tutup tidak menjawab
	at java.base/java.util.concurrent.FutureTask.report(FutureTask.java:124)
	at java.base/java.util.concurrent.FutureTask.get(FutureTask.java:207)
	at Main.main(Main.java:14)
Caused by: java.io.IOException: Tutup tidak menjawab
	at Main.ambil(Main.java:3)
	at Main.lambda$main$2(Main.java:11)
	at java.base/java.util.concurrent.FutureTask.run(FutureTask.java:328)
	at java.base/java.util.concurrent.ThreadPerTaskExecutor$ThreadBoundFuture.run(ThreadPerTaskExecutor.java:323)
	at java.base/java.lang.VirtualThread.run(VirtualThread.java:460)
```
: submit :: Menyerahkan tugas, langsung mengembalikan `Future`.
: get :: Menunggu hasilnya. Selalu beri batas waktu.
: ExecutionException :: Pembungkus galat dari dalam tugas. Lihat `Caused by`.
: try (...) :: Menunggu semua tugas selesai, lalu menutup executor.
### Banyak tugas sejenis
```java
void main() throws Exception {
    var kota = List.of("Bandung", "Garut", "Cimahi");
    try (var kerja = Executors.newVirtualThreadPerTaskExecutor()) {
        List<Callable<Integer>> tugas = kota.stream().map(k -> (Callable<Integer>) k::length).toList();
        int total = 0;
        for (var f : kerja.invokeAll(tugas)) total += f.get();
        IO.println(total);
    }
}
```
```out
18
```
### Memilih executor
: newVirtualThreadPerTaskExecutor :: Untuk pekerjaan yang menunggu.
: newFixedThreadPool(n) :: Untuk hitungan berat. Isi `n` dengan jumlah inti prosesor.
: newSingleThreadScheduledExecutor :: Untuk pekerjaan berkala.
> Thread virtual tidak membatasi jumlah. Kalau database hanya sanggup 20 sambungan, jaga dengan `Semaphore(20)`.
?? jv-eksekutor-serah | isi | Serahkan dan ambil | 25
Lengkapi supaya tugasnya diserahkan, lalu hasilnya diambil dengan batas 3 detik.
```start
int hitung() throws Exception {
    try (var kerja = Executors.newVirtualThreadPerTaskExecutor()) {
        Future<Integer> hasil = kerja.___(() -> 6 * 7);
        return hasil.___(3, TimeUnit.___);
    }
}
```
```solve
int hitung() throws Exception {
    try (var kerja = Executors.newVirtualThreadPerTaskExecutor()) {
        Future<Integer> hasil = kerja.submit(() -> 6 * 7);
        return hasil.get(3, TimeUnit.SECONDS);
    }
}
```
~ kerja.submit( :: Menyerahkan tugas
~ hasil.get(3, TimeUnit.SECONDS) :: Mengambil dengan batas waktu
* Satuannya `SECONDS`.
## jv-berebut | Data yang diperebutkan | Balapan, kunci, dan alat yang aman. | 8 | jv-api-atomic,jv-api-chm
```java
int biasa = 0;
final AtomicInteger aman = new AtomicInteger();

void main() throws Exception {
    try (var kerja = Executors.newFixedThreadPool(4)) {
        for (int i = 0; i < 4; i++) {
            kerja.submit(() -> {
                for (int j = 0; j < 2_000_000; j++) {
                    biasa++;
                    aman.incrementAndGet();
                }
            });
        }
    }
    IO.println(biasa == 8_000_000 ? "biasa: lengkap" : "biasa: ada yang hilang");
    IO.println("aman: " + aman.get());
}
```
```out
biasa: ada yang hilang
aman: 8000000
```
`biasa++` sebenarnya tiga langkah: baca, tambah, simpan. Dua thread bisa membaca angka yang sama, lalu satu tambahan hilang. Ini disebut **race condition**, dan hasilnya berbeda setiap kali.
### Empat jalan keluar, dari yang paling mudah
1. **Jangan berbagi.** Setiap tugas mengembalikan hasilnya sendiri.
2. **Jangan mengubah.** Record dan `List.of` aman dibaca siapa pun.
3. **Pakai yang sudah aman:** `AtomicInteger`, `LongAdder`, `ConcurrentHashMap`.
4. **Kunci**, kalau beberapa langkah harus menjadi satu.
```java
class Stok {
    private final ReentrantLock kunci = new ReentrantLock();
    private int sisa = 100;

    boolean ambil() {
        kunci.lock();
        try {
            if (sisa == 0) return false;
            sisa--;
            return true;
        } finally {
            kunci.unlock();
        }
    }
}

void main() throws Exception {
    var stok = new Stok();
    var berhasil = new AtomicInteger();
    var perKasir = new ConcurrentHashMap<Integer, Integer>();
    try (var kerja = Executors.newVirtualThreadPerTaskExecutor()) {
        for (int i = 0; i < 500; i++) {
            int kasir = i % 5;
            kerja.submit(() -> {
                if (stok.ambil()) berhasil.incrementAndGet();
                perKasir.merge(kasir, 1, Integer::sum);
            });
        }
    }
    IO.println(berhasil.get() + " " + perKasir);
}
```
```out
100 {0=100, 1=100, 2=100, 3=100, 4=100}
```
Memeriksa dan mengurangi harus berada di dalam **satu** kunci. `unlock` di `finally` supaya kunci lepas walaupun ada galat.
`synchronized` melakukan hal serupa tanpa `unlock`, dan banyak kamu temui di kode lama.
> Kunci di Java hanya berlaku di satu program. Kalau servermu ada dua, jaga stok di database dengan transaksi.
?? jv-berebut-hitung | perbaiki | Pengunjung yang hilang | 25
Hitungan ini kurang kalau dipanggil banyak thread. Ganti `int` dengan `AtomicInteger`, dan tambah dengan `incrementAndGet`.
```start
class Pengunjung {
    private int jumlah = 0;

    int catat() {
        jumlah++;
        return jumlah;
    }
}
```
```solve
class Pengunjung {
    private final AtomicInteger jumlah = new AtomicInteger();

    int catat() {
        return jumlah.incrementAndGet();
    }
}
```
~ AtomicInteger jumlah = new AtomicInteger( :: Penghitung yang aman
~ return jumlah.incrementAndGet(); :: Menambah dan membaca sekaligus
!~ jumlah++ :: Tidak ada tambah biasa
* Menambah dan mengambil nilainya harus satu langkah.
## jv-janji-nanti | CompletableFuture | Merangkai hasil yang datang belakangan. | 6 | jv-api-cf
```java
CompletableFuture<Long> harga(String menu) {
    return CompletableFuture.supplyAsync(() -> {
        if (menu.equals("susu")) throw new IllegalStateException("habis");
        return menu.equals("kopi") ? 18_000L : 10_000L;
    });
}

void main() {
    var total = harga("kopi").thenCombine(harga("teh"), Long::sum).thenApply(t -> "Rp" + t);
    IO.println(total.join());

    var aman = harga("susu")
        .orTimeout(2, TimeUnit.SECONDS)
        .exceptionally(e -> { IO.println("galat: " + e.getCause().getMessage()); return 0L; });
    IO.println(aman.join());
}
```
```out
Rp28000
galat: habis
0
```
: supplyAsync :: Menjalankan di latar belakang.
: thenApply :: Mengubah hasilnya setelah selesai.
: thenCompose :: Menyambung ke pekerjaan lain yang juga belakangan.
: thenCombine :: Menggabungkan dua hasil.
: exceptionally :: Nilai cadangan kalau gagal.
Kamu akan bertemu ini di `HttpClient.sendAsync` dan banyak pustaka. Untuk kode baru, thread virtual dengan `submit` dan `get` biasanya lebih mudah dibaca.
### Yang akan datang
**Structured concurrency** mengikat beberapa tugas menjadi satu: kalau satu gagal, yang lain dibatalkan. Di Java 25 fitur ini masih *preview*, jadi harus dinyalakan dengan `--enable-preview` dan bentuknya bisa berubah.
?? jv-janji-nanti-gabung | tulis | Menggabung dua hasil | 30
Tulis `CompletableFuture<Integer> jumlah(CompletableFuture<Integer> a, CompletableFuture<Integer> b)` yang menggabungkan keduanya dengan `thenCombine` dan `Integer::sum`.
```solve
CompletableFuture<Integer> jumlah(CompletableFuture<Integer> a, CompletableFuture<Integer> b) {
    return a.thenCombine(b, Integer::sum);
}
```
~ CompletableFuture<Integer> jumlah( :: Bentuk methodnya benar
~ a.thenCombine(b, Integer::sum) :: Digabung setelah keduanya selesai
* Tidak perlu `join` di sini.
