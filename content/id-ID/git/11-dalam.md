# Lebih dalam
## gt-objek | Isi folder .git | Blob, tree, dan commit: cara Git menyimpan semuanya. | 9 | book-objek,git-cat-file
Memahami ini membuat perintah lain terasa masuk akal. Git menyimpan tiga jenis benda, masing-masing diberi nama dari hasil hitungan isinya:
: blob :: Isi satu file, tanpa namanya.
: tree :: Isi satu folder: daftar nama dan penunjuknya.
: commit :: Penunjuk ke satu tree, ditambah induk, pembuat, dan pesan.
### Membongkar satu commit
```bash
git cat-file -p HEAD
```
```out
tree 1f2e95aa8c81de091addfc6f3c06c995227aa02b
parent 8fbb8ad283097979fd5f5126dccdaecdbb3e34f5
author Sabrina <sabrina@contoh.id> 1796089740 +0700
committer Sabrina <sabrina@contoh.id> 1796089740 +0700

Tambah gaya dasar
```
Lihat tree-nya:
```bash
git cat-file -p HEAD^{tree}
```
```out
100644 blob 693ce9b84057d37872139150e32284abbbe76754	gaya.css
100644 blob 52255d3f55a10632a7262854ef6a1676939519af	index.html
100644 blob 2c1815195f91734b9b8aa64fd92ca2aed4b91f58	menu.txt
```
Lalu isi salah satu file:
```bash
git cat-file -p HEAD:menu.txt
```
```out
Kopi hitam 10000
Kopi susu 18000
Teh tarik 12000
```
### Yang bisa disimpulkan
- Commit menyimpan **potret penuh**, bukan selisih. Diff dihitung saat diminta.
- File yang tidak berubah menunjuk ke blob yang sama, jadi tidak memakan tempat lagi.
- Nama commit dihitung dari isi, pesan, waktu, dan **induknya**. Mengubah satu commit otomatis mengubah nama semua commit setelahnya. Karena itu rebase selalu menghasilkan nama baru.
### Menghitung sendiri
```bash
echo 'Kopi hitam 10000' | git hash-object --stdin
echo 'Kopi hitam 10000' | git hash-object --stdin
```
```out
b293f1b6936a2f6a58e653f98708da8793ab5054
b293f1b6936a2f6a58e653f98708da8793ab5054
```
Isi yang sama selalu menghasilkan nama yang sama, di komputer mana pun.
### Seberapa besar?
```bash
git count-objects -vH
```
Git merapikan simpanannya sendiri dan memampatkan versi yang mirip. Kamu hampir tidak pernah perlu menjalankan `git gc`.
> Nama 40 huruf itu memakai SHA-1. Git 3.0, yang direncanakan terbit tahun 2027, akan memakai SHA-256 untuk repo **baru**. Repo lamamu tetap berjalan.
?? gt-objek-baca | tulis | Membaca benda di dalam Git | 20
Tampilkan isi commit terakhir, lalu isi `index.html` di commit itu, keduanya dengan `git cat-file`.
```solve
git cat-file -p HEAD
git cat-file -p HEAD:index.html
```
~ git cat-file -p HEAD git :: Isi commit ditampilkan
~ git cat-file -p HEAD:index.html :: Isi file ditampilkan
* File di dalam commit ditulis `HEAD:nama`.
## gt-ref | Cabang hanyalah penunjuk | Apa yang sebenarnya berpindah saat kamu commit. | 6 | book-ref,git-revisions
```bash
cat .git/HEAD
git rev-parse main promo
git for-each-ref --format="%(refname) %(objectname:short)"
```
```out
ref: refs/heads/main
8d04a7a0e56e1da1ee96763aa0f3dd9d88441a15
8d04a7a0e56e1da1ee96763aa0f3dd9d88441a15
refs/heads/main 8d04a7a
refs/heads/promo 8d04a7a
```
`HEAD` menunjuk ke cabang, dan cabang menunjuk ke commit. Dua cabang di commit yang sama hanya berbeda nama.
```text
HEAD ──▶ main ──▶ 8d04a7a
         promo ─▶ 8d04a7a
```
### Yang terjadi saat perintah dijalankan
: git commit :: Commit baru dibuat, lalu cabang yang ditunjuk HEAD maju ke sana.
: git switch :: Hanya HEAD yang pindah.
: git reset :: Cabang yang ditunjuk HEAD dipindahkan.
: git merge (maju cepat) :: Cabang dimajukan ke commit cabang lain.
: git branch -d :: Penunjuknya dihapus. Commit-nya belum.
: Detached HEAD :: HEAD menunjuk langsung ke commit, tanpa cabang.

