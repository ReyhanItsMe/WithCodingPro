# Bekerja bersama
## gt-flow | Alur GitHub flow | Satu pekerjaan, satu cabang, satu pull request. | 7 | gh-flow
Aturannya satu: `main` **selalu dalam keadaan bisa dipakai**. Semua pekerjaan terjadi di cabang lain.
1. Ambil `main` terbaru.
2. Buat cabang untuk satu pekerjaan.
3. Commit, lalu kirim cabangnya.
4. Buka pull request.
5. Teman memeriksa, tes otomatis berjalan.
6. Gabungkan, lalu hapus cabangnya.
```bash
git switch main
git pull
git switch -c perbaikan/harga-teh
sed -i 's/12000/13000/' menu.txt
git commit -am "Perbaiki harga teh tarik"
git push -u origin perbaikan/harga-teh
```
```out
Already on 'main'
Your branch is up to date with 'origin/main'.
Already up to date.
Switched to a new branch 'perbaikan/harga-teh'
[perbaikan/harga-teh 84323ff] Perbaiki harga teh tarik
 1 file changed, 1 insertion(+), 1 deletion(-)
To git@github.com:sabrina/kedai.git
 * [new branch]      perbaikan/harga-teh -> perbaikan/harga-teh
branch 'perbaikan/harga-teh' set up to track 'origin/perbaikan/harga-teh'.
```
Setelah digabung di GitHub, rapikan komputermu:
```bash
git switch main
git pull
git branch -d perbaikan/harga-teh
```
### Cabang yang pendek
Usahakan selesai dalam satu sampai tiga hari. Cabang yang hidup sebulan hampir pasti bertabrakan dan sulit diperiksa. Pekerjaan besar dipecah menjadi beberapa pull request kecil.
### Alur lain
: Trunk-based :: Cabang hanya berumur beberapa jam. Fitur yang belum jadi disembunyikan dengan saklar di kode.
: Git flow :: Ada cabang `develop`, `release`, dan `hotfix`. Untuk aplikasi yang merawat beberapa versi sekaligus. Terlalu berat untuk kebanyakan situs.
### Bekerja sendirian juga?
Ya, untuk perubahan yang tidak sepele. Membaca ulang kodemu di halaman pull request sering memperlihatkan hal yang terlewat di editor.
?? gt-flow-mulai | tulis | Memulai pekerjaan | 25
Pindah ke `main`, ambil yang terbaru, lalu buat dan buka cabang `fitur/pencarian`.
```solve
git switch main
git pull
git switch -c fitur/pencarian
```
~ git switch main git pull :: Mulai dari main terbaru
~ git switch -c fitur/pencarian :: Cabang baru dibuat
* Kalau `git pull` dilewati, cabangmu berangkat dari kode lama.
## gt-pr | Membuat pull request yang mudah diperiksa | Judul, penjelasan, dan ukuran yang masuk akal. | 8 | gh-pr,gh-templat,gh-tumpuk
**Pull request** (PR) adalah permintaan: "tolong periksa cabang ini, lalu masukkan ke `main`". Setelah cabangmu dikirim, GitHub menampilkan tombol **Compare & pull request**.
### Isi yang membantu pemeriksa
```text
Judul: Batasi pesanan 20 porsi per orang

## Mengapa
Kemarin satu pesanan 500 porsi membuat stok minus.

## Yang berubah
- Batas diperiksa di server.
- Formulir memberi tahu sebelum dikirim.

## Cara mencoba
1. Buka /menu, isi jumlah 21.
2. Muncul pesan "Paling banyak 20".

Closes #42
```
`Closes #42` menutup issue nomor 42 otomatis setelah PR digabung ke cabang utama.
### Sebelum meminta diperiksa
- Baca tab **Files changed** milikmu sendiri dari atas sampai bawah.
- Pastikan tesnya hijau.
- Sertakan gambar kalau tampilannya berubah.
- Pisahkan perapian dari perubahan perilaku.
### Ukuran
PR berisi 200 baris diperiksa dengan teliti. PR berisi 2.000 baris disetujui sambil menghela napas. Kalau besar, pecah menjadi beberapa **PR bertumpuk**: yang kedua dibuat dari cabang yang pertama. GitHub mendukung tumpukan ini, dan menggabungkannya dari bawah ke atas.
### Draft
Pilih **Create draft pull request** kalau masih dikerjakan. Teman bisa melihat arahnya, tetapi belum bisa digabung.
### Templat
Simpan pertanyaan yang sama di `.github/pull_request_template.md`. Setiap PR baru terisi otomatis.
?? gt-pr-tutup | isi | Menutup issue otomatis | 20 | text
Lengkapi baris terakhir supaya issue nomor 15 tertutup sendiri saat PR ini digabung.
```start
## Mengapa
Tombol kirim tidak bereaksi di Safari.

___ #___
```
```solve
## Mengapa
Tombol kirim tidak bereaksi di Safari.

Closes #15
```
~ Closes #15 :: Issue tertutup otomatis
* Kata bahasa Inggris untuk "menutup".
?? gt-pr-gh | tulis | Dari terminal | 25
Kirim cabang `fitur/pencarian` ke `origin` sambil mengingat pasangannya, lalu buka PR berstatus draft dengan judul dari commit.
```solve
git push -u origin fitur/pencarian
gh pr create --fill --draft
```
~ git push -u origin fitur/pencarian :: Cabang dikirim
~ gh pr create :: PR dibuat
~ --fill :: Judul diambil dari commit
~ --draft :: Belum siap digabung
* Pilihan `gh`: `--fill` lalu `--draft`.
## gt-review | Memeriksa dan diperiksa | Memberi komentar yang berguna, dan menjawabnya. | 7 | gh-review
### Tiga jawaban
: Comment :: Memberi masukan tanpa keputusan.
: Approve :: Setuju digabung.
: Request changes :: Harus diperbaiki dulu.
### Yang dicari
1. Apakah masalahnya benar-benar selesai?
2. Apa yang terjadi kalau isiannya kosong, sangat panjang, atau berisi HTML?
3. Apakah ada rahasia atau data pribadi yang ikut?
4. Apakah orang lain akan paham kode ini tahun depan?

