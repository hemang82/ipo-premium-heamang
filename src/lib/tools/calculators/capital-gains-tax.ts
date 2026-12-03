import { CalculatorFn } from "../types";
import { TOOLS_CONFIG } from "../config";
import { parseNum, isPositive, isNonNegative, formatINR, formatPercent } from "../helpers";

export const calculateCapitalGainsTax: CalculatorFn = (inputs) => {
  const buyValue = parseNum(inputs.buyValue);
  const sellValue = parseNum(inputs.sellValue);
  const holdingMonths = parseNum(inputs.holdingMonths);
  const includeCess = String(inputs.includeCess || "yes") === "yes";

  const errors: Record<string, string> = {};
  if (!isPositive(buyValue)) errors.buyValue = "Enter purchase value (> ₹0).";
  if (!isPositive(sellValue)) errors.sellValue = "Enter sale value (> ₹0).";
  if (!isNonNegative(holdingMonths)) errors.holdingMonths = "Holding months must be >= 0.";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Estimated Capital Gains Tax", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const gain = sellValue - buyValue;
  const isLongTerm = holdingMonths > TOOLS_CONFIG.tax.longTermHoldingMonths;

  if (gain <= 0) {
    return {
      valid: true,
      primaryLabel: "Estimated Capital Gains Tax",
      primaryValue: "₹0",
      primarySubtext: `Capital Loss of ${formatINR(Math.abs(gain), { decimals: 2 })} — No tax payable`,
      primaryTone: "positive",
      secondaryMetrics: [
        { label: "Capital Loss", value: formatINR(Math.abs(gain), { decimals: 2 }), tone: "negative" },
        { label: "Tax Regime", value: isLongTerm ? "LTCG (>12m)" : "STCG (≤12m)" },
      ],
      breakdown: [
        { label: "Gross Capital Loss", value: formatINR(gain, { decimals: 2 }), highlight: "negative" },
        { label: "Tax Payable", value: "₹0" },
      ],
    };
  }

  let taxableGain = gain;
  let baseTax = 0;
  let exemptionUsed = 0;

  if (isLongTerm) {
    exemptionUsed = Math.min(gain, TOOLS_CONFIG.tax.ltcgAnnualExemptionInr);
    taxableGain = Math.max(0, gain - exemptionUsed);
    baseTax = taxableGain * (TOOLS_CONFIG.tax.ltcgRatePercent / 100);
  } else {
    baseTax = taxableGain * (TOOLS_CONFIG.tax.stcgRatePercent / 100);
  }

  const cess = includeCess ? baseTax * (TOOLS_CONFIG.tax.healthAndEducationCessPercent / 100) : 0;
  const totalTax = baseTax + cess;
  const postTaxProfit = gain - totalTax;

  return {
    valid: true,
    primaryLabel: "Estimated Tax Payable",
    primaryValue: formatINR(totalTax, { decimals: 2 }),
    primarySubtext: `${isLongTerm ? "LTCG 12.5% (Sec 112A)" : "STCG 20% (Sec 111A)"} • Post-Tax Profit: ${formatINR(postTaxProfit, { decimals: 2 })}`,
    primaryTone: "negative",
    secondaryMetrics: [
      { label: "Taxable Gain", value: formatINR(taxableGain, { decimals: 2 }) },
      { label: "Post-Tax Profit", value: formatINR(postTaxProfit, { decimals: 2 }), tone: "positive" },
      { label: "Effective Tax Rate", value: formatPercent((totalTax / gain) * 100) },
    ],
    breakdown: [
      { label: "Total Capital Gain", value: formatINR(gain, { decimals: 2 }) },
      { label: "Tax Classification", value: isLongTerm ? "Long-Term (> 12 months)" : "Short-Term (≤ 12 months)" },
      ...(isLongTerm ? [{ label: "Sec 112A Annual Exemption", value: `-${formatINR(exemptionUsed, { decimals: 2 })}` }] : []),
      { label: "Taxable Gain", value: formatINR(taxableGain, { decimals: 2 }) },
      { label: `Base Tax (${isLongTerm ? "12.5%" : "20%"})`, value: formatINR(baseTax, { decimals: 2 }) },
      { label: "Health & Education Cess (4%)", value: formatINR(cess, { decimals: 2 }) },
      { label: "Total Tax Payable", value: formatINR(totalTax, { decimals: 2 }), highlight: "negative" },
      { label: "Post-Tax Net Gain", value: formatINR(postTaxProfit, { decimals: 2 }), highlight: "positive" },
    ],
    warnings: [
      "Assumes STT-paid equity delivery sale. Surcharge (if total income > ₹50L) is not included.",
    ],
  };
};
