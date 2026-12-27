# Paralel dan async

## rs-thread | Thread dan scope | Menjalankan pekerjaan paralel dengan aman. | 20 | rs-thread

### Bekerja bersamaan tanpa takut
```rust
use std::thread;

fn main() {
    let angka: Vec<u64> = (1..=1_000).collect();
    let jumlah: u64 = thread::scope(|s| {
        let tugas: Vec<_> = angka.chunks(250).map(|bagian| s.spawn(move || bagian.iter().sum::<u64>())).collect();
        tugas.into_iter().map(|t| t.join().unwrap()).sum()
    });
    println!("{jumlah}");
}
```
```out
500500
```
Empat thread membaca bagian yang berbeda dari data yang sama. Kalau kamu mencoba mengubah data itu dari dua thread sekaligus tanpa pengaman, kompiler menolaknya. Di banyak bahasa lain, kesalahan seperti ini baru muncul sesekali saat program sudah berjalan.

?? rs-thread-join | tulis | Hasil dari thread anak | 25
Spawn thread yang menghitung 40 + 2, lalu cetak hasil gabungannya lewat join.
```start
// Tulis kodemu di bawah ini
```
```solve
use std::thread;

fn main() {
    let anak = thread::spawn(|| 40 + 2);
    println!("{}", anak.join().unwrap());
}
```
~ thread::spawn( :: Thread anak dibuat
~ .join().unwrap() :: Hasil thread anak diambil
* join menunggu thread selesai dan memberi hasilnya.

?? rs-thread-scope | isi | Spawn dalam scope | 25
Lengkapi supaya thread tercakup (scoped) dibuat di dalam thread::scope.
```start
thread::scope(|s| {
    s.___(|| {
        println!("halo");
    });
});
```
```solve
thread::scope(|s| {
    s.spawn(|| {
        println!("halo");
    });
});
```
~ s.spawn( :: Thread anak dibuat dalam scope
* Di dalam scope, buat thread lewat s.spawn.

## rs-channel | Kanal mpsc | Mengirim pesan antar-thread. | 18 | rs-channel

Thread berkomunikasi paling aman lewat pesan, bukan berbagi variabel yang berubah-ubah. **Kanal mpsc** dari std::sync::mpsc menyediakan antrean: satu ujung mengirim (tx), ujung lain menerima (rx).

```rust
use std::sync::mpsc;

let (tx, rx) = mpsc::channel();
tx.send(String::from("halo dari utama")).unwrap();
let pesan = rx.recv().unwrap();
println!("{}", pesan);
```
```out
halo dari utama
```
: channel() :: Membuat pasangan pengirim dan penerima.
: send :: Mengirim nilai; kepemilikannya berpindah ke kanal.
: recv :: Menunggu lalu menerima nilai berikutnya; menjadi Err setelah semua pengirim hilang.

### Banyak pengirim, satu penerima

```rust
use std::sync::mpsc;
use std::thread;

let (tx, rx) = mpsc::channel();
for nama in ["Nasi", "Teh"] {
    let tx2 = tx.clone();
    thread::spawn(move || {
        tx2.send(nama).unwrap();
    });
}
let mut diterima = vec![];
while let Ok(nama) = rx.recv() {
    diterima.push(nama);
    if diterima.len() == 2 {
        break;
    }
}
println!("{}", diterima.len());
```
```out
2
```
: tx.clone() :: Membuat pengirim baru untuk thread lain; rx selesai hanya saat semua tx hilang.
: move :: Closure thread mengambil kepemilikan tx2 agar bisa dikirim ke thread anak.

?? rs-thread-channel | isi | Buat kanal | 20
Lengkapi pembuatan kanal mpsc supaya thread bisa mengirim pesan lewat tx dan menerima lewat rx.
```start
use std::sync::mpsc;

let (tx, rx) = mpsc::___();
```
```solve
use std::sync::mpsc;

let (tx, rx) = mpsc::channel();
```
~ mpsc::channel() :: Kanal dibuat untuk kirim dan terima
* Fungsi pembuat kanal mpsc bernama channel.

?? rs-thread-kirim | tulis | Kirim dari thread lain | 30
Buat kanal mpsc, spawn thread yang memindahkan tx dan mengirim teks halo, lalu cetak pesan yang diterima di thread utama.
```start
// Tulis kodemu di bawah ini
```
```solve
use std::thread;
use std::sync::mpsc;

let (tx, rx) = mpsc::channel();
thread::spawn(move || {
    tx.send("halo").unwrap();
});
println!("{}", rx.recv().unwrap());
```
~ thread::spawn(move || :: Thread anak dibuat sambil membawa tx
~ tx.send( :: Pesan dikirim lewat kanal
* Kata kunci move membuat closure membawa milik tx ke thread anak.

?? rs-channel-clone | isi | Pengirim kedua | 20
Lengkapi supaya tx digandakan menjadi tx2 untuk pengirim kedua.
```start
let (tx, rx) = mpsc::channel();
let tx2 = tx.___();
```
```solve
let (tx, rx) = mpsc::channel();
let tx2 = tx.clone();
```
~ tx.clone() :: Pengirim digandakan untuk thread lain
* Pengirim kanal digandakan dengan clone.

## rs-mutex | Mutex dan shared state | Berbagi data yang diubah dengan tertib. | 18 | rs-mutex

Berbagi data yang bisa diubah antar-thread butuh pengaman: **Mutex** memastikan hanya satu thread memegang data dalam satu waktu. Bungkus dengan Arc agar banyak thread bisa memilikinya bersama.

```rust
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let hitung = Arc::new(Mutex::new(0));
    thread::scope(|s| {
        for _ in 0..3 {
            let h = Arc::clone(&hitung);
            s.spawn(move || {
                *h.lock().unwrap() += 1;
            });
        }
    });
    println!("{}", hitung.lock().unwrap());
}
```
```out
3
```
: Mutex :: Kunci eksklusif; lock() menunggu giliran lalu memberi pinjaman &mut atas isinya.
: Arc :: Versi Rc untuk banyak thread; hitungan pemiliknya diperbarui secara atomik.
: Poison :: Bila thread panic saat memegang kunci, lock berikutnya menjadi Err. unwrap membuat program berhenti dengan jelas alih-alih diam-diam melanjutkan dari keadaan rusak.

> Konflik data antar-thread adalah bug yang hilang-muncul di bahasa tanpa pengaman. Mutex mengubahnya menjadi tertib antre: setiap thread mengubah data satu per satu.

?? rs-mutex-lock | isi | Kunci mutexnya | 20
Lengkapi supaya pegangan mut diperoleh dari lock() pada data.
```start
let data = Arc::new(Mutex::new(0));
let mut pegang = data.___().unwrap();
```
```solve
let data = Arc::new(Mutex::new(0));
let mut pegang = data.lock().unwrap();
```
~ data.lock().unwrap() :: Kunci diperoleh dan dibuka
* Mutex dibuka dengan lock().

?? rs-mutex-bersama | tulis | Hitung bersama dua thread | 30
Buat Arc<Mutex<i32>> bernilai 0, jalankan dua scoped thread yang masing-masing menambah satu lewat clone Arc, lalu cetak hasilnya.
```start
// Tulis kodemu di bawah ini
```
```solve
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let hitung = Arc::new(Mutex::new(0));
    thread::scope(|s| {
        for _ in 0..2 {
            let h = Arc::clone(&hitung);
            s.spawn(move || {
                *h.lock().unwrap() += 1;
            });
        }
    });
    println!("{}", hitung.lock().unwrap());
}
```
~ Arc::new(Mutex::new(0)) :: Data bersama dalam Arc dan Mutex
~ .lock().unwrap() :: Isi diubah sambil memegang kunci
* Clone Arc untuk tiap thread, kunci sebelum mengubah.

## rs-arc | Arc: pemilik bersama antar-thread | Arc untuk data dibagi banyak thread, make_mut, dan pasangan Mutex-nya. | 18 | rs-arc,rs-mutex,rs-box

Di rs-mutex, Arc muncul sepintas sebagai pembungkus Mutex. Di sini ia dibedah sendiri. **Arc** adalah pasangan Rc untuk banyak thread: hitungan pemiliknya diperbarui secara atomik, dan data yang tidak pernah diubah cukup dibungkus Arc saja — tanpa Mutex sama sekali.
```rust
use std::sync::Arc;

fn main() {
    let menu = Arc::new(vec!["kopi".to_string(), "teh".to_string()]);
    let mut gagang = vec![];
    for _ in 0..2 {
        let m = Arc::clone(&menu);
        gagang.push(std::thread::spawn(move || println!("menu: {}", m.join(" + "))));
    }
    for g in gagang {
        g.join().unwrap();
    }
    println!("pemilik menu: {}", Arc::strong_count(&menu));
}
```
```out
menu: kopi + teh
menu: kopi + teh
pemilik menu: 1
```
: Arc :: Atomic Reference Counted; clone-nya sangat murah karena hanya menaikkan hitungan pemilik.
: data immutable :: Bila isinya tidak pernah diubah, Arc<Vec<T>> saja cukup untuk dibagi ke banyak thread.
: Arc<Mutex<T>> :: Bila isinya diubah bersama, bungkus lagi dengan Mutex seperti di rs-mutex.
: make_mut :: Mengubah hanya bila pemiliknya tinggal satu; bila sedang dibagi, salinan dibuat dulu (copy-on-write).

```rust
use std::sync::Arc;

fn main() {
    let mut nama = Arc::new("Kopi".to_string());
    Arc::make_mut(&mut nama).push_str(" Susu");
    println!("{nama}");
}
```
```out
Kopi Susu
```

! Perubahan lewat satu Arc terlihat di Arc lain | Semua clone berbagi data yang sama | Clone Arc hanya menaikkan hitungan, bukan menyalin isi | Lindungi isi yang berubah dengan Mutex, atau clone isinya secara eksplisit

?? rs-arc-clone | isi | Clone Arc untuk thread | 20
Lengkapi supaya thread menerima salinan Arc-nya sendiri dari hitung bersama.
```start
let hitung = Arc::new(Mutex::new(0));
let h = Arc::___(&hitung);
```
```solve
let hitung = Arc::new(Mutex::new(0));
let h = Arc::clone(&hitung);
```
~ Arc::clone(&hitung) :: Arc-nya di-clone untuk thread
* Clone Arc ditulis Arc::clone(&amp;hitung) — dan hanya menaikkan hitungan.

?? rs-arc-bersama | tulis | Bagi bacaan menu | 25
Tulis tiga baris ini: buat Arc<Vec<String>> bernama menu berisi "kopi" dan "teh", clone Arc-nya ke variabel m, lalu spawn thread yang mencetak isinya tergabung dengan tanda +.
```start
// Tulis kodemu di bawah ini
```
```solve
let menu = Arc::new(vec!["kopi".to_string(), "teh".to_string()]);
let m = Arc::clone(&menu);
std::thread::spawn(move || println!("menu: {}", m.join(" + ")));
```
~ Arc::new(vec![ :: Menu dibungkus Arc dari Vec
~ Arc::clone(&menu) :: Gagang Arc kedua dibuat
~ move || :: Thread menerima kepemilikan ganggangnya
* Clone Arc untuk thread; isinya dibaca bersama lewat gagang itu.

## rs-send-sync | Send, Sync, dan RwLock | Penanda Send dan Sync penentu thread, dan RwLock untuk banyak pembaca. | 20 | rs-send,rs-sync,rs-rwlock,rs-mutex

Dua trait penanda menentukan tipe mana boleh berpindah dan dibagi antar-thread: **Send** dan **Sync**. Keduanya trait otomatis — kompiler menurunkannya dari isi struct-mu — tetapi akibatnya besar: salah satu tidak terpenuhi, thread::spawn menolak menerimanya.
```rust
use std::sync::RwLock;

fn main() {
    let stok = RwLock::new(7);
    {
        let baca = stok.read().unwrap();
        println!("stok dibaca: {baca}");
    }
    let mut ubah = stok.write().unwrap();
    *ubah += 3;
    println!("stok baru: {ubah}");
}
```
```out
stok dibaca: 7
stok baru: 10
```
: Send :: Aman memindahkan kepemilikan nilai ini ke thread lain; semua field-nya harus Send juga.
: Sync :: Aman membagi referensinya (&T) ke banyak thread; &T adalah Send bila T adalah Sync.
: RwLock :: Banyak pembaca boleh bersamaan, penulisnya satu orang; prioritas kebalikan Mutex.
: pilih RwLock bila :: Bacaan jauh lebih sering daripada tulisan dan bacaan itu pendek.

Rc dan RefCell dari materi dalam adalah contoh yang bukan Send/Sync: hitungannya tidak atomik. Itulah alasan Arc, Mutex, dan RwLock lahir.

! E0277: Rc cannot be sent between threads safely | Rc bukan Send sehingga thread::spawn menolaknya | Hitungan pemilik Rc tidak atomik | Ganti Rc dengan Arc, RefCell dengan Mutex atau RwLock

?? rs-send-batas | isi | Syarat Send | 20
Lengkapi batas generiknya supaya fungsi ini hanya menerima data yang boleh berpindah antar-thread.
```start
fn ke_thread<T: ___>(data: T) {
    // terima data lalu pindahkan ke thread lain
}
```
```solve
fn ke_thread<T: Send>(data: T) {
    // terima data lalu pindahkan ke thread lain
}
```
~ <T: Send> :: Data wajib Send untuk berpindah thread
* Penanda berpindahnya bernama Send.

?? rs-rwlock-baca | perbaiki | Baca tanpa kunci tulis | 20
Kode ini hanya membaca stok, tetapi mengambil kunci tulis yang mahal dan memblokir pembaca lain. Pakai kunci baca RwLock.
```start
let stok = RwLock::new(7);
let baca = stok.write().unwrap();
println!("{baca}");
```
```solve
let stok = RwLock::new(7);
let baca = stok.read().unwrap();
println!("{baca}");
```
~ .read().unwrap() :: Ambil kunci baca RwLock
!~ .write().unwrap() :: Kunci tulis dibuang
* Pembaca bersama memakai .read(), bukan .write().

## rs-async | Async dan await | Tugas tak-serentak di Rust. | 18 | rs-async

Mengunggah berkas atau menunggu jaringan membosankan bila memblokir thread. **async dan await** membuat Rust menangguhkan tugas di titik tunggu: fiber berhenti, thread bebas mengerjakan yang lain, lalu tugas disambung saat hasilnya siap.

```rust
async fn sapa() -> String {
    "halo".to_string()
}

async fn jalankan() {
    let pesan = sapa().await;
    println!("{}", pesan);
}
```

```rust
async fn ambil() -> String {
    let mentah = ambil_mentah().await;
    mentah.to_uppercase()
}
```
: async fn :: Fungsi yang bisa ditangguhkan di titik await. Memanggilnya menghasilkan future.
: .await :: Menunggu future selesai tanpa memblokir thread yang menjalankannya.
: Future :: Nilai yang belum jadi; baru benar-benar berjalan saat di-await oleh executor.

> async tidak berjalan sendiri. Di aplikasi nyata, fungsi main async diserahkan ke runtime seperti Tokio dengan atribut #[tokio::main], dan di situlah .await menghidupkan semuanya.

?? rs-async-await | isi | Tunggu future | 20
Lengkapi supaya pesan menunggu hasil sapa() selesai dengan .await.
```start
async fn jalankan() {
    let pesan = sapa().___;
    println!("{}", pesan);
}
```
```solve
async fn jalankan() {
    let pesan = sapa().await;
    println!("{}", pesan);
}
```
~ sapa().await :: Future menunggu sampai selesai
* Titik tunggunya ditulis .await setelah panggilan async.

?? rs-async-ambil | tulis | Fungsi ambil async | 25
Tulis fungsi async ambil yang mengembalikan String: tunggu ambil_mentah dengan await, lalu upper-case-kan hasilnya.
```start
// Tulis kodemu di bawah ini
```
```solve
async fn ambil() -> String {
    let mentah = ambil_mentah().await;
    mentah.to_uppercase()
}
```
~ async fn ambil :: Fungsi async pengambil data
~ ambil_mentah().await :: Hasil mentah ditunggu dahulu
* Tunggu dengan .await sebelum mengolah hasilnya.

## rs-tokio | Tokio: runtime async nyata | #[tokio::main], tokio::spawn, dan select!. | 18 | rs-tokio,rs-select,rs-async

rs-async berhenti di konsep async fn dan await. Di aplikasi nyata, fungsi-fungsi itu diserahkan ke **runtime** — dan yang paling umum adalah **Tokio**: executor multi-thread plus reaktor jaringan.
```bash
cargo add tokio --features full
```
```rust
#[tokio::main]
async fn main() {
    let tugas = tokio::spawn(async {
        "halo dari tugas".to_string()
    });
    println!("{}", tugas.await.unwrap());
}
```
Balapan antar-future ditulis dengan select!:
```rust
tokio::select! {
    hasil = ambil_jadwal() => println!("jadwal: {hasil}"),
    _ = tokio::time::sleep(tokio::time::Duration::from_secs(2)) => println!("waktu habis"),
}
```
: runtime :: Executor yang menjalankan future dan mengurus soket lewat reaktor (mio, epoll, dan kawan-kawannya).
: #[tokio::main] :: Atribut yang membangun runtime lalu menjalankan main async-mu di atasnya.
: tokio::spawn :: Melepas future sebagai tugas baru; mengembalikan JoinHandle untuk menunggu hasilnya.
: select! :: Balapan antar-future; yang pertama selesai menang, sisanya dibatalkan dengan drop.

! Runtime terasa macet padahal async | Pekerjaan berat atau tidur sinkron memblokir thread | Kode sinkron di dalam future menghentikan executor | Pindahkan kerja berat ke tokio::task::spawn_blocking

?? rs-tokio-main | isi | Atribut runtime | 20
Lengkapi atributnya supaya main async dijalankan oleh runtime Tokio.
```start
#[tokio::___]
async fn main() {
    println!("jalan");
}
```
```solve
#[tokio::main]
async fn main() {
    println!("jalan");
}
```
~ #[tokio::main] :: Runtime Tokio menyalakan main
* Atributnya bernama main, seperti fungsi utamanya.

?? rs-tokio-spawn | tulis | Spawn tugas Tokio | 25
Tulis dua baris: spawn future async yang menghasilkan string "siap" ke variabel tugas, lalu cetak hasil tunggunya.
```start
// Tulis kodemu di bawah ini
```
```solve
let tugas = tokio::spawn(async { "siap" });
println!("{}", tugas.await.unwrap());
```
~ tokio::spawn( :: Tugas dilepas ke runtime
~ tugas.await.unwrap() :: Hasil tugas ditunggu lalu dibuka
* spawn mengembalikan JoinHandle; await-nya memberi hasil.

## rs-async-saluran | Kanal async, Pin, dan pembatalan | mpsc dan oneshot Tokio, Pin, dan arti drop pada future. | 18 | rs-mpsc,rs-pin,rs-channel,rs-tokio

Kanal std::mpsc dari rs-channel bersifat memblokir. Untuk dunia async, Tokio menyediakan kanal sendiri yang menunggu dengan await, bukan memblokir: **mpsc** untuk banyak pengirim, **oneshot** untuk satu jawaban.
```rust
let (tx, mut rx) = tokio::sync::mpsc::channel(8);
tokio::spawn(async move {
    tx.send("pesanan baru").await.unwrap();
});
println!("{:?}", rx.recv().await);
```
Untuk satu jawaban, oneshot lebih pas:
```rust
let (tx, rx) = tokio::sync::oneshot::channel::<u32>();
tx.send(42).unwrap();
println!("{}", rx.await.unwrap());
```
: mpsc::channel(n) :: Kanal berkapasitas n; pengirim menunggu dengan await bila penuh, bukan memblokir thread.
: oneshot :: Kanal satu kali untuk satu jawaban; pola request-response antar-tugas.
: pembatalan = drop :: Future yang dijatuhkan, misalnya kalah select!, dibatalkan di titik await berikutnya; kode sesudahnya tidak jalan.
: Pin :: Future bisa !Unpin; executor men-pin-nya supaya tidak berpindah setelah poll pertama. Untuk manual, Box::pin.

! Tugas berhenti di tengah tanpa error | Future-nya dijatuhkan saat select! kalah balapan | Drop membatalkan future tanpa menjalankan sisa await-nya | Taruh pembersihan yang harus selalu terjadi di Drop, jangan sesudah await

?? rs-saluran-kirim | isi | Kirim lewat kanal async | 20
Kanal (tx, mut rx) dan spawn-nya sudah ada di konteks. Lengkapi pengiriman pesannya lewat kanal.
```start
tx.___("pesanan baru").await.unwrap();
```
```solve
tx.send("pesanan baru").await.unwrap();
```
~ tx.send( :: Pesan dikirim lewat kanal
* Pengirim kanal async mengirim dengan send yang di-await.

?? rs-saluran-pin | perbaiki | Pin future sebelum di-poll | 20
Future ini mau kamu poll manual, tetapi ia bisa berpindah alamat setelah dibuat. Pin ia di heap dengan Box::pin supaya aman.
```start
let fut = ambil();
```
```solve
let mut fut = Box::pin(ambil());
```
~ Box::pin(ambil()) :: Future di-pin di heap
!~ let fut = ambil(); :: Bentuk tanpa pin dibuang
* Box::pin menempatkan future di heap pada alamat tetap.

