# Mulai dari sini
## rx-dasar | React dari nol | Komponen, props, state, daftar, dan formulir. | 30 | rx-learn,rx-jsx,rx-props,rx-state,rx-lists,rx-form,rx-effect,rx-create
**React** adalah pustaka JavaScript untuk membuat tampilan. Kamu tidak lagi menyuruh browser “ubah teks ini, hapus baris itu”. Kamu menulis **seperti apa tampilannya untuk data tertentu**, lalu React yang mengubah layar.
```banding js
hitung += 1;
document.querySelector("#angka").textContent = hitung;
document.querySelector("#kosong").hidden = hitung > 0;
---
setHitung(hitung + 1);
---
Tanpa React, kamu harus ingat setiap bagian layar yang memakai `hitung`. Dengan React, cukup ubah datanya.
```
> Sebelum lanjut, pastikan kamu paham fungsi, array `map`, destructuring, dan modul JavaScript. Semuanya dipakai terus di React.
### Membuat proyek
```bash
npm create vite@latest kedai -- --template react
cd kedai
npm install
npm run dev
```
Buka alamat yang muncul di terminal. File utamanya `src/App.jsx`, dan perubahan langsung terlihat setiap kali kamu menyimpan.
### Komponen
Komponen adalah **fungsi yang mengembalikan tampilan**. Namanya wajib diawali huruf besar.
```jsx
export default function App() {
  return (
    <main>
      <h1>Kedai Rani</h1>
      <p>Buka setiap hari</p>
    </main>
  );
}
```
```out
<main><h1>Kedai Rani</h1><p>Buka setiap hari</p></main>
```
Tulisan mirip HTML itu bernama **JSX**. Sebelum dijalankan, JSX diubah menjadi JavaScript biasa.
### Aturan JSX
: Satu pembungkus :: Setiap komponen mengembalikan satu elemen. Pakai `<>…</>` kalau tidak ingin menambah tag.
: Semua tag ditutup :: Tulis `<img />` dan `<br />`.
: className :: Pengganti `class`, karena `class` adalah kata khusus JavaScript.
: htmlFor :: Pengganti `for` pada label.
: { } :: Memasukkan nilai JavaScript.
```jsx
export default function App() {
  const nama = "Rani";
  const poin = 120;
  return (
    <>
      <p className="sapa">Halo, {nama}!</p>
      <p>{poin >= 100 ? "Anggota emas" : "Anggota biasa"}</p>
      {poin > 200 && <p>Dapat hadiah</p>}
    </>
  );
}
```
```out
<p class="sapa">Halo, Rani!</p><p>Anggota emas</p>
```
Di dalam kurung kurawal hanya boleh ada **nilai**, bukan perintah seperti `if` atau `for`. Untuk pilihan, pakai `? :` atau `&&`.
### Props: memberi data ke komponen
```jsx
function Menu({ nama, harga, habis = false }) {
  return (
    <li>
      {nama}, Rp{harga.toLocaleString("id-ID")}
      {habis && " (habis)"}
    </li>
  );
}

export default function App() {
  return (
    <ul>
      <Menu nama="Kopi" harga={18000} />
      <Menu nama="Roti" harga={12000} habis />
    </ul>
  );
}
```
```out
<ul><li>Kopi, Rp18.000</li><li>Roti, Rp12.000 (habis)</li></ul>
```
: nama="Kopi" :: Teks memakai tanda kutip.
: harga={18000} :: Selain teks memakai kurung kurawal.
: habis :: Sama dengan `habis={true}`.
: habis = false :: Nilai kalau tidak diberikan.
Props hanya boleh **dibaca**. Komponen tidak boleh mengubah props miliknya.
### Menampilkan daftar
```jsx
const daftar = [
  { id: 1, nama: "Kopi" },
  { id: 2, nama: "Teh" },
];

export default function App() {
  return (
    <ul>
      {daftar.map((m) => (
        <li key={m.id}>{m.nama}</li>
      ))}
    </ul>
  );
}
```
```out
<ul><li>Kopi</li><li>Teh</li></ul>
```
`key` membantu React mengenali baris yang sama saat daftar berubah. Pakai `id` dari data. Jangan memakai urutan array kalau barisnya bisa dihapus atau diurutkan, karena isian di dalamnya bisa tertukar.
### State: data yang berubah
```jsx
import { useState } from "react";

export default function App() {
  const [jumlah, setJumlah] = useState(0);
  return (
    <div>
      <p>{jumlah} gelas</p>
      <button onClick={() => setJumlah(jumlah + 1)}>Tambah</button>
    </div>
  );
}
```
```out
<div><p>0 gelas</p><button>Tambah</button></div>
```
1. `useState(0)` menyimpan nilai awal `0`.
2. `jumlah` adalah nilai sekarang, `setJumlah` untuk menggantinya.
3. Setelah `setJumlah` dipanggil, React menjalankan ulang komponen dan memperbarui layar.
Variabel biasa tidak cukup, karena nilainya hilang saat komponen dijalankan ulang, dan React tidak tahu kalau ia berubah.
### Jangan mengubah state langsung
```banding jsx
keranjang.push(menu);
setKeranjang(keranjang);
---
setKeranjang([...keranjang, menu]);
---
React membandingkan array lama dan baru. Kalau array-nya sama, React menganggap tidak ada perubahan.
```
: Menambah :: `[...daftar, baru]`
: Menghapus :: `daftar.filter((x) => x.id !== id)`
: Mengubah :: `daftar.map((x) => (x.id === id ? { ...x, jumlah: 2 } : x))`
: Mengubah objek :: `{ ...orang, nama: "Budi" }`
Kalau nilai baru bergantung pada nilai lama, pakai bentuk fungsi: `setJumlah((n) => n + 1)`. Bentuk ini benar walaupun dipanggil beberapa kali berturut-turut.
### Event
```banding jsx
<button onClick={hapus(3)}>Hapus</button>
---
<button onClick={() => hapus(3)}>Hapus</button>
---
Bentuk pertama langsung **menjalankan** `hapus` saat komponen digambar. Bentuk kedua memberikan fungsi yang dijalankan nanti.
```
### Formulir
```jsx
import { useState } from "react";

export default function App() {
  const [daftar, setDaftar] = useState(["Kopi"]);
  const [teks, setTeks] = useState("");

  function kirim(e) {
    e.preventDefault();
    const nama = teks.trim();
    if (!nama) return;
    setDaftar([...daftar, nama]);
    setTeks("");
  }

  return (
    <form onSubmit={kirim}>
      <label htmlFor="menu">Menu baru</label>
      <input id="menu" value={teks} onChange={(e) => setTeks(e.target.value)} />
      <button disabled={!teks.trim()}>Tambah</button>
      <ul>{daftar.map((nama) => <li key={nama}>{nama}</li>)}</ul>
    </form>
  );
}
```
```out
<form><label for="menu">Menu baru</label><input id="menu" value=""/><button disabled="">Tambah</button><ul><li>Kopi</li></ul></form>
```
`value` dan `onChange` selalu berpasangan. Isi kotak berasal dari state, dan setiap ketikan memperbarui state itu.
### State ditaruh di induk
Kalau dua komponen membutuhkan data yang sama, simpan datanya di **induk terdekat**, lalu kirim lewat props. Anak yang ingin mengubahnya menerima fungsi.
```jsx
import { useState } from "react";

function Tombol({ onTambah }) {
  return <button onClick={onTambah}>Tambah</button>;
}

function Total({ jumlah }) {
  return <strong>Total {jumlah}</strong>;
}

export default function App() {
  const [jumlah, setJumlah] = useState(2);
  return (
    <>
      <Tombol onTambah={() => setJumlah((n) => n + 1)} />
      <Total jumlah={jumlah} />
    </>
  );
}
```
```out
<button>Tambah</button><strong>Total 2</strong>
```
Data turun lewat props, dan kejadian naik lewat fungsi.
### Mengambil data dengan useEffect
`useEffect` menghubungkan komponen dengan sesuatu di luar React, misalnya server.
```jsx
import { useEffect, useState } from "react";

export default function DaftarMenu() {
  const [menu, setMenu] = useState(null);
  const [galat, setGalat] = useState("");

  useEffect(() => {
    const kendali = new AbortController();
    fetch("/api/menu", { signal: kendali.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Server menjawab ${res.status}`);
        return res.json();
      })
      .then(setMenu)
      .catch((e) => {
        if (e.name !== "AbortError") setGalat(e.message);
      });
    return () => kendali.abort();
  }, []);

  if (galat) return <p role="alert">{galat}</p>;
  if (!menu) return <p>Memuat…</p>;
  return <ul>{menu.map((m) => <li key={m.id}>{m.nama}</li>)}</ul>;
}
```
```out
<p>Memuat…</p>
```
: [] :: Dijalankan sekali saat komponen muncul.
: [kota] :: Dijalankan lagi setiap `kota` berubah.
: return () => … :: Pembersihan saat komponen hilang.
Saat pengembangan, React sengaja menjalankan efek dua kali untuk menguji pembersihannya. Ini tidak terjadi di versi jadi.
> Jangan memakai efek untuk menghitung sesuatu dari state. `const total = harga * jumlah` cukup ditulis langsung di dalam komponen.
### Aturan hooks
Fungsi yang diawali `use` disebut **hook**. Panggil hanya di bagian paling atas komponen, bukan di dalam `if`, perulangan, atau fungsi lain. React mengenali hook dari urutannya.
### Ringkasan
- Komponen adalah fungsi, props adalah masukannya, dan state adalah ingatannya.
- Ubah state dengan membuat nilai baru.
- Setiap baris daftar butuh `key` yang tetap.
- Setelah nyaman, lanjutkan ke React Router untuk halaman, dan Next.js untuk aplikasi lengkap.
! Objects are not valid as a React child | Sebuah objek ditaruh langsung di `{ }`. | Menulis `{menu}`. | Tampilkan bagiannya, misalnya `{menu.nama}`.
! Each child in a list should have a unique "key" prop | Baris daftar tidak punya tanda pengenal. | `map` tanpa `key`. | Tambahkan `key={item.id}` pada elemen terluar.
! Too many re-renders | Komponen terus menjalankan ulang dirinya. | `setJumlah(1)` dipanggil langsung saat menggambar. | Panggil di dalam event atau `useEffect`.
! Layar tidak berubah setelah menambah data | Array-nya masih yang lama. | Memakai `push`. | Buat array baru dengan `[...daftar, baru]`.
?? rx-dasar-komponen | tulis | Komponen pertamamu | 25 | jsx
Tulis komponen `Sapa` yang menerima props `nama` dan mengembalikan `<p>Halo, {nama}</p>`.
```solve
function Sapa({ nama }) {
  return <p>Halo, {nama}</p>;
}
```
~ function Sapa( { nama } ) :: Komponen Sapa menerima nama
~ return <p>Halo, {nama}</p> :: Mengembalikan paragraf berisi nama
* Bongkar props langsung di dalam kurung parameter.
?? rx-dasar-state | isi | Penghitung | 25 | jsx
Lengkapi penghitung. Pakai bentuk fungsi saat menambah.
```start
import { useState } from "react";

