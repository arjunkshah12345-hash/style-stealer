"use client";

import { FormEvent, useState } from "react";
import { Figtree } from "next/font/google";
import type { ReactNode } from "react";
import { TextAnimate } from "@/components/ui/text-animate";
import { AsciiShaderBackground } from "@/components/ascii-shader-bg";

type AnalysisResponse = {
  targetUrl: string;
  host: string;
  title: string;
  analyzedAt: string;
  screenshot?: string;
  generatedMarkdown: string;
  usedAiSynthesis?: boolean;
  generatedByModel?: string;
};

const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600"] });

type MarkdownBlock =
  | { type: "h1"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "code"; text: string };

function parseMarkdown(markdown: string): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");

  let listBuffer: string[] = [];
  let paragraphBuffer: string[] = [];
  let codeBuffer: string[] = [];
  let inCodeBlock = false;

  function flushList() {
    if (listBuffer.length > 0) {
      blocks.push({ type: "ul", items: listBuffer });
      listBuffer = [];
    }
  }

  function flushParagraph() {
    if (paragraphBuffer.length > 0) {
      blocks.push({ type: "p", text: paragraphBuffer.join(" ") });
      paragraphBuffer = [];
    }
  }

  function flushCode() {
    if (codeBuffer.length > 0) {
      blocks.push({ type: "code", text: codeBuffer.join("\n") });
      codeBuffer = [];
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();

    if (line.startsWith("```")) {
      flushList();
      flushParagraph();
      if (inCodeBlock) {
        flushCode();
      }
      inCodeBlock = !inCodeBlock;
      continue;
    }

    if (inCodeBlock) {
      codeBuffer.push(rawLine);
      continue;
    }

    const headingMatch = line.match(/^(#{1,3})\s+(.*)$/);
    if (headingMatch) {
      flushList();
      flushParagraph();
      const level = headingMatch[1].length;
      const text = headingMatch[2].trim();
      if (level === 1) blocks.push({ type: "h1", text });
      if (level === 2) blocks.push({ type: "h2", text });
      if (level === 3) blocks.push({ type: "h3", text });
      continue;
    }

    const listMatch = line.match(/^- (.*)$/);
    if (listMatch) {
      flushParagraph();
      listBuffer.push(listMatch[1].trim());
      continue;
    }

    if (line.trim() === "") {
      flushList();
      flushParagraph();
      continue;
    }

    flushList();
    paragraphBuffer.push(line.trim());
  }

  flushList();
  flushParagraph();
  flushCode();

  return blocks;
}

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={`strong-${index}`} className="font-semibold text-black">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={`code-${index}`} className="rounded-md bg-black/[0.05] px-1.5 py-0.5 text-[0.85em] text-black/80">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={`text-${index}`}>{part}</span>;
  });
}

