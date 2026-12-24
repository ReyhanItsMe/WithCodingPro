# Membatalkan
## gt-restore | Membuang perubahan yang belum disimpan | git restore untuk satu file atau semuanya. | 6 | git-restore,book-batal
Kamu mencoba sesuatu, dan hasilnya kacau. File `menu.txt` rusak, dan `gaya.css` sudah telanjur dipilih:
```bash
git status --short
```
```out
M  gaya.css
 M menu.txt
```
### Mengembalikan file kerja
```bash
git restore menu.txt
cat menu.txt
```
```out
Kopi hitam 10000
Kopi susu 18000
Teh tarik 12000
```
Isinya kembali seperti yang terakhir dipilih atau disimpan.
> Ini salah satu dari sedikit perintah Git yang **tidak bisa dibatalkan**. Perubahan yang belum pernah di-`add` atau di-commit tidak punya cadangan.
### Mengeluarkan dari area siap
```bash
git restore --staged gaya.css
git status --short
```
```out
 M gaya.css
```
Perubahannya masih ada di file, hanya tidak lagi terpilih.
### Mengambil versi dari commit lain
```bash
git restore --source=HEAD~2 index.html
```
: git restore . :: Membuang semua perubahan yang belum dipilih.
: git restore --staged --worktree menu.txt :: Membatalkan pilihan sekaligus membuang perubahannya.
: git restore -p menu.txt :: Memilih bagian mana yang dibuang.

