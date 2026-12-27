# Kelas dan OOP

## cp-enum-struct | enum class dan struct | enum terbatas dan struct agregat C++20. | 15 | cpref-enum

Enum lama ala C membocorkan nama enumeratornya ke scope luar dan diam-diam bisa menjadi int. **enum class** memperbaikinya: enumerator harus diakses dengan namanya, dan tidak ada konversi implisit ke angka. Struct adalah kelas dengan semua anggota publik, cocok untuk data polos agregat.
```cpp
#include <iostream>
#include <string>

enum class Status { Terbuka, Dibayar, Selesai };

struct Produk {
    std::string nama;
    int harga;
    int stok = 0;
};

int main() {
    Status s = Status::Dibayar;
    std::cout << (s == Status::Dibayar) << '\n';
    Produk kopi{.nama = "Kopi", .harga = 18000};
    std::cout << kopi.nama << ' ' << kopi.harga << ' ' << kopi.stok << '\n';
}
```
```out
1
Kopi 18000 0
```
: enum class :: Terbatas scope-nya; nilai harus ditulis Status::Dibayar.
: enumerator :: Dimulai dari 0 lalu naik satu-satu kecuali kamu tetapkan sendiri.
: struct agregat :: Tanpa konstruktor buatan sendiri; bisa diisi langsung dengan kurung kurawal.
: designated initializer :: .nama = ... menamai field-nya (C++20); field yang dilewat memakai nilai defaultnya.

! Nama enumerator bentrok dengan nama lain | enum lama menumpahkan enumerator ke scope sekitarnya | Dibayar dari enum lain bisa bentrok nama | Pakai enum class agar enumerator terkurung namanya

?? cp-enum-class | isi | Enum terbatas | 20
Lengkapi supaya Status menjadi enum class yang terbatas scope-nya.
```start
enum ___ Status { Terbuka, Dibayar, Selesai };
```
```solve
enum class Status { Terbuka, Dibayar, Selesai };
```
~ enum class Status :: Enum-nya terbatas class
* Kata kuncinya class setelah enum.

