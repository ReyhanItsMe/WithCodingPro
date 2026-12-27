# Mulai dari sini
## py-dasar | Program Python pertamamu | print, variabel, list, dan fungsi dalam satu duduk. | 14 | py-tutorial,py-data,py-fungsi
**Python** adalah bahasa yang sering menjadi pilihan pertama: tulisannya bersih, tanda bacanya sedikit, dan hasilnya langsung terlihat. Program pertamanya selalu sama di semua bahasa — menampilkan tulisan ke layar.

### print dan variabel
```python
nama = "Sabrina"
print("Halo, " + nama + "!")
```
: print :: Menampilkan nilai ke layar.
: Variabel :: Kotak bernama untuk menyimpan nilai. Tanda `=` mengisi kotaknya.
: String :: Teks, ditulis di dalam tanda kutip. Tanda `+` menyambung dua teks.

Perhatikan: Python tidak memakai titik koma di akhir baris, dan tidak ada tanda kurung kurawal untuk mengelompokkan baris. Pengelompokan dilakukan dengan *indentasi* — spasi di awal baris.

### List, daftar yang bisa bertambah
```python
menu = ["Nasi", "Teh"]
menu.append("Kopi")
print(menu)
```
: List :: Kumpulan nilai di dalam `[ ]`, dipisah koma.
: append :: Method list untuk menambah satu nilai di akhir.

List adalah tempat menu, keranjang belanja, dan daftar tugas tinggal. Nilai di dalamnya diakses dengan nomor mulai dari 0, misalnya `menu[0]` adalah `"Nasi"`.

### Fungsi buatan sendiri
```python
def sapa(nama):
    return "Halo, " + nama + "!"

print(sapa("Budi"))
```
: def :: Kata kunci untuk membuat fungsi.
: Parameter :: Nama masukan fungsi, di dalam `( )`.
: return :: Nilai yang dikembalikan fungsi ke pemanggilnya.

Fungsi membuat potongan kode bisa dipakai berulang kali dengan masukan yang berbeda-beda.

> Materi pembuka ini memakai Python 3. Versi lengkapnya akan membahas kondisi, perulangan, kamus, galat, berkas, dan pustaka standar secara bertahap.

?? py-dasar-sapa | isi | Print pertama | 20
Lengkapi programnya supaya menampilkan tulisan `Halo, Kedai Sabrina!`.
```start
print(___)
```
```solve
print("Halo, Kedai Sabrina!")
```
~ print("Halo, Kedai Sabrina!") :: print menampilkan teks di layar
* Teks ditulis di antara tanda kutip dua.

?? py-dasar-list | ganti | Menambah isi list | 25
Di daftar `menu` belum ada kopi. Ganti baris terakhirnya supaya memakai `append`.
```start
menu = ["Nasi", "Teh"]
menu.___("Kopi")
```
```solve
menu = ["Nasi", "Teh"]
menu.append("Kopi")
```
~ menu.append("Kopi") :: append menambah nilai ke list
!~ ___ :: Kotak kosongnya sudah terisi
* Method untuk menambah isi list di akhir bernama `append`.

# Teks dan angka
## py-teks | Bekerja dengan teks | String, slicing, f-string, dan method teks. | 15 | py-intro,py-io
**String** adalah teks di dalam kutip satu atau kutip dua — keduanya sama saja. Teks adalah deretan huruf yang bisa dipotong, digabung, dan dicari isinya.

```python
nama = "Sabrina"
print(nama[:3])
print(nama[3:])
print(nama[-1])
print(nama[::-1])
```
```out
Sab
rina
a
anirbaS
```
: Slicing :: Mengambil potongan dengan `nama[:3]` atau `nama[3:]`.
: Indeks negatif :: Menghitung dari belakang: -1 adalah huruf terakhir.
: Langkah :: Potongan bisa melompat, misalnya `nama[::2]` mengambil huruf ke-0, 2, 4, dan seterusnya.

### Method teks yang paling sering dipakai
```python
teks = "  kedai sabrina  "
print(teks.strip().upper())
print(teks.replace("sabrina", "budi").strip())
print("-".join(["Nasi", "Teh", "Kopi"]))
print("  a b  c ".split())
```
```out
KEDAI SABRINA
kedai budi
Nasi-Teh-Kopi
['a', 'b', 'c']
```
: strip :: Membuang spasi di kedua ujung teks.
: upper :: Mengubah semua huruf menjadi besar. Lawannya lower.
: replace :: Mengganti potongan teks dengan teks lain.
: join :: Menyambung list menjadi satu teks dengan pemisah. Tulisannya terbalik dari yang dibaca: pemisah dulu, baru list-nya.
: split :: Memecah teks menjadi list. Tanpa argumen, pemecahnya adalah spasi.

> **F-string** menyisipkan nilai langsung ke dalam teks: f"Halo, {nama}!" langsung menjadi tulisan sapaan. Kurung kurawal berisi nama variabel atau ungkapan yang mau ditampilkan.

?? py-teks-potongan | isi | Memotong tiga huruf pertama | 20
Tampilkan tiga huruf pertama dari `nama`.
```start
nama = "Sabrina"
print(nama[___])
```
```solve
nama = "Sabrina"
print(nama[:3])
```
~ nama[:3] :: Slicing sampai huruf ketiga
* Titik dua tanpa angka awal artinya mulai dari awal.

?? py-teks-jalan | ganti | Sapaan dengan f-string | 25
Ubah baris `pesan` memakai f-string, dan akhiri dengan tanda seru.
```start
nama = "Sabrina"
pesan = "Halo, " + nama
print(pesan)
```
```solve
nama = "Sabrina"
pesan = f"Halo, {nama}!"
print(pesan)
```
~ f"Halo, {nama}!" :: F-string menyisipkan nama
!~ "Halo, " + nama :: Cara sambung lama sudah diganti
* Awali teks dengan huruf f, lalu tulis variabel di dalam kurung kurawal.

