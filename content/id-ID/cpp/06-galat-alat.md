# Galat, berkas, dan alat

## cp-exception | Exceptions | throw/catch, hierarki exception, dan noexcept. | 18 | cpref-exception

Exception adalah galat yang naik sendiri: throw melempar objek exception, dan tumpukan panggilan mundur mencari catch yang mau menerimanya. Selama mundur (unwinding), destruktor semua objek lokal tetap jalan — RAII membuat pola ini aman.
```cpp
#include <iostream>
#include <stdexcept>

int bagi(int a, int b) {
    if (b == 0) throw std::domain_error("pembagi nol");
    return a / b;
}

int main() {
    try {
        std::cout << bagi(10, 2) << '\n';
        std::cout << bagi(10, 0) << '\n';
    } catch (const std::domain_error& e) {
        std::cout << "galat: " << e.what() << '\n';
    }
}
```
```out
5
galat: pembagi nol
```
: throw :: Melempar objek; eksekusi fungsi saat itu berhenti dan mundur mencari penangkap.
: catch const& :: Menangkap tanpa menyalin; const std::exception& menangkap semua turunannya sekaligus.
: unwinding :: Objek lokal yang dilewati tetap dimusnahkan dengan benar di jalan pulang.
: noexcept :: Janji bahwa fungsi tidak melempar; melanggarnya memanggil std::terminate.

! Pesan exception berubah atau hilang sebagian | catch by salinan memotong objek exception | Menangkap by value menyalin dan memotong hierarkinya | Tangkap dengan const referensi, misalnya const std::exception& e

?? cp-exception-tangkap | isi | Tangkap domain_error | 20
Lengkapi jenis yang ditangkap supaya domain_error dari bagi() tertangkap di sini sebagai const referensi bernama e.
```start
catch (const std::___& e) {
    std::cout << "galat: " << e.what() << '\n';
}
```
```solve
catch (const std::domain_error& e) {
    std::cout << "galat: " << e.what() << '\n';
}
```
~ std::domain_error& e :: domain_error ditangkap sebagai referensi
* Jenis exception-nya std::domain_error dari <stdexcept>.

?? cp-exception-lempar | tulis | Lempar bila nol | 25
Tulis fungsi bagi(int a, int b) yang melempar std::domain_error dengan pesan "pembagi nol" bila b == 0, selainnya mengembalikan a / b.
```start
// Tulis kodemu di bawah ini
```
```solve
int bagi(int a, int b) {
    if (b == 0) throw std::domain_error("pembagi nol");
    return a / b;
}
```
~ throw std::domain_error("pembagi nol") :: Exception-nya dilempar dengan pesan
~ if (b == 0) :: Pembagi nol diperiksa dulu

## cp-optional | optional dan variant | Nilai mungkin-absen dan tipe gabungan. | 18 | cpref-optional,cpref-variant

Tidak semua hasil selalu ada, dan tidak semua nilai bertipe tunggal. `std::optional<T>` menandai mungkin-kosong secara eksplisit dalam tipe, sementara `std::variant` menyimpan satu dari beberapa tipe bergantian.
```cpp
#include <iostream>
#include <optional>
#include <string>
#include <variant>

std::optional<int> cari_stok(const std::string& nama) {
    if (nama == "kopi") return 3;
    return std::nullopt;
}

int main() {
    if (auto stok = cari_stok("kopi")) {
        std::cout << *stok << '\n';
    }
    std::cout << cari_stok("susu").value_or(-1) << '\n';
    std::variant<int, std::string> harga = "promo";
    std::cout << std::get<std::string>(harga) << '\n';
}
```
```out
3
-1
promo
```
: optional :: Memuat nilai atau kosong (std::nullopt); diperiksa dengan if (opt) sebelum di-*.
: value_or :: Mengambil isinya atau cadangan yang kamu beri, tanpa branching manual.
: variant :: Satu tempat untuk beberapa tipe; std::get<T> membaca isi yang sedang aktif.
: visit :: std::visit memanggil lambda yang cocok untuk tipe aktif saat itu.

