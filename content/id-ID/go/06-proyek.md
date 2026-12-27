# Modul, uji, dan proyek

## go-modul | Modul dan paket | go.mod, package main, dan package internal. | 18 | go-getting-started,go-effective

Program Go yang lebih dari satu berkas hidup dalam **modul**: satu folder dengan berkas `go.mod` yang menyatakan nama modul dan versinya. Tanpa modul, perintah modern Go menolak bekerja.
```bash
go mod init contoh.id/kedai
go mod tidy
```
```go
package main

import "fmt"

func main() {
    fmt.Println("kedai siap")
}
```
```out
kedai siap
```
```bash
gofmt -w .
go vet ./...
go run .
```
: go.mod :: Berkas identitas modul. Baris module menentukan prefix impor semua paket di dalamnya.
: package main :: Hanya paket main yang bisa menjadi program. Paket lain adalah pustaka untuk dipakai paket lain.
: go mod tidy :: Memeriksa impor, lalu merapikan go.mod dan go.sum. Jalankan setiap kali impor berubah.
: gofmt dan go vet :: gofmt merapikan format wajib Go, go vet memeriksa kesalahan umum. Keduanya bagian dari toolchain, bukan alat tambahan.
: internal :: Paket di folder internal hanya boleh diimpor kode dari dalam pohon induknya. Pakai untuk membatasi pustaka privat timmu.

! Package main is not in ... | Perintah dijalankan dari folder yang salah | go.mod tidak ditemukan naik dari folder saat ini ke atas | Jalankan perintah dari folder modul, tempat go.mod berada

?? go-mod-paket | isi | Paket main | 20
Lengkapi kepala berkasnya supaya berkas ini menjadi program yang bisa dijalankan.
```start
___ main

func main() {}
```
```solve
package main

func main() {}
```
~ package main :: Paket programnya main
* Kepala berkas program diawali kata package main.

?? go-mod-isi | tulis | Isi go.mod | 20
Di berkas go.mod, tulis baris module untuk modul bernama contoh.id/kedai.
```start
// Tulis kodemu di bawah ini
```
```solve
module contoh.id/kedai
```
~ module contoh.id/kedai :: Nama modulnya contoh.id/kedai
* Baris pertama go.mod diawali kata module.

## go-testing | Pengujian di Go | Tabel kasus, t.Run, dan go test. | 18 | go-testing,go-add-test

Go membawa alat ujinya sendiri. Pola paling umum adalah **tabel kasus**: daftar input dan harapan, diperiksa dalam satu loop. Gagal satu baris tidak menghentikan pemeriksaan baris lain.
```go
package main

import "fmt"

func total(harga int, jumlah int) int {
    return harga * jumlah
}

func main() {
    kasus := []struct{ harga, jumlah, want int }{
        {18000, 2, 36000},
        {5000, 3, 15000},
    }
    for _, k := range kasus {
        fmt.Println(total(k.harga, k.jumlah) == k.want)
    }
}
```
```out
true
true
```
Berkas uji yang sama diletakkan sebagai `main_test.go`:
```go
package main

import "testing"

func TestTotal(t *testing.T) {
    kasus := []struct{ harga, jumlah, want int }{
        {18000, 2, 36000},
        {5000, 3, 15000},
    }
    for _, k := range kasus {
        if got := total(k.harga, k.jumlah); got != k.want {
            t.Errorf("total(%d, %d) = %d, mau %d", k.harga, k.jumlah, got, k.want)
        }
    }
}
```
```bash
go test ./... -v
```
```out
=== RUN   TestTotal
--- PASS: TestTotal (0.00s)
PASS
ok      contoh.id/kedai     0.125s
```
: berkas _test.go :: Hanya dikompilasi saat go test. Namanya selalu berakhiran _test.go.
: func TestXxx(t *testing.T) :: Fungsi uji yang dikenali go test. Huruf sesudah Test wajib besar.
: struct{ harga, jumlah, want int } :: Satu jenis kecil khusus untuk baris tabel kasusnya, tidak perlu tipe terpisah.
: t.Errorf :: Mencatat kegagalan tanpa menghentikan uji, beda dengan t.Fatalf yang berhenti di tempat.
: t.Run subtest :: t.Run("nama", func(t *testing.T) { ... }) membagi satu uji besar menjadi bagian bernama.
Angka detik pada baris ok berbeda tiap mesin. Yang dijaga adalah PASS-nya.
```bash
go test -run TestTotal -v
go test -cover ./...
```
: -run TestTotal :: Hanya menjalankan uji yang namanya cocok.
: -cover :: Melaporkan persen baris yang tersentuh uji. Angka besar bukan tujuan, baris penting yang terlewatlah masalahnya.

