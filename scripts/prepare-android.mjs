// Menyesuaikan proyek hasil `tauri android init`: warna awal gelap, area aman layar, plugin musik, dan cleartext untuk preview localhost.
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const main = new URL("../src-tauri/gen/android/app/src/main/", import.meta.url);

writeFileSync(new URL("java/com/withcodingpro/app/MainActivity.kt", main), `package com.withcodingpro.app

import android.graphics.Color
import android.os.Bundle
import android.view.View
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

class MainActivity : TauriActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge(SystemBarStyle.dark(Color.TRANSPARENT), SystemBarStyle.dark(Color.TRANSPARENT))
    super.onCreate(savedInstanceState)
    // Ruang untuk status bar, navigasi, dan keyboard, sehingga tombol simbol tetap terlihat.
    val content = findViewById<View>(android.R.id.content)
    ViewCompat.setOnApplyWindowInsetsListener(content) { view, insets ->
      val area = insets.getInsets(
        WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout() or WindowInsetsCompat.Type.ime()
      )
      view.setPadding(area.left, area.top, area.right, area.bottom)
      WindowInsetsCompat.CONSUMED
    }
  }
}
`);

copyFileSync(new URL("../src-tauri/android/MusicPlugin.kt", import.meta.url), new URL("java/com/withcodingpro/app/MusicPlugin.kt", main));

let patched = 0;
const res = new URL("res/", main);
for (const dir of readdirSync(res).filter((name) => name.startsWith("values"))) {
  const file = new URL(`${dir}/themes.xml`, res);
  let xml;
  try {
    xml = readFileSync(file, "utf8");
  } catch {
    continue;
  }
  const item = '\n        <item name="android:windowBackground">#FF0E0E10</item>';
  const next = xml.replace(/<style\b[^>]*[^/]>/, (tag) => tag + item);
  if (next !== xml) patched += 1;
  writeFileSync(file, next);
}
if (patched === 0) throw new Error("themes.xml tidak ditemukan; templat Tauri mungkin berubah");

// Izinkan HTTP polos (cleartext) agar preview localhost halaman Coba Code bisa dimuat;
// Android memblokirnya secara default dengan ERR_CLEARTEXT_NOT_PERMITTED.
const manifestFile = new URL("AndroidManifest.xml", main);
const manifest = readFileSync(manifestFile, "utf8");
let cleartextPatched = false;
const manifestNext = manifest.replace(/<application\b[^>]*>/s, (tag) => {
  cleartextPatched = true;
  const stripped = tag
    .replace(/\s*android:usesCleartextTraffic="[^"]*"/, "")
    .replace(/\s*android:networkSecurityConfig="[^"]*"/, "");
  return stripped.replace(/\s*(\/)?>$/, (_match, slash) => ` android:usesCleartextTraffic="true"${slash ?? ""}>`);
});
if (!cleartextPatched) throw new Error("tag application tidak ditemukan di AndroidManifest.xml; templat Tauri mungkin berubah");
writeFileSync(manifestFile, manifestNext);

// Sabuk pengaman: bila templat membawa konfigurasi keamanan jaringan, izinkan cleartext di sana juga.
try {
  const nscFile = new URL("xml/network_security_config.xml", res);
  const nsc = readFileSync(nscFile, "utf8");
  writeFileSync(nscFile, nsc.replaceAll('cleartextTrafficPermitted="false"', 'cleartextTrafficPermitted="true"'));
} catch {
  // Tidak ada berkasnya, tidak masalah.
}
console.log(`MainActivity, MusicPlugin, ${patched} tema, dan cleartext manifest disesuaikan.`);
