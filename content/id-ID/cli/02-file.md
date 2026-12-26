# File dan folder
## cl-jalan | Berjalan di antara folder | pwd, ls, dan cd. | 7 | cl-ubuntu,cl-ls
Terminal selalu **berada di** sebuah folder. Perintahmu bekerja di sana.
```bash
pwd
ls
cd foto
pwd
```
```out
/home/sabrina/kedai
catatan
foto
menu.csv
/home/sabrina/kedai/foto
```
: pwd :: Di mana aku? *Print working directory*.
: ls :: Ada apa di sini?
: cd foto :: Masuk ke folder `foto`.
: cd .. :: Naik satu tingkat.
: cd :: Tanpa tujuan, pulang ke folder rumah.
: cd - :: Kembali ke folder sebelumnya.
### Melihat lebih rinci
```bash
cd ..
ls -la
```
```out
total 17
drwxr-xr-x 4 sabrina sabrina 4096 Dec 24 08:30 .
drwxr-xr-x 3 sabrina sabrina 4096 Dec 24 08:30 ..
drwxr-xr-x 2 sabrina sabrina 4096 Dec 24 08:30 catatan
drwxr-xr-x 2 sabrina sabrina 4096 Dec 24 08:30 foto
-rw-r--r-- 1 sabrina sabrina   91 Dec 24 08:30 menu.csv
```
Dari kiri: jenis dan izin, jumlah tautan, pemilik, grup, ukuran dalam byte, waktu berubah, nama. Huruf `d` di depan berarti folder.
: ls -a :: Ikut tampilkan yang tersembunyi, yaitu yang namanya diawali titik.
: ls -lh :: Ukuran yang mudah dibaca, seperti `2.0K`.
: ls -lt :: Urut dari yang terbaru.
: ls -lS :: Urut dari yang terbesar.
: ls foto :: Isi folder lain tanpa berpindah.
### Melihat sebagai pohon
```bash
tree
```
```out
.
├── catatan
│   ├── minggu.txt
│   └── senin.txt
├── foto
│   ├── kopi.jpg
│   └── teh.jpg
└── menu.csv

3 directories, 5 files
```
`tree` perlu dipasang dulu.
! bash: cd: Foto: No such file or directory | Tidak ada folder dengan nama itu di sini. | Salah huruf besar-kecil, atau kamu berada di folder lain. | Jalankan `pwd` dan `ls`, lalu pakai Tab untuk melengkapi namanya.
! bash: cd: menu.csv: Not a directory | Itu file, bukan folder. | `cd` hanya untuk folder. | Baca isinya dengan `cat` atau `less`.
?? cl-jalan-kembali | tulis | Masuk, lihat, kembali | 20
Masuk ke folder `catatan`, tampilkan isinya termasuk yang tersembunyi, lalu kembali ke folder sebelumnya dengan cara yang paling pendek.
```solve
cd catatan
ls -a
cd -
```
~ cd catatan :: Masuk ke catatan
~ ls -a :: Yang tersembunyi ikut tampil
~ cd - :: Kembali ke folder sebelumnya
* Tujuan "yang tadi" ditulis dengan satu tanda.
## cl-alamat | Alamat file | Mutlak, relatif, dan tempat-tempat penting di sistem. | 7 | cl-fhs,cl-wsl-berkas
Ada dua cara menunjuk file yang sama:
```bash
cat /home/sabrina/kedai/catatan/minggu.txt
cat catatan/minggu.txt
```
: Mutlak :: Diawali `/`, dihitung dari akar. Benar dari folder mana pun.
: Relatif :: Dihitung dari folder sekarang. Lebih pendek, tetapi bergantung tempatmu.
### Singkatan alamat
: . :: Folder ini.
: .. :: Folder di atasnya.
: ~ :: Folder rumahmu, misalnya `/home/sabrina`.
: ~/kedai :: Folder `kedai` di rumahmu.
```bash
realpath ../menu.csv
basename /home/sabrina/kedai/menu.csv
dirname /home/sabrina/kedai/menu.csv
```
```out
/home/sabrina/kedai/menu.csv
menu.csv
/home/sabrina/kedai
```
### Peta Linux
```text
/
├── home/sabrina   folder rumahmu
├── etc         pengaturan sistem
├── var/log     catatan program
├── usr/bin     program yang terpasang
├── tmp         sementara, bisa dihapus kapan saja
└── root        rumah milik pengelola sistem
```
### Di sistem lain
: Windows :: Memakai huruf drive dan garis miring terbalik: `C:\Users\Sabrina\kedai`.
: WSL :: Drive Windows ada di `/mnt/c`. Dari Windows, file Linux ada di `\\wsl.localhost`.
: macOS :: Folder rumah di `/Users/sabrina`.
: Termux :: Folder rumah di `/data/data/com.termux/files/home`. Folder unduhan ada di `~/storage/downloads` setelah `termux-setup-storage`.
> Di WSL, simpan proyek di `~`, bukan di `/mnt/c`. Membaca ribuan file kecil dari drive Windows jauh lebih lambat.
?? cl-alamat-relatif | ganti | Dari mutlak ke relatif | 20
Kamu berada di `/home/sabrina/kedai/foto`. Ganti alamat mutlak ini menjadi alamat relatif.
```start
cat /home/sabrina/kedai/menu.csv
```
```solve
cat ../menu.csv
```
~ cat ../menu.csv :: Naik satu tingkat lalu ke filenya
!~ /home :: Tidak memakai alamat mutlak
* `menu.csv` ada satu tingkat di atas `foto`.
## cl-buat | Membuat, menyalin, memindah | mkdir, touch, cp, dan mv. | 7 | cl-cp,cl-mv,cl-mkdir
```bash
mkdir -p arsip/2026/desember
touch arsip/2026/desember/laporan.txt
cp menu.csv menu-lama.csv
mv menu-lama.csv arsip/2026
ls -R arsip
```
```out
arsip:
2026

arsip/2026:
desember
menu-lama.csv

arsip/2026/desember:
laporan.txt
```
: mkdir -p :: Membuat folder beserta induknya. Tidak protes kalau sudah ada.
: touch nama :: Membuat file kosong, atau memperbarui waktunya.
: cp a b :: Menyalin.
: cp -r foto cadangan :: Menyalin folder beserta isinya.
: mv a b :: Memindah. Kalau tujuannya di folder yang sama, artinya **mengganti nama**.
### Tujuan yang membingungkan
Hasil `mv catatan.txt arsip` bergantung pada `arsip`:
: arsip adalah folder :: File masuk ke dalamnya.
: arsip belum ada :: File berganti nama menjadi `arsip`.
Tambahkan garis miring, `mv catatan.txt arsip/`, supaya gagal dengan jelas kalau foldernya belum ada.
### Jangan sampai tertimpa
`cp` dan `mv` menimpa file tujuan **tanpa bertanya**.
```bash
cp -i menu.csv arsip/2026/menu-lama.csv
cp -n menu.csv arsip/2026/menu-lama.csv
```
: -i :: Bertanya dulu.
: -n :: Jangan pernah menimpa.
: -v :: Ceritakan setiap file yang diproses.
### Membuat banyak sekaligus
```bash
mkdir -p proyek/{src,tes,dokumen}
touch hari-{1..3}.txt
ls -d proyek/* hari-*
```
```out
hari-1.txt
hari-2.txt
hari-3.txt
proyek/dokumen
proyek/src
proyek/tes
```
Kurung kurawal diuraikan oleh shell menjadi beberapa kata sebelum perintahnya berjalan.
! cp: -r not specified; omitting directory 'foto' | Yang disalin adalah folder. | `cp` hanya menyalin file kecuali diminta. | Tambahkan `-r`.
?? cl-buat-kerangka | tulis | Kerangka proyek | 25
Dengan satu perintah `mkdir`, buat folder `toko/src` dan `toko/tes` beserta induknya memakai kurung kurawal. Lalu salin folder `foto` ke dalam `toko/`.
```solve
mkdir -p toko/{src,tes}
cp -r foto toko/
```
~ mkdir -p toko/{src,tes} :: Dua folder dibuat sekaligus
~ cp -r foto toko/ :: Folder disalin beserta isinya
* Induknya belum ada, jadi perlu `-p`.
## cl-hapus | Menghapus dengan aman | rm tidak mengenal tempat sampah. | 6 | cl-rm
```bash
rm catatan/minggu.txt
rmdir catatan
```
```out
rmdir: failed to remove 'catatan': Directory not empty
```
`rmdir` hanya menghapus folder kosong, jadi aman. Untuk folder berisi:
```bash
rm -r catatan
```
: rm -i :: Bertanya untuk setiap file.
: rm -I :: Bertanya sekali kalau menghapus banyak.
: rm -r :: Folder beserta isinya.
: rm -f :: Jangan bertanya dan jangan protes. Pakai hanya kalau yakin.
### Kebiasaan yang menyelamatkan
**Lihat dulu** dengan mengganti `rm` menjadi `ls`. Yang tampil adalah yang akan terhapus:
```bash
ls foto/*.jpg
rm foto/*.jpg
```
Lebih aman lagi, pindahkan dulu ke folder lain dan hapus seminggu kemudian.
### Satu spasi yang mahal
```banding bash
rm -rf foto / lama
---
rm -rf "foto/lama"
---
Spasi memecahnya menjadi tiga sasaran: `foto`, `/`, dan `lama`. Yang kedua adalah seluruh komputer.
```
Bahaya yang sama datang dari variabel kosong: `rm -rf "$folder/"` menjadi `rm -rf "/"`. Di skrip, tulis `"${folder:?}/"` supaya berhenti kalau isinya kosong.
### Terlanjur terhapus?
File yang pernah di-commit bisa diambil lagi dari Git. Selain itu, andalkan cadangan. Di bab terakhir kamu membuat skripnya.
> Jangan menjalankan perintah hapus dari internet yang tidak kamu pahami, apalagi yang diawali `sudo`.
?? cl-hapus-aman | perbaiki | Folder dengan spasi | 25
Perintah ini seharusnya hanya menghapus folder bernama `foto lama`. Perbaiki, dan minta konfirmasi sekali dengan `-I`.
```start
rm -rf foto lama
```
```solve
rm -rI "foto lama"
```
~ rm -rI :: Bertanya sekali sebelum menghapus
~ "foto lama" :: Namanya dianggap satu
!~ -rf :: Tidak dipaksa
* Beri kutip, dan ganti huruf `f`.
## cl-baca | Membaca isi file | cat, less, head, tail, dan wc. | 6 | cl-less,cl-tail
```bash
head -n 2 server.log
echo ---
tail -n 2 server.log
echo ---
wc -l server.log
```
```out
2026-12-24 08:01:12 INFO masuk sabrina
2026-12-24 08:03:40 ERROR pembayaran gagal QR-17
---
2026-12-24 08:15:08 INFO pesanan 102 dibuat
2026-12-24 08:20:47 ERROR pembayaran gagal QR-22
---
7 server.log
```
: cat file :: Tampilkan semuanya. Untuk file pendek.
: less file :: Baca per halaman. Untuk file panjang.
: head -n 5 :: Lima baris pertama.
: tail -n 5 :: Lima baris terakhir.
: wc -l :: Hitung barisnya.
: file foto.jpg :: Tebak jenis isinya, tanpa percaya pada akhirannya.
### Di dalam less
: Spasi dan b :: Maju dan mundur satu halaman.
: g dan G :: Ke awal dan ke akhir.
: /kata :: Cari. `n` ke berikutnya, `N` ke sebelumnya.
: q :: Keluar.
### Menonton catatan yang terus bertambah
```bash
tail -f server.log
```
Setiap baris baru langsung muncul. `Ctrl+C` untuk berhenti. Perintah ini dipakai setiap hari di server.
### Melihat yang tidak terlihat
```bash
cat -A aneh.txt
```
```out
kopi^I18000^M$
teh$
```
`^I` adalah Tab, `$` akhir baris, dan `^M` tanda bahwa filenya dibuat di Windows. Tanda `^M` sering menjadi sebab skrip gagal di Linux.
### Membandingkan dua file
```bash
diff menu.csv baru.csv
```
```out
3c3
< Kopi susu,18000,0
---
> Kopi susu,20000,0
```
`<` ada di file pertama, `>` di file kedua. Tidak ada keluaran berarti sama.
?? cl-baca-akhir | tulis | Mengintip catatan | 20
Tampilkan 20 baris terakhir `server.log`, lalu hitung jumlah barisnya.
```solve
tail -n 20 server.log
wc -l server.log
```
~ tail -n 20 server.log :: Dua puluh baris terakhir
~ wc -l server.log :: Barisnya dihitung
* Bagian akhir file dibaca dengan `tail`.
## cl-pola | Banyak file sekaligus | Bintang, tanda tanya, dan kurung siku. | 6 | cl-glob,cl-bash
Satu perintah bisa mengenai banyak file lewat **pola**:
```bash
echo *.jpg
echo kopi-?.jpg
echo teh-1.{jpg,png}
echo kopi-[12].jpg
```
```out
kopi-1.jpg kopi-10.jpg kopi-2.jpg teh-1.jpg
kopi-1.jpg kopi-2.jpg
teh-1.jpg teh-1.png
kopi-1.jpg kopi-2.jpg
```
: * :: Apa saja, boleh kosong. Tidak termasuk file yang diawali titik.
: ? :: Tepat satu huruf.
: [12] :: Salah satu dari isinya. `[a-z]` untuk rentang.
: {jpg,png} :: Diuraikan menjadi dua kata. Ini bukan pola, jadi tetap diuraikan walaupun filenya tidak ada.
### Shell yang menguraikan, bukan programnya
Saat kamu mengetik `rm *.jpg`, shell menggantinya lebih dulu menjadi daftar nama. `rm` tidak pernah melihat bintangnya. Karena itu `echo` bisa dipakai untuk **melihat hasil pola sebelum dijalankan**.
### Tidak ada yang cocok
```bash
echo *.gif
```
```out
*.gif
```
Bash meneruskan polanya apa adanya. Di skrip, `shopt -s nullglob` membuatnya menjadi kosong.
### Masuk ke semua folder
```bash
shopt -s globstar
ls **/*.txt
```
`**` menembus semua tingkat. Zsh mendukungnya tanpa pengaturan.
! bash: /usr/bin/rm: Argument list too long | Terlalu banyak nama untuk satu perintah. | Polanya cocok dengan puluhan ribu file. | Pakai `find` dengan `-delete` atau `xargs`.
?? cl-pola-pindah | tulis | Memindahkan foto tertentu | 20
Lihat dulu dengan `echo` file apa saja yang cocok dengan pola `kopi-*.jpg`, lalu pindahkan semuanya ke folder `arsip/`.
```solve
echo kopi-*.jpg
mv kopi-*.jpg arsip/
```
~ echo kopi-*.jpg :: Polanya diperiksa dulu
~ mv kopi-*.jpg arsip/ :: Semuanya dipindah
* Pola yang sama dipakai dua kali.
## cl-kutip | Kutip dan spasi | Menjaga kata tetap satu. | 7 | cl-bash,cl-sc2086
Shell memecah baris di setiap spasi. Kutip mencegahnya.
```bash
nama="foto lama.jpg"
ls $nama
ls "$nama"
```
```out
ls: cannot access 'foto': No such file or directory
ls: cannot access 'lama.jpg': No such file or directory
foto lama.jpg
```
: "..." :: Satu kata. Variabel seperti `$nama` tetap diganti.
: '...' :: Satu kata, dan **tidak ada** yang diganti.
: \ :: Membuat satu huruf berikutnya menjadi biasa.
```bash
harga=18000
echo "Harga: $harga"
echo 'Harga: $harga'
echo "Harga: \$$harga"
```
```out
Harga: 18000
Harga: $harga
Harga: $18000
```
### Kapan memakai yang mana?
- Ada variabel: kutip dua. **Selalu**, walaupun menurutmu tidak ada spasinya.
- Teks apa adanya, seperti pola `grep` atau isi `awk`: kutip satu.
- Nama file dengan spasi: kutip, atau biarkan Tab melengkapinya.
### Menulis kutip di dalam kutip
```bash
echo "Kata Sabrina: \"Enak\""
echo 'Kata Sabrina: "Enak"'
echo "It's kopi"
```
```out
Kata Sabrina: "Enak"
Kata Sabrina: "Enak"
It's kopi
```
### Yang tidak boleh dikutip
Pola dan `~` berhenti bekerja di dalam kutip:
```banding bash
ls "~/kedai/*.csv"
---
ls ~/kedai/*.csv
---
Di dalam kutip, bintang dan `~` menjadi huruf biasa. Kalau nama foldernya berspasi, kutip bagian itu saja: `ls ~/"foto lama"/*.jpg`.
```
?? cl-kutip-variabel | perbaiki | Variabel yang pecah | 20
Perbaiki supaya nama file yang mengandung spasi tetap satu.
```start
file="laporan akhir.txt"
cp $file arsip/
```
```solve
file="laporan akhir.txt"
cp "$file" arsip/
```
~ cp "$file" arsip/ :: Variabelnya dikutip
* Kutip satu tidak akan mengganti variabelnya.
## cl-cari | Mencari file | find menurut nama, ukuran, dan waktu. | 8 | cl-find,cl-fd
```bash
find . -name "*.csv" -not -path "./node_modules/*"
find foto -type f -size +1k
```
```out
./menu.csv
foto/kopi.jpg
```
Bacanya: cari **di mana**, dengan **syarat** apa.
: -name "*.jpg" :: Menurut nama. `-iname` tidak membedakan huruf besar. Polanya **harus dikutip**.
: -type f :: Hanya file. `-type d` hanya folder.
: -size +10M :: Lebih besar dari 10 MB.
: -mtime -7 :: Berubah kurang dari 7 hari lalu. `+30` berarti lebih dari 30 hari.
: -empty :: File atau folder kosong.
: -maxdepth 2 :: Jangan masuk lebih dari dua tingkat.
### Melakukan sesuatu pada hasilnya
```bash
find catatan -name "*.txt" -exec wc -l {} +
```
```out
 1 catatan/minggu.txt
 3 catatan/senin.txt
 4 total
```
`{}` diganti dengan nama yang ditemukan. Tanda `+` mengumpulkan semuanya dalam satu perintah, sedangkan `\;` menjalankan perintah untuk setiap file.
### Menghapus hasil pencarian
Jalankan **tanpa** `-delete` dulu, baca hasilnya, baru tambahkan di **paling akhir**:
```banding bash
find . -delete -name "*.tmp"
---
find . -name "*.tmp" -delete
---
`find` membaca syarat dari kiri. Yang pertama menghapus semuanya sebelum sempat memeriksa nama.
```
### Cara yang lebih cepat
`fd` lebih singkat dan otomatis melewati isi `.gitignore`. Di Ubuntu perintahnya bernama `fdfind`.
```bash
fd csv
```
! find: paths must precede expression | Polanya sudah diuraikan shell menjadi beberapa nama. | `*.jpg` ditulis tanpa kutip. | Tulis `-name "*.jpg"`.
?? cl-cari-besar | tulis | File besar yang lama | 30
Cari di folder ini semua **file** berakhiran `.log` yang lebih besar dari 10 MB dan berubah lebih dari 30 hari lalu.
```solve
find . -type f -name "*.log" -size +10M -mtime +30
```
~ find . :: Mulai dari folder ini
~ -type f :: Hanya file
~ -name "*.log" :: Polanya dikutip
~ -size +10M :: Lebih dari 10 MB
~ -mtime +30 :: Lebih dari 30 hari
* Tanda `+` berarti "lebih dari".
## cl-arsip | Membungkus dan memampatkan | tar, gzip, dan zip. | 7 | cl-tar
```bash
tar -czf catatan.tar.gz catatan
tar -tzf catatan.tar.gz
```
```out
catatan/
catatan/minggu.txt
catatan/senin.txt
```
Hurufnya bisa dibaca sebagai kalimat:
: c, x, atau t :: *Create* membuat, *extract* mengeluarkan, atau *list* melihat isinya.
: z :: Dimampatkan dengan gzip. `--zstd` lebih cepat dan sering lebih kecil.
: f nama :: File arsipnya. Harus huruf **terakhir**, karena diikuti nama.
### Mengeluarkan isinya
```bash
mkdir hasil
tar -xzf catatan.tar.gz -C hasil
ls hasil/catatan
```
```out
minggu.txt
senin.txt
```
`-C` menentukan folder tujuannya. Lihat isinya dengan `-t` sebelum mengeluarkan arsip dari orang lain, supaya file tidak berhamburan.
### Zip untuk berbagi
Orang yang memakai Windows lebih mudah membuka `.zip`:
```bash
zip -qr foto.zip foto
unzip -l foto.zip
unzip -q foto.zip -d hasil
```
### Melewatkan folder tertentu
```bash
tar -czf kedai.tar.gz --exclude=node_modules --exclude=.git kedai
```
Tulis `--exclude` sebelum nama foldernya.
> Arsip bukan cadangan kalau disimpan di disk yang sama. Salin ke perangkat lain.
?? cl-arsip-cadangan | tulis | Arsip tanpa node_modules | 25
Buat arsip `toko.tar.gz` dari folder `toko`, dimampatkan dengan gzip, tanpa folder `node_modules`.
```solve
tar -czf toko.tar.gz --exclude=node_modules toko
```
~ tar -czf toko.tar.gz :: Arsip gzip dibuat
~ --exclude=node_modules toko :: node_modules dilewati
* Hurufnya: create, gzip, file.
## cl-tautan | Tautan simbolik | Satu file, banyak alamat. | 5 | cl-ln
**Tautan simbolik** adalah penunjuk ke file atau folder lain, mirip *shortcut*.
```bash
ln -s rilis-1 aktif
cat aktif/versi
ln -sfn rilis-2 aktif
cat aktif/versi
readlink aktif
```
```out
satu
dua
rilis-2
```
Cara ini dipakai banyak server untuk berpindah versi seketika: rilis baru disiapkan di folder lain, lalu tautannya dialihkan.
: ln -s asli tautan :: Yang asli ditulis lebih dulu, sama seperti `cp`.
: -f :: Ganti tautan yang sudah ada.
: -n :: Jangan masuk ke folder yang ditunjuk tautan lama.
### Yang perlu diingat
- Alamat relatif dihitung dari **letak tautannya**, bukan dari folder tempatmu berdiri.
- `rm aktif` menghapus tautannya saja. Isinya aman.
- Kalau yang asli dihapus, tautannya menjadi rusak dan membukanya memunculkan `No such file or directory`.
?? cl-tautan-alih | tulis | Berpindah rilis | 20
Alihkan tautan `aktif` supaya menunjuk ke `rilis-3`, mengganti tautan yang lama.
```solve
ln -sfn rilis-3 aktif
```
~ ln -sfn rilis-3 aktif :: Tautan lama diganti
* Tiga huruf pilihan, lalu yang asli, lalu tautannya.