Commit yang tidak ditunjuk siapa pun akhirnya dibersihkan, tetapi reflog menahannya selama 30 hari. Itulah sebabnya hampir semua kesalahan masih bisa diselamatkan.
### Bahasa penunjuk
: HEAD~2 :: Dua langkah ke belakang lewat induk pertama.
: HEAD^2 :: Induk **kedua** dari commit gabungan.
: @{upstream} :: Pasangan cabang ini di GitHub. Bisa disingkat `@{u}`.
: main..promo :: Ada di `promo`, tidak ada di `main`.
: main...promo :: Ada di salah satunya saja. Untuk `git diff`, artinya perubahan `promo` sejak berpisah.
?? gt-ref-diff | isi | Perubahan sejak berpisah | 25
Lengkapi supaya yang tampil hanya perubahan cabang `promo` sejak berpisah dari `main`, seperti di halaman pull request.
```start
git diff main___promo
```
```solve
git diff main...promo
```
~ git diff main...promo :: Dihitung dari titik berpisah
* Tiga titik, bukan dua.
## gt-bisect | Mencari commit yang merusak | Dari seratus commit ke satu, dalam tujuh langkah. | 8 | git-bisect,book-lacak
Bulan lalu total belanja benar, hari ini salah, dan ada ratusan commit di antaranya. `git bisect` membelah dua terus-menerus sampai ketemu.
```bash
sh total.sh
git bisect start
git bisect bad HEAD
git bisect good v1
```
```out
18002
status: waiting for both 'good' and 'bad' commits
status: waiting for 'good' commit(s), 'bad' commit known
Bisecting: 3 revisions left to test after this (roughly 2 steps)
[a68b5ff74dac3a2f4caad936386bc45d92cbeb06] Catatan 3
```
Dua porsi seharga 18000 seharusnya 36000. Git melompat ke tengah. Periksa, lalu jawab `git bisect good` atau `git bisect bad`, dan ulangi.
### Biarkan komputer yang menjawab
Tulis pemeriksaan yang berakhir sukses kalau benar dan gagal kalau salah:
```bash
git bisect run sh -c 'test "$(sh total.sh)" = 36000'
```
```out
running 'sh' '-c' 'test "$(sh total.sh)" = 36000'
Bisecting: 1 revision left to test after this (roughly 1 step)
[8588c2acdcfe11e5efb58a3f7a2d8ed29742678a] Rapikan hitungan
running 'sh' '-c' 'test "$(sh total.sh)" = 36000'
Bisecting: 0 revisions left to test after this (roughly 0 steps)
[9b3e70314ce77fb07a7594eabeb249ff5c01d2fa] Catatan 4
running 'sh' '-c' 'test "$(sh total.sh)" = 36000'
8588c2acdcfe11e5efb58a3f7a2d8ed29742678a is the first 'bad' commit
commit 8588c2acdcfe11e5efb58a3f7a2d8ed29742678a
Author: Sabrina <sabrina@contoh.id>
Date:   Tue Dec 1 09:45:00 2026 +0700

    Rapikan hitungan

 total.sh | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
bisect found first 'bad' commit
```
Ketemu: "Rapikan hitungan" mengganti perkalian menjadi penjumlahan. Kembali ke cabangmu:
```bash
git bisect reset
```
: Perintah selesai dengan 0 :: Dianggap baik.
: 1 sampai 127, selain 125 :: Dianggap buruk.
: 125 :: Tidak bisa diperiksa, misalnya gagal di-build. Dilewati.

