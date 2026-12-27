# Referensi, pointer, dan memori

## cp-referensi | Referensi lvalue dan rvalue | Referensi sebagai alias dan referensi rvalue untuk move. | 18 | cpref-ref,cp-ref

Referensi adalah alias: nama lain untuk objek yang sudah ada, tidak pernah null dan tidak perlu di-dereferensi. C++ punya dua rasanya — referensi lvalue untuk objek benaran, dan referensi rvalue && yang hanya mau mengikat nilai sementara.
```cpp
#include <iostream>
#include <string>

void beri_diskon(std::string& barang) {
    barang += " (promo)";
}

int main() {
    std::string kopi = "Kopi";
    beri_diskon(kopi);
    std::cout << kopi << '\n';
    const std::string& teh = "Teh";
    std::cout << teh << '\n';
    std::string&& roti = "Roti";
    roti += " bakar";
    std::cout << roti << '\n';
}
```
```out
Kopi (promo)
Teh
Roti bakar
```
: string& :: Alias yang bisa diubah untuk objek bernama; wajib langsung diinisialisasi.
: const T& :: Bisa mengikat sementara (rvalue) seperti literal, dan temporernya hidup selama referensinya.
: T&& :: Hanya mengikat nilai sementara atau hasil fungsi; inilah pintu masuk move semantics.
: dangling :: Mengembalikan referensi ke lokal membuat pemanggil membaca objek yang sudah dimusnahkan.

! Error binding non-const lvalue reference to rvalue | string& biasa tidak mau mengikat literal | Referensi ubah wajib menunjuk objek yang bisa diubah | Pakai const T& untuk bacaan, atau T&& bila ingin memindahkan

?? cp-ref-rvalue | perbaiki | Referensi rvalue yang sah | 20
Deklarasi ini ditolak kompiler karena roti adalah nilai sementara. Betulkan menjadi referensi rvalue.
```start
std::string& roti = "Roti";
```
```solve
std::string&& roti = "Roti";
```
~ std::string&& roti :: Referensi rvaluenya dua ampersand
* Tambahkan satu & lagi agar menjadi &&.

?? cp-ref-alias | tulis | Ubah lewat alias | 25
Tulis kode ini: variabel harga berisi 18000, buat referensi bernama ubah yang mengikat harga, kurangi ubah sebesar 5000, lalu cetak harga.
```start
// Tulis kodemu di bawah ini
```
```solve
int harga = 18000;
int& ubah = harga;
ubah -= 5000;
std::cout << harga << '\n';
```
~ int& ubah = harga; :: ubah adalah alias harga
~ ubah -= 5000; :: Pengurangan lewat alias
* Referensi tidak menyalin; ia nama kedua untuk objek yang sama.

## cp-pointer | Pointer dan new/delete | Alamat, nullptr, dan kapan new/delete manual masih diperlukan. | 20 | cpref-ptr

Pointer menyimpan alamat, bukan nilainya. Bedanya dengan referensi: pointer bisa kosong (nullptr), bisa diarahkan ulang, dan harus di-dereferensi dengan * — sumber fleksibilitas sekaligus sumber bug klasik C++.
```cpp
#include <iostream>
#include <string>

struct Meja { std::string nama; };

int main() {
    Meja meja{"Meja 1"};
    Meja* p = &meja;
    std::cout << p->nama << '\n';
    p->nama = "Meja 2";
    std::cout << meja.nama << '\n';
    Meja* kosong = nullptr;
    std::cout << (kosong == nullptr) << '\n';
    int* angka = new int{42};
    std::cout << *angka << '\n';
    delete angka;
}
```
```out
Meja 1
Meja 2
1
42
```
: & alamat :: Mengambil alamat objek; * di depan pointer membaca isinya.
: p->anggota :: Akses anggota lewat pointer memakai panah, bukan titik.
: nullptr :: Nilai kosong modern; jangan pakai 0 atau NULL ala C lama.
: new dan delete :: Mengambil dan membebaskan memori heap manual; pasangan wajib, sumber kebocoran bila lupa.
: aritmetika pointer :: p + 1 melangkah sebesar ukuran unsurnya, dasar array dan iterator.

! Segfault saat membaca pointer | Pointer-nya nullptr atau sudah di-delete | Dereferensi tanpa memeriksa keadaan pointer | Periksa nullptr sebelum dereferensi, dan setelah delete arahkan kembali ke nullptr

?? cp-ptr-null | isi | Isi pointer kosong | 20
Lengkapi supaya kosong benar-benar tidak menunjuk ke mana pun dengan nullptr.
```start
Meja* kosong = ___;
```
```solve
Meja* kosong = nullptr;
```
~ = nullptr; :: Kosongnya nullptr
* Pointer kosong modern ditulis nullptr.

?? cp-ptr-panah | perbaiki | Akses anggota lewat pointer | 20
Variabel p adalah Meja* yang menunjuk sebuah meja. Baris ini memakai titik seperti objek biasa sehingga gagal compile. Betulkan menjadi akses panah.
```start
std::cout << p.nama << '\n';
```
```solve
std::cout << p->nama << '\n';
```
~ p->nama :: Akses lewat panah untuk pointer
!~ p.nama :: Titik biasa dibuang
* Anggota lewat pointer diakses dengan -> bukan .

## cp-move | Move semantics | std::move, konstruktor move, dan elisi. | 20 | cpref-move,cpref-moveutil

