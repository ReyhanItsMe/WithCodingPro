# Mulai dari sini

## go-halo | Halo, Go | package main, fmt.Println, variabel, dan konstanta. | 15 | go-tour-basics,go-fmt

**Go** adalah bahasa hasil Google yang terkenal sederhana: daftar katanya kecil, dan setiap program yang bisa dijalankan mulai dari `package main` dan fungsi `main`. Program pertamamu:
```go
package main

import "fmt"

func main() {
    pesan := "Halo, Go!"
    fmt.Println(pesan)

    var harga = 18000
    const promo = "promo"
    fmt.Println(harga, promo)

    hitung := 0
    hitung++
    fmt.Println(hitung)
}
```
```out
Halo, Go!
18000 promo
1
```
Jalankan dengan `go run .` di folder berisi berkas `main.go`, atau `go run main.go` untuk satu berkas.
: package main :: Nama paket program yang bisa dijalankan. Program lain memakai nama paketnya sendiri.
: import "fmt" :: Memuat paket format dan cetak dari pustaka standar. Impor yang tidak dipakai membuat build gagal.
: := :: Membuat variabel baru, jenisnya ditebak dari nilai awalnya.
: var dan const :: `var` untuk nilai yang berubah, `const` untuk nilai yang tidak pernah berubah.
: fmt.Println :: Mencetak nilai dipisah spasi ke layar. Hurufnya selalu besar: Println, bukan println.

! import tidak dipakai | Paket diimpor tetapi tidak ada yang memanggilnya | Go menolak build agar impor tidak menumpuk sampah | Panggil paketnya, atau hapus baris import-nya

?? go-halo-isi | isi | Cetak pesan | 20
Lengkapi pemanggilan fmt supaya pesan tercetak.
```start
fmt.____(pesan)
```
```solve
fmt.Println(pesan)
```
~ fmt.Println( pesan ) :: pesannya dicetak dengan Println
* Nama cetaknya Println dengan huruf L besar.

?? go-halo-tulis | tulis | Variabel pesan | 20
Tulis dua baris: buat variabel pesan dengan `:=` berisi "Halo, Go!", lalu cetak isinya dengan fmt.Println.
```start
// Tulis kodemu di bawah ini
```
```solve
pesan := "Halo, Go!"
fmt.Println(pesan)
```
~ pesan := "Halo, Go!" :: Variabel pesannya dibuat
~ fmt.Println( pesan ) :: pesannya dicetak
* Tanda := membuat variabel tanpa menulis jenisnya.

## go-tipe | Tipe dasar Go | int, string, bool, float64, nilai nol, dan konversi. | 18 | go-tour-basics,go-strconv,go-spec

Setiap variabel Go punya jenis sejak dideklarasikan, dan kompiler memeriksanya sebelum program jalan. Berbeda dengan banyak bahasa, variabel yang belum diisi tidak dibuang — ia mendapat **nilai nol** jenisnya.
```go
package main

import (
    "fmt"
    "strconv"
)

func main() {
    var nama string
    var stok int
    var laris bool
    var rating float64
    fmt.Println(nama == "", stok, laris, rating)

    harga := float64(18000)
    fmt.Println(harga / 1000)

    teks := strconv.Itoa(42)
    fmt.Println("stok " + teks)
}
```
```out
true 0 false 0
18
stok 42
```
: nilai nol :: string kosong, int 0, bool false, float64 0. Tidak ada null dan undefined untuk tipe dasar.
: float64(18000) :: Konversi eksplisit antar tipe angka dengan menulis jenisnya di depan nilai.
: strconv.Itoa :: Mengubah int menjadi string secara benar. Menulis string(42) justru menghasilkan karakter berbunyi semacam "*", bukan "42".
: bool :: Hanya true dan false. Angka 0 dan 1 bukan bool di Go.
: byte dan rune :: byte adalah bilangan 8 bit, rune adalah satu karakter Unicode, ditulis dengan petik satu misalnya 'a'.

! cannot convert ... to type string | string(42) dipakai untuk mengubah angka jadi teks | Hasilnya adalah satu rune, bukan digitnya | Pakai strconv.Itoa untuk angka, atau fmt.Sprint

?? go-tipe-itoa | isi | Angka menjadi teks | 20
Lengkapi supaya angka 42 berubah menjadi string yang benar dengan strconv.
```start
var teks string = strconv.___(42)
```
```solve
var teks string = strconv.Itoa(42)
```
~ strconv.Itoa( 42 ) :: Angkanya diubah dengan Itoa
* Fungsi pengubah int ke string-nya Itoa.

?? go-tipe-nol | tulis | Tipe dan nilai nol | 20
Tulis dua baris: deklarasikan variabel stok bertipe int tanpa nilai awal, lalu cetak isinya. Nilai yang tercetak adalah nilai nolnya.
```start
// Tulis kodemu di bawah ini
```
```solve
var stok int
fmt.Println(stok)
```
~ var stok int :: stok dideklarasikan sebagai int
~ fmt.Println( stok ) :: Isinya dicetak, hasilnya 0
* Variabel baru langsung punya nilai nol.

## go-fungsi | Fungsi dan banyak nilai kembali | func, hasil (nilai, error), dan pemeriksaan err. | 18 | go-tour-basics,go-effective

