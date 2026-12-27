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

# Compose
## dk-compose | Compose: depends_on dan healthcheck | Urutan layanan dan menunggu yang benar-benar siap. | 18 | dk-compose
Aplikasi nyata punya urutan ketergantungan: web butuh database yang **siap menerima koneksi**, bukan sekadar container yang sudah menyala. Compose menyediakan dua tingkat untuk itu.

```yaml
services:
  web:
    build: .
    depends_on:
      db:
        condition: service_healthy
    env_file:
      - .env
  db:
    image: postgres:16
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 3s
      retries: 5
```
: depends_on :: Urutan mulai saja; layanan disebut mulai lebih dulu, tetapi tanpa condition ia tidak menunggu apa pun di dalamnya.
: healthcheck :: Perintah pemeriksa kesehatan berkala di dalam container, misalnya pg_isready untuk Postgres.
: service_healthy :: Menunggu healthcheck lulus, bukan hanya container berjalan. Inilah penantian yang benar.
: env_file :: Membaca variabel lingkungan dari berkas .env, agar rahasia tidak tertanam di berkas Compose.

> depends_on tanpa condition adalah jebakan klasik: web mulai duluan, gagal terhubung, lalu crash. condition: service_healthy membuat web menunggu sampai database menjawab pemeriksanya.

?? dk-compose-sehat | isi | Tunggu sampai sehat | 25 | yaml
Lengkapi condition-nya supaya web menunggu healthcheck database lulus terlebih dahulu.
```start
services:
  web:
    build: .
    depends_on:
      db:
        condition: ___
```
```solve
services:
  web:
    build: .
    depends_on:
      db:
        condition: service_healthy
```
~ condition: service_healthy :: Menunggu sehat, bukan sekadar menyala
* Nama kondisinya persis service_healthy.

?? dk-compose-env | tulis | Variabel dari berkas | 20 | yaml
Tulis satu layanan web di Compose yang membaca variabel lingkungannya dari berkas .env.
```start
# Tulis kodemu di bawah ini
```
```solve
services:
  web:
    build: .
    env_file:
      - .env
```
~ env_file: :: Variabel dibaca dari berkas lingkungan
~ - .env :: Berkasnya bernama .env
* env_file adalah kunci di layanan, isinya daftar berkas.

## dk-profil | Profil Compose | Menjalankan sebagian layanan saja. | 12 | dk-compose
Tidak setiap hari kamu butuh semua layanan. **Profil** mengelompokkan layanan opsional — alat debug, penguji email, panel admin — agar hanya jalan saat diminta.

```yaml
services:
  web:
    build: .
  adminer:
    image: adminer:5
    profiles: ["debug"]
    ports:
      - "8081:8080"
```

```bash
docker compose up -d
docker compose --profile debug up -d
```
: profiles :: Daftar profil pemilik layanan ini. Tanpa diminta, layanan berprofil tidak ikut jalan.
: --profile debug :: Mengaktifkan profil debug untuk perintah ini. adminer ikut menyala.
: up -d biasa :: Hanya layanan tanpa profil yang jalan. Hari-hari biasa cukup ini.

?? dk-profil-tag | isi | Tandai profil debug | 20 | yaml
Lengkapi profilnya supaya adminer hanya menyala bersama profil debug.
```start
services:
  adminer:
    image: adminer:5
    profiles: ["___"]
```
```solve
services:
  adminer:
    image: adminer:5
    profiles: ["debug"]
```
~ profiles: ["debug"] :: Profilnya bernama debug
* Isi profilnya dengan teks debug di dalam kutip.

?? dk-profil-jalan | ganti | Nyalakan dengan profil | 20 | bash
Ubah perintah compose up ini supaya profil debug ikut diaktifkan.
```start
docker compose up -d
```
```solve
docker compose --profile debug up -d
```
~ --profile debug up :: Profil debug diaktifkan saat menyala
* Selipkan --profile debug sebelum kata up.

# Siap produksi
## dk-multi | Build multi-tahap | Image akhir kecil tanpa perkakas build. | 15 | dk-multi
Build sering butuh perkakas besar: kompiler, cache modul, kode sumber. Hasil akhirnya tidak. **Multi-stage build** membangun di panggung pertama, lalu hanya hasilnya yang disalin ke panggung terakhir yang ramping.

