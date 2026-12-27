# Objek, galat, dan generik

## go-interface | Interface | Kontrak perilaku, any, dan type assertion. | 20 | go-tour-methods,go-fmt,go-effective

Go tidak punya kata `implements`. Tipe memenuhi **interface** secara diam-diam begitu ia punya semua method interface itu. Inilah cara Go membuat kontrak tanpa hierarki kelas.
```go
package main

import "fmt"

type Pengirim interface {
    Kirim() string
}

type Kurir struct {
    Nama string
}

func (k Kurir) Kirim() string {
    return "diserahkan ke " + k.Nama
}

func main() {
    var p Pengirim = Kurir{Nama: "Kilat"}
    fmt.Println(p.Kirim())

    if k, ok := p.(Kurir); ok {
        fmt.Println(k.Nama)
    }

    var apa any = 42
    fmt.Println(apa)
}
```
```out
diserahkan ke Kilat
Kilat
42
```
: interface Pengirim :: Kontrak berisi satu method Kirim. Tidak ada kata kunci pewarisan di mana pun.
: memenuhi diam-diam :: Kurir cocok dengan Pengirim karena punya Kirim, bukan karena dinyatakan mewarisi.
: p.(Kurir) assertion :: Mengambil nilai asli di balik interface, lengkap dengan ok penanda berhasil atau tidak.
: any :: Alias untuk interface kosong: nilai apa pun bisa masuk, tetapi tidak punya method apa pun yang bisa dipanggil tanpa assertion.
: method set :: Method dengan receiver pointer hanya ada pada *T, bukan pada T. Interface yang menuntutnya hanya dipenuhi pointer.

! Method tidak ditemukan pada interface | Method-nya ada di receiver pointer, padahal nilainya bukan pointer | Himpunan method *T lebih besar dari T | Simpan pointer-nya, atau pindahkan method ke receiver nilai

?? go-intf-isi | isi | Isi interface | 20
Lengkapi jenis variabel p supaya ia menampung Kurir sebagai Pengirim.
```start
var p ___ = Kurir{Nama: "Kilat"}
```
```solve
var p Pengirim = Kurir{Nama: "Kilat"}
```
~ var p Pengirim = :: p berjenis interface Pengirim
* Jenis variabelnya nama interfacenya: Pengirim.

