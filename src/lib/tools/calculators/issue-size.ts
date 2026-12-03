import { CalculatorFn } from "../types";
import { parseNum, isPositive, isNonNegative, formatLakhCrore, formatPercent, formatINR } from "../helpers";

export const calculateIssueSize: CalculatorFn = (inputs) => {
  const freshSharesLakh = parseNum(inputs.freshSharesLakh);
  const ofsSharesLakh = parseNum(inputs.ofsSharesLakh);
  const upperPrice = parseNum(inputs.upperPrice);

  const errors: Record<string, string> = {};
  if (!isNonNegative(freshSharesLakh)) errors.freshSharesLakh = "Fresh issue shares must be >= 0 Lakh.";
  if (!isNonNegative(ofsSharesLakh)) errors.ofsSharesLakh = "OFS shares must be >= 0 Lakh.";
  if (isNonNegative(freshSharesLakh) && isNonNegative(ofsSharesLakh) && freshSharesLakh + ofsSharesLakh <= 0) {
    errors.freshSharesLakh = "Total shares (Fresh + OFS) must be > 0.";
  }
  if (!isPositive(upperPrice)) errors.upperPrice = "Enter upper band price (> ₹0).";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Total IPO Issue Size", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const freshInr = freshSharesLakh * 1e5 * upperPrice;
  const ofsInr = ofsSharesLakh * 1e5 * upperPrice;
  const totalInr = freshInr + ofsInr;
  const freshPct = (freshInr / totalInr) * 100;
  const ofsPct = (ofsInr / totalInr) * 100;

  return {
    valid: true,
    primaryLabel: "Total IPO Issue Size",
    primaryValue: formatLakhCrore(totalInr),
    primarySubtext: `Fresh Issue: ${formatPercent(freshPct, { decimals: 1 })} • OFS: ${formatPercent(ofsPct, { decimals: 1 })}`,
    primaryTone: "accent",
    secondaryMetrics: [
      { label: "Fresh Issue", value: formatLakhCrore(freshInr), tone: "positive" },
      { label: "Offer for Sale (OFS)", value: formatLakhCrore(ofsInr) },
      { label: "Total Shares", value: `${(freshSharesLakh + ofsSharesLakh).toFixed(2)} Lakh` },
    ],
    breakdown: [
      { label: "Upper Band Price", value: formatINR(upperPrice, { decimals: 2 }) },
      { label: `Fresh Issue (${freshSharesLakh.toFixed(2)}L shares)`, value: `${formatLakhCrore(freshInr)} (${formatPercent(freshPct, { decimals: 1 })})`, highlight: "positive" },
      { label: `Offer for Sale (${ofsSharesLakh.toFixed(2)}L shares)`, value: `${formatLakhCrore(ofsInr)} (${formatPercent(ofsPct, { decimals: 1 })})` },
      { label: "Total Public Issue Size", value: formatLakhCrore(totalInr), highlight: "positive" },
    ],
    chartBars: [
      { label: "Fresh Issue", value: freshInr, display: formatLakhCrore(freshInr), color: "up" },
      { label: "OFS", value: ofsInr, display: formatLakhCrore(ofsInr), color: "accent" },
    ],
  };
};
