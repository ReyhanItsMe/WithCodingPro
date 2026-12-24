# Menyunting di terminal
## cl-nano | Nano, editor yang ramah | Menyunting file di server dan Termux. | 5 | cl-nano-doc,cl-edit
Di server tidak ada VS Code. **Nano** hampir selalu ada, dan langsung bisa dipakai.
```bash
nano menu.csv
```
Ketik seperti biasa. Bantuan ada di dua baris terbawah. Tanda `^` berarti tombol Ctrl, dan `M-` berarti Alt.
: ^O lalu Enter :: Simpan.
: ^X :: Keluar. Kalau ada perubahan, nano bertanya dulu.
: ^W :: Cari.
: ^\ :: Cari dan ganti.
: ^K dan ^U :: Potong satu baris, lalu tempel.
: M-U :: Urungkan.
: ^_ :: Lompat ke nomor baris.
### Langsung ke baris tertentu
Berguna kalau pesan galat menyebut nomor barisnya:
```bash
nano +42 server.js
```
### Lebih nyaman
Isi `~/.nanorc`:
```text
set linenumbers
set tabsize 2
set tabstospaces
set mouse
```
### Di Windows
Windows 11 kini membawa editor terminal bernama **Edit**. Ketik `edit menu.csv`. Tombolnya sama dengan aplikasi biasa: `Ctrl+S` menyimpan, `Ctrl+Q` keluar. Kalau belum ada, pasang dengan `winget install Microsoft.Edit`.
! Error writing menu.conf: Permission denied | Kamu tidak boleh mengubah file itu. | File sistem milik root. | Buka dengan `sudoedit /etc/...`, bukan mengubah izin filenya.
?? cl-nano-baris | tulis | Ke baris yang salah | 15
Buka `index.php` dengan nano, langsung di baris 17.
```solve
nano +17 index.php
```
~ nano +17 index.php :: Langsung ke baris 17
* Nomor barisnya diawali tanda tambah.
## cl-vim | Bertahan di Vim | Cukup supaya tidak terjebak. | 6 | cl-vim-doc
Vim sering terbuka tanpa diminta, misalnya saat Git meminta pesan commit. Yang membingungkan: huruf yang kamu ketik dianggap **perintah**, bukan tulisan.
### Keluar dulu
Tekan `Esc`, lalu ketik salah satu dan Enter:
: :q! :: Keluar tanpa menyimpan.
: :wq :: Simpan lalu keluar.
### Dua keadaan
: Normal :: Keadaan awal. Huruf adalah perintah. `Esc` selalu membawamu ke sini.
: Insert :: Mengetik biasa. Masuk dengan `i`.
Jadi cara paling sederhana: `i`, ketik, `Esc`, `:wq`.
### Beberapa perintah yang berguna
: dd :: Hapus satu baris.
: yy lalu p :: Salin baris, lalu tempel.
: u dan Ctrl+R :: Urungkan, dan batalkan urungan.
: gg dan G :: Ke awal dan ke akhir file.
: /kata :: Cari, lalu `n` untuk berikutnya.
: :%s/lama/baru/g :: Ganti di seluruh file.
### Tidak mau Vim?
```bash
git config --global core.editor nano
export EDITOR=nano
```
Kalau tertarik, jalankan `vimtutor`. Setengah jam latihan dan kamu paham mengapa banyak orang menyukainya.
! E37: No write since last change (add ! to override) | Ada perubahan yang belum disimpan. | Kamu mengetik `:q` setelah mengubah sesuatu. | `:wq` untuk menyimpan, atau `:q!` untuk membuangnya.
! E325: ATTENTION, Found a swap file | File ini sedang atau pernah terbuka di tempat lain. | Vim sebelumnya tertutup paksa. | Tekan `R` untuk memulihkan, lalu hapus file `.swp` setelah isinya aman.
?? cl-vim-keluar | ganti | Keluar dari Vim | 15 | text
Isi tiga baris ini dengan perintah yang tepat.
```start
Kembali ke keadaan Normal: ?
Simpan lalu keluar: ?
Keluar tanpa menyimpan: ?
```
```solve
Kembali ke keadaan Normal: Esc
Simpan lalu keluar: :wq
Keluar tanpa menyimpan: :q!
```
~ Kembali ke keadaan Normal: Esc :: Tombol Esc
~ Simpan lalu keluar: :wq :: w untuk write, q untuk quit
~ Keluar tanpa menyimpan: :q! :: Tanda seru memaksa
* Dua yang terakhir diawali titik dua.
