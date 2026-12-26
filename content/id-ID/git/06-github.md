# GitHub
## gt-github | Membuat akun dan repositori | Pilihan yang muncul di halaman repo baru, dan artinya. | 7 | gh-mulai,gh-repo,gh-2fa
### Akun
Daftar di github.com. Nama penggunamu akan muncul di alamat semua proyekmu, jadi pilih yang tidak malu kamu tulis di lamaran kerja.
Segera nyalakan **verifikasi dua langkah** di **Settings → Password and authentication**. GitHub mewajibkannya bagi yang mengirim kode. Pakai aplikasi autentikator atau passkey, lalu **simpan kode pemulihannya** di tempat terpisah. Tanpa kode itu, HP yang hilang berarti akun yang hilang.
### Repositori baru
Tekan **+ → New repository**:
: Repository name :: Huruf kecil dan tanda hubung, misalnya `kedai-sabrina`.
: Public :: Siapa pun bisa melihat. Cocok untuk portofolio dan proyek terbuka.
: Private :: Hanya kamu dan yang kamu undang.
: Add README :: Membuat file pengenalan. **Matikan** kalau kamu sudah punya proyek di komputer.
: .gitignore :: Pola siap pakai menurut bahasa.
: License :: Izin memakai kodemu.

Yang private bisa dijadikan public nanti. Sebelum itu, pastikan tidak ada rahasia di **seluruh riwayatnya**, bukan hanya di file terbaru.
### Bagian-bagian halaman repo
: Code :: File dan riwayatnya.
: Issues :: Daftar kesalahan dan rencana.
: Pull requests :: Usulan perubahan yang menunggu diperiksa.
: Actions :: Pekerjaan otomatis, misalnya menjalankan tes.
: Settings :: Pengaturan. Hanya terlihat oleh pengelola.
?? gt-github-pilih | hapus | Repo untuk proyek yang sudah ada | 20 | text
Kamu sudah punya proyek dengan riwayat di komputer, dan ingin repo tertutup yang kosong. Hapus pilihan yang tidak sesuai.
```start
Nama: kedai-sabrina
Visibility: Public
Visibility: Private
Add README: On
Add README: Off
```
```solve
Nama: kedai-sabrina
Visibility: Private
Add README: Off
```
~ Visibility: Private :: Hanya kamu yang melihat
~ Add README: Off :: Reponya kosong
!~ Visibility: Public :: Pilihan terbuka dihapus
!~ Add README: On :: README tidak dibuat
* README dari GitHub akan menjadi riwayat kedua yang bertabrakan dengan milikmu.
## gt-ssh | Menyambung dengan kunci SSH | Mengirim kode tanpa mengetik kata sandi. | 8 | gh-ssh,gh-ssh-buat,gh-ssh-uji
Kata sandi akun **tidak bisa** dipakai untuk `git push`. Ada dua cara yang diterima:
: SSH :: Sepasang kunci di komputermu. Alamat repo diawali `git@github.com:`.
: HTTPS :: Alamat diawali `https://`. Masuk lewat browser dengan bantuan Git Credential Manager atau `gh`.

