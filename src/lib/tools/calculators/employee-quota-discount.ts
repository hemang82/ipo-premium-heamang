import { CalculatorFn } from "../types";
import { TOOLS_CONFIG } from "../config";
import { parseNum, isPositive, isNonNegative, toPaise, fromPaise, formatINR, formatIndianNumber, formatPercent } from "../helpers";

export const calculateEmployeeQuotaDiscount: CalculatorFn = (inputs) => {
  const issuePrice = parseNum(inputs.issuePrice);
  const employeeDiscount = parseNum(inputs.employeeDiscount);
  const lotSize = parseNum(inputs.lotSize);
  const lots = parseNum(inputs.lots);

  const errors: Record<string, string> = {};
  if (!isPositive(issuePrice)) errors.issuePrice = "Enter issue price (> ₹0).";
  if (!isNonNegative(employeeDiscount)) errors.employeeDiscount = "Discount must be >= ₹0.";
  if (isPositive(issuePrice) && employeeDiscount >= issuePrice) errors.employeeDiscount = "Discount must be less than issue price.";
  if (!isPositive(lotSize) || !Number.isInteger(lotSize)) errors.lotSize = "Lot size must be a whole number.";
  if (!isPositive(lots) || !Number.isInteger(lots)) errors.lots = "Lots must be a whole number.";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Employee Discounted Price", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const netPrice = fromPaise(toPaise(issuePrice) - toPaise(employeeDiscount));
  const shares = lotSize * lots;
  const regularCost = fromPaise(toPaise(issuePrice) * shares);
  const discountedCost = fromPaise(toPaise(netPrice) * shares);
  const totalSavings = fromPaise(toPaise(employeeDiscount) * shares);
  const discountPct = (employeeDiscount / issuePrice) * 100;

  const warnings: string[] = [];
  if (discountedCost > TOOLS_CONFIG.sebi.retailCapInr) {
    warnings.push("Total employee bid exceeds ₹2,00,000; check RHP for whether ₹5,00,000 employee cap applies with pro-rata rule.");
  }

  return {
    valid: true,
    primaryLabel: "Net Employee Bid Amount",
    primaryValue: formatINR(discountedCost, { decimals: 2 }),
    primarySubtext: `Total Savings: ${formatINR(totalSavings, { decimals: 2 })} (${formatPercent(discountPct)} off)`,
    primaryTone: "positive",
    secondaryMetrics: [
      { label: "Effective Price / Share", value: formatINR(netPrice, { decimals: 2 }), tone: "positive" },
      { label: "Savings per Lot", value: formatINR(fromPaise(toPaise(employeeDiscount) * lotSize), { decimals: 2 }) },
      { label: "Total Shares", value: formatIndianNumber(shares) },
    ],
    breakdown: [
      { label: "Issue Cap Price", value: formatINR(issuePrice, { decimals: 2 }) },
      { label: "Employee Discount / Share", value: `${formatINR(employeeDiscount, { decimals: 2 })} (${formatPercent(discountPct)})` },
      { label: "Net Price / Share", value: formatINR(netPrice, { decimals: 2 }), highlight: "positive" },
      { label: "Regular Cost", value: formatINR(regularCost, { decimals: 2 }) },
      { label: "Discounted Cost", value: formatINR(discountedCost, { decimals: 2 }), highlight: "positive" },
      { label: "Total Savings", value: formatINR(totalSavings, { decimals: 2 }), highlight: "positive" },
    ],
    warnings,
  };
};
