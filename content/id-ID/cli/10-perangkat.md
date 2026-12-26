# WSL dan Termux
## cl-wsl | Linux di dalam Windows | Memakai WSL setiap hari. | 7 | cl-wsl,cl-wsl-perintah,cl-wsl-berkas
WSL menjalankan Linux sungguhan berdampingan dengan Windows. Semua pelajaran Bash di sini bisa dipraktikkan di sana.
```powershell
wsl --install
wsl --list --verbose
wsl --update
wsl --shutdown
```
: wsl --install :: Memasang beserta Ubuntu. `wsl --list --online` untuk pilihan lain.
: wsl :: Masuk ke Linux dari folder sekarang.
: wsl --shutdown :: Matikan semuanya. Dipakai setelah mengubah pengaturan atau saat memori penuh.
: wsl --export Ubuntu cadangan.tar :: Simpan seluruh isinya.
### Setelah masuk pertama kali
```bash
sudo apt update && sudo apt upgrade
sudo apt install git curl unzip build-essential
```
### Letakkan proyek di Linux
```banding bash
cd /mnt/c/Users/Sabrina/kedai
npm install
---
cd ~/kedai
npm install
---
`/mnt/c` adalah drive Windows. Membaca ribuan file kecil dari sana sangat lambat, dan perubahan file sering tidak terbaca oleh `npm run dev`.
```
### Menyeberang
: explorer.exe . :: Buka folder Linux ini di File Explorer.
: code . :: Buka di VS Code dengan ekstensi WSL.
: \\wsl.localhost\Ubuntu\home\sabrina :: Alamat file Linux dari Windows.
: clip.exe < file :: Salin isi file ke papan klip Windows.
Server yang berjalan di WSL bisa dibuka di browser Windows lewat `http://localhost:3000`.
### Membatasi memori
Buat `C:\Users\Sabrina\.wslconfig`, lalu jalankan `wsl --shutdown`:
```ini
[wsl2]
memory=4GB
processors=2
```
?? cl-wsl-pindah | tulis | Memindahkan proyek ke Linux | 25
Di dalam WSL, salin folder `/mnt/c/Users/Sabrina/kedai` ke folder rumahmu, masuk ke sana, lalu buka di VS Code.
```solve
cp -r /mnt/c/Users/Sabrina/kedai ~/
cd ~/kedai
code .
```
~ cp -r /mnt/c/Users/Sabrina/kedai ~/ :: Disalin ke folder rumah
~ cd ~/kedai :: Masuk ke salinannya
~ code . :: Dibuka di VS Code
* Folder disalin dengan `-r`.
## cl-termux | Termux sebagai laboratorium | Belajar dan membuat aplikasi langsung di HP. | 8 | cl-termux,cl-termux-pkg,cl-termux-simpan
```bash
pkg update && pkg upgrade
pkg install git nodejs python nano openssh
termux-setup-storage
```
Perintah terakhir meminta izin membuka penyimpanan HP. Setelah itu:
: ~/storage/downloads :: Folder Download.
: ~/storage/dcim :: Foto dari kamera.
: ~ :: Folder rumah Termux. **Proyekmu di sini.**
```banding bash
cd ~/storage/shared/kedai
npm install
---
cd ~/kedai
npm install
---
Penyimpanan bersama Android tidak mendukung izin jalan dan tautan simbolik, jadi `npm install` gagal di sana.
```
Pindahkan hasil jadinya saja ke Download kalau mau dibagikan: `cp hasil.zip ~/storage/downloads/`.
### Lebih nyaman mengetik
- Geser dari tepi kiri untuk membuka beberapa sesi.
- Volume Bawah berlaku sebagai Ctrl. Tahan layar untuk menyalin dan menempel.
- Baris tombol tambahan diatur di `~/.termux/termux.properties`:
```ini
extra-keys = [['ESC','/','-','HOME','UP','END'],['TAB','CTRL','ALT','LEFT','DOWN','RIGHT']]
```
Terapkan dengan `termux-reload-settings`.
### Menjalankan server
```bash
node server.js
```
Buka `http://localhost:3000` di browser HP yang sama. Port di bawah 1024 tidak bisa dipakai.
### Bedanya dengan Linux biasa
- Tidak ada `sudo`, `/etc`, atau `/usr` seperti biasa. Semuanya ada di dalam `$PREFIX`.
- Baris `#!/bin/bash` tidak jalan. Pakai `#!/usr/bin/env bash`.
- Sebagian program siap pakai untuk Linux tidak cocok. Kalau perlu Ubuntu, pasang `proot-distro`.
> Isi folder rumah Termux ikut **terhapus** saat aplikasinya dicopot. Simpan ke GitHub, atau buat arsip ke penyimpanan HP.
! [Process completed (signal 9) - press Enter] | Android menghentikan proses Termux. | Android 12 ke atas membatasi proses di latar belakang. | Matikan penghemat baterai untuk Termux. Di Android 14 ke atas, ada **Disable child process restrictions** di opsi pengembang.
! Unable to locate package | Daftar paket lama, atau cerminnya bermasalah. | Lama tidak diperbarui. | Pilih cermin lain dengan `termux-change-repo`, lalu `pkg update`.
?? cl-termux-siap | tulis | Siap membuat proyek | 25
Beri Termux izin membuka penyimpanan, pasang `nodejs` dan `git` dengan `pkg`, lalu buat folder `kedai` di folder rumah Termux.
```solve
termux-setup-storage
pkg install nodejs git
mkdir ~/kedai
```
~ termux-setup-storage :: Izin penyimpanan
~ pkg install nodejs git :: Paket dipasang
~ mkdir ~/kedai :: Proyek di folder rumah
* Folder rumah ditulis `~`.
## cl-hubung | HP dan laptop saling terhubung | Mengetik di laptop, menjalankan di HP. | 6 | cl-termux-jauh,cl-ssh-man
Mengetik di layar kecil melelahkan. Masuk ke Termux dari laptop lewat Wi-Fi yang sama.
Di Termux:
```bash
pkg install openssh
passwd
sshd
whoami
ifconfig
```
Catat nama pengguna dan alamat `wlan0`-nya, misalnya `u0_a215` dan `192.168.1.12`. Lalu di laptop:
```bash
ssh -p 8022 u0_a215@192.168.1.12
```
Port SSH di Termux **8022**, bukan 22. Matikan dengan `pkill sshd` setelah selesai, terutama di Wi-Fi umum.
### Nama pendek dan kunci
```text
# ~/.ssh/config di laptop
Host hp
  HostName 192.168.1.12
  Port 8022
  User u0_a215
```
```bash
ssh-copy-id hp
scp -r kedai hp:~/
```
### Sebaliknya: laptop dari HP
Pasang server SSH di laptop Linux (`sudo apt install openssh-server`), lalu dari Termux `ssh sabrina@192.168.1.7`. Laptop lama bisa menjadi server belajarmu.
### Tetap hidup saat layar mati
`termux-wake-lock` menahan HP supaya tidak menidurkan Termux. Lepaskan dengan `termux-wake-unlock`, karena baterai cepat habis.
?? cl-hubung-masuk | tulis | Masuk ke HP | 20
Dari laptop, masuk ke Termux milik `u0_a99` di alamat `192.168.0.5`.
```solve
ssh -p 8022 u0_a99@192.168.0.5
```
~ ssh -p 8022 :: Port milik Termux
~ u0_a99@192.168.0.5 :: Pengguna dan alamatnya
* Port-nya bukan 22.
