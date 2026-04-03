import { NextResponse } from "next/server";
import { analyzeCssTokens } from "@/lib/extractor/css-analysis";
import { scrapeWithFirecrawl } from "@/lib/extractor/firecrawl";
import { buildDesignMarkdown } from "@/lib/extractor/markdown";
import { synthesizeCleanDesignSpec } from "@/lib/extractor/synthesis";
import type { StyleAnalysisResult } from "@/lib/extractor/types";

class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

function validateAndNormalizeUrl(url: string) {
  const normalized = url.trim();
  if (!normalized) {
    throw new HttpError(400, "Please provide a URL.");
  }

  const withProtocol = /^https?:\/\//i.test(normalized) ? normalized : `https://${normalized}`;
  let parsed: URL;
  try {
    parsed = new URL(withProtocol);
  } catch {
    throw new HttpError(400, "Please enter a valid domain or URL.");
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new HttpError(400, "Only HTTP/HTTPS URLs are supported.");
  }
  return parsed.toString();
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json().catch(() => null)) as { url?: string } | null;
    const targetUrl = validateAndNormalizeUrl(payload?.url ?? "");

    const scraped = await scrapeWithFirecrawl(targetUrl);
    const parsedUrl = new URL(targetUrl);
    const cssTokens = await analyzeCssTokens(scraped.html, targetUrl);
    const analyzedAt = new Date().toISOString();
    const title = scraped.title ?? parsedUrl.hostname;

    const rawMarkdown = buildDesignMarkdown({
      title,
      host: parsedUrl.hostname,
      targetUrl,
      analyzedAt,
      branding: scraped.branding,
      css: cssTokens
    });
    const synthesized = await synthesizeCleanDesignSpec({
      title,
      host: parsedUrl.hostname,
      targetUrl,
      analyzedAt,
      branding: scraped.branding,
      cssTokens,
      rawMarkdown
    });

    const result: StyleAnalysisResult = {
      targetUrl,
      host: parsedUrl.hostname,
      title,
      analyzedAt,
      screenshot: scraped.screenshot,
      branding: scraped.branding,
      cssTokens,
      generatedMarkdown: synthesized.markdown,
      generatedByModel: synthesized.model,
      usedAiSynthesis: synthesized.usedAi
    };

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof HttpError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    const message = error instanceof Error ? error.message : "Unexpected error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