Tutorial lama memakai `git checkout -- menu.txt`. Artinya sama. Perintah `restore` dibuat supaya tidak tertukar dengan pindah cabang.
! error: pathspec 'menu.tx' did not match any file(s) known to git | Git tidak mengenal nama file itu. | Salah ketik, atau filenya belum pernah dicatat. | Periksa namanya dengan `git status` atau `git ls-files`.
?? gt-restore-dua | tulis | Batal pilih, lalu buang | 25
Keluarkan `gaya.css` dari area siap, lalu buang perubahannya. Tulis dua perintah terpisah.
```solve
git restore --staged gaya.css
git restore gaya.css
```
~ git restore --staged gaya.css :: Dikeluarkan dari area siap
~ git restore gaya.css :: Perubahannya dibuang
* Yang pertama memakai `--staged`, yang kedua tidak.
## gt-amend | Memperbaiki commit terakhir | Pesan salah ketik atau ada file yang tertinggal. | 6 | git-commit,book-batal
Kamu baru saja menyimpan, lalu sadar pesannya salah ketik dan `promo.txt` tertinggal:
```bash
git log --oneline -2
git status --short
```
```out
73cfa02 (HEAD -> main) Tamabh es jeruk
8d04a7a Tambah gaya dasar
?? promo.txt
```
Perbaiki tanpa membuat commit baru:
```bash
git add promo.txt
git commit --amend -m "Tambah es jeruk"
git log --oneline -2
```
```out
[main 1ae5f6f] Tambah es jeruk
 Date: Tue Dec 1 09:03:00 2026 +0700
 2 files changed, 2 insertions(+)
 create mode 100644 promo.txt
1ae5f6f (HEAD -> main) Tambah es jeruk
8d04a7a Tambah gaya dasar
```
Perhatikan nama commitnya **berubah**. Git tidak menyunting commit lama. Ia membuat commit pengganti dan melepas yang lama.
: --amend -m "pesan" :: Mengganti pesan.
: --amend --no-edit :: Menambahkan file yang tertinggal, pesannya tetap.
### Kapan tidak boleh
Kalau commit itu sudah kamu kirim ke cabang yang dipakai orang lain. Mereka punya commit lama, kamu punya penggantinya, dan riwayat kalian berpisah. Untuk cabang bersama, buat commit baru saja.
?? gt-amend-tinggal | tulis | File yang tertinggal | 25
Masukkan `gaya.css` ke commit terakhir tanpa mengubah pesannya. Tulis dua perintah.
```solve
git add gaya.css
git commit --amend --no-edit
```
~ git add gaya.css :: File dipilih
~ git commit --amend --no-edit :: Commit terakhir diperbarui, pesannya tetap
* `--no-edit` berarti pesannya tidak ditanyakan lagi.
## gt-reset | Mundur dengan git reset | Tiga pilihan: soft, mixed, dan hard. | 8 | git-reset,book-reset
`git reset` memindahkan cabang ke commit lain. Commit setelahnya tidak lagi ada di cabang itu. Yang membedakan ketiga pilihannya adalah nasib **isi filenya**:
: --soft :: Isi file tetap, dan sudah terpilih. Siap disimpan ulang.
: --mixed :: Isi file tetap, tetapi belum terpilih. Ini bawaannya.
: --hard :: Isi file **ikut mundur**. Perubahan yang belum disimpan hilang.
### Menggabungkan dua commit menjadi satu
```bash
git log --oneline -3
git reset --soft HEAD~2
git status --short
git commit -m "Tambah minuman dingin"
git log --oneline -2
```
```out
b6754fa (HEAD -> main) Tambah es teh
05ab38c Tambah es jeruk
8d04a7a Tambah gaya dasar
M  menu.txt
[main 26f59ea] Tambah minuman dingin
 1 file changed, 2 insertions(+)
26f59ea (HEAD -> main) Tambah minuman dingin
8d04a7a Tambah gaya dasar
```
Dua commit kecil menjadi satu, tanpa mengetik ulang apa pun.
### Membuang sepenuhnya
```bash
git reset --hard HEAD~1
cat menu.txt
```
```out
HEAD is now at 8d04a7a Tambah gaya dasar
Kopi hitam 10000
Kopi susu 18000
Teh tarik 12000
```
> Sebelum `--hard`, jalankan `git status`. Commit yang dibuang masih bisa diselamatkan lewat reflog, tetapi perubahan yang **belum** di-commit tidak bisa.
### Reset atau revert?
`reset` mengubah riwayat, jadi hanya untuk commit yang belum dikirim. Untuk yang sudah dikirim, pakai `revert` di materi berikutnya.
?? gt-reset-lunak | isi | Simpan ulang dengan rapi | 25
Tiga commit terakhir ingin digabung menjadi satu, dan perubahannya harus tetap ada dan terpilih.
```start
git reset ___ HEAD~___
git commit -m "Tambah halaman kontak"
```
```solve
git reset --soft HEAD~3
git commit -m "Tambah halaman kontak"
```
~ git reset --soft HEAD~3 :: Mundur tiga commit, isinya tetap terpilih
~ git commit -m "Tambah halaman kontak" :: Disimpan sebagai satu commit
* Pilihan yang paling lembut.
?? gt-reset-aman | perbaiki | Jangan sampai hilang | 25
Orang ini hanya ingin membatalkan commit terakhir, tetapi tetap memegang perubahannya di file. Perintahnya akan menghapus semuanya. Perbaiki dengan pilihan bawaan yang ditulis lengkap.
```start
git reset --hard HEAD~1
```
```solve
git reset --mixed HEAD~1
```
~ git reset --mixed HEAD~1 :: Commit dibatalkan, isi file tetap
!~ --hard :: Tidak ada yang dihapus
* Pilihan di antara `--soft` dan `--hard`.
## gt-revert | Membalik commit yang sudah dibagikan | Membatalkan tanpa menulis ulang riwayat. | 6 | git-revert
Harga kopi susu salah tulis menjadi 1800, dan commit-nya sudah dikirim. Setelah itu masih ada commit lain yang benar.
```bash
git log --oneline -3
git revert --no-edit HEAD~1
cat menu.txt
```
```out
493c150 (HEAD -> main) Tambah es teh
e9b0068 Ubah harga kopi susu
8d04a7a Tambah gaya dasar
Auto-merging menu.txt
[main d7f7839] Revert "Ubah harga kopi susu"
 Date: Tue Dec 1 09:17:00 2026 +0700
 1 file changed, 1 insertion(+), 1 deletion(-)
Kopi hitam 10000
Kopi susu 18000
Teh tarik 12000
Es teh 5000
```
Git membuat commit **baru** yang isinya kebalikan dari commit itu. Harga kembali 18000, dan es teh tetap ada.
: Tanpa --no-edit :: Editor terbuka untuk menulis alasannya. Sebaiknya diisi.
: git revert a1b2c3d..HEAD :: Membalik beberapa commit, dari setelah `a1b2c3d` sampai yang terbaru.
: git revert -n :: Membalik tanpa langsung menyimpan.
### Membalik penggabungan
Commit gabungan punya dua induk, jadi Git perlu tahu mana yang dianggap utama. Biasanya nomor 1, yaitu cabang yang menerima:
```bash
git revert -m 1 6107bb6
```
> Setelah gabungan dibalik, menggabungkan cabang yang sama lagi **tidak** membawa isinya kembali, karena Git menganggap commit itu sudah masuk. Balik dulu commit pembaliknya dengan `git revert`.
?? gt-revert-kirim | ganti | Sudah terlanjur dikirim | 25
Commit `a1b2c3d` sudah dipakai teman. Ganti perintah ini dengan yang aman untuk riwayat bersama.
```start
git reset --hard a1b2c3d~1
```
```solve
git revert a1b2c3d
```
~ git revert a1b2c3d :: Dibalik dengan commit baru
!~ reset :: Riwayat tidak ditulis ulang
* Perintahnya diikuti nama commit yang ingin dibalik.
## gt-reflog | Menyelamatkan yang terasa hilang | Catatan semua tempat yang pernah kamu kunjungi. | 7 | git-reflog,book-pulih
Kamu salah menjalankan reset, dan commit terakhir lenyap:
```bash
git reset --hard HEAD~1
git log --oneline
```
```out
HEAD is now at 8d04a7a Tambah gaya dasar
8d04a7a (HEAD -> main) Tambah gaya dasar
8fbb8ad Tambah daftar menu
55483b0 Tambah halaman awal
```
Tenang. Git mencatat setiap perpindahan `HEAD` di komputermu:
```bash
git reflog
```
```out
8d04a7a (HEAD -> main) HEAD@{0}: reset: moving to HEAD~1
05ab38c HEAD@{1}: commit: Tambah es jeruk
8d04a7a (HEAD -> main) HEAD@{2}: commit: Tambah gaya dasar
8fbb8ad HEAD@{3}: commit: Tambah daftar menu
55483b0 HEAD@{4}: commit (initial): Tambah halaman awal
```
Baris `HEAD@{1}` adalah posisi sebelum reset. Kembali ke sana:
```bash
git reset --hard HEAD@{1}
git log --oneline -1
```
```out
HEAD is now at 05ab38c Tambah es jeruk
05ab38c (HEAD -> main) Tambah es jeruk
```
### Menyelamatkan cabang yang terhapus
Cari commit terakhirnya di reflog, lalu buat cabang baru di sana:
```bash
git switch -c harga-pulih 8fbb8ad
```
### Batasnya
- Reflog hanya ada di komputermu. Di GitHub atau di salinan teman, isinya berbeda.
- Catatannya disimpan 90 hari. Untuk commit yang sudah tidak terhubung ke cabang mana pun, 30 hari.
- Yang tidak pernah di-commit tidak ada di sini.

