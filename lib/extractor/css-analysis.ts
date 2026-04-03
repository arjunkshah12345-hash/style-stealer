import { load } from "cheerio";
import type { CssTokenAnalysis } from "./types";

const COLOR_REGEX =
  /#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b|rgba?\([^)]*\)|hsla?\([^)]*\)\b|(?<!-)\b(?:black|white|transparent|currentColor|red|green|blue|gray|grey|silver|navy|teal|maroon|purple|orange|yellow)\b/gi;

const DECLARATION_REGEX = /([a-zA-Z-]+)\s*:\s*([^;}{]+)\s*;?/g;
const FONT_SPLIT_REGEX = /,(?=(?:[^"]*"[^"]*")*[^"]*$)/g;

type Declaration = {
  property: string;
  value: string;
};

function toArrayLimited(set: Set<string>, limit: number) {
  return Array.from(set).slice(0, limit);
}

function cleanValue(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

async function fetchCssText(urls: string[]) {
  const limitedUrls = urls.slice(0, 15);
  const responses = await Promise.allSettled(
    limitedUrls.map(async (href) => {
      const response = await fetch(href, { cache: "no-store" });
      if (!response.ok) {
        return "";
      }
      return response.text();
    })
  );

  return responses
    .filter((r): r is PromiseFulfilledResult<string> => r.status === "fulfilled")
    .map((r) => r.value)
    .join("\n");
}

function extractDeclarations(cssText: string) {
  const declarations: Declaration[] = [];
  let match: RegExpExecArray | null;
  while ((match = DECLARATION_REGEX.exec(cssText)) !== null) {
    const property = match[1]?.toLowerCase();
    const value = cleanValue(match[2] ?? "");
    if (!property || !value) {
      continue;
    }
    declarations.push({ property, value });
  }
  return declarations;
}

function extractFontFamilies(value: string) {
  return value
    .split(FONT_SPLIT_REGEX)
    .map((token) => token.replace(/['"]/g, "").trim())
    .filter(Boolean);
}

function extractNumericTokens(value: string) {
  const values = value.match(/-?\d*\.?\d+(?:px|rem|em|%)?/g);
  return values?.map((token) => token.trim()) ?? [];
}

export async function analyzeCssTokens(rawHtml: string, baseUrl: string): Promise<CssTokenAnalysis> {
  const $ = load(rawHtml);

  const inlineCss = $("style")
    .map((_, el) => $(el).html() ?? "")
    .get()
    .join("\n");

  const elementStyleAttributes = $("[style]")
    .map((_, el) => ($(el).attr("style") ?? "").trim())
    .get()
    .join("\n");

  const styleSheetUrls = $("link[rel='stylesheet']")
    .map((_, el) => $(el).attr("href"))
    .get()
    .filter((href): href is string => Boolean(href))
    .map((href) => new URL(href, baseUrl).toString());

  const remoteCss = await fetchCssText(styleSheetUrls);
  const cssText = `${inlineCss}\n${elementStyleAttributes}\n${remoteCss}`;
  const declarations = extractDeclarations(cssText);

  const colorSet = new Set<string>();
  const fontFamilySet = new Set<string>();
  const spacingSet = new Set<string>();
  const radiusSet = new Set<string>();
  const shadowSet = new Set<string>();
  const fontSizeSet = new Set<string>();
  const lineHeightSet = new Set<string>();

  for (const declaration of declarations) {
    const { property, value } = declaration;

    const colorMatches = value.match(COLOR_REGEX) ?? [];
    for (const color of colorMatches) {
      colorSet.add(cleanValue(color));
    }

    if (property.includes("font-family")) {
      for (const family of extractFontFamilies(value)) {
        fontFamilySet.add(family);
      }
    }

    if (property === "font-size") {
      for (const token of extractNumericTokens(value)) {
        fontSizeSet.add(token);
      }
    }

    if (property === "line-height") {
      lineHeightSet.add(value);
    }

    if (/(?:margin|padding|gap|inset|top|right|bottom|left)/.test(property)) {
      for (const token of extractNumericTokens(value)) {
        spacingSet.add(token);
      }
    }

    if (property.includes("radius")) {
      for (const token of extractNumericTokens(value)) {
        radiusSet.add(token);
      }
    }

    if (property.includes("shadow")) {
      shadowSet.add(value);
    }
  }

  return {
    colors: toArrayLimited(colorSet, 24),
    fontFamilies: toArrayLimited(fontFamilySet, 16),
    spacingValues: toArrayLimited(spacingSet, 24),
    radiusValues: toArrayLimited(radiusSet, 12),
    shadowValues: toArrayLimited(shadowSet, 10),
    fontSizeValues: toArrayLimited(fontSizeSet, 16),
    lineHeightValues: toArrayLimited(lineHeightSet, 16)
  };
}
