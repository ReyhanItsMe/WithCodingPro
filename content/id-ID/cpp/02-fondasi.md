# Fondasi bahasa

## cp-alur | Kontrol aliran | if/else, switch, for, while, dan do-while. | 18 | cpref-if,cpref-switch,cpref-statement

cp-dasar menyinggung kondisi dan perulangan sepintas. Materi ini menuntaskannya: di C++ kamu mengatur aliran dengan if/else if/else, switch untuk banyak pilihan, dan tiga bentuk perulangan.
```cpp
#include <iostream>

int main() {
    int stok = 3;
    if (stok == 0) {
        std::cout << "habis\n";
    } else if (stok <= 5) {
        std::cout << "menipis\n";
    } else {
        std::cout << "aman\n";
    }

    int menu = 2;
    switch (menu) {
    case 1: std::cout << "kopi\n"; break;
    case 2: std::cout << "teh\n"; break;
    default: std::cout << "habis\n";
    }
}
```
```out
menipis
teh
```
```cpp
#include <iostream>

int main() {
    int total = 0;
    for (int n = 1; n <= 4; ++n) {
        total += n;
    }
    std::cout << total << '\n';

    int mundur = 3;
    while (mundur > 0) {
        std::cout << mundur << ' ';
        --mundur;
    }
    std::cout << '\n';

    int pilihan = 0;
    do {
        ++pilihan;
        std::cout << "percobaan " << pilihan << '\n';
    } while (pilihan < 2);
}
```
```out
10
3 2 1 
percobaan 1
percobaan 2
```
: else if :: Rantai kondisi diperiksa dari atas; hanya satu blok yang jalan.
: switch :: Memilih satu case berdasar nilai; tanpa break, eksekusi jatuh ke case berikutnya.
: for :: init; kondisi; langkah — deklarasi penghitungnya hidup hanya di dalam loop.
: while :: Kondisi diperiksa dulu; putarannya bisa nol kali bila awalnya sudah salah.
: do-while :: Badan jalan minimal satu kali, kondisi diperiksa di akhir.

! Semua case ikut jalan | switch lupa break | Eksekusi jatuh (fallthrough) ke case berikutnya tanpa berhenti | Tambahkan break di tiap case kecuali yang memang sengaja jatuh

?? cp-alur-switch | isi | Case yang benar | 20
Variabel pilihan berisi 2. Lengkapi label case-nya supaya cabang teh yang dipilih.
```start
switch (pilihan) {
case 1: std::cout << "kopi\n"; break;
case ___: std::cout << "teh\n"; break;
}
```
```solve
switch (pilihan) {
case 1: std::cout << "kopi\n"; break;
case 2: std::cout << "teh\n"; break;
}
```
~ case 2: :: Cabang teh dipilih untuk nilai 2
* Label case-nya nilai yang mau dicocokkan: 2.

?? cp-alur-for | tulis | Jumlahkan dengan for | 25
Tulis kode yang memakai for untuk menjumlahkan bilangan 1 sampai 4 ke variabel total, lalu mencetak totalnya.
```start
// Tulis kodemu di bawah ini
```
```solve
int total = 0;
for (int n = 1; n <= 4; ++n) {
    total += n;
}
std::cout << total << '\n';
```
~ for (int n = 1; n <= 4; ++n) :: Penghitungnya dari 1 sampai 4
~ total += n; :: Setiap bilangan ditambahkan
* for mengatur init, kondisi, dan langkahnya sendiri.

## cp-fungsi | Fungsi lebih dalam | Parameter const&, nilai kembali referensi, dan overload. | 18 | cpref-fungsi,cp-ref

