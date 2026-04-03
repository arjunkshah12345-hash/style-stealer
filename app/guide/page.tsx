const STEPS = [
  {
    title: "Submit domain",
    body: "Paste a website domain or full URL. Protocol is optional."
  },
  {
    title: "Run extraction",
    body: "Firecrawl + CSS analysis produces a unified token model."
  },
  {
    title: "Inspect output",
    body: "Validate palette, type hierarchy, spacing, and component behavior."
  },
  {
    title: "Ship with agents",
    body: "Export design.md/JSON and feed into your coding workflow."
  }
];

export default function GuidePage() {
  return (
    <main className="min-h-screen bg-black text-[#f0f0f0]">
      <header className="frost-border border-x-0 border-t-0">
        <div className="mx-auto flex h-[72px] w-[min(100vw-40px,1100px)] items-center justify-between">
          <p className="display-favorit text-sm tracking-[0.35px]">STYLE STEALER</p>
          <nav className="flex items-center gap-2">
            <a className="nav-link rounded-full px-3 py-1" href="/">
              Home
            </a>
            <a className="nav-link rounded-full px-3 py-1" href="/guide">
              Guide
            </a>
            <a className="nav-link rounded-full px-3 py-1" href="/about">
              About
            </a>
          </nav>
        </div>
      </header>

      <section className="mx-auto w-[min(100vw-40px,1100px)] py-14">
        <p className="section-label">GUIDE</p>
        <h1 className="display-domaine mt-4 max-w-[11ch] text-[clamp(3.2rem,7vw,5.2rem)] leading-[1] tracking-[-0.96px]">
          Operational flow from URL to design contract.
        </h1>
      </section>

      <section className="mx-auto w-[min(100vw-40px,1100px)] pb-14">
        <p className="section-label">WORKFLOW</p>
        <div className="mt-5 space-y-0">
          {STEPS.map((step, index) => (
            <article
              className={`frost-border border-x-0 ${index === 0 ? "border-t" : "border-t-0"} ${index === STEPS.length - 1 ? "border-b" : ""} py-5`}
              key={step.title}
            >
              <div className="grid gap-2 md:grid-cols-[0.42fr_1fr]">
                <h2 className="display-favorit text-[clamp(1.5rem,3.5vw,2.4rem)] leading-[1.2] tracking-[-1.2px]">{step.title}</h2>
                <p className="text-base leading-[1.6] text-[#a1a4a5]">{step.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
