# Mulai dengan React
## rx-apa | Apa itu React? | Pustaka untuk membuat tampilan dari komponen. | 9 | rx-learn,versions,installation
**React** adalah pustaka JavaScript untuk membuat tampilan. Kamu membuat potongan kecil bernama **komponen**, lalu menyusunnya menjadi satu halaman, seperti menyusun balok.
Komponen adalah fungsi JavaScript yang mengembalikan tampilan. Ini komponen pertama yang benar-benar berjalan. Tekan tombolnya.
```react
import { useState } from "react";

export default function App() {
  const [jumlah, setJumlah] = useState(0);
  return (
    <button onClick={() => setJumlah(jumlah + 1)}>
      Kopi dipesan: {jumlah}
    </button>
  );
}
```
Kamu belum perlu paham semua barisnya. Setiap bagian dijelaskan satu per satu di materi berikutnya.
### Masalah yang diselesaikan React
Dengan JavaScript biasa, kamu memberi tahu browser **langkah demi langkah**: cari elemennya, ubah tulisannya, tambahkan kelasnya. Semakin banyak data yang berubah, semakin mudah ada bagian halaman yang lupa diperbarui.
```js
const tombol = document.querySelector("button");
let jumlah = 0;
tombol.addEventListener("click", () => {
  jumlah = jumlah + 1;
  tombol.textContent = `Kopi dipesan: ${jumlah}`;
});
```
Dengan React, kamu menulis **seperti apa tampilannya untuk data tertentu**. Saat datanya berubah, React menghitung bagian mana yang berbeda dan mengubah bagian itu saja.
: Imperatif :: Kamu menulis langkahnya. Contohnya JavaScript DOM di atas.
: Deklaratif :: Kamu menulis hasil yang diinginkan. Contohnya React.
### Tiga gagasan utama
1. **Komponen**: tampilan dipecah menjadi bagian kecil yang bisa dipakai ulang.
2. **Props**: data yang diberikan dari luar ke komponen.
3. **State**: data yang diingat komponen. Saat state berubah, tampilannya ikut berubah.
### Yang bukan bagian dari React
React hanya mengurus tampilan. Hal lain memakai alat tambahan:
- Menjalankan dan membungkus kode: Vite, dibahas di bab bundler.
- Berpindah halaman: React Router atau framework.
- Mengambil data dari server: `fetch` atau TanStack Query.
- Menyimpan data permanen: backend dan database.
### react dan react-dom
Ada dua paket yang selalu dipasang bersama. `react` berisi cara membuat komponen. `react-dom` menampilkannya di browser. Paket dipisah karena React juga bisa menampilkan ke tempat lain, misalnya aplikasi HP lewat React Native.
### Versi yang dipakai
Materi ini memakai **React 19.3**, versi terbaru saat materi ditulis. Semua contoh dijalankan dengan React 19.3.1. Bagian yang baru ada di React 19 selalu disebutkan, supaya kamu tidak bingung saat membuka proyek lama.
> Contoh di materi ini hidup. Tekan **Coba ubah** untuk mengubah kodenya langsung di aplikasi, tanpa internet dan tanpa memasang apa pun.
?? rx-apa-teks | ganti | Mengubah tulisan komponen | 15
Ubah tulisannya menjadi `Selamat datang di Kedai Sabrina`.
```start
export default function App() {
  return <h1>Halo</h1>;
}
```
```solve
export default function App() {
  return <h1>Selamat datang di Kedai Sabrina</h1>;
}
```
= teks("h1") ==> "Selamat datang di Kedai Sabrina" :: Judul berisi sapaan kedai
* Ubah tulisan di antara `<h1>` dan `</h1>` saja.
## rx-bekal | JavaScript yang wajib dikuasai | Destructuring, arrow function, map, dan modul. | 12 | mdn-destruktur,mdn-modul,rx-learn
React adalah JavaScript. Banyak kebingungan di React sebenarnya berasal dari JavaScript yang belum dikuasai. Periksa enam hal ini dulu.
### 1. Arrow function
```run
const harga = (jumlah) => jumlah * 18000;
const buat = (nama) => ({ nama, stok: 10 });
console.log(harga(2));
console.log(buat("Kopi"));
```
Untuk mengembalikan objek langsung, objeknya dibungkus tanda kurung. Tanpa kurung, `{` dianggap awal isi fungsi.
### 2. Destructuring
Mengambil isi objek atau array ke variabel. Props dan state memakainya di setiap komponen.
```run
const menu = { nama: "Kopi", harga: 18000 };
const { nama, harga, stok = 0 } = menu;
console.log(nama, harga, stok);

const [pertama, kedua] = ["Teh", "Roti"];
console.log(pertama, kedua);
```
### 3. Menyalin dengan tiga titik
State di React tidak boleh diubah langsung. Kamu membuat salinan yang berbeda.
```run
const lama = { nama: "Kopi", harga: 18000 };
const baru = { ...lama, harga: 20000 };
console.log(lama.harga, baru.harga);

const daftar = ["Kopi", "Teh"];
console.log([...daftar, "Roti"]);
```
### 4. map dan filter
Daftar di React dibuat dengan `map`, dan data dihapus dengan `filter`.
```run
const menu = [
  { id: 1, nama: "Kopi", harga: 18000 },
  { id: 2, nama: "Teh", harga: 10000 },
];
console.log(menu.map((x) => x.nama));
console.log(menu.filter((x) => x.id !== 1));
```
### 5. Pilihan singkat
`if` tidak bisa ditulis di dalam tampilan React. Sebagai gantinya dipakai `? :` dan `&&`.
```run
const stok = 0;
console.log(stok > 0 ? "Tersedia" : "Habis");
console.log(stok === 0 && "Segera isi ulang");
```
### 6. import dan export
Setiap file adalah modul. Yang ingin dipakai file lain harus diekspor.
```js
// harga.js
export const pajak = 0.1;
export default function rupiah(angka) {
  return "Rp" + angka.toLocaleString("id-ID");
}
```
```js
// App.jsx
import rupiah, { pajak } from "./harga.js";
```
`export default` hanya boleh satu per file dan diimpor tanpa kurung kurawal. Ekspor bernama memakai kurung kurawal.
> Kalau ada bagian yang masih asing, buka dulu kategori JavaScript dan JavaScript Lanjutan. Tidak perlu hafal semuanya, cukup bisa membacanya.
?? rx-bekal-ambil | isi | Mengambil isi objek | 15 | javascript
Ambil `nama` dan `harga` dari `menu` dengan destructuring.
```start
const menu = { nama: "Kopi", harga: 18000 };
const ___ = menu;
console.log(nama, harga);
```
```solve
const menu = { nama: "Kopi", harga: 18000 };
const { nama, harga } = menu;
console.log(nama, harga);
```
$ Kopi 18000
* Objek diambil dengan kurung kurawal.
?? rx-bekal-salin | perbaiki | Data lama ikut berubah | 20 | javascript
Fungsi ini mengubah objek aslinya. Perbaiki supaya mengembalikan salinan baru.
```start
function naikkan(menu) {
  menu.harga = menu.harga + 2000;
  return menu;
}
const lama = { nama: "Kopi", harga: 18000 };
const baru = naikkan(lama);
console.log(lama.harga, baru.harga);
```
```solve
function naikkan(menu) {
  return { ...menu, harga: menu.harga + 2000 };
}
const lama = { nama: "Kopi", harga: 18000 };
const baru = naikkan(lama);
console.log(lama.harga, baru.harga);
```
$ 18000 20000
* Salin dulu dengan `{ ...menu }`.
* Properti yang ditulis setelah `...menu` menimpa nilai lama.
## rx-node | Mengapa React butuh Node.js? | Peran Node.js dan npm di proyek React. | 12 | node-npm,node-browser,vite-guide,npm-semver
React berjalan di browser. Tetapi hampir semua tutorial menyuruhmu memasang **Node.js**. Mengapa?
### Node.js menjalankan alatnya, bukan aplikasinya
**Node.js** adalah program yang menjalankan JavaScript di luar browser, misalnya di laptop atau server. Di proyek React, Node.js menjalankan alat bantu:
- Vite, yang mengubah JSX menjadi JavaScript biasa dan membungkus kode.
- npm, yang mengunduh React dan pustaka lain.
- Alat pemeriksa kode dan pengujian.
Setelah selesai, hasilnya adalah HTML, CSS, dan JavaScript biasa. Pengunjung **tidak** perlu Node.js, dan server yang menyimpan hasilnya juga tidak harus memilikinya.
: Saat mengembangkan :: Node.js wajib, karena Vite berjalan di atasnya.
: Setelah dibangun :: Tidak perlu untuk aplikasi React biasa. Berkasnya bisa ditaruh di hosting mana pun.
: Aplikasi yang dirender di server :: Perlu, misalnya Next.js. Dibahas di bab React di server.
### Memasang Node.js
Unduh versi **LTS** dari `nodejs.org`, lalu pasang seperti program biasa. npm ikut terpasang. Vite 8 butuh Node.js 20.19 ke atas, atau 22.12 ke atas.
```bash
node -v
npm -v
```
Kalau muncul nomor versi seperti `v26.15.1`, pemasangannya berhasil.
### npm: pengelola paket
**npm** mengunduh kode buatan orang lain, yang disebut **paket**. React sendiri adalah sebuah paket. Daftar paket yang dibutuhkan proyek ditulis di `package.json`.
```json
{
  "name": "kedai-react",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^19.3.1",
    "react-dom": "^19.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^6.3.1",
    "vite": "^8.4.5"
  }
}
```
: "type": "module" :: File `.js` di proyek ini memakai `import` dan `export`.
: "scripts" :: Perintah singkat. `npm run dev` menjalankan `vite`.
: "dependencies" :: Paket yang ikut dipakai aplikasi, misalnya React.
: "devDependencies" :: Paket untuk mengembangkan saja, misalnya Vite.
### Perintah npm yang sering dipakai
: npm install :: Memasang semua paket di `package.json`. Dijalankan setelah mengunduh proyek orang lain.
: npm install zustand :: Menambah paket ke `dependencies`.
: npm install -D vitest :: Menambah paket ke `devDependencies`.
: npm uninstall zustand :: Membuang paket.
: npm run dev :: Menjalankan perintah bernama `dev`.
: npx nama-alat :: Menjalankan alat dari sebuah paket tanpa memasangnya secara permanen.
### node_modules dan package-lock.json
Paket disimpan di folder `node_modules`. Isinya bisa ribuan file, jadi **jangan** dikirim ke Git. Orang lain cukup menjalankan `npm install`.
`package-lock.json` mencatat versi persis setiap paket, supaya semua orang di tim memakai versi yang sama. File ini **harus** dikirim ke Git.
### Arti tanda ^
Nomor versi terdiri dari tiga bagian: `19.3.1` berarti mayor 19, minor 3, patch 1. `^19.3.1` mengizinkan pembaruan sampai sebelum 20.0.0. Perubahan mayor boleh merusak kode lama, sehingga tidak diambil otomatis.
### Perbedaan Node.js dan browser
: document dan window :: Ada di browser, tidak ada di Node.js.
: Membaca file di komputer :: Bisa di Node.js, tidak bisa di browser secara bebas.
: Komponen React :: Biasanya berjalan di browser, jadi tidak bisa memakai `node:fs`.
> Kamu tidak perlu menguasai Node.js untuk belajar React. Cukup bisa menjalankan perintahnya di terminal.
! npm: command not found | Terminal tidak menemukan npm. | Node.js belum terpasang, atau terminal dibuka sebelum pemasangan selesai. | Pasang Node.js LTS, lalu tutup dan buka lagi terminalnya.
! Missing script: "dev" | Tidak ada perintah bernama dev. | Terminal berada di folder yang salah. | Masuk ke folder yang berisi `package.json` dengan `cd nama-proyek`.
?? rx-node-pasang | tulis | Memasang paket proyek | 15 | bash
Kamu baru mengunduh proyek React dari GitHub ke folder `kedai-react`. Tulis tiga perintah: masuk ke foldernya, pasang semua paketnya, lalu jalankan perintah `dev`.
```solve
cd kedai-react
npm install
npm run dev
```
~ cd kedai-react :: Masuk ke folder proyek
~ npm install :: Memasang paket
~ npm run dev :: Menjalankan perintah dev
* Perintah pertama adalah `cd`.
* Semua paket dipasang dengan `npm install` tanpa nama paket.
## rx-vite-buat | Membuat proyek dengan Vite | Dari terminal kosong sampai halaman terbuka. | 10 | vite-guide,build-a-react-app-from-scratch,editor-setup,sunsetting-create-react-app
**Vite** (dibaca “vit”) adalah alat untuk mengembangkan dan membangun aplikasi web. Dokumentasi React menyebut Vite sebagai salah satu alat untuk memulai proyek dari nol, bersama Parcel dan Rsbuild.
### Langkahnya
1. Buka terminal di folder tempat kamu menyimpan proyek.
2. Jalankan perintah pembuat proyek.
3. Masuk ke foldernya, pasang paketnya, lalu jalankan.
```bash
npm create vite@latest kedai-react -- --template react
cd kedai-react
npm install
npm run dev
```
```out
  VITE v8.4.5  ready in 484 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```
