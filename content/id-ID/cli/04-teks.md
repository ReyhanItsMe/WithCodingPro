# Mengolah teks
## cl-pipa | Menyambung perintah | Hasil satu perintah menjadi masukan yang lain. | 7 | cl-bash,cl-ubuntu
Program terminal kecil-kecil, dan masing-masing mengerjakan satu hal. Tanda `|` menyambungnya.
```bash
cat akses.log | grep 403 | wc -l
```
```out
2
```
Bacanya dari kiri: ambil isi file, sisakan yang mengandung 403, hitung barisnya. Untuk satu file, `cat` di depan sebenarnya tidak perlu:
```bash
grep -c 403 akses.log
```
```out
2
```
### Membangun sedikit demi sedikit
Pertanyaannya: alamat IP mana yang paling sering datang?
```bash
cut -d ' ' -f 1 akses.log
```
```out
10.0.0.5
10.0.0.8
10.0.0.5
10.0.0.9
10.0.0.5
10.0.0.9
10.0.0.9
10.0.0.8
```
Tambahkan langkah berikutnya setelah yang pertama terlihat benar:
```bash
cut -d ' ' -f 1 akses.log | sort | uniq -c | sort -rn
```
```out
      3 10.0.0.9
      3 10.0.0.5
      2 10.0.0.8
```
Pola **sort, uniq -c, sort -rn** adalah cara tercepat membuat peringkat dari apa pun.
### Menyambung menurut hasilnya
: a && b :: `b` berjalan hanya kalau `a` berhasil.
: a || b :: `b` berjalan hanya kalau `a` gagal.
: a ; b :: Keduanya berjalan, apa pun hasilnya.
```bash
grep -q ERROR server.log && echo "Ada masalah"
ping -c 1 kedai.invalid >/dev/null 2>&1 || echo "Tidak terhubung"
```
```out
Ada masalah
Tidak terhubung
```
> `a && b || c` bukan pengganti if-else. Kalau `b` gagal, `c` ikut berjalan.
?? cl-pipa-peringkat | tulis | Halaman paling ramai | 30
Alamat halaman ada di kolom ke-3 `akses.log`, dipisah spasi. Buat peringkatnya dari yang paling sering dibuka.
```solve
cut -d ' ' -f 3 akses.log | sort | uniq -c | sort -rn
```
~ cut -d ' ' -f 3 akses.log :: Kolom ketiga diambil
~ | sort | uniq -c :: Yang sama dikumpulkan dan dihitung
~ | sort -rn :: Terbanyak di atas
* Hanya nomor kolomnya yang berbeda dari contoh.
## cl-alih | Mengalihkan masukan dan keluaran | Menyimpan hasil, membuang galat, dan heredoc. | 8 | cl-bash
Setiap program punya tiga saluran:
: 0, stdin :: Masukan.
: 1, stdout :: Keluaran biasa.
: 2, stderr :: Pesan galat dan keterangan.
```bash
ls menu.csv hilang.csv > hasil.txt 2> galat.txt
cat hasil.txt
cat galat.txt
```
```out
menu.csv
ls: cannot access 'hilang.csv': No such file or directory
```
: > file :: Tulis keluaran ke file, **menimpa** isinya.
: >> file :: Tambahkan di akhir.
: 2> file :: Hanya pesan galat.
: > file 2>&1 :: Keduanya ke file yang sama. Urutannya penting. Di Bash bisa disingkat `&> file`.
: 2>/dev/null :: Buang pesan galat. `/dev/null` menelan apa pun.
: < file :: Baca masukan dari file.
### Menimpa file yang sedang dibaca
```banding bash
sort daftar.txt > daftar.txt
---
sort -o daftar.txt daftar.txt
---
Shell mengosongkan file tujuan sebelum `sort` sempat membacanya. Isinya hilang.
```
`set -o noclobber` membuat `>` menolak menimpa file yang sudah ada. Paksa dengan `>|`.
### Melihat sekaligus menyimpan
```bash
echo "pesanan baru" | tee -a pesanan.log
```
`tee` menampilkan dan menulis. `-a` menambahkan di akhir. Untuk file milik root: `echo teks | sudo tee /etc/file`. Menulis `sudo echo teks > /etc/file` tidak berhasil, karena yang membuka file itu shell-mu, bukan `sudo`.
### Menulis beberapa baris
```bash
toko="Kedai Sabrina"
cat > info.txt <<AKHIR
Nama: $toko
Buka: 08.00
AKHIR
cat info.txt
```
```out
Nama: Kedai Sabrina
Buka: 08.00
```
Kalau ditulis `<<'AKHIR'` dengan kutip, variabelnya tidak diganti.
?? cl-alih-pisah | tulis | Hasil dan galat terpisah | 25
Jalankan `npm test`. Simpan keluaran biasa ke `hasil.txt` dan pesan galatnya ke `galat.txt`.
```solve
npm test > hasil.txt 2> galat.txt
```
~ npm test :: Tes dijalankan
~ > hasil.txt :: Keluaran biasa disimpan
~ 2> galat.txt :: Pesan galat dipisah
* Saluran galat bernomor 2.
## cl-grep | Mencari di dalam file | grep, dan ripgrep yang lebih cepat. | 7 | cl-grep-man,cl-rg
```bash
grep ERROR server.log
grep -n TODO src/kasir.js
grep -rn TODO src | sort
```
```out
2026-12-24 08:03:40 ERROR pembayaran gagal QR-17
2026-12-24 08:11:31 ERROR printer tidak merespons
2026-12-24 08:20:47 ERROR pembayaran gagal QR-22
2:// TODO: diskon
src/kasir.js:2:// TODO: diskon
src/tes.js:1:// TODO: tes
```
: -i :: Tidak membedakan huruf besar.
: -n :: Tampilkan nomor baris.
: -r :: Masuk ke semua folder.
: -v :: Kebalikannya: yang **tidak** cocok.
: -c :: Hitung saja.
: -l :: Nama filenya saja.
: -w :: Kata utuh. `-w total` tidak cocok dengan `totalan`.
: -F :: Anggap sebagai teks biasa, bukan pola. Berguna untuk mencari titik atau kurung.
### Baris di sekitarnya
```bash
grep -A 1 -B 1 WARN server.log
```
```out
2026-12-24 08:04:02 INFO pesanan 101 dibuat
2026-12-24 08:09:55 WARN stok kopi susu habis
2026-12-24 08:11:31 ERROR printer tidak merespons
```
`-A` sesudahnya, `-B` sebelumnya, `-C` keduanya.
### Memakai hasilnya di skrip
```bash
if grep -q ERROR server.log; then
  echo "Perlu diperiksa"
fi
```
```out
Perlu diperiksa
```
`-q` diam saja. Berhasil kalau ditemukan, gagal kalau tidak.
### ripgrep untuk proyek
`rg` melewati `node_modules`, `.git`, dan isi `.gitignore` sendiri. Tidak perlu pilihan apa pun:
```bash
rg TODO
rg -t js "harga"
rg -l ERROR
```
Pasang dengan `sudo apt install ripgrep` atau `pkg install ripgrep`.
> `grep` tidak menampilkan apa pun dan berakhir dengan angka 1 kalau tidak ada yang cocok. Itu bukan galat.
?? cl-grep-proyek | tulis | Sisa console.log | 25
Cari teks `console.log(` di semua file dalam folder `src`, beserta nomor barisnya. Anggap sebagai teks biasa supaya kurungnya tidak dibaca sebagai pola.
```solve
grep -rnF "console.log(" src
```
~ grep -rnF :: Semua folder, bernomor, teks biasa
~ "console.log(" src :: Yang dicari dan tempatnya
* Tiga huruf pilihan: r, n, dan F.
## cl-regex | Pola untuk mencari | Regular expression secukupnya. | 8 | cl-grep-man,cl-regex-man
**Regular expression** menggambarkan bentuk tulisan. Pakai `grep -E` supaya tandanya lengkap.
```bash
grep -E 'QR-[0-9]+' server.log
grep -oE 'QR-[0-9]+' server.log
grep -E ' (403|404)$' akses.log
```
```out
2026-12-24 08:03:40 ERROR pembayaran gagal QR-17
2026-12-24 08:20:47 ERROR pembayaran gagal QR-22
QR-17
QR-22
10.0.0.9 GET /admin 403
10.0.0.9 GET /admin 403
10.0.0.8 GET /foto/kopi.jpg 404
```
`-o` hanya menampilkan bagian yang cocok, bukan seluruh baris.
### Tanda yang paling sering dipakai
: . :: Satu huruf apa saja.
: [0-9] :: Satu angka. `[a-z]` satu huruf kecil.
: [^0-9] :: Satu yang bukan angka.
: * :: Nol kali atau lebih, untuk yang di depannya.
: + :: Satu kali atau lebih.
: ? :: Boleh ada, boleh tidak.
: {4} :: Tepat empat kali.
: ^ dan $ :: Awal dan akhir baris.
: (a|b) :: Salah satu.
: \. :: Titik sungguhan.
### Jangan tertukar dengan pola file
```banding bash
grep "*.jpg" daftar.txt
---
grep "\.jpg$" daftar.txt
---
Di pola file, bintang berarti "apa saja". Di regular expression, bintang mengulang yang di depannya. "Apa saja" ditulis `.*`.
```
### Contoh yang berguna
```bash
grep -vE '^\s*(#|$)' app.conf
grep -E '^[^@ ]+@[^@ ]+\.[a-z]+$' email.txt
```
Yang pertama membuang komentar dan baris kosong dari file pengaturan. Yang kedua mencari bentuk email sederhana.
Selalu beri **kutip satu**, karena `$`, `*`, dan `|` punya arti sendiri di shell.
?? cl-regex-tanggal | isi | Baris bertanggal | 25
Tampilkan hanya bagian tanggal berbentuk `2026-12-24` yang berada di awal baris.
```start
grep -___ '^[0-9]{___}-[0-9]{2}-[0-9]{2}' server.log
```
```solve
grep -oE '^[0-9]{4}-[0-9]{2}-[0-9]{2}' server.log
```
~ grep -oE :: Hanya bagian yang cocok, pola lengkap
~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}' :: Empat angka tahun di awal baris
* `o` untuk bagian yang cocok, `E` untuk pola lengkap.
## cl-urut | Mengurutkan dan membuang yang kembar | sort, uniq, cut, dan tr. | 7 | cl-sort,cl-cut
```bash
tail -n +2 menu.csv | sort -t , -k 2 -n
```
```out
Kopi hitam,10000,12
Teh tarik,12000,7
Roti bakar,15000,3
Kopi susu,18000,0
```
`tail -n +2` mulai dari baris kedua, jadi judul kolomnya dilewati.
: -t , :: Kolom dipisah koma.
: -k 2 :: Urut menurut kolom kedua. Tepatnya mulai dari kolom itu, jadi tulis `-k 2,2` untuk kolom itu saja.
: -n :: Sebagai angka. Tanpa ini, `10000` berada sebelum `9000`.
: -r :: Dari besar ke kecil.
: -h :: Mengerti `2K` dan `1M`.
: -u :: Buang yang kembar.
: -V :: Untuk nomor versi: `1.9` sebelum `1.10`.
### uniq hanya melihat tetangga
```bash
uniq pesanan.txt
echo ---
sort pesanan.txt | uniq -c
```
```out
kopi
teh
kopi
---
      2 kopi
      1 teh
```
Tanpa `sort`, dua "kopi" yang tidak berdampingan dianggap berbeda.
### Memotong kolom dan mengganti huruf
```bash
cut -d , -f 1,3 menu.csv
echo "Kopi Susu" | tr 'A-Z ' 'a-z-'
printf 'baris\r\n' | tr -d '\r' | cat -A
```
```out
nama,stok
Kopi hitam,12
Kopi susu,0
Teh tarik,7
Roti bakar,3
kopi-susu
baris$
```
Baris kedua membuat nama yang cocok untuk alamat web. Baris ketiga membuang tanda akhir baris Windows.
> `cut` tidak mengerti CSV yang isinya mengandung koma di dalam kutip. Untuk CSV sungguhan pakai program yang mengerti, misalnya `mlr` atau Python.
?? cl-urut-mahal | tulis | Menu termahal | 25
Dari `menu.csv`, lewati baris judul, urutkan menurut harga (kolom 2) dari yang terbesar, lalu ambil satu baris teratas.
```solve
tail -n +2 menu.csv | sort -t , -k 2 -rn | head -n 1
```
~ tail -n +2 menu.csv :: Judulnya dilewati
~ sort -t , -k 2 -rn :: Urut harga dari terbesar
~ | head -n 1 :: Satu teratas
* Tambahkan `r` pada `-n`.
## cl-sed | Mengganti tulisan dengan sed | Cari dan ganti tanpa membuka file. | 7 | cl-sed-man
```bash
sed 's/Kopi/Es kopi/' menu.csv
```
```out
nama,harga,stok
Es kopi hitam,10000,12
Es kopi susu,18000,0
Teh tarik,12000,7
Roti bakar,15000,3
```
`s/lama/baru/` mengganti yang **pertama** di setiap baris. Tambahkan `g` untuk semuanya. File aslinya tidak berubah.
### Mengubah filenya
```bash
sed -i.bak 's/18000/20000/' menu.csv
diff menu.csv.bak menu.csv
```
```out
3c3
< Kopi susu,18000,0
---
> Kopi susu,20000,0
```
`-i.bak` mengubah langsung dan menyimpan yang lama. Ditulis tanpa spasi seperti ini, perintahnya juga berjalan di macOS.
### Baris tertentu
```bash
sed -n '2,3p' menu.csv
sed '/,0$/d' menu.csv
```
```out
Kopi hitam,10000,12
Kopi susu,20000,0
nama,harga,stok
Kopi hitam,10000,12
Teh tarik,12000,7
Roti bakar,15000,3
```
: -n '2,3p' :: Tampilkan baris 2 sampai 3 saja.
: /pola/d :: Hapus baris yang cocok. Di atas, menu yang stoknya nol.
: /pola/s/a/b/ :: Ganti hanya di baris yang cocok.
### Mengganti alamat
Kalau teksnya banyak garis miring, pakai pemisah lain:
```banding bash
sed 's/http:\/\/lama.id/https:\/\/baru.id/' .env
---
sed 's|http://lama.id|https://baru.id|' .env
---
Huruf setelah `s` menjadi pemisahnya. Yang kedua jauh lebih mudah dibaca.
```
### Memakai yang ditemukan
```bash
echo "2026-12-24" | sed -E 's/([0-9]+)-([0-9]+)-([0-9]+)/\3 \2 \1/'
```
```out
24 12 2026
```
Isi kurung bisa dipanggil lagi dengan `\1`, `\2`, dan seterusnya.
?? cl-sed-ganti | tulis | Mengganti alamat API | 25
Di file `.env`, ganti semua `http://localhost:3000` menjadi `https://api.kedai.id`. Ubah filenya langsung, simpan yang lama dengan akhiran `.bak`, dan pakai `|` sebagai pemisah.
```solve
sed -i.bak 's|http://localhost:3000|https://api.kedai.id|g' .env
```
~ sed -i.bak :: File diubah dengan cadangan
~ s|http://localhost:3000|https://api.kedai.id|g :: Semua kemunculan diganti
~ .env :: File yang dituju
* Bentuknya `s|lama|baru|g`.
## cl-awk | Menghitung per kolom dengan awk | Laporan kecil dalam satu baris. | 8 | cl-awk-man
`awk` membaca baris demi baris dan memecahnya menjadi kolom `$1`, `$2`, dan seterusnya.
```bash
awk '{ print $4, $3 }' akses.log | head -n 3
awk '$4 >= 400' akses.log
```
```out
200 /menu
200 /menu
201 /pesanan
10.0.0.9 GET /admin 403
10.0.0.9 GET /admin 403
10.0.0.8 GET /foto/kopi.jpg 404
```
Bentuknya `syarat { tindakan }`. Tanpa syarat berlaku untuk semua baris. Tanpa tindakan, barisnya ditampilkan.
: $0 :: Seluruh baris.
: $1, $2 :: Kolom ke-1 dan ke-2.
: $NF :: Kolom terakhir.
: NR :: Nomor baris.
: -F , :: Pemisah kolomnya koma.
### Menjumlahkan
```bash
awk -F , 'NR > 1 { nilai += $2 * $3 } END { print "Nilai stok:", nilai }' menu.csv
```
```out
Nilai stok: 249000
```
`END` dijalankan sekali setelah semua baris selesai.
### Mengelompokkan
```bash
awk '{ jumlah[$1]++ } END { for (ip in jumlah) print ip, jumlah[ip] }' akses.log | sort
```
```out
10.0.0.5 3
10.0.0.8 2
10.0.0.9 3
```
`jumlah` adalah catatan yang kuncinya alamat IP. Urutannya tidak tentu, karena itu diakhiri `sort`.
### Merapikan tampilan
```bash
awk -F , 'NR > 1 { printf "%-12s Rp%8d\n", $1, $2 }' menu.csv
```
```out
Kopi hitam   Rp   10000
Kopi susu    Rp   18000
Teh tarik    Rp   12000
Roti bakar   Rp   15000
```
`%-12s` teks rata kiri selebar 12, dan `%8d` angka rata kanan selebar 8.
Pakai **kutip satu** di luar, supaya `$1` tidak diganti shell. Untuk memasukkan variabel shell: `awk -v batas="$batas" '$4 >= batas'`.
?? cl-awk-habis | tulis | Menu yang hampir habis | 30
Dari `menu.csv`, tampilkan **nama** (kolom 1) semua menu yang stoknya (kolom 3) kurang dari 5. Lewati baris judul.
```solve
awk -F , 'NR > 1 && $3 < 5 { print $1 }' menu.csv
```
~ awk -F , :: Pemisahnya koma
~ NR > 1 && $3 < 5 :: Bukan judul dan stoknya kurang dari 5
~ { print $1 } :: Namanya ditampilkan
* Dua syarat digabung dengan `&&`.
## cl-jq | Membaca JSON dengan jq | Mengambil isi jawaban API. | 7 | cl-jq-doc
```bash
jq '.[0]' menu.json
jq '.[].nama' menu.json
jq -r '.[] | select(.stok > 0) | .nama' menu.json
```
```out
{
  "id": 1,
  "nama": "Kopi hitam",
  "harga": 10000,
  "stok": 12
}
"Kopi hitam"
"Kopi susu"
"Teh tarik"
Kopi hitam
Teh tarik
```
: . :: Seluruh isinya. `jq . file` saja sudah merapikan tampilannya.
: .nama :: Satu isian.
: .[] :: Setiap isi larik.
: | :: Teruskan ke langkah berikutnya, sama seperti di shell.
: select(...) :: Hanya yang memenuhi syarat.
: -r :: Teks tanpa kutip. Pakai ini kalau hasilnya dipakai perintah lain.
### Menyusun bentuk baru
```bash
jq -c 'map({nama, habis: (.stok == 0)})' menu.json
jq '[.[].harga] | add / length' menu.json
jq -r '.[] | [.nama, .harga] | @csv' menu.json
```
```out
[{"nama":"Kopi hitam","habis":false},{"nama":"Kopi susu","habis":true},{"nama":"Teh tarik","habis":false}]
13333.333333333334
"Kopi hitam",10000
"Kopi susu",18000
"Teh tarik",12000
```
`@csv` mengurus kutip dan koma dengan benar.
### Membuat JSON dari skrip
```banding bash
echo "{\"nama\": \"$nama\"}"
---
jq -n --arg nama "$nama" '{nama: $nama}'
---
Kalau `$nama` mengandung kutip, JSON buatan tangan menjadi rusak. `jq` selalu menghasilkan JSON yang sah.
```
### Dipakai bersama API
```bash
curl -s https://api.github.com/repos/git/git | jq '.stargazers_count'
```
! jq: error: Cannot index array with string "nama" | Yang kamu buka adalah larik, bukan objek. | Lupa masuk ke isinya. | Tulis `.[].nama`, bukan `.nama`.
?? cl-jq-murah | tulis | Menu di bawah 15 ribu | 30
Dari `menu.json`, tampilkan nama semua menu yang harganya di bawah 15000, tanpa tanda kutip.
```solve
jq -r '.[] | select(.harga < 15000) | .nama' menu.json
```
~ jq -r :: Tanpa tanda kutip
~ .[] | select(.harga < 15000) :: Disaring menurut harga
~ | .nama :: Namanya diambil
* Mirip contoh `select(.stok > 0)`.
## cl-xargs | Menjalankan untuk setiap hasil | Mengubah daftar menjadi argumen dengan xargs. | 7 | cl-xargs-man
Beberapa perintah, seperti `rm` dan `cp`, tidak membaca masukan dari pipa. `xargs` mengubah baris masukan menjadi argumen.
```bash
cat daftar.txt | xargs echo Pesanan:
cat daftar.txt | xargs -n 1 echo Pesanan:
cat daftar.txt | xargs -I {} echo "Kirim {} ke dapur"
```
```out
Pesanan: satu dua tiga
Pesanan: satu
Pesanan: dua
Pesanan: tiga
Kirim satu ke dapur
Kirim dua ke dapur
Kirim tiga ke dapur
```
: -n 1 :: Satu argumen setiap kali.
: -I {} :: Taruh barisnya di tempat `{}`.
: -P 4 :: Empat sekaligus.
: -r :: Jangan jalankan apa pun kalau masukannya kosong.
: -p :: Bertanya sebelum menjalankan.
### Nama yang mengandung spasi
Bawaannya `xargs` memecah di setiap spasi. Pasangkan `-print0` dan `-0`, yang memakai pemisah khusus:
```bash
find . -name "*.tmp" -print0 | sort -z | xargs -0 ls -1
```
```out
./a.tmp
./b.tmp
./c d.tmp
```
### Mengerjakan beberapa sekaligus
```bash
cat alamat.txt | xargs -P 4 -n 1 curl -sO
```
Empat unduhan berjalan bersamaan.
### xargs atau perulangan?
Satu perintah sederhana: `xargs`. Beberapa langkah untuk setiap baris: perulangan `while read`, yang dibahas di bab skrip.
?? cl-xargs-aman | perbaiki | Aman untuk semua nama | 30
Perbaiki supaya file yang namanya mengandung spasi juga terhapus dengan benar.
```start
find . -name "*.tmp" | xargs rm
```
```solve
find . -name "*.tmp" -print0 | xargs -0 rm
```
~ -print0 | xargs -0 rm :: Pemisahnya aman untuk spasi
* Dua pilihan yang harus berpasangan, keduanya mengandung angka nol.
