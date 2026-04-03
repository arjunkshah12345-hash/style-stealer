"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";

type AnalysisResponse = {
  targetUrl: string;
  host: string;
  title: string;
  analyzedAt: string;
  screenshot?: string;
  generatedMarkdown: string;
  cssTokens: {
    colors: string[];
    fontFamilies: string[];
    spacingValues: string[];
    radiusValues: string[];
    shadowValues: string[];
    fontSizeValues: string[];
    lineHeightValues: string[];
  };
  branding?: {
    colors?: Record<string, string>;
    typography?: {
      fontFamilies?: Record<string, string>;
      fontSizes?: Record<string, string>;
    };
    spacing?: {
      baseUnit?: number;
      borderRadius?: string;
    };
  };
};

const FEATURE_CARDS = [
  {
    title: "Pixel-Level Style Capture",
    body: "Pulls brand palette, typography, spacing rhythm, border language, and interaction clues from live production pages."
  },
  {
    title: "Agent-Ready design.md",
    body: "Produces a structured markdown design system you can hand directly to AI coding agents for consistent UI generation."
  },
  {
    title: "Safety by Design",
    body: "Focuses on design tokens and component behavior only, avoiding content and copy cloning."
  }
];

const PROCESS_STEPS = [
  "Scrape with Firecrawl branding + HTML",
  "Resolve stylesheets and parse CSS declarations",
  "Merge inferred + declared tokens",
  "Generate reusable design.md spec"
];

const FAQ_ITEMS = [
  {
    q: "Does this clone website content?",
    a: "No. The tool extracts visual system specifications only: colors, fonts, spacing, component styling patterns, and interaction signals."
  },
  {
    q: "What if the website uses dynamic rendering?",
    a: "Firecrawl handles modern JS-heavy pages. The pipeline analyzes returned HTML/CSS tokens and Firecrawl branding metadata."
  },
  {
    q: "Can I feed the output to any coding model?",
    a: "Yes. The generated design.md is model-agnostic and works well with coding agents that accept system design constraints."
  }
];

