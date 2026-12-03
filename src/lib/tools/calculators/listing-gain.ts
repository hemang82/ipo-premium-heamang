import { CalculatorFn } from "../types";
import { parseNum, isPositive, toPaise, fromPaise, formatINR, formatPercent, formatIndianNumber } from "../helpers";

export const calculateListingGain: CalculatorFn = (inputs) => {
  const issuePrice = parseNum(inputs.issuePrice);
  const listingPrice = parseNum(inputs.listingPrice);
  const lotSize = parseNum(inputs.lotSize);
  const lots = parseNum(inputs.lots);

  const errors: Record<string, string> = {};
  if (!isPositive(issuePrice)) errors.issuePrice = "Enter issue price (> ₹0).";
  if (!isPositive(listingPrice)) errors.listingPrice = "Enter listing / exit price (> ₹0).";
  if (!isPositive(lotSize) || !Number.isInteger(lotSize)) errors.lotSize = "Lot size must be a whole number.";
  if (!isPositive(lots) || !Number.isInteger(lots)) errors.lots = "Lots must be a whole number.";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Listing Gain / Loss", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const shares = lotSize * lots;
  const gainPerShare = fromPaise(toPaise(listingPrice) - toPaise(issuePrice));
  const totalInvested = fromPaise(toPaise(issuePrice) * shares);
  const totalExitValue = fromPaise(toPaise(listingPrice) * shares);
  const totalGain = fromPaise(toPaise(totalExitValue) - toPaise(totalInvested));
  const gainPct = (gainPerShare / issuePrice) * 100;

  return {
    valid: true,
    primaryLabel: totalGain >= 0 ? "Gross Listing Gain" : "Gross Listing Loss",
    primaryValue: formatINR(totalGain, { decimals: 2, showSign: true }),
    primarySubtext: `${formatPercent(gainPct, { showSign: true })} (${formatINR(gainPerShare, { decimals: 2, showSign: true })} per share)`,
    primaryTone: totalGain > 0 ? "positive" : totalGain < 0 ? "negative" : "neutral",
    secondaryMetrics: [
      { label: "Listing Return %", value: formatPercent(gainPct, { showSign: true }), tone: totalGain >= 0 ? "positive" : "negative" },
      { label: "Gain per Lot", value: formatINR(gainPerShare * lotSize, { decimals: 2, showSign: true }) },
      { label: "Total Shares", value: formatIndianNumber(shares) },
    ],
    breakdown: [
      { label: "Issue Price", value: formatINR(issuePrice, { decimals: 2 }) },
      { label: "Listing Price", value: formatINR(listingPrice, { decimals: 2 }) },
      { label: "Gain / Loss per Share", value: formatINR(gainPerShare, { decimals: 2, showSign: true }) },
      { label: "Total Buy Value", value: formatINR(totalInvested, { decimals: 2 }) },
      { label: "Total Exit Value", value: formatINR(totalExitValue, { decimals: 2 }) },
      { label: "Gross Profit / Loss", value: formatINR(totalGain, { decimals: 2, showSign: true }), highlight: totalGain >= 0 ? "positive" : "negative" },
    ],
    chartBars: [
      { label: "Invested", value: totalInvested, display: formatINR(totalInvested), color: "mut" },
      { label: "Exit Value", value: totalExitValue, display: formatINR(totalExitValue), color: totalGain >= 0 ? "up" : "dn" },
    ],
  };
};
