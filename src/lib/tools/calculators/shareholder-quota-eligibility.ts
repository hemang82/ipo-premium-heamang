import { CalculatorFn } from "../types";
import { TOOLS_CONFIG } from "../config";
import { parseNum, isPositive, isNonNegative, toPaise, fromPaise, formatINR, formatIndianNumber } from "../helpers";

export const calculateShareholderQuotaEligibility: CalculatorFn = (inputs) => {
  const sharesHeldInParent = parseNum(inputs.sharesHeldInParent);
  const issuePrice = parseNum(inputs.issuePrice);
  const lotSize = parseNum(inputs.lotSize);
  const shareholderDiscount = parseNum(inputs.shareholderDiscount);

  const errors: Record<string, string> = {};
  if (!isNonNegative(sharesHeldInParent) || !Number.isInteger(sharesHeldInParent)) {
    errors.sharesHeldInParent = "Enter parent shares held on RHP/record date (>= 0).";
  }
  if (!isPositive(issuePrice)) errors.issuePrice = "Enter issue price (> ₹0).";
  if (!isPositive(lotSize) || !Number.isInteger(lotSize)) errors.lotSize = "Lot size must be a whole number.";
  if (!isNonNegative(shareholderDiscount)) errors.shareholderDiscount = "Discount cannot be negative.";
  if (isPositive(issuePrice) && shareholderDiscount >= issuePrice) {
    errors.shareholderDiscount = "Discount must be less than issue price.";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Shareholder Quota Eligibility", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const eligible = sharesHeldInParent >= 1;
  const effectivePrice = fromPaise(toPaise(issuePrice) - toPaise(shareholderDiscount));
  const lotCost = fromPaise(toPaise(effectivePrice) * lotSize);
  const savingsPerLot = fromPaise(toPaise(shareholderDiscount) * lotSize);
  const maxLots = Math.max(1, Math.floor(TOOLS_CONFIG.sebi.retailCapInr / lotCost));

  return {
    valid: true,
    primaryLabel: "Shareholder Quota Status",
    primaryValue: eligible ? "Eligible (≥ 1 Share Held)" : "Not Eligible (0 Shares)",
    primarySubtext: eligible
      ? `Effective Price: ${formatINR(effectivePrice, { decimals: 2 })} • Max ${maxLots} lots under ₹2,00,000`
      : "At least 1 share of the parent/listed promoter company must be in your Demat on the RHP filing / record date.",
    primaryTone: eligible ? "positive" : "negative",
    secondaryMetrics: [
      { label: "Effective Bid Price", value: formatINR(effectivePrice, { decimals: 2 }) },
      { label: "1 Lot Cost", value: formatINR(lotCost, { decimals: 2 }) },
      { label: "Savings per Lot", value: formatINR(savingsPerLot, { decimals: 2 }), tone: "positive" },
    ],
    breakdown: [
      { label: "Parent Company Shares Held", value: `${formatIndianNumber(sharesHeldInParent)} share(s)` },
      { label: "Issue Cap Price", value: formatINR(issuePrice, { decimals: 2 }) },
      { label: "Shareholder Discount", value: formatINR(shareholderDiscount, { decimals: 2 }) },
      { label: "Net Price per Share", value: formatINR(effectivePrice, { decimals: 2 }), highlight: "positive" },
      { label: "1 Lot Application Amount", value: formatINR(lotCost, { decimals: 2 }) },
      { label: "Max Lots (₹2L Cap)", value: `${maxLots} lots` },
    ],
    warnings: [
      "Verify the exact Record Date / RHP Filing Date in the official prospectus. Holding even 1 share by that date qualifies.",
    ],
  };
};
