# Membaca riwayat
## gt-log | Menjelajahi git log | Menyaring riwayat supaya langsung ketemu. | 8 | git-log,book-riwayat
```bash
git log --oneline
```
```out
ab076f5 (HEAD -> main) Merge branch 'harga'
c856051 Ubah warna judul
7fb5682 (harga) Naikkan harga teh tarik
8d04a7a Tambah gaya dasar
8fbb8ad Tambah daftar menu
55483b0 Tambah halaman awal
```
Yang terbaru di atas. Tulisan di dalam kurung menunjukkan cabang mana yang sedang berada di commit itu.
### Dengan gambar cabang
```bash
git log --oneline --graph --all
```
```out
*   ab076f5 (HEAD -> main) Merge branch 'harga'
|\
| * 7fb5682 (harga) Naikkan harga teh tarik
* | c856051 Ubah warna judul
|/
* 8d04a7a Tambah gaya dasar
* 8fbb8ad Tambah daftar menu
* 55483b0 Tambah halaman awal
```
Setiap `*` adalah commit. Garis yang memisah lalu bertemu lagi adalah cabang yang digabung. Tanpa `--all`, yang tampil hanya cabang yang sedang dibuka.
### Menyaring
: -5 :: Lima commit terakhir.
: --author="Budi" :: Buatan satu orang.
: --since="2 weeks ago" :: Dua minggu terakhir. `--until` untuk batas akhirnya.
: --grep="harga" :: Pesannya memuat kata itu.
: -- menu.txt :: Hanya yang mengubah file ini. Dua tanda hubung memisahkan nama file dari pilihan.
```bash
git log --oneline --author="Budi"
git log --oneline -- menu.txt
```
```out
c856051 Ubah warna judul
7fb5682 (harga) Naikkan harga teh tarik
8fbb8ad Tambah daftar menu
```
### Ikut melihat isinya
: --stat :: File apa saja yang berubah dan seberapa banyak.
: -p :: Diff lengkap setiap commit.
### Bentuk sendiri
```bash
git log -3 --format="%h %an, %ad: %s" --date=format:%d/%m/%Y
```
```out
ab076f5 Sabrina, 01/12/2026: Merge branch 'harga'
c856051 Budi, 01/12/2026: Ubah warna judul
7fb5682 Sabrina, 01/12/2026: Naikkan harga teh tarik
```
: %h :: Nama pendek commit.
: %an :: Nama pembuat.
: %ad :: Tanggal, mengikuti `--date`.
: %s :: Baris pertama pesan.

