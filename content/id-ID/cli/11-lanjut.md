# Otomatisasi dan alat
## cl-cron | Menjalankan sesuai jadwal | cron, systemd timer, dan Task Scheduler. | 7 | cl-crontab,cl-schtasks
```bash
crontab -e
```
```text
# menit jam tanggal bulan hari  perintah
0 2 * * *     /home/sabrina/bin/cadangan.sh >> /home/sabrina/cadangan.log 2>&1
*/15 8-17 * * 1-5   /home/sabrina/bin/periksa.sh
```
Yang pertama setiap pukul 02.00. Yang kedua setiap 15 menit, pukul 8 sampai 17, Senin sampai Jumat.
: * :: Setiap.
: */15 :: Setiap 15.
: 1-5 :: Rentang. Hari 0 dan 7 adalah Minggu.
: 1,15 :: Daftar.
: @daily, @reboot :: Singkatan.
Lihat jadwalmu dengan `crontab -l`. **Hati-hati**: `crontab -r` menghapus semuanya tanpa bertanya, dan huruf r bersebelahan dengan e.
### Mengapa jalan di terminal, tetapi tidak di cron?
Penyebabnya hampir selalu salah satu dari ini:
: PATH pendek :: cron tidak membaca `.bashrc`. Tulis alamat lengkap, atau isi `PATH` di atas crontab.
: Folder berbeda :: Mulainya dari folder rumah. Tambahkan `cd` di skrip.
: Zona waktu :: Mengikuti server, yang sering UTC. Periksa dengan `date`.
: Tanda persen :: `%` di crontab berarti baris baru. Tulis `\%`, atau pindahkan perintahnya ke skrip.
: Galat tidak terlihat :: Simpan keluarannya ke file seperti contoh.
### Jangan sampai bertumpuk
```bash
flock -n /tmp/cadangan.lock /home/sabrina/bin/cadangan.sh
```
Kalau yang lama belum selesai, yang baru langsung mundur.
### Di Windows
```powershell
schtasks /create /tn "Cadangan" /tr "pwsh -File C:\kerja\cadangan.ps1" /sc daily /st 02:00
```
### systemd timer
Di server modern, timer lebih mudah diperiksa: `systemctl list-timers` menampilkan jadwal berikutnya, dan `Persistent=true` menyusul jadwal yang terlewat saat server mati.
?? cl-cron-senin | ganti | Jadwal mingguan | 25 | text
Ubah jadwal ini supaya berjalan setiap **Senin** pukul 06.30.
```start
0 2 * * * /home/sabrina/bin/laporan.sh
```
```solve
30 6 * * 1 /home/sabrina/bin/laporan.sh
```
~ 30 6 * * 1 /home/sabrina/bin/laporan.sh :: Menit 30, jam 6, hari Senin
* Urutannya menit, jam, tanggal, bulan, hari.
## cl-alat | Alat modern yang layak dipasang | fzf, ripgrep, fd, bat, dan zoxide. | 7 | cl-fzf,cl-rg,cl-fd,cl-bat,cl-zoxide
Perintah bawaan selalu ada di server. Alat di bawah membuat komputermu sendiri lebih nyaman.
: rg :: `grep` untuk proyek. Melewati `node_modules` sendiri.
: fd :: `find` yang ringkas.
: bat :: `cat` dengan warna dan nomor baris.
: fzf :: Mencari apa pun sambil mengetik.
: zoxide :: `cd` yang mengingat. `z ked` membawamu ke `~/proyek/kedai`.
: tldr :: Contoh singkat pengganti `man`.
```bash
sudo apt install ripgrep fd-find bat fzf zoxide
```
Di Ubuntu, dua nama berbeda: `fdfind` dan `batcat`. Buat alias kalau mau.
### Perbedaannya terasa di proyek
```bash
grep -rl harga --include='*.js' . | sort
echo ---
rg -l harga -g '*.js'
```
```out
./node_modules/x/a.js
./src/kasir.js
---
src/kasir.js
```
### fzf bisa disambung ke apa saja
```bash
fzf --filter='ftrlgn' < cabang.txt
```
```out
fitur/login
```
Hurufnya tidak perlu berurutan rapat. Biasanya `fzf` dipakai secara langsung, misalnya memilih cabang:
```bash
git branch --format='%(refname:short)' | fzf | xargs git switch
```
Setelah `eval "$(fzf --bash)"` ada di `.bashrc`, `Ctrl+R` menjadi pencarian riwayat yang jauh lebih enak, dan `Ctrl+T` memilih file.
> Tetap kuasai `grep` dan `find`. Di server orang lain, hanya itu yang ada.
?? cl-alat-rg | tulis | Mencari hanya di file CSS | 20
Dengan ripgrep, tampilkan **nama file** `.css` saja yang mengandung `display: grid`. Pakai pola `-g`.
```solve
rg -l "display: grid" -g '*.css'
```
~ rg -l :: Hanya nama filenya
~ "display: grid" :: Yang dicari dikutip
~ -g '*.css' :: Hanya file CSS
* Mirip contoh dengan `*.js`.
## cl-make | Satu nama untuk perintah panjang | Makefile dan npm scripts. | 6 | cl-make-man
Setiap proyek punya perintah yang susah diingat. Simpan bersama kodenya supaya semua orang memakai cara yang sama.
### Di proyek Node.js
```json
{
  "scripts": {
    "dev": "vite",
    "tes": "vitest run",
    "rilis": "npm run tes && vite build"
  }
}
```
Jalankan dengan `npm run rilis`. Program dari `node_modules/.bin` langsung dikenali.
### Di proyek lain: Makefile
```text
.PHONY: tes rilis

tes:
	@echo "Menjalankan tes"

rilis: tes
	@echo "Mengirim ke server"
```
```bash
make rilis
```
```out
Menjalankan tes
Mengirim ke server
```
`rilis` membutuhkan `tes`, jadi tes berjalan lebih dulu. Kalau tes gagal, rilis dibatalkan.
: .PHONY :: Ini nama tugas, bukan nama file.
: Tab :: Perintahnya **harus** diawali Tab, bukan spasi.
: @ :: Jangan tampilkan perintahnya, hanya hasilnya.
Setiap baris berjalan di shell terpisah, jadi `cd` di satu baris tidak berlaku di baris berikutnya. Sambung dengan `&&`.
! Makefile:4: *** missing separator.  Stop. | Baris perintahnya diawali spasi. | Editormu mengganti Tab dengan spasi. | Ganti dengan satu Tab.
?? cl-make-npm | isi | Tes sebelum rilis | 25 | json
Lengkapi supaya `npm run rilis` menjalankan `npm test` dulu, dan hanya melanjutkan ke `npm run build` kalau berhasil.
```start
{
  "scripts": {
    "test": "vitest run",
    "build": "vite build",
    "rilis": "___"
  }
}
```
```solve
{
  "scripts": {
    "test": "vitest run",
    "build": "vite build",
    "rilis": "npm test && npm run build"
  }
}
```
~ "rilis": "npm test && npm run build" :: Build hanya kalau tesnya lulus
* Dua perintah disambung dengan `&&`.
## cl-aman | Kebiasaan yang menyelamatkan | Rahasia, perintah asing, dan perintah yang merusak. | 7 | cl-pitfalls,cl-bash
### Kenali perintah yang berbahaya
: rm -rf :: Menghapus tanpa bertanya. Periksa alamatnya dua kali.
: dd of=/dev/sda :: Menulis langsung ke disk. Salah huruf, isi disk hilang.
: chmod -R 777 :: Semua orang boleh mengubah filemu.
: curl ... | sudo bash :: Memberi kuasa penuh kepada kode yang belum kamu baca.
: > file :: Mengosongkan file, walaupun perintah di kirinya gagal.
: git push --force :: Menimpa pekerjaan orang lain.
### Menempel dari internet
Halaman web bisa menyisipkan tulisan yang tidak terlihat saat kamu menyalin. Tempel dulu di editor. Kalau ada bagian yang tidak kamu pahami, cari artinya sebelum menjalankan. Situs `explainshell.com` menguraikan perintah per bagian.
### Rahasia di terminal
```banding bash
curl -H "Authorization: Bearer sk-abc123" https://api.contoh.id
---
read -rsp "Token: " TOKEN
curl -H "Authorization: Bearer $TOKEN" https://api.contoh.id
---
Yang diketik langsung tersimpan di riwayat. Dengan `read -s`, tokennya tidak tampil dan tidak tercatat.
```
Sudah terlanjur? Cari nomornya dengan `history`, lalu hapus dengan `history -d nomor`. Kalau komputernya dipakai bersama, ganti juga tokennya.
### Tahu sedang di mana
Banyak bencana terjadi karena perintah untuk laptop dijalankan di server. Beri warna prompt yang berbeda di server produksi:
```bash
PS1='\[\e[41m\] PRODUKSI \[\e[0m\] \u@\h:\w\$ '
```
### Latihan sebelum sungguhan
: rsync -n :: Hanya menampilkan.
: rm -i :: Bertanya dulu.
: Remove-Item -WhatIf :: Latihan di PowerShell.
: echo di depan perintah :: Melihat hasil pola dan variabel.
> Cadangan yang belum pernah dicoba dipulihkan belum bisa disebut cadangan. Coba keluarkan isinya sebulan sekali.
?? cl-aman-latihan | tulis | Memeriksa sebelum menghapus | 25
Kamu akan menghapus semua file `*.bak` di folder `arsip`. Tulis dua baris: pertama tampilkan dulu dengan `echo` perintah lengkapnya, lalu jalankan dengan konfirmasi satu per satu.
```solve
echo rm arsip/*.bak
rm -i arsip/*.bak
```
~ echo rm arsip/*.bak :: Dilihat dulu
~ rm -i arsip/*.bak :: Bertanya satu per satu
* `echo` diletakkan di depan perintahnya.
