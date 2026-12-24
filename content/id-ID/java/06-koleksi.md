# Koleksi dan generic
## jv-daftar | List | Daftar berurutan yang bisa bertambah. | 7 | jv-koleksi,jv-api-list
```java
void main() {
    List<String> pesanan = new ArrayList<>();
    pesanan.add("kopi");
    pesanan.add("teh");
    pesanan.addFirst("roti");
    pesanan.set(1, "kopi susu");
    IO.println(pesanan + " " + pesanan.size());
    IO.println(pesanan.get(0) + ", " + pesanan.getLast());
    IO.println(pesanan.contains("teh") + " " + pesanan.indexOf("teh"));

    pesanan.remove("roti");
    IO.println(pesanan + " " + pesanan.reversed());
}
```
```out
[roti, kopi susu, teh] 3
roti, teh
true 2
[kopi susu, teh] [teh, kopi susu]
```
: List<String> :: Daftar yang isinya hanya teks. Memasukkan angka ditolak kompiler.
: ArrayList :: Bentuk yang hampir selalu kamu pilih.
: List di kiri :: Simpan dengan jenis interfacenya, supaya mudah diganti.
Untuk angka, tulis `List<Integer>`, bukan `List<int>`.
### Daftar yang tetap
```java
void main() {
    var menu = List.of("kopi", "teh");
    IO.println(menu);
    menu.add("roti");
}
```
```out
[kopi, teh]
Exception in thread "main" java.lang.UnsupportedOperationException
	at java.base/java.util.ImmutableCollections.uoe(ImmutableCollections.java:159)
	at java.base/java.util.ImmutableCollections$AbstractImmutableCollection.add(ImmutableCollections.java:164)
	at Main.main(Main.java:4)
```
`List.of` tidak bisa diubah dan tidak menerima `null`. Kalau perlu diubah, bungkus: `new ArrayList<>(menu)`.
### Menghapus saat berulang
```java
void main() {
    var stok = new ArrayList<>(List.of(5, 0, 0, 9));
    var bersih = new ArrayList<>(stok);
    bersih.removeIf(s -> s == 0);
    IO.println(bersih);

    for (Integer s : stok) {
        if (s == 0) stok.remove(s);
    }
}
```
```out
[5, 9]
Exception in thread "main" java.util.ConcurrentModificationException
	at java.base/java.util.ArrayList$Itr.checkForComodification(ArrayList.java:1096)
	at java.base/java.util.ArrayList$Itr.next(ArrayList.java:1050)
	at Main.main(Main.java:7)
```
Jangan mengubah daftar yang sedang dilewati for-each. Pakai `removeIf`.
> `remove(1)` menghapus **posisi** 1, sedangkan `remove(Integer.valueOf(1))` menghapus **angka** 1.
?? jv-daftar-habis | tulis | Buang yang kosong | 25
Tulis method `List<Integer> tersedia(List<Integer> stok)`: salin ke `ArrayList` baru bernama `hasil`, buang yang bernilai 0 dengan `removeIf`, lalu kembalikan.
```solve
List<Integer> tersedia(List<Integer> stok) {
    var hasil = new ArrayList<>(stok);
    hasil.removeIf(s -> s == 0);
    return hasil;
}
```
~ List<Integer> tersedia(List<Integer> stok) { :: Bentuk methodnya benar
~ hasil = new ArrayList<>(stok); :: Bekerja di salinan
~ hasil.removeIf( :: Membuang tanpa perulangan
~ return hasil; :: Hasilnya dikembalikan
* Menyalin dulu membuat daftar milik pemanggil tidak berubah.
## jv-peta | Map | Mencari nilai lewat kunci. | 7 | jv-map-doc,jv-api-map
```java
void main() {
    Map<String, Integer> harga = new HashMap<>();
    harga.put("kopi", 18_000);
    harga.put("teh", 10_000);
    harga.put("kopi", 20_000);

    IO.println(harga.get("kopi") + " " + harga.get("susu"));
    IO.println(harga.getOrDefault("susu", 0));
    IO.println(harga.containsKey("teh") + " " + harga.size());

    for (var isi : new TreeMap<>(harga).entrySet()) {
        IO.println(isi.getKey() + " -> " + isi.getValue());
    }
}
```
```out
20000 null
0
true 2
kopi -> 20000
teh -> 10000
```
Kunci yang sama menimpa nilai lama. Kunci yang tidak ada menghasilkan `null`.
: HashMap :: Paling cepat, urutannya tidak pasti.
: LinkedHashMap :: Mengingat urutan memasukkan.
: TreeMap :: Selalu urut menurut kunci.
### Menghitung dan mengelompokkan
```java
void main() {
    var pesanan = List.of("kopi", "teh", "kopi", "roti", "kopi");
    Map<String, Integer> jumlah = new TreeMap<>();
    for (var p : pesanan) jumlah.merge(p, 1, Integer::sum);
    IO.println(jumlah);

    Map<Character, List<String>> huruf = new TreeMap<>();
    for (var p : jumlah.keySet()) {
        huruf.computeIfAbsent(p.charAt(0), _ -> new ArrayList<>()).add(p);
    }
    IO.println(huruf);
}
```
```out
{kopi=3, roti=1, teh=1}
{k=[kopi], r=[roti], t=[teh]}
```
: merge :: Isi 1 kalau belum ada, selain itu gabungkan dengan nilai lama.
: computeIfAbsent :: Buat nilainya kalau kuncinya belum ada, lalu kembalikan.
Tanpa keduanya, kamu harus menulis `if (containsKey)` setiap kali.
> Kunci harus punya `equals` dan `hashCode` yang benar, dan tidak berubah setelah dimasukkan. `String`, angka, enum, dan record aman.
?? jv-peta-hitung | isi | Menghitung suara | 25
Lengkapi supaya setiap nama dihitung kemunculannya.
```start
Map<String, Integer> hitung(List<String> suara) {
    Map<String, Integer> hasil = new ___<>();
    for (var nama : suara) {
        hasil.___(nama, 1, Integer::sum);
    }
    return hasil;
}
```
```solve
Map<String, Integer> hitung(List<String> suara) {
    Map<String, Integer> hasil = new HashMap<>();
    for (var nama : suara) {
        hasil.merge(nama, 1, Integer::sum);
    }
    return hasil;
}
```
~ new HashMap<>() :: Membuat peta kosong
~ hasil.merge(nama, 1, Integer::sum); :: Menambah satu setiap kemunculan
* Method yang menggabungkan nilai lama dan baru.
## jv-himpunan | Set dan antrean | Tanpa kembar, antrean, dan prioritas. | 6 | jv-koleksi,jv-api-deque
```java
void main() {
    var nomor = new LinkedHashSet<>(List.of("0812", "0813"));
    IO.println(nomor.add("0812") + " " + nomor.add("0899"));
    IO.println(nomor);

    var a = new TreeSet<>(List.of("kopi", "teh", "roti"));
    a.retainAll(Set.of("kopi", "roti", "susu"));
    IO.println(a);
}
```
```out
false true
[0812, 0813, 0899]
[kopi, roti]
```
`add` mengembalikan `false` kalau isinya sudah ada. `retainAll` menyisakan yang ada di keduanya, dan `removeAll` membuang yang ada di keduanya.
Mencari di `HashSet` tetap cepat walaupun isinya sejuta. `List.contains` harus memeriksa satu per satu.
### Antrean dan tumpukan
```java
void main() {
    Deque<String> antrean = new ArrayDeque<>();
    antrean.addLast("Budi");
    antrean.addLast("Siti");
    IO.println(antrean.pollFirst() + ", sisa " + antrean);

    Deque<String> riwayat = new ArrayDeque<>();
    riwayat.push("buka menu");
    riwayat.push("tambah kopi");
    IO.println(riwayat.pop() + ", lalu " + riwayat.peek());

    record Tugas(String nama, int mendesak) {}
    var dapur = new PriorityQueue<Tugas>(Comparator.comparingInt(Tugas::mendesak).reversed());
    dapur.add(new Tugas("cuci gelas", 1));
    dapur.add(new Tugas("pesanan ojek", 9));
    IO.println(dapur.poll().nama());
}
```
```out
Budi, sisa [Siti]
tambah kopi, lalu buka menu
pesanan ojek
```
: ArrayDeque :: Antrean (masuk belakang, keluar depan) dan tumpukan (masuk dan keluar dari atas).
: PriorityQueue :: Yang paling penting keluar lebih dulu.
: poll dan peek :: `poll` mengambil, `peek` hanya mengintip. Keduanya menghasilkan `null` kalau kosong.
Kelas `Stack` dan `Vector` peninggalan lama. Pakai `ArrayDeque`.
?? jv-himpunan-kembar | tulis | Ada yang kembar? | 25
Tulis method `boolean adaKembar(List<String> isi)` yang membandingkan ukuran `new HashSet<>(isi)` dengan ukuran daftarnya.
```solve
boolean adaKembar(List<String> isi) {
    return new HashSet<>(isi).size() < isi.size();
}
```
~ boolean adaKembar(List<String> isi) { :: Bentuk methodnya benar
~ new HashSet<>(isi).size() :: Menghitung yang berbeda
~ isi.size() :: Dibandingkan dengan semuanya
* Kalau ada yang kembar, himpunannya lebih kecil.
## jv-urut | Mengurutkan | Comparable, Comparator, dan urutan bertingkat. | 6 | jv-api-comparator
```java
record Menu(String nama, long harga, int terjual) {}

void main() {
    var menu = new ArrayList<>(List.of(
        new Menu("Teh", 10_000, 40),
        new Menu("Roti", 15_000, 60),
        new Menu("Air", 10_000, 90)));

    menu.sort(Comparator.comparingLong(Menu::harga));
    IO.println(menu.stream().map(Menu::nama).toList());

    menu.sort(Comparator.comparingLong(Menu::harga).thenComparing(Menu::nama));
    IO.println(menu.stream().map(Menu::nama).toList());

    menu.sort(Comparator.comparingInt(Menu::terjual).reversed());
    IO.println(menu.stream().map(Menu::nama).toList());
}
```
```out
[Teh, Air, Roti]
[Air, Teh, Roti]
[Air, Roti, Teh]
```
: comparing :: Mengurutkan menurut satu isian. Untuk angka, pakai `comparingInt` atau `comparingLong`.
: thenComparing :: Penentu kalau nilainya sama.
: reversed :: Membalik urutannya.
: Menu::harga :: Singkatan dari `m -> m.harga()`.
Urutan yang nilainya sama tetap seperti semula.
### Urutan bawaan
```java
record Versi(int besar, int kecil) implements Comparable<Versi> {
    @Override
    public int compareTo(Versi lain) {
        return Comparator.comparingInt(Versi::besar).thenComparingInt(Versi::kecil).compare(this, lain);
    }
}

void main() {
    var v = new ArrayList<>(List.of(new Versi(2, 0), new Versi(1, 9)));
    Collections.sort(v);
    IO.println(v.getFirst() + " " + Collections.max(v));
}
```
```out
Versi[besar=1, kecil=9] Versi[besar=2, kecil=0]
```
`compareTo` mengembalikan angka minus, nol, atau plus.
> Jangan menulis `a.harga() - b.harga()` sebagai pembanding. Hasilnya bisa meluap dan urutannya kacau.
?? jv-urut-termahal | tulis | Termahal dulu | 25
Tulis `void urutkan(List<Menu> menu)` yang mengurutkan dari harga tertinggi. Pakai `menu.sort`, `Comparator.comparingLong`, dan `reversed`.
```solve
void urutkan(List<Menu> menu) {
    menu.sort(Comparator.comparingLong(Menu::harga).reversed());
}
```
~ void urutkan(List<Menu> menu) { :: Bentuk methodnya benar
~ menu.sort( :: Mengurutkan daftarnya langsung
~ Comparator.comparingLong(Menu::harga) :: Menurut harga
~ .reversed() :: Dari yang tertinggi
* `reversed()` dipasang di belakang pembandingnya.
## jv-generik | Generic | Satu kelas untuk banyak jenis. | 7 | jv-generik-doc
Yang di dalam `<>` adalah **parameter jenis**. Kamu juga bisa membuatnya sendiri.
```java
record Halaman<T>(List<T> isi, int nomor, long total) {
    boolean kosong() {
        return isi.isEmpty();
    }
}

<T> T terakhir(List<T> daftar) {
    return daftar.get(daftar.size() - 1);
}

void main() {
    var h = new Halaman<>(List.of("kopi", "teh"), 1, 48);
    String pertama = h.isi().getFirst();
    IO.println(pertama + " " + h.kosong());
    IO.println(terakhir(List.of(3, 5, 8)) + 1);
}
```
```out
kopi false
9
```
`T` diisi saat dipakai: `Halaman<String>`, `Halaman<Menu>`. Tidak ada cast, dan kesalahannya ketahuan saat kompilasi.
### Memberi batas
```java
<T extends Comparable<T>> T terbesar(List<T> isi) {
    T hasil = isi.getFirst();
    for (T x : isi) if (x.compareTo(hasil) > 0) hasil = x;
    return hasil;
}

double jumlah(List<? extends Number> angka) {
    double hasil = 0;
    for (Number n : angka) hasil += n.doubleValue();
    return hasil;
}

void main() {
    IO.println(terbesar(List.of("teh", "kopi")) + " " + terbesar(List.of(4, 9, 2)));
    IO.println(jumlah(List.of(1, 2)) + jumlah(List.of(0.5)));
}
```
```out
teh 9
3.5
```
: T extends Comparable<T> :: Hanya jenis yang bisa dibandingkan.
: ? extends Number :: Daftar angka jenis apa pun, untuk **dibaca**.
: ? super Integer :: Daftar yang bisa **diisi** `Integer`.
### Kenapa butuh tanda tanya
`List<Integer>` bukan turunan `List<Number>`. Kalau boleh, seseorang bisa memasukkan `2.5` ke daftar bilangan bulatmu.
> Jenis `T` hilang setelah kompilasi. Karena itu `new T()` dan `x instanceof List<String>` pada `Object` tidak bisa ditulis.
?? jv-generik-pasangan | tulis | Pasangan apa saja | 25
Tulis `record Pasangan<A, B>(A kiri, B kanan)` dengan method `Pasangan<B, A> tukar()` yang mengembalikan pasangan baru dengan posisi terbalik.
```solve
record Pasangan<A, B>(A kiri, B kanan) {
    Pasangan<B, A> tukar() {
        return new Pasangan<>(kanan, kiri);
    }
}
```
~ record Pasangan<A, B>(A kiri, B kanan) { :: Dua parameter jenis
~ Pasangan<B, A> tukar() { :: Jenisnya ikut terbalik
~ new Pasangan<>(kanan, kiri) :: Isinya ditukar
* `<>` kosong berarti kompiler menebak jenisnya.