function downloadMarkdown(content: string, filename = "design.md") {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function downloadJson(content: unknown, filename = "style-analysis.json") {
  const blob = new Blob([JSON.stringify(content, null, 2)], { type: "application/json;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function HomePage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [copied, setCopied] = useState(false);

  const swatchColors = useMemo(() => {
    if (!result) {
      return [];
    }
    const fromBranding = Object.values(result.branding?.colors ?? {});
    return [...new Set([...fromBranding, ...result.cssTokens.colors])].slice(0, 12);
  }, [result]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setCopied(false);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url })
      });

      const json = (await response.json()) as AnalysisResponse | { error: string };
      if (!response.ok) {
        throw new Error("error" in json ? json.error : "Failed to analyze target URL.");
      }

      setResult(json as AnalysisResponse);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unexpected error");
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  async function copyMarkdown() {
    if (!result) {
      return;
    }
    await navigator.clipboard.writeText(result.generatedMarkdown);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  return (
    <main>
      <section className="hero-wrap">
        <div className="ambient ambient-one" />
        <div className="ambient ambient-two" />

        <div className="shell hero-shell reveal" style={{ ["--delay" as string]: "0ms" }}>
          <header className="topbar reveal" style={{ ["--delay" as string]: "100ms" }}>
            <p className="mono-label">STYLE EXTRACTION STUDIO</p>
            <div className="nav-links">
              <Link href="/">Home</Link>
              <Link href="/guide">Guide</Link>
              <Link href="/about">About</Link>
              <button type="button" className="ghost top-cta" onClick={() => document.getElementById("analyze")?.scrollIntoView({ behavior: "smooth" })}>
                Launch Extractor
              </button>
            </div>
          </header>

          <div className="hero-layout">
            <article className="hero-card reveal" style={{ ["--delay" as string]: "180ms" }} id="analyze">
              <h1>Steal the style, not the copy.</h1>
              <p className="intro">
                Paste any URL. Style Stealer runs Firecrawl, inspects CSS tokens, and exports a high-fidelity <code>design.md</code>
                spec your AI coding agent can execute.
              </p>

              <form onSubmit={onSubmit} className="url-form">
                <input
                  type="url"
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  placeholder="https://example.com"
                  required
                  aria-label="Website URL"
                />
                <button type="submit" disabled={loading}>
                  {loading ? "Extracting..." : "Extract Brand Style"}
                </button>
              </form>
              {error ? <p className="error">{error}</p> : null}

              <div className="hero-metrics">
                <div>
                  <strong>Branding + CSS</strong>
                  <span>Dual extraction engine</span>
                </div>
                <div>
                  <strong>design.md</strong>
                  <span>One-click export</span>
                </div>
                <div>
                  <strong>Agent Ready</strong>
                  <span>Model-agnostic output</span>
                </div>
              </div>
            </article>

            <aside className="preview-card reveal" style={{ ["--delay" as string]: "260ms" }}>
              <p className="mono-label">LIVE OUTPUT PREVIEW</p>
              <div className="preview-lines">
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
              <div className="token-chips">
                <span>Colors</span>
                <span>Typography</span>
                <span>Spacing</span>
                <span>Radius</span>
                <span>Components</span>
                <span>Motion</span>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="shell section reveal" style={{ ["--delay" as string]: "120ms" }}>
        <p className="mono-label">WHY IT WORKS</p>
        <div className="feature-grid">
          {FEATURE_CARDS.map((card, index) => (
            <article className="card feature-card reveal" key={card.title} style={{ ["--delay" as string]: `${180 + index * 90}ms` }}>
              <h2>{card.title}</h2>
              <p>{card.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="purple-band reveal" style={{ ["--delay" as string]: "100ms" }}>
        <div className="shell band-inner">
          <div>
            <p className="mono-label">PIPELINE</p>
            <h2>From raw page to production-ready style system.</h2>
          </div>
          <ol className="step-grid">
            {PROCESS_STEPS.map((step, index) => (
              <li key={step} className="reveal" style={{ ["--delay" as string]: `${160 + index * 80}ms` }}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="shell section reveal" style={{ ["--delay" as string]: "120ms" }}>
        <p className="mono-label">TRUSTED PATTERN LIBRARY</p>
        <div className="logo-strip" aria-label="Enterprise-style partners">
          {[
            "Aster Labs",
            "Northline",
            "Helix Systems",
            "Polaris Data",
            "Arcwell",
            "Lattice HQ"
          ].map((logo) => (
            <span key={logo}>{logo}</span>
          ))}
        </div>
      </section>

      {result ? (
        <section className="shell section">
          <div className="grid">
            <article className="card reveal" style={{ ["--delay" as string]: "120ms" }}>
              <h2>Design.md Output</h2>
              <div className="button-row">
                <button type="button" className="ghost" onClick={copyMarkdown}>
                  {copied ? "Copied" : "Copy Markdown"}
                </button>
                <button type="button" className="ghost" onClick={() => downloadMarkdown(result.generatedMarkdown)}>
                  Download design.md
                </button>
                <button type="button" className="ghost" onClick={() => downloadJson(result)}>
                  Export JSON
                </button>
              </div>
              <pre>{result.generatedMarkdown}</pre>
            </article>

            <article className="card reveal" style={{ ["--delay" as string]: "220ms" }}>
              <h2>Extracted Style Tokens</h2>
              <ul className="meta-list">
                <li>
                  <span>Target</span>
                  <strong>{result.targetUrl}</strong>
                </li>
                <li>
                  <span>Analyzed At</span>
                  <strong>{new Date(result.analyzedAt).toLocaleString()}</strong>
                </li>
                <li>
                  <span>Base Radius</span>
                  <strong>{result.branding?.spacing?.borderRadius ?? "Not detected"}</strong>
                </li>
                <li>
                  <span>Base Spacing Unit</span>
                  <strong>{result.branding?.spacing?.baseUnit ? `${result.branding.spacing.baseUnit}px` : "Not detected"}</strong>
                </li>
              </ul>

              <div className="token-group">
                <h3>Colors</h3>
                <div className="swatches">
                  {swatchColors.length > 0
                    ? swatchColors.map((color) => (
                        <div key={color} className="swatch">
                          <span style={{ backgroundColor: color }} aria-hidden />
                          <code>{color}</code>
                        </div>
                      ))
                    : "Not detected"}
                </div>
              </div>

              <div className="token-group">
                <h3>Fonts</h3>
                <p>{result.cssTokens.fontFamilies.join(", ") || "Not detected"}</p>
              </div>
              <div className="token-group">
                <h3>Spacing Tokens</h3>
                <p>{result.cssTokens.spacingValues.join(", ") || "Not detected"}</p>
              </div>
              <div className="token-group">
                <h3>Radius Tokens</h3>
                <p>{result.cssTokens.radiusValues.join(", ") || "Not detected"}</p>
              </div>
              {result.screenshot ? (
                <div className="token-group">
                  <h3>Captured Screenshot</h3>
                  <a className="screenshot-link" href={result.screenshot} target="_blank" rel="noreferrer">
                    Open Firecrawl screenshot
                  </a>
                </div>
              ) : null}
            </article>
          </div>
        </section>
      ) : null}

      <section className="shell section reveal" style={{ ["--delay" as string]: "120ms" }}>
        <p className="mono-label">FAQ</p>
        <div className="faq-grid">
          {FAQ_ITEMS.map((item, index) => (
            <article className="card faq-card reveal" key={item.q} style={{ ["--delay" as string]: `${170 + index * 90}ms` }}>
              <h3>{item.q}</h3>
              <p>{item.a}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="footer-band reveal" style={{ ["--delay" as string]: "100ms" }}>
        <div className="shell footer-inner">
          <h2>Build any interface in any brand system.</h2>
          <button type="button" onClick={() => document.getElementById("analyze")?.scrollIntoView({ behavior: "smooth" })}>
            Start Another Extraction
          </button>
        </div>
      </footer>
    </main>
  );
}
