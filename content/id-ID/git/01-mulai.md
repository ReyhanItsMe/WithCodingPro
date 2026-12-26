# Mulai dari sini
## gt-apa | Apa itu Git? | Mengapa hampir semua pembuat aplikasi memakainya. | 6 | book-vcs,book-apa,gh-apa
Pernah punya file seperti ini?
```text
tugas.html
tugas-baru.html
tugas-baru-fix.html
tugas-baru-fix-BENAR.html
```
Tidak ada yang ingat apa bedanya. **Git** menyelesaikan masalah itu. Filenya tetap satu, dan Git mencatat setiap versinya beserta kapan, oleh siapa, dan mengapa diubah.
### Yang bisa kamu lakukan dengan Git
- Kembali ke versi kemarin saat kode hari ini rusak.
- Mencoba ide baru tanpa takut merusak yang sudah jalan.
- Mengerjakan proyek yang sama bersama orang lain.
- Mencari tahu kapan sebuah kesalahan muncul.
### Git bukan GitHub
: Git :: Program di komputermu yang mencatat riwayat. Bekerja tanpa internet.
: GitHub :: Situs untuk menyimpan salinan riwayat itu, membagikannya, dan bekerja bersama. Milik Microsoft.
: GitLab, Codeberg, Bitbucket :: Situs lain dengan tugas yang sama. Git-nya tetap sama.

Kamu bisa memakai Git tanpa GitHub. Sebaliknya hampir tidak ada gunanya.
### Setiap orang punya riwayat lengkap
Saat kamu menyalin proyek, yang tersalin bukan hanya file terbarunya, melainkan seluruh riwayatnya. Karena itu melihat riwayat, membuat cabang, dan menyimpan perubahan terjadi seketika. Internet hanya dipakai saat mengirim atau mengambil.
### Tiga kata yang akan sering muncul
: Repositori (repo) :: Folder proyek yang riwayatnya dicatat Git.
: Commit :: Satu titik simpan. Isinya potret semua file pada saat itu, ditambah pesan darimu.
: Cabang (branch) :: Jalur kerja terpisah di dalam repo yang sama.

> Di sini semua perintah ditulis di terminal. Aplikasi bergambar seperti GitHub Desktop menjalankan perintah yang sama di belakang layar, jadi kamu akan paham keduanya.
?? gt-apa-hapus | hapus | Git atau GitHub? | 15 | text
Hapus satu kalimat yang salah tentang Git.
```start
Git mencatat riwayat perubahan file.
Git hanya bisa dipakai saat ada internet.
GitHub menyimpan salinan riwayat di internet.
```
```solve
Git mencatat riwayat perubahan file.
GitHub menyimpan salinan riwayat di internet.
```
~ Git mencatat riwayat perubahan file. :: Tugas Git benar
~ GitHub menyimpan salinan riwayat di internet. :: Tugas GitHub benar
!~ hanya bisa dipakai saat ada internet :: Kalimat yang salah dihapus
* Riwayat Git disimpan di komputermu sendiri.
## gt-pasang | Memasang Git | Di Windows, macOS, Linux, dan HP Android. | 7 | book-pasang,git-unduh
Pilih sesuai perangkatmu.
### Windows
```bash
winget install --id Git.Git -e
```
Kamu juga bisa mengunduh pemasangnya dari git-scm.com. Pilihan bawaannya sudah cocok. Setelah selesai, buka **Git Bash** dari menu Start. Perintah di materi ini bisa dijalankan di sana apa adanya.
### macOS
```bash
xcode-select --install
```
Kalau memakai Homebrew, `brew install git` memberi versi yang lebih baru.
### Linux
```bash
# Ubuntu dan Debian
sudo apt update && sudo apt install git

# Fedora
sudo dnf install git
```
### HP Android
Pasang **Termux** dari F-Droid atau GitHub, lalu:
```bash
pkg install git openssh
```
Semua perintah di kategori ini berjalan di Termux, termasuk mengirim ke GitHub.
### Memastikan sudah terpasang
```bash
git --version
```
```out
git version 2.98.0
```
Angkamu mungkin berbeda. Versi **2.34 atau lebih baru** sudah cukup untuk hampir semua materi. Materi yang butuh versi lebih baru menyebutkannya.
! git: command not found | Terminal tidak menemukan program Git. | Belum terpasang, atau terminalnya dibuka sebelum pemasangan selesai. | Pasang Git, tutup terminal, lalu buka lagi.
?? gt-pasang-cek | tulis | Memeriksa versi | 15
Tulis satu perintah yang menampilkan versi Git.
```solve
git --version
```
~ git --version :: Versinya ditampilkan
* Pilihannya diawali dua tanda hubung.
## gt-terminal | Terminal secukupnya | Enam perintah yang kamu butuhkan sebelum mulai. | 7 | cl-ubuntu,mdn-cli
Git selalu bekerja di **folder tempat terminalmu berada**. Jadi kamu perlu tahu sedang di mana dan cara berpindah.
```bash
mkdir catatan
cd catatan
pwd
echo "Beli kopi" > belanja.txt
ls
cat belanja.txt
```
```out
/home/sabrina/catatan
belanja.txt
Beli kopi
```
: mkdir catatan :: Membuat folder.
: cd catatan :: Masuk ke folder itu. `cd ..` naik satu tingkat.
: pwd :: Menampilkan posisi sekarang.
: ls :: Menampilkan isi folder. `ls -a` ikut menampilkan yang tersembunyi.
: cat belanja.txt :: Menampilkan isi file.
: echo "teks" > file :: Menulis teks ke file. `>` menimpa, `>>` menambahkan di akhir.