Untuk proyek dengan tes, cukup `git bisect run npm test`. Cara ini paling berhasil kalau setiap commit kecil dan bisa dijalankan sendiri.
?? gt-bisect-otomatis | tulis | Cari otomatis | 30
Mulai pencarian, tandai `HEAD` buruk dan `v2.0.0` baik, lalu biarkan `npm test` yang menilai.
```solve
git bisect start
git bisect bad HEAD
git bisect good v2.0.0
git bisect run npm test
```
~ git bisect start :: Pencarian dimulai
~ git bisect bad HEAD :: Yang sekarang rusak
~ git bisect good v2.0.0 :: Yang dulu masih benar
~ git bisect run npm test :: Dinilai otomatis
* Empat baris, semuanya diawali `git bisect`.
## gt-hook | Pemeriksaan sebelum commit | Menjalankan skrip otomatis dengan hook. | 7 | git-hooks
**Hook** adalah skrip yang dijalankan Git pada saat tertentu. Kalau gagal, Git membatalkan langkahnya.
```bash
mkdir -p .githooks
cat > .githooks/pre-commit <<'AKHIR'
#!/bin/sh
if git diff --cached | grep -q '^+.*console\.log'; then
  echo "Masih ada console.log. Hapus dulu, ya."
  exit 1
fi
AKHIR
chmod +x .githooks/pre-commit
git config core.hooksPath .githooks
```
Coba:
```bash
echo 'console.log("tes")' > cari.js
git add cari.js
git commit -m "Tambah pencarian"
```
```out
Masih ada console.log. Hapus dulu, ya.
```
: pre-commit :: Sebelum commit dibuat. Cepat saja, misalnya merapikan kode.
: commit-msg :: Memeriksa pesannya.
: pre-push :: Sebelum mengirim. Tempat untuk tes yang lebih lama.
### Membagikan ke tim
Hook di `.git/hooks` tidak ikut tersalin saat clone, demi keamanan. Karena itu contoh tadi memakai folder biasa dan `core.hooksPath`. Setiap orang menjalankan perintah `git config` itu sekali. Di proyek Node.js, paket **husky** mengurusnya saat `npm install`.
### Melewati
`git commit --no-verify` melewati hook. Jadi hook hanya pengingat. Yang benar-benar menjaga adalah pemeriksaan di GitHub Actions.
?? gt-hook-pasang | tulis | Memakai folder hook bersama | 20
Jadikan `.githooks/pre-push` bisa dijalankan, lalu suruh repo ini memakai folder `.githooks`.
```solve
chmod +x .githooks/pre-push
git config core.hooksPath .githooks
```
~ chmod +x .githooks/pre-push :: Skripnya bisa dijalankan
~ git config core.hooksPath .githooks :: Foldernya dipakai
* Pengaturannya bernama `core.hooksPath`.
## gt-besar | File besar dan repo besar | Batas GitHub, Git LFS, dan menyalin sebagian saja. | 8 | gh-besar,gh-lfs,git-clone,git-sparse
Git dibuat untuk teks. Video dan file desain tidak bisa dimampatkan dengan baik, dan setiap versinya menetap selamanya.
: 50 MB :: GitHub memberi peringatan.
: 100 MB :: GitHub menolak kiriman.
: Di bawah 1 GB :: Ukuran repo yang disarankan.
### Pilihan yang lebih baik
: Gambar situs :: Kompres dulu. WebP 200 KB tidak perlu alat khusus.
: Hasil build dan installer :: Lampirkan di Releases.
: Foto kiriman pengguna :: Simpan di penyimpanan objek, bukan di Git.
: Aset yang memang harus berversi :: Git LFS.
### Git LFS
LFS menyimpan file besar di tempat terpisah. Di riwayat hanya ada penunjuk kecil.
```bash
git lfs install
git lfs track "*.psd"
git add .gitattributes
```
Pasang **sebelum** file besarnya di-commit. LFS punya jatah penyimpanan dan unduhan.
### Menyalin repo besar
: git clone --depth 1 alamat :: Hanya commit terakhir. Cepat, cocok untuk Actions. Riwayatnya tidak ada.
: git clone --filter=blob:none alamat :: Riwayat lengkap, isi file lama diunduh saat dibutuhkan. Pilihan terbaik untuk bekerja.
: git clone --sparse alamat :: Hanya file di folder terluar. Tambah folder dengan `git sparse-checkout`.
```bash
git clone -q --sparse git@github.com:sabrina/toko.git
cd toko
ls
git sparse-checkout add web
ls
```
```out
README.md
README.md
web
```
Folder `api` dan `dokumen` tetap ada di riwayat, tetapi tidak memenuhi komputermu.
! remote: error: File video.mp4 is 142.00 MB; this exceeds GitHub's file size limit of 100.00 MB | Ada file terlalu besar di salah satu commit yang dikirim. | File itu sudah masuk riwayat, jadi menghapusnya di commit baru tidak cukup. | Buang dari commit yang memuatnya dengan `git commit --amend` atau `git rebase -i`, atau pakai `git filter-repo`.
?? gt-besar-salin | tulis | Salinan yang ringan | 25
Salin `git@github.com:sabrina/toko.git` dengan riwayat lengkap, tetapi isi file lama diunduh saat dibutuhkan.
```solve
git clone --filter=blob:none git@github.com:sabrina/toko.git
```
~ git clone --filter=blob:none git@github.com:sabrina/toko.git :: Riwayat lengkap tanpa isi file lama
* Pilihannya `--filter`, bukan `--depth`.
## gt-submodule | Repo di dalam repo | Submodule, dan kapan sebaiknya dihindari. | 6 | git-submodule,book-submodule
**Submodule** menempelkan repo lain di sebuah folder, terkunci di commit tertentu.
```bash
git submodule add git@github.com:sabrina/ikon.git ikon
git status --short
cat .gitmodules
```
```out
Cloning into '/home/sabrina/kedai/ikon'...
done.
A  .gitmodules
A  ikon
[submodule "ikon"]
	path = ikon
	url = git@github.com:sabrina/ikon.git
```
Yang dicatat repo utama hanya alamat dan nama commit-nya, bukan isi filenya.
### Yang sering membuat bingung
: Folder kosong setelah clone :: Submodule tidak ikut otomatis. Pakai `git clone --recurse-submodules`, atau `git submodule update --init` setelahnya.
: Tidak ikut terbaru :: Sengaja. Naikkan dengan `git submodule update --remote ikon`, lalu commit.
: Selalu detached HEAD :: Submodule dibuka di sebuah commit. Buat cabang dulu sebelum mengubah isinya.
### Alternatif yang lebih mudah
- Paket npm, Composer, atau pub untuk kode yang dipakai bersama.
- Satu repo untuk beberapa aplikasi (*monorepo*) kalau semuanya milik tim yang sama.

