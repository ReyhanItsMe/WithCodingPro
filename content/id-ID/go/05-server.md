# Server, JSON, dan berkas

## go-http | HTTP server dengan net/http | ServeMux, pola rute Go 1.22, dan handler. | 20 | go-http,go-routing,go-httptest

Pustaka standar Go langsung bisa menjadi server HTTP. Sejak Go 1.22, `http.ServeMux` memahami pola rute berisi cara dan parameter jalur, tanpa framework tambahan.
```go
package main

import (
    "fmt"
    "io"
    "net/http"
    "net/http/httptest"
)

func rute() http.Handler {
    mux := http.NewServeMux()
    mux.HandleFunc("GET /sehat", func(w http.ResponseWriter, r *http.Request) {
        fmt.Fprint(w, "ok\n")
    })
    mux.HandleFunc("GET /menu/{nama}", func(w http.ResponseWriter, r *http.Request) {
        nama := r.PathValue("nama")
        fmt.Fprintf(w, "menu: %s\n", nama)
    })
    return mux
}

func main() {
    req := httptest.NewRequest("GET", "/menu/kopi", nil)
    rec := httptest.NewRecorder()
    rute().ServeHTTP(rec, req)
    fmt.Println(rec.Code)
    isi, _ := io.ReadAll(rec.Body)
    fmt.Print(string(isi))
}
```
```out
200
menu: kopi
```
: http.ServeMux :: Penyusun rute bawaan. Pola "GET /menu/{nama}" cocokkan cara dan ruas bernama sekaligus.
: r.PathValue("nama") :: Mengambil potongan {nama} dari alamat yang masuk.
: http.HandlerFunc :: Fungsi bertanda tangan (ResponseWriter, *Request) bisa langsung menjadi handler.
: httptest :: Pustaka uji yang menjalankan handler tanpa jaringan, seperti main di atas.
: server sungguhan :: http.ListenAndServe("127.0.0.1:8080", rute()) menyalakan server. Contoh ini berhenti di httptest agar keluarannya pasti.

! Rute terdaftar tetapi selalu 404 | Polanya tidak cocok dengan alamat atau caranya | ServeMux 1.22 membedakan cara, jadi POST tidak cocok dengan pola GET | Samakan cara pada pola dengan cara permintaanmu

?? go-http-pola | isi | Pola rute GET | 20
Lengkapi pola rutenya supaya hanya GET /sehat yang cocok.
```start
mux.HandleFunc("___ /sehat", sehat)
```
```solve
mux.HandleFunc("GET /sehat", sehat)
```
~ "GET /sehat" :: Cara GET terdaftar pada pola
* Cara HTTP ditulis di awal pola, sebelum alamatnya.

?? go-http-value | tulis | Ambil nama jalur | 20
Di dalam handler, variabel r adalah *http.Request. Tulis satu baris mengambil nilai parameter jalur "nama" ke variabel nama.
```start
// Tulis kodemu di bawah ini
```
```solve
nama := r.PathValue("nama")
```
~ r.PathValue( "nama" ) :: Parameter jalurnya diambil
* Method-nya PathValue dengan nama parameter di dalam kurung.

## go-json | JSON dengan encoding/json | Marshal, Unmarshal, dan tag json. | 18 | go-json,go-effective

JSON adalah batas antarlayanan yang paling umum. Di Go, struct menjadi JSON lewat tag `json`, dan hanya field berhuruf besar yang ikut.
```go
package main

import (
    "encoding/json"
    "fmt"
)

type Permintaan struct {
    Berat int    `json:"berat"`
    Kurir string `json:"kurir,omitempty"`
}

func main() {
    p := Permintaan{Berat: 1500}
    data, err := json.Marshal(p)
    fmt.Println(err, string(data))

    var masuk Permintaan
    err = json.Unmarshal([]byte(`{"berat":2000,"kurir":"Kilat"}`), &masuk)
    fmt.Println(err, masuk.Kurir, masuk.Berat)
}
```
```out
<nil> {"berat":1500}
<nil> Kilat 2000
```
: Marshal :: Mengubah struct menjadi []byte JSON. String(data) menampilkannya sebagai teks.
: Unmarshal :: Mengubah []byte JSON menjadi struct. Parameter kedua wajib pointer agar isinya bisa diisi.
: tag json:"berat" :: Menentukan nama kunci di JSON, apa pun nama field Go-nya.
: omitempty :: Melewatkan field kosong dari out. Kurir kosong karena itu hilang dari hasil Marshal di atas.
: huruf besar wajib :: Field berhuruf kecil dilewati diam-diam oleh Marshal maupun Unmarshal.

! Struct hasil Unmarshal selalu nol | JSON-nya berisi kunci yang nama field Go-nya berhuruf kecil | Field kecil tidak diekspor sehingga tidak diisi | Awali field dengan huruf besar dan samakan tag json-nya

?? go-json-tag | isi | Tag berat | 20
Lengkapi tag json-nya supaya field Berat terbaca dari kunci "berat".
```start
type Permintaan struct {
    Berat int `json:"___"`
}
```
```solve
type Permintaan struct {
    Berat int `json:"berat"`
}
```
~ Berat int `json:"berat"` :: Tag json-nya kunci berat
* Nama kuncinya sama seperti di JSON: berat.

?? go-json-unmarshal | tulis | Baca JSON | 20
Variabel data berisi []byte JSON dan masuk adalah struct Permintaan kosong. Tulis satu baris err = json.Unmarshal(data, &masuk) yang mengisinya.
```start
// Tulis kodemu di bawah ini
```
```solve
err = json.Unmarshal(data, &masuk)
```
~ json.Unmarshal( data, &masuk ) :: JSON dibaca ke alamat masuk
* Tujuan Unmarshal ditulis sebagai alamat, jadi ada & di depannya.

