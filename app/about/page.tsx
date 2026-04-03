import Link from "next/link";

const PRINCIPLES = [
  "Style extraction only, never content replication",
  "Deterministic token outputs for coding agents",
  "Accessible interactions and reduced-motion support",
  "High-fidelity brand reconstruction with explicit metadata"
];

export default function AboutPage() {
  return (
    <main>
      <section className="hero-wrap">
        <div className="ambient ambient-one" />
        <div className="ambient ambient-two" />

        <div className="shell hero-shell reveal" style={{ ["--delay" as string]: "0ms" }}>
          <header className="topbar reveal" style={{ ["--delay" as string]: "100ms" }}>
            <p className="mono-label">ABOUT STYLE STEALER</p>
            <div className="nav-links">
              <Link href="/">Home</Link>
              <Link href="/guide">Guide</Link>
              <Link href="/about">About</Link>
            </div>
          </header>

          <article className="hero-card reveal" style={{ ["--delay" as string]: "160ms" }}>
            <h1>Enterprise-grade design extraction infrastructure.</h1>
            <p className="intro">
              Style Stealer is a production-focused UI intelligence tool that converts live websites into reusable design systems for AI coding workflows.
            </p>
          </article>
        </div>
      </section>

      <section className="shell section reveal" style={{ ["--delay" as string]: "120ms" }}>
        <p className="mono-label">OUR PRINCIPLES</p>
        <div className="feature-grid">
          {PRINCIPLES.map((principle, index) => (
            <article className="card feature-card reveal" key={principle} style={{ ["--delay" as string]: `${160 + index * 80}ms` }}>
              <h2>0{index + 1}</h2>
              <p>{principle}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="purple-band reveal" style={{ ["--delay" as string]: "100ms" }}>
        <div className="shell band-inner">
          <div>
            <p className="mono-label">MISSION</p>
            <h2>Make brand-consistent AI UI generation predictable and repeatable.</h2>
          </div>
          <ol className="step-grid">
            <li>
              <span>01</span>
              <p>Analyze and normalize brand-defining visual tokens.</p>
            </li>
            <li>
              <span>02</span>
              <p>Generate design specs AI agents can execute without ambiguity.</p>
            </li>
            <li>
              <span>03</span>
              <p>Ship faster while preserving identity fidelity across products.</p>
            </li>
          </ol>
        </div>
      </section>

      <footer className="footer-band reveal" style={{ ["--delay" as string]: "120ms" }}>
        <div className="shell footer-inner">
          <h2>Ready to extract your next style system?</h2>
          <Link className="nav-pill" href="/">
            Back to Extractor
          </Link>
        </div>
      </footer>
    </main>
  );
}
