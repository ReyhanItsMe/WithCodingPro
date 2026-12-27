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