## go-berkas | Berkas dan path | os.WriteFile, os.ReadFile, dan fs.ErrNotExist. | 18 | go-os,go-filepath,go-errors

Membaca dan menulis berkas kecil di Go cukup dua panggilan: `os.WriteFile` dan `os.ReadFile`. Keduanya mengembalikan error siap periksa, termasuk keadaan berkas tidak ada.
```go
package main

import (
    "errors"
    "fmt"
    "io/fs"
    "os"
)

func main() {
    err := os.WriteFile("menu.txt", []byte("kopi 18000\nteh 12000\n"), 0o644)
    fmt.Println(err)

    data, err := os.ReadFile("menu.txt")
    fmt.Println(err)
    fmt.Print(string(data))

    _, err = os.ReadFile("hilang.txt")
    fmt.Println(errors.Is(err, fs.ErrNotExist))
}
```
```out
<nil>
<nil>
kopi 18000
teh 12000
true
```
: os.WriteFile nama, isi, izin :: Menulis seluruh isi sekaligus. 0o644 adalah izin berkas pemilik baca-tulis, lainnya baca.
: []byte(teks) :: Berkas adalah urutan byte. Teks diubah dulu dengan konversi []byte.
: os.ReadFile :: Membaca seluruh berkas menjadi []byte. Untuk berkas raksasa, baca streaming dengan os.Open.
: fs.ErrNotExist :: Error sentinel keadaan tidak ada. errors.Is(err, fs.ErrNotExist) mengeceknya tanpa membaca pesan.
: filepath.Join :: Menyusun path dengan pemisah sistem operasi, misalnya filepath.Join("menu", "kopi.txt").

! Berkas tidak ditemukan padahal baru saja dibuat | Folder kerjanya berbeda dari perkiraan | Path relatif dihitung dari folder program berjalan | Cetak folder kerja dengan os.Getwd, atau pakai path absolut yang jelas

?? go-file-write | isi | Tulis berkas | 20
Lengkapi supaya os menulis isi ke menu.txt dengan izin 0o644.
```start
err := os.___("menu.txt", []byte("kopi"), 0o644)
```
```solve
err := os.WriteFile("menu.txt", []byte("kopi"), 0o644)
```
~ os.WriteFile( "menu.txt", []byte("kopi"), 0o644 ) :: Berkasnya ditulis dengan WriteFile
* Fungsi penulis seluruh berkasnya WriteFile.

?? go-file-notexist | tulis | Cek tidak ada | 20
Variabel err sudah berisi hasil ReadFile berkas yang mungkin hilang. Tulis satu baris yang mencetak apakah err adalah fs.ErrNotExist memakai errors.Is.
```start
// Tulis kodemu di bawah ini
```
```solve
fmt.Println(errors.Is(err, fs.ErrNotExist))
```
~ errors.Is( err, fs.ErrNotExist ) :: Keadaan tidak adanya diperiksa
* Sentinel tidak adanya adalah fs.ErrNotExist.

## go-teks-waktu | Teks, angka, dan waktu | strings.Builder, strconv, dan time.Format. | 18 | go-strings,go-time,go-strconv

Tiga paket kecil yang dipakai hampir di setiap program: `strings` untuk merakit teks, `strconv` untuk mengubah angka dan teks, dan `time` untuk waktu yang tampilannya bisa diatur persis.
```go
package main

import (
    "fmt"
    "strconv"
    "strings"
    "time"
)

func main() {
    var b strings.Builder
    b.WriteString("kopi")
    b.WriteString(" ")
    fmt.Fprintf(&b, "%d", 18000)
    fmt.Println(b.String())

    n, _ := strconv.Atoi("42")
    fmt.Println(n + 8)

    t := time.Date(2026, 12, 27, 9, 30, 0, 0, time.UTC)
    fmt.Println(t.Format("2006-01-02 15:04"))
    fmt.Println(time.Duration(90) * time.Second)
}
```
```out
kopi 18000
50
2026-12-27 09:30
1m30s
```
: strings.Builder :: Merakit teks bagian demi bagian tanpa menyalin berulang. String() mengambil hasilnya.
: WriteString :: Menambah sepotong teks ke builder.
: strconv.Atoi :: Teks angka menjadi int, lengkap dengan error bila teksnya bukan angka.
: time.Format :: Format waktu Go memakai tanggal referensi 2006-01-02 15:04:05 sebagai pola angka.
: Duration :: Selang waktu sebagai bilangan kali satuan, misalnya 90 * time.Second.

! Format waktu keluar angka aneh | Pola formatnya memakai urutan buatan sendiri | Go membaca pola sebagai tanggal referensi 2 Januari 2006 | Susun pola dari angka referensi itu: 2006 tahun, 01 bulan, 02 hari, 15 jam

?? go-teks-builder | isi | Tulis ke builder | 20
Lengkapi supaya "kopi" masuk ke strings.Builder b.
```start
b.___("kopi")
```
```solve
b.WriteString("kopi")
```
~ b.WriteString( "kopi" ) :: Teksnya ditulis ke builder
* Method penambah teksnya WriteString.

?? go-waktu-format | tulis | Format tanggal | 20
Variabel t adalah time.Time. Tulis satu baris yang mencetak t dengan pola "2006-01-02 15:04" memakai Format.
```start
// Tulis kodemu di bawah ini
```
```solve
fmt.Println(t.Format("2006-01-02 15:04"))
```
~ t.Format( "2006-01-02 15:04" ) :: Pola format referensinya dipakai
* Polanya tanggal referensi Go, bukan buatan sendiri.