Fungsi sudah muncul di cp-dasar. Sekarang bagian yang membedakan C++: parameter bisa dilempar sebagai referensi, kembalian bisa referensi, dan satu nama bisa punya banyak bentuk lewat overload.
```cpp
#include <iostream>
#include <vector>

double rata(const std::vector<int>& nilai) {
    int total = 0;
    for (int n : nilai) total += n;
    return static_cast<double>(total) / nilai.size();
}

int& stok_terbesar(std::vector<int>& stok) {
    int* terbaik = &stok[0];
    for (int& n : stok) {
        if (n > *terbaik) terbaik = &n;
    }
    return *terbaik;
}

int main() {
    std::vector<int> harga{10000, 5000, 4000};
    std::cout << rata(harga) << '\n';
    stok_terbesar(harga) = 12000;
    for (int n : harga) std::cout << n << ' ';
    std::cout << '\n';
}
```
```out
6333.33
12000 5000 4000 
```
: const& parameter :: Diterima tanpa menyalin, tapi berjanji tidak mengubah. Pilihan baku untuk parameter besar yang hanya dibaca.
: nilai kembali referensi :: Pemanggil bisa mengubah objek asalnya langsung, seperti stok_terbesar(harga) = 12000 di atas.
: overload :: Beberapa fungsi bernama sama dengan parameter berbeda; kompiler memilih berdasar argumen yang diberikan.
: parameter default :: Nilai cadangan ditulis sekali di deklarasinya, bukan di definisi.

! Referensi menggantung ke variabel lokal | Mengembalikan referensi ke objek yang sudah dimusnahkan | Referensi lokal mati saat fungsi selesai | Kembalikan nilai salinan, atau referensi hanya untuk objek yang hidupnya lebih panjang dari pemanggil

?? cp-fungsi-ref | isi | Parameter referensi | 20
Fungsi ini harus mengubah stok pemanggilnya, bukan salinannya. Lengkapi parameternya menjadi referensi.
```start
void tambah_stok(int___ stok, int n) {
    stok += n;
}
```
```solve
void tambah_stok(int& stok, int n) {
    stok += n;
}
```
~ (int& stok, int n) :: stok diterima sebagai referensi
* Satu tanda & setelah int menjadikan parameter alias.

?? cp-fungsi-overload | tulis | Dua overload ongkir | 25
Tulis dua fungsi bernama ongkir: versi int yang mengembalikan 0 bila jarak <= 3 dan selainnya jarak * 2000; versi double dengan aturan yang sama dalam double.
```start
// Tulis kodemu di bawah ini
```
```solve
int ongkir(int jarak) {
    return jarak <= 3 ? 0 : jarak * 2000;
}

double ongkir(double jarak) {
    return jarak <= 3.0 ? 0.0 : jarak * 2000.0;
}
```
~ int ongkir(int jarak) :: Overload int ada
~ double ongkir(double jarak) :: Overload double ada
* Nama sama, parameternya yang membedakan.

## cp-tipe | Tipe, ukuran, dan konversi | sizeof, narrowing, static_cast, dan alias using. | 18 | cpref-tipe,cpref-cast

Ukuran tipe dasar tidak seragam di semua mesin, tapi di platform modern int 4 byte, double 8 byte, dan bool 1 byte. Yang lebih penting: C++ membiarkanmu mengonversi diam-diam maupun secara eksplisit, dan pilihanmu menentukan apakah kesalahan tertangkap kompiler.
```cpp
#include <iostream>

int main() {
    std::cout << sizeof(int) << ' ' << sizeof(double) << ' ' << sizeof(bool) << '\n';
    int a = 7;
    double b = a;
    int c = static_cast<int>(b);
    std::cout << b << ' ' << c << '\n';
    using Harga = int;
    Harga kopi = 18000;
    std::cout << kopi << '\n';
}
```
```out
4 8 1
7 7
18000
```
: sizeof :: Ukuran tipe atau objek dalam byte, diperiksa saat compile.
: konversi implisit :: int ke double berjalan diam-diam dan aman untuk nilai ini.
: narrowing :: double ke int dengan kurung kurawal ditolak kompiler; dengan tanda = ia diam-diam memotong pecahan.
: static_cast :: Konversi eksplisit yang menyatakan kesengajaanmu, misalnya static_cast<int>(b).
: using alias :: using Harga = int membuat nama baru untuk tipe yang sama.