Pakai submodule kalau kamu memang perlu mengunci kode orang lain di commit tertentu dan tidak ada paketnya.
?? gt-submodule-isi | tulis | Folder yang kosong | 20
Kamu sudah terlanjur menyalin repo, dan folder submodulnya kosong. Tulis perintah untuk mengisinya.
```solve
git submodule update --init
```
~ git submodule update --init :: Submodule diisi sesuai catatan
* Perintah `update` dengan satu pilihan.
## gt-atribut | Akhir baris dan .gitattributes | Mengapa seluruh file tampak berubah padahal tidak. | 6 | git-attributes,gh-baris
Windows mengakhiri baris dengan dua karakter (CRLF), Linux dan macOS dengan satu (LF). Kalau tercampur, `git diff` menampilkan **seluruh file** berubah.
Selesaikan sekali di repo, untuk semua orang:
```bash
cat > .gitattributes <<'AKHIR'
* text=auto eol=lf
*.bat text eol=crlf
*.png binary
package-lock.json linguist-generated
AKHIR
git add --renormalize .
```
: text=auto eol=lf :: File teks disimpan dan dibuka dengan LF.
: *.bat text eol=crlf :: Kecuali skrip Windows, yang butuh CRLF.
: binary :: Jangan diutak-atik dan jangan ditampilkan diff-nya.
: linguist-generated :: GitHub melipat file ini di halaman PR.

