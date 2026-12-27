# Mendalami container
## dk-lapis | Image dan lapisnya | Cache build, .dockerignore, dan urutan perintah. | 15 | dk-dockerfile,dk-cache
Image dibangun dari **lapis** (layer). Setiap instruksi Dockerfile menghasilkan satu lapis di atas lapis sebelumnya. Memahami lapis adalah memahami mengapa build kadang cepat sekali dan kadang lambat.

```dockerfile
FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["python", "app.py"]
```
: Lapis :: Hasil setiap instruksi yang ditumpuk menjadi image.
: Cache build :: Lapis yang bahannya tidak berubah dipakai ulang apa adanya, tanpa menjalankan ulang perintahnya.
: .dockerignore :: Daftar berkas yang tidak dikirim ke proses build, ditulis dalam berkas .dockerignore satu folder dengan Dockerfile.

### Urutan adalah kecepatan
Perhatikan urutannya: daftar paket disalin dan dipasang **sebelum** seluruh kode disalin. Mengubah satu baris kode tidak lagi memicu pemasangan ulang semua paket.

```banding dockerfile
FROM python:3.13-slim
WORKDIR /app
COPY . .
RUN pip install -r requirements.txt
CMD ["python", "app.py"]
---
FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["python", "app.py"]
---
Pada urutan boros, setiap perubahan kode membuat COPY . . berubah, sehingga RUN pip install ikut diulang dari nol. Mendahulukan requirements.txt membuat pemasangan paket memakai cache selama daftar paketnya tidak berubah.
```

### Berkas yang tidak perlu ikut
```text
.git
__pycache__
*.pyc
venv
.env
```
Isi .dockerignore di atas membuat build lebih cepat dan konteks yang dikirim lebih kecil. Berkas .env juga tidak sepatutnya ikut masuk image final.

?? dk-lapis-urutan | perbaiki | Urutan yang boros | 25
Dockerfile ini menyalin seluruh kode sebelum memasang paket, sehingga setiap perubahan kode memasang ulang semuanya. Perbaiki urutannya: salin requirements.txt dan pasang paket, baru salin seluruh kode.
```start
FROM python:3.13-slim
WORKDIR /app
COPY . .
RUN pip install -r requirements.txt
CMD ["python", "app.py"]
```
```solve
FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["python", "app.py"]
```
~ COPY requirements.txt . :: Daftar paket disalin paling dulu
* Pindah COPY . . ke bawah RUN pip install, dan salin requirements.txt lebih dulu.

?? dk-lapis-ignore | tulis | Berkas yang diabaikan | 20
Tulis isi .dockerignore yang mengabaikan folder .git, node_modules, dan __pycache__.
```start
# Tulis daftar berkas yang diabaikan di bawah ini
```
```solve
.git
node_modules
__pycache__
```
~ .git :: Folder git tidak ikut build
~ node_modules :: Pustaka lokal tidak ikut build
* Satu nama berkas per baris di berkas .dockerignore.

## dk-siklus | Siklus hidup container | run, ps, logs, exec, stop, dan rm. | 15 | dk-container,dk-mulai
Container lahir saat dijalankan, bekerja, lalu berhenti. Memahami siklus ini membuatmu bisa memeriksa dan membersihkannya tanpa takut.

```bash
docker run -d --name kedai kedai-sabrina
docker ps
docker logs kedai
docker exec -it kedai sh
docker stop kedai
docker rm kedai
```
: -d :: Mode detached: container berjalan di latar belakang.
: --name :: Memberi nama agar mudah dirujuk, daripada id acak.
: ps :: Melihat container yang berjalan. Tambah -a untuk yang sudah berhenti juga.
: logs :: Mencetak keluaran container, seperti isi layar aplikasimu.
: exec :: Menjalankan perintah di dalam container yang sedang berjalan.
: stop :: Menghentikan dengan bersih, memberi aplikasi kesempatan menutup.
: rm :: Menghapus container yang sudah berhenti beserta lapisan tulisnya.

> stop berbeda dengan kill: stop mengirim sinyal berhenti yang sopan dan menunggu, kill langsung mematikan. Pakai stop kecuali keadaan darurat.

?? dk-siklus-log | isi | Intip isi log | 20 | bash
Lengkapi perintahnya untuk melihat log container bernama kedai-sabrina.
```start
docker ___ kedai-sabrina
```
```solve
docker logs kedai-sabrina
```
~ docker logs kedai-sabrina :: logs mencetak keluaran container
* Perintah untuk melihat keluaran container adalah logs.

?? dk-siklus-stop | ganti | Berhenti dengan bersih | 20 | bash
Ganti perintah kasar ini dengan perintah berhenti bersih untuk container kedai-sabrina.
```start
docker kill kedai-sabrina
```
```solve
docker stop kedai-sabrina
```
~ docker stop kedai-sabrina :: stop menghentikan dengan bersih
!~ docker kill :: kill mematikan tanpa memberi kesempatan menutup
* stop mengirim sinyal berhenti yang sopan ke aplikasi.

