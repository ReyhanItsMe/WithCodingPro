# PowerShell
## cl-ps-mulai | Mengenal PowerShell | Shell Windows yang memakai nama perintah berpola. | 7 | cl-ps,cl-ps-pasang,cl-ps-edisi
Nama perintahnya berbentuk **kata kerja-kata benda**, jadi mudah ditebak. Di PowerShell perintah seperti ini disebut *cmdlet*.
```powershell
Set-Location foto
Get-ChildItem | Select-Object Name, Length
Set-Location ..
Get-Content catatan/senin.txt -TotalCount 2
```
```out
Name     Length
----     ------
kopi.jpg   2048
teh.jpg     900
Beli gula
Telepon pemasok kopi
```
: Get-ChildItem :: Isi folder. Nama pendeknya `ls`, `dir`, dan `gci`.
: Set-Location :: Pindah folder. Nama pendeknya `cd`.
: Get-Content :: Baca isi file. Nama pendeknya `cat` dan `gc`.
: Copy-Item, Move-Item, Remove-Item :: `cp`, `mv`, `rm`.
: New-Item -ItemType Directory foto :: Buat folder. `mkdir foto` juga bisa.

Nama pendek enak saat mengetik. Di dalam skrip, tulis nama lengkapnya supaya mudah dibaca. Huruf besar dan kecil tidak dibedakan.
### Dua PowerShell
: Windows PowerShell 5.1 :: `powershell.exe`, bawaan Windows. Tidak lagi mendapat fitur baru.
: PowerShell 7 :: `pwsh.exe`, dipasang sendiri. Ada juga di Linux dan macOS. Pelajaran ini memakai versi 7.7.
Periksa yang kamu pakai dengan `$PSVersionTable`. Di 5.1, `&&` dan `||` belum ada.
### Mencari sendiri
```powershell
Get-Command -Verb Get -Noun *Process*
Get-Help Get-ChildItem -Examples
```
Unduh bantuan lengkapnya sekali dengan `Update-Help`.
### Tab dan riwayat
`Tab` melengkapi nama, `Ctrl+Spasi` menampilkan semua pilihan, dan `Ctrl+R` mencari di riwayat.
! The term 'ls-l' is not recognized | Tidak ada perintah bernama itu. | Salah ketik, atau programnya belum dipasang. | Cari dengan `Get-Command *nama*`.
! A parameter cannot be found that matches parameter name 'la' | `ls` di Windows adalah `Get-ChildItem`, bukan `ls` milik Linux. | Pilihannya berbeda. | Pakai `Get-ChildItem -Force` untuk melihat yang tersembunyi.
?? cl-ps-mulai-baca | tulis | Berjalan di PowerShell | 20 | powershell
Pindah ke folder `catatan` dengan `Set-Location`, tampilkan isinya dengan `Get-ChildItem`, lalu baca `senin.txt` dengan `Get-Content`.
```solve
Set-Location catatan
Get-ChildItem
Get-Content senin.txt
```
~ Set-Location catatan :: Pindah folder
~ Get-ChildItem :: Isinya ditampilkan
~ Get-Content senin.txt :: File dibaca
* Tiga perintah, semuanya berpola kata kerja-kata benda.
## cl-ps-objek | Yang mengalir adalah objek | Perbedaan terbesar dengan Bash. | 8 | cl-ps-objekdoc,cl-ps-pipa
Di Bash, pipa membawa **tulisan**. Di PowerShell, pipa membawa **objek** yang punya isian bernama. Tidak perlu memotong kolom.
```powershell
Get-ChildItem foto | Where-Object Length -gt 1KB | Select-Object Name, Length
```
```out
Name     Length
----     ------
kopi.jpg   2048
```
: Where-Object :: Menyaring. Mirip `grep`, tetapi menurut isian.
: Select-Object :: Memilih isian, atau beberapa yang pertama dengan `-First 3`.
: Sort-Object :: Mengurutkan. `-Descending` dari besar ke kecil.
: ForEach-Object :: Melakukan sesuatu untuk setiap objek.
: Measure-Object :: Menghitung jumlah, total, dan rata-rata.
: Group-Object :: Mengelompokkan.
### $_ adalah objek yang sedang lewat
```powershell
Get-ChildItem foto | ForEach-Object { "$($_.BaseName): $([math]::Round($_.Length / 1KB, 1)) KB" }
Get-ChildItem foto | Where-Object { $_.Name -like 'k*' -and $_.Length -gt 100 } | Select-Object -ExpandProperty Name
```
```out
kopi: 2 KB
teh: 0.9 KB
kopi.jpg
```
### Isian apa saja yang ada?
```powershell
Get-ChildItem menu.csv | Get-Member -MemberType Property | Select-Object -First 4 Name
```
```out
Name
----
Attributes
CreationTime
CreationTimeUtc
Directory
```
`Get-Member` adalah perintah yang paling sering dipakai saat belajar.
### Perbandingan memakai huruf
: -eq, -ne :: Sama, tidak sama. **Tidak membedakan huruf besar.** Pakai `-ceq` kalau perlu.
: -gt, -lt, -ge, -le :: Lebih, kurang, dan seterusnya. Tanda `>` tetap berarti menulis ke file.
: -like :: Pola dengan bintang.
: -match :: Regular expression.
: -and, -or, -not :: Penyambung syarat.
?? cl-ps-objek-besar | tulis | File terbesar | 30 | powershell
Dari folder `foto`, urutkan file menurut `Length` dari yang terbesar, lalu ambil 3 yang pertama. Pakai `Get-ChildItem`, `Sort-Object`, dan `Select-Object`.
```solve
Get-ChildItem foto | Sort-Object Length -Descending | Select-Object -First 3
```
~ Get-ChildItem foto :: Isi folder
~ | Sort-Object Length -Descending :: Terbesar lebih dulu
~ | Select-Object -First 3 :: Tiga teratas
* Tiga perintah disambung dengan `|`.
## cl-ps-data | CSV, JSON, dan API | Data langsung menjadi objek. | 8 | cl-ps-json,cl-ps-rest
```powershell
$menu = Import-Csv menu.csv
$menu | Where-Object { [int]$_.stok -lt 5 } | Select-Object nama, stok
($menu | Measure-Object harga -Average).Average
```
```out
nama       stok
----       ----
Kopi susu  0
Roti bakar 3
13750
```
Semua isi CSV dibaca sebagai teks. Ubah menjadi angka dengan `[int]` sebelum membandingkan, supaya `10` tidak dianggap lebih kecil dari `9`.
### JSON
```powershell
$teks = '{"nama":"Kopi susu","ukuran":["kecil","besar"]}'
$kopi = $teks | ConvertFrom-Json
$kopi.nama
$kopi.ukuran[1]
@{ nama = 'Teh tarik'; harga = 12000 } | ConvertTo-Json -Compress
```
```out
Kopi susu
besar
{"harga":12000,"nama":"Teh tarik"}
```
`ConvertTo-Json` bawaannya hanya masuk 2 tingkat. Untuk data yang dalam, tambahkan `-Depth 10`.
### Memanggil API
```powershell
(Invoke-RestMethod http://localhost:3000/menu) | Select-Object -First 2 nama, harga
```
```out
nama       harga
----       -----
Kopi hitam 10000
Kopi susu  18000
```
JSON-nya langsung menjadi objek. Perhatikan **kurungnya**. `Invoke-RestMethod` mengirim seluruh daftar sebagai satu benda. Tanpa kurung, tabelnya tampil kosong.

