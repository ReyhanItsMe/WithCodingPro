# Mulai dari sini
## cl-apa | Apa itu terminal? | Menyuruh komputer dengan tulisan, bukan klik. | 6 | cl-ubuntu,mdn-cli
Di aplikasi biasa kamu mengeklik tombol. Di **terminal** kamu mengetik perintah, lalu komputer menjawab dengan tulisan.
```bash
echo "Halo dari terminal"
date +%Y
```
```out
Halo dari terminal
2026
```
### Empat kata yang sering tertukar
: Terminal :: Jendelanya. Contoh: Windows Terminal, GNOME Terminal, Termux.
: Shell :: Program di dalamnya yang membaca perintahmu. Contoh: Bash, Zsh, PowerShell, cmd.
: CLI :: *Command-line interface*, cara memakai program lewat tulisan.
: Prompt :: Tulisan di awal baris yang menandakan shell siap menerima perintah.
```text
sabrina@laptop:~/kedai$ ls
│    │      │      │ │
│    │      │      │ perintahmu
│    │      │      siap menerima
│    │      folder sekarang (~ berarti folder rumah)
│    nama komputer
pengguna
```
Saat menyalin contoh dari internet, tanda `$` di depan **tidak ikut diketik**. Itu hanya prompt. Tanda `#` di depan sering berarti perintah dijalankan sebagai pengelola sistem.
### Mengapa repot mengetik?
- **Bisa diulang.** Perintah yang sama bisa disimpan sebagai skrip dan dijalankan seribu kali.
- **Bisa digabung.** Hasil satu perintah menjadi masukan perintah lain.
- **Ada di mana-mana.** Server umumnya tidak punya layar dan tombol, hanya terminal.
- **Alat pemrograman tinggal di sana**: Git, npm, Composer, Docker.
### Bisa merusak?
Membaca dan berpindah folder tidak mengubah apa pun. Yang perlu hati-hati hanya beberapa: menghapus (`rm`), menimpa file (`>`), dan apa pun yang diawali `sudo`. Semuanya dibahas dengan pengamannya.
?? cl-apa-salam | tulis | Perintah pertama | 15
Tampilkan tulisan `Kedai buka` di terminal.
```solve
echo "Kedai buka"
```
~ echo :: Memakai echo
~ Kedai buka :: Tulisannya benar
* Perintahnya sama dengan contoh pertama.
## cl-buka | Membuka terminal di perangkatmu | Windows, Linux, macOS, dan Android. | 8 | cl-wt,cl-wsl,cl-termux,cl-ps-pasang
### Windows
Tekan tombol Windows, ketik **Terminal**, lalu Enter. Aplikasinya **Windows Terminal**, dan bisa membuka beberapa shell di tab yang berbeda.
: PowerShell :: Shell utama Windows. Cocok untuk mengatur Windows dan menulis skrip.
: Command Prompt (cmd) :: Shell lama. Masih sering muncul di tutorial.
: WSL :: Linux sungguhan di dalam Windows. Pilihan terbaik untuk belajar bab Bash di sini.

