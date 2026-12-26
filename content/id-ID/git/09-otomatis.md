# Rilis dan otomatisasi
## gt-tag | Menandai versi dengan tag | Nomor versi yang punya arti. | 7 | git-tag,semver
**Tag** adalah nama tetap untuk satu commit. Cabang terus bergerak, tag tidak.
```bash
git tag -a v1.0.0 -m "Rilis pertama"
git tag
git show -s --format="%h %s" v1.0.0^{commit}
```
```out
v1.0.0
8d04a7a Tambah gaya dasar
```
: -a :: Tag beranotasi. Punya pembuat, tanggal, dan pesan. Pakai ini untuk rilis.
: Tanpa -a :: Tag ringan, hanya nama. Untuk catatan pribadi.
### Tag tidak ikut terkirim
```bash
git push origin v1.0.0
```
```out
To git@github.com:sabrina/kedai.git
 * [new tag]         v1.0.0 -> v1.0.0
```
`git push --follow-tags` mengirim commit beserta tag beranotasinya sekaligus.
### Memberi nomor
**Semantic Versioning** memakai tiga angka, `MAYOR.MINOR.TAMBALAN`:
: 1.0.0 → 1.0.1 :: Memperbaiki kesalahan.
: 1.0.1 → 1.1.0 :: Fitur baru, yang lama tetap jalan.
: 1.1.0 → 2.0.0 :: Ada yang tidak lagi cocok dengan versi lama.
: 2.0.0-beta.1 :: Versi percobaan sebelum 2.0.0.
### Sudah sejauh mana dari rilis terakhir?
```bash
git describe
git log --oneline v1.0.0..HEAD
```
```out
v1.0.0-1-g33fe8b2
33fe8b2 (HEAD -> main) Tambah es teh
```
Artinya: satu commit setelah `v1.0.0`. Berguna untuk ditampilkan di halaman "Tentang aplikasi".
> Jangan memindahkan tag yang sudah dikirim. Orang yang sudah mengambilnya tidak akan mendapat yang baru. Buat `v1.0.1` saja.
?? gt-tag-rilis | tulis | Merilis versi 1.2.0 | 25
Buat tag beranotasi `v1.2.0` dengan pesan `Tambah pencarian`, lalu kirim tag itu ke `origin`.
```solve
git tag -a v1.2.0 -m "Tambah pencarian"
git push origin v1.2.0
```
~ git tag -a v1.2.0 -m "Tambah pencarian" :: Tag beranotasi dibuat
~ git push origin v1.2.0 :: Tag dikirim
* Tag dikirim dengan menyebut namanya.
?? gt-tag-nomor | ganti | Nomor berikutnya | 20 | text
Versi sekarang 1.4.2. Isi nomor yang tepat menurut Semantic Versioning untuk setiap perubahan.
```start
Memperbaiki salah hitung: 0.0.0
Menambah fitur ekspor: 0.0.0
Menghapus API lama: 0.0.0
```
```solve
Memperbaiki salah hitung: 1.4.3
Menambah fitur ekspor: 1.5.0
Menghapus API lama: 2.0.0
```
~ Memperbaiki salah hitung: 1.4.3 :: Angka ketiga naik
~ Menambah fitur ekspor: 1.5.0 :: Angka kedua naik, ketiga kembali nol
~ Menghapus API lama: 2.0.0 :: Angka pertama naik
* Setiap angka naik, angka di kanannya kembali ke nol.
## gt-rilis | GitHub Releases | Membagikan aplikasi beserta catatannya. | 6 | gh-rilis,gh-rilis-catatan
**Release** adalah halaman untuk satu tag: catatan perubahan ditambah file yang bisa diunduh, misalnya APK atau installer.
```bash
gh release create v1.0.0 --title "Kedai 1.0" --notes-file CATATAN.md kedai.apk
```
: --generate-notes :: Catatan dibuat dari judul PR sejak rilis sebelumnya.
: --prerelease :: Ditandai versi percobaan.
: --draft :: Disimpan dulu, belum terlihat orang.
: Nama file di akhir :: Ikut diunggah sebagai lampiran.
### Catatan yang dibaca pengguna
```banding text
- refactor useCart
- bump deps
- fix #81
---
- Keranjang tidak lagi kosong setelah aplikasi ditutup.
- Aplikasi terbuka lebih cepat di HP lama.
---
Pengguna peduli apa yang berubah untuk mereka, bukan nama fungsinya.
```
Judul PR yang rapi membuat `--generate-notes` hampir siap pakai. Kelompoknya bisa diatur menurut label di `.github/release.yml`.
### Simpan juga di repo
Banyak proyek punya `CHANGELOG.md` dengan satu bagian per versi. File itu ikut di riwayat dan tetap terbaca tanpa GitHub.
### Jangan simpan hasil build di Git
Setiap APK 20 MB menetap di riwayat selamanya, dan setiap orang yang menyalin repo ikut mengunduhnya. Lampirkan di Releases.
?? gt-rilis-beta | tulis | Rilis percobaan | 25
Buat release untuk tag `v2.0.0-beta.1` dengan `gh`. Tandai sebagai versi percobaan, dan biarkan catatannya dibuat otomatis.
```solve
gh release create v2.0.0-beta.1 --prerelease --generate-notes
```
~ gh release create v2.0.0-beta.1 :: Release dibuat untuk tag itu
~ --prerelease :: Ditandai percobaan
~ --generate-notes :: Catatannya otomatis
* Dua pilihan setelah nama tag.
## gt-actions | Mengenal GitHub Actions | Komputer yang bekerja setiap kali kamu mengirim kode. | 8 | gh-actions,gh-workflow
**GitHub Actions** menjalankan perintah di komputer milik GitHub saat sesuatu terjadi di repomu. Pengaturannya berupa file YAML di `.github/workflows/`.
```yaml
# .github/workflows/salam.yml
name: Salam

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read

jobs:
  salam:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@v7
      - name: Hitung file
        run: |
          echo "Dikirim oleh $GITHUB_ACTOR"
          git ls-files | wc -l
```
: on :: Kapan berjalan. `workflow_dispatch` menambahkan tombol untuk menjalankannya sendiri.
: permissions :: Apa yang boleh dilakukan. Mulai dari hanya membaca.
: jobs :: Pekerjaan. Beberapa pekerjaan berjalan bersamaan, masing-masing di komputer baru.
: runs-on :: Jenis komputernya: `ubuntu-latest`, `windows-latest`, atau `macos-latest`.
: uses :: Memakai langkah buatan orang lain. `actions/checkout` mengambil kodemu.
: run :: Menjalankan perintah terminal.
### Kapan berjalan?
: push :: Setiap kiriman.
: pull_request :: Setiap PR dibuat atau diperbarui.
: schedule :: Terjadwal dengan format cron, dalam waktu UTC. `0 1 * * *` berarti pukul 08.00 WIB.
: release :: Saat rilis diterbitkan.
### Melihat hasilnya
Buka tab **Actions**, atau dari terminal:
```bash
gh run list
gh run view --log-failed
```
Repo publik gratis. Repo private mendapat jatah menit setiap bulan. `timeout-minutes` mencegah pekerjaan macet menghabiskannya.
> Spasi di YAML ada artinya. Pakai dua spasi per tingkat, dan jangan pernah tab.
?? gt-actions-pr | isi | Berjalan di setiap PR | 25 | yaml
Lengkapi supaya pekerjaan ini berjalan di setiap pull request, di Ubuntu, dan hanya boleh membaca isi repo.
```start
on:
  ___:
permissions:
  contents: ___
jobs:
  cek:
    runs-on: ___
    steps:
      - uses: actions/checkout@v7
```
```solve
on:
  pull_request:
permissions:
  contents: read
jobs:
  cek:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
```
~ on: pull_request: :: Berjalan di setiap PR
~ contents: read :: Hanya membaca
~ runs-on: ubuntu-latest :: Komputer Ubuntu
* Nama kejadiannya memakai garis bawah.
## gt-actions-tes | Tes otomatis di setiap pull request | Contoh lengkap untuk proyek Node.js. | 8 | gh-node,gh-workflow
```yaml
# .github/workflows/tes.yml
name: Tes

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

concurrency:
  group: tes-${{ github.ref }}
  cancel-in-progress: true

jobs:
  tes:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    strategy:
      matrix:
        node: [24, 26]
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: ${{ matrix.node }}
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test
```
: npm ci :: Memasang persis seperti di `package-lock.json`. Gagal kalau keduanya tidak cocok.
: cache: npm :: Menyimpan unduhan paket supaya jalan berikutnya lebih cepat.
: matrix :: Menjalankan pekerjaan yang sama dengan beberapa versi.
: concurrency :: Kiriman baru menghentikan pekerjaan lama di cabang yang sama.
### Menjadikannya wajib
Setelah berjalan sekali, buka ruleset `main` dan masukkan nama pekerjaannya ke **Require status checks to pass**. Sejak itu PR yang tesnya merah tidak bisa digabung.
### Saat gagal
1. Buka langkah yang merah, lalu baca **baris galat pertama**, bukan yang terakhir.
2. Jalankan perintah yang sama di komputermu.
3. Jalan di komputermu tetapi gagal di sana? Biasanya karena file belum di-commit, huruf besar-kecil nama file, atau zona waktu.
### Bahasa lain
Polanya sama, langkah penyiapannya saja yang berbeda: `actions/setup-python`, `actions/setup-java`, atau `shivammathur/setup-php`.
! npm ci can only install packages when your package.json and package-lock.json are in sync | Kedua file itu tidak cocok. | `package.json` diubah tangan tanpa memperbarui kuncinya. | Jalankan `npm install` di komputermu, lalu commit `package-lock.json`.
?? gt-actions-tes-langkah | tulis | Langkah tes | 30 | yaml
Tulis bagian `steps:` berisi tiga langkah: ambil kode dengan `actions/checkout@v7`, jalankan `npm ci`, lalu `npm test`.
```solve
steps:
  - uses: actions/checkout@v7
  - run: npm ci
  - run: npm test
```
~ steps: - uses: actions/checkout@v7 :: Kodenya diambil dulu
~ - run: npm ci :: Paket dipasang
~ - run: npm test :: Tes dijalankan
* Setiap langkah diawali tanda hubung.
## gt-actions-rahasia | Rahasia di dalam Actions | Kunci tanpa menulisnya di kode, dan jebakan keamanannya. | 8 | gh-secrets,gh-secrets-pakai,gh-actions-aman
Kunci untuk menayangkan aplikasi tidak boleh ada di file. Simpan di **Settings → Secrets and variables → Actions**, atau:
```bash
gh secret set KUNCI_SERVER < kunci.txt
```
Pakai di langkah yang membutuhkannya saja:
```yaml
- name: Tayangkan
  env:
    KUNCI: ${{ secrets.KUNCI_SERVER }}
  run: ./tayangkan.sh
```
GitHub menyamarkan nilainya menjadi `***` di catatan. Tetapi kalau diubah bentuknya, misalnya di-encode, samaran itu tidak bekerja. Jangan pernah mencetaknya.
: secrets :: Rahasia. Setelah disimpan tidak bisa dibaca lagi.
: vars :: Pengaturan biasa yang boleh terlihat.
: secrets.GITHUB_TOKEN :: Kunci sementara buatan GitHub untuk setiap pekerjaan. Izinnya mengikuti `permissions`.
### Isian dari orang asing
Judul PR ditulis siapa saja. Kalau langsung ditempel ke `run`, isinya bisa menjadi perintah:
```banding yaml
- run: echo "Judul: ${{ github.event.pull_request.title }}"
---
- env:
    JUDUL: ${{ github.event.pull_request.title }}
  run: echo "Judul: $JUDUL"
---
Cara pertama menjalankan apa pun yang ditulis di judul. Lewat variabel lingkungan, isinya tetap dianggap teks.
```
### Aturan aman
1. Tulis `permissions` sekecil mungkin.
2. PR dari fork tidak mendapat rahasiamu. Itu disengaja. Jangan mengakalinya dengan `pull_request_target`, yang berjalan **dengan** rahasia. Repo publik kini memblokirnya secara bawaan.
3. Langkah buatan pihak ketiga bisa berubah isinya. Kunci ke nama commit lengkap: `uses: pembuat/langkah@` diikuti 40 huruf, bukan `@v1`.
4. Untuk layanan awan besar, pakai OIDC supaya tidak perlu menyimpan kunci jangka panjang.
?? gt-actions-rahasia-aman | perbaiki | Judul yang berbahaya | 30 | yaml
Pindahkan isi issue ke variabel lingkungan `ISI`, lalu cetak `$ISI`.
```start
- run: echo "${{ github.event.issue.body }}"
```
```solve
- env:
    ISI: ${{ github.event.issue.body }}
  run: echo "$ISI"
```
~ env: ISI: ${{ github.event.issue.body }} :: Isinya menjadi variabel lingkungan
~ run: echo "$ISI" :: Yang dicetak variabelnya
!~ echo "${{ :: Tidak ditempel langsung ke perintah
* `env` sejajar dengan `run`.
## gt-pages | Menayangkan situs dengan GitHub Pages | Situs gratis langsung dari repomu. | 7 | gh-pages,gh-pages-actions,gh-pages-domain
**GitHub Pages** menayangkan situs statis: HTML, CSS, JavaScript, atau hasil build React. PHP dan server Node.js tidak bisa.
### Cara tercepat
1. Pastikan ada `index.html` di folder terluar.
2. Buka **Settings → Pages**.
3. Pilih **Deploy from a branch**, cabang `main`, folder `/ (root)`.
4. Tunggu sekitar satu menit.

