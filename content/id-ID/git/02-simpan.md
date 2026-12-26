# Menyimpan perubahan
## gt-init | Repositori pertamamu | Menyalakan Git di sebuah folder. | 6 | git-init,book-mulai
Git tidak mengawasi seluruh komputer. Kamu menyalakannya di setiap folder proyek dengan `git init`:
```bash
mkdir kedai
cd kedai
git init
```
```out
Initialized empty Git repository in /home/sabrina/kedai/.git/
```
Tidak ada yang tampak berubah, tetapi sekarang ada folder tersembunyi `.git`:
```bash
ls -A
```
```out
.git
```
**Seluruh riwayat proyekmu** ada di dalam `.git`. Menghapus folder itu menghapus semua riwayat, sedangkan file kerjamu tetap ada.
### Menyimpan sesuatu
```bash
echo '<h1>Kedai Sabrina</h1>' > index.html
git add index.html
git commit -m "Tambah halaman awal"
```
```out
[main (root-commit) 55483b0] Tambah halaman awal
 1 file changed, 1 insertion(+)
 create mode 100644 index.html
```
: main :: Cabang tempat commit ini dibuat.
: root-commit :: Commit pertama di repo ini.
: huruf dan angka setelahnya :: Nama pendek commit. Di komputermu pasti berbeda.
: 1 file changed, 1 insertion(+) :: Satu file berubah, satu baris bertambah.
### Di folder mana menjalankannya?
Jalankan di folder **terluar** proyekmu, dan cukup sekali. Folder di dalamnya otomatis ikut.
> Jangan menjalankan `git init` di folder rumah atau Desktop. Git akan mencoba mengawasi semua file pribadimu. Kalau terlanjur, hapus folder `.git` yang ada di sana.
! fatal: not a git repository (or any of the parent directories): .git | Folder ini belum memakai Git. | Kamu berada di folder yang salah, atau belum menjalankan `git init`. | Periksa dengan `pwd`, lalu pindah ke folder proyek.
?? gt-init-mulai | tulis | Dari folder kosong | 20
Nyalakan Git di folder ini, pilih file `index.html`, lalu simpan dengan pesan `Tambah halaman awal`.
```solve
git init
git add index.html
git commit -m "Tambah halaman awal"
```
~ git init :: Git dinyalakan
~ git add index.html :: File dipilih
~ git commit -m "Tambah halaman awal" :: Disimpan dengan pesan
* Urutannya: init, add, commit.
## gt-tiga | Tiga tempat sebuah perubahan | Folder kerja, area siap, dan riwayat. | 8 | git-status,book-rekam
Ini gagasan terpenting di Git. Sebuah perubahan melewati tiga tempat:
```text
Folder kerja  ──git add──▶  Area siap  ──git commit──▶  Riwayat
(sedang diubah)             (sudah dipilih)             (tersimpan)
```
Bayangkan memotret keluarga. Semua orang ada di rumah (folder kerja). Kamu memanggil beberapa ke depan kamera (area siap). Lalu kamu menekan tombolnya (commit).
### Bertanya dengan git status
```bash
echo 'Es jeruk 8000' >> menu.txt
echo 'Buka jam 7' > info.txt
git status
```
```out
On branch main
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   menu.txt

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	info.txt

no changes added to commit (use "git add" and/or "git commit -a")
```
: Changes not staged for commit :: File yang sudah dikenal Git, sudah diubah, tetapi belum dipilih.
: Untracked files :: File baru yang belum pernah dicatat.

