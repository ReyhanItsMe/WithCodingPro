# Keamanan
## gt-rahasia | Rahasia yang terlanjur terkirim | Urutan yang benar, dari yang paling mendesak. | 8 | gh-secret,gh-push-lindung,gitleaks
Robot memindai GitHub terus-menerus. Kunci yang terkirim ke repo publik bisa dipakai orang dalam hitungan menit.
### Yang dilakukan sekarang juga
1. **Matikan kuncinya** di layanan asalnya, lalu buat yang baru. Ini satu-satunya langkah yang benar-benar menghentikan bahaya.
2. Periksa catatan pemakaiannya. Adakah yang bukan kamu?
3. Pindahkan kunci baru ke `.env`, dan pastikan `.env` ada di `.gitignore`.
4. Baru pertimbangkan membersihkan riwayat.
```banding text
Hapus file di commit berikutnya, lalu lega.
---
Cabut kuncinya dulu, baru bereskan filenya.
---
Commit lama tetap bisa dibuka siapa pun yang tahu namanya, juga ada di fork dan salinan orang.
```
Kalau kuncinya sudah dicabut, menulis ulang riwayat biasanya **tidak perlu**. Lakukan hanya untuk data yang tidak bisa diganti, misalnya data pribadi pelanggan.
### Mencegah
: Push protection :: GitHub menolak kiriman yang memuat kunci dari layanan terkenal. Untuk repo publik sudah menyala.
: gitleaks :: Memindai di komputermu sebelum commit.
: git diff --staged :: Matamu sendiri. Tetap yang terbaik.
```bash
gitleaks git .
```
Perintah itu memeriksa seluruh riwayat, bukan hanya file sekarang. Jalankan sebelum menjadikan repo private menjadi public.
! Push cannot contain secrets | GitHub menemukan sesuatu yang mirip kunci di commit-mu. | Rahasia tertulis di kode, bisa jadi di commit lama yang belum terkirim. | Cabut kuncinya, buang dari commit dengan `git commit --amend` atau `git rebase -i`, lalu kirim lagi.
?? gt-rahasia-urut | ganti | Mana yang lebih dulu? | 25 | text
Urutannya terbalik. Susun ulang supaya langkah pertama adalah mencabut kunci, lalu memindahkannya ke `.env`, lalu membersihkan riwayat.
```start
1. Bersihkan riwayat
2. Pindahkan ke .env
3. Cabut kunci lama
```
```solve
1. Cabut kunci lama
2. Pindahkan ke .env
3. Bersihkan riwayat
```
~ 1. Cabut kunci lama :: Bahayanya dihentikan dulu
~ 2. Pindahkan ke .env :: Kunci baru di tempat yang benar
~ 3. Bersihkan riwayat :: Dikerjakan terakhir
* Selama kuncinya masih hidup, langkah lain tidak berarti.
## gt-filter | Menghapus file dari seluruh riwayat | git filter-repo, dan akibat yang harus siap dihadapi. | 8 | filter-repo,gh-secret
Ini menulis ulang **semua commit** sejak file itu ada. Semua nama commit berubah, dan setiap orang harus menyalin ulang repo. Pastikan memang perlu.
Pasang alatnya, misalnya `pip install git-filter-repo`, lalu mulai dari salinan baru:
```bash
git clone git@github.com:sabrina/kedai.git kedai-bersih
cd kedai-bersih
git log --oneline -- pelanggan.csv
git filter-repo --invert-paths --path pelanggan.csv --quiet
git log --oneline
```
```out
Cloning into 'kedai-bersih'...
done.
d82e65e Hapus data pelanggan
72a5217 Tambah data pelanggan
NOTICE: Removing 'origin' remote; see 'Why is my origin removed?'
        in the manual if you want to push back there.
        (was git@github.com:sabrina/kedai.git)
New history written in 0.06 seconds; now repacking/cleaning...
Completely finished after 0.09 seconds.
f9399bd (HEAD -> main) Tambah es teh
8d04a7a Tambah gaya dasar
8fbb8ad Tambah daftar menu
55483b0 Tambah halaman awal
```
Kedua commit tentang `pelanggan.csv` hilang karena isinya menjadi kosong.
: --path file :: File atau folder yang dimaksud.
: --invert-paths :: Kebalikannya: simpan semua **kecuali** itu.
: --replace-text daftar.txt :: Mengganti tulisan tertentu di semua file menjadi `***REMOVED***`.
: --strip-blobs-bigger-than 10M :: Membuang file besar yang pernah masuk.
### Mengirim hasilnya
`filter-repo` sengaja melepas `origin` supaya kamu tidak mengirim tanpa sadar. Pasang lagi, lalu:
```bash
git remote add origin git@github.com:sabrina/kedai.git
git push --force --mirror origin
```
### Setelah itu
- Semua orang harus menyalin ulang. Kalau ada yang melakukan `git pull` lalu `git push` dari salinan lama, data itu kembali.
- PR lama masih menyimpan versi sebelumnya. Hubungi GitHub Support untuk menghapusnya.
- Fork milik orang tidak ikut bersih.

