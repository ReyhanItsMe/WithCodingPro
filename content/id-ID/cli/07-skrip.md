# Menulis skrip Bash
## cl-skrip | Skrip pertama | Menyimpan perintah menjadi program. | 7 | cl-bash,cl-shellguide
Skrip adalah file berisi perintah yang dijalankan dari atas ke bawah.
```bash
#!/usr/bin/env bash
# Ringkasan isi kedai

echo "Kedai Sabrina, $(date +%d/%m/%Y)"
echo "Jumlah menu: $(tail -n +2 menu.csv | wc -l)"
```
Simpan sebagai `ringkas.sh`, beri izin, lalu jalankan:
```bash
chmod +x ringkas.sh
./ringkas.sh
```
```out
Kedai Sabrina, 24/12/2026
Jumlah menu: 4
```
: #!/usr/bin/env bash :: Program yang menjalankannya. Harus di baris pertama, tanpa spasi di depan.
: # :: Komentar.
: $(perintah) :: Diganti dengan keluaran perintah itu.
### Tiga cara menjalankan
: ./ringkas.sh :: Dijalankan di shell baru menurut baris pertamanya.
: bash ringkas.sh :: Tidak perlu izin `x`.
: source ringkas.sh :: Dijalankan di shell-mu sendiri. Variabel dan `cd` di dalamnya menetap.
Karena shell baru, `cd` di dalam skrip biasa tidak memindahkan terminalmu.
### sh bukan bash
`sh` di Ubuntu adalah `dash`, yang tidak mengenal `[[ ]]` dan larik. Kalau memakai fitur Bash, tulis `bash` di baris pertama dan jangan menjalankannya dengan `sh skrip.sh`.
! bash: ./ringkas.sh: cannot execute: required file not found | Program di baris pertama tidak ditemukan. | File dibuat di Windows, jadi ada tanda `^M` di akhir baris. | `sed -i 's/\r$//' ringkas.sh`, dan atur editormu memakai LF.
?? cl-skrip-salam | tulis | Skrip tanggal | 25
Tulis skrip Bash lengkap dengan baris pertamanya, yang menampilkan `Hari ini` diikuti hasil `date +%F`.
```solve
#!/usr/bin/env bash
echo "Hari ini $(date +%F)"
```
~ echo "Hari ini $(date +%F)" :: Hasil perintah disisipkan
* Hasil perintah disisipkan dengan `$( )`.
## cl-variabel | Variabel dan hitungan | Menyimpan nilai dan mengolah teks. | 8 | cl-bash
```bash
nama="Kopi susu"
harga=18000
jumlah=3
total=$((harga * jumlah))
echo "$nama x$jumlah = Rp$total"
```
```out
Kopi susu x3 = Rp54000
```
Ingat tiga aturan: tanpa spasi di sekitar `=`, pakai `$` saat membaca, dan kutip dua saat memakainya.
### Menghitung
`$(( ))` hanya mengenal bilangan bulat. Untuk pecahan, pakai `awk`:
```bash
echo $((7 / 2))
awk 'BEGIN { printf "%.2f\n", 7 / 2 }'
```
```out
3
3.50
```
### Mengolah teks tanpa program lain
```bash
file="foto/kopi-susu.jpg"
echo "${file##*/}"
echo "${file%.jpg}.webp"
echo "${file/susu/hitam}"
echo "${#file} huruf"
teks="Kopi Susu"
echo "${teks,,} ${teks^^}"
```
```out
kopi-susu.jpg
foto/kopi-susu.webp
foto/kopi-hitam.jpg
18 huruf
kopi susu KOPI SUSU
```
: ${x##*/} :: Buang dari depan sampai garis miring terakhir.
: ${x%.jpg} :: Buang akhiran.
: ${x/a/b} :: Ganti yang pertama. `//` untuk semuanya.
: ${#x} :: Panjangnya.
: ${x,,} dan ${x^^} :: Huruf kecil dan besar. Perlu Bash 4, jadi tidak ada di Bash bawaan macOS.
### Nilai cadangan
: ${port:-3000} :: Pakai 3000 kalau kosong.
: ${1:?Isi nama file} :: Berhenti dengan pesan itu kalau kosong.
### Bertanya
```bash
read -rp "Nama menu: " nama
read -rsp "Kata sandi: " sandi
```
`-s` menyembunyikan ketikan.
?? cl-variabel-ganti | tulis | Mengganti akhiran | 25
Variabel `file` berisi `menu.csv`. Buat variabel `cadangan` yang isinya sama tetapi akhirannya `.bak`, tanpa memakai `sed`. Lalu salin filenya.
```solve
file="menu.csv"
cadangan="${file%.csv}.bak"
cp "$file" "$cadangan"
```
~ cadangan="${file%.csv}.bak" :: Akhiran dibuang lalu diganti
~ cp "$file" "$cadangan" :: Disalin dengan kutip
* `${file%akhiran}` membuang bagian belakang.
## cl-argumen | Menerima argumen | Skrip yang bisa dipakai untuk banyak hal. | 8 | cl-bash
```bash
#!/usr/bin/env bash
echo "Skrip: $0"
echo "Pertama: $1"
echo "Jumlah: $#"
for menu in "$@"; do
  echo "- $menu"
done
```
```bash
./pesan.sh "Kopi susu" "Teh tarik"
```
```out
Skrip: ./pesan.sh
Pertama: Kopi susu
Jumlah: 2
- Kopi susu
- Teh tarik
```
: $0 :: Nama skripnya.
: $1, $2 :: Argumen ke-1 dan ke-2. Mulai dari 10 tulis `${10}`.
: $# :: Banyaknya.
: "$@" :: Semuanya, masing-masing tetap utuh. **Selalu dikutip.**
### Memeriksa sebelum bekerja
```bash
#!/usr/bin/env bash
if [[ $# -lt 1 ]]; then
  echo "Pakai: $0 <nama-menu>" >&2
  exit 2
fi
echo "Mencari $1"
```
```bash
./cari.sh
echo "Status: $?"
```
```out
Pakai: ./cari.sh <nama-menu>
Status: 2
```
Pesan galat dikirim ke stderr dengan `>&2`, supaya tidak tercampur dengan hasil.
### Pilihan seperti program sungguhan
```bash
#!/usr/bin/env bash
jumlah=5
rinci=0
while getopts "n:v" pilihan; do
  case "$pilihan" in
    n) jumlah="$OPTARG" ;;
    v) rinci=1 ;;
    *) exit 2 ;;
  esac
done
shift $((OPTIND - 1))
echo "jumlah=$jumlah rinci=$rinci file=$1"
```
```bash
./laporan.sh -v -n 10 menu.csv
```
```out
jumlah=10 rinci=1 file=menu.csv
```
Titik dua setelah `n` berarti pilihan itu membawa nilai. `shift` membuang pilihan yang sudah dibaca.
?? cl-argumen-periksa | isi | Argumen yang wajib | 25
Lengkapi supaya skrip berhenti dengan status 2 kalau tidak ada argumen, dan pesannya masuk ke stderr.
```start
if [[ ___ -eq 0 ]]; then
  echo "Pakai: $0 <folder>" ___
  exit ___
fi
```
```solve
if [[ $# -eq 0 ]]; then
  echo "Pakai: $0 <folder>" >&2
  exit 2
fi
```
~ [[ $# -eq 0 ]] :: Jumlah argumen diperiksa
~ >&2 :: Pesan ke stderr
~ exit 2 :: Berhenti dengan status 2
* Jumlah argumen ditulis dengan tanda pagar.
## cl-syarat | Mengambil keputusan | if, [[ ]], dan case. | 8 | cl-bash
```bash
if [[ $stok -eq 0 ]]; then
  echo "Habis"
elif [[ $stok -lt 5 ]]; then
  echo "Tinggal sedikit"
else
  echo "Aman"
fi
```
```out
Tinggal sedikit
```
Spasi di dalam `[[ ]]` wajib ada.
### Membandingkan angka
: -eq, -ne :: Sama, tidak sama.
: -lt, -le :: Kurang dari, kurang dari atau sama.
: -gt, -ge :: Lebih dari, lebih dari atau sama.
### Membandingkan teks
: == dan != :: Sama, tidak sama.
: == *.jpg :: Cocok dengan pola. Polanya **tidak** dikutip.
: -z "$x" :: Kosong.
: -n "$x" :: Tidak kosong.
### Memeriksa file
: -f :: File biasa.
: -d :: Folder.
: -e :: Ada, apa pun jenisnya.
: -x :: Bisa dijalankan.
: -s :: Ada dan tidak kosong.
### if bekerja dengan perintah apa pun
Yang diperiksa adalah berhasil atau gagalnya:
```bash
if grep -q "Kopi susu" menu.csv; then
  echo "Ada di menu"
fi
[[ -f resep.txt ]] || echo "resep.txt belum dibuat"
```
```out
Ada di menu
resep.txt belum dibuat
```
### Banyak pilihan
```bash
file="foto.PNG"
case "${file,,}" in
  *.jpg | *.png) echo "gambar" ;;
  *.csv)         echo "tabel" ;;
  *)             echo "lainnya" ;;
esac
```
```out
gambar
```
```banding bash
if [ $nama = "kopi" ]; then
---
if [[ $nama == "kopi" ]]; then
---
Dengan satu kurung, variabel kosong atau berspasi membuat perintahnya rusak. `[[ ]]` tidak punya masalah itu, tetapi hanya ada di Bash dan Zsh.
```
! [: too many arguments | Variabelnya pecah menjadi beberapa kata. | Memakai satu kurung tanpa kutip. | Pakai `[[ ]]`, atau kutip variabelnya.
! integer expression expected | Yang dibandingkan bukan angka. | Variabel kosong atau berisi teks. | Periksa isinya, atau beri nilai cadangan `${stok:-0}`.
?? cl-syarat-folder | tulis | Membuat folder kalau belum ada | 25
Kalau folder `arsip` **tidak** ada, buat foldernya lalu tampilkan `arsip dibuat`. Pakai `[[ ]]`.
```solve
if [[ ! -d arsip ]]; then
  mkdir arsip
  echo "arsip dibuat"
fi
```
~ if [[ ! -d arsip ]]; then :: Diperiksa dengan tanda seru
~ mkdir arsip :: Folder dibuat
~ arsip dibuat :: Diberi tahu
~ fi :: Ditutup
* `!` membalik syaratnya.
## cl-ulang | Mengulang | for dan while. | 8 | cl-bash
```bash
for file in foto/*.jpg; do
  echo "Memproses: $file"
done
for i in {1..3}; do
  echo "Meja $i"
done
```
```out
Memproses: foto/kopi.jpg
Memproses: foto/teh tarik.jpg
Meja 1
Meja 2
Meja 3
```
### Membaca file baris demi baris
```bash
while IFS=, read -r nama harga; do
  echo "$nama dijual Rp$harga"
done < menu.csv
```
```out
Kopi hitam dijual Rp10000
Teh tarik dijual Rp12000
```
: IFS=, :: Kolomnya dipisah koma, hanya untuk `read` ini.
: read -r :: Jangan mengartikan garis miring terbalik. Selalu pakai.
: < menu.csv :: Masukan untuk seluruh perulangan.
### Jangan mengulang hasil ls
```banding bash
for f in $(ls *.jpg); do cp $f arsip/; done
---
for f in *.jpg; do cp "$f" arsip/; done
---
Hasil `ls` dipecah di setiap spasi, jadi `teh tarik.jpg` menjadi dua file. Pola langsung menghasilkan nama yang utuh.
```
### Variabel yang hilang
```bash
jumlah=0
cat menu.csv | while read -r baris; do
  jumlah=$((jumlah + 1))
done
echo "Dengan pipa: $jumlah"
while read -r baris; do
  jumlah=$((jumlah + 1))
done < menu.csv
echo "Tanpa pipa: $jumlah"
```
```out
Dengan pipa: 0
Tanpa pipa: 2
```
Setiap bagian pipa berjalan di shell terpisah, jadi perubahannya tidak kembali.
### Mencoba sampai berhasil
```bash
for i in {1..5}; do
  curl -fsS http://localhost:3000 && break
  sleep "$i"
done
```
: break :: Keluar dari perulangan.
: continue :: Lewati ke putaran berikutnya.
?? cl-ulang-webp | tulis | Mengubah semua gambar | 30
Untuk setiap file `.png` di folder ini, jalankan `cwebp` dengan nama file itu, lalu `-o` dan nama yang sama berakhiran `.webp`. Kutip semuanya dan namai variabelnya `file`.
```solve
for file in *.png; do
  cwebp "$file" -o "${file%.png}.webp"
done
```
~ for file in *.png; do :: Memakai pola, bukan ls
~ cwebp "$file" -o "${file%.png}.webp" :: Akhirannya diganti
~ done :: Perulangan ditutup
* Akhiran dibuang dengan `${file%.png}`.
## cl-fungsi | Fungsi dan larik | Merapikan skrip yang mulai panjang. | 7 | cl-bash
```bash
rupiah() {
  local angka="$1"
  printf 'Rp%d\n' "$angka"
}
rupiah 18000
teks="$(rupiah 25000)"
echo "Total: $teks"
```
```out
Rp18000
Total: Rp25000
```
- Argumen fungsi dibaca dengan `$1`, `$2`, sama seperti skrip.
- `local` membuat variabel hanya hidup di dalam fungsi. Tanpa itu, semuanya global.
- Hasil dikembalikan dengan **mencetaknya**, lalu ditangkap `$( )`.
- `return` hanya untuk angka berhasil atau gagal, 0 sampai 255.
### Fungsi sebagai pertanyaan
```bash
ada_menu() {
  grep -q "^$1," menu.csv
}
if ada_menu "Kopi susu"; then echo "ada"; fi
ada_menu "Bakso" || echo "tidak ada"
```
```out
ada
tidak ada
```
### Larik
```bash
menu=("Kopi susu" "Teh tarik")
menu+=("Roti bakar")
echo "${#menu[@]} menu, pertama: ${menu[0]}"
for m in "${menu[@]}"; do echo "- $m"; done
```
```out
3 menu, pertama: Kopi susu
- Kopi susu
- Teh tarik
- Roti bakar
```
### Pilihan perintah yang disusun
Larik adalah cara yang benar untuk menyusun argumen:
```bash
pilihan=(-a -v)
[[ -f .env ]] && pilihan+=(--exclude=.env)
echo rsync "${pilihan[@]}" situs/ server/
```
```out
rsync -a -v situs/ server/
```
Kalau disimpan di teks biasa, argumen yang mengandung spasi akan pecah.
### Larik bernama
```bash
declare -A harga=([kopi]=18000 [teh]=12000)
echo "${harga[kopi]}"
```
```out
18000
```
Perlu Bash 4. Di macOS, pasang Bash baru dengan Homebrew.
?? cl-fungsi-log | tulis | Fungsi pencatat | 25
Tulis fungsi `catat` yang menampilkan jam dari `date +%T`, diikuti semua argumennya (`$*`), ke stderr.
```solve
catat() {
  echo "$(date +%T) $*" >&2
}
```
~ catat() { :: Nama fungsinya
~ $(date +%T) :: Jamnya disisipkan
~ $* :: Semua argumennya
~ >&2 :: Dikirim ke stderr
* Satu baris `echo` sudah cukup.
## cl-galat | Skrip yang gagal dengan benar | set -euo pipefail, trap, dan status. | 9 | cl-bash,cl-faq105
Bawaannya Bash **terus berjalan** walaupun ada perintah yang gagal. Untuk skrip rilis atau cadangan, itu berbahaya.
```bash
#!/usr/bin/env bash
cd folder-yang-hilang
echo "Tetap jalan"
```
```bash
./ceroboh.sh
```
```out
./ceroboh.sh: line 2: cd: folder-yang-hilang: No such file or directory
Tetap jalan
```
Bayangkan baris berikutnya `rm -rf *`. Tambahkan satu baris di awal:
```bash
set -euo pipefail
```
```bash
./hati.sh
echo "Status: $?"
```
```out
./hati.sh: line 3: cd: folder-yang-hilang: No such file or directory
Status: 1
```
: -e :: Berhenti saat ada perintah yang gagal.
: -u :: Variabel yang belum diisi dianggap galat. Salah ketik langsung ketahuan.
: -o pipefail :: Pipa dianggap gagal kalau salah satu bagiannya gagal, bukan hanya yang terakhir.
### Yang perlu diketahui tentang -e
- Tidak berlaku di dalam syarat `if`, dan di sebelah kiri `&&` atau `||`.
- `grep` yang tidak menemukan apa pun dianggap gagal. Tulis `grep ... || true` kalau itu wajar.
- `local x="$(perintah)"` menutupi kegagalan. Pisahkan: `local x`, lalu `x="$(perintah)"`.
### Membereskan apa pun yang terjadi
```bash
#!/usr/bin/env bash
set -euo pipefail
sementara="$(mktemp -d)"
trap 'rm -rf "$sementara"; echo "Dibereskan"' EXIT

echo "Bekerja..."
false
echo "Tidak sampai sini"
```
```bash
./beres.sh
```
```out
Bekerja...
Dibereskan
```
`trap ... EXIT` dijalankan saat skrip selesai, baik berhasil, gagal, maupun dihentikan Ctrl+C.
### Pesan yang membantu
```bash
gagal() {
  echo "Galat: $*" >&2
  exit 1
}
command -v jq >/dev/null || gagal "jq belum terpasang"
```
### Mencari kesalahan
`bash -x skrip.sh` menampilkan setiap perintah setelah variabelnya diganti.
?? cl-galat-aman | perbaiki | Skrip rilis yang berbahaya | 35
Tambahkan pengaturan supaya skrip berhenti kalau ada yang gagal, variabel kosong ditolak, dan kegagalan di pipa terbaca. Lalu jaga `$tujuan` di perintah hapus dengan `${tujuan:?}`.
```start
#!/usr/bin/env bash
tujuan="$1"
npm run build
rm -rf "$tujuan"/*
cp -r dist/* "$tujuan"/
```
```solve
#!/usr/bin/env bash
set -euo pipefail
tujuan="$1"
npm run build
rm -rf "${tujuan:?}"/*
cp -r dist/* "$tujuan"/
```
~ set -euo pipefail :: Berhenti saat gagal
~ rm -rf "${tujuan:?}"/* :: Tidak pernah menjadi rm -rf /*
* `set` ditulis tepat di bawah baris pertama.
## cl-shellcheck | Pemeriksa skrip | ShellCheck, tes, dan gaya penulisan. | 6 | cl-sc,cl-sc2086,cl-shellguide
**ShellCheck** membaca skripmu dan menunjukkan kesalahan yang mudah terlewat.
```bash
#!/usr/bin/env bash
folder=$1
cd $folder
for f in $(ls *.txt); do
  rm $f
done
```
```bash
shellcheck -f gcc bersih.sh
```
```out
bersih.sh:3:1: warning: Use 'cd ... || exit' or 'cd ... || return' in case cd fails. [SC2164]
bersih.sh:3:4: note: Double quote to prevent globbing and word splitting. [SC2086]
bersih.sh:4:10: error: Iterating over ls output is fragile. Use globs. [SC2045]
bersih.sh:4:15: note: Use ./*glob* or -- *glob* so names with dashes won't become options. [SC2035]
bersih.sh:5:6: note: Double quote to prevent globbing and word splitting. [SC2086]
```
Setiap kode punya halaman penjelasan, misalnya `shellcheck.net/wiki/SC2086`. Pasang dengan `sudo apt install shellcheck`, atau tempel skripmu di situsnya. VS Code juga punya ekstensinya.
### Setelah diperbaiki
```bash
#!/usr/bin/env bash
set -euo pipefail
folder="${1:?Isi nama folder}"
for f in "$folder"/*.txt; do
  rm -- "$f"
done
```
```bash
shellcheck bersih.sh && echo "Bersih"
```
```out
Bersih
```
### Kapan berhenti memakai Bash?
Bash bagus untuk menyambung program lain. Pindah ke Python atau Node.js kalau:
- skripnya lewat sekitar 100 baris,
- butuh data bertingkat atau hitungan pecahan,
- mengolah JSON atau CSV yang rumit,
- harus berjalan juga di Windows tanpa WSL.
### Memeriksanya di GitHub Actions
```yaml
- run: shellcheck skrip/*.sh
```
ShellCheck sudah tersedia di komputer `ubuntu-latest`.
?? cl-shellcheck-benahi | perbaiki | Lolos ShellCheck | 30
Perbaiki tiga masalah: `cd` yang gagal harus menghentikan skrip dengan `|| exit 1`, perulangan tidak memakai `ls`, dan variabelnya dikutip.
```start
cd arsip
for f in $(ls *.log); do
  gzip $f
done
```
```solve
cd arsip || exit 1
for f in *.log; do
  gzip "$f"
done
```
~ cd arsip || exit 1 :: Berhenti kalau foldernya tidak ada
~ for f in *.log; do :: Memakai pola langsung
~ gzip "$f" :: Variabelnya dikutip
* Setiap baris punya satu perbaikan.
