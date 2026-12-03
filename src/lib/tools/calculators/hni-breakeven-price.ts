import { CalculatorFn } from "../types";
import { parseNum, isPositive, isNonNegative, formatINR, formatPercent } from "../helpers";

export const calculateHniBreakevenPrice: CalculatorFn = (inputs) => {
  const issuePrice = parseNum(inputs.issuePrice);
  const fundedAmount = parseNum(inputs.fundedAmount);
  const annualInterestRate = parseNum(inputs.annualInterestRate);
  const fundingDays = parseNum(inputs.fundingDays);
  const processingFee = parseNum(inputs.processingFee);
  const sharesAllotted = parseNum(inputs.sharesAllotted);

  const errors: Record<string, string> = {};
  if (!isPositive(issuePrice)) errors.issuePrice = "Enter issue price (> ₹0).";
  if (!isPositive(fundedAmount)) errors.fundedAmount = "Enter funded loan amount (> ₹0).";
  if (!isNonNegative(annualInterestRate)) errors.annualInterestRate = "Interest rate must be >= 0%.";
  if (!isPositive(fundingDays)) errors.fundingDays = "Funding days must be >= 1.";
  if (!isNonNegative(processingFee)) errors.processingFee = "Processing fee must be >= ₹0.";
  if (!isPositive(sharesAllotted) || !Number.isInteger(sharesAllotted)) errors.sharesAllotted = "Allotted shares must be >= 1.";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "HNI Break-Even Listing Price", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const interestCost = (fundedAmount * (annualInterestRate / 100) * fundingDays) / 365;
  const totalCost = interestCost + processingFee;
  const costPerShare = totalCost / sharesAllotted;
  const breakevenPrice = issuePrice + costPerShare;
  const requiredGainPct = (costPerShare / issuePrice) * 100;

  return {
    valid: true,
    primaryLabel: "HNI Break-Even Listing Price",
    primaryValue: formatINR(breakevenPrice, { decimals: 2 }),
    primarySubtext: `Needs +${formatPercent(requiredGainPct)} listing gain over ${formatINR(issuePrice, { decimals: 2 })} just to break even`,
    primaryTone: "accent",
    secondaryMetrics: [
      { label: "Total Funding Cost", value: formatINR(totalCost, { decimals: 2 }), tone: "negative" },
      { label: "Required Gain / Share", value: `+${formatINR(costPerShare, { decimals: 2 })}` },
      { label: "Required Listing Gain %", value: `+${formatPercent(requiredGainPct)}` },
    ],
    breakdown: [
      { label: "IPO Issue Price", value: formatINR(issuePrice, { decimals: 2 }) },
      { label: "Total Funding Cost (Interest + Fee)", value: formatINR(totalCost, { decimals: 2 }) },
      { label: "Funding Cost per Allotted Share", value: formatINR(costPerShare, { decimals: 2 }) },
      { label: "Break-Even Listing Price", value: formatINR(breakevenPrice, { decimals: 2 }), highlight: "positive" },
      { label: "Minimum Listing Gain Needed", value: `+${formatPercent(requiredGainPct)}` },
    ],
  };
};
