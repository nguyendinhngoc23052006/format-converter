<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { Format, Source } from './formats';
  import { FORMATS, FORMAT_LABEL, SOURCE_LABEL } from './formats';

  interface Props {
    kind: 'input' | 'output';
    format: Format | Source;
    onFormatChange: (f: Format | Source) => void;
    detectedAs?: Format | null;
    status?: 'ok' | 'error' | null;
    statusMessage?: string;
    actions?: Snippet;
    children: Snippet;
  }

  let {
    kind,
    format,
    onFormatChange,
    detectedAs = null,
    status = null,
    statusMessage = '',
    actions,
    children,
  }: Props = $props();

  const options = $derived<(Format | Source)[]>(
    kind === 'input' ? ['auto', ...FORMATS] : FORMATS
  );
</script>

<section class="panel" data-kind={kind}>
  <header class="panel-header">
    <div class="panel-title">
      <span class="label">{kind === 'input' ? 'Source' : 'Target'}</span>
      <select
        class="select"
        value={format}
        onchange={(e) => onFormatChange((e.currentTarget as HTMLSelectElement).value as Format | Source)}
      >
        {#each options as opt}
          <option value={opt}>
            {opt === 'auto' ? SOURCE_LABEL.auto : FORMAT_LABEL[opt as Format]}
          </option>
        {/each}
      </select>
      {#if kind === 'input' && format === 'auto' && detectedAs}
        <span class="detected">→ {FORMAT_LABEL[detectedAs]}</span>
      {/if}
    </div>
    <div class="panel-actions">
      {#if actions}{@render actions()}{/if}
    </div>
  </header>

  <div class="panel-body">
    {@render children()}
  </div>

  {#if status === 'error'}
    <div class="panel-status error">
      <span class="dot"></span>
      <span class="msg">{statusMessage}</span>
    </div>
  {:else if status === 'ok' && statusMessage}
    <div class="panel-status ok">
      <span class="dot"></span>
      <span class="msg">{statusMessage}</span>
    </div>
  {/if}
</section>

<style>
  .panel {
    display: flex;
    flex-direction: column;
    min-height: 0;
    min-width: 0;
    background: var(--bg-panel);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    overflow: hidden;
  }

  .panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 12px;
    border-bottom: 1px solid var(--border);
    background: var(--bg-elevated);
    flex-wrap: wrap;
  }

  .panel-title {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .label {
    font-size: 11px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--fg-subtle);
    font-weight: 500;
  }

  .detected {
    font-family: var(--mono);
    font-size: 12px;
    color: var(--fg-muted);
  }

  .panel-actions {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .panel-body {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .panel-status {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    border-top: 1px solid var(--border);
    background: var(--bg-elevated);
    font-family: var(--mono);
    font-size: 12px;
    color: var(--fg-muted);
  }

  .panel-status .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .panel-status.error {
    color: var(--danger);
  }

  .panel-status.error .dot {
    background: var(--danger);
  }

  .panel-status.ok .dot {
    background: var(--success);
  }

  .panel-status .msg {
    white-space: pre-wrap;
    word-break: break-word;
  }
</style>