## dk-volume | Data yang bertahan | Volume, bind mount, dan tmpfs. | 15 | dk-volumes
Container bersifat sekali pakai: lapisan tulisnya ikut hilang saat container dihapus. Data penting — database, unggahan pengguna, catatan — disimpan di **volume**, rumah permanen di luar container.

```bash
docker run -d --name kedai -v data-kedai:/app/data kedai-sabrina
docker volume ls
```
: Volume :: Folder khusus yang dikelola Docker, bertahan walau container dibuang dan diganti.
: docker volume ls :: Melihat semua volume yang ada di mesinmu.

Di Compose, volume dideklarasikan sekali lalu dipasang ke layanan yang membutuhkannya:

```yaml
services:
  web:
    build: .
    volumes:
      - data:/app/data
volumes:
  data:
```
: Deklarasi volumes :: Bagian volumes di bawah services adalah daftar volume yang dikenal proyek ini.
: Pemasangan - data:/app/data :: Volume bernama data dipasang ke folder /app/data di dalam container.

### Tiga cara menyimpan data
- **Volume**: dikelola Docker, cocok untuk database dan data produksi. Pinjaman: data tidak tercampur folder laptopmu.
- **Bind mount**: folder laptop dipasang langsung, misalnya -v ./src:/app/src. Cocok saat pengembangan karena perubahan langsung terlihat.
- **tmpfs**: hanya di memori, seperti --tmpfs /tmp. Paling cepat, tetapi hilang total saat container berhenti.

?? dk-volume-pasangan | isi | Pasang volume bernama | 25 | bash
Lengkapi perintah run ini supaya volume bernama data dipasang ke /app/data.
```start
docker run -d -v ___:/app/data kedai-sabrina
```
```solve
docker run -d -v data:/app/data kedai-sabrina
```
~ -v data:/app/data :: Volume data dipasang ke /app/data
* Nama volumenya adalah data, tepat sebelum tanda titik dua.

?? dk-volume-compose | tulis | Volume di Compose | 25 | yaml
Tulis berkas Compose dengan satu layanan web yang memasang volume bernama data ke /app/data, dan deklarasikan volumenya.
```start
# Tulis kodemu di bawah ini
```
```solve
services:
  web:
    build: .
    volumes:
      - data:/app/data
volumes:
  data:
```
~ - data:/app/data :: Volume dipasang pada folder data aplikasi
~ volumes: :: Volume dideklarasikan di berkas
* Ada dua bagian volumes: yang dipasang di layanan, dan yang dideklarasikan di bawah.

## dk-jaringan | Container saling bicara | Jaringan bridge dan nama DNS. | 15 | dk-network
Di laptop, semua berjalan di komputer yang sama. Di Docker, tiap container punya jaringan sendiri — tetapi Docker memberi mereka cara saling menemukan: **nama container adalah alamatnya**.

```bash
docker run -d --name db postgres:16
docker run -d --name web -e DATABASE_URL=postgres://db:5432/kedai kedai-sabrina
```
: Jaringan bridge :: Jaringan bawaan tempat container-container saling mengenal lewat nama.
: Nama sebagai DNS :: Di contoh ini, web mencapai database lewat alamat db, bukan localhost.
: localhost di dalam container :: menunjuk ke container itu sendiri, bukan ke tetangganya. Inilah kesalahan paling sering saat memindahkan aplikasi ke Docker.

```bash
docker run -d -p 8080:80 --name web web-statis
```
: Publish port -p 8080:80 :: Port 8080 di laptop diteruskan ke port 80 di container.
: expose :: Membuka port hanya untuk sesama container di jaringan yang sama, tanpa meneruskannya ke laptop.

Di Compose semua layanan otomatis satu jaringan dan saling mengenal lewat nama layanannya — tidak perlu pengaturan jaringan manual untuk kasus umum.

?? dk-jaringan-port | isi | Teruskan port | 20 | bash
Lengkapi penerusan portnya: port 8000 di laptop menuju port 8000 di container.
```start
docker run -d -p ___:8000 kedai-sabrina
```
```solve
docker run -d -p 8000:8000 kedai-sabrina
```
~ -p 8000:8000 :: 8000 di laptop ke 8000 di container
* Tulis port laptopnya di sisi kiri tanda titik dua.

?? dk-jaringan-host | perbaiki | Host yang salah alamat | 25 | yaml
Di dalam container, localhost menunjuk ke container web sendiri, bukan ke database. Perbaiki alamat databasenya menjadi nama layanan database, yaitu db.
```start
services:
  web:
    build: .
    environment:
      - DATABASE_URL=postgres://localhost:5432/kedai
  db:
    image: postgres:16
```
```solve
services:
  web:
    build: .
    environment:
      - DATABASE_URL=postgres://db:5432/kedai
  db:
    image: postgres:16
```
~ postgres://db:5432 :: Nama layanan db adalah alamatnya
!~ @localhost :: localhost di dalam container menunjuk dirinya sendiri
!~ ://localhost:5432 :: Bukan lagi localhost
* Di jaringan Compose, nama layanan berfungsi sebagai nama host.
