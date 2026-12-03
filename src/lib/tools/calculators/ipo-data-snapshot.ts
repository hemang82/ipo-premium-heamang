import { CalculatorFn } from "../types";
import { parseNum, isPositive, formatINR, formatIndianNumber, formatLakhCrore } from "../helpers";

export const calculateIpoDataSnapshot: CalculatorFn = (inputs) => {
  const companyName = String(inputs.companyName || "Sample IPO").trim();
  const upperPrice = parseNum(inputs.upperPrice);
  const lotSize = parseNum(inputs.lotSize);
  const issueSizeCr = parseNum(inputs.issueSizeCr);
  const eps = parseNum(inputs.eps);

  const errors: Record<string, string> = {};
  if (!isPositive(upperPrice)) errors.upperPrice = "Enter upper issue price (> ₹0).";
  if (!isPositive(lotSize) || !Number.isInteger(lotSize)) errors.lotSize = "Enter lot size (>= 1).";
  if (!isPositive(issueSizeCr)) errors.issueSizeCr = "Enter total issue size in ₹ Cr (> 0).";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "IPO Snapshot Summary", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const lotCost = upperPrice * lotSize;
  const pe = Number.isFinite(eps) && eps > 0 ? upperPrice / eps : null;
  const totalSharesApprox = Math.round((issueSizeCr * 1e7) / upperPrice);

  return {
    valid: true,
    primaryLabel: `${companyName} — 1 Lot Cost`,
    primaryValue: formatINR(lotCost, { decimals: 2 }),
    primarySubtext: `Issue Size: ${formatLakhCrore(issueSizeCr * 1e7)} • ${pe ? `P/E: ${pe.toFixed(2)}x` : "P/E: N/A"}`,
    primaryTone: "accent",
    secondaryMetrics: [
      { label: "Issue Price", value: formatINR(upperPrice, { decimals: 2 }) },
      { label: "Lot Size", value: `${formatIndianNumber(lotSize)} shares` },
      { label: "Implied P/E", value: pe ? `${pe.toFixed(2)}x` : "Loss / N/A" },
    ],
    breakdown: [
      { label: "Company", value: companyName },
      { label: "Upper Price Band", value: formatINR(upperPrice, { decimals: 2 }) },
      { label: "Lot Size", value: `${formatIndianNumber(lotSize)} shares` },
      { label: "Minimum Retail Outlay", value: formatINR(lotCost, { decimals: 2 }), highlight: "positive" },
      { label: "Total Issue Size", value: `₹${issueSizeCr.toFixed(2)} Cr (${formatIndianNumber(totalSharesApprox)} shares)` },
      { label: "Valuation P/E", value: pe ? `${pe.toFixed(2)}x` : "N/A (EPS ≤ 0)" },
    ],
    warnings: [
      "Enter the latest values from the official RHP / exchange website.",
    ],
  };
};
