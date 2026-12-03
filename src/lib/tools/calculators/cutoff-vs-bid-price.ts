import { CalculatorFn } from "../types";
import { parseNum, isPositive, toPaise, fromPaise, formatINR, formatIndianNumber } from "../helpers";

export const calculateCutoffVsBidPrice: CalculatorFn = (inputs) => {
  const lowerBand = parseNum(inputs.lowerBand);
  const upperBand = parseNum(inputs.upperBand);
  const customBid = parseNum(inputs.customBid);
  const lotSize = parseNum(inputs.lotSize);
  const lots = parseNum(inputs.lots);

  const errors: Record<string, string> = {};
  if (!isPositive(lowerBand)) errors.lowerBand = "Enter valid floor price (> ₹0).";
  if (!isPositive(upperBand)) errors.upperBand = "Enter valid cap price (> ₹0).";
  if (isPositive(lowerBand) && isPositive(upperBand) && lowerBand > upperBand) {
    errors.lowerBand = "Floor price cannot exceed cap price.";
  }
  if (!isPositive(customBid)) errors.customBid = "Enter your bid price.";
  else if (isPositive(lowerBand) && isPositive(upperBand) && (customBid < lowerBand || customBid > upperBand)) {
    errors.customBid = `Bid price must be between ₹${lowerBand} and ₹${upperBand}.`;
  }
  if (!isPositive(lotSize) || !Number.isInteger(lotSize)) errors.lotSize = "Lot size must be a whole number.";
  if (!isPositive(lots) || !Number.isInteger(lots)) errors.lots = "Lots must be a whole number.";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Cut-Off vs Bid Comparison", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const shares = lotSize * lots;
  const cutoffBlocked = fromPaise(toPaise(upperBand) * shares);
  const bidBlocked = fromPaise(toPaise(customBid) * shares);
  const diff = fromPaise(toPaise(cutoffBlocked) - toPaise(bidBlocked));

  const riskWarning =
    customBid < upperBand
      ? "In oversubscribed IPOs, bidding below the upper band (cut-off) usually results in zero allotment."
      : "Bidding at Cut-Off (Upper Band) maximizes your eligibility if the issue is oversubscribed.";

  return {
    valid: true,
    primaryLabel: "Cut-Off Blocked Amount",
    primaryValue: formatINR(cutoffBlocked, { decimals: 2 }),
    primarySubtext: `Difference vs Custom Bid: ${formatINR(diff, { decimals: 2 })}`,
    primaryTone: customBid === upperBand ? "positive" : "accent",
    secondaryMetrics: [
      { label: "Custom Bid Amount", value: formatINR(bidBlocked, { decimals: 2 }) },
      { label: "Capital Difference", value: formatINR(diff, { decimals: 2 }) },
      { label: "Total Shares", value: formatIndianNumber(shares) },
    ],
    breakdown: [
      { label: "Price Band", value: `${formatINR(lowerBand)} – ${formatINR(upperBand)}` },
      { label: "Cut-Off Option (Upper Band)", value: formatINR(cutoffBlocked, { decimals: 2 }), highlight: "positive" },
      { label: `Your Custom Bid (${formatINR(customBid)})`, value: formatINR(bidBlocked, { decimals: 2 }) },
      { label: "Extra Blocked for Cut-Off", value: formatINR(diff, { decimals: 2 }) },
    ],
    warnings: [riskWarning],
  };
};
