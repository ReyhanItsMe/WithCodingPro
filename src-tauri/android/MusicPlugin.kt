package com.withcodingpro.app

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.provider.DocumentsContract
import androidx.activity.result.ActivityResult
import app.tauri.annotation.ActivityCallback
import app.tauri.annotation.Command
import app.tauri.annotation.InvokeArg
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.JSArray
import app.tauri.plugin.JSObject
import app.tauri.plugin.Plugin

@InvokeArg
class UriArgs {
  lateinit var uri: String
}

/**
 * Membaca lagu langsung dari folder yang dipilih pengguna lewat pemilih folder Android.
 * Tidak memerlukan izin penyimpanan dan tidak menyalin file.
 */
@TauriPlugin
class MusicPlugin(private val activity: Activity) : Plugin(activity) {
  private val resolver get() = activity.contentResolver

  @Command
  fun pickFolder(invoke: Invoke) {
    val intent = Intent(Intent.ACTION_OPEN_DOCUMENT_TREE)
    intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION)
    // Buka pemilih di folder Music penyimpanan internal.
    intent.putExtra(
      DocumentsContract.EXTRA_INITIAL_URI,
      DocumentsContract.buildDocumentUri("com.android.externalstorage.documents", "primary:Music")
    )
    try {
      startActivityForResult(invoke, intent, "folderPicked")
    } catch (ex: Exception) {
      invoke.reject(ex.message ?: "Pemilih folder tidak tersedia")
    }
  }

  @ActivityCallback
  fun folderPicked(invoke: Invoke, result: ActivityResult) {
    val uri = result.data?.data
    if (result.resultCode != Activity.RESULT_OK || uri == null) {
      invoke.resolve(JSObject())
      return
    }
    try {
      resolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
      // Hanya folder terakhir yang tetap bisa diakses.
      for (old in resolver.persistedUriPermissions) {
        if (old.uri != uri) resolver.releasePersistableUriPermission(old.uri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
      }
      val id = DocumentsContract.getTreeDocumentId(uri)
      val label = if (id.startsWith("primary:")) "0/" + id.removePrefix("primary:") else id.substringAfter(':', id)
      val folder = JSObject()
      folder.put("id", uri.toString())
      folder.put("label", label)
      val response = JSObject()
      response.put("folder", folder)
      invoke.resolve(response)
    } catch (ex: Exception) {
      invoke.reject(ex.message ?: "Folder tidak bisa dibuka")
    }
  }

  @Command
  fun scan(invoke: Invoke) {
    val tree = Uri.parse(invoke.parseArgs(UriArgs::class.java).uri)
    Thread {
      try {
        val tracks = JSArray()
        walk(tree, DocumentsContract.getTreeDocumentId(tree), 0, tracks)
        val response = JSObject()
        response.put("tracks", tracks)
        invoke.resolve(response)
      } catch (ex: Exception) {
        invoke.reject(ex.message ?: "Folder tidak bisa dibaca")
      }
    }.start()
  }

  private fun walk(tree: Uri, parent: String, depth: Int, out: JSArray) {
    val folders = ArrayList<String>()
    val columns = arrayOf(
      DocumentsContract.Document.COLUMN_DOCUMENT_ID,
      DocumentsContract.Document.COLUMN_DISPLAY_NAME,
      DocumentsContract.Document.COLUMN_MIME_TYPE
    )
    resolver.query(DocumentsContract.buildChildDocumentsUriUsingTree(tree, parent), columns, null, null, null)?.use { row ->
      while (row.moveToNext() && out.length() < MAX_TRACKS) {
        val id = row.getString(0) ?: continue
        val name = row.getString(1) ?: continue
        if (row.getString(2) == DocumentsContract.Document.MIME_TYPE_DIR) {
          folders.add(id)
        } else if (name.substringAfterLast('.', "").lowercase() in EXTENSIONS) {
          val track = JSObject()
          track.put("id", DocumentsContract.buildDocumentUriUsingTree(tree, id).toString())
          track.put("name", name)
          out.put(track)
        }
      }
    }
    if (depth < MAX_DEPTH) for (id in folders) walk(tree, id, depth + 1, out)
  }

  /** Menyerahkan file descriptor ke Rust. Rust yang menutupnya setelah selesai membaca. */
  @Command
  fun open(invoke: Invoke) {
    val uri = Uri.parse(invoke.parseArgs(UriArgs::class.java).uri)
    Thread {
      try {
        val file = resolver.openFileDescriptor(uri, "r") ?: throw IllegalStateException("File tidak bisa dibuka")
        val response = JSObject()
        response.put("fd", file.detachFd())
        invoke.resolve(response)
      } catch (ex: Exception) {
        invoke.reject(ex.message ?: "File tidak bisa dibuka")
      }
    }.start()
  }

  companion object {
    private const val MAX_TRACKS = 2000
    private const val MAX_DEPTH = 3
    private val EXTENSIONS = setOf("mp3", "m4a", "ogg", "wav")
  }
}