Urusan spasi dan tanda kutip serahkan ke alat otomatis, bukan ke manusia.
### Menulis komentar
```banding text
Ini salah.
---
Kalau keranjangnya kosong, `total` menjadi NaN. Bagaimana kalau mulai dari 0?
---
Yang kedua menyebut keadaannya, akibatnya, dan jalan keluarnya. Komentari kodenya, bukan orangnya.
```
Tandai yang tidak wajib dengan "saran:" atau "nit:", supaya penulisnya tahu mana yang harus dikerjakan.
### Saran yang bisa langsung dipakai
Tekan ikon **Add a suggestion**, lalu tulis kode penggantinya. Penulis PR cukup menekan **Commit suggestion**.
### Menjawab
- Perbaiki, commit lagi di cabang yang sama, lalu `git push`. PR-nya ikut berubah.
- Tidak setuju? Jelaskan alasannya. Itu wajar.
- Hindari menulis ulang riwayat selagi PR sedang diperiksa. Pemeriksa jadi tidak bisa melihat apa yang baru.
### Mencoba PR orang di komputermu
```bash
gh pr checkout 12
```
Tanpa `gh`:
```bash
git fetch origin pull/12/head:pr-12
git switch pr-12
```
?? gt-review-coba | isi | Mengambil PR nomor 7 | 25
Lengkapi supaya PR nomor 7 diunduh ke cabang lokal bernama `pr-7`, lalu dibuka.
```start
git fetch origin pull/___/head:___
git switch pr-7
```
```solve
git fetch origin pull/7/head:pr-7
git switch pr-7
```
~ git fetch origin pull/7/head:pr-7 :: PR diunduh ke cabang lokal
~ git switch pr-7 :: Cabangnya dibuka
* Bentuknya `pull/nomor/head:nama-cabang`.
## gt-gabung | Tiga tombol penggabungan | Merge commit, squash, dan rebase di GitHub. | 7 | gh-gabung,gh-gabung-cara
Panah di samping tombol hijau menyimpan tiga pilihan. Hasil kodenya sama, riwayatnya berbeda.
### Create a merge commit
Semua commit cabang masuk, ditambah satu commit gabungan.
```bash
git merge --no-ff --no-edit -q cari
git log --oneline --graph -5
```
```out
*   9c2881d (HEAD -> main) Merge branch 'cari'
|\
| * acbf86b (cari) fix lagi
| * fbe8a86 fix
| * 2f6165e Tambah kotak cari
|/
* 8d04a7a (origin/main) Tambah gaya dasar
```
### Squash and merge
Semua commit cabang dilebur menjadi **satu**.
```bash
git merge --squash -q cari
git commit -m "Tambah pencarian menu (#12)"
git log --oneline --graph -3
```
```out
Squash commit -- not updating HEAD
[main ef027b1] Tambah pencarian menu (#12)
 1 file changed, 3 insertions(+)
 create mode 100644 cari.js
* ef027b1 (HEAD -> main) Tambah pencarian menu (#12)
* 8d04a7a (origin/main) Tambah gaya dasar
* 8fbb8ad Tambah daftar menu
```
Commit "fix" dan "fix lagi" tidak ikut. Karena itu banyak tim memakai cara ini sebagai bawaan: kamu bebas berantakan di cabang, dan `main` tetap rapi.
### Rebase and merge
Setiap commit dipasang satu per satu di atas `main`, tanpa commit gabungan. Cocok kalau setiap commit memang sudah rapi.
### Memilih
: Squash :: PR kecil dengan commit coba-coba. Pilihan aman untuk kebanyakan tim.
: Merge commit :: Kamu ingin tahu commit mana saja yang datang dari satu PR.
: Rebase :: Riwayat lurus, dan setiap commit bisa berdiri sendiri.