Keduanya aman. SSH lebih mudah di Linux dan Termux.
### 1. Membuat pasangan kunci
```bash
ssh-keygen -t ed25519 -C "sabrina@contoh.id"
```
Tekan Enter untuk menerima letak bawaannya, lalu isi frasa sandi. Hasilnya dua file:
: ~/.ssh/id_ed25519 :: Kunci **pribadi**. Tidak pernah dikirim ke siapa pun.
: ~/.ssh/id_ed25519.pub :: Kunci **publik**. Ini yang diberikan ke GitHub.
### 2. Mendaftarkan yang publik
```bash
cat ~/.ssh/id_ed25519.pub
```
Salin seluruh barisnya. Di GitHub buka **Settings → SSH and GPG keys → New SSH key**, beri nama sesuai perangkatmu, lalu tempel.
### 3. Mencoba
```bash
ssh -T git@github.com
```
```text
Hi sabrina! You've successfully authenticated, but GitHub does not provide shell access.
```
Kalimat itu berarti berhasil. Saat pertama menyambung, SSH menampilkan sidik jari server dan bertanya apakah kamu yakin. Cocokkan dengan yang tertulis di dokumentasi GitHub sebelum mengetik `yes`:
```text
SHA256:+DiY3wvvV6TuJJhbpZisF/zLDA0zPMSvHdkr4UvCOqU
```
### Supaya frasa sandinya tidak ditanya terus
```bash
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
```
> Satu perangkat, satu kunci. Kalau laptopmu hilang, cukup hapus kunci milik laptop itu di GitHub.
! Permission denied (publickey) | GitHub tidak mengenali kuncimu. | Kunci publiknya belum didaftarkan, atau SSH memakai file lain. | Jalankan `ssh -T -v git@github.com` untuk melihat kunci mana yang dicoba.
! Permissions 0644 for 'id_ed25519' are too open | Kunci pribadimu bisa dibaca pengguna lain di komputer itu. | Izin filenya terlalu longgar. | Jalankan `chmod 600 ~/.ssh/id_ed25519`.
?? gt-ssh-buat | tulis | Kunci untuk laptop | 25
Buat kunci berjenis `ed25519` dengan keterangan `budi@contoh.id`, lalu tampilkan kunci **publiknya**.
```solve
ssh-keygen -t ed25519 -C "budi@contoh.id"
cat ~/.ssh/id_ed25519.pub
```
~ ssh-keygen -t ed25519 -C "budi@contoh.id" :: Kunci dibuat
~ cat ~/.ssh/id_ed25519.pub :: Yang ditampilkan kunci publik
* Kunci publik berakhiran `.pub`.
## gt-push | Mengirim untuk pertama kali | Menghubungkan repo lokal dengan GitHub. | 8 | git-remote,git-push,gh-remote
**Remote** adalah nama untuk alamat salinan repo di tempat lain. Nama yang lazim untuk salinan utamamu: `origin`.
```bash
git remote add origin git@github.com:sabrina/kedai.git
git remote -v
```
```out
origin	git@github.com:sabrina/kedai.git (fetch)
origin	git@github.com:sabrina/kedai.git (push)
```
Kirim cabang `main`:
```bash
git push -u origin main
```
```out
To git@github.com:sabrina/kedai.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
```
: origin :: Tujuan pengiriman.
: main :: Cabang yang dikirim.
: -u :: Mengingat pasangannya. Setelah ini cukup `git push`.
### Mengirim lagi
```bash
echo 'Es teh 5000' >> menu.txt
git commit -am "Tambah es teh"
git status -sb
git push
```
```out
[main f9399bd] Tambah es teh
 1 file changed, 1 insertion(+)
## main...origin/main [ahead 1]
To git@github.com:sabrina/kedai.git
   8d04a7a..f9399bd  main -> main
```
`[ahead 1]` berarti ada satu commit di komputermu yang belum dikirim.
### Cabang baru
Setiap cabang perlu `-u` sekali. Supaya Git mengurusnya sendiri:
```bash
git config --global push.autoSetupRemote true
```
### Salah alamat?
```bash
git remote set-url origin git@github.com:sabrina/kedai-baru.git
```
! error: remote origin already exists. | Nama `origin` sudah dipakai. | Repo ini hasil `git clone`, atau perintahnya dijalankan dua kali. | Ganti alamatnya dengan `git remote set-url origin alamat`.
! error: src refspec main does not match any | Tidak ada cabang bernama `main` untuk dikirim. | Belum ada commit, atau cabangmu bernama `master`. | Buat commit dulu, atau ganti namanya dengan `git branch -m main`.
! fatal: The current branch fitur has no upstream branch. | Git belum tahu pasangan cabang ini di GitHub. | Pertama kali mengirim cabang ini. | Jalankan `git push -u origin fitur`.
?? gt-push-pertama | tulis | Kirim ke GitHub | 25
Hubungkan repo ini ke `git@github.com:budi/toko.git` dengan nama `origin`, lalu kirim `main` sekaligus mengingat pasangannya.
```solve
git remote add origin git@github.com:budi/toko.git
git push -u origin main
```
~ git remote add origin git@github.com:budi/toko.git :: Alamatnya didaftarkan
~ git push -u origin main :: Dikirim dan diingat
* Pilihan pengingatnya `-u`.
?? gt-push-alamat | perbaiki | Alamat yang salah | 20
`origin` sudah ada, tetapi alamatnya salah. Perbaiki perintah ini supaya mengganti alamatnya.
```start
git remote add origin git@github.com:budi/toko.git
```
```solve
git remote set-url origin git@github.com:budi/toko.git
```
~ git remote set-url origin git@github.com:budi/toko.git :: Alamatnya diganti
* Yang diganti hanya kata `add`.
## gt-clone | Menyalin proyek dari GitHub | git clone, dan yang ikut terbawa. | 6 | git-clone
Tekan tombol **Code** di halaman repo, salin alamatnya, lalu:
```bash
git clone git@github.com:sabrina/kedai.git
cd kedai
git log --oneline -1
git branch -a
```
```out
Cloning into 'kedai'...
done.
8d04a7a (HEAD -> main, origin/promo, origin/main, origin/HEAD) Tambah gaya dasar
* main
  remotes/origin/HEAD -> origin/main
  remotes/origin/main
  remotes/origin/promo
```
: Folder baru :: Namanya sama dengan nama repo. Tambahkan nama lain di akhir perintah kalau mau.
: Seluruh riwayat :: Bukan hanya file terbaru.
: Remote origin :: Sudah tersambung.
: Cabang main :: Langsung terbuka.

