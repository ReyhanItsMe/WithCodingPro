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
