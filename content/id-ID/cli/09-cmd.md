# Command Prompt
## cl-cmd-dasar | Perintah dasar cmd | Shell lama yang masih sering ditemui. | 7 | cl-cmd,cl-cmd-robocopy
Buka dengan mengetik `cmd` di menu Start. Prompt-nya seperti `C:\Users\Sabrina>`.
```cmd
cd kedai
dir
type menu.csv
mkdir arsip
copy menu.csv arsip
ren menu.csv daftar.csv
del daftar.csv
```
: cd :: Tanpa tujuan, menampilkan posisi. Pindah drive dengan `D:`, atau `cd /d D:\kerja`.
: dir :: Isi folder. `dir /b` hanya namanya, `dir /a` ikut yang tersembunyi.
: type :: Tampilkan isi file.
: copy, move, ren :: Salin, pindah, ganti nama.
: del :: Hapus file.
: rmdir /s arsip :: Hapus folder beserta isinya. Tanpa `/q`, cmd bertanya dulu.
: cls :: Bersihkan layar.
Pilihannya memakai garis miring, dan bantuannya `dir /?`. Huruf besar-kecil tidak dibedakan.
### Mencari
```cmd
dir /s /b *.js
findstr /s /n "TODO" *.js
where node
```
### Menyalin folder besar
```cmd
robocopy C:\kerja\kedai D:\cadangan\kedai /e /xd node_modules .git
```
: /e :: Semua folder di dalamnya, termasuk yang kosong.
: /xd :: Lewati folder ini.
: /mir :: Jadikan sama persis. **Menghapus** yang tidak ada di sumber.
: /l :: Latihan, hanya menampilkan daftar.
Angka hasil `robocopy` tidak biasa: 0 sampai 7 berarti berhasil, 8 ke atas gagal.
### Variabel
```cmd
set PORT=4000
echo %PORT%
```
Jangan memberi spasi di sekitar `=`, karena spasinya ikut masuk ke nama dan isinya. Yang menetap dibuat dengan `setx PORT 4000`, dan berlaku di jendela baru.
> Jangan memakai `setx PATH "%PATH%;..."`. Isinya dipotong di 1024 huruf dan PATH-mu rusak. Ubah lewat menu **Environment Variables**.
! 'node' is not recognized as an internal or external command | Program tidak ditemukan di PATH. | Belum dipasang, atau jendela dibuka sebelum pemasangan. | Buka jendela baru, lalu periksa dengan `where node`.
! The syntax of the command is incorrect | Bentuk perintahnya salah. | Sering karena alamat memakai `/`, yang dianggap pilihan. | Pakai `\` di alamat, atau kutip alamatnya.
?? cl-cmd-dasar-terjemah | ganti | Dari Bash ke cmd | 25 | cmd
Ganti tiga perintah Bash ini dengan padanannya di cmd.
```start
cat menu.csv
mv menu.csv arsip
grep TODO app.js
```
```solve
type menu.csv
move menu.csv arsip
findstr TODO app.js
```
~ type menu.csv :: Membaca file
~ move menu.csv arsip :: Memindahkan
~ findstr TODO app.js :: Mencari tulisan
* Nama perintah cmd biasanya kata Inggris utuh.
## cl-cmd-batch | Membaca file .bat | Cukup untuk memahami skrip lama. | 7 | cl-cmd-for,cl-cmd-if
Banyak proyek lama membawa file `.bat`. Kamu perlu bisa membacanya. Untuk skrip baru, pakai PowerShell.
```cmd
@echo off
rem Menyiapkan proyek
setlocal
set "TUJUAN=%~1"
if "%TUJUAN%"=="" set "TUJUAN=dist"

if not exist "%TUJUAN%" mkdir "%TUJUAN%"

call npm run build
if errorlevel 1 (
  echo Build gagal
  exit /b 1
)

for %%f in (dist\*.html) do (
  echo Menyalin %%f
  copy "%%f" "%TUJUAN%" >nul
)
```
: @echo off :: Jangan menampilkan setiap perintah.
: rem :: Komentar.
: %1 dan %~1 :: Argumen pertama. `%~1` membuang kutipnya.
: %~dp0 :: Folder tempat file .bat itu berada.
: call :: Wajib untuk menjalankan `.bat` atau `.cmd` lain, termasuk `npm`. Tanpa itu skripmu berhenti di sana.
: if errorlevel 1 :: Benar kalau hasilnya 1 **atau lebih**.
: >nul :: Buang keluaran, sama dengan `/dev/null`.
: exit /b 1 :: Keluar dari skrip saja, bukan menutup jendela.
### Persen satu atau dua?
Di dalam file `.bat` tulis `%%f`. Kalau mengetik langsung di jendela, `%f`.
### Variabel yang tidak berubah di dalam kurung
cmd mengganti `%X%` untuk seluruh blok kurung **sebelum** blok itu dijalankan. Jadi nilai yang diubah di dalam `for` tetap terbaca yang lama. Obatnya:
```cmd
setlocal enabledelayedexpansion
set N=0
for %%f in (*.txt) do set /a N+=1
echo Jumlah: !N!
```
### Menjalankan PowerShell dari .bat
```cmd
pwsh -NoProfile -File "%~dp0rilis.ps1" %*
```
Cara ini sering dipakai supaya skrip bisa diklik dua kali. `%*` meneruskan semua argumen.
! %%f was unexpected at this time | Memakai dua persen di jendela biasa. | Dua persen hanya untuk file `.bat`. | Tulis `%f` saat mengetik langsung.
?? cl-cmd-batch-gagal | isi | Berhenti kalau gagal | 30 | cmd
Lengkapi supaya skrip `.bat` ini kembali setelah npm selesai dan berhenti dengan kode 1 kalau tesnya gagal.
```start
@echo off
___ npm test
if ___ 1 exit ___ 1
echo Lulus
```
```solve
@echo off
call npm test
if errorlevel 1 exit /b 1
echo Lulus
```
~ call npm test :: Kembali ke skrip setelah npm
~ if errorlevel 1 :: Hasilnya diperiksa
~ exit /b 1 :: Keluar dari skrip saja
* `npm` di Windows adalah file `.cmd`, jadi perlu `call`.