Windows 11 membawa Windows PowerShell 5.1 yang sudah lama tidak ditambah fiturnya. Pasang versi baru, lalu pakai yang bernama **PowerShell** saja:
```powershell
winget install --id Microsoft.PowerShell --source winget
```
Memasang WSL, dari PowerShell yang dibuka sebagai administrator, lalu mulai ulang komputer:
```powershell
wsl --install
```
### Linux
Cari aplikasi **Terminal**, atau tekan `Ctrl+Alt+T` di Ubuntu. Shell bawaannya hampir selalu Bash.
### macOS
Buka **Terminal** lewat Spotlight. Shell-nya Zsh. Hampir semua contoh Bash di sini berjalan sama, dan perbedaannya disebutkan.
### Android
Pasang **Termux** dari F-Droid atau halaman GitHub-nya. Versi di Google Play dibuat terpisah dan fiturnya belum selengkap itu.
```bash
pkg update && pkg upgrade
pkg install git nodejs nano
```
### Shell apa yang sedang kupakai?
```bash
echo $0
ps -p $$ -o comm=
```
Hasilnya `bash` atau `zsh`. Kalau yang muncul pesan galat berwarna merah, kemungkinan kamu berada di PowerShell. Di sana ketik `$PSVersionTable`.
### Mana yang harus dipelajari?
Mulai dari **Bash**, karena dipakai di server, Termux, WSL, dan GitHub Actions. Kalau kamu bekerja di Windows, lanjutkan ke bab PowerShell. Cmd cukup dikenali.
! WSL 2 requires an update / Virtual Machine Platform | Fitur virtualisasi belum menyala. | Dimatikan di BIOS atau di fitur Windows. | Nyalakan virtualisasi di BIOS, lalu jalankan `wsl --install` lagi.
?? cl-buka-termux | tulis | Menyiapkan Termux | 20
Perbarui daftar paket Termux dengan `pkg update`, lalu kalau berhasil, pasang `git` dan `nano`. Tulis dalam satu baris.
```solve
pkg update && pkg install git nano
```
~ pkg update && :: Lanjut hanya kalau berhasil
~ pkg install git nano :: Dua paket dipasang
* Kedua perintah disambung dengan `&&`.
## cl-bentuk | Bentuk sebuah perintah | Nama, pilihan, sasaran, dan cara mencari bantuan. | 7 | cl-man,cl-bash
```text
ls   -l   --human-readable   foto
│    │    │                  │
│    │    pilihan panjang    sasaran (argumen)
│    pilihan pendek
nama program
```
```bash
ls -l --human-readable foto
```
```out
total 3.0K
-rw-r--r-- 1 sabrina sabrina 2.0K Dec 24 08:30 kopi.jpg
-rw-r--r-- 1 sabrina sabrina  900 Dec 24 08:30 teh.jpg
```
### Aturannya
- **Spasi memisahkan bagian.** `ls-l` salah, `ls -l` benar.
- Pilihan pendek bisa digabung: `ls -l -a -h` sama dengan `ls -lah`.
- Ada pilihan yang membawa nilai: `head -n 2 menu.csv`.
- Huruf besar dan kecil berbeda. `-r` dan `-R` sering punya arti lain.
- `--` berarti "pilihan selesai, sisanya sasaran". Berguna untuk file bernama `-aneh.txt`: `rm -- -aneh.txt`.
### Bertanya kepada komputer
```bash
type cd
type ls
```
```out
cd is a shell builtin
ls is /usr/bin/ls
```
`type` memberi tahu apakah sebuah perintah bawaan shell, alias, atau program.
: ls --help :: Ringkasan singkat. Hampir semua program punya.
: man ls :: Buku manual lengkap. Tekan `/` untuk mencari, `n` ke hasil berikutnya, `q` untuk keluar.
: help cd :: Bantuan untuk perintah bawaan Bash.
: tldr tar :: Contoh yang sering dipakai saja. Perlu dipasang dulu, dan sangat membantu.
### Membaca petunjuk pemakaian
```text
cp [PILIHAN]... SUMBER... TUJUAN
```
: [ ] :: Boleh tidak diisi.
: ... :: Boleh lebih dari satu.
: HURUF BESAR :: Ganti dengan nilaimu.
### Perintah panjang
Garis miring terbalik di akhir baris berarti "bersambung". Tidak boleh ada spasi sesudahnya.
```bash
docker run --rm \
  --publish 3000:3000 \
  kedai
```
?? cl-bentuk-gabung | ganti | Pilihan yang ringkas | 15
Gabungkan ketiga pilihan pendek ini menjadi satu, dengan urutan yang sama.
```start
ls -l -a -h foto
```
```solve
ls -lah foto
```
~ ls -lah foto :: Pilihannya digabung
* Tanda hubungnya cukup satu.
## cl-cepat | Mengetik lebih sedikit | Tab, riwayat, dan tombol yang menghemat paling banyak waktu. | 6 | cl-bash
### Tombol Tab
Ketik beberapa huruf pertama, lalu tekan **Tab**. Shell melengkapi nama perintah dan file. Kalau ada beberapa pilihan, tekan dua kali untuk melihat semuanya. Selain cepat, ini mencegah salah ketik.
### Perintah yang pernah diketik
: Panah atas dan bawah :: Perintah sebelumnya dan sesudahnya.
: Ctrl+R :: Cari di riwayat. Ketik sebagian, tekan lagi untuk hasil yang lebih lama.
: history :: Tampilkan semuanya.
: !! :: Ulangi perintah terakhir. `sudo !!` mengulangnya dengan sudo.
: !$ :: Kata terakhir dari perintah sebelumnya.
```bash
mkdir foto-baru
cd !$
```
### Mengubah baris
: Ctrl+A dan Ctrl+E :: Ke awal dan ke akhir baris.
: Ctrl+W :: Hapus satu kata ke belakang.
: Ctrl+U :: Hapus sampai awal baris.
: Ctrl+L :: Bersihkan layar.
### Mengendalikan program
: Ctrl+C :: Hentikan program yang berjalan.
: Ctrl+D :: Tanda selesai mengetik. Di prompt kosong artinya keluar.
: Ctrl+Z :: Jeda. Lanjutkan dengan `fg`.
: q :: Keluar dari `man`, `less`, dan `git log`.
Di Termux, tombol Volume Bawah berlaku sebagai Ctrl. Baris tombol tambahan di atas papan ketik juga menyediakannya.
### Menyalin dan menempel
`Ctrl+C` sudah dipakai untuk menghentikan program. Di terminal Linux, menyalin memakai `Ctrl+Shift+C` dan menempel `Ctrl+Shift+V`. Windows Terminal menerima `Ctrl+C` kalau ada tulisan yang dipilih.
> Rahasia yang diketik ikut tersimpan di riwayat. Di banyak sistem, perintah yang diawali **satu spasi** tidak dicatat. Itu berlaku kalau `HISTCONTROL` berisi `ignorespace` atau `ignoreboth`.
! Terminal seperti membeku, tidak menerima ketikan | `Ctrl+S` menahan tampilan layar. | Tombol itu tertekan, sering karena kebiasaan menyimpan file. | Tekan `Ctrl+Q`.
! Muncul tanda > dan perintah tidak jalan | Shell masih menunggu kelanjutannya. | Kutip atau kurung belum ditutup. | Tutup kutipnya, atau tekan `Ctrl+C` untuk membatalkan.
?? cl-cepat-riwayat | isi | Mencari di riwayat | 20
Tampilkan riwayat, lalu saring hanya baris yang mengandung `docker`.
```start
___ | grep ___
```
```solve
history | grep docker
```
~ history :: Riwayat ditampilkan
~ | grep docker :: Disaring dengan kata docker
* Nama perintahnya adalah "riwayat" dalam bahasa Inggris.
