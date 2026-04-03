import type { CssTokenAnalysis, FirecrawlBranding } from "./types";

function listOrFallback(items: string[], fallback: string) {
  return items.length > 0 ? items.join(", ") : fallback;
}

function mapToBulletLines(input?: Record<string, string | number>) {
  if (!input) {
    return "- Not detected";
  }
  const entries = Object.entries(input);
  if (entries.length === 0) {
    return "- Not detected";
  }
  return entries.map(([key, value]) => `- **${key}**: ${value}`).join("\n");
}

export function buildDesignMarkdown(params: {
  title: string;
  host: string;
  targetUrl: string;
  analyzedAt: string;
  branding?: FirecrawlBranding;
  css: CssTokenAnalysis;
}) {
  const { title, host, targetUrl, analyzedAt, branding, css } = params;
  const heading = title || host;

  const brandingColors = branding?.colors
    ? Object.entries(branding.colors).map(([key, value]) => `${key}: ${value}`)
    : [];
  const mergedColors = Array.from(new Set([...brandingColors, ...css.colors]));

  const brandingFonts = branding?.fonts?.map((font) => font.family ?? "").filter(Boolean) ?? [];
  const typographyFamilies = branding?.typography?.fontFamilies
    ? Object.values(branding.typography.fontFamilies).map((value) => `${value}`)
    : [];
  const mergedFonts = Array.from(new Set([...brandingFonts, ...typographyFamilies, ...css.fontFamilies]));

  const primaryRadius = branding?.spacing?.borderRadius ?? css.radiusValues[0] ?? "Not detected";
  const spacingBase = branding?.spacing?.baseUnit ? `${branding.spacing.baseUnit}px` : "Not detected";

  return `# Design System: ${heading}

## 1. Source & Scope
- **Target URL**: ${targetUrl}
- **Host**: ${host}
- **Analyzed At (UTC)**: ${analyzedAt}
- **Color Scheme**: ${branding?.colorScheme ?? "Not detected"}
- **Method**: Firecrawl branding extraction + CSS token analysis from HTML/stylesheets
- **Copyright Safety**: Structure and style system only. No page copy/content cloning.

## 2. Brand Colors
${mergedColors.length > 0 ? mergedColors.map((color) => `- ${color}`).join("\n") : "- Not detected"}

## 3. Typography
- **Detected Font Families**: ${listOrFallback(mergedFonts, "Not detected")}
- **Font Size Tokens**: ${listOrFallback(css.fontSizeValues, "Not detected")}
- **Line Height Tokens**: ${listOrFallback(css.lineHeightValues, "Not detected")}
- **Firecrawl Typography Families**:
${mapToBulletLines(branding?.typography?.fontFamilies)}
- **Firecrawl Font Sizes**:
${mapToBulletLines(branding?.typography?.fontSizes)}
- **Firecrawl Font Weights**:
${mapToBulletLines(branding?.typography?.fontWeights)}
- **Firecrawl Line Heights**:
${mapToBulletLines(branding?.typography?.lineHeights)}

## 4. Spacing & Layout Tokens
- **Base Spacing Unit**: ${spacingBase}
- **Detected Spacing Values**: ${listOrFallback(css.spacingValues, "Not detected")}
- **Primary Border Radius**: ${primaryRadius}
- **Detected Radius Tokens**: ${listOrFallback(css.radiusValues, "Not detected")}

## 5. Component Styling Hints
- **Firecrawl Components**:
${branding?.components && Object.keys(branding.components).length > 0
    ? Object.entries(branding.components)
        .map(([component, values]) => {
          const props = Object.entries(values ?? {})
            .map(([k, v]) => `${k}: ${v}`)
            .join(", ");
          return `- **${component}**: ${props || "No detailed values"}`;
        })
        .join("\n")
    : "- Not detected"}
- **Detected Box Shadows**: ${listOrFallback(css.shadowValues, "Not detected")}

## 6. Brand Assets & Personality
- **Logo**: ${branding?.logo ?? branding?.images?.logo ?? "Not detected"}
- **Favicon**: ${branding?.images?.favicon ?? "Not detected"}
- **OG Image**: ${branding?.images?.ogImage ?? "Not detected"}
- **Personality Signals**:
${mapToBulletLines(branding?.personality as Record<string, string | number> | undefined)}

## 7. AI Rebuild Prompt Snippet
Use this style system to build a new website with the same visual language:
- Keep palette and spacing tokens consistent.
- Reuse detected typography hierarchy and border-radius values.
- Match interaction states using detected accent colors.
- Preserve only style system and component behavior, not original content.
`;
}
