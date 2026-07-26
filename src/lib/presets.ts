import type { Format } from './formats';

export interface Preset {
  id: string;
  name: string;
  format: Format;
  content: string;
}

export const PRESETS: Preset[] = [
  {
    id: 'package-json',
    name: 'package.json',
    format: 'json',
    content: `{
  "name": "my-app",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "svelte": "^5.0.0"
  },
  "devDependencies": {
    "typescript": "^5.6.0",
    "vite": "^5.4.0"
  }
}
`,
  },
  {
    id: 'docker-compose',
    name: 'docker-compose.yml',
    format: 'yaml',
    content: `version: "3.9"
services:
  web:
    image: nginx:alpine
    ports:
      - "8080:80"
    volumes:
      - ./public:/usr/share/nginx/html:ro
    depends_on:
      - api
  api:
    build: ./api
    environment:
      DATABASE_URL: postgres://db:5432/app
      NODE_ENV: production
    restart: unless-stopped
  db:
    image: postgres:16
    volumes:
      - pgdata:/var/lib/postgresql/data
volumes:
  pgdata: {}
`,
  },
  {
    id: 'cargo-toml',
    name: 'Cargo.toml',
    format: 'toml',
    content: `[package]
name = "my-crate"
version = "0.1.0"
edition = "2021"
authors = ["Jade <jade@example.com>"]
license = "MIT"

[dependencies]
serde = { version = "1.0", features = ["derive"] }
tokio = { version = "1.35", features = ["full"] }
anyhow = "1.0"

[dev-dependencies]
criterion = "0.5"

[[bin]]
name = "my-crate"
path = "src/main.rs"
`,
  },
  {
    id: 'gh-actions',
    name: 'GitHub Actions workflow',
    format: 'yaml',
    content: `name: CI
on:
  push:
    branches: [main]
  pull_request:
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build
      - run: npm test
`,
  },
  {
    id: 'k8s-manifest',
    name: 'Kubernetes Deployment',
    format: 'yaml',
    content: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  labels:
    app: web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: nginx:1.27-alpine
          ports:
            - containerPort: 80
          resources:
            requests:
              cpu: 100m
              memory: 64Mi
            limits:
              cpu: 500m
              memory: 256Mi
`,
  },
  {
    id: 'pyproject',
    name: 'pyproject.toml',
    format: 'toml',
    content: `[project]
name = "my-project"
version = "0.1.0"
description = "A small tool"
readme = "README.md"
requires-python = ">=3.11"
license = { text = "MIT" }
authors = [{ name = "Jade" }]
dependencies = [
  "httpx>=0.27",
  "pydantic>=2.7",
]

[project.optional-dependencies]
dev = ["pytest>=8", "ruff>=0.5"]

[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"
`,
  },
  {
    id: 'tsconfig',
    name: 'tsconfig.json',
    format: 'json',
    content: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
`,
  },
];
