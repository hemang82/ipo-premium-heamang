import { CalculatorFn } from "../types";
import { TOOLS_CONFIG } from "../config";
import { parseNum, isPositive, toPaise, fromPaise, formatINR, formatIndianNumber } from "../helpers";

export const calculateLotSize: CalculatorFn = (inputs) => {
  const budget = parseNum(inputs.budget);
  const issuePrice = parseNum(inputs.issuePrice);
  const lotSize = parseNum(inputs.lotSize);

  const errors: Record<string, string> = {};
  if (!isPositive(budget)) errors.budget = "Enter an investment budget (> ₹0).";
  if (!isPositive(issuePrice)) errors.issuePrice = "Enter issue / cut-off price (> ₹0).";
  if (!isPositive(lotSize) || !Number.isInteger(lotSize)) errors.lotSize = "Lot size must be a whole number.";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Lots You Can Apply", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const lotCostP = toPaise(issuePrice) * lotSize;
  const lotCost = fromPaise(lotCostP);
  const lots = Math.floor(budget / lotCost);
  const totalShares = lots * lotSize;
  const totalInvested = fromPaise(lotCostP * lots);
  const remaining = fromPaise(toPaise(budget) - lotCostP * lots);
  const maxRetailLots = Math.max(1, Math.floor(TOOLS_CONFIG.sebi.retailCapInr / lotCost));

  const warnings: string[] = [];
  if (lots === 0) {
    warnings.push(`Budget (${formatINR(budget)}) is below 1 lot cost (${formatINR(lotCost)}).`);
  }

  return {
    valid: true,
    primaryLabel: "Affordable IPO Lots",
    primaryValue: `${lots} Lot${lots !== 1 ? "s" : ""}`,
    primarySubtext: `${formatIndianNumber(totalShares)} shares • Capital used: ${formatINR(totalInvested)}`,
    primaryTone: lots > 0 ? "positive" : "negative",
    secondaryMetrics: [
      { label: "Cost per Lot", value: formatINR(lotCost) },
      { label: "Total Shares", value: formatIndianNumber(totalShares) },
      { label: "Unused Balance", value: formatINR(remaining) },
    ],
    breakdown: [
      { label: "Your Budget", value: formatINR(budget) },
      { label: "Cost of 1 Lot", value: formatINR(lotCost) },
      { label: "Lots Affordable", value: `${lots} lots`, highlight: lots > 0 ? "positive" : "negative" },
      { label: "Total Shares", value: formatIndianNumber(totalShares) },
      { label: "Total Invested", value: formatINR(totalInvested) },
      { label: "Remaining Cash", value: formatINR(remaining) },
      { label: "Max Retail Lots (₹2L Cap)", value: `${maxRetailLots} lots` },
    ],
    warnings,
  };
};