Di **Settings → General**, matikan cara yang tidak dipakai, dan nyalakan **Automatically delete head branches**.
> Setelah squash, Git di komputermu mengira cabang itu **belum** tergabung karena commit-nya berbeda, sehingga `git branch -d` menolak. Pastikan PR-nya sudah masuk, lalu hapus dengan `-D`.
?? gt-gabung-squash | tulis | Squash dengan tangan | 25
Dari `main`, lebur semua perubahan cabang `cari` menjadi satu commit dengan pesan `Tambah pencarian menu`.
```solve
git switch main
git merge --squash cari
git commit -m "Tambah pencarian menu"
```
~ git switch main :: Berdiri di cabang penerima
~ git merge --squash cari :: Dilebur tanpa langsung disimpan
~ git commit -m "Tambah pencarian menu" :: Disimpan sebagai satu commit
* Setelah `--squash`, commit-nya kamu buat sendiri.
## gt-issue | Mencatat pekerjaan dengan issue | Laporan yang bisa dikerjakan, label, dan papan proyek. | 6 | gh-issue,gh-issue-taut,gh-papan
**Issue** adalah satu kartu untuk satu masalah atau rencana. Nomornya dipakai bersama dengan PR, jadi `#42` hanya ada satu di setiap repo.
### Laporan kesalahan yang baik
```text
Judul: Total menjadi minus saat kupon dipakai dua kali

Langkah:
1. Tambah Kopi susu ke keranjang.
2. Masukkan kupon HEMAT, tekan Pakai dua kali.

Seharusnya: potongan dihitung sekali.
Yang terjadi: total menjadi -2000.

Chrome 143, Android 16
```
Langkah untuk mengulangi kesalahan jauh lebih berharga daripada tebakan penyebabnya.
### Menyambungkan
: #42 :: Menautkan ke issue atau PR nomor 42.
: @budi :: Memberi tahu Budi.
: Closes #42 :: Di isi PR, menutup issue saat digabung.
: Assignee :: Siapa yang mengerjakan.
: Label :: Jenisnya, misalnya `bug` atau `good first issue`.
: Milestone :: Target rilis.
### Papan proyek
**Projects** menampilkan issue sebagai kartu yang digeser: Rencana, Dikerjakan, Selesai. Cukup untuk tim kecil tanpa alat tambahan.
### Templat
Letakkan formulir di `.github/ISSUE_TEMPLATE/`. Pelapor akan ditanya langkah dan versinya sebelum mengirim.
> Celah keamanan **jangan** ditulis sebagai issue publik. Pakai **Security → Report a vulnerability** kalau tersedia, supaya hanya pengelola yang membaca sebelum diperbaiki.
?? gt-issue-lapor | perbaiki | Laporan yang bisa dikerjakan | 25 | text
Laporan ini tidak bisa ditindaklanjuti. Ganti judulnya menjadi `Tombol Kirim tidak bereaksi di Safari`, dan ganti isinya dengan baris `Langkah: buka /pesan, isi nama, tekan Kirim`.
```start
Judul: error
tolong dibetulin
```
```solve
Judul: Tombol Kirim tidak bereaksi di Safari
Langkah: buka /pesan, isi nama, tekan Kirim
```
~ Judul: Tombol Kirim tidak bereaksi di Safari :: Judulnya menyebut masalah
~ Langkah: buka /pesan, isi nama, tekan Kirim :: Kesalahannya bisa diulang
!~ tolong dibetulin :: Kalimat kosong dihapus
* Dua baris, dua-duanya diganti.
## gt-fork | Menyumbang ke proyek orang lain | Fork, upstream, dan etika di proyek terbuka. | 9 | gh-fork,gh-sumbang,gh-sinkron
Kamu tidak punya izin menulis di repo orang. Jalannya: buat salinan di akunmu, ubah di sana, lalu kirim PR ke repo asal.
```text
kedai-pusat/menu  ──Fork──▶  sabrina/menu  ──clone──▶  komputermu
       ▲                                                │
       └────────── pull request ◀── sabrina/menu ◀──push───┘
```
### Menyiapkan
Tekan **Fork** di GitHub, lalu salin fork milikmu dan daftarkan repo asalnya sebagai `upstream`:
```bash
git clone git@github.com:sabrina/menu.git
cd menu
git remote add upstream git@github.com:kedai-pusat/menu.git
git remote -v
```
```out
Cloning into 'menu'...
done.
origin	git@github.com:sabrina/menu.git (fetch)
origin	git@github.com:sabrina/menu.git (push)
upstream	git@github.com:kedai-pusat/menu.git (fetch)
upstream	git@github.com:kedai-pusat/menu.git (push)
```
Dengan `gh`, semuanya cukup satu perintah: `gh repo fork kedai-pusat/menu --clone`.
### Menyamakan dengan repo asal
Repo asal terus berjalan. Sebelum mulai bekerja:
```bash
git fetch upstream
git switch main
git merge --ff-only upstream/main
git push
```
```out
From git@github.com:kedai-pusat/menu
 * [new branch]      main       -> upstream/main
Already on 'main'
Your branch is up to date with 'origin/main'.
Updating 8d04a7a..f9399bd
Fast-forward
 menu.txt | 1 +
 1 file changed, 1 insertion(+)
To git@github.com:sabrina/menu.git
   8d04a7a..f9399bd  main -> main
```
Tombol **Sync fork** di GitHub melakukan hal yang sama.
### Mengirim usulan
1. Buat cabang baru. Jangan bekerja di `main` milik fork-mu.
2. Ubah, commit, lalu `git push -u origin nama-cabang`.
3. Buka PR dari cabang itu ke `main` di repo asal.
### Supaya diterima
- Baca `CONTRIBUTING.md`.
- Untuk perubahan besar, buka issue dulu dan tanyakan apakah memang diinginkan.
- Ikuti gaya kode yang sudah ada, dan jalankan tesnya.
- Satu PR untuk satu hal.
- Sabar. Banyak pengelola mengerjakannya di waktu luang.

