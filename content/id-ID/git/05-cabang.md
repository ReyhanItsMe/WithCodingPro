# Cabang
## gt-cabang | Membuat dan berpindah cabang | Mencoba hal baru tanpa mengganggu yang sudah jalan. | 7 | git-switch,git-branch,book-cabang
Cabang di Git hanyalah **nama yang menunjuk ke satu commit**. Membuatnya tidak menyalin file apa pun, jadi buatlah sesering yang kamu mau.
```bash
git switch -c harga-baru
git branch
```
```out
Switched to a new branch 'harga-baru'
* harga-baru
  main
```
: git switch -c nama :: Membuat cabang lalu pindah ke sana.
: git switch nama :: Pindah ke cabang yang sudah ada.
: git switch - :: Kembali ke cabang sebelumnya.
: git branch :: Daftar cabang. Tanda bintang adalah tempatmu sekarang.
### Isi folder ikut berganti
```bash
sed -i 's/18000/20000/' menu.txt
git commit -am "Naikkan harga kopi susu"
git switch main
grep susu menu.txt
git switch harga-baru
grep susu menu.txt
```
```out
[harga-baru 99def8d] Naikkan harga kopi susu
 1 file changed, 1 insertion(+), 1 deletion(-)
Switched to branch 'main'
Kopi susu 18000
Switched to branch 'harga-baru'
Kopi susu 20000
```
Satu folder, dua keadaan. Editormu akan menampilkan isi yang sesuai dengan cabang yang terbuka.
### Nama cabang
Pakai huruf kecil dan tanda hubung, tanpa spasi. Banyak tim memberi awalan jenis pekerjaan:
```text
fitur/pencarian-menu
perbaikan/total-minus
```
### Kalau ada perubahan yang belum disimpan
Git membawanya ikut pindah kalau tidak bertabrakan. Kalau bertabrakan, Git menolak pindah supaya tidak ada yang hilang. Commit dulu, atau simpan sementara dengan `git stash`.
> Tutorial lama memakai `git checkout nama` dan `git checkout -b nama`. Artinya sama dengan `switch` dan `switch -c`.
! error: Your local changes to the following files would be overwritten by checkout | Pindah cabang akan menimpa perubahan yang belum kamu simpan. | File yang sama berbeda di cabang tujuan. | Commit perubahannya, atau jalankan `git stash` sebelum pindah.
?? gt-cabang-buat | tulis | Cabang untuk pencarian | 20
Buat cabang `fitur/pencarian` dan pindah ke sana dalam satu perintah, lalu tampilkan daftar cabang.
```solve
git switch -c fitur/pencarian
git branch
```
~ git switch -c fitur/pencarian :: Cabang dibuat dan dibuka
~ git branch :: Daftarnya ditampilkan
* Pilihan `-c` dari kata *create*.
## gt-merge | Menggabungkan cabang | Maju cepat, dan commit gabungan. | 8 | git-merge,book-gabung
Pekerjaan di cabang `harga-baru` selesai. Pindah ke cabang yang **menerima**, lalu gabungkan:
```bash
git switch main
git merge harga-baru
```
```out
Switched to branch 'main'
Updating 8d04a7a..8599de8
Fast-forward
 menu.txt | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
```
### Maju cepat (fast-forward)
Tidak ada commit baru di `main` sejak cabang dibuat, jadi Git cukup memajukan `main`. Tidak ada commit gabungan.
```text
sebelum   A──B──C            main di C, harga-baru di D
                 ╲
                  D
sesudah   A──B──C──D         keduanya di D
```
### Kalau keduanya sudah bergerak
Sekarang `es` dan `main` masing-masing punya commit baru:
```bash
git merge --no-edit es
git log --oneline --graph -4
```
```out
Merge made by the 'ort' strategy.
 menu.txt | 1 +
 1 file changed, 1 insertion(+)
*   986f6fb (HEAD -> main) Merge branch 'es'
|\
| * f06dbed (es) Tambah es teh
* | 601d03e Ubah warna judul
|/
* 8599de8 (harga-baru) Naikkan harga kopi susu
```
Git membuat **commit gabungan** dengan dua induk. Perubahan di file atau baris yang berbeda digabung otomatis.
### Memilih sendiri
: --no-ff :: Selalu membuat commit gabungan, sehingga di riwayat terlihat ada satu pekerjaan yang masuk.
: --ff-only :: Hanya mau maju cepat. Menolak kalau tidak bisa.
: --squash :: Mengambil semua perubahan sebagai satu kumpulan yang belum disimpan. Kamu yang membuat commit-nya.
?? gt-merge-arah | perbaiki | Arah yang terbalik | 25
Orang ini ingin memasukkan isi `tema-gelap` ke `main`, tetapi arahnya terbalik. Perbaiki.
```start
git switch tema-gelap
git merge main
```
```solve
git switch main
git merge tema-gelap
```
~ git switch main :: Pindah ke cabang yang menerima
~ git merge tema-gelap :: Cabang yang dibawa masuk
* Berdirilah di cabang yang akan berubah.
?? gt-merge-noff | isi | Selalu ada commit gabungan | 20
Lengkapi supaya penggabungannya selalu tercatat sebagai commit gabungan.
```start
git merge ___ fitur/pencarian
```
```solve
git merge --no-ff fitur/pencarian
```
~ git merge --no-ff fitur/pencarian :: Commit gabungan selalu dibuat
* Singkatan dari *no fast-forward*.
## gt-tabrakan | Menyelesaikan tabrakan | Saat dua cabang mengubah baris yang sama. | 10 | git-merge,book-gabung,gh-konflik
Di `main` kopi susu menjadi 20000. Di `promo` menjadi 15000. Git tidak bisa tahu mana yang benar:
```bash
git merge promo
```
```out
Auto-merging menu.txt
CONFLICT (content): Merge conflict in menu.txt
Automatic merge failed; fix conflicts and then commit the result.
```
Ini **bukan kerusakan**. Git berhenti dan bertanya. Isi filenya sekarang:
```bash
cat menu.txt
```
```out
Kopi hitam 10000
<<<<<<< HEAD
Kopi susu 20000
=======
Kopi susu 15000
>>>>>>> promo
Teh tarik 12000
```
: <<<<<<< HEAD :: Mulai dari sini adalah versi di cabang yang terbuka.
: ======= :: Pembatas.
: >>>>>>> promo :: Di atas baris ini adalah versi dari cabang `promo`.
### Empat langkah
1. Buka filenya, lalu tentukan isi yang **seharusnya**. Bisa salah satu, bisa gabungan keduanya.
2. Hapus ketiga baris penanda.
3. Jalankan programnya. Kode yang bebas penanda belum tentu benar.
4. Pilih filenya, lalu selesaikan.
```bash
cat > menu.txt <<'AKHIR'
Kopi hitam 10000
Kopi susu 20000 (Jumat 15000)
Teh tarik 12000
AKHIR
git add menu.txt
git commit -m "Gabungkan harga promo"
git log --oneline --graph -4
```
```out
[main 88fe372] Gabungkan harga promo
*   88fe372 (HEAD -> main) Gabungkan harga promo
|\
| * 3d1ea66 (promo) Pasang harga promo
* | e3e74a2 Naikkan harga kopi susu
|/
* 8d04a7a Tambah gaya dasar
```
### Jalan pintas
: git merge --abort :: Batal. Semuanya kembali seperti sebelum digabung.
: git restore --ours menu.txt :: Ambil versi cabang yang terbuka.
: git restore --theirs menu.txt :: Ambil versi cabang yang masuk.
: git diff --check :: Mencari penanda yang tertinggal.
### Melihat versi aslinya
Tabrakan lebih mudah dipahami kalau kamu tahu isi sebelum keduanya berubah:
```bash
git config --global merge.conflictStyle zdiff3
```
Sejak itu ada bagian tambahan yang diawali `|||||||`, berisi versi asal. VS Code juga menampilkan tombol **Accept Current** dan **Accept Incoming** di atas setiap tabrakan.
### Mengurangi tabrakan
- Cabang yang pendek umurnya jarang bertabrakan.
- Ambil perubahan `main` ke cabangmu secara rutin.
- Jangan merapikan seluruh file bersamaan dengan memperbaiki satu baris.
! error: Committing is not possible because you have unmerged files. | Masih ada tabrakan yang belum ditandai selesai. | File sudah diperbaiki, tetapi belum di-`add`. | Periksa `git status`, perbaiki setiap file, lalu `git add` file itu.
?? gt-tabrakan-gabung | perbaiki | Ambil keduanya | 30 | css
Judul harus berwarna `brown` **dan** berukuran `28px`. Selesaikan tabrakannya.
```start
h1 {
<<<<<<< HEAD
  color: brown;
=======
  font-size: 28px;
>>>>>>> ukuran
}
```
```solve
h1 {
  color: brown;
  font-size: 28px;
}
```
~ color: brown; :: Warna dari cabang pertama ada
~ font-size: 28px; :: Ukuran dari cabang kedua ada
!~ <<<<<<< :: Penanda atas dihapus
!~ ======= :: Pembatas dihapus
!~ >>>>>>> :: Penanda bawah dihapus
* Hanya tiga baris penanda yang dibuang.
?? gt-tabrakan-urut | tulis | Setelah file diperbaiki | 25
Isi `menu.txt` sudah kamu perbaiki. Tandai selesai, lalu simpan dengan pesan `Gabungkan promo`.
```solve
git add menu.txt
git commit -m "Gabungkan promo"
```
~ git add menu.txt :: Tabrakan ditandai selesai
~ git commit -m "Gabungkan promo" :: Penggabungan disimpan
* `git add` di sini berarti "yang ini sudah beres".
## gt-stash | Menyimpan sementara | Berpindah tugas saat pekerjaan belum selesai. | 6 | git-stash,book-stash
Kamu sedang setengah jalan, lalu ada kesalahan mendesak di `main`. Belum layak di-commit, tetapi tidak boleh hilang:
```bash
git stash push -u -m "menu es, belum ada harga"
git status --short
git stash list
```
```out
Saved working directory and index state On main: menu es, belum ada harga
stash@{0}: On main: menu es, belum ada harga
```
Folder kerjamu bersih. Kerjakan perbaikannya, lalu ambil kembali:
```bash
git stash pop
```
```out
On branch main
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   menu.txt

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	ide.txt

no changes added to commit (use "git add" and/or "git commit -a")
Dropped refs/stash@{0} (be4bebf5d961a562122428160dd8b4c764858afa)
```
: -u :: File baru yang belum dicatat ikut disimpan. Tanpa ini, `ide.txt` tertinggal.
: -m :: Catatan supaya kamu ingat isinya.
: git stash show -p :: Melihat isinya tanpa mengambil.
: git stash pop :: Mengambil lalu menghapusnya dari daftar.
: git stash apply :: Mengambil, tetapi tetap ada di daftar.
: git stash drop :: Membuang satu simpanan.