## py-angka | Angka dan hitungan | Integer, float, dan operasi hitung. | 12 | py-intro,py-fungsi
Python mengenal dua macam angka utama: **int** untuk bilangan bulat dan **float** untuk angka berkoma. Hasil bagi dua int dengan `/` selalu menjadi float.

```python
print(7 + 2)
print(7 - 2)
print(7 * 2)
print(7 / 2)
print(7 // 2)
print(7 % 2)
print(2 ** 3)
```
```out
9
5
14
3.5
3
1
8
```
: / :: Bagi biasa; hasilnya selalu float.
: // :: Bagi bulat; sisanya dibuang.
: % :: Sisa hasil bagi. 17 % 5 adalah 2.
: ** :: Pangkat. 2 ** 3 adalah 8.

### Pembulatan dan fungsi math bawaan
```python
import math

print(round(3.14159, 2))
print(math.sqrt(144))
print(abs(-7))
print(min(4, 9, 2))
```
```out
3.14
12.0
7
2
```
: round :: Membulatkan angka ke jumlah desimal tertentu.
: math.sqrt :: Akar kuadrat; hasilnya float.
: abs :: Nilai mutlak; tanda negatif dibuang.
: min dan max :: Nilai terkecil atau terbesar dari beberapa nilai.

> Teks dan angka adalah dua jenis yang berbeda. "7" + "2" menghasilkan "72", sedangkan 7 + 2 menghasilkan 9. Ubah jenis dengan int("7") atau str(7).

?? py-angka-sisa | isi | Sisa bagi | 20
Lengkapi supaya program mencetak sisa dari 17 dibagi 5.
```start
print(17 ___ 5)
```
```solve
print(17 % 5)
```
~ 17 % 5 :: % memberi sisa hasil bagi
* Tanda persen adalah sisa bagi, bukan persen seratus.

?? py-angka-luas | tulis | Luas lingkaran | 25
Hitung luas lingkaran berjari-jari 7 memakai pi 3.14, lalu cetak hasilnya dibulatkan dua angka di belakang koma.
```start
# Tulis kodemu di bawah ini
```
```solve
r = 7
luas = 3.14 * r * r
print(round(luas, 2))
```
~ 3.14 * r * r :: Rumus luas adalah pi kali r kali r
~ round(luas, 2) :: Hasilnya dibulatkan dua desimal
* Simpan jari-jari ke variabel r, luas ke variabel luas.

# Alur program
## py-kondisi | Memilih jalan | if, elif, else, dan match. | 15 | py-control
Program jarang berjalan lurus terus. **Kondisi** membuat program memilih: bila syaratnya benar, lakukan ini; bila tidak, lakukan itu.

```python
nilai = 78
if nilai >= 90:
    print("A")
elif nilai >= 75:
    print("B")
elif nilai >= 60:
    print("C")
else:
    print("Belum lulus")
```
```out
B
```
: if :: Blok ini berjalan hanya jika syaratnya benar.
: elif :: Syarat berikutnya, diperiksa berurutan dari atas.
: else :: Sisanya; berjalan jika semua syarat salah.
: Syarat umum :: Perbandingan ==, !=, >, <, >=, <=. Gabungkan dengan and, or, dan not.

Nilai yang dianggap salah oleh Python antara lain 0, teks kosong, None, dan list kosong. Selain itu dianggap benar.

```banding python
if nilai >= 90:
    print("A")
if 75 <= nilai < 90:
    print("B")
---
if nilai >= 90:
    print("A")
elif nilai >= 75:
    print("B")
---
Dipecah menjadi dua `if` membuat dua syarat selalu diperiksa walau yang pertama sudah cocok, dan rawan tumpang-tindih. `elif` membuat satu rantai pilihan yang jelas urutannya.
```

### match: memilih berdasarkan pola
```python
menu = "teh"
match menu:
    case "nasi":
        print("Makanan berat")
    case "teh" | "kopi":
        print("Minuman")
    case _:
        print("Lainnya")
```
```out
Minuman
```
: match :: Mencocokkan satu nilai dengan pola-pola case.
: case _ :: Pola terakhir, cocok untuk semua nilai sisa.

?? py-kondisi-nilai | isi | Ambang kelulusan | 20
Lengkapi syaratnya supaya nilai 75 atau lebih dinyatakan lulus dengan cabang if ini.
```start
nilai = 75
if nilai >= ___:
    print("Lulus")
```
```solve
nilai = 75
if nilai >= 75:
    print("Lulus")
```
~ nilai >= 75 :: Ambangnya 75
* Isi kotak kosong dengan angka ambangnya.

?? py-kondisi-hapus | hapus | Jangan cetak kata sandi | 25
Program di bawah membocorkan kata sandi ke layar lewat satu baris galat. Hapus baris itu.
```start
sandi_benar = "kopi123"
sandi = input("Kata sandi: ")
if sandi == sandi_benar:
    print("Selamat datang")
print("sandi:", sandi)
```
```solve
sandi_benar = "kopi123"
sandi = input("Kata sandi: ")
if sandi == sandi_benar:
    print("Selamat datang")
```
~ Selamat datang :: Sapaan untuk sandi yang benar tetap ada
!~ print("sandi:", sandi) :: Kata sandi tidak lagi dicetak
* Satu baris terakhir itulah yang membocorkannya.

## py-ulang | Perulangan | for, while, range, break, dan continue. | 15 | py-control
**Perulangan** menjalankan blok yang sama berkali-kali: untuk setiap isi list, untuk setiap angka dalam rentang, atau selama syarat masih benar.

```python
menu = ["Nasi", "Teh", "Kopi"]
for item in menu:
    print("-", item)
```
```out
- Nasi
- Teh
- Kopi
```

```python
for nomor in range(1, 4):
    print("Pesanan ke-", nomor)
```
```out
Pesanan ke- 1
Pesanan ke- 2
Pesanan ke- 3
```
: for :: Berjalan untuk setiap nilai di dalam kumpulan.
: range(1, 4) :: Angka 1 sampai sebelum 4, yaitu 1, 2, 3.

