import { CalculatorFn } from "../types";
import { TOOLS_CONFIG } from "../config";
import { parseNum, isNonNegative } from "../helpers";

export const calculateSmeMigrationEligibility: CalculatorFn = (inputs) => {
  const yearsListedOnSme = parseNum(inputs.yearsListedOnSme);
  const paidUpCapitalCr = parseNum(inputs.paidUpCapitalCr);
  const netWorthCr = parseNum(inputs.netWorthCr);
  const positivePatYears = parseNum(inputs.positivePatYears);

  const errors: Record<string, string> = {};
  if (!isNonNegative(yearsListedOnSme)) errors.yearsListedOnSme = "Enter years listed (>= 0).";
  if (!isNonNegative(paidUpCapitalCr)) errors.paidUpCapitalCr = "Enter paid-up capital (>= ₹0 Cr).";
  if (!Number.isFinite(netWorthCr)) errors.netWorthCr = "Enter net worth in ₹ Cr.";
  if (!isNonNegative(positivePatYears)) errors.positivePatYears = "Enter profitable years (>= 0).";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "SME Migration Check", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const meetsTenure = yearsListedOnSme >= TOOLS_CONFIG.sebi.smeMigrationMinYears;
  const meetsCapital = paidUpCapitalCr > 10 && paidUpCapitalCr <= 25;
  const meetsNetWorth = netWorthCr >= 15;
  const meetsProfit = positivePatYears >= 2;
  const eligible = meetsTenure && meetsCapital && meetsNetWorth && meetsProfit;

  return {
    valid: true,
    primaryLabel: "Mainboard Migration Readiness",
    primaryValue: eligible ? "Likely Eligible" : "Criteria Not Met",
    primarySubtext: eligible
      ? "Meets baseline tenure, paid-up capital (>₹10 Cr), net worth & profitability checks."
      : "One or more baseline NSE Emerge / BSE SME migration thresholds are not yet met.",
    primaryTone: eligible ? "positive" : "negative",
    secondaryMetrics: [
      { label: "3-Yr SME Tenure", value: meetsTenure ? "Pass" : "Fail", tone: meetsTenure ? "positive" : "negative" },
      { label: "Paid-Up Cap (>₹10Cr)", value: meetsCapital ? "Pass" : "Check", tone: meetsCapital ? "positive" : "negative" },
      { label: "Profit Track (≥2 yrs)", value: meetsProfit ? "Pass" : "Fail", tone: meetsProfit ? "positive" : "negative" },
    ],
    breakdown: [
      { label: `Listed Tenure (Min ${TOOLS_CONFIG.sebi.smeMigrationMinYears} yrs)`, value: `${yearsListedOnSme} yrs — ${meetsTenure ? "Met" : "Pending"}`, highlight: meetsTenure ? "positive" : "negative" },
      { label: "Paid-Up Capital (> ₹10 Cr to ₹25 Cr)", value: `₹${paidUpCapitalCr.toFixed(2)} Cr — ${meetsCapital ? "Met" : "Check Exchange Rule"}` },
      { label: "Net Worth (≥ ₹15 Cr)", value: `₹${netWorthCr.toFixed(2)} Cr — ${meetsNetWorth ? "Met" : "Below ₹15 Cr"}` },
      { label: "Operating Profit / PAT Track (≥ 2 yrs)", value: `${positivePatYears} yrs — ${meetsProfit ? "Met" : "Pending"}` },
    ],
    warnings: [
      "BSE SME and NSE Emerge also require shareholder approval (special resolution) and minimum public shareholder counts. Always verify current exchange circulars.",
    ],
  };
};
