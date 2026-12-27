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
