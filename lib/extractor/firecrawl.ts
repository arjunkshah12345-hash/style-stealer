import type { FirecrawlBranding } from "./types";

type FirecrawlResponse = {
  success: boolean;
  data?: {
    branding?: FirecrawlBranding;
    rawHtml?: string;
    html?: string;
    screenshot?: string;
    metadata?: {
      title?: string;
      sourceURL?: string;
    };
  };
  error?: string;
};

export async function scrapeWithFirecrawl(targetUrl: string) {
  const apiKey = process.env.FIRECRAWL_API_KEY;
  if (!apiKey) {
    throw new Error("Missing FIRECRAWL_API_KEY. Add it to your .env.local file.");
  }

  const response = await fetch("https://api.firecrawl.dev/v2/scrape", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      url: targetUrl,
      formats: ["branding", "rawHtml", "html", "screenshot"],
      onlyMainContent: false,
      maxAge: 0,
      blockAds: true,
      removeBase64Images: true,
      timeout: 120000
    }),
    cache: "no-store"
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Firecrawl request failed (${response.status}): ${message}`);
  }

  const json = (await response.json()) as FirecrawlResponse;
  if (!json.success || !json.data) {
    throw new Error(json.error ?? "Firecrawl returned an unsuccessful response.");
  }

  const html = json.data.rawHtml ?? json.data.html;
  if (!html) {
    throw new Error("Firecrawl returned no HTML payload to analyze.");
  }

  return {
    html,
    branding: json.data.branding,
    screenshot: json.data.screenshot,
    title: json.data.metadata?.title
  };
}