! Program crash membaca *optional kosong | std::nullopt di-dereferensi | Isi optional diperiksa tanpa memastikan ada | Periksa if (opt) lebih dulu, atau pakai value_or dengan cadangan

?? cp-optional-nullopt | isi | Kembalikan kosong | 20
Lengkapi supaya cari_stok mengembalikan kosong bila nama bukan kopi.
```start
if (nama == "kopi") return 3;
return std::___;
```
```solve
if (nama == "kopi") return 3;
return std::nullopt;
```
~ return std::nullopt; :: Kosongnya std::nullopt
* Nilai kosongnya bernama nullopt di std.

?? cp-optional-cadang | tulis | Cadangan dengan value_or | 25
Fungsi cari_stok sudah ada di konteks. Tulis satu baris yang mencetak stok kopi, atau -1 bila tidak ditemukan, memakai value_or.
```start
// Tulis kodemu di bawah ini
```
```solve
std::cout << cari_stok("kopi").value_or(-1) << '\n';
```
~ .value_or(-1) :: Cadangannya -1 bila kosong
* value_or mengambil isinya atau cadangan.

## cp-berkas-io | Stream, berkas, dan manipulasi | fstream, manipulator iomanip, dan stringstream. | 18 | cpref-fstream,cpref-manip,cpref-filesystem

Berkas dibaca dan ditulis lewat stream RAII: std::ifstream dan std::ofstream menutup berkasnya sendiri saat mati. Manipulator dari <iomanip> mengatur lebar dan format yang sebagian besar menempel sampai diubah lagi.
```cpp
#include <fstream>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::ofstream tulis{"menu.txt"};
    tulis << "kopi 18000\nteh 12000\n";
    tulis.close();

    std::ifstream baca{"menu.txt"};
    std::string nama;
    int harga;
    while (baca >> nama >> harga) {
        std::cout << std::setw(6) << nama << " Rp" << std::setw(6) << harga << '\n';
    }

    std::stringstream ss;
    ss << std::fixed << std::setprecision(2) << 3.14159;
    std::cout << ss.str() << '\n';
}
```
```out
  kopi Rp 18000
   teh Rp 12000
3.14
```
: ifstream dan ofstream :: Stream berkas RAII; cukup periksa if (!stream) setelah membuka.
: operator>> dan getline :: >> membaca token terpisah spasi; getline membaca sebaris penuh termasuk spasi.
: setw :: Lebar minimum untuk item berikutnya saja; ia reset tiap item.
: fixed dan setprecision :: Format pecahan menempel sampai diubah; stringstream memformat ke string.
: filesystem :: Untuk menjelajah direktori dan path secara lintas platform dari <filesystem>.

! Loop baca berkas tidak menghasilkan apa pun | ifstream gagal membuka berkas | >> langsung bernilai false sehingga loop tidak pernah jalan | Periksa if (!baca) sebelum membaca dan laporkan bila gagal

?? cp-berkas-buka | isi | Buka berkas tulis | 20
Lengkapi supaya ofstream membuka berkas menu.txt untuk ditulis.
```start
std::ofstream tulis{"___"};
```
```solve
std::ofstream tulis{"menu.txt"};
```
~ {"menu.txt"} :: Berkas menu.txt dibuka
* Nama berkasnya menu.txt di dalam kurung kurawal.

?? cp-berkas-format | perbaiki | Format dua desimal | 20
Baris ini menulis 3.14159 apa adanya. Ubah menjadi dua angka di belakang koma memakai fixed dan setprecision(2) pada stringstream ss.
```start
ss << 3.14159;
```
```solve
ss << std::fixed << std::setprecision(2) << 3.14159;
```
~ std::fixed :: Format fixed-nya dinyalakan
~ std::setprecision(2) :: Presisinya dua desimal
* fixed dan setprecision dari <iomanip> dipasang di stream-nya.

