# Latihan menyeluruh
## gt-dasar | Rangkuman: Git dan GitHub | Semua yang penting di satu halaman, untuk mengulang. | 28 | git-book,git-docs,git-switch,git-restore,git-ignore,gh-flow,gh-ssh,gh-secret
**Git** mencatat setiap perubahan kodemu, sehingga kamu bisa kembali ke keadaan mana pun. **GitHub** adalah tempat menyimpan catatan itu di internet, supaya aman dan bisa dikerjakan bersama.
Git berjalan di komputermu dan tidak butuh internet. GitHub hanya salah satu tempat menaruhnya, selain GitLab dan lainnya.
### Memasang
```bash
# Windows
winget install --id Git.Git -e

# Ubuntu dan Debian
sudo apt install git

# Android (Termux)
pkg install git
```
Lalu perkenalkan dirimu, sekali saja per komputer:
```bash
git config --global user.name "Sabrina"
git config --global user.email "sabrina@contoh.id"
git config --global init.defaultBranch main
```
### Tiga tempat yang perlu dipahami
: Folder kerja :: File yang sedang kamu ubah.
: Area siap (staging) :: Perubahan yang sudah dipilih untuk disimpan.
: Riwayat :: Kumpulan **commit**, yaitu potret proyek yang tidak berubah lagi.
`git add` memindahkan dari yang pertama ke yang kedua. `git commit` memindahkan dari yang kedua ke yang ketiga.
### Commit pertama
```bash
mkdir kedai && cd kedai
git init
echo '<h1>Kedai</h1>' > index.html
git status --short
git add index.html
git commit -m "Tambah halaman awal"
```
```out
Initialized empty Git repository in /home/sabrina/kedai/.git/
?? index.html
[main (root-commit) ef10ef8] Tambah halaman awal
 1 file changed, 1 insertion(+)
 create mode 100644 index.html
```
`??` berarti Git melihat file itu, tetapi belum mencatatnya. `ef10ef8` adalah nama pendek commit. Di komputermu hurufnya akan berbeda.
### Melihat sebelum menyimpan
```bash
echo '<p>Kopi</p>' >> index.html
git diff
```
```out
diff --git a/index.html b/index.html
index a27365b..8ecafe6 100644
--- a/index.html
+++ b/index.html
@@ -1 +1,2 @@
 <h1>Kedai</h1>
+<p>Kopi</p>
```
Baris dengan `+` ditambahkan, dan baris dengan `-` dihapus. Biasakan membaca `git diff` sebelum setiap commit.
```bash
git add .
git commit -m "Tambah menu kopi"
git log --oneline
```
```out
[main ec7f0e2] Tambah menu kopi
 1 file changed, 1 insertion(+)
ec7f0e2 Tambah menu kopi
ef10ef8 Tambah halaman awal
```
### Pesan yang berguna
```banding text
update
fix lagi
---
Perbaiki total yang salah saat keranjang kosong
---
Enam bulan lagi kamu mencari **mengapa** sebuah baris ada. Satu commit untuk satu perubahan, dengan pesan yang menyebut apa yang dilakukan.
```
### File yang tidak boleh ikut
```bash
# .gitignore
node_modules/
.env
dist/
*.log
```
> `.gitignore` hanya berlaku untuk file yang **belum** dicatat. Kalau sudah terlanjur, jalankan `git rm --cached .env` lalu commit.
### Membatalkan
: git restore index.html :: Membuang perubahan yang belum di-`add`. Tidak bisa dikembalikan.
: git restore --staged index.html :: Mengeluarkan dari area siap. Isinya tetap.
: git commit --amend :: Memperbaiki commit terakhir yang belum dikirim.
: git revert ec7f0e2 :: Membuat commit baru yang membalik commit itu. Aman untuk yang sudah dibagikan.
: git reflog :: Daftar semua tempat yang pernah kamu kunjungi. Penyelamat kalau commit terasa hilang.
Hindari `git reset --hard` sebelum benar-benar paham. Perubahan yang belum di-commit akan hilang.
### Cabang
**Cabang** adalah jalur kerja terpisah. Kamu bisa mencoba hal baru tanpa merusak `main`.
```bash
git switch -c harga
git commit -am "Tulis harga kopi"
git switch main
git merge harga
git branch -d harga
```
: git switch -c harga :: Membuat cabang lalu pindah ke sana.
: git merge harga :: Membawa isi `harga` ke cabang yang sedang dibuka.
: git stash :: Menyimpan sementara perubahan yang belum selesai. Ambil lagi dengan `git stash pop`.
### Saat dua orang mengubah baris yang sama
```bash
git merge harga
```
```out
Auto-merging index.html
CONFLICT (content): Merge conflict in index.html
Automatic merge failed; fix conflicts and then commit the result.
```
Git menandai bagian yang bertabrakan di dalam file:
```text
<h1>Kedai</h1>
<<<<<<< HEAD
<p>Kopi susu</p>
=======
<p>Kopi 18000</p>
>>>>>>> harga
```
1. Bagian atas milik cabangmu sekarang, bagian bawah milik `harga`.
2. Tulis hasil yang benar, misalnya `<p>Kopi susu 18000</p>`.
3. Hapus ketiga baris penanda.
4. Jalankan `git add index.html` lalu `git commit`.
Kalau bingung, `git merge --abort` mengembalikan semuanya seperti sebelum digabung.
### Mengirim ke GitHub
Buat repositori **kosong** di github.com, lalu:
```bash
git remote add origin git@github.com:sabrina/kedai.git
git push -u origin main
```
Alamat `git@` memakai kunci SSH. Buat dengan `ssh-keygen -t ed25519`, lalu tempelkan isi file `.pub` di pengaturan GitHub. Kata sandi akun tidak bisa dipakai untuk `git push`.
: git clone alamat :: Menyalin repositori ke komputermu.
: git pull :: Mengambil perubahan orang lain, lalu menggabungkannya.
: git push :: Mengirim commit milikmu.
### Bekerja bersama lewat pull request
1. Buat cabang: `git switch -c perbaiki-total`.
2. Commit, lalu `git push -u origin perbaiki-total`.
3. Buka **pull request** di GitHub, dan jelaskan perubahannya.
4. Teman membaca kodenya, dan tes otomatis berjalan.
5. Gabungkan, lalu hapus cabangnya.
Alur ini bernama **GitHub flow**. Berguna juga saat bekerja sendiri, karena kamu membaca ulang kodemu sebelum masuk ke `main`.
### Kalau rahasia terlanjur terkirim
> Menghapus filenya di commit berikutnya **tidak cukup**, karena riwayatnya masih bisa dibuka. Langkah pertama selalu sama: matikan kunci atau ganti kata sandinya. Baru setelah itu bersihkan riwayatnya.
### Ringkasan
- Ubah, `git add`, `git commit`, `git push`.
- Baca `git diff` sebelum menyimpan.
- Satu pekerjaan, satu cabang.
- Rahasia masuk `.gitignore` sejak hari pertama.
! fatal: not a git repository | Folder ini belum memakai Git. | Kamu berada di folder yang salah. | Pindah ke folder proyek, atau jalankan `git init`.
! Updates were rejected because the remote contains work that you do not have locally | Ada commit di GitHub yang belum kamu punya. | Teman mengirim lebih dulu. | Jalankan `git pull`, selesaikan tabrakan kalau ada, lalu `git push`.
! Permission denied (publickey) | GitHub tidak mengenal kuncimu. | Kunci SSH belum dibuat atau belum didaftarkan. | Tempelkan isi file `.pub` di pengaturan GitHub, lalu coba `ssh -T git@github.com`.
! error: src refspec main does not match any | Belum ada commit untuk dikirim. | Lupa commit, atau nama cabangnya bukan `main`. | Buat satu commit, lalu periksa dengan `git branch`.
?? gt-dasar-simpan | isi | Menyimpan perubahan | 20
Lengkapi supaya semua perubahan dipilih, disimpan dengan pesan, lalu dikirim.
```start
git ___ .
git ___ -m "Tambah daftar harga"
git ___
```
```solve
git add .
git commit -m "Tambah daftar harga"
git push
```
~ git add . :: Perubahan dipilih
~ git commit -m "Tambah daftar harga" :: Disimpan dengan pesan
~ git push :: Dikirim ke GitHub
* Urutannya: pilih, simpan, kirim.
?? gt-dasar-cabang | tulis | Bekerja di cabang | 30
Buat cabang `tema-gelap` dan pindah ke sana. Lalu kembali ke `main` dan gabungkan `tema-gelap`. Tulis tiga perintah dengan `git switch` dan `git merge`.
```solve
git switch -c tema-gelap
git switch main
git merge tema-gelap
```
~ git switch -c tema-gelap :: Cabang dibuat dan dibuka
~ git switch main :: Kembali ke main
~ git merge tema-gelap :: Cabangnya digabungkan
* Pilihan `-c` berarti *create*.
?? gt-dasar-tabrakan | perbaiki | Menyelesaikan tabrakan | 30 | text
Gabungkan kedua versi menjadi `<p>Kopi susu 18000</p>`, dan hapus semua penanda.
```start
<h1>Kedai</h1>
<<<<<<< HEAD
<p>Kopi susu</p>
=======
<p>Kopi 18000</p>
>>>>>>> harga
```
```solve
<h1>Kedai</h1>
<p>Kopi susu 18000</p>
```
~ <p>Kopi susu 18000</p> :: Kedua perubahan digabung
!~ <<<<<<< :: Penanda atas dihapus
!~ >>>>>>> :: Penanda bawah dihapus
!~ ======= :: Penanda tengah dihapus
* Yang tersisa hanya HTML biasa.
?? gt-dasar-abaikan | tulis | Isi .gitignore | 25
Tulis isi `.gitignore` yang mengabaikan folder `node_modules/`, file `.env`, dan semua file berakhiran `.log`.
```solve
node_modules/
.env
*.log
```
~ node_modules/ :: Folder paket diabaikan
~ .env :: Rahasia diabaikan
~ *.log :: Semua catatan diabaikan
* Tanda bintang berarti “apa saja”.
