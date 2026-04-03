# Style Stealer Feature Checklist

## Core Product
- [x] Single-page web app with clean UI to input any target website URL
- [x] Backend API endpoint to accept URL and run style extraction pipeline
- [x] URL normalization and validation (supports missing protocol input)
- [x] Firecrawl `v2/scrape` integration using `branding`, `rawHtml`, `html`, and `screenshot` formats
- [x] API-key-based auth via `FIRECRAWL_API_KEY` environment variable

## Style Intelligence
- [x] Extract brand tokens from Firecrawl `branding` object
- [x] Parse HTML for inline style attributes and `<style>` blocks
- [x] Resolve and fetch external stylesheets from `<link rel="stylesheet">`
- [x] Analyze CSS declarations for:
- [x] Colors (hex/rgb/hsl/common named colors)
- [x] Font families
- [x] Spacing tokens (margin/padding/gap/inset/etc.)
- [x] Border-radius tokens
- [x] Font sizes and line-heights
- [x] Shadows
- [x] Merge Firecrawl branding + CSS-derived tokens into a unified output

## Output
- [x] Generate `design.md` in a structured format for AI coding agents
- [x] Include source metadata (URL, host, timestamp, scope note)
- [x] Include typography, color, spacing, component, and asset sections
- [x] Include safe-use note (style extraction only, no content cloning)
- [x] UI markdown preview panel
- [x] Copy markdown to clipboard action
- [x] Download markdown as `design.md`

## UX & Design
- [x] Minimalist visual system aligned to provided Cohere-style brief
- [x] Signature rounded card language and restrained neutral palette
- [x] Responsive layout for mobile/tablet/desktop
- [x] Accessible focus states and error messaging
- [x] Token summary panel with color swatches

## Landing Page Sections
- [x] Hero with brand positioning and primary extractor form
- [x] Live output preview block with token chips
- [x] Feature/value proposition card grid
- [x] Purple pipeline band with numbered process steps
- [x] Enterprise-style trust/logo strip
- [x] Results workspace for markdown + extracted tokens
- [x] FAQ section
- [x] Footer CTA band

## Multi-Page Experience
- [x] Home page (`/`) with full animated product landing flow
- [x] Guide page (`/guide`) with usage playbook and best-practice sections
- [x] About page (`/about`) with principles and mission sections
- [x] Cross-page navigation links and consistent visual system
- [x] Consistent micro-interaction behavior across all pages

## Motion & Micro Interactions
- [x] Staggered section/card reveal animations
- [x] Ambient gradient motion in hero background
- [x] Shimmer animation for preview placeholder lines
- [x] Hover lift interaction on cards and list blocks
- [x] Interactive button sheen effect + hover transition
- [x] Hover response on chips and trust-strip items
- [x] Animated sweep effect on purple section
- [x] Reduced-motion accessibility fallback (`prefers-reduced-motion`)
- [x] Navigation pill hover interactions
- [x] Link-level micro interactions for extracted assets

## Dev Experience
- [x] TypeScript project setup
- [x] Next.js app + API routes architecture
- [x] `.env.example` with required environment variable
- [x] README with setup, run steps, and usage flow
- [x] ESLint configuration (`next/core-web-vitals`) and passing lint run

## Open Source Readiness
- [x] MIT license (`LICENSE`)
- [x] Contributing guide (`CONTRIBUTING.md`)
- [x] Code of conduct (`CODE_OF_CONDUCT.md`)
- [x] Security policy (`SECURITY.md`)
- [x] Changelog (`CHANGELOG.md`)
- [x] Architecture and roadmap docs (`docs/`)
- [x] GitHub issue templates and PR template (`.github/`)
- [x] CODEOWNERS file
- [x] CI workflow for lint/typecheck/build
- [x] Dependabot configuration
- [x] CodeQL workflow
- [x] Upgraded Next.js to latest v15 patch and zero npm audit vulnerabilities
