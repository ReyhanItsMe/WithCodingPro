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