Git juga memberi tahu perintah berikutnya di dalam kurung. Kalau bingung, `git status` selalu menjadi langkah pertama yang aman, karena hanya membaca.
### Versi pendek
```bash
git add menu.txt
git status --short
```
```out
M  menu.txt
?? info.txt
```
Dua kolom huruf di depan berarti **area siap** lalu **folder kerja**:
: M di kolom pertama :: Berubah dan sudah dipilih.
: M di kolom kedua :: Berubah, belum dipilih.
: ?? :: Belum dicatat.
: A di kolom pertama :: File baru yang sudah dipilih.
### Mengapa ada area siap?
Supaya satu commit berisi satu hal. Sore ini kamu memperbaiki harga dan mengubah warna. Pilih file harga dulu lalu commit, kemudian file warna. Riwayatnya rapi walaupun kerjanya campur.
### Satu file di dua tempat
```bash
echo 'Roti bakar 15000' >> menu.txt
git status --short
```
```out
MM menu.txt
?? info.txt
```
`MM` berarti ada perubahan yang sudah dipilih, dan ada perubahan baru setelah itu. `git add` memotret isi file **pada saat itu**, jadi baris roti bakar belum ikut. Jalankan `git add menu.txt` sekali lagi.
?? gt-tiga-baca | tulis | Lihat lalu pilih | 20
Tampilkan status versi pendek, lalu pilih file `menu.txt`.
```solve
git status --short
git add menu.txt
```
~ git status --short :: Status dilihat dalam bentuk pendek
~ git add menu.txt :: File dipilih
* Status dulu, baru add.
## gt-add | Memilih perubahan | Satu file, satu folder, atau sebagian isi file. | 8 | git-add
: git add menu.txt :: Satu file.
: git add menu.txt gaya.css :: Beberapa file.
: git add foto/ :: Semua yang ada di folder `foto`.
: git add '*.css' :: Semua file CSS, termasuk di dalam subfolder.
: git add . :: Semua perubahan mulai dari folder ini ke dalam.
: git add -A :: Semua perubahan di seluruh repo.
```bash
git add .
git status --short
```
```out
A  foto/kopi.jpg
A  foto/teh.jpg
D  gaya.css
M  menu.txt
```
File yang dihapus (`D`) juga perlu dipilih, karena menghapus adalah perubahan.
### Batal memilih
```bash
git restore --staged foto/teh.jpg
git status --short
```
```out
A  foto/kopi.jpg
D  gaya.css
M  menu.txt
?? foto/teh.jpg
```
Isi filenya tidak disentuh. Hanya status "dipilih"-nya yang dicabut.
### Memilih sebagian isi file
Kamu mengubah dua hal di satu file, tetapi ingin menyimpannya terpisah. Pakai `git add -p`. Git memperlihatkan setiap bagian dan bertanya:
```text
(1/2) Stage this hunk [y,n,q,a,d,j,J,g,/,e,p,P,?]?
```
: y :: Ya, pilih bagian ini.
: n :: Lewati.
: s :: Pecah menjadi bagian yang lebih kecil. Muncul kalau bisa dipecah.
: q :: Selesai.
: ? :: Tampilkan arti semua huruf.

Selain merapikan commit, `-p` memaksamu membaca ulang setiap perubahan. Banyak `console.log` yang tertinggal ketahuan di sini.
> `git add .` cepat, tetapi gampang membawa file yang tidak sengaja ada. Lihat `git status` dulu sebelum menjalankannya.
?? gt-add-dua | tulis | Dua commit yang rapi | 25
File `menu.txt` dan `gaya.css` berubah untuk alasan berbeda. Simpan `menu.txt` dengan pesan `Perbarui harga`, lalu `gaya.css` dengan pesan `Ubah warna judul`.
```solve
git add menu.txt
git commit -m "Perbarui harga"
git add gaya.css
git commit -m "Ubah warna judul"
```
~ git add menu.txt git commit -m "Perbarui harga" :: Harga disimpan sendiri
~ git add gaya.css git commit -m "Ubah warna judul" :: Warna disimpan sendiri
!~ git add . :: Tidak mengambil semuanya sekaligus
* Setiap commit didahului `git add` untuk satu file.
?? gt-add-sebagian | isi | Memilih sebagian | 20
Lengkapi supaya Git menanyakan setiap bagian perubahan di `menu.txt`.
```start
git add ___ menu.txt
```
```solve
git add -p menu.txt
```
~ git add -p menu.txt :: Setiap bagian ditanyakan
* Hurufnya dari kata *patch*.
## gt-commit | Menyimpan dengan commit | Isi sebuah commit, dan kapan membuatnya. | 7 | git-commit,book-rekam
```bash
git commit -a -m "Naikkan harga teh tarik"
```
```out
[main 971b6ac] Naikkan harga teh tarik
 1 file changed, 1 insertion(+), 1 deletion(-)
```
Pilihan `-a` memilih semua file yang **sudah dikenal** lalu langsung menyimpannya. File baru tetap harus di-`add` dulu.
### Apa yang ada di dalam commit?
```bash
git log -1
```
```out
commit 971b6ac406a3781b26a757e51c37fc621759979f (HEAD -> main)
Author: Sabrina <sabrina@contoh.id>
Date:   Tue Dec 1 08:56:00 2026 +0700

    Naikkan harga teh tarik
```
: commit :: Nama lengkapnya, 40 huruf dan angka. Dihitung dari isinya, jadi isi yang berbeda selalu menghasilkan nama yang berbeda.
: Author dan Date :: Siapa dan kapan.
: Pesan :: Alasan darimu.
: Induk :: Commit sebelumnya. Tidak tampil di sini, tetapi inilah yang merangkai commit menjadi riwayat.

