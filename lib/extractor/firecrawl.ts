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
    return scrapeWithoutFirecrawl(targetUrl);
  }

  try {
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
      return scrapeWithoutFirecrawl(targetUrl);
    }

    const json = (await response.json()) as FirecrawlResponse;
    if (!json.success || !json.data) {
      return scrapeWithoutFirecrawl(targetUrl);
    }

    const html = json.data.rawHtml ?? json.data.html;
    if (!html) {
      return scrapeWithoutFirecrawl(targetUrl);
    }

    return {
      html,
      branding: json.data.branding,
      screenshot: json.data.screenshot,
      title: json.data.metadata?.title
    };
  } catch {
    return scrapeWithoutFirecrawl(targetUrl);
  }
}

async function scrapeWithoutFirecrawl(targetUrl: string) {
  const response = await fetch(targetUrl, {
    cache: "no-store",
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      Accept: "text/html,application/xhtml+xml"
    }
  });

  if (!response.ok) {
    throw new Error(`Unable to fetch target URL (${response.status}).`);
  }

  const html = await response.text();
  if (!html.trim()) {
    throw new Error("Target URL returned empty HTML.");
  }

  const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  const title = titleMatch?.[1]?.trim();

  return {
    html,
    branding: undefined as FirecrawlBranding | undefined,
    screenshot: undefined as string | undefined,
    title
  };
}
