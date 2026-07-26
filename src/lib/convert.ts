import type { Format, Source } from './formats';
import { parse, detectFormat, type ParseError } from './parsers';
import { serialize } from './serialize';

export interface ConvertOk {
  ok: true;
  text: string;
  detectedSource: Format;
}

export interface ConvertErr {
  ok: false;
  stage: 'parse' | 'serialize';
  message: string;
  line?: number;
  column?: number;
  detectedSource: Format;
}

export type ConvertResult = ConvertOk | ConvertErr;

export function convert(input: string, source: Source, target: Format): ConvertResult {
  const trimmed = input.trim();
  const detected: Format = source === 'auto' ? detectFormat(input) : source;

  if (!trimmed) {
    return { ok: true, text: '', detectedSource: detected };
  }

  const parsed = parse(input, detected);
  if (!parsed.ok) {
    const err: ParseError = parsed.error;
    return {
      ok: false,
      stage: 'parse',
      message: err.message,
      line: err.line,
      column: err.column,
      detectedSource: detected,
    };
  }

  const out = serialize(parsed.value, target);
  if (!out.ok) {
    return {
      ok: false,
      stage: 'serialize',
      message: out.error,
      detectedSource: detected,
    };
  }

  return { ok: true, text: out.text, detectedSource: detected };
}
