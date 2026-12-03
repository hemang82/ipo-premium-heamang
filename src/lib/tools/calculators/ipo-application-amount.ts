import { CalculatorFn } from "../types";
import { TOOLS_CONFIG } from "../config";
import { parseNum, isPositive, toPaise, fromPaise, formatINR, formatIndianNumber } from "../helpers";

export const calculateIpoApplicationAmount: CalculatorFn = (inputs) => {
  const bidPrice = parseNum(inputs.bidPrice);
  const lotSize = parseNum(inputs.lotSize);
  const lots = parseNum(inputs.lots);

  const errors: Record<string, string> = {};
  if (!isPositive(bidPrice)) errors.bidPrice = "Enter a valid bid / cut-off price (> ₹0).";
  if (!isPositive(lotSize) || !Number.isInteger(lotSize)) errors.lotSize = "Lot size must be a whole number (>= 1).";
  if (!isPositive(lots) || !Number.isInteger(lots)) errors.lots = "Number of lots must be a whole number (>= 1).";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Total Application Amount", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const priceP = toPaise(bidPrice);
  const costPerLotP = priceP * lotSize;
  const totalAmountP = costPerLotP * lots;
  const totalShares = lotSize * lots;
  const totalAmount = fromPaise(totalAmountP);
  const costPerLot = fromPaise(costPerLotP);

  let categoryLabel = "Retail (RII)";
  if (totalAmount > TOOLS_CONFIG.sebi.shniMaxInr) categoryLabel = "bHNI (Big HNI > ₹10L)";
  else if (totalAmount > TOOLS_CONFIG.sebi.retailCapInr) categoryLabel = "sHNI (Small HNI ₹2L–₹10L)";

  const warnings: string[] = [];
  if (lots === 1 && totalAmount > TOOLS_CONFIG.sebi.retailCapInr) {
    warnings.push(`1 lot (${formatINR(totalAmount)}) exceeds the ₹2,00,000 Retail cap — eligible under HNI/SME rules.`);
  }
  if (totalAmount > TOOLS_CONFIG.sebi.upiMandateLimitInr) {
    warnings.push(`Amount exceeds ₹5,00,000 UPI IPO mandate limit; apply via NetBanking ASBA.`);
  }

  return {
    valid: true,
    primaryLabel: "Total Application Amount",
    primaryValue: formatINR(totalAmount, { decimals: 2 }),
    primarySubtext: `${formatIndianNumber(totalShares)} shares (${lots} lot${lots > 1 ? "s" : ""}) • ${categoryLabel}`,
    primaryTone: "accent",
    secondaryMetrics: [
      { label: "Total Shares", value: formatIndianNumber(totalShares) },
      { label: "Cost per Lot", value: formatINR(costPerLot, { decimals: 2 }) },
      { label: "Eligible Category", value: categoryLabel, tone: "positive" },
    ],
    breakdown: [
      { label: "Bid / Cut-Off Price", value: formatINR(bidPrice, { decimals: 2 }) },
      { label: "Shares per Lot", value: formatIndianNumber(lotSize) },
      { label: "Cost for 1 Lot", value: formatINR(costPerLot, { decimals: 2 }) },
      { label: "Lots Applied", value: String(lots) },
      { label: "Total Shares Applied", value: formatIndianNumber(totalShares) },
      { label: "Total Amount Blocked", value: formatINR(totalAmount, { decimals: 2 }), highlight: "positive" },
    ],
    warnings,
  };
};