Di materi ini `echo` dipakai supaya contohnya bisa langsung disalin. Saat bekerja, ubah filenya di editor seperti biasa.
### Cara membaca perintah Git
```text
git   commit   -m "Tambah menu"   menu.txt
│     │        │                  │
│     │        pilihan            file yang dituju
│     yang dilakukan
program
```
Pilihan satu huruf memakai satu tanda hubung (`-m`), pilihan lengkap memakai dua (`--message`).
### Menghemat ketikan
- Tombol `Tab` melengkapi nama file dan cabang.
- Tombol panah atas memanggil perintah sebelumnya.
- `Ctrl+C` menghentikan perintah yang sedang berjalan.
- Kalau layar penuh dan ada tanda `:` di bawah, Git sedang menampilkan halaman panjang. Tekan spasi untuk lanjut dan `q` untuk keluar.
?? gt-terminal-folder | tulis | Membuat folder proyek | 20
Buat folder `kedai`, masuk ke dalamnya, lalu tampilkan posisimu.
```solve
mkdir kedai
cd kedai
pwd
```
~ mkdir kedai :: Folder dibuat
~ cd kedai :: Masuk ke folder
~ pwd :: Posisi ditampilkan
* Tiga perintah, satu di setiap baris.
## gt-kenalan | Memperkenalkan diri | Nama, email, dan pengaturan yang cukup dilakukan sekali. | 7 | git-config,book-setel,gh-email
Setiap commit membawa nama dan email pembuatnya. Isi sekali saja untuk setiap komputer:
```bash
git config --global user.name "Sabrina"
git config --global user.email "sabrina@contoh.id"
git config --global init.defaultBranch main
```
Baris ketiga membuat cabang pertama bernama `main`, sama seperti di GitHub.
Periksa hasilnya:
```bash
git config --global user.name
git config --global init.defaultBranch
```
```out
Sabrina
main
```
### Email yang tidak terlihat orang
Email ini ikut tersimpan di setiap commit dan bisa dibaca siapa pun yang melihat repo publikmu. Kalau tidak mau, pakai alamat pengganti dari GitHub. Letaknya di **Settings → Emails**, bentuknya seperti ini:
```text
12345678+sabrina@users.noreply.github.com
```
### Editor bawaan
Kadang Git membuka editor untuk meminta tulisan. Bawaannya sering Vim, yang membingungkan kalau belum kenal. Ganti dengan yang kamu pakai:
```bash
# VS Code
git config --global core.editor "code --wait"

# Nano, cocok untuk Termux
git config --global core.editor nano
```
> Terlanjur masuk Vim? Ketik `:q!` lalu Enter untuk keluar tanpa menyimpan, atau `:wq` untuk menyimpan dan keluar.
### Tiga tingkat pengaturan
: --system :: Untuk semua orang di komputer ini.
: --global :: Untuk akunmu, disimpan di `~/.gitconfig`.
: --local :: Hanya untuk repo yang sedang dibuka. Ini bawaannya kalau tidak ditulis.

Yang lebih dekat menang. Berguna kalau kamu memakai email kantor di satu proyek saja: jalankan `git config user.email` tanpa `--global` di dalam repo itu.
! Author identity unknown | Git tidak tahu siapa pembuat commit ini. | `user.name` dan `user.email` belum diisi. | Jalankan kedua perintah `git config --global` di atas, lalu ulangi commit.
?? gt-kenalan-isi | isi | Nama dan email | 20
Lengkapi supaya nama dan emailnya berlaku untuk semua proyek di akunmu.
```start
git config ___ user.name "Budi"
git config ___ user.email "budi@contoh.id"
```
```solve
git config --global user.name "Budi"
git config --global user.email "budi@contoh.id"
```
~ git config --global user.name "Budi" :: Nama berlaku di semua proyek
~ git config --global user.email "budi@contoh.id" :: Email berlaku di semua proyek
* Kebalikan dari `--local`.
?? gt-kenalan-kantor | ganti | Email khusus satu proyek | 20
Ubah perintah ini supaya emailnya hanya berlaku di repo yang sedang dibuka.
```start
git config --global user.email "budi@kantor.id"
```
```solve
git config user.email "budi@kantor.id"
```
~ user.email "budi@kantor.id" :: Emailnya benar
!~ --global :: Tidak berlaku untuk semua proyek
* Tanpa pilihan tingkat, Git memakai tingkat repo.