Mengirim data:
```powershell
$isi = @{ menu = 1; jumlah = 2 } | ConvertTo-Json
Invoke-RestMethod http://localhost:3000/pesanan -Method Post -Body $isi -ContentType 'application/json'
```
```out
 id jumlah menu
 -- ------ ----
103      2    1
```
> Di Windows PowerShell 5.1, `curl` adalah nama lain `Invoke-WebRequest` dan pilihannya berbeda. Ketik `curl.exe` untuk memakai curl yang asli.
### Menyimpan
```powershell
$menu | Sort-Object { [int]$_.harga } | Export-Csv urut.csv
Get-Content urut.csv -TotalCount 2
```
```out
"nama","harga","stok"
"Kopi hitam","10000","12"
```
Di 5.1, tambahkan `-NoTypeInformation` supaya tidak ada baris tambahan di atas.
?? cl-ps-data-habis | isi | Menu yang habis | 30 | powershell
Lengkapi supaya menu yang stoknya 0 disimpan ke `habis.csv`.
```start
___ menu.csv | Where-Object { [int]$_.stok ___ 0 } | ___ habis.csv
```
```solve
Import-Csv menu.csv | Where-Object { [int]$_.stok -eq 0 } | Export-Csv habis.csv
```
~ Import-Csv menu.csv :: CSV dibaca
~ [int]$_.stok -eq 0 :: Dibandingkan sebagai angka
~ | Export-Csv habis.csv :: Disimpan
* Membaca dengan Import, menulis dengan Export.
## cl-ps-cari | Mencari file dan tulisan | Get-ChildItem -Recurse dan Select-String. | 6 | cl-ps-gci,cl-ps-sls
```powershell
Get-ChildItem -Recurse -Filter *.js | Select-Object Name
```
```out
Name
----
kasir.js
tes.js
```
Mencari **isi** file memakai `Select-String`:
```powershell
Select-String TODO src/*.js | Select-Object Filename, LineNumber, Line
```
```out
Filename LineNumber Line
-------- ---------- ----
kasir.js          2 // TODO: diskon
tes.js            1 // TODO: tes
```
: -Recurse :: Masuk ke semua folder.
: -Filter *.js :: Menurut nama. Paling cepat.
: -File dan -Directory :: Hanya file, atau hanya folder.
: -Force :: Ikutkan yang tersembunyi.
### Menghitung kejadian
```powershell
Get-Content server.log | ForEach-Object { ($_ -split ' ')[2] } | Group-Object | Sort-Object Count -Descending | Select-Object Count, Name
```
```out
Count Name
----- ----
    3 ERROR
    3 INFO
    1 WARN
```
### Mengikuti catatan
`Get-Content server.log -Tail 20 -Wait` sama dengan `tail -f`.
### Menghapus dengan latihan dulu
```powershell
Get-ChildItem -Recurse -Filter *.js | Remove-Item -WhatIf
```
`-WhatIf` menyebutkan apa yang **akan** terjadi tanpa melakukannya. Hampir semua perintah yang mengubah sesuatu punya pilihan ini. `-Confirm` bertanya satu per satu.
> `Remove-Item` tidak memakai Recycle Bin, sama seperti `rm` di Linux.
?? cl-ps-cari-lama | tulis | Menghapus catatan dengan aman | 30 | powershell
Cari semua file `*.log` di folder ini beserta isinya yang lebih dalam, lalu hapus dalam mode latihan.
```solve
Get-ChildItem -Recurse -Filter *.log | Remove-Item -WhatIf
```
~ Get-ChildItem -Recurse -Filter *.log :: Dicari sampai ke dalam
~ | Remove-Item -WhatIf :: Hanya latihan
* Pilihan latihannya berarti "bagaimana kalau".
## cl-ps-skrip | Menulis skrip PowerShell | Variabel, parameter, dan aturan menjalankan. | 9 | cl-ps-alur,cl-ps-fungsi,cl-ps-aturan
```powershell
$nama = 'Kopi susu'
$jumlah = 3
$total = 18000 * $jumlah
"$nama x$jumlah = Rp$total"
'Tidak diganti: $nama'
"Panjang nama: $($nama.Length)"
```
```out
Kopi susu x3 = Rp54000
Tidak diganti: $nama
Panjang nama: 9
```
Variabel selalu diawali `$`, juga saat mengisi. Di dalam kutip dua, isian objek perlu `$( )`.
### Syarat dan perulangan
```powershell
foreach ($stok in 0, 3, 12) {
  if ($stok -eq 0) { "$stok habis" }
  elseif ($stok -lt 5) { "$stok tinggal sedikit" }
  else { "$stok aman" }
}
```
```out
0 habis
3 tinggal sedikit
12 aman
```
### Skrip dengan parameter
```powershell
# pesan.ps1
param(
  [Parameter(Mandatory)] [string]$Nama,
  [int]$Jumlah = 1,
  [switch]$Bungkus
)
$cara = if ($Bungkus) { "dibungkus" } else { "makan di sini" }
"$Nama x$Jumlah, $cara"
```
```powershell
Set-Location ~/s
./pesan.ps1 -Nama 'Kopi susu' -Jumlah 2 -Bungkus
./pesan.ps1 'Teh tarik'
```
```out
Kopi susu x2, dibungkus
Teh tarik x1, makan di sini
```
Jenis data, nilai wajib, dan pelengkapan dengan Tab didapat tanpa menulis kode tambahan.
### Skrip ditolak
Windows bawaannya menolak skrip. Izinkan untuk akunmu saja:
```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```
Skrip buatanmu boleh jalan, sedangkan yang diunduh harus bertanda tangan. Untuk satu skrip unduhan yang sudah kamu baca, pakai `Unblock-File`. Jangan memakai `Bypass` untuk seluruh komputer.
### Menangani kegagalan
```powershell
$ErrorActionPreference = 'Stop'
try {
  Get-Content hilang.txt
} catch {
  "Gagal: $($_.CategoryInfo.Category)"
} finally {
  'Selesai'
}
```
```out
Gagal: ObjectNotFound
Selesai
```
Tanpa `Stop`, banyak galat hanya dicetak dan skripnya jalan terus. Program biasa seperti `git` melaporkan hasilnya lewat `$LASTEXITCODE`.
! cannot be loaded because running scripts is disabled on this system | Aturan bawaan Windows menolak skrip. | Belum diizinkan untuk akunmu. | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
?? cl-ps-skrip-param | tulis | Parameter dengan nilai bawaan | 30 | powershell
Tulis blok `param` dengan `[string]$Folder` yang bawaannya `'.'` dan `[int]$Hari` yang bawaannya `30`.
```solve
param(
  [string]$Folder = '.',
  [int]$Hari = 30
)
```
~ param( :: Blok parameter
~ [string]$Folder = '.' :: Folder dengan nilai bawaan
~ [int]$Hari = 30 :: Angka dengan nilai bawaan
* Dipisah koma, dan ditutup kurung.
## cl-ps-atur | Lingkungan dan profil | $env, PATH, dan pengaturan yang menetap. | 6 | cl-ps-env,cl-ps-profil
```powershell
$env:PORT = '4000'
"Port: $env:PORT"
Remove-Item Env:PORT
"Port: $env:PORT"
```
```out
Port: 4000
Port:
```
Berlaku untuk jendela ini dan program yang dijalankan darinya. Tidak ada cara singkat seperti `PORT=4000 node server.js`. Tulis di dua baris:
```powershell
$env:PORT = '4000'
node server.js
```
### Yang menetap
```powershell
[Environment]::SetEnvironmentVariable('EDITOR', 'edit', 'User')
```
Jendela yang sudah terbuka tidak ikut berubah. Buka yang baru.
### Melihat PATH
```powershell
$env:Path -split ';'
(Get-Command node).Source
```
### Profil
`$PROFILE` berisi alamat file yang dijalankan setiap PowerShell dibuka, sama seperti `.bashrc`:
```powershell
if (-not (Test-Path $PROFILE)) { New-Item -Force $PROFILE }
notepad $PROFILE
```
Isinya misalnya:
```powershell
Set-Alias g git
function ll { Get-ChildItem -Force @args }
function proyek { Set-Location ~/proyek }
```
`Set-Alias` hanya untuk nama. Kalau ada argumennya, buat fungsi.
?? cl-ps-atur-port | tulis | Port untuk server | 20 | powershell
Isi variabel lingkungan `NODE_ENV` dengan `'production'`, lalu jalankan `npm start`.
```solve
$env:NODE_ENV = 'production'
npm start
```
~ $env:NODE_ENV = 'production' :: Variabel lingkungannya diisi
~ npm start :: Programnya dijalankan
* Variabel lingkungan diawali `$env:`.