### while, break, dan continue
```python
stok = 3
while stok > 0:
    print("Sisa", stok)
    stok -= 1

for item in ["Nasi", "", "Teh"]:
    if not item:
        continue
    print("Ada:", item)
```
```out
Sisa 3
Sisa 2
Sisa 1
Ada: Nasi
Ada: Teh
```
: while :: Berulang selama syaratnya benar. Jangan lupa mengubah syaratnya di dalam badan perulangan.
: break :: Menghentikan perulangan sama sekali.
: continue :: Melewati sisa putaran ini, lalu lanjut ke berikutnya.
: enumerate :: Memberi nomor urut saat berulang, misalnya `for i, item in enumerate(menu)`.

?? py-ulang-jumlah | tulis | Jumlahkan keranjang | 25
Tulis program yang menjumlahkan semua harga di list `keranjang` lalu mencetak totalnya. Mulai total dari 0.
```start
# Tulis kodemu di bawah ini
```
```solve
keranjang = [10000, 5000, 4000]
total = 0
for harga in keranjang:
    total += harga
print(total)
```
~ for harga in keranjang: :: Berulang untuk setiap harga
~ total += harga :: Total ditambah harga berjalan
* Siapkan total = 0, lalu tambahkan satu per satu di dalam for.

?? py-ulang-ganti | ganti | Ganti while dengan for | 25
Program ini hanya mencetak isi menu yang tidak kosong, tetapi memakai while dan indeks manual. Ganti seluruh perulangannya memakai for.
```start
menu = ["Nasi", "", "Teh"]
i = 0
while i < len(menu):
    print(menu[i])
    i += 1
```
```solve
menu = ["Nasi", "", "Teh"]
for item in menu:
    if item:
        print(item)
```
~ for item in menu: :: for mengulang isi list secara langsung
!~ while :: Indeks manual sudah diganti
* for memberi setiap isi list satu per satu lewat variabel item.

# Kumpulan data
## py-list | List dalam-dalam | Method list, slicing, dan comprehension. | 18 | py-data,py-intro
List sudah dikenalkan di materi pertama. Sekarang method lengkapnya: menambah, menyisipkan, mengambil, menghapus, dan mengurutkan.

```python
menu = ["Teh", "Nasi"]
menu.append("Kopi")
menu.insert(0, "Air")
print(menu)
print(menu.pop())
print(menu)
menu.sort()
print(menu)
```
```out
['Air', 'Teh', 'Nasi', 'Kopi']
Kopi
['Air', 'Teh', 'Nasi']
['Air', 'Nasi', 'Teh']
```
: insert :: Menyisipkan nilai pada posisi tertentu.
: pop :: Mengambil nilai terakhir (atau posisi tertentu) dan mengembalikannya.
: sort :: Mengurutkan list di tempat. Tambah reverse=True untuk urutan terbalik.
: remove :: Menghapus nilai berdasarkan isinya, bukan posisinya.

### Slicing dan comprehension
```python
menu = ["Nasi", "Teh", "Kopi", "Susu", "Roti"]
print(menu[:2])
print(menu[2:])
print(menu[::-1])
```
```out
['Nasi', 'Teh']
['Kopi', 'Susu', 'Roti']
['Roti', 'Susu', 'Kopi', 'Teh', 'Nasi']
```

```python
harga = [10000, 5000, 4000]
diskon = [h * 9 // 10 for h in harga]
print(diskon)
nama_panjang = [m for m in ["Nasi", "Teh", "Kopi"] if len(m) > 3]
print(nama_panjang)
```
```out
[9000, 4500, 3600]
['Nasi', 'Kopi']
```
: List comprehension :: Membuat list baru dengan pola `hasil for item in kumpulan if syarat`. Baris if-nya boleh dilewati.
: len :: Panjang list, misalnya len(menu) adalah 5.

> sort() mengubah list itu sendiri. sorted(menu) membuat list baru yang sudah terurut dan membiarkan aslinya utuh — perbedaannya penting saat list asli masih dibutuhkan.

?? py-list-compr | isi | Semua huruf besar | 25
Lengkapi comprehension ini supaya setiap nama menu menjadi huruf besar.
```start
menu = ["Nasi", "Teh"]
besar = [x.___() for x in menu]
print(besar)
```
```solve
menu = ["Nasi", "Teh"]
besar = [x.upper() for x in menu]
print(besar)
```
~ [x.upper() for x in menu] :: upper mengubah setiap nama
* Method teks untuk huruf besar adalah upper.

?? py-list-urut | perbaiki | Urutan yang terbalik | 20
Daftar harus terurut A ke Z, tetapi kode ini justru mengurutkannya terbalik. Perbaiki baris sort-nya.
```start
menu = ["Teh", "Nasi", "Kopi"]
menu.sort(reverse=True)
print(menu)
```
```solve
menu = ["Teh", "Nasi", "Kopi"]
menu.sort()
print(menu)
```
~ menu.sort() :: Urut dari A ke Z
!~ reverse=True :: Tidak lagi terbalik
* reverse=True yang membuatnya terbalik. Hapus bagian itu.

## py-kamus | Dictionary dan set | Pasangan kunci-nilai dan himpunan. | 18 | py-data,py-collections
**Dictionary** menyimpan pasangan kunci dan nilai: nama menu sebagai kunci, harganya sebagai nilai. Berbeda dengan list yang dicari lewat nomor, dictionary dicari lewat nama.

```python
menu = {"Nasi": 10000, "Teh": 5000}
print(menu["Nasi"])
menu["Kopi"] = 4000
print(menu.get("Susu", 0))
print("Teh" in menu)
```
```out
10000
0
True
```
: Kunci :: Nama pencari nilai, biasanya teks.
: Nilai :: Isi yang tersimpan untuk satu kunci.
: get :: Mengambil nilai dengan cadangan bila kunci tidak ada, agar tidak galat KeyError.
: in :: Memeriksa apakah sebuah kunci ada di dictionary.

