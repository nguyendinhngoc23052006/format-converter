import type { Format, Source } from './formats';

export interface ShareState {
  input: string;
  source: Source;
  target: Format;
}

// Base64url encoding that survives URL hash cleanly.
function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + pad;
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function encodeState(state: ShareState): string {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  return toBase64Url(bytes);
}

// A share URL any human would reasonably paste is a few hundred KB at
// most (a 200 KB base64 blob ≈ 150 KB of JSON, plenty for even a full
// docker-compose stack). Rejecting anything above this cap prevents a
// crafted URL from freezing the tab on load — a self-inflicted DoS,
// but still worth guarding.
const MAX_HASH_CHARS = 200_000;

export function decodeState(hash: string): ShareState | null {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!raw) return null;
  if (raw.length > MAX_HASH_CHARS) return null;
  try {
    const bytes = fromBase64Url(raw);
    const json = new TextDecoder().decode(bytes);
    const obj = JSON.parse(json);
    if (
      obj &&
      typeof obj.input === 'string' &&
      typeof obj.source === 'string' &&
      typeof obj.target === 'string'
    ) {
      return obj as ShareState;
    }
    return null;
  } catch {
    return null;
  }
}
