import { CalculatorFn } from "../types";
import { parseNum, isPositive, formatINR, formatIndianNumber } from "../helpers";

export const calculateIpoWatchlistEntry: CalculatorFn = (inputs) => {
  const issuePrice = parseNum(inputs.issuePrice);
  const lotSize = parseNum(inputs.lotSize);

  const errors: Record<string, string> = {};
  if (!isPositive(issuePrice)) errors.issuePrice = "Enter valid issue price (> ₹0).";
  if (!isPositive(lotSize) || !Number.isInteger(lotSize)) errors.lotSize = "Enter valid lot size (>= 1).";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "1 Lot Capital", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const oneLotCost = issuePrice * lotSize;
  return {
    valid: true,
    primaryLabel: "1 Lot Required Capital",
    primaryValue: formatINR(oneLotCost, { decimals: 2 }),
    primarySubtext: `${formatIndianNumber(lotSize)} shares @ ${formatINR(issuePrice, { decimals: 2 })}`,
    primaryTone: "accent",
    secondaryMetrics: [
      { label: "Issue Price", value: formatINR(issuePrice, { decimals: 2 }) },
      { label: "Lot Size", value: `${formatIndianNumber(lotSize)} shares` },
    ],
    breakdown: [
      { label: "1 Lot Cost", value: formatINR(oneLotCost, { decimals: 2 }), highlight: "positive" },
    ],
  };
};