## cp-build | Build multi-file dan CMake | Header, namespace, dan CMakeLists untuk proyek nyata. | 18 | cp-cmake,cp-gcc

Program nyata tidak muat satu berkas. Header `.hpp` menyimpan deklarasi, berkas `.cpp` menyimpan definisi, dan tiap .cpp dikompilasi sebagai **compilation unit** sendiri lalu di-link. CMake membungkus semua itu menjadi build yang bisa diulang di mesin mana pun.
```cpp
#pragma once

int total_harga(int a, int b);
```
```bash
g++ -std=c++20 -Wall -Wextra main.cpp hitung.cpp -o kedai
```
```bash
cmake_minimum_required(VERSION 3.20)
project(kedai)

add_executable(kedai main.cpp hitung.cpp)
target_compile_features(kedai PRIVATE cxx_std_20)
```
```bash
cmake -S . -B build
cmake --build build
```
: compilation unit :: Satu berkas .cpp plus semua header yang ia include, dikompilasi sendiri-sendiri.
: #pragma once :: Pelindung header modern; definisi ganda dicegah walau di-include berkali-kali.
: namespace :: Mengelompokkan nama agar tidak bentrok dengan pustaka lain, misalnya namespace kedai { ... }.
: target-based CMake :: add_executable dan target_compile_features menyatakan kebutuhan per target, bukan flag global.

! Error redefinition saat header di-include dua kali | Header tidak punya pelindung | Isi header terbaca dua kali dalam satu unit | Taruh #pragma once di baris pertama header

?? cp-build-pragma | isi | Pelindung header | 20
Lengkapi baris pertama header ini dengan pelindung #pragma once.
```start
___
int total_harga(int a, int b);
```
```solve
#pragma once
int total_harga(int a, int b);
```
~ #pragma once :: Pelindung headernya ada
* Baris pelindungnya #pragma once persis.

?? cp-build-cmake | tulis | CMakeLists minimal | 25
Tulis tiga baris CMakeLists.txt: cmake_minimum_required versi 3.20, project(kedai), dan add_executable(kedai main.cpp).
```start
// Tulis kodemu di bawah ini
```
```solve
cmake_minimum_required(VERSION 3.20)
project(kedai)
add_executable(kedai main.cpp)
```
~ project(kedai) :: Proyeknya bernama kedai
~ add_executable(kedai main.cpp) :: Target eksekutabnya dibuat

## cp-debug | Debugging dan sanitizer | -Wall, AddressSanitizer, UBSan, dan gdb seperlunya. | 18 | cp-gdb,cp-asan,cp-ubsan,cp-gcc

cp-dasar menyinggung kesalahan memori. Alatnya di baris perintah: warning diperkeras sampai error, sanitizer menangkap undefined behavior saat jalan, dan gdb melangkahi program baris demi baris.
```bash
g++ -std=c++20 -Wall -Wextra -Werror -fsanitize=address,undefined -g main.cpp -o kedai
./kedai
```
```bash
gdb ./kedai
break main
run
print harga
next
backtrace
```
: -Wall -Wextra -Werror :: Peringatan umum dan ekstra, diperlakukan sebagai error; banyak bug mati di sini.
: AddressSanitizer :: Menangkap use-after-free, buffer overflow, dan kebocoran saat program jalan.
: UBSan :: Menangkap undefined behavior seperti signed overflow dan dibagi nol.
: gdb :: break memasang breakpoint, run menjalankan, print membaca variabel, backtrace melihat tumpukan panggilan.

! Bug hilang di debug tetapi muncul di release | Undefined behavior berperilaku beda tiap optimasi | Kode bergantung pada perilaku yang tidak dijamin bahasa | Kompilasi dengan sanitizer dan perbaiki akar UB-nya, jangan andalkan satu build