Buka `http://localhost:5173` di browser. Halaman bawaan Vite dan React akan muncul.
### Arti setiap bagian perintah
: npm create vite@latest :: Mengunduh dan menjalankan paket `create-vite` versi terbaru.
: kedai-react :: Nama folder proyek.
: -- :: Memisahkan pilihan untuk npm dan pilihan untuk Vite. Jangan dihilangkan.
: --template react :: Memakai kerangka React dengan JavaScript.
Kerangka React lainnya: `react-ts` untuk TypeScript, serta `react-compiler` dan `react-compiler-ts` yang sudah memakai React Compiler. Tanpa `--template`, kamu akan ditanya satu per satu.
### Mencoba perubahan pertama
Buka folder proyek di editor, misalnya VS Code. Ganti isi `src/App.jsx`:
```jsx
export default function App() {
  return <h1>Selamat datang di Kedai Sabrina</h1>;
}
```
Simpan. Browser langsung berubah **tanpa dimuat ulang**. Fitur ini bernama Hot Module Replacement, dan cara kerjanya dibahas di bab bundler.
### Perintah harian
: npm run dev :: Server pengembangan. Biarkan menyala selama bekerja, hentikan dengan `Ctrl + C`.
: npm run build :: Membuat versi siap terbit di folder `dist`.
: npm run preview :: Mencoba isi `dist` di komputer sendiri, di alamat `http://localhost:4173`.
: npm run lint :: Memeriksa kesalahan umum di kode.
### Membuka dari HP
Jalankan `npm run dev -- --host`. Vite menampilkan alamat jaringan, misalnya `http://192.168.1.10:5173`, yang bisa dibuka dari HP di Wi-Fi yang sama.
### Jangan memakai Create React App
Banyak tutorial lama memakai `npx create-react-app`. Alat itu sudah tidak dikembangkan, dan tim React mengumumkan penghentiannya pada 14 Februari 2025. Pakai Vite, atau framework seperti Next.js dan React Router.
### Belum punya laptop?
Buka `vite.new/react` di browser untuk mencoba proyek Vite tanpa memasang apa pun. Kamu juga bisa memakai layar Coba di aplikasi ini.
! Port 5173 is in use, trying another one... | Alamat 5173 sedang dipakai. | Server Vite lain masih menyala. | Buka alamat baru yang ditampilkan, atau matikan server lama dengan `Ctrl + C`.
! 'vite' is not recognized as an internal or external command | Vite belum terpasang di proyek ini. | `npm install` belum dijalankan. | Jalankan `npm install` di folder proyek.
?? rx-vite-buat-perintah | isi | Membuat proyek baru | 15 | bash
Lengkapi perintah untuk membuat proyek `toko` dengan kerangka React.
```start
npm create ___ toko -- --template ___
```
```solve
npm create vite@latest toko -- --template react
```
~ npm create vite@latest toko :: Membuat proyek toko dengan Vite
~ -- --template react :: Memakai kerangka React
* Nama paketnya `vite` diikuti `@latest`.
* Kerangka JavaScript untuk React bernama `react`.
## rx-struktur | Isi proyek React | Dari index.html sampai App tampil. | 10 | vite-guide,createRoot,StrictMode
Setelah dibuat, foldernya berisi:
```text
kedai-react/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── .oxlintrc.json
├── .gitignore
├── node_modules/
├── public/
│   ├── favicon.svg
│   └── icons.svg
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── App.css
    ├── index.css
    └── assets/
```
: index.html :: Pintu masuk. Browser membuka file ini lebih dulu.
: src/main.jsx :: Menghubungkan React dengan halaman.
: src/App.jsx :: Komponen utama. Di sinilah kamu mulai bekerja.
: src/assets/ :: Gambar yang diproses Vite.
: public/ :: Berkas yang disalin apa adanya.
: vite.config.js :: Pengaturan Vite.
: .oxlintrc.json :: Aturan pemeriksa kode Oxlint.
### Langkah 1: index.html
```html
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.jsx"></script>
</body>
```
Halamannya kosong. Hanya ada satu `div` dengan id `root`, tempat React menaruh seluruh tampilan.
### Langkah 2: main.jsx
```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```
: document.getElementById('root') :: Mengambil `div` kosong tadi.
: createRoot(...) :: Menyerahkan isi `div` itu kepada React.
: .render(<App />) :: Menampilkan komponen `App` di dalamnya.
: <StrictMode> :: Mode pemeriksaan selama pengembangan. Tidak menampilkan apa-apa.
### Langkah 3: App.jsx
`App` mengembalikan tampilan, dan React mengubahnya menjadi elemen HTML. Aplikasi biasanya hanya memanggil `createRoot` **satu kali**.
### Mengapa ada yang tampil dua kali di konsol?
`StrictMode` sengaja menjalankan komponen dua kali saat pengembangan untuk menemukan kesalahan. Setelah dibangun dengan `npm run build`, komponen dijalankan sekali.
```react
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

function App() {
  console.log("App dijalankan");
  return <p>Kedai Sabrina</p>;
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```
> Contoh lain di materi ini cukup menulis `export default`. Bagian `createRoot` sudah disiapkan aplikasi, sama seperti `main.jsx`.
### Berkas yang boleh dihapus
Untuk mulai dari bersih: kosongkan `App.css` dan `index.css`, hapus gambar di `assets`, lalu ganti isi `App.jsx`. Biarkan `main.jsx` dan `index.html`.
! Target container is not a DOM element. | React tidak menemukan tempat menampilkan. | Id di `index.html` berbeda dengan yang dicari `getElementById`. | Samakan keduanya, biasanya `root`.
?? rx-struktur-render | isi | Menampilkan App | 20
Lengkapi supaya `App` tampil di elemen `root`.
```start
import { createRoot } from "react-dom/client";

function App() {
  return <p>Buka sampai 21.00</p>;
}

___(document.getElementById("___")).render(<App />);
```
```solve
import { createRoot } from "react-dom/client";

function App() {
  return <p>Buka sampai 21.00</p>;
}

createRoot(document.getElementById("root")).render(<App />);
```
= tunggu(50).then(() => teks("#root p")) ==> "Buka sampai 21.00" :: Isi App tampil di halaman
* Fungsi yang diimpor di baris pertama.
* Id elemennya sama dengan `div` di `index.html`.
## rx-komponen | Komponen pertamamu | Fungsi berawalan huruf besar yang mengembalikan tampilan. | 9 | your-first-component,understanding-your-ui-as-a-tree
Komponen adalah **fungsi JavaScript yang mengembalikan JSX**. JSX adalah tulisan mirip HTML di dalam JavaScript.
```react
function Kartu() {
  return (
    <section>
      <h2>Kopi susu</h2>
      <p>Rp18.000</p>
    </section>
  );
}

export default function App() {
  return (
    <main>
      <h1>Kedai Sabrina</h1>
      <Kartu />
      <Kartu />
    </main>
  );
}
```
`Kartu` ditulis sekali dan dipakai dua kali.
### Tiga aturan komponen
1. Namanya diawali **huruf besar**: `Kartu`, bukan `kartu`.
2. Fungsinya mengembalikan tampilan.
3. Dipakai dengan tag: `<Kartu />`.
### Mengapa harus huruf besar?
React membedakannya dari awal hurufnya. `<section>` dianggap elemen HTML, sedangkan `<Kartu>` dianggap komponen buatanmu.
### Tanda kurung setelah return
Kalau tampilannya lebih dari satu baris, bungkus dengan tanda kurung. Tanpa kurung, JavaScript menganggap `return` sudah selesai di baris itu, dan sisanya tidak pernah dibaca.
```banding jsx
return
  <p>Tidak tampil</p>;
---
return (
  <p>Tampil</p>
);
---
JavaScript menambahkan titik koma otomatis setelah `return` yang berdiri sendiri.
```
### Jangan membuat komponen di dalam komponen
```banding jsx
function App() {
  function Kartu() {
    return <p>Kopi</p>;
  }
  return <Kartu />;
}
---
function Kartu() {
  return <p>Kopi</p>;
}
function App() {
  return <Kartu />;
}
---
Kalau ditulis di dalam, `Kartu` dibuat ulang setiap kali `App` diperbarui. Isian dan data di dalamnya hilang.
```
### Pohon komponen
Komponen yang memakai komponen lain disebut **induk**. Yang dipakai disebut **anak**. Susunannya membentuk pohon:
```text
App
├── Kartu
└── Kartu
```
Istilah induk dan anak dipakai terus di materi berikutnya, karena data mengalir dari induk ke anak.
> Pasang ekstensi **React Developer Tools** di Chrome, Edge, atau Firefox. Tab Components menampilkan pohon ini beserta datanya.
! Halaman kosong tanpa pesan apa pun | Komponen mengembalikan `undefined`, dan React menampilkannya sebagai kosong. | `return` berdiri sendiri di satu baris, atau lupa ditulis. | Buka tanda kurung di baris yang sama: `return (`.
?? rx-komponen-buat | tulis | Membuat komponen Sapaan | 20
Buat komponen `Sapaan` yang menampilkan `<p>Selamat pagi</p>`, lalu tampilkan **dua kali** di dalam `App`.
```start
// Tulis komponen Sapaan di sini

export default function App() {
  return (
    <main>
    </main>
  );
}
```
```solve
function Sapaan() {
  return <p>Selamat pagi</p>;
}

export default function App() {
  return (
    <main>
      <Sapaan />
      <Sapaan />
    </main>
  );
}
```
= daftar("main p") ==> ["Selamat pagi", "Selamat pagi"] :: Sapaan tampil dua kali
~ function Sapaan :: Ada komponen bernama Sapaan
* Bentuknya sama dengan `Kartu` di materi.
* Pakai dengan `<Sapaan />`.
?? rx-komponen-kecil | perbaiki | Komponen yang tidak dikenali | 15
Halamannya kosong. Perbaiki nama komponennya.
```start
function menu() {
  return <li>Kopi susu</li>;
}

export default function App() {
  return (
    <ul>
      <menu />
    </ul>
  );
}
```
```solve
function Menu() {
  return <li>Kopi susu</li>;
}

export default function App() {
  return (
    <ul>
      <Menu />
    </ul>
  );
}
```
= teks("ul li") ==> "Kopi susu" :: Isi menu tampil
* Nama komponen diawali huruf besar, di fungsinya dan di tagnya.
## rx-impor | Satu komponen, satu file | Memecah kode dengan import dan export. | 8 | importing-and-exporting-components,vite-features
Saat aplikasi bertambah, semua komponen di satu file jadi sulit dicari. Pindahkan ke file sendiri.
### Mengekspor
```jsx
// src/Kartu.jsx
export default function Kartu() {
  return <p>Kopi susu</p>;
}
```
### Mengimpor
```jsx
// src/App.jsx
import Kartu from "./Kartu.jsx";

export default function App() {
  return <Kartu />;
}
```
`./` berarti folder yang sama. `../` berarti naik satu folder. Tanpa titik di depan, seperti `"react"`, Vite mencarinya di `node_modules`.
### Default atau bernama?
: Default :: `export default function Kartu()`, diimpor dengan `import Kartu from "./Kartu.jsx"`. Satu file hanya boleh satu.
: Bernama :: `export function Kartu()`, diimpor dengan `import { Kartu } from "./Kartu.jsx"`. Boleh banyak.
Pilih salah satu untuk seluruh tim. Yang penting konsisten.
### Beberapa komponen dalam satu file
```jsx
// src/Tombol.jsx
export function TombolUtama() {
  return <button className="utama">Pesan</button>;
}
export function TombolBiasa() {
  return <button>Batal</button>;
}
```
```jsx
import { TombolUtama, TombolBiasa } from "./Tombol.jsx";
```
### Susunan folder untuk pemula
```text
src/
├── main.jsx
├── App.jsx
├── components/
│   ├── Kartu.jsx
│   └── Tombol.jsx
└── data/
    └── menu.js
```
React tidak mengatur susunan folder. Mulai dari yang sederhana, lalu pecah saat file terasa penuh.
### Penulisan nama file
- Nama file komponen sama dengan nama komponennya: `Kartu.jsx`.
- File berisi JSX memakai akhiran `.jsx`. Vite menolak JSX di file `.js`.
- Besar kecil huruf harus sama persis. `./kartu.jsx` bisa jalan di Windows tetapi gagal di server Linux.
! Failed to resolve import "./Kartu" from "src/App.jsx". Does the file exist? | Vite tidak menemukan filenya. | Nama, folder, atau besar kecil hurufnya berbeda. | Samakan alamatnya dengan nama file yang sebenarnya.
! Element type is invalid: expected a string (for built-in components) or a class/function (for composite components) but got: undefined. | Komponen yang diimpor ternyata kosong. | Ekspor default diimpor dengan kurung kurawal, atau sebaliknya. | Sesuaikan cara mengimpor dengan cara mengekspornya.
?? rx-impor-cara | perbaiki | Impor yang tertukar | 20
File `Kartu.jsx` memakai `export default`, sedangkan `Tombol.jsx` memakai `export function TombolUtama`. Perbaiki kedua baris impor.
```start
import { Kartu } from "./Kartu.jsx";
import TombolUtama from "./Tombol.jsx";

export default function App() {
  return (
    <main>
      <Kartu />
      <TombolUtama />
    </main>
  );
}
```
```solve
import Kartu from "./Kartu.jsx";
import { TombolUtama } from "./Tombol.jsx";

export default function App() {
  return (
    <main>
      <Kartu />
      <TombolUtama />
    </main>
  );
}
```
~ import Kartu from "./Kartu.jsx" :: Kartu diimpor sebagai default
~ import { TombolUtama } from "./Tombol.jsx" :: TombolUtama diimpor dengan namanya
* Ekspor default diimpor tanpa kurung kurawal.
* Ekspor bernama memakai kurung kurawal.