```dockerfile
FROM node:20-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
```
: AS builder :: Panggung pertama diberi nama builder agar bisa dirujuk.
: --from=builder :: Menyalin hanya hasil dari panggung builder. Kode sumber dan cache npm tidak ikut.
: Panggung akhir :: Image nginx yang kecil, hanya berisi hasil build.

> Hasilnya image jauh lebih kecil dan tidak membawa kode sumber maupun rahasia yang mungkin ikut ter-copy saat build tahap pertama.

?? dk-multi-from | isi | Salin dari panggung builder | 25
Lengkapi perintah COPY panggung akhirnya supaya menyalin dari builder.
```start
FROM nginx:alpine
COPY ___ /app/dist /usr/share/nginx/html
```
```solve
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
```
~ COPY --from=builder :: Hanya hasil build yang disalin
* Flagnya adalah --from=builder, menunjuk nama panggungnya.

?? dk-multi-tulis | tulis | Dua panggung | 30
Tulis Dockerfile dua tahap: panggung builder dari node:20-slim yang memasang paket dan menjalankan npm run build, lalu panggung akhir nginx:alpine yang menyalin hasil dari builder.
```start
# Tulis kodemu di bawah ini
```
```solve
FROM node:20-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
```
~ AS builder :: Panggung pertama diberi nama builder
~ --from=builder :: Hasil disalin dari panggung builder
~ npm run build :: Build dijalankan di panggung pertama
* Tahap akhir nginx tidak perlu npm sama sekali.

## dk-aman | Image yang aman dan kecil | User non-root dan base yang ramping. | 15 | dk-best,dk-dockerfile
Image yang bagus kecil dan tidak memberi kuasa berlebih. Dua kebiasaan sederhana mencapainya: base image ramping, dan aplikasi tidak berjalan sebagai root.

```banding dockerfile
FROM python:3.13-slim
COPY . .
CMD ["python", "app.py"]
---
FROM python:3.13-slim
RUN useradd --create-home sabrina
COPY --chown=sabrina:sabrina . .
USER sabrina
CMD ["python", "app.py"]
---
Pada versi pertama aplikasi berjalan sebagai root di dalam container; bila disusupi, penyerang memegang kuasa penuh. Menambah pengguna biasa, menyalin berkas sebagai miliknya dengan --chown, lalu USER sabrina membuat aplikasi hanya memegang apa yang dibutuhkannya.
```
: slim :: Image dasar ramping tanpa perkakas yang tidak perlu. alpine lebih kecil lagi, tetapi pustakanya berbeda.
: USER :: Pindah ke pengguna non-root sebelum CMD berjalan.
: --chown :: Menyalin berkas langsung sebagai milik pengguna aplikasi.

> Rahasia tidak pernah ditanam di image: ENV atau COPY berkas .env akan terlihat oleh siapa pun yang menarik image itu. Beri rahasia saat container jalan, lewat env_file atau secret manager.

?? dk-aman-user | isi | Turun menjadi non-root | 25
Pengguna sabrina sudah dibuat di baris atas. Lengkapi perintah USER-nya supaya aplikasi tidak lagi berjalan sebagai root.
```start
FROM python:3.13-slim
RUN useradd --create-home sabrina
COPY --chown=sabrina:sabrina . .
USER ___
CMD ["python", "app.py"]
```
```solve
FROM python:3.13-slim
RUN useradd --create-home sabrina
COPY --chown=sabrina:sabrina . .
USER sabrina
CMD ["python", "app.py"]
```
~ USER sabrina :: Aplikasi berjalan sebagai sabrina, bukan root
* Nama penggunanya sama dengan yang dibuat useradd.