?? cp-debug-sanitizer | isi | Nyalakan UBSan | 20
Lengkapi flag sanitizer-nya supaya UBSan ikut menyala di samping AddressSanitizer.
```start
g++ -std=c++20 -fsanitize=address,___ -g main.cpp -o kedai
```
```solve
g++ -std=c++20 -fsanitize=address,undefined -g main.cpp -o kedai
```
~ -fsanitize=address,undefined :: Kedua sanitizer menyala
* UBSan ditulis undefined setelah koma.

?? cp-debug-gdb | tulis | Sesi gdb singkat | 25
Tulis tiga perintah gdb ini: pasang breakpoint di main, jalankan programnya, lalu print variabel harga.
```start
// Tulis kodemu di bawah ini
```
```solve
break main
run
print harga
```
~ break main :: Breakpoint di main dipasang
~ print harga :: Variabel harga diperiksa

## cp-format | std::format dan chrono | Format string modern dan waktu yang terukur. | 15 | cpref-format,cpref-chrono

Manipulator stream menempel dan mudah lupa. `std::format` (C++20) memformat dalam satu panggilan yang tipenya diperiksa kompiler, mirip Python f-string tetapi tetap C++.
```cpp
#include <format>
#include <iostream>
#include <string>

int main() {
    std::string nama = "Kopi";
    int harga = 18000;
    std::cout << std::format("{} berharga Rp{} ({:.1f} ribu)\n", nama, harga, harga / 1000.0);
}
```
```out
Kopi berharga Rp18000 (18.0 ribu)
```
Untuk mengukur waktu, chrono membedakan jam dinding dan jam monoton:
```cpp
auto mulai = std::chrono::steady_clock::now();
// ... pekerjaan yang diukur ...
auto lama = std::chrono::duration_cast<std::chrono::microseconds>(
    std::chrono::steady_clock::now() - mulai);
std::cout << lama.count() << " mikrodetik\n";
```
: placeholder {} :: Argumen diisi berurutan; {0} dan {1} memilih indeks secara eksplisit.
: {:.1f} :: Satu angka di belakang koma dalam notasi fixed; tanpa f, presisi berarti digit penting.
: std::format vs stream :: Format bersifat sekali pakai dan diperiksa tipe saat compile; manipulator menempel pada stream.
: steady_clock :: Jam monoton untuk durasi; jangan pakai jam dinding untuk mengukur selang waktu.

! Error format saat compile | Jumlah atau tipe argumen tak cocok dengan kurung {} | Placeholder diberi tipe yang salah sejak awal | Samakan placeholder dan argumennya; error compile di sini adalah fitur, bukan gangguan

?? cp-format-placeholder | isi | Placeholder kedua | 20
Lengkapi supaya harga ikut terformat pada placeholder kedua.
```start
std::cout << std::format("{} berharga Rp___", nama, harga) << '\n';
```
```solve
std::cout << std::format("{} berharga Rp{}", nama, harga) << '\n';
```
~ Rp{}", nama, harga :: Placeholder keduanya ada dan argumennya menyusul
* Tambahkan {} sesudah Rp.

?? cp-format-chrono | tulis | Ukur dengan chrono | 25
Tulis dua baris: ambil titik mulai dari std::chrono::steady_clock::now() ke variabel mulai, lalu (setelah baris komentar pekerjaan) hitung lama dalam microseconds dengan duration_cast.
```start
// Tulis kodemu di bawah ini
// pekerjaan terjadi di antara dua baris ini
```
```solve
auto mulai = std::chrono::steady_clock::now();
// pekerjaan terjadi di antara dua baris ini
auto lama = std::chrono::duration_cast<std::chrono::microseconds>(
    std::chrono::steady_clock::now() - mulai);
```
~ std::chrono::steady_clock::now() :: Titik mulai diambil dari steady_clock
~ duration_cast<std::chrono::microseconds> :: Selangnya di-cast ke microseconds

