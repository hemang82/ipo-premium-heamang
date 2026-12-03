import { CalculatorFn } from "../types";
import { parseNum, isPositive, toPaise, fromPaise, formatINR, formatIndianNumber } from "../helpers";

export const calculateSmeLotSize: CalculatorFn = (inputs) => {
  const budget = parseNum(inputs.budget);
  const issuePrice = parseNum(inputs.issuePrice);
  const smeLotSize = parseNum(inputs.smeLotSize);

  const errors: Record<string, string> = {};
  if (!isPositive(budget)) errors.budget = "Enter budget (> ₹0).";
  if (!isPositive(issuePrice)) errors.issuePrice = "Enter SME IPO price (> ₹0).";
  if (!isPositive(smeLotSize) || !Number.isInteger(smeLotSize)) errors.smeLotSize = "SME lot size must be a whole number.";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Affordable SME Lots", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const lotCost = fromPaise(toPaise(issuePrice) * smeLotSize);
  const lots = Math.floor(budget / lotCost);
  const totalShares = lots * smeLotSize;
  const totalInvested = fromPaise(toPaise(lotCost) * lots);
  const remaining = fromPaise(toPaise(budget) - toPaise(totalInvested));

  const warnings: string[] = [
    "SME IPOs typically require minimum 2 lots (around ₹2,00,000+) for Retail/Individual investors under updated SEBI SME rules. Check RHP lot rules.",
  ];
  if (lots === 0) {
    warnings.push(`Budget (${formatINR(budget)}) is below 1 SME lot cost (${formatINR(lotCost)}).`);
  }

  return {
    valid: true,
    primaryLabel: "Affordable SME Lots",
    primaryValue: `${lots} Lot${lots !== 1 ? "s" : ""}`,
    primarySubtext: `${formatIndianNumber(totalShares)} shares • 1 SME Lot = ${formatINR(lotCost)}`,
    primaryTone: lots > 0 ? "positive" : "negative",
    secondaryMetrics: [
      { label: "Cost per SME Lot", value: formatINR(lotCost) },
      { label: "Total Shares", value: formatIndianNumber(totalShares) },
      { label: "Remaining Cash", value: formatINR(remaining) },
    ],
    breakdown: [
      { label: "Available Budget", value: formatINR(budget) },
      { label: "SME Lot Size", value: `${formatIndianNumber(smeLotSize)} shares` },
      { label: "1 SME Lot Cost", value: formatINR(lotCost) },
      { label: "Lots Affordable", value: `${lots} lots`, highlight: lots > 0 ? "positive" : "negative" },
      { label: "Total Invested", value: formatINR(totalInvested) },
      { label: "Unused Balance", value: formatINR(remaining) },
    ],
    warnings,
  };
};
