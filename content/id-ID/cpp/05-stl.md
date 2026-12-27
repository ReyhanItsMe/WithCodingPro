# STL dan generic

## cp-wadah | Wadah STL lengkap | vector mendalam, map set, dan pilihan wadah. | 20 | cpref-map,cpref-vector,cp-ms-wadah

cp-dasar memperkenalkan vector dan map sepintas. Di sini pilihan wadahnya dibedah: vector untuk deretan kontigu, map dan set untuk kunci terurut, dan unordered_* untuk lookup hash yang cepat.
```cpp
#include <iostream>
#include <map>
#include <set>
#include <string>
#include <vector>

int main() {
    std::vector<int> harga{10000, 5000};
    harga.reserve(4);
    harga.push_back(4000);
    std::cout << harga.size() << ' ' << harga.capacity() << '\n';

    std::map<std::string, int> stok{{"kopi", 3}, {"teh", 1}};
    ++stok["kopi"];
    std::cout << stok["kopi"] << ' ' << stok.size() << '\n';

    std::set<int> unik{3, 1, 3, 2};
    for (int n : unik) std::cout << n << ' ';
    std::cout << '\n';
}
```
```out
3 4
4 2
1 2 3 
```
: vector :: Kontigu di memori; size() isinya, capacity() ruang yang disiapkan. reserve mencegah realokasi.
: map :: Pasangan kunci-nilai terurut, kunci unik; operator[] menyisipkan default bila kunci belum ada.
: set :: Himpunan terurut tanpa duplikat; iterasinya selalu menaik.
: unordered_map :: Hash table O(1) rata-rata untuk lookup, tanpa urutan yang bisa diandalkan.

! Nilai vector berubah acak setelah push_back | vector berrealokasi dan referensi lama menggantung | Kapasitas penuh memicu salin ke alamat baru | reserve lebih dulu, atau ambil iterator dan referensi ulang setelah push

?? cp-wadah-reserve | isi | Cegah realokasi | 20
Lengkapi supaya vector menyiapkan ruang 100 unsur di muka dan tidak berrealokasi saat push_back.
```start
std::vector<int> harga;
harga.___(100);
```
```solve
std::vector<int> harga;
harga.reserve(100);
```
~ harga.reserve(100); :: Ruangnya disiapkan di muka
* Method penyiap kapasitasnya reserve.

?? cp-wadah-map | tulis | Hitung nama di map | 25
Variabel pesanan berisi daftar nama. Tulis: deklarasikan map<string, int> bernama hitung, loop pesanan menaikkan hitung[nama] tiap nama, lalu cetak hitung["kopi"].
```start
std::vector<std::string> pesanan{"kopi", "teh", "kopi"};
// Tulis kodemu di bawah ini
```
```solve
std::vector<std::string> pesanan{"kopi", "teh", "kopi"};
std::map<std::string, int> hitung;
for (const auto& nama : pesanan) {
    ++hitung[nama];
}
std::cout << hitung["kopi"] << '\n';
```
~ std::map<std::string, int> hitung; :: Map penghitungnya dibuat
~ ++hitung[nama]; :: Tiap nama dihitung
* map operator[] membuat entri nol bila baru, lalu ++ menaikkannya.

## cp-iterator | Iterator dan algoritma | Traversal iterator dan algoritma <algorithm> inti. | 20 | cp-algo

Hampir semua wadah STL berbicara satu bahasa: iterator, penunjuk yang melangkah unsur demi unsur. Pasangan begin dan end membuka rentang [begin, end), dan puluhan algoritma di <algorithm> bekerja di atas rentang itu untuk semua wadah sekaligus.
```cpp
#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<int> harga{10000, 5000, 4000, 5000};
    std::sort(harga.begin(), harga.end());
    for (int n : harga) std::cout << n << ' ';
    std::cout << '\n';
    int total = std::reduce(harga.begin(), harga.end());
    std::cout << total << '\n';
    bool ada_mahal = std::any_of(harga.begin(), harga.end(),
                                  [](int n) { return n > 9000; });
    std::cout << ada_mahal << '\n';
}
```
```out
4000 5000 5000 10000 
24000
1
```
: begin dan end :: Rentang [begin, end); end menunjuk satu melewati unsur terakhir, tidak pernah di-dereferensi.
: sort :: Mengurutkan menaik secara default dari <algorithm>.
: reduce :: Menjumlahkan rentang dari <numeric>; bentuk modern accumulate.
: predikat :: any_of, all_of, none_of memeriksa kondisi atas rentang dengan lambda atau fungsi.

! Program crash di dalam sort | Iterator end() tidak disertakan atau komparator tidak konsisten | Komparator wajib strict weak ordering, misalnya a < b yang selalu konsisten | Kirim rentang [begin, end) yang benar dan komparator a < b

?? cp-iter-sort | isi | Urutkan vector | 20
Lengkapi supaya harga terurut menaik dengan std::sort.
```start
std::___(harga.begin(), harga.end());
```
```solve
std::sort(harga.begin(), harga.end());
```
~ std::sort(harga.begin(), harga.end()); :: Rentangnya diurutkan sort
* Algoritma pengurutnya bernama sort.

