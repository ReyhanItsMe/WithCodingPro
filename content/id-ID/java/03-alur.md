# Mengatur alur
## jv-kondisi | Kondisi | if, else, dan menggabung syarat. | 6 | jv-alur,jv-operator
```java
String ukuran(int ml) {
    if (ml >= 400) {
        return "besar";
    } else if (ml >= 250) {
        return "sedang";
    }
    return "kecil";
}

void main() {
    IO.println(ukuran(500) + " " + ukuran(300) + " " + ukuran(100));

    boolean anggota = true;
    int belanja = 80_000;
    if (anggota && belanja >= 50_000) IO.println("Dapat potongan");
    if (!anggota || belanja < 10_000) IO.println("Harga biasa");

    String label = belanja > 50_000 ? "ramai" : "sepi";
    IO.println(label);
}
```
```out
besar sedang kecil
Dapat potongan
ramai
```
: && :: Dua-duanya benar.
: || :: Salah satu benar.
: ! :: Kebalikannya.
: a ? b : c :: `b` kalau `a` benar, selain itu `c`. Pakai untuk pilihan yang pendek saja.
Syaratnya harus `boolean`. `if (jumlah)` ditolak kompiler, jadi tulis `if (jumlah > 0)`.
### Berhenti lebih awal
`&&` tidak memeriksa sisi kanan kalau sisi kiri sudah salah. Karena itu pola ini aman:
```java
if (nama != null && nama.length() > 3) { }
```
### Keluar lebih dulu
```banding java
if (pesanan != null) {
    if (pesanan.lunas()) {
        kirim(pesanan);
    }
}
---
if (pesanan == null) return;
if (!pesanan.lunas()) return;
kirim(pesanan);
---
Singkirkan kasus yang tidak berlaku di awal. Pekerjaan utamanya tidak terkubur di dalam kurung.
```
?? jv-kondisi-ongkir | tulis | Ongkos kirim | 25
Tulis method `int ongkir(int belanja, boolean anggota)`: kembalikan `0` kalau `anggota` atau `belanja` paling sedikit `100_000`. Selain itu `12_000`.
```solve
int ongkir(int belanja, boolean anggota) {
    if (anggota || belanja >= 100_000) return 0;
    return 12_000;
}
```
~ int ongkir(int belanja, boolean anggota) { :: Bentuk methodnya benar
~ anggota || :: Salah satu syarat cukup
~ belanja >= 100_000 :: Batasnya ikut dihitung
~ 12_000 :: Ongkos biasa
* "Atau" ditulis `||`.
* "Paling sedikit" berarti `>=`.
## jv-switch | switch | Memilih satu dari banyak nilai. | 6 | jv-switch-doc
```java
int hariLibur(int bulan) {
    return switch (bulan) {
        case 1, 5 -> 3;
        case 12 -> 2;
        default -> 0;
    };
}

void main() {
    IO.println(hariLibur(5) + " " + hariLibur(12) + " " + hariLibur(7));

    String status = "dikirim";
    String pesan = switch (status) {
        case "baru" -> "Menunggu dibayar";
        case "dikirim" -> {
            String kurir = "Budi";
            yield "Dibawa " + kurir;
        }
        default -> "Status tidak dikenal";
    };
    IO.println(pesan);
}
```
```out
3 2 0
Dibawa Budi
```
: -> :: Hanya menjalankan sisi kanannya. Tidak perlu `break`.
: case 1, 5 :: Beberapa nilai sekaligus.
: yield :: Mengembalikan nilai dari cabang yang berisi beberapa baris.
: default :: Untuk nilai lainnya.
`switch` yang menghasilkan nilai harus mencakup semua kemungkinan. Kalau tidak, kompiler menolak.
### Bentuk lama
```java
void main() {
    int kode = 1;
    switch (kode) {
        case 1:
            IO.println("satu");
        case 2:
            IO.println("dua");
            break;
        default:
            IO.println("lainnya");
    }
}
```
```out
satu
dua
```
`case 1` tidak punya `break`, jadi program **menembus** ke `case 2`. Kamu akan menemui bentuk ini di kode lama. Untuk kode baru, pakai `->`.
?? jv-switch-hari | isi | Hari dalam bentuk baru | 20
Lengkapi `switch` supaya angka 6 dan 7 menghasilkan `"libur"`, dan yang lain `"kerja"`.
```start
String jenisHari(int hari) {
    return ___ (hari) {
        case 6, 7 ___ "libur";
        ___ -> "kerja";
    };
}
```
```solve
String jenisHari(int hari) {
    return switch (hari) {
        case 6, 7 -> "libur";
        default -> "kerja";
    };
}
```
~ return switch (hari) { :: switch menghasilkan nilai
~ case 6, 7 -> "libur"; :: Dua hari sekaligus
~ default -> "kerja"; :: Selain itu
* Tandanya panah, bukan titik dua.
## jv-ulang | Perulangan | for, for-each, while, break, dan continue. | 7 | jv-alur
```java
void main() {
    for (int i = 1; i <= 3; i++) {
        IO.print(i + " ");
    }
    IO.println();

    for (String nama : List.of("kopi", "teh", "roti")) {
        IO.print(nama + " ");
    }
    IO.println();

    int tabungan = 0, minggu = 0;
    while (tabungan < 100_000) {
        tabungan += 30_000;
        minggu++;
    }
    IO.println(minggu + " minggu, Rp" + tabungan);
}
```
```out
1 2 3
kopi teh roti
4 minggu, Rp120000
```
: for :: Kalau tahu berapa kali, atau butuh nomornya.
: for (x : kumpulan) :: Kalau ingin setiap isinya. Pilihan pertama untuk daftar.
: while :: Selama syaratnya benar.
: do { } while :: Seperti `while`, tetapi pasti berjalan sekali.
### Melompat dan berhenti
```java
void main() {
    for (int meja = 1; meja <= 10; meja++) {
        if (meja == 4) continue;
        if (meja > 6) break;
        IO.print(meja + " ");
    }
    IO.println();

    luar:
    for (int baris = 1; baris <= 3; baris++) {
        for (int kolom = 1; kolom <= 3; kolom++) {
            if (baris * kolom == 4) {
                IO.println("Ketemu di " + baris + "," + kolom);
                break luar;
            }
        }
    }
}
```
```out
1 2 3 5 6
Ketemu di 2,2
```
`continue` melewati satu putaran, `break` menghentikan perulangan. Label seperti `luar:` dipakai untuk keluar dari dua lapis sekaligus.
> Kalau program tidak pernah selesai, tekan Ctrl+C. Biasanya ada variabel di syarat `while` yang lupa diubah.
?? jv-ulang-jumlah | tulis | Menjumlah daftar | 25
Tulis method `long total(List<Integer> harga)` yang menjumlahkan semua isinya dengan for-each. Pakai variabel `hasil` bertipe `long`.
```solve
long total(List<Integer> harga) {
    long hasil = 0;
    for (int h : harga) {
        hasil += h;
    }
    return hasil;
}
```
~ long total(List<Integer> harga) { :: Bentuk methodnya benar
~ long hasil = 0; :: Mulai dari nol
~ : harga) :: Memakai for-each
~ hasil += :: Menambah setiap putaran
~ return hasil; :: Hasilnya dikembalikan
* Bentuknya `for (int h : harga)`.
## jv-method | Method | Parameter, nilai kembali, dan nama yang sama. | 7 | jv-kelas
Method memberi nama pada satu pekerjaan, supaya bisa dipakai berulang.
```java
long hitung(long harga, int jumlah) {
    return harga * jumlah;
}

long hitung(long harga) {
    return hitung(harga, 1);
}

void cetak(String judul, long nilai) {
    IO.println(judul + ": " + nilai);
}

long jumlahkan(long... angka) {
    long hasil = 0;
    for (long a : angka) hasil += a;
    return hasil;
}

void main() {
    cetak("Dua kopi", hitung(18_000, 2));
    cetak("Satu kopi", hitung(18_000));
    cetak("Semua", jumlahkan(10, 20, 30));
}
```
```out
Dua kopi: 36000
Satu kopi: 18000
Semua: 60
```
: long hitung(...) :: Jenis di depan adalah jenis nilai yang dikembalikan.
: void :: Tidak mengembalikan apa-apa.
: Nama yang sama :: Boleh, asal parameternya berbeda. Ini disebut *overloading*.
: long... :: Menerima berapa pun nilainya, dibaca sebagai array.
### Yang dikirim adalah salinan
```java
void ubah(int angka, List<String> daftar) {
    angka = 99;
    daftar.add("roti");
}

void main() {
    int n = 1;
    var isi = new ArrayList<>(List.of("kopi"));
    ubah(n, isi);
    IO.println(n + " " + isi);
}
```
```out
1 [kopi, roti]
```
Angka disalin, jadi `n` tetap. Untuk objek, yang disalin adalah **penunjuknya**, jadi keduanya melihat daftar yang sama.
### Ukuran yang pas
Satu method mengerjakan satu hal, dan namanya menyebutkan hal itu. Kalau namanya butuh kata "dan", pecah menjadi dua.
?? jv-method-pecah | tulis | Dua method kecil | 25
Tulis `long subtotal(long harga, int jumlah)` yang mengalikan keduanya, dan `long denganPajak(long nilai)` yang menambahkan 11 persen: `nilai + nilai * 11 / 100`.
```solve
long subtotal(long harga, int jumlah) {
    return harga * jumlah;
}

long denganPajak(long nilai) {
    return nilai + nilai * 11 / 100;
}
```
~ long subtotal(long harga, int jumlah) { :: Method pertama
~ harga * jumlah :: Dikalikan
~ long denganPajak(long nilai) { :: Method kedua
~ nilai + nilai * 11 / 100 :: Ditambah pajak
* Dua method ditulis berurutan, tidak saling membungkus.
## jv-array | Array | Kumpulan dengan ukuran tetap. | 6 | jv-array-doc,jv-api-arrays
```java
void main() {
    int[] stok = {5, 0, 12};
    String[] meja = new String[3];
    IO.println(stok[0] + " " + stok.length + " " + meja[0]);

    stok[1] = 8;
    Arrays.sort(stok);
    IO.println(Arrays.toString(stok));
    IO.println(stok);

    int[][] kursi = {{1, 1, 0}, {0, 1, 1}};
    IO.println(kursi[1][2] + " " + Arrays.deepToString(kursi));
}
```
```out
5 3 null
[5, 8, 12]
[I@57175e74
1 [[1, 1, 0], [0, 1, 1]]
```
: new String[3] :: Tiga tempat kosong. Isi awalnya `null` untuk objek, `0` untuk angka.
: length :: Ukurannya. Tanpa kurung, berbeda dari `String`.
: Arrays.toString :: Tanpa ini, yang tampil hanya jenis dan nomor objek.
### Keluar batas
```java
void main() {
    int[] stok = {5, 8};
    IO.println(stok[2]);
}
```
```out
Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 2 out of bounds for length 2
	at Main.main(Main.java:3)
```
Indeks terakhir adalah `length - 1`.
### Array atau List?
Ukuran array tidak bisa berubah. Untuk data sehari-hari, pakai `List` yang dibahas di bab Koleksi. Array cocok untuk angka dalam jumlah besar, dan kamu akan menemuinya di `split` dan `args`.
?? jv-array-terbesar | tulis | Nilai terbesar | 30
Tulis method `int terbesar(int[] angka)`. Mulai dari `angka[0]` di variabel `hasil`, periksa semuanya dengan for-each, lalu kembalikan yang paling besar.
```solve
int terbesar(int[] angka) {
    int hasil = angka[0];
    for (int a : angka) {
        if (a > hasil) hasil = a;
    }
    return hasil;
}
```
~ int terbesar(int[] angka) { :: Bentuk methodnya benar
~ int hasil = angka[0]; :: Mulai dari isi pertama
~ : angka) :: Memeriksa semuanya
~ return hasil; :: Mengembalikan yang terbesar
* Kalau mulai dari 0, hasilnya salah untuk angka minus semua.
## jv-masukan | Masukan dari pengguna | IO.readln, args, dan Scanner. | 6 | jv-io,jv-scanner
```java
// Kasir.java
void main() {
    String nama = IO.readln("Nama pesanan: ");
    int jumlah = Integer.parseInt(IO.readln("Jumlah: ").strip());
    IO.println(jumlah + " " + nama + " = Rp" + jumlah * 18_000);
}
```
```bash
java Kasir.java
```
```text
Nama pesanan: Kopi
Jumlah: 2
2 Kopi = Rp36000
```
`IO.readln` selalu mengembalikan teks. Ubah sendiri kalau butuh angka.
### Kata dari terminal
```java
// Sapa.java
void main(String[] args) {
    if (args.length == 0) {
        System.err.println("Pakai: java Sapa.java <nama>");
        System.exit(1);
    }
    IO.println("Halo, " + String.join(" ", args));
}
```
```bash
java Sapa.java Sabrina Putri
java Sapa.java
echo "kode keluar $?"
```
```out
Halo, Sabrina Putri
Pakai: java Sapa.java <nama>
kode keluar 1
```
Kode keluar selain 0 memberi tahu skrip lain bahwa ada masalah. Pesan galat dikirim ke `System.err`.
### Scanner di kode lama
Sebelum Java 25, masukan biasanya dibaca dengan `Scanner`:
```java
void main() {
    var baca = new Scanner("3\nKopi Susu\n");
    int jumlah = baca.nextInt();
    String nama = baca.nextLine();
    IO.println(jumlah + " [" + nama + "]");
}
```
```out
3 []
```
Namanya kosong! `nextInt` meninggalkan Enter, lalu `nextLine` membaca sisa baris itu. Baca semuanya dengan `nextLine`, lalu ubah dengan `Integer.parseInt`. Di program sungguhan, ganti teksnya dengan `System.in`.
?? jv-masukan-tanya | tulis | Bertanya lalu menghitung | 25
Di dalam `main`, tanyakan `"Harga: "` dengan `IO.readln`, ubah menjadi `int harga`, lalu tampilkan `harga * 2`.
```solve
void main() {
    int harga = Integer.parseInt(IO.readln("Harga: "));
    IO.println(harga * 2);
}
```
~ IO.readln("Harga: ") :: Bertanya ke pengguna
~ int harga = Integer.parseInt( :: Diubah menjadi angka
~ IO.println(harga * 2); :: Menampilkan dua kalinya
* `IO.readln` bisa langsung dimasukkan ke `Integer.parseInt`.
