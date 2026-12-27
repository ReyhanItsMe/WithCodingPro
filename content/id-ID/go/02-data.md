# Data dan kumpulan

## go-slice | Slice dan array | []T, append, make, len, cap, dan berbagi isi. | 20 | go-tour-moretypes,go-slices,go-effective

**Slice** adalah daftar yang panjangnya bisa berubah: ia menunjuk ke array di belakangnya dan tahu isinya dari elemen ke berapa sampai ke mana. Hampir semua urusan daftar di Go memakai slice, array polos jarang dipakai langsung.
```go
package main

import "fmt"

func main() {
    harga := make([]int, 0, 4)
    harga = append(harga, 10000, 5000, 4000)
    fmt.Println(len(harga), cap(harga))

    sub := harga[1:3]
    fmt.Println(sub)

    sub[0] = 5500
    fmt.Println(harga)
}
```
```out
3 4
[5000 4000]
[10000 5500 4000]
```
: make([]int, 0, 4) :: Slice kosong dengan ruang untuk 4 unsur. Argumennya panjang awal, lalu kapasitas.
: append :: Menambah unsur. Bila ruang habis, slice pindah ke array baru yang lebih besar.
: len dan cap :: len adalah isi sekarang, cap adalah ruang yang disiapkan sebelum harus pindah rumah.
: sub := harga[1:3] :: Potongan berbagi array yang sama, dari indeks 1 sampai sebelum 3. Mengubah sub mengubah harga.
: array :: [3]int{1, 2, 3} punya panjang tetap dalam jenisnya. Slice []int tidak.

! Slice berubah tanpa disentuh | Potongannya berbagi array yang sama | Mengubah sub mengubah induknya karena satu array yang sama | Salin slice bila potongan harus mandiri, misalnya dengan append ke slice kosong

?? go-slice-append | isi | Tambah unsur | 20
Lengkapi supaya 4000 masuk ke slice harga dengan append.
```start
harga = ___(harga, 4000)
```
```solve
harga = append(harga, 4000)
```
~ append( harga, 4000 ) :: 4000 ditambahkan dengan append
* Fungsi penambah unsurnya bernama append.

?? go-slice-make | tulis | Slice dengan kapasitas | 20
Tulis satu baris membuat slice int bernama harga dengan panjang awal 0 dan kapasitas 4 memakai make.
```start
// Tulis kodemu di bawah ini
```
```solve
harga := make([]int, 0, 4)
```
~ make( []int, 0, 4 ) :: Slice kosong berkapsitas 4 dibuat
* make menerima jenis slice, panjang awal, lalu kapasitas.

## go-map | Map | map kunci-nilai, comma ok, delete, dan urutan acak. | 18 | go-tour-moretypes,go-maps

**Map** menghubungkan kunci ke nilai: `map[string]int` artinya kunci teks dengan nilai bilangan. Membaca kunci yang tidak ada memberi nilai nol, jadi Go menyediakan cara kedua untuk tahu bedanya memang ada atau tidak.
```go
package main

import "fmt"

func main() {
    stok := map[string]int{"kopi": 3, "teh": 1}
    stok["kopi"]++
    fmt.Println(stok["kopi"], len(stok))

    _, ada := stok["susu"]
    fmt.Println(ada)

    delete(stok, "teh")
    fmt.Println(len(stok))
}
```
```out
4 2
false
1
```
: literal map :: Kurung kurawal langsung mengisi pasangan kunci dan nilai.
: stok["kopi"]++ :: Membaca lalu menaikkan nilai pada kunci itu dalam satu langkah.
: koma ok :: `nilai, ada := stok[kunci]` melaporkan ada tidaknya kunci, bukan hanya nilainya.
: delete :: Menghapus kunci. Menghapus kunci yang tidak ada tidak panik.
: urutan acak :: Iterasi map urutannya selalu diacak Go. Jangan pernah bergantung pada urutan itu untuk out yang rapi.

! Iterasi map keluar bergantian | Urutan map diacak pada tiap jalan | Go sengaja mengacak rentang map agar kode tidak bergantung padanya | Kumpulkan kunci ke slice lalu urutkan dengan slices.Sort bila urutan penting

?? go-map-ok | perbaiki | Bedakan kosong dan tidak ada | 20
Variabel stok adalah map[string]int di konteks. Baris ini tidak bisa membedakan teh yang stoknya nol dari kunci yang memang tidak ada. Betulkan menjadi pola koma ok dengan nama variabel stokTeh dan ada.
```start
stokTeh := stok["teh"]
```
```solve
stokTeh, ada := stok["teh"]
```
~ stokTeh, ada := stok[ "teh" ] :: Koma ok-nya dipakai
* Tambahkan variabel kedua setelah nilai, dipisah koma.

?? go-map-tulis | tulis | Map stok awal | 20
Tulis dua baris: buat map stok bertipe map[string]int dengan satu pasangan "kopi": 3, lalu naikkan stok["kopi"] sekali.
```start
// Tulis kodemu di bawah ini
```
```solve
stok := map[string]int{"kopi": 3}
stok["kopi"]++
```
~ map[string]int{"kopi": 3} :: Map awalnya dibuat
~ stok["kopi"]++ :: Isi kopinya dinaikkan
* Nilai pada kunci bisa dinaikkan langsung tanpa membaca dulu.

