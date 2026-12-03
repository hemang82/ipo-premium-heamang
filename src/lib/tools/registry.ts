import { ToolCategory, ToolDefinition } from "./types";
import { APPLICATION_TOOLS } from "./data/application-tools";
import { RETURNS_HNI_TAX_TOOLS } from "./data/returns-hni-tax-tools";
import { VALUATION_SME_TOOLS } from "./data/valuation-sme-tools";

/**
 * Single Source of Truth for all IPO Tools & Calculators.
 * Adding a new tool = 1 calculator file + 1 registry entry.
 */
export const TOOLS_REGISTRY: ToolDefinition[] = [
  ...APPLICATION_TOOLS,
  ...RETURNS_HNI_TAX_TOOLS,
  ...VALUATION_SME_TOOLS,
];

export const TOOL_CATEGORIES: ("All" | ToolCategory)[] = [
  "All",
  "Application & Allotment",
  "Returns & Profit",
  "HNI & Funding",
  "Valuation & Fundamentals",
  "SME IPO",
  "Tax & Charges",
  "Comparison",
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS_REGISTRY.find((t) => t.slug === slug);
}

export function getRelatedTools(tool: ToolDefinition): ToolDefinition[] {
  return tool.relatedSlugs
    .map((slug) => getToolBySlug(slug))
    .filter((t): t is ToolDefinition => Boolean(t))
    .slice(0, 4);
}
