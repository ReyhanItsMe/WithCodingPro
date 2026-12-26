# Bundler dan Vite
## rx-bundler | Mengapa butuh bundler? | Dari ratusan file menjadi beberapa berkas kecil. | 11 | why-bundlers,vite-why,mdn-modul
Browser hanya mengerti HTML, CSS, dan JavaScript. Browser **tidak** mengerti JSX, tidak tahu isi `node_modules`, dan lambat kalau harus mengunduh ratusan file satu per satu. **Bundler** menjembatani semuanya.
### Coba tanpa bundler
```html
<script type="module">
  import { useState } from "react";
</script>
```
```out
Uncaught TypeError: Failed to resolve module specifier "react". Relative references must start with either "/", "./", or "../".
```
Di browser, alamat impor harus lengkap. Tulisan `"react"` saja tidak menunjuk ke mana pun.
### Yang dikerjakan bundler
1. Mulai dari satu file, disebut **entry**. Di Vite, itu `index.html` lalu `src/main.jsx`.
2. Mengikuti setiap `import`, sampai seluruh hubungan antarfile diketahui. Ini disebut *module graph*.
3. Mengubah JSX dan TypeScript menjadi JavaScript biasa.
4. Membuang kode yang tidak dipakai.
5. Menggabungkan sisanya menjadi beberapa berkas, disebut **chunk**.
6. Memperkecil ukurannya.
### Contoh sungguhan
```js
// util.js
export const dipakai = () => "KOPI_DIPAKAI";
export const tidak = () => "TEH_TIDAK_DIPAKAI";

// utama.js
import { dipakai } from "./util.js";
console.log(dipakai());
```
Setelah digabung dan diperkecil dengan Rolldown, bundler bawaan Vite, hasilnya hanya:
```js
console.log(`KOPI_DIPAKAI`);
```
Fungsi `tidak` hilang, dan `dipakai` langsung diganti hasilnya. Membuang kode yang tidak dipakai disebut **tree shaking**.
### Bukankah HTTP/2 sudah cepat?
Banyak file tetap lambat, karena:
- Browser baru tahu file berikutnya setelah membaca file sebelumnya. Rantai ini disebut *waterfall*.
- Jumlah permintaan bersamaan tetap ada batasnya.
- Satu berkas besar lebih mudah dimampatkan daripada ratusan berkas kecil.
### Istilah yang sering muncul
: Transpiler :: Mengubah satu bentuk kode ke bentuk lain, misalnya JSX ke JavaScript. Contohnya Oxc, SWC, dan Babel.
: Bundler :: Menggabungkan banyak file. Contohnya Rolldown, webpack, dan esbuild.
: Minifier :: Memperkecil kode dengan memendekkan nama dan membuang spasi.
: Dev server :: Server di komputermu untuk mengembangkan.
: Build tool :: Gabungan semuanya dalam satu alat. Vite termasuk jenis ini.
> Bundler modern sering bisa membuang sisanya dari `import * as`. Tetapi impor bernama lebih jelas dan aman.
?? rx-bundler-pakai | perbaiki | Impor yang boros | 20 | javascript
Kode ini mengimpor seluruh isi `util.js`, padahal hanya memakai `formatRupiah`. Impor hanya yang dipakai.
```start
import * as util from "./util.js";

console.log(util.formatRupiah(18000));
```
```solve
import { formatRupiah } from "./util.js";

console.log(formatRupiah(18000));
```
~ import { formatRupiah } from "./util.js" :: Hanya mengimpor yang dipakai
!~ util.formatRupiah :: Tidak lagi memakai objek util
* Tulis nama fungsinya di dalam kurung kurawal.
## rx-vite-dev | Cara kerja Vite saat mengembangkan | Mengapa servernya menyala dalam sekejap. | 10 | vite-why,vite-prebundle,vite-features
Bundler generasi lama membungkus **seluruh** aplikasi sebelum server bisa dibuka. Semakin besar proyeknya, semakin lama menunggu. Vite membagi pekerjaannya menjadi dua.
: Paket di node_modules :: Jarang berubah. Dibungkus **sekali** di awal, lalu disimpan.
: Kode buatanmu :: Sering berubah. Dikirim per file, hanya saat browser memintanya.
### Yang sebenarnya diterima browser
Buka tab Network saat `npm run dev`. `App.jsx` diminta sebagai file tersendiri, dan isinya sudah diubah:
```jsx
// Yang kamu tulis
import gaya from "./Kartu.module.css";
<h1 className={gaya.judul}>Kedai Sabrina</h1>
```
```js
// Yang diterima browser (diringkas)
import gaya from "/src/Kartu.module.css";
import jsxDevRuntime from "/node_modules/.vite/deps/react_jsx-dev-runtime.js?v=6c094a3a";
_jsxDEV("h1", { className: gaya.judul, children: "Kedai Sabrina" });
```
- `"./Kartu.module.css"` menjadi alamat lengkap.
- Paket React diambil dari `node_modules/.vite/deps`, tempat simpanan Vite.
- JSX menjadi panggilan fungsi biasa.
### Pra-bundel paket
Ada dua alasan paket dibungkus lebih dulu:
1. **Bentuknya berbeda.** React masih dikirim dalam bentuk CommonJS, sedangkan browser hanya mengerti `import`.
2. **Jumlah filenya banyak.** `lodash-es` terdiri dari lebih dari 600 file. Tanpa dibungkus, browser meminta semuanya sekaligus.
Kalau paketnya terasa aneh setelah diganti versi, hapus simpanannya:
```bash
npm run dev -- --force
```
### TypeScript tidak diperiksa
Vite hanya **membuang** tulisan tipe supaya cepat. Kesalahan tipe tidak menghentikan server. Pemeriksaannya dilakukan editor, atau perintah `tsc`.
### Mode pengembangan bukan hasil akhir
Kode yang dikirim saat `dev` tidak diperkecil dan ditambah keterangan untuk mencari kesalahan. Jangan menerbitkan server `dev` ke internet. Pakai hasil `npm run build`.
> Dokumentasi Vite menyebut mode baru yang membungkus kode juga saat mengembangkan, untuk proyek sangat besar. Mode ini masih disiapkan.
?? rx-vite-dev-paksa | tulis | Mengulang simpanan paket | 15 | bash
Tulis perintah untuk menjalankan server pengembangan sambil memaksa Vite membungkus ulang paketnya.
```solve
npm run dev -- --force
```
~ npm run dev -- --force :: Pilihan diteruskan ke Vite
* Pilihan untuk Vite ditulis setelah `--`.
## rx-hmr | HMR: berubah tanpa memuat ulang | Mengapa isian formulir tidak hilang. | 8 | vite-features,plugin-react
**Hot Module Replacement** mengganti satu file di browser tanpa memuat ulang halaman. Kamu mengubah warna tombol, dan formulir yang setengah terisi tetap utuh.
### Urutannya
1. Kamu menyimpan `Kartu.jsx`.
2. Vite memberi tahu browser lewat WebSocket.
3. Browser mengunduh versi baru file itu saja.
4. React mengganti komponennya dan **mempertahankan state**.
Langkah terakhir dikerjakan **Fast Refresh**, yang dibawa oleh `@vitejs/plugin-react`.
### Kapan state diulang?
- Urutan atau jumlah hook di komponen itu berubah.
- Komponennya diberi catatan `// @refresh reset`.
- File yang diubah bukan komponen, misalnya `main.jsx`.
### Satu file, hanya komponen
Fast Refresh bekerja kalau file itu hanya mengekspor komponen. Kalau file yang sama juga mengekspor fungsi biasa, halamannya dimuat ulang penuh.
```banding jsx
// Menu.jsx
export function hitungTotal(isi) { return isi.length; }
export default function Menu() { return <p>Menu</p>; }
---
// hitung.js
export function hitungTotal(isi) { return isi.length; }

// Menu.jsx
export default function Menu() { return <p>Menu</p>; }
---
Pindahkan fungsi biasa ke file `.js`. Oxlint mengingatkan hal ini dengan aturan `react/only-export-components`.
```
### Kalau HMR tidak berjalan
: Halaman selalu dimuat ulang penuh :: Periksa apakah filenya mengekspor selain komponen.
: Tidak berubah sama sekali :: Periksa nama file di `import`. Di Linux, `kartu.jsx` dan `Kartu.jsx` adalah file berbeda.
: Di WSL atau folder jaringan :: Perubahan file kadang tidak terdeteksi. Simpan proyeknya di dalam sistem file Linux.
?? rx-hmr-pisah | ganti | Memisahkan fungsi biasa | 20
File ini mengekspor fungsi biasa dan komponen. Hapus fungsinya dari sini, lalu impor `rupiah` dari `./rupiah.js`.
```start
export const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");

export default function Harga({ n }) {
  return <p>{rupiah(n)}</p>;
}
```
```solve
import { rupiah } from "./rupiah.js";

export default function Harga({ n }) {
  return <p>{rupiah(n)}</p>;
}
```
~ import { rupiah } from "./rupiah.js" :: Mengimpor fungsinya
!~ export const rupiah :: File ini hanya mengekspor komponen
* Ganti baris pertama dengan `import`.
## rx-vite-konfig | Mengatur Vite | vite.config.js bagian per bagian. | 10 | vite-config,vite-server,vite-shared,plugin-react
Pengaturan Vite ditulis di `vite.config.js`, di folder yang sama dengan `package.json`.
```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
  },
});
```
: defineConfig(...) :: Tidak mengubah apa pun, tetapi membuat editor bisa menyarankan nama pilihan.
: plugins :: Kemampuan tambahan. `react()` memberi JSX dan Fast Refresh.
: server.port :: Nomor alamat. Bawaannya 5173.
: server.open :: Membuka browser otomatis.
: server.host :: `true` supaya bisa dibuka dari perangkat lain di jaringan yang sama.
Kebanyakan perubahan pengaturan membuat server menyala ulang sendiri.
### Singkatan alamat
`../../../komponen/Kartu.jsx` sulit dibaca. Buat singkatan `@` untuk folder `src`:
```js
import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
});
```
```jsx
import Kartu from "@/komponen/Kartu.jsx";
```
`vite.config.js` dijalankan oleh **Node.js**, bukan browser. Karena itu file ini boleh memakai `node:url`, sedangkan komponenmu tidak.
### Pengaturan berbeda untuk dev dan build
```js
export default defineConfig(({ command, mode }) => ({
  plugins: [react()],
  build: { sourcemap: mode !== "production" },
  define: { __WAKTU__: JSON.stringify(command === "build" ? new Date().toISOString() : "dev") },
}));
```
: command :: `"serve"` saat `dev`, `"build"` saat `build`.
: mode :: `"development"` atau `"production"`, bisa diganti dengan `--mode`.
: define :: Mengganti tulisan di kode dengan nilai tetap saat dibangun.
### Plugin yang sering dipakai
: @vitejs/plugin-react :: Wajib untuk React.
: @tailwindcss/vite :: Tailwind CSS.
: vite-plugin-pwa :: Membuat aplikasi bisa dipasang dan berjalan tanpa internet.
: @vitejs/plugin-legacy :: Mendukung browser lama.
Tambahkan plugin seperlunya. Setiap plugin bisa memperlambat server.
?? rx-vite-konfig-port | isi | Mengganti port | 20 | javascript
Lengkapi supaya plugin React aktif dan server memakai port 3000.
```start
import react from "@vitejs/plugin-react";
import { ___ } from "vite";

export default defineConfig({
  plugins: [___],
  ___: { port: 3000 },
});
```
```solve
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: { port: 3000 },
});
```
~ import { defineConfig } from "vite" :: Mengimpor defineConfig
~ plugins: [react()] :: Plugin React dipanggil
~ server: { port: 3000 } :: Port diatur di bagian server
* `react` adalah fungsi, jadi harus dipanggil.
* Pengaturan port berada di `server`.
## rx-aset | Gambar, huruf, dan berkas lain | Impor atau folder public. | 9 | vite-assets,vite-features,vite-buildopt
Ada dua tempat menyimpan berkas, dan perilakunya berbeda.
### 1. Impor dari src
```jsx
import logo from "./assets/logo.png";

export default function Kepala() {
  return <img src={logo} alt="Kedai Sabrina" width="120" height="40" />;
}
```
`logo` berisi **alamat** gambarnya. Setelah dibangun, alamatnya menjadi seperti `/assets/logo-D2ARbA0d.png`. Kode acak itu berubah kalau isi gambarnya berubah, sehingga pengunjung tidak melihat versi lama dari simpanan browser.
Gambar di bawah 4 KB dimasukkan langsung ke dalam kode, supaya tidak perlu diunduh terpisah.
### 2. Folder public
Berkas di `public/` disalin apa adanya, tanpa kode acak. Tulis alamatnya mulai dari `/`, tanpa kata `public`.
```jsx
<img src="/logo.png" alt="Kedai Sabrina" />
```
### Pilih yang mana?
: Impor dari src :: Pilihan utama. Nama yang salah langsung ketahuan saat dibangun.
: public :: Untuk berkas yang namanya harus tetap, misalnya `robots.txt` dan `favicon.svg`.
### Kesalahan paling umum
```banding jsx
<img src="./assets/logo.png" alt="Logo" />
---
import logo from "./assets/logo.png";
<img src={logo} alt="Logo" />
---
Teks biasa tidak diproses Vite. Gambarnya mungkin tampil saat `dev`, lalu hilang setelah dibangun.
```
### Banyak gambar sekaligus
```js
const foto = import.meta.glob("./foto/*.webp", { eager: true, import: "default" });
```
`foto` berisi objek dari nama file ke alamatnya. Fitur ini milik Vite, bukan JavaScript standar.
### Bentuk impor khusus
: import teks from "./isi.txt?raw" :: Isi file sebagai teks.
: import alamat from "./berkas.pdf?url" :: Alamat file yang jenisnya tidak dikenali Vite.
: import data from "./menu.json" :: Langsung menjadi objek JavaScript.
: import Pekerja from "./hitung.js?worker" :: Web Worker.
### Huruf
Impor lewat CSS dengan `@font-face` dan `url("./font/inter.woff2")`. Vite mengurus alamatnya.
?? rx-aset-gambar | perbaiki | Gambar yang hilang setelah dibangun | 20
Ubah supaya Vite memproses gambar `./assets/kopi.webp`. Beri nama `kopi`.
```start
export default function Foto() {
  return <img src="./assets/kopi.webp" alt="Kopi susu" />;
}
```
```solve
import kopi from "./assets/kopi.webp";

export default function Foto() {
  return <img src={kopi} alt="Kopi susu" />;
}
```
~ import kopi from "./assets/kopi.webp" :: Gambar diimpor
~ src={kopi} :: Alamat hasil impor dipakai
* Tulis `import` di baris paling atas.
## rx-env | Variabel lingkungan | Berkas .env dan mengapa kunci rahasia tidak boleh di sini. | 10 | vite-env
Alamat server di laptop berbeda dengan yang sudah terbit. Nilai seperti ini ditaruh di file `.env`.
```bash
# .env
VITE_ALAMAT_API=http://localhost:3000
VITE_NAMA_TOKO=Kedai Sabrina
KATA_SANDI_DB=rahasia
```
```jsx
const alamat = import.meta.env.VITE_ALAMAT_API;
fetch(`${alamat}/menu`);
```
### Hanya awalan VITE_ yang sampai ke browser
Tampilkan keduanya untuk membuktikannya:
```jsx
<p>{import.meta.env.VITE_NAMA_TOKO} {String(import.meta.env.KATA_SANDI_DB)}</p>
```
```out
Kedai Sabrina undefined
```
Nilai tanpa awalan `VITE_` tidak ikut, sehingga tidak bocor karena tidak sengaja.
### VITE_ berarti terbuka untuk umum
Nilainya **ditempel ke dalam berkas JavaScript**. Siapa pun bisa membacanya dari alat pengembang. Jangan pernah menaruh kunci rahasia, kata sandi, atau token pembayaran di variabel `VITE_`.
: Boleh :: Alamat API, nama toko, kunci yang memang dibuat untuk umum.
: Tidak boleh :: Kunci rahasia pembayaran, kata sandi database, token admin.
Kalau butuh kunci rahasia, buat server sendiri. React memanggil servermu, dan servermu yang memakai kuncinya.
### Beberapa berkas
: .env :: Selalu dibaca.
: .env.development :: Hanya saat `npm run dev`.
: .env.production :: Hanya saat `npm run build`.
: .env.local :: Selalu dibaca, untuk komputermu saja. Jangan dikirim ke Git.
Nilai dari berkas yang lebih khusus menang. Berkas `*.local` sudah masuk `.gitignore` di proyek Vite.
### Nilai bawaan
: import.meta.env.DEV :: `true` saat mengembangkan.
: import.meta.env.PROD :: `true` setelah dibangun.
: import.meta.env.MODE :: Nama mode.
: import.meta.env.BASE_URL :: Alamat dasar aplikasi.
### Yang sering terlupa
- Semua nilainya **teks**. `VITE_BUKA=false` berisi `"false"`, yang dianggap benar oleh `if`. Bandingkan dengan `=== "true"`.
- Server harus dinyalakan ulang setelah `.env` berubah.
- Nilainya ditentukan **saat dibangun**. Mengubah `.env` di server tidak berpengaruh sampai dibangun lagi.
! process is not defined | `process` hanya ada di Node.js. | Kode dari tutorial Create React App memakai `process.env.REACT_APP_X`. | Ganti dengan `import.meta.env.VITE_X`.
?? rx-env-baca | perbaiki | Pindah dari cara lama | 20 | javascript
Kode ini berasal dari proyek Create React App. Ubah supaya berjalan di Vite dengan nama `VITE_ALAMAT_API`.
```start
export const alamat = process.env.REACT_APP_ALAMAT_API;
```
```solve
export const alamat = import.meta.env.VITE_ALAMAT_API;
```
~ import.meta.env.VITE_ALAMAT_API :: Membaca variabel dengan cara Vite
!~ process.env :: Tidak memakai process
* Vite memakai `import.meta.env`, dan namanya diawali `VITE_`.
## rx-proxy | Menghubungkan ke backend | Proxy Vite dan masalah CORS. | 8 | vite-server
Saat mengembangkan, React berjalan di `localhost:5173`, sedangkan backend, misalnya PHP atau Node.js, di `localhost:8000`. Browser menganggap keduanya situs berbeda dan bisa menolak permintaannya.
```text
Access to fetch at 'http://localhost:8000/api/menu' from origin 'http://localhost:5173' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
```
### Jalan keluar: proxy
```js
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://localhost:8000",
    },
  },
});
```
```jsx
fetch("/api/menu");
```
Browser meminta ke `localhost:5173/api/menu`. Vite meneruskannya ke `localhost:8000/api/menu`, lalu mengembalikan jawabannya. Bagi browser, semuanya satu situs.
### Kalau backend tidak memakai /api
```js
proxy: {
  "/api": {
    target: "http://localhost:8000",
    changeOrigin: true,
    rewrite: (alamat) => alamat.replace(/^\/api/, ""),
  },
},
```
: target :: Alamat backend.
: changeOrigin :: Mengganti nama host permintaan, diperlukan kalau backend memeriksanya.
: rewrite :: Mengubah alamat sebelum diteruskan. Di sini `/api/menu` menjadi `/menu`.
### Proxy hanya untuk mengembangkan
Setelah dibangun, Vite tidak ada lagi. Pilihannya:
1. Taruh React dan backend di alamat yang sama, lalu atur server seperti Nginx untuk meneruskan `/api`.
2. Taruh terpisah, lalu izinkan alamat React lewat header CORS di backend.
! [vite] http proxy error: /api/menu ... ECONNREFUSED | Vite tidak bisa menghubungi backend. Browser menerima status 502. | Backend belum menyala, atau portnya salah. | Nyalakan backend dan periksa `target`.
?? rx-proxy-atur | isi | Meneruskan ke backend | 25 | javascript
Teruskan semua permintaan `/api` ke `http://localhost:8000`.
```start
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    ___: { "___": "___" },
  },
});
```
```solve
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { "/api": "http://localhost:8000" },
  },
});
```
~ proxy: { "/api": "http://localhost:8000" } :: Permintaan /api diteruskan
* Nama pengaturannya `proxy`.
## rx-build | Membangun untuk diterbitkan | Isi folder dist dan cara membacanya. | 11 | vite-build,vite-buildopt,vite-cli
```bash
npm run build
```
```out
vite v8.4.5 building client environment for production...
transforming...
✓ 19 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                    0.46 kB │ gzip:  0.29 kB
dist/assets/index-CbSLTTkl.css     1.84 kB │ gzip:  0.84 kB
dist/assets/Laporan-D2ARbA0d.js    0.13 kB │ gzip:  0.14 kB
dist/assets/index-COQWZm9z.js    220.57 kB │ gzip: 69.01 kB

✓ built in 351ms
```
### Membaca hasilnya
: 19 modules transformed :: Jumlah file yang diproses, termasuk milik React.
: index-CbSLTTkl.css :: Semua CSS. Bagian acaknya adalah **hash** dari isinya.
: Laporan-D2ARbA0d.js :: Berkas terpisah karena `Laporan` dimuat dengan `lazy`.
: gzip: 69.01 kB :: Ukuran yang benar-benar diunduh. Lihat angka ini.
Sekitar 60 KB dari angka itu adalah React sendiri.
### Mencoba hasilnya
```bash
npm run preview
```
Jangan membuka `dist/index.html` dengan klik dua kali. Alamat `file://` tidak bisa memuat modul JavaScript.
### Mengapa ada hash di nama file?
Browser boleh menyimpan `index-COQWZm9z.js` untuk waktu lama, karena isinya tidak akan berubah. Kalau kodemu berubah, namanya ikut berubah. Hanya `index.html` yang harus selalu diperiksa ulang.
### Pengaturan yang sering dipakai
: base: "/toko/" :: Kalau aplikasinya berada di dalam folder, misalnya GitHub Pages.
: build.sourcemap: true :: Membuat peta ke kode asli, untuk mencari kesalahan.
: build.outDir: "hasil" :: Mengganti nama folder `dist`.
: build.target :: Browser tertua yang didukung.
### Browser yang didukung
Vite 8 menargetkan Chrome dan Edge 111, Firefox 114, serta Safari 16.4 ke atas. Vite hanya mengubah **penulisan** kode. Fungsi yang belum ada di browser lama tidak ditambahkan. Untuk itu ada `@vitejs/plugin-legacy`.
### Peringatan berkas besar
Vite memberi peringatan kalau satu berkas lebih dari 500 kB sebelum dimampatkan. Jangan sekadar menaikkan batasnya. Pecah berkasnya, seperti di materi berikutnya.
! Halaman putih, dan berkas assets 404 | Alamat berkasnya salah. | Aplikasi berada di dalam folder, tetapi `base` belum diatur. | Atur `base: "/nama-folder/"`, lalu bangun lagi.
?? rx-build-base | tulis | Terbit di dalam folder | 25 | javascript
Aplikasi akan berada di `https://contoh.id/toko/`. Tambahkan pengaturan alamat dasarnya.
```start
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
});
```
```solve
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: "/toko/",
  plugins: [react()],
});
```
~ base: "/toko/" :: Alamat dasar diatur
* Nama pengaturannya `base`, dan nilainya diawali serta diakhiri `/`.
## rx-pecah | Memecah berkas JavaScript | Muat halaman saat dibuka saja. | 9 | lazy,vite-build,Suspense
Pengunjung halaman menu tidak perlu mengunduh kode halaman laporan. **Code splitting** memecahnya menjadi berkas terpisah.
### Lewat import()
```jsx
import { lazy, Suspense, useState } from "react";

const Laporan = lazy(() => import("./Laporan.jsx"));

export default function App() {
  const [buka, setBuka] = useState(false);
  return (
    <>
      <button onClick={() => setBuka(true)}>Laporan</button>
      {buka && <Suspense fallback={<p>Memuat…</p>}><Laporan /></Suspense>}
    </>
  );
}
```
Setiap `import()` yang ditulis seperti fungsi menjadi titik potong. Bundler membuat berkas baru untuknya, dan browser baru mengunduhnya saat fungsi itu dijalankan.
### Tempat memotong yang baik
1. **Setiap halaman.** Ini yang paling terasa.
2. **Bagian berat yang jarang dibuka**, misalnya grafik, peta, dan penyunting teks.
3. Bukan komponen kecil. Terlalu banyak potongan justru memperlambat.
### Memisahkan React
React jarang berubah, sedangkan kodemu sering. Kalau dipisah, pengunjung lama tidak perlu mengunduh React lagi setiap kamu memperbarui aplikasi.
```js
build: {
  rolldownOptions: {
    output: {
      codeSplitting: {
        groups: [{ name: "react", test: /node_modules[\\/]react/ }],
      },
    },
  },
},
```
```out
dist/assets/index-w_GukYfs.js     1.06 kB │ gzip:  0.61 kB
dist/assets/react-r71COpvs.js   217.86 kB │ gzip: 67.90 kB
```
> Tutorial lama memakai `build.rollupOptions` dan `manualChunks`. Sejak Vite 8, bentuk objek `manualChunks` tidak didukung lagi. Pakai `rolldownOptions` dan `codeSplitting`.
### Setelah versi baru terbit
Pengunjung yang masih membuka versi lama bisa gagal memuat potongan, karena berkas lamanya sudah dihapus. Vite mengirim event yang bisa kamu tangkap:
```js
window.addEventListener("vite:preloadError", () => window.location.reload());
```
! Failed to fetch dynamically imported module | Potongan berkasnya tidak ditemukan. | Versi baru sudah terbit dan berkas lama dihapus, atau internetnya terputus. | Muat ulang halaman, atau pasang penangkap `vite:preloadError`.
?? rx-pecah-lazy | perbaiki | Laporan yang selalu terunduh | 25
Ubah impor `Laporan` supaya berkasnya dimuat terpisah, dan tampilkan `Memuat` selama menunggu.
```start
import Laporan from "./Laporan.jsx";

export default function Halaman() {
  return <Laporan />;
}
```
```solve
import { lazy, Suspense } from "react";

const Laporan = lazy(() => import("./Laporan.jsx"));

export default function Halaman() {
  return (
    <Suspense fallback={<p>Memuat</p>}>
      <Laporan />
    </Suspense>
  );
}
```
~ lazy(() => import("./Laporan.jsx")) :: Berkasnya dimuat dengan lazy
~ <Suspense fallback= :: Ada tampilan saat menunggu
!~ import Laporan from :: Tidak lagi diimpor langsung
* Panggil `lazy` di luar komponen.
* Bungkus `<Laporan />` dengan `Suspense`.
## rx-bundler-lain | Bundler selain Vite | webpack, esbuild, Rolldown, Parcel, dan Rsbuild. | 10 | webpack,esbuild,parcel,rsbuild,why-bundlers,build-a-react-app-from-scratch
Kamu akan bertemu alat lain di proyek orang. Tujuannya sama, cara mengaturnya berbeda.
: Vite :: Alat lengkap untuk mengembangkan dan membangun. Pilihan umum untuk proyek baru.
: Rolldown :: Bundler berbahasa Rust yang dipakai di dalam Vite 8. Bisa juga dipakai sendiri untuk membuat pustaka.
: webpack :: Yang paling lama dan paling banyak pilihannya. Masih banyak di proyek perusahaan.
: esbuild :: Berbahasa Go dan sangat cepat. Cocok untuk skrip kecil dan membungkus pustaka.
: Parcel :: Hampir tanpa pengaturan. Cukup tunjuk file HTML.
: Rsbuild :: Dibangun di atas Rspack, versi Rust yang mirip webpack.
: Turbopack :: Bawaan Next.js.
Dokumentasi React menyebut Vite, Parcel, dan Rsbuild untuk memulai proyek dari nol.
### esbuild: bundler dalam satu perintah
```jsx
// main.jsx
import { createRoot } from "react-dom/client";
createRoot(document.getElementById("root")).render(<h1>Halo</h1>);
```
```bash
npx esbuild main.jsx --bundle --minify --jsx=automatic --outfile=hasil.js
```
```out
  hasil.js  218.2kb

⚡ Done in 61ms
```
Tanpa `--minify`, ukurannya 1,2 MB, karena React versi pengembangan ikut lengkap dengan pesan kesalahannya. `--jsx=automatic` membuat kamu tidak perlu menulis `import React`.
### webpack: pengaturannya terlihat
```js
module.exports = {
  mode: "production",
  entry: "./src/main.jsx",
  output: { filename: "[name].[contenthash].js", clean: true },
  resolve: { extensions: [".js", ".jsx"] },
  module: {
    rules: [
      { test: /\.jsx$/, exclude: /node_modules/, use: "babel-loader" },
      { test: /\.css$/, use: ["style-loader", "css-loader"] },
    ],
  },
};
```
: entry :: File pertama yang dibaca.
: output :: Nama dan tempat hasilnya.
: module.rules (loader) :: Cara memproses jenis file selain JavaScript. Dijalankan dari kanan ke kiri.
: plugins :: Pekerjaan tambahan, misalnya membuat `index.html`.
### Pindah dari Create React App ke Vite
1. Pasang `vite` dan `@vitejs/plugin-react`, lalu buang `react-scripts`.
2. Buat `vite.config.js` dengan plugin React.
3. Pindahkan `public/index.html` ke folder utama. Hapus semua `%PUBLIC_URL%`.
4. Tambahkan `<script type="module" src="/src/main.jsx"></script>` di dalam `body`.
5. Ganti nama file yang berisi JSX dari `.js` menjadi `.jsx`.
6. Ganti `REACT_APP_` menjadi `VITE_`, dan `process.env` menjadi `import.meta.env`.
7. Ubah `scripts` menjadi `vite`, `vite build`, dan `vite preview`.
### Perlu pindah?
Proyek webpack yang berjalan baik tidak harus dipindahkan. Pindah kalau servernya terlalu lambat, atau kalau alatnya sudah tidak dirawat seperti Create React App.
?? rx-bundler-lain-esbuild | isi | Membungkus dengan esbuild | 20 | bash
Bungkus `main.jsx` menjadi `hasil.js`, dalam bentuk yang diperkecil.
```start
npx esbuild main.jsx --___ --___ --jsx=automatic --outfile=hasil.js
```
```solve
npx esbuild main.jsx --bundle --minify --jsx=automatic --outfile=hasil.js
```
~ --bundle --minify :: Digabung dan diperkecil
* Pilihan pertama menggabungkan file, pilihan kedua memperkecil.
## rx-npm | npm lebih dalam | Versi, kunci, dan keamanan paket. | 10 | node-npm,npm-semver,npm-ci,npm-audit
Sebagian besar kode di proyekmu berasal dari orang lain. Kelola dengan hati-hati.
### Membaca nomor versi
: ^19.3.1 :: Boleh naik sampai sebelum 20.0.0.
: ~19.3.1 :: Boleh naik sampai sebelum 19.4.0.
: 19.3.1 :: Tepat versi ini.
: ^0.28.2 :: Untuk versi 0, hanya sampai sebelum 0.29.0.
### install atau ci?
: npm install :: Memasang dan boleh memperbarui `package-lock.json`. Untuk sehari-hari.
: npm ci :: Menghapus `node_modules`, lalu memasang **persis** seperti di `package-lock.json`. Untuk server dan GitHub Actions.
### Memperbarui
```bash
npm outdated
npm update
npm install react@latest react-dom@latest
```
`npm update` hanya naik dalam batas di `package.json`. Untuk pindah versi mayor, pasang dengan `@latest` setelah membaca panduan perubahannya. `react` dan `react-dom` harus selalu berversi sama.
### Memeriksa keamanan
```bash
npm audit
```
```out
found 0 vulnerabilities
```
Kalau ada temuan, baca dulu apakah paketnya ikut ke pengguna atau hanya alat bantu. `npm audit fix` memperbaiki yang aman. Hindari `npm audit fix --force` tanpa membaca, karena bisa menaikkan versi mayor.
### Sebelum memasang paket baru
1. Apakah benar perlu? Banyak hal sudah ada di browser.
2. Periksa ejaannya. Ada paket jahat yang namanya mirip paket terkenal.
3. Lihat kapan terakhir diperbarui dan berapa banyak yang memakainya.
4. Bangun, lalu bandingkan ukuran berkas sebelum dan sesudahnya.
### Pengelola paket lain
`pnpm`, `yarn`, dan `bun` mengerjakan hal yang sama. Pakai **satu** saja di sebuah proyek. Petunjuknya adalah file kuncinya:
: package-lock.json :: npm.
: pnpm-lock.yaml :: pnpm.
: yarn.lock :: Yarn.
: bun.lock :: Bun.
! ERESOLVE unable to resolve dependency tree | Dua paket meminta versi yang bertentangan. | Sebuah pustaka belum mendukung versi React milikmu. | Cari versi pustaka yang lebih baru. Jangan langsung memakai `--force`.
! npm error `npm ci` can only install packages when your package.json and package-lock.json are in sync | Kedua file berbeda isi. | `package.json` diubah tanpa `npm install`. | Jalankan `npm install`, lalu kirim `package-lock.json` yang baru.
?? rx-npm-server | tulis | Memasang di server | 15 | bash
Tulis dua perintah untuk server: pasang paket persis seperti file kuncinya, lalu bangun aplikasinya.
```solve
npm ci
npm run build
```
~ npm ci :: Memasang sesuai package-lock.json
~ npm run build :: Membangun aplikasi
* Bukan `npm install`, melainkan bentuk untuk server.
## rx-lint | Memeriksa dan merapikan kode | Oxlint, ESLint, dan Prettier. | 7 | oxlint,hooks-lint,editor-setup
**Linter** membaca kode tanpa menjalankannya, lalu menunjukkan kesalahan yang mungkin terjadi. Proyek React baru dari Vite sudah memakai **Oxlint**.
```bash
npm run lint
```
Contohnya, `useState` di dalam `if` menghasilkan:
```text
  x react-hooks(rules-of-hooks): React Hook "useState" is called conditionally. React Hooks must be called in the exact same order in every component render.

Found 0 warnings and 1 error.
Finished in 62ms on 4 files with 104 rules using 2 threads.
```
### Pengaturannya
```json
{
  "plugins": ["react", "oxc"],
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```
: "error" :: Perintahnya dianggap gagal. Cocok untuk kesalahan pasti.
: "warn" :: Hanya diingatkan.
: "off" :: Dimatikan.
### Oxlint atau ESLint?
: Oxlint :: Ditulis dengan Rust, sangat cepat, dan aturan penting sudah tersedia.
: ESLint :: Plugin-nya paling lengkap. Masih banyak dipakai di proyek yang sudah ada.
Keduanya bisa memeriksa aturan hook. Untuk aturan React Compiler, pakai `eslint-plugin-react-hooks`.
### Merapikan dengan Prettier
Prettier mengurus spasi, tanda petik, dan baris baru, supaya tim tidak berdebat soal gaya.
```bash
npm install -D --save-exact prettier
npx prettier . --write
```
Di VS Code, pasang tambahannya lalu nyalakan **Format On Save**.
### Jalankan otomatis
Jalankan `npm run lint` sebelum mengirim kode, dan sekali lagi di GitHub Actions. Kesalahan ditemukan sebelum sampai ke pengguna.
?? rx-lint-aturan | isi | Menyalakan aturan | 20 | json
Jadikan pelanggaran aturan hook sebagai kesalahan.
```start
{
  "plugins": ["react"],
  "rules": {
    "react/___": "___"
  }
}
```
```solve
{
  "plugins": ["react"],
  "rules": {
    "react/rules-of-hooks": "error"
  }
}
```
~ "react/rules-of-hooks": "error" :: Aturan hook dianggap kesalahan
* Nama aturannya ada di contoh pengaturan.