Cabang lain belum terlihat sebagai cabang lokal. `git switch promo` membuatnya otomatis dari `origin/promo`.
### Clone, unduh ZIP, atau fork?
: Clone :: Salinan lengkap di komputermu.
: Download ZIP :: Hanya filenya, tanpa riwayat. Tidak bisa dipakai untuk mengirim perubahan.
: Fork :: Salinan di **akun GitHub-mu**. Dipakai saat kamu tidak punya izin menulis di repo aslinya.
### Setelah menyalin
Baca `README.md`, lalu pasang paketnya, misalnya `npm install`. Folder seperti `node_modules` dan file `.env` memang tidak ikut.
> Jangan menjalankan `git clone` di dalam folder repo lain. Kamu akan punya repo di dalam repo.
! fatal: destination path 'kedai' already exists and is not an empty directory. | Sudah ada folder dengan nama itu. | Pernah disalin sebelumnya. | Masuk ke folder itu dan jalankan `git pull`, atau pakai nama folder lain.
! ERROR: Repository not found. | GitHub tidak menemukan repo itu untuk akunmu. | Alamat salah, atau reponya private dan kamu belum diundang. | Periksa ejaannya, lalu pastikan kamu masuk dengan akun yang benar.
?? gt-clone-nama | tulis | Salin ke folder lain | 20
Salin `git@github.com:sabrina/kedai.git` ke folder bernama `kedai-coba`, lalu masuk ke folder itu.
```solve
git clone git@github.com:sabrina/kedai.git kedai-coba
cd kedai-coba
```
~ git clone git@github.com:sabrina/kedai.git kedai-coba :: Disalin ke folder pilihanmu
~ cd kedai-coba :: Masuk ke folder
* Nama folder ditulis di akhir.
## gt-pull | Mengambil perubahan | Beda fetch dan pull, dan menyatukan riwayat yang berpisah. | 9 | git-fetch,git-pull,gh-ambil
Budi mengirim commit baru ke GitHub. Komputermu belum tahu. Ambil kabarnya dulu:
```bash
git fetch
git status -sb
git log --oneline main..origin/main
```
```out
From git@github.com:sabrina/kedai
   8d04a7a..8a79d47  main       -> origin/main
## main...origin/main [behind 1]
8a79d47 (origin/main, origin/HEAD) Tambah es teh
```
`git fetch` hanya mengunduh. File kerjamu tidak berubah, jadi selalu aman dijalankan. `origin/main` adalah catatan Git tentang posisi `main` di GitHub saat terakhir ditanya.
Lalu masukkan ke cabangmu:
```bash
git pull
```
```out
Updating 8d04a7a..8a79d47
Fast-forward
 menu.txt | 1 +
 1 file changed, 1 insertion(+)
```
`git pull` sama dengan `git fetch`, lalu **menggabungkan**.
### Ditolak saat mengirim
Kali ini kalian berdua sama-sama punya commit baru:
```bash
git push
```
```out
To git@github.com:sabrina/kedai.git
 ! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'git@github.com:sabrina/kedai.git'
hint: Updates were rejected because the remote contains work that you do not
hint: have locally. This is usually caused by another repository pushing to
hint: the same ref. If you want to integrate the remote changes, use
hint: 'git pull' before pushing again.
hint: See the 'Note about fast-forwards' in 'git push --help' for details.
```
GitHub menolak supaya commit Budi tidak tertimpa. Ambil dulu miliknya:
```bash
git pull
```
```out
From git@github.com:sabrina/kedai
   8a79d47..6ec0e71  main       -> origin/main
hint: You have divergent branches and need to specify how to reconcile them.
hint: You can do so by running one of the following commands sometime before
hint: your next pull:
hint:
hint:   git config pull.rebase false  # merge
hint:   git config pull.rebase true   # rebase
hint:   git config pull.ff only       # fast-forward only
hint:
hint: You can replace "git config" with "git config --global" to set a default
hint: preference for all repositories. You can also pass --rebase, --no-rebase,
hint: or --ff-only on the command line to override the configured default per
hint: invocation.
fatal: Need to specify how to reconcile divergent branches.
```
Git meminta kamu memilih cara menyatukannya:
: --rebase :: Commit milikmu dipindah ke atas commit Budi. Riwayatnya lurus.
: --no-rebase :: Dibuat commit gabungan.
: --ff-only :: Berhenti kalau riwayatnya berpisah.

