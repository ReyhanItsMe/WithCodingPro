import { readLessons } from "../js/kit";

const MDN = "https://developer.mozilla.org/en-US/docs/";
/** Kunci, judul, lalu alamat. Alamat tanpa `https` ada di MDN. */
const LIST = `
html-ref | MDN: HTML | Web/HTML
css-ref | MDN: CSS | Web/CSS
js-guide | MDN: JavaScript Guide | Web/JavaScript/Guide
details | MDN: <details> | Web/HTML/Reference/Elements/details
interpolate | MDN: interpolate-size | Web/CSS/Reference/Properties/interpolate-size
script | MDN: <script> | Web/HTML/Reference/Elements/script
modules | MDN: JavaScript modules | Web/JavaScript/Guide/Modules
import | MDN: import | Web/JavaScript/Reference/Statements/import
cors | MDN: CORS request not HTTP | Web/HTTP/Guides/CORS/Errors/CORSRequestNotHttp
custom-prop | MDN: Custom properties | Web/CSS/Guides/Cascading_variables/Using_custom_properties
grid | MDN: Grid layout | Web/CSS/Guides/Grid_layout
flex | MDN: Flexible box layout | Web/CSS/Guides/Flexible_box_layout
clamp | MDN: clamp() | Web/CSS/Reference/Values/clamp
create | MDN: createElement() | Web/API/Document/createElement
create-ns | MDN: createElementNS() | Web/API/Document/createElementNS
template | MDN: <template> | Web/HTML/Reference/Elements/template
dataset | MDN: dataset | Web/API/HTMLElement/dataset
mdn-dom | MDN: Document Object Model | Web/API/Document_Object_Model
mdn-text | MDN: textContent | Web/API/Node/textContent
mdn-fetch | MDN: Fetch API | Web/API/Fetch_API
replace | MDN: replaceChildren() | Web/API/Element/replaceChildren
role-status | MDN: status role | Web/Accessibility/ARIA/Reference/Roles/status_role
nav | MDN: <nav> | Web/HTML/Reference/Elements/nav
aria-expanded | MDN: aria-expanded | Web/Accessibility/ARIA/Reference/Attributes/aria-expanded
media | MDN: Using media queries | Web/CSS/Guides/Media_queries/Using
role-tab | MDN: tab role | Web/Accessibility/ARIA/Reference/Roles/tab_role
key-event | MDN: KeyboardEvent.key | Web/API/KeyboardEvent/key
dialog | MDN: <dialog> | Web/HTML/Reference/Elements/dialog
showmodal | MDN: showModal() | Web/API/HTMLDialogElement/showModal
dialog-close | MDN: returnValue | Web/API/HTMLDialogElement/returnValue
popover | MDN: popover attribute | Web/HTML/Reference/Global_attributes/popover
popover-api | MDN: Popover API | Web/API/Popover_API
anchor | MDN: Anchor positioning | Web/CSS/Guides/Anchor_positioning
aria-live | MDN: ARIA live regions | Web/Accessibility/ARIA/Guides/Live_regions
set-timeout | MDN: setTimeout() | Web/API/Window/setTimeout
clear-timeout | MDN: clearTimeout() | Web/API/Window/clearTimeout
scroll-snap | MDN: Scroll snap | Web/CSS/Guides/Scroll_snap
scrollby | MDN: scrollBy() | Web/API/Element/scrollBy
table | MDN: <table> | Web/HTML/Reference/Elements/table
aria-sort | MDN: aria-sort | Web/Accessibility/ARIA/Reference/Attributes/aria-sort
localecompare | MDN: localeCompare() | Web/JavaScript/Reference/Global_Objects/String/localeCompare
datalist | MDN: <datalist> | Web/HTML/Reference/Elements/datalist
constraint | MDN: Constraint validation | Web/HTML/Guides/Constraint_validation
validity | MDN: ValidityState | Web/API/ValidityState
aria-describedby | MDN: aria-describedby | Web/Accessibility/ARIA/Reference/Attributes/aria-describedby
fieldset | MDN: <fieldset> | Web/HTML/Reference/Elements/fieldset
formdata | MDN: FormData | Web/API/FormData
using-fetch | MDN: Using the Fetch API | Web/API/Fetch_API/Using_Fetch
response-ok | MDN: Response.ok | Web/API/Response/ok
aria-busy | MDN: aria-busy | Web/Accessibility/ARIA/Reference/Attributes/aria-busy
file-input | MDN: <input type="file"> | Web/HTML/Reference/Elements/input/file
object-url | MDN: createObjectURL() | Web/API/URL/createObjectURL_static
dnd | MDN: Drag and Drop API | Web/API/HTML_Drag_and_Drop_API
file-api | MDN: Using files | Web/API/File_API/Using_files_from_web_applications
urlsearchparams | MDN: URLSearchParams | Web/API/URLSearchParams
history | MDN: History API | Web/API/History_API
popstate | MDN: popstate | Web/API/Window/popstate_event
urlpattern | MDN: URL Pattern API | Web/API/URL_Pattern_API
anchor-el | MDN: <a> | Web/HTML/Reference/Elements/a
promise | MDN: Using promises | Web/JavaScript/Guide/Using_promises
intersection | MDN: Intersection Observer | Web/API/Intersection_Observer_API
append | MDN: append() | Web/API/Element/append
color-scheme | MDN: color-scheme | Web/CSS/Reference/Properties/color-scheme
light-dark | MDN: light-dark() | Web/CSS/Reference/Values/color_value/light-dark
prefers-scheme | MDN: prefers-color-scheme | Web/CSS/Reference/At-rules/@media/prefers-color-scheme
theme-color | MDN: theme-color | Web/HTML/Reference/Elements/meta/name/theme-color
starting-style | MDN: @starting-style | Web/CSS/Reference/At-rules/@starting-style
view-transition | MDN: View Transition API | Web/API/View_Transition_API
waapi | MDN: Web Animations API | Web/API/Web_Animations_API
reduced-motion | MDN: prefers-reduced-motion | Web/CSS/Reference/At-rules/@media/prefers-reduced-motion
img | MDN: <img> | Web/HTML/Reference/Elements/img
srcset | MDN: Responsive images | Web/HTML/Guides/Responsive_images
picture | MDN: <picture> | Web/HTML/Reference/Elements/picture
aspect | MDN: object-fit | Web/CSS/Reference/Properties/object-fit
aria-label | MDN: aria-label | Web/Accessibility/ARIA/Reference/Attributes/aria-label
focus-visible | MDN: :focus-visible | Web/CSS/Reference/Selectors/:focus-visible
inert | MDN: inert | Web/HTML/Reference/Global_attributes/inert
preload | MDN: Preload | Web/HTML/Reference/Attributes/rel/preload
content-vis | MDN: content-visibility | Web/CSS/Reference/Properties/content-visibility
manifest | MDN: Web application manifest | Web/Progressive_web_apps/Manifest
sw | MDN: Service Worker API | Web/API/Service_Worker_API
sw-use | MDN: Using service workers | Web/API/Service_Worker_API/Using_Service_Workers
pwa | MDN: Progressive web apps | Web/Progressive_web_apps
csp | MDN: Content Security Policy | Web/HTTP/Guides/CSP
intl-number | MDN: Intl.NumberFormat | Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat
storage | MDN: Web Storage API | Web/API/Web_Storage_API
svg | MDN: SVG | Web/SVG
svg-text | MDN: SVG <text> | Web/SVG/Reference/Element/text
webdev-inp | web.dev: INP | https://web.dev/articles/inp
lcp | web.dev: LCP | https://web.dev/articles/lcp
cls | web.dev: CLS | https://web.dev/articles/cls
vitals | web.dev: Web Vitals | https://web.dev/articles/vitals
apg-disclosure | W3C APG: Disclosure navigation | https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/
apg-tabs | W3C APG: Tabs | https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
apg-dialog | W3C APG: Dialog | https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
apg-carousel | W3C APG: Carousel | https://www.w3.org/WAI/ARIA/apg/patterns/carousel/
apg-combobox | W3C APG: Combobox | https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
wcag | W3C: WCAG 2.2 | https://www.w3.org/TR/WCAG22/
wcag-drag | W3C: Dragging movements | https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html
vite | Vite: Getting started | https://vite.dev/guide/
vite-deploy | Vite: Deploying a static site | https://vite.dev/guide/static-deploy.html
playwright-start | Playwright: Installation | https://playwright.dev/docs/intro
playwright-loc | Playwright: Locators | https://playwright.dev/docs/locators
node-test | Node.js: Test runner | https://nodejs.org/api/test.html
gh-pages | GitHub: Pages quickstart | https://docs.github.com/en/pages/quickstart
cf-pages | Cloudflare: Static assets | https://developers.cloudflare.com/workers/static-assets/
netlify | Netlify: Deploy | https://docs.netlify.com/deploy/create-deploys/
`;
const SOURCES = Object.fromEntries(LIST.trim().split("\n").map((line) => {
  const [key, label, path] = line.split(" | ");
  return [key, { label, url: path.startsWith("https") ? path : MDN + path }];
}));

const files = import.meta.glob<string>("./*.md", { query: "?raw", import: "default", eager: true });
/** Nama file menentukan urutan belajar. */
export const frontendLessons = Object.keys(files).sort().flatMap((name) => readLessons(files[name], { track: "frontend", lang: "javascript", level: /0[1-3]/.test(name) ? "beginner" : "intermediate", category: "frontend" }, SOURCES));
