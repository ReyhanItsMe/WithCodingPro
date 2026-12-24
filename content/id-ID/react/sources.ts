type Source = { label: string; url: string };
const S = (label: string, url: string): Source => ({ label, url });
/** Kuncinya bagian terakhir alamat, misalnya `useState`. */
const pages = (site: string, base: string, list: Record<string, string>): Record<string, Source> => Object.fromEntries(Object.entries(list).flatMap(([folder, names]) => names.trim().split(/\s+/).map((name) => {
  const title = name.replace(/-/g, " ");
  return [name, S(`${site}: ${title[0] === "u" && /^use[A-Z]/.test(title) ? title : title[0].toUpperCase() + title.slice(1)}`, `${base}/${folder}${name}`)];
})));
const page = (site: string, base: string, list: Record<string, [string, string]>): Record<string, Source> => Object.fromEntries(Object.entries(list).map(([key, [label, path]]) => [key, S(`${site}: ${label}`, base + path)]));

export const SOURCES: Record<string, Source> = {
  ...pages("React", "https://react.dev", {
    "learn/": `installation build-a-react-app-from-scratch creating-a-react-app add-react-to-an-existing-project editor-setup your-first-component importing-and-exporting-components writing-markup-with-jsx javascript-in-jsx-with-curly-braces passing-props-to-a-component conditional-rendering rendering-lists keeping-components-pure understanding-your-ui-as-a-tree
      responding-to-events state-a-components-memory render-and-commit state-as-a-snapshot queueing-a-series-of-state-updates updating-objects-in-state updating-arrays-in-state reacting-to-input-with-state thinking-in-react choosing-the-state-structure sharing-state-between-components preserving-and-resetting-state extracting-state-logic-into-a-reducer passing-data-deeply-with-context scaling-up-with-reducer-and-context
      referencing-values-with-refs manipulating-the-dom-with-refs synchronizing-with-effects you-might-not-need-an-effect lifecycle-of-reactive-effects separating-events-from-effects removing-effect-dependencies reusing-logic-with-custom-hooks react-developer-tools typescript`,
    "learn/react-compiler/": "introduction",
    "reference/react/": "useState useReducer useContext createContext useRef useImperativeHandle useEffect useEffectEvent useLayoutEffect useId useSyncExternalStore useDebugValue useMemo useCallback useTransition useDeferredValue useActionState useOptimistic use memo lazy Suspense Activity ViewTransition StrictMode Fragment Profiler Component forwardRef",
    "reference/react-dom/": "createPortal preload",
    "reference/react-dom/components/": "common form input textarea select title link",
    "reference/react-dom/hooks/": "useFormStatus",
    "reference/react-dom/client/": "createRoot hydrateRoot",
    "reference/react-dom/server/": "renderToString renderToPipeableStream",
    "reference/rsc/": "server-components server-functions use-client",
    "reference/rules/": "components-and-hooks-must-be-pure rules-of-hooks",
    "reference/dev-tools/": "react-performance-tracks",
    "blog/2024/12/05/": "react-19",
    "blog/2025/10/01/": "react-19-2",
    "blog/2025/02/14/": "sunsetting-create-react-app",
    "blog/2025/12/03/": "critical-security-vulnerability-in-react-server-components",
    "blog/2026/09/09/": "react-19-3",
  }),
  ...page("React", "https://react.dev", { "rx-learn": ["Quick Start", "/learn"], versions: ["Versions", "/versions"], "compiler-install": ["React Compiler installation", "/learn/react-compiler/installation"], hooks: ["Built-in React Hooks", "/reference/react/hooks"], "hooks-lint": ["eslint-plugin-react-hooks", "/reference/eslint-plugin-react-hooks"] }),
  ...page("Vite", "https://vite.dev", { "vite-guide": ["Getting Started", "/guide/"], "vite-why": ["Why Vite", "/guide/why"], "vite-features": ["Features", "/guide/features"], "vite-prebundle": ["Dependency Pre-Bundling", "/guide/dep-pre-bundling"], "vite-config": ["Configuring Vite", "/config/"], "vite-server": ["Server Options", "/config/server-options"], "vite-shared": ["Shared Options", "/config/shared-options"], "vite-assets": ["Static Asset Handling", "/guide/assets"], "vite-env": ["Env Variables and Modes", "/guide/env-and-mode"], "vite-build": ["Building for Production", "/guide/build"], "vite-buildopt": ["Build Options", "/config/build-options"], "vite-deploy": ["Deploying a Static Site", "/guide/static-deploy"], "vite-cli": ["Command Line Interface", "/guide/cli"] }),
  "plugin-react": S("Vite: @vitejs/plugin-react", "https://github.com/vitejs/vite-plugin-react/tree/main/packages/plugin-react"),
  "why-bundlers": S("Rolldown: Why do we still need bundlers?", "https://rolldown.rs/in-depth/why-bundlers"),
  webpack: S("webpack: Concepts", "https://webpack.js.org/concepts/"),
  esbuild: S("esbuild: Getting Started", "https://esbuild.github.io/getting-started/"),
  parcel: S("Parcel: React", "https://parceljs.org/recipes/react/"),
  rsbuild: S("Rsbuild: React", "https://rsbuild.dev/guide/framework/react"),
  "node-npm": S("Node.js: An introduction to npm", "https://nodejs.org/learn/getting-started/an-introduction-to-the-npm-package-manager"),
  "node-browser": S("Node.js: Differences between Node.js and the browser", "https://nodejs.org/learn/getting-started/differences-between-nodejs-and-the-browser"),
  "npm-semver": S("npm: About semantic versioning", "https://docs.npmjs.com/about-semantic-versioning"),
  "npm-ci": S("npm: npm ci", "https://docs.npmjs.com/cli/commands/npm-ci"),
  "npm-audit": S("npm: npm audit", "https://docs.npmjs.com/cli/commands/npm-audit"),
  oxlint: S("Oxc: Oxlint", "https://oxc.rs/docs/guide/usage/linter.html"),
  "mdn-modul": S("MDN: JavaScript modules", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules"),
  "mdn-destruktur": S("MDN: Destructuring", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring"),
  "mdn-formdata": S("MDN: FormData", "https://developer.mozilla.org/en-US/docs/Web/API/FormData"),
  "mdn-dialog": S("MDN: dialog", "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog"),
  "mdn-aria": S("MDN: ARIA live regions", "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions"),
  "owasp-xss": S("OWASP: Cross Site Scripting Prevention", "https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html"),
  "tailwind-vite": S("Tailwind CSS: Installing with Vite", "https://tailwindcss.com/docs/installation/using-vite"),
  ...page("React Router", "https://reactrouter.com", { "rr-modes": ["Picking a Mode", "/start/modes"], "rr-install": ["Installation", "/start/declarative/installation"], "rr-routing": ["Routing", "/start/declarative/routing"], "rr-nav": ["Navigating", "/start/declarative/navigating"], "rr-url": ["URL Values", "/start/declarative/url-values"], "rr-data": ["Data Loading", "/start/data/data-loading"], "rr-actions": ["Actions", "/start/data/actions"], "rr-spa": ["Single Page App", "/how-to/spa"] }),
  ...page("Zustand", "https://zustand.docs.pmnd.rs", { zustand: ["Introduction", "/learn/getting-started/introduction"], "zustand-update": ["Updating state", "/learn/guides/updating-state"], "zustand-persist": ["persist", "/reference/middlewares/persist"] }),
  ...page("TanStack Query", "https://tanstack.com/query/latest/docs/framework/react", { "rq-start": ["Quick Start", "/quick-start"], "rq-defaults": ["Important Defaults", "/guides/important-defaults"], "rq-keys": ["Query Keys", "/guides/query-keys"], "rq-mutations": ["Mutations", "/guides/mutations"], "rq-invalidate": ["Query Invalidation", "/guides/query-invalidation"] }),
  rhf: S("React Hook Form: Get Started", "https://react-hook-form.com/get-started"),
  zod: S("Zod: Basic usage", "https://zod.dev/basics"),
  vitest: S("Vitest: Getting Started", "https://vitest.dev/guide/"),
  rtl: S("Testing Library: React", "https://testing-library.com/docs/react-testing-library/intro/"),
  "rtl-query": S("Testing Library: About Queries", "https://testing-library.com/docs/queries/about"),
  "rtl-user": S("Testing Library: user-event", "https://testing-library.com/docs/user-event/intro"),
  ...page("Next.js", "https://nextjs.org/docs/app", { "next-install": ["Installation", "/getting-started/installation"], "next-server": ["Server and Client Components", "/getting-started/server-and-client-components"], "next-layout": ["Layouts and Pages", "/getting-started/layouts-and-pages"], "next-fetch": ["Fetching Data", "/getting-started/fetching-data"], "next-mutate": ["Mutating Data", "/getting-started/mutating-data"] }),
};
