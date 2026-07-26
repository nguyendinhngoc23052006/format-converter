# format-converter

A **client-side** converter for **JSON**, **YAML**, and **TOML**. Paste in
one format, get the other two — no server, no tracking, no data leaves your
browser.

- Two live CodeMirror 6 editors, side-by-side (stacked on mobile)
- Auto-detect the input format
- Shareable state in the URL (`#…` hash, base64 of `{input, source, target}`)
- Sample presets: `package.json`, `docker-compose.yml`, `Cargo.toml`, a
  GitHub Actions workflow, a Kubernetes deployment, `pyproject.toml`,
  `tsconfig.json`
- Warm-dark editorial theme with a light toggle

## Stack

- [Vite](https://vitejs.dev/) + [Svelte 5](https://svelte.dev/) + TypeScript
- [CodeMirror 6](https://codemirror.net/) — `@codemirror/lang-json`, `@codemirror/lang-yaml`
- [`js-yaml`](https://github.com/nodeca/js-yaml), [`@iarna/toml`](https://github.com/iarna/iarna-toml)
- Zero backend, zero secrets

## Deploy

**Cloudflare Pages** picks up every push to `main` and every PR:

1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
2. Authorize Cloudflare on this repo (one-time OAuth)
3. Select the repo, pick the `main` branch
4. Framework preset: **Vite**
5. Build command: `npm run build`
6. Build output directory: `dist`
7. **Save and deploy** — every PR gets a preview URL automatically

No `wrangler` config, no GitHub Actions workflow, no secrets.
