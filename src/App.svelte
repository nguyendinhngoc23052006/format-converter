<script lang="ts">
  import { onMount } from 'svelte';
  import Editor from './lib/Editor.svelte';
  import Panel from './lib/Panel.svelte';
  import type { Format, Source } from './lib/formats';
  import { FORMATS, FORMAT_LABEL } from './lib/formats';
  import { convert } from './lib/convert';
  import { parse } from './lib/parsers';
  import { serialize } from './lib/serialize';
  import { PRESETS } from './lib/presets';
  import { encodeState, decodeState } from './lib/share';

  // Theme
  let theme: 'dark' | 'light' = $state('dark');

  onMount(() => {
    const saved = localStorage.getItem('format-converter:theme');
    if (saved === 'light' || saved === 'dark') theme = saved;
    else if (window.matchMedia && !window.matchMedia('(prefers-color-scheme: dark)').matches) {
      theme = 'light';
    }
    applyTheme(theme);

    // Restore state from hash if present
    const restored = decodeState(window.location.hash);
    if (restored) {
      input = restored.input;
      source = restored.source;
      target = restored.target;
    }

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  });

  function applyTheme(t: 'dark' | 'light') {
    document.documentElement.setAttribute('data-theme', t);
  }

  function toggleTheme() {
    theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme(theme);
    localStorage.setItem('format-converter:theme', theme);
  }

  function onHashChange() {
    const restored = decodeState(window.location.hash);
    if (!restored) return;
    if (restored.input !== input) input = restored.input;
    if (restored.source !== source) source = restored.source;
    if (restored.target !== target) target = restored.target;
  }

  // State
  let input = $state<string>('');
  let source = $state<Source>('auto');
  let target = $state<Format>('yaml');
  let selectedPreset = $state<string>('');
  let copyFeedback = $state<string>('');
  let shareFeedback = $state<string>('');

  // Load a starter preset if empty and no hash restored
  onMount(() => {
    if (!input && !window.location.hash) {
      const preset = PRESETS[0];
      input = preset.content;
      source = 'auto';
      target = 'yaml';
    }
  });

  // Debounced conversion
  let debouncedInput = $state<string>('');
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;

  $effect(() => {
    const current = input;
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      debouncedInput = current;
    }, 200);
  });

  const result = $derived(convert(debouncedInput, source, target));

  const outputText = $derived(result.ok ? result.text : '');
  const outputLanguage: Format = $derived(target);

  const inputStatus = $derived.by(() => {
    if (!result.ok && result.stage === 'parse') {
      const loc =
        result.line != null
          ? ` (line ${result.line}${result.column != null ? `, col ${result.column}` : ''})`
          : '';
      return { status: 'error' as const, message: `${result.message}${loc}` };
    }
    if (debouncedInput.trim() === '') {
      return { status: null, message: '' };
    }
    return { status: 'ok' as const, message: '' };
  });

  const outputStatus = $derived.by(() => {
    if (!result.ok && result.stage === 'serialize') {
      return { status: 'error' as const, message: result.message };
    }
    if (result.ok && result.text) {
      const bytes = new Blob([result.text]).size;
      const lines = result.text.split('\n').length;
      return { status: 'ok' as const, message: `${lines} lines · ${bytes} bytes` };
    }
    return { status: null, message: '' };
  });

  const detectedAs: Format | null = $derived(
    source === 'auto' && result.ok ? result.detectedSource : source === 'auto' ? result.detectedSource : null
  );

  // Share URL sync
  $effect(() => {
    const encoded = encodeState({ input: debouncedInput, source, target });
    const newHash = '#' + encoded;
    if (typeof window !== 'undefined' && window.location.hash !== newHash) {
      history.replaceState(null, '', window.location.pathname + window.location.search + newHash);
    }
  });

  // Actions
  function swapPanels() {
    if (!result.ok) return;
    const newInput = result.text;
    const newSource: Source = target;
    const newTarget: Format = source === 'auto' ? result.detectedSource : source;
    input = newInput;
    source = newSource;
    target = newTarget;
    debouncedInput = newInput;
  }

  function formatInput() {
    const src: Format = source === 'auto' ? result.detectedSource : source;
    const parsed = parse(input, src);
    if (!parsed.ok) return;
    const reformatted = serialize(parsed.value, src);
    if (reformatted.ok) {
      input = reformatted.text;
      debouncedInput = reformatted.text;
    }
  }

  async function copyOutput() {
    if (!outputText) return;
    try {
      await navigator.clipboard.writeText(outputText);
      copyFeedback = 'Copied';
    } catch {
      copyFeedback = 'Copy failed';
    }
    setTimeout(() => (copyFeedback = ''), 1500);
  }

  async function shareUrl() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      shareFeedback = 'URL copied';
    } catch {
      shareFeedback = 'Copy failed';
    }
    setTimeout(() => (shareFeedback = ''), 1500);
  }

  function loadPreset(id: string) {
    const preset = PRESETS.find((p) => p.id === id);
    if (!preset) return;
    input = preset.content;
    source = 'auto';
    // Pick a distinct target so conversion is visible
    const targets = FORMATS.filter((f) => f !== preset.format);
    target = targets[0];
    debouncedInput = preset.content;
    selectedPreset = '';
  }
