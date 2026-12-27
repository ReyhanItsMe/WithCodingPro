# Paralel dan konteks

## go-goroutine | Goroutine dan WaitGroup | go func, WaitGroup, dan tempat sendiri-sendiri. | 20 | go-tour-concurrency,go-sync

**Goroutine** adalah fungsi yang jalan bersamaan, dibuat cukup dengan kata `go` di depannya. Murah sekali dibuat, dan pustakanya yang menjadwalkan semuanya untukmu.
```go
package main

import (
    "fmt"
    "sync"
)

func main() {
    tarif := []int{9000, 6000, 7500}
    hasil := make([]int, len(tarif))

    var tunggu sync.WaitGroup
    for i, t := range tarif {
        tunggu.Add(1)
        go func() {
            defer tunggu.Done()
            hasil[i] = t * 2
        }()
    }
    tunggu.Wait()
    fmt.Println(hasil)
}
```
```out
[18000 12000 15000]
```
: go func() { ... }() :: Membuat goroutine baru dan langsung menjalankannya. Panggilan berikutnya tidak menunggu.
: sync.WaitGroup :: Penghitung pekerjaan. Add menaikkan, Done menurunkan, Wait menunggu sampai nol.
: defer tunggu.Done() :: Done dijamin terpanggil walau goroutine-nya panik di tengah.
: hasil[i] sendiri-sendiri :: Tiap goroutine menulis ke indeksnya sendiri, jadi tidak saling timpa. Sejak Go 1.22 variabel loop aman ditangkap per putaran.
: tanpa Wait :: Program boleh selesai dan mematikan semua goroutine sebelum sempat bekerja.

! Program selesai sebelum goroutine sempat jalan | main tidak menunggu siapa pun | Proses berakhir dan goroutine-nya ikut mati | Pasang sync.WaitGroup dan panggil Wait sebelum pulang

?? go-grt-wait | isi | Panggil Wait | 20
Lengkapi supaya main menunggu semua goroutine selesai.
```start
tunggu.___()
```
```solve
tunggu.Wait()
```
~ tunggu.Wait() :: tunggunya menunggu hitungan nol
* Method penunggunya bernama Wait dengan huruf besar.

