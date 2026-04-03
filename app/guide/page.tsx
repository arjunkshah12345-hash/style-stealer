import Link from "next/link";

const STEPS = [
  {
    title: "Provide URL",
    body: "Paste a target URL into the extractor form. The input supports domains with or without protocol."
  },
  {
    title: "Run Extraction",
    body: "Firecrawl collects branding, HTML, and screenshot data while the CSS parser resolves design tokens."
  },
  {
    title: "Review Tokens",
    body: "Validate extracted colors, typography, spacing, radius, and interaction hints in the results panel."
  },
  {
    title: "Export Specs",
    body: "Download design.md and JSON payload for direct use in AI coding agent prompts or pipelines."
  }
];

export default function GuidePage() {
  return (
    <main>
      <section className="hero-wrap">
        <div className="ambient ambient-one" />
        <div className="ambient ambient-two" />

        <div className="shell hero-shell reveal" style={{ ["--delay" as string]: "0ms" }}>
          <header className="topbar reveal" style={{ ["--delay" as string]: "100ms" }}>
            <p className="mono-label">USAGE PLAYBOOK</p>
            <div className="nav-links">
              <Link href="/">Home</Link>
              <Link href="/guide">Guide</Link>
              <Link href="/about">About</Link>
            </div>
          </header>

          <article className="hero-card reveal" style={{ ["--delay" as string]: "180ms" }}>
            <h1>How to operate Style Stealer end-to-end.</h1>
            <p className="intro">
              Follow this flow to move from raw website URL to AI-ready design specification with consistent output quality.
            </p>
          </article>
        </div>
      </section>

      <section className="shell section reveal" style={{ ["--delay" as string]: "120ms" }}>
        <p className="mono-label">WORKFLOW</p>
        <div className="feature-grid">
          {STEPS.map((step, index) => (
            <article className="card feature-card reveal" key={step.title} style={{ ["--delay" as string]: `${170 + index * 90}ms` }}>
              <h2>{step.title}</h2>
              <p>{step.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="shell section reveal" style={{ ["--delay" as string]: "150ms" }}>
        <p className="mono-label">BEST PRACTICES</p>
        <div className="faq-grid">
          <article className="card faq-card">
            <h3>Always verify primary tokens</h3>
            <p>Check top colors and typography families before passing output to agents.</p>
          </article>
          <article className="card faq-card">
            <h3>Use markdown + JSON together</h3>
            <p>Markdown is human-friendly; JSON is script-friendly for internal automation.</p>
          </article>
          <article className="card faq-card">
            <h3>Preserve legal boundaries</h3>
            <p>Use style language only and replace all source copy/content with your own.</p>
          </article>
        </div>
      </section>

      <footer className="footer-band reveal" style={{ ["--delay" as string]: "120ms" }}>
        <div className="shell footer-inner">
          <h2>Start extracting with production-safe defaults.</h2>
          <Link className="nav-pill" href="/">
            Open Extractor
          </Link>
        </div>
      </footer>
    </main>
  );
}
