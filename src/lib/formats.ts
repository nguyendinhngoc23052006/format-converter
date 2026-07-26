export type Format = 'json' | 'yaml' | 'toml';
export type Source = Format | 'auto';

export const FORMATS: Format[] = ['json', 'yaml', 'toml'];

export const FORMAT_LABEL: Record<Format, string> = {
  json: 'JSON',
  yaml: 'YAML',
  toml: 'TOML',
};

export const SOURCE_LABEL: Record<Source, string> = {
  auto: 'Auto-detect',
  json: 'JSON',
  yaml: 'YAML',
  toml: 'TOML',
};
