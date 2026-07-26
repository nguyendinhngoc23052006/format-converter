<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { EditorState, Compartment } from '@codemirror/state';
  import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter } from '@codemirror/view';
  import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
  import { bracketMatching, indentOnInput, foldGutter, foldKeymap } from '@codemirror/language';
  import { json } from '@codemirror/lang-json';
  import { yaml as yamlLang } from '@codemirror/lang-yaml';
  import type { Format } from './formats';
  import { darkTheme, lightTheme } from './editorTheme';

  interface Props {
    value: string;
    language: Format;
    theme: 'dark' | 'light';
    readOnly?: boolean;
    onChange?: (v: string) => void;
    placeholder?: string;
  }

  let {
    value = $bindable(''),
    language,
    theme,
    readOnly = false,
    onChange,
    placeholder = '',
  }: Props = $props();

  let container: HTMLDivElement;
  let view: EditorView | undefined;
  let ignoreNextUpdate = false;

  const langCompartment = new Compartment();
  const themeCompartment = new Compartment();
  const readOnlyCompartment = new Compartment();

  function langExt(l: Format) {
    if (l === 'json') return json();
    if (l === 'yaml') return yamlLang();
    return [];
  }

  function themeExt(t: 'dark' | 'light') {
    return t === 'dark' ? darkTheme : lightTheme;
  }

  onMount(() => {
    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        history(),
        foldGutter(),
        bracketMatching(),
        indentOnInput(),
        keymap.of([...defaultKeymap, ...historyKeymap, ...foldKeymap, indentWithTab]),
        EditorView.lineWrapping,
        langCompartment.of(langExt(language)),
        themeCompartment.of(themeExt(theme)),
        readOnlyCompartment.of(EditorState.readOnly.of(readOnly)),
        EditorView.updateListener.of((u) => {
          if (u.docChanged && !ignoreNextUpdate) {
            const next = u.state.doc.toString();
            value = next;
            onChange?.(next);
          }
        }),
      ],
    });
    view = new EditorView({ state, parent: container });
  });

  onDestroy(() => view?.destroy());

  // Reactively push external value changes back into the editor without a loop.
  $effect(() => {
    if (!view) return;
    const current = view.state.doc.toString();
    if (value !== current) {
      ignoreNextUpdate = true;
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
      queueMicrotask(() => (ignoreNextUpdate = false));
    }
  });

  $effect(() => {
    view?.dispatch({ effects: langCompartment.reconfigure(langExt(language)) });
  });

  $effect(() => {
    view?.dispatch({ effects: themeCompartment.reconfigure(themeExt(theme)) });
  });

  $effect(() => {
    view?.dispatch({
      effects: readOnlyCompartment.reconfigure(EditorState.readOnly.of(readOnly)),
    });
  });
</script>

<div class="editor" bind:this={container} data-placeholder={placeholder}></div>

<style>
  .editor {
    height: 100%;
    width: 100%;
    overflow: hidden;
  }
  .editor :global(.cm-editor) {
    height: 100%;
    outline: none;
  }
  .editor :global(.cm-editor.cm-focused) {
    outline: none;
  }
</style>
