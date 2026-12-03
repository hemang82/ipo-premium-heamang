import { CalculatorFn } from "../types";
import { parseNum, isPositive, isNonNegative, formatINR, formatIndianNumber } from "../helpers";

export const calculateHniFundingCost: CalculatorFn = (inputs) => {
  const fundedAmount = parseNum(inputs.fundedAmount);
  const annualInterestRate = parseNum(inputs.annualInterestRate);
  const fundingDays = parseNum(inputs.fundingDays);
  const processingFee = parseNum(inputs.processingFee);
  const sharesAllotted = parseNum(inputs.sharesAllotted);

  const errors: Record<string, string> = {};
  if (!isPositive(fundedAmount)) errors.fundedAmount = "Enter funded loan amount (> ₹0).";
  if (!isNonNegative(annualInterestRate)) errors.annualInterestRate = "Interest rate must be >= 0%.";
  if (!isPositive(fundingDays)) errors.fundingDays = "Funding days must be >= 1.";
  if (!isNonNegative(processingFee)) errors.processingFee = "Processing fee must be >= ₹0.";
  if (!isPositive(sharesAllotted) || !Number.isInteger(sharesAllotted)) errors.sharesAllotted = "Enter expected allotted shares (>= 1).";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Total HNI Funding Cost", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const interestCost = (fundedAmount * (annualInterestRate / 100) * fundingDays) / 365;
  const totalFundingCost = interestCost + processingFee;
  const costPerAllottedShare = totalFundingCost / sharesAllotted;

  return {
    valid: true,
    primaryLabel: "Total HNI Funding Cost",
    primaryValue: formatINR(totalFundingCost, { decimals: 2 }),
    primarySubtext: `Cost per allotted share: ${formatINR(costPerAllottedShare, { decimals: 2 })} across ${formatIndianNumber(sharesAllotted)} shares`,
    primaryTone: "negative",
    secondaryMetrics: [
      { label: "Interest Cost", value: formatINR(interestCost, { decimals: 2 }) },
      { label: "Processing Fee", value: formatINR(processingFee, { decimals: 2 }) },
      { label: "Cost / Share", value: formatINR(costPerAllottedShare, { decimals: 2 }), tone: "accent" },
    ],
    breakdown: [
      { label: "Loan / Funded Amount", value: formatINR(fundedAmount, { decimals: 2 }) },
      { label: "Interest Rate & Tenure", value: `${annualInterestRate}% p.a. for ${fundingDays} days` },
      { label: "Interest Payable", value: formatINR(interestCost, { decimals: 2 }) },
      { label: "NBFC Processing Fee", value: formatINR(processingFee, { decimals: 2 }) },
      { label: "Total Funding Expense", value: formatINR(totalFundingCost, { decimals: 2 }), highlight: "negative" },
      { label: "Extra Cost per Allotted Share", value: formatINR(costPerAllottedShare, { decimals: 2 }) },
    ],
    warnings: [
      "NBFC IPO funding interest rates and tenure days are market assumptions; verify your broker/NBFC sanction letter.",
    ],
  };
};
