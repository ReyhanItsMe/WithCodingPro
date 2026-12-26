# Mulai dari sini
## dk-dasar | Membungkus aplikasi dengan Docker | Image, container, dan Dockerfile pertamamu. | 12 | dk-mulai,dk-dockerfile,dk-compose
**Docker** membungkus aplikasi beserta semua yang dibutuhkannya — kode, runtime, dan pustaka — menjadi satu paket bernama *image*. Paket yang sama berjalan di laptopmu, di server temanmu, dan di produksi, tanpa lagi ada kalimat “di tempatku bisa jalan”.

### Image dan container
: Image :: Cetak biru aplikasi yang sudah jadi dan tidak berubah. Anggap seperti foto instalasi programmu.
: Container :: Aplikasi yang sedang berjalan dari sebuah image. Satu image bisa melahirkan banyak container.
: Dockerfile :: Resep teks untuk membangun image: dari image dasar apa, file apa yang disalin, perintah apa yang dijalankan.

Image dasar biasanya sudah berisi runtime. Untuk aplikasi Python ada `python`, untuk Node.js ada `node`, dan untuk web statis ada `nginx`.

### Dockerfile pertamamu
```dockerfile
FROM python:3.13-slim
WORKDIR /app
COPY . .
CMD ["python", "app.py"]
```
: FROM :: Image dasar yang menjadi fondasi.
: WORKDIR :: Folder kerja di dalam container.
: COPY :: Menyalin file dari komputermu ke dalam image.
: CMD :: Perintah yang dijalankan saat container mulai.

Perhatikan urutannya: `COPY` yang berubah paling sering ditaruh di bawah, supaya image cepat dibangun ulang saat hanya kode yang berubah. Perintah pemasangan pustaka ditulis sebelum `COPY . .` dengan alasannya yang sama.

### Tiga perintah yang paling sering dipakai
```bash
docker build -t kedai-sabrina .
docker run -p 8000:8000 kedai-sabrina
docker ps
```
: docker build :: Membangun image dari Dockerfile. Tanda `-t` memberi nama image-nya.
: docker run :: Menjalankan container. Tanda `-p 8000:8000` meneruskan port 8000 di laptopmu ke port 8000 di container.
: docker ps :: Melihat container yang sedang berjalan.

> Container berhenti bukan berarti datanya hilang: file di dalam container ikut hilang saat container dibuang. Data penting disimpan di *volume* atau di database.

### Kalau aplikasinya banyak bagian?
Satu aplikasi nyata biasanya terdiri dari API, database, dan kadang antrian. Semua bagian itu ditulis sekali dalam berkas `docker-compose.yml`, lalu dijalankan bersama dengan satu perintah, `docker compose up`.

### Yang akan dipelajari lebih jauh
Versi lengkap materi ini akan membahas image dan layer, volume, jaringan antar-container, Compose untuk multi-layanan, dan cara menyiapkan image kecil yang aman untuk produksi. Materi pembuka ini cukup untuk membungkus dan menjalankan aplikasi pertamamu.

?? dk-dasar-jalan | isi | Menjalankan image | 20
Lengkapi perintah untuk menjalankan image bernama `hello-world` yang sudah ada.
```start
docker ___ hello-world
```
```solve
docker run hello-world
```
~ docker run hello-world :: run menjalankan image
* `run` artinya menjalankan container dari image.

?? dk-dasar-dasar | perbaiki | Memilih image dasar yang benar | 25
Aplikasi Kedai Sabrina ditulis dengan Python, tetapi Dockerfile di bawah ini memakai image Node.js. Perbaiki baris `FROM`-nya.
```start
FROM node:20-slim
WORKDIR /app
COPY . .
CMD ["python", "app.py"]
```
```solve
FROM python:3.13-slim
WORKDIR /app
COPY . .
CMD ["python", "app.py"]
```
~ FROM python:3.13-slim :: Image dasar Python
!~ node:20-slim :: Bukan image Node.js
* Image dasar menentukan bahasa dan runtime yang tersedia di dalam container.
