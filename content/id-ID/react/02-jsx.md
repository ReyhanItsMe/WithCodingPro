# JSX dan props
## rx-jsx | Aturan JSX | Tiga aturan yang membedakannya dari HTML. | 9 | writing-markup-with-jsx,Fragment,common
**JSX** adalah tulisan mirip HTML di dalam JavaScript. Browser tidak mengerti JSX, jadi Vite mengubahnya menjadi pemanggilan fungsi biasa. Aturannya sedikit lebih ketat daripada HTML.
### Aturan 1: satu elemen terluar
Komponen hanya boleh mengembalikan satu elemen. Kalau tidak ingin menambah `div`, pakai pembungkus kosong `<>` dan `</>` yang disebut **Fragment**.
```react
export default function App() {
  return (
    <>
      <h1>Kedai Sabrina</h1>
      <p>Buka setiap hari</p>
    </>
  );
}
```
Fragment tidak muncul di halaman. Yang ada hanya `h1` dan `p`.
Alasannya: JSX diubah menjadi objek JavaScript, dan satu fungsi tidak bisa mengembalikan dua objek sekaligus tanpa pembungkus.
### Aturan 2: semua tag ditutup
Di HTML, `<img>`, `<br>`, dan `<li>` boleh tidak ditutup. Di JSX semuanya wajib ditutup.
: <img src="kopi.webp" alt="Kopi" /> :: Tag tanpa isi ditutup dengan `/>`.
: <br /> :: Begitu juga baris baru.
: <li>Kopi</li> :: Tag berisi ditutup seperti biasa.
### Aturan 3: nama atribut memakai camelCase
Beberapa nama atribut berbeda karena bentrok dengan kata milik JavaScript.
: class :: Menjadi `className`.
: for :: Menjadi `htmlFor`.
: onclick :: Menjadi `onClick`.
: tabindex :: Menjadi `tabIndex`.
: stroke-width :: Menjadi `strokeWidth`, untuk SVG.
: aria-label dan data-id :: Tetap memakai tanda hubung.
```react
export default function App() {
  return (
    <form>
      <label htmlFor="nama">Nama</label>
      <input id="nama" className="isian" maxLength={30} />
      <br />
      <button type="button" aria-label="Kirim pesanan">Kirim</button>
    </form>
  );
}
```
### Apa yang terjadi di balik layar?
```jsx
<h1 className="judul">Halo</h1>
```
Diubah Vite kurang lebih menjadi:
```js
jsx("h1", { className: "judul", children: "Halo" });
```
Hasilnya objek yang menggambarkan tampilan, bukan elemen HTML sungguhan. React yang membuat elemennya kemudian.
### Komentar di JSX
```jsx
<main>
  {/* Komentar ditulis di dalam kurung kurawal */}
  <p>Kopi</p>
</main>
```
! Adjacent JSX elements must be wrapped in an enclosing tag | Ada dua elemen terluar. | Elemennya tidak dibungkus. | Bungkus dengan `<>` dan `</>`.
! Invalid DOM property `class`. Did you mean `className`? | Nama atributnya memakai cara HTML. | Kode disalin dari HTML. | Ganti sesuai saran di pesannya.
?? rx-jsx-ubah | perbaiki | Mengubah HTML menjadi JSX | 25
Kode ini disalin dari HTML dan belum memenuhi tiga aturan JSX. Perbaiki.
```start
export default function App() {
  return (
    <h1 class="judul">Pesan kopi</h1>
    <label for="nama">Nama</label>
    <input id="nama">
  );
}
```
```solve
export default function App() {
  return (
    <>
      <h1 className="judul">Pesan kopi</h1>
      <label htmlFor="nama">Nama</label>
      <input id="nama" />
    </>
  );
}
```
= jumlah("h1.judul") ==> 1 :: Judul punya kelas `judul`
= jumlah("label[for=nama]") ==> 1 :: Label terhubung ke isian
= jumlah("input#nama") ==> 1 :: Isian tampil
!~ class= :: Tidak lagi memakai `class`
* Bungkus ketiganya dengan `<>` dan `</>`.
* `class` menjadi `className`, `for` menjadi `htmlFor`.
* `input` ditutup dengan `/>`.
## rx-kurawal | Menampilkan nilai JavaScript | Kurung kurawal sebagai pintu ke JavaScript. | 8 | javascript-in-jsx-with-curly-braces,common
Di dalam JSX, tanda `{ }` berarti: jalankan JavaScript di sini, lalu tampilkan hasilnya.
```react
const kedai = { nama: "Kedai Sabrina", kota: "Bandung" };

export default function App() {
  const harga = 18000;
  return (
    <article>
      <h2>{kedai.nama}, {kedai.kota}</h2>
      <p>Harga: Rp{harga.toLocaleString("id-ID")}</p>
      <p>Dua gelas: Rp{(harga * 2).toLocaleString("id-ID")}</p>
      <img src={"data:,"} alt={`Logo ${kedai.nama}`} width={80} height={30} />
    </article>
  );
}
```
### Di mana boleh dipakai?
: Isi elemen :: `<p>{harga}</p>`.
: Nilai atribut :: `<img alt={nama} />`, tanpa tanda kutip.
Yang **tidak** boleh: nama tag, seperti `<{tag}>`.
### Kutip atau kurung kurawal?
: alt="Logo" :: Tulisan tetap.
: alt={nama} :: Isi variabel `nama`.
: alt="{nama}" :: Salah. Yang tampil adalah tulisan `{nama}` apa adanya.
### Hanya ekspresi
Isi kurung kurawal harus **menghasilkan nilai**. Pemanggilan fungsi, perhitungan, dan `? :` boleh. `if`, `for`, dan `const` tidak boleh, karena tidak menghasilkan nilai. Letakkan di atas `return`.
### Yang tampil dan yang tidak
```react
export default function App() {
  return (
    <ul>
      <li>Angka: {0}</li>
      <li>Teks: {"Kopi"}</li>
      <li>true: {true}</li>
      <li>null: {null}</li>
      <li>undefined: {undefined}</li>
      <li>Array: {["Kopi", " dan ", "Teh"]}</li>
    </ul>
  );
}
```
`true`, `false`, `null`, dan `undefined` tidak menampilkan apa pun. Angka `0` tetap tampil. Objek biasa tidak bisa ditampilkan.
### Kurung ganda
`style={{ color: "teal" }}` bukan tulisan khusus. Kurung luar membuka JavaScript, kurung dalam adalah sebuah objek.
! Objects are not valid as a React child | Kamu menampilkan objek utuh. | Menulis `{menu}` padahal isinya objek. | Tampilkan salah satu isinya, misalnya `{menu.nama}`.
?? rx-kurawal-total | isi | Menampilkan total | 20
Tampilkan nama menu dan total harga (harga dikali jumlah).
```start
export default function App() {
  const menu = { nama: "Teh melati", harga: 10000 };
  const jumlah = 3;
  return <p>___ x {jumlah} = ___</p>;
}
```
```solve
export default function App() {
  const menu = { nama: "Teh melati", harga: 10000 };
  const jumlah = 3;
  return <p>{menu.nama} x {jumlah} = {menu.harga * jumlah}</p>;
}
```
= teks("p") ==> "Teh melati x 3 = 30000" :: Nama dan totalnya benar
~ menu.harga * jumlah :: Total dihitung, bukan diketik
* Ambil nama dengan `{menu.nama}`.
* Perhitungan boleh ditulis langsung di dalam kurung kurawal.
## rx-gaya | Memberi gaya | className, style, dan kapan memakainya. | 9 | common,vite-features,rx-learn
### className untuk CSS biasa
Cara utama memberi gaya tetap CSS. Tulis kelas dengan `className`, lalu impor file CSS-nya.
```react
export default function App() {
  return (
    <article className="kartu">
      <h2 className="kartu-judul">Kopi susu</h2>
      <p>Rp18.000</p>
    </article>
  );
}
---
.kartu { padding: 16px; border: 1px solid #c9c9d2; border-radius: 12px; background: white; }
.kartu-judul { margin: 0 0 4px; font-size: 20px; }
.kartu p { margin: 0; color: #0f766e; }
```
Di proyek Vite, CSS-nya ditulis di file lalu diimpor:
```jsx
import "./Kartu.css";
```
CSS yang diimpor seperti ini berlaku untuk **seluruh halaman**, bukan hanya komponennya. Cara membatasinya dibahas di materi CSS Modules.
### Kelas yang berubah
Karena `className` menerima JavaScript, kelasnya bisa ditentukan dari data.
```react
function Status({ habis }) {
  return <span className={`tanda ${habis ? "merah" : "hijau"}`}>{habis ? "Habis" : "Tersedia"}</span>;
}

export default function App() {
  return (
    <p>
      Kopi <Status habis={false} />, roti <Status habis={true} />
    </p>
  );
}
---
.tanda { padding: 2px 8px; border-radius: 99px; font-size: 14px; }
.hijau { background: #d1fae5; color: #065f46; }
.merah { background: #fee2e2; color: #991b1b; }
```
### style untuk nilai yang dihitung
`style` menerima **objek**. Nama properti memakai camelCase, dan angka otomatis dianggap piksel.
```react
export default function App() {
  const persen = 65;
  return (
    <div style={{ backgroundColor: "#e4e4e7", borderRadius: 8, overflow: "hidden" }}>
      <div style={{ width: `${persen}%`, padding: 8, backgroundColor: "#0f766e", color: "white" }}>
        {persen}%
      </div>
    </div>
  );
}
```
: background-color :: Menjadi `backgroundColor`.
: font-size: 16px :: Menjadi `fontSize: 16`.
: line-height: 1.5 :: Menjadi `lineHeight: 1.5`. Properti tanpa satuan tetap tanpa satuan.
### Pilih yang mana?
- Gaya tetap: `className`. Mendukung `:hover` dan `@media`.
- Nilai yang baru diketahui saat berjalan, misalnya lebar batang kemajuan: `style`.
`style` tidak bisa memakai `:hover` atau `@media`, jadi jangan dijadikan cara utama.
! The `style` prop expects a mapping from style properties to values, not a string. | `style` diisi teks. | Menulis `style="color: red"` seperti di HTML. | Pakai objek: `style={{ color: "red" }}`.
?? rx-gaya-aktif | isi | Kelas menurut keadaan | 20
Beri kelas `aktif` jika `dipilih` bernilai benar, dan `biasa` jika tidak.
```start
function Tombol({ dipilih }) {
  return <button className={___}>Kopi</button>;
}

export default function App() {
  return (
    <>
      <Tombol dipilih={true} />
      <Tombol dipilih={false} />
    </>
  );
}
```
```solve
function Tombol({ dipilih }) {
  return <button className={dipilih ? "aktif" : "biasa"}>Kopi</button>;
}

export default function App() {
  return (
    <>
      <Tombol dipilih={true} />
      <Tombol dipilih={false} />
    </>
  );
}
```
= [...document.querySelectorAll("button")].map((x) => x.className) ==> ["aktif", "biasa"] :: Kelas mengikuti nilai dipilih
* Pakai `kondisi ? "aktif" : "biasa"`.
?? rx-gaya-objek | perbaiki | Style yang ditolak | 15
Ubah `style` menjadi bentuk yang diterima React.
```start
export default function App() {
  return <p style="color: teal; font-size: 20px">Promo</p>;
}
```
```solve
export default function App() {
  return <p style={{ color: "teal", fontSize: 20 }}>Promo</p>;
}
```
= document.querySelector("p").style.color ==> "teal" :: Warnanya teal
= document.querySelector("p").style.fontSize ==> "20px" :: Ukurannya 20px
* Buka dengan `{{` dan tutup dengan `}}`.
* `font-size` menjadi `fontSize`.
## rx-props | Memberi data lewat props | Komponen yang sama dengan isi berbeda. | 10 | passing-props-to-a-component,rx-learn
**Props** adalah data yang diberikan induk ke anak. Bentuknya seperti atribut HTML.
```react
function Menu({ nama, harga }) {
  return <p>{nama}: Rp{harga.toLocaleString("id-ID")}</p>;
}

export default function App() {
  return (
    <>
      <Menu nama="Kopi susu" harga={18000} />
      <Menu nama="Teh melati" harga={10000} />
    </>
  );
}
```
### Cara kerjanya
1. Induk menulis `nama="Kopi susu"` dan `harga={18000}`.
2. React mengumpulkannya menjadi satu objek: `{ nama: "Kopi susu", harga: 18000 }`.
3. Objek itu diberikan ke fungsi `Menu` sebagai parameter pertama.
4. `{ nama, harga }` mengambil isinya dengan destructuring.
Jadi `function Menu({ nama })` sama dengan `function Menu(props)` lalu memakai `props.nama`.
### Teks memakai kutip, sisanya kurung kurawal
: nama="Kopi" :: Teks.
: harga={18000} :: Angka.
: tersedia={true} :: Benar atau salah. Boleh disingkat menjadi `tersedia`.
: menu={{ id: 1, nama: "Kopi" }} :: Objek.
: warna={["merah", "hijau"]} :: Array.
: onPilih={simpan} :: Fungsi.
### Nilai bawaan
```react
function Menu({ nama, ukuran = "sedang" }) {
  return <p>{nama} ({ukuran})</p>;
}

export default function App() {
  return (
    <>
      <Menu nama="Kopi" ukuran="besar" />
      <Menu nama="Teh" />
    </>
  );
}
```
Nilai bawaan dipakai jika props tidak diberikan atau bernilai `undefined`. Kalau diberi `null` atau `0`, nilai itulah yang dipakai.
### Props hanya boleh dibaca
Props seperti kertas pesanan dari pelanggan: dibaca, bukan dicoret-coret. Kalau komponen perlu mengubah data, pakai **state**.
```banding jsx
function Menu({ harga }) {
  harga = harga + 2000;
  return <p>{harga}</p>;
}
---
function Menu({ harga }) {
  const hargaAkhir = harga + 2000;
  return <p>{hargaAkhir}</p>;
}
---
Buat variabel baru. Untuk objek dan array, mengubah isinya bahkan merusak data milik induknya.
```
! Cannot read properties of undefined (reading 'toLocaleString') | Props yang dipakai kosong. | Induk lupa memberi `harga`, atau namanya berbeda. | Samakan nama props di induk dan anak, atau beri nilai bawaan.
?? rx-props-kartu | tulis | Kartu pelanggan | 25
Buat komponen `Pelanggan` yang menerima `nama` dan `kota`, lalu menampilkan `<p>Sabrina dari Bandung</p>`. `kota` memakai nilai bawaan `Bandung`.
```start
// Tulis komponen Pelanggan di sini

export default function App() {
  return (
    <>
      <Pelanggan nama="Sabrina" />
      <Pelanggan nama="Budi" kota="Garut" />
    </>
  );
}
```
```solve
function Pelanggan({ nama, kota = "Bandung" }) {
  return <p>{nama} dari {kota}</p>;
}

export default function App() {
  return (
    <>
      <Pelanggan nama="Sabrina" />
      <Pelanggan nama="Budi" kota="Garut" />
    </>
  );
}
```
= daftar("p") ==> ["Sabrina dari Bandung", "Budi dari Garut"] :: Kedua kalimat benar
* Mulai dengan `function Pelanggan({ nama, kota = "Bandung" })`.
?? rx-props-angka | perbaiki | Harga yang salah jumlah | 15
Totalnya tampil `1000010000`, bukan `20000`. Perbaiki cara memberi harganya.
```start
function Total({ harga }) {
  return <p>{harga + harga}</p>;
}

export default function App() {
  return <Total harga="10000" />;
}
```
```solve
function Total({ harga }) {
  return <p>{harga + harga}</p>;
}

export default function App() {
  return <Total harga={10000} />;
}
```
= teks("p") ==> "20000" :: Totalnya 20000
* Nilai dalam kutip selalu berupa teks.
## rx-children | Membungkus isi dengan children | Komponen seperti Kartu dan Bingkai. | 8 | passing-props-to-a-component,common
Tag HTML bisa diisi: `<section>...</section>`. Komponenmu juga bisa. Isinya masuk ke props bernama `children`.
```react
function Kartu({ judul, children }) {
  return (
    <section style={{ border: "1px solid #c9c9d2", borderRadius: 12, padding: 12, marginBottom: 12 }}>
      <h2 style={{ margin: 0 }}>{judul}</h2>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <>
      <Kartu judul="Jam buka">
        <p>Senin sampai Sabtu, 08.00-21.00</p>
      </Kartu>
      <Kartu judul="Menu">
        <ul>
          <li>Kopi susu</li>
          <li>Teh melati</li>
        </ul>
      </Kartu>
    </>
  );
}
```
`Kartu` tidak perlu tahu isinya. Karena itu ia bisa dipakai untuk apa saja.
### Memberi tampilan lewat props lain
JSX adalah nilai biasa, jadi bisa diberikan lewat props apa pun.
```react
function Halaman({ kepala, children }) {
  return (
    <>
      <header>{kepala}</header>
      <main>{children}</main>
    </>
  );
}

export default function App() {
  return (
    <Halaman kepala={<h1>Kedai Sabrina</h1>}>
      <p>Silakan memesan.</p>
    </Halaman>
  );
}
```
### Meneruskan sisa props
Komponen tombol biasanya harus menerima `type`, `disabled`, `onClick`, dan lainnya. Daripada ditulis satu per satu, kumpulkan sisanya dengan `...sisa`.
```react
function Tombol({ children, ...sisa }) {
  return <button className="tombol" type="button" {...sisa}>{children}</button>;
}

export default function App() {
  return (
    <>
      <Tombol onClick={() => alert("Dipesan")}>Pesan</Tombol>{" "}
      <Tombol disabled title="Stok habis">Habis</Tombol>
    </>
  );
}
---
.tombol { padding: 8px 14px; }
```
`{...sisa}` ditulis setelah `type="button"`, sehingga pemakainya masih bisa menggantinya dengan `type="submit"`.
> Pakai cara ini untuk komponen dasar saja. Kalau dipakai di semua komponen, sulit mengetahui data apa saja yang lewat.
### Spasi di antara elemen
JSX membuang baris baru di antara elemen. Kalau butuh spasi, tulis `{" "}` seperti contoh di atas.
?? rx-children-bingkai | tulis | Komponen Peringatan | 25
Buat komponen `Peringatan` yang membungkus isinya dengan `<div role="alert">`, diawali `<strong>Perhatian</strong>`.
```start
// Tulis komponen Peringatan di sini

export default function App() {
  return (
    <Peringatan>
      <p>Kedai tutup hari Minggu.</p>
    </Peringatan>
  );
}
```
```solve
function Peringatan({ children }) {
  return (
    <div role="alert">
      <strong>Perhatian</strong>
      {children}
    </div>
  );
}

export default function App() {
  return (
    <Peringatan>
      <p>Kedai tutup hari Minggu.</p>
    </Peringatan>
  );
}
```
= teks("[role=alert] strong") ==> "Perhatian" :: Ada tulisan tebal Perhatian
= teks("[role=alert] p") ==> "Kedai tutup hari Minggu." :: Isinya tampil di dalam kotak
* Ambil isinya dengan `{ children }`.
* Tampilkan `{children}` setelah `<strong>`.
## rx-kondisi | Tampilan menurut keadaan | if, tanda tanya, dan &&. | 9 | conditional-rendering
Sering kali tampilan bergantung pada data: stok habis, belum masuk, atau sedang memuat.
### Cara 1: if di atas return
Cocok kalau tampilannya sangat berbeda.
```react
function Stok({ sisa }) {
  if (sisa === 0) {
    return <p>Maaf, sudah habis</p>;
  }
  return <p>Tersisa {sisa} gelas</p>;
}

export default function App() {
  return (
    <>
      <Stok sisa={0} />
      <Stok sisa={5} />
    </>
  );
}
```
### Cara 2: tanda tanya
Cocok untuk memilih satu dari dua di tengah JSX.
```react
function Salam({ masuk }) {
  return <p>{masuk ? "Halo, Sabrina" : "Silakan masuk"}</p>;
}

export default function App() {
  return (
    <>
      <Salam masuk={true} />
      <Salam masuk={false} />
    </>
  );
}
```
### Cara 3: && untuk tampil atau tidak
```react
function Menu({ nama, baru }) {
  return <li>{nama} {baru && <strong>Baru</strong>}</li>;
}

export default function App() {
  return (
    <ul>
      <Menu nama="Matcha" baru={true} />
      <Menu nama="Kopi" baru={false} />
    </ul>
  );
}
```
### Jebakan angka 0
`&&` mengembalikan nilai sebelah kirinya kalau nilai itu dianggap salah. `0` dianggap salah, tetapi React tetap menampilkannya.
```react
export default function App() {
  const pesan = 0;
  return (
    <>
      <p>Salah: {pesan && <b>{pesan} pesan baru</b>}</p>
      <p>Benar: {pesan > 0 && <b>{pesan} pesan baru</b>}</p>
    </>
  );
}
```
Pastikan sebelah kiri `&&` benar-benar `true` atau `false`.
### Cara 4: simpan di variabel
Kalau pilihannya banyak, tulis di atas `return` supaya JSX tetap mudah dibaca.
```react
function Pesanan({ status }) {
  let isi = <p>Menunggu</p>;
  if (status === "dibuat") isi = <p>Sedang dibuat</p>;
  if (status === "selesai") isi = <p>Silakan diambil</p>;
  return <section>{isi}</section>;
}

export default function App() {
  return <Pesanan status="selesai" />;
}
```
### Tidak menampilkan apa pun
Kembalikan `null`: `if (tersembunyi) return null;`. Kalau bisa, lebih jelas jika induknya yang memutuskan dengan `&&`.
?? rx-kondisi-nol | perbaiki | Angka nol yang mengganggu | 20
Saat keranjang kosong, muncul angka `0`. Perbaiki supaya tidak tampil apa-apa.
```start
function Keranjang({ jumlah }) {
  return <p>{jumlah && <span>{jumlah} barang</span>}</p>;
}

export default function App() {
  return (
    <>
      <Keranjang jumlah={0} />
      <Keranjang jumlah={2} />
    </>
  );
}
```
```solve
function Keranjang({ jumlah }) {
  return <p>{jumlah > 0 && <span>{jumlah} barang</span>}</p>;
}

export default function App() {
  return (
    <>
      <Keranjang jumlah={0} />
      <Keranjang jumlah={2} />
    </>
  );
}
```
= daftar("p") ==> ["", "2 barang"] :: Keranjang kosong tidak menampilkan angka
* Ubah sebelah kiri `&&` menjadi perbandingan.
?? rx-kondisi-stok | tulis | Tanda stok | 25
Lengkapi `Menu`: tampilkan `Habis` jika `stok` 0, `Hampir habis` jika kurang dari 5, dan `Tersedia` untuk lainnya, di dalam `<p>`.
```start
function Menu({ stok }) {
}

export default function App() {
  return (
    <>
      <Menu stok={0} />
      <Menu stok={3} />
      <Menu stok={12} />
    </>
  );
}
```
```solve
function Menu({ stok }) {
  if (stok === 0) return <p>Habis</p>;
  if (stok < 5) return <p>Hampir habis</p>;
  return <p>Tersedia</p>;
}

export default function App() {
  return (
    <>
      <Menu stok={0} />
      <Menu stok={3} />
      <Menu stok={12} />
    </>
  );
}
```
= daftar("p") ==> ["Habis", "Hampir habis", "Tersedia"] :: Ketiga keadaan benar
* Periksa `stok === 0` lebih dulu.
* Setelah `return`, baris berikutnya tidak dijalankan.
## rx-daftar | Menampilkan daftar | Dari array menjadi elemen dengan map. | 9 | rendering-lists,rx-learn
Data biasanya berupa array. Ubah setiap isinya menjadi elemen dengan `map`.
```react
const menu = [
  { id: 1, nama: "Kopi susu", harga: 18000 },
  { id: 2, nama: "Teh melati", harga: 10000 },
  { id: 3, nama: "Roti bakar", harga: 15000 },
];

export default function App() {
  return (
    <ul>
      {menu.map((item) => (
        <li key={item.id}>{item.nama}: Rp{item.harga.toLocaleString("id-ID")}</li>
      ))}
    </ul>
  );
}
```
### Membaca bagian map
1. `menu.map(...)` menjalankan fungsinya untuk setiap menu.
2. Setiap kali, fungsi mengembalikan satu `<li>`.
3. Hasilnya array berisi tiga `<li>`, dan React menampilkan semuanya.
4. `key` adalah pengenal untuk React. Pembahasannya ada di materi berikutnya.
### Menyaring dan mengurutkan dulu
```react
const menu = [
  { id: 1, nama: "Kopi susu", harga: 18000 },
  { id: 2, nama: "Teh melati", harga: 10000 },
  { id: 3, nama: "Roti bakar", harga: 15000 },
];

export default function App() {
  const murah = menu
    .filter((item) => item.harga <= 15000)
    .toSorted((a, b) => a.harga - b.harga);
  return (
    <>
      <p>{murah.length} menu dengan harga maksimal Rp15.000</p>
      <ul>{murah.map((item) => <li key={item.id}>{item.nama}</li>)}</ul>
    </>
  );
}
```
Pakai `toSorted`, bukan `sort`. `sort` mengubah array aslinya, dan itu bisa merusak data milik komponen lain.
### Komponen untuk setiap baris
Kalau isi setiap baris panjang, pindahkan ke komponen. `key` ditulis di tempat `map`, bukan di dalam komponennya.
```jsx
{menu.map((item) => (
  <BarisMenu key={item.id} item={item} />
))}
```
### Daftar kosong
Selalu siapkan tampilan untuk daftar kosong, supaya pengguna tidak mengira aplikasinya rusak.
```react
function Pesanan({ daftar }) {
  if (daftar.length === 0) return <p>Belum ada pesanan. Pilih menu dulu, ya.</p>;
  return <ul>{daftar.map((x) => <li key={x}>{x}</li>)}</ul>;
}

export default function App() {
  return <Pesanan daftar={[]} />;
}
```
### Lupa return
```banding jsx
{menu.map((item) => {
  <li key={item.id}>{item.nama}</li>;
})}
---
{menu.map((item) => (
  <li key={item.id}>{item.nama}</li>
))}
---
Fungsi dengan kurung kurawal `{ }` harus menulis `return`. Kalau memakai kurung biasa `( )`, hasilnya dikembalikan otomatis.
```
! menu.map is not a function | `menu` bukan array. | Datanya masih `null`, atau berupa objek dari server. | Periksa isinya dengan `console.log(menu)`, dan beri nilai awal `[]`.
?? rx-daftar-buat | tulis | Daftar kota | 25
Tampilkan setiap kota sebagai `<li>` di dalam `<ul>`. Pakai `id` sebagai `key`.
```start
const kota = [
  { id: "bdg", nama: "Bandung" },
  { id: "grt", nama: "Garut" },
  { id: "smd", nama: "Sumedang" },
];

export default function App() {
  return <ul></ul>;
}
```
```solve
const kota = [
  { id: "bdg", nama: "Bandung" },
  { id: "grt", nama: "Garut" },
  { id: "smd", nama: "Sumedang" },
];

export default function App() {
  return <ul>{kota.map((x) => <li key={x.id}>{x.nama}</li>)}</ul>;
}
```
= daftar("ul > li") ==> ["Bandung", "Garut", "Sumedang"] :: Ketiga kota tampil
~ .map( :: Memakai map
~ key={ :: Setiap baris punya key
* Tulis `{kota.map((x) => ...)}` di dalam `<ul>`.
* Jangan lupa `key={x.id}`.
## rx-key | Mengapa daftar butuh key | Pengenal yang menjaga data tetap di barisnya. | 9 | rendering-lists,preserving-and-resetting-state
Tanpa `key`, React menampilkan peringatan ini di konsol:
```react
export default function App() {
  return (
    <ul>
      {["Kopi", "Teh"].map((nama) => <li>{nama}</li>)}
    </ul>
  );
}
```
### Untuk apa key?
Bayangkan berkas di meja tanpa nama. Kalau urutannya berubah, kamu tidak tahu berkas mana milik siapa. `key` adalah namanya. Dengan `key`, React tahu baris mana yang pindah, bertambah, atau hilang.
### Akibat memakai nomor urut
Coba sendiri: ketik catatan di baris **Kopi**, lalu tekan **Tambah di atas**.
```react
import { useState } from "react";

function Daftar({ judul, pakaiId }) {
  const [menu, setMenu] = useState([{ id: 1, nama: "Kopi" }, { id: 2, nama: "Teh" }]);
  const tambah = () => setMenu([{ id: menu.length + 1, nama: "Menu " + (menu.length + 1) }, ...menu]);
  return (
    <section>
      <h3>{judul}</h3>
      <button onClick={tambah}>Tambah di atas</button>
      {menu.map((x, i) => (
        <p key={pakaiId ? x.id : i}>{x.nama} <input placeholder="Catatan" aria-label={`Catatan ${x.nama}`} /></p>
      ))}
    </section>
  );
}

export default function App() {
  return (
    <>
      <Daftar judul="key = nomor urut" pakaiId={false} />
      <Daftar judul="key = id" pakaiId={true} />
    </>
  );
}
---
input { width: 130px; padding: 4px; }
```
Di daftar pertama, catatanmu tetap di baris teratas dan menempel ke menu yang salah. Di daftar kedua, catatannya ikut pindah bersama Kopi.
### Aturan key
1. Harus unik di antara saudaranya. Daftar lain boleh memakai `key` yang sama.
2. Tidak boleh berubah. Jangan memakai `Math.random()`, karena semua baris dibuat ulang setiap kali.
3. Diambil dari data, biasanya `id` dari database.
: id dari database :: Pilihan terbaik.
: crypto.randomUUID() :: Untuk data yang dibuat di aplikasi. Panggil **sekali saat data dibuat**, bukan saat ditampilkan.
: Nomor urut :: Hanya aman kalau daftarnya tidak pernah diurutkan, disaring, ditambah di tengah, atau dihapus.
### key tidak bisa dibaca
`key` khusus untuk React dan tidak masuk ke props. Kalau komponen butuh `id`, berikan juga: `<Baris key={x.id} id={x.id} />`.
### key pada Fragment
Bentuk singkat `<>` tidak menerima `key`. Pakai bentuk panjangnya:
```jsx
import { Fragment } from "react";

{menu.map((x) => (
  <Fragment key={x.id}>
    <dt>{x.nama}</dt>
    <dd>{x.harga}</dd>
  </Fragment>
))}
```
! Each child in a list should have a unique "key" prop. | Ada daftar tanpa `key`. | `key` lupa ditulis, atau ditulis di elemen yang salah. | Tulis di elemen terluar yang dikembalikan `map`.
! Encountered two children with the same key | Dua baris memakai `key` yang sama. | Datanya kembar, atau `key` diambil dari kolom yang tidak unik. | Pakai `id` yang pasti berbeda.
?? rx-key-perbaiki | perbaiki | Key di tempat yang salah | 20
Peringatan `key` masih muncul. Pindahkan `key` ke tempat yang benar dan pakai `id`.
```start
const menu = [{ id: "k1", nama: "Kopi" }, { id: "t1", nama: "Teh" }];

function Baris({ item }) {
  return <li key={item.id}>{item.nama}</li>;
}

export default function App() {
  return <ul>{menu.map((item) => <Baris item={item} />)}</ul>;
}
```
```solve
const menu = [{ id: "k1", nama: "Kopi" }, { id: "t1", nama: "Teh" }];

function Baris({ item }) {
  return <li>{item.nama}</li>;
}

export default function App() {
  return <ul>{menu.map((item) => <Baris key={item.id} item={item} />)}</ul>;
}
```
= jumlah("li") ==> 2 :: Kedua menu tetap tampil
~ <Baris key={item.id} :: key ditulis di elemen yang dikembalikan map
!~ <li key :: Tidak ada key di dalam Baris
* `key` ditulis di tempat `map` membuat elemen.
## rx-murni | Komponen harus murni | Data yang sama, tampilan yang sama. | 9 | keeping-components-pure,StrictMode,components-and-hooks-must-be-pure
React menganggap setiap komponen adalah **fungsi murni**. Artinya:
1. Untuk props dan state yang sama, hasilnya selalu sama.
2. Komponen tidak mengubah apa pun di luar dirinya saat sedang menampilkan.
Bayangkan resep: bahan yang sama menghasilkan kue yang sama, dan memasak tidak mengubah isi buku resepnya.
### Contoh yang tidak murni
```react
let tamu = 0;

function Meja() {
  tamu = tamu + 1;
  return <p>Meja untuk tamu nomor {tamu}</p>;
}

export default function App() {
  return (
    <>
      <Meja />
      <Meja />
    </>
  );
}
```
Hasilnya bergantung pada urutan dan jumlah pemanggilan. Kalau React menampilkan ulang, nomornya berubah sendiri.
### Versi yang murni
```react
function Meja({ tamu }) {
  return <p>Meja untuk tamu nomor {tamu}</p>;
}

export default function App() {
  return (
    <>
      <Meja tamu={1} />
      <Meja tamu={2} />
    </>
  );
}
```
### Boleh mengubah milik sendiri
Variabel yang dibuat di dalam komponen pada saat itu juga boleh diubah.
```react
export default function App() {
  const baris = [];
  for (let i = 1; i <= 3; i++) {
    baris.push(<li key={i}>Meja {i}</li>);
  }
  return <ul>{baris}</ul>;
}
```
### Yang tidak boleh dilakukan saat menampilkan
- Mengubah variabel di luar komponen.
- Mengubah props atau state.
- Mengambil data dari server, menyimpan ke `localStorage`, atau mengubah `document.title`.
- Memakai `Math.random()` atau `Date.now()` langsung untuk tampilan.
### Lalu di mana?
: Karena pengguna menekan sesuatu :: Di penangan event, misalnya `onClick`.
: Karena komponen tampil di layar :: Di `useEffect`, sebagai pilihan terakhir.
### StrictMode membantu menemukannya
`StrictMode` memanggil komponen dua kali saat pengembangan. Komponen murni tidak terpengaruh. Komponen yang tidak murni langsung terlihat aneh, sehingga kamu tahu ada yang perlu diperbaiki.
### Mengapa React meminta ini?
Karena komponennya murni, React boleh menghentikan, mengulang, atau melewati proses menampilkan supaya aplikasi tetap lancar. React Compiler juga bergantung pada aturan ini.
?? rx-murni-urut | perbaiki | Data yang berubah diam-diam | 25
Komponen `Termurah` mengurutkan array milik induknya, sehingga daftar aslinya ikut berubah. Perbaiki `Termurah` saja.
```start
const harga = [18000, 10000, 15000];

function Termurah({ daftar }) {
  daftar.sort((a, b) => a - b);
  return <p>Termurah: {daftar[0]}</p>;
}

function Asli({ daftar }) {
  return <p>Urutan asli: {daftar.join(", ")}</p>;
}

export default function App() {
  return (
    <>
      <Termurah daftar={harga} />
      <Asli daftar={harga} />
    </>
  );
}
```
```solve
const harga = [18000, 10000, 15000];

function Termurah({ daftar }) {
  const urut = daftar.toSorted((a, b) => a - b);
  return <p>Termurah: {urut[0]}</p>;
}

function Asli({ daftar }) {
  return <p>Urutan asli: {daftar.join(", ")}</p>;
}

export default function App() {
  return (
    <>
      <Termurah daftar={harga} />
      <Asli daftar={harga} />
    </>
  );
}
```
= daftar("p") ==> ["Termurah: 10000", "Urutan asli: 18000, 10000, 15000"] :: Urutan asli tidak berubah
* Buat salinan yang terurut, jangan mengurutkan `daftar`.
* `toSorted` mengembalikan array baru.
