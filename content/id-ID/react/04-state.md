# Mengelola state
## rx-pikir | Berpikir dengan cara React | Lima langkah dari gambar ke aplikasi. | 13 | thinking-in-react,rx-learn
Kamu punya gambar rancangan dan data. Dari mana mulainya? Dokumentasi React menyarankan lima langkah.
Contohnya halaman menu dengan kotak pencarian dan pilihan “hanya yang tersedia”.
### Langkah 1: pecah menjadi komponen
Lingkari setiap bagian di gambar dan beri nama. Satu komponen sebaiknya mengurus satu hal.
```text
HalamanMenu
├── KotakCari
└── TabelMenu
    └── BarisMenu
```
### Langkah 2: buat versi diam
Tampilkan datanya dengan props saja, tanpa state dan tanpa interaksi. Bagian ini banyak mengetik tetapi sedikit berpikir.
### Langkah 3: cari state yang paling sedikit
Tanyakan untuk setiap data:
1. Apakah nilainya tetap? Berarti bukan state.
2. Apakah diberikan induk lewat props? Bukan state.
3. Apakah bisa dihitung dari props atau state lain? Bukan state.
Di contoh ini: daftar menu berasal dari props. Hasil saringan bisa dihitung. Yang tersisa hanya **kata pencarian** dan **pilihan centang**.
### Langkah 4: tentukan pemilik state
Cari semua komponen yang memakainya, lalu taruh di induk terdekat yang sama. `KotakCari` menampilkannya dan `TabelMenu` menyaring dengannya. Induk bersamanya adalah `HalamanMenu`.
### Langkah 5: alirkan perubahan ke atas
Induk memberikan fungsi `onUbah`, dan anak memanggilnya saat pengguna mengetik.
### Hasilnya
```react
import { useState } from "react";

const MENU = [
  { id: 1, nama: "Kopi susu", harga: 18000, stok: 12 },
  { id: 2, nama: "Kopi hitam", harga: 12000, stok: 0 },
  { id: 3, nama: "Teh melati", harga: 10000, stok: 7 },
];

function KotakCari({ kata, onKata, tersedia, onTersedia }) {
  return (
    <form>
      <input aria-label="Cari menu" placeholder="Cari menu" value={kata} onChange={(e) => onKata(e.target.value)} />
      <br />
      <label>
        <input type="checkbox" checked={tersedia} onChange={(e) => onTersedia(e.target.checked)} /> Hanya yang tersedia
      </label>
    </form>
  );
}

function BarisMenu({ menu }) {
  return (
    <tr>
      <td>{menu.stok === 0 ? <s>{menu.nama}</s> : menu.nama}</td>
      <td>Rp{menu.harga.toLocaleString("id-ID")}</td>
    </tr>
  );
}

function TabelMenu({ menu }) {
  if (menu.length === 0) return <p>Tidak ada menu yang cocok.</p>;
  return (
    <table>
      <tbody>{menu.map((x) => <BarisMenu key={x.id} menu={x} />)}</tbody>
    </table>
  );
}

export default function HalamanMenu() {
  const [kata, setKata] = useState("");
  const [tersedia, setTersedia] = useState(false);
  const cocok = MENU.filter((x) =>
    x.nama.toLowerCase().includes(kata.toLowerCase()) && (!tersedia || x.stok > 0)
  );
  return (
    <>
      <KotakCari kata={kata} onKata={setKata} tersedia={tersedia} onTersedia={setTersedia} />
      <TabelMenu menu={cocok} />
    </>
  );
}
---
td { padding: 6px 16px 6px 0; }
```
### Arah data
Data mengalir **satu arah**: dari induk ke anak lewat props. Permintaan perubahan naik lewat fungsi. Karena itu, kalau ada yang salah, kamu bisa menelusurinya dari atas.
?? rx-pikir-saring | isi | Menyaring tanpa state tambahan | 25
Tampilkan hanya nama yang mengandung `kata`. Hasilnya dihitung, bukan disimpan di state.
```start
import { useState } from "react";

const NAMA = ["Kopi", "Teh", "Kopi susu"];

export default function App() {
  const [kata, setKata] = useState("");
  const cocok = NAMA.___((x) => x.toLowerCase().includes(___));
  return (
    <>
      <input aria-label="Cari" value={kata} onChange={(e) => setKata(e.target.value)} />
      <ul>{cocok.map((x) => <li key={x}>{x}</li>)}</ul>
    </>
  );
}
```
```solve
import { useState } from "react";

const NAMA = ["Kopi", "Teh", "Kopi susu"];

export default function App() {
  const [kata, setKata] = useState("");
  const cocok = NAMA.filter((x) => x.toLowerCase().includes(kata.toLowerCase()));
  return (
    <>
      <input aria-label="Cari" value={kata} onChange={(e) => setKata(e.target.value)} />
      <ul>{cocok.map((x) => <li key={x}>{x}</li>)}</ul>
    </>
  );
}
```
= jumlah("li") ==> 3 :: Awalnya semua tampil
= isi("input", "KOPI").then(() => daftar("li")) ==> ["Kopi", "Kopi susu"] :: Pencarian tidak membedakan huruf besar
* `filter` menyimpan yang cocok.
* Ubah `kata` menjadi huruf kecil juga.
## rx-bentuk | Menyusun bentuk state | Lima prinsip supaya data tidak bertentangan. | 10 | choosing-the-state-structure
State yang disusun buruk menjadi sumber kesalahan. Ada lima prinsip.
### 1. Gabungkan yang selalu berubah bersama
```banding jsx
const [x, setX] = useState(0);
const [y, setY] = useState(0);
---
const [posisi, setPosisi] = useState({ x: 0, y: 0 });
---
Kalau dua nilai selalu berubah bersama, satu objek mencegahmu lupa mengubah salah satunya.
```
### 2. Hindari keadaan yang mustahil
```banding jsx
const [memuat, setMemuat] = useState(false);
const [gagal, setGagal] = useState(false);
const [berhasil, setBerhasil] = useState(false);
---
const [status, setStatus] = useState("diam");
// "diam" | "memuat" | "gagal" | "berhasil"
---
Tiga nilai benar/salah menghasilkan 8 kombinasi, misalnya memuat sekaligus gagal. Satu `status` hanya punya 4.
```
### 3. Jangan menyimpan yang bisa dihitung
```react
import { useState } from "react";

export default function App() {
  const [depan, setDepan] = useState("Sabrina");
  const [belakang, setBelakang] = useState("Putri");
  const lengkap = `${depan} ${belakang}`;
  return (
    <>
      <input aria-label="Nama depan" value={depan} onChange={(e) => setDepan(e.target.value)} />{" "}
      <input aria-label="Nama belakang" value={belakang} onChange={(e) => setBelakang(e.target.value)} />
      <p>{lengkap}, {lengkap.length} huruf</p>
    </>
  );
}
```
Kalau `lengkap` disimpan di state sendiri, ada dua tempat yang harus diubah setiap kali.
### 4. Jangan menyimpan data yang sama dua kali
Simpan **id** yang dipilih, bukan salinan objeknya.
```react
import { useState } from "react";

export default function App() {
  const [menu, setMenu] = useState([{ id: 1, nama: "Kopi" }, { id: 2, nama: "Teh" }]);
  const [idPilih, setIdPilih] = useState(1);
  const pilihan = menu.find((x) => x.id === idPilih);
  return (
    <>
      {menu.map((x) => (
        <p key={x.id}>
          <input aria-label={`Nama ${x.id}`} value={x.nama} onChange={(e) => setMenu(menu.map((m) => (m.id === x.id ? { ...m, nama: e.target.value } : m)))} />{" "}
          <button onClick={() => setIdPilih(x.id)}>Pilih</button>
        </p>
      ))}
      <p>Dipilih: {pilihan.nama}</p>
    </>
  );
}
```
Ubah nama yang sedang dipilih. Tulisan di bawahnya ikut berubah. Kalau yang disimpan salinan objeknya, tulisannya tertinggal.
### 5. Hindari data yang terlalu dalam
Data berlapis menyulitkan perubahan. Ratakan seperti tabel database: simpan `id` yang menunjuk ke data lain.
```js
// Sulit diubah
const kota = { nama: "Bandung", kedai: [{ nama: "Sabrina", menu: [{ nama: "Kopi" }] }] };

// Lebih mudah
const kedai = { 1: { nama: "Sabrina", menuId: [10, 11] } };
const menu = { 10: { nama: "Kopi" }, 11: { nama: "Teh" } };
```
### Jangan menyalin props ke state
`useState(warna)` hanya memakai `warna` saat pertama tampil. Kalau induk mengirim warna baru, state-nya tetap yang lama. Pakai props-nya langsung.
?? rx-bentuk-hitung | perbaiki | Total yang ketinggalan | 25
`total` disimpan di state dan tidak ikut berubah. Jadikan nilai yang dihitung.
```start
import { useState } from "react";

export default function App() {
  const [jumlah, setJumlah] = useState(1);
  const [total, setTotal] = useState(18000);
  return (
    <>
      <button onClick={() => setJumlah(jumlah + 1)}>Tambah</button>
      <p>{jumlah} gelas, total {total}</p>
    </>
  );
}
```
```solve
import { useState } from "react";

export default function App() {
  const [jumlah, setJumlah] = useState(1);
  const total = jumlah * 18000;
  return (
    <>
      <button onClick={() => setJumlah(jumlah + 1)}>Tambah</button>
      <p>{jumlah} gelas, total {total}</p>
    </>
  );
}
```
= klik("button").then(() => teks("p")) ==> "2 gelas, total 36000" :: Total mengikuti jumlah
!~ setTotal :: Tidak ada state untuk total
* Hapus state `total`, lalu tulis `const total = ...`.
## rx-angkat | Berbagi state antar komponen | Mengangkat state ke induk. | 9 | sharing-state-between-components,rx-learn
Dua komponen harus menampilkan data yang sama? Pindahkan state ke **induk terdekat** yang memiliki keduanya. Ini disebut mengangkat state.
### Sebelum: masing-masing punya state
```react
import { useState } from "react";

function Panel({ judul, children }) {
  const [buka, setBuka] = useState(false);
  return (
    <section>
      <button onClick={() => setBuka(!buka)} aria-expanded={buka}>{judul}</button>
      {buka && <p>{children}</p>}
    </section>
  );
}

export default function App() {
  return (
    <>
      <Panel judul="Jam buka">08.00 sampai 21.00</Panel>
      <Panel judul="Alamat">Jalan Braga 10</Panel>
    </>
  );
}
```
Kedua panel bisa terbuka bersamaan, karena tidak saling tahu.
### Sesudah: induk yang memutuskan
```react
import { useState } from "react";

function Panel({ judul, buka, onBuka, children }) {
  return (
    <section>
      <button onClick={onBuka} aria-expanded={buka}>{judul}</button>
      {buka && <p>{children}</p>}
    </section>
  );
}

export default function App() {
  const [aktif, setAktif] = useState(0);
  return (
    <>
      <Panel judul="Jam buka" buka={aktif === 0} onBuka={() => setAktif(0)}>08.00 sampai 21.00</Panel>
      <Panel judul="Alamat" buka={aktif === 1} onBuka={() => setAktif(1)}>Jalan Braga 10</Panel>
    </>
  );
}
```
### Tiga langkahnya
1. Hapus state dari anak.
2. Terima nilainya lewat props.
3. Buat state di induk, lalu kirim nilai dan fungsi pengubahnya ke bawah.
### Satu data, satu pemilik
Untuk setiap data, ada tepat satu komponen yang memilikinya. Komponen lain menerimanya lewat props. Prinsip ini disebut *single source of truth*.
### Jangan mengangkat terlalu tinggi
Taruh state serendah mungkin. Kalau isian pencarian hanya dipakai satu halaman, tidak perlu disimpan di `App`. State yang terlalu tinggi membuat banyak komponen dirender tanpa perlu.
?? rx-angkat-suhu | perbaiki | Dua tombol, satu angka | 30
Kedua tombol harus menampilkan angka yang sama. Angkat state-nya ke `App`.
```start
import { useState } from "react";

function Tombol() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}

export default function App() {
  return (
    <>
      <Tombol />
      <Tombol />
    </>
  );
}
```
```solve
import { useState } from "react";

function Tombol({ n, onTambah }) {
  return <button onClick={onTambah}>{n}</button>;
}

export default function App() {
  const [n, setN] = useState(0);
  const tambah = () => setN(n + 1);
  return (
    <>
      <Tombol n={n} onTambah={tambah} />
      <Tombol n={n} onTambah={tambah} />
    </>
  );
}
```
= klik("button").then(() => daftar("button")) ==> ["1", "1"] :: Kedua tombol menampilkan angka yang sama
* Pindahkan `useState` ke `App`.
* Kirim `n` dan fungsi `onTambah` lewat props.
## rx-ulang | Mempertahankan dan mengulang state | Posisi di pohon dan key. | 9 | preserving-and-resetting-state
State tidak disimpan di dalam fungsi komponen, melainkan oleh React, menurut **posisi komponen di pohon**.
### Posisi sama, state bertahan
```react
import { useState } from "react";

function Obrolan({ nama }) {
  const [pesan, setPesan] = useState("");
  return (
    <>
      <p>Kepada {nama}</p>
      <input aria-label="Pesan" value={pesan} onChange={(e) => setPesan(e.target.value)} placeholder="Tulis pesan" />
    </>
  );
}

export default function App() {
  const [nama, setNama] = useState("Sabrina");
  return (
    <>
      <button onClick={() => setNama("Sabrina")}>Sabrina</button> <button onClick={() => setNama("Raihan")}>Raihan</button>
      <Obrolan nama={nama} />
    </>
  );
}
```
Ketik pesan, lalu ganti orang. Pesannya ikut terbawa dan bisa salah kirim. Bagi React, itu tetap `Obrolan` yang sama di tempat yang sama.
### Mengulang dengan key
Ubah satu baris: beri `key` yang berbeda untuk setiap orang.
```react
import { useState } from "react";

function Obrolan({ nama }) {
  const [pesan, setPesan] = useState("");
  return (
    <>
      <p>Kepada {nama}</p>
      <input aria-label="Pesan" value={pesan} onChange={(e) => setPesan(e.target.value)} placeholder="Tulis pesan" />
    </>
  );
}

export default function App() {
  const [nama, setNama] = useState("Sabrina");
  return (
    <>
      <button onClick={() => setNama("Sabrina")}>Sabrina</button> <button onClick={() => setNama("Raihan")}>Raihan</button>
      <Obrolan key={nama} nama={nama} />
    </>
  );
}
```
Sekarang React menganggapnya komponen berbeda. State dibuang dan dimulai dari awal.
### Kapan state hilang?
: Komponen tidak lagi ditampilkan :: Hilang.
: Diganti komponen jenis lain di posisi yang sama :: Hilang, termasuk semua anaknya.
: key berubah :: Hilang.
: Komponen sama, posisi sama, props berubah :: **Bertahan**.
### Mengosongkan formulir setelah disimpan
Cara paling mudah: simpan nomor di induk, pakai sebagai `key`, lalu naikkan nomornya. Semua kolom kembali ke awal sekaligus.
```jsx
const [ke, setKe] = useState(0);
<FormPesanan key={ke} onSelesai={() => setKe(ke + 1)} />
```
### Kalau justru ingin menyimpannya
- Simpan state di induk, karena induknya tidak hilang.
- Sembunyikan dengan `<Activity>`, dibahas di bab React modern.
- Simpan di `localStorage`, supaya tetap ada walaupun halaman ditutup.
?? rx-ulang-kunci | isi | Catatan setiap meja | 20
Catatan harus kosong lagi saat berpindah meja. Tambahkan satu props di `Catatan`.
```start
import { useState } from "react";

function Catatan() {
  return <input aria-label="Catatan" />;
}

export default function App() {
  const [meja, setMeja] = useState(1);
  return (
    <>
      <button onClick={() => setMeja(meja + 1)}>Meja {meja}</button>
      <Catatan ___ />
    </>
  );
}
```
```solve
import { useState } from "react";

function Catatan() {
  return <input aria-label="Catatan" />;
}

export default function App() {
  const [meja, setMeja] = useState(1);
  return (
    <>
      <button onClick={() => setMeja(meja + 1)}>Meja {meja}</button>
      <Catatan key={meja} />
    </>
  );
}
```
= isi("input", "tanpa gula").then(() => klik("button")).then(() => document.querySelector("input").value) ==> "" :: Catatan kosong di meja berikutnya
* React membedakan komponen lewat `key`.
## rx-reducer | useReducer untuk perubahan yang rumit | Semua aturan perubahan di satu tempat. | 11 | extracting-state-logic-into-a-reducer,useReducer
Kalau satu state diubah dari banyak penangan, aturannya tersebar. **Reducer** mengumpulkannya dalam satu fungsi.
Bayangkan kasir. Kamu tidak mengubah isi mesin kasir sendiri, tetapi berkata “tambah kopi” atau “batalkan teh”. Kasir yang tahu cara mencatatnya.
```react
import { useReducer } from "react";

function aturKeranjang(isi, aksi) {
  switch (aksi.type) {
    case "tambah": {
      const ada = isi.find((x) => x.nama === aksi.nama);
      if (ada) return isi.map((x) => (x === ada ? { ...x, jumlah: x.jumlah + 1 } : x));
      return [...isi, { nama: aksi.nama, jumlah: 1 }];
    }
    case "hapus":
      return isi.filter((x) => x.nama !== aksi.nama);
    case "kosongkan":
      return [];
    default:
      throw new Error("Aksi tidak dikenal: " + aksi.type);
  }
}

export default function App() {
  const [isi, kirim] = useReducer(aturKeranjang, []);
  return (
    <>
      {["Kopi", "Teh"].map((nama) => (
        <button key={nama} onClick={() => kirim({ type: "tambah", nama })}>+ {nama}</button>
      ))}
      <button onClick={() => kirim({ type: "kosongkan" })}>Kosongkan</button>
      <ul>
        {isi.map((x) => (
          <li key={x.nama}>
            {x.nama} x {x.jumlah} <button onClick={() => kirim({ type: "hapus", nama: x.nama })}>Hapus</button>
          </li>
        ))}
      </ul>
    </>
  );
}
```
### Bagian-bagiannya
: Aksi :: Objek yang menjelaskan **apa yang terjadi**, misalnya `{ type: "tambah", nama: "Kopi" }`.
: Reducer :: Fungsi `(state, aksi)` yang mengembalikan state berikutnya.
: useReducer(reducer, awal) :: Mengembalikan state dan fungsi pengirim aksi, biasanya bernama `dispatch`.
### Aturan reducer
1. Harus murni: tidak mengambil data, tidak memakai angka acak, tidak mengubah state lama.
2. Kembalikan state baru, atau state lama kalau tidak ada perubahan.
3. Satu aksi untuk satu kejadian pengguna. `formulir_dikosongkan` lebih baik daripada lima aksi untuk lima kolom.
4. Lempar error untuk aksi yang tidak dikenal, supaya salah ketik cepat ketahuan.
### Mudah diuji
Reducer hanyalah fungsi biasa, bisa dicoba tanpa React.
```run
function aturan(jumlah, aksi) {
  if (aksi.type === "naik") return jumlah + 1;
  if (aksi.type === "turun") return Math.max(0, jumlah - 1);
  return jumlah;
}
const aksi = [{ type: "naik" }, { type: "naik" }, { type: "turun" }];
console.log(aksi.reduce(aturan, 0));
```
Dari sinilah namanya berasal: `reduce` menggabungkan banyak aksi menjadi satu hasil akhir.
### useState atau useReducer?
: useState :: Data sederhana dan sedikit perubahan. Lebih pendek.
: useReducer :: Banyak jenis perubahan, atau beberapa nilai yang harus berubah bersama.
Keduanya bisa dicampur dalam satu komponen, dan mudah dipindahkan dari satu ke yang lain.
?? rx-reducer-lampu | tulis | Aturan stok | 30
Lengkapi reducer: `jual` mengurangi 1 tetapi tidak boleh di bawah 0, `isi` menambah sebanyak `aksi.jumlah`.
```start
import { useReducer } from "react";

export function aturStok(stok, aksi) {
  return stok;
}

export default function App() {
  const [stok, kirim] = useReducer(aturStok, 1);
  return (
    <>
      <p>{stok}</p>
      <button onClick={() => kirim({ type: "jual" })}>Jual</button>
      <button onClick={() => kirim({ type: "isi", jumlah: 10 })}>Isi</button>
    </>
  );
}
```
```solve
import { useReducer } from "react";

export function aturStok(stok, aksi) {
  if (aksi.type === "jual") return Math.max(0, stok - 1);
  if (aksi.type === "isi") return stok + aksi.jumlah;
  return stok;
}

export default function App() {
  const [stok, kirim] = useReducer(aturStok, 1);
  return (
    <>
      <p>{stok}</p>
      <button onClick={() => kirim({ type: "jual" })}>Jual</button>
      <button onClick={() => kirim({ type: "isi", jumlah: 10 })}>Isi</button>
    </>
  );
}
```
= exports.aturStok(0, { type: "jual" }) ==> 0 :: Stok tidak menjadi minus
= klik("=Jual", 2).then(() => klik("=Isi")).then(() => teks("p")) ==> "10" :: Jual dua kali lalu isi 10
* `Math.max(0, stok - 1)` mencegah nilai minus.
* Bedakan aksinya dengan `aksi.type`.
## rx-context | Context: data untuk banyak komponen | Tanpa meneruskan props satu per satu. | 11 | passing-data-deeply-with-context,useContext,createContext,react-19
Nama pengguna dibutuhkan di tombol yang letaknya lima lapis di dalam. Meneruskannya lewat semua lapisan melelahkan. Kebiasaan itu disebut *prop drilling*. **Context** membuat data bisa dibaca langsung oleh komponen mana pun di bawahnya.
```react
import { createContext, useContext, useState } from "react";

const TemaContext = createContext("terang");

function Tombol({ children, ...sisa }) {
  const tema = useContext(TemaContext);
  return <button className={tema} {...sisa}>{children}</button>;
}

function Bilah() {
  return <nav><Tombol>Menu</Tombol> <Tombol>Keranjang</Tombol></nav>;
}

export default function App() {
  const [tema, setTema] = useState("terang");
  return (
    <TemaContext value={tema}>
      <Bilah />
      <p><Tombol onClick={() => setTema(tema === "terang" ? "gelap" : "terang")}>Tema: {tema}</Tombol></p>
    </TemaContext>
  );
}
---
button { padding: 8px 12px; border: 1px solid #999; border-radius: 8px; }
.terang { background: white; color: black; }
.gelap { background: #18181b; color: white; }
```
`Bilah` tidak tahu apa-apa soal tema, tetapi tombol di dalamnya tetap ikut berubah.
### Tiga langkah
1. **Buat**: `createContext(nilaiBawaan)`, di luar komponen.
2. **Sediakan**: bungkus bagian yang membutuhkannya dengan `<TemaContext value={...}>`.
3. **Baca**: `useContext(TemaContext)` di komponen mana pun di dalamnya.
> Sebelum React 19, penyedianya ditulis `<TemaContext.Provider value={...}>`. Cara itu masih berjalan, dan sering kamu temui di proyek lama.
### Penyedia terdekat yang menang
Komponen membaca nilai dari penyedia terdekat di atasnya. Kalau tidak ada, yang dipakai nilai bawaan dari `createContext`.
```react
import { createContext, useContext } from "react";

const Tingkat = createContext(1);

function Judul({ children }) {
  const tingkat = useContext(Tingkat);
  return <p style={{ fontSize: 26 - tingkat * 4, margin: 4 }}>Tingkat {tingkat}: {children}</p>;
}

function Bagian({ children }) {
  const tingkat = useContext(Tingkat);
  return <Tingkat value={tingkat + 1}>{children}</Tingkat>;
}

export default function App() {
  return (
    <>
      <Judul>Kedai</Judul>
      <Bagian>
        <Judul>Minuman</Judul>
        <Bagian><Judul>Kopi</Judul></Bagian>
      </Bagian>
    </>
  );
}
```
### Hook pembantu
Kalau datanya wajib ada, buat hook yang memberi pesan jelas saat penyedianya lupa dipasang.
```jsx
const PenggunaContext = createContext(null);

export function usePengguna() {
  const pengguna = useContext(PenggunaContext);
  if (!pengguna) throw new Error("usePengguna harus dipakai di dalam PenggunaContext");
  return pengguna;
}
```
### Kapan tidak perlu context?
- Datanya hanya melewati satu atau dua lapis. Props lebih jelas.
- Komponen perantaranya bisa menerima `children`, sehingga tidak perlu tahu datanya.
Cocok untuk context: tema, pengguna yang sedang masuk, bahasa, dan pengaturan.
### Semua pembaca ikut dirender
Saat `value` berubah, semua komponen yang membacanya dirender ulang. Jangan menaruh data yang berubah setiap ketikan di satu context besar. Pisahkan menurut kebutuhannya.
?? rx-context-nama | isi | Nama pengguna tanpa props | 25
Sediakan `Sabrina` lewat context, lalu baca di `Salam`.
```start
import { createContext, useContext } from "react";

const Pengguna = createContext("Tamu");

function Salam() {
  const nama = ___;
  return <p>Halo, {nama}</p>;
}

function Kepala() {
  return <header><Salam /></header>;
}

export default function App() {
  return (
    <Pengguna ___>
      <Kepala />
    </Pengguna>
  );
}
```
```solve
import { createContext, useContext } from "react";

const Pengguna = createContext("Tamu");

function Salam() {
  const nama = useContext(Pengguna);
  return <p>Halo, {nama}</p>;
}

function Kepala() {
  return <header><Salam /></header>;
}

export default function App() {
  return (
    <Pengguna value="Sabrina">
      <Kepala />
    </Pengguna>
  );
}
```
= teks("header p") ==> "Halo, Sabrina" :: Nama terbaca dari context
* Membaca memakai `useContext(Pengguna)`.
* Menyediakan memakai `value="Sabrina"`.
## rx-context-reducer | Menggabungkan context dan reducer | Penyimpanan data kecil tanpa pustaka. | 11 | scaling-up-with-reducer-and-context,useReducer
Reducer mengumpulkan aturan. Context menyebarkannya. Digabung, keduanya cukup untuk aplikasi menengah tanpa pustaka tambahan.
```react
import { createContext, useContext, useReducer } from "react";

const Isi = createContext(null);
const Kirim = createContext(null);

function atur(isi, aksi) {
  if (aksi.type === "tambah") return { ...isi, [aksi.nama]: (isi[aksi.nama] ?? 0) + 1 };
  if (aksi.type === "kosongkan") return {};
  throw new Error("Aksi tidak dikenal: " + aksi.type);
}

function PenyediaKeranjang({ children }) {
  const [isi, kirim] = useReducer(atur, {});
  return (
    <Isi value={isi}>
      <Kirim value={kirim}>{children}</Kirim>
    </Isi>
  );
}
const useKeranjang = () => useContext(Isi);
const useKirim = () => useContext(Kirim);

function TombolBeli({ nama }) {
  const kirim = useKirim();
  return <button onClick={() => kirim({ type: "tambah", nama })}>Beli {nama}</button>;
}

function Ringkasan() {
  const isi = useKeranjang();
  const kirim = useKirim();
  const jumlah = Object.values(isi).reduce((a, b) => a + b, 0);
  return (
    <p>
      {jumlah} barang {jumlah > 0 && <button onClick={() => kirim({ type: "kosongkan" })}>Kosongkan</button>}
    </p>
  );
}

export default function App() {
  return (
    <PenyediaKeranjang>
      <Ringkasan />
      <TombolBeli nama="kopi" /> <TombolBeli nama="teh" />
    </PenyediaKeranjang>
  );
}
```
### Mengapa dua context?
`TombolBeli` hanya butuh `kirim`, dan `kirim` tidak pernah berubah. Dengan memisahkannya, tombol tidak ikut dirender setiap isi keranjang berubah.
### Susunan filenya
```text
src/keranjang/
├── KeranjangContext.jsx   penyedia, reducer, dan hook
├── TombolBeli.jsx
└── Ringkasan.jsx
```
Komponen lain cukup mengimpor `useKeranjang` dan `useKirim`. Mereka tidak perlu tahu bahwa di dalamnya ada reducer.
### Kapan perlu pustaka?
Kalau banyak komponen membaca bagian kecil yang berbeda dan aplikasi terasa lambat, pustaka seperti **Zustand** lebih praktis. Dibahas di bab ekosistem.
Untuk data dari server, jangan memakai reducer. Pakai pustaka pengambil data seperti TanStack Query.
?? rx-context-reducer-lampu | perbaiki | Tombol yang tidak tersambung | 25
Tombolnya error karena `kirim` belum disediakan. Bungkus `children` dengan context yang benar.
```start
import { createContext, useContext, useReducer } from "react";

const Nilai = createContext(null);
const Kirim = createContext(null);

function Penyedia({ children }) {
  const [n, kirim] = useReducer((n, aksi) => (aksi === "naik" ? n + 1 : n), 0);
  return <Nilai value={n}>{children}</Nilai>;
}

function Tombol() {
  const n = useContext(Nilai);
  const kirim = useContext(Kirim);
  return <button onClick={() => kirim("naik")}>{n}</button>;
}

export default function App() {
  return <Penyedia><Tombol /></Penyedia>;
}
```
```solve
import { createContext, useContext, useReducer } from "react";

const Nilai = createContext(null);
const Kirim = createContext(null);

function Penyedia({ children }) {
  const [n, kirim] = useReducer((n, aksi) => (aksi === "naik" ? n + 1 : n), 0);
  return (
    <Nilai value={n}>
      <Kirim value={kirim}>{children}</Kirim>
    </Nilai>
  );
}

function Tombol() {
  const n = useContext(Nilai);
  const kirim = useContext(Kirim);
  return <button onClick={() => kirim("naik")}>{n}</button>;
}

export default function App() {
  return <Penyedia><Tombol /></Penyedia>;
}
```
= klik("button", 2).then(() => teks("button")) ==> "2" :: Tombol menaikkan angka
* Tambahkan `<Kirim value={kirim}>` di dalam `<Nilai>`.