Tutorial lama memakai `git filter-branch`. Perintah itu lambat dan penuh jebakan. Dokumentasi Git sendiri menyarankan `filter-repo`.
?? gt-filter-folder | tulis | Membuang folder besar | 25
Buang folder `video/` dari seluruh riwayat dengan `git filter-repo`.
```solve
git filter-repo --invert-paths --path video/
```
~ git filter-repo :: Alatnya benar
~ --invert-paths :: Simpan semua kecuali yang disebut
~ --path video/ :: Folder yang dibuang
* Tanpa `--invert-paths`, yang tersisa justru hanya folder itu.
## gt-tandatangan | Menandatangani commit | Membuktikan bahwa commit itu benar darimu. | 7 | gh-tanda,gh-tanda-kunci,git-config
Nama dan email di commit hanya tulisan. Siapa pun bisa mengisi namamu. Tanda tangan membuktikannya, dan GitHub menampilkan label **Verified**.
Kunci SSH yang sudah kamu punya bisa dipakai:
```bash
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true
git config --global tag.gpgsign true
```
Lalu daftarkan kunci publik yang sama di GitHub, **Settings → SSH and GPG keys → New SSH key**, dengan jenis **Signing Key**. Pendaftaran ini terpisah dari kunci untuk masuk.
### Memeriksa di komputer
Git perlu tahu kunci mana milik siapa:
```bash
echo "sabrina@contoh.id $(cat ~/.ssh/id_ed25519.pub)" > ~/.ssh/penandatangan
git config --global gpg.ssh.allowedSignersFile ~/.ssh/penandatangan
```
```bash
echo 'Es teh 5000' >> menu.txt
git commit -qam "Tambah es teh"
git log -2 --format="%h %G? %s"
```
```out
9272150 G Tambah es teh
8d04a7a N Tambah gaya dasar
```
`G` berarti tanda tangannya baik, `N` berarti tidak ada.
### Perlukah?
Untuk belajar tidak wajib. Untuk proyek yang dipakai banyak orang sangat disarankan, dan beberapa tim mewajibkannya lewat aturan **Require signed commits**.
> Me-rebase membuat commit baru, jadi tanda tangannya dibuat ulang dengan kuncimu.
! error: Load key "/home/sabrina/.ssh/id_ed25519.pub": No such file or directory | Git tidak menemukan kunci yang disebut. | Letaknya salah, atau kuncinya belum dibuat. | Periksa dengan `ls ~/.ssh`, lalu perbaiki `user.signingkey`.
?? gt-tandatangan-atur | isi | Tanda tangan dengan SSH | 25
Lengkapi supaya semua commit ditandatangani memakai kunci SSH.
```start
git config --global gpg.format ___
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global ___ true
```
```solve
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true
```
~ gpg.format ssh :: Jenis kuncinya SSH
~ commit.gpgsign true :: Semua commit ditandatangani
* Pilihan keduanya diawali `commit.`.
## gt-token | Token dan izin sekecil mungkin | Personal access token, kunci deploy, dan membersihkan akses. | 6 | gh-token,gh-2fa
Kadang sebuah program perlu masuk ke GitHub atas namamu. Berikan **personal access token**, bukan kata sandi.
: Fine-grained :: Bisa dibatasi ke repo tertentu dan izin tertentu, serta punya masa berlaku. Pilih ini.
: Classic :: Berlaku untuk semua repo yang bisa kamu buka. Hindari kalau bisa.
### Membuat yang aman
Buka **Settings → Developer settings → Personal access tokens → Fine-grained tokens**:
1. Pilih hanya repo yang dibutuhkan.
2. Beri izin sekecil mungkin, misalnya **Contents: Read-only**.
3. Tentukan masa berlaku, misalnya 90 hari.
4. Salin sekali, lalu simpan di pengelola kata sandi.
### Pilihan lain
: GITHUB_TOKEN :: Untuk Actions. Dibuat dan dimatikan otomatis.
: Deploy key :: Kunci SSH untuk satu repo saja. Cocok untuk server yang hanya mengambil kode.
: GitHub App :: Untuk layanan yang melayani banyak akun.
### Jangan menaruh token di alamat
```banding bash
git clone https://TOKEN@github.com/sabrina/kedai.git
---
gh auth login
git clone https://github.com/sabrina/kedai.git
---
Cara pertama menyimpan token di `.git/config` dan di riwayat terminal.
```
### Periksa setahun dua kali
- **Settings → Applications**: cabut aplikasi yang tidak dikenal.
- **Settings → SSH and GPG keys**: hapus kunci perangkat lama.
- **Settings → Sessions**: keluar dari perangkat yang tidak dipakai.
?? gt-token-pilih | hapus | Izin sekecil mungkin | 20 | text
Sebuah server hanya perlu **membaca** kode dari satu repo. Hapus baris yang memberi izin berlebihan.
```start
Repo: hanya kedai
Repo: semua
Contents: Read-only
Contents: Read and write
Masa berlaku: 90 hari
```
```solve
Repo: hanya kedai
Contents: Read-only
Masa berlaku: 90 hari
```
~ Repo: hanya kedai :: Hanya satu repo
~ Contents: Read-only :: Hanya membaca
!~ Repo: semua :: Akses ke semua repo dihapus
!~ Contents: Read and write :: Izin menulis dihapus
* Tersisa tiga baris.
