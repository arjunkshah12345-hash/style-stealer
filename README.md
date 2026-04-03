# Style Stealer

Extract a website's visual language and export an AI-ready `design.md` spec.

[![CI](https://github.com/arjunkshah/style-stealer/actions/workflows/ci.yml/badge.svg)](https://github.com/arjunkshah/style-stealer/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

Style Stealer uses Firecrawl + CSS analysis to infer:
- Color systems
- Typography stacks and scale hints
- Spacing and radius tokens
- Component style patterns
- Optional AI normalization via OpenRouter (clean, canonical output)

It is built for design-system transfer, not content cloning.

## Features
- Firecrawl `v2/scrape` integration (`branding`, `rawHtml`, `html`, `screenshot`)
- CSS declaration analysis from inline styles and linked stylesheets
- Merged style token output
- AI cleanup pipeline that normalizes noisy extraction into clean primary/secondary/accent, typography roles, spacing/radius scales
- Exportable `design.md` and structured JSON payload
- Multi-page product UI with motion and micro-interactions

## Tech Stack
- Next.js App Router + TypeScript
- Firecrawl API
- Cheerio
- ESLint (`next/core-web-vitals`)
- GitHub Actions CI

## Quickstart
1. Install:
```bash
npm install
```
2. Configure env:
```bash
cp .env.example .env.local
```
3. Add API key:
```bash
FIRECRAWL_API_KEY=your_key_here
```
Optional for AI-cleaned output:
```bash
OPENROUTER_API_KEY=your_openrouter_key
OPENROUTER_MODEL=meta-llama/llama-3.3-70b-instruct:free
```
4. Run:
```bash
npm run dev
```
5. Open `http://localhost:3000`

## Scripts
- `npm run dev`: Start local dev server
- `npm run lint`: Lint code
- `npm run typecheck`: Type checking
- `npm run build`: Production build
- `npm run check`: Lint + typecheck + build

## Routes
- `/`: Extractor + results workspace
- `/guide`: End-to-end usage playbook
- `/about`: Project principles and mission

## API
### `POST /api/analyze`
Request:
```json
{ "url": "https://example.com" }
```

Response includes:
- Source metadata (`host`, `title`, `analyzedAt`)
- Firecrawl branding payload
- Parsed CSS token groups
- Optional screenshot URL
- `generatedMarkdown` (`design.md` content)

## Project Docs
- Architecture: [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
- Roadmap: [`docs/ROADMAP.md`](./docs/ROADMAP.md)
- Contributing: [`CONTRIBUTING.md`](./CONTRIBUTING.md)
- Security: [`SECURITY.md`](./SECURITY.md)
- Code of Conduct: [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md)

## Open Source Policy
- This project is MIT licensed.
- Use extracted style systems responsibly.
- Do not copy proprietary source content, copywriting, or protected assets.
