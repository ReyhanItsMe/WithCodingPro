# Mulai dari sini
## cp-dasar | C++ dari nol | Dasar bahasa, OOP, memori yang aman, dan STL. | 50 | cp-struktur,cp-vector,cp-ref,cp-kelas,cp-virtual,cp-unik,cp-algo,cp-ms,cp-ms-stl,cp-ms-wadah,cp-ms-pintar,cp-pedoman,cp-gcc
**C++** dipakai saat kecepatan dan kendali atas memori sangat penting: permainan, browser, database, robot, dan sistem operasi.
Kodemu diubah oleh **kompiler** menjadi program yang dijalankan langsung oleh prosesor, tanpa perantara.
### Memasang kompiler
```bash
sudo apt install g++
g++ --version
```
Perintah itu untuk Ubuntu dan Debian. Di Windows, pasang Visual Studio dengan pilihan *Desktop development with C++*, atau MSYS2. Di Android, `pkg install clang` di Termux.
Lalu bangun dan jalankan:
```bash
g++ -std=c++20 -Wall -Wextra main.cpp -o kedai
./kedai
```
: -std=c++20 :: Versi bahasa yang dipakai. Materi ini memakai C++20.
: -Wall -Wextra :: Menampilkan peringatan. Selalu nyalakan, karena banyak kesalahan C++ hanya muncul di sini.
: -o kedai :: Nama program hasilnya.
> Kode C++ tidak dijalankan di dalam aplikasi ini. Keluaran di bawah setiap contoh berasal dari g++ 14 yang sebenarnya.
### Program pertama
```cpp
#include <iostream>

int main() {
    std::cout << "Halo, Kedai Sabrina!\n";
    return 0;
}
```
```out
Halo, Kedai Sabrina!
```
: #include <iostream> :: Memuat alat untuk membaca dan menampilkan.
: int main() :: Titik mulai program.
: std::cout << :: Mengirim nilai ke layar. `std` adalah pustaka bawaan C++.
: \n :: Pindah baris.
: return 0 :: Memberi tahu sistem bahwa program selesai tanpa masalah.
Kamu akan sering melihat `using namespace std;` supaya tidak perlu menulis `std::`. Untuk program kecil tidak masalah, tetapi di proyek besar namanya bisa bentrok. Materi ini menulis `std::`.
### Variabel dan jenis data
```cpp
#include <iostream>
#include <string>

int main() {
    std::string nama = "Kopi";
    int harga = 18'000;
    double diskon{0.1};
    const int jumlah = 2;
    auto total = harga * jumlah * (1 - diskon);

    std::cout << nama << ": Rp" << total << '\n';
    std::cout << 7 / 2 << " dan " << 7 / 2.0 << '\n';
}
```
```out
Kopi: Rp32400
3 dan 3.5
```
: int, double, bool, char :: Bilangan bulat, pecahan, benar atau salah, dan satu huruf.
: std::string :: Teks. Butuh `#include <string>`.
: const :: Nilainya tidak bisa diubah. Biasakan memakainya.
: auto :: Jenisnya ditebak dari nilai awal.
: {0.1} :: Cara mengisi yang lebih ketat. `int x{3.5}` ditolak, sedangkan `int x = 3.5` diam-diam menjadi 3.
Variabel yang tidak diisi berisi **nilai sembarang**, bukan nol. Selalu beri nilai awal.
### Membaca masukan
```cpp
#include <iostream>
#include <string>

int main() {
    std::string nama;
    int umur = 0;
    std::cout << "Nama: ";
    std::getline(std::cin, nama);
    std::cout << "Umur: ";
    if (!(std::cin >> umur)) {
        std::cout << "Umurnya harus angka\n";
        return 1;
    }
    std::cout << nama << ", tahun depan " << umur + 1 << '\n';
}
```
: std::cin >> umur :: Membaca satu nilai, berhenti di spasi. Hasilnya bisa diperiksa, seperti di atas.
: std::getline :: Membaca satu baris penuh, termasuk spasinya.
### Kondisi, perulangan, dan fungsi
```cpp
#include <iostream>
#include <string>

std::string ukuran(int ml) {
    if (ml >= 400) return "besar";
    if (ml >= 250) return "sedang";
    return "kecil";
}

int main() {
    for (int ml = 200; ml <= 400; ml += 100) {
        std::cout << ml << " ml: " << ukuran(ml) << '\n';
    }
}
```
```out
200 ml: kecil
300 ml: sedang
400 ml: besar
```
Fungsi harus sudah dikenal sebelum dipanggil. Karena itu `ukuran` ditulis di atas `main`.
### Salinan, referensi, dan pointer
Ini bagian yang membedakan C++ dari kebanyakan bahasa lain. Secara bawaan, nilai **disalin**.
```cpp
#include <iostream>

void salin(int stok) { stok -= 1; }
void ubah(int& stok) { stok -= 1; }

int main() {
    int stok = 5;
    salin(stok);
    std::cout << stok << '\n';
    ubah(stok);
    std::cout << stok << '\n';

    int* alamat = &stok;
    *alamat = 10;
    std::cout << stok << '\n';
}
```
```out
5
4
10
```
: int :: Fungsi mendapat salinan. Aslinya tidak berubah.
: int& :: **Referensi**, nama lain untuk variabel yang sama.
: int* :: **Pointer**, berisi alamat memori. Boleh kosong (`nullptr`).
: &stok :: Mengambil alamat `stok`.
: *alamat :: Membuka isi di alamat itu.
Untuk data besar yang hanya dibaca, pakai `const std::string&`. Tidak ada salinan, dan isinya tidak bisa diubah.
### Vector
`std::vector` adalah daftar yang bisa bertambah. Ini wadah yang paling sering dipakai.
```cpp
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> pesanan{"kopi", "teh"};
    pesanan.push_back("roti");

    for (const auto& nama : pesanan) std::cout << nama << ' ';
    std::cout << "\njumlah " << pesanan.size() << ", pertama " << pesanan[0] << '\n';

    try {
        std::cout << pesanan.at(9);
    } catch (const std::out_of_range&) {
        std::cout << "Tidak ada pesanan nomor 9\n";
    }
}
```
```out
kopi teh roti 
jumlah 3, pertama kopi
Tidak ada pesanan nomor 9
```
`pesanan[9]` **tidak** diperiksa, dan akibatnya tidak bisa ditebak. Pakai `at` kalau nomornya belum pasti.
### Kelas dan objek
```cpp
#include <iostream>
#include <string>
#include <utility>

class Menu {
public:
    Menu(std::string nama, int stok) : nama_{std::move(nama)}, stok_{stok} {}

    bool jual(int jumlah) {
        if (jumlah <= 0 || jumlah > stok_) return false;
        stok_ -= jumlah;
        return true;
    }

    int stok() const { return stok_; }
    const std::string& nama() const { return nama_; }

private:
    std::string nama_;
    int stok_;
};

int main() {
    Menu kopi{"Kopi", 5};
    std::cout << std::boolalpha << kopi.jual(3) << ' ' << kopi.jual(9) << '\n';
    std::cout << kopi.nama() << ", sisa " << kopi.stok() << '\n';
}
```
```out
true false
Kopi, sisa 2
```
: public dan private :: Yang boleh dipakai dari luar, dan yang hanya untuk di dalam.
: Menu(...) : nama_{...} :: Konstruktor dengan daftar pengisian. Isinya langsung dibuat dengan nilai yang benar.
: const di akhir :: Method ini berjanji tidak mengubah objek.
: }; :: Kelas diakhiri titik koma. Ini sering terlupa.
`struct` sama dengan `class`, hanya saja isinya `public` secara bawaan. Biasanya dipakai untuk data sederhana.
### Pewarisan dan polimorfisme
```cpp
#include <iostream>
#include <memory>
#include <string>
#include <vector>

class Pembayaran {
public:
    virtual ~Pembayaran() = default;
    virtual std::string bayar(int jumlah) const = 0;
};

class Tunai : public Pembayaran {
public:
    std::string bayar(int jumlah) const override { return "Tunai Rp" + std::to_string(jumlah); }
};

class Qris : public Pembayaran {
public:
    std::string bayar(int jumlah) const override { return "QRIS Rp" + std::to_string(jumlah); }
};

int main() {
    std::vector<std::unique_ptr<Pembayaran>> cara;
    cara.push_back(std::make_unique<Tunai>());
    cara.push_back(std::make_unique<Qris>());
    for (const auto& p : cara) std::cout << p->bayar(18000) << '\n';
}
```
```out
Tunai Rp18000
QRIS Rp18000
```
: virtual :: Method yang dipilih menurut jenis objek sebenarnya.
: = 0 :: Tidak punya isi. Kelas turunannya wajib menulisnya.
: override :: Kompiler memeriksa bahwa method ini memang menggantikan milik induknya.
: virtual ~Pembayaran() :: Penghapus virtual. Wajib ada kalau objek dihapus lewat induknya.
: -> :: Memakai isi lewat pointer.
### Memori yang aman dengan RAII
Di C++ lama, memori diminta dengan `new` dan harus dihapus dengan `delete`. Kalau terlupa, memorinya bocor. C++ modern memakai **RAII**: sumber daya dilepas otomatis saat pemiliknya keluar dari `{ }`.
```cpp
#include <iostream>
#include <memory>

struct Meja {
    int nomor;
    explicit Meja(int n) : nomor{n} { std::cout << "Meja " << nomor << " dibuka\n"; }
    ~Meja() { std::cout << "Meja " << nomor << " dibereskan\n"; }
};

int main() {
    auto satu = std::make_unique<Meja>(1);
    {
        auto dua = std::make_unique<Meja>(2);
        std::cout << "Di dalam blok\n";
    }
    auto pindah = std::move(satu);
    std::cout << (satu ? "satu masih ada" : "satu sudah kosong") << '\n';
    std::cout << "Selesai, meja " << pindah->nomor << '\n';
}
```
```out
Meja 1 dibuka
Meja 2 dibuka
Di dalam blok
Meja 2 dibereskan
satu sudah kosong
Selesai, meja 1
Meja 1 dibereskan
```
: std::unique_ptr :: Satu pemilik. Pilihan pertama.
: std::shared_ptr :: Beberapa pemilik. Dihapus saat pemilik terakhir pergi.
: std::move :: Memindahkan kepemilikan. Yang lama menjadi kosong.
> Aturan sederhana: jangan menulis `new` dan `delete` sendiri. Pakai `std::vector`, `std::string`, atau `std::make_unique`.
### STL: wadah
**STL** adalah kumpulan wadah dan algoritma bawaan.
```cpp
#include <iostream>
#include <map>
#include <set>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> pesanan{"kopi", "teh", "kopi", "roti"};

    std::map<std::string, int> hitung;
    for (const auto& nama : pesanan) ++hitung[nama];
    for (const auto& [nama, jumlah] : hitung) std::cout << nama << '=' << jumlah << ' ';

    std::set<std::string> jenis(pesanan.begin(), pesanan.end());
    std::cout << "\n" << jenis.size() << " jenis, ada teh: " << std::boolalpha << jenis.contains("teh") << '\n';
}
```
```out
kopi=2 roti=1 teh=1 
3 jenis, ada teh: true
```
: std::map :: Pasangan kunci dan nilai, urut menurut kunci.
: std::unordered_map :: Sama, tetapi tanpa urutan dan biasanya lebih cepat.
: std::set :: Kumpulan tanpa yang kembar, urut.
: std::array :: Daftar dengan ukuran tetap.
: auto& [nama, jumlah] :: Membongkar pasangan menjadi dua nama.
Hati-hati: `hitung["susu"]` **menambahkan** `susu` dengan nilai 0. Untuk sekadar memeriksa, pakai `hitung.contains("susu")`.
### STL: algoritma
```cpp
#include <algorithm>
#include <iostream>
#include <numeric>
#include <string>
#include <vector>

struct Menu {
    std::string nama;
    int harga;
};

int main() {
    std::vector<Menu> menu{{"Kopi", 18000}, {"Teh", 10000}, {"Roti", 15000}};

    std::ranges::sort(menu, {}, &Menu::harga);
    for (const auto& m : menu) std::cout << m.nama << ' ';

    auto mahal = std::ranges::count_if(menu, [](const Menu& m) { return m.harga >= 15000; });
    int total = std::accumulate(menu.begin(), menu.end(), 0, [](int n, const Menu& m) { return n + m.harga; });
    std::cout << "\n" << mahal << " menu mahal, total " << total << '\n';

    auto ada = std::ranges::find(menu, "Teh", &Menu::nama);
    if (ada != menu.end()) std::cout << "Teh Rp" << ada->harga << '\n';
}
```
```out
Teh Roti Kopi 
2 menu mahal, total 43000
Teh Rp10000
```
: [](const Menu& m) { ... } :: **Lambda**, fungsi tanpa nama.
: &Menu::harga :: Mengurutkan menurut isian `harga`.
: menu.end() :: Penanda “tidak ketemu”. Selalu diperiksa sebelum dipakai.
Algoritma bawaan sudah teruji dan cepat. Sebelum menulis perulangan sendiri, cek dulu apakah sudah ada.
### Template
Template membuat satu fungsi berlaku untuk banyak jenis.
```cpp
#include <iostream>
#include <string>

template <typename T>
T terbesar(T a, T b) {
    return a > b ? a : b;
}

int main() {
    std::cout << terbesar(3, 7) << ' ' << terbesar(2.5, 1.5) << ' ' << terbesar<std::string>("kopi", "teh") << '\n';
}
```
```out
7 2.5 teh
```
`std::vector<int>` juga template. Bagian di dalam `<>` adalah jenis yang kamu pilih.
### Nilai yang mungkin tidak ada
```cpp
#include <iostream>
#include <map>
#include <optional>
#include <string>

std::optional<int> harga(const std::map<std::string, int>& daftar, const std::string& nama) {
    if (auto x = daftar.find(nama); x != daftar.end()) return x->second;
    return std::nullopt;
}

int main() {
    std::map<std::string, int> daftar{{"kopi", 18000}};
    std::cout << harga(daftar, "kopi").value_or(0) << ' ' << harga(daftar, "susu").value_or(0) << '\n';
}
```
```out
18000 0
```
`std::optional` lebih jelas daripada mengembalikan `-1` sebagai tanda gagal.
### Memecah menjadi beberapa file
Janji fungsi ditulis di file `.h`, isinya di file `.cpp`.
```cpp
// ongkir.h
#pragma once
int ongkir(int jarak);
```
```cpp
// ongkir.cpp
#include "ongkir.h"

int ongkir(int jarak) {
    return jarak <= 3 ? 0 : jarak * 2000;
}
```
```bash
g++ -std=c++20 -Wall -Wextra main.cpp ongkir.cpp -o kedai
```
`#pragma once` mencegah file yang sama dimuat dua kali. Untuk proyek besar, pakai **CMake** supaya tidak mengetik semua nama file.
### Menemukan kesalahan memori
```bash
g++ -std=c++20 -g -fsanitize=address,undefined main.cpp -o kedai
./kedai
```
**Sanitizer** menghentikan program tepat di baris yang salah, misalnya saat membaca di luar batas. Pakai selama belajar dan saat menguji.
```banding cpp
int* data = new int[5];
data[5] = 1;
---
std::vector<int> data(5);
data.at(4) = 1;
---
Yang pertama menulis di luar batas dan memorinya tidak pernah dihapus. Kompiler tidak selalu memperingatkan. Yang kedua diperiksa dan dibersihkan otomatis.
```
```banding cpp
const std::string& sapa() {
    std::string teks = "Halo";
    return teks;
}
---
std::string sapa() {
    std::string teks = "Halo";
    return teks;
}
---
`teks` hilang saat fungsi selesai, jadi referensinya menunjuk ke tempat kosong. Kembalikan nilainya. Kompiler biasanya tidak perlu menyalinnya.
```
### Ringkasan
- Nyalakan `-Wall -Wextra`, dan beri nilai awal ke semua variabel.
- Nilai disalin secara bawaan. Pakai `&` untuk mengubah, `const &` untuk membaca data besar.
- Biarkan `vector`, `string`, dan `unique_ptr` mengurus memori.
- Pakai wadah dan algoritma STL sebelum menulis sendiri.
! error: expected ';' after class definition | Kelas belum ditutup dengan benar. | Lupa titik koma setelah `}`. | Tulis `};`.
! error: 'cout' was not declared in this scope | Namanya tidak dikenal. | Lupa `std::` atau lupa `#include <iostream>`. | Tulis `std::cout`, dan pastikan `#include`-nya ada.
! undefined reference to `ongkir(int)' | Fungsinya dijanjikan, tetapi isinya tidak ikut dibangun. | File `.cpp`-nya tidak disebut. | Tambahkan `ongkir.cpp` ke perintah `g++`.
! Segmentation fault | Program menyentuh memori yang bukan miliknya. | Pointer kosong, atau nomor di luar batas. | Bangun dengan `-fsanitize=address`, lalu baca baris yang ditunjuk.
?? cp-dasar-ref | perbaiki | Stok yang tidak berkurang | 20
Fungsi ini hanya mengubah salinan. Ubah parameternya supaya stok aslinya berkurang.
```start
void kurangi(int stok) {
    stok -= 1;
}
```
```solve
void kurangi(int& stok) {
    stok -= 1;
}
```
~ void kurangi( int & stok ) :: stok diterima sebagai referensi
~ stok -= 1; :: Stok tetap dikurangi
* Tambahkan satu tanda setelah `int`.
?? cp-dasar-vektor | isi | Menambah dan menghitung | 25
Lengkapi supaya `roti` masuk ke akhir daftar, dan jumlah isinya ditampilkan.
```start
std::vector<std::string> pesanan{"kopi", "teh"};
pesanan.___("roti");
std::cout << pesanan.___() << '\n';
```
```solve
std::vector<std::string> pesanan{"kopi", "teh"};
pesanan.push_back("roti");
std::cout << pesanan.size() << '\n';
```
~ pesanan.push_back("roti"); :: roti ditambahkan di akhir
~ pesanan.size() :: Jumlahnya ditampilkan
* Method pertama terdiri dari dua kata dengan garis bawah.
?? cp-dasar-memori | ganti | Tanpa new dan delete | 30
Ganti pointer biasa ini dengan `std::unique_ptr`, sehingga `delete` tidak diperlukan lagi.
```start
void layani() {
    Meja* meja = new Meja(1);
    meja->bersihkan();
    delete meja;
}
```
```solve
void layani() {
    auto meja = std::make_unique<Meja>(1);
    meja->bersihkan();
}
```
~ std::make_unique<Meja>(1) :: Meja dibuat dengan make_unique
~ meja->bersihkan(); :: Meja tetap dipakai
!~ new Meja :: Tidak ada new
!~ delete :: Tidak ada delete
* `auto meja = std::make_unique<...>(...)`.
* Baris `delete` boleh dihapus.
?? cp-dasar-kelas | tulis | Kelas Penghitung | 40
Tulis `class Penghitung` dengan isian private `int nilai_ = 0;`, method publik `void tambah()` yang menambah satu, dan `int nilai() const` yang mengembalikan isinya.
```solve
class Penghitung {
public:
    void tambah() { ++nilai_; }
    int nilai() const { return nilai_; }

private:
    int nilai_ = 0;
};
```
~ class Penghitung { :: Kelasnya ada
~ public: :: Ada bagian publik
~ void tambah() { :: Ada method tambah
~ int nilai() const { return nilai_; :: nilai berjanji tidak mengubah objek
~ private: :: Ada bagian private
~ int nilai_ = 0; :: Isian private dimulai dari 0
~ }; :: Kelas diakhiri titik koma
* Mulai dengan `class Penghitung {`, lalu `public:`.
* Jangan lupa `};` di akhir.
?? cp-dasar-hitung | isi | Menghitung pesanan | 30
Lengkapi supaya setiap nama dihitung di dalam `std::map`.
```start
std::___<std::string, int> hitung;
for (const auto___ nama : pesanan) {
    ++hitung[___];
}
```
```solve
std::map<std::string, int> hitung;
for (const auto& nama : pesanan) {
    ++hitung[nama];
}
```
~ std::map<std::string, int> hitung; :: Memakai map
~ const auto & nama : pesanan :: Namanya tidak disalin
~ ++hitung[nama]; :: Setiap nama dihitung
* Wadah pasangan kunci dan nilai yang terurut.
