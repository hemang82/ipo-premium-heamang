/**
 * Shared TypeScript types for the Tools & Calculators Module
 */

export type ToolCategory =
  | "Application & Allotment"
  | "Returns & Profit"
  | "HNI & Funding"
  | "Valuation & Fundamentals"
  | "SME IPO"
  | "Comparison"
  | "Tax & Charges";

export type ToolBadge = "Most Used" | "New" | "HNI" | "SME" | "Tax";

export type InputFieldType = "number" | "select" | "date" | "text";

export interface ToolInputOption {
  label: string;
  value: string;
}

export interface ToolInputField {
  key: string;
  label: string;
  type: InputFieldType;
  defaultValue: string | number;
  placeholder?: string;
  helperText?: string;
  unit?: string; // e.g., "₹", "%", "shares", "lots", "days"
  min?: number;
  max?: number;
  step?: number;
  options?: ToolInputOption[];
  optional?: boolean;
}

export interface BreakdownRow {
  label: string;
  value: string;
  subtext?: string;
  highlight?: "positive" | "negative" | "neutral";
}

export interface SecondaryMetric {
  label: string;
  value: string;
  tone?: "positive" | "negative" | "neutral" | "accent";
}

export interface ToolCalculationResult {
  valid: boolean;
  errors?: Record<string, string>;
  primaryLabel: string;
  primaryValue: string;
  primarySubtext?: string;
  primaryTone?: "positive" | "negative" | "neutral" | "accent";
  secondaryMetrics: SecondaryMetric[];
  breakdown: BreakdownRow[];
  warnings?: string[];
  /** Optional chart bars for lightweight inline SVG visualization */
  chartBars?: { label: string; value: number; display: string; color?: "accent" | "up" | "dn" | "mut" }[];
}

export type CalculatorFn = (inputs: Record<string, string | number>) => ToolCalculationResult;

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolWorkedExample {
  scenario: string;
  inputsSummary: string[];
  resultSummary: string;
}

export interface ToolDefinition {
  slug: string;
  title: string;
  shortDescription: string;
  seoTitle: string; // Strictly <= 60 chars
  seoDescription: string; // Strictly <= 160 chars
  category: ToolCategory;
  badges?: ToolBadge[];
  iconName: string; // Lucide icon identifier
  relatedSlugs: string[];
  inputsSchema: ToolInputField[];
  calculate: CalculatorFn;
  formulaExplanation: {
    formula: string;
    variables: { symbol: string; meaning: string }[];
  };
  workedExample: ToolWorkedExample;
  howToRead: string[];
  commonMistakes: string[];
  faqs: ToolFaq[];
  lastReviewed: string;
  /** Optional interactive widget mode for special client-side tools */
  specialMode?: "watchlist" | "countdown" | "allocation" | "snapshot" | "compare" | "peers";
  manualDataNote?: string;
}