! Error narrowing conversion | double dimasukkan ke int dengan kurung kurawal | Pecahannya akan hilang sehingga kompiler menolaknya | Pakai static_cast<int> bila pemotongan itu memang disengaja

?? cp-tipe-cast | isi | Konversi eksplisit | 20
Lengkapi supaya harga double dipotong menjadi int secara eksplisit dengan static_cast.
```start
double harga = 18000.9;
int bulat = ___<int>(harga);
```
```solve
double harga = 18000.9;
int bulat = static_cast<int>(harga);
```
~ static_cast<int>(harga) :: Konversinya eksplisit
* Nama cast-nya static_cast, kurung sudutnya <int>.

?? cp-tipe-alias | tulis | Alias HargaSatuan | 25
Tulis alias using HargaSatuan untuk int, lalu deklarasikan variabel kopi bertipe HargaSatuan senilai 18000 dan cetak isinya.
```start
// Tulis kodemu di bawah ini
```
```solve
using HargaSatuan = int;

HargaSatuan kopi = 18000;
std::cout << kopi << '\n';
```
~ using HargaSatuan = int; :: Aliasnya dibuat
~ HargaSatuan kopi = 18000; :: Variabelnya memakai alias

## cp-string | string dan string_view | std::string pemilik teks, string_view pinjaman tanpa salin. | 18 | cpref-stringview,cp-vector

Teks adalah pekerjaan sehari-hari yang diselesaikan `std::string` — pemilik penuh yang bisa diubah. Untuk fungsi yang hanya membaca teks, `std::string_view` lebih murah: ia menunjuk ke teks yang sudah ada tanpa menyalin apa pun.
```cpp
#include <iostream>
#include <string>
#include <string_view>

void sapa(std::string_view nama) {
    std::cout << "Halo, " << nama << "!\n";
}

int main() {
    std::string menu = "kopi dan teh";
    sapa(menu);
    sapa("roti");
    std::string_view potong = std::string_view(menu).substr(0, 4);
    std::cout << potong << '\n';
    menu.replace(0, 4, "KOPI");
    std::cout << menu << '\n';
}
```
```out
Halo, kopi dan teh!
Halo, roti!
kopi
KOPI dan teh
```
: std::string :: Pemilik teks; salinannya menyalin isi, dan ia bisa diubah bebas.
: std::string_view :: Pinjaman pandang ke teks; tidak memiliki apa-apa, seumur string asalnya.
: substr dan find :: Mengambil potongan dan mencari posisi di dalam string.
: parameter baca-saja :: string_view adalah pilihan parameter baku untuk argumen teks yang hanya dibaca.

! Teks string_view berubah sendiri | Pandangannya menunjuk ke string yang diubah atau sudah mati | string_view tidak memiliki isinya | Simpan string pemiliknya selama view dipakai, atau salin menjadi std::string

?? cp-string-view | isi | Parameter string_view | 20
Lengkapi supaya sapa menerima pandangan teks, bukan salinan string.
```start
void sapa(std::___ nama) {
    std::cout << "Halo, " << nama << "!\n";
}
```
```solve
void sapa(std::string_view nama) {
    std::cout << "Halo, " << nama << "!\n";
}
```
~ std::string_view nama :: Parameternya string_view
* Tipe pandangannya std::string_view.

?? cp-string-find | tulis | Cari posisi kata | 25
Variabel menu berisi "kopi dan teh". Tulis kode yang mencari posisi "teh" dengan find dan mencetak posisinya.
```start
std::string menu = "kopi dan teh";
// Tulis kodemu di bawah ini
```
```solve
std::string menu = "kopi dan teh";
std::cout << menu.find("teh") << '\n';
```
~ menu.find("teh") :: Posisi teh dicari dengan find
* find mengembalikan indeks awal substring-nya.