function Hitung() {
  const [n, setN] = ___(0);
  return <button ___={() => setN((n) => ___)}>{n}</button>;
}
```
```solve
import { useState } from "react";

function Hitung() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN((n) => n + 1)}>{n}</button>;
}
```
~ = useState(0) :: State dimulai dari 0
~ onClick={() => setN((n) => n + 1)} :: Bertambah saat ditekan
* Nama event di React memakai huruf besar di tengah.
?? rx-dasar-kunci | perbaiki | Daftar tanpa pengenal | 25 | jsx
React memberi peringatan tentang daftar ini. Tambahkan pengenal dari data.
```start
function Daftar({ menu }) {
  return <ul>{menu.map((m) => <li>{m.nama}</li>)}</ul>;
}
```
```solve
function Daftar({ menu }) {
  return <ul>{menu.map((m) => <li key={m.id}>{m.nama}</li>)}</ul>;
}
```
~ <li key={m.id}> :: Baris memakai id sebagai key
* Dipasang di elemen terluar di dalam `map`.
?? rx-dasar-ubah | tulis | Mengubah tanpa merusak | 40 | javascript
Tulis tiga fungsi yang mengembalikan array **baru**: `tambah(daftar, item)`, `hapus(daftar, id)`, dan `ubah(daftar, id, jumlah)`.
```solve
function tambah(daftar, item) {
  return [...daftar, item];
}
function hapus(daftar, id) {
  return daftar.filter((x) => x.id !== id);
}
function ubah(daftar, id, jumlah) {
  return daftar.map((x) => (x.id === id ? { ...x, jumlah } : x));
}
```
= (() => { const a = [{ id: 1, jumlah: 1 }]; const b = tambah(a, { id: 2, jumlah: 1 }); return [a.length, b.length]; })() ==> [1,2] :: Menambah tanpa mengubah array lama
= hapus([{ id: 1 }, { id: 2 }], 1) ==> [{"id":2}]
= (() => { const a = [{ id: 1, jumlah: 1 }]; const b = ubah(a, 1, 5); return [a[0].jumlah, b[0].jumlah]; })() ==> [1,5] :: Mengubah tanpa menyentuh objek lama
* `filter` dan `map` selalu menghasilkan array baru.
* Salin objeknya dengan `{ ...x }`.
?? rx-dasar-klik | perbaiki | Terhapus sebelum ditekan | 25 | jsx
Semua menu langsung terhapus begitu halaman dibuka. Perbaiki.
```start
<button onClick={hapus(menu.id)}>Hapus</button>
```
```solve
<button onClick={() => hapus(menu.id)}>Hapus</button>
```
~ onClick={() => hapus(menu.id)} :: Baru dijalankan saat ditekan
* Berikan fungsi, bukan hasil pemanggilannya.
