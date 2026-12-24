# Merapikan riwayat
## gt-rebase | Memindahkan cabang dengan rebase | Riwayat lurus, dan satu aturan yang tidak boleh dilanggar. | 9 | git-rebase,book-rebase
Cabang `es` dibuat sebelum `main` bertambah:
```bash
git log --oneline --graph --all
```
```out
* 6cb9066 (main) Ubah warna judul
| * 1e13618 (HEAD -> es) Tambah es jeruk
| * c2d2f4f Tambah es teh
|/
* 8d04a7a Tambah gaya dasar
* 8fbb8ad Tambah daftar menu
* 55483b0 Tambah halaman awal
```
**Rebase** mencabut commit di cabangmu, lalu memasangnya lagi satu per satu di atas `main`:
```bash
git rebase main
git log --oneline --graph --all
```
```out
Successfully rebased and updated refs/heads/es.
* 1a76149 (HEAD -> es) Tambah es jeruk
* 3f92ae3 Tambah es teh
* 6cb9066 (main) Ubah warna judul
* 8d04a7a Tambah gaya dasar
* 8fbb8ad Tambah daftar menu
* 55483b0 Tambah halaman awal
```
Perhatikan dua hal. Riwayatnya lurus, dan nama kedua commit **berubah**. Itu commit baru dengan isi yang sama.
### Aturan emas
> Jangan me-rebase commit yang sudah dipakai orang lain.

Mereka masih punya commit lama. Setelah kamu mengirim penggantinya, riwayat kalian berpisah dan perubahan bisa muncul dua kali. Cabangmu sendiri boleh, `main` jangan.
### Mengirim setelah rebase
GitHub menolak `git push` biasa karena commit lamanya hilang. Pakai:
```bash
git push --force-with-lease
```
Berbeda dengan `--force`, perintah ini **berhenti** kalau ada commit orang lain di GitHub yang belum kamu ketahui.
### Kalau bertabrakan
Rebase berhenti di commit yang bermasalah. Perbaiki filenya, lalu:
: git add file lalu git rebase --continue :: Lanjut ke commit berikutnya.
: git rebase --skip :: Lewati commit ini.
: git rebase --abort :: Batal, kembali seperti semula.

Saat rebase, "ours" adalah `main` dan "theirs" adalah commit-mu. Terbalik dari merge, karena commit-mu yang sedang dipasang ulang.
?? gt-rebase-samakan | tulis | Cabang di atas main terbaru | 30
Kamu di cabang `es`, dan hanya kamu yang memakainya. Ambil kabar terbaru, pasang ulang di atas `origin/main`, lalu kirim dengan paksa yang aman.
```solve
git fetch
git rebase origin/main
git push --force-with-lease
```
~ git fetch :: Kabar terbaru diambil
~ git rebase origin/main :: Dipasang ulang di atas main terbaru
~ git push --force-with-lease :: Dikirim tanpa menimpa milik orang
* Bukan `--force` saja.
?? gt-rebase-paksa | perbaiki | Paksa yang aman | 20
Perintah ini bisa menghapus commit teman. Ganti dengan versi yang memeriksa dulu.
```start
git push --force origin es
```
```solve
git push --force-with-lease origin es
```
~ git push --force-with-lease origin es :: Berhenti kalau ada commit yang belum kamu ketahui
* *Lease* berarti "sewa": hanya berlaku selama keadaannya belum berubah.
## gt-rebase-i | Merapikan commit sebelum dikirim | Rebase interaktif untuk melebur, mengurutkan, dan mengganti pesan. | 9 | git-rebase,book-tulis-ulang
```bash
git log --oneline -4
```
```out
6a6b190 (HEAD -> main) lupa titik koma
c879e00 Tambah tombol hapus
7567fd4 fix
6fda9de Tambah kotak cari
```
Dua di antaranya hanya perbaikan kecil yang tidak perlu dilihat orang. Buka empat commit terakhir untuk disunting:
```bash
git rebase -i HEAD~4
```
Editor menampilkan daftarnya, **yang terlama di atas**. Ubah kata di depannya:
```text
pick 6fda9de # Tambah kotak cari
fixup 7567fd4 # fix
pick c879e00 # Tambah tombol hapus
fixup 6a6b190 # lupa titik koma
```
: pick :: Pakai apa adanya.
: reword :: Pakai, tetapi ganti pesannya.
: squash :: Lebur ke commit di atasnya, pesannya digabung.
: fixup :: Lebur ke commit di atasnya, pesannya dibuang.
: edit :: Berhenti di sini supaya bisa diubah.
: drop :: Buang commit ini. Menghapus barisnya sama saja.

