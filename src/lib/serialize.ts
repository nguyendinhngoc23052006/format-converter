import yaml from 'js-yaml';
import { stringify as stringifyToml } from 'smol-toml';
import type { Format } from './formats';

export interface SerializeSuccess {
  ok: true;
  text: string;
}

export interface SerializeFailure {
  ok: false;
  error: string;
}

export type SerializeResult = SerializeSuccess | SerializeFailure;

function serializeJson(value: unknown): SerializeResult {
  try {
    return { ok: true, text: JSON.stringify(value, null, 2) + '\n' };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

function serializeYaml(value: unknown): SerializeResult {
  try {
    return {
      ok: true,
      text: yaml.dump(value, { indent: 2, lineWidth: 100, noRefs: true }),
    };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

// TOML only accepts a top-level table (plain object). Primitives, arrays, and null are wrapped.
function toTomlTable(value: unknown): Record<string, unknown> {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return { value };
}

function serializeToml(value: unknown): SerializeResult {
  try {
    return { ok: true, text: stringifyToml(toTomlTable(value)) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export function serialize(value: unknown, format: Format): SerializeResult {
  switch (format) {
    case 'json':
      return serializeJson(value);
    case 'yaml':
      return serializeYaml(value);
    case 'toml':
      return serializeToml(value);
  }
}