## cp-thread | Thread dan sinkronisasi | std::thread, mutex, async, dan future. | 20 | cpref-thread,cpref-mutex,cpref-async

Thread std::thread menjalankan kode di jalur sendiri. Hasil dan keselamatan adalah tanggung jawabmu: join untuk menunggu, mutex untuk data bersama, dan std::async plus future untuk nilai yang datang belakangan.
```cpp
#include <future>
#include <iostream>
#include <vector>

int main() {
    std::vector<std::future<int>> hasil;
    for (int b = 0; b < 3; ++b) {
        hasil.push_back(std::async(std::launch::async, [b] {
            int total = 0;
            for (int n = b * 10 + 1; n <= b * 10 + 10; ++n) total += n;
            return total;
        }));
    }
    int grand = 0;
    for (auto& f : hasil) grand += f.get();
    std::cout << grand << '\n';
}
```
```out
465
```
: std::thread :: Menjalankan fungsi di thread baru; objeknya wajib di-join atau di-detach sebelum mati.
: join :: Menunggu thread selesai; tanpanya std::terminate menunggu di destruktor.
: mutex dan lock_guard :: Satu pemegang kunci pada satu waktu; lock_guard RAII melepaskannya di akhir scope.
: async dan future :: std::async menjalankan tugas dan mengembalikan future; get() menunggu dan mengambil hasilnya.

! Program abort saat thread keluar scope | std::thread yang belum di-join dimusnahkan | Destruktor thread yang masih jalan memanggil terminate | Panggil join() pada tiap thread, atau detach bila memang sengaja ditinggalkan

?? cp-thread-join | isi | Tunggu semua thread | 20
Lengkapi supaya tiap thread di vector pekerja ditunggu selesai dengan join.
```start
for (auto& t : pekerja) {
    t.___();
}
```
```solve
for (auto& t : pekerja) {
    t.join();
}
```
~ t.join(); :: Tiap thread di-join
* Method penunggunya bernama join.

?? cp-thread-lock | tulis | Kunci mutex RAII | 25
Variabel kunci adalah std::mutex di konteks. Tulis baris yang mengunci kunci secara RAII ke lock_guard bernama g, lalu baris yang mencetak "aman" di dalam perlindungan itu.
```start
std::mutex kunci;
// Tulis kodemu di bawah ini
```
```solve
std::mutex kunci;
std::lock_guard<std::mutex> g{kunci};
std::cout << "aman\n";
```
~ std::lock_guard<std::mutex> g{kunci}; :: Kuncinya dipegang RAII
* lock_guard-nya mengunci kunci selama scope-nya hidup.

## cp-ranges | Ranges C++20 | Pipeline filter dan transform dengan operator |. | 18 | cpref-ranges

Ranges adalah iterator dan algoritma yang dirangkai sebagai pipeline: view filter dan transform malas seperti adaptor iterator, tetapi dibaca kiri ke kanan dengan operator |.
```cpp
#include <iostream>
#include <ranges>
#include <vector>

int main() {
    std::vector<int> harga{10000, 5000, 4000, 12000};
    auto mahal = harga | std::views::filter([](int n) { return n >= 10000; })
                       | std::views::transform([](int n) { return n / 1000; });
    for (int ribu : mahal) std::cout << ribu << ' ';
    std::cout << '\n';
    int total = 0;
    for (int n : harga | std::views::filter([](int n) { return n >= 10000; })) {
        total += n;
    }
    std::cout << total << '\n';
}
```
```out
10 12 
22000
```
: views::filter :: Menyaring unsur yang predikatnya true; malas, belum jalan sebelum dikonsumsi.
: views::transform :: Memetakan tiap unsur menjadi nilai baru.
: operator | :: Merangkai view dari kiri ke kanan seolah membaca kalimat.
: materialisasi :: View yang mau disimpan lama diubah menjadi wadah baru, misalnya lewat std::ranges::to atau copy.

