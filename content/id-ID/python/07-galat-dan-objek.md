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