> Untuk melihat apa yang ada di cabang lain tetapi belum ada di sini, pakai dua titik: `git log main..harga`.
?? gt-log-gambar | isi | Melihat semua cabang | 20
Lengkapi supaya riwayat tampil ringkas, bergambar garis, dan mencakup semua cabang.
```start
git log --___ --___ --___
```
```solve
git log --oneline --graph --all
```
~ --oneline :: Satu baris per commit
~ --graph :: Ada garis cabangnya
~ --all :: Semua cabang ikut
* Ketiganya ada di contoh kedua.
?? gt-log-saring | tulis | Mencari satu orang di satu file | 25
Tampilkan riwayat ringkas milik `Sabrina` yang hanya mengubah `menu.txt`. Tulis nama filenya di akhir, setelah dua tanda hubung.
```solve
git log --oneline --author="Sabrina" -- menu.txt
```
~ git log :: Riwayat dibaca
~ --oneline :: Ringkas
~ --author="Sabrina" :: Hanya milik Sabrina
~ -- menu.txt :: Hanya file itu
* Bentuknya: pilihan dulu, lalu ` -- `, lalu nama file.
## gt-tunjuk | Menunjuk satu commit | HEAD, tanda ~, dan melihat isi lama. | 7 | git-show,git-revisions
Hampir semua perintah menerima nama commit. Kamu tidak harus menyalin hurufnya.
: HEAD :: Commit tempat kamu berada sekarang.
: HEAD~1 :: Satu commit sebelumnya. `HEAD~3` tiga commit sebelumnya.
: main :: Commit terakhir di cabang `main`.
: main@{yesterday} :: Posisi `main` kemarin, menurut catatan di komputermu.
### Melihat satu commit
```bash
git show HEAD
```
```out
commit 8d04a7a0e56e1da1ee96763aa0f3dd9d88441a15 (HEAD -> main)
Author: Sabrina <sabrina@contoh.id>
Date:   Tue Dec 1 08:49:00 2026 +0700

    Tambah gaya dasar

diff --git a/gaya.css b/gaya.css
new file mode 100644
index 0000000..693ce9b
--- /dev/null
+++ b/gaya.css
@@ -0,0 +1 @@
+body { font-family: sans-serif; }
```
### Melihat file di masa lalu
Bentuknya `commit:nama-file`:
```bash
git show HEAD~1:menu.txt
```
```out
Kopi hitam 10000
Kopi susu 18000
Teh tarik 12000
```
Harga kopi susu masih 18000 di sana. File kerjamu tidak berubah.
### Membandingkan dua titik
```bash
git diff HEAD~1 HEAD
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
Tambahkan `-- menu.txt` untuk membandingkan satu file saja.
### Berkunjung ke masa lalu
```bash
git switch --detach HEAD~2
ls
git switch -
```
```out
HEAD is now at 8fbb8ad Tambah daftar menu
index.html
menu.txt
Previous HEAD position was 8fbb8ad Tambah daftar menu
Switched to branch 'main'
```
Keadaan ini disebut *detached HEAD*: kamu di sebuah commit, tidak di cabang mana pun. Aman untuk melihat dan mencoba. Kalau ingin menyimpan hasil percobaannya, buat cabang dengan `git switch -c nama`. `git switch -` kembali ke tempat sebelumnya.
?? gt-tunjuk-lama | tulis | Isi file dua commit lalu | 20
Tampilkan isi `index.html` seperti dua commit sebelum sekarang, tanpa mengubah file kerjamu.
```solve
git show HEAD~2:index.html
```
~ git show HEAD~2:index.html :: Isi lama ditampilkan
* Gabungkan `HEAD~2`, titik dua, dan nama filenya.
?? gt-tunjuk-banding | isi | Beda tiga commit | 20
Lengkapi supaya semua perubahan dalam tiga commit terakhir tampil.
```start
git diff ___ HEAD
```
```solve
git diff HEAD~3 HEAD
```
~ git diff HEAD~3 HEAD :: Dibandingkan dengan tiga commit sebelumnya
* Yang lama ditulis lebih dulu.
## gt-cari | Mencari di kode dan riwayat | Kapan baris ini hilang, dan siapa yang memakainya. | 7 | git-grep,git-log
### Di kode sekarang
```bash
git grep -n "Kopi"
```
```out
menu.txt:1:Kopi hitam 10000
menu.txt:2:Kopi susu 18000
```
Seperti `grep`, tetapi hanya mencari di file yang dicatat Git. Jadi `node_modules` tidak ikut, dan hasilnya cepat.
### Di seluruh riwayat
Tulisan promo Jumat sudah tidak ada. Kapan hilangnya?
```bash
git log --oneline -S "Promo Jumat"
```
```out
027ac54 (HEAD -> main) Rapikan menu
d442bbc Pasang promo Jumat
```
`-S` mencari commit yang **menambah atau menghapus** tulisan itu. Yang paling atas adalah yang menghapusnya, dan ternyata pesannya hanya "Rapikan menu". Tambahkan `-p` untuk melihat perubahannya.
: -S "teks" :: Jumlah kemunculannya berubah.
: -G "pola" :: Baris yang berubah cocok dengan pola.
: --grep="teks" :: Mencari di pesan, bukan di isi file.
### Riwayat beberapa baris saja
```bash
git log --oneline -s -L 2,2:menu.txt
```
```out
8fbb8ad Tambah daftar menu
```
`-L 2,2:menu.txt` mengikuti baris 2 dari file itu sepanjang waktu. Berguna untuk satu fungsi yang sering berubah.
?? gt-cari-hilang | tulis | Ke mana fungsi itu? | 25
Cari commit yang menambah atau menghapus tulisan `hitungDiskon`, tampilkan ringkas.
```solve
git log --oneline -S "hitungDiskon"
```
~ git log :: Mencari di riwayat
~ --oneline :: Ringkas
~ -S "hitungDiskon" :: Mencari perubahan jumlah kemunculannya
* Pilihannya huruf besar.
## gt-blame | Siapa menulis baris ini? | git blame, dan mengapa namanya tidak perlu ditakuti. | 6 | git-blame
```bash
git blame menu.txt
```
```out
8fbb8ad (Sabrina 2026-12-01 08:35:00 +0700 1) Kopi hitam 10000
e6ae0fd (Budi 2026-12-01 08:56:00 +0700 2) Kopi susu 20000
8fbb8ad (Sabrina 2026-12-01 08:35:00 +0700 3) Teh tarik 12000
```
Setiap baris disertai commit terakhir yang mengubahnya, pembuatnya, dan waktunya. Commit paling pertama di repo diberi tanda `^` di depannya.
Tujuannya bukan menyalahkan. Yang kamu cari adalah **alasannya**. Ambil nama commit di baris yang aneh, lalu baca:
```bash
git show -s --format="%an: %s" HEAD
```
```out
Budi: Samakan harga dengan pemasok baru
```
Harga itu bukan salah ketik, melainkan mengikuti pemasok baru.
### Mengabaikan perapian
Kalau suatu hari seluruh kode dirapikan otomatis, semua baris tampak dibuat oleh commit itu. Tulis nama lengkap commit perapian di file `.git-blame-ignore-revs`. GitHub membacanya sendiri. Git membacanya otomatis mulai versi 2.98. Untuk versi lama:
```bash
git config blame.ignoreRevsFile .git-blame-ignore-revs
```
: -L 10,20 :: Hanya baris 10 sampai 20.
: -w :: Abaikan perubahan spasi.
: -C :: Lacak baris yang dipindahkan dari file lain.

Di GitHub, buka sebuah file lalu tekan **Blame**. VS Code juga bisa menampilkannya di samping setiap baris.
?? gt-blame-baris | tulis | Baris tertentu saja | 20
Tampilkan siapa yang terakhir mengubah baris 5 sampai 8 dari `gaya.css`.
```solve
git blame -L 5,8 gaya.css
```
~ git blame :: Pembuat setiap baris ditampilkan
~ -L 5,8 :: Hanya baris 5 sampai 8
~ gaya.css :: File yang benar
* Pilihannya `-L awal,akhir`.