Pindahkan baris untuk mengubah urutan. Simpan lalu tutup editornya:
```bash
git log --oneline -3
```
```out
3b713a5 (HEAD -> main) Tambah tombol hapus
ceddd23 Tambah kotak cari
8d04a7a Tambah gaya dasar
```
### Cara yang lebih cepat: autosquash
Saat menemukan kesalahan di commit lama, buat commit yang sudah tahu tujuannya:
```bash
git commit --fixup HEAD~1
git log --oneline -2
```
```out
[main e613278] fixup! Tambah kotak cari
 1 file changed, 1 insertion(+)
e613278 (HEAD -> main) fixup! Tambah kotak cari
3b713a5 Tambah tombol hapus
```
Lalu biarkan Git menyusunnya:
```bash
git rebase -i --autosquash HEAD~3
```
Baris `fixup!` sudah berada di tempat yang benar. Kamu tinggal menyimpan.
> Hanya untuk commit yang belum dikirim, atau di cabang yang kamu pakai sendiri.
?? gt-rebase-i-daftar | ganti | Melebur perbaikan kecil | 30 | text
Ubah daftar ini supaya `typo` dilebur ke commit di atasnya tanpa pesan, dan pesan commit ketiga bisa diganti.
```start
pick 1a2b3c4 Tambah halaman kontak
pick 2b3c4d5 typo
pick 3c4d5e6 update
```
```solve
pick 1a2b3c4 Tambah halaman kontak
fixup 2b3c4d5 typo
reword 3c4d5e6 update
```
~ pick 1a2b3c4 Tambah halaman kontak :: Yang pertama tetap
~ fixup 2b3c4d5 typo :: Dilebur tanpa pesan
~ reword 3c4d5e6 update :: Pesannya akan ditanyakan
* `fixup` dan `reword`.
?? gt-rebase-i-fixup | tulis | Perbaikan untuk commit lama | 25
Simpan perubahan yang sudah dipilih sebagai perbaikan untuk commit `a1b2c3d`, lalu susun otomatis lima commit terakhir.
```solve
git commit --fixup a1b2c3d
git rebase -i --autosquash HEAD~5
```
~ git commit --fixup a1b2c3d :: Tujuannya sudah tercatat
~ git rebase -i --autosquash HEAD~5 :: Disusun otomatis
* Pilihannya `--fixup`, lalu `--autosquash`.
## gt-cherry | Memetik satu commit | Membawa satu perbaikan tanpa seluruh cabangnya. | 6 | git-cherry-pick
Perbaikan harga ada di `main`, bercampur dengan dasbor yang belum jadi. Versi yang dipakai pelanggan ada di cabang `rilis-1`, dan hanya butuh perbaikannya:
```bash
git switch rilis-1
git cherry-pick -x main
git log -1 --format=%B
ls
```
```out
Switched to branch 'rilis-1'
[rilis-1 7f3a696] Perbaiki harga teh tarik
 Date: Tue Dec 1 09:17:00 2026 +0700
 1 file changed, 1 insertion(+), 1 deletion(-)
Perbaiki harga teh tarik

(cherry picked from commit 7127f4879e77b2c586ccef9d5656799f734cc057)

gaya.css
index.html
menu.txt
```
`main` di sini berarti commit terakhir di cabang itu. Kamu bisa menulis nama commit mana saja. `dasbor.js` tidak ikut terbawa.
: -x :: Menuliskan asal commit di pesannya, supaya bisa ditelusuri.
: a1b2c3d..e4f5a6b :: Memetik beberapa commit berurutan, tidak termasuk yang pertama.
: -n :: Mengambil isinya tanpa langsung menyimpan.
: --abort :: Batal saat bertabrakan.
### Kapan tidak perlu
Kalau seluruh isi cabang memang akan masuk, pakai merge. Memetik satu per satu membuat isi yang sama tercatat dua kali dengan nama berbeda.
### Salah cabang?
Kamu terlanjur commit di `main`, padahal seharusnya di cabang baru:
```bash
git switch -c fitur/dasbor
git branch -f main origin/main
```
Cabang baru membawa commit-nya, lalu `main` dikembalikan ke posisi di GitHub.
?? gt-cherry-rilis | tulis | Bawa perbaikan ke rilis | 25
Pindah ke cabang `rilis-2`, lalu petik commit `a1b2c3d` sambil mencatat asalnya.
```solve
git switch rilis-2
git cherry-pick -x a1b2c3d
```
~ git switch rilis-2 :: Berdiri di cabang tujuan
~ git cherry-pick -x a1b2c3d :: Dipetik, asalnya tercatat
* Pilihan pencatat asalnya satu huruf.
## gt-history | Menyunting riwayat tanpa editor | Perintah baru git history untuk pekerjaan yang sering. | 6 | git-history,gh-git256,gh-git298
Rebase interaktif kuat, tetapi panjang untuk hal kecil. Mulai Git 2.54 ada `git history`. Statusnya masih **percobaan**, jadi bentuknya bisa berubah.
: git history reword commit :: Mengganti pesan commit mana saja. Mulai 2.54.
: git history split commit :: Memecah satu commit menjadi dua. Mulai 2.54.
: git history fixup commit :: Memasukkan perubahan yang sudah dipilih ke commit lama. Mulai 2.55.
: git history drop commit :: Membuang satu commit. Mulai 2.56.
: git history squash awal..akhir :: Melebur beberapa commit. Mulai 2.98.

Buang commit percobaan di tengah riwayat:
```bash
git log --oneline -3
git history drop HEAD~1
git log --oneline -3
```
```out
48de37f (HEAD -> main) Tambah tombol hapus
c4ab766 Coba animasi
74ce87b Tabmah kotak cari
3ea8b08 (HEAD -> main) Tambah tombol hapus
74ce87b Tabmah kotak cari
8d04a7a Tambah gaya dasar
```
Commit setelahnya ikut dipasang ulang, dan cabang lain yang memuat commit itu ikut disesuaikan.
### Batasannya
- Menolak kalau riwayatnya memuat commit gabungan.
- Berhenti tanpa mengubah apa pun kalau akan bertabrakan.
- Aturan emas rebase tetap berlaku: jangan untuk commit yang sudah dipakai orang lain.
### Kalau Git-mu lebih lama
Semua di atas bisa dilakukan dengan `git rebase -i`. Periksa versimu dengan `git --version`.
! git: 'history' is not a git command. See 'git --help'. | Versi Git-mu belum punya perintah ini. | Butuh 2.54 atau lebih baru. | Perbarui Git, atau pakai `git rebase -i`.
?? gt-history-buang | tulis | Membuang satu commit | 20
Buang commit `a1b2c3d` dari riwayat dengan perintah `git history`.
```solve
git history drop a1b2c3d
```
~ git history drop a1b2c3d :: Commit itu dibuang dari riwayat
* Katanya sama dengan yang ada di daftar rebase interaktif.
