import { CalculatorFn } from "../types";
import { parseNum, isPositive, isNonNegative, formatPercent } from "../helpers";

export const calculatePromoterHoldingDilution: CalculatorFn = (inputs) => {
  const preIssueSharesCr = parseNum(inputs.preIssueSharesCr);
  const promoterPreSharesCr = parseNum(inputs.promoterPreSharesCr);
  const freshIssueSharesCr = parseNum(inputs.freshIssueSharesCr);
  const promoterOfsSharesCr = parseNum(inputs.promoterOfsSharesCr);

  const errors: Record<string, string> = {};
  if (!isPositive(preIssueSharesCr)) errors.preIssueSharesCr = "Pre-issue total shares must be > 0 Cr.";
  if (!isNonNegative(promoterPreSharesCr) || promoterPreSharesCr > preIssueSharesCr) {
    errors.promoterPreSharesCr = "Promoter shares must be between 0 and total pre-issue shares.";
  }
  if (!isNonNegative(freshIssueSharesCr)) errors.freshIssueSharesCr = "Fresh issue shares must be >= 0 Cr.";
  if (!isNonNegative(promoterOfsSharesCr) || promoterOfsSharesCr > promoterPreSharesCr) {
    errors.promoterOfsSharesCr = "Promoter OFS shares cannot exceed promoter pre-issue holding.";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Post-Issue Promoter Holding", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const prePct = (promoterPreSharesCr / preIssueSharesCr) * 100;
  const promoterPostShares = promoterPreSharesCr - promoterOfsSharesCr;
  const totalPostShares = preIssueSharesCr + freshIssueSharesCr;
  const postPct = (promoterPostShares / totalPostShares) * 100;
  const dilutionPct = prePct - postPct;

  return {
    valid: true,
    primaryLabel: "Post-Issue Promoter Holding",
    primaryValue: formatPercent(postPct, { decimals: 2 }),
    primarySubtext: `Down from ${formatPercent(prePct, { decimals: 2 })} (-${dilutionPct.toFixed(2)}% dilution)`,
    primaryTone: postPct >= 50 ? "positive" : "accent",
    secondaryMetrics: [
      { label: "Pre-Issue Stake", value: formatPercent(prePct, { decimals: 2 }) },
      { label: "Post-Issue Stake", value: formatPercent(postPct, { decimals: 2 }), tone: postPct >= 50 ? "positive" : "accent" },
      { label: "Total Dilution", value: `-${dilutionPct.toFixed(2)}%` },
    ],
    breakdown: [
      { label: "Pre-Issue Promoter Shares", value: `${promoterPreSharesCr.toFixed(2)} Cr (${formatPercent(prePct)})` },
      { label: "Promoter Shares Sold in OFS", value: `-${promoterOfsSharesCr.toFixed(2)} Cr` },
      { label: "Fresh Issue Shares Added", value: `+${freshIssueSharesCr.toFixed(2)} Cr` },
      { label: "Post-Issue Total Equity Shares", value: `${totalPostShares.toFixed(2)} Cr` },
      { label: "Post-Issue Promoter Stake", value: `${promoterPostShares.toFixed(2)} Cr (${formatPercent(postPct)})`, highlight: "positive" },
    ],
  };
};