Mulailah dari issue berlabel `good first issue`, atau dari dokumentasi yang membuatmu bingung.
?? gt-fork-siap | tulis | Menyambung ke repo asal | 25
Daftarkan `git@github.com:kedai-pusat/menu.git` sebagai `upstream`, ambil kabarnya, lalu gabungkan `upstream/main` hanya kalau bisa maju cepat.
```solve
git remote add upstream git@github.com:kedai-pusat/menu.git
git fetch upstream
git merge --ff-only upstream/main
```
~ git remote add upstream git@github.com:kedai-pusat/menu.git :: Repo asal didaftarkan
~ git fetch upstream :: Kabarnya diambil
~ git merge --ff-only upstream/main :: Digabung tanpa commit tambahan
* Tiga perintah: remote, fetch, merge.
## gt-lindungi | Melindungi cabang main | Aturan supaya tidak ada yang mengirim langsung. | 7 | gh-aturan,gh-pemilik
Buka **Settings → Rules → Rulesets → New branch ruleset**, targetkan cabang utama, lalu nyalakan:
: Restrict deletions :: `main` tidak bisa dihapus.
: Block force pushes :: Riwayatnya tidak bisa ditimpa.
: Require a pull request before merging :: Tidak bisa dikirimi langsung. Tentukan berapa orang yang harus menyetujui.
: Require status checks to pass :: Tes otomatis harus hijau.
: Require conversation resolution :: Semua komentar harus ditanggapi.

