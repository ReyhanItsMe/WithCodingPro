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