?? go-grt-func | tulis | Luncurkan goroutine | 25
Variabel tunggu adalah sync.WaitGroup dan i serta t adalah indeks dan tarif loop saat ini. Tulis: naikkan hitungan dengan Add(1), lalu luncurkan go func yang men-done dan mengisi hasil[i] dengan t * 2.
```start
// Tulis kodemu di bawah ini
```
```solve
tunggu.Add(1)
go func() {
    defer tunggu.Done()
    hasil[i] = t * 2
}()
```
~ tunggu.Add( 1 ) :: Hitungannya dinaikkan dulu
~ go func() { :: Goroutine-nya diluncurkan
~ hasil[i] = t * 2 :: Hasilnya ditulis ke indeks sendiri

## go-channel | Channel | Kirim dan terima, buffered, close, dan range. | 20 | go-tour-concurrency,go-effective

**Channel** adalah pipa antar-goroutine. Satu goroutine memasukkan nilai dengan panah kiri `<-`, goroutine lain mengambilnya. Tidak ada variabel bersama yang perlu dijaga bila komunikasinya lewat sini.
```go
package main

import "fmt"

func main() {
    pesan := make(chan string, 1)
    pesan <- "kopi"
    fmt.Println(<-pesan)

    angka := make(chan int)
    go func() {
        angka <- 42
    }()
    fmt.Println(<-angka)

    antre := make(chan int, 3)
    antre <- 1
    antre <- 2
    close(antre)
    for n := range antre {
        fmt.Print(n, " ")
    }
    fmt.Println()
}
```
```out
kopi
42
1 2 
```
: make(chan string, 1) :: Channel buffered berkapasitas 1. Angka terakhir adalah kapasitas antreannya.
: pesan <- "kopi" :: Mengirim ke kanan panah. Tanpa kapasitas, kirim menunggu ada yang menerima.
: <-pesan :: Menerima nilai dari channel. Bentuknya panah di depan nama channel.
: close dan range :: Menutup channel memberi tahu penerima bahwa tidak ada lagi nilai. range membacanya sampai tertutup.
: deadlock :: Semua goroutine menunggu saling, tidak ada yang bergerak. Go mendeteksinya dan panik dengan pesan fatal error.

! fatal error: all goroutines are asleep - deadlock! | Tidak ada yang menerima atau mengirim | Program berhenti total karena semua goroutine menunggu | Pastikan ada penerima, atau jadikan buffered, atau tutup dengan benar

?? go-ch-kirim | isi | Kirim ke channel | 20
Lengkapi panahnya supaya "kopi" terkirim masuk channel pesan.
```start
pesan ___ "kopi"
```
```solve
pesan <- "kopi"
```
~ pesan <- "kopi" :: Nilainya dikirim dengan panah kiri
* Panah pengirimnya <- sesudah nama channel.

?? go-ch-terima | tulis | Terima dari channel | 20
Variabel pesan adalah chan string. Tulis satu baris yang menerima nilai dari pesan dan mencetaknya.
```start
// Tulis kodemu di bawah ini
```
```solve
fmt.Println(<-pesan)
```
~ fmt.Println( <-pesan ) :: Nilainya diterima dan dicetak
* Panah penerima ditaruh di depan nama channel di dalam panggilan.

## go-select | select dan timeout | Memilih yang siap lebih dulu dan batas waktu. | 18 | go-tour-concurrency,go-time

`select` adalah switch untuk channel: ia memilih jalur yang sudah siap. Dipasangkan dengan `time.After`, ia menjadi timeout idiomatik Go.
```go
package main

import (
    "fmt"
    "time"
)

func main() {
    selesai := make(chan string, 1)

    select {
    case v := <-selesai:
        fmt.Println("datang:", v)
    default:
        fmt.Println("belum")
    }

    selesai <- "kopi"
    select {
    case v := <-selesai:
        fmt.Println("datang:", v)
    default:
        fmt.Println("belum")
    }

    select {
    case <-time.After(20 * time.Millisecond):
        fmt.Println("waktu habis")
    }
}
```
```out
belum
datang: kopi
waktu habis
```
: select :: Mengevaluasi semua case, lalu menjalankan yang siap. Bila lebih dari satu siap, dipilih acak.
: default :: Jalan bila tidak ada case yang siap saat itu juga. Tanpa default, select menunggu.
: time.After :: Channel yang menerima waktu setelah durasi tersebut. case darinya menjadi alarm timeout.
: acak yang disengaja :: Dua case yang sama-sama siap tidak dijamin urutannya. Jangan buat kode bergantung padanya.
: non-blocking :: Pasangan tanpa nilai yang siap dan default adalah cara mengecek tanpa menunggu.

! Timeout tidak pernah menyala | select-nya menunggu jalur lain yang tidak ada | Tidak ada case alarm dan tidak ada default | Tambahkan case time.After sebagai batas tunggu

?? go-sel-default | isi | Cabang default | 20
Lengkapi label cabangnya supaya jalur tanpa nilai siap mencetak "belum".
```start
select {
case v := <-selesai:
    fmt.Println(v)
___:
    fmt.Println("belum")
}
```
```solve
select {
case v := <-selesai:
    fmt.Println(v)
default:
    fmt.Println("belum")
}
```
~ default: :: Cabang siap-tidak-nya default
* Label jalur cadangannya default.

?? go-sel-timeout | tulis | Select timeout | 25
Tulis select dengan satu case dari time.After(20 * time.Millisecond) yang mencetak "waktu habis".
```start
// Tulis kodemu di bawah ini
```
```solve
select {
case <-time.After(20 * time.Millisecond):
    fmt.Println("waktu habis")
}
```
~ case <-time.After( 20 * time.Millisecond ): :: Alarm timeout-nya dipasang
* Alarmnya channel dari time.After dua puluh milidetik.

## go-race-context | Mutex, race detector, dan context | sync.Mutex, -race, dan context.WithTimeout. | 20 | go-sync,go-context,go-race

Dua goroutine menulis variabel yang sama tanpa pengaman adalah **data race**. Go memberimu mutex untuk penjagaan dan context untuk menyampaikan tenggat dan pembatalan ke seluruh panggilan.
```go
package main

import (
    "context"
    "fmt"
    "sync"
    "time"
)

type Aman struct {
    mu    sync.Mutex
    nilai int
}

func (a *Aman) Tambah() {
    a.mu.Lock()
    defer a.mu.Unlock()
    a.nilai++
}

func main() {
    a := &Aman{}
    var tunggu sync.WaitGroup
    for i := 0; i < 3; i++ {
        tunggu.Add(1)
        go func() {
            defer tunggu.Done()
            a.Tambah()
        }()
    }
    tunggu.Wait()
    fmt.Println(a.nilai)

    ctx, batal := context.WithTimeout(context.Background(), 20*time.Millisecond)
    defer batal()
    select {
    case <-ctx.Done():
        fmt.Println("batal:", ctx.Err())
    }
}
```
```out
3
batal: context deadline exceeded
```
: Lock dan Unlock :: Mutex mengizinkan satu pemegang pada satu waktu. Unlock selalu ditaruh dengan defer sesudah Lock.
: go run -race :: Mode detektor race yang melaporkan akses bersamaan tanpa pengaman saat program jalan.
: context.Background() :: Context akar. Semua context lain diturunkan darinya.
: WithTimeout :: Context anak yang otomatis batal setelah durasi tenggatnya lewat.
: ctx.Err() :: Alasan pembatalan: context deadline exceeded atau context canceled.

! DATA RACE detected | Dua goroutine menyentuh variabel yang sama | Tidak ada mutex atau tempat sendiri-sendiri | Lindungi dengan sync.Mutex, atau pisahkan tempatnya seperti pola hasil[i]

?? go-rc-lock | isi | Kunci mutex | 20
Lengkapi supaya method Tambah mengunci mutex-nya sebelum mengubah nilai.
```start
a.mu.___()
```
```solve
a.mu.Lock()
```
~ a.mu.Lock() :: Mutex-nya dikunci
* Method penguncinya bernama Lock.

?? go-rc-context | tulis | Context timeout | 25
Tulis dua baris: buat ctx dengan context.WithTimeout dari Background selama 20 milidetik, lalu batalkan dengan defer batal().
```start
// Tulis kodemu di bawah ini
```
```solve
ctx, batal := context.WithTimeout(context.Background(), 20*time.Millisecond)
defer batal()
```
~ context.WithTimeout( context.Background(), 20*time.Millisecond ) :: Context bertenggatnya dibuat
~ defer batal() :: Pembatalannya didaftarkan dengan defer
* Fungsi pembatalnya dipanggil lewat defer agar selalu jalan.
