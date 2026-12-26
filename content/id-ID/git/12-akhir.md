# Latihan menyeluruh
## gt-proyek | Proyek: portofolio dari nol sampai tayang | Memakai semuanya dalam satu proyek nyata. | 25 | gh-flow,gh-pages,semver
Kerjakan di komputer atau Termux. Hasil akhirnya: situs yang bisa dibuka siapa pun, dengan riwayat yang rapi.
### 1. Mulai dengan benar
```bash
mkdir portofolio && cd portofolio
git init
printf '.env\nnode_modules/\n.DS_Store\n' > .gitignore
echo '<h1>Sabrina</h1>' > index.html
git add .
git commit -m "Tambah halaman awal"
```
### 2. Kirim ke GitHub
```bash
gh repo create portofolio --public --source=. --push
```
Tanpa `gh`: buat repo kosong di situsnya, lalu `git remote add origin` dan `git push -u origin main`.
### 3. Tayangkan
Nyalakan Pages dari cabang `main`. Buka alamatnya di HP.
### 4. Tiga cabang, tiga PR
Kerjakan satu per satu, masing-masing lewat pull request walaupun kamu sendirian:
: fitur/proyek :: Daftar tiga proyek dengan tautan.
: fitur/gaya :: CSS dan mode gelap.
: dokumen/readme :: README dengan gambar dan alamat situs.

Untuk setiap PR: tulis alasannya, baca **Files changed**, gabungkan dengan squash, lalu hapus cabangnya.
### 5. Sengaja bertabrakan
Dari `main` buat dua cabang yang mengubah `<h1>` dengan tulisan berbeda. Gabungkan yang pertama, lalu selesaikan tabrakan di yang kedua. Lebih baik panik sekarang daripada saat tenggat.
### 6. Pasang penjaga
Tambahkan `.github/workflows/tes.yml` yang gagal kalau `index.html` tidak punya judul:
```yaml
name: Tes
on: [push, pull_request]
permissions:
  contents: read
jobs:
  cek:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: grep -q '<title>' index.html
```
Tesnya akan merah. Perbaiki lewat PR sampai hijau.
### 7. Rilis
```bash
git switch main
git pull
git tag -a v1.0.0 -m "Portofolio pertama"
git push origin v1.0.0
gh release create v1.0.0 --generate-notes
```
### Periksa hasilnya
- [ ] `git log --oneline` terbaca seperti cerita.
- [ ] `main` tidak bisa dihapus atau ditimpa.
- [ ] Tidak ada rahasia di riwayat.
- [ ] Orang lain bisa menjalankannya hanya dari README.
?? gt-proyek-pr | tulis | Satu putaran penuh | 35
Dari `main`: buat dan buka cabang `fitur/gaya`, pilih `gaya.css`, simpan dengan pesan `Tambah gaya dasar`, kirim cabangnya sambil mengingat pasangannya, lalu buka PR dengan isi dari commit.
```solve
git switch -c fitur/gaya
git add gaya.css
git commit -m "Tambah gaya dasar"
git push -u origin fitur/gaya
gh pr create --fill
```
~ git switch -c fitur/gaya :: Cabang dibuat
~ git add gaya.css git commit -m "Tambah gaya dasar" :: Perubahan disimpan
~ git push -u origin fitur/gaya :: Cabang dikirim
~ gh pr create --fill :: PR dibuka
* Lima perintah: switch, add, commit, push, gh.
?? gt-proyek-rapi | tulis | Setelah PR digabung | 25
PR `fitur/gaya` digabung dengan squash di GitHub. Kembali ke `main`, ambil yang terbaru, lalu hapus cabang lokalnya. Ingat, setelah squash Git menolak `-d`.
```solve
git switch main
git pull
git branch -D fitur/gaya
```
~ git switch main git pull :: main sudah terbaru
~ git branch -D fitur/gaya :: Cabang lokal dihapus
* Setelah squash, commit di cabangmu berbeda dari yang ada di `main`.
## gt-darurat | Buku saku keadaan darurat | Apa yang terjadi, dan perintah yang menyelesaikannya. | 9 | git-reflog,book-pulih,git-reset
Simpan halaman ini. Sebelum mencoba apa pun, jalankan `git status` dan buat salinan foldernya. Folder proyek yang disalin utuh sudah termasuk riwayatnya.
### Belum dikirim
: Pesan commit salah :: `git commit --amend -m "pesan baru"`
: Ada file yang tertinggal :: `git add file`, lalu `git commit --amend --no-edit`
: Batalkan commit, isinya tetap :: `git reset --soft HEAD~1`
: Buang commit beserta isinya :: `git reset --hard HEAD~1`
: Commit di cabang yang salah :: `git switch -c cabang-benar`, lalu `git branch -f main origin/main`
### Sudah dikirim
: Commit-nya salah :: `git revert nama-commit`
: Kiriman ditolak :: `git pull --rebase`, lalu `git push`
: Rahasia terkirim :: Cabut kuncinya dulu. Selalu.
### Di tengah proses
: Merge kacau :: `git merge --abort`
: Rebase kacau :: `git rebase --abort`
: Cherry-pick kacau :: `git cherry-pick --abort`
: Pull menghasilkan sesuatu yang aneh :: `git reset --hard ORIG_HEAD`
### Terasa hilang
: Commit hilang setelah reset :: `git reflog`, lalu `git reset --hard HEAD@{1}`
: Cabang terhapus :: `git reflog`, lalu `git switch -c cabang-baru 05ab38c` (pakai nama commit yang kamu temukan)
: File terhapus tetapi pernah di-commit :: `git restore --source=HEAD~1 file`
: Stash terhapus :: `git fsck --no-reflogs --lost-found`, lalu cari commit berjudul "WIP on" atau "On"
### Jalan terakhir
Salinan lokalmu berantakan, tetapi GitHub baik-baik saja? Salin ulang ke folder baru, lalu pindahkan file yang belum terkirim ke sana. Tidak ada yang malu melakukan ini.
### Coba sekali
Cabang `ide` terhapus paksa, dan isinya belum ada di mana pun:
```bash
git branch -D ide
git reflog -3
git switch -c ide-pulih HEAD@{1}
tail -1 menu.txt
```
```out
Deleted branch ide (was abac600).
8d04a7a (HEAD -> main) HEAD@{0}: checkout: moving from ide to main
abac600 HEAD@{1}: commit: Tambah es kelapa
8d04a7a (HEAD -> main) HEAD@{2}: checkout: moving from main to ide
Switched to a new branch 'ide-pulih'
Es kelapa 9000
```
Tidak ada yang hilang.
?? gt-darurat-merge | tulis | Merge yang kacau | 20
Kamu di tengah penggabungan yang penuh tabrakan dan ingin mengulang dari awal. Tulis satu perintah.
```solve
git merge --abort
```
~ git merge --abort :: Kembali seperti sebelum digabung
* Pilihannya sama dengan rebase dan cherry-pick.
?? gt-darurat-file | tulis | File yang terhapus | 25
File `resep.txt` terhapus di commit terakhir. Ambil lagi isinya dari satu commit sebelumnya, lalu simpan dengan pesan `Kembalikan resep`.
```solve
git restore --source=HEAD~1 resep.txt
git add resep.txt
git commit -m "Kembalikan resep"
```
~ git restore --source=HEAD~1 resep.txt :: Diambil dari commit sebelumnya
~ git add resep.txt :: Dipilih lagi
~ git commit -m "Kembalikan resep" :: Disimpan
* `--source` menentukan dari commit mana.
