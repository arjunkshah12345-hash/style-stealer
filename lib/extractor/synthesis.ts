import type { CleanDesignSpec, CssTokenAnalysis, FirecrawlBranding } from "./types";

type OpenRouterResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

function normalizeColor(value: string) {
  const cleaned = value.trim();
  if (!cleaned) {
    return "";
  }
  if (cleaned === "transparent" || cleaned === "currentColor") {
    return "";
  }
  if (cleaned.includes("var(")) {
    return "";
  }
  return cleaned;
}

function sanitizeColorTokens(tokens: string[]) {
  const seen = new Set<string>();
  const output: string[] = [];
  for (const token of tokens) {
    const normalized = normalizeColor(token);
    if (!normalized) {
      continue;
    }
    const key = normalized.toLowerCase();
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    output.push(normalized);
  }
  return output.slice(0, 20);
}

function sanitizeValueTokens(tokens: string[], maxLen = 24) {
  return Array.from(new Set(tokens.map((value) => value.trim()).filter((value) => value && value.length <= maxLen)));
}

function extractJsonObject(raw: string) {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    return null;
  }
  return raw.slice(start, end + 1);
}

function normalizePrimaryFontFamily(value: string) {
  const first = value.split(",")[0]?.replace(/['"]/g, "").trim();
  if (!first) {
    return "";
  }

  const genericFamilies = new Set([
    "serif",
    "sans-serif",
    "monospace",
    "cursive",
    "fantasy",
    "system-ui",
    "ui-sans-serif",
    "ui-serif",
    "ui-monospace",
    "-apple-system"
  ]);

  if (genericFamilies.has(first.toLowerCase())) {
    return "";
  }

  return first;
}

function withGoogleFontsLink(value: string) {
  const family = normalizePrimaryFontFamily(value);
  if (!family) {
    return value;
  }
  return `${value} ([Google Fonts](https://fonts.google.com/?query=${encodeURIComponent(family)}))`;
}

function buildFallbackSpec(params: {
  title: string;
  host: string;
  branding?: FirecrawlBranding;
  cssTokens: CssTokenAnalysis;
}): CleanDesignSpec {
  const { title, host, branding, cssTokens } = params;
  const colors = sanitizeColorTokens([
    ...(branding?.colors ? Object.values(branding.colors) : []),
    ...cssTokens.colors
  ]);
  const fonts = sanitizeValueTokens([
    ...(branding?.fonts?.map((font) => font.family ?? "") ?? []),
    ...(branding?.typography?.fontFamilies ? Object.values(branding.typography.fontFamilies) : []),
    ...cssTokens.fontFamilies
  ]);
  const spacingValues = sanitizeValueTokens(cssTokens.spacingValues);
  const radiusValues = sanitizeValueTokens(cssTokens.radiusValues);

  return {
    designSystemName: title || host,
    summary: "Dark, high-contrast system with utility-first typography and border-led depth.",
    colors: {
      primary: colors[0] ?? "#3B9EFF",
      secondary: colors[1] ?? "#A1A4A5",
      accent: colors[2] ?? "#FF801F",
      background: colors.find((value) => value.includes("#000") || value === "black") ?? "#000000",
      text: colors.find((value) => value.includes("#fff") || value.includes("#f0f0f0")) ?? "#F0F0F0",
      border: colors.find((value) => value.includes("214") || value.includes("235")) ?? "rgba(214, 235, 253, 0.19)",
      mutedText: "#A1A4A5",
      additional: colors.slice(3, 10)
    },
    typography: {
      displayFamily: fonts[0] ?? "Inter",
      headingFamily: fonts[1] ?? fonts[0] ?? "Inter",
      bodyFamily: fonts[2] ?? "Inter",
      monoFamily: fonts.find((value) => /mono|code/i.test(value)) ?? "Commit Mono",
      heroSize: sanitizeValueTokens(cssTokens.fontSizeValues, 12)[0] ?? "96px",
      headingSize: sanitizeValueTokens(cssTokens.fontSizeValues, 12)[1] ?? "56px",
      bodySize: "16px",
      captionSize: "14px"
    },
    spacing: {
      baseUnit: branding?.spacing?.baseUnit ? `${branding.spacing.baseUnit}px` : "4px",
      scale: spacingValues.slice(0, 10),
      sectionGap: "56px",
      containerMaxWidth: "1280px"
    },
    radius: {
      primary: branding?.spacing?.borderRadius ?? radiusValues[0] ?? "16px",
      secondary: radiusValues[1] ?? "8px",
      pill: "9999px"
    },
    components: {
      buttons: ["Primary transparent pill", "White solid pill", "Ghost button with frost border"],
      cards: ["Dark transparent panels", "Frost border containers", "Code preview panels"],
      inputs: ["Dark input with thin frost border", "Minimal 4px radius"],
      navigation: ["Sticky top navigation", "Favorit nav links with positive tracking"]
    },
    motion: {
      style: "Subtle and restrained",
      interactions: ["Opacity hover on pills", "Soft reveal transitions", "Border-emphasis focus states"]
    },
    implementationNotes: [
      "Use border-led depth instead of heavy shadows.",
      "Keep palette tightly constrained to dark neutrals + accent signals.",
      "Reserve brighter accents for interactive and semantic highlights."
    ]
  };
}

export function formatCleanDesignMarkdown(params: {
  targetUrl: string;
  host: string;
  analyzedAt: string;
  spec: CleanDesignSpec;
}) {
  const { spec } = params;

  return `# Design System: ${spec.designSystemName}

## 1. Color System
- **Primary**: ${spec.colors.primary}
- **Secondary**: ${spec.colors.secondary}
- **Accent**: ${spec.colors.accent}
- **Background**: ${spec.colors.background}
- **Text**: ${spec.colors.text}
- **Border**: ${spec.colors.border}
- **Muted Text**: ${spec.colors.mutedText}
- **Additional Colors**: ${spec.colors.additional.length > 0 ? spec.colors.additional.join(", ") : "Not detected"}

## 2. Typography
- **Display Font**: ${withGoogleFontsLink(spec.typography.displayFamily)}
- **Heading Font**: ${withGoogleFontsLink(spec.typography.headingFamily)}
- **Body Font**: ${withGoogleFontsLink(spec.typography.bodyFamily)}
- **Monospace Font**: ${withGoogleFontsLink(spec.typography.monoFamily)}
- **Hero Size**: ${spec.typography.heroSize}
- **Heading Size**: ${spec.typography.headingSize}
- **Body Size**: ${spec.typography.bodySize}
- **Caption Size**: ${spec.typography.captionSize}

## 3. Spacing & Layout
- **Base Unit**: ${spec.spacing.baseUnit}
- **Spacing Scale**: ${spec.spacing.scale.length > 0 ? spec.spacing.scale.join(", ") : "Not detected"}
- **Section Gap**: ${spec.spacing.sectionGap}
- **Container Max Width**: ${spec.spacing.containerMaxWidth}

## 4. Radius Scale
- **Primary Radius**: ${spec.radius.primary}
- **Secondary Radius**: ${spec.radius.secondary}
- **Pill Radius**: ${spec.radius.pill}

## 5. Component System
- **Buttons**:
${spec.components.buttons.map((item) => `  - ${item}`).join("\n")}
- **Cards / Containers**:
${spec.components.cards.map((item) => `  - ${item}`).join("\n")}
- **Inputs**:
${spec.components.inputs.map((item) => `  - ${item}`).join("\n")}
- **Navigation**:
${spec.components.navigation.map((item) => `  - ${item}`).join("\n")}

## 6. Motion & Interactions
- **Motion Style**: ${spec.motion.style}
- **Interaction Patterns**:
${spec.motion.interactions.map((item) => `  - ${item}`).join("\n")}

## 7. Implementation Notes
${spec.implementationNotes.map((note) => `- ${note}`).join("\n")}
`;
}

export async function synthesizeCleanDesignSpec(params: {
  title: string;
  host: string;
  targetUrl: string;
  analyzedAt: string;
  branding?: FirecrawlBranding;
  cssTokens: CssTokenAnalysis;
  rawMarkdown: string;
}) {
  const { title, host, targetUrl, analyzedAt, branding, cssTokens, rawMarkdown } = params;
  const fallback = buildFallbackSpec({ title, host, branding, cssTokens });

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return {
      markdown: formatCleanDesignMarkdown({ targetUrl, host, analyzedAt, spec: fallback }),
      usedAi: false,
      model: undefined as string | undefined
    };
  }

  const model = process.env.OPENROUTER_MODEL ?? "meta-llama/llama-3.3-70b-instruct:free";
  const sanitizedPayload = {
    host,
    title,
    branding: {
      colorScheme: branding?.colorScheme,
      colors: branding?.colors,
      fontFamilies: branding?.typography?.fontFamilies,
      fontSizes: branding?.typography?.fontSizes,
      spacing: branding?.spacing
    },
    cssTokens: {
      colors: sanitizeColorTokens(cssTokens.colors),
      fontFamilies: sanitizeValueTokens(cssTokens.fontFamilies),
      spacing: sanitizeValueTokens(cssTokens.spacingValues),
      radius: sanitizeValueTokens(cssTokens.radiusValues),
      fontSizes: sanitizeValueTokens(cssTokens.fontSizeValues),
      lineHeights: sanitizeValueTokens(cssTokens.lineHeightValues, 20)
    },
    rawMarkdown
  };

  const systemPrompt =
    "You normalize noisy design extraction data into concise, implementation-ready design system JSON. Return strict JSON only.";
  const userPrompt = `Return JSON with this exact shape:
{
  "designSystemName": "string",
  "summary": "string",
  "colors": {
    "primary": "string",
    "secondary": "string",
    "accent": "string",
    "background": "string",
    "text": "string",
    "border": "string",
    "mutedText": "string",
    "additional": ["string"]
  },
  "typography": {
    "displayFamily": "string",
    "headingFamily": "string",
    "bodyFamily": "string",
    "monoFamily": "string",
    "heroSize": "string",
    "headingSize": "string",
    "bodySize": "string",
    "captionSize": "string"
  },
  "spacing": {
    "baseUnit": "string",
    "scale": ["string"],
    "sectionGap": "string",
    "containerMaxWidth": "string"
  },
  "radius": {
    "primary": "string",
    "secondary": "string",
    "pill": "string"
  },
  "components": {
    "buttons": ["string"],
    "cards": ["string"],
    "inputs": ["string"],
    "navigation": ["string"]
  },
  "motion": {
    "style": "string",
    "interactions": ["string"]
  },
  "implementationNotes": ["string"]
}

Rules:
- Deduplicate and clean noisy tokens.
- Prefer canonical values over exhaustive lists.
- Keep "additional" arrays concise (max 8 items).
- If uncertain, infer sensible defaults from the provided data.

Input:
${JSON.stringify(sanitizedPayload)}`;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: 0.2
      }),
      cache: "no-store"
    });

    if (!response.ok) {
      const fallbackMarkdown = formatCleanDesignMarkdown({
        targetUrl,
        host,
        analyzedAt,
        spec: fallback
      });
      return { markdown: fallbackMarkdown, usedAi: false, model };
    }

    const json = (await response.json()) as OpenRouterResponse;
    const content = json.choices?.[0]?.message?.content ?? "";
    const extracted = extractJsonObject(content);
    if (!extracted) {
      const fallbackMarkdown = formatCleanDesignMarkdown({
        targetUrl,
        host,
        analyzedAt,
        spec: fallback
      });
      return { markdown: fallbackMarkdown, usedAi: false, model };
    }

    const spec = JSON.parse(extracted) as CleanDesignSpec;
    const markdown = formatCleanDesignMarkdown({ targetUrl, host, analyzedAt, spec });
    return { markdown, usedAi: true, model };
  } catch {
    const fallbackMarkdown = formatCleanDesignMarkdown({ targetUrl, host, analyzedAt, spec: fallback });
    return { markdown: fallbackMarkdown, usedAi: false, model };
  }
}
