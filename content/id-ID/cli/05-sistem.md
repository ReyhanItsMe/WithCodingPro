# Sistem dan proses
## cl-izin | Izin file | Siapa boleh membaca, mengubah, dan menjalankan. | 8 | cl-chmod,cl-ls
```bash
ls -l buka.sh
./buka.sh
chmod +x buka.sh
ls -l buka.sh
./buka.sh
```
```out
-rw-r--r-- 1 sabrina sabrina 38 Dec 24 08:30 buka.sh
bash: ./buka.sh: Permission denied
-rwxr-xr-x 1 sabrina sabrina 38 Dec 24 08:30 buka.sh
Kedai buka
```
### Membaca -rwxr-xr-x
```text
-   rwx    r-x    r-x
│   │      │      │
│   │      │      orang lain
│   │      grup
│   pemilik
jenis: - file, d folder, l tautan
```
: r = 4 :: Membaca.
: w = 2 :: Mengubah.
: x = 1 :: Menjalankan. Untuk folder, artinya boleh masuk ke dalamnya.
Angkanya dijumlahkan untuk setiap kelompok. Jadi `755` berarti pemilik boleh semua, yang lain membaca dan menjalankan.
```bash
chmod 600 .env
stat -c '%a %A %n' .env buka.sh
```
```out
600 -rw------- .env
755 -rwxr-xr-x buka.sh
```
### Angka yang biasa dipakai
: 644 :: File biasa.
: 755 :: Skrip dan folder.
: 600 :: Rahasia: `.env`, kunci SSH.
: 700 :: Folder pribadi, misalnya `~/.ssh`.
```banding bash
chmod -R 777 .
---
chmod 755 folder
---
`777` mengizinkan siapa pun mengubah filemu. Itu bukan perbaikan, hanya menutupi masalah pemilik yang salah.
```
### Dengan huruf
`u` pemilik, `g` grup, `o` orang lain, `a` semua. Contoh: `chmod u+x skrip.sh`, `chmod go-w file`, `chmod -R u+rwX,go+rX situs`. Huruf `X` besar memberi izin masuk pada folder saja, tidak pada file biasa.
! bash: ./buka.sh: Permission denied | Belum ada izin menjalankan. | File baru tidak otomatis boleh dijalankan. | `chmod +x buka.sh`, atau jalankan dengan `bash buka.sh`.
?? cl-izin-kunci | tulis | Mengunci rahasia | 25
Buat `.env` hanya bisa dibaca dan diubah pemiliknya, dan `rilis.sh` bisa dijalankan semua orang tetapi hanya diubah pemiliknya. Pakai angka.
```solve
chmod 600 .env
chmod 755 rilis.sh
```
~ chmod 600 .env :: Hanya pemilik
~ chmod 755 rilis.sh :: Bisa dijalankan semua orang
* 4 + 2 = 6, dan 4 + 2 + 1 = 7.
## cl-sudo | sudo dan pemilik file | Bekerja sebagai pengelola sistem, seperlunya. | 6 | cl-sudo-man,cl-chown,cl-win-sudo
Pengguna `root` boleh melakukan apa saja. `sudo` meminjamkan kuasa itu untuk **satu perintah**.
```bash
sudo apt install tree
sudo systemctl restart nginx
```
### Kapan perlu?
Memasang program, mengubah isi `/etc`, dan mengatur layanan. **Tidak perlu** untuk apa pun di folder rumahmu.
```banding bash
sudo npm install
---
npm install
---
Dengan `sudo`, file di proyekmu menjadi milik root. Setelah itu kamu tidak bisa mengubahnya, lalu tergoda memakai `sudo` terus.
```
### Memperbaiki pemilik
```bash
ls -l
sudo chown -R "$USER":"$USER" ~/kedai
```
`chown` mengganti pemilik dan grup, ditulis `pemilik:grup`. Periksa alamatnya sebelum memakai `-R`. Jangan pernah menjalankannya pada `/` atau `/usr`.
### Menyunting file sistem
```bash
sudoedit /etc/hosts
```
Filenya dibuka memakai editormu sendiri, lalu disimpan sebagai root.
### Di tempat lain
: Termux :: Tidak ada sudo, dan tidak perlu.
: Windows 11 :: Ada `sudo` bawaan yang harus dinyalakan dulu di pengaturan sistem. Cara umumnya: buka Terminal sebagai administrator.
> Setiap perintah dari internet yang diawali `sudo` pantas dibaca dua kali.
! user is not in the sudoers file | Akunmu tidak boleh memakai sudo. | Bukan pengelola di komputer ini. | Minta pengelolanya menambahkanmu ke grup `sudo` atau `wheel`.
?? cl-sudo-milik | tulis | Folder milik root | 20
Folder `~/toko` terlanjur menjadi milik root. Kembalikan beserta seluruh isinya kepada pengguna dan grup `sabrina`.
```solve
sudo chown -R sabrina:sabrina ~/toko
```
~ sudo chown -R sabrina:sabrina ~/toko :: Pemilik dan grupnya dikembalikan
* Bentuknya `pemilik:grup`.
## cl-proses | Melihat dan menghentikan proses | ps, top, dan kill. | 7 | cl-ps-man,cl-kill,cl-signal
Setiap program yang berjalan adalah **proses** dengan nomor unik, PID.
```bash
sleep 300 &
```
```bash
ps -C sleep -o comm,args
pgrep -c sleep
```
```out
COMMAND         COMMAND
sleep           sleep 300
1
```
: ps aux :: Semua proses.
: top :: Pantau langsung. `q` keluar. `htop` lebih enak dilihat.
: pgrep -af node :: Cari menurut nama beserta perintah lengkapnya.
### Menghentikan
```bash
kill %1
wait %1
echo $?
```
```out
143
```
: Ctrl+C :: Untuk yang berjalan di depanmu.
: kill PID :: Minta berhenti baik-baik (TERM). Program sempat menyimpan pekerjaannya.
: kill -9 PID :: Paksa (KILL). Tidak ada kesempatan merapikan.
: pkill node :: Menurut nama. Mengenai **semua** yang cocok.
Selalu coba yang biasa dulu. `-9` hanya kalau tidak ditanggapi setelah beberapa detik.
Angka 143 berarti 128 + 15, yaitu dihentikan sinyal nomor 15 (TERM). Angka 137 berarti 128 + 9: dipaksa, dan di server sering karena kehabisan memori.
### Siapa yang memakai port 3000?
```bash
ss -ltnp 'sport = :3000'
lsof -i :3000
```
Yang pertama untuk Linux, yang kedua juga ada di macOS. Di Termux biasanya tidak diizinkan, jadi cari dengan `pgrep`.
! Error: listen EADDRINUSE: address already in use :::3000 | Ada program lain di port itu. | Server lama belum berhenti, atau terjeda karena Ctrl+Z. | Cari PID-nya, lalu `kill`. Hentikan dengan Ctrl+C, bukan Ctrl+Z.
?? cl-proses-hentikan | tulis | Server yang tertinggal | 20
Cari semua proses `node` beserta perintah lengkapnya, lalu minta proses bernomor 4821 berhenti baik-baik.
```solve
pgrep -af node
kill 4821
```
~ pgrep -af node :: Prosesnya dicari
~ kill 4821 :: Diminta berhenti
!~ -9 :: Tidak langsung dipaksa
* Mencari dan menghentikan memakai dua perintah berbeda.
## cl-latar | Bekerja di latar belakang | Tanda &, nohup, dan tmux. | 8 | cl-bash,cl-tmux
```bash
npm run dev &
jobs
fg %1
```
: perintah & :: Jalankan di belakang, prompt langsung kembali.
: jobs :: Daftar pekerjaan di terminal ini.
: fg %1 :: Bawa ke depan.
: Ctrl+Z lalu bg :: Jeda, lalu lanjutkan di belakang.
### Tetap hidup setelah terminal ditutup
```bash
nohup node server.js > server.log 2>&1 &
```
`nohup` membuatnya bertahan saat terminalmu ditutup. Cocok untuk sekali pakai. Untuk layanan sungguhan pakai systemd.
### tmux: terminal yang bisa ditinggal
`tmux` menyimpan terminalmu di server. Sambungan putus pun pekerjaannya jalan terus.
```bash
tmux new -s kerja
tmux ls
tmux attach -t kerja
```
Di dalamnya, tekan `Ctrl+B` lalu lepas, kemudian:
: d :: Keluar, tetapi semuanya tetap berjalan.
: c :: Jendela baru. `n` ke jendela berikutnya.
: % dan " :: Bagi layar ke samping atau ke bawah.
: Panah :: Pindah bagian.
: [ :: Gulir ke atas. `q` untuk selesai.
Biasakan membuka `tmux` lebih dulu sebelum menjalankan pekerjaan panjang di server.
### Layanan yang selalu hidup
Di server, systemd menyalakan ulang programmu kalau mati atau server dimulai ulang:
```bash
systemctl status kedai
sudo systemctl restart kedai
journalctl -u kedai -f
```
?? cl-latar-tmux | tulis | Sesi yang bertahan | 20
Buat sesi tmux bernama `rilis`. Di baris berikutnya, tulis perintah untuk kembali ke sesi itu nanti.
```solve
tmux new -s rilis
tmux attach -t rilis
```
~ tmux new -s rilis :: Sesi bernama dibuat
~ tmux attach -t rilis :: Kembali ke sesinya
* Membuat memakai `-s`, kembali memakai `-t`.
## cl-lingkungan | Variabel lingkungan | Pengaturan yang diwariskan ke program. | 7 | cl-bash
```bash
toko="Kedai Sabrina"
bash -c 'echo "Isi: [$toko]"'
export toko
bash -c 'echo "Isi: [$toko]"'
```
```out
Isi: []
Isi: [Kedai Sabrina]
```
Variabel biasa hanya dikenal shell-mu. Setelah `export`, program yang kamu jalankan ikut menerimanya.
: export PORT=4000 :: Berlaku sampai terminal ditutup.
: PORT=4000 node server.js :: Hanya untuk satu perintah ini. Paling bersih.
: printenv PORT :: Lihat isinya.
: unset PORT :: Hapus.
Tidak ada spasi di sekitar tanda sama dengan. `PORT = 4000` dibaca sebagai perintah bernama `PORT`.
### Yang sudah ada sejak awal
```bash
echo "$HOME"
echo "$USER"
echo "${EDITOR:-belum diatur}"
```
```out
/home/sabrina
sabrina
nano
```
`${NAMA:-cadangan}` memakai nilai cadangan kalau variabelnya kosong.
### Dari file .env
```bash
node --env-file=.env server.js
```
Di Bash, `set -a; . ./.env; set +a` memuat semuanya. Perintah itu **menjalankan** isi filenya, jadi pakai hanya untuk file buatanmu.
> Jangan mengetik kunci rahasia langsung di perintah. Ia tersimpan di riwayat, dan di komputer bersama bisa terlihat lewat `ps`.
! bash: PORT: command not found | Shell mengira `PORT` nama program. | Ada spasi sebelum tanda sama dengan. | Tulis rapat: `PORT=4000`.
?? cl-lingkungan-sekali | tulis | Hanya untuk satu perintah | 20
Jalankan `npm start` dengan `NODE_ENV` berisi `production` dan `PORT` berisi `8080`, tanpa `export`, dalam satu baris.
```solve
NODE_ENV=production PORT=8080 npm start
```
~ NODE_ENV=production :: Mode produksi
~ PORT=8080 :: Portnya diatur
~ npm start :: Programnya dijalankan
!~ export :: Tidak menetap di terminal
* Variabelnya ditulis di depan perintah, dipisah spasi.
## cl-path | PATH dan command not found | Bagaimana shell menemukan program. | 6 | cl-bash
`PATH` adalah daftar folder yang dipisah titik dua. Saat kamu mengetik `node`, shell mencarinya di sana dari kiri ke kanan.
```bash
salam
export PATH="$HOME/.local/bin:$PATH"
salam
command -v salam
```
```out
bash: salam: command not found
Halo dari skrip sendiri
/home/sabrina/.local/bin/salam
```
Skrip buatanmu kini bisa dipanggil dari folder mana pun.
### Dua kesalahan yang sering
```banding bash
export PATH="$HOME/.local/bin"
---
export PATH="$HOME/.local/bin:$PATH"
---
Tanpa `:$PATH`, semua folder lama hilang dan `ls` pun tidak ditemukan. Buka terminal baru untuk memulihkannya.
```
Menulis `export` di terminal hanya berlaku sampai ditutup. Supaya tetap, taruh di file pengaturan shell. Itu pelajaran berikutnya.
### Versi yang salah terpanggil?
```bash
type -a node
```
Semua `node` yang ada ditampilkan, dari yang dipakai lebih dulu. Kalau baru memasang yang lain dan shell masih ingat yang lama, jalankan `hash -r`.
### Mengapa harus ./skrip.sh?
Folder sekarang sengaja tidak masuk `PATH`. Kalau masuk, orang bisa menaruh program jahat bernama `ls` di folder yang kamu buka.
### Di Windows
Cari **Environment Variables** di menu Start, ubah `Path`, lalu buka terminal baru. Pemisahnya titik koma.
?? cl-path-tambah | tulis | Menambah folder | 25
Tambahkan folder `$HOME/bin` di **depan** `PATH` tanpa menghilangkan isi lamanya, dan wariskan ke program lain.
```solve
export PATH="$HOME/bin:$PATH"
```
~ export PATH="$HOME/bin:$PATH" :: Folder baru di depan, yang lama tetap ada
* Folder baru, titik dua, lalu isi lamanya.
## cl-bashrc | Shell yang terasa milikmu | Alias, fungsi, dan file .bashrc. | 7 | cl-bash
Bash membaca `~/.bashrc` setiap kali terminal dibuka. Zsh membaca `~/.zshrc`.
```bash
# ~/.bashrc
export PATH="$HOME/.local/bin:$PATH"
export EDITOR=nano

alias ll='ls -lah'
alias gs='git status -sb'
alias ..='cd ..'

HISTSIZE=10000
HISTCONTROL=ignoreboth
```
Terapkan tanpa membuka ulang:
```bash
source ~/.bashrc
```
### Alias atau fungsi?
Alias hanya mengganti kata. Kalau perlu memakai argumen, buat fungsi:
```bash
buatmasuk() {
  mkdir -p "$1" && cd "$1"
}
buatmasuk pesanan/desember
pwd
```
```out
/home/sabrina/kedai/pesanan/desember
```
### Melewati alias
Tulis `\ls` atau `command ls` untuk memanggil yang asli.
### Menyimpan pengaturanmu
Banyak orang menyimpan file ini di repo Git bernama *dotfiles*, jadi komputer baru siap dalam beberapa menit. Pastikan tidak ada rahasia di dalamnya.
> Jangan membuat alias `rm` menjadi `rm -i`. Kamu akan terbiasa mengandalkannya, lalu celaka di server yang tidak punya alias itu.
! Terminal langsung tertutup setelah .bashrc diubah | Ada perintah yang membuat shell keluar. | Biasanya `exit` atau `set -e` di file itu. | Buka dengan `bash --norc`, lalu perbaiki filenya.
?? cl-bashrc-alias | tulis | Alias dan fungsi | 25
Buat alias `gl` untuk `git log --oneline`, lalu fungsi `cari` yang menjalankan `grep -rn` dengan argumen pertamanya di folder ini. Kutip argumennya.
```solve
alias gl='git log --oneline'
cari() {
  grep -rn "$1" .
}
```
~ alias gl= :: Alias bernama gl
~ git log --oneline :: Isi aliasnya
~ cari() { grep -rn "$1" . :: Fungsi memakai argumen pertama
* Argumen pertama ditulis `$1`.
## cl-paket | Memasang program | apt, pkg, brew, dan winget. | 6 | cl-apt,cl-brew,cl-winget,cl-termux-pkg
**Pengelola paket** mengunduh, memasang, dan memperbarui program beserta kebutuhannya.
: Ubuntu, Debian, WSL :: `sudo apt install tree`
: Fedora :: `sudo dnf install tree`
: Termux :: `pkg install tree`
: macOS :: `brew install tree`
: Windows :: `winget install --id Git.Git -e`
### Pekerjaan yang sama
```bash
sudo apt update
apt search ripgrep
sudo apt install ripgrep
sudo apt upgrade
sudo apt remove ripgrep
```
`apt update` hanya memperbarui **daftar**. Yang memperbarui programnya `apt upgrade`. Jalankan `update` dulu kalau paket tidak ditemukan.
### Di Windows
```powershell
winget search nodejs
winget install --id OpenJS.NodeJS.LTS -e
winget upgrade --all
```
`-e` meminta nama yang sama persis, supaya tidak salah paket.
### Skrip pemasangan dari internet
Banyak alat meminta `curl ... | bash`. Itu menjalankan kode yang belum kamu lihat. Unduh, baca, baru jalankan:
```bash
curl -fsSL https://contoh.id/pasang.sh -o pasang.sh
less pasang.sh
bash pasang.sh
```
Utamakan pengelola paket kalau tersedia.
### Versi yang berbeda per proyek
Untuk Node.js dan sejenisnya, pakai pengelola versi seperti `fnm`, `nvm`, atau `mise`. Versi dari `apt` sering tertinggal.
! E: Unable to locate package | Paketnya tidak ada di daftar. | Daftarnya lama, atau namanya berbeda. | `sudo apt update`, lalu `apt search`.
! E: Could not get lock /var/lib/dpkg/lock-frontend | Ada pemasangan lain yang berjalan. | Pembaruan otomatis di latar belakang. | Tunggu sampai selesai. Jangan menghapus file kuncinya.
?? cl-paket-pasang | tulis | Memasang di Ubuntu | 20
Perbarui daftar paket, dan kalau berhasil pasang `jq` dan `tmux`. Satu baris, dengan `sudo` di kedua perintah.
```solve
sudo apt update && sudo apt install jq tmux
```
~ sudo apt update && :: Daftar diperbarui dulu
~ sudo apt install jq tmux :: Dua paket dipasang
* `sudo` pertama tidak berlaku untuk perintah kedua.
## cl-disk | Disk, memori, dan beban | Mencari tahu mengapa komputer penuh atau lambat. | 6 | cl-du,cl-free
```bash
du -sh node_modules
du -h -d 1 . | sort -rh
```
```out
2.9M	node_modules
3.3M	.
2.9M	./node_modules
398K	./foto
5.0K	./catatan
```
: df -h :: Sisa ruang setiap disk.
: du -sh folder :: Ukuran satu folder.
: du -h -d 1 :: Ukuran setiap folder satu tingkat ke dalam.
: free -h :: Memori. Lihat kolom `available`, bukan `free`.
: uptime :: Rata-rata beban 1, 5, dan 15 menit. Bandingkan dengan jumlah inti prosesor (`nproc`).
### Disk server penuh
1. `df -h` untuk melihat disk mana.
2. `sudo du -xh -d 1 / | sort -rh | head` lalu masuk ke yang terbesar.
3. Biasanya catatan, cadangan lama, atau image Docker.
4. Kosongkan catatan yang sedang dipakai dengan `truncate -s 0 file.log`. Kalau dihapus dengan `rm`, ruangnya belum kembali sampai programnya dimulai ulang.
### Mengukur waktu
```bash
time npm run build
```
`real` adalah waktu yang kamu tunggu, `user` waktu kerja prosesor.
! No space left on device | Tidak ada ruang tersisa. | Disk penuh, atau jumlah file sudah mencapai batas. | Periksa `df -h`, lalu `df -i` untuk jumlah file.
?? cl-disk-terbesar | tulis | Lima folder terbesar | 25
Tampilkan ukuran setiap folder satu tingkat di dalam `/var`, urutkan dari yang terbesar dalam bentuk yang mudah dibaca, ambil lima teratas.
```solve
du -h -d 1 /var | sort -rh | head -n 5
```
~ du -h -d 1 /var :: Satu tingkat ke dalam
~ | sort -rh :: Mengerti satuan K, M, G
~ | head -n 5 :: Lima teratas
* `sort -h` mengerti ukuran seperti `2K` dan `1M`.
