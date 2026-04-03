const PRINCIPLES = [
  "Style extraction only, never content replication.",
  "Deterministic token output for coding agents.",
  "Frost-border visual language and dark-system consistency.",
  "Infrastructure-grade reliability with clear contracts."
];

export default function AboutPage() {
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
        <p className="section-label">ABOUT</p>
        <h1 className="display-domaine mt-4 max-w-[11ch] text-[clamp(3.2rem,7vw,5.2rem)] leading-[1] tracking-[-0.96px]">
          Infrastructure taste for AI-generated interfaces.
        </h1>
        <p className="mt-6 max-w-[64ch] text-[1.05rem] leading-[1.6] text-[#a1a4a5]">
          Style Stealer is designed for teams that need brand fidelity at generation speed. We convert visual systems into
          technical instructions your agents can execute.
        </p>
      </section>

      <section className="mx-auto w-[min(100vw-40px,1100px)] pb-14">
        <p className="section-label">PRINCIPLES</p>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {PRINCIPLES.map((principle, index) => (
            <article className="frost-border rounded-2xl bg-black/40 p-5" key={principle}>
              <p className="section-label">0{index + 1}</p>
              <p className="mt-2 text-base leading-[1.6] text-[#f0f0f0]">{principle}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