Cukup sebutkan 7 huruf pertama saat memakainya di perintah lain.
### Seberapa sering?
Setiap kali satu langkah kecil selesai dan programnya masih jalan. Commit itu gratis, seketika, dan hanya ada di komputermu sampai dikirim. Tiga ukuran yang baik:
- Kamu bisa menjelaskannya dalam satu kalimat tanpa kata "dan".
- Kalau dibatalkan, tidak ada hal lain yang ikut hilang.
- Programnya tetap jalan di titik itu.
### Kalau tidak ada yang berubah
```bash
git commit -m "Coba lagi"
```
```out
On branch main
nothing to commit, working tree clean
```
Git menolak commit kosong. Kalau kamu yakin sudah mengubah sesuatu, periksa apakah filenya sudah disimpan di editor.
?? gt-commit-semua | tulis | Simpan yang sudah dikenal | 20
Simpan semua perubahan pada file yang sudah dikenal Git dalam **satu** perintah, dengan pesan `Perbaiki ejaan menu`.
```solve
git commit -a -m "Perbaiki ejaan menu"
```
~ git commit -a :: Semua file yang dikenal ikut
~ "Perbaiki ejaan menu" :: Pesannya benar
!~ git add :: Cukup satu perintah
* Pilihannya `-a` lalu `-m`.
## gt-diff | Melihat apa yang berubah | Membaca diff sebelum menyimpan. | 8 | git-diff
```bash
sed -i 's/Kopi susu 18000/Kopi susu 20000/' menu.txt
git diff
```
```out
diff --git a/menu.txt b/menu.txt
index 2c18151..e62f3d2 100644
--- a/menu.txt
+++ b/menu.txt
@@ -1,3 +1,3 @@
 Kopi hitam 10000
-Kopi susu 18000
+Kopi susu 20000
 Teh tarik 12000
```
Baca dari atas:
: --- a/ dan +++ b/ :: Versi lama dan versi baru dari file yang sama.
: @@ -1,3 +1,3 @@ :: Bagian yang ditampilkan: mulai baris 1 sebanyak 3 baris, di versi lama dan baru.
: Baris dengan - :: Ada di versi lama, sekarang hilang.
: Baris dengan + :: Ada di versi baru.
: Baris tanpa tanda :: Tidak berubah, ditampilkan supaya kamu tahu letaknya.

Git tidak mengenal "mengubah baris". Mengubah selalu berarti satu baris dihapus dan satu baris ditambah.
### Diff mana yang dibandingkan?
: git diff :: Folder kerja dibanding area siap. Yang **belum** dipilih.
: git diff --staged :: Area siap dibanding commit terakhir. Yang **akan** disimpan.
: git diff HEAD :: Keduanya sekaligus.
```bash
git add menu.txt
git diff
git diff --staged --stat
```
```out
 menu.txt | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
```
`git diff` tidak menampilkan apa pun karena semuanya sudah dipilih. Ini sering dikira kesalahan.
### Kata demi kata
Untuk kalimat panjang, perubahan satu kata lebih mudah dibaca begini:
```bash
git diff --staged --word-diff
```
```out
diff --git a/menu.txt b/menu.txt
index 2c18151..e62f3d2 100644
--- a/menu.txt
+++ b/menu.txt
@@ -1,3 +1,3 @@
Kopi hitam 10000
Kopi susu [-18000-]{+20000+}
Teh tarik 12000
```
> Kebiasaan yang menyelamatkan: jalankan `git diff --staged` sebelum setiap commit. Butuh sepuluh detik, dan sering menemukan kata sandi atau kode percobaan yang tertinggal.
?? gt-diff-siap | ganti | Yang akan disimpan | 20
Perintah ini tidak menampilkan apa pun karena semua perubahan sudah dipilih. Ubah supaya menampilkan yang akan disimpan.
```start
git diff
```
```solve
git diff --staged
```
~ git diff --staged :: Area siap dibandingkan dengan commit terakhir
* Tambahkan satu pilihan.
?? gt-diff-baca | hapus | Membaca hasil diff | 20 | text
Terapkan diff ini dengan tangan: buang baris lama beserta semua tanda di depannya, sehingga tersisa isi file yang baru.
```start
Kopi hitam 10000
-Kopi susu 18000
+Kopi susu 20000
Teh tarik 12000
```
```solve
Kopi hitam 10000
Kopi susu 20000
Teh tarik 12000
```
~ Kopi susu 20000 :: Baris baru ada
!~ 18000 :: Baris lama hilang
!~ + :: Tanda tambah hilang
* Baris `-` dihapus, dan baris `+` tinggal dibuang tandanya.
## gt-pesan | Pesan commit yang berguna | Menjelaskan mengapa, bukan hanya apa. | 7 | book-kontribusi,conv-commits
Pembaca pesanmu yang paling sering adalah kamu sendiri, enam bulan lagi, saat mencari sebab sebuah kesalahan.
```banding text
update
fix
revisi terakhir
---
Perbaiki total yang salah saat keranjang kosong
Tambah pencarian menu
Hapus tombol cetak yang tidak dipakai
---
Dari daftar kedua, kamu bisa menemukan commit yang dicari tanpa membuka isinya.
```
### Bentuk yang lazim
```text
Batasi pesanan 20 porsi per orang

Kemarin satu pesanan 500 porsi membuat stok minus.
Batasnya diperiksa di server karena formulir bisa diubah.

Menutup #42
```
: Baris pertama :: Ringkasan sekitar 50 huruf, diawali kata kerja: Tambah, Perbaiki, Hapus, Ubah.
: Baris kedua :: Kosong. Git memakainya untuk memisahkan ringkasan dari isi.
: Isi :: **Mengapa** perubahan ini perlu. Yang berubah sudah terlihat di diff.
: Baris terakhir :: Nomor issue, kalau ada.

