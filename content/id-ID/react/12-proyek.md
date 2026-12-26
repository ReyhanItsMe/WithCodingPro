# Proyek dan penutup
## rx-proyek-rencana | Proyek: kasir Kedai Sabrina | Merancang sebelum menulis kode. | 9 | thinking-in-react,choosing-the-state-structure
Kita membuat kasir sederhana: memilih menu, mengatur jumlah, lalu membayar. Semua yang dipakai sudah kamu pelajari.
### Langkah 1: tulis kebutuhannya
1. Menampilkan menu dengan harga, dan bisa dicari.
2. Menambah dan mengurangi isi keranjang.
3. Menghitung total dan kembalian.
4. Keranjang tetap ada setelah halaman dimuat ulang.
### Langkah 2: pecah menjadi komponen
```text
App
├── Pencarian
├── DaftarMenu
│   └── KartuMenu
└── Keranjang
    ├── BarisKeranjang
    └── FormulirBayar
```
### Langkah 3: temukan state yang benar-benar perlu
: Kata pencarian :: State. Berubah karena pengguna.
: Isi keranjang :: State. Cukup simpan `id` dan jumlahnya.
: Uang yang dibayar :: Isian formulir.
: Daftar menu :: Bukan state. Datanya tetap.
: Total dan kembalian :: Bukan state. Dihitung.
### Langkah 4: susun foldernya
```text
src/
├── main.jsx
├── App.jsx
├── data/menu.js
├── hook/useKeranjang.js
├── komponen/
│   ├── KartuMenu.jsx
│   └── Keranjang.jsx
└── bantu/rupiah.js
```
Kelompokkan menurut kegunaannya. Untuk aplikasi besar, kelompokkan menurut fitur, misalnya `fitur/keranjang/`, yang berisi komponen, hook, dan tesnya sekaligus. Jangan terlalu memikirkan susunan di awal, karena memindahkan file itu mudah.
### Langkah 5: mulai dari fungsi biasa
Perhitungan tidak butuh React. Tulis sebagai fungsi biasa, supaya mudah diuji.
```run
const MENU = [{ id: 1, nama: "Kopi susu", harga: 18000 }, { id: 2, nama: "Teh melati", harga: 10000 }];
const hitungTotal = (isi) => MENU.reduce((total, x) => total + x.harga * (isi[x.id] ?? 0), 0);

console.log(hitungTotal({}));
console.log(hitungTotal({ 1: 2, 2: 1 }));
```
?? rx-proyek-rencana-total | tulis | Fungsi kembalian | 25 | javascript
Tulis fungsi `kembalian(total, bayar)`. Kembalikan selisihnya, atau `null` kalau uangnya kurang.
```solve
function kembalian(total, bayar) {
  return bayar < total ? null : bayar - total;
}
```
= kembalian(46000, 50000) ==> 4000 :: Kembalian dihitung
= kembalian(46000, 40000) ==> null :: Uang kurang menghasilkan null
= kembalian(10000, 10000) ==> 0 :: Uang pas menghasilkan 0
* Bandingkan `bayar` dengan `total` lebih dulu.
## rx-proyek-menu | Langkah 1: daftar menu dan pencarian | Komponen, daftar, dan saringan. | 9 | thinking-in-react,rendering-lists,reacting-to-input-with-state
Mulai dari bagian yang terlihat: daftar menu yang bisa dicari.
```react
import { useState } from "react";

const MENU = [
  { id: 1, nama: "Kopi susu", harga: 18000 },
  { id: 2, nama: "Teh melati", harga: 10000 },
  { id: 3, nama: "Roti bakar", harga: 15000 },
  { id: 4, nama: "Kopi hitam", harga: 12000 },
];
const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");

function KartuMenu({ menu, onTambah }) {
  return (
    <li className="kartu">
      <span><strong>{menu.nama}</strong><br />{rupiah(menu.harga)}</span>
      <button type="button" aria-label={`Tambah ${menu.nama}`} onClick={() => onTambah(menu.id)}>+</button>
    </li>
  );
}

export default function App() {
  const [kata, setKata] = useState("");
  const tampil = MENU.filter((x) => x.nama.toLowerCase().includes(kata.trim().toLowerCase()));
  return (
    <main>
      <input type="search" aria-label="Cari menu" placeholder="Cari menu" value={kata} onChange={(e) => setKata(e.target.value)} />
      {tampil.length === 0 && <p>Tidak ada menu “{kata}”.</p>}
      <ul>{tampil.map((x) => <KartuMenu key={x.id} menu={x} onTambah={(id) => console.log("tambah", id)} />)}</ul>
    </main>
  );
}
---
ul { list-style: none; padding: 0; display: grid; gap: 8px; }
.kartu { display: flex; justify-content: space-between; align-items: center; border: 1px solid #d4d4d8; border-radius: 10px; padding: 10px 12px; }
.kartu button { width: 40px; height: 40px; border-radius: 999px; border: 0; background: #b91c1c; color: white; font-size: 20px; }
input { width: 100%; box-sizing: border-box; padding: 10px; }
```
### Yang perlu diperhatikan
- `tampil` dihitung saat render, bukan disimpan di state.
- Tampilan kosong ikut dibuat, supaya pengguna tahu pencariannya berjalan.
- `KartuMenu` tidak tahu apa yang terjadi setelah tombol ditekan. Ia hanya memberi tahu lewat `onTambah`.
- Setiap tombol `+` punya nama berbeda untuk pembaca layar.
?? rx-proyek-menu-cari | perbaiki | Pencarian yang terlalu ketat | 25
Mengetik `KOPI` tidak menemukan apa pun. Buat pencariannya mengabaikan huruf besar dan kecil.
```start
import { useState } from "react";

const MENU = ["Kopi susu", "Teh melati", "Kopi hitam"];

export default function App() {
  const [kata, setKata] = useState("");
  const tampil = MENU.filter((x) => x.includes(kata));
  return <><input aria-label="Cari" value={kata} onChange={(e) => setKata(e.target.value)} /><ul>{tampil.map((x) => <li key={x}>{x}</li>)}</ul></>;
}
```
```solve
import { useState } from "react";

const MENU = ["Kopi susu", "Teh melati", "Kopi hitam"];

export default function App() {
  const [kata, setKata] = useState("");
  const tampil = MENU.filter((x) => x.toLowerCase().includes(kata.toLowerCase()));
  return <><input aria-label="Cari" value={kata} onChange={(e) => setKata(e.target.value)} /><ul>{tampil.map((x) => <li key={x}>{x}</li>)}</ul></>;
}
```
= isi("input", "KOPI").then(() => jumlah("li")) ==> 2 :: Dua menu kopi ditemukan
= isi("input", "teh").then(() => teks("li")) ==> "Teh melati" :: Huruf kecil juga ditemukan
* Ubah kedua sisinya menjadi huruf kecil.
## rx-proyek-keranjang | Langkah 2: keranjang yang tersimpan | Reducer dan hook sendiri. | 10 | extracting-state-logic-into-a-reducer,reusing-logic-with-custom-hooks,useReducer
Keranjang punya beberapa cara berubah, jadi reducer cocok dipakai. Penyimpanannya disembunyikan di dalam hook `useKeranjang`.
```react
import { useEffect, useReducer } from "react";

const MENU = [{ id: 1, nama: "Kopi susu", harga: 18000 }, { id: 2, nama: "Teh melati", harga: 10000 }];
const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");

function atur(isi, aksi) {
  switch (aksi.type) {
    case "tambah":
      return { ...isi, [aksi.id]: (isi[aksi.id] ?? 0) + 1 };
    case "kurang": {
      const { [aksi.id]: jumlah = 0, ...sisa } = isi;
      return jumlah > 1 ? { ...sisa, [aksi.id]: jumlah - 1 } : sisa;
    }
    case "kosongkan":
      return {};
    default:
      throw new Error("Aksi tidak dikenal: " + aksi.type);
  }
}

function useKeranjang() {
  const [isi, kirim] = useReducer(atur, null, () => JSON.parse(localStorage.getItem("keranjang") ?? "{}"));
  useEffect(() => localStorage.setItem("keranjang", JSON.stringify(isi)), [isi]);
  const baris = MENU.filter((x) => isi[x.id]).map((x) => ({ ...x, jumlah: isi[x.id] }));
  const total = baris.reduce((a, x) => a + x.harga * x.jumlah, 0);
  return { baris, total, kirim };
}

export default function App() {
  const { baris, total, kirim } = useKeranjang();
  return (
    <main>
      <p>{MENU.map((x) => <button key={x.id} onClick={() => kirim({ type: "tambah", id: x.id })}>+ {x.nama}</button>)}</p>
      {baris.length === 0 ? <p>Keranjang masih kosong.</p> : (
        <>
          <ul>
            {baris.map((x) => (
              <li key={x.id}>{x.nama} × {x.jumlah} <button aria-label={`Kurangi ${x.nama}`} onClick={() => kirim({ type: "kurang", id: x.id })}>−</button></li>
            ))}
          </ul>
          <p><strong>Total {rupiah(total)}</strong> <button onClick={() => kirim({ type: "kosongkan" })}>Kosongkan</button></p>
        </>
      )}
    </main>
  );
}
```
### Bagian yang menarik
: { 1: 2, 2: 1 } :: Isi keranjang disimpan sebagai pasangan `id` dan jumlah. Harganya tetap diambil dari `MENU`, sehingga tidak ada harga lama yang tersimpan.
: const { [aksi.id]: jumlah, ...sisa } = isi :: Mengambil satu nilai, dan membuat objek baru tanpa nilai itu.
: useReducer(atur, null, fungsi) :: Fungsi ketiga hanya dijalankan sekali untuk membaca simpanan.
: return { baris, total, kirim } :: Komponen menerima data siap tampil dan tidak perlu tahu cara menyimpannya.
### Kalau simpanannya rusak
`JSON.parse` melempar error kalau isinya bukan JSON. Di aplikasi yang dipakai banyak orang, bungkus dengan `try/catch` lalu mulai dari keranjang kosong.
?? rx-proyek-keranjang-atur | isi | Mengurangi sampai habis | 30 | javascript
Lengkapi reducer: kurangi satu, dan hapus menunya kalau jumlahnya tinggal satu.
```start
function atur(isi, aksi) {
  if (aksi.type === "kurang") {
    const { [aksi.id]: jumlah = 0, ...sisa } = isi;
    return jumlah > ___ ? { ...___, [aksi.id]: jumlah - 1 } : ___;
  }
  return isi;
}
```
```solve
function atur(isi, aksi) {
  if (aksi.type === "kurang") {
    const { [aksi.id]: jumlah = 0, ...sisa } = isi;
    return jumlah > 1 ? { ...sisa, [aksi.id]: jumlah - 1 } : sisa;
  }
  return isi;
}
```
= atur({ 1: 3 }, { type: "kurang", id: 1 }) ==> {"1":2} :: Jumlah berkurang satu
= atur({ 1: 1, 2: 5 }, { type: "kurang", id: 1 }) ==> {"2":5} :: Menu yang habis dihapus
* `sisa` berisi semua menu selain yang dikurangi.
## rx-proyek-bayar | Langkah 3: pembayaran | Actions, pemeriksaan, dan pesan. | 9 | useActionState,form,mdn-aria
Pembayaran memakai Actions. Pemeriksaannya ada di fungsi action, dan hasilnya kembali sebagai objek.
```react
import { useActionState } from "react";

const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");
const tunggu = (ms) => new Promise((ok) => setTimeout(ok, ms));

function FormulirBayar({ total, onLunas }) {
  const [hasil, bayar, memproses] = useActionState(async (sebelumnya, data) => {
    const uang = Number(data.get("uang"));
    if (!Number.isFinite(uang) || uang <= 0) return { salah: "Tulis jumlah uang dalam angka.", uang: data.get("uang") };
    if (uang < total) return { salah: `Uangnya kurang ${rupiah(total - uang)}.`, uang };
    await tunggu(600);
    onLunas?.();
    return { kembalian: uang - total };
  }, {});
  return (
    <form action={bayar}>
      <p>Total <strong>{rupiah(total)}</strong></p>
      <label htmlFor="uang">Uang diterima</label>{" "}
      <input id="uang" name="uang" inputMode="numeric" defaultValue={hasil.uang} aria-invalid={Boolean(hasil.salah)} aria-describedby="pesan" />{" "}
      <button disabled={memproses}>{memproses ? "Memproses…" : "Bayar"}</button>
      <p id="pesan" role="status">
        {hasil.salah}
        {hasil.kembalian !== undefined && `Lunas. Kembalian ${rupiah(hasil.kembalian)}.`}
      </p>
    </form>
  );
}

export default function App() {
  return <FormulirBayar total={46000} onLunas={() => console.log("Keranjang dikosongkan")} />;
}
```
Coba bayar dengan 40000, lalu 50000.
### Mengapa disusun begini?
- `memproses` mencegah pembayaran terkirim dua kali.
- Pesan kesalahan menyebutkan **berapa** kurangnya, bukan hanya “salah”.
- Isian dikembalikan sebagai `defaultValue`, supaya tidak perlu diketik ulang.
- `inputMode="numeric"` memunculkan papan angka di HP.
- `FormulirBayar` tidak mengurus keranjang. Induknya yang mengosongkan lewat `onLunas`.
> Untuk pembayaran sungguhan, total harus dihitung ulang di server. Angka yang dikirim browser bisa diubah siapa pun.
?? rx-proyek-bayar-kurang | tulis | Memeriksa uang | 30
Lengkapi `periksa`: kembalikan `"Kurang"` kalau uangnya kurang dari 10000, selain itu `"Lunas"`.
```start
import { useActionState } from "react";

function periksa(sebelumnya, data) {
  // Tulis pemeriksaannya di sini
}

export default function App() {
  const [hasil, kirim] = useActionState(periksa, "");
  return <form action={kirim}><input name="uang" aria-label="Uang" /><button>Bayar</button><p>{hasil}</p></form>;
}
```
```solve
import { useActionState } from "react";

function periksa(sebelumnya, data) {
  return Number(data.get("uang")) < 10000 ? "Kurang" : "Lunas";
}

export default function App() {
  const [hasil, kirim] = useActionState(periksa, "");
  return <form action={kirim}><input name="uang" aria-label="Uang" /><button>Bayar</button><p>{hasil}</p></form>;
}
```
= isi("input", "5000").then(() => kirim()).then(() => tunggu(30)).then(() => teks("p")) ==> "Kurang" :: 5000 dianggap kurang
= isi("input", "20000").then(() => kirim()).then(() => tunggu(30)).then(() => teks("p")) ==> "Lunas" :: 20000 dianggap lunas
* Ubah isian menjadi angka dengan `Number(data.get("uang"))`.
## rx-proyek-jadi | Langkah 4: menggabungkan semuanya | Aplikasi kasir yang utuh. | 12 | thinking-in-react,sharing-state-between-components
Semua bagian digabung. State keranjang berada di `App`, karena dipakai daftar menu dan keranjang.
```react
import { useActionState, useEffect, useReducer, useState } from "react";

const MENU = [
  { id: 1, nama: "Kopi susu", harga: 18000 },
  { id: 2, nama: "Teh melati", harga: 10000 },
  { id: 3, nama: "Roti bakar", harga: 15000 },
  { id: 4, nama: "Pisang goreng", harga: 12000 },
];
const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");

function atur(isi, aksi) {
  switch (aksi.type) {
    case "tambah":
      return { ...isi, [aksi.id]: (isi[aksi.id] ?? 0) + 1 };
    case "kurang": {
      const { [aksi.id]: jumlah = 0, ...sisa } = isi;
      return jumlah > 1 ? { ...sisa, [aksi.id]: jumlah - 1 } : sisa;
    }
    case "kosongkan":
      return {};
    default:
      throw new Error("Aksi tidak dikenal: " + aksi.type);
  }
}

function bacaSimpanan() {
  try {
    return JSON.parse(localStorage.getItem("kasir") ?? "{}");
  } catch {
    return {};
  }
}

function useKeranjang() {
  const [isi, kirim] = useReducer(atur, null, bacaSimpanan);
  useEffect(() => localStorage.setItem("kasir", JSON.stringify(isi)), [isi]);
  const baris = MENU.filter((x) => isi[x.id]).map((x) => ({ ...x, jumlah: isi[x.id] }));
  return { baris, total: baris.reduce((a, x) => a + x.harga * x.jumlah, 0), kirim };
}

function DaftarMenu({ onTambah }) {
  const [kata, setKata] = useState("");
  const tampil = MENU.filter((x) => x.nama.toLowerCase().includes(kata.trim().toLowerCase()));
  return (
    <section aria-labelledby="judul-menu">
      <h2 id="judul-menu">Menu</h2>
      <input type="search" aria-label="Cari menu" placeholder="Cari menu" value={kata} onChange={(e) => setKata(e.target.value)} />
      <ul>
        {tampil.map((x) => (
          <li key={x.id}><span>{x.nama}<br /><small>{rupiah(x.harga)}</small></span><button aria-label={`Tambah ${x.nama}`} onClick={() => onTambah(x.id)}>+</button></li>
        ))}
      </ul>
      {tampil.length === 0 && <p>Menu tidak ditemukan.</p>}
    </section>
  );
}

function FormulirBayar({ total, onLunas }) {
  const [salah, bayar, memproses] = useActionState(async (sebelumnya, data) => {
    const uang = Number(data.get("uang"));
    if (!(uang >= total)) return `Uangnya kurang. Total ${rupiah(total)}.`;
    await new Promise((ok) => setTimeout(ok, 400));
    onLunas(uang - total);
    return "";
  }, "");
  return (
    <form action={bayar}>
      <input name="uang" inputMode="numeric" aria-label="Uang diterima" placeholder="Uang diterima" required />
      <button disabled={memproses}>{memproses ? "…" : "Bayar"}</button>
      <p role="alert">{salah}</p>
    </form>
  );
}

function Keranjang({ baris, total, onKurang, onLunas }) {
  if (baris.length === 0) return <p>Keranjang masih kosong. Pilih menu dulu.</p>;
  return (
    <>
      <ul>
        {baris.map((x) => (
          <li key={x.id}><span>{x.nama} × {x.jumlah}<br /><small>{rupiah(x.harga * x.jumlah)}</small></span><button aria-label={`Kurangi ${x.nama}`} onClick={() => onKurang(x.id)}>−</button></li>
        ))}
      </ul>
      <p className="total">Total {rupiah(total)}</p>
      <FormulirBayar total={total} onLunas={onLunas} />
    </>
  );
}

export default function App() {
  const { baris, total, kirim } = useKeranjang();
  const [struk, setStruk] = useState("");
  return (
    <main>
      <DaftarMenu onTambah={(id) => { setStruk(""); kirim({ type: "tambah", id }); }} />
      <section aria-labelledby="judul-keranjang">
        <h2 id="judul-keranjang">Keranjang</h2>
        <Keranjang
          baris={baris}
          total={total}
          onKurang={(id) => kirim({ type: "kurang", id })}
          onLunas={(kembali) => { setStruk(`Lunas. Kembalian ${rupiah(kembali)}.`); kirim({ type: "kosongkan" }); }}
        />
        <p role="status">{struk}</p>
      </section>
    </main>
  );
}
---
main { display: grid; gap: 20px; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); }
h2 { margin: 0 0 8px; font-size: 18px; }
ul { list-style: none; padding: 0; margin: 8px 0; }
li { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid #e4e4e7; }
li button { width: 36px; height: 36px; border-radius: 999px; border: 0; background: #b91c1c; color: white; font-size: 18px; }
input { box-sizing: border-box; width: 100%; padding: 9px; margin-bottom: 8px; }
.total { font-weight: 700; }
```
### Periksa sendiri
1. Cari “kopi”, tambah dua kali, lalu kurangi sampai habis.
2. Bayar dengan uang yang kurang, lalu dengan uang yang cukup.
3. Pakai hanya tombol Tab dan Enter.
### Kembangkan
- Ambil menu dari server dengan TanStack Query.
- Tambah halaman riwayat dengan React Router.
- Tulis tes untuk `atur` dan `FormulirBayar`.
- Pindahkan ke TypeScript.
- Terbitkan ke GitHub Pages.
?? rx-proyek-jadi-gabung | tulis | Menghubungkan dua komponen | 40
Buat `App` yang menyimpan `jumlah`. `Menu` menambahnya lewat `onTambah`, dan `Keranjang` menampilkannya lewat `jumlah`.
```start
import { useState } from "react";

function Menu({ onTambah }) {
  return <button onClick={onTambah}>Tambah kopi</button>;
}
function Keranjang({ jumlah }) {
  return <p>{jumlah === 0 ? "Kosong" : `${jumlah} kopi`}</p>;
}

export default function App() {
  return null;
}
```
```solve
import { useState } from "react";

function Menu({ onTambah }) {
  return <button onClick={onTambah}>Tambah kopi</button>;
}
function Keranjang({ jumlah }) {
  return <p>{jumlah === 0 ? "Kosong" : `${jumlah} kopi`}</p>;
}

export default function App() {
  const [jumlah, setJumlah] = useState(0);
  return (
    <>
      <Menu onTambah={() => setJumlah((n) => n + 1)} />
      <Keranjang jumlah={jumlah} />
    </>
  );
}
```
= teks("p") ==> "Kosong" :: Awalnya keranjang kosong
= klik("button", 2).then(() => teks("p")) ==> "2 kopi" :: Keranjang mengikuti menu
* Simpan `jumlah` dengan `useState(0)` di `App`.
* Kirim fungsi ke `onTambah` dan nilainya ke `jumlah`.
## rx-galat-umum | Membaca pesan error React | Pesan yang paling sering muncul dan artinya. | 10 | react-developer-tools,rules-of-hooks,rendering-lists
Pesan error React cukup jelas kalau dibaca dari atas. Cari tiga hal: pesannya, nama komponennya, dan baris kodemu yang pertama disebut.
### Halaman putih
Ada komponen yang gagal dirender. Buka konsol, lalu baca error **pertama**, bukan yang terakhir. Yang lain sering hanya akibatnya.
### Cara mencari penyebab
1. Baca pesan dan nama file di konsol.
2. Pasang `console.log` tepat sebelum baris itu, atau pakai tab Components di React DevTools.
3. Kecilkan masalahnya: hapus bagian lain sampai errornya hilang.
4. Salin pesan tanpa nama proyekmu, lalu cari di mesin pencari.
### Yang tidak menampilkan error
: Layar tidak berubah :: State diubah langsung, misalnya `push`. Buat array atau objek baru.
: Nilai state tertinggal satu langkah :: State dibaca tepat setelah `set`. Nilai barunya ada di render berikutnya.
: Fungsi berjalan sendiri saat tampil :: Tertulis `onClick={hapus()}`. Ganti dengan `onClick={() => hapus()}`.
: Isian berpindah ke baris lain :: `key` memakai nomor urut. Pakai id.
: Angka 0 muncul :: `{jumlah && <X />}`. Ganti dengan `{jumlah > 0 && <X />}`.
### Pesan yang disingkat setelah dibangun
Versi terbit hanya menampilkan nomor, misalnya `Minified React error #185`, disertai tautan ke `react.dev/errors/185`. Buka tautannya untuk membaca pesan lengkapnya, atau ulangi masalahnya di `npm run dev`.
! Objects are not valid as a React child (found: object with keys {nama, harga}). | Objek ditulis langsung di JSX. | Tertulis `{menu}`, bukan `{menu.nama}`. | Tampilkan isinya satu per satu.
! Element type is invalid: expected a string (for built-in components) or a class/function (for composite components) but got: undefined. | Komponennya tidak ditemukan. | Impornya salah, sering karena lupa kurung kurawal atau `export`. | Samakan bentuk `import` dengan `export`.
! Cannot read properties of undefined (reading 'map') | Datanya belum ada saat render pertama. | State awalnya kosong, atau jawaban server berbeda bentuk. | Mulai dari `[]`, dan tampilkan keadaan memuat.
! Too many re-renders. React limits the number of renders to prevent an infinite loop. | Komponen mengubah state saat render. | Tertulis `onClick={setN(1)}`, atau `setN` di badan komponen. | Bungkus dengan fungsi panah.
! Each child in a list should have a unique "key" prop. | Elemen daftar tidak punya `key`. | `key` lupa ditulis di elemen terluar dalam `map`. | Beri `key={x.id}`.
! A component is changing an uncontrolled input to be controlled. | Nilai kolom berubah dari `undefined` menjadi teks. | State awalnya `undefined`. | Mulai dari teks kosong `""`.
?? rx-galat-umum-perbaiki | perbaiki | Dua kesalahan sekaligus | 35
Komponen ini gagal tampil. Perbaiki cara menampilkan menu dan cara memasang penangan kliknya.
```start
import { useState } from "react";

export default function App() {
  const [n, setN] = useState(0);
  const menu = { nama: "Kopi", harga: 18000 };
  return <><p>{menu}</p><button onClick={setN(n + 1)}>{n}</button></>;
}
```
```solve
import { useState } from "react";

export default function App() {
  const [n, setN] = useState(0);
  const menu = { nama: "Kopi", harga: 18000 };
  return <><p>{menu.nama}</p><button onClick={() => setN(n + 1)}>{n}</button></>;
}
```
= teks("p") ==> "Kopi" :: Nama menu tampil
= klik("button", 2).then(() => teks("button")) ==> "2" :: Tombol menghitung dengan benar
* Tampilkan `menu.nama`, bukan objeknya.
* Bungkus `setN` dengan fungsi panah.
