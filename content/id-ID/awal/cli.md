# Mulai dari sini
## cl-dasar | Terminal di Linux, Windows, dan Termux | Perintah harian di tiga sistem, dari pindah folder sampai skrip. | 28 | cl-ubuntu,cl-ps,cl-cmd,cl-winget,cl-wsl,cl-termux,cl-termux-pkg
**Terminal** menjalankan perintah yang kamu ketik. Program yang membaca perintah itu bernama **shell**.
Hampir semua alat pemrograman dipakai lewat terminal: Git, Node.js, PHP, sampai server. Sekali terbiasa, banyak pekerjaan menjadi lebih cepat daripada mengeklik.
### Shell di setiap sistem
: Linux :: Bash atau Zsh. Buka aplikasi Terminal.
: Android :: Bash di aplikasi **Termux**. Ambil dari F-Droid atau GitHub, dan jangan mencampur sumbernya.
: Windows :: PowerShell adalah yang disarankan. `cmd` (Command Prompt) versi lama yang masih ada.
: Windows dengan WSL :: Linux sungguhan di dalam Windows. Pasang dengan `wsl --install`.
### Membaca baris perintah
```bash
ls -l foto
```
: ls :: Nama programnya.
: -l :: Pilihan, yang mengubah cara kerjanya.
: foto :: Sasaran, biasanya file atau folder.
### Berjalan di antara folder
```bash
pwd
ls
cd foto
cd ..
cd ~
```
: pwd :: Di mana aku sekarang?
: ls :: Ada apa di sini? `ls -a` ikut menampilkan yang tersembunyi.
: cd foto :: Masuk ke folder.
: cd .. :: Naik satu tingkat.
: cd ~ :: Pulang ke folder milikmu.
Tekan **Tab** untuk melengkapi nama otomatis, dan panah atas untuk mengulang perintah sebelumnya. Dua tombol ini menghemat paling banyak waktu.
### Perintah yang sama di tiga shell
: Melihat isi folder :: Bash `ls`, PowerShell `ls`, cmd `dir`.
: Membuat folder :: `mkdir nama` di ketiganya.
: Membaca file :: Bash `cat a.txt`, PowerShell `cat a.txt`, cmd `type a.txt`.
: Menyalin :: Bash `cp a b`, PowerShell `cp a b`, cmd `copy a b`.
: Memindah atau ganti nama :: Bash `mv a b`, PowerShell `mv a b`, cmd `move a b`.
: Menghapus file :: Bash `rm a`, PowerShell `rm a`, cmd `del a`.
: Mencari tulisan :: Bash `grep kata a.txt`, PowerShell `sls kata a.txt`, cmd `findstr kata a.txt`.
: Membersihkan layar :: `clear`, atau `cls` di cmd.
Di PowerShell, `ls` dan `cat` hanya nama pendek untuk `Get-ChildItem` dan `Get-Content`. Pilihannya berbeda dari Linux, jadi `ls -la` tidak berlaku di sana.
> Tempat file ditulis berbeda. Linux memakai `/home/rani/foto`, Windows memakai `C:\Users\Rani\foto`. Linux dan Termux juga membedakan huruf besar: `Foto` dan `foto` adalah dua folder.
### Mencoba dengan file sungguhan
```bash
mkdir foto catatan
printf 'kopi 18000\nteh 10000\nkopi susu 22000\n' > menu.txt
ls
```
```out
catatan
foto
menu.txt
```
### Menyaring dan menyambung
Tanda `|` mengirim hasil satu perintah ke perintah berikutnya.
```bash
grep kopi menu.txt
grep -c kopi menu.txt
sort menu.txt | head -n 1
```
```out
kopi 18000
kopi susu 22000
2
kopi 18000
```
: > file :: Menulis hasil ke file, dan **menimpa** isinya.
: >> file :: Menambahkan di akhir.
: a | b :: Hasil `a` menjadi masukan `b`.
: a && b :: `b` hanya berjalan kalau `a` berhasil.
```banding bash
npm test ; git push
---
npm test && git push
---
Dengan `;`, kode tetap terkirim walaupun tesnya gagal.
```
### Berhasil atau gagal?
Setiap program meninggalkan angka. Nol berarti berhasil.
```bash
cat gaada
echo $?
```
```out
cat: gaada: No such file or directory
1
```
Di PowerShell, angkanya ada di `$LASTEXITCODE`.
### Menghapus dengan hati-hati
> Terminal tidak punya tempat sampah. `rm -r folder` menghapus semuanya seketika. Jalankan `ls` pada alamat yang sama dulu, dan jangan pernah menyalin `rm -rf` dari internet tanpa membacanya. Pakai `rm -i` supaya selalu ditanya.
Beri kutip pada alamat yang mengandung spasi:
```banding bash
rm foto lama.png
---
rm "foto lama.png"
---
Tanpa kutip, shell membacanya sebagai dua file: `foto` dan `lama.png`.
```
### Memasang program
```bash
# Ubuntu dan Debian
sudo apt update && sudo apt install nodejs git

# Termux
pkg update && pkg install nodejs git

# Windows
winget install OpenJS.NodeJS.LTS
winget install --id Git.Git -e
```
`sudo` menjalankan sebagai pengelola sistem. Termux tidak memerlukannya.
### Khusus Termux
1. Jalankan `termux-setup-storage` sekali, supaya `~/storage/downloads` bisa dibuka.
2. Simpan proyek di folder rumah Termux, bukan di penyimpanan bersama. Di sana izin file dan `npm install` sering bermasalah.
3. Server di port 3000 bisa dibuka dari browser HP lewat `http://localhost:3000`.
4. Di Android 12 ke atas, sistem bisa menghentikan proses yang berat. Tandanya `signal 9`.
### Izin menjalankan
```bash
chmod +x rilis.sh
./rilis.sh
```
Di Linux dan Termux, file harus diberi izin `x` sebelum bisa dijalankan. Tanda `./` berarti “di folder ini”.
### Variabel dan PATH
```bash
export PORT=4000
echo "$PORT"
which node
```
`PATH` adalah daftar folder tempat shell mencari program. Pesan `command not found` artinya programnya tidak ada di salah satu folder itu. Di PowerShell, tulis `$env:PORT = "4000"`.
### Skrip pertama
```bash
#!/usr/bin/env bash
set -euo pipefail

tujuan="cadangan-$(date +%F)"
mkdir -p "$tujuan"
for file in *.txt; do
  cp "$file" "$tujuan/"
  echo "disalin: $file"
done
```
: set -euo pipefail :: Berhenti kalau ada yang gagal, atau ada variabel yang belum diisi.
: $(date +%F) :: Hasil perintah dipakai sebagai teks, misalnya `2026-12-24`.
: "$file" :: Kutip menjaga nama yang mengandung spasi.
### Tombol penting
: Ctrl+C :: Menghentikan program yang berjalan.
: Ctrl+R :: Mencari perintah lama.
: Ctrl+L :: Membersihkan layar.
: q :: Keluar dari `less`, `man`, dan `git log`.
Bingung dengan sebuah perintah? Coba `ls --help`, `man ls`, atau `Get-Help ls` di PowerShell.
! command not found | Programnya tidak ditemukan. | Belum dipasang, atau salah ketik. | Pasang programnya, lalu buka terminal baru.
! Permission denied | Kamu tidak punya izin. | File milik pengguna lain, atau belum diberi izin `x`. | Periksa dengan `ls -l`. Jangan langsung memakai `sudo`.
! running scripts is disabled on this system | PowerShell menolak skrip. | Aturan bawaan Windows. | Jalankan `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
?? cl-dasar-folder | tulis | Folder proyek | 25
Buat folder `kedai`, masuk ke dalamnya, lalu buat folder `foto`. Tulis tiga perintah.
```solve
mkdir kedai
cd kedai
mkdir foto
```
~ mkdir kedai :: Folder dibuat
~ cd kedai :: Masuk ke folder
~ mkdir foto :: Folder di dalamnya dibuat
* `mkdir` membuat, `cd` masuk.
?? cl-dasar-saring | isi | Menyaring catatan | 25
Hitung berapa baris di `server.log` yang mengandung `ERROR`, lalu simpan angkanya ke `jumlah.txt`.
```start
grep ___ ERROR server.log ___ jumlah.txt
```
```solve
grep -c ERROR server.log > jumlah.txt
```
~ grep -c ERROR server.log :: Barisnya dihitung
~ > jumlah.txt :: Hasilnya disimpan
* Pilihan untuk menghitung adalah huruf pertama dari *count*.
?? cl-dasar-aman | perbaiki | Rilis yang ceroboh | 25
Perintah ini tetap mengirim kode walaupun tesnya gagal. Perbaiki.
```start
npm test ; git push
```
```solve
npm test && git push
```
~ npm test && git push :: Hanya terkirim kalau tesnya lulus
!~ ; :: Tidak memakai titik koma
* Ada tanda yang berarti “kalau berhasil, lanjutkan”.
?? cl-dasar-kutip | perbaiki | Nama dengan spasi | 25
Perbaiki skrip ini supaya nama file yang mengandung spasi tetap tersalin.
```start
for file in *.txt; do
  cp $file cadangan/
done
```
```solve
for file in *.txt; do
  cp "$file" cadangan/
done
```
~ cp "$file" cadangan/ :: Variabelnya diberi kutip
* Kutip dua menjaga isinya tetap satu bagian.
