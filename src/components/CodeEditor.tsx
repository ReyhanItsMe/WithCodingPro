import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { indentUnit, syntaxHighlighting } from "@codemirror/language";
import { Compartment, EditorState, StateField, type Extension } from "@codemirror/state";
import { Decoration, EditorView, keymap, MatchDecorator, ViewPlugin, type DecorationSet, type ViewUpdate } from "@codemirror/view";
import { cursorCharLeft, cursorCharRight, indentWithTab, redo, undo } from "@codemirror/commands";
import { minimalSetup } from "codemirror";
import { lineNumbers, highlightActiveLine } from "@codemirror/view";
import { closeBrackets } from "@codemirror/autocomplete";
import { bracketMatching, indentOnInput } from "@codemirror/language";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Redo2, Undo2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { highlighter } from "../lib/highlight";
import { t } from "../lib/i18n";
import { playSfx } from "../lib/sfx";
import { useStore } from "../lib/store";
import { isTokenLang, tokenize, type TokenLang } from "../lib/tokens";
import type { Lang, Mode } from "../lib/types";

/** Bahasa tanpa parser CodeMirror memakai pewarna yang sama dengan blok kode di materi. */
const tokenPlugin = (lang: TokenLang) => {
  const paint = (view: EditorView) => Decoration.set(tokenize(view.state.doc.toString(), lang).filter((x) => x.cls).map((x) => Decoration.mark({ class: x.cls }).range(x.from, x.from + x.text.length)));
  return ViewPlugin.fromClass(
    class {
      decorations: DecorationSet;
      constructor(view: EditorView) { this.decorations = paint(view); }
      update(update: ViewUpdate) { if (update.docChanged) this.decorations = paint(update.view); }
    },
    { decorations: (plugin) => plugin.decorations },
  );
};
const languageFor = (lang: Lang): Extension => (isTokenLang(lang) ? tokenPlugin(lang) : lang === "html" ? html() : lang === "css" ? css() : javascript({ jsx: lang === "jsx" || lang === "tsx", typescript: lang === "tsx" }));

const blanks = new MatchDecorator({ regexp: /___/g, decoration: Decoration.mark({ class: "blank" }) });
const blankPlugin = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;
    constructor(view: EditorView) { this.decorations = blanks.createDeco(view); }
    update(update: ViewUpdate) { this.decorations = blanks.updateDeco(update, this.decorations); }
  },
  { decorations: (plugin) => plugin.decorations },
);

function missionLines(lines: number[], mode: Mode): Extension {
  return StateField.define<DecorationSet>({
    create: (state) =>
      Decoration.set(lines.filter((n) => n <= state.doc.lines).map((n) => Decoration.line({ class: `mark-${mode}` }).range(state.doc.line(n).from))),
    update: (deco, tr) => deco.map(tr.changes),
    provide: (field) => EditorView.decorations.from(field),
  });
}

const KEYS = ["{", "}", "(", ")", "[", "]", ";", "=", "<", ">", "/", '"', "'", "`", "!", "$", "&", "|", "+", "-", "*", "%", ":", ",", ".", "=>", "===", "Tab"];

interface Props {
  initial: string;
  lang: Lang;
  onChange: (code: string) => void;
  mark?: { lines: number[]; mode: Mode };
}

/** Editor tidak dikontrol: ganti `key` untuk memuat ulang isi awal. */
export function CodeEditor({ initial, lang, onChange, mark }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView>(null);
  const change = useRef(onChange);
  const size = useRef(new Compartment());
  const fontSize = useStore((s) => s.fontSize);
  const navHidden = useStore((s) => s.navHidden);
  const ligatures = useStore((s) => s.ligatures);
  useEffect(() => { change.current = onChange; });

  const start = useRef({ initial, lang, mark, fontSize });
  useEffect(() => {
    const cfg = start.current;
    const editor = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: cfg.initial,
        extensions: [
          minimalSetup, lineNumbers(), highlightActiveLine(), bracketMatching(), closeBrackets(), indentOnInput(),
          indentUnit.of("  "), keymap.of([indentWithTab]), languageFor(cfg.lang), syntaxHighlighting(highlighter), blankPlugin,
          cfg.mark ? missionLines(cfg.mark.lines, cfg.mark.mode) : [],
          size.current.of(EditorView.theme({ "&": { fontSize: `${cfg.fontSize}px` } })),
          EditorView.contentAttributes.of({ "aria-label": t("practice.code_label"), autocapitalize: "off", autocorrect: "off", spellcheck: "false" }),
          EditorView.updateListener.of((u) => { if (u.docChanged) change.current(u.state.doc.toString()); }),
        ],
      }),
    });
    view.current = editor;
    return () => editor.destroy();
  }, []);
  useEffect(() => {
    view.current?.dispatch({ effects: size.current.reconfigure(EditorView.theme({ "&": { fontSize: `${fontSize}px` } })) });
  }, [fontSize]);

  const press = (key: string) => {
    const editor = view.current;
    if (!editor) return;
    playSfx("click");
    editor.dispatch(editor.state.replaceSelection(key === "Tab" ? "  " : key), { scrollIntoView: true, userEvent: "input.type" });
    editor.focus();
  };
  const stepCursor = (dir: -1 | 1) => {
    const editor = view.current;
    if (!editor) return;
    playSfx("cursor");
    if (dir < 0) cursorCharLeft(editor);
    else cursorCharRight(editor);
    editor.focus();
  };
  // pointerdown dicegah agar keyboard HP tidak tertutup saat tombol ditekan.
  const hold = (event: React.PointerEvent | React.MouseEvent) => event.preventDefault();
  return (
    <div className={`relative flex min-h-0 min-w-0 flex-1 flex-col bg-editor ${ligatures ? "" : "no-liga"}`}>
      <div ref={host} className="code-host flex-1" />
      <button className="icon-btn absolute right-2 bottom-16 z-10 bg-surface/90 shadow lg:bottom-3" aria-label={t(navHidden ? "nav.show" : "nav.hide")} onClick={() => { playSfx("click"); useStore.getState().set({ navHidden: !navHidden }); }}>
        {navHidden ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>
      <div role="toolbar" aria-label={t("practice.keys")} className="scroll-x flex-none gap-1! border-t border-raised bg-surface p-1 lg:hidden" onMouseDown={hold} onPointerDown={hold}>
        <button className="icon-btn" aria-label={t("practice.cursor_left")} onClick={() => stepCursor(-1)}><ChevronLeft size={20} /></button>
        <button className="icon-btn" aria-label={t("practice.cursor_right")} onClick={() => stepCursor(1)}><ChevronRight size={20} /></button>
        <span aria-hidden className="my-2 w-px flex-none bg-raised" />
        <button className="icon-btn" aria-label={t("practice.undo")} onClick={() => { if (view.current) { playSfx("click"); undo(view.current); } }}><Undo2 size={18} /></button>
        <button className="icon-btn" aria-label={t("practice.redo")} onClick={() => { if (view.current) { playSfx("click"); redo(view.current); } }}><Redo2 size={18} /></button>
        {KEYS.map((key) => (
          <button key={key} onClick={() => press(key)} className="h-11 min-w-11 flex-none rounded-lg bg-raised px-3 font-mono text-[15px] active:bg-line">{key}</button>
        ))}
      </div>
    </div>
  );
}