?? cp-iter-anyof | tulis | Ada harga mahal | 25
Variabel harga sudah berisi vector<int>. Tulis kode yang memeriksa dengan any_of dan lambda apakah ada unsur yang lebih dari 9000, menyimpannya ke bool ada_mahal, lalu mencetaknya.
```start
std::vector<int> harga{10000, 5000};
// Tulis kodemu di bawah ini
```
```solve
std::vector<int> harga{10000, 5000};
bool ada_mahal = std::any_of(harga.begin(), harga.end(),
                             [](int n) { return n > 9000; });
std::cout << ada_mahal << '\n';
```
~ std::any_of( :: Pemeriksaan any_of-nya dipakai
~ [](int n) { return n > 9000; } :: Predikat lambdanya benar

## cp-lambda | Lambda mendalam | Capture, mutable, dan lambda generik. | 18 | cpref-lambda

Sebagian besar lambda sudah berjalan di materi algoritma. Sekarang mekanismenya: capture menentukan bagaimana lambda membaca variabel luarnya, mutable bidang yang sering ditanya, dan parameter auto membuat lambda generik ala template.
```cpp
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> harga{10000, 5000, 4000};
    int batas = 6000;
    int mahal = std::count_if(harga.begin(), harga.end(),
                              [batas](int n) { return n > batas; });
    std::cout << mahal << '\n';

    auto kurangi = [batas](int n) { return n - 1000; };
    std::cout << kurangi(5000) << '\n';

    int pengali = 2;
    auto kali = [pengali](int n) mutable { return n * pengali++; };
    std::cout << kali(10000) << ' ' << kali(10000) << '\n';
}
```
```out
1
4000
20000 30000
```
: capture [=] :: Semua variabel luar yang dipakai disalin masuk.
: capture [&] :: Semuanya ditangkap sebagai referensi; hidup hanya selama variabel luarnya hidup.
: capture satu variabel :: [batas] hanya menangkap batas, salinannya.
: mutable :: Mengizinkan lambda mengubah capture salinannya sendiri, seperti pengali di atas.
: lambda generik :: Parameter auto (C++14) membuat lambda bekerja untuk banyak tipe seperti template.

! Lambda membaca nilai acak | Capture referensi ke variabel yang sudah mati | [&] menyimpan alamat lokal yang sudah dimusnahkan | Tangkap salin dengan [=] untuk lambda yang dipakai belakangan, misalnya async

?? cp-lambda-capture | isi | Tangkap batas | 20
Lengkapi capture-nya supaya lambda membandingkan dengan salinan variabel batas.
```start
int mahal = std::count_if(harga.begin(), harga.end(),
                          [___](int n) { return n > batas; });
```
```solve
int mahal = std::count_if(harga.begin(), harga.end(),
                          [batas](int n) { return n > batas; });
```
~ [batas](int n) :: batas ditangkap sebagai salinan
* Nama di dalam kurung siku adalah daftar capture-nya.

?? cp-lambda-mutable | perbaiki | Ubah capture salin | 20
Lambda ini menaikkan pengali salinannya sendiri tetapi ditolak karena capture salin bersifat const secara default. Tambahkan mutable sesudah daftar parameter.
```start
int pengali = 2;
auto kali = [pengali](int n) { return n * pengali++; };
```
```solve
int pengali = 2;
auto kali = [pengali](int n) mutable { return n * pengali++; };
```
~ mutable { :: Lambdanya mutable
!~ [pengali](int n) { :: Bentuk tanpa mutable dibuang
* Kata mutable ditaruh setelah kurung parameter lambda.

## cp-template | Template dan konsep | Template fungsi dan kelas, dibatasi concepts C++20. | 20 | cpref-template,cpref-konsep

Template membuat kompiler menuliskan fungsi atau kelas untuk tiap tipe yang kamu pakai. Concepts C++20 menambahkan pagar: batasan dinyatakan di tanda tangan, bukan ditemukan belakangan sebagai error panjang dari dalam implementasi.
```cpp
#include <concepts>
#include <iostream>

template <typename T>
T terbesar(T a, T b) {
    return a < b ? b : a;
}

template <std::integral T>
T jumlah(T a, T b) { return a + b; }

int main() {
    std::cout << terbesar(3, 7) << ' ' << terbesar(2.5, 1.5) << '\n';
    std::cout << jumlah(3, 4) << '\n';
}
```
```out
7 2.5
7
```
: instansiasi :: Badan template baru dikompilasi untuk tiap tipe yang benar-benar dipakai.
: typename T :: Parameter tipe; T digantikan tipe argumenmu saat instansiasi.
: konsep std::integral :: Mengikat T ke tipe bilangan bulat bawaan di tanda tangan jumlah.
: definisi di header :: Badan template harus terlihat di file yang menginstansiasinya, biasanya header.

! undefined reference to terbesar | Definisi template taruh di .cpp terpisah | Instansiasi hanya terjadi di compilation unit yang melihat definisinya | Pindahkan definisi template ke header bersama deklarasinya

?? cp-template-typename | isi | Parameter tipe | 20
Lengkapi kepala template-nya supaya T menjadi parameter tipe.
```start
template <___ T>
T terbesar(T a, T b) { return a < b ? b : a; }
```
```solve
template <typename T>
T terbesar(T a, T b) { return a < b ? b : a; }
```
~ template <typename T> :: Parameter tipenya typename T
* Kata kuncinya typename sebelum nama parameternya.

?? cp-template-konsep | perbaiki | Batasi ke integral | 20
jumlah() dimaksudkan hanya untuk bilangan bulat, tapi tanda tangannya sekarang menerima tipe apa pun. Ganti parameter typename-nya menjadi konsep std::integral.
```start
template <typename T>
T jumlah(T a, T b) { return a + b; }
```
```solve
template <std::integral T>
T jumlah(T a, T b) { return a + b; }
```
~ template <std::integral T> :: T dibatasi konsep integral
!~ template <typename T> :: Parameter bebasnya dibuang
* Ganti typename menjadi konsep std::integral.