function MarkdownViewer({ markdown }: { markdown: string }) {
  const blocks = parseMarkdown(markdown);

  return (
    <div className="mt-4 max-h-[70vh] overflow-auto rounded-2xl border border-black/10 bg-black/[0.02] p-5">
      <div className="space-y-3">
        {blocks.map((block, index) => {
          if (block.type === "h1") {
            return (
              <h2 key={`h1-${index}`} className="text-xl font-semibold tracking-[-0.01em] text-black">
                {renderInline(block.text)}
              </h2>
            );
          }
          if (block.type === "h2") {
            return (
              <h3 key={`h2-${index}`} className="pt-1 text-base font-semibold text-black/90">
                {renderInline(block.text)}
              </h3>
            );
          }
          if (block.type === "h3") {
            return (
              <h4 key={`h3-${index}`} className="text-sm font-semibold uppercase tracking-[0.03em] text-black/75">
                {renderInline(block.text)}
              </h4>
            );
          }
          if (block.type === "ul") {
            return (
              <ul key={`ul-${index}`} className="space-y-1 pl-5 text-[13px] leading-[1.6] text-black/80">
                {block.items.map((item, itemIndex) => (
                  <li key={`li-${index}-${itemIndex}`} className="list-disc">
                    {renderInline(item)}
                  </li>
                ))}
              </ul>
            );
          }
          if (block.type === "code") {
            return (
              <pre
                key={`pre-${index}`}
                className="overflow-auto rounded-xl border border-black/10 bg-white p-3 text-[12px] leading-[1.55] text-black/80"
              >
                {block.text}
              </pre>
            );
          }
          return (
            <p key={`p-${index}`} className="text-[13px] leading-[1.6] text-black/80">
              {renderInline(block.text)}
            </p>
          );
        })}
      </div>
    </div>
  );
}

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
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState<AnalysisResponse | null>(null);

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

      const contentType = response.headers.get("content-type") ?? "";
      const payload = contentType.includes("application/json")
        ? ((await response.json()) as AnalysisResponse | { error: string })
        : ({ error: (await response.text()) || `Request failed (${response.status}).` } as { error: string });

      if (!response.ok) {
        throw new Error("error" in payload ? payload.error : "Failed to analyze target URL.");
      }

      setResult(payload as AnalysisResponse);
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
    <main className={`${figtree.className} relative min-h-screen overflow-hidden bg-white text-black`}>
      <AsciiShaderBackground />
      <section className="relative z-10 mx-auto flex min-h-screen w-[min(92vw,900px)] flex-col items-center justify-center px-4">
        {!result ? (
          <>
            <TextAnimate
              as="h1"
              animation="slideRight"
              by="word"
              className="text-center text-[clamp(2rem,7vw,4.1rem)] font-medium leading-[1.04] tracking-[-0.02em] drop-shadow-[0_1px_0_rgba(255,255,255,0.7)]"
              duration={0.45}
            >
              steal any website
            </TextAnimate>

            <form
              className="slide-fade-in mt-6 w-full max-w-[620px]"
              onSubmit={onSubmit}
              style={{ animationDelay: "100ms" }}
            >
              <input
                aria-label="Website URL"
                autoCapitalize="none"
                autoCorrect="off"
                className="w-full rounded-full border border-black/20 bg-white/85 px-5 py-3 text-base outline-none backdrop-blur-sm transition focus:border-black/50"
                inputMode="url"
                onChange={(event) => setUrl(event.target.value)}
                placeholder="enter website url"
                required
                type="text"
                value={url}
              />
              <button className="sr-only" disabled={loading} type="submit">
                {loading ? "Scraping" : "Scrape"}
              </button>
            </form>

            <p className="slide-fade-in mt-3 text-sm text-black/45" style={{ animationDelay: "180ms" }}>
              {loading ? "scraping..." : "press enter"}
            </p>
            {error ? <p className="mt-2 text-center text-sm text-red-600">{error}</p> : null}
          </>
        ) : (
          <article className="slide-fade-in w-full rounded-3xl border border-black/15 bg-white/95 p-5 backdrop-blur-sm md:p-7">
            <div className="flex flex-wrap items-center justify-end gap-2">
              <div className="flex flex-wrap gap-2">
                <button
                  className="rounded-full border border-black/20 px-3 py-1.5 text-sm text-black transition hover:border-black"
                  onClick={copyMarkdown}
                  type="button"
                >
                  {copied ? "copied" : "copy"}
                </button>
                <button
                  className="rounded-full border border-black/20 px-3 py-1.5 text-sm text-black transition hover:border-black"
                  onClick={() => downloadMarkdown(result.generatedMarkdown)}
                  type="button"
                >
                  download md
                </button>
                <button
                  className="rounded-full border border-black/20 px-3 py-1.5 text-sm text-black transition hover:border-black"
                  onClick={() => downloadJson(result)}
                  type="button"
                >
                  export json
                </button>
                <button
                  className="rounded-full border border-black/20 px-3 py-1.5 text-sm text-black transition hover:border-black"
                  onClick={() => {
                    setResult(null);
                    setUrl("");
                    setCopied(false);
                    setError("");
                  }}
                  type="button"
                >
                  new scrape
                </button>
              </div>
            </div>

            <MarkdownViewer markdown={result.generatedMarkdown} />
          </article>
        )}
      </section>
    </main>
  );
}