?? cp-enum-designated | tulis | Buat Produk dengan designated initializer | 25
Struct Produk { std::string nama; int harga; int stok = 0; } sudah ada di konteks. Tulis satu baris membuat kopi dengan designated initializer: nama "Kopi" dan harga 18000.
```start
struct Produk { std::string nama; int harga; int stok = 0; };
// Tulis kodemu di bawah ini
```
```solve
struct Produk { std::string nama; int harga; int stok = 0; };
Produk kopi{.nama = "Kopi", .harga = 18000};
```
~ Produk kopi{ :: Objeknya dibuat dengan kurung kurawal
~ .nama = "Kopi" :: Field nama diisi bernama
~ .harga = 18000 :: Field harga diisi bernama

## cp-kelas | Kelas lebih dalam | Member initializer list, method const dan static, serta this. | 20 | cpref-kelas,cp-kelas

cp-dasar memperkenalkan kelas dengan konstruktor biasa. Sekarang tiga hal yang membuat kelas terasa profesional: inisialisasi lewat initializer list, method const yang berjanji tidak mengubah objek, dan anggota static yang dimiliki bersama semua objek.
```cpp
#include <iostream>
#include <string>
#include <utility>

class Meja {
public:
    Meja(std::string nama, int kursi)
        : nama_(std::move(nama)), kursi_(kursi) {
        ++jumlah_;
    }
    const std::string& nama() const { return nama_; }
    int kursi() const { return kursi_; }
    static int jumlah() { return jumlah_; }

private:
    std::string nama_;
    int kursi_;
    static inline int jumlah_ = 0;
};

int main() {
    Meja a{"Meja 1", 4};
    Meja b{"Meja 2", 2};
    std::cout << a.nama() << ' ' << a.kursi() << '\n';
    std::cout << Meja::jumlah() << '\n';
}
```
```out
Meja 1 4
2
```
: initializer list :: Field diisi sekali untuk selamanya di kepala konstruktor, bukan diisi ulang di badan; urutannya mengikuti urutan deklarasi field.
: method const :: this menjadi const di dalamnya; method ini hanya boleh dipanggil pada objek const juga.
: static member :: Satu untuk semua objek kelas; diakses lewat Meja::jumlah(), bukan lewat objek.
: this :: Pointer tersembunyi ke objek pemanggil di dalam setiap method non-static.

! Peringatan -Wreorder saat membangun objek | Urutan initializer list berbeda dari urutan deklarasi field | Field selalu diinisialisasi urut deklarasinya, bukan urutan list | Samakan urutan list dengan urutan deklarasi field

?? cp-kelas-const | isi | Method const | 20
Lengkapi supaya kursi() berjanji tidak mengubah objek dengan menaruh const setelah daftar parameternya.
```start
class Meja {
public:
    int kursi() ___ { return kursi_; }
private:
    int kursi_ = 4;
};
```
```solve
class Meja {
public:
    int kursi() const { return kursi_; }
private:
    int kursi_ = 4;
};
```
~ int kursi() const { :: Method-nya const
* const ditaruh setelah kurung parameter, bukan sebelumnya.

?? cp-kelas-static | tulis | Penghitung static | 30
Tulis class Penghitung dengan: static inline int total_ = 0;, konstruktor yang menaikkan total_, dan method static total() yang mengembalikan total_.
```start
// Tulis kodemu di bawah ini
```
```solve
class Penghitung {
public:
    Penghitung() { ++total_; }
    static int total() { return total_; }

private:
    static inline int total_ = 0;
};
```
~ static inline int total_ = 0; :: Penghitung bersamanya dideklarasikan
~ static int total() :: Aksesor static-nya ada
~ ++total_; :: Konstruktor menaikkannya

## cp-operator | Operator overloading | Aritmetika, perbandingan, dan stream untuk tipemu sendiri. | 20 | cpref-operator

Operator pada tipemu sendiri hanyalah fungsi bernama operator@. Tanda + pada Uang memanggil operator+, dan tanda << pada stream memanggil operator<< — keduanya bisa kamu definisikan, sebagian sebagai member, sebagian wajib non-member.
```cpp
#include <iostream>

class Uang {
public:
    Uang(int rupiah) : rupiah_(rupiah) {}
    int rupiah() const { return rupiah_; }
    Uang operator+(const Uang& lain) const { return Uang(rupiah_ + lain.rupiah_); }
    bool operator==(const Uang& lain) const { return rupiah_ == lain.rupiah_; }
    friend std::ostream& operator<<(std::ostream& out, const Uang& u) {
        return out << "Rp" << u.rupiah_;
    }
private:
    int rupiah_;
};

int main() {
    Uang a{10000};
    Uang b{5000};
    std::cout << a + b << '\n';
    std::cout << (a == b) << '\n';
}
```
```out
Rp15000
0
```
: operator+ :: Member; a + b memanggil a.operator+(b), jadi parameter kanannya yang menjadi argumen.
: operator== :: Perbandingan kesetaraan; pasangannya != diturunkan otomatis di C++20.
: operator<< friend :: Harus non-member agar sisi kirinya stream; friend memberi akses ke field private.
: operator<=> :: spaceship C++20 menghasilkan semua perbandingan berurut dari satu definisi.

! Operator stream tidak ditemukan saat dicetak | operator<< ditulis sebagai member kelas | cout << uang akan memanggil member cout yang tidak ada | Tulis operator<< sebagai fungsi non-member, friend bila perlu akses private

?? cp-operator-tambah | isi | Nama operator tambah | 20
Lengkapi nama fungsi member-nya supaya tanda + pada Uang memanggilnya.
```start
Uang ___+(const Uang& lain) const { return Uang(rupiah_ + lain.rupiah_); }
```
```solve
Uang operator+(const Uang& lain) const { return Uang(rupiah_ + lain.rupiah_); }
```
~ Uang operator+(const Uang& lain) :: Nama operatornya benar
* Fungsi operator selalu diawali kata operator.

?? cp-operator-stream | tulis | Operator stream untuk Uang | 30
Dengan kelas Uang yang punya field private int rupiah_, tulis operator<< sebagai friend non-member yang mencetak "Rp" diikuti rupiah_-nya dan mengembalikan stream-nya.
```start
// Tulis kodemu di bawah ini
```
```solve
friend std::ostream& operator<<(std::ostream& out, const Uang& u) {
    return out << "Rp" << u.rupiah_;
}
```
~ friend std::ostream& operator<<(std::ostream& out, const Uang& u) :: Tandatangannya non-member yang benar
~ return out << "Rp" << u.rupiah_; :: Isinya dicetak lalu stream dikembalikan

## cp-waris | Pewarisan dan polimorfisme | Virtual, override, abstract class, dan slicing. | 20 | cpref-virtual,cp-virtual

Pewarisan publik menyatakan is-a: Motor adalah Kendaraan. Polimorfisme menambahkan dispatch runtime: panggilan lewat pointer base menjalankan versi turunan, selama fungsinya virtual di base.
```cpp
#include <iostream>
#include <string>

class Kendaraan {
public:
    virtual ~Kendaraan() = default;
    virtual std::string bunyi() const = 0;
};

class Motor : public Kendaraan {
public:
    std::string bunyi() const override { return "brum"; }
};

class Mobil : public Kendaraan {
public:
    std::string bunyi() const override { return "vrum"; }
};

int main() {
    Motor m;
    Mobil c;
    Kendaraan* k = &m;
    std::cout << k->bunyi() << ' ' << c.bunyi() << '\n';
}
```
```out
brum vrum
```
: pewarisan publik :: public Kendaraan mewariskan antarmuka dan anggota publiknya.
: override :: Menandai timpaan dari base; salah tanda tangan langsung ketahuan kompiler.
: pure virtual = 0 :: Membuat kelas abstract; objeknya tidak bisa dibuat langsung, hanya turunannya.
: virtual destructor :: Wajib bila objek bisa dimusnahkan lewat pointer base, agar destruktor turunan ikut jalan.
: slicing :: Menyalin turunan menjadi objek base memotong bagian turunannya.

! Method turunan tidak terpanggil lewat pointer base | Fungsinya tidak virtual di kelas base | Dispatch statis memilih versi base | Tandai virtual di base dan override di turunan

?? cp-waris-override | isi | Tandai override | 20
Lengkapi supaya bunyi() ditandai sebagai override dari base-nya.
```start
std::string bunyi() const ___ { return "brum"; }
```
```solve
std::string bunyi() const override { return "brum"; }
```
~ const override { :: Penanda override-nya ada
* Kata kuncinya override setelah parameter const.

?? cp-waris-abstract | perbaiki | Jadikan kelas abstract | 20
Di kelas Kendaraan, bunyi() dimaksudkan murni virtual agar Kendaraan tidak bisa dibuat langsung. Betulkan deklarasinya menjadi pure virtual.
```start
virtual std::string bunyi() const;
```
```solve
virtual std::string bunyi() const = 0;
```
~ const = 0; :: Pure virtual-nya ditandai
!~ bunyi() const; :: Deklarasi polosnya dibuang
* Tambahkan = 0 di ujung deklarasinya.

## cp-salinan | Aturan 0/3/5 dan RAII | Special member yang digenerate compiler dan kelas penjamin bebas. | 20 | cpref-move,cp-pedoman

Kompiler diam-diam membuat lima fungsi khusus untuk kelasmu: destruktor, konstruktor salin, assignment salin, konstruktor move, dan assignment move. **Rule of 0** berkata: bila kelasmu hanya berisi pemilik modern seperti string dan unique_ptr, tulis tidak satu pun. Kelas yang memegang sumber daya manual seperti Penyangga di bawah wajib menulisnya sendiri.
```cpp
#include <iostream>

class Penyangga {
public:
    Penyangga() : data_(new int[3]{1, 2, 3}) {}
    ~Penyangga() { delete[] data_; }
    Penyangga(const Penyangga&) = delete;
    Penyangga& operator=(const Penyangga&) = delete;
    int jumlah() const { return data_[0] + data_[1] + data_[2]; }
private:
    int* data_;
};

int main() {
    Penyangga p;
    std::cout << p.jumlah() << '\n';
}
```
```out
6
```
: rule of 0 :: Jangan tulis kelima fungsi itu bila semua field sudah RAII sendiri.
: rule of 3 :: Versi klasik: destruktor, copy constructor, dan copy assignment ditulis bersama; menghilangkan satu mengundang double-free.
: rule of 5 :: Tambahan era move: move constructor dan move assignment.
: = delete :: Melarang operasi itu secara eksplisit, seperti salinan Penyangga di atas.
: RAII :: Resource Acquisition Is Initialization: sumber daya dipegang objek, dilepas destruktornya.

! Crash double-free saat objek disalin | Copy assignment mengasumsikan salinan dangkal | Rule of 3 dilanggar: sebagian ditulis manual, sebagian bawaan | Tulis ketiganya bersama, atau pindah ke rule of 0 dengan smart pointer

?? cp-salinan-hapus | isi | Larang salin | 20
Lengkapi supaya Penyangga tidak bisa disalin sama sekali dengan = delete pada copy constructor-nya.
```start
Penyangga(const Penyangga&) = ___;
```
```solve
Penyangga(const Penyangga&) = delete;
```
~ = delete; :: Salinannya dilarang
* Kata larangnya delete di belakang tanda sama dengan.

?? cp-salinan-raii | tulis | Destruktor RAII | 25
Kelas Penyangga punya field int* data_ yang diisi new int[3] di konstruktor. Tulis destruktornya yang membebaskan data_ dengan delete[].
```start
// Tulis kodemu di bawah ini
```
```solve
~Penyangga() {
    delete[] data_;
}
```
~ ~Penyangga() :: Destruktornya ada
~ delete[] data_; :: Buffernya dibebaskan sebagai array
* Destruktor bernama ~Penyangga dan membebaskan array-nya.
