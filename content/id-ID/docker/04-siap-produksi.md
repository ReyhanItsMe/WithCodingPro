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