Fungsi Go tidak melempar exception. Pola idiomatisknya mengembalikan **dua nilai**: hasil kerja dan `error`. Pemanggil wajib memeriksa error itu, biasanya dengan pola berikut.
```go
package main

import "fmt"

func bagi(a int, b int) (int, error) {
    if b == 0 {
        return 0, fmt.Errorf("pembagi nol")
    }
    return a / b, nil
}

func main() {
    hasil, err := bagi(10, 2)
    fmt.Println(hasil, err)

    _, err = bagi(10, 0)
    fmt.Println(err)
}
```
```out
5 <nil>
pembagi nol
```
: (int, error) :: Tanda kurung pada hasil berarti fungsi mengembalikan dua nilai sekaligus.
: nil :: Nilai kosong untuk error yang tidak terjadi. Bayangkan null khusus error.
: _ blank identifier :: Menampung nilai yang sengaja dibuang, misalnya hasil bagi pada percobaan kedua.
: fmt.Errorf :: Membuat error dengan pesan. Kata kerjanya sama seperti fmt.Printf.
: gerbang err :: `if err != nil` adalah baris paling sering ditulis pemakai Go. Lewati hasil kerja bila err ada.

! Nilai hasil dipakai padahal err ada | Pemeriksaan error dilewati | Hasil pada jalur galat bisa nol atau tidak valid | Periksa err lebih dulu, kembalikan errornya, baru pakai hasilnya

?? go-fungsi-err | perbaiki | Periksa error dulu | 20
Fungsi bagi(a, b) sudah ada di konteks dan mengembalikan (int, error). Baris ini membuang errornya. Simpan errornya ke err, lalu cetak "galat:" diikuti err bila ada.
```start
hasil, _ := bagi(10, 0)
fmt.Println(hasil)
```
```solve
hasil, err := bagi(10, 0)
if err != nil {
    fmt.Println("galat:", err)
}
```
~ hasil, err := bagi( 10, 0 ) :: Errornya disimpan ke err
~ if err != nil { :: Errornya diperiksa sebelum hasil dipakai
* Pola baku Go: simpan err, periksa if err != nil.

?? go-fungsi-tulis | tulis | Fungsi tambah | 20
Tulis fungsi tambah yang menerima dua int bernama a dan b, mengembalikan int, dan mengembalikan jumlah keduanya.
```start
// Tulis kodemu di bawah ini
```
```solve
func tambah(a int, b int) int {
    return a + b
}
```
~ func tambah( a int, b int ) int { :: Tandatangan fungsinya benar
~ return a + b :: Jumlahnya dikembalikan
* Jenis parameter ditulis sesudah namanya, jenis hasil sesudah kurung.

## go-kontrol | Kondisi dan perulangan | if, for klasik, for range, dan switch. | 18 | go-tour-flow,go-effective

Go hanya punya satu kata perulangan: `for`. Bentuk klasiknya mirip bahasa lain, dan bentuk `range` dipakai untuk berjalan menyusuri slice, map, dan teks.
```go
package main

import "fmt"

func main() {
    stok := 3
    if stok == 0 {
        fmt.Println("habis")
    } else if stok <= 5 {
        fmt.Println("menipis")
    } else {
        fmt.Println("aman")
    }

    total := 0
    for n := 1; n <= 4; n++ {
        total += n
    }
    fmt.Println(total)

    menu := []string{"kopi", "teh"}
    for i, nama := range menu {
        fmt.Println(i, nama)
    }

    pilihan := 2
    switch pilihan {
    case 1:
        fmt.Println("kopi")
    case 2:
        fmt.Println("teh")
    default:
        fmt.Println("habis")
    }
}
```
```out
menipis
10
0 kopi
1 teh
teh
```
: for klasik :: init; kondisi; pasca-pernyataan, dipisah titik koma. Penghitungnya hidup hanya di dalam loop.
: for range :: Memberi indeks dan nilai. Pakai _ pada indeks bila hanya nilainya yang perlu.
: switch tanpa fallthrough :: Case tidak jatuh ke case berikutnya. Kata fallthrough hanya dipakai bila memang sengaja menembus.
: if tanpa kurung kondisi :: Kondisi tidak perlu dibungkus kurung, tetapi kurung kurawal wajib ada.
: break dan continue :: Menghentikan loop atau melewati satu putaran, sama seperti bahasa lain.

! Loop tidak berhenti | Kondisi loop tidak pernah menjadi salah | Variabel penghitungnya tidak diubah di badan loop | Periksa bagian pasca-pernyataan dan perubahan variabel penghitungnya

?? go-kontrol-switch | isi | Case dua | 20
Variabel pilihan berisi 2. Lengkapi label case-nya supaya cabang teh yang dipilih.
```start
switch pilihan {
case 1:
    fmt.Println("kopi")
case ___:
    fmt.Println("teh")
}
```
```solve
switch pilihan {
case 1:
    fmt.Println("kopi")
case 2:
    fmt.Println("teh")
}
```
~ case 2: :: Cabang teh dipilih untuk nilai 2
* Label case-nya nilai yang mau dicocokkan: 2.

?? go-kontrol-range | tulis | Loop range menu | 20
Variabel menu berisi slice string. Tulis loop range yang mencetak indeks dan nama tiap unsur dengan fmt.Println(i, nama).
```start
// Tulis kodemu di bawah ini
```
```solve
for i, nama := range menu {
    fmt.Println(i, nama)
}
```
~ for i, nama := range menu { :: Loop rangenya berjalan atas menu
~ fmt.Println( i, nama ) :: Indeks dan nama dicetak
* range memberi dua nilai: indeks, lalu unsur.