Ujilah ringkasanmu dengan kalimat ini: "Kalau commit ini dipasang, ia akan … *batasi pesanan 20 porsi per orang*."
### Menulis pesan panjang
Jalankan `git commit` tanpa `-m`, dan editor akan terbuka. Bisa juga dengan dua `-m`, masing-masing menjadi satu paragraf:
```bash
git commit -m "Batasi pesanan 20 porsi" -m "Pesanan 500 porsi membuat stok minus."
```
### Awalan jenis
Banyak tim memakai **Conventional Commits**: `feat:` untuk fitur, `fix:` untuk perbaikan, `docs:` untuk dokumen, `chore:` untuk urusan rumah tangga.
```text
feat: tambah pencarian menu
fix: total salah saat keranjang kosong
feat!: hapus API versi 1
```
Tanda `!` berarti ada yang tidak lagi cocok dengan versi lama. Dengan pola ini, nomor versi dan catatan rilis bisa dibuat otomatis. Tidak wajib. Ikuti kebiasaan proyek yang kamu masuki.
?? gt-pesan-ganti | ganti | Pesan yang menjelaskan | 20
Ganti pesannya menjadi `Perbaiki total saat keranjang kosong`.
```start
git commit -m "fix lagi"
```
```solve
git commit -m "Perbaiki total saat keranjang kosong"
```
~ git commit -m "Perbaiki total saat keranjang kosong" :: Pesannya menjelaskan perbaikannya
!~ fix lagi :: Pesan lama hilang
* Hanya tulisan di dalam tanda kutip yang berubah.
?? gt-pesan-jenis | isi | Awalan yang tepat | 20 | text
Isi awalan Conventional Commits: yang pertama fitur baru, yang kedua perbaikan kesalahan, yang ketiga perubahan dokumen.
```start
___: tambah mode gelap
___: harga tampil minus
___: jelaskan cara memasang
```
```solve
feat: tambah mode gelap
fix: harga tampil minus
docs: jelaskan cara memasang
```
~ feat: tambah mode gelap :: Fitur baru
~ fix: harga tampil minus :: Perbaikan
~ docs: jelaskan cara memasang :: Dokumen
* Dari kata *feature*, *fix*, dan *documentation*.
## gt-abaikan | File yang tidak boleh ikut | .gitignore, dan cara mengeluarkan yang terlanjur. | 9 | git-ignore,gh-ignore
Beberapa file tidak boleh masuk riwayat:
: Bisa dibuat ulang :: `node_modules/`, `vendor/`, `dist/`, `build/`.
: Rahasia :: `.env`, kunci API, kata sandi.
: Milik komputermu :: `.DS_Store`, `Thumbs.db`, catatan `*.log`.

