# Interaksi dan state
## rx-event | Menanggapi klik dan ketikan | onClick, onChange, dan kesalahan tanda kurung. | 9 | responding-to-events,common
Supaya tombol melakukan sesuatu, beri fungsi ke `onClick`.
```react
export default function App() {
  function pesan() {
    alert("Kopi dipesan");
  }
  return <button onClick={pesan}>Pesan kopi</button>;
}
```
Fungsi ini disebut **penangan event**. Ditulis di dalam komponen supaya bisa memakai props dan state.
### Tiga cara menulisnya
: onClick={pesan} :: Memberikan fungsi yang sudah ada.
: onClick={() => pesan("Kopi")} :: Fungsi kecil, dipakai kalau perlu mengirim data.
: onClick={() => alert("Hai")} :: Langsung ditulis di tempat, untuk satu baris.
### Memberikan, bukan memanggil
Ini kesalahan paling sering dilakukan pemula.
```banding jsx
<button onClick={pesan()}>Pesan</button>
---
<button onClick={pesan}>Pesan</button>
---
`pesan()` langsung berjalan saat halaman tampil, sebelum tombolnya ditekan. `pesan` memberikan fungsinya supaya dijalankan React nanti.
```
### Mengirim data ke penangan
```react
const menu = ["Kopi", "Teh", "Roti"];

export default function App() {
  const pesan = (nama) => console.log("Memesan", nama);
  return (
    <>
      {menu.map((nama) => (
        <button key={nama} onClick={() => pesan(nama)}>{nama}</button>
      ))}
    </>
  );
}
```
### Event yang sering dipakai
: onClick :: Ditekan. Untuk tombol, juga berjalan saat menekan Enter atau Spasi.
: onChange :: Isi kolom berubah. Di React, berjalan **setiap ketikan**, berbeda dengan `change` di HTML.
: onSubmit :: Formulir dikirim.
: onKeyDown :: Tombol keyboard ditekan.
: onFocus dan onBlur :: Kolom dipilih dan ditinggalkan.
: onPointerEnter :: Penunjuk masuk ke elemen.
### Memberi penangan ke komponen anak
Komponenmu bisa menerima fungsi lewat props. Namanya bebas, tetapi kebiasaannya diawali `on`.
```react
function TombolPesan({ nama, onPesan }) {
  return <button onClick={onPesan}>Pesan {nama}</button>;
}

export default function App() {
  return (
    <>
      <TombolPesan nama="kopi" onPesan={() => console.log("Kopi masuk")} />
      <TombolPesan nama="teh" onPesan={() => console.log("Teh masuk")} />
    </>
  );
}
```
> Untuk hal yang ditekan, pakai `<button>`, bukan `<div onClick>`. Tombol bisa dipakai lewat keyboard dan dikenali pembaca layar.
! Too many re-renders. React limits the number of renders to prevent an infinite loop. | Komponen terus menampilkan ulang dirinya. | `onClick={setJumlah(1)}` memanggil fungsinya saat tampil. | Ubah menjadi `onClick={() => setJumlah(1)}`.
?? rx-event-panggil | perbaiki | Pesanan tanpa ditekan | 20
Konsol langsung menulis `Kopi` sebelum tombol ditekan. Perbaiki.
```start
export default function App() {
  const pesan = (nama) => console.log(nama);
  return <button onClick={pesan("Kopi")}>Pesan</button>;
}
```
```solve
export default function App() {
  const pesan = (nama) => console.log(nama);
  return <button onClick={() => pesan("Kopi")}>Pesan</button>;
}
```
~ onClick={() => pesan("Kopi")} :: Fungsi diberikan, bukan dipanggil
= jumlah("button") ==> 1 :: Tombolnya tampil
* Bungkus dengan arrow function: `() => ...`.
## rx-event-objek | Objek event | target, preventDefault, dan event yang merambat. | 8 | responding-to-events,common
React memberikan sebuah **objek event** ke setiap penangan. Isinya keterangan tentang kejadian itu.
```react
export default function App() {
  return (
    <input
      aria-label="Nama"
      placeholder="Ketik namamu"
      onChange={(e) => console.log(e.target.value)}
    />
  );
}
```
: e.target :: Elemen yang mengalami kejadian.
: e.target.value :: Isi kolomnya, selalu berupa teks.
: e.currentTarget :: Elemen tempat penangannya dipasang.
: e.key :: Tombol yang ditekan, untuk `onKeyDown`.
### Mencegah perilaku bawaan
Saat formulir dikirim, browser memuat ulang halaman. `preventDefault` mencegahnya.
```react
export default function App() {
  function kirim(e) {
    e.preventDefault();
    console.log("Terkirim tanpa memuat ulang");
  }
  return (
    <form onSubmit={kirim}>
      <button>Kirim</button>
    </form>
  );
}
```
### Event merambat ke atas
Menekan tombol di dalam kartu juga dianggap menekan kartunya. Tekan **Hapus** dan lihat konsol.
```react
export default function App() {
  return (
    <div onClick={() => console.log("Kartu dibuka")} style={{ padding: 16, border: "1px solid #999" }}>
      Kopi susu{" "}
      <button onClick={() => console.log("Dihapus")}>Hapus</button>{" "}
      <button onClick={(e) => { e.stopPropagation(); console.log("Dihapus, kartu diam"); }}>
        Hapus tanpa merambat
      </button>
    </div>
  );
}
```
: e.preventDefault() :: Mencegah perilaku bawaan **browser**.
: e.stopPropagation() :: Mencegah event naik ke **elemen induk**.
Keduanya berbeda dan tidak saling menggantikan.
> Jangan membiasakan `stopPropagation` di mana-mana. Biasanya itu tanda susunan elemennya perlu diperbaiki.
?? rx-event-objek-kirim | isi | Formulir tanpa muat ulang | 20
Cegah halaman dimuat ulang, lalu tulis `Terkirim` ke konsol.
```start
export default function App() {
  function kirim(e) {
    ___;
    console.log("Terkirim");
  }
  return (
    <form ___={kirim}>
      <button>Kirim</button>
    </form>
  );
}
```
```solve
export default function App() {
  function kirim(e) {
    e.preventDefault();
    console.log("Terkirim");
  }
  return (
    <form onSubmit={kirim}>
      <button>Kirim</button>
    </form>
  );
}
```
= new Promise((selesai) => { document.addEventListener("submit", (e) => selesai(e.defaultPrevented)); klik("button"); }) ==> true :: Muat ulang dicegah
~ onSubmit={kirim} :: Penangan dipasang di formulir
* `e` adalah objek event.
* Event formulir bernama `onSubmit`.
## rx-state | State: ingatan komponen | useState dari nol. | 11 | state-a-components-memory,useState,rx-learn
Coba tekan tombol ini. Angkanya tidak berubah.
```react
export default function App() {
  let jumlah = 0;
  return <button onClick={() => { jumlah = jumlah + 1; console.log(jumlah); }}>Jumlah: {jumlah}</button>;
}
```
Konsol menunjukkan nilainya naik, tetapi layarnya tetap. Ada dua sebab:
1. Variabel biasa **dibuat ulang** setiap komponen dijalankan.
2. Mengubah variabel biasa **tidak memberi tahu** React untuk menampilkan ulang.
**State** menyelesaikan keduanya.
```react
import { useState } from "react";

export default function App() {
  const [jumlah, setJumlah] = useState(0);
  return <button onClick={() => setJumlah(jumlah + 1)}>Jumlah: {jumlah}</button>;
}
```
### Membaca useState
: useState(0) :: Meminta React menyimpan satu nilai, dimulai dari 0.
: jumlah :: Nilai saat ini.
: setJumlah :: Fungsi untuk menggantinya sekaligus meminta tampilan diperbarui.
: [jumlah, setJumlah] :: Destructuring array. Namanya bebas, kebiasaannya `x` dan `setX`.
### Yang terjadi saat tombol ditekan
1. `setJumlah(1)` meminta React menyimpan 1.
2. React menjalankan `App` lagi.
3. Kali ini `useState(0)` mengembalikan 1. Angka 0 hanya dipakai pertama kali.
4. React membandingkan hasilnya dan mengubah tulisan di tombol.
### Beberapa state
```react
import { useState } from "react";

export default function App() {
  const [nama, setNama] = useState("Kopi");
  const [buka, setBuka] = useState(false);
  return (
    <>
      <button onClick={() => setNama(nama === "Kopi" ? "Teh" : "Kopi")}>Ganti: {nama}</button>{" "}
      <button onClick={() => setBuka(!buka)}>{buka ? "Tutup" : "Buka"} keterangan</button>
      {buka && <p>{nama} dibuat setelah dipesan.</p>}
    </>
  );
}
```
### State milik setiap komponen sendiri-sendiri
Komponen yang dipakai dua kali punya dua state terpisah.
```react
import { useState } from "react";

function Penghitung({ nama }) {
  const [jumlah, setJumlah] = useState(0);
  return <button onClick={() => setJumlah(jumlah + 1)}>{nama}: {jumlah}</button>;
}

export default function App() {
  return (
    <>
      <Penghitung nama="Kopi" />
      <Penghitung nama="Teh" />
    </>
  );
}
```
### Hook
Fungsi berawalan `use` disebut **hook**. Aturannya: panggil di bagian paling atas komponen, bukan di dalam `if`, perulangan, atau penangan event. React mengenali state dari **urutan** pemanggilannya, jadi urutannya harus selalu sama.
```banding jsx
if (masuk) {
  const [nama, setNama] = useState("");
}
---
const [nama, setNama] = useState("");
---
Kalau `masuk` berubah, jumlah hook ikut berubah dan React kehilangan urutannya.
```
### Nilai awal yang mahal
`useState(hitungBerat())` menjalankan hitungan di setiap tampilan. Berikan fungsinya: `useState(hitungBerat)` atau `useState(() => hitungBerat(data))`, supaya hanya dijalankan sekali.
! Invalid hook call. Hooks can only be called inside of the body of a function component. | Hook dipanggil di tempat yang salah. | Dipanggil di luar komponen, di penangan event, atau ada dua salinan React di proyek. | Pindahkan ke bagian atas komponen.
?? rx-state-suka | tulis | Tombol suka | 25
Buat tombol yang berganti antara `Suka` dan `Disukai` setiap ditekan. Awalnya `Suka`.
```start
import { useState } from "react";

export default function App() {
  return <button>Suka</button>;
}
```
```solve
import { useState } from "react";

export default function App() {
  const [suka, setSuka] = useState(false);
  return <button onClick={() => setSuka(!suka)}>{suka ? "Disukai" : "Suka"}</button>;
}
```
= teks("button") ==> "Suka" :: Awalnya Suka
= klik("button").then(() => teks("button")) ==> "Disukai" :: Ditekan sekali menjadi Disukai
= klik("button").then(() => teks("button")) ==> "Suka" :: Ditekan lagi kembali ke Suka
* Simpan `false` sebagai nilai awal.
* `setSuka(!suka)` membalik nilainya.
?? rx-state-biasa | perbaiki | Angka yang diam | 20
Ganti variabel biasa menjadi state supaya angkanya berubah.
```start
import { useState } from "react";

export default function App() {
  let stok = 5;
  function jual() {
    stok = stok - 1;
  }
  return <button onClick={jual}>Sisa {stok}</button>;
}
```
```solve
import { useState } from "react";

export default function App() {
  const [stok, setStok] = useState(5);
  function jual() {
    setStok(stok - 1);
  }
  return <button onClick={jual}>Sisa {stok}</button>;
}
```
= klik("button", 2).then(() => teks("button")) ==> "Sisa 3" :: Dua kali jual, sisa 3
* Ganti `let stok = 5` dengan `useState(5)`.
* Ganti pengisian `stok = ...` dengan `setStok(...)`.
## rx-render | Bagaimana React memperbarui layar | Pemicu, render, dan commit. | 8 | render-and-commit,understanding-your-ui-as-a-tree
Kata **render** sering muncul. Artinya: React **menjalankan fungsi komponenmu** untuk mengetahui tampilannya.
Bayangkan sebuah restoran:
1. **Pemicu**: pelanggan memesan.
2. **Render**: dapur menyiapkan pesanan.
3. **Commit**: pelayan mengantarkannya ke meja.
### Langkah 1: pemicu
Ada dua: aplikasi pertama kali tampil (`createRoot(...).render()`), atau state berubah.
### Langkah 2: render
React menjalankan komponen yang state-nya berubah, lalu semua komponen di dalamnya.
```react
import { useState } from "react";

function Anak({ nama }) {
  console.log("render", nama);
  return <span>{nama} </span>;
}

export default function App() {
  const [n, setN] = useState(0);
  console.log("render App", n);
  return (
    <>
      <button onClick={() => setN(n + 1)}>Tekan: {n}</button>
      <Anak nama="A" />
      <Anak nama="B" />
    </>
  );
}
```
Tekan tombolnya dan lihat konsol. `A` dan `B` ikut dirender, walaupun datanya tidak berubah.
### Langkah 3: commit
React membandingkan hasil baru dengan yang lama, lalu mengubah **hanya bagian yang berbeda** di halaman. Pada contoh di atas, hanya angka di tombol yang diganti. Elemen `span` tidak disentuh.
Setelah itu, browser menggambar ulang layar.
### Render tidak sama dengan mengubah halaman
Komponen yang dirender ulang belum tentu mengubah apa pun di halaman. Render biasanya sangat cepat, jadi tidak perlu dikhawatirkan sejak awal. Cara mengurangi render yang tidak perlu dibahas di bab kecepatan.
### Kapan komponen dirender?
: State miliknya berubah :: Ya.
: Induknya dirender :: Ya, walaupun props sama. Kecuali memakai `memo` atau React Compiler.
: Context yang dibacanya berubah :: Ya.
: Variabel biasa diubah :: Tidak.
: State diisi nilai yang sama persis :: React melewatinya.
?? rx-render-sekali | isi | Hanya angka yang berganti | 15
Lengkapi supaya angka bertambah saat ditekan, sementara tulisan di kolom catatan tetap ada.
```start
import { useState } from "react";

export default function App() {
  const [n, setN] = ___;
  return (
    <>
      <button onClick={___}>{n}</button>
      <input aria-label="Catatan" />
    </>
  );
}
```
```solve
import { useState } from "react";

export default function App() {
  const [n, setN] = useState(0);
  return (
    <>
      <button onClick={() => setN(n + 1)}>{n}</button>
      <input aria-label="Catatan" />
    </>
  );
}
```
= isi("input", "halo").then(() => klik("button")).then(() => [teks("button"), document.querySelector("input").value]) ==> ["1", "halo"] :: Angka naik dan catatan tidak hilang
* Mulai dari `useState(0)`.
## rx-potret | State seperti potret | Mengapa nilainya belum berubah setelah diset. | 9 | state-as-a-snapshot,useState
Perhatikan ini. Tekan tombol dan lihat konsol.
```react
import { useState } from "react";

export default function App() {
  const [jumlah, setJumlah] = useState(0);
  function tambah() {
    setJumlah(jumlah + 1);
    console.log("Setelah diset:", jumlah);
  }
  return <button onClick={tambah}>{jumlah}</button>;
}
```
Konsol menampilkan nilai **lama**. Ini bukan kesalahan React.
### Setiap render punya nilainya sendiri
`setJumlah` tidak mengubah variabel `jumlah`. Ia meminta React merender **sekali lagi** dengan nilai baru. Selama render yang sekarang, `jumlah` tetap sama, seperti foto yang isinya tidak berubah setelah dipotret.
### Akibatnya: menambah tiga kali
```react
import { useState } from "react";

export default function App() {
  const [jumlah, setJumlah] = useState(0);
  return (
    <button onClick={() => {
      setJumlah(jumlah + 1);
      setJumlah(jumlah + 1);
      setJumlah(jumlah + 1);
    }}>
      +3? {jumlah}
    </button>
  );
}
```
Hasilnya hanya bertambah 1. Di render pertama `jumlah` bernilai 0, jadi ketiga barisnya sama dengan `setJumlah(0 + 1)`. Cara memperbaikinya ada di materi berikutnya.
### Tetap berlaku setelah menunggu
```react
import { useState } from "react";

export default function App() {
  const [nama, setNama] = useState("Sabrina");
  return (
    <>
      <button onClick={() => setTimeout(() => console.log("Kirim ke", nama), 2000)}>Kirim ke {nama}</button>{" "}
      <button onClick={() => setNama(nama === "Sabrina" ? "Raihan" : "Sabrina")}>Ganti penerima</button>
    </>
  );
}
```
Tekan **Kirim ke Sabrina**, lalu cepat tekan **Ganti penerima**. Pesannya tetap untuk Sabrina, karena itulah nilai saat tombol ditekan. Perilaku ini justru yang diinginkan.
### Butuh nilai barunya sekarang?
Simpan di variabel dulu.
```banding jsx
setJumlah(jumlah + 1);
simpan(jumlah);
---
const baru = jumlah + 1;
setJumlah(baru);
simpan(baru);
---
`jumlah` masih berisi nilai lama. Variabel `baru` berisi nilai yang akan tampil.
```
?? rx-potret-simpan | perbaiki | Laporan yang tertinggal satu | 20
Konsol harus menulis nilai yang baru, misalnya `Tersimpan 1` setelah tekanan pertama.
```start
import { useState } from "react";

export default function App() {
  const [jumlah, setJumlah] = useState(0);
  function tambah() {
    setJumlah(jumlah + 1);
    console.log("Tersimpan", jumlah);
  }
  return <button onClick={tambah}>{jumlah}</button>;
}
```
```solve
import { useState } from "react";

export default function App() {
  const [jumlah, setJumlah] = useState(0);
  function tambah() {
    const baru = jumlah + 1;
    setJumlah(baru);
    console.log("Tersimpan", baru);
  }
  return <button onClick={tambah}>{jumlah}</button>;
}
```
= klik("button", 2).then(() => teks("button")) ==> "2" :: Angka di layar benar
$ Tersimpan 1
$ Tersimpan 2
* Hitung nilai barunya di variabel lebih dulu.
## rx-antre | Mengubah berdasarkan nilai terakhir | Bentuk fungsi pada setState. | 8 | queueing-a-series-of-state-updates,useState
Kalau nilai baru bergantung pada nilai sebelumnya, berikan **fungsi**.
```react
import { useState } from "react";

export default function App() {
  const [jumlah, setJumlah] = useState(0);
  return (
    <button onClick={() => {
      setJumlah((n) => n + 1);
      setJumlah((n) => n + 1);
      setJumlah((n) => n + 1);
    }}>
      +3: {jumlah}
    </button>
  );
}
```
### Cara React mengerjakannya
React mengumpulkan permintaan dalam antrean, lalu menjalankannya berurutan saat render berikutnya.
```text
antrean        n    hasil
n => n + 1     0    1
n => n + 1     1    2
n => n + 1     2    3
```
### Semua perubahan digabung
React menunggu sampai penangan event selesai, baru merender **satu kali**. Ini disebut **batching**. Tiga `set` di atas hanya menghasilkan satu render, sehingga layar tidak berkedip.
Sejak React 18, penggabungan juga berlaku di dalam `setTimeout` dan setelah `await`.
### Campuran nilai dan fungsi
```react
import { useState } from "react";

export default function App() {
  const [n, setN] = useState(0);
  return (
    <button onClick={() => {
      setN(n + 5);
      setN((x) => x + 1);
      setN(42);
    }}>
      Hasil: {n}
    </button>
  );
}
```
Antreannya: ganti dengan 5, tambah 1 menjadi 6, ganti dengan 42. Hasil akhirnya 42.
### Kapan memakai bentuk fungsi?
- Beberapa perubahan dalam satu kejadian.
- Di dalam `setTimeout`, `setInterval`, atau setelah `await`, karena nilai di render lama sudah usang.
- Untuk satu kali tekan biasa, `setJumlah(jumlah + 1)` juga benar.
Fungsinya harus **murni**: jangan mengambil data atau memanggil `set` lain di dalamnya. Dalam `StrictMode`, React menjalankannya dua kali untuk memeriksa.
?? rx-antre-lima | perbaiki | Bonus lima poin | 20
Menekan tombol harus menambah 5 poin, tetapi hanya bertambah 1. Perbaiki tanpa mengubah perulangannya.
```start
import { useState } from "react";

export default function App() {
  const [poin, setPoin] = useState(0);
  function bonus() {
    for (let i = 0; i < 5; i++) {
      setPoin(poin + 1);
    }
  }
  return <button onClick={bonus}>{poin}</button>;
}
```
```solve
import { useState } from "react";

export default function App() {
  const [poin, setPoin] = useState(0);
  function bonus() {
    for (let i = 0; i < 5; i++) {
      setPoin((p) => p + 1);
    }
  }
  return <button onClick={bonus}>{poin}</button>;
}
```
= klik("button", 2).then(() => teks("button")) ==> "10" :: Dua kali tekan menjadi 10
* Berikan fungsi ke `setPoin`.
## rx-objek | Objek di dalam state | Selalu membuat salinan baru. | 10 | updating-objects-in-state
State bisa berisi objek. Aturannya satu: **jangan mengubah isinya, ganti dengan objek baru**.
```react
import { useState } from "react";

export default function App() {
  const [pesanan, setPesanan] = useState({ menu: "Kopi", jumlah: 1 });
  return (
    <>
      <p>{pesanan.jumlah} x {pesanan.menu}</p>
      <button onClick={() => { pesanan.jumlah = pesanan.jumlah + 1; }}>Salah: ubah isinya</button>{" "}
      <button onClick={() => setPesanan({ ...pesanan, jumlah: pesanan.jumlah + 1 })}>Benar: salinan baru</button>
    </>
  );
}
```
Tombol pertama mengubah data tanpa memberi tahu React, jadi layarnya diam. Kalau kamu menekannya beberapa kali lalu menekan tombol kedua, angkanya melompat. Data dan tampilan sudah tidak sejalan.
### Menyalin dengan ...
```run
const pesanan = { menu: "Kopi", jumlah: 1, catatan: "" };
const baru = { ...pesanan, jumlah: 2 };
console.log(baru);
console.log(pesanan);
```
Urutannya penting. `{ jumlah: 2, ...pesanan }` membuat `jumlah` ditimpa lagi oleh nilai lama.
### Objek di dalam objek
`...` hanya menyalin **satu lapis**. Untuk mengubah lapisan dalam, salin setiap lapis yang dilewati.
```react
import { useState } from "react";

export default function App() {
  const [orang, setOrang] = useState({ nama: "Sabrina", alamat: { kota: "Bandung", kode: "40111" } });
  function pindah() {
    setOrang({
      ...orang,
      alamat: { ...orang.alamat, kota: "Garut" },
    });
  }
  return (
    <>
      <p>{orang.nama}, {orang.alamat.kota} {orang.alamat.kode}</p>
      <button onClick={pindah}>Pindah ke Garut</button>
    </>
  );
}
```
Kalau lapisannya sudah tiga atau lebih, lebih baik ratakan datanya daripada menyalin berlapis-lapis.
### Pustaka Immer
Untuk data yang bersarang dalam, ada pustaka **Immer** dengan hook `useImmer`. Kamu menulis seolah mengubah langsung, dan Immer membuat salinannya.
```jsx
import { useImmer } from "use-immer";

const [orang, ubahOrang] = useImmer(awal);
ubahOrang((draf) => {
  draf.alamat.kota = "Garut";
});
```
### Mengapa tidak boleh diubah langsung?
- React membandingkan objek lama dan baru. Kalau objeknya sama, React menganggap tidak ada perubahan.
- Riwayat seperti fitur batal (undo) mudah dibuat, karena data lama masih utuh.
- Lebih mudah mencari kesalahan: nilai di setiap render tidak berubah diam-diam.
?? rx-objek-kota | perbaiki | Mengganti satu isi | 20
Tombol harus mengganti `kota` menjadi `Garut` tanpa menghilangkan `nama`.
```start
import { useState } from "react";

export default function App() {
  const [orang, setOrang] = useState({ nama: "Sabrina", kota: "Bandung" });
  return (
    <button onClick={() => setOrang({ kota: "Garut" })}>
      {orang.nama} di {orang.kota}
    </button>
  );
}
```
```solve
import { useState } from "react";

export default function App() {
  const [orang, setOrang] = useState({ nama: "Sabrina", kota: "Bandung" });
  return (
    <button onClick={() => setOrang({ ...orang, kota: "Garut" })}>
      {orang.nama} di {orang.kota}
    </button>
  );
}
```
= klik("button").then(() => teks("button")) ==> "Sabrina di Garut" :: Kota berubah dan nama tetap ada
* Salin isi lamanya dulu dengan `...orang`.
?? rx-objek-dalam | isi | Mengubah lapisan dalam | 25
Lengkapi supaya hanya `harga.besar` yang menjadi 25000.
```start
import { useState } from "react";

export default function App() {
  const [menu, setMenu] = useState({ nama: "Kopi", harga: { kecil: 15000, besar: 22000 } });
  const naikkan = () => setMenu({ ___, harga: { ___, besar: 25000 } });
  return <button onClick={naikkan}>{menu.nama} {menu.harga.kecil} {menu.harga.besar}</button>;
}
```
```solve
import { useState } from "react";

export default function App() {
  const [menu, setMenu] = useState({ nama: "Kopi", harga: { kecil: 15000, besar: 22000 } });
  const naikkan = () => setMenu({ ...menu, harga: { ...menu.harga, besar: 25000 } });
  return <button onClick={naikkan}>{menu.nama} {menu.harga.kecil} {menu.harga.besar}</button>;
}
```
= klik("button").then(() => teks("button")) ==> "Kopi 15000 25000" :: Hanya harga besar yang berubah
* Lapisan luar disalin dengan `...menu`.
* Lapisan dalam disalin dengan `...menu.harga`.
## rx-array | Array di dalam state | Menambah, menghapus, mengubah, dan mengurutkan. | 12 | updating-arrays-in-state
Aturannya sama dengan objek: buat array baru. Pilih cara yang tidak mengubah aslinya.
: Menambah :: Hindari `push` dan `unshift`. Pakai `[...daftar, baru]`.
: Menghapus :: Hindari `splice` dan `pop`. Pakai `filter`.
: Mengubah satu isi :: Hindari `daftar[0] = ...`. Pakai `map`.
: Mengurutkan :: Hindari `sort` dan `reverse`. Pakai `toSorted` dan `toReversed`.
### Contoh lengkap: keranjang
```react
import { useState } from "react";

let nomor = 3;

export default function App() {
  const [isi, setIsi] = useState([
    { id: 1, nama: "Kopi", jumlah: 1 },
    { id: 2, nama: "Teh", jumlah: 2 },
  ]);

  const tambah = () => setIsi([...isi, { id: nomor++, nama: "Roti", jumlah: 1 }]);
  const hapus = (id) => setIsi(isi.filter((x) => x.id !== id));
  const naik = (id) => setIsi(isi.map((x) => (x.id === id ? { ...x, jumlah: x.jumlah + 1 } : x)));
  const urut = () => setIsi(isi.toSorted((a, b) => b.jumlah - a.jumlah));

  return (
    <>
      <button onClick={tambah}>Tambah roti</button> <button onClick={urut}>Urutkan</button>
      <ul>
        {isi.map((x) => (
          <li key={x.id}>
            {x.nama} x {x.jumlah}{" "}
            <button onClick={() => naik(x.id)} aria-label={`Tambah ${x.nama}`}>+</button>{" "}
            <button onClick={() => hapus(x.id)}>Hapus</button>
          </li>
        ))}
      </ul>
    </>
  );
}
```
### Menambah
```run
const isi = ["Kopi", "Teh"];
console.log([...isi, "Roti"]);
console.log(["Roti", ...isi]);
console.log([...isi.slice(0, 1), "Roti", ...isi.slice(1)]);
```
Di belakang, di depan, dan di tengah.
### Menghapus
`filter` menyimpan yang **memenuhi syarat**. Untuk menghapus id 2, simpan semua yang id-nya **bukan** 2.
### Mengubah satu isi
`map` membuat array baru. Untuk baris yang dicari, kembalikan salinan objek yang sudah diubah. Untuk baris lain, kembalikan apa adanya.
```banding jsx
const baru = [...isi];
baru[0].jumlah = 5;
setIsi(baru);
---
setIsi(isi.map((x) => (x.id === 1 ? { ...x, jumlah: 5 } : x)));
---
`[...isi]` hanya menyalin daftarnya. Objek di dalamnya masih objek yang sama, jadi `baru[0].jumlah = 5` tetap mengubah state lama.
```
### Menghitung dari array
Total tidak perlu disimpan di state. Hitung saat menampilkan.
```react
import { useState } from "react";

export default function App() {
  const [harga, setHarga] = useState([18000, 10000]);
  const total = harga.reduce((jumlah, x) => jumlah + x, 0);
  return <button onClick={() => setHarga([...harga, 5000])}>Total Rp{total.toLocaleString("id-ID")}</button>;
}
```
?? rx-array-hapus | tulis | Menghapus dari daftar | 25
Lengkapi `hapus` supaya barang yang ditekan hilang dari daftar.
```start
import { useState } from "react";

export default function App() {
  const [isi, setIsi] = useState([{ id: 1, nama: "Kopi" }, { id: 2, nama: "Teh" }, { id: 3, nama: "Roti" }]);
  function hapus(id) {
  }
  return (
    <ul>
      {isi.map((x) => <li key={x.id}><button onClick={() => hapus(x.id)}>{x.nama}</button></li>)}
    </ul>
  );
}
```
```solve
import { useState } from "react";

export default function App() {
  const [isi, setIsi] = useState([{ id: 1, nama: "Kopi" }, { id: 2, nama: "Teh" }, { id: 3, nama: "Roti" }]);
  function hapus(id) {
    setIsi(isi.filter((x) => x.id !== id));
  }
  return (
    <ul>
      {isi.map((x) => <li key={x.id}><button onClick={() => hapus(x.id)}>{x.nama}</button></li>)}
    </ul>
  );
}
```
= klik("=Teh").then(() => daftar("li")) ==> ["Kopi", "Roti"] :: Teh hilang, yang lain tetap
* Pakai `filter`.
* Simpan yang `x.id !== id`.
?? rx-array-ubah | perbaiki | Daftar yang tidak ikut berubah | 25
Menekan tugas harus menandainya selesai. Perbaiki supaya tidak mengubah state langsung.
```start
import { useState } from "react";

export default function App() {
  const [tugas, setTugas] = useState([{ id: 1, isi: "Beli susu", selesai: false }, { id: 2, isi: "Giling kopi", selesai: false }]);
  function tandai(id) {
    const satu = tugas.find((x) => x.id === id);
    satu.selesai = !satu.selesai;
    setTugas(tugas);
  }
  return <ul>{tugas.map((x) => <li key={x.id} onClick={() => tandai(x.id)}>{x.isi}{x.selesai && " (selesai)"}</li>)}</ul>;
}
```
```solve
import { useState } from "react";

export default function App() {
  const [tugas, setTugas] = useState([{ id: 1, isi: "Beli susu", selesai: false }, { id: 2, isi: "Giling kopi", selesai: false }]);
  function tandai(id) {
    setTugas(tugas.map((x) => (x.id === id ? { ...x, selesai: !x.selesai } : x)));
  }
  return <ul>{tugas.map((x) => <li key={x.id} onClick={() => tandai(x.id)}>{x.isi}{x.selesai && " (selesai)"}</li>)}</ul>;
}
```
= klik("li").then(() => daftar("li")) ==> ["Beli susu (selesai)", "Giling kopi"] :: Hanya tugas pertama yang selesai
!~ satu.selesai = :: Tidak mengubah objek lama
* Pakai `map` dan kembalikan `{ ...x, selesai: !x.selesai }` untuk yang cocok.
## rx-form | Formulir terkontrol | value dan onChange berjalan bersama. | 11 | reacting-to-input-with-state,input,select,textarea
Pada formulir **terkontrol**, isi kolom disimpan di state. Yang tampil selalu sama dengan data.
```react
import { useState } from "react";

export default function App() {
  const [nama, setNama] = useState("");
  return (
    <>
      <label htmlFor="nama">Nama</label>{" "}
      <input id="nama" value={nama} onChange={(e) => setNama(e.target.value)} />
      <p>Halo, {nama || "siapa namamu?"}</p>
      <button onClick={() => setNama("")}>Kosongkan</button>
    </>
  );
}
```
### Alurnya
1. Kamu mengetik satu huruf.
2. `onChange` berjalan dan menyimpan isi terbaru.
3. React merender ulang, dan `value={nama}` menampilkan isi yang sama.
`value` tanpa `onChange` membuat kolom terkunci.
### Jenis kolom lain
```react
import { useState } from "react";

export default function App() {
  const [ukuran, setUkuran] = useState("sedang");
  const [gula, setGula] = useState("normal");
  const [es, setEs] = useState(true);
  const [catatan, setCatatan] = useState("");
  return (
    <form>
      <label>
        Ukuran{" "}
        <select value={ukuran} onChange={(e) => setUkuran(e.target.value)}>
          <option value="kecil">Kecil</option>
          <option value="sedang">Sedang</option>
          <option value="besar">Besar</option>
        </select>
      </label>
      <fieldset>
        <legend>Gula</legend>
        {["tanpa", "normal"].map((x) => (
          <label key={x}>
            <input type="radio" name="gula" value={x} checked={gula === x} onChange={(e) => setGula(e.target.value)} /> {x}{" "}
          </label>
        ))}
      </fieldset>
      <label><input type="checkbox" checked={es} onChange={(e) => setEs(e.target.checked)} /> Pakai es</label>
      <br />
      <label>Catatan <textarea value={catatan} onChange={(e) => setCatatan(e.target.value)} /></label>
      <p>{ukuran}, gula {gula}, {es ? "dingin" : "panas"}{catatan && `, ${catatan}`}</p>
    </form>
  );
}
```
: input teks, select, textarea :: `value` dan `e.target.value`.
: checkbox :: `checked` dan `e.target.checked`.
: radio :: `checked={pilihan === nilainya}`.
: file :: Tidak bisa dikontrol. Dibaca lewat `e.target.files`.
Berbeda dengan HTML, `textarea` memakai `value`, bukan isi di antara tag. `select` juga memakai `value`, bukan `selected` pada `option`.
### Angka
`e.target.value` selalu teks. Ubah dengan `Number(...)` saat dihitung.
```react
import { useState } from "react";

export default function App() {
  const [jumlah, setJumlah] = useState("1");
  const total = Number(jumlah) * 18000;
  return (
    <>
      <label>Jumlah <input type="number" min="1" value={jumlah} onChange={(e) => setJumlah(e.target.value)} /></label>
      <p>Total Rp{total.toLocaleString("id-ID")}</p>
    </>
  );
}
```
Simpan teksnya, bukan angkanya. Kalau langsung diubah menjadi angka, kolom kosong berubah menjadi 0 saat pengguna sedang menghapus.
! You provided a `value` prop to a form field without an `onChange` handler. | Kolom tidak bisa diketik. | `value` diisi tanpa `onChange`. | Tambahkan `onChange`, atau pakai `defaultValue`.
! A component is changing an uncontrolled input to be controlled. | Nilainya semula `undefined`, lalu berubah menjadi teks. | State dimulai tanpa nilai: `useState()`. | Mulai dengan teks kosong: `useState("")`.
?? rx-form-sapa | isi | Menyapa sambil mengetik | 20
Hubungkan kolom dengan state `nama`.
```start
import { useState } from "react";

export default function App() {
  const [nama, setNama] = useState("");
  return (
    <>
      <input aria-label="Nama" value={___} onChange={(e) => ___} />
      <p>Halo, {nama}</p>
    </>
  );
}
```
```solve
import { useState } from "react";

export default function App() {
  const [nama, setNama] = useState("");
  return (
    <>
      <input aria-label="Nama" value={nama} onChange={(e) => setNama(e.target.value)} />
      <p>Halo, {nama}</p>
    </>
  );
}
```
= isi("input", "Budi").then(() => teks("p")) ==> "Halo, Budi" :: Sapaan mengikuti ketikan
* `value` diisi state-nya.
* Ambil ketikan dari `e.target.value`.
?? rx-form-centang | perbaiki | Kotak centang yang macet | 20
Kotak centang tidak mengubah tulisan dengan benar. Perbaiki atributnya.
```start
import { useState } from "react";

export default function App() {
  const [setuju, setSetuju] = useState(false);
  return (
    <label>
      <input type="checkbox" value={setuju} onChange={(e) => setSetuju(e.target.value)} />
      <span>{setuju === true ? "Setuju" : "Belum"}</span>
    </label>
  );
}
```
```solve
import { useState } from "react";

export default function App() {
  const [setuju, setSetuju] = useState(false);
  return (
    <label>
      <input type="checkbox" checked={setuju} onChange={(e) => setSetuju(e.target.checked)} />
      <span>{setuju === true ? "Setuju" : "Belum"}</span>
    </label>
  );
}
```
= klik("input").then(() => teks("span")) ==> "Setuju" :: Dicentang menjadi Setuju
= klik("input").then(() => teks("span")) ==> "Belum" :: Dilepas kembali ke Belum
* Kotak centang memakai `checked`, bukan `value`.
## rx-form-validasi | Formulir banyak kolom dan validasi | Satu objek, satu penangan, pesan yang jelas. | 12 | updating-objects-in-state,reacting-to-input-with-state,input
### Satu state untuk semua kolom
Beri setiap kolom atribut `name`, lalu pakai satu penangan.
```react
import { useState } from "react";

export default function App() {
  const [data, setData] = useState({ nama: "", kota: "" });
  const ubah = (e) => setData({ ...data, [e.target.name]: e.target.value });
  return (
    <form>
      <label>Nama <input name="nama" value={data.nama} onChange={ubah} /></label><br />
      <label>Kota <input name="kota" value={data.kota} onChange={ubah} /></label>
      <p>{JSON.stringify(data)}</p>
    </form>
  );
}
```
`[e.target.name]` adalah nama properti yang diambil dari variabel. Kalau `name` kolomnya `kota`, hasilnya `{ ...data, kota: "..." }`.
### Validasi
Pesan kesalahan **dihitung** dari data, tidak perlu disimpan di state. Yang disimpan hanya apakah pengguna sudah mencoba mengirim.
```react
import { useState } from "react";

function periksa({ nama, wa }) {
  const salah = {};
  if (nama.trim().length < 3) salah.nama = "Nama minimal 3 huruf";
  if (!/^08\d{8,11}$/.test(wa)) salah.wa = "Nomor diawali 08, 10 sampai 13 angka";
  return salah;
}

function Kolom({ label, name, salah, ...sisa }) {
  return (
    <p>
      <label htmlFor={name}>{label}</label><br />
      <input id={name} name={name} aria-invalid={Boolean(salah)} aria-describedby={salah ? `${name}-salah` : undefined} {...sisa} />
      {salah && <small id={`${name}-salah`} className="salah">{salah}</small>}
    </p>
  );
}

export default function App() {
  const [data, setData] = useState({ nama: "", wa: "" });
  const [dicoba, setDicoba] = useState(false);
  const [terkirim, setTerkirim] = useState(false);
  const salah = periksa(data);
  const ubah = (e) => setData({ ...data, [e.target.name]: e.target.value });

  function kirim(e) {
    e.preventDefault();
    setDicoba(true);
    if (Object.keys(salah).length === 0) setTerkirim(true);
  }

  if (terkirim) return <p role="status">Terima kasih, {data.nama}. Pesananmu masuk.</p>;
  return (
    <form onSubmit={kirim} noValidate>
      <Kolom label="Nama" name="nama" value={data.nama} onChange={ubah} salah={dicoba && salah.nama} />
      <Kolom label="WhatsApp" name="wa" inputMode="numeric" value={data.wa} onChange={ubah} salah={dicoba && salah.wa} />
      <button>Kirim</button>
    </form>
  );
}
---
input { padding: 8px; width: 100%; box-sizing: border-box; }
.salah { color: #b91c1c; display: block; }
```
### Yang perlu diperhatikan
- Jangan menampilkan kesalahan sebelum pengguna mencoba. Itu terasa seperti dimarahi sejak awal.
- `aria-invalid` dan `aria-describedby` membuat pesannya dibacakan pembaca layar.
- `noValidate` mematikan pesan bawaan browser, karena pesan buatan kita yang dipakai.
- Pemeriksaan di browser hanya untuk kenyamanan. Server **tetap wajib** memeriksa ulang.
### Menonaktifkan tombol?
Tombol yang mati tanpa penjelasan membingungkan. Lebih baik tombolnya tetap bisa ditekan dan memberi tahu apa yang kurang. Matikan hanya saat data sedang dikirim, supaya tidak terkirim dua kali.
?? rx-form-validasi-satu | tulis | Memeriksa nama | 30
Saat dikirim dengan nama kurang dari 3 huruf, tampilkan `<small>Nama terlalu pendek</small>`. Kalau sudah benar, tampilkan `<p>Tersimpan</p>`.
```start
import { useState } from "react";

export default function App() {
  const [nama, setNama] = useState("");
  const [pesan, setPesan] = useState(null);
  function kirim(e) {
    e.preventDefault();
  }
  return (
    <form onSubmit={kirim}>
      <input aria-label="Nama" value={nama} onChange={(e) => setNama(e.target.value)} />
      <button>Simpan</button>
      {pesan}
    </form>
  );
}
```
```solve
import { useState } from "react";

export default function App() {
  const [nama, setNama] = useState("");
  const [pesan, setPesan] = useState(null);
  function kirim(e) {
    e.preventDefault();
    if (nama.trim().length < 3) setPesan(<small>Nama terlalu pendek</small>);
    else setPesan(<p>Tersimpan</p>);
  }
  return (
    <form onSubmit={kirim}>
      <input aria-label="Nama" value={nama} onChange={(e) => setNama(e.target.value)} />
      <button>Simpan</button>
      {pesan}
    </form>
  );
}
```
= isi("input", "Al").then(() => kirim()).then(() => teks("small")) ==> "Nama terlalu pendek" :: Nama pendek ditolak
= isi("input", "Sabrina").then(() => kirim()).then(() => [teks("p"), jumlah("small")]) ==> ["Tersimpan", 0] :: Nama yang benar tersimpan
* Periksa `nama.trim().length < 3`.
* JSX boleh disimpan lewat `setPesan`.
## rx-form-bebas | Formulir tanpa state | defaultValue dan FormData. | 7 | input,form,mdn-formdata
Tidak semua formulir perlu state. Kalau isinya hanya dibutuhkan **saat dikirim**, biarkan browser yang menyimpannya. Ini disebut formulir **tidak terkontrol**.
```react
export default function App() {
  function kirim(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    console.log(data.get("nama"), data.get("ukuran"));
    console.log(Object.fromEntries(data));
  }
  return (
    <form onSubmit={kirim}>
      <label>Nama <input name="nama" defaultValue="Sabrina" /></label>{" "}
      <select name="ukuran" aria-label="Ukuran" defaultValue="besar">
        <option value="kecil">Kecil</option>
        <option value="besar">Besar</option>
      </select>{" "}
      <button>Kirim</button>
    </form>
  );
}
```
: name :: Wajib. Kolom tanpa `name` tidak masuk ke `FormData`.
: defaultValue :: Isi awal. Setelah itu browser yang mengurus.
: defaultChecked :: Isi awal untuk kotak centang.
: data.get("nama") :: Mengambil satu isi.
: data.getAll("topping") :: Mengambil semua isi dengan nama yang sama.
### Terkontrol atau tidak?
Pakai **state** kalau tampilan harus berubah saat mengetik: hitungan langsung, pencarian, atau tombol yang bergantung pada isian.
Pakai **FormData** kalau isinya hanya dikirim sekali, misalnya formulir kontak.
React 19 menambah cara ketiga, yaitu memberi fungsi ke `action`. Dibahas di materi Actions.
### Jangan dicampur
Satu kolom memakai `value` **atau** `defaultValue`, tidak keduanya. Kolom yang berganti dari satu cara ke cara lain menimbulkan peringatan.
?? rx-form-bebas-ambil | isi | Membaca isian | 20
Tampilkan isi kolom `kota` ke konsol saat formulir dikirim.
```start
export default function App() {
  function kirim(e) {
    e.preventDefault();
    const data = new ___(e.currentTarget);
    console.log(data.___("kota"));
  }
  return (
    <form onSubmit={kirim}>
      <input ___="kota" aria-label="Kota" defaultValue="Bandung" />
      <button>Kirim</button>
    </form>
  );
}
```
```solve
export default function App() {
  function kirim(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    console.log(data.get("kota"));
  }
  return (
    <form onSubmit={kirim}>
      <input name="kota" aria-label="Kota" defaultValue="Bandung" />
      <button>Kirim</button>
    </form>
  );
}
```
= kirim().then(() => jumlah("form")) ==> 1 :: Formulir berhasil dikirim
$ Bandung
* Kelas pembacanya `FormData`.
* Kolom dikenali dari atribut `name`.
