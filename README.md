# Style Stealer

Extract any website's visual design system using Firecrawl and export a `design.md` for AI coding agents.

## Routes

- `/` : Extractor + results workspace
- `/guide` : End-to-end usage playbook
- `/about` : Project principles and mission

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

## Stack

- Next.js App Router + TypeScript
- Tailwind CSS
- Firecrawl API

## Open Source Policy

- This project is MIT licensed.
- Use extracted style systems responsibly.
- Do not copy proprietary source content, copywriting, or protected assets.

## About

[style-stealer.vercel.app](https://style-stealer.vercel.app)
