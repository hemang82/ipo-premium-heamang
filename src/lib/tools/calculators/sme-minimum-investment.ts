import { CalculatorFn } from "../types";
import { TOOLS_CONFIG } from "../config";
import { parseNum, isPositive, toPaise, fromPaise, formatINR, formatIndianNumber } from "../helpers";

export const calculateSmeMinimumInvestment: CalculatorFn = (inputs) => {
  const issuePrice = parseNum(inputs.issuePrice);
  const smeLotSize = parseNum(inputs.smeLotSize);
  const minRetailLots = parseNum(inputs.minRetailLots);

  const errors: Record<string, string> = {};
  if (!isPositive(issuePrice)) errors.issuePrice = "Enter SME upper price (> ₹0).";
  if (!isPositive(smeLotSize) || !Number.isInteger(smeLotSize)) errors.smeLotSize = "SME lot size must be a whole number.";
  if (!isPositive(minRetailLots) || !Number.isInteger(minRetailLots)) errors.minRetailLots = "Minimum lots must be >= 1.";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Minimum SME Investment", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const oneLotCost = fromPaise(toPaise(issuePrice) * smeLotSize);
  const minInvestment = fromPaise(toPaise(oneLotCost) * minRetailLots);
  const totalShares = smeLotSize * minRetailLots;
  const upiEligible = minInvestment <= TOOLS_CONFIG.sebi.upiMandateLimitInr;

  return {
    valid: true,
    primaryLabel: "Minimum SME Application Amount",
    primaryValue: formatINR(minInvestment, { decimals: 2 }),
    primarySubtext: `${minRetailLots} lot(s) × ${formatIndianNumber(smeLotSize)} shares = ${formatIndianNumber(totalShares)} shares`,
    primaryTone: "accent",
    secondaryMetrics: [
      { label: "1 Lot Cost", value: formatINR(oneLotCost) },
      { label: "Total Min Shares", value: formatIndianNumber(totalShares) },
      { label: "UPI Eligible", value: upiEligible ? "Yes (≤ ₹5L)" : "No (Use ASBA)", tone: upiEligible ? "positive" : "negative" },
    ],
    breakdown: [
      { label: "SME Issue Price", value: formatINR(issuePrice, { decimals: 2 }) },
      { label: "1 Lot Shares", value: formatIndianNumber(smeLotSize) },
      { label: "Minimum Lots Required", value: `${minRetailLots} lot(s)` },
      { label: "Minimum Capital Required", value: formatINR(minInvestment, { decimals: 2 }), highlight: "positive" },
    ],
  };
};
