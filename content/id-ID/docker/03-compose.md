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