! Uji tidak ditemukan | Nama fungsi ujinya diawali huruf kecil | go test hanya mengenali Test dengan huruf besar sesudahnya | Namai fungsi uji TestTotal, bukan testTotal

?? go-test-got | isi | Bandingkan hasil | 20
Lengkapi kondisi pemeriksaannya supaya got dibandingkan dengan want.
```start
if got := total(k.harga, k.jumlah); ___ != k.want {
```
```solve
if got := total(k.harga, k.jumlah); got != k.want {
```
~ got != k.want :: Hasilnya dibandingkan dengan harapan
* Nilai hasil uji ditampung di got.

?? go-test-sub | tulis | Subtest t.Run | 25
Tulis pembuka subtest bernama "kopi" dengan t.Run yang menerima func(t *testing.T), diakhiri kurung kurawal tutup subtest-nya saja.
```start
// Tulis kodemu di bawah ini
```
```solve
t.Run("kopi", func(t *testing.T) {
})
```
~ t.Run( "kopi", func(t *testing.T) { :: Subtest kopi dibuka
* t.Run menerima nama dan fungsi uji.

## go-cli | Aplikasi baris perintah | flag, flag.(*), os.Args, dan LookupEnv. | 18 | go-flag,go-os

Program baris perintah Go biasanya memakai paket `flag`: deklarasikan bendera, panggil Parse, lalu baca nilainya lewat dereferensi pointer.
```go
package main

import (
    "flag"
    "fmt"
)

func main() {
    nama := flag.String("nama", "kopi", "nama menu")
    flag.Parse()
    fmt.Println(*nama, flag.NArg())
}
```
```bash
go run . -nama teh tambahan
```
```out
teh 2
```
: flag.String :: Membuat bendera teks dengan nama, nilai bawaan, dan keterangan bantuan.
: flag.Parse() :: Membaca argumen sesudah nama program. Bendera wajib dideklarasikan sebelum ini.
: *nama :: flag.String mengembalikan *string. Dereferensi * membacanya, sama seperti pointer biasa.
: flag.NArg() :: Jumlah argumen bebas sesudah bendera. Pada contoh di atas, "tambahan" terhitung satu.
: os.LookupEnv :: Membaca variabel lingkungan beserta penanda ada-tidaknya. os.Getenv hanya memberi teks kosong untuk keduanya.

! Flag terpanggil tetapi nilainya bawaan terus | Parse dipanggil sebelum bendera dideklarasikan | Bendera yang dibuat sesudah Parse tidak pernah dibaca | Deklarasikan semua bendera lebih dulu, lalu panggil flag.Parse sekali

?? go-cli-string | isi | Bendera nama | 20
Lengkapi supaya bendera nama dibuat dengan flag.String.
```start
nama := ___("nama", "kopi", "nama menu")
```
```solve
nama := flag.String("nama", "kopi", "nama menu")
```
~ flag.String( "nama", "kopi", "nama menu" ) :: Benderanya dibuat dengan flag.String
* Pembuat bendera teksnya flag.String.

?? go-cli-parse | tulis | Parse dan dereferensi | 20
Variabel nama adalah hasil flag.String. Tulis dua baris: panggil flag.Parse(), lalu cetak nilai yang ditunjuk nama.
```start
// Tulis kodemu di bawah ini
```
```solve
flag.Parse()
fmt.Println(*nama)
```
~ flag.Parse() :: Argumennya dibaca
~ fmt.Println( *nama ) :: Isi yang ditunjuk dicetak

## go-proyek | Proyek akhir: API ongkir mini | Menggabung HTTP, JSON, error, dan sort. | 30 | go-http,go-json,go-slices,go-httptest

Satu layanan kecil yang menyatukan hampir semua materi: rute POST, JSON masuk dan keluar, perhitungan, pengurutan tawaran, dan pengujian lewat httptest tanpa jaringan sungguhan.
```go
package main

import (
    "encoding/json"
    "fmt"
    "net/http"
    "net/http/httptest"
    "slices"
    "strings"
)

type Permintaan struct {
    Berat int `json:"berat"`
    Jarak int `json:"jarak"`
}

type Tawaran struct {
    Kurir string `json:"kurir"`
    Harga int    `json:"harga"`
}

type kurir struct {
    nama    string
    perKilo int
    perKM   int
}

var daftar = []kurir{
    {"Kilat", 9000, 300},
    {"Hemat", 6000, 200},
    {"Pagi", 7000, 250},
}

func hitung(p Permintaan) []Tawaran {
    kilo := (p.Berat + 999) / 1000
    hasil := []Tawaran{}
    for _, k := range daftar {
        hasil = append(hasil, Tawaran{k.nama, k.perKilo*kilo + k.perKM*p.Jarak})
    }
    slices.SortFunc(hasil, func(a, b Tawaran) int { return a.Harga - b.Harga })
    return hasil
}

func rute() http.Handler {
    mux := http.NewServeMux()
    mux.HandleFunc("POST /ongkir", func(w http.ResponseWriter, r *http.Request) {
        var p Permintaan
        if err := json.NewDecoder(r.Body).Decode(&p); err != nil {
            http.Error(w, "isi harus JSON", http.StatusBadRequest)
            return
        }
        w.Header().Set("Content-Type", "application/json")
        json.NewEncoder(w).Encode(hitung(p))
    })
    return mux
}

func main() {
    body := strings.NewReader(`{"berat":1500,"jarak":20}`)
    req := httptest.NewRequest("POST", "/ongkir", body)
    rec := httptest.NewRecorder()
    rute().ServeHTTP(rec, req)
    fmt.Println(rec.Code)
    fmt.Print(rec.Body.String())
}
```
```out
200
[{"kurir":"Hemat","harga":16000},{"kurir":"Pagi","harga":19000},{"kurir":"Kilat","harga":24000}]
```
: (berat + 999) / 1000 :: Pembulatan ke atas. Berat 1500 gram dihitung sebagai 2 kilo.
: slices.SortFunc :: Mengurutkan hasil dengan fungsi banding yang mengembalikan negatif, nol, atau positif.
: Set Content-Type :: Header wajib diset sebelum Encode menulis badan jawaban.
: http.StatusBadRequest :: Konstanta status 400. Memakai konstanta mencegah salah angka.
: httptest di main :: Cara cepat melihat handler bekerja tanpa membuka port dan tanpa curl.

! Jawaban kosong padahal hitungan benar | Header diset sesudah Encode | Header tidak bisa diubah setelah badan mulai ditulis | Set semua header lebih dulu, baru Encode

?? go-proyek-sort | isi | Urutkan tawaran | 20
Lengkapi supaya hasil tawaran diurutkan menaik dengan slices.SortFunc.
```start
___(hasil, func(a, b Tawaran) int { return a.Harga - b.Harga })
```
```solve
slices.SortFunc(hasil, func(a, b Tawaran) int { return a.Harga - b.Harga })
```
~ slices.SortFunc( hasil, func( a, b Tawaran ) int { return a.Harga - b.Harga } ) :: Pengurutannya SortFunc dengan banding harga
* Pengurut generiknya slices.SortFunc.

?? go-proyek-encode | tulis | Header dan encode | 25
Di handler, variabel p sudah terisi. Tulis dua baris: set Content-Type application/json pada w, lalu Encode hasil hitung(p) ke w.
```start
// Tulis kodemu di bawah ini
```
```solve
w.Header().Set("Content-Type", "application/json")
json.NewEncoder(w).Encode(hitung(p))
```
~ w.Header().Set( "Content-Type", "application/json" ) :: Header JSON-nya diset
~ json.NewEncoder(w).Encode(hitung(p)) :: Hasilnya diencode ke respons
