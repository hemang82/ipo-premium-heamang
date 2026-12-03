import { CalculatorFn } from "../types";
import { parseNum, isPositive, formatINR, formatIndianNumber, formatPercent } from "../helpers";

export const calculateEps: CalculatorFn = (inputs) => {
  const patCr = parseNum(inputs.patCr);
  const preIssueSharesCr = parseNum(inputs.preIssueSharesCr);
  const freshIssueSharesCr = parseNum(inputs.freshIssueSharesCr);

  const errors: Record<string, string> = {};
  if (!Number.isFinite(patCr)) errors.patCr = "Enter annual PAT in ₹ Crores.";
  if (!isPositive(preIssueSharesCr)) errors.preIssueSharesCr = "Pre-issue shares must be > 0 Cr.";
  if (!Number.isFinite(freshIssueSharesCr) || freshIssueSharesCr < 0) errors.freshIssueSharesCr = "Fresh issue shares must be >= 0 Cr.";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Post-Issue EPS", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  // PAT in Cr / Shares in Cr = ₹ per share
  const preEps = patCr / preIssueSharesCr;
  const postIssueSharesCr = preIssueSharesCr + freshIssueSharesCr;
  const postEps = patCr / postIssueSharesCr;
  const dilutionPct = preEps !== 0 ? ((postEps - preEps) / Math.abs(preEps)) * 100 : 0;

  return {
    valid: true,
    primaryLabel: "Post-Issue Diluted EPS",
    primaryValue: formatINR(postEps, { decimals: 2 }),
    primarySubtext: `Pre-Issue EPS: ${formatINR(preEps, { decimals: 2 })} • Dilution: ${formatPercent(dilutionPct, { showSign: true })}`,
    primaryTone: postEps > 0 ? "positive" : "negative",
    secondaryMetrics: [
      { label: "Pre-Issue EPS", value: formatINR(preEps, { decimals: 2 }) },
      { label: "Post-Issue Shares", value: `${formatIndianNumber(postIssueSharesCr, 2)} Cr` },
      { label: "EPS Dilution", value: formatPercent(dilutionPct, { showSign: true }) },
    ],
    breakdown: [
      { label: "Profit After Tax (PAT)", value: `₹${patCr.toFixed(2)} Cr` },
      { label: "Pre-Issue Weighted Shares", value: `${preIssueSharesCr.toFixed(2)} Cr` },
      { label: "Fresh Issue Shares Added", value: `${freshIssueSharesCr.toFixed(2)} Cr` },
      { label: "Post-Issue Total Shares", value: `${postIssueSharesCr.toFixed(2)} Cr` },
      { label: "Pre-Issue EPS", value: formatINR(preEps, { decimals: 2 }) },
      { label: "Post-Issue Diluted EPS", value: formatINR(postEps, { decimals: 2 }), highlight: "positive" },
    ],
  };
};