### Berulang melewati isi dictionary
```python
menu = {"Nasi": 10000, "Teh": 5000, "Kopi": 4000}
stok = {"Nasi": 10, "Teh": 25}
for nama, jumlah in stok.items():
    print(nama, jumlah)
menu_besar = {nama.upper(): harga for nama, harga in menu.items()}
print(menu_besar)
```
```out
Nasi 10
Teh 25
{'NASI': 10000, 'TEH': 5000, 'KOPI': 4000}
```
: items :: Pasangan (kunci, nilai) untuk berulang dua-duanya.
: keys() dan values() :: Semua kunci saja, atau semua nilai saja.
: Dictionary comprehension :: Seperti list comprehension, tetapi hasilnya pasangan kunci-nilai.

?? py-kamus-hitung | isi | Menghitung belanjaan | 30
Lengkapi baris penghitung supaya satu barang yang sama terhitung berkali-kali. Kuncinya adalah get dengan cadangan 0.
```start
belanja = ["Nasi", "Teh", "Nasi"]
stok = {}
for barang in belanja:
    stok[barang] = stok.___(barang, 0) + 1
print(stok)
```
```solve
belanja = ["Nasi", "Teh", "Nasi"]
stok = {}
for barang in belanja:
    stok[barang] = stok.get(barang, 0) + 1
print(stok)
```
~ stok.get(barang, 0) + 1 :: get memberi 0 untuk kunci baru
* Method yang mengambil dengan nilai cadangan adalah get.

?? py-kamus-buat | tulis | Membangun menu | 25
Buat dictionary menu mulai dari Nasi 10000 dan Teh 5000, lalu tambahkan Kopi 4000 dengan kurung siku.
```start
# Tulis kodemu di bawah ini
```
```solve
menu = {"Nasi": 10000, "Teh": 5000}
menu["Kopi"] = 4000
print(menu)
```
~ "Nasi": 10000 :: Dictionary diawali pasangan kunci-nilai
~ menu["Kopi"] = 4000 :: Kunci baru ditambah dengan kurung siku
* Tulis pasangan di dalam kurung kurawal, pisahkan dengan koma.

## py-tuple | Tuple, set, dan urutan | Data tetap, himpunan unik, dan sorted. | 15 | py-data,py-collections
**Tuple** adalah saudara list yang tidak bisa diubah setelah dibuat. **Set** adalah kumpulan nilai unik yang urutannya tidak dijaga.

```python
ukuran = ("besar", 42)
jenis, angka = ukuran
print(jenis, angka)
print(len(ukuran))
```
```out
besar 42
2
```
: Tuple :: Kumpulan nilai tetap; ditulis dengan ( ), isinya tidak bisa diganti.
: Unpacking :: Membongkar tuple menjadi beberapa variabel dalam satu baris.

```python
pesanan = ["Nasi", "Teh", "Nasi", "Kopi", "Teh"]
unik = set(pesanan)
print(sorted(unik))
print("Teh" in unik)
menu_a = {"Nasi", "Teh"}
menu_b = {"Teh", "Kopi"}
print(sorted(menu_a & menu_b))
print(sorted(menu_a | menu_b))
```
```out
['Kopi', 'Nasi', 'Teh']
True
['Teh']
['Kopi', 'Nasi', 'Teh']
```
: set :: Kumpulan nilai unik yang tidak terurut.
: & :: Irisan: hanya yang ada di kedua himpunan.
: | :: Gabungan: yang ada di salah satu himpunan.
: sorted :: Membuat list terurut dari kumpulan apa pun, termasuk set.

> Tuple satu unsur ditulis dengan koma di belakangnya: ("satu",) — karena ("satu") hanyalah teks biasa di dalam kurung.

?? py-tuple-bongkar | isi | Bongkar pasang | 20
Lengkapi unpacking ini supaya unsur kedua masuk ke variabel kota.
```start
data = ("Sabrina", "Bandung")
nama, ___ = data
print(nama, kota)
```
```solve
data = ("Sabrina", "Bandung")
nama, kota = data
print(nama, kota)
```
~ nama, kota = data :: Unsur kedua bernama kota
* Nama variabel kedua mengikuti urutan isi tuple.

?? py-tuple-unik | tulis | Menu tanpa dobel | 25
Ubah list pesanan yang ada dobelnya menjadi set, lalu cetak hasilnya yang sudah terurut dengan sorted.
```start
pesanan = ["Nasi", "Teh", "Nasi", "Kopi", "Teh"]
# Tulis kodemu di bawah ini
```
```solve
pesanan = ["Nasi", "Teh", "Nasi", "Kopi", "Teh"]
unik = set(pesanan)
print(sorted(unik))
```
~ set(pesanan) :: set membuang nilai dobel
~ sorted(unik) :: Hasil set diurutkan agar mudah dibaca
* set() membuat himpunan unik dari list apa pun.

# Fungsi dan modul
## py-fungsi | Fungsi yang fleksibel | Argumen default, *args, **kwargs, dan lambda. | 18 | py-control,py-typing
Fungsi dari materi pertama bisa dibuat lebih lentur: parameter boleh punya nilai bawaan, jumlah masukan boleh berubah-ubah, dan fungsi kecil bisa ditulis satu baris dengan lambda.

```python
def sapa(nama="tamu", salam="Halo"):
    return f"{salam}, {nama}!"

print(sapa())
print(sapa("Sabrina"))
print(sapa(salam="Selamat pagi", nama="Budi"))
```
```out
Halo, tamu!
Halo, Sabrina!
Selamat pagi, Budi!
```
: Argumen default :: Nilai bawaan bila pemanggil tidak memberi masukan untuk parameter itu.
: Argumen kata kunci :: Memanggil dengan menyebut nama parameter, misalnya sapa(salam="Hai") — urutannya bebas.
: *args :: Menampung banyak nilai posisi menjadi tuple bernama args.
: **kwargs :: Menampung banyak nilai kata kunci menjadi dictionary bernama kwargs.

