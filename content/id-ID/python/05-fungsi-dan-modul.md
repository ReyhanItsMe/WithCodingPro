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
