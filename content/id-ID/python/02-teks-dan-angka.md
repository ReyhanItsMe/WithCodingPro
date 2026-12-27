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
