"use client";

import * as React from "react";
import { EditorState } from "@codemirror/state";
import {
  EditorView,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  placeholder as placeholderExt,
  drawSelection,
} from "@codemirror/view";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import {
  syntaxHighlighting,
  HighlightStyle,
  bracketMatching,
  foldGutter,
  indentOnInput,
} from "@codemirror/language";
import { searchKeymap, highlightSelectionMatches } from "@codemirror/search";
import { json } from "@codemirror/lang-json";
import { tags as t } from "@lezer/highlight";
import { cn } from "@/src/lib/utils";

/**
 * Mindbowser-themed CodeMirror 6 surface. Colours come from the app's CSS
 * variables, so the editor follows the dark/light theme automatically. Pure
 * JS — no web workers, no eval, no network — so it stays fully CSP-compatible
 * (connect-src 'none', no 'unsafe-eval' needed). Loads client-side only.
 */
const mbTheme = EditorView.theme({
  "&": {
    backgroundColor: "transparent",
    color: "rgb(var(--foreground))",
    fontSize: "13px",
    height: "100%",
  },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": {
    fontFamily: "'JetBrains Mono Variable', ui-monospace, SFMono-Regular, monospace",
    lineHeight: "1.65",
  },
  ".cm-content": { padding: "12px 4px" },
  ".cm-gutters": {
    backgroundColor: "transparent",
    color: "rgb(var(--muted-foreground) / 0.55)",
    border: "none",
  },
  ".cm-lineNumbers .cm-gutterElement": { padding: "0 8px 0 12px" },
  ".cm-foldGutter .cm-gutterElement": { color: "rgb(var(--muted-foreground) / 0.6)" },
  ".cm-activeLine": { backgroundColor: "rgb(var(--foreground) / 0.035)" },
  ".cm-activeLineGutter": {
    backgroundColor: "transparent",
    color: "rgb(var(--foreground) / 0.85)",
  },
  ".cm-cursor, .cm-dropCursor": { borderLeftColor: "rgb(var(--accent))" },
  ".cm-selectionBackground, .cm-content ::selection": {
    backgroundColor: "rgb(var(--accent) / 0.22)",
  },
  "&.cm-focused .cm-selectionBackground": { backgroundColor: "rgb(var(--accent) / 0.28)" },
  ".cm-matchingBracket": {
    backgroundColor: "rgb(var(--accent) / 0.18)",
    outline: "1px solid rgb(var(--accent) / 0.4)",
  },
  ".cm-selectionMatch": { backgroundColor: "rgb(var(--brand-purple) / 0.18)" },
  ".cm-placeholder": { color: "rgb(var(--muted-foreground) / 0.65)" },
});

const mbHighlight = HighlightStyle.define([
  { tag: t.string, color: "rgb(var(--accent))" },
  { tag: [t.number, t.bool, t.null], color: "#9F70D7" },
  { tag: [t.propertyName], color: "rgb(var(--foreground) / 0.78)" },
  { tag: [t.keyword], color: "#9F70D7" },
  { tag: [t.punctuation, t.brace, t.bracket, t.separator], color: "rgb(var(--muted-foreground))" },
  { tag: t.invalid, color: "rgb(var(--destructive))" },
]);

export interface CodeEditorProps {
  value: string;
  onChange?: (value: string) => void;
  language?: "json" | "text";
  readOnly?: boolean;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}

export function CodeEditor({
  value,
  onChange,
  language = "text",
  readOnly = false,
  placeholder,
  className,
  ariaLabel,
}: CodeEditorProps) {
  const host = React.useRef<HTMLDivElement>(null);
  const view = React.useRef<EditorView | null>(null);
  // Keep onChange current without re-creating the editor.
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;

  React.useEffect(() => {
    if (!host.current) return;
    const extensions = [
      lineNumbers(),
      highlightActiveLine(),
      highlightActiveLineGutter(),
      drawSelection(),
      history(),
      bracketMatching(),
      indentOnInput(),
      highlightSelectionMatches(),
      keymap.of([...defaultKeymap, ...historyKeymap, ...searchKeymap]),
      EditorView.lineWrapping,
      syntaxHighlighting(mbHighlight),
      mbTheme,
      language === "json" ? [json(), foldGutter()] : [],
      placeholder ? placeholderExt(placeholder) : [],
      readOnly ? [EditorState.readOnly.of(true), EditorView.editable.of(false)] : [],
      EditorView.updateListener.of((u) => {
        if (u.docChanged) onChangeRef.current?.(u.state.doc.toString());
      }),
      EditorView.contentAttributes.of(ariaLabel ? { "aria-label": ariaLabel } : {}),
    ];

    const view_ = new EditorView({
      state: EditorState.create({ doc: value, extensions }),
      parent: host.current,
    });
    view.current = view_;
    return () => {
      view_.destroy();
      view.current = null;
    };
    // Re-create only when structural options change (not on every value tick).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, readOnly, placeholder, ariaLabel]);

  // Sync external value changes into the editor without clobbering the cursor.
  React.useEffect(() => {
    const v = view.current;
    if (!v) return;
    const current = v.state.doc.toString();
    if (value !== current) {
      v.dispatch({ changes: { from: 0, to: current.length, insert: value } });
    }
  }, [value]);

  return (
    <div
      ref={host}
      className={cn("h-full w-full overflow-auto text-left", className)}
    />
  );
}
