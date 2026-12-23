import type { Lesson } from "../../src/lib/types";

export const backendLessons: Lesson[] = [
  {
    id: "be-json", track: "backend", lang: "javascript", level: "beginner", minutes: 9,
    title: "Bertukar data dengan JSON", summary: "Mengubah teks menjadi data dan sebaliknya.",
    blocks: [
      { t: "p", text: "Server dan aplikasi bertukar data sebagai teks. JSON adalah format teks yang paling umum dipakai." },
      { t: "code", lang: "json", code: `{\n  "nama": "Rani",\n  "level": 2,\n  "aktif": true\n}` },
      { t: "p", text: "`JSON.parse` mengubah teks menjadi objek. `JSON.stringify` melakukan kebalikannya." },
      { t: "compare", lang: "json", bad: `{ 'nama': 'Rani', }`, good: `{ "nama": "Rani" }`, why: "JSON hanya menerima kutip dua dan tidak mengizinkan koma di akhir." },
    ],
    troubles: [
      { message: "SyntaxError: Expected property name or '}' in JSON", meaning: "Teks itu bukan JSON yang sah.", cause: "Memakai kutip satu, atau ada koma setelah item terakhir.", fix: "Pakai kutip dua dan hapus koma terakhir." },
    ],
    exercises: [
      {
        id: "be-fix-json", mode: "fix_bug", lang: "javascript", title: "JSON yang ditolak",
        brief: "Perbaiki teks JSON agar bisa dibaca.",
        starter: `const teks = '{"nama": "Rani", "level": 2,}';\nconst user = JSON.parse(teks);\nconsole.log(user.nama);`,
        solution: `const teks = '{"nama": "Rani", "level": 2}';\nconst user = JSON.parse(teks);\nconsole.log(user.nama);`,
        mark: [1], checks: [{ kind: "console", lines: ["Rani"] }, { kind: "source", pattern: "JSON\\.parse", label: "Data tetap dibaca lewat JSON.parse" }],
        hints: ["Perhatikan karakter tepat sebelum kurung tutup."], xp: 20,
      },
      {
        id: "be-fill-stringify", mode: "fill_blank", lang: "javascript", title: "Siapkan data untuk dikirim",
        brief: "Isi method yang mengubah objek menjadi teks JSON.",
        starter: `const data = { id: 7 };\nconst kirim = JSON.___(data);\nconsole.log(kirim);`,
        solution: `const data = { id: 7 };\nconst kirim = JSON.stringify(data);\nconsole.log(kirim);`,
        mark: [2], checks: [{ kind: "console", lines: ['{"id":7}'] }],
        hints: ["Teks dalam pemrograman disebut string."], xp: 15,
      },
    ],
  },
  {
    id: "be-validasi", track: "backend", lang: "javascript", level: "beginner", minutes: 10,
    title: "Jangan percaya input", summary: "Memeriksa data sebelum diproses.",
    blocks: [
      { t: "p", text: "Siapa pun bisa mengirim data apa pun ke server. Karena itu server harus memeriksa sendiri, walaupun formulir di aplikasi sudah memeriksanya." },
      { t: "code", lang: "javascript", code: `function cekNama(nama) {\n  if (typeof nama !== "string") return "Nama harus teks";\n  if (nama.trim() === "") return "Nama wajib diisi";\n  return null;\n}` },
      { t: "p", text: "`trim()` membuang spasi di awal dan akhir, sehingga nama yang isinya hanya spasi tetap ditolak." },
      { t: "compare", lang: "javascript", bad: `"Terjadi kesalahan"`, good: `"Umur harus angka 13 atau lebih"`, why: "Pesan yang jelas memberi tahu pengguna apa yang perlu diperbaiki." },
    ],
    troubles: [
      { message: "TypeError: nama.trim is not a function", meaning: "`nama` bukan teks.", cause: "Klien mengirim angka, objek, atau null.", fix: "Periksa `typeof` sebelum memanggil method milik teks." },
    ],
    exercises: [
      {
        id: "be-ganti-dan", mode: "replace_code", lang: "javascript", title: "Email dan sandi wajib ada",
        brief: "Login hanya boleh lanjut jika keduanya terisi. Ganti operator yang salah.",
        starter: `function bolehLogin(email, sandi) {\n  return email !== "" || sandi !== "";\n}`, solution: `function bolehLogin(email, sandi) {\n  return email !== "" && sandi !== "";\n}`,
        mark: [2], checks: [
          { kind: "expr", expr: `bolehLogin("a@b.id", "rahasia")`, equals: true, label: "Keduanya terisi: boleh" },
          { kind: "expr", expr: `bolehLogin("a@b.id", "")`, equals: false, label: "Sandi kosong: ditolak" },
          { kind: "expr", expr: `bolehLogin("", "rahasia")`, equals: false, label: "Email kosong: ditolak" },
        ],
        hints: ["`||` berarti “atau”.", "Kamu butuh operator “dan”."], xp: 20,
      },
      {
        id: "be-hapus-log", mode: "delete_code", lang: "javascript", title: "Sandi bocor ke log",
        brief: "Hapus baris yang mencatat kata sandi pengguna.",
        starter: `function daftar(user) {\n  console.log("Daftar:", user.email);\n  console.log("Sandi:", user.sandi);\n  return { ok: true };\n}\ndaftar({ email: "a@b.id", sandi: "rahasia" });`,
        solution: `function daftar(user) {\n  console.log("Daftar:", user.email);\n  return { ok: true };\n}\ndaftar({ email: "a@b.id", sandi: "rahasia" });`,
        mark: [3], checks: [{ kind: "console", lines: ["Daftar: a@b.id"] }],
        hints: ["Log sering dibaca banyak orang. Data apa yang tidak boleh ada di sana?"], xp: 20,
      },
    ],
  },
  {
    id: "be-request", track: "backend", lang: "javascript", level: "intermediate", minutes: 12,
    title: "Menjawab request", summary: "Method, path, dan kode status.",
    blocks: [
      { t: "p", text: "Request membawa method dan path, misalnya `GET /catatan`. Server mencocokkannya, lalu membalas dengan kode status dan isi." },
      { t: "code", lang: "javascript", code: `function tangani(req) {\n  if (req.method === "GET" && req.path === "/catatan") {\n    return { status: 200, body: [] };\n  }\n  return { status: 404, body: "Tidak ditemukan" };\n}` },
      { t: "h", text: "Kode yang sering dipakai" },
      { t: "p", text: "`200` berhasil, `201` data baru dibuat, `400` input salah, `404` tidak ditemukan, `500` server bermasalah." },
      { t: "p", text: "Contoh ini memakai fungsi biasa supaya bisa dijalankan offline. Framework server memakai alur yang sama." },
    ],
    troubles: [
      { message: "404 Not Found", meaning: "Server hidup, tetapi path itu tidak ada.", cause: "Path salah eja atau method tidak cocok.", fix: "Bandingkan method dan path request dengan rute yang terdaftar." },
      { message: "500 Internal Server Error", meaning: "Kode server gagal saat memproses request.", cause: "Ada error yang tidak ditangani.", fix: "Baca log server. Penyebabnya tidak dikirim ke klien." },
    ],
    exercises: [
      {
        id: "be-fix-status", mode: "fix_bug", lang: "javascript", title: "Gagal tetapi mengaku berhasil",
        brief: "Rute yang tidak dikenal harus dibalas dengan status tidak ditemukan.",
        starter: `function tangani(req) {\n  if (req.path === "/catatan") {\n    return { status: 200 };\n  }\n  return { status: 200 };\n}`,
        solution: `function tangani(req) {\n  if (req.path === "/catatan") {\n    return { status: 200 };\n  }\n  return { status: 404 };\n}`,
        mark: [5], checks: [
          { kind: "expr", expr: `tangani({ path: "/catatan" }).status`, equals: 200, label: "/catatan dibalas 200" },
          { kind: "expr", expr: `tangani({ path: "/xyz" }).status`, equals: 404, label: "/xyz dibalas 404" },
        ],
        hints: ["Kode untuk “tidak ditemukan” diawali angka 4."], xp: 25,
      },
      {
        id: "be-scratch-buat", mode: "scratch", lang: "javascript", title: "Buat catatan baru",
        brief: "Tulis `buat(judul)`. Jika judul kosong, kembalikan `{ status: 400 }`. Selain itu kembalikan `{ status: 201, judul: judul }`.",
        starter: `// Tulis fungsi buat(judul) di bawah ini\n`, solution: `function buat(judul) {\n  if (judul === "") {\n    return { status: 400 };\n  }\n  return { status: 201, judul: judul };\n}`,
        mark: [], checks: [
          { kind: "expr", expr: `buat("")`, equals: { status: 400 }, label: "Judul kosong dibalas 400" },
          { kind: "expr", expr: `buat("Belajar")`, equals: { status: 201, judul: "Belajar" }, label: "Judul terisi dibalas 201 beserta judulnya" },
        ],
        hints: ["Tangani kasus gagal lebih dulu dengan if.", "Setelah `return` di dalam if, sisanya adalah kasus berhasil."], xp: 45,
      },
    ],
  },
];