```banding python
def tambah(item, keranjang=[]):
    keranjang.append(item)
    return keranjang

print(tambah("Nasi"))
print(tambah("Teh"))
---
def tambah(item, keranjang=None):
    if keranjang is None:
        keranjang = []
    keranjang.append(item)
    return keranjang

print(tambah("Nasi"))
print(tambah("Teh"))
---
Daftar bawaan dibuat sekali dan dipakai bersama semua panggilan, jadi panggilan kedua ikut membawa isi panggilan pertama. Memakai None lalu menggantinya dengan daftar baru di dalam fungsi membuat setiap panggilan mulai dari bersih.
```

### lambda dan sum
```python
def total(*harga):
    return sum(harga)

print(total(10000, 5000, 4000))
keras = lambda nama: nama.upper()
print(keras("sabrina"))
```
```out
19000
SABRINA
```
: lambda :: Fungsi satu baris tanpa nama, cocok untuk operasi kecil.
: sum :: Menjumlahkan semua nilai di dalam kumpulan.

?? py-fungsi-default | isi | Pajak bawaan | 20
Lengkapi nilai bawaan pajaknya 0.1 supaya pembeli cukup memberi harga saja.
```start
def total(harga, pajak=___):
    return harga + harga * pajak

print(total(10000))
```
```solve
def total(harga, pajak=0.1):
    return harga + harga * pajak

print(total(10000))
```
~ pajak=0.1 :: Nilai bawaan pajak sepuluh persen
* Isi kotak kosong dengan 0.1.

?? py-fungsi-lambda | ganti | Fungsi satu baris | 20
Ganti definisi fungsi dua_kali memakai def dengan lambda satu baris.
```start
def dua_kali(x):
    return x * 2

print(dua_kali(21))
```
```solve
dua_kali = lambda x: x * 2

print(dua_kali(21))
```
~ lambda x: x * 2 :: lambda membuat fungsi singkat
!~ def dua_kali :: Bentuk def lama sudah diganti
* lambda diikuti parameter, titik dua, lalu ungkapan hasilnya.

## py-modul | Modul dan paket | import, from import, dan berkas buatan sendiri. | 15 | py-modules,py-fungsi
**Modul** adalah berkas Python yang isinya dipakai berkas lain. Pustaka standar penuh modul siap pakai; program besarmu sendiri pada akhirnya menjadi banyak modul.

```python
import math

print(math.sqrt(144))
print(math.ceil(3.2))
```
```out
12.0
4
```

```python
from math import sqrt, ceil
from math import floor as bawah

print(sqrt(81))
print(ceil(2.1), bawah(2.9))
```
```out
9.0
3 2
```
: import nama :: Memuat seluruh modul; namanya tetap dipakai di depan, misalnya math.sqrt.
: from nama import fungsi :: Mengambil fungsi tertentu saja; dipakai tanpa awalan modul.
: as alias :: Nama panggilan lain untuk modul atau fungsi yang sama.

### Modul buatan sendiri dan pagar main
Berkas helper.py berisi satu fungsi, lalu berkas utama memakainya dengan from helper import sapa. Keduanya harus berada dalam satu folder.

```python
print("Nama modul ini:", __name__)

if __name__ == "__main__":
    print("Jalan langsung sebagai program.")
```
```out
Nama modul ini: __main__
Jalan langsung sebagai program.
```
: __name__ :: Nama berkas ini: "__main__" bila dijalankan langsung, nama modul bila diimpor.
: dir() :: Daftar nama di dalam modul, misalnya dir(math).

> Pagar if __name__ == "__main__": membuat kode utama hanya berjalan saat berkas dijalankan langsung, bukan saat diimpor sebagai modul oleh berkas lain.

?? py-modul-akar | isi | Mengimpor math | 20
Lengkapi impor modulnya supaya math.sqrt bisa dipakai.
```start
___ math

print(math.sqrt(144))
```
```solve
import math

print(math.sqrt(144))
```
~ import math :: Memuat modul math
* Kata kunci untuk memuat modul adalah import.

?? py-modul-perbaiki | perbaiki | Nama fungsi yang tertukar | 20
Modul math tidak mengenal nama akar. Perbaiki impornya dan pemakaiannya menjadi nama aslinya sqrt.
```start
from math import akar

print(akar(144))
```
```solve
from math import sqrt

print(sqrt(144))
```
~ from math import sqrt :: Nama asli fungsi akar di math
!~ import akar :: Nama akar tidak ada di modul math
* Di math, akar kuadrat adalah fungsi sqrt.

# Berkas dan data
## py-berkas | Baca dan tulis berkas | Membuka file dengan with, pathlib, dan JSON. | 18 | py-io,py-pathlib,py-json
Program yang hanya hidup di layar kehilangan hasilnya saat ditutup. **Berkas** membuat data bertahan: catatan, daftar menu, dan hasil hitungan bisa dibaca lagi kapan saja.

```python
with open("catatan.txt", "w") as berkas:
    berkas.write("Belanja: nasi, teh\n")

with open("catatan.txt") as berkas:
    isi = berkas.read()
print(isi.strip())
```
```out
Belanja: nasi, teh
```
: open :: Membuka berkas dengan mode. Tanpa mode berarti mode baca "r".
: with :: Berkas ditutup otomatis di akhir blok, walau ada galat di tengahnya.
: "w" :: Mode tulis. Berkas lama ditimpa isinya.
: "a" :: Mode tambah. Isi baru disambung di akhir berkas.
: read :: Membaca seluruh isi berkas menjadi satu teks.