Alamatnya `https://sabrina.github.io/kedai/`. Repo bernama `sabrina.github.io` tayang di alamat utama tanpa nama folder.
### Untuk proyek yang perlu di-build
Pilih sumber **GitHub Actions**, lalu:
```yaml
# .github/workflows/tayang.yml
name: Tayang
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
jobs:
  tayang:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.kirim.outputs.page_url }}
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with: { node-version: 26, cache: npm }
      - run: npm ci && npm run build
      - uses: actions/configure-pages@v6
      - uses: actions/upload-pages-artifact@v5
        with: { path: dist }
      - id: kirim
        uses: actions/deploy-pages@v5
```
### Halaman putih atau gambar hilang?
Situsmu berada di `/kedai/`, sedangkan `/gambar/kopi.png` mencari di alamat utama. Pakai alamat tanpa garis miring depan, atau atur `base: "/kedai/"` di `vite.config.js`.
### Domain sendiri
Isi **Custom domain**, arahkan DNS-nya, lalu nyalakan **Enforce HTTPS**. **Verifikasi domainmu** di pengaturan akun supaya tidak bisa diambil orang kalau Pages-mu dimatikan.
> Situs Pages dari repo private tetap bisa dibuka siapa saja, dan membutuhkan paket berbayar.
! 404 There isn't a GitHub Pages site here. | Belum ada situs di alamat itu. | Pages belum dinyalakan, atau `index.html` tidak ada di folder yang dipilih. | Periksa **Settings → Pages** dan nama filenya. Huruf besar-kecil berpengaruh.
?? gt-pages-gambar | perbaiki | Gambar yang hilang | 20 | html
Situs ini tayang di `sabrina.github.io/kedai/`. Perbaiki alamat gambarnya supaya relatif terhadap halaman.
```start
<img src="/gambar/kopi.png" alt="Kopi susu">
```
```solve
<img src="gambar/kopi.png" alt="Kopi susu">
```
~ src="gambar/kopi.png" :: Dicari dari folder halaman ini
* Buang satu karakter di depan.
## gt-dependabot | Paket yang selalu terawat | Dependabot untuk pembaruan dan celah keamanan. | 6 | gh-dependabot,gh-dependabot-versi
Sebagian besar kode di aplikasimu ditulis orang lain. Kalau ada celah di sana, kamu ikut terkena.
### Yang dinyalakan di Settings
Buka **Settings → Advanced Security**:
: Dependabot alerts :: Memberi tahu kalau ada paket yang bercelah.
: Dependabot security updates :: Langsung membuat PR perbaikannya.
### Pembaruan rutin
```yaml
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
    groups:
      kecil:
        update-types: [minor, patch]
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: monthly
```
`groups` mengumpulkan pembaruan kecil dalam satu PR, supaya kamu tidak dibanjiri.
### Menerimanya
1. Lihat apakah tesnya hijau. Karena itulah tes otomatis penting.
2. Untuk angka pertama yang naik, baca catatan rilisnya dulu.
3. Gabungkan. Kalau tabrakan, tulis komentar `@dependabot rebase`.
?? gt-dependabot-mingguan | isi | Periksa setiap minggu | 25 | yaml
Lengkapi supaya paket npm di folder terluar diperiksa setiap minggu.
```start
version: 2
updates:
  - package-ecosystem: ___
    directory: /
    schedule:
      interval: ___
```
```solve
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
```
~ package-ecosystem: npm :: Paket npm
~ interval: weekly :: Setiap minggu
* Dalam bahasa Inggris, "mingguan".