Kesimpulannya: **kalau ragu, commit dulu**. Yang sudah di-commit hampir tidak mungkin benar-benar hilang.
?? gt-reflog-pulih | tulis | Kembali ke sebelum reset | 25
Tampilkan catatan perpindahan, lalu kembalikan cabang ke posisi satu langkah sebelumnya beserta isi filenya.
```solve
git reflog
git reset --hard HEAD@{1}
```
~ git reflog :: Catatannya dibaca
~ git reset --hard HEAD@{1} :: Kembali ke posisi sebelumnya
* Posisi sebelumnya bernomor 1.
## gt-clean | Membuang file yang tidak dicatat | git clean, selalu dengan percobaan dulu. | 5 | git-clean
`git restore` tidak menyentuh file baru yang belum dicatat. Untuk itu ada `git clean`. Lihat dulu apa yang akan dihapus:
```bash
git clean -nd
```
```out
Would remove coba.txt
Would remove percobaan/
```
: -n :: Hanya percobaan, tidak menghapus apa pun.
: -d :: Termasuk folder.
: -f :: Benar-benar menghapus. Wajib ditulis.
: -x :: Termasuk file yang diabaikan `.gitignore`.
```bash
git clean -fd
```
```out
Removing coba.txt
Removing percobaan/
```
`galat.log` selamat karena diabaikan. Dengan `-x` ia ikut terhapus, **begitu juga** `.env`. Berguna untuk memulai dari keadaan benar-benar bersih, tetapi simpan rahasiamu dulu.
> File yang dihapus `git clean` tidak masuk tempat sampah dan tidak ada di reflog.
?? gt-clean-coba | perbaiki | Coba dulu | 20
Ubah perintah ini supaya hanya menampilkan yang akan dihapus, termasuk folder.
```start
git clean -fdx
```
```solve
git clean -nd
```
~ git clean -nd :: Hanya percobaan, folder ikut dihitung
!~ x :: File yang diabaikan tidak disentuh
* Ganti `f` dengan huruf untuk percobaan, dan buang `x`.