### pathlib dan JSON
```python
import json
from pathlib import Path

menu = {"Nasi": 10000, "Teh": 5000}
Path("menu.json").write_text(json.dumps(menu, indent=2))
data = json.loads(Path("menu.json").read_text())
print(data["Teh"])
```
```out
5000
```
: Path :: Berkas sebagai objek dengan method siap pakai, seperti read_text dan write_text.
: json.dumps :: Mengubah dictionary menjadi teks JSON.
: json.loads :: Mengubah teks JSON menjadi dictionary.
: indent=2 :: Membuat JSON terformat rapi agar mudah dibaca manusia.

> JSON (JavaScript Object Notation) adalah format teks standar untuk bertukar data: dictionary menjadi objek, list menjadi array, teks tetap teks. Hampir semua bahasa bisa membacanya.

?? py-berkas-tulis | isi | Mode tulis | 25
Lengkapi mode berkasnya supaya catatan.txt ditulis, bukan dibaca.
```start
with open("catatan.txt", "___") as berkas:
    berkas.write("Belanja: nasi, teh\n")
```
```solve
with open("catatan.txt", "w") as berkas:
    berkas.write("Belanja: nasi, teh\n")
```
~ open("catatan.txt", "w") :: Mode w untuk menulis
* Satu huruf w artinya write: menimpa isi berkas.

?? py-berkas-json | tulis | Simpan menu sebagai JSON | 30
Impor json dan pathlib, buat dictionary menu, lalu tulis ke menu.json memakai json.dump di dalam blok with.
```start
# Tulis kodemu di bawah ini
```
```solve
import json
from pathlib import Path

menu = {"Nasi": 10000, "Teh": 5000}
with open("menu.json", "w") as berkas:
    json.dump(menu, berkas)
print(Path("menu.json").exists())
```
~ import json :: Modul json dimuat
~ json.dump(menu, berkas) :: dump menulis dictionary langsung ke berkas
* json.dump mengambil data dan berkas tujuannya, beda dengan dumps yang hanya menghasilkan teks.

# Galat dan objek
## py-galat | Menangani galat | try, except, finally, dan raise. | 15 | py-errors
Galat saat program berjalan disebut **exception**. Tanpa penangkap, program langsung berhenti. Dengan try dan except, program bisa pulih dengan cara yang masuk akal.

```python
teks = "42"
try:
    angka = int(teks)
    hasil = 100 // angka
    print("Hasil:", hasil)
except ZeroDivisionError:
    print("Tidak bisa membagi dengan nol.")
except ValueError:
    print("Teksnya bukan angka.")
```
```out
Hasil: 2
```
: try :: Blok yang dicoba. Galat di dalamnya ditangkap.
: except :: Penangkap galat tertentu. Sebut jenis galatnya sebisa mungkin.
: finally :: Berjalan selalu sesudahnya, cocok untuk membersihkan atau menutup.

### Membuat galat sendiri dengan raise
```python
def bagi(a, b):
    if b == 0:
        raise ValueError("Pembagi tidak boleh nol.")
    return a // b

try:
    print(bagi(10, 0))
except ValueError as galat:
    print("Galat:", galat)
```
```out
Galat: Pembagi tidak boleh nol.
```
: raise :: Melempar galat secara sengaja dengan pesan.
: as galat :: Menangkap objek galatnya agar pesannya bisa dibaca.

! NameError: name 'x' is not defined | Nama itu belum pernah dibuat. | Salah eja, atau variabel belum diberi nilai sebelum dipakai. | Periksa ejaan dan baris pembuatannya.
! ZeroDivisionError: division by zero | Membagi dengan nol. | Pembagi bernilai 0 tanpa diperiksa. | Periksa syaratnya dulu, atau tangkap galatnya.
! IndentationError: expected an indented block | Bloknya belum menjorok. | Baris di bawah if atau for tidak memakai indentasi. | Samakan indentasinya: empat spasi untuk satu tingkat.
! TypeError: unsupported operand type(s) for +: 'int' and 'str' | Menambah angka dan teks. | Operator + hanya untuk jenis yang sama. | Samakan jenisnya dengan int() atau str().

?? py-galat-tangkap | isi | Tangkap bagi nol | 25
Lengkapi jenis galatnya supaya pembagian dengan nol tertangkap dengan sopan.
```start
angka = 0
try:
    print(100 // angka)
except ___:
    print("Tidak bisa membagi dengan nol.")
```
```solve
angka = 0
try:
    print(100 // angka)
except ZeroDivisionError:
    print("Tidak bisa membagi dengan nol.")
```
~ except ZeroDivisionError: :: Jenis galat bagi nol
* Nama galatnya persis seperti pesan yang biasa muncul di layar.

?? py-galat-perbaiki | perbaiki | Galat yang salah tangkap | 25
Program ini mengubah teks menjadi angka, tetapi galatnya ditangkap dengan jenis yang salah. Perbaiki jenisnya.
```start
teks = "bukan angka"
try:
    angka = int(teks)
    print(angka)
except TypeError:
    print("Teksnya bukan angka.")
```
```solve
teks = "bukan angka"
try:
    angka = int(teks)
    print(angka)
except ValueError:
    print("Teksnya bukan angka.")
```
~ except ValueError: :: ValueError adalah galat ubah teks ke angka
!~ except TypeError: :: TypeError tidak akan pernah terjadi di sini
* int() pada teks yang bukan angka melempar ValueError, bukan TypeError.

## py-kelas | Kelas dan objek | Membuat tipe sendiri dengan pewarisan. | 20 | py-classes
List, dictionary, dan teks adalah tipe bawaan. **Kelas** membuat tipe sendiri: mengelompokkan data dan perilakunya dalam satu cetak biru.

```python
class Produk:
    def __init__(self, nama, harga):
        self.nama = nama
        self.harga = harga

    def label(self):
        return f"{self.nama} - Rp{self.harga}"

p = Produk("Nasi", 10000)
print(p.label())
print(p.nama)
```
```out
Nasi - Rp10000
Nasi
```
: class :: Cetak biru untuk membuat banyak objek sejenis.
: __init__ :: Konstruktor; berjalan otomatis saat objek dibuat dari kelas.
: self :: Objek itu sendiri; parameter pertama semua method wajib ada.
: Atribut :: Nilai yang disimpan pada objek, dipanggil dengan p.nama.

