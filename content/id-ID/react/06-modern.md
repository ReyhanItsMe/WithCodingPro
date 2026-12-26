# React modern
## rx-suspense | Suspense dan lazy | Tampilan sementara saat menunggu. | 10 | Suspense,lazy
`Suspense` menampilkan sesuatu selama isinya belum siap. Kamu tidak perlu menulis `if (memuat)` di setiap komponen.
```react
import { lazy, Suspense, useState } from "react";

const Grafik = lazy(() => tunggu(1200).then(() => ({ default: GrafikAsli })));

function GrafikAsli() {
  return <p>Penjualan minggu ini: 42 gelas</p>;
}
const tunggu = (ms) => new Promise((selesai) => setTimeout(selesai, ms));

export default function App() {
  const [buka, setBuka] = useState(false);
  return (
    <>
      <button onClick={() => setBuka(true)}>Lihat grafik</button>
      {buka && (
        <Suspense fallback={<p>Memuat grafik…</p>}>
          <Grafik />
        </Suspense>
      )}
    </>
  );
}
```
Contoh ini sengaja dibuat menunggu 1,2 detik. Di proyek nyata, `lazy` dipakai bersama `import()`:
```jsx
import { lazy, Suspense } from "react";

const Grafik = lazy(() => import("./Grafik.jsx"));
```
Kode `Grafik.jsx` baru diunduh saat komponennya pertama kali ditampilkan. Halaman awal menjadi lebih ringan.
### Aturan lazy
1. Panggil `lazy` di luar komponen, bukan di dalamnya.
2. File yang diimpor harus memakai `export default`.
3. Bungkus dengan `Suspense` di salah satu induknya.
### Letak pembatas
Setiap `Suspense` menunggu isinya sendiri. Letaknya menentukan bagian mana yang muncul bersamaan.
```jsx
<Suspense fallback={<KerangkaHalaman />}>
  <Profil />
  <Suspense fallback={<KerangkaDaftar />}>
    <Pesanan />
  </Suspense>
</Suspense>
```
`Profil` bisa tampil lebih dulu, sementara `Pesanan` masih menunggu. Jangan membungkus setiap komponen kecil, supaya layar tidak penuh tanda memuat.
### Yang bisa ditunggu Suspense
- Komponen dari `lazy`.
- Promise yang dibaca dengan `use`, dibahas di materi berikutnya.
- Data dari framework dan pustaka yang mendukungnya.
`Suspense` **tidak** mengetahui `fetch` di dalam `useEffect` atau penangan event.
### Kerangka lebih baik daripada roda berputar
Buat `fallback` seukuran isi aslinya. Halaman tidak melompat saat isinya datang.
?? rx-suspense-bungkus | isi | Menunggu halaman | 20
Bungkus `Laporan` supaya `Memuat…` tampil selama menunggu.
```start
import { lazy, Suspense } from "react";

const Laporan = lazy(() => new Promise((ok) => setTimeout(() => ok({ default: () => <h1>Laporan</h1> }), 200)));

export default function App() {
  return (
    <___ ___={<p>Memuat…</p>}>
      <Laporan />
    </___>
  );
}
```
```solve
import { lazy, Suspense } from "react";

const Laporan = lazy(() => new Promise((ok) => setTimeout(() => ok({ default: () => <h1>Laporan</h1> }), 200)));

export default function App() {
  return (
    <Suspense fallback={<p>Memuat…</p>}>
      <Laporan />
    </Suspense>
  );
}
```
= teks("p") ==> "Memuat…" :: Tulisan memuat tampil lebih dulu
= tunggu(700).then(() => teks("h1")) ==> "Laporan" :: Laporan tampil setelah siap
* Komponen pembungkusnya diimpor di baris pertama.
* Tampilan sementaranya diberikan lewat `fallback`.
## rx-use | use: membaca Promise dan context | API React 19 yang boleh di dalam if. | 10 | use,react-19,Suspense
`use` membaca isi sebuah Promise saat render. Selama Promise belum selesai, komponennya “menunggu”, dan `Suspense` terdekat menampilkan `fallback`.
```react
import { Suspense, use, useState } from "react";

const simpanan = new Map();
function ambilMenu(id) {
  if (!simpanan.has(id)) simpanan.set(id, fetch(`/api/menu/${id}`).then((x) => x.json()));
  return simpanan.get(id);
}

function Rincian({ id }) {
  const menu = use(ambilMenu(id));
  return <p>{menu.nama}: Rp{menu.harga.toLocaleString("id-ID")}</p>;
}

export default function App() {
  const [id, setId] = useState(1);
  return (
    <>
      {[1, 2, 3].map((x) => <button key={x} onClick={() => setId(x)}>Menu {x}</button>)}
      <Suspense fallback={<p>Memuat…</p>}>
        <Rincian id={id} />
      </Suspense>
    </>
  );
}
```
Bandingkan dengan versi `useEffect`: tidak ada state untuk menunggu, tidak ada pembersih, dan `Rincian` hanya mengurus tampilan.
### Promise harus disimpan
Ini jebakan utamanya. Promise yang dibuat di dalam render selalu baru, sehingga React menunggu tanpa akhir.
```banding jsx
function Rincian({ id }) {
  const menu = use(fetch(`/api/menu/${id}`).then((x) => x.json()));
}
---
function Rincian({ id }) {
  const menu = use(ambilMenu(id));
}
---
`ambilMenu` mengembalikan Promise yang **sama** untuk id yang sama. Dalam praktik, simpanan ini disediakan framework atau pustaka seperti TanStack Query.
```
### Membaca context di dalam if
`use(Context)` bekerja seperti `useContext`, tetapi boleh dipanggil di dalam `if`.
```react
import { createContext, use } from "react";

const Tema = createContext("terang");

function Garis({ tampil }) {
  if (!tampil) return <p>Tanpa garis</p>;
  const tema = use(Tema);
  return <hr style={{ borderColor: tema === "gelap" ? "black" : "silver" }} />;
}

export default function App() {
  return (
    <Tema value="gelap">
      <Garis tampil={false} />
      <Garis tampil={true} />
    </Tema>
  );
}
```
### Kalau Promise gagal
`use` tidak bisa dibungkus `try/catch`. Kesalahannya ditangkap oleh **error boundary**, yang dibahas di materi tersendiri.
! A component was suspended by an uncached promise. Creating promises inside a Client Component or hook is not yet supported, except via a Suspense-compatible library or framework. | Promise dibuat ulang di setiap render. | `fetch` ditulis langsung di dalam `use`. | Simpan Promise-nya di luar render, atau pakai pustaka pengambil data.
?? rx-use-baca | isi | Membaca janji | 25
Baca isi `janji` dengan `use`.
```start
import { Suspense, use } from "react";

const janji = new Promise((ok) => setTimeout(() => ok("Kopi siap"), 100));

function Pesan() {
  const isi = ___;
  return <p>{isi}</p>;
}

export default function App() {
  return <Suspense fallback={<i>Menunggu</i>}><Pesan /></Suspense>;
}
```
```solve
import { Suspense, use } from "react";

const janji = new Promise((ok) => setTimeout(() => ok("Kopi siap"), 100));

function Pesan() {
  const isi = use(janji);
  return <p>{isi}</p>;
}

export default function App() {
  return <Suspense fallback={<i>Menunggu</i>}><Pesan /></Suspense>;
}
```
= tunggu(700).then(() => teks("p")) ==> "Kopi siap" :: Isi Promise tampil
* Berikan Promise-nya ke `use`.
## rx-batas-galat | Error boundary | Satu bagian rusak, bagian lain tetap hidup. | 9 | Component,createRoot
Kalau sebuah komponen melempar error saat render, React menghapus **seluruh** aplikasi dari layar. **Error boundary** membatasi kerusakannya.
```react
import { Component } from "react";

class BatasGalat extends Component {
  state = { galat: null };
  static getDerivedStateFromError(galat) {
    return { galat };
  }
  componentDidCatch(galat) {
    console.log("Dicatat:", galat.message);
  }
  render() {
    if (this.state.galat) return this.props.fallback;
    return this.props.children;
  }
}

function Promo() {
  throw new Error("Data promo rusak");
}

export default function App() {
  return (
    <>
      <h1>Kedai Sabrina</h1>
      <BatasGalat fallback={<p>Promo tidak bisa ditampilkan.</p>}>
        <Promo />
      </BatasGalat>
      <p>Menu tetap tampil.</p>
    </>
  );
}
```
Pesan pertama di konsol berasal dari React sendiri, yang memberi tahu komponen mana yang gagal.
### Mengapa memakai class?
Belum ada cara menulis error boundary dengan fungsi biasa. Cukup tulis satu kali, lalu pakai di mana-mana. Kalau tidak ingin menulisnya, pasang paket `react-error-boundary`.
: getDerivedStateFromError :: Mengubah state supaya `fallback` tampil.
: componentDidCatch :: Tempat mencatat kesalahan, misalnya ke layanan pemantau.
### Tombol coba lagi
```jsx
import { ErrorBoundary } from "react-error-boundary";

<ErrorBoundary
  fallbackRender={({ resetErrorBoundary }) => (
    <div role="alert">
      <p>Pesanan gagal dimuat.</p>
      <button onClick={resetErrorBoundary}>Coba lagi</button>
    </div>
  )}
>
  <Pesanan />
</ErrorBoundary>
```
### Yang tidak ditangkap
- Kesalahan di penangan event. Pakai `try/catch` di dalamnya.
- Kesalahan di `setTimeout` atau setelah `await` biasa.
Kesalahan di dalam `startTransition` dan `action` formulir **ditangkap**.
### Di mana menaruhnya?
Satu di paling luar supaya layar tidak pernah kosong, dan satu di setiap bagian mandiri seperti grafik atau komentar. Tanyakan: kalau bagian ini rusak, apakah sisanya masih berguna?
### Menangkap di createRoot
React 19 menyediakan pilihan di `createRoot` untuk mencatat semua kesalahan:
```jsx
createRoot(wadah, {
  onUncaughtError: (galat) => kirimLaporan(galat),
  onCaughtError: (galat) => kirimLaporan(galat),
}).render(<App />);
```
?? rx-batas-galat-pasang | perbaiki | Kerusakan yang menyebar | 25
Error dari `Grafik` menghapus seluruh halaman. Bungkus hanya `Grafik` dengan `Batas`.
```start
import { Component } from "react";

class Batas extends Component {
  state = { rusak: false };
  static getDerivedStateFromError() {
    return { rusak: true };
  }
  render() {
    return this.state.rusak ? <em>Grafik rusak</em> : this.props.children;
  }
}

function Grafik() {
  throw new Error("rusak");
}

export default function App() {
  return (
    <>
      <h1>Laporan</h1>
      <Grafik />
    </>
  );
}
```
```solve
import { Component } from "react";

class Batas extends Component {
  state = { rusak: false };
  static getDerivedStateFromError() {
    return { rusak: true };
  }
  render() {
    return this.state.rusak ? <em>Grafik rusak</em> : this.props.children;
  }
}

function Grafik() {
  throw new Error("rusak");
}

export default function App() {
  return (
    <>
      <h1>Laporan</h1>
      <Batas>
        <Grafik />
      </Batas>
    </>
  );
}
```
= [teks("h1"), teks("em")] ==> ["Laporan", "Grafik rusak"] :: Judul tetap tampil dan grafik diganti pesan
* Tulis `<Batas>` di sekeliling `<Grafik />` saja.
## rx-transisi | Transisi: pembaruan yang tidak mendesak | useTransition supaya layar tetap tanggap. | 10 | useTransition
Ada dua jenis pembaruan. Mengetik harus **langsung** terlihat. Menampilkan ribuan baris boleh **menyusul**. `useTransition` menandai yang boleh menyusul.
```react
import { memo, useState, useTransition } from "react";

const Berat = memo(function Berat({ tab }) {
  const baris = [];
  for (let i = 0; i < 150; i++) baris.push(<Baris key={i} tab={tab} nomor={i} />);
  return <ul style={{ height: 90, overflow: "auto" }}>{baris}</ul>;
});
function Baris({ tab, nomor }) {
  const mulai = performance.now();
  while (performance.now() - mulai < 5) { /* sengaja lambat */ }
  return <li>{tab} {nomor + 1}</li>;
}

export default function App() {
  const [tab, setTab] = useState("Kopi");
  const [menunggu, mulaiTransisi] = useTransition();
  const [ketuk, setKetuk] = useState(0);
  return (
    <>
      {["Kopi", "Teh"].map((x) => (
        <button key={x} onClick={() => mulaiTransisi(() => setTab(x))}>{x}</button>
      ))}{" "}
      <button onClick={() => setKetuk(ketuk + 1)}>Ketuk: {ketuk}</button>
      <div style={{ opacity: menunggu ? 0.4 : 1 }}><Berat tab={tab} /></div>
    </>
  );
}
```
Tekan **Teh**, lalu segera tekan **Ketuk** berkali-kali. Tombolnya tetap menanggapi walaupun daftarnya sedang disiapkan.
### Cara kerjanya
1. `mulaiTransisi(() => setTab(x))` menandai pembaruan sebagai tidak mendesak.
2. React menyiapkannya di belakang, sedikit demi sedikit.
3. Kalau ada ketukan, React mengerjakan ketukan itu dulu.
4. `menunggu` bernilai `true` sampai tampilannya siap.
### Transisi dan Suspense
Dalam transisi, tampilan lama **dipertahankan** sampai isi baru siap. Pengguna tidak melihat tanda memuat berulang kali saat berpindah tab.
### Fungsi async
Sejak React 19, fungsinya boleh `async`. `menunggu` tetap `true` sampai semuanya selesai. Fungsi seperti ini disebut **Action**.
```react
import { useState, useTransition } from "react";

export default function App() {
  const [jumlah, setJumlah] = useState(0);
  const [menyimpan, mulai] = useTransition();
  const simpan = () => mulai(async () => {
    await fetch("/api/menu", { method: "POST", body: JSON.stringify({ nama: "Kopi" }) });
    mulai(() => setJumlah((n) => n + 1));
  });
  return <button onClick={simpan} disabled={menyimpan}>{menyimpan ? "Menyimpan…" : `Simpan (${jumlah})`}</button>;
}
```
Perubahan state **setelah** `await` perlu dibungkus lagi dengan `mulai(...)`. Ini keterbatasan yang disebutkan di dokumentasi React.
### Jangan untuk kolom ketikan
Nilai `input` yang terkontrol tidak boleh diubah lewat transisi, karena ketikan harus langsung tampil. Untuk pencarian, pakai `useDeferredValue`.
> Di luar komponen, pakai fungsi `startTransition` dari `react`. Bedanya, fungsi itu tidak punya penanda `menunggu`.
?? rx-transisi-simpan | isi | Tombol yang menunggu | 25
Tampilkan `Mengirim` selama pengiriman berjalan, dan `Kirim` setelah selesai.
```start
import { useTransition } from "react";

export default function App() {
  const [menunggu, mulai] = ___;
  const kirim = () => ___(async () => {
    await new Promise((ok) => setTimeout(ok, 150));
  });
  return <button onClick={kirim}>{menunggu ? "Mengirim" : "Kirim"}</button>;
}
```
```solve
import { useTransition } from "react";

export default function App() {
  const [menunggu, mulai] = useTransition();
  const kirim = () => mulai(async () => {
    await new Promise((ok) => setTimeout(ok, 150));
  });
  return <button onClick={kirim}>{menunggu ? "Mengirim" : "Kirim"}</button>;
}
```
= klik("button").then(() => teks("button")) ==> "Mengirim" :: Tulisan berubah saat mengirim
= tunggu(300).then(() => teks("button")) ==> "Kirim" :: Kembali setelah selesai
* Hook-nya `useTransition()`.
* Jalankan kerjanya di dalam `mulai(...)`.
## rx-tunda | useDeferredValue | Hasil pencarian yang menyusul ketikan. | 7 | useDeferredValue
`useDeferredValue` memberi versi nilai yang **boleh tertinggal**. Kolomnya langsung berubah, sedangkan daftar yang berat menyusul.
```react
import { memo, useDeferredValue, useState } from "react";

const Hasil = memo(function Hasil({ kata }) {
  const baris = [];
  for (let i = 0; i < 80; i++) {
    const mulai = performance.now();
    while (performance.now() - mulai < 3) { /* sengaja lambat */ }
    baris.push(<li key={i}>{kata || "Semua"} {i + 1}</li>);
  }
  return <ul style={{ height: 90, overflow: "auto" }}>{baris}</ul>;
});

export default function App() {
  const [kata, setKata] = useState("");
  const kataLambat = useDeferredValue(kata);
  return (
    <>
      <input aria-label="Cari" placeholder="Ketik cepat" value={kata} onChange={(e) => setKata(e.target.value)} />
      <div style={{ opacity: kata === kataLambat ? 1 : 0.4 }}><Hasil kata={kataLambat} /></div>
    </>
  );
}
```
### Urutannya
1. Kamu mengetik. `kata` langsung berubah dan kolomnya diperbarui.
2. Pada render itu, `kataLambat` masih nilai lama, jadi `Hasil` tidak dikerjakan ulang.
3. React merender lagi di belakang dengan nilai baru.
4. Kalau kamu mengetik lagi, pekerjaan di belakang dibuang dan dimulai dengan nilai terbaru.
Komponen beratnya harus memakai `memo` atau React Compiler. Tanpa itu, komponennya tetap dirender setiap ketikan.
### Bedanya dengan menunda pakai timer
: Timer (debounce) :: Selalu menunggu waktu tetap, misalnya 300 ms.
: useDeferredValue :: Tidak ada waktu tetap. Di perangkat cepat hampir langsung, di perangkat lambat menyesuaikan.
`useDeferredValue` **tidak** mengurangi permintaan ke server. Untuk itu tetap perlu debounce.
### Transisi atau nilai tertunda?
: useTransition :: Kamu menguasai `set`-nya.
: useDeferredValue :: Kamu hanya menerima nilainya, misalnya dari props.
?? rx-tunda-pakai | isi | Daftar yang menyusul | 20
Buat `lambat` sebagai versi tertunda dari `kata`.
```start
import { useDeferredValue, useState } from "react";

export default function App() {
  const [kata, setKata] = useState("");
  const lambat = ___;
  return (
    <>
      <input aria-label="Cari" value={kata} onChange={(e) => setKata(e.target.value)} />
      <p>Mencari {lambat}</p>
    </>
  );
}
```
```solve
import { useDeferredValue, useState } from "react";

export default function App() {
  const [kata, setKata] = useState("");
  const lambat = useDeferredValue(kata);
  return (
    <>
      <input aria-label="Cari" value={kata} onChange={(e) => setKata(e.target.value)} />
      <p>Mencari {lambat}</p>
    </>
  );
}
```
= isi("input", "kopi").then(() => tunggu(50)).then(() => teks("p")) ==> "Mencari kopi" :: Nilai tertunda akhirnya menyusul
* Berikan `kata` ke hook-nya.
## rx-aksi | Actions: formulir di React 19 | action dan useActionState. | 12 | form,useActionState,react-19
React 19 membuat formulir jauh lebih pendek. Berikan **fungsi** ke `action`, dan React mengirimkan isian sebagai `FormData`.
```react
export default function App() {
  async function pesan(data) {
    await new Promise((ok) => setTimeout(ok, 400));
    console.log("Dipesan:", data.get("menu"));
  }
  return (
    <form action={pesan}>
      <input name="menu" aria-label="Menu" placeholder="Nama menu" required />{" "}
      <button>Pesan</button>
    </form>
  );
}
```
Tanpa `preventDefault`, tanpa state. Setelah berhasil, kolomnya dikosongkan otomatis.
### useActionState: hasil dan keadaan menunggu
```react
import { useActionState } from "react";

async function simpanMenu(sebelumnya, data) {
  const nama = data.get("nama").trim();
  if (nama.length < 3) return { salah: "Nama minimal 3 huruf", nama };
  const jawaban = await fetch("/api/menu", { method: "POST", body: JSON.stringify({ nama }) });
  if (!jawaban.ok) return { salah: "Gagal menyimpan. Coba lagi.", nama };
  const menu = await jawaban.json();
  return { pesan: `${menu.nama} tersimpan dengan nomor ${menu.id}` };
}

export default function App() {
  const [hasil, kirim, menunggu] = useActionState(simpanMenu, {});
  return (
    <form action={kirim}>
      <label>Nama menu <input name="nama" defaultValue={hasil.nama} /></label>{" "}
      <button disabled={menunggu}>{menunggu ? "Menyimpan…" : "Simpan"}</button>
      {hasil.salah && <p role="alert">{hasil.salah}</p>}
      {hasil.pesan && <p role="status">{hasil.pesan}</p>}
    </form>
  );
}
```
### Membaca useActionState
: simpanMenu :: Fungsi yang dijalankan. Menerima **hasil sebelumnya**, lalu isian.
: {} :: Hasil awal sebelum pernah dikirim.
: hasil :: Nilai terakhir yang dikembalikan `simpanMenu`.
: kirim :: Diberikan ke `action`.
: menunggu :: `true` selama berjalan.
### Kolom kosong setelah gagal?
React mengosongkan kolom tidak terkontrol setelah action selesai tanpa melempar error, termasuk saat kamu mengembalikan pesan salah. Karena itu contoh di atas mengembalikan `nama` dan memakainya sebagai `defaultValue`.
### Pesan salah: kembalikan, jangan dilempar
- **Kesalahan yang wajar**, misalnya isian kurang lengkap: kembalikan sebagai hasil.
- **Kesalahan tak terduga**, misalnya kode rusak: biarkan dilempar, supaya ditangkap error boundary.
### Dua tombol dalam satu formulir
`formAction` pada tombol mengganti `action` formulirnya.
```react
export default function App() {
  const terbit = (data) => console.log("Terbit:", data.get("judul"));
  const draf = (data) => console.log("Draf:", data.get("judul"));
  return (
    <form action={terbit}>
      <input name="judul" aria-label="Judul" defaultValue="Menu baru" />{" "}
      <button>Terbitkan</button> <button formAction={draf}>Simpan draf</button>
    </form>
  );
}
```
> Di tutorial lama, hook ini bernama `useFormState` dari `react-dom`. Nama itu sudah diganti menjadi `useActionState` dari `react`.
! An async function with useActionState was called outside of a transition. | Fungsi pengirimnya dipanggil langsung. | Dipakai di `onClick`, bukan di `action`. | Berikan ke `action`, atau bungkus dengan `startTransition`.
?? rx-aksi-sapa | isi | Membalas formulir | 30
Tampilkan `Halo, NAMA` setelah formulir dikirim.
```start
import { useActionState } from "react";

function sapa(sebelumnya, data) {
  return "Halo, " + data.___("nama");
}

export default function App() {
  const [pesan, kirim] = ___(sapa, "");
  return (
    <form ___={kirim}>
      <input name="nama" aria-label="Nama" />
      <button>Kirim</button>
      <p>{pesan}</p>
    </form>
  );
}
```
```solve
import { useActionState } from "react";

function sapa(sebelumnya, data) {
  return "Halo, " + data.get("nama");
}

export default function App() {
  const [pesan, kirim] = useActionState(sapa, "");
  return (
    <form action={kirim}>
      <input name="nama" aria-label="Nama" />
      <button>Kirim</button>
      <p>{pesan}</p>
    </form>
  );
}
```
= isi("input", "Sabrina").then(() => kirim()).then(() => teks("p")) ==> "Halo, Sabrina" :: Balasan tampil setelah dikirim
* `FormData` dibaca dengan `get`.
* Formulir dihubungkan lewat `action`.
## rx-status-form | useFormStatus | Tombol kirim yang tahu keadaannya sendiri. | 6 | useFormStatus,form
Tombol kirim biasanya komponen bersama. `useFormStatus` membuatnya tahu apakah formulir di atasnya sedang dikirim, tanpa props.
```react
import { useFormStatus } from "react-dom";

function TombolKirim({ children }) {
  const { pending, data } = useFormStatus();
  return (
    <>
      <button disabled={pending}>{pending ? "Mengirim…" : children}</button>
      {pending && <p>Memesan {data.get("menu")}</p>}
    </>
  );
}

export default function App() {
  const pesan = () => new Promise((ok) => setTimeout(ok, 1000));
  return (
    <form action={pesan}>
      <input name="menu" aria-label="Menu" defaultValue="Kopi susu" />{" "}
      <TombolKirim>Pesan</TombolKirim>
    </form>
  );
}
```
: pending :: `true` selama `action` berjalan.
: data :: Isian yang sedang dikirim.
: method :: `get` atau `post`.
: action :: Fungsi yang diberikan ke formulir.
### Harus di dalam formulir
Hook ini membaca `<form>` **di atasnya**. Kalau dipanggil di komponen yang membuat `<form>`-nya, hasilnya selalu `false`.
```banding jsx
function Formulir() {
  const { pending } = useFormStatus();
  return <form action={kirim}><button disabled={pending}>Kirim</button></form>;
}
---
function Tombol() {
  const { pending } = useFormStatus();
  return <button disabled={pending}>Kirim</button>;
}
function Formulir() {
  return <form action={kirim}><Tombol /></form>;
}
---
Pindahkan tombolnya ke komponen sendiri.
```
Perhatikan: `useFormStatus` diimpor dari `react-dom`, bukan `react`.
?? rx-status-form-tombol | isi | Tombol yang mengunci diri | 25
Matikan tombol selama formulir dikirim.
```start
import { ___ } from "react-dom";

function Tombol() {
  const { ___ } = useFormStatus();
  return <button disabled={pending}>Kirim</button>;
}

export default function App() {
  return (
    <form action={() => new Promise((ok) => setTimeout(ok, 200))}>
      <Tombol />
    </form>
  );
}
```
```solve
import { useFormStatus } from "react-dom";

function Tombol() {
  const { pending } = useFormStatus();
  return <button disabled={pending}>Kirim</button>;
}

export default function App() {
  return (
    <form action={() => new Promise((ok) => setTimeout(ok, 200))}>
      <Tombol />
    </form>
  );
}
```
= kirim().then(() => document.querySelector("button").disabled) ==> true :: Tombol mati saat mengirim
= tunggu(400).then(() => document.querySelector("button").disabled) ==> false :: Tombol hidup lagi setelah selesai
* Nama hook-nya sama dengan yang dipanggil di baris berikutnya.
## rx-optimis | useOptimistic | Tampilkan hasilnya sebelum server menjawab. | 9 | useOptimistic,react-19
Saat menekan **Suka** di media sosial, tandanya langsung berubah walaupun servernya belum menjawab. Itu pembaruan **optimis**: anggap berhasil dulu, kembalikan kalau gagal.
```react
import { startTransition, useOptimistic, useState } from "react";

const simpan = (gagal) => new Promise((ok, tolak) => setTimeout(() => (gagal ? tolak(new Error("Server menolak")) : ok()), 1200));

export default function App() {
  const [suka, setSuka] = useState(10);
  const [tampil, setTampil] = useOptimistic(suka);
  const [pesan, setPesan] = useState("");

  function tekan(gagal) {
    setPesan("");
    startTransition(async () => {
      setTampil(suka + 1);
      try {
        await simpan(gagal);
        startTransition(() => setSuka(suka + 1));
      } catch (galat) {
        startTransition(() => setPesan(galat.message));
      }
    });
  }
  return (
    <>
      <p>{tampil} suka {tampil !== suka && <small>(menyimpan)</small>}</p>
      <button onClick={() => tekan(false)}>Suka</button> <button onClick={() => tekan(true)}>Suka, tapi gagal</button>
      <p role="alert">{pesan}</p>
    </>
  );
}
```
### Cara kerjanya
1. `setTampil(suka + 1)` langsung mengubah yang terlihat.
2. Selama action berjalan, `tampil` memakai nilai sementara.
3. Setelah selesai, `tampil` kembali mengikuti `suka` yang asli.
4. Kalau gagal, `suka` tidak berubah, sehingga angkanya kembali sendiri. Kamu tidak perlu menulis kode pembatal.
### Untuk daftar
Parameter kedua adalah fungsi yang menyusun nilai sementara.
```react
import { useOptimistic, useState } from "react";

export default function App() {
  const [pesan, setPesan] = useState(["Halo"]);
  const [tampil, tambahSementara] = useOptimistic(pesan, (lama, baru) => [...lama, `${baru} (mengirim…)`]);
  async function kirim(data) {
    const isi = data.get("isi");
    tambahSementara(isi);
    await new Promise((ok) => setTimeout(ok, 1000));
    setPesan((lama) => [...lama, isi]);
  }
  return (
    <>
      <ul>{tampil.map((x, i) => <li key={i}>{x}</li>)}</ul>
      <form action={kirim}><input name="isi" aria-label="Pesan" defaultValue="Kopi satu" /> <button>Kirim</button></form>
    </>
  );
}
```
### Kapan cocok?
Cocok untuk tindakan yang hampir selalu berhasil: suka, centang, kirim pesan. **Jangan** untuk pembayaran atau penghapusan permanen. Pengguna harus menunggu kepastian.
! An optimistic state update occurred outside a transition or action. | Nilai sementara diubah di luar action. | `setTampil` dipanggil langsung di `onClick`. | Bungkus dengan `startTransition(async () => { ... })`, atau pakai di `action`.
?? rx-optimis-suka | isi | Suka yang langsung terlihat | 30
Tampilkan angka baru sebelum `simpan` selesai.
```start
import { startTransition, useOptimistic, useState } from "react";

const simpan = () => new Promise((ok) => setTimeout(ok, 200));

export default function App() {
  const [suka, setSuka] = useState(1);
  const [tampil, setTampil] = ___(suka);
  const tekan = () => startTransition(async () => {
    ___(suka + 1);
    await simpan();
    startTransition(() => setSuka(suka + 1));
  });
  return <button onClick={tekan}>{tampil}/{suka}</button>;
}
```
```solve
import { startTransition, useOptimistic, useState } from "react";

const simpan = () => new Promise((ok) => setTimeout(ok, 200));

export default function App() {
  const [suka, setSuka] = useState(1);
  const [tampil, setTampil] = useOptimistic(suka);
  const tekan = () => startTransition(async () => {
    setTampil(suka + 1);
    await simpan();
    startTransition(() => setSuka(suka + 1));
  });
  return <button onClick={tekan}>{tampil}/{suka}</button>;
}
```
= klik("button").then(() => teks("button")) ==> "2/1" :: Yang tampil sudah 2 walaupun belum tersimpan
= tunggu(400).then(() => teks("button")) ==> "2/2" :: Keduanya sama setelah tersimpan
* Hook-nya `useOptimistic`.
* Nilai sementara diubah dengan `setTampil`.
## rx-portal | Portal dan jendela modal | Menampilkan di luar tempat asalnya. | 9 | createPortal,mdn-dialog
Modal di dalam kartu bisa terpotong oleh `overflow: hidden` milik induknya. **Portal** menampilkan elemen di tempat lain di halaman, tetapi tetap menjadi anak komponennya.
```react
import { useState } from "react";
import { createPortal } from "react-dom";

export default function App() {
  const [buka, setBuka] = useState(false);
  return (
    <div style={{ height: 60, overflow: "hidden", border: "1px solid #999", padding: 8 }} onClick={() => console.log("Kartu menerima klik")}>
      <button onClick={() => setBuka(!buka)}>Pemberitahuan</button>
      {buka && createPortal(
        <p className="kabar" onClick={() => setBuka(false)}>Pesanan siap. Tekan untuk menutup.</p>,
        document.body
      )}
    </div>
  );
}
---
.kabar { margin: 12px 0 0; background: #18181b; color: white; padding: 12px; border-radius: 8px; }
```
: createPortal(jsx, tujuan) :: `tujuan` adalah elemen halaman, biasanya `document.body`.
Tekan pemberitahuannya dan lihat konsol. Event tetap merambat ke induk **menurut pohon React**, bukan menurut letaknya di halaman. Context juga tetap terbaca.
### Untuk modal, pakai <dialog>
Browser sudah punya elemen `<dialog>`. Dengan `showModal()`, ia tampil di lapisan paling atas, menahan fokus di dalamnya, dan bisa ditutup dengan tombol Escape. Tidak perlu portal.
```react
import { useEffect, useRef, useState } from "react";

function Modal({ buka, onTutup, judul, children }) {
  const jendela = useRef(null);
  useEffect(() => {
    if (!buka) return;
    const el = jendela.current;
    el.showModal();
    return () => el.close();
  }, [buka]);
  return (
    <dialog ref={jendela} onCancel={(e) => { e.preventDefault(); onTutup(); }} aria-labelledby="judul-modal">
      <h2 id="judul-modal">{judul}</h2>
      {children}
      <button onClick={onTutup}>Tutup</button>
    </dialog>
  );
}

export default function App() {
  const [buka, setBuka] = useState(false);
  return (
    <>
      <p style={{ minHeight: 160 }}><button onClick={() => setBuka(true)}>Hapus menu</button></p>
      <Modal buka={buka} onTutup={() => setBuka(false)} judul="Hapus Kopi susu?">
        <p>Menu yang dihapus tidak bisa dikembalikan.</p>
      </Modal>
    </>
  );
}
```
### Kapan memakai apa?
: <dialog> :: Modal dan konfirmasi.
: Atribut popover :: Menu dan keterangan kecil.
: createPortal :: Pemberitahuan, atau menampilkan ke bagian halaman yang tidak diurus React.
?? rx-portal-badan | isi | Keluar dari kartu | 25
Tampilkan `<p>Siap</p>` langsung di `document.body`, bukan di dalam `section`.
```start
import { ___ } from "react-dom";

export default function App() {
  return (
    <section>
      {___(<p>Siap</p>, ___)}
    </section>
  );
}
```
```solve
import { createPortal } from "react-dom";

export default function App() {
  return (
    <section>
      {createPortal(<p>Siap</p>, document.body)}
    </section>
  );
}
```
= [jumlah("section p"), teks("body > p")] ==> [0, "Siap"] :: Paragraf berada langsung di body
* Fungsinya `createPortal(isi, tujuan)`.
## rx-activity | Activity: sembunyi tanpa hilang | Menjaga isian saat berpindah tab. | 7 | Activity,react-19-2
Menyembunyikan dengan `{buka && <Form />}` menghapus komponennya, termasuk isian di dalamnya. `<Activity>` dari React 19.2 menyembunyikan **tanpa** membuang.
```react
import { Activity, useEffect, useState } from "react";

function Catatan() {
  useEffect(() => {
    console.log("effect menyala");
    return () => console.log("effect mati");
  }, []);
  return <textarea aria-label="Catatan" placeholder="Tulis lalu pindah tab" />;
}

export default function App() {
  const [tab, setTab] = useState("catatan");
  return (
    <>
      <button onClick={() => setTab("catatan")}>Catatan</button> <button onClick={() => setTab("info")}>Info</button>
      <div style={{ minHeight: 70, paddingTop: 8 }}>
        <Activity mode={tab === "catatan" ? "visible" : "hidden"}><Catatan /></Activity>
        <Activity mode={tab === "info" ? "visible" : "hidden"}><p>Kedai buka pukul 08.00.</p></Activity>
      </div>
    </>
  );
}
```
Tulis sesuatu, pindah ke **Info**, lalu kembali. Tulisannya masih ada.
### Yang terjadi saat hidden
- Elemennya disembunyikan dengan `display: none`.
- State dan isian tetap disimpan.
- Semua effect dibersihkan, seolah komponennya hilang. Karena itu video dan timer berhenti, asalkan pembersihnya ditulis.
- Isinya tetap diperbarui, tetapi dengan prioritas rendah.
### Tiga cara menyembunyikan
: {buka && <A />} :: Komponen dibuang. Cocok kalau jarang dibuka lagi.
: <Activity mode="hidden"> :: State disimpan, effect mati. Cocok untuk tab dan panel samping.
: CSS display: none :: State disimpan, effect tetap berjalan.
### Menyiapkan lebih awal
Bagian yang `hidden` sejak awal tetap dirender di belakang. Data dan kodenya bisa dimuat sebelum dibuka, sehingga tab terasa langsung terbuka.
?? rx-activity-simpan | perbaiki | Isian yang hilang | 25
Isian hilang setiap panel ditutup. Ganti cara menyembunyikannya dengan `Activity`.
```start
import { Activity, useState } from "react";

export default function App() {
  const [buka, setBuka] = useState(true);
  return (
    <>
      <button onClick={() => setBuka(!buka)}>Panel</button>
      {buka && <input aria-label="Catatan" />}
    </>
  );
}
```
```solve
import { Activity, useState } from "react";

export default function App() {
  const [buka, setBuka] = useState(true);
  return (
    <>
      <button onClick={() => setBuka(!buka)}>Panel</button>
      <Activity mode={buka ? "visible" : "hidden"}>
        <input aria-label="Catatan" />
      </Activity>
    </>
  );
}
```
= isi("input", "tanpa es").then(() => klik("button", 2)).then(() => document.querySelector("input").value) ==> "tanpa es" :: Isian tetap ada setelah ditutup dan dibuka
* `mode` berisi `"visible"` atau `"hidden"`.
## rx-view-transition | Animasi dengan ViewTransition | Komponen baru yang stabil di React 19.3. | 9 | ViewTransition,react-19-3,useTransition
React 19.3 membawa `<ViewTransition>` ke versi stabil. Komponen ini menganimasikan elemen yang muncul, hilang, atau berpindah, memakai kemampuan bawaan browser.
```react
import { startTransition, useState, ViewTransition } from "react";

export default function App() {
  const [menu, setMenu] = useState(["Kopi", "Teh", "Roti", "Pisang"]);
  const acak = () => startTransition(() => setMenu(menu.toReversed()));
  const kurang = () => startTransition(() => setMenu(menu.slice(1)));
  return (
    <>
      <button onClick={acak}>Balik urutan</button> <button onClick={kurang}>Ambil satu</button>
      <ul>
        {menu.map((x) => (
          <ViewTransition key={x}><li>{x}</li></ViewTransition>
        ))}
      </ul>
    </>
  );
}
---
ul { padding: 0; list-style: none; }
li { padding: 8px 12px; margin: 6px 0; background: #e0f2fe; border-radius: 8px; }
```
### Syaratnya
1. Bungkus elemen dengan `<ViewTransition>`.
2. Ubah state di dalam `startTransition`. Perubahan biasa tidak dianimasikan, karena dianggap mendesak.
### Jenis animasi
: enter :: Komponennya baru ditambahkan.
: exit :: Komponennya dihapus.
: update :: Isi, ukuran, atau posisinya berubah.
: share :: Elemen dengan `name` sama hilang di satu tempat dan muncul di tempat lain, misalnya gambar kecil yang membesar menjadi halaman rincian.
Bawaannya adalah memudar pelan. Untuk gaya sendiri, beri nama kelas lalu tulis animasinya di CSS:
```jsx
<ViewTransition enter="masuk" exit="keluar" default="none">
  <Kartu />
</ViewTransition>
```
```css
::view-transition-new(.masuk) { animation: naik 250ms ease-out; }
::view-transition-old(.keluar) { animation: naik 200ms ease-in reverse; }
@keyframes naik { from { opacity: 0; translate: 0 16px; } }
```
### Hormati pengaturan pengguna
React **tidak** mematikan animasi secara otomatis untuk pengguna yang mengurangi gerakan. Tulis sendiri:
```css
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; }
}
```
### Kalau browser tidak mendukung
Perubahannya tetap terjadi, hanya tanpa animasi. Butuh React 19.3 ke atas.
> Jangan memanggil `document.startViewTransition` sendiri di aplikasi yang memakai komponen ini. React sudah mengurusnya.
?? rx-view-transition-daftar | isi | Kartu yang muncul halus | 25
Bungkus paragraf supaya dianimasikan, dan ubah state-nya di dalam transisi.
```start
import { startTransition, useState, ViewTransition } from "react";

export default function App() {
  const [buka, setBuka] = useState(false);
  return (
    <>
      <button onClick={() => ___(() => setBuka(!buka))}>Info</button>
      {buka && <___><p>Buka sampai 21.00</p></___>}
    </>
  );
}
```
```solve
import { startTransition, useState, ViewTransition } from "react";

export default function App() {
  const [buka, setBuka] = useState(false);
  return (
    <>
      <button onClick={() => startTransition(() => setBuka(!buka))}>Info</button>
      {buka && <ViewTransition><p>Buka sampai 21.00</p></ViewTransition>}
    </>
  );
}
```
= klik("button").then(() => tunggu(100)).then(() => teks("p")) ==> "Buka sampai 21.00" :: Info tampil setelah ditekan
~ startTransition(() => setBuka( :: State diubah di dalam transisi
* Kedua namanya sudah diimpor di baris pertama.
## rx-metadata | Judul halaman, meta, dan memuat lebih awal | title dan link dari komponen mana pun. | 7 | title,link,preload,react-19
Sejak React 19, `<title>`, `<meta>`, dan `<link>` boleh ditulis di dalam komponen. React memindahkannya ke `<head>`.
```react
import { useState } from "react";

function Halaman({ nama }) {
  return (
    <article>
      <title>{`${nama} | Kedai Sabrina`}</title>
      <meta name="description" content={`Pesan ${nama} dari Kedai Sabrina`} />
      <h2>{nama}</h2>
    </article>
  );
}

export default function App() {
  const [nama, setNama] = useState("Kopi susu");
  return (
    <>
      <button onClick={() => setNama("Teh melati")}>Ganti halaman</button>{" "}
      <button onClick={() => console.log(document.title)}>Lihat judul tab</button>
      <Halaman nama={nama} />
    </>
  );
}
```
### Yang perlu diingat
- Isi `<title>` harus **satu teks**. Tulis sebagai satu template literal seperti pada contoh. Bentuk `{nama} | Kedai` menjadi dua potongan dan memicu peringatan.
- Tampilkan satu `<title>` saja dalam satu waktu.
- Mesin pencari dan pratinjau tautan di WhatsApp sering membaca HTML awal. Untuk aplikasi tanpa server, tulis juga judul dan meta utama di `index.html`.
### CSS dari komponen
```jsx
<link rel="stylesheet" href="/peta.css" precedence="default" />
```
Dengan `precedence`, React mengurutkan CSS-nya, tidak memuat dua kali, dan menunggu CSS siap sebelum menampilkan komponennya.
### Memuat lebih awal
`react-dom` menyediakan fungsi untuk memberi tahu browser apa yang akan dibutuhkan:
```jsx
import { preconnect, preload } from "react-dom";

preconnect("https://api.kedaisabrina.id");
preload("/font/inter.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
```
: preconnect :: Membuka sambungan ke server lain lebih awal.
: preload :: Mengunduh berkas yang pasti dipakai di halaman ini.
: preinit :: Mengunduh sekaligus menjalankan skrip atau CSS.
Pakai hanya untuk yang benar-benar penting. Kalau semuanya didahulukan, tidak ada yang didahulukan.
?? rx-metadata-judul | perbaiki | Judul yang terpecah | 20
Jadikan isi `<title>` satu teks utuh.
```start
export default function App() {
  const jumlah = 3;
  return (
    <>
      <title>Keranjang ({jumlah})</title>
      <p>Keranjang</p>
    </>
  );
}
```
```solve
export default function App() {
  const jumlah = 3;
  return (
    <>
      <title>{`Keranjang (${jumlah})`}</title>
      <p>Keranjang</p>
    </>
  );
}
```
= document.title ==> "Keranjang (3)" :: Judul tab benar
~ <title>{` :: Judul ditulis sebagai satu teks
* Pakai template literal di dalam kurung kurawal.
