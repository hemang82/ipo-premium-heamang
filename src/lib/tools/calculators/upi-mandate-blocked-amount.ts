import { CalculatorFn } from "../types";
import { TOOLS_CONFIG } from "../config";
import { parseNum, isPositive, toPaise, fromPaise, formatINR, formatIndianNumber } from "../helpers";

export const calculateUpiMandateBlockedAmount: CalculatorFn = (inputs) => {
  const upperBandPrice = parseNum(inputs.upperBandPrice);
  const lotSize = parseNum(inputs.lotSize);
  const lots = parseNum(inputs.lots);

  const errors: Record<string, string> = {};
  if (!isPositive(upperBandPrice)) errors.upperBandPrice = "Enter upper price band (> ₹0).";
  if (!isPositive(lotSize) || !Number.isInteger(lotSize)) errors.lotSize = "Lot size must be a whole number.";
  if (!isPositive(lots) || !Number.isInteger(lots)) errors.lots = "Lots must be a whole number.";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "UPI Mandate Blocked Amount", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const totalShares = lotSize * lots;
  const blockedInr = fromPaise(toPaise(upperBandPrice) * totalShares);
  const upiEligible = blockedInr <= TOOLS_CONFIG.sebi.upiMandateLimitInr;

  const warnings: string[] = [];
  if (!upiEligible) {
    warnings.push(
      `Blocked amount exceeds the NPCI/SEBI UPI IPO limit of ${formatINR(TOOLS_CONFIG.sebi.upiMandateLimitInr)}. Use NetBanking ASBA instead.`
    );
  }

  return {
    valid: true,
    primaryLabel: "Amount Blocked in Bank (UPI)",
    primaryValue: formatINR(blockedInr, { decimals: 2 }),
    primarySubtext: upiEligible ? "Eligible for UPI Mandate (≤ ₹5,00,000)" : "Exceeds ₹5,00,000 UPI Limit — Use ASBA",
    primaryTone: upiEligible ? "positive" : "negative",
    secondaryMetrics: [
      { label: "UPI Eligibility", value: upiEligible ? "Eligible" : "Use NetBanking ASBA", tone: upiEligible ? "positive" : "negative" },
      { label: "UPI Cap", value: formatINR(TOOLS_CONFIG.sebi.upiMandateLimitInr) },
      { label: "Total Shares", value: formatIndianNumber(totalShares) },
    ],
    breakdown: [
      { label: "Cut-Off / Upper Band Price", value: formatINR(upperBandPrice, { decimals: 2 }) },
      { label: "Shares Applied", value: formatIndianNumber(totalShares) },
      { label: "Total Mandate Block", value: formatINR(blockedInr, { decimals: 2 }), highlight: upiEligible ? "positive" : "negative" },
      { label: "Remaining UPI Headroom", value: upiEligible ? formatINR(TOOLS_CONFIG.sebi.upiMandateLimitInr - blockedInr) : "₹0 (Over Limit)" },
    ],
    warnings,
  };
};
