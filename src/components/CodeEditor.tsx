import { indentUnit, syntaxHighlighting } from "@codemirror/language";
import { Compartment, EditorState, StateField, type Extension } from "@codemirror/state";
import { Decoration, EditorView, keymap, MatchDecorator, ViewPlugin, type DecorationSet, type ViewUpdate } from "@codemirror/view";
import { indentWithTab, redo, undo } from "@codemirror/commands";
import { minimalSetup } from "codemirror";
import { lineNumbers, highlightActiveLine } from "@codemirror/view";
import { closeBrackets } from "@codemirror/autocomplete";
import { bracketMatching, indentOnInput } from "@codemirror/language";
import { Redo2, Undo2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { highlighter, languageFor } from "../lib/highlight";
import { t } from "../lib/i18n";
import { useStore } from "../lib/store";
import type { Lang, Mode } from "../lib/types";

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

const KEYS = ["{", "}", "(", ")", "[", "]", ";", "=", "<", ">", "/", '"', "'", "`", "!", "&", "|", "+", "-", "*", "%", ":", ",", ".", "=>", "===", "Tab"];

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
    editor.dispatch(editor.state.replaceSelection(key === "Tab" ? "  " : key), { scrollIntoView: true, userEvent: "input.type" });
    editor.focus();
  };
  // pointerdown dicegah agar keyboard HP tidak tertutup saat tombol ditekan.
  const hold = (event: React.PointerEvent | React.MouseEvent) => event.preventDefault();
  return (
    <div className={`flex min-h-0 flex-1 flex-col bg-editor ${ligatures ? "" : "no-liga"}`}>
      <div ref={host} className="code-host flex-1" />
      <div role="toolbar" aria-label={t("practice.keys")} className="scroll-x flex-none gap-1! border-t border-raised bg-surface p-1 lg:hidden" onMouseDown={hold}>
        <button className="icon-btn" aria-label="Undo" onClick={() => view.current && undo(view.current)}><Undo2 size={18} /></button>
        <button className="icon-btn" aria-label="Redo" onClick={() => view.current && redo(view.current)}><Redo2 size={18} /></button>
        {KEYS.map((key) => (
          <button key={key} onClick={() => press(key)} className="h-11 min-w-11 flex-none rounded-lg bg-raised px-3 font-mono text-[15px] active:bg-line">{key}</button>
        ))}
      </div>
    </div>
  );
}
