# Proyek
## cl-laporan | Proyek: laporan dari catatan server | Menggabungkan grep, awk, dan sort menjadi satu skrip. | 20 | cl-awk-man,cl-bash,cl-shellguide
Kamu akan membuat `laporan.sh` yang membaca dua file catatan lalu menampilkan ringkasannya. Skrip seperti ini benar-benar dipakai untuk memeriksa server setiap pagi.
### 1. Data untuk dicoba
Buat folder dan dua file ini:
```text
server.log
2026-12-24 08:01:12 INFO masuk sabrina
2026-12-24 08:03:40 ERROR pembayaran gagal QR-17
2026-12-24 08:04:02 INFO pesanan 101 dibuat
2026-12-24 08:09:55 WARN stok kopi susu habis
2026-12-24 08:11:31 ERROR printer tidak merespons
2026-12-24 08:15:08 INFO pesanan 102 dibuat
2026-12-24 08:20:47 ERROR pembayaran gagal QR-22

akses.log
10.0.0.5 GET /menu 200
10.0.0.8 GET /menu 200
10.0.0.5 POST /pesanan 201
10.0.0.9 GET /admin 403
10.0.0.5 GET /menu 200
10.0.0.9 GET /admin 403
10.0.0.9 GET /login 200
10.0.0.8 GET /foto/kopi.jpg 404
```
Baris nama file dan baris kosong jangan ikut disalin.
### 2. Uji setiap bagian di terminal
```bash
awk '{ jumlah[$3]++ } END { for (j in jumlah) print j, jumlah[j] }' server.log | sort
```
```out
ERROR 3
INFO 3
WARN 1
```
Baru dipindahkan ke skrip setelah hasilnya benar.
### 3. Skrip lengkapnya
```bash
#!/usr/bin/env bash
# Ringkasan server.log dan akses.log
set -euo pipefail

folder="${1:-.}"
log="$folder/server.log"
akses="$folder/akses.log"

gagal() { echo "Galat: $*" >&2; exit 1; }
[[ -f $log ]] || gagal "$log tidak ada"

echo "Laporan $(date +%F)"
echo
echo "Menurut jenis:"
awk '{ jumlah[$3]++ } END { for (j in jumlah) printf "  %-6s %d\n", j, jumlah[j] }' "$log" | sort

echo
echo "Galat terbaru:"
{ grep ERROR "$log" || true; } | tail -n 2 | cut -d ' ' -f 2,4- | sed 's/^/  /'

if [[ -f $akses ]]; then
  echo
  echo "Ditolak atau hilang:"
  awk '$4 >= 400 { print "  " $1, $3, $4 }' "$akses" | sort | uniq -c
fi
```
### 4. Jalankan
```bash
./laporan.sh
```
```out
Laporan 2026-12-24

Menurut jenis:
  ERROR  3
  INFO   3
  WARN   1

Galat terbaru:
  08:11:31 printer tidak merespons
  08:20:47 pembayaran gagal QR-22

Ditolak atau hilang:
      1   10.0.0.8 /foto/kopi.jpg 404
      2   10.0.0.9 /admin 403
```
Alamat `10.0.0.9` dua kali mencoba membuka `/admin`. Itu yang perlu kamu perhatikan.
### 5. Saat ada yang salah
```bash
./laporan.sh folder-lain
echo "Status: $?"
```
```out
Galat: folder-lain/server.log tidak ada
Status: 1
```
### Yang membuatnya baik
- Folder boleh dipilih, dengan bawaan folder sekarang.
- `grep` yang tidak menemukan apa pun tidak menghentikan skrip, karena ada `|| true`.
- Pesan galat ke stderr dan statusnya bukan 0, jadi bisa dipakai cron dan `&&`.
### Kembangkan sendiri
1. Terima `-n` untuk jumlah galat yang ditampilkan.
2. Simpan ke `laporan-2026-12-24.txt` dengan `tee`.
3. Jalankan setiap pukul 07.00 lewat cron.
?? cl-laporan-galat | tulis | Galat pembayaran | 35
Dari `server.log`, ambil baris yang mengandung `pembayaran gagal`, tampilkan hanya kode QR-nya (`QR-` diikuti angka), urutkan tanpa kembar, lalu simpan ke `gagal.txt`.
```solve
grep "pembayaran gagal" server.log | grep -oE 'QR-[0-9]+' | sort -u > gagal.txt
```
~ grep "pembayaran gagal" server.log :: Barisnya disaring
~ | grep -oE 'QR-[0-9]+' :: Hanya kodenya
~ | sort -u :: Urut tanpa kembar
~ > gagal.txt :: Disimpan
* Dua `grep` disambung: satu untuk barisnya, satu untuk kodenya.
## cl-cadangan | Proyek: skrip cadangan yang bisa dipercaya | Arsip bertanggal, diperiksa, dan yang lama dibuang. | 20 | cl-tar,cl-bash,cl-crontab
Syaratnya: arsip setengah jadi tidak boleh dianggap berhasil, `node_modules` dilewati, dan hanya tiga cadangan terbaru yang disimpan.
### Skripnya
```bash
#!/usr/bin/env bash
# Pakai: cadangan.sh <folder-sumber> <folder-tujuan>
set -euo pipefail

gagal() { echo "Galat: $*" >&2; exit 1; }
[[ $# -eq 2 ]] || gagal "Pakai: $0 <sumber> <tujuan>"

sumber="${1%/}"
tujuan="${2%/}"
simpan=3

[[ -d $sumber ]] || gagal "$sumber bukan folder"
mkdir -p "$tujuan"

nama="$(basename "$sumber")"
arsip="$tujuan/$nama-$(date +%Y%m%d-%H%M%S).tar.gz"

tar -czf "$arsip.belum" --exclude=node_modules -C "$(dirname "$sumber")" "$nama"
tar -tzf "$arsip.belum" >/dev/null || gagal "arsip rusak"
mv "$arsip.belum" "$arsip"
echo "Dibuat: ${arsip##*/}"

# Sisakan yang terbaru saja
semua=("$tujuan/$nama-"*.tar.gz)
lebih=$((${#semua[@]} - simpan))
for ((i = 0; i < lebih; i++)); do
  rm -- "${semua[i]}"
  echo "Dihapus: ${semua[i]##*/}"
done
```
### Mencobanya
Folder `simpan` sudah berisi tiga cadangan lama:
```bash
ls simpan
./cadangan.sh kedai simpan
ls simpan
```
```out
kedai-20261221-020000.tar.gz
kedai-20261222-020000.tar.gz
kedai-20261223-020000.tar.gz
Dibuat: kedai-20261224-111500.tar.gz
Dihapus: kedai-20261221-020000.tar.gz
kedai-20261222-020000.tar.gz
kedai-20261223-020000.tar.gz
kedai-20261224-111500.tar.gz
```
Isinya benar?
```bash
tar -tzf simpan/kedai-20261224-*.tar.gz
```
```out
kedai/
kedai/catatan/
kedai/catatan/minggu.txt
kedai/catatan/senin.txt
kedai/foto/
kedai/foto/kopi.jpg
kedai/foto/teh.jpg
kedai/menu.csv
```
### Bagian yang penting
: .belum :: Arsip baru diberi nama sementara. Kalau disk penuh di tengah jalan, tidak ada file yang tampak seperti cadangan utuh.
: tar -tzf :: Membaca ulang arsipnya. Rusak langsung ketahuan.
: Tanggal di nama :: Berbentuk tahun, bulan, hari, jadi urutan nama sama dengan urutan waktu.
: ${1%/} :: Membuang garis miring di akhir, supaya `kedai` dan `kedai/` sama saja.
### Memulihkan
```bash
mkdir pulih
tar -xzf simpan/kedai-20261224-*.tar.gz -C pulih
diff -r kedai pulih/kedai
```
```out
Only in kedai: node_modules
```
Hanya `node_modules` yang berbeda, dan itu disengaja.
### Menjadwalkan dan mengirim ke tempat lain
```text
0 2 * * * /home/sabrina/bin/cadangan.sh /home/sabrina/kedai /home/sabrina/simpan >> /home/sabrina/simpan.log 2>&1
30 2 * * * rsync -a /home/sabrina/simpan/ kedai:~/simpan/
```
Pakai aturan **3-2-1**: tiga salinan, di dua jenis tempat, satu di lokasi lain. Untuk database, jangan menyalin filenya. Pakai `mysqldump` atau `pg_dump`, lalu cadangkan hasilnya.
### Kembangkan sendiri
1. Ubah jumlah yang disimpan lewat variabel lingkungan `SIMPAN`.
2. Periksa dengan ShellCheck.
3. Kirim pesan kalau gagal, memakai `curl` ke bot Telegram.
?? cl-cadangan-inti | tulis | Inti skrip cadangan | 40
Tulis tiga baris: pengaturan supaya skrip berhenti saat gagal (`set -euo pipefail`), variabel `arsip` berisi `toko-` diikuti `$(date +%F)` dan `.tar.gz`, lalu perintah `tar` yang membuat arsip itu dari folder `toko`. Kutip variabelnya.
```solve
set -euo pipefail
arsip="toko-$(date +%F).tar.gz"
tar -czf "$arsip" toko
```
~ set -euo pipefail :: Berhenti saat gagal
~ arsip="toko-$(date +%F).tar.gz" :: Nama bertanggal
~ tar -czf "$arsip" toko :: Arsip dibuat
* Hurufnya: create, gzip, file.
