import { TopBar } from "../components/ui";
import { useStore } from "../lib/store";

/** Halaman localhost di dalam aplikasi: alamat hanya ditampilkan, tidak bisa diganti. */
export function LocalPreviewScreen({ id }: { id: string }) {
  const port = useStore((s) => s.previewPort);
  const decoded = decodeURIComponent(id || "index.html").replace(/^\/+/, "");
  const entry = decoded.split("/").every((p) => p !== ".." && p !== "") ? decoded : "index.html";
  const label = `localhost:${port}/${entry}`;
  return (
    <div className="flex h-full min-w-0 flex-col">
      <TopBar title={label} back="sandbox" replace />
      <iframe title={label} src={`http://127.0.0.1:${port}/${entry}`} sandbox="allow-scripts" className="min-h-0 w-full flex-1 bg-white" />
    </div>
  );
}
