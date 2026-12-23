# Mulai dari sini
## lg-dasar | Laravel dan Go bekerja sama | Aplikasi utama di Laravel, layanan cepat di Go. | 35 | lv-http,lv-testing,lv-releases,go-tour,go-http,go-routing,go-context,go-effective,go-test
**Laravel** cepat untuk membuat aplikasi: halaman, login, formulir, dan database. **Go** kuat untuk pekerjaan yang berat dan bersamaan. Beberapa tim memakai keduanya: Laravel sebagai pintu depan, Go sebagai layanan khusus di belakangnya.
### Kapan masuk akal?
- Ada satu bagian yang jauh lebih berat, misalnya menanyakan ongkir ke 50 kurir sekaligus.
- Bagian itu punya batas yang jelas: masukan dan hasilnya mudah dijelaskan.
- Timmu sanggup merawat dua bahasa dan dua proses.
> Kalau aplikasimu masih kecil, pakai Laravel saja. Dua layanan berarti dua kali pemasangan, pemantauan, dan kemungkinan rusak. Pisahkan hanya kalau masalahnya sudah terukur.
### Yang kita buat
Laravel menerima keranjang, lalu bertanya ke layanan Go: “berapa ongkir termurah?”. Go menghitung beberapa kurir **bersamaan**, lalu menjawab dengan JSON.
```text
Browser → Laravel (login, database, halaman)
             │  POST /ongkir  { berat, jarak }
             ▼
          Layanan Go (menghitung semua kurir)
```
### Go dalam sepuluh menit
Go diubah menjadi satu file program yang siap dijalankan. Jenis setiap nilai diperiksa sebelum itu.
```go
package main

import "fmt"

type Kurir struct {
	Nama  string
	Tarif int
}

func total(k Kurir, berat int) (int, error) {
	if berat <= 0 {
		return 0, fmt.Errorf("berat harus lebih dari 0, bukan %d", berat)
	}
	return k.Tarif * berat, nil
}

func main() {
	daftar := []Kurir{{"Kilat", 9000}, {"Hemat", 6000}}
	for _, k := range daftar {
		harga, err := total(k, 2)
		if err != nil {
			fmt.Println("gagal:", err)
			continue
		}
		fmt.Println(k.Nama, harga)
	}
	_, err := total(daftar[0], 0)
	fmt.Println(err)
}
```
```out
Kilat 18000
Hemat 12000
berat harus lebih dari 0, bukan 0
```
: package main :: Program yang bisa dijalankan. Mulainya dari `func main`.
: := :: Membuat variabel, jenisnya ditebak dari isinya.
: struct :: Kumpulan nilai bernama, mirip objek.
: []Kurir :: Daftar yang panjangnya bisa bertambah, disebut slice.
: (int, error) :: Fungsi boleh mengembalikan dua nilai.
: if err != nil :: Go tidak punya `try` dan `catch`. Kesalahan adalah nilai biasa yang harus diperiksa.
Variabel atau impor yang tidak dipakai dianggap kesalahan, dan programnya tidak mau dibangun.
### Goroutine: bekerja bersamaan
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
: go func() { … }() :: Menjalankan fungsi tanpa menunggu.
: WaitGroup :: Menghitung pekerjaan yang belum selesai. `Wait` menunggu semuanya.
: defer :: Dijalankan saat fungsinya selesai, apa pun yang terjadi.
Setiap goroutine menulis ke tempatnya sendiri, `hasil[i]`, jadi tidak saling mengganggu. Kalau beberapa goroutine menulis ke variabel yang **sama**, kamu butuh `sync.Mutex` atau channel. Cek dengan `go run -race .`.
### Layanan ongkir di Go
```bash
mkdir ongkir
cd ongkir
go mod init contoh.id/ongkir
```
```go
// main.go
package main

import (
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"os"
	"slices"
	"sync"
	"time"
)

type Permintaan struct {
	Berat int `json:"berat"` // gram
	Jarak int `json:"jarak"` // kilometer
}

type Tawaran struct {
	Kurir string `json:"kurir"`
	Harga int    `json:"harga"`
}

type kurir struct {
	nama                  string
	perKilo, perKilometer int
}

var semuaKurir = []kurir{{"Kilat", 9000, 300}, {"Hemat", 6000, 200}, {"Pagi", 7000, 250}}

func (p Permintaan) periksa() error {
	if p.Berat < 1 || p.Berat > 50_000 {
		return errors.New("berat harus 1 sampai 50000 gram")
	}
	if p.Jarak < 0 || p.Jarak > 6000 {
		return errors.New("jarak harus 0 sampai 6000 kilometer")
	}
	return nil
}

func hitung(p Permintaan) []Tawaran {
	kilo := (p.Berat + 999) / 1000 // dibulatkan ke atas
	hasil := make([]Tawaran, len(semuaKurir))
	var tunggu sync.WaitGroup
	for i, k := range semuaKurir {
		tunggu.Add(1)
		go func() {
			defer tunggu.Done()
			hasil[i] = Tawaran{k.nama, k.perKilo*kilo + k.perKilometer*p.Jarak}
		}()
	}
	tunggu.Wait()
	slices.SortFunc(hasil, func(a, b Tawaran) int { return a.Harga - b.Harga })
	return hasil
}

func kirim(w http.ResponseWriter, status int, data any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}

func rute() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /sehat", func(w http.ResponseWriter, r *http.Request) {
		kirim(w, http.StatusOK, map[string]bool{"siap": true})
	})
	mux.HandleFunc("POST /ongkir", func(w http.ResponseWriter, r *http.Request) {
		var p Permintaan
		if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 10_000)).Decode(&p); err != nil {
			kirim(w, http.StatusBadRequest, map[string]string{"galat": "isi harus JSON"})
			return
		}
		if err := p.periksa(); err != nil {
			kirim(w, http.StatusUnprocessableEntity, map[string]string{"galat": err.Error()})
			return
		}
		kirim(w, http.StatusOK, hitung(p))
	})
	return mux
}

func main() {
	alamat := os.Getenv("ALAMAT")
	if alamat == "" {
		alamat = "127.0.0.1:8081"
	}
	server := &http.Server{Addr: alamat, Handler: rute(), ReadHeaderTimeout: 5 * time.Second, WriteTimeout: 10 * time.Second}
	log.Println("siap di", alamat)
	log.Fatal(server.ListenAndServe())
}
```
: json:"berat" :: Nama di JSON. Hanya kolom berhuruf besar yang ikut dikirim.
: "POST /ongkir" :: Rute dengan caranya, tersedia di Go 1.22 ke atas.
: MaxBytesReader :: Batas ukuran isi permintaan.
: 127.0.0.1 :: Hanya bisa dihubungi dari komputer yang sama. Layanan ini tidak untuk umum.
: ReadHeaderTimeout :: Memutus sambungan yang sengaja dibuat lambat.
Di contoh ini hitungannya ringan, jadi goroutine belum menghemat waktu. Manfaatnya terasa saat setiap kurir harus dihubungi lewat internet. Tiga kurir yang masing-masing butuh 300 milidetik selesai dalam sekitar 300 milidetik, bukan 900.
Jalankan dengan `go run .`, lalu coba:
```bash
curl -s -X POST localhost:8081/ongkir -d '{"berat":1500,"jarak":20}'
```
```out
[{"kurir":"Hemat","harga":16000},{"kurir":"Pagi","harga":19000},{"kurir":"Kilat","harga":24000}]
```
### Laravel memanggil Go
Taruh alamatnya di pengaturan, bukan di kode.
```php
<?php
// config/services.php, tambahkan ke array yang sudah ada
return [
    'ongkir' => [
        'alamat' => env('ONGKIR_URL', 'http://127.0.0.1:8081'),
    ],
];
```
```php
<?php
// app/Services/Ongkir.php
namespace App\Services;

use Illuminate\Support\Facades\Http;

final class Ongkir
{
    /** @return array<int, array{kurir: string, harga: int}> */
    public function hitung(int $gram, int $kilometer): array
    {
        return Http::baseUrl(config('services.ongkir.alamat'))
            ->acceptJson()
            ->connectTimeout(1)
            ->timeout(3)
            ->retry(2, 100)
            ->post('/ongkir', ['berat' => $gram, 'jarak' => $kilometer])
            ->throw()
            ->json();
    }
}
```
```php
<?php
// app/Http/Controllers/OngkirController.php
namespace App\Http\Controllers;

use App\Services\Ongkir;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OngkirController extends Controller
{
    public function __invoke(Request $request, Ongkir $ongkir): JsonResponse
    {
        $data = $request->validate([
            'berat' => ['required', 'integer', 'between:1,50000'],
            'jarak' => ['required', 'integer', 'between:0,6000'],
        ]);

        try {
            return response()->json($ongkir->hitung((int) $data['berat'], (int) $data['jarak']));
        } catch (ConnectionException|RequestException $e) {
            report($e);

            return response()->json(['galat' => 'Ongkir belum bisa dihitung. Coba lagi.'], 503);
        }
    }
}
```
Daftarkan alamatnya di `routes/web.php`: `Route::post('/ongkir', OngkirController::class);`.
: timeout(3) :: Tanpa batas waktu yang pendek, satu layanan yang macet membuat seluruh Laravel ikut antre.
: retry(2, 100) :: Mencoba paling banyak dua kali dengan jeda 100 milidetik. Aman karena menghitung ongkir tidak mengubah data.
: throw() :: Status 4xx dan 5xx menjadi exception.
: report($e) :: Dicatat untukmu, sedangkan pengguna melihat pesan yang ramah.
> Jangan memakai `retry` untuk tindakan seperti membayar, kecuali penerimanya bisa mengenali permintaan yang sama. Kalau tidak, pelanggan bisa ditagih dua kali.
### Jaringan bisa gagal
Memanggil fungsi biasa hampir selalu berhasil. Memanggil layanan lain tidak begitu. Untuk setiap panggilan, tentukan:
1. Berapa lama mau menunggu?
2. Boleh diulang atau tidak?
3. Apa yang ditampilkan kalau tetap gagal? Misalnya ongkir terakhir yang disimpan di cache.
### Menguji masing-masing
```go
// main_test.go
package main

import "testing"

func TestHitung(t *testing.T) {
	hasil := hitung(Permintaan{Berat: 1500, Jarak: 20})
	if hasil[0] != (Tawaran{"Hemat", 16000}) {
		t.Fatalf("termurah = %+v", hasil[0])
	}
}
```
```php
<?php
// tests/Feature/OngkirTest.php
use Illuminate\Support\Facades\Http;

it('tetap ramah saat layanan mati', function () {
    Http::fake(['*/ongkir' => Http::response(['galat' => 'rusak'], 500)]);

    $this->postJson('/ongkir', ['berat' => 1000, 'jarak' => 5])
        ->assertStatus(503)
        ->assertJsonStructure(['galat']);
});
```
`Http::fake` menggantikan layanan Go, jadi pengujian Laravel tidak bergantung padanya. Jalankan `go test ./...` di satu sisi dan `php artisan test` di sisi lain.
### Menjaga pintu belakang
- Pasang layanan Go di jaringan dalam, bukan di internet.
- Kalau harus melewati jaringan lain, pakai HTTPS dan token rahasia bersama.
- Laravel yang memeriksa siapa penggunanya. Go tetap memeriksa datanya.
- Kirim satu nomor permintaan ke kedua sisi, supaya catatannya bisa dicocokkan.
### Pilihan lain
Kalau hasilnya tidak harus langsung, misalnya membuat laporan, Laravel cukup menaruh pekerjaan di **antrean**. Pengguna tidak menunggu, dan layanan yang sedang mati bisa mengejar belakangan.
### Ringkasan
- Laravel mengurus pengguna dan data, Go mengurus pekerjaan berat yang batasnya jelas.
- Perjanjian JSON adalah batas keduanya. Uji masing-masing secara terpisah.
- Setiap panggilan butuh batas waktu dan rencana saat gagal.
! cURL error 7: Failed to connect | Layanan Go tidak bisa dihubungi. | Belum dijalankan, atau alamatnya salah. | Coba `curl localhost:8081/sehat`.
! declared and not used | Ada variabel Go yang tidak dipakai. | Sisa percobaan. | Hapus, atau pakai `_`.
! Kolom JSON selalu kosong di Go | Kolomnya tidak bisa diisi dari luar. | Nama kolom diawali huruf kecil. | Awali dengan huruf besar, misalnya `Berat`.
! DATA RACE | Dua goroutine menyentuh nilai yang sama. | Menulis ke satu variabel tanpa pengaman. | Beri tempat sendiri-sendiri, atau pakai `sync.Mutex`.
?? lg-dasar-galat | perbaiki | Kesalahan yang diabaikan | 30 | go
Fungsi ini membuang kesalahannya. Simpan ke `err`, lalu kembalikan `0, err` kalau ada.
```start
func baca(teks string) (int, error) {
	n, _ := strconv.Atoi(teks)
	return n, nil
}
```
```solve
func baca(teks string) (int, error) {
	n, err := strconv.Atoi(teks)
	if err != nil {
		return 0, err
	}
	return n, nil
}
```
~ n, err := strconv.Atoi( teks ) :: Kesalahannya disimpan
~ if err != nil { return 0, err :: Kesalahannya diteruskan
* Pola yang paling sering muncul di Go: `if err != nil`.
?? lg-dasar-struct | isi | Data yang masuk | 30 | go
Lengkapi struct supaya JSON `{"berat": 1500}` terbaca.
```start
type Permintaan struct {
	___ int `json:"___"`
}
```
```solve
type Permintaan struct {
	Berat int `json:"berat"`
}
```
~ Berat int `json:"berat"` :: Kolom berhuruf besar dengan nama JSON yang tepat
* Hanya kolom yang diawali huruf besar yang bisa diisi.
?? lg-dasar-batas | perbaiki | Laravel ikut macet | 35 | php
Kalau layanan Go lambat, halaman ini ikut menunggu lama. Beri batas waktu 3 detik, dan jadikan status kesalahan sebagai exception.
```start
<?php
$hasil = Http::post($alamat, $data)->json();
```
```solve
<?php
$hasil = Http::timeout(3)->post($alamat, $data)->throw()->json();
```
~ Http::timeout( 3 )->post( $alamat, $data )->throw()->json(); :: Ada batas waktu dan pemeriksaan status
* `timeout` sebelum `post`, `throw` sesudahnya.
?? lg-dasar-rute | tulis | Rute sehat | 35 | go
Pada `mux`, daftarkan rute GET `/sehat` yang menulis `ok` dengan `fmt.Fprint(w, "ok")`.
```solve
mux.HandleFunc("GET /sehat", func(w http.ResponseWriter, r *http.Request) {
	fmt.Fprint(w, "ok")
})
```
~ mux.HandleFunc( "GET /sehat", func( w http.ResponseWriter, r *http.Request ) :: Rute GET /sehat terdaftar
~ fmt.Fprint( w, "ok" ) :: Menjawab ok
* Cara permintaan dan alamat ditulis dalam satu teks.
