import type { Lesson } from "../../src/lib/types";

export const frontendLessons: Lesson[] = [
  {
    id: "js-variabel", track: "frontend", lang: "javascript", level: "beginner", minutes: 8,
    title: "Menyimpan nilai", summary: "Kapan memakai const dan let.",
    blocks: [
      { t: "p", text: "Variabel adalah nama untuk sebuah nilai. Dengan nama, nilai yang sama bisa dipakai lagi tanpa ditulis ulang." },
      { t: "code", lang: "javascript", code: `const nama = "Rani";\nlet skor = 0;\n\nskor = skor + 10;\nconsole.log(nama, skor);` },
      { t: "p", text: "Pakai `const` untuk nama yang tidak akan diisi ulang. Pakai `let` jika nilainya memang akan diganti." },
      { t: "compare", lang: "javascript", bad: `const skor = 0;\nskor = 10;`, good: `let skor = 0;\nskor = 10;`, why: "const menolak pengisian ulang. Skor berubah, jadi pakai let." },
    ],
    troubles: [
      { message: "TypeError: Assignment to constant variable.", meaning: "Kamu mengisi ulang nama yang dibuat dengan const.", cause: "Nilai yang berubah dideklarasikan dengan `const`.", fix: "Ganti `const` menjadi `let` pada deklarasinya." },
      { message: "ReferenceError: skr is not defined", meaning: "Tidak ada variabel dengan nama itu.", cause: "Salah eja, atau dipakai sebelum dibuat.", fix: "Samakan ejaannya dengan saat deklarasi, termasuk huruf besar-kecil." },
    ],
    exercises: [
      {
        id: "js-fill-let", mode: "fill_blank", lang: "javascript", title: "Skor yang bisa berubah",
        brief: "Isi kata kunci yang tepat agar skor bisa bertambah.",
        starter: `___ skor = 0;\nskor = skor + 10;\nconsole.log(skor);`, solution: `let skor = 0;\nskor = skor + 10;\nconsole.log(skor);`,
        mark: [1], checks: [{ kind: "console", lines: ["10"] }, { kind: "source", pattern: "\\blet\\s+skor", label: "skor dibuat dengan let" }],
        hints: ["Nilai skor diisi ulang di baris 2.", "Kata kuncinya tiga huruf."], xp: 15,
      },
      {
        id: "js-ganti-var", mode: "replace_code", lang: "javascript", title: "Tinggalkan var",
        brief: "Nama aplikasi tidak pernah berubah. Ganti `var` dengan kata kunci yang lebih tepat.",
        starter: `var aplikasi = "WithCodingPro";\nconsole.log(aplikasi);`, solution: `const aplikasi = "WithCodingPro";\nconsole.log(aplikasi);`,
        mark: [1], checks: [{ kind: "console", lines: ["WithCodingPro"] }, { kind: "source", pattern: "\\bconst\\s+aplikasi", label: "aplikasi dibuat dengan const" }],
        hints: ["Pilih kata kunci yang menolak pengisian ulang."], xp: 15,
      },
    ],
  },
  {
    id: "js-kondisi", track: "frontend", lang: "javascript", level: "beginner", minutes: 9,
    title: "Mengambil keputusan", summary: "if, else, dan perbandingan.",
    blocks: [
      { t: "p", text: "`if` menjalankan kode hanya ketika syaratnya bernilai benar. `else` menangani kasus lainnya." },
      { t: "code", lang: "javascript", code: `const nilai = 80;\n\nif (nilai >= 75) {\n  console.log("Lulus");\n} else {\n  console.log("Coba lagi");\n}` },
      { t: "h", text: "Satu, dua, atau tiga tanda sama dengan" },
      { t: "p", text: "`=` mengisi nilai. `===` membandingkan nilai beserta tipenya. `==` mengubah tipe lebih dulu dan sering mengejutkan, jadi biasakan memakai `===`." },
      { t: "compare", lang: "javascript", bad: `if (status = "aktif") { }`, good: `if (status === "aktif") { }`, why: "Yang pertama mengganti isi status, lalu selalu dianggap benar." },
    ],
    troubles: [
      { message: "Blok if selalu berjalan", meaning: "Syaratnya selalu benar.", cause: "Memakai `=` di dalam kurung if.", fix: "Ganti menjadi `===`." },
      { message: "SyntaxError: Unexpected token 'else'", meaning: "JavaScript menemukan else tanpa pasangan if.", cause: "Kurung `}` hilang atau ada titik koma setelah syarat.", fix: "Pastikan urutannya `if (...) { ... } else { ... }`." },
    ],
    exercises: [
      {
        id: "js-fix-banding", mode: "fix_bug", lang: "javascript", title: "Semua orang jadi admin",
        brief: "Fungsi ini selalu menjawab true. Perbaiki perbandingannya.",
        starter: `function isAdmin(peran) {\n  if (peran = "admin") {\n    return true;\n  }\n  return false;\n}`,
        solution: `function isAdmin(peran) {\n  if (peran === "admin") {\n    return true;\n  }\n  return false;\n}`,
        mark: [2], checks: [
          { kind: "expr", expr: `isAdmin("admin")`, equals: true, label: `isAdmin("admin") menghasilkan true` },
          { kind: "expr", expr: `isAdmin("tamu")`, equals: false, label: `isAdmin("tamu") menghasilkan false` },
        ],
        hints: ["Lihat tanda di dalam kurung if.", "Satu `=` mengisi nilai, bukan membandingkan."], xp: 25,
      },
      {
        id: "js-ganti-batas", mode: "replace_code", lang: "javascript", title: "Nilai 75 seharusnya lulus",
        brief: "Batas lulus adalah 75, termasuk 75. Ganti operatornya.",
        starter: `function lulus(nilai) {\n  return nilai > 75;\n}`, solution: `function lulus(nilai) {\n  return nilai >= 75;\n}`,
        mark: [2], checks: [
          { kind: "expr", expr: "lulus(75)", equals: true, label: "Nilai 75 lulus" },
          { kind: "expr", expr: "lulus(74)", equals: false, label: "Nilai 74 tidak lulus" },
          { kind: "expr", expr: "lulus(90)", equals: true, label: "Nilai 90 lulus" },
        ],
        hints: ["Kamu butuh “lebih besar atau sama dengan”."], xp: 20,
      },
    ],
  },
  {
    id: "js-loop", track: "frontend", lang: "javascript", level: "beginner", minutes: 10,
    title: "Mengulang dengan for", summary: "Awal, batas, dan langkah perulangan.",
    blocks: [
      { t: "p", text: "Perulangan `for` punya tiga bagian: nilai awal, syarat untuk lanjut, dan perubahan setelah tiap putaran." },
      { t: "code", lang: "javascript", code: `for (let i = 1; i <= 3; i++) {\n  console.log("Putaran", i);\n}` },
      { t: "p", text: "Syarat diperiksa sebelum setiap putaran. Begitu bernilai salah, perulangan berhenti." },
      { t: "compare", lang: "javascript", bad: `for (let i = 1; i < 5; i++)`, good: `for (let i = 1; i <= 5; i++)`, why: "Jika angka 5 harus ikut, pakai <=. Kesalahan satu putaran ini disebut off-by-one." },
    ],
    troubles: [
      { message: "Program terlalu lama dan dihentikan", meaning: "Perulangan tidak pernah selesai.", cause: "Nilai `i` tidak bergerak menuju batas, misalnya lupa `i++`.", fix: "Pastikan bagian ketiga membuat syarat akhirnya bernilai salah." },
      { message: "Hasil kurang atau lebih satu", meaning: "Batas perulangan meleset satu angka.", cause: "Tertukar antara `<` dan `<=`.", fix: "Cek apakah angka batas harus ikut dihitung." },
    ],
    exercises: [
      {
        id: "js-fix-loop", mode: "fix_bug", lang: "javascript", title: "Angka 5 menghilang",
        brief: "Perbaiki perulangan agar mencetak 1 sampai 5.",
        starter: `for (let i = 1; i < 5; i++) {\n  console.log(i);\n}`, solution: `for (let i = 1; i <= 5; i++) {\n  console.log(i);\n}`,
        mark: [1], checks: [{ kind: "console", lines: ["1", "2", "3", "4", "5"] }],
        hints: ["Periksa syarat berhentinya.", "Apakah 5 < 5 bernilai benar?"], xp: 25,
      },
      {
        id: "js-hapus-lompat", mode: "delete_code", lang: "javascript", title: "Hitungan yang melompat",
        brief: "Kode ini harus mencetak 1, 2, 3, 4. Hapus baris yang membuatnya melompat.",
        starter: `for (let i = 1; i <= 4; i++) {\n  console.log(i);\n  i++;\n}`, solution: `for (let i = 1; i <= 4; i++) {\n  console.log(i);\n}`,
        mark: [3], checks: [{ kind: "console", lines: ["1", "2", "3", "4"] }],
        hints: ["Berapa kali `i` bertambah dalam satu putaran?"], xp: 20,
      },
    ],
  },
  {
    id: "js-fungsi", track: "frontend", lang: "javascript", level: "beginner", minutes: 10,
    title: "Membuat fungsi", summary: "Parameter, return, dan pemakaian ulang.",
    blocks: [
      { t: "p", text: "Fungsi membungkus langkah kerja agar bisa dipanggil berkali-kali. Parameter adalah masukannya, `return` mengirim hasilnya kembali." },
      { t: "code", lang: "javascript", code: `function luas(panjang, lebar) {\n  return panjang * lebar;\n}\n\nconsole.log(luas(4, 3));` },
      { t: "p", text: "`return` juga mengakhiri fungsi. Kode setelahnya di blok yang sama tidak akan berjalan." },
      { t: "compare", lang: "javascript", bad: `function tambah(a, b) {\n  a + b;\n}`, good: `function tambah(a, b) {\n  return a + b;\n}`, why: "Tanpa return, hasilnya dihitung lalu dibuang. Pemanggil menerima undefined." },
    ],
    troubles: [
      { message: "undefined", meaning: "Fungsi berjalan, tetapi tidak mengirim hasil.", cause: "Lupa `return`.", fix: "Tambahkan `return` di depan nilai yang ingin dikirim." },
      { message: "TypeError: hitung is not a function", meaning: "Nama itu ada, tetapi isinya bukan fungsi.", cause: "Nama fungsi tertimpa oleh variabel lain.", fix: "Beri nama berbeda untuk variabel dan fungsi." },
    ],
    exercises: [
      {
        id: "js-fill-return", mode: "fill_blank", lang: "javascript", title: "Kirim hasilnya",
        brief: "Isi kata kunci agar fungsi mengembalikan hasil penjumlahan.",
        starter: `function tambah(a, b) {\n  ___ a + b;\n}`, solution: `function tambah(a, b) {\n  return a + b;\n}`,
        mark: [2], checks: [
          { kind: "expr", expr: "tambah(2, 3)", equals: 5, label: "tambah(2, 3) menghasilkan 5" },
          { kind: "expr", expr: "tambah(-1, 1)", equals: 0, label: "tambah(-1, 1) menghasilkan 0" },
        ],
        hints: ["Kata ini berarti “kembalikan” dalam bahasa Inggris."], xp: 15,
      },
      {
        id: "js-scratch-genap", mode: "scratch", lang: "javascript", title: "Pengecek bilangan genap",
        brief: "Tulis fungsi `genap(n)` yang mengembalikan `true` jika n genap dan `false` jika ganjil.",
        starter: `// Tulis fungsi genap(n) di bawah ini\n`, solution: `function genap(n) {\n  return n % 2 === 0;\n}`,
        mark: [], checks: [
          { kind: "expr", expr: "genap(4)", equals: true, label: "genap(4) menghasilkan true" },
          { kind: "expr", expr: "genap(7)", equals: false, label: "genap(7) menghasilkan false" },
          { kind: "expr", expr: "genap(0)", equals: true, label: "genap(0) menghasilkan true" },
        ],
        hints: ["Bilangan genap habis dibagi 2.", "Operator `%` memberi sisa pembagian.", "Bandingkan `n % 2` dengan 0, lalu kembalikan hasilnya."], xp: 40,
      },
    ],
  },
  {
    id: "js-array", track: "frontend", lang: "javascript", level: "intermediate", minutes: 12,
    title: "Mengolah daftar data", summary: "push, filter, dan map pada array.",
    blocks: [
      { t: "p", text: "Array menyimpan banyak nilai secara berurutan. Posisi pertama bernomor 0." },
      { t: "code", lang: "javascript", code: `const harga = [5000, 12000, 8000];\n\nconst murah = harga.filter((h) => h < 10000);\nconst diskon = harga.map((h) => h * 0.9);\n\nconsole.log(murah);\nconsole.log(diskon);` },
      { t: "p", text: "`filter` memilih sebagian item. `map` mengubah setiap item. Keduanya membuat array baru dan membiarkan data asal utuh." },
      { t: "compare", lang: "javascript", bad: `harga[harga.length]`, good: `harga[harga.length - 1]`, why: "Karena mulai dari 0, item terakhir berada di panjang dikurangi satu." },
    ],
    troubles: [
      { message: "TypeError: Cannot read properties of undefined", meaning: "Kamu membaca isi dari sesuatu yang tidak ada.", cause: "Indeks melewati panjang array, atau data belum terisi.", fix: "Cetak array dan panjangnya sebelum baris yang error." },
      { message: "TypeError: data.map is not a function", meaning: "`data` bukan array.", cause: "Data berupa objek atau teks.", fix: "Cek dengan `Array.isArray(data)`." },
    ],
    exercises: [
      {
        id: "js-fill-filter", mode: "fill_blank", lang: "javascript", title: "Pilih tugas yang selesai",
        brief: "Isi nama method untuk mengambil tugas yang sudah selesai saja.",
        starter: `const tugas = [\n  { nama: "HTML", selesai: true },\n  { nama: "CSS", selesai: false },\n  { nama: "JS", selesai: true },\n];\nconst beres = tugas.___((t) => t.selesai);\nconsole.log(beres.length);`,
        solution: `const tugas = [\n  { nama: "HTML", selesai: true },\n  { nama: "CSS", selesai: false },\n  { nama: "JS", selesai: true },\n];\nconst beres = tugas.filter((t) => t.selesai);\nconsole.log(beres.length);`,
        mark: [6], checks: [{ kind: "console", lines: ["2"] }],
        hints: ["Method ini menyaring item."], xp: 20,
      },
      {
        id: "js-fix-indeks", mode: "fix_bug", lang: "javascript", title: "Item terakhir hilang",
        brief: "Fungsi harus mengembalikan item terakhir, tetapi hasilnya undefined.",
        starter: `function terakhir(daftar) {\n  return daftar[daftar.length];\n}`, solution: `function terakhir(daftar) {\n  return daftar[daftar.length - 1];\n}`,
        mark: [2], checks: [
          { kind: "expr", expr: `terakhir(["a", "b", "c"])`, equals: "c", label: "Item terakhir dari a, b, c adalah c" },
          { kind: "expr", expr: "terakhir([9])", equals: 9, label: "Berlaku juga untuk satu item" },
        ],
        hints: ["Array dengan 3 item punya indeks 0, 1, 2."], xp: 30,
      },
    ],
  },
];
