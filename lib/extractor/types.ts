export type FirecrawlBranding = {
  colorScheme?: string;
  logo?: string;
  colors?: Record<string, string>;
  fonts?: Array<{ family?: string }>;
  typography?: {
    fontFamilies?: Record<string, string>;
    fontSizes?: Record<string, string>;
    fontWeights?: Record<string, number | string>;
    lineHeights?: Record<string, string | number>;
  };
  spacing?: {
    baseUnit?: number;
    borderRadius?: string;
    padding?: Record<string, string>;
    margins?: Record<string, string>;
  };
  components?: Record<string, Record<string, string>>;
  icons?: Record<string, string>;
  images?: Record<string, string>;
  animations?: Record<string, string>;
  layout?: Record<string, string | number>;
  personality?: Record<string, string | string[]>;
};

export type CssTokenAnalysis = {
  colors: string[];
  fontFamilies: string[];
  spacingValues: string[];
  radiusValues: string[];
  shadowValues: string[];
  fontSizeValues: string[];
  lineHeightValues: string[];
};

export type StyleAnalysisResult = {
  targetUrl: string;
  host: string;
  title: string;
  analyzedAt: string;
  screenshot?: string;
  branding?: FirecrawlBranding;
  cssTokens: CssTokenAnalysis;
  generatedMarkdown: string;
};