Menyalin string besar atau vector berarti menyalin seluruh isinya. **Move semantics** menawarkan jalan lain: alih-alih menyalin isi, pindahkan kepemilikannya — sumber ditinggalkan dalam keadaan valid tetapi tak tentu isinya, dan pekerjaan beratnya hanya mengganti penunjuk.
```cpp
#include <iostream>
#include <string>
#include <utility>
#include <vector>

struct Pesanan {
    std::string nama;
    Pesanan(const std::string& n) : nama(n) { std::cout << "buat " << nama << '\n'; }
    Pesanan(const Pesanan&) = default;
    Pesanan(Pesanan&& lain) noexcept : nama(std::move(lain.nama)) { std::cout << "pindah\n"; }
};

int main() {
    Pesanan a{"Kopi"};
    Pesanan b = std::move(a);
    std::cout << "b: " << b.nama << '\n';
    std::vector<int> v{1, 2, 3};
    std::vector<int> w = std::move(v);
    std::cout << w.size() << '\n';
}
```
```out
buat Kopi
pindah
b: Kopi
3
```
: salin dalam :: Copy constructor menyalin seluruh isi; aman tetapi mahal untuk pemilik buffer besar.
: konstruktor move :: Mengambil isi dari && lain dengan std::move, meninggalkan sumber dalam keadaan valid-tak-tentu.
: std::move :: Hanya cast menjadi rvalue; ia sendiri tidak memindahkan data apa pun.
: elisi :: Mengembalikan objek by value sering bebas salinan sama sekali berkat copy elision (NRVO).

! Isi variabel kosong setelah std::move | Kepemilikannya sudah pindah ke objek baru | Sumber move hanya boleh dimusnahkan atau diisi nilai baru | Jangan membaca sumbernya lagi kecuali untuk menugaskannya nilai baru

?? cp-move-cast | isi | Pindahkan kepemilikan | 20
Lengkapi supaya b menerima kepemilikan a lewat move, bukan salinan.
```start
Pesanan b = ___(a);
```
```solve
Pesanan b = std::move(a);
```
~ = std::move(a); :: a di-cast menjadi rvalue untuk dipindah
* Fungsi cast-nya std::move.

?? cp-move-ctor | tulis | Konstruktor move | 30
Tulis konstruktor move untuk struct Pesanan yang sudah punya field std::string nama: terima Pesanan&& lain, pindahkan namanya dengan std::move, dan tandai noexcept.
```start
// Tulis kodemu di bawah ini
```
```solve
Pesanan(Pesanan&& lain) noexcept
    : nama(std::move(lain.nama)) {}
```
~ Pesanan(Pesanan&& lain) :: Menerima referensi rvalue
~ noexcept :: Tidak melempar exception
~ std::move(lain.nama) :: Nama sumber dipindah

## cp-smart | Smart pointer lengkap | unique_ptr, shared_ptr, weak_ptr, dan siklus referensi. | 20 | cpref-shared,cpref-weak,cp-unik

new/delete manual dari materi pointer adalah sumber kebocoran klasik. Smart pointer membungkusnya dengan RAII: pemilik tunggal memakai `std::unique_ptr` (sudah kamu pakai lewat make_unique di cp-dasar), pemilik bersama memakai `std::shared_ptr`, dan `std::weak_ptr` dibuat untuk memutus siklus.
```cpp
#include <iostream>
#include <memory>
#include <string>

struct Pelanggan {
    std::string nama;
    std::shared_ptr<Pelanggan> teman;
    std::weak_ptr<Pelanggan> kenalan;
};

int main() {
    auto a = std::make_shared<Pelanggan>(Pelanggan{"Budi"});
    auto b = std::make_shared<Pelanggan>(Pelanggan{"Sari"});
    a->teman = b;
    b->kenalan = a;
    std::cout << a->teman->nama << '\n';
    std::cout << a.use_count() << ' ' << b.use_count() << '\n';
}
```
```out
Sari
1 2
```
: unique_ptr :: Pemilik tunggal, nol ongkos atomik; pilihan baku (baku lebih baik daripada berbagi).
: shared_ptr :: Pemilik bersama dengan hitungan atomik; clone-nya menaikkan hitungan, bukan menyalin objek.
: weak_ptr :: Pandangan tak memiliki; tidak menaikkan hitungan, dipakai dengan lock() untuk mengecek hidup.
: siklus :: Dua shared_ptr yang saling menunjuk tidak pernah bebas; putus satu arahnya dengan weak_ptr.

! Memori tidak pernah bebas walau keluar scope | Siklus shared_ptr saling menahan satu sama lain | Hitungan referensi tak pernah mencapai nol | Ubah salah satu arahnya menjadi weak_ptr

?? cp-smart-shared | isi | Pemilik bersama | 20
Lengkapi tipe b supaya ia menjadi pemilik bersama Pelanggan, dibuat dengan make_shared.
```start
std::___<Pelanggan> b = std::make_shared<Pelanggan>(Pelanggan{"Sari"});
```
```solve
std::shared_ptr<Pelanggan> b = std::make_shared<Pelanggan>(Pelanggan{"Sari"});
```
~ std::shared_ptr<Pelanggan> b :: Pemilik bersamanya shared_ptr
* Pemilik bersama bernama shared_ptr.

?? cp-smart-weak | perbaiki | Putus siklus dengan weak_ptr | 20
Di dalam struct Pelanggan, kenalan dimaksudkan sebagai pandangan lemah agar siklus teman-kenalan tidak menahan memori. Betulkan tipenya dari shared_ptr menjadi weak_ptr.
```start
std::shared_ptr<Pelanggan> kenalan;
```
```solve
std::weak_ptr<Pelanggan> kenalan;
```
~ std::weak_ptr<Pelanggan> kenalan; :: Pandangan lemahnya weak_ptr
!~ std::shared_ptr<Pelanggan> kenalan; :: Kepemilikan kuatnya dibuang
* weak_ptr tidak menaikkan hitungan pemilik.
