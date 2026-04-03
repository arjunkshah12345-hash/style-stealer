# Architecture

## Overview
Style Stealer is a Next.js App Router application with a server API route that orchestrates style extraction and markdown generation.

## Request Flow
1. User submits URL from `/` UI.
2. `POST /api/analyze` validates and normalizes URL.
3. Server calls Firecrawl `v2/scrape` with formats:
   - `branding`
   - `rawHtml`
   - `html`
   - `screenshot`
4. CSS token analyzer parses inline styles + linked stylesheets.
5. Markdown generator merges Firecrawl branding with parsed CSS tokens.
6. API returns structured JSON and `generatedMarkdown`.

## Core Modules
- `lib/extractor/firecrawl.ts`: API integration and payload handling
- `lib/extractor/css-analysis.ts`: token extraction from CSS declarations
- `lib/extractor/markdown.ts`: `design.md` synthesis
- `app/api/analyze/route.ts`: orchestration endpoint

## Frontend
- `app/page.tsx`: primary extractor + results workspace
- `app/guide/page.tsx`: usage playbook
- `app/about/page.tsx`: project principles
- `app/globals.css`: design system + motion rules

## Security Considerations
- Firecrawl key stays server-side (`FIRECRAWL_API_KEY`).
- `.env.local` is gitignored.
- `zeroDataRetention` can be added when account supports it.