> Stash mudah terlupakan. Kalau pekerjaannya akan ditinggal lebih dari sehari, buat cabang lalu commit dengan pesan "WIP". Bisa dirapikan nanti.
?? gt-stash-pindah | tulis | Pekerjaan mendesak | 25
Simpan sementara semua perubahan termasuk file baru, pindah ke `main`, kembali ke cabang sebelumnya, lalu ambil simpananmu.
```solve
git stash -u
git switch main
git switch -
git stash pop
```
~ git stash :: Disimpan sementara
~ -u :: File baru ikut
~ git switch main :: Pindah ke main
~ git switch - git stash pop :: Kembali, lalu diambil
* `git switch -` kembali ke cabang sebelumnya.
## gt-urus-cabang | Merawat daftar cabang | Mengganti nama, menghapus, dan membersihkan. | 6 | git-branch
```bash
git branch -v
git branch --merged
git branch --no-merged
```
```out
  harga     69ca883 Naikkan harga
* main      69ca883 Naikkan harga
  percobaan 42211a8 Coba menu aneh
  harga
* main
  percobaan
```
`--merged` menampilkan cabang yang isinya sudah ada di cabang ini, jadi aman dihapus.
```bash
git branch -d harga
git branch -d percobaan
```
```out
Deleted branch harga (was 69ca883).
error: the branch 'percobaan' is not fully merged
hint: If you are sure you want to delete it, run 'git branch -D percobaan'
hint: Disable this message with "git config set --global advice.forceDeleteBranch false"
```
Git menolak menghapus `percobaan` karena isinya belum ada di mana pun. Kalau memang ingin dibuang, pakai huruf besar: `git branch -D percobaan`. Menyesal? Reflog masih menyimpannya.
### Mengganti nama
```bash
git branch -m percobaan ide-menu
```
Tanpa nama pertama, yang diganti adalah cabang yang sedang terbuka.
### Bersih-bersih sekaligus
Setelah cabangmu digabung dan dihapus di GitHub, salinannya masih ada di komputermu. Mulai Git 2.56:
```bash
git fetch --prune
git branch --delete-merged 'origin/*' --dry-run
```
Hapus `--dry-run` untuk benar-benar menghapus. Yang isinya belum masuk ke `origin` tidak akan disentuh.
?? gt-urus-cabang-hapus | tulis | Hapus dengan aman | 20
Tampilkan cabang yang sudah tergabung, lalu hapus `fitur/pencarian` dengan cara yang menolak kalau isinya belum tergabung.
```solve
git branch --merged
git branch -d fitur/pencarian
```
~ git branch --merged :: Yang aman dihapus ditampilkan
~ git branch -d fitur/pencarian :: Dihapus dengan pengaman
!~ git branch -D fitur/pencarian :: Tidak dipaksa
* Huruf kecil `-d`.
## gt-worktree | Dua cabang terbuka bersamaan | git worktree, tanpa stash dan tanpa menyalin proyek. | 5 | git-worktree
Kamu sedang mengerjakan fitur besar, dan server percobaanmu sedang berjalan. Datang perbaikan mendesak. Daripada bongkar pasang, buka cabang lain di **folder lain**:
```bash
git worktree add ../kedai-perbaikan -b perbaikan/total
git worktree list
```
```out
Preparing worktree (new branch 'perbaikan/total')
HEAD is now at 8d04a7a Tambah gaya dasar
/home/sabrina/kedai           8d04a7a [main]
/home/sabrina/kedai-perbaikan 8d04a7a [perbaikan/total]
```
Sekarang ada dua folder dengan satu riwayat. Commit di satu folder langsung terlihat di folder lainnya. Setelah selesai:
```bash
git worktree remove ../kedai-perbaikan
```
: Satu cabang hanya bisa terbuka di satu folder :: Git mencegah dua folder saling menimpa.
: node_modules tidak ikut :: File yang diabaikan harus dipasang lagi di folder baru.

Cara ini juga dipakai saat beberapa asisten AI mengerjakan tugas berbeda di proyek yang sama. Masing-masing mendapat folder sendiri.
! fatal: 'main' is already used by worktree at '/home/sabrina/kedai' | Cabang itu sedang terbuka di folder lain. | Satu cabang tidak bisa dibuka dua kali. | Buat cabang baru dengan `-b`, atau tutup worktree yang lain.
?? gt-worktree-buka | isi | Folder kedua | 25
Lengkapi supaya cabang baru `perbaikan/login` terbuka di folder `../kedai-login`.
```start
git worktree ___ ../kedai-login ___ perbaikan/login
```
```solve
git worktree add ../kedai-login -b perbaikan/login
```
~ git worktree add ../kedai-login -b perbaikan/login :: Cabang baru dibuka di folder lain
* Pilihannya sama seperti cabang baru di perintah lama: `-b`.
