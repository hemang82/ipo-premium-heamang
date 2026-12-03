import { CalculatorFn } from "../types";
import { parseNum, isPositive, formatINR, formatPercent } from "../helpers";

export const calculatePeRatio: CalculatorFn = (inputs) => {
  const issuePrice = parseNum(inputs.issuePrice);
  const eps = parseNum(inputs.eps);
  const sectorPe = parseNum(inputs.sectorPe);

  const errors: Record<string, string> = {};
  if (!isPositive(issuePrice)) errors.issuePrice = "Enter issue price (> ₹0).";
  if (!Number.isFinite(eps) || eps <= 0) errors.eps = "P/E is undefined for EPS ≤ 0 (company is loss-making or breakeven).";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "IPO P/E Ratio", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const pe = issuePrice / eps;
  const hasSector = Number.isFinite(sectorPe) && sectorPe > 0;
  const diffPct = hasSector ? ((pe - sectorPe) / sectorPe) * 100 : 0;

  return {
    valid: true,
    primaryLabel: "Price-to-Earnings (P/E) Ratio",
    primaryValue: `${pe.toFixed(2)}x`,
    primarySubtext: hasSector
      ? `${diffPct > 0 ? "At a premium of" : "At a discount of"} ${formatPercent(Math.abs(diffPct))} vs Sector P/E (${sectorPe.toFixed(1)}x)`
      : `Earnings Yield: ${formatPercent((eps / issuePrice) * 100)}`,
    primaryTone: hasSector ? (diffPct <= 0 ? "positive" : "negative") : "accent",
    secondaryMetrics: [
      { label: "Issue Price", value: formatINR(issuePrice, { decimals: 2 }) },
      { label: "EPS", value: formatINR(eps, { decimals: 2 }) },
      { label: "Earnings Yield", value: formatPercent((eps / issuePrice) * 100) },
    ],
    breakdown: [
      { label: "IPO Issue Price", value: formatINR(issuePrice, { decimals: 2 }) },
      { label: "Earnings Per Share (EPS)", value: formatINR(eps, { decimals: 2 }) },
      { label: "IPO P/E Multiple", value: `${pe.toFixed(2)}x`, highlight: "positive" },
      ...(hasSector ? [{ label: "Industry / Sector Avg P/E", value: `${sectorPe.toFixed(2)}x` }] : []),
    ],
  };
};
