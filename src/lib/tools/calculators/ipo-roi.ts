import { CalculatorFn } from "../types";
import { parseNum, isPositive, formatINR, formatPercent } from "../helpers";

export const calculateIpoRoi: CalculatorFn = (inputs) => {
  const buyAmount = parseNum(inputs.buyAmount);
  const sellAmount = parseNum(inputs.sellAmount);
  const holdingDays = parseNum(inputs.holdingDays);

  const errors: Record<string, string> = {};
  if (!isPositive(buyAmount)) errors.buyAmount = "Enter invested amount (> ₹0).";
  if (!isPositive(sellAmount)) errors.sellAmount = "Enter exit / current value (> ₹0).";
  if (!Number.isFinite(holdingDays) || holdingDays < 0) errors.holdingDays = "Holding days must be >= 0.";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Absolute IPO ROI", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const profit = sellAmount - buyAmount;
  const absoluteRoi = (profit / buyAmount) * 100;
  const warnings: string[] = [];

  let annualisedRoiDisplay = "N/A (0 days)";
  let annualisedRoi = 0;
  if (holdingDays > 0) {
    annualisedRoi = (Math.pow(sellAmount / buyAmount, 365 / holdingDays) - 1) * 100;
    annualisedRoiDisplay = Number.isFinite(annualisedRoi) ? formatPercent(annualisedRoi, { showSign: true }) : "Extreme (>9999%)";
    if (holdingDays < 30 && profit > 0) {
      warnings.push("Annualizing very short-term listing gains (< 30 days) inflates CAGR significantly.");
    }
  } else {
    warnings.push("Holding days = 0: Annualized return is not applicable for same-day holding.");
  }

  return {
    valid: true,
    primaryLabel: "Absolute ROI",
    primaryValue: formatPercent(absoluteRoi, { showSign: true }),
    primarySubtext: `Net Gain: ${formatINR(profit, { decimals: 2, showSign: true })} • Annualised: ${annualisedRoiDisplay}`,
    primaryTone: profit >= 0 ? "positive" : "negative",
    secondaryMetrics: [
      { label: "Net Profit / Loss", value: formatINR(profit, { decimals: 2, showSign: true }), tone: profit >= 0 ? "positive" : "negative" },
      { label: "Annualised Return", value: annualisedRoiDisplay },
      { label: "Holding Period", value: `${holdingDays} day(s)` },
    ],
    breakdown: [
      { label: "Invested Capital", value: formatINR(buyAmount, { decimals: 2 }) },
      { label: "Exit / Current Value", value: formatINR(sellAmount, { decimals: 2 }) },
      { label: "Absolute Profit / Loss", value: formatINR(profit, { decimals: 2, showSign: true }), highlight: profit >= 0 ? "positive" : "negative" },
      { label: "Absolute ROI %", value: formatPercent(absoluteRoi, { showSign: true }), highlight: profit >= 0 ? "positive" : "negative" },
      { label: "Annualised ROI (365/days)", value: annualisedRoiDisplay },
    ],
    warnings,
  };
};
