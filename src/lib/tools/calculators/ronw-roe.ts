import { CalculatorFn } from "../types";
import { parseNum, isPositive, isNonNegative, formatPercent } from "../helpers";

export const calculateRonwRoe: CalculatorFn = (inputs) => {
  const patCr = parseNum(inputs.patCr);
  const netWorthCr = parseNum(inputs.netWorthCr);
  const totalDebtCr = parseNum(inputs.totalDebtCr);

  const errors: Record<string, string> = {};
  if (!Number.isFinite(patCr)) errors.patCr = "Enter PAT in ₹ Crores.";
  if (!isPositive(netWorthCr)) errors.netWorthCr = "Net worth must be > ₹0 Cr.";
  if (!isNonNegative(totalDebtCr)) errors.totalDebtCr = "Total debt must be >= ₹0 Cr.";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Return on Net Worth (RoNW)", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const ronw = (patCr / netWorthCr) * 100;
  const debtToEquity = totalDebtCr / netWorthCr;

  return {
    valid: true,
    primaryLabel: "Return on Net Worth (RoNW / ROE)",
    primaryValue: formatPercent(ronw, { showSign: true }),
    primarySubtext: `Debt-to-Equity Ratio: ${debtToEquity.toFixed(2)}x`,
    primaryTone: ronw >= 15 ? "positive" : ronw > 0 ? "accent" : "negative",
    secondaryMetrics: [
      { label: "RoNW / ROE", value: formatPercent(ronw), tone: ronw >= 15 ? "positive" : "neutral" },
      { label: "Debt / Equity", value: `${debtToEquity.toFixed(2)}x`, tone: debtToEquity <= 1 ? "positive" : "negative" },
      { label: "Net Worth", value: `₹${netWorthCr.toFixed(2)} Cr` },
    ],
    breakdown: [
      { label: "Profit After Tax (PAT)", value: `₹${patCr.toFixed(2)} Cr` },
      { label: "Shareholders' Net Worth", value: `₹${netWorthCr.toFixed(2)} Cr` },
      { label: "Total Borrowings / Debt", value: `₹${totalDebtCr.toFixed(2)} Cr` },
      { label: "RoNW (PAT / Net Worth × 100)", value: formatPercent(ronw), highlight: ronw >= 15 ? "positive" : "neutral" },
      { label: "Debt-to-Equity (Debt / Net Worth)", value: `${debtToEquity.toFixed(2)}x` },
    ],
  };
};