?? dk-aman-rahasia | hapus | Kata sandi tertanam | 25
Dockerfile ini menanam kata sandi database ke dalam image. Hapus baris rahasianya.
```start
FROM python:3.13-slim
ENV DB_PASSWORD=rahasia123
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
~ FROM python:3.13-slim :: Image Python tetap dipakai
!~ DB_PASSWORD :: Kata sandi tidak lagi tertanam di image
* Baris ENV berisi kata sandi itulah yang harus dibuang.

## dk-periksa | Memeriksa container | inspect, stats, dan log yang sehat. | 12 | dk-mulai
Saat sesuatu terasa aneh, container menyimpan banyak petunjuk tentang dirinya. Tiga perintah ini menjawab sebagian besar pertanyaan pertama.

```bash
docker ps -a
docker inspect kedai
docker stats kedai
docker logs --tail 50 kedai
```
: ps -a :: Semua container, termasuk yang sudah berhenti dan penyebab berhentinya.
: inspect :: Seluruh metadata container dalam JSON: jaringan, volume, perintah, dan status kesehatan.
: stats :: Pemakaian CPU dan memori secara langsung. Container yang tak berujung memakan lebih dari batasnya akan terlihat di sini.
: logs --tail 50 :: Hanya 50 baris log terakhir, agar tidak banjir oleh log berbulan-bulan.

> Status health di keluaran docker ps adalah hasil healthcheck. Layer (starting), unhealthy, atau kosong memberi tahu tahap masalahnya tanpa perlu masuk ke container.

?? dk-periksa-inspect | isi | Lihat metadata container | 20 | bash
Lengkapi perintahnya untuk melihat seluruh metadata container kedai-sabrina.
```start
docker ___ kedai-sabrina
```
```solve
docker inspect kedai-sabrina
```
~ docker inspect kedai-sabrina :: inspect membuka metadata JSON container
* Perintah pemeriksa metadata adalah inspect.

?? dk-periksa-log | ganti | Log terakhir saja | 20 | bash
Ubah perintah logs ini supaya hanya 50 baris terakhir yang dicetak.
```start
docker logs kedai-sabrina
```
```solve
docker logs --tail 50 kedai-sabrina
```
~ --tail 50 :: Hanya 50 baris ekor log
* Flag --tail diikuti jumlah barisnya.

## dk-rilis | Merilis image | Tag versi, push ke registry, dan bangkit otomatis. | 15 | dk-mulai
Image yang sudah jadi perlu diberi nama versi, disimpan di registry, dan — untuk layanan yang selalu hidup — dibangunkan lagi otomatis bila mati.

```bash
docker build -t kedai:1.2.0 .
docker tag kedai:1.2.0 sabrina/kedai:1.2.0
docker push sabrina/kedai:1.2.0
docker pull sabrina/kedai:1.2.0
```
: Tag versi :: Label seperti kedai:1.2.0 membedakan rilis. latest hanyalah sebuah tag, bukan janji yang paling baru.
: Registry :: Gudang image seperti Docker Hub (sabrina/kedai) atau GitHub Container Registry.
: docker push dan pull :: Mengunggah dan mengunduh image dari registry dengan tag yang sama persis.

```yaml
services:
  web:
    image: sabrina/kedai:1.2.0
    restart: "unless-stopped"
```
: restart unless-stopped :: Container dibangunkan kembali setelah server reboot, kecuali memang kamu yang menghentikannya.
: Memperbarui rilis :: Tarik image baru lalu docker compose up -d; Compose mengganti container yang tag-nya berubah.

?? dk-rilis-tag | isi | Tag versi rilis | 20 | bash
Lengkapi tag build-nya dengan versi 1.2.0 untuk image kedai.
```start
docker build -t kedai:___ .
```
```solve
docker build -t kedai:1.2.0 .
```
~ kedai:1.2.0 :: Tag versinya 1.2.0
* Tulis nomor versinya setelah tanda titik dua.

?? dk-rilis-restart | tulis | Bangkit setelah reboot | 25 | yaml
Tulis satu layanan web di Compose yang memakai image sabrina/kedai:1.2.0 dan restart: "unless-stopped" agar bangkit otomatis setelah reboot.
```start
# Tulis kodemu di bawah ini
```
```solve
services:
  web:
    image: sabrina/kedai:1.2.0
    restart: "unless-stopped"
```
~ restart: "unless-stopped" :: Kebijakan bangkit otomatis kecuali dihentikan manual
~ sabrina/kedai:1.2.0 :: Image dari registry dengan tag versi
* Tulis restart di dalam layanan, nilainya unless-stopped dalam kutip.