`--renormalize` merapikan file yang sudah terlanjur. Jadikan satu commit tersendiri.
### Kegunaan lain
```bash
printf 'baris satu\r\nbaris dua\r\n' > catatan.txt
git add catatan.txt
git ls-files --eol catatan.txt
```
```out
warning: in the working copy of 'catatan.txt', CRLF will be replaced by LF the next time Git touches it
i/lf    w/crlf  attr/text=auto eol=lf 	catatan.txt
```
`i/lf` berarti yang tersimpan sudah LF, `w/crlf` berarti di folder kerjamu masih CRLF. `git ls-files --eol` memperlihatkan keadaan keduanya.
> Atur juga editormu supaya memakai LF. Di VS Code, lihat tulisan `CRLF` atau `LF` di pojok kanan bawah.
! warning: in the working copy of 'catatan.txt', CRLF will be replaced by LF the next time Git touches it | Git akan mengubah akhir barisnya. | File dibuat di Windows, sedangkan repo memakai LF. | Tidak berbahaya. Itu memang yang kamu minta di `.gitattributes`.
?? gt-atribut-tulis | tulis | Aturan untuk satu tim | 25 | text
Tulis `.gitattributes`: semua file teks memakai `text=auto eol=lf`, dan file `*.png` dianggap `binary`.
```solve
* text=auto eol=lf
*.png binary
```
~ * text=auto eol=lf :: Teks memakai LF
~ *.png binary :: Gambar tidak disentuh
* Bentuk barisnya: pola, spasi, lalu atribut.
## gt-alias | Pengaturan yang membuat nyaman | Alias dan pilihan yang layak dinyalakan. | 6 | git-config,book-alias
### Singkatan buatanmu
```bash
git config --global alias.st "status -sb"
git config --global alias.peta "log --oneline --graph --all -20"
git config --global alias.batal "reset --soft HEAD~1"
git st
git peta
```
```out
## main
* 8d04a7a (HEAD -> main) Tambah gaya dasar
* 8fbb8ad Tambah daftar menu
* 55483b0 Tambah halaman awal
```
### Pengaturan yang disarankan
```bash
git config --global pull.rebase true
git config --global push.autoSetupRemote true
git config --global fetch.prune true
git config --global rebase.autoStash true
git config --global merge.conflictStyle zdiff3
git config --global rerere.enabled true
git config --global diff.algorithm histogram
git config --global branch.sort -committerdate
```
: fetch.prune :: Catatan cabang yang sudah dihapus di GitHub ikut dibuang.
: rebase.autoStash :: Perubahan yang belum disimpan disisihkan otomatis saat rebase.
: rerere.enabled :: Mengingat cara kamu menyelesaikan tabrakan, lalu mengulanginya sendiri.
: diff.algorithm histogram :: Diff yang lebih mudah dibaca.
: branch.sort :: Cabang yang baru dipakai tampil lebih dulu.
### Pengaturan berbeda untuk kantor
```ini
# ~/.gitconfig
[user]
  name = Sabrina
  email = sabrina@contoh.id
[includeIf "gitdir:~/kantor/"]
  path = ~/.gitconfig-kantor
```
Semua repo di dalam `~/kantor/` memakai isi `~/.gitconfig-kantor`, termasuk emailnya.
### Dari mana nilai ini?
```bash
git config --list --show-origin
```
?? gt-alias-buat | tulis | Singkatan untuk peta | 20
Buat alias global `lg` yang menjalankan `log --oneline --graph`.
```solve
git config --global alias.lg "log --oneline --graph"
```
~ git config --global alias.lg :: Alias global bernama lg
~ "log --oneline --graph" :: Isinya tanpa kata git
* Di dalam alias, kata `git` tidak ditulis.
