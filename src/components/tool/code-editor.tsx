"use client";

import * as React from "react";
import Editor, { loader, type BeforeMount, type OnMount } from "@monaco-editor/react";
import type * as Monaco from "monaco-editor";
import { Loader2 } from "lucide-react";
import { useTheme } from "@/src/lib/store";
import { cn } from "@/src/lib/utils";

/**
 * Monaco editor, self-hosted and Mindbowser-themed.
 *
 * - SELF-HOSTED: the loader is pointed at same-origin static files copied to
 *   /monaco/vs by scripts/copy-monaco.mjs — Monaco never touches a CDN, so the
 *   "no external assets / connect-src 'none'" guarantee holds. Workers run
 *   from same-origin blobs (CSP adds only `worker-src 'self' blob:`; they make
 *   no network calls, so nothing leaves the device).
 * - THEMED: two themes (mb-dark / mb-light) match the brand palette and follow
 *   the app's theme toggle.
 *
 * Same props API as the surface it replaced, so tools need no changes.
 */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
loader.config({ paths: { vs: `${BASE}/monaco/vs` } });

let themesDefined = false;
function defineThemes(monaco: typeof Monaco) {
  if (themesDefined) return;
  themesDefined = true;

  monaco.editor.defineTheme("mb-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "", foreground: "F4F1FA" },
      { token: "string.key.json", foreground: "C4B5DC" },
      { token: "string.value.json", foreground: "44CCC2" },
      { token: "string", foreground: "44CCC2" },
      { token: "number", foreground: "9F70D7" },
      { token: "keyword", foreground: "9F70D7" },
      { token: "keyword.json", foreground: "9F70D7" },
      { token: "delimiter", foreground: "9A9A9A" },
      { token: "comment", foreground: "7B7B7B", fontStyle: "italic" },
    ],
    colors: {
      "editor.background": "#160B29",
      "editor.foreground": "#F4F1FA",
      "editorLineNumber.foreground": "#5B4B72",
      "editorLineNumber.activeForeground": "#B189E0",
      "editor.lineHighlightBackground": "#FFFFFF0A",
      "editor.lineHighlightBorder": "#00000000",
      "editor.selectionBackground": "#38B8B33D",
      "editor.inactiveSelectionBackground": "#38B8B326",
      "editorCursor.foreground": "#44CCC2",
      "editorBracketMatch.background": "#38B8B333",
      "editorBracketMatch.border": "#38B8B380",
      "editorIndentGuide.background1": "#FFFFFF12",
      "editorGutter.background": "#00000000",
      "editorWidget.background": "#1A0F2C",
      "editorWidget.border": "#2F2046",
      "editorSuggestWidget.background": "#1A0F2C",
      "input.background": "#120A1F",
      "focusBorder": "#38B8B300",
      "editorError.foreground": "#F87171",
      "editor.findMatchBackground": "#9F70D766",
      "editor.findMatchHighlightBackground": "#9F70D733",
      "scrollbarSlider.background": "#FFFFFF1A",
      "scrollbarSlider.hoverBackground": "#FFFFFF2E",
      "scrollbarSlider.activeBackground": "#FFFFFF3D",
      "minimap.background": "#160B29",
    },
  });

  monaco.editor.defineTheme("mb-light", {
    base: "vs",
    inherit: true,
    rules: [
      { token: "", foreground: "1A0F2C" },
      { token: "string.key.json", foreground: "5B3B86" },
      { token: "string.value.json", foreground: "0E8C84" },
      { token: "string", foreground: "0E8C84" },
      { token: "number", foreground: "7C3DC4" },
      { token: "keyword", foreground: "7C3DC4" },
      { token: "delimiter", foreground: "7B7B7B" },
      { token: "comment", foreground: "9A9A9A", fontStyle: "italic" },
    ],
    colors: {
      "editor.background": "#FFFFFF",
      "editor.foreground": "#1A0F2C",
      "editorLineNumber.foreground": "#C4BCD0",
      "editorLineNumber.activeForeground": "#7133AE",
      "editor.lineHighlightBackground": "#7133AE0A",
      "editor.selectionBackground": "#38B8B333",
      "editorCursor.foreground": "#38B8B3",
      "editorBracketMatch.background": "#38B8B322",
      "editorBracketMatch.border": "#38B8B3",
      "editorGutter.background": "#00000000",
      "focusBorder": "#38B8B300",
      "editor.findMatchBackground": "#7C3DC444",
    },
  });
}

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
  const theme = useTheme((s) => s.theme);
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const beforeMount: BeforeMount = (monaco) => defineThemes(monaco);

  const onMount: OnMount = (editor) => {
    if (ariaLabel) {
      editor.updateOptions({ ariaLabel });
    }
  };

  const monacoLanguage = language === "json" ? "json" : "plaintext";

  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)}>
      <Editor
        height="100%"
        language={monacoLanguage}
        theme={mounted && theme === "light" ? "mb-light" : "mb-dark"}
        value={value}
        beforeMount={beforeMount}
        onMount={onMount}
        onChange={(v) => onChange?.(v ?? "")}
        loading={<Loader2 className="size-5 animate-spin text-accent" />}
        options={{
          readOnly,
          domReadOnly: readOnly,
          fontFamily: "'JetBrains Mono Variable', ui-monospace, SFMono-Regular, monospace",
          fontSize: 13,
          lineHeight: 21,
          fontLigatures: true,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          wordWrap: "on",
          automaticLayout: true,
          padding: { top: 12, bottom: 12 },
          renderLineHighlight: readOnly ? "none" : "line",
          lineNumbersMinChars: 3,
          glyphMargin: false,
          folding: language === "json",
          tabSize: 2,
          smoothScrolling: true,
          scrollbar: {
            verticalScrollbarSize: 10,
            horizontalScrollbarSize: 10,
            useShadows: false,
          },
          overviewRulerLanes: 0,
          overviewRulerBorder: false,
          hideCursorInOverviewRuler: true,
          fixedOverflowWidgets: true,
          bracketPairColorization: { enabled: false },
          guides: { indentation: true, highlightActiveIndentation: false },
          stickyScroll: { enabled: false },
        }}
      />
      {placeholder && !value && (
        <div className="pointer-events-none absolute left-[52px] top-3 font-mono text-[13px] text-muted-foreground/55">
          {placeholder}
        </div>
      )}
    </div>
  );
}
