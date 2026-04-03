# Contributing

Thanks for helping improve Style Stealer.

## Development Setup
1. Fork and clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create local env file:
   ```bash
   cp .env.example .env.local
   ```
4. Add your Firecrawl key:
   ```bash
   FIRECRAWL_API_KEY=...
   ```
5. Start dev server:
   ```bash
   npm run dev
   ```

## Quality Gates
Before opening a PR, run:
```bash
npm run check
```

## Pull Request Guidelines
- Keep PRs focused and small when possible.
- Include a clear problem statement and summary of changes.
- Include screenshots/GIFs for UI changes.
- Update docs and checklist (`a.md`) when behavior changes.

## Commit Style
Use clear, imperative commit messages:
- `feat: add screenshot panel in results`
- `fix: handle missing branding payload`
- `docs: improve setup instructions`

## Reporting Bugs
Please use the bug report issue template and include:
- Steps to reproduce
- Expected vs actual result
- Browser/OS/environment details

## Suggesting Features
Please use the feature request template and include:
- User problem
- Proposed solution
- Tradeoffs / alternatives considered
