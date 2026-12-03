import { CalculatorFn } from "../types";
import { parseNum, isPositive, formatINR, formatPercent } from "../helpers";

export const calculateFairValueEstimator: CalculatorFn = (inputs) => {
  const ipoEps = parseNum(inputs.ipoEps);
  const peerAvgPe = parseNum(inputs.peerAvgPe);
  const issuePrice = parseNum(inputs.issuePrice);

  const errors: Record<string, string> = {};
  if (!isPositive(ipoEps)) errors.ipoEps = "Enter positive IPO EPS (> ₹0).";
  if (!isPositive(peerAvgPe)) errors.peerAvgPe = "Enter peer average P/E (> 0x).";
  if (!isPositive(issuePrice)) errors.issuePrice = "Enter IPO issue price (> ₹0).";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Estimated Fair Value", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const fairValue = ipoEps * peerAvgPe;
  const ipoPe = issuePrice / ipoEps;
  const marginPct = ((fairValue - issuePrice) / fairValue) * 100;
  const isUndervalued = fairValue >= issuePrice;

  return {
    valid: true,
    primaryLabel: "Estimated Peer-Based Fair Value",
    primaryValue: formatINR(fairValue, { decimals: 2 }),
    primarySubtext: isUndervalued
      ? `Issue price is at ${formatPercent(Math.abs(marginPct))} discount to peer valuation`
      : `Issue price is at ${formatPercent(Math.abs(((issuePrice - fairValue) / fairValue) * 100))} premium to peers`,
    primaryTone: isUndervalued ? "positive" : "negative",
    secondaryMetrics: [
      { label: "IPO Implied P/E", value: `${ipoPe.toFixed(2)}x` },
      { label: "Peer Avg P/E", value: `${peerAvgPe.toFixed(2)}x` },
      { label: "Valuation Verdict", value: isUndervalued ? "Discounted" : "Expensive", tone: isUndervalued ? "positive" : "negative" },
    ],
    breakdown: [
      { label: "IPO EPS", value: formatINR(ipoEps, { decimals: 2 }) },
      { label: "Peer Average P/E", value: `${peerAvgPe.toFixed(2)}x` },
      { label: "Estimated Fair Value (EPS × Peer P/E)", value: formatINR(fairValue, { decimals: 2 }), highlight: "positive" },
      { label: "IPO Issue Price", value: formatINR(issuePrice, { decimals: 2 }) },
      { label: "Difference vs Fair Value", value: formatINR(fairValue - issuePrice, { decimals: 2, showSign: true }), highlight: isUndervalued ? "positive" : "negative" },
    ],
  };
};