?? go-intf-method | tulis | Method Kirim | 20
Tulis method Kirim untuk Kurir dengan receiver nilai k yang mengembalikan "diserahkan ke " ditambah k.Nama.
```start
// Tulis kodemu di bawah ini
```
```solve
func (k Kurir) Kirim() string {
    return "diserahkan ke " + k.Nama
}
```
~ func ( k Kurir ) Kirim() string { :: Method Kirim-nya ada
~ return "diserahkan ke " + k.Nama :: Isi pesannya benar

## go-error | Menangani error | Error sentinel, errors.Is, dan membungkus %w. | 20 | go-errors,go-effective

Di Go, **error adalah nilai**. Pola profesionalnya: buat error sentinel untuk keadaan penting, bungkus error sambil berjalan agar pesannya jelas, dan periksa dengan errors.Is — bukan dengan membandingkan teks pesan.
```go
package main

import (
    "errors"
    "fmt"
)

var ErrStokHabis = errors.New("stok habis")

func beli(stok int) (int, error) {
    if stok <= 0 {
        return 0, ErrStokHabis
    }
    return stok - 1, nil
}

func checkout() error {
    _, err := beli(0)
    if err != nil {
        return fmt.Errorf("checkout: %w", err)
    }
    return nil
}

func main() {
    _, err := beli(0)
    fmt.Println(errors.Is(err, ErrStokHabis))
    fmt.Println(errors.Is(checkout(), ErrStokHabis))
    fmt.Println(checkout())
}
```
```out
true
true
checkout: stok habis
```
: errors.New :: Membuat error sentinel, satu variabel yang bisa dibandingkan di mana saja.
: %w pada Errorf :: Membungkus error lama di dalam pesan baru, tanpa memutus rantainya.
: errors.Is :: Menjawab apakah rantai error-nya mengandung sentinel yang dicari.
: errors.As :: Pasangan Is untuk mengambil error bertipe khusus dari rantai, misalnya *fs.PathError.
: jangan bandingkan teks :: Pesan error boleh berubah kapan pun. Sentinel dan Is adalah kontraknya.

! Pemanggil tidak mengenali error-nya | Error dibuat baru tiap kali dengan pesan yang sama | errors.Is gagal karena bukan objek yang sama | Simpan satu error sentinel di variabel paket dan kembalikan variabel itu

?? go-error-is | isi | Periksa sentinel | 20
Lengkapi supaya pemeriksaan err terhadap ErrStokHabis memakai errors.Is.
```start
fmt.Println(errors.___(err, ErrStokHabis))
```
```solve
fmt.Println(errors.Is(err, ErrStokHabis))
```
~ errors.Is( err, ErrStokHabis ) :: Pemeriksaannya errors.Is
* Fungsi pemeriksa sentinelnya bernama Is.

?? go-error-wrap | tulis | Bungkus dengan %w | 20
Variabel err sudah berisi error dari beli. Tulis satu baris return yang membungkus err menjadi pesan "checkout: ..." dengan %w.
```start
// Tulis kodemu di bawah ini
```
```solve
return fmt.Errorf("checkout: %w", err)
```
~ fmt.Errorf( "checkout: %w", err ) :: Error dibungkus dengan %w
* Kata kerja pembungkusnya %w di dalam Errorf.

## go-defer | defer, panic, dan recover | Beres-beres di akhir fungsi dan pulih dari panik. | 18 | go-effective,go-spec

`defer` menunda satu panggilan sampai fungsi pemiliknya selesai — inilah RAII versi Go untuk menutup berkas, membuka kunci, dan mencatat selesai. Panik adalah jalur darurat yang jauh lebih jarang dipakai.
```go
package main

import "fmt"

func kerja(nama string) {
    defer fmt.Println("selesai", nama)
    fmt.Println("mulai", nama)
}

func aman() {
    defer func() {
        if r := recover(); r != nil {
            fmt.Println("pulih:", r)
        }
    }()
    panic("bocor")
}

func main() {
    kerja("a")
    aman()
}
```
```out
mulai a
selesai a
pulih: bocor
```
: defer :: Dijalankan saat fungsi selesai, bukan saat blok selesai. Urutannya LIFO, yang terakhir didaftar pertama jalan.
: defer func() { ... }() :: Bentuk untuk pemeriksaan recover, karena recover harus dipanggil langsung oleh deferred call.
: panic :: Menghentikan fungsi berjalan dan mundur sambil memanggil semua defer. Hanya untuk keadaan yang tidak bisa dipulihkan.
: recover :: Menghentikan panik dan mengubahnya menjadi nilai biasa, hanya bekerja di dalam fungsi deferred.
: menutup berkas :: Pola bakunya adalah buka, defer close, baru kerjakan isinya. Tutupnya dijamin walau ada return di tengah.

! Panik menembus sampai program mati | recover dipanggil dari fungsi biasa, bukan deferred | recover hanya bekerja dalam konteks deferred call | Taruh recover di dalam defer func() { ... }()

?? go-defer-isi | isi | Tunda cetakan | 20
Lengkapi supaya cetakan "selesai" ditunda sampai fungsi berakhir dengan defer.
```start
___ fmt.Println("selesai")
```
```solve
defer fmt.Println("selesai")
```
~ defer fmt.Println( "selesai" ) :: Cetakannya ditunda dengan defer
* Kata tundanya defer sebelum panggilan.

?? go-defer-recover | tulis | Pulih dari panik | 25
Tulis defer func() { ... }() yang memanggil recover dan mencetak "pulih:" diikuti nilainya bila tidak nil.
```start
// Tulis kodemu di bawah ini
```
```solve
defer func() {
    if r := recover(); r != nil {
        fmt.Println("pulih:", r)
    }
}()
```
~ defer func() { :: Deferred func-nya dibuka
~ recover() :: recover-nya dipanggil
~ fmt.Println( "pulih:", r ) :: Nilai pulihnya dicetak

## go-generik | Generik Go | Parameter tipe [T any], constraint cmp.Ordered, dan slices. | 20 | go-slices,go-cmp,go-spec

Sejak Go 1.18 fungsi dan tipe bisa menerima **parameter tipe**. Kamu menulis algoritma sekali untuk banyak jenis, dan kompiler tetap memeriksa semuanya sebelum jalan.
```go
package main

import (
    "cmp"
    "fmt"
    "slices"
)

func pertama[T any](s []T) T {
    return s[0]
}

func terbesar[T cmp.Ordered](a T, b T) T {
    if a > b {
        return a
    }
    return b
}

func main() {
    angka := []int{3, 1, 2}
    slices.Sort(angka)
    fmt.Println(angka, pertama(angka))

    fmt.Println(terbesar(7, 3), terbesar("kopi", "teh"))
    fmt.Println(min(4, 9))
}
```
```out
[1 2 3] 1
7 teh
4
```
: [T any] :: Parameter tipe T menerima jenis apa pun. any berarti tanpa syarat.
: cmp.Ordered :: Constraint untuk jenis yang bisa dibandingkan dengan < dan >. Dipakai terbesar di atas.
: slices.Sort :: Fungsi generik pustaka standar. Satu fungsi untuk semua slice yang terurutkan.
: min dan max bawaan :: Fungsi bawaan Go 1.21 untuk angka dan teks terurut, tanpa import.
: inferensi tipe :: Biasanya T ditebak dari argumen, jadi pertama(angka) tidak perlu ditulis pertama[int](angka).

! Tipe tidak memenuhi constraint | Argumennya jenis yang tidak bisa dibandingkan | Constraint menolaknya saat compile, bukan saat jalan | Pilih constraint yang sesuai, misalnya comparable untuk kesetaraan saja

?? go-gen-isi | isi | Parameter tipe pertama | 20
Lengkapi kepala fungsi pertama supaya T menjadi parameter tipe tanpa syarat.
```start
func pertama[___](s []T) T {
    return s[0]
}
```
```solve
func pertama[T any](s []T) T {
    return s[0]
}
```
~ pertama[T any]( s []T ) :: T-nya parameter tipe any
* Di dalam kurung siku ditulis T any.

?? go-gen-constraint | tulis | Terbesar terurut | 25
Tulis fungsi terbesar generik dengan constraint cmp.Ordered untuk a dan b, mengembalikan yang lebih besar.
```start
// Tulis kodemu di bawah ini
```
```solve
func terbesar[T cmp.Ordered](a T, b T) T {
    if a > b {
        return a
    }
    return b
}
```
~ [T cmp.Ordered](a T, b T) T { :: Constraint terurutnya dipasang
~ if a > b { :: Perbandingannya memakai >
* Constraint-nya cmp.Ordered dari paket cmp.