! Hasil ranges kosong atau nilai berubah sendiri | View membaca wadah yang sudah berubah | Iterator di balik view terinvalidasi | Materialisasi view ke wadah baru sebelum wadah asalnya berubah

?? cp-ranges-filter | isi | Saring harga mahal | 20
Lengkapi supaya pipeline menyaring harga yang sekurang-kurangnya 10000 dengan views::filter.
```start
auto mahal = harga | std::views::___([](int n) { return n >= 10000; });
```
```solve
auto mahal = harga | std::views::filter([](int n) { return n >= 10000; });
```
~ std::views::filter( :: Saringannya views::filter
* Nama view penyaringnya filter.

?? cp-ranges-transform | tulis | Pipeline ke ribuan | 25
Variabel harga berisi vector<int>. Tulis loop for di atas pipeline: saring yang >= 10000 dengan views::filter, petakan menjadi ribuan dengan views::transform (n / 1000), dan cetak tiap nilai.
```start
std::vector<int> harga{10000, 5000, 12000};
// Tulis kodemu di bawah ini
```
```solve
std::vector<int> harga{10000, 5000, 12000};
for (int ribu : harga | std::views::filter([](int n) { return n >= 10000; })
                      | std::views::transform([](int n) { return n / 1000; })) {
    std::cout << ribu << ' ';
}
```
~ std::views::filter( :: Pertama saring yang mahal
~ std::views::transform( :: Lalu petakan ke ribuan

## cp-konsep | Concepts C++20 | Batasan template yang terbaca dan konsep buatan sendiri. | 18 | cpref-konsep

cp-template menaruh std::integral di tanda tangan. Concepts melangkah lebih jauh: kamu mendefinisikan batasanmu sendiri sebagai predikat bernama, dan error untuk tipe yang tak cocok berhenti di batas itu dengan pesan yang manusiawi.
```cpp
#include <concepts>
#include <iostream>
#include <string>

template <typename T>
concept PunyaNama = requires(T t) { t.nama(); };

struct Produk {
    std::string nama() const { return "Kopi"; }
};

template <PunyaNama T>
void sapa(T t) {
    std::cout << "Halo, " << t.nama() << '\n';
}

int main() {
    sapa(Produk{});
}
```
```out
Halo, Kopi
```
: concept :: Predikat compile-time bernama; PunyaNama di atas adalah contohnya.
: requires :: Mendefinisikan syarat ekspresi yang harus bisa ditulis dengan T.
: constrained parameter :: template <PunyaNama T> menolak tipe yang tak memenuhi konsep langsung di pemanggilannya.
: konsep bawaan :: std::integral, std::floating_point, dan std::copyable dari <concepts> untuk hal umum.

! Error konsep tidak terpenuhi padahal tipenya punya nama() | Syarat requires-nya lebih ketat dari maksudmu | Ekspresi syarat menuntut lebih dari yang dibutuhkan | Longgarkan requires sampai hanya berisi yang benar-benar diperlukan

?? cp-konsep-integral | isi | Pakai konsep integral | 20
Fungsi jumlah dari materi template dimaksudkan hanya untuk bilangan bulat. Lengkapi konsepnya supaya T dibatasi std::integral.
```start
template <std::___ T>
T jumlah(T a, T b) { return a + b; }
```
```solve
template <std::integral T>
T jumlah(T a, T b) { return a + b; }
```
~ <std::integral T> :: T dibatasi konsep integral
* Konsep bilangan bulatnya std::integral.

?? cp-konsep-buat | tulis | Konsep PunyaNama | 30
Tulis definisi konsep PunyaNama: konsep atas T dengan syarat requires(T t) { t.nama(); }.
```start
// Tulis kodemu di bawah ini
```
```solve
template <typename T>
concept PunyaNama = requires(T t) { t.nama(); };
```
~ concept PunyaNama = requires(T t) :: Konsepnya didefinisikan dengan requires
~ t.nama(); :: Syarat ekspresinya memanggil nama()
