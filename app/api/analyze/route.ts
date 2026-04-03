import { NextResponse } from "next/server";
import { analyzeCssTokens } from "@/lib/extractor/css-analysis";
import { scrapeWithFirecrawl } from "@/lib/extractor/firecrawl";
import { buildDesignMarkdown } from "@/lib/extractor/markdown";
import type { StyleAnalysisResult } from "@/lib/extractor/types";

function validateAndNormalizeUrl(url: string) {
  const normalized = url.trim();
  if (!normalized) {
    throw new Error("Please provide a URL.");
  }

  const withProtocol = /^https?:\/\//i.test(normalized) ? normalized : `https://${normalized}`;
  const parsed = new URL(withProtocol);
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Only HTTP/HTTPS URLs are supported.");
  }
  return parsed.toString();
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as { url?: string };
    const targetUrl = validateAndNormalizeUrl(payload.url ?? "");

    const scraped = await scrapeWithFirecrawl(targetUrl);
    const parsedUrl = new URL(targetUrl);
    const cssTokens = await analyzeCssTokens(scraped.html, targetUrl);
    const analyzedAt = new Date().toISOString();
    const title = scraped.title ?? parsedUrl.hostname;

    const generatedMarkdown = buildDesignMarkdown({
      title,
      host: parsedUrl.hostname,
      targetUrl,
      analyzedAt,
      branding: scraped.branding,
      css: cssTokens
    });

    const result: StyleAnalysisResult = {
      targetUrl,
      host: parsedUrl.hostname,
      title,
      analyzedAt,
      screenshot: scraped.screenshot,
      branding: scraped.branding,
      cssTokens,
      generatedMarkdown
    };

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
