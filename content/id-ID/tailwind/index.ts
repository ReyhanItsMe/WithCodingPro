import { readLessons } from "../js/kit";

/** Halaman yang judulnya sama dengan alamatnya, yaitu nama properti CSS. */
const PROPERTIES = `
  accent-color align-items animation appearance aspect-ratio background-clip background-color background-image background-position background-size
  border-collapse border-color border-radius border-width box-shadow color color-scheme content cursor display field-sizing fill flex flex-basis flex-direction flex-grow flex-shrink flex-wrap font-family font-size font-variant-numeric font-weight forced-color-adjust gap grid-auto-flow grid-column
  grid-template-columns grid-template-rows height justify-content letter-spacing line-clamp line-height list-style-type margin mask-image max-width min-height mix-blend-mode object-fit object-position opacity order outline-style outline-width overflow overflow-wrap padding perspective place-items
  position rotate scale scroll-margin scroll-snap-align scroll-snap-type scrollbar-color scrollbar-width stroke text-align text-decoration-line text-overflow text-shadow text-underline-offset text-wrap transform-origin transition-behavior transition-duration transition-property transition-timing-function translate visibility white-space width z-index`;
const TITLES: Record<string, string> = {
  "adding-custom-styles": "Adding custom styles",
  "backdrop-filter-blur": "backdrop-filter: blur()",
  "colors": "Colors",
  "compatibility": "Compatibility",
  "dark-mode": "Dark mode",
  "detecting-classes-in-source-files": "Detecting classes in source files",
  "editor-setup": "Editor setup",
  "filter-blur": "filter: blur()",
  "filter-drop-shadow": "filter: drop-shadow()",
  "filter-grayscale": "filter: grayscale()",
  "functions-and-directives": "Functions and directives",
  "hover-focus-and-other-states": "Hover, focus, and other states",
  "installation/framework-guides/laravel/vite": "Install with Laravel",
  "installation/play-cdn": "Play CDN",
  "installation/tailwind-cli": "Installing with Tailwind CLI",
  "installation/using-postcss": "Installing with PostCSS",
  "installation/using-vite": "Installing with Vite",
  "preflight": "Preflight",
  "responsive-design": "Responsive design",
  "styling-with-utility-classes": "Styling with utility classes",
  "theme": "Theme variables",
  "top-right-bottom-left": "top / right / bottom / left",
  "upgrade-guide": "Upgrade guide",
};
const page = (name: string, title = name) => [name, { label: `Tailwind CSS: ${title}`, url: `https://tailwindcss.com/docs/${name}` }];
/** Kuncinya alamat dokumentasi, misalnya `dark-mode`. */
const SOURCES = Object.fromEntries([...PROPERTIES.trim().split(/\s+/).map((name) => page(name)), ...Object.entries(TITLES).map(([name, title]) => page(name, title))]);

const files = import.meta.glob<string>("./*.md", { query: "?raw", import: "default", eager: true });
/** Nama file menentukan urutan belajar. */
export const tailwindLessons = Object.keys(files).sort().flatMap((name) => readLessons(files[name], { track: "web", lang: "html", level: "beginner", category: "tailwind", lib: "tailwind" }, SOURCES));