## go-struct | Struct | Field bernama, nilai nol struct, dan embedding. | 20 | go-tour-moretypes,go-effective

**Struct** mengelompokkan nilai bernama menjadi satu data. Ini bentuk data utama Go untuk hal seperti produk, permintaan, dan jawaban server.
```go
package main

import "fmt"

type Produk struct {
    Nama  string
    Harga int
    Stok  int
}

type Promo struct {
    Produk
    Diskon int
}

func main() {
    kopi := Produk{Nama: "Kopi", Harga: 18000}
    fmt.Println(kopi.Nama, kopi.Harga, kopi.Stok)

    var kosong Produk
    fmt.Println(kosong.Nama == "")

    p := Promo{Produk: Produk{Nama: "Kopi", Harga: 18000}, Diskon: 1000}
    fmt.Println(p.Nama, p.Diskon)
}
```
```out
Kopi 18000 0
true
Kopi 1000
```
: Produk{Nama: ..., Harga: ...} :: Literal bernama. Field yang dilewat mendapat nilai nolnya.
: hanya huruf besar yang terekspos :: Field berhuruf kecil tidak ikut encoding dan tidak terlihat paket lain.
: embedding :: Promo menyertakan Produk tanpa nama field. Field Produk naik kelas: p.Nama bekerja seolah milik Promo.
: struct nilai nol :: var kosong Produk langsung bisa dipakai, semua fieldnya nol.
: urutan literal polos :: Produk{"Kopi", 18000, 0} mengikuti urutan deklarasi, tetapi mudah rusak saat field bertambah. Pilih bentuk bernama.

! Kolom JSON selalu kosong | Field struct-nya berhuruf kecil | Hanya field yang diekspor yang ikut ditulis keluar | Awali nama field dengan huruf besar

?? go-struct-field | isi | Field nama | 20
Lengkapi literal Produk-nya dengan field Nama berisi "Kopi".
```start
kopi := Produk{___, Harga: 18000}
```
```solve
kopi := Produk{Nama: "Kopi", Harga: 18000}
```
~ Nama: "Kopi" :: Field Nama diisi di literalnya
* Field pertama yang diisi adalah Nama.

?? go-struct-embed | tulis | Embedding Produk | 20
Tulis definisi struct Promo yang mengembed Produk dan punya field Diskon bertipe int.
```start
// Tulis kodemu di bawah ini
```
```solve
type Promo struct {
    Produk
    Diskon int
}
```
~ type Promo struct { :: Promo adalah struct baru
~ Produk :: Produk diembed tanpa nama field
~ Diskon int :: Field Diskon int ada

## go-pointer | Pointer dan receiver | & dan *, pointer nil, dan method receiver. | 20 | go-tour-moretypes,go-effective,go-spec

Pointer menyimpan alamat nilai, bukan nilainya. Bedanya dengan bahasa lain: mengakses field lewat pointer ditulis biasa dengan titik, tanpa panah khusus.
```go
package main

import "fmt"

type Meja struct {
    Nama string
}

func ganti(m *Meja, nama string) {
    m.Nama = nama
}

func main() {
    meja := Meja{Nama: "Meja 1"}
    p := &meja
    fmt.Println(p.Nama)

    ganti(p, "Meja 2")
    fmt.Println(meja.Nama)

    var kosong *Meja
    fmt.Println(kosong == nil)

    angka := new(int)
    *angka = 42
    fmt.Println(*angka)
}
```
```out
Meja 1
Meja 2
true
42
```
: &meja :: Operator alamat. & di depan nilai memberi pointer-nya.
: *angka :: Operator isi. * di depan pointer membaca nilai yang ditunjuk.
: m.Nama pada pointer :: Go otomatis mengisi dereferensi, jadi p.Nama sama dengan (*p).Nama.
: new(int) :: Membuat pointer ke int nol yang siap dipakai. Berbeda dengan var: new memberi alamatnya.
: nil :: Pointer kosong. Membaca field dari pointer nil membuat program panik.

! Panik: runtime error invalid memory address | Field dibaca dari pointer nil | Pointer-nya belum dibuat atau sudah kosong | Periksa pointer == nil sebelum mengakses isinya

?? go-ptr-nil | isi | Pointer kosong | 20
Lengkapi supaya kosong adalah pointer Meja yang nil.
```start
var kosong *Meja = ___
```
```solve
var kosong *Meja = nil
```
~ = nil :: Pointer kosongnya nil
* Pointer yang belum menunjuk apa pun bernilai nil.

?? go-ptr-tulis | tulis | Ambil alamat meja | 20
Variabel meja bertipe Meja sudah ada di konteks. Tulis dua baris: buat pointer p ke meja, lalu ubah namanya lewat p menjadi "Meja 2".
```start
// Tulis kodemu di bawah ini
```
```solve
p := &meja
p.Nama = "Meja 2"
```
~ p := &meja :: p menunjuk ke meja
~ p.Nama = "Meja 2" :: Nama diubah lewat pointer
* Ambil alamat dengan &, akses field-nya dengan titik biasa.