Tulis polanya di file bernama `.gitignore` di folder terluar:
```bash
cat > .gitignore <<'AKHIR'
node_modules/
.env
*.log
!penting.log
/catatan.txt
AKHIR
mkdir -p node_modules/paket
touch node_modules/paket/index.js .env galat.log penting.log catatan.txt
git status --short
```
```out
?? .gitignore
?? penting.log
```
Yang tampil hanya `.gitignore` dan `penting.log`.
: node_modules/ :: Garis miring di akhir berarti folder.
: *.log :: Bintang berarti apa saja.
: !penting.log :: Tanda seru mengecualikan dari aturan di atasnya.
: /catatan.txt :: Garis miring di depan berarti hanya di folder ini, bukan di subfolder.
: **/cache/ :: Dua bintang berarti di kedalaman mana pun.
### Mengapa file ini diabaikan?
```bash
git check-ignore -v galat.log
```
```out
.gitignore:3:*.log	galat.log
```
Jawabannya menyebut file, nomor baris, dan pola yang cocok.
### Yang terlanjur dicatat
`.gitignore` hanya berlaku untuk file yang **belum** dicatat. Kalau `.env` sudah pernah di-commit, keluarkan dari catatan tanpa menghapus filenya:
```bash
git rm --cached .env
git commit -m "Berhenti mencatat .env"
```
```out
rm '.env'
[main c1f14bb] Berhenti mencatat .env
 1 file changed, 0 insertions(+), 0 deletions(-)
 delete mode 100644 .env
```
> Isi lama `.env` masih ada di riwayat. Kalau pernah dikirim ke GitHub, ganti semua rahasianya. Caranya ada di materi **Rahasia yang terlanjur terkirim**.
### Contoh isian untuk teman
Simpan `.env.example` berisi nama-namanya saja, lalu commit file itu:
```text
DB_SANDI=
KUNCI_API=
```
GitHub menyediakan `.gitignore` siap pakai untuk ratusan bahasa saat kamu membuat repo baru, dan di github.com/github/gitignore.
?? gt-abaikan-node | tulis | Proyek Node.js | 25 | text
Tulis isi `.gitignore` yang mengabaikan folder `node_modules/`, folder `dist/`, file `.env`, dan semua file `.log`, tetapi tetap mencatat `contoh.log`.
```solve
node_modules/
dist/
.env
*.log
!contoh.log
```
~ node_modules/ :: Paket diabaikan
~ dist/ :: Hasil build diabaikan
~ .env :: Rahasia diabaikan
~ *.log !contoh.log :: Pengecualian ditulis setelah aturannya
* Pengecualian diawali tanda seru dan harus di bawah pola yang dikecualikan.
?? gt-abaikan-keluar | perbaiki | Jangan hapus filenya | 25
Perintah ini menghapus `.env` dari komputermu juga. Perbaiki supaya hanya keluar dari catatan Git.
```start
git rm .env
```
```solve
git rm --cached .env
```
~ git rm --cached .env :: Filenya tetap ada di komputermu
* Pilihannya berarti "hanya di catatan".
## gt-pindah | Menghapus dan mengganti nama file | Supaya riwayat filenya tetap tersambung. | 6 | git-rm,git-mv
### Menghapus
```bash
git rm gaya.css
git status --short
```
```out
rm 'gaya.css'
D  gaya.css
```
`git rm` menghapus file sekaligus memilih penghapusannya. Hasilnya sama dengan menghapus lewat pengelola file lalu menjalankan `git add`.
### Mengganti nama atau memindahkan
```bash
git mv menu.txt daftar-menu.txt
git status --short
```
```out
R  menu.txt -> daftar-menu.txt
D  gaya.css
```
`R` berarti *renamed*. Git sebenarnya tidak menyimpan catatan "ganti nama". Ia menebak dari isi yang mirip. Karena itu, **ganti nama dan ubah isi di dua commit terpisah**. Kalau keduanya sekaligus dan isinya jauh berubah, Git menganggapnya file baru.
```bash
git log --oneline --follow daftar-menu.txt
```
```out
cfe5108 (HEAD -> main) Ganti nama daftar menu
8fbb8ad Tambah daftar menu
```
Dengan `--follow`, riwayat sebelum ganti nama ikut tampil.
### Huruf besar dan kecil
Di Windows dan macOS, `Menu.js` dan `menu.js` dianggap file yang sama, sedangkan di Linux berbeda. Mengganti besar kecilnya lewat pengelola file sering tidak terbaca Git, lalu situsmu rusak di server. Pakai `git mv Menu.js menu.js`.
?? gt-pindah-nama | tulis | Pindah ke folder | 20
Pindahkan `logo.png` ke `gambar/logo.png` dengan Git, lalu simpan dengan pesan `Pindahkan logo`.
```solve
git mv logo.png gambar/logo.png
git commit -m "Pindahkan logo"
```
~ git mv logo.png gambar/logo.png :: Dipindahkan dengan Git
~ git commit -m "Pindahkan logo" :: Perpindahannya disimpan
* `git mv` sudah sekaligus memilih perubahannya.
