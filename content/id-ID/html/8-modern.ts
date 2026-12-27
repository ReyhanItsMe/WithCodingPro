import { chapter, code, demo, dom, ex, h, list, note, p, parts, source, trouble } from "./kit";

export default chapter("Fitur HTML modern", [
  {
    id: "html-modern-command", title: "Tombol pemicu tanpa JavaScript", summary: "command dan commandfor: tombol yang membuka popover atau dialog langsung dari HTML.", minutes: 10,
    sources: ["invoker", "button"], level: "intermediate",
    blocks: [
      p("Di materi interaktif kamu membuka popover dengan `popovertarget` dan dialog dengan `showModal()` dari JavaScript. Cara yang lebih baru memakai dua atribut pada `<button>`: browser yang mengurus sisanya, tanpa JavaScript sama sekali."),
      demo(`<button type="button" commandfor="info-diskon" command="toggle-popover">Lihat diskon</button>
<div id="info-diskon" popover>
  <p>Diskon 10% untuk pesanan pertama.</p>
  <button type="button" commandfor="info-diskon" command="hide-popover">Tutup</button>
</div>`),
      h("Dua atributnya"),
      parts(
        [`commandfor="info-diskon"`, "Menunjuk elemen sasaran lewat id-nya, sama seperti `popovertarget`."],
        [`command="toggle-popover"`, "Perintahnya: buka bila tertutup, tutup bila terbuka. Satu tombol untuk dua arah."],
        [`command="show-popover"`, "Khusus membuka. Ditekan lagi tidak menutup."],
        [`command="hide-popover"`, "Khusus menutup, misalnya tombol Tutup di dalam popover."],
      ),
      p("Untuk `<dialog>`, perintahnya `show-modal` untuk membuka sebagai modal dan `close` untuk menutup:"),
      code(`<button type="button" commandfor="kontak" command="show-modal">Hubungi kami</button>

<dialog id="kontak">
  <p>Email: halo@contoh.id</p>
  <button type="button" commandfor="kontak" command="close">Tutup</button>
</dialog>`),
      parts(
        [`command="show-modal"`, "Membuka dialog sebagai modal, sama seperti `showModal()` di JavaScript."],
        [`command="close"`, "Menutup dialog sasaran."],
        [`command="request-close"`, "Meminta penutupan lewat jalur resmi: event `cancel` sempat dicegah dulu. Berguna bila dialog berisi formulir yang belum disimpan."],
      ),
      p("Nilai `command` juga boleh buatan sendiri, diawali `--`. Tombol mengirim event `command` ke elemen sasaran, dan JavaScript di sana yang memutuskan artinya."),
      note("Jangan mencampur `popovertarget` dan `commandfor` pada tombol yang sama untuk popover yang sama. Popover-nya bisa terbuka lalu tertutup lagi seketika."),
      p("Browser lama belum mengenal invoker commands, jadi tombol seperti ini tidak melakukan apa-apa di sana. Bila pengunjungmu masih memakai browser lama, sediakan cara lama (`popovertarget` atau sedikit JavaScript) sebagai cadangan."),
    ],
    troubles: [
      trouble("Tombol pemicu tidak melakukan apa-apa", "Browser tidak menjalankan perintahnya.", "`commandfor` menunjuk id yang salah, nilai `command` tidak dikenal untuk elemen itu, atau tombol mencampur `popovertarget` dengan `commandfor`.", "Samakan `commandfor` dengan `id` sasaran, pakai nilai perintah yang benar, dan pilih satu cara pemicu saja."),
    ],
    exercises: [
      ex("html-modern-command-popover", "replace_code", "Tombol toggle popover", "Ubah tombol ini menjadi pemicu popover memakai `commandfor` dan perintah toggle. Elemen popover-nya sudah benar.",
        `<button type="button">Info diskon</button>
<div id="info-diskon" popover>
  <p>Diskon 10% untuk pesanan pertama.</p>
</div>`, `<button type="button" commandfor="info-diskon" command="toggle-popover">Info diskon</button>
<div id="info-diskon" popover>
  <p>Diskon 10% untuk pesanan pertama.</p>
</div>`, [1],
        [dom("button", "Tombol menunjuk popover", { count: 1, attr: ["commandfor", "info-diskon"] }), dom("button", "Perintahnya toggle-popover", { count: 1, attr: ["command", "toggle-popover"] }), dom("[popover]", "Elemen popover tetap ada", { count: 1 })],
        ["`commandfor` diisi id elemen popover-nya.", "Satu tombol dua arah memakai toggle-popover."], 20),
      ex("html-modern-command-modal", "fill_blank", "Buka dialog sebagai modal", "Lengkapi dua atribut tombol ini supaya membuka dialog `kontak` sebagai modal.",
        `<button type="button" ___="kontak" ___="show-modal">Hubungi kami</button>
<dialog id="kontak">
  <p>Email: halo@contoh.id</p>
</dialog>`, `<button type="button" commandfor="kontak" command="show-modal">Hubungi kami</button>
<dialog id="kontak">
  <p>Email: halo@contoh.id</p>
</dialog>`, [1],
        [dom("button", "Tombol menunjuk dialog kontak", { count: 1, attr: ["commandfor", "kontak"] }), dom("button", "Perintahnya membuka modal", { count: 1, attr: ["command", "show-modal"] }), dom("dialog", "Ada dialog kontak", { count: 1 })],
        ["Atribut pertama menunjuk sasarannya.", "Perintah untuk modal adalah show-modal."], 20),
    ],
  },
  {
    id: "html-modern-closedby", title: "Atribut closedby pada dialog", summary: "closedby menentukan cara apa saja yang boleh menutup dialog: klik luar, Esc, atau tombolmu sendiri.", minutes: 9,
    sources: ["dialog"], level: "intermediate",
    blocks: [
      p("Dialog modal bisa ditutup dengan beberapa cara: tombol yang kamu buat, tombol Esc atau gestur kembali, dan klik di luar kotak (penutupan ringan). Atribut `closedby` memilih cara mana yang diizinkan."),
      demo(`<dialog id="dlg-tutup" open closedby="none">
  <h2>Formulir belum disimpan</h2>
  <p>Dialog ini hanya bisa ditutup oleh tombolnya.</p>
  <form method="dialog">
    <button>Tutup dialog</button>
  </form>
</dialog>`),
      parts(
        [`closedby="any"`, "Semua cara boleh: klik luar, Esc atau gestur kembali, dan tombol dari kodemu."],
        [`closedby="closerequest"`, "Hanya Esc atau gestur kembali dan tombol dari kodemu. Klik luar tidak menutup."],
        [`closedby="none"`, "Klik luar dan Esc tidak menutup. Hanya kodemu yang boleh menutup, misalnya tombol Batal."],
      ),
      p("Bila atribut ini tidak ditulis, perilakunya tergantung cara dialog dibuka: dibuka dengan `showModal()` berarti `closerequest`, dibuka dengan cara lain berarti `none`."),
      code(`<dialog id="pesan" closedby="any">
  <h2>Pesan baru</h2>
  <p>Klik di luar kotak ini untuk menutup.</p>
</dialog>`),
      h("Esc dan event cancel"),
      p("Menekan Esc pada dialog modal menembakkan event `cancel`. JavaScript bisa mencegahnya dengan `preventDefault()` untuk menahan dialog tetap terbuka, misalnya saat formulir belum selesai. Peringatan: di browser yang belum mengenal `closedby`, nilai `none` diabaikan dan Esc tetap menutup setelah event `cancel` selesai dicegah atau tidak. Jadi penjagaan yang paling aman tinggal di event `cancel`, bukan hanya di atribut."),
      note("Pilih `none` hanya bila memang ada jalan keluar yang jelas, seperti tombol Batal. Dialog yang sama sekali tidak bisa ditutup menjebak pengunjung."),
    ],
    troubles: [
      trouble("Klik di luar menutup dialog yang belum disimpan", "Penutupan ringan diizinkan oleh browser.", "`closedby` bernilai `any`, atau browsernya belum mendukung `closedby`.", "Tulis `closedby=\"none\"` dan jaga penutupan di event `cancel`."),
    ],
    exercises: [
      ex("html-modern-closedby-klikluar", "fill_blank", "Boleh ditutup klik luar", "Lengkapi atributnya supaya dialog pesan ini boleh ditutup dengan klik di luar.",
        `<dialog id="pesan" ___="any">
  <h2>Pesan baru</h2>
  <p>Ada pesan untukmu.</p>
</dialog>`, `<dialog id="pesan" closedby="any">
  <h2>Pesan baru</h2>
  <p>Ada pesan untukmu.</p>
</dialog>`, [1],
        [dom("dialog", "Dialog boleh ditutup klik luar", { count: 1, attr: ["closedby", "any"] })],
        ["Atribut yang mengatur cara menutup dialog adalah closedby."], 15),
      ex("html-modern-closedby-jaga", "replace_code", "Jaga formulir dari klik luar", "Dialog ini berisi formulir yang belum disimpan, jadi klik luar tidak boleh menutupnya. Ubah nilai closedby-nya.",
        `<dialog id="formulir" closedby="any">
  <h2>Formulir belum disimpan</h2>
  <form method="dialog">
    <button>Batal dan tutup</button>
  </form>
</dialog>`, `<dialog id="formulir" closedby="none">
  <h2>Formulir belum disimpan</h2>
  <form method="dialog">
    <button>Batal dan tutup</button>
  </form>
</dialog>`, [1],
        [dom("dialog", "Klik luar tidak menutup dialog", { count: 1, attr: ["closedby", "none"] }), dom("dialog h2", "Isi formulirnya tetap ada", { count: 1, text: "Formulir belum disimpan" })],
        ["Nilai yang hanya mengizinkan kodemu menutup adalah none."], 20),
    ],
  },
  {
    id: "html-modern-until-found", title: "hidden=\"until-found\": sembunyi yang tetap bisa dicari", summary: "Konten tetap tersembunyi, tetapi pencarian di halaman dan tautan #fragment bisa menemukannya.", minutes: 9,
    sources: ["hiddenuntil", "beforematch"], level: "intermediate",
    blocks: [
      p("Kamu sudah mengenal `hidden` biasa: elemen disembunyikan penuh dan tidak ikut terbaca. Nilai `until-found` adalah jalan tengahnya. Elemen tetap tidak terlihat, tetapi browser tetap bisa mencarinya."),
      demo(`<p><a href="#arsip-2025">Lompat ke arsip 2025</a></p>
<div id="arsip-2025" hidden="until-found">
  <h2>Arsip 2025</h2>
  <p>Catatan lama kedai: pertama kali buka di Bandung.</p>
</div>`),
      p("Coba tekan tautan itu, atau cari kata “Bandung” dengan pencarian di halaman. Browser membuka bagian ini, menggulir layar ke sana, dan menghapus atribut `hidden`-nya."),
      parts(
        [`hidden="until-found"`, "Menyembunyikan elemen dengan `content-visibility`, bukan `display: none`. Karena itu isinya tetap bisa dicari."],
        ["beforematch", "Event yang ditembakkan sesaat sebelum bagian ini dibuka. JavaScript bisa menyiapkan isinya lebih dulu."],
        [`href="#arsip-2025"`, "Navigasi fragment ke id di dalam bagian tersembunyi ikut membukanya."],
      ),
      h("Kapan berguna?"),
      list(
        "Bagian arsip atau jawaban FAQ yang panjang, yang tidak ingin memenuhi layar sejak awal.",
        "Konten yang hanya dicari sebagian kecil pengunjung, tetapi harus tetap bisa ditemukan lewat pencarian di halaman.",
        "Hasil pencarian di dalam halaman yang panjang.",
      ),
      note("Safari belum mendukung nilai ini, jadi di sana ia diperlakukan sebagai `hidden` biasa. Chrome dan Edge mendukung sejak versi 102, Firefox mulai versi 148."),
      p("Jangan pakai untuk menyembunyikan konten penting yang harus selalu terlihat. Dan isinya tetap ada di kode halaman, jadi siapa pun bisa membacanya dari sumber halaman: ini bukan tempat menyimpan rahasia."),
    ],
    troubles: [
      trouble("Dicari di Safari tidak ketemu", "Browser belum mendukung `until-found`.", "Nilai ini baru didukung Chrome, Edge, dan Firefox terbaru.", "Terima perilaku `hidden` biasa di Safari, atau tampilkan bagian itu dengan cara lain seperti `<details>`."),
    ],
    exercises: [
      ex("html-modern-untilfound-isi", "fill_blank", "Sembunyi sampai ditemukan", "Lengkapi atribut hidden-nya supaya bagian arsip ini tetap bisa ditemukan lewat pencarian.",
        `<div id="arsip" hidden="___">
  <h2>Arsip</h2>
  <p>Catatan lama kedai.</p>
</div>`, `<div id="arsip" hidden="until-found">
  <h2>Arsip</h2>
  <p>Catatan lama kedai.</p>
</div>`, [1],
        [dom('#arsip[hidden="until-found"]', "Bagian arsip memakai until-found", { count: 1 }), dom("#arsip h2", "Isi arsip tetap ada", { count: 1, text: "Arsip" })],
        ["Nilai hidden-nya adalah until-found."], 15),
      ex("html-modern-untilfound-link", "scratch", "Tautan ke bagian tersembunyi", "Buat tautan ke `#catatan` dan bagian `id=\"catatan\"` yang tersembunyi sampai ditemukan, berisi satu paragraf catatan lama.",
        ``, `<a href="#catatan">Lihat catatan</a>
<div id="catatan" hidden="until-found">
  <p>Catatan lama kedai.</p>
</div>`, [],
        [dom("a", "Ada tautan ke catatan", { count: 1, attr: ["href", "#catatan"] }), dom('#catatan[hidden="until-found"]', "Catatan tersembunyi sampai ditemukan", { count: 1 })],
        ["Tautan fragment memakai tanda pagar di depan id.", "hidden-nya memakai nilai until-found."], 20),
    ],
  },
  {
    id: "html-modern-accordion", title: "Accordion dengan details name", summary: "Atribut name pada <details> membuat hanya satu bagian terbuka dalam satu kelompok.", minutes: 9,
    sources: ["details"], level: "intermediate",
    blocks: [
      p("Di materi interaktif kamu sudah melihat `name` pada `<details>` disebut sekilas. Sekarang bentuk lengkapnya: pola accordion, daftar bagian yang bisa dibuka-tutup, dengan aturan hanya satu yang terbuka dalam satu waktu."),
      demo(`<details name="faq-kedai" open>
  <summary>Jam buka?</summary>
  <p>Setiap hari pukul 08.00–21.00.</p>
</details>
<details name="faq-kedai">
  <summary>Alamatnya di mana?</summary>
  <p>Di Bandung, dekat stasiun.</p>
</details>
<details name="faq-kedai">
  <summary>Bisa pesan antar?</summary>
  <p>Bisa, radius 5 km.</p>
</details>`),
      parts(
        [`name="faq-kedai"`, "Nama kelompoknya. Semua `<details>` dengan nama ini saling terhubung."],
        ["Satu terbuka", "Membuka satu bagian otomatis menutup bagian lain dalam kelompok yang sama."],
        ["Dua open", "Bila lebih dari satu `<details>` punya `open` di kode, browser hanya menampilkan yang pertama sebagai terbuka."],
      ),
      h("Aturannya"),
      list(
        "Kelompokkan `<details>` yang bersaudara dalam satu `<section>`, dan beri heading untuk kelompoknya bila perlu.",
        "Jangan menaruh `<details>` sekelompok di dalam `<details>` lain.",
        "Nama kelompok yang berbeda berarti kelompok yang berbeda: keduanya boleh terbuka bersamaan.",
        "Tanpa `name`, setiap `<details>` berdiri sendiri dan semuanya boleh terbuka.",
      ),
      code(`<section>
  <h2>Pertanyaan umum</h2>
  <details name="umum">
    <summary>Jam buka?</summary>
    <p>Setiap hari pukul 08.00–21.00.</p>
  </details>
  <details name="umum">
    <summary>Alamatnya di mana?</summary>
    <p>Di Bandung.</p>
  </details>
</section>`),
      p("Dukungan browsernya sudah luas: Chrome 120 ke atas, Safari 17.2 ke atas, dan Firefox 130 ke atas. Di browser lama, accordion tetap bekerja sebagai daftar buka-tutup biasa, hanya tanpa aturan satu-terbuka."),
      note("Untuk menata tampilan, gayakan dengan selector `details[open]` dan `summary`. Perilaku membukanya tidak perlu JavaScript."),
    ],
    troubles: [
      trouble("Dua bagian terbuka bersamaan", "Aturan satu-terbuka tidak berlaku.", "Nama kelompoknya berbeda, atau dua `<details>` sama-sama punya `open`.", "Samakan nilai `name`, dan sisakan `open` hanya pada satu bagian."),
    ],
    exercises: [
      ex("html-modern-accordion-isi", "fill_blank", "Namai kelompok FAQ", "Lengkapi ketiga `<details>` ini supaya menjadi satu kelompok bernama `faq`.",
        `<details ___="faq">
  <summary>Jam buka?</summary>
  <p>08.00–21.00.</p>
</details>
<details ___="faq">
  <summary>Alamat?</summary>
  <p>Di Bandung.</p>
</details>
<details ___="faq">
  <summary>Parkir?</summary>
  <p>Tersedia.</p>
</details>`, `<details name="faq">
  <summary>Jam buka?</summary>
  <p>08.00–21.00.</p>
</details>
<details name="faq">
  <summary>Alamat?</summary>
  <p>Di Bandung.</p>
</details>
<details name="faq">
  <summary>Parkir?</summary>
  <p>Tersedia.</p>
</details>`, [1, 5, 9],
        [dom('details[name="faq"]', "Tiga bagian dalam satu kelompok", { count: 3 }), dom("details > summary", "Setiap bagian punya judul", { count: 3 })],
        ["Atribut pengelompoknya adalah name."], 20),
      ex("html-modern-accordion-satu", "replace_code", "Samakan kelompoknya", "Dua bagian terbuka bersamaan karena kelompoknya berbeda nama. Samakan nama kelompok ketiganya menjadi `faq`.",
        `<details name="faq" open>
  <summary>Jam buka?</summary>
  <p>08.00–21.00.</p>
</details>
<details name="umum" open>
  <summary>Alamat?</summary>
  <p>Di Bandung.</p>
</details>
<details name="faq">
  <summary>Parkir?</summary>
  <p>Tersedia.</p>
</details>`, `<details name="faq" open>
  <summary>Jam buka?</summary>
  <p>08.00–21.00.</p>
</details>
<details name="faq" open>
  <summary>Alamat?</summary>
  <p>Di Bandung.</p>
</details>
<details name="faq">
  <summary>Parkir?</summary>
  <p>Tersedia.</p>
</details>`, [5],
        [dom('details[name="faq"]', "Ketiga bagian sekelompok", { count: 3 }), dom("details[open]", "Hanya satu yang terbuka", { count: 1 }), dom("details[open] > summary", "Yang terbuka bagian pertama", { count: 1, text: "Jam buka?" })],
        ["Nama kelompok yang sama membuat browser menutup yang lain.", "Bagian pertama yang tetap terbuka."], 20),
    ],
  },
  {
    id: "html-modern-jsonld", title: "Data terstruktur JSON-LD", summary: "script application/ld+json memberi tahu mesin pencari isi halamanmu dalam bentuk JSON yang rapi.", minutes: 10,
    sources: ["jsonld", "script"], level: "intermediate",
    blocks: [
      p("Halamanmu dibaca manusia dari tampilannya dan mesin pencari dari kodenya. JSON-LD adalah blok JSON di dalam halaman yang menjelaskan isinya secara langsung ke mesin pencari, misalnya: ini artikel, ini produk, ini resep."),
      code(`<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Biji kopi Garut musim ini",
  "author": {
    "@type": "Person",
    "name": "Sabrina"
  },
  "datePublished": "2026-12-20"
}
</script>`),
      p("Blok ini tidak tampil di layar dan tidak dijalankan browser. Mesin pencari membacanya untuk memahami halaman, dan kadang menampilkannya sebagai hasil kaya (rich result) seperti bintang, harga, atau jadwal."),
      parts(
        [`type="application/ld+json"`, "Menandakan isi script adalah data JSON-LD, bukan program JavaScript."],
        [`"@context": "https://schema.org"`, "Kamus nama yang dipakai. Hampir selalu schema.org."],
        [`"@type": "Article"`, "Jenis halamannya: Article, Product, Recipe, WebSite, dan masih banyak lagi."],
        [`"headline"`, "Properti sesuai jenisnya. Article memakai headline, Product memakai name dan offers."],
      ),
      h("Aturan JSON-nya"),
      list(
        "Semua kunci dan teks string memakai kutip ganda, bukan kutip tunggal.",
        "Setiap properti dipisahkan koma, kecuali properti terakhir dalam satu kurung kurawal.",
        "Tidak boleh ada komentar atau koma menggantung di akhir.",
        "Tanggal memakai format ISO, misalnya `2026-12-20`.",
      ),
      note("Blok ini boleh ditaruh di `<head>` atau `<body>`. Uji hasilnya dengan Rich Results Test atau Schema Markup Validator sebelum tayang: satu koma yang hilang saja menggugurkan seluruh blok."),
      p("Data terstruktur sebaiknya menggambarkan isi yang benar-benar terlihat di halaman. Mesin pencari bisa mengabaikan blok yang tidak sesuai dengan isi halamannya."),
    ],
    troubles: [
      trouble("JSON-LD tidak terbaca mesin pencari", "Bloknya gugur sebagai JSON yang tidak sah.", "Kutip tunggal, koma hilang, atau koma berlebih di akhir.", "Perbaiki JSON-nya lalu uji dengan Rich Results Test."),
    ],
    exercises: [
      ex("html-modern-jsonld-type", "fill_blank", "Jenis script data", "Lengkapi atribut type-nya supaya blok ini terbaca sebagai JSON-LD.",
        `<script type="application/___">
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Biji kopi Garut"
}
</script>`, `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Biji kopi Garut"
}
</script>`, [1],
        [dom('script[type="application/ld+json"]', "Script berjenis ld+json", { count: 1 }), source("\"@context\"", "Konteks schema.org ada"), source("\"@type\": \"Article\"", "Jenisnya Article")],
        ["Jenisnya adalah ld+json: JSON untuk linked data."], 15),
      ex("html-modern-jsonld-situs", "scratch", "JSON-LD situs kedai", "Buat blok JSON-LD untuk situs kedai: konteks schema.org, jenis WebSite, nama Kedai Sabrina, dan alamat https://kedai.contoh.id.",
        ``, `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "Kedai Sabrina",
  "url": "https://kedai.contoh.id"
}
</script>`, [],
        [dom('script[type="application/ld+json"]', "Ada script ld+json", { count: 1 }), source("\"@type\": \"WebSite\"", "Jenisnya WebSite"), source("\"name\": \"Kedai Sabrina\"", "Nama situsnya tertulis")],
        ["Semua string JSON memakai kutip ganda.", "Properti terakhir dalam kurung kurawal tidak memakai koma."], 25),
    ],
  },
  {
    id: "html-modern-enterkeyhint", title: "enterkeyhint: label tombol Enter di keyboard virtual", summary: "Atribut yang memberi tahu keyboard virtual maksud tombol Enter: cari, kirim, berikutnya, atau selesai.", minutes: 8,
    sources: ["enterkeyhint"], level: "intermediate",
    blocks: [
      p("Di ponsel, tombol Enter pada keyboard virtual bisa berubah labelnya: ada yang bertuliskan Cari, Kirim, atau Berikutnya. Atribut `enterkeyhint` memberi tahu keyboard maksud tombol itu. Atribut ini global, tetapi paling sering dipakai pada `<input>`, `<textarea>`, dan elemen `contenteditable`."),
      demo(`<form action="/cari" method="get">
  <p>
    <label for="q">Cari menu</label><br>
    <input id="q" name="q" type="search" enterkeyhint="search">
  </p>
  <button type="submit">Cari</button>
</form>`),
      parts(
        [`enterkeyhint="search"`, "Tombol Enter berarti cari. Cocok untuk kolom pencarian."],
        [`enterkeyhint="send"`, "Tombol Enter berarti kirim pesan."],
        [`enterkeyhint="next"`, "Pindah ke kolom berikutnya. Pasangan yang umum: kolom terakhir memakai `done`."],
        [`enterkeyhint="done"`, "Selesai mengisi, keyboard ditutup."],
        [`enterkeyhint="go"`, "Buka alamat atau hasil yang diketik."],
        [`enterkeyhint="previous"`, "Kembali ke kolom sebelumnya."],
        [`enterkeyhint="enter"`, "Baris baru, untuk textarea atau editor teks."],
      ),
      note("Atribut ini hanya mengubah label tombol. Ia tidak mengirim formulir dengan sendirinya, dan di keyboard fisik komputer tidak terlihat bedanya. Pasangan yang sering tertukar: `inputmode` memilih jenis tombol di keyboard, `enterkeyhint` memilih label tombol Enter."),
    ],
    troubles: [
      trouble("Label tombol Enter tidak berubah", "Keyboard tidak memakai petunjuknya.", "Browser atau keyboard virtualnya tidak mendukung, atau atributnya ditulis pada elemen yang salah.", "Tulis di `<input>` atau `<textarea>` yang sedang dipakai. Di desktop memang tidak akan terlihat bedanya."),
    ],
    exercises: [
      ex("html-modern-enterkeyhint-cari", "fill_blank", "Enter berarti cari", "Lengkapi atributnya supaya tombol Enter di kolom pencarian ini berlabel cari.",
        `<label for="q">Cari menu</label>
<input id="q" name="q" type="search" ___="search">`, `<label for="q">Cari menu</label>
<input id="q" name="q" type="search" enterkeyhint="search">`, [2],
        [dom("input", "Kolom pencarian berpetunjuk search", { count: 1, attr: ["enterkeyhint", "search"] })],
        ["Atributnya adalah enterkeyhint."], 15),
      ex("html-modern-enterkeyhint-kirim", "fix_bug", "Enter berarti kirim", "Kolom pesan ini tombol Enter-nya berlabel selesai, padahal maksudnya mengirim. Perbaiki nilainya.",
        `<label for="pesan">Pesan</label>
<input id="pesan" name="pesan" type="text" enterkeyhint="done">`, `<label for="pesan">Pesan</label>
<input id="pesan" name="pesan" type="text" enterkeyhint="send">`, [2],
        [dom("input", "Kolom pesan berpetunjuk send", { count: 1, attr: ["enterkeyhint", "send"] })],
        ["Untuk mengirim pesan, nilainya adalah send."], 15),
    ],
  },
  {
    id: "html-modern-formaction", title: "formaction dan formnovalidate di tombol", summary: "Satu formulir, dua tombol: tujuan berbeda dan tombol yang melewati validasi.", minutes: 10,
    sources: ["button", "form"], level: "intermediate",
    blocks: [
      p("Satu formulir bisa punya dua tombol kirim dengan tujuan berbeda: tombol utama mengirim ke `action` formulir, tombol kedua mengirim ke tempat lain. Atribut `formaction` pada tombol menimpa `action` formulir khusus untuk tombol itu."),
      demo(`<form action="/pesan" method="post">
  <p>
    <label for="isi">Pesan</label><br>
    <input id="isi" name="isi" required>
  </p>
  <button type="submit" formaction="/draf" formnovalidate>Simpan draf</button>
  <button type="submit">Kirim pesan</button>
</form>`),
      parts(
        [`formaction="/draf"`, "Tombol ini mengirim ke `/draf`, bukan ke `action` formulir."],
        ["formnovalidate", "Tombol ini melewati pemeriksaan validasi formulir. Pasangan untuk tombol draf yang memang belum lengkap."],
        [`type="submit"`, "Syarat keduanya bekerja: tombol harus tombol kirim di dalam formulir, atau terhubung lewat atribut `form`."],
      ),
      p("Kedua atribut ini juga ada pada `<input type=\"submit\">` dan `<input type=\"image\">`, bukan hanya `<button>`."),
      note("Melewati validasi di browser tidak berarti data aman: server tetap wajib memeriksa semua kiriman. `formnovalidate` hanya mengalah untuk alur seperti Simpan draf yang memang belum selesai diisi."),
    ],
    troubles: [
      trouble("formaction tidak berpengaruh", "Tombol tidak benar-benar mengirim formulir.", "Tombolnya `type=\"button\"`, atau berada di luar `<form>` tanpa pemilik formulir.", "Jadikan tombol submit di dalam formulir, atau hubungkan dengan atribut `form=\"id-form\"`."),
    ],
    exercises: [
      ex("html-modern-formaction-tujuan", "fill_blank", "Tombol draf ke alamat lain", "Lengkapi supaya tombol Simpan draf mengirim ke `/draf`, bukan ke action formulir.",
        `<form action="/pesan" method="post">
  <input name="isi" required>
  <button type="submit" ___="/draf">Simpan draf</button>
  <button type="submit">Kirim pesan</button>
</form>`, `<form action="/pesan" method="post">
  <input name="isi" required>
  <button type="submit" formaction="/draf">Simpan draf</button>
  <button type="submit">Kirim pesan</button>
</form>`, [3],
        [dom('button[formaction="/draf"]', "Tombol draf menuju alamat sendiri", { count: 1 }), dom("button", "Dua tombol kirim tetap ada", { count: 2 })],
        ["Atribut penimpa action pada tombol adalah formaction."], 20),
      ex("html-modern-formaction-draf", "fill_blank", "Draf melewati validasi", "Tombol draf ini sudah menuju alamat sendiri, tetapi masih ditahan validasi kolom wajib. Lengkapi supaya tombol ini melewatinya.",
        `<form action="/pesan" method="post">
  <input name="isi" required>
  <button type="submit" formaction="/draf" ___>Simpan draf</button>
  <button type="submit">Kirim pesan</button>
</form>`, `<form action="/pesan" method="post">
  <input name="isi" required>
  <button type="submit" formaction="/draf" formnovalidate>Simpan draf</button>
  <button type="submit">Kirim pesan</button>
</form>`, [3],
        [dom("button[formnovalidate]", "Tombol draf melewati validasi", { count: 1 }), dom('button[formaction="/draf"]', "Tujuan draf tetap benar", { count: 1 })],
        ["Atribut kosong yang melewatkan validasi adalah formnovalidate."], 20),
    ],
  },
  {
    id: "html-modern-referrerpolicy", title: "referrerpolicy di tautan dan iframe", summary: "Mengatur informasi apa yang dibocorkan ke situs tujuan lewat header Referer.", minutes: 10,
    sources: ["referrer", "attributes"], level: "intermediate",
    blocks: [
      p("Saat pengunjung mengikuti tautan atau halaman memuat iframe, browser mengirim header `Referer` yang berisi alamat halaman sebelumnya. Berguna untuk statistik, tetapi bisa membocorkan alamat yang berisi token atau kata kunci pencarian. Atribut `referrerpolicy` mengatur seberapa banyak yang dikirim, per elemen."),
      demo(`<p><a href="https://developer.mozilla.org" target="_blank" rel="noopener" referrerpolicy="no-referrer">Baca dokumentasi MDN tanpa memberi tahu alamat kita</a></p>`),
      parts(
        [`referrerpolicy="no-referrer"`, "Tidak mengirim header `Referer` sama sekali."],
        [`referrerpolicy="same-origin"`, "Alamat penuh hanya dikirim ke origin yang sama. Ke luar origin tidak dikirim."],
        [`referrerpolicy="strict-origin"`, "Hanya origin (skema dan domain) yang dikirim, dan hanya bila sama-sama HTTPS."],
        [`referrerpolicy="strict-origin-when-cross-origin"`, "Bawaan browser: alamat penuh untuk sesama origin, origin saja ke luar, dan tidak dikirim saat turun dari HTTPS ke HTTP."],
        [`referrerpolicy="unsafe-url"`, "Alamat penuh selalu dikirim, termasuk ke HTTP. Hindari kecuali memang perlu."],
      ),
      code(`<a href="https://partner.contoh.id" referrerpolicy="strict-origin">Situs partner</a>
<iframe src="https://peta.contoh.id/embed" title="Peta" referrerpolicy="strict-origin"></iframe>`),
      p("Atribut ini bisa ditulis pada `<a>`, `<iframe>`, `<img>`, `<link>`, `<area>`, dan `<script>`. Untuk kebijakan satu halaman penuh, tulis `<meta name=\"referrer\" content=\"no-referrer\">` di `<head>`."),
      note("Jangan tertukar dengan `rel=\"noreferrer\"` pada tautan: atribut itu untuk tautan dan sekaligus memutus `window.opener`. `referrerpolicy` berlaku juga di iframe, dan nilainya bisa dipilih lebih halus."),
    ],
    troubles: [
      trouble("Situs tujuan kehilangan data kunjungan", "Statistik di situs tujuan tidak mencatat asal pengunjung.", "`referrerpolicy=\"no-referrer\"` menahan seluruh header Referer.", "Longgarkan menjadi `strict-origin` bila asal kunjungan memang perlu tercatat."),
    ],
    exercises: [
      ex("html-modern-referrer-tautan", "fill_blank", "Tautan tanpa referrer", "Lengkapi supaya tautan ini tidak memberi tahu situs tujuan dari halaman mana pengunjung datang.",
        `<a href="https://contoh.id" ___="no-referrer">Situs partner</a>`, `<a href="https://contoh.id" referrerpolicy="no-referrer">Situs partner</a>`, [1],
        [dom("a", "Tautan tidak mengirim referrer", { count: 1, attr: ["referrerpolicy", "no-referrer"] })],
        ["Atribut yang mengatur header Referer adalah referrerpolicy."], 15),
      ex("html-modern-referrer-iframe", "fix_bug", "Iframe seperlunya saja", "Iframe peta ini mengirim alamat lengkap halamanmu ke server peta. Perbaiki supaya hanya origin yang dikirim bila sama-sama HTTPS.",
        `<iframe src="https://peta.contoh.id/embed" title="Peta" referrerpolicy="unsafe-url"></iframe>`, `<iframe src="https://peta.contoh.id/embed" title="Peta" referrerpolicy="strict-origin"></iframe>`, [1],
        [dom("iframe", "Iframe hanya mengirim origin", { count: 1, attr: ["referrerpolicy", "strict-origin"] })],
        ["Nilai untuk origin saja lewat HTTPS adalah strict-origin."], 20),
    ],
  },
  {
    id: "html-modern-srcdoc", title: "srcdoc: halaman utuh di dalam iframe", summary: "Isi iframe langsung dari atribut, tanpa berkas dan tanpa alamat.", minutes: 10,
    sources: ["iframe"], level: "intermediate",
    blocks: [
      p("Kamu sudah mengenal `<iframe src=\"...\">` yang memuat halaman dari alamat lain. Atribut `srcdoc` memuat dokumen langsung dari isi atributnya. Praktis untuk contoh kecil dan pratinjau kode yang dibuat halaman itu sendiri."),
      demo(`<iframe title="Contoh srcdoc" srcdoc="<p>Halo dari dalam iframe.</p>"></iframe>`),
      code(`<iframe
  title="Kartu menu"
  srcdoc="<h1>Menu hari ini</h1><p>Kopi susu Rp18.000</p>">
</iframe>`),
      parts(
        ["srcdoc", "Dokumen HTML-nya sendiri, ditulis langsung di dalam atribut."],
        ["src", "Bila keduanya ditulis, `srcdoc` yang ditampilkan di browser yang mendukungnya. `src` menjadi cadangan untuk browser lama."],
        ["sandbox", "Pembatas keamanan untuk isi iframe. Biasanya dipasang bersama srcdoc."],
      ),
      h("Kutip yang tidak bertabrakan"),
      p("Isi srcdoc adalah HTML di dalam atribut, jadi kutipnya harus rapi. Bungkus nilai atribut dengan kutip tunggal bila HTML di dalamnya memakai kutip ganda, atau tulis kutip ganda di dalam sebagai `&quot;`."),
      code(`<iframe title="Contoh" srcdoc='<a href="/menu">Lihat menu</a>'></iframe>`),
      note("Jangan mencampur `sandbox` dengan `allow-scripts` dan `allow-same-origin` sekaligus: gabungan itu membiarkan isi iframe melepas sandbox-nya sendiri. Dan jangan pernah mengisi srcdoc dengan tulisan pengguna tanpa sanitasi, isinya berjalan se-origin dengan halamanmu."),
    ],
    troubles: [
      trouble("Isi srcdoc tampil sebagai teks berantakan", "Atributnya terpotong di tengah.", "Kutip ganda di dalam HTML mengakhiri nilai atribut lebih awal.", "Bungkus srcdoc dengan kutip tunggal, atau ganti kutip di dalam menjadi `&quot;`."),
    ],
    exercises: [
      ex("html-modern-srcdoc-isi", "fill_blank", "Isi iframe dari atribut", "Lengkapi supaya paragraf ini menjadi isi iframe-nya langsung.",
        `<iframe ___="<p>Halo dari srcdoc</p>" title="Contoh"></iframe>`, `<iframe srcdoc="<p>Halo dari srcdoc</p>" title="Contoh"></iframe>`, [1],
        [dom("iframe", "Iframe berisi dokumen srcdoc", { count: 1, attr: ["srcdoc", "<p>Halo dari srcdoc</p>"] })],
        ["Atribut berisi dokumennya sendiri adalah srcdoc."], 15),
      ex("html-modern-srcdoc-aman", "replace_code", "Perbaiki sandbox cuplikan", "Cuplikan ini memakai `allow-scripts` dan `allow-same-origin` sekaligus, yang membatalkan perlindungan sandbox. Hapus yang membuat isinya se-origin dengan halaman.",
        `<iframe title="Cuplikan" sandbox="allow-scripts allow-same-origin" srcdoc="<p>Cuplikan halaman</p>"></iframe>`, `<iframe title="Cuplikan" sandbox="allow-scripts" srcdoc="<p>Cuplikan halaman</p>"></iframe>`, [1],
        [dom("iframe", "Sandbox tidak lagi se-origin", { count: 1, attr: ["sandbox", "allow-scripts"] })],
        ["allow-same-origin adalah bagian yang berbahaya bila digabung allow-scripts."], 25),
    ],
  },
]);
