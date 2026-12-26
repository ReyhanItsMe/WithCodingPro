# Server pertama
## be-server | Membuat server | Menerima permintaan dan membalas JSON. | 8 | node-http
Server adalah program yang tidak pernah selesai. Ia menunggu permintaan, menjawab, lalu menunggu lagi.
```node
import { createServer } from "node:http";
import { once } from "node:events";

const menu = [{ id: 1, nama: "Kopi", harga: 18000 }];

const server = createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify(menu));
});
server.listen(3000);
await once(server, "listening");

const jawaban = await fetch("http://localhost:3000/menu");
console.log(jawaban.status, await jawaban.json());
server.close();
```
: createServer(fungsi) :: Fungsinya dipanggil untuk setiap permintaan.
: req :: Permintaan yang datang.
: res :: Jawaban yang kamu tulis.
: listen(3000) :: Mulai menunggu di port 3000.
Empat baris terakhir hanya untuk mencoba: programnya mengirim permintaan ke dirinya sendiri, lalu menutup server.
### Membaca isi kiriman
Isi permintaan datang sedikit demi sedikit, jadi harus dikumpulkan dulu.
```node
import { createServer } from "node:http";
import { once } from "node:events";

async function bacaJson(req, batas = 100_000) {
  let teks = "";
  for await (const potongan of req) {
    teks += potongan;
    if (teks.length > batas) throw Object.assign(new Error("Terlalu besar"), { status: 413 });
  }
  return JSON.parse(teks);
}

const server = createServer(async (req, res) => {
  const data = await bacaJson(req);
  res.writeHead(201, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ id: 2, ...data }));
});
server.listen(3000);
await once(server, "listening");

const r = await fetch("http://localhost:3000/menu", { method: "POST", body: JSON.stringify({ nama: "Teh" }) });
console.log(r.status, await r.json());
server.close();
```
Batas ukuran itu penting. Tanpa batas, satu orang bisa mengirim data sangat besar sampai memori server habis.
> Framework seperti Express atau Laravel sudah mengurus hal ini. Dengan melihat isinya sekali, kamu tahu apa yang dikerjakan framework.
! ERR_HTTP_HEADERS_SENT | Jawaban dikirim dua kali. | Lupa `return` setelah membalas. | Tulis `return` setelah setiap jawaban.
?? be-server-sehat | tulis | Server yang bisa ditanya | 35
Buat server di port 3000 yang selalu membalas status 200 dengan JSON `{ "siap": true }`.
```solve
import { createServer } from "node:http";

createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ siap: true }));
}).listen(3000);
```
= fetch("http://localhost:3000", { signal: AbortSignal.timeout(500) }).then(async (r) => [r.status, r.headers.get("content-type"), await r.json()]) ==> [200,"application/json",{"siap":true}]
* Pasang `Content-Type` lewat `writeHead`, lalu kirim isinya dengan `end`.
## be-rute | Rute | Memilih fungsi menurut method dan path. | 7 | node-http,mdn-metode
**Rute** menghubungkan `GET /menu/7` dengan fungsi yang menanganinya. Semua framework punya router. Isinya kira-kira seperti ini:
```node
const rute = [];
const daftar = (method, pola, fungsi) => rute.push({ method, bagian: pola.split("/"), fungsi });

function cari(method, path) {
  const isi = path.split("/");
  let adaPath = false;
  for (const r of rute) {
    if (r.bagian.length !== isi.length) continue;
    const params = {};
    const cocok = r.bagian.every((b, i) => {
      if (!b.startsWith(":")) return b === isi[i];
      params[b.slice(1)] = decodeURIComponent(isi[i]);
      return true;
    });
    if (!cocok) continue;
    adaPath = true;
    if (r.method === method) return { status: 200, isi: r.fungsi(params) };
  }
  return { status: adaPath ? 405 : 404 };
}

daftar("GET", "/menu", () => "semua menu");
daftar("GET", "/menu/:id", ({ id }) => `menu nomor ${id}`);

console.log(cari("GET", "/menu/7"));
console.log(cari("DELETE", "/menu/7"));
console.log(cari("GET", "/toko"));
```
: :id :: Bagian yang boleh berubah. Nilainya masuk ke `params`.
: 404 :: Alamatnya tidak ada.
: 405 :: Alamatnya ada, tetapi method itu tidak didukung.
### Parameter selalu teks
Nilai `id` di atas adalah teks `"7"`. Ubah menjadi angka, dan tolak kalau bukan angka.
```node
const keId = (teks) => (/^[1-9]\d{0,14}$/.test(teks) ? Number(teks) : null);
console.log(keId("7"), keId("7abc"), keId("-1"), keId(""));
```
### Urutan penting
```banding text
GET /menu/:id
GET /menu/terlaris
---
GET /menu/terlaris
GET /menu/:id
---
Banyak router memeriksa dari atas. Kalau `:id` lebih dulu, `terlaris` dianggap sebagai id.
```
?? be-rute-pilih | tulis | Router kecil | 40
`RUTE` berisi fungsi dengan kunci seperti `"GET /menu"`. Tulis `jalankan(method, path)`: kembalikan hasil fungsinya, atau `{ status: 404 }` kalau tidak ada.
```start
const RUTE = {
  "GET /menu": () => ({ status: 200, isi: ["Kopi"] }),
  "POST /menu": () => ({ status: 201 }),
};

```
```solve
const RUTE = {
  "GET /menu": () => ({ status: 200, isi: ["Kopi"] }),
  "POST /menu": () => ({ status: 201 }),
};

function jalankan(method, path) {
  const fungsi = RUTE[`${method} ${path}`];
  return fungsi ? fungsi() : { status: 404 };
}
```
= jalankan("GET", "/menu") ==> {"status":200,"isi":["Kopi"]}
= jalankan("POST", "/menu") ==> {"status":201}
= jalankan("GET", "/toko") ==> {"status":404} :: Rute asing dibalas 404
* Susun kuncinya dengan template: `${method} ${path}`.
## be-lapisan | Middleware | Pekerjaan yang sama untuk banyak rute. | 7 | ex-middleware
Mencatat permintaan, memeriksa login, dan menangkap galat dibutuhkan hampir semua rute. **Middleware** adalah fungsi yang berjalan sebelum atau sesudah penangan rute.
```node
const rangkai = (...lapisan) => (req) => {
  const jalan = (i) => lapisan[i](req, () => jalan(i + 1));
  return jalan(0);
};

const catat = async (req, lanjut) => {
  const hasil = await lanjut();
  console.log(req.path, "->", hasil.status);
  return hasil;
};
const wajibLogin = (req, lanjut) => (req.pengguna ? lanjut() : { status: 401 });
const profil = (req) => ({ status: 200, isi: req.pengguna });

const tangani = rangkai(catat, wajibLogin, profil);
console.log(await tangani({ path: "/saya", pengguna: "Sabrina" }));
console.log(await tangani({ path: "/saya" }));
```
`catat` memanggil `lanjut()`, menunggu hasilnya, lalu mencatat. `wajibLogin` bisa berhenti tanpa memanggil lapisan berikutnya.
### Urutan yang umum
1. Beri nomor pada permintaan dan mulai mencatat.
2. Pasang header keamanan.
3. Batasi jumlah permintaan.
4. Baca isi.
5. Periksa siapa penggunanya.
6. Jalankan rute.
7. Tangkap galat menjadi jawaban yang rapi.
### Penangkap galat
```node
const tangkap = async (req, lanjut) => {
  try {
    return await lanjut();
  } catch (e) {
    if (e.status) return { status: e.status, pesan: e.message };
    console.log("LOG:", e.message);
    return { status: 500, pesan: "Terjadi kesalahan di server" };
  }
};
const gagal = (pesan, status) => () => { throw Object.assign(new Error(pesan), { status }); };

console.log(await tangkap({}, gagal("Menu tidak ada", 404)));
console.log(await tangkap({}, gagal("password database salah")));
```
Galat yang kamu buat sendiri boleh dilihat klien. Galat tak terduga hanya masuk ke log, karena pesannya bisa membocorkan isi server.
?? be-lapisan-admin | tulis | Lapisan khusus admin | 35
Tulis middleware `khususAdmin(req, lanjut)`. Tanpa `req.pengguna` balas `{ status: 401 }`. Kalau `peran`-nya bukan `"admin"`, balas `{ status: 403 }`. Selain itu lanjutkan.
```solve
function khususAdmin(req, lanjut) {
  if (!req.pengguna) return { status: 401 };
  if (req.pengguna.peran !== "admin") return { status: 403 };
  return lanjut();
}
```
= khususAdmin({}, () => "lanjut") ==> {"status":401} :: Belum login
= khususAdmin({ pengguna: { peran: "kasir" } }, () => "lanjut") ==> {"status":403} :: Login, tetapi tidak berhak
= khususAdmin({ pengguna: { peran: "admin" } }, () => "lanjut") ==> "lanjut" :: Hasil lapisan berikutnya dikembalikan
* Jangan lupa `return` di depan `lanjut()`.
## be-susunan | Menyusun kode server | Memisahkan HTTP, aturan, dan data. | 8 | mf-bdd,12faktor
Kalau semua ditulis di dalam rute, aturan bisnis bercampur dengan HTTP dan SQL. Kode seperti itu sulit diuji dan sulit diubah.
### Tiga lapisan
: Handler :: Membaca permintaan dan menulis jawaban. Tidak tahu SQL.
: Service :: Aturan aplikasi, misalnya stok harus cukup. Tidak tahu HTTP.
: Repository :: Mengambil dan menyimpan data. Tidak tahu aturan.
```node
class StokHabis extends Error {}

// Repository: di sini memakai memori, nanti diganti database
const buatGudang = (isi) => ({
  cari: async (id) => isi.get(id),
  simpan: async (menu) => { isi.set(menu.id, menu); },
});

// Service: aturan
const buatPesanan = (gudang) => ({
  async pesan(id, jumlah) {
    const menu = await gudang.cari(id);
    if (menu.stok < jumlah) throw new StokHabis(`Sisa ${menu.stok}`);
    await gudang.simpan({ ...menu, stok: menu.stok - jumlah });
    return { total: menu.harga * jumlah };
  },
});

// Handler: menerjemahkan ke HTTP
const tanganiPesan = (layanan) => async (req) => {
  try {
    return { status: 201, isi: await layanan.pesan(req.isi.menuId, req.isi.jumlah) };
  } catch (e) {
    if (e instanceof StokHabis) return { status: 409, isi: e.message };
    throw e;
  }
};

const gudang = buatGudang(new Map([[1, { id: 1, harga: 18000, stok: 3 }]]));
const tangani = tanganiPesan(buatPesanan(gudang));
console.log(await tangani({ isi: { menuId: 1, jumlah: 2 } }));
console.log(await tangani({ isi: { menuId: 1, jumlah: 2 } }));
```
### Kebutuhan diberikan dari luar
`buatPesanan(gudang)` menerima gudangnya sebagai isian. Cara ini disebut **dependency injection**. Saat menguji, kamu memberi gudang palsu tanpa menyalakan database.
### Folder menurut fitur
```text
src/
  menu/      rute.js  layanan.js  gudang.js
  pesanan/   rute.js  layanan.js  gudang.js
  umum/      db.js    galat.js    log.js
  server.js
```
Mengubah pesanan berarti membuka satu folder saja.
> Jangan berlebihan. Untuk rute yang hanya mengambil satu baris data, handler dan repository sudah cukup.
?? be-susunan-suntik | ganti | Waktu yang bisa diatur | 35
`buatKupon` memakai jam komputer sehingga sulit diuji. Ubah supaya fungsi jam diterima sebagai isian bernama `sekarang`, lalu pakai di dalam `berlaku`.
```start
const buatKupon = () => ({
  berlaku: (sampai) => Date.now() <= sampai,
});
```
```solve
const buatKupon = (sekarang) => ({
  berlaku: (sampai) => sekarang() <= sampai,
});
```
= buatKupon(() => 100).berlaku(150) ==> true
= buatKupon(() => 200).berlaku(150) ==> false :: Memakai jam yang diberikan
* `sekarang` adalah fungsi, jadi dipanggil dengan tanda kurung.
## be-konfigurasi | Pengaturan dari luar kode | Variabel lingkungan yang diperiksa saat mulai. | 6 | 12faktor-config,owasp-rahasia
Alamat database di laptopmu berbeda dengan di server. Kodenya sama, jadi nilai yang berubah diletakkan di **variabel lingkungan**.
```text
# .env (jangan masuk Git)
PORT=3000
DATABASE_URL=postgres://kedai:rahasia@localhost:5432/kedai
LOG_LEVEL=debug
```
Simpan `.env.example` di Git dengan nama yang sama tetapi nilai contoh, supaya teman satu tim tahu apa yang harus diisi.
### Periksa sekali di awal
```node
function bacaPengaturan(env) {
  const salah = [];
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) salah.push("PORT harus angka 1 sampai 65535");
  if (!env.DATABASE_URL) salah.push("DATABASE_URL wajib diisi");
  if (salah.length) throw new Error(`Pengaturan salah: ${salah.join("; ")}`);
  return Object.freeze({ port, databaseUrl: env.DATABASE_URL });
}
console.log(bacaPengaturan({ DATABASE_URL: "postgres://localhost/kedai" }));
try {
  bacaPengaturan({ PORT: "abc" });
} catch (e) {
  console.log(e.message);
}
```
Lebih baik server menolak menyala daripada menyala lalu gagal di tengah malam, saat pembeli pertama membayar.
### Tiga lingkungan
: Development :: Laptopmu. Datanya boleh dihapus kapan saja.
: Staging :: Tiruan produksi untuk mencoba sebelum rilis.
: Production :: Yang dipakai pengguna. Kunci dan datanya berbeda sendiri.
> Nilai variabel lingkungan selalu teks. `"false"` dianggap benar oleh `if`, jadi bandingkan dengan `=== "true"`.
?? be-konfigurasi-saklar | perbaiki | Saklar yang selalu menyala | 25
`DEBUG=false` malah menyalakan debug. Perbaiki supaya hanya teks `"true"` yang menyalakannya.
```start
function debugNyala(env) {
  return Boolean(env.DEBUG);
}
```
```solve
function debugNyala(env) {
  return env.DEBUG === "true";
}
```
= debugNyala({ DEBUG: "false" }) ==> false :: Teks false berarti mati
= debugNyala({ DEBUG: "true" }) ==> true
= debugNyala({}) ==> false
* `Boolean("false")` hasilnya `true`, karena teksnya tidak kosong.
