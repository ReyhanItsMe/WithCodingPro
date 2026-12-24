import type { ProjectIdea } from "../../src/lib/types";

// Bekal yang dipakai berulang. Urutan akhirnya diatur di `content/index.ts` mengikuti halaman Materi.
const HTML = ["html-struktur", "html-heading", "html-paragraf", "html-tautan", "html-gambar", "html-halaman"];
const FORM = ["html-form", "html-input"];
const CSS = ["css-pasang", "css-selector", "css-warna", "css-font", "css-box-model", "css-flexbox", "css-responsif"];
const JS = ["js-variabel", "js-tipe", "js-operator", "js-kondisi", "js-fungsi"];
const JS_DATA = ["js-for-of", "js-fungsi", "js-array-dasar", "js-array", "js-objek"];
const DOM = ["jl-pilih", "jl-ubah", "jl-buat", "jl-event"];
const PHP = ["php-pasang", "php-tulis", "php-variabel", "php-tipe", "php-teks", "php-if", "php-ulang", "php-array", "php-fungsi"];
const PHP_WEB = ["php-request", "php-formulir", "php-periksa", "php-aman"];
const SQL = ["db-select", "db-where", "db-join", "db-kelompok", "db-insert", "db-update", "db-delete", "db-buat-tabel", "db-relasi"];
const PDO = ["pdo-sambung", "pdo-prepare", "pdo-tambah", "pdo-ubah", "pdo-galat"];
const NODE = ["nd-apa", "nd-proyek", "nd-npm", "nd-modul", "nd-env", "nd-galat", "nd-http", "nd-express", "nd-ex-rute", "nd-middleware", "nd-ex-isi", "nd-ex-galat"];

