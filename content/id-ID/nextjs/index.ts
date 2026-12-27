import { readLessons } from "../js/kit";

const next = (label: string, page: string) => S(`Next.js: ${label}`, `https://nextjs.org/docs/app/getting-started/${page}`);
const S = (label: string, url: string) => ({ label, url });

const SOURCES = {
  "nx-pasang": next("Installation", "installation"),
  "nx-halaman": next("Layouts and pages", "layouts-and-pages"),
  "nx-sc": next("Server and client components", "server-and-client-components"),
  "nx-data": next("Fetching data", "fetching-data"),
  "nx-ubah": next("Mutating data", "mutating-data"),
  "nx-cache": next("Caching", "caching"),
  "nx-segar": next("Revalidating", "revalidating"),
  "nx-rute": next("Route handlers", "route-handlers"),
  "nx-galat": next("Error handling", "error-handling"),
  "nx-meta": next("Metadata", "metadata-and-og-images"),
  "nx-stream": S("Next.js: Streaming", "https://nextjs.org/docs/app/guides/streaming"),
  "nx-grup": S("Next.js: Route groups", "https://nextjs.org/docs/app/api-reference/file-conventions/route-groups"),
  "nx-konvensi": S("Next.js: File conventions", "https://nextjs.org/docs/app/api-reference/file-conventions/page"),
  "nx-dinamis": S("Next.js: Dynamic routes", "https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes"),
  "nx-proxy": next("Proxy", "proxy"),
  "nx-paralel": S("Next.js: Parallel routes", "https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes"),
  "nx-intersepsi": S("Next.js: Intercepting routes", "https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes"),
  "nx-gambar": S("Next.js: Images", "https://nextjs.org/docs/app/getting-started/images"),
  "nx-font": next("Fonts", "fonts"),
  "nx-peta": S("Next.js: sitemap.xml", "https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap"),
  "nx-cookie": S("Next.js: cookies", "https://nextjs.org/docs/app/api-reference/functions/cookies"),
  "nx-optimis": S("React: useOptimistic", "https://react.dev/reference/react/useOptimistic"),
  "nx-rilis": next("Deploying", "deploying"),
  "nx-aman": S("Next.js: Data security", "https://nextjs.org/docs/app/guides/data-security"),
};

const files = import.meta.glob<string>("./*.md", { query: "?raw", import: "default", eager: true });
export const nextjsLessons = Object.keys(files).sort().flatMap((name) => readLessons(files[name], { track: "fullstack", lang: "tsx", level: "beginner", category: "nextjs" }, SOURCES));