</script>

<header class="topbar">
  <div class="brand">
    <span class="logo">⇄</span>
    <h1 class="title">Format Converter</h1>
    <span class="subtitle">JSON · YAML · TOML</span>
  </div>

  <nav class="topnav">
    <select
      class="select"
      value={selectedPreset}
      onchange={(e) => {
        const v = (e.currentTarget as HTMLSelectElement).value;
        if (v) loadPreset(v);
      }}
      aria-label="Load a sample preset"
    >
      <option value="">Load sample…</option>
      {#each PRESETS as p}
        <option value={p.id}>{p.name}</option>
      {/each}
    </select>

    <button class="btn" onclick={swapPanels} disabled={!result.ok} title="Swap input and output">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M3 5h10M11 3l2 2-2 2M13 11H3M5 9l-2 2 2 2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      Swap
    </button>

    <button class="btn" onclick={shareUrl} title="Copy shareable URL">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M6.5 9.5l3-3M5 8H3.5a2.5 2.5 0 010-5H6M10 8h1.5a2.5 2.5 0 010 5H9" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
      </svg>
      {shareFeedback || 'Share'}
    </button>

    <button
      class="btn theme-toggle"
      onclick={toggleTheme}
      aria-label="Toggle theme"
      title="Toggle theme"
    >
      {#if theme === 'dark'}
        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.5 3.5l1.4 1.4M11.1 11.1l1.4 1.4M3.5 12.5l1.4-1.4M11.1 4.9l1.4-1.4"
            stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
          <circle cx="8" cy="8" r="3" stroke="currentColor" stroke-width="1.4" fill="none"/>
        </svg>
      {:else}
        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M13 10a5 5 0 01-7-7 6 6 0 107 7z"/>
        </svg>
      {/if}
    </button>
  </nav>
</header>

<main class="workspace">
  <Panel
    kind="input"
    format={source}
    onFormatChange={(f) => (source = f as Source)}
    detectedAs={source === 'auto' ? detectedAs : null}
    status={inputStatus.status}
    statusMessage={inputStatus.message}
  >
    {#snippet actions()}
      <button class="btn" onclick={formatInput} disabled={!result.ok} title="Pretty-print the input">
        Format
      </button>
    {/snippet}
    <Editor
      bind:value={input}
      language={source === 'auto' ? detectedAs ?? 'json' : source}
      {theme}
      placeholder="Paste JSON, YAML, or TOML…"
    />
  </Panel>

  <Panel
    kind="output"
    format={target}
    onFormatChange={(f) => (target = f as Format)}
    status={outputStatus.status}
    statusMessage={outputStatus.message}
  >
    {#snippet actions()}
      <button class="btn" onclick={copyOutput} disabled={!outputText} title="Copy output to clipboard">
        {copyFeedback || 'Copy'}
      </button>
    {/snippet}
    <Editor
      value={outputText}
      language={outputLanguage}
      {theme}
      readOnly
    />
  </Panel>
</main>

<footer class="footer">
  <span>Client-side only — no data leaves your browser.</span>
  <span class="sep">·</span>
  <a href="https://github.com/nguyendinhngoc23052006/format-converter" target="_blank" rel="noopener noreferrer">
    Source on GitHub
  </a>
</footer>

<style>
  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 14px 20px;
    border-bottom: 1px solid var(--border);
    background: var(--bg-elevated);
    flex-wrap: wrap;
  }

  .brand {
    display: flex;
    align-items: baseline;
    gap: 10px;
    min-width: 0;
  }

  .logo {
    font-size: 22px;
    color: var(--accent);
    font-weight: 300;
    line-height: 1;
  }

  .title {
    margin: 0;
    font-family: var(--serif);
    font-size: 22px;
    font-weight: 600;
    letter-spacing: -0.01em;
    color: var(--fg);
  }

  .subtitle {
    font-family: var(--serif);
    font-style: italic;
    font-size: 14px;
    color: var(--fg-muted);
  }

  .topnav {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .theme-toggle {
    padding: 6px 8px;
  }

  .workspace {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    padding: 16px 20px;
    overflow: hidden;
  }

  .footer {
    padding: 10px 20px;
    border-top: 1px solid var(--border);
    background: var(--bg-elevated);
    font-size: 12px;
    color: var(--fg-subtle);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .footer .sep {
    opacity: 0.6;
  }

  @media (max-width: 768px) {
    .workspace {
      grid-template-columns: 1fr;
      grid-template-rows: 1fr 1fr;
      padding: 12px;
      gap: 12px;
    }
    .title {
      font-size: 18px;
    }
    .subtitle {
      display: none;
    }
    .topbar {
      padding: 10px 12px;
    }
  }
</style>