/** Saran ide proyek yang terhubung langsung ke materi prasyarat di aplikasi, dari yang termudah di setiap track. */
export const projectIdeas: ProjectIdea[] = [
  {
    id: "idea-link-bio", track: "web", level: "beginner", device: "both", estimatedHours: "1–2 jam",
    title: "Halaman Tautan Bio",
    summary: "Satu halaman ringan berisi foto, perkenalan singkat, dan semua tautan pentingmu.",
    prerequisites: ["html-struktur", "html-heading", "html-paragraf", "html-tautan", "html-gambar", "css-pasang", "css-selector", "css-warna", "css-box-model", "css-border", "css-flexbox"],
    features: ["Foto bulat dan perkenalan singkat di atas", "Tombol tautan setinggi minimal 44 piksel supaya mudah disentuh", "Warna tulisan yang jelas terbaca di latarnya"],
  },
  {
    id: "idea-portofolio", track: "web", level: "beginner", device: "both", estimatedHours: "3–5 jam",
    title: "Web Portofolio Pribadi",
    summary: "Perkenalan diri, karya, dan kontak dalam satu halaman yang rapi di HP dan laptop.",
    prerequisites: [...HTML, "html-semantik", ...CSS.slice(0, 6), "css-grid", "css-responsif", "css-media"],
    features: ["Bagian perkenalan, karya, dan kontak dengan tag semantik", "Kartu karya yang tersusun dengan grid", "Gambar dengan `alt` yang menjelaskan isinya", "Susunan yang berubah di layar lebar"],
    guidedProjectId: "kartu-profil",
  },
  {
    id: "idea-undangan", track: "web", level: "beginner", device: "both", estimatedHours: "3–5 jam",
    title: "Undangan Digital",
    summary: "Undangan ulang tahun atau acara sekolah yang bisa dibagikan lewat tautan.",
    prerequisites: [...HTML, "html-seo", ...CSS.slice(0, 5), "css-latar", "css-flexbox", "css-responsif", "css-transisi", "css-keyframes", "css-gerak-aman"],
    features: ["Nama acara, tanggal, tempat, dan tautan peta", "Animasi masuk yang berhenti kalau pengguna mematikan gerakan", "Judul dan gambar yang tampil saat tautannya dibagikan"],
  },
  {
    id: "idea-landing-umkm", track: "web", level: "intermediate", device: "both", estimatedHours: "5–8 jam",
    title: "Landing Page Produk / UMKM",
    summary: "Halaman promosi untuk warung, jasa, atau produk temanmu.",
    prerequisites: [...HTML, ...FORM, "html-semantik", "html-aksesibilitas", "html-seo", ...CSS.slice(0, 6), "css-grid", "css-variabel", "css-responsif", "css-media"],
    features: ["Judul jelas dengan satu tombol pesan yang menonjol", "Daftar menu atau layanan berbentuk kartu", "Formulir tanya dengan label dan validasi HTML", "Warna dan jarak diatur lewat variabel CSS"],
  },
  {
    id: "idea-sekolah-bootstrap", track: "web", level: "beginner", device: "both", estimatedHours: "4–6 jam",
    title: "Situs Kelas dengan Bootstrap",
    summary: "Situs berisi jadwal, daftar anggota, dan galeri kegiatan kelasmu.",
    prerequisites: [...HTML, "html-tabel", "css-selector", "css-box-model", "bs-pasang", "bs-container", "bs-grid", "bs-responsif", "bs-jarak", "bs-tabel", "bs-kartu", "bs-navbar", "bs-modal"],
    features: ["Menu yang melipat di layar kecil", "Jadwal pelajaran dalam tabel yang bisa digeser", "Galeri kartu, dan foto besar di dalam modal"],
  },
  {
    id: "idea-harga-tailwind", track: "web", level: "beginner", device: "both", estimatedHours: "2–4 jam",
    title: "Halaman Paket Harga dengan Tailwind",
    summary: "Tiga pilihan paket yang mudah dibandingkan, lengkap dengan mode gelap.",
    prerequisites: ["html-struktur", "html-heading", "html-daftar", "html-tautan", "css-box-model", "css-flexbox", "css-grid", "css-tema", "css-responsif", "tw-kartu", "tw-layar", "tw-gelap", "tw-proyek-harga"],
    features: ["Kartu tersusun ke bawah di HP dan berjajar di laptop", "Satu paket yang disarankan terlihat berbeda", "Warna untuk mode terang dan gelap"],
  },
  {
    id: "idea-cek-nilai", track: "frontend", level: "beginner", device: "both", estimatedHours: "1–2 jam",
    title: "Kalkulator Nilai",
    summary: "Program kecil yang menghitung rata-rata nilai dan menentukan lulus atau tidak.",
    prerequisites: ["js-pasang", "js-variabel", "js-tipe", "js-angka", "js-operator", "js-banding", "js-kondisi", ...JS_DATA.slice(0, 4), "js-debug"],
    features: ["Daftar nilai disimpan di array", "Fungsi terpisah untuk rata-rata dan nilai tertinggi", "Status Lulus atau Perlu Ulang", "Daftar kosong tidak menghasilkan `NaN`"],
  },
  {
    id: "idea-kuis", track: "frontend", level: "beginner", device: "both", estimatedHours: "4–6 jam",
    title: "Kuis Pilihan Ganda",
    summary: "Kuis dengan skor, penjelasan jawaban, dan tombol ulangi.",
    prerequisites: ["html-struktur", ...FORM, "css-selector", "css-box-model", "css-flexbox", ...JS.slice(0, 4), ...JS_DATA, ...DOM, "jl-keadaan"],
    features: ["Soal disimpan sebagai array berisi objek", "Jawaban benar dan salah dibedakan dengan tulisan, bukan hanya warna", "Skor akhir dan tombol ulangi"],
  },
  {
    id: "idea-todo-list", track: "frontend", level: "intermediate", device: "both", estimatedHours: "4–6 jam",
    title: "Daftar Tugas Offline",
    summary: "Catatan tugas yang bisa ditambah, ditandai selesai, disaring, dan tetap ada setelah browser ditutup.",
    prerequisites: ["html-struktur", "html-daftar", ...FORM, "css-selector", "css-box-model", "css-flexbox", ...JS.slice(0, 4), ...JS_DATA, "js-json", ...DOM, "jl-bubbling", "jl-formulir", "jl-simpan", "jl-keadaan"],
    features: ["Tambah, tandai selesai, dan hapus tugas", "Saringan Semua, Belum, dan Selesai", "Tersimpan di `localStorage`", "Bisa dipakai penuh dengan keyboard"],
  },
  {
    id: "idea-keuangan", track: "frontend", level: "intermediate", device: "both", estimatedHours: "6–10 jam",
    title: "Pencatat Uang Saku",
    summary: "Catat pemasukan dan pengeluaran, lalu lihat sisa uang dan pengeluaran terbesar.",
    prerequisites: [...FORM, "html-tabel", "css-flexbox", "css-grid", "css-responsif", "js-angka", ...JS.slice(3), "js-array", "js-array-urut", "js-objek", "js-json", "js-tanggal", ...DOM, "jl-formulir", "jl-simpan", "jl-intl"],
    features: ["Jumlah ditampilkan sebagai rupiah dengan `Intl.NumberFormat`", "Saring menurut bulan dan kategori", "Uang disimpan sebagai bilangan bulat", "Ekspor catatan ke berkas JSON"],
  },
  {
    id: "idea-cuaca", track: "frontend", level: "intermediate", device: "both", estimatedHours: "4–6 jam",
    title: "Aplikasi Cuaca",
    summary: "Cari kota, lalu tampilkan cuacanya dari API umum seperti Open-Meteo.",
    prerequisites: [...FORM, "css-flexbox", "css-responsif", "js-array", "js-objek", "js-json", ...DOM, "jl-formulir", "jl-promise", "jl-async", "jl-fetch", "jl-batal", "jl-try", "fe-data"],
    features: ["Keadaan memuat, kosong, gagal, dan berhasil", "Pencarian lama dibatalkan saat ada yang baru", "Kota terakhir diingat"],
  },
  {
    id: "idea-katalog-react", track: "frontend", level: "intermediate", device: "desktop", estimatedHours: "6–10 jam",
    title: "Katalog Produk dengan React",
    summary: "Daftar produk dengan pencarian, saringan, dan keranjang.",
    prerequisites: ["css-grid", "css-responsif", "js-panah", "js-array", "js-array-cari", "js-objek", "js-destruktur", "js-referensi", "jl-async", "jl-fetch", "jl-modul", "rx-vite-buat", "rx-props", "rx-daftar", "rx-key", "rx-state", "rx-objek", "rx-array", "rx-form", "rx-angkat", "rx-effect-fetch", "rx-build"],
    features: ["Komponen kartu, daftar, dan keranjang yang terpisah", "Pencarian langsung saat mengetik", "Jumlah dan total keranjang dihitung dari state, bukan disimpan dua kali"],
  },
  {
    id: "idea-kasir-php", track: "backend", level: "beginner", device: "both", estimatedHours: "2–3 jam",
    title: "Struk Kasir dengan PHP",
    summary: "Program PHP yang menghitung pesanan, diskon, dan pajak, lalu mencetak struk.",
    prerequisites: [...PHP.slice(0, 4), "php-angka", "php-teks", "php-teks-olah", "php-if", "php-ulang", "php-array", "php-array-olah", "php-fungsi"],
    features: ["Pesanan disimpan sebagai array berisi nama, harga, dan jumlah", "Fungsi terpisah untuk subtotal, diskon, dan pajak", "Kolom struk rata dengan `str_pad`"],
  },
  {
    id: "idea-buku-tamu", track: "backend", level: "intermediate", device: "both", estimatedHours: "5–8 jam",
    title: "Buku Tamu PHP",
    summary: "Halaman tempat pengunjung meninggalkan pesan, tanpa database.",
    prerequisites: ["html-form", "html-input", ...PHP, "php-pisah", ...PHP_WEB, "php-sesi", "php-berkas", "php-json", "php-tanggal", "php-kelas", "php-proyek"],
    features: ["Isian diperiksa di server dan pesan kesalahannya jelas", "Aman dari XSS dan CSRF", "Memuat ulang tidak mengirim pesan dua kali", "Satu pesan per menit untuk setiap pengunjung"],
  },
  {
    id: "idea-galeri-php", track: "backend", level: "intermediate", device: "both", estimatedHours: "6–10 jam",
    title: "Galeri Foto dengan Halaman Admin",
    summary: "Pengunjung melihat foto, sedangkan pemilik masuk untuk mengunggah dan menghapus.",
    prerequisites: ["html-gambar", "html-form", "css-grid", ...PHP, "php-pisah", ...PHP_WEB, "php-sesi", "php-masuk", "php-unggah", "php-berkas", "php-json", "php-galat-tangani"],
    features: ["Masuk dengan kata sandi yang disimpan sebagai hash", "Hanya menerima JPG, PNG, dan WebP sampai 2 MB", "Nama berkas dibuat acak", "Menghapus lewat POST dengan token"],
  },
  {
    id: "idea-perpustakaan", track: "backend", level: "intermediate", device: "desktop", estimatedHours: "8–12 jam",
    title: "Perpustakaan Kelas",
    summary: "Data buku, peminjam, dan tanggal kembali yang tersimpan di MySQL.",
    prerequisites: ["html-tabel", "html-form", ...PHP, "php-pisah", ...PHP_WEB, "php-sesi", "php-tanggal", "php-kelas", "php-galat-tangani", ...SQL, "db-transaksi", "db-tanggal", ...PDO, "pdo-transaksi"],
    features: ["Tabel buku, anggota, dan pinjaman yang saling terhubung", "Pencarian judul dengan prepared statement", "Buku yang sedang dipinjam tidak bisa dipinjam lagi", "Daftar pinjaman yang terlambat"],
  },
  {
    id: "idea-api-catatan", track: "backend", level: "intermediate", device: "desktop", estimatedHours: "4–6 jam",
    title: "API Catatan dengan Node.js",
    summary: "API JSON untuk membuat, membaca, mengubah, dan menghapus catatan.",
    prerequisites: ["js-array", "js-array-cari", "js-objek", "js-json", "jl-promise", "jl-async", "jl-try", "jl-modul", ...NODE, "nd-rest", "nd-tes", "nd-uji-api", "be-json", "be-validasi", "be-request"],
    features: ["Bentuk data tetap: `id`, `title`, dan `done`", "Isian diperiksa sebelum disimpan", "Status `200`, `201`, `400`, dan `404` dipakai dengan tepat", "Tes dengan `node:test`"],
  },
  {
    id: "idea-pesanan-php", track: "fullstack", level: "intermediate", device: "desktop", estimatedHours: "12–20 jam",
    title: "Pemesanan Warung dengan PHP",
    summary: "Pelanggan memesan dari HP, dan dapur melihat antreannya.",
    prerequisites: [...HTML, ...FORM, "css-flexbox", "css-grid", "css-responsif", "js-array", "js-objek", ...DOM, "jl-async", "jl-fetch", ...PHP, "php-pisah", ...PHP_WEB, "php-sesi", "php-masuk", "php-rute", "php-json", ...SQL, "db-transaksi", "db-tanggal", ...PDO, "pdo-transaksi", "pdo-relasi", "pdo-masuk", "pdo-json-api", "fp-dasar"],
    features: ["Menu dan keranjang untuk pelanggan", "Total dihitung ulang di server, bukan diambil dari browser", "Halaman dapur yang terkunci dengan kata sandi", "Pesanan disimpan dalam satu transaksi"],
  },
  {
    id: "idea-blog-laravel", track: "fullstack", level: "intermediate", device: "desktop", estimatedHours: "10–16 jam",
    title: "Blog dengan Laravel",
    summary: "Tulisan, kategori, dan komentar dengan halaman penulis.",
    prerequisites: [...HTML, "html-form", "css-responsif", ...PHP, "php-closure", ...PHP_WEB, "php-kelas", "php-warisan", "php-namespace", "php-uji", ...SQL, "lv-dasar"],
    features: ["Relasi tulisan, kategori, dan komentar", "Hanya penulisnya yang bisa mengubah tulisan", "Alamat tulisan yang mudah dibaca", "Tes untuk membuat dan menghapus tulisan"],
  },
  {
    id: "idea-tautan-node", track: "fullstack", level: "intermediate", device: "desktop", estimatedHours: "8–14 jam",
    title: "Pemendek Tautan dengan Node.js",
    summary: "Ubah alamat panjang menjadi pendek dan hitung berapa kali dibuka.",
    prerequisites: ["html-struktur", ...FORM, "css-flexbox", "css-responsif", "js-objek", "js-json", ...DOM, "jl-formulir", "jl-async", "jl-fetch", "jl-try", "jl-modul", ...NODE, "nd-sqlite", "nd-sql-aman", ...SQL, "be-validasi", "be-request", "fn-dasar"],
    features: ["Hanya menerima alamat `http` dan `https`", "Kode pendek yang unik di database", "Pengalihan dan jumlah kunjungan", "Tombol salin"],
  },
  {
    id: "idea-laporan-go", track: "fullstack", level: "intermediate", device: "desktop", estimatedHours: "12–20 jam",
    title: "Laporan Penjualan Laravel dan Go",
    summary: "Laravel mengurus pengguna dan data, sedangkan Go menghitung laporan besar.",
    prerequisites: ["php-array", "php-fungsi", "php-periksa", "php-json", "php-kelas", "php-galat-tangani", "php-namespace", "php-api", ...SQL, "lv-dasar", "lg-dasar"],
    features: ["Layanan Go hanya menerima permintaan dengan kunci", "Laravel memberi batas waktu dan tetap tampil saat Go mati", "Tes di kedua sisi"],
  },
  {
    id: "idea-hitung-rust", track: "systems", level: "beginner", device: "desktop", estimatedHours: "3–5 jam",
    title: "Penghitung Kata dengan Rust",
    summary: "Program terminal yang menghitung baris, kata, dan huruf dalam sebuah berkas.",
    prerequisites: ["rs-dasar"],
    features: ["Nama berkas dibaca dari perintah", "Berkas yang tidak ada memberi pesan jelas, bukan `panic`", "Berkas besar dibaca per baris", "Tes untuk teks kosong dan emoji"],
  },
];
