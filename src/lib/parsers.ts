import yaml from 'js-yaml';
import { parse as parseTomlString, TomlError } from 'smol-toml';
import type { Format } from './formats';

export interface ParseError {
  message: string;
  line?: number;
  column?: number;
}

export interface ParseSuccess {
  ok: true;
  value: unknown;
}

export interface ParseFailure {
  ok: false;
  error: ParseError;
}

export type ParseResult = ParseSuccess | ParseFailure;

function parseJson(input: string): ParseResult {
  try {
    return { ok: true, value: JSON.parse(input) };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const posMatch = msg.match(/position (\d+)/);
    let line: number | undefined;
    let column: number | undefined;
    if (posMatch) {
      const pos = Number(posMatch[1]);
      const before = input.slice(0, pos);
      const lines = before.split('\n');
      line = lines.length;
      column = lines[lines.length - 1].length + 1;
    }
    return { ok: false, error: { message: msg, line, column } };
  }
}

function parseYaml(input: string): ParseResult {
  try {
    const value = yaml.load(input, { schema: yaml.JSON_SCHEMA });
    return { ok: true, value };
  } catch (e) {
    if (e instanceof yaml.YAMLException) {
      return {
        ok: false,
        error: {
          message: e.reason || e.message,
          line: e.mark ? e.mark.line + 1 : undefined,
          column: e.mark ? e.mark.column + 1 : undefined,
        },
      };
    }
    return { ok: false, error: { message: e instanceof Error ? e.message : String(e) } };
  }
}

function parseToml(input: string): ParseResult {
  try {
    return { ok: true, value: parseTomlString(input) };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (e instanceof TomlError) {
      const line = e.line;
      const column = e.column;
      return {
        ok: false,
        error: {
          message: msg,
          line: typeof line === 'number' ? line + 1 : undefined,
          column: typeof column === 'number' ? column + 1 : undefined,
        },
      };
    }
    return { ok: false, error: { message: msg } };
  }
}

export function parse(input: string, format: Format): ParseResult {
  switch (format) {
    case 'json':
      return parseJson(input);
    case 'yaml':
      return parseYaml(input);
    case 'toml':
      return parseToml(input);
  }
}

export function detectFormat(input: string): Format {
  const trimmed = input.trim();
  if (!trimmed) return 'json';

  // Score each; first success wins in order json, yaml, toml.
  // JSON is strictest, try first.
  if (parseJson(trimmed).ok) return 'json';

  // TOML has distinctive [section] and key = value patterns.
  const looksToml = /^\s*\[[\w.-]+\]/m.test(trimmed) || /^[A-Za-z_][\w.-]*\s*=\s*\S/m.test(trimmed);
  if (looksToml && parseToml(trimmed).ok) return 'toml';

  if (parseYaml(trimmed).ok) return 'yaml';

  // Fallback: return whichever gave the "least broken" parse, prefer YAML (most permissive).
  return 'yaml';
}