### Pewarisan
```python
class Hewan:
    def __init__(self, nama):
        self.nama = nama

    def sapa(self):
        return f"Halo, aku {self.nama}."

class Kucing(Hewan):
    def suara(self):
        return "Meong"

k = Kucing("Momo")
print(k.sapa())
print(k.suara())
```
```out
Halo, aku Momo.
Meong
```
: Pewarisan :: Kelas anak memakai ulang method kelas induk, lalu menambah atau mengubahnya.
: isinstance :: Memeriksa apakah sebuah objek termasuk kelas tertentu, misalnya isinstance(k, Hewan) menghasilkan True.

?? py-kelas-produk | tulis | Kelas produk | 30
Buat kelas Produk dengan __init__ berisi nama dan harga, atribut yang disimpan pada self, dan method label yang mengembalikan teks gabungan nama dan harga.
```start
# Tulis kodemu di bawah ini
```
```solve
class Produk:
    def __init__(self, nama, harga):
        self.nama = nama
        self.harga = harga

    def label(self):
        return f"{self.nama} - Rp{self.harga}"
```
~ class Produk: :: Kelas Produk dibuat
~ def __init__(self, nama, harga): :: Konstruktor menerima nama dan harga
~ self.nama = nama :: Nama disimpan sebagai atribut objek
* Method pertama selalu memakai self sebagai parameter pertama.

?? py-kelas-waris | isi | Suara kucing | 25
Lengkapi suara Kucing supaya mengembalikan teks Meong.
```start
class Hewan:
    def sapa(self):
        return "Halo."

class Kucing(Hewan):
    def suara(self):
        return ___

k = Kucing()
print(k.suara())
```
```solve
class Hewan:
    def sapa(self):
        return "Halo."

class Kucing(Hewan):
    def suara(self):
        return "Meong"

k = Kucing()
print(k.suara())
```
~ return "Meong" :: Suara kucingnya Meong
* Isi kotaknya dengan teks suara kucing di dalam kutip.

## py-generator | Iterator dan generator | yield dan expression yang hemat memori. | 15 | py-classes,py-data
List membuat semua nilai sekaligus di memori. **Generator** menghasilkan nilai satu per satu hanya saat dibutuhkan — hemat, dan bisa untuk deretan yang sangat panjang.

```python
def genap(sampai):
    angka = 0
    while angka <= sampai:
        if angka % 2 == 0:
            yield angka
        angka += 1

for n in genap(6):
    print(n)
```
```out
0
2
4
6
```

```python
kuadrat = (x * x for x in range(4))
print(list(kuadrat))
for i, nama in enumerate(["Nasi", "Teh"]):
    print(i, nama)
print(list(zip("abc", [1, 2, 3])))
```
```out
[0, 1, 4, 9]
0 Nasi
1 Teh
[('a', 1), ('b', 2), ('c', 3)]
```
: yield :: Mengembalikan satu nilai, lalu berhenti sementara sampai diminta lagi.
: Generator :: Fungsi yang memakai yield; ia adalah iterator yang menghasilkan nilai secara malas.
: Generator expression :: Seperti list comprehension, tetapi dalam ( ) dan tidak langsung jadi list.
: zip :: Memasangkan unsur dua kumpulan menjadi pasangan-pasangan.

?? py-generator-genap | tulis | Generator genap | 30
Tulis fungsi generator bernama genap yang menghasilkan angka genap dari 0 sampai parameter sampai memakai yield.
```start
# Tulis kodemu di bawah ini
```
```solve
def genap(sampai):
    angka = 0
    while angka <= sampai:
        if angka % 2 == 0:
            yield angka
        angka += 1
```
~ def genap(sampai): :: Fungsi generator bernama genap
~ yield angka :: Nilai dihasilkan satu per satu dengan yield
* Ganti return dengan yield di dalam perulangan.

?? py-generator-nomor | isi | Beri nomor urut | 20
Lengkapi perulangannya memakai enumerate agar setiap item ditemani nomor urutnya.
```start
menu = ["Nasi", "Teh"]
for nomor, item in ___(menu):
    print(nomor, item)
```
```solve
menu = ["Nasi", "Teh"]
for nomor, item in enumerate(menu):
    print(nomor, item)
```
~ enumerate(menu) :: enumerate memberi nomor urut
* Fungsi bawaan yang memasangkan indeks dengan isi adalah enumerate.

# Pustaka dan lingkungan
## py-pustaka | Kotak perkakas standar | Counter, random, datetime, dan pathlib. | 18 | py-stdlib,py-collections,py-random
Python datang dengan ratusan modul siap pakai. Empat yang paling sering dipakai sehari-hari adalah collections untuk menghitung, random untuk acak, datetime untuk tanggal, dan pathlib untuk berkas.

```python
from collections import Counter
import statistics

penjualan = ["Teh", "Nasi", "Teh", "Kopi", "Teh"]
print(Counter(penjualan).most_common(1))
print(statistics.mean([10, 20, 30]))
```
```out
[('Teh', 3)]
20
```

```python
import random
from datetime import date
from pathlib import Path

menu = ["Nasi", "Teh", "Kopi"]
print(random.choice(menu) in menu)
print(random.randint(1, 6) in range(1, 7))
print(date.today().year)
print(list(Path(".").glob("*.md")))
```
: Counter :: Menghitung kemunculan setiap nilai. most_common(1) mengambil yang terbanyak.
: random.choice :: Memilih satu nilai secara acak dari list.
: random.randint :: Bilangan bulat acak termasuk kedua ujungnya.
: datetime :: Tanggal dan waktu. date.today() mengambil tanggal hari ini.
: Path.glob :: Mencari berkas yang cocok dengan pola, misalnya semua berkas .md.

