# Ref, effect, dan hook sendiri
## rx-ref | Ref: ingatan yang tidak tampil | Menyimpan nilai tanpa merender ulang. | 8 | referencing-values-with-refs,useRef
Kadang komponen perlu mengingat sesuatu yang **tidak ditampilkan**, misalnya nomor timer. Untuk itu ada `useRef`.
```react
import { useRef, useState } from "react";

export default function App() {
  const [detik, setDetik] = useState(0);
  const timer = useRef(null);

  function mulai() {
    if (timer.current !== null) return;
    timer.current = setInterval(() => setDetik((d) => d + 1), 1000);
  }
  function henti() {
    clearInterval(timer.current);
    timer.current = null;
  }

  return (
    <>
      <p>{detik} detik</p>
      <button onClick={mulai}>Mulai</button> <button onClick={henti}>Berhenti</button>
    </>
  );
}
```
`useRef(null)` mengembalikan objek `{ current: null }`. Isinya bebas dibaca dan diubah lewat `.current`. React mengembalikan objek yang sama di setiap render.
### Perbedaan ref dan state
: Mengubahnya :: State memicu render ulang. Ref tidak.
: Cara mengubah :: State lewat `setX`. Ref langsung: `ref.current = 5`.
: Dibaca saat render :: State boleh. Ref sebaiknya tidak.
: Cocok untuk :: State untuk yang terlihat. Ref untuk yang tidak terlihat.
### Kalau salah memilih
```react
import { useRef } from "react";

export default function App() {
  const jumlah = useRef(0);
  return (
    <button onClick={() => { jumlah.current++; console.log(jumlah.current); }}>
      Ditekan {jumlah.current} kali
    </button>
  );
}
```
Nilainya bertambah di konsol, tetapi tulisannya tetap 0 karena React tidak tahu ada perubahan. Data yang tampil harus memakai state.
### Kapan memakai ref?
- Nomor timer dari `setTimeout` dan `setInterval`.
- Elemen halaman, dibahas di materi berikutnya.
- Objek pustaka lain, misalnya peta atau grafik.
### Jangan membaca atau mengubah ref saat render
Ubah ref di penangan event atau effect. Kalau diubah saat render, komponennya tidak lagi murni dan hasilnya sulit ditebak.
?? rx-ref-pilih | perbaiki | Angka di layar yang diam | 20
Angkanya harus terlihat berubah. Ganti ref dengan alat yang tepat.
```start
import { useRef } from "react";

export default function App() {
  const n = useRef(0);
  return <button onClick={() => { n.current = n.current + 1; }}>{n.current}</button>;
}
```
```solve
import { useState } from "react";

export default function App() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}
```
= klik("button", 3).then(() => teks("button")) ==> "3" :: Angka mengikuti tekanan
* Nilai yang tampil di layar disimpan di state.
## rx-ref-dom | Menyentuh elemen halaman | Fokus, gulir, dan ukuran lewat ref. | 9 | manipulating-the-dom-with-refs,useRef,common
React sudah mengurus isi halaman. Tetapi beberapa hal hanya bisa dilakukan lewat elemennya langsung: memindahkan fokus, menggulir, mengukur, dan memutar video.
```react
import { useRef } from "react";

export default function App() {
  const kolom = useRef(null);
  return (
    <>
      <input ref={kolom} aria-label="Cari" placeholder="Cari menu" />{" "}
      <button onClick={() => kolom.current.focus()}>Pindah ke kolom</button>
    </>
  );
}
```
### Cara kerjanya
1. `useRef(null)` menyiapkan tempat kosong.
2. `ref={kolom}` meminta React mengisi `kolom.current` dengan elemennya setelah tampil.
3. Penangan event memakai elemen itu seperti di JavaScript biasa.
4. Saat elemennya hilang, React mengisinya kembali dengan `null`.
Selama render pertama nilainya masih `null`, jadi pakai hanya di penangan event atau effect.
### Menggulir ke elemen
```react
import { useRef } from "react";

export default function App() {
  const akhir = useRef(null);
  return (
    <div style={{ height: 130, overflow: "auto", border: "1px solid #999", padding: 8 }}>
      <button onClick={() => akhir.current.scrollIntoView({ behavior: "smooth", block: "nearest" })}>Ke bawah</button>
      {Array.from({ length: 12 }, (_, i) => <p key={i}>Pesanan {i + 1}</p>)}
      <p ref={akhir}>Pesanan terakhir</p>
    </div>
  );
}
```
### Ref untuk banyak elemen
`useRef` tidak boleh dipanggil di dalam `map`. Berikan **fungsi** ke `ref`, lalu kumpulkan elemennya di `Map`. Sejak React 19, fungsi ini boleh mengembalikan fungsi pembersih.
```react
import { useRef } from "react";

const MENU = ["Kopi", "Teh", "Roti"];

export default function App() {
  const kolom = useRef(new Map());
  return (
    <>
      {MENU.map((nama) => (
        <p key={nama}>
          <button onClick={() => kolom.current.get(nama).focus()}>{nama}</button>{" "}
          <input
            aria-label={`Jumlah ${nama}`}
            ref={(el) => {
              kolom.current.set(nama, el);
              return () => kolom.current.delete(nama);
            }}
          />
        </p>
      ))}
    </>
  );
}
```
### Yang jangan dilakukan
Jangan menambah, menghapus, atau mengubah isi elemen yang diurus React lewat ref, misalnya `ref.current.remove()`. React mengira elemennya masih ada, lalu aplikasi rusak saat memperbarui.
! Cannot read properties of null (reading 'focus') | Ref masih kosong. | Dipakai saat render, atau elemennya sedang tidak ditampilkan. | Pakai di penangan event, atau tulis `ref.current?.focus()`.
?? rx-ref-dom-fokus | isi | Fokus ke kolom | 20
Lengkapi supaya menekan tombol memindahkan fokus ke kolom.
```start
import { useRef } from "react";

export default function App() {
  const kolom = ___;
  return (
    <>
      <input ___={kolom} aria-label="Nama" />
      <button onClick={() => kolom.current.___()}>Isi nama</button>
    </>
  );
}
```
```solve
import { useRef } from "react";

export default function App() {
  const kolom = useRef(null);
  return (
    <>
      <input ref={kolom} aria-label="Nama" />
      <button onClick={() => kolom.current.focus()}>Isi nama</button>
    </>
  );
}
```
= klik("button").then(() => fokus()) ==> "INPUT" :: Fokus berpindah ke kolom
* Mulai dari `useRef(null)`.
* Pasang di elemen dengan atribut `ref`.
## rx-ref-komponen | Ref untuk komponen sendiri | ref sebagai props dan useImperativeHandle. | 8 | useImperativeHandle,forwardRef,react-19,manipulating-the-dom-with-refs
Komponen buatanmu tidak otomatis memberikan elemen di dalamnya. Komponen itu yang memutuskan, dengan menerima `ref`.
### React 19: ref adalah props biasa
```react
import { useRef } from "react";

function Kolom({ label, ref }) {
  return <label>{label} <input ref={ref} /></label>;
}

export default function App() {
  const nama = useRef(null);
  return (
    <>
      <Kolom label="Nama" ref={nama} />{" "}
      <button onClick={() => nama.current.focus()}>Fokus</button>
    </>
  );
}
```
### Proyek lama: forwardRef
Sebelum React 19, komponen harus dibungkus `forwardRef`. Kamu akan sering melihatnya di pustaka lama. Cara ini masih berjalan, tetapi tidak diperlukan lagi untuk kode baru.
```jsx
import { forwardRef } from "react";

const Kolom = forwardRef(function Kolom({ label }, ref) {
  return <label>{label} <input ref={ref} /></label>;
});
```
### Membatasi yang boleh dipakai
`useImperativeHandle` memberikan perintah tertentu saja, bukan seluruh elemennya.
```react
import { useImperativeHandle, useRef } from "react";

function Kolom({ ref }) {
  const isi = useRef(null);
  useImperativeHandle(ref, () => ({
    fokus: () => isi.current.focus(),
    kosongkan: () => { isi.current.value = ""; },
  }), []);
  return <input ref={isi} aria-label="Catatan" defaultValue="Tanpa gula" />;
}

export default function App() {
  const catatan = useRef(null);
  return (
    <>
      <Kolom ref={catatan} />{" "}
      <button onClick={() => { catatan.current.kosongkan(); catatan.current.fokus(); }}>Kosongkan</button>
    </>
  );
}
```
> Pakai ref untuk **perintah** seperti fokus dan gulir. Kalau bisa ditulis sebagai props, pakai props. `<Modal buka={true} />` lebih baik daripada `modal.current.buka()`.
?? rx-ref-komponen-teruskan | perbaiki | Ref yang tidak sampai | 20
`Kolom` belum meneruskan `ref` ke `input`. Perbaiki dengan cara React 19.
```start
import { useRef } from "react";

function Kolom({ label }) {
  return <label>{label} <input /></label>;
}

export default function App() {
  const kolom = useRef(null);
  return (
    <>
      <Kolom label="Kota" ref={kolom} />
      <button onClick={() => kolom.current.focus()}>Fokus</button>
    </>
  );
}
```
```solve
import { useRef } from "react";

function Kolom({ label, ref }) {
  return <label>{label} <input ref={ref} /></label>;
}

export default function App() {
  const kolom = useRef(null);
  return (
    <>
      <Kolom label="Kota" ref={kolom} />
      <button onClick={() => kolom.current.focus()}>Fokus</button>
    </>
  );
}
```
= klik("button").then(() => fokus()) ==> "INPUT" :: Fokus sampai ke input di dalam Kolom
* Ambil `ref` dari props, lalu pasang di `input`.
## rx-effect | useEffect: menyesuaikan dengan dunia luar | Kapan dipakai dan bagaimana urutannya. | 11 | synchronizing-with-effects,useEffect
Komponen harus murni, tetapi kadang perlu berhubungan dengan sesuatu **di luar React**: judul tab, timer, pustaka peta, atau koneksi server. **Effect** berjalan setelah tampilan selesai diperbarui.
```react
import { useEffect, useState } from "react";

export default function App() {
  const [jumlah, setJumlah] = useState(0);
  useEffect(() => {
    document.title = `Keranjang (${jumlah})`;
    console.log("Judul tab:", document.title);
  }, [jumlah]);
  return <button onClick={() => setJumlah(jumlah + 1)}>Tambah: {jumlah}</button>;
}
```
### Membaca useEffect
: useEffect(() => { ... }) :: Kode yang dijalankan setelah tampil.
: [jumlah] :: Daftar ketergantungan. Effect berjalan lagi hanya jika salah satunya berubah.
### Tiga bentuk ketergantungan
: Tanpa daftar :: Berjalan setelah **setiap** render.
: [] :: Berjalan sekali setelah komponen pertama tampil.
: [a, b] :: Berjalan setelah pertama tampil, lalu setiap `a` atau `b` berubah.
### Urutannya
```react
import { useEffect, useState } from "react";

export default function App() {
  const [n, setN] = useState(0);
  console.log("1. render", n);
  useEffect(() => {
    console.log("2. effect", n);
  }, [n]);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}
```
### Event atau effect?
Tanyakan **mengapa** kode itu berjalan.
: Karena pengguna menekan tombol :: Penangan event. Contohnya mengirim pesanan.
: Karena komponen terlihat di layar :: Effect. Contohnya menyambung ke server obrolan.
```banding jsx
useEffect(() => {
  if (dikirim) kirimPesanan(isi);
}, [dikirim, isi]);
---
function tekanKirim() {
  kirimPesanan(isi);
}
---
Effect akan mengirim lagi setiap kali `isi` berubah. Penangan event berjalan tepat satu kali saat ditekan.
```
### Effect yang berputar terus
```jsx
useEffect(() => {
  setJumlah(jumlah + 1);
});
```
Effect mengubah state, state memicu render, render memicu effect lagi. Jangan mengubah state yang juga menjadi pemicunya.
> Banyak aplikasi hanya butuh sedikit `useEffect`. Materi **Kamu mungkin tidak butuh effect** membahas yang sering salah pakai.
! Maximum update depth exceeded | Komponen terus memperbarui dirinya. | Effect mengubah state yang ada di daftar ketergantungannya, atau tidak punya daftar. | Periksa apakah effect itu memang diperlukan.
?? rx-effect-judul | isi | Judul tab mengikuti nama | 20
Ubah `document.title` menjadi isi `nama`, hanya saat `nama` berubah.
```start
import { useEffect, useState } from "react";

export default function App() {
  const [nama, setNama] = useState("Sabrina");
  ___(() => {
    document.title = nama;
  }, ___);
  return <input aria-label="Nama" value={nama} onChange={(e) => setNama(e.target.value)} />;
}
```
```solve
import { useEffect, useState } from "react";

export default function App() {
  const [nama, setNama] = useState("Sabrina");
  useEffect(() => {
    document.title = nama;
  }, [nama]);
  return <input aria-label="Nama" value={nama} onChange={(e) => setNama(e.target.value)} />;
}
```
= document.title ==> "Sabrina" :: Judul awal terisi
= isi("input", "Budi").then(() => document.title) ==> "Budi" :: Judul mengikuti ketikan
* Hook-nya `useEffect`.
* Ketergantungannya ditulis dalam array.
## rx-effect-bersih | Membersihkan effect | Timer, pendengar, dan StrictMode. | 9 | synchronizing-with-effects,useEffect,StrictMode
Kalau effect **memulai** sesuatu, ia harus bisa **menghentikannya**. Caranya: kembalikan sebuah fungsi.
```react
import { useEffect, useState } from "react";

function Jam() {
  const [detik, setDetik] = useState(0);
  useEffect(() => {
    console.log("timer dimulai");
    const id = setInterval(() => setDetik((d) => d + 1), 1000);
    return () => {
      console.log("timer dihentikan");
      clearInterval(id);
    };
  }, []);
  return <p>{detik} detik</p>;
}

export default function App() {
  const [tampil, setTampil] = useState(true);
  return (
    <>
      <button onClick={() => setTampil(!tampil)}>{tampil ? "Sembunyikan" : "Tampilkan"}</button>
      {tampil && <Jam />}
    </>
  );
}
```
Tanpa `clearInterval`, timer tetap berjalan walaupun jamnya sudah tidak ada. Setiap kali dibuka lagi, timernya bertambah satu.
### Kapan fungsi pembersih berjalan?
1. Sebelum effect dijalankan lagi karena ketergantungannya berubah.
2. Saat komponen dihapus dari layar.
```react
import { useEffect, useState } from "react";

export default function App() {
  const [ruang, setRuang] = useState("dapur");
  useEffect(() => {
    console.log("masuk", ruang);
    return () => console.log("keluar", ruang);
  }, [ruang]);
  return <button onClick={() => setRuang(ruang === "dapur" ? "kasir" : "dapur")}>Pindah dari {ruang}</button>;
}
```
Perhatikan: pembersihnya memakai nilai **lama**, sesuai render tempat ia dibuat.
### Pasangan yang harus dibersihkan
: setInterval, setTimeout :: `clearInterval`, `clearTimeout`.
: addEventListener :: `removeEventListener` dengan fungsi yang sama.
: new WebSocket() :: `.close()`.
: observer.observe() :: `.disconnect()`.
: fetch :: `AbortController`.
### Mengapa effect berjalan dua kali?
Saat pengembangan, `StrictMode` memasang komponen, melepasnya, lalu memasangnya lagi. Tujuannya memeriksa apakah pembersihnya bekerja.
```react
import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";

function Sambungan() {
  useEffect(() => {
    console.log("tersambung");
    return () => console.log("terputus");
  }, []);
  return <p>Lihat konsol</p>;
}

createRoot(document.getElementById("root")).render(<StrictMode><Sambungan /></StrictMode>);
```
Ini **tidak** terjadi setelah aplikasi dibangun. Kalau hasilnya aneh karena dua kali, yang perlu diperbaiki adalah pembersihnya, bukan `StrictMode`-nya.
?? rx-effect-bersih-ukuran | perbaiki | Pendengar yang tertinggal | 25
Pendengar `klik-kedai` masih aktif setelah komponen `Bel` disembunyikan. Tambahkan pembersihnya.
```start
import { useEffect, useState } from "react";

function Bel() {
  useEffect(() => {
    const bunyi = () => console.log("Ting!");
    window.addEventListener("klik-kedai", bunyi);
  }, []);
  return <p>Bel aktif</p>;
}

export default function App() {
  const [ada, setAda] = useState(true);
  return (
    <>
      <button onClick={() => setAda(!ada)}>Bel</button>
      {ada && <Bel />}
    </>
  );
}
```
```solve
import { useEffect, useState } from "react";

function Bel() {
  useEffect(() => {
    const bunyi = () => console.log("Ting!");
    window.addEventListener("klik-kedai", bunyi);
    return () => window.removeEventListener("klik-kedai", bunyi);
  }, []);
  return <p>Bel aktif</p>;
}

export default function App() {
  const [ada, setAda] = useState(true);
  return (
    <>
      <button onClick={() => setAda(!ada)}>Bel</button>
      {ada && <Bel />}
    </>
  );
}
```
= tunggu(20).then(() => { window.dispatchEvent(new Event("klik-kedai")); return klik("button"); }).then(() => { window.dispatchEvent(new Event("klik-kedai")); return jumlah("p"); }) ==> 0 :: Bel sudah disembunyikan
$ Ting!
* Kembalikan fungsi dari effect.
* Hapus dengan `removeEventListener` dan fungsi yang sama.
## rx-effect-syarat | Daftar ketergantungan yang benar | Semua nilai yang dipakai harus ditulis. | 10 | lifecycle-of-reactive-effects,removing-effect-dependencies,hooks-lint
Daftar ketergantungan **bukan** pilihanmu. Isinya ditentukan oleh kode di dalam effect: setiap props, state, atau variabel komponen yang dibaca harus ditulis.
### Akibat berbohong kepada React
```react
import { useEffect, useState } from "react";

export default function App() {
  const [langkah, setLangkah] = useState(1);
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setN((x) => x + langkah), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <>
      <p>{n}</p>
      <button onClick={() => setLangkah(langkah + 1)}>Langkah: {langkah}</button>
    </>
  );
}
```
Tombolnya mengubah `langkah`, tetapi hitungannya tetap bertambah 1. Effect masih memegang nilai lama karena daftarnya kosong. Yang benar: `[langkah]`.
### Biarkan pemeriksa kode yang mengingatkan
Aturan `react-hooks/exhaustive-deps` menunjukkan ketergantungan yang kurang. Jangan mematikan peringatannya. Kalau daftarnya terasa terlalu panjang, **ubah kodenya**, bukan daftarnya.
### Cara mengurangi ketergantungan
**1. Pakai bentuk fungsi pada `set`.** `setN((x) => x + 1)` tidak perlu membaca `n`.
**2. Pindahkan objek dan fungsi ke dalam effect.** Objek yang dibuat di komponen selalu baru di setiap render, sehingga effect berjalan terus.
```banding jsx
const pilihan = { ruang: idRuang };
useEffect(() => {
  sambungkan(pilihan);
}, [pilihan]);
---
useEffect(() => {
  const pilihan = { ruang: idRuang };
  sambungkan(pilihan);
}, [idRuang]);
---
`{}` yang baru tidak pernah sama dengan `{}` sebelumnya. `idRuang` berupa teks atau angka, jadi bisa dibandingkan dengan benar.
```
**3. Pindahkan nilai tetap ke luar komponen.** Nilai yang tidak pernah berubah bukan ketergantungan.
**4. Pisahkan effect.** Satu effect mengurus satu hal.
### Yang tidak perlu ditulis
: Fungsi set dari useState dan dispatch dari useReducer :: Tidak pernah berubah.
: Objek dari useRef :: Objeknya selalu sama.
: Variabel di luar komponen :: Bukan bagian dari render.
### Cara React membandingkan
React memakai `Object.is`. Teks dan angka dibandingkan isinya. Objek, array, dan fungsi dibandingkan apakah **benda yang sama**, bukan isinya.
```run
console.log(Object.is("dapur", "dapur"));
console.log(Object.is({ a: 1 }, { a: 1 }));
```
?? rx-effect-syarat-lengkap | perbaiki | Ruang yang tidak ikut berganti | 20
Konsol harus menulis setiap ruang yang dipilih. Perbaiki daftar ketergantungannya.
```start
import { useEffect, useState } from "react";

export default function App() {
  const [ruang, setRuang] = useState("dapur");
  useEffect(() => {
    console.log("Masuk", ruang);
  }, []);
  return <button onClick={() => setRuang("kasir")}>Ke kasir</button>;
}
```
```solve
import { useEffect, useState } from "react";

export default function App() {
  const [ruang, setRuang] = useState("dapur");
  useEffect(() => {
    console.log("Masuk", ruang);
  }, [ruang]);
  return <button onClick={() => setRuang("kasir")}>Ke kasir</button>;
}
```
= klik("button").then(() => tunggu(20)).then(() => teks("button")) ==> "Ke kasir" :: Tombolnya bisa ditekan
$ Masuk dapur
$ Masuk kasir
* Effect membaca `ruang`, jadi harus ditulis di daftarnya.
## rx-effect-fetch | Mengambil data dengan effect | Memuat, gagal, dan jawaban yang terlambat. | 12 | synchronizing-with-effects,you-might-not-need-an-effect,useEffect
Cara dasar mengambil data adalah `fetch` di dalam effect. Ada tiga keadaan yang harus ditampilkan: memuat, gagal, dan berhasil.
```react
import { useEffect, useState } from "react";

export default function App() {
  const [menu, setMenu] = useState([]);
  const [status, setStatus] = useState("memuat");

  useEffect(() => {
    const batal = new AbortController();
    async function ambil() {
      try {
        const jawaban = await fetch("/api/menu", { signal: batal.signal });
        if (!jawaban.ok) throw new Error("Server menjawab " + jawaban.status);
        setMenu(await jawaban.json());
        setStatus("berhasil");
      } catch (error) {
        if (error.name !== "AbortError") setStatus("gagal");
      }
    }
    ambil();
    return () => batal.abort();
  }, []);

  if (status === "memuat") return <p>Memuat menu…</p>;
  if (status === "gagal") return <p role="alert">Menu gagal dimuat. Periksa koneksimu.</p>;
  return <ul>{menu.map((x) => <li key={x.id}>{x.nama}: Rp{x.harga.toLocaleString("id-ID")}</li>)}</ul>;
}
```
> Aplikasi ini menyediakan alamat latihan `/api/menu`, supaya contoh tetap berjalan tanpa internet.
### Bagian pentingnya
: Fungsi async di dalam :: Fungsi yang diberikan ke `useEffect` tidak boleh `async`, karena harus mengembalikan pembersih, bukan Promise.
: jawaban.ok :: `fetch` tidak menganggap status 404 atau 500 sebagai kesalahan. Harus diperiksa sendiri.
: AbortController :: Membatalkan permintaan saat komponennya hilang atau datanya berganti.
### Jawaban yang datang terlambat
Pengguna membuka menu 1, lalu cepat pindah ke menu 2. Kalau jawaban menu 1 datang belakangan, layarnya menampilkan data yang salah. Ini disebut *race condition*. Pembersih mencegahnya:
```react
import { useEffect, useState } from "react";

function Rincian({ id }) {
  const [menu, setMenu] = useState(null);
  useEffect(() => {
    let abaikan = false;
    setMenu(null);
    fetch(`/api/menu/${id}`)
      .then((x) => x.json())
      .then((data) => { if (!abaikan) setMenu(data); });
    return () => { abaikan = true; };
  }, [id]);
  return <p>{menu ? `${menu.nama}: Rp${menu.harga}` : "Memuat…"}</p>;
}

export default function App() {
  const [id, setId] = useState(1);
  return (
    <>
      {[1, 2, 3].map((x) => <button key={x} onClick={() => setId(x)}>Menu {x}</button>)}
      <Rincian id={id} />
    </>
  );
}
```
### Kelemahan cara ini
- Data diambil ulang setiap komponen tampil, tanpa simpanan.
- Komponen anak baru mulai mengambil setelah induknya selesai, sehingga berantai dan lambat.
- Tidak berjalan di server.
- Kodenya panjang dan mudah salah.
Dokumentasi React menyarankan memakai cara bawaan framework, atau pustaka seperti **TanStack Query**. Tetap penting memahami cara dasarnya, karena banyak proyek lama memakainya.
! destroy is not a function | Effect mengembalikan sesuatu yang bukan fungsi. | Fungsi effect ditulis `async`. | Buat fungsi `async` di dalam effect, lalu panggil.
?? rx-effect-fetch-jumlah | tulis | Menghitung menu | 30
Ambil `/api/menu` saat komponen tampil, lalu tampilkan jumlahnya, misalnya `3 menu`. Selama menunggu, tampilkan `Memuat`.
```start
import { useEffect, useState } from "react";

export default function App() {
  const [menu, setMenu] = useState(null);

  return <p>Memuat</p>;
}
```
```solve
import { useEffect, useState } from "react";

export default function App() {
  const [menu, setMenu] = useState(null);
  useEffect(() => {
    fetch("/api/menu").then((x) => x.json()).then(setMenu);
  }, []);
  return <p>{menu ? `${menu.length} menu` : "Memuat"}</p>;
}
```
= tunggu(200).then(() => teks("p")) ==> "3 menu" :: Jumlah menu tampil setelah dimuat
~ Memuat :: Ada tampilan saat menunggu
* Tulis `useEffect` dengan daftar kosong.
* Simpan hasil `json()` dengan `setMenu`.
## rx-tanpa-effect | Kamu mungkin tidak butuh effect | Enam kebiasaan yang bisa dibuang. | 11 | you-might-not-need-an-effect
Effect adalah jalan keluar dari React, bukan alat utama. Kalau tidak ada sistem luar yang terlibat, kemungkinan besar effect tidak diperlukan.
### 1. Menghitung dari data yang ada
```banding jsx
const [lengkap, setLengkap] = useState("");
useEffect(() => {
  setLengkap(depan + " " + belakang);
}, [depan, belakang]);
---
const lengkap = depan + " " + belakang;
---
Versi effect merender dua kali dan sempat menampilkan nilai lama.
```
### 2. Hitungan yang berat
Simpan hasilnya dengan `useMemo`, atau serahkan kepada React Compiler. Bukan dengan effect.
### 3. Mengulang state saat props berubah
```banding jsx
useEffect(() => {
  setKomentar("");
}, [idPengguna]);
---
<Profil key={idPengguna} id={idPengguna} />
---
`key` mengulang semua state di dalamnya sekaligus, tanpa render tambahan.
```
### 4. Menanggapi tindakan pengguna
Mengirim data, menampilkan pemberitahuan, dan pindah halaman termasuk **penangan event**, karena terjadi akibat tekanan tombol.
### 5. Rantai effect
```banding jsx
useEffect(() => { setPoin(jumlah * 10); }, [jumlah]);
useEffect(() => { setLevel(poin > 50 ? 2 : 1); }, [poin]);
---
const poin = jumlah * 10;
const level = poin > 50 ? 2 : 1;
---
Setiap effect memicu render berikutnya. Menghitung langsung selesai dalam satu render.
```
### 6. Memberi tahu induk
Jangan memanggil `onUbah` di dalam effect. Panggil bersamaan dengan `set` di penangan event, atau angkat state-nya ke induk.
### Yang memang butuh effect
- Menyambung ke server obrolan atau WebSocket.
- Memakai pustaka bukan React, misalnya peta.
- Mendengarkan event `window` seperti `resize` atau `offline`.
- Mengubah `document.title`. Di React 19, ini pun bisa memakai `<title>`.
### Pertanyaan penentu
Hapus effect-nya dalam pikiranmu. Apakah ada sesuatu **di luar React** yang tidak lagi sejalan? Kalau tidak ada, effect itu tidak diperlukan.
?? rx-tanpa-effect-hapus | perbaiki | Membuang effect | 25
Buang `useEffect` dan state `total`. Hasil di layar harus tetap benar.
```start
import { useEffect, useState } from "react";

export default function App() {
  const [isi, setIsi] = useState([10000, 5000]);
  const [total, setTotal] = useState(0);
  useEffect(() => {
    setTotal(isi.reduce((a, b) => a + b, 0));
  }, [isi]);
  return <button onClick={() => setIsi([...isi, 2000])}>{total}</button>;
}
```
```solve
import { useState } from "react";

export default function App() {
  const [isi, setIsi] = useState([10000, 5000]);
  const total = isi.reduce((a, b) => a + b, 0);
  return <button onClick={() => setIsi([...isi, 2000])}>{total}</button>;
}
```
= klik("button").then(() => teks("button")) ==> "17000" :: Total tetap benar
!~ useEffect( :: Tidak memakai effect
!~ setTotal :: Tidak ada state total
* Hitung `total` langsung di badan komponen.
## rx-effect-event | useEffectEvent | Membaca nilai terbaru tanpa menjalankan ulang effect. | 9 | useEffectEvent,separating-events-from-effects,react-19-2
Kadang effect butuh sebuah nilai, tetapi perubahan nilai itu **tidak** boleh menjalankannya lagi. Contohnya: menyambung ke ruang obrolan lalu menampilkan pemberitahuan dengan warna tema. Mengganti tema tidak boleh memutus sambungan.
React 19.2 menyediakan `useEffectEvent` untuk itu.
```react
import { useEffect, useEffectEvent, useState } from "react";

function Obrolan({ ruang, tema }) {
  const saatTersambung = useEffectEvent(() => {
    console.log(`Pemberitahuan ${tema}: masuk ${ruang}`);
  });
  useEffect(() => {
    console.log("menyambung ke", ruang);
    const id = setTimeout(() => saatTersambung(), 300);
    return () => { clearTimeout(id); console.log("memutus", ruang); };
  }, [ruang]);
  return <p>Ruang {ruang}, tema {tema}</p>;
}

export default function App() {
  const [ruang, setRuang] = useState("dapur");
  const [tema, setTema] = useState("terang");
  return (
    <>
      <button onClick={() => setRuang(ruang === "dapur" ? "kasir" : "dapur")}>Ganti ruang</button>{" "}
      <button onClick={() => setTema(tema === "terang" ? "gelap" : "terang")}>Ganti tema</button>
      <Obrolan ruang={ruang} tema={tema} />
    </>
  );
}
```
Tekan **Ganti tema**: sambungan tidak terputus. Tekan **Ganti ruang**: sambungan diganti, dan pemberitahuannya memakai tema terbaru.
### Cara memikirkannya
: Kode di useEffect :: Menyesuaikan diri setiap ketergantungannya berubah.
: Kode di useEffectEvent :: Seperti penangan event yang dipanggil dari effect. Selalu melihat nilai terbaru.
### Aturannya
1. Hanya boleh dipanggil dari dalam effect atau effect event lain. Bukan saat render atau dari penangan klik.
2. Jangan ditulis di daftar ketergantungan.
3. Jangan diberikan ke komponen atau hook lain. Tulis dekat dengan effect yang memakainya.
4. Jangan dipakai hanya untuk membungkam peringatan ketergantungan. Pakai saat logikanya memang berupa kejadian.
> Butuh React 19.2 ke atas. Di versi sebelumnya, orang menyimpan nilai terbaru di ref lalu membacanya dari effect.
?? rx-effect-event-harga | isi | Timer yang tidak diulang | 30
Timer hanya boleh dibuat sekali, tetapi harus menambah sebesar `langkah` yang terbaru.
```start
import { useEffect, useEffectEvent, useState } from "react";

export default function App() {
  const [n, setN] = useState(0);
  const [langkah, setLangkah] = useState(1);
  const detak = ___(() => {
    setN(n + langkah);
  });
  useEffect(() => {
    console.log("timer dibuat");
    const id = setInterval(() => ___, 50);
    return () => clearInterval(id);
  }, []);
  return <button onClick={() => setLangkah(100)}>{n}</button>;
}
```
```solve
import { useEffect, useEffectEvent, useState } from "react";

export default function App() {
  const [n, setN] = useState(0);
  const [langkah, setLangkah] = useState(1);
  const detak = useEffectEvent(() => {
    setN(n + langkah);
  });
  useEffect(() => {
    console.log("timer dibuat");
    const id = setInterval(() => detak(), 50);
    return () => clearInterval(id);
  }, []);
  return <button onClick={() => setLangkah(100)}>{n}</button>;
}
```
= klik("button").then(() => tunggu(180)).then(() => Number(teks("button")) >= 100) ==> true :: Langkah terbaru dipakai
$ timer dibuat
* Bungkus fungsinya dengan `useEffectEvent`.
* Panggil `detak()` di dalam timer.
## rx-hook | Membuat hook sendiri | Memakai ulang logika, bukan tampilannya. | 11 | reusing-logic-with-custom-hooks,useDebugValue
Kalau dua komponen memakai logika yang sama, pindahkan ke fungsi berawalan `use`. Itulah **custom hook**.
```react
import { useEffect, useState } from "react";

function useTersambung() {
  const [tersambung, setTersambung] = useState(navigator.onLine);
  useEffect(() => {
    const ya = () => setTersambung(true);
    const tidak = () => setTersambung(false);
    window.addEventListener("online", ya);
    window.addEventListener("offline", tidak);
    return () => {
      window.removeEventListener("online", ya);
      window.removeEventListener("offline", tidak);
    };
  }, []);
  return tersambung;
}

function Status() {
  return <p>{useTersambung() ? "Tersambung" : "Tidak ada internet"}</p>;
}

function TombolSimpan() {
  const tersambung = useTersambung();
  return <button disabled={!tersambung}>{tersambung ? "Simpan" : "Menunggu internet"}</button>;
}

export default function App() {
  return <><Status /><TombolSimpan /></>;
}
```
Matikan internetmu untuk melihat keduanya berubah.
### Yang dibagi adalah logikanya
Dua komponen yang memakai hook sama **tidak** berbagi state. Masing-masing punya state sendiri, seolah kodenya ditulis dua kali. Kalau ingin berbagi data, angkat state atau pakai context.
### Hook yang mengembalikan banyak hal
```react
import { useState } from "react";

function useKolom(awal = "") {
  const [value, setValue] = useState(awal);
  return {
    props: { value, onChange: (e) => setValue(e.target.value) },
    kosongkan: () => setValue(awal),
  };
}

export default function App() {
  const nama = useKolom();
  const kota = useKolom("Bandung");
  return (
    <>
      <input aria-label="Nama" placeholder="Nama" {...nama.props} />{" "}
      <input aria-label="Kota" {...kota.props} />
      <p>{nama.props.value || "Tanpa nama"} dari {kota.props.value}</p>
      <button onClick={() => { nama.kosongkan(); kota.kosongkan(); }}>Ulangi</button>
    </>
  );
}
```
### Hook untuk menyimpan ke localStorage
```react
import { useEffect, useState } from "react";

function useTersimpan(kunci, awal) {
  const [nilai, setNilai] = useState(() => {
    const lama = localStorage.getItem(kunci);
    return lama === null ? awal : JSON.parse(lama);
  });
  useEffect(() => {
    localStorage.setItem(kunci, JSON.stringify(nilai));
  }, [kunci, nilai]);
  return [nilai, setNilai];
}

export default function App() {
  const [jumlah, setJumlah] = useTersimpan("jumlah", 0);
  return <button onClick={() => setJumlah(jumlah + 1)}>Tersimpan: {jumlah}</button>;
}
```
Di browser biasa, angkanya tetap ada setelah halaman dimuat ulang. Di pratinjau ini penyimpanannya hanya sementara.
### Aturan penamaan
- Diawali `use` lalu huruf besar: `useTersambung`.
- Kalau fungsinya tidak memanggil hook apa pun, jangan diawali `use`. Itu hanya fungsi biasa.
- Namanya menjelaskan tujuannya. `useMenu` lebih baik daripada `useSaatTampil`.
### useDebugValue
Untuk hook di pustaka bersama, `useDebugValue(tersambung ? "Daring" : "Luring")` menampilkan keterangan di React DevTools. Tidak perlu dipasang di setiap hook.
?? rx-hook-saklar | tulis | Hook useSaklar | 30
Buat hook `useSaklar` yang mengembalikan `[nyala, balik]`. Awalnya `false`, dan `balik()` membalik nilainya.
```start
import { useState } from "react";

// Tulis useSaklar di sini

export default function App() {
  const [nyala, balik] = useSaklar();
  return <button onClick={balik}>{nyala ? "Nyala" : "Mati"}</button>;
}
```
```solve
import { useState } from "react";

function useSaklar() {
  const [nyala, setNyala] = useState(false);
  const balik = () => setNyala((x) => !x);
  return [nyala, balik];
}

export default function App() {
  const [nyala, balik] = useSaklar();
  return <button onClick={balik}>{nyala ? "Nyala" : "Mati"}</button>;
}
```
= klik("button").then(() => teks("button")) ==> "Nyala" :: Ditekan sekali menjadi Nyala
= klik("button").then(() => teks("button")) ==> "Mati" :: Ditekan lagi menjadi Mati
* Simpan nilainya dengan `useState(false)` di dalam hook.
* Kembalikan array berisi nilai dan fungsinya.
## rx-hook-aturan | Aturan hook | Di mana hook boleh dipanggil. | 7 | rules-of-hooks,hooks-lint,components-and-hooks-must-be-pure
React mengandalkan **urutan** pemanggilan hook. Ada dua aturan.
### 1. Hanya di tingkat teratas
Jangan memanggil hook di dalam `if`, perulangan, `try/catch`, fungsi di dalam komponen, atau setelah `return` lebih awal.
```banding jsx
function Profil({ id }) {
  if (!id) return null;
  const [nama, setNama] = useState("");
  return <p>{nama}</p>;
}
---
function Profil({ id }) {
  const [nama, setNama] = useState("");
  if (!id) return null;
  return <p>{nama}</p>;
}
---
Pada versi pertama, jumlah hook berbeda tergantung `id`. Pindahkan semua hook ke atas `return` pertama.
```
### 2. Hanya dari komponen atau hook lain
Fungsi biasa, penangan event, dan kode di luar komponen tidak boleh memanggil hook.
### Butuh syarat?
- Taruh syaratnya **di dalam** hook: `useEffect(() => { if (!id) return; ... }, [id])`.
- Atau pecah menjadi komponen terpisah, lalu tampilkan dengan `{id && <Profil id={id} />}`.
Pengecualiannya hanya `use`, yang boleh dipanggil di dalam `if` dan perulangan. Dibahas di bab React modern.
### Pemeriksa otomatis
Proyek baru dari Vite memakai Oxlint dengan aturan `react/rules-of-hooks` yang sudah menyala. Untuk ESLint, pasang `eslint-plugin-react-hooks`. Pasangan aturannya:
: rules-of-hooks :: Memastikan hook dipanggil di tempat yang benar.
: exhaustive-deps :: Memastikan daftar ketergantungan lengkap.
### Aturan lain dari React
- Jangan memanggil komponen sebagai fungsi: tulis `<Kartu />`, bukan `Kartu()`.
- Props, state, dan nilai yang sudah diberikan ke JSX tidak boleh diubah.
- Hook bukan nilai biasa. Jangan disimpan di variabel atau dikirim lewat props.
! Rendered more hooks than during the previous render. | Jumlah hook berubah antar render. | Hook berada di dalam `if` atau setelah `return`. | Pindahkan semua hook ke bagian paling atas.
! React Hook "useState" is called conditionally. | Pemeriksa kode menemukan hook di dalam syarat. | Sama seperti di atas. | Taruh syaratnya di dalam hook atau di JSX.
?? rx-hook-aturan-atas | perbaiki | Hook setelah return | 20
Menekan tombol membuat aplikasi error. Pindahkan hook ke tempat yang benar.
```start
import { useState } from "react";

function Rincian({ buka }) {
  if (!buka) return <p>Tertutup</p>;
  const [n] = useState(7);
  return <p>Isi {n}</p>;
}

export default function App() {
  const [buka, setBuka] = useState(false);
  return <><button onClick={() => setBuka(true)}>Buka</button><Rincian buka={buka} /></>;
}
```
```solve
import { useState } from "react";

function Rincian({ buka }) {
  const [n] = useState(7);
  if (!buka) return <p>Tertutup</p>;
  return <p>Isi {n}</p>;
}

export default function App() {
  const [buka, setBuka] = useState(false);
  return <><button onClick={() => setBuka(true)}>Buka</button><Rincian buka={buka} /></>;
}
```
= klik("button").then(() => teks("p")) ==> "Isi 7" :: Rincian terbuka tanpa error
~ const [n] = useState(7); if (!buka) :: Hook dipanggil sebelum return pertama
* Tukar urutan dua baris pertama di `Rincian`.
## rx-hook-lain | Hook lain yang perlu dikenal | useId, useSyncExternalStore, dan useLayoutEffect. | 9 | hooks,useId,useSyncExternalStore,useLayoutEffect
### useId: id yang unik
Label butuh `id`. Kalau komponennya dipakai dua kali, `id` yang ditulis tetap akan kembar. `useId` membuat id yang berbeda untuk setiap pemakaian.
```react
import { useId } from "react";

function Kolom({ label }) {
  const id = useId();
  return <p><label htmlFor={id}>{label}</label> <input id={id} /></p>;
}

export default function App() {
  return <><Kolom label="Nama" /><Kolom label="Kota" /></>;
}
```
Tekan tulisan labelnya, dan kolom yang benar akan terpilih. Jangan memakai `useId` sebagai `key` daftar.
### useSyncExternalStore: data dari luar React
Untuk membaca data yang disimpan di luar React dan bisa berubah sendiri, hook ini lebih aman daripada gabungan `useState` dan `useEffect`.
```react
import { useSyncExternalStore } from "react";

function berlangganan(beriTahu) {
  window.addEventListener("resize", beriTahu);
  return () => window.removeEventListener("resize", beriTahu);
}

export default function App() {
  const lebar = useSyncExternalStore(berlangganan, () => window.innerWidth);
  return <p>Lebar layar: {lebar}px</p>;
}
```
: Parameter 1 :: Cara mulai mendengarkan perubahan, dan cara berhenti.
: Parameter 2 :: Cara membaca nilai saat ini. Harus mengembalikan nilai yang sama kalau datanya belum berubah.
: Parameter 3 :: Nilai saat dirender di server. Boleh dikosongkan untuk aplikasi biasa.
Pustaka seperti Zustand memakainya di dalam.
### useLayoutEffect: sebelum layar digambar
`useEffect` berjalan setelah layar digambar. `useLayoutEffect` berjalan **sebelum** itu, sehingga bisa mengukur elemen lalu mengubah posisinya tanpa terlihat berkedip.
```react
import { useLayoutEffect, useRef, useState } from "react";

export default function App() {
  const kotak = useRef(null);
  const [tinggi, setTinggi] = useState(0);
  useLayoutEffect(() => {
    setTinggi(Math.round(kotak.current.getBoundingClientRect().height));
  }, []);
  return <div ref={kotak} style={{ padding: 20, border: "1px solid #999" }}>Tinggi kotak ini {tinggi}px</div>;
}
```
Karena menahan gambar layar, pakai hanya kalau `useEffect` benar-benar membuat tampilan berkedip.
### Daftar semua hook bawaan
: State :: `useState`, `useReducer`.
: Context :: `useContext`.
: Ref :: `useRef`, `useImperativeHandle`.
: Effect :: `useEffect`, `useLayoutEffect`, `useInsertionEffect`, `useEffectEvent`.
: Kecepatan :: `useMemo`, `useCallback`, `useTransition`, `useDeferredValue`.
: Formulir :: `useActionState`, `useOptimistic`, `useFormStatus`.
: Lainnya :: `useId`, `useSyncExternalStore`, `useDebugValue`.
`useInsertionEffect` hanya untuk pembuat pustaka CSS-in-JS.
?? rx-hook-lain-id | perbaiki | Id yang kembar | 20
Dua kolom memakai id yang sama. Perbaiki supaya setiap label terhubung ke kolomnya sendiri.
```start
function Kolom({ label }) {
  return <p><label htmlFor="kolom">{label}</label><input id="kolom" /></p>;
}

export default function App() {
  return <><Kolom label="Nama" /><Kolom label="Kota" /></>;
}
```
```solve
import { useId } from "react";

function Kolom({ label }) {
  const id = useId();
  return <p><label htmlFor={id}>{label}</label><input id={id} /></p>;
}

export default function App() {
  return <><Kolom label="Nama" /><Kolom label="Kota" /></>;
}
```
= new Set([...document.querySelectorAll("input")].map((x) => x.id)).size ==> 2 :: Kedua id berbeda
= [...document.querySelectorAll("label")].every((x) => x.htmlFor === x.nextElementSibling.id) ==> true :: Setiap label menunjuk ke kolomnya
* Panggil `useId()` di dalam `Kolom`.