Ubah **Enforcement status** menjadi Active. Tanpa itu aturannya belum berlaku.
Untuk repo private, fitur ini membutuhkan paket berbayar. Repo publik gratis.
### Siapa yang harus memeriksa
File `.github/CODEOWNERS` menentukan pemeriksa otomatis:
```text
# Baris terakhir yang cocok yang dipakai
*               @sabrina
/pembayaran/    @budi
*.sql           @sabrina @budi
```
Setiap PR yang menyentuh folder `pembayaran` akan meminta Budi memeriksanya. Supaya wajib, nyalakan **Require review from Code Owners** di aturan tadi.
### Bekerja sendirian
Nyalakan dua yang pertama saja. Keduanya mencegah kecelakaan tanpa memperlambatmu.
! remote: error: GH013: Repository rule violations found for refs/heads/main. | Pengirimanmu melanggar aturan repo. | Kamu mengirim langsung ke `main`, atau ada rahasia yang terdeteksi. | Baca baris di bawahnya. Biasanya: kirim ke cabang lain, lalu buka PR.
?? gt-lindungi-pemilik | tulis | Pemeriksa untuk folder | 25 | text
Tulis isi `CODEOWNERS`: semua file diperiksa `@sabrina`, sedangkan folder `/api/` diperiksa `@budi`.
```solve
* @sabrina
/api/ @budi
```
~ * @sabrina /api/ @budi :: Aturan umum di atas, yang khusus di bawah
* Baris terakhir yang cocok yang menang.
## gt-konflik-pr | Tabrakan di pull request | Menyamakan cabangmu dengan main. | 7 | gh-konflik,git-rebase
Tulisan "This branch has conflicts that must be resolved" berarti `main` sudah berubah di baris yang sama. Selesaikan di komputermu:
```bash
git switch promo
git fetch
git merge origin/main
```
```out
Already on 'promo'
Your branch is up to date with 'origin/promo'.
From git@github.com:sabrina/kedai
   8d04a7a..8267364  main       -> origin/main
Auto-merging menu.txt
CONFLICT (content): Merge conflict in menu.txt
Automatic merge failed; fix conflicts and then commit the result.
```
Perbaiki filenya, lalu:
```bash
git add menu.txt
git commit -m "Gabungkan main ke promo"
git push
```
```out
[promo 67d8666] Gabungkan main ke promo
To git@github.com:sabrina/kedai.git
   4f2cbab..67d8666  promo -> promo
```
Halaman PR langsung berubah menjadi bisa digabung.
### Merge atau rebase?
: git merge origin/main :: Menambah satu commit gabungan. Aman, dan tidak perlu mengirim paksa.
: git rebase origin/main :: Riwayat lurus, tetapi commit-mu berubah nama sehingga harus dikirim dengan `--force-with-lease`.

Kalau timmu memakai squash, hasil akhirnya sama saja. Pilih merge.
### Tombol di GitHub
: Resolve conflicts :: Editor di browser, untuk tabrakan sederhana.
: Update branch :: Muncul kalau cabangmu tertinggal tetapi tidak bertabrakan.
?? gt-konflik-pr-samakan | tulis | Bawa main ke cabangmu | 25
Kamu di cabang `promo`. Ambil kabar terbaru, gabungkan `origin/main` ke cabang ini, lalu kirim.
```solve
git fetch
git merge origin/main
git push
```
~ git fetch :: Kabar terbaru diambil
~ git merge origin/main :: main dibawa ke cabangmu
~ git push :: PR ikut diperbarui
* Yang digabung adalah `origin/main`, bukan `main` lokal yang mungkin sudah lama.