> Keluaran dari random selalu berbeda-beda. Bagian yang bisa dipastikan hanyalah jenis dan rentangnya, itulah yang ditunjukkan contoh di atas.

?? py-pustaka-acak | isi | Pilihan acak | 20
Lengkapi supaya program memilih satu menu secara acak.
```start
import random

menu = ["Nasi", "Teh", "Kopi"]
print(random.___(menu))
```
```solve
import random

menu = ["Nasi", "Teh", "Kopi"]
print(random.choice(menu))
```
~ random.choice(menu) :: choice memilih satu unsur acak
* Fungsi random untuk memilih unsur adalah choice.

?? py-pustaka-hitung | tulis | Hitung suara menu | 30
Impor Counter dari collections, hitung kemunculan dalam list suara, lalu cetak yang paling banyak muncul.
```start
suara = ["Teh", "Nasi", "Teh", "Kopi", "Teh"]
# Tulis kodemu di bawah ini
```
```solve
from collections import Counter

suara = ["Teh", "Nasi", "Teh", "Kopi", "Teh"]
print(Counter(suara).most_common(1))
```
~ from collections import Counter :: Counter diimpor dari collections
~ Counter(suara).most_common(1) :: Yang terbanyak dihitung dan dicetak
* Counter menghitung seluruh list; most_common(1) mengambil juara satunya.

## py-lingkungan | Lingkungan dan paket | venv, pip, dan requirements.txt. | 15 | py-venv
Program nyata membutuhkan pustaka pihak ketiga. Agar proyek tidak bertabrakan versinya, setiap proyek mendapat **lingkungan virtual** sendiri, dan paketnya dipasang dengan **pip**.

```bash
python -m venv lingkungan
source lingkungan/bin/activate
pip install requests
pip freeze > requirements.txt
```
Di Windows, aktifkan lingkungan dengan perintah lingkungan\Scripts\activate di Command Prompt.
: venv :: Membuat folder lingkungan terisolasi berisi Python dan pip sendiri.
: pip install :: Mengunduh dan memasang paket dari PyPI, repositori paket resmi Python.
: requirements.txt :: Daftar paket beserta versinya, agar proyek bisa dipasang ulang di komputer lain dengan pip install -r requirements.txt.
: python -m pip :: Cara aman memanggil pip lewat modulnya, misalnya python -m pip install -U pip untuk memperbarui pip.

> Tanpa lingkungan virtual, semua proyek berbagi satu tempat paket. Proyek A butuh versi lama dan proyek B butuh versi baru — di situlah venv menyelamatkanmu.

?? py-lingkungan-buat | isi | Buat lingkungan virtual | 20 | bash
Lengkapi perintahnya supaya lingkungan bernama lingkungan dibuat.
```start
python -m venv ___
```
```solve
python -m venv lingkungan
```
~ python -m venv lingkungan :: venv membuat folder lingkungan
* Setelah venv, tulis nama folder lingkungannya.

?? py-lingkungan-bekukan | ganti | Simpan daftar paket | 20 | bash
Ganti perintah pip list dengan perintah yang menulis seluruh daftar paket terpasang ke requirements.txt.
```start
pip list
```
```solve
pip freeze > requirements.txt
```
~ pip freeze > requirements.txt :: freeze menulis paket dan versinya ke berkas
!~ pip list :: Daftar di layar tidak tersimpan ke berkas
* freeze membekukan keadaan paket ke berkas teks.

## py-tipe | Anotasi tipe | Menulis tipe agar terbaca dan terperiksa. | 12 | py-typing
**Anotasi tipe** menempelkan jenis data pada variabel dan parameter. Program berjalan sama saja, tetapi manusia dan alat pemeriksa seperti mypy bisa menangkap kesalahan jenis sejak dini.

```python
def dua_kali(x: int) -> int:
    return x * 2

nama: str = "Sabrina"
harga: int = 10000
menu: list[str] = ["Nasi", "Teh"]
print(dua_kali(21), nama, harga, menu)
```
```out
42 Sabrina 10000 ['Nasi', 'Teh']
```

```python
def cari(nama: str) -> str | None:
    menu = ["Nasi", "Teh"]
    if nama in menu:
        return nama
    return None

print(cari("Teh"))
print(cari("Susu"))
```
```out
Teh
None
```
: Anotasi :: Tanda jenis setelah nama, misalnya nama: str.
: -> :: Jenis nilai yang dikembalikan fungsi, ditulis sebelum titik dua.
: list[str] :: List yang isinya teks. Bentuk umumnya list[int], dict[str, int].
: str | None :: Boleh teks, boleh juga None untuk menyatakan tidak ada hasil.

> Anotasi tidak mengubah jalannya program sama sekali. Nilai tambahnya dibaca manusia dan diperiksa alat sebelum program dijalankan — sehingga fungsi yang salah jenis ketahuan lebih dulu.

?? py-tipe-fungsi | isi | Tipe pengembalian | 20
Lengkapi tanda panahnya supaya jelas fungsi ini mengembalikan int.
```start
def dua_kali(x: int) ___ int:
    return x * 2
```
```solve
def dua_kali(x: int) -> int:
    return x * 2
```
~ -> int: :: Panah menuju tipe pengembalian
* Tanda panah ditulis strip lalu lebih besar.

?? py-tipe-data | tulis | Anotasi data menu | 25
Buat tiga variabel beranotasi: nama bertipe str, harga bertipe int 10000, dan menu bertipe list[str] berisi Nasi dan Teh.
```start
# Tulis kodemu di bawah ini
```
```solve
nama: str = "Sabrina"
harga: int = 10000
menu: list[str] = ["Nasi", "Teh"]
```
~ nama: str :: nama beranotasi str
~ harga: int :: harga beranotasi int
~ list[str] :: menu adalah list berisi teks
* Anotasi ditulis setelah nama variabel, sebelum tanda sama dengan.