Pilihan yang rapi untuk pekerjaan sehari-hari:
```bash
git pull --rebase
git push
git log --oneline -3
```
```out
Successfully rebased and updated refs/heads/main.
To git@github.com:sabrina/kedai.git
   6ec0e71..d2bca24  main -> main
d2bca24 (HEAD -> main, origin/main, origin/HEAD) Ubah warna judul
6ec0e71 Tambah roti bakar
8a79d47 Tambah es teh
```
Supaya tidak ditanya lagi:
```bash
git config --global pull.rebase true
```
> Jangan menyelesaikan penolakan dengan `git push --force`. Commit Budi akan hilang dari GitHub.
! Updates were rejected because the remote contains work that you do not have locally | Ada commit di GitHub yang belum kamu punya. | Orang lain mengirim lebih dulu, atau kamu mengubah file lewat situsnya. | Jalankan `git pull --rebase`, selesaikan tabrakan kalau ada, lalu `git push`.
! fatal: refusing to merge unrelated histories | Kedua riwayat tidak punya commit asal yang sama. | Repo di GitHub dibuat dengan README, sedangkan proyekmu punya riwayat sendiri. | Sekali ini saja, jalankan `git pull origin main --allow-unrelated-histories`.
?? gt-pull-tolak | tulis | Setelah ditolak | 25
Pengirimanmu ditolak karena ada commit baru di GitHub. Ambil dengan riwayat yang tetap lurus, lalu kirim lagi.
```solve
git pull --rebase
git push
```
~ git pull --rebase :: Commit temanmu diambil, milikmu diletakkan di atasnya
~ git push :: Dikirim lagi
!~ --force :: Tidak menimpa pekerjaan orang
* Dua perintah pendek.
?? gt-pull-lihat | isi | Mengintip sebelum menggabungkan | 20
Lengkapi supaya kamu bisa membaca commit yang ada di GitHub tetapi belum ada di `main` milikmu.
```start
git ___
git log --oneline main..___
```
```solve
git fetch
git log --oneline main..origin/main
```
~ git fetch :: Hanya mengunduh
~ git log --oneline main..origin/main :: Yang belum kamu punya ditampilkan
* Catatan posisi GitHub bernama `origin/main`.
## gt-gh | GitHub dari terminal | Alat gh untuk membuat repo, PR, dan issue. | 6 | gh-cli,gh-cli-cepat
`gh` adalah alat resmi GitHub. Ia mengurus hal-hal yang bukan bagian dari Git, seperti pull request dan issue.
```bash
# Windows
winget install --id GitHub.cli

# macOS
brew install gh

# Termux
pkg install gh
```
Masuk sekali:
```bash
gh auth login
```
Pilih GitHub.com, lalu SSH atau HTTPS, lalu masuk lewat browser. `gh` juga menawarkan mendaftarkan kunci SSH-mu.
### Yang paling sering dipakai
: gh repo create kedai --private --source=. --push :: Membuat repo dari folder ini dan langsung mengirimnya.
: gh repo clone sabrina/kedai :: Menyalin repo tanpa menulis alamat lengkap.
: gh pr create --fill :: Membuka pull request, judulnya dari commit.
: gh pr checkout 12 :: Membuka cabang dari pull request nomor 12.
: gh pr status :: Pull request yang menunggumu.
: gh issue list :: Daftar issue.
: gh run watch :: Memantau Actions yang sedang berjalan.
: gh browse :: Membuka halaman repo ini di browser.
### Untuk skrip
```bash
gh pr list --state open --json number,title,author
```
Keluarannya JSON, jadi mudah diolah program lain.
?? gt-gh-repo | tulis | Dari folder ke GitHub | 25
Buat repo **private** bernama `catatan` dari folder yang sedang dibuka, dan langsung kirim isinya.
```solve
gh repo create catatan --private --source=. --push
```
~ gh repo create catatan :: Reponya dibuat
~ --private :: Tertutup
~ --source=. :: Diambil dari folder ini
~ --push :: Langsung dikirim
* Titik berarti folder ini.
## gt-readme | README, lisensi, dan profil | Halaman pertama yang dilihat orang. | 8 | gh-readme,gh-markdown,gh-lisensi
GitHub menampilkan `README.md` di halaman depan repo. Pengunjung memutuskan dalam beberapa detik apakah proyekmu layak dilihat.
```text
# Kedai Sabrina

Aplikasi pesan makanan untuk warung kecil. Bisa dipakai tanpa internet.

![Tampilan daftar menu](gambar/menu.png)

## Menjalankan

    npm install
    npm run dev

Butuh Node.js 24 atau lebih baru.

## Lisensi

MIT
```
1. Apa ini dan untuk siapa, dalam satu kalimat.
2. Gambar atau tautan yang bisa dicoba.
3. Cara menjalankan, yang sudah kamu coba sendiri di folder kosong.
4. Lisensi.
### Markdown yang sering dipakai
: ## Judul :: Judul bagian.
: - butir :: Daftar.
: - [ ] tugas :: Kotak centang.
: [tulisan](alamat) :: Tautan.
: ![keterangan](gambar.png) :: Gambar.
: Tiga tanda petik miring :: Pembuka dan penutup blok kode. Tulis nama bahasanya setelah pembuka supaya berwarna.
### Tanpa lisensi berarti dilarang
Repo publik tanpa file `LICENSE` boleh dilihat, tetapi orang lain tidak punya izin memakainya.
: MIT :: Boleh dipakai untuk apa saja, asal menyertakan nama pembuatnya.
: Apache-2.0 :: Mirip MIT, ditambah aturan soal paten.
: GPL-3.0 :: Boleh dipakai, tetapi turunan yang dibagikan harus terbuka juga.
### Halaman profilmu
Buat repo publik dengan nama **sama persis** dengan nama penggunamu, lalu isi `README.md`. Isinya tampil di profil. Sematkan enam repo terbaikmu di sana. Tiga proyek yang bisa dibuka dan dicoba lebih meyakinkan daripada tiga puluh repo latihan kosong.
?? gt-readme-tulis | tulis | README pendek | 25 | text
Tulis README dengan judul utama `Catatan Belanja`, bagian `Menjalankan`, dan tautan bertulisan `Coba di sini` ke `https://contoh.id`.
```solve
# Catatan Belanja

[Coba di sini](https://contoh.id)

## Menjalankan
```
~ # Catatan Belanja :: Judul utama
~ ## Menjalankan :: Judul bagian
~ [Coba di sini](https://contoh.id) :: Tautan bisa diketuk
* Judul utama memakai satu tanda pagar, bagian memakai dua.
## gt-aplikasi | Git dengan tampilan | VS Code, GitHub Desktop, dan bekerja dari HP. | 6 | vscode-git,desktop,gh-codespaces
Perintah yang sudah kamu pelajari ada juga dalam bentuk tombol.
### VS Code
: Ikon cabang di samping :: Daftar perubahan. Tanda **+** sama dengan `git add`.
: Kotak pesan dan tombol Commit :: `git commit`.
: Sync Changes :: `git pull` lalu `git push`.
: Garis warna di samping nomor baris :: Baris yang berubah. Ketuk untuk melihat atau membuangnya.
: Tombol di atas tabrakan :: Memilih versi mana yang dipakai.
### GitHub Desktop
Tersedia untuk Windows dan macOS. Memilih baris per baris dan melihat riwayatnya nyaman untuk pemula.
### Di HP Android
- **Termux** menjalankan Git asli. Pasangkan dengan editor seperti Acode.
- Aplikasi **GitHub** cocok untuk membaca kode, menjawab issue, dan menyetujui pull request.
- Buka github.com di browser untuk mengubah satu file. Tekan ikon pensil, dan setiap simpanan menjadi commit.
Termux tidak bisa langsung membaca folder penyimpanan bersama. Jalankan `termux-setup-storage` sekali. Di folder bersama, Git sering menolak karena pemilik foldernya berbeda:
```bash
git config --global --add safe.directory /storage/emulated/0/proyek/kedai
```
Lebih baik simpan proyek di folder rumah Termux. Lebih cepat, dan izin filenya benar.
### Codespaces
Tekan tanda titik (`.`) di halaman repo untuk membuka editor di browser. **Codespaces** memberi komputer lengkap dengan terminal, dengan jatah gratis setiap bulan.
> Pakai yang membuatmu lancar. Tetapi saat ada masalah, petunjuk di internet hampir selalu berupa perintah. Karena itu terminal tetap perlu dikenal.
! fatal: detected dubious ownership in repository | Folder ini milik pengguna lain menurut sistem. | Proyek ada di penyimpanan bersama Android, USB, atau folder hasil `sudo`. | Pindahkan ke folder rumah, atau daftarkan dengan `safe.directory`.
?? gt-aplikasi-padan | ganti | Tombol menjadi perintah | 20
Tombol **Sync Changes** di VS Code mengambil lalu mengirim. Ganti urutan yang terbalik ini.
```start
git push
git pull
```
```solve
git pull
git push
```
~ git pull git push :: Ambil dulu, baru kirim
* Kalau dikirim lebih dulu, bisa ditolak.
