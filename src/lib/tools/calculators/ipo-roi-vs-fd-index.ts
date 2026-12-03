import { CalculatorFn } from "../types";
import { parseNum, isPositive, isNonNegative, formatINR, formatPercent } from "../helpers";

export const calculateIpoRoiVsFdIndex: CalculatorFn = (inputs) => {
  const investedAmount = parseNum(inputs.investedAmount);
  const ipoExitValue = parseNum(inputs.ipoExitValue);
  const holdingDays = parseNum(inputs.holdingDays);
  const fdRate = parseNum(inputs.fdRate);
  const indexRate = parseNum(inputs.indexRate);

  const errors: Record<string, string> = {};
  if (!isPositive(investedAmount)) errors.investedAmount = "Enter invested amount (> ₹0).";
  if (!isPositive(ipoExitValue)) errors.ipoExitValue = "Enter IPO exit value (> ₹0).";
  if (!isPositive(holdingDays)) errors.holdingDays = "Holding days must be >= 1.";
  if (!isNonNegative(fdRate)) errors.fdRate = "FD rate must be >= 0%.";
  if (!isNonNegative(indexRate)) errors.indexRate = "Index rate must be >= 0%.";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "IPO vs FD Alpha", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const years = holdingDays / 365;
  const ipoGain = ipoExitValue - investedAmount;
  const ipoRoi = (ipoGain / investedAmount) * 100;

  // Compound interest over holding period
  const fdValue = investedAmount * Math.pow(1 + fdRate / 100, years);
  const fdGain = fdValue - investedAmount;
  const fdRoi = (fdGain / investedAmount) * 100;

  const indexValue = investedAmount * Math.pow(1 + indexRate / 100, years);
  const indexGain = indexValue - investedAmount;
  const indexRoi = (indexGain / investedAmount) * 100;

  const alphaVsFd = ipoGain - fdGain;

  return {
    valid: true,
    primaryLabel: "Extra Gain vs Bank FD",
    primaryValue: formatINR(alphaVsFd, { decimals: 2, showSign: true }),
    primarySubtext: `IPO ROI ${formatPercent(ipoRoi, { showSign: true })} vs FD ${formatPercent(fdRoi)} (${holdingDays} days)`,
    primaryTone: alphaVsFd >= 0 ? "positive" : "negative",
    secondaryMetrics: [
      { label: "IPO Profit", value: formatINR(ipoGain, { decimals: 2, showSign: true }), tone: ipoGain >= 0 ? "positive" : "negative" },
      { label: "FD Return", value: formatINR(fdGain, { decimals: 2 }) },
      { label: "Index Return", value: formatINR(indexGain, { decimals: 2 }) },
    ],
    breakdown: [
      { label: "Invested Principal", value: formatINR(investedAmount, { decimals: 2 }) },
      { label: `IPO Profit (${formatPercent(ipoRoi, { showSign: true })})`, value: formatINR(ipoGain, { decimals: 2, showSign: true }), highlight: ipoGain >= 0 ? "positive" : "negative" },
      { label: `Bank FD @ ${fdRate}% p.a. (${formatPercent(fdRoi)})`, value: formatINR(fdGain, { decimals: 2 }) },
      { label: `Nifty 50 @ ${indexRate}% p.a. (${formatPercent(indexRoi)})`, value: formatINR(indexGain, { decimals: 2 }) },
      { label: "Outperformance vs FD", value: formatINR(alphaVsFd, { decimals: 2, showSign: true }), highlight: alphaVsFd >= 0 ? "positive" : "negative" },
    ],
    chartBars: [
      { label: "IPO Gain", value: Math.max(0, ipoGain), display: formatINR(ipoGain), color: ipoGain >= 0 ? "up" : "dn" },
      { label: "FD Gain", value: fdGain, display: formatINR(fdGain), color: "mut" },
      { label: "Index Gain", value: indexGain, display: formatINR(indexGain), color: "accent" },
    ],
  };
};
