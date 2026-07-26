import { EditorView } from '@codemirror/view';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';

// Warm dark editorial palette — matches the app's cream-on-brown identity.
const dark = {
  bg: '#1f1a15',
  fg: '#efe6d6',
  muted: '#8a7f6f',
  cursor: '#f4b860',
  selection: '#3b2f24',
  gutter: '#1a1611',
  gutterFg: '#6b6152',
  activeLine: '#251f18',
  string: '#c8a969',
  number: '#e3a06b',
  keyword: '#e57c5b',
  atom: '#e3a06b',
  key: '#f4c37a',
  comment: '#7a6f5f',
  punct: '#a89a86',
};

const light = {
  bg: '#faf6ee',
  fg: '#2b241d',
  muted: '#7a6e5c',
  cursor: '#9a5b1b',
  selection: '#efe4cd',
  gutter: '#f3ecdd',
  gutterFg: '#8a7f6f',
  activeLine: '#f2ead7',
  string: '#8a5a1a',
  number: '#a04a1b',
  keyword: '#a63a1e',
  atom: '#a04a1b',
  key: '#8a4a12',
  comment: '#8a7f6f',
  punct: '#5a5040',
};

function makeTheme(p: typeof dark, isDark: boolean) {
  return EditorView.theme(
    {
      '&': {
        color: p.fg,
        backgroundColor: p.bg,
        height: '100%',
        fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
        fontSize: '13.5px',
      },
      '.cm-scroller': { overflow: 'auto' },
      '.cm-content': { caretColor: p.cursor, padding: '14px 0' },
      '.cm-cursor, .cm-dropCursor': { borderLeftColor: p.cursor },
      '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': {
        backgroundColor: p.selection,
      },
      '.cm-gutters': {
        backgroundColor: p.gutter,
        color: p.gutterFg,
        border: 'none',
        borderRight: `1px solid ${p.selection}`,
      },
      '.cm-activeLine': { backgroundColor: p.activeLine },
      '.cm-activeLineGutter': { backgroundColor: p.activeLine, color: p.fg },
      '.cm-lineNumbers .cm-gutterElement': { padding: '0 12px 0 8px', minWidth: '2.2em' },
    },
    { dark: isDark }
  );
}

function makeHighlight(p: typeof dark) {
  return HighlightStyle.define([
    { tag: [t.string, t.special(t.string)], color: p.string },
    { tag: [t.number, t.bool, t.null], color: p.number },
    { tag: [t.keyword, t.operatorKeyword, t.modifier], color: p.keyword },
    { tag: [t.atom, t.self], color: p.atom },
    { tag: [t.propertyName, t.definition(t.propertyName)], color: p.key },
    { tag: [t.comment, t.lineComment, t.blockComment], color: p.comment, fontStyle: 'italic' },
    { tag: [t.punctuation, t.separator, t.bracket, t.brace], color: p.punct },
    { tag: [t.variableName], color: p.fg },
    { tag: [t.typeName, t.className], color: p.number },
    { tag: [t.tagName], color: p.keyword },
  ]);
}

export const darkTheme = [makeTheme(dark, true), syntaxHighlighting(makeHighlight(dark))];
export const lightTheme = [makeTheme(light, false), syntaxHighlighting(makeHighlight(light))];
