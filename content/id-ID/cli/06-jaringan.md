# Jaringan dan server
## cl-curl | Berbicara dengan API memakai curl | Mengambil, mengirim, dan memeriksa jawaban. | 9 | cl-curl-doc,cl-curl-http
```bash
curl -s http://localhost:3000/menu
```
```out
[{"id": 1, "nama": "Kopi hitam", "harga": 10000, "stok": 12}, {"id": 2, "nama": "Kopi susu", "harga": 18000, "stok": 0}, {"id": 3, "nama": "Teh tarik", "harga": 12000, "stok": 7}]
```
: -s :: Tanpa penunjuk kemajuan. Pakai `-sS` supaya galatnya tetap terlihat.
: -i :: Tampilkan juga header jawabannya.
: -L :: Ikuti pengalihan.
: -o file :: Simpan ke file. `-O` memakai nama aslinya.
: -f :: Gagal kalau statusnya 400 ke atas. Penting di skrip.
### Mengirim data
```bash
curl -s http://localhost:3000/pesanan \
  --json '{"menu": 1, "jumlah": 2}'
```
```out
{"id": 103, "menu": 1, "jumlah": 2}
```
`--json` mengatur metode POST dan kedua header-nya. Di curl yang lebih lama dari 7.82, tulis `-H 'Content-Type: application/json' -d '...'`.
### Dengan izin masuk
```bash
curl -s http://localhost:3000/laporan
echo
curl -s -H "Authorization: Bearer rahasia" http://localhost:3000/laporan
```
```out
{"galat": "Harus masuk dulu"}
{"total": 90000}
```
### Hanya statusnya
```bash
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/hilang
```
```out
404
```
### Bersama jq
```bash
curl -s http://localhost:3000/menu | jq -r '.[].nama'
```
```out
Kopi hitam
Kopi susu
Teh tarik
```
### Yang sebenarnya terjadi
`curl -v` menampilkan seluruh percakapan, dari alamat IP sampai header. Mulailah dari sana kalau API tidak menjawab seperti dugaanmu.
> Di browser, buka tab Network, klik kanan permintaannya, lalu **Copy as cURL**. Kamu bisa mengulang permintaan itu di terminal. Isinya termasuk cookie masukmu, jadi jangan dibagikan.
! curl: (7) Failed to connect to localhost port 3000 | Tidak ada yang mendengarkan di sana. | Server belum menyala, atau portnya berbeda. | Nyalakan server, lalu periksa dengan `ss -ltn`.
! curl: (22) The requested URL returned error: 404 | Alamatnya tidak ada. | Muncul karena `-f`. | Periksa alamatnya. Tanpa `-f` kamu bisa membaca isi pesannya.
?? cl-curl-kirim | tulis | Membuat pesanan | 30
Kirim JSON `{"menu": 3, "jumlah": 1}` ke `http://localhost:3000/pesanan` tanpa penunjuk kemajuan, memakai `--json`. Kutip datanya dengan kutip satu.
```solve
curl -s http://localhost:3000/pesanan --json '{"menu": 3, "jumlah": 1}'
```
~ curl -s :: Tanpa penunjuk kemajuan
~ http://localhost:3000/pesanan :: Alamat tujuannya
~ --json '{"menu": 3, "jumlah": 1}' :: Data JSON dikirim
* Kutip satu membuat kutip di dalam JSON aman.
## cl-jaringan | Memeriksa sambungan | Dari "tidak bisa dibuka" ke sebabnya. | 7 | cl-ss,cl-dig,cl-ip
Situsmu tidak bisa dibuka? Periksa dari bawah ke atas.
: 1. Internetnya ada? :: `ping -c 3 1.1.1.1`
: 2. Namanya ditemukan? :: `dig +short kedai.id`
: 3. Portnya menjawab? :: `nc -zv kedai.id 443`
: 4. Servernya menjawab? :: `curl -I https://kedai.id`
Yang pertama gagal adalah tempat masalahnya. Kalau nomor 1 berhasil tetapi nomor 2 gagal, masalahnya di DNS, bukan di server.
### Di server sendiri
```bash
ss -ltnp
ip addr
```
Perhatikan alamat tempat programmu mendengarkan:
: 127.0.0.1:3000 :: Hanya bisa dibuka dari komputer itu sendiri.
: 0.0.0.0:3000 :: Dari mana saja, kalau tidak dihalangi firewall.
### Membuka server laptop dari HP
Keduanya di Wi-Fi yang sama. Jalankan servernya di `0.0.0.0`, cari alamat laptop dengan `ip addr` (Windows: `ipconfig`), lalu buka `http://192.168.1.7:3000` di HP.
### Nama buatan sendiri
File `/etc/hosts` dibaca sebelum DNS:
```text
127.0.0.1   kedai.test
```
Di Windows letaknya `C:\Windows\System32\drivers\etc\hosts`.
! curl: (6) Could not resolve host | Nama itu tidak punya alamat. | Salah ketik, DNS belum diatur, atau tidak ada internet. | Coba `dig +short`, lalu periksa pengaturan DNS domainmu.
! Connection timed out | Tidak ada jawaban sama sekali. | Biasanya firewall. | Buka portnya di firewall server dan di panel penyedianya.
! Connection refused | Servernya ada, tetapi port itu kosong. | Program belum menyala, atau hanya mendengarkan di 127.0.0.1. | Periksa dengan `ss -ltn` di server.
?? cl-jaringan-urut | tulis | Memeriksa domain | 25
Cari alamat IP `kedai.id` dengan keluaran singkat, lalu ambil hanya header jawaban dari `https://kedai.id`.
```solve
dig +short kedai.id
curl -I https://kedai.id
```
~ dig +short kedai.id :: Nama dicari alamatnya
~ curl -I https://kedai.id :: Hanya header yang diambil
* Pilihan curl-nya huruf i besar.
## cl-ssh | Masuk ke server dengan SSH | Kunci, nama pendek, dan terowongan. | 9 | cl-ssh-man,cl-ssh-config,cl-ssh-keygen
**SSH** membuka terminal di komputer lain lewat sambungan yang disandikan.
```bash
ssh sabrina@203.0.113.10
```
Saat pertama kali, SSH menampilkan sidik jari server dan bertanya apakah kamu percaya. Cocokkan dengan yang tertera di panel penyedianya kalau ada.
### Masuk dengan kunci
Kunci lebih aman daripada kata sandi, dan tidak perlu diketik:
```bash
ssh-keygen -t ed25519 -C "laptop sabrina"
ssh-copy-id sabrina@203.0.113.10
```
: id_ed25519 :: Kunci **rahasia**. Tidak pernah keluar dari komputermu. Beri kata sandi saat membuatnya.
: id_ed25519.pub :: Kunci publik. Ini yang disalin ke server.
### Nama pendek
```text
# ~/.ssh/config
Host kedai
  HostName 203.0.113.10
  User sabrina
  IdentityFile ~/.ssh/id_ed25519
```
Setelah itu cukup `ssh kedai`. Nama yang sama berlaku untuk `scp`, `rsync`, dan Git.
### Satu perintah saja
```bash
ssh kedai 'df -h && uptime'
```
### Terowongan
Database di server tidak boleh dibuka ke internet. Buka lewat SSH:
```bash
ssh -L 5433:localhost:5432 kedai
```
Selama sambungan itu hidup, port 5433 di laptopmu tersambung ke PostgreSQL di server.
### Mengamankan server
Setelah masuk dengan kunci **berhasil**, matikan kata sandi. Buat `/etc/ssh/sshd_config.d/00-aman.conf`:
```text
PasswordAuthentication no
PermitRootLogin no
```
Periksa dengan `sudo sshd -t`, muat ulang layanannya, lalu coba masuk dari **terminal kedua** sebelum menutup yang pertama.
! Permission denied (publickey) | Server tidak menerima kuncimu. | Kunci publik belum ada di server, atau nama penggunanya salah. | Jalankan `ssh -v kedai` untuk melihat kunci mana yang dicoba.
! WARNING: UNPROTECTED PRIVATE KEY FILE! | Orang lain bisa membaca kuncimu. | Izin filenya terlalu longgar. | `chmod 600 ~/.ssh/id_ed25519`.
! REMOTE HOST IDENTIFICATION HAS CHANGED! | Server ini berbeda dari yang diingat. | Server dipasang ulang, atau ada yang menyadap. | Pastikan sebabnya dulu. Kalau memang dipasang ulang: `ssh-keygen -R 203.0.113.10`.
?? cl-ssh-nama | isi | Nama pendek untuk server | 25 | text
Lengkapi supaya `ssh toko` masuk sebagai `deploy` ke alamat `198.51.100.7`.
```start
Host ___
  HostName ___
  ___ deploy
```
```solve
Host toko
  HostName 198.51.100.7
  User deploy
```
~ Host toko :: Nama pendeknya
~ HostName 198.51.100.7 :: Alamat server
~ User deploy :: Nama penggunanya
* Baris ketiga berarti "pengguna".
## cl-salin | Mengirim file ke server | scp untuk sekali, rsync untuk seterusnya. | 7 | cl-rsync,cl-ssh-man
```bash
scp laporan.pdf kedai:~/
scp -r foto kedai:/var/www/kedai/
scp kedai:/var/log/kedai.log .
```
Bagian sebelum titik dua adalah servernya.
### rsync mengirim yang berubah saja
```bash
rsync -av catatan/ server/catatan/ | grep txt
echo "Pesan gas" >> catatan/senin.txt
rsync -av catatan/ server/catatan/ | grep txt
```
```out
minggu.txt
senin.txt
senin.txt
```
Yang kedua hanya mengirim `senin.txt`. Di sini tujuannya folder lokal. Untuk server, tulis `kedai:/var/www/kedai/`.
: -a :: Beserta isi folder, izin, dan waktunya.
: -v :: Sebutkan filenya.
: -z :: Mampatkan selama dikirim.
: --delete :: Hapus di tujuan yang tidak ada di sumber.
: --exclude=.env :: Lewati.
: -n :: Latihan. Tidak ada yang benar-benar dikirim.
### Garis miring di akhir
```banding bash
rsync -a situs server:/var/www/kedai/
---
rsync -a situs/ server:/var/www/kedai/
---
Tanpa garis miring, hasilnya `/var/www/kedai/situs`. Dengan garis miring, yang dikirim adalah **isinya**.
```
### Pakai -n sebelum --delete
```bash
rsync -avn --delete dist/ kedai:/var/www/kedai/
```
Baca daftar `deleting ...` dulu. Kalau alamat sumbernya salah atau kosong, `--delete` mengosongkan server.
?? cl-salin-kirim | tulis | Mengirim hasil build | 30
Kirim **isi** folder `dist` ke `kedai:/var/www/kedai/` dengan `rsync`: pakai `-avz`, hapus yang tidak ada lagi di sumber, dan lewati `.env`.
```solve
rsync -avz --delete --exclude=.env dist/ kedai:/var/www/kedai/
```
~ rsync -avz :: Arsip, terlihat, dimampatkan
~ --delete :: Yang tidak ada lagi dihapus
~ --exclude=.env :: Rahasia server tidak tersentuh
~ dist/ kedai:/var/www/kedai/ :: Isinya yang dikirim
* Perhatikan garis miring setelah `dist`.
