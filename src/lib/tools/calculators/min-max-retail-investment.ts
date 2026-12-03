import { CalculatorFn } from "../types";
import { TOOLS_CONFIG } from "../config";
import { parseNum, isPositive, toPaise, fromPaise, formatINR, formatIndianNumber } from "../helpers";

export const calculateMinMaxRetailInvestment: CalculatorFn = (inputs) => {
  const lowerPrice = parseNum(inputs.lowerPrice);
  const upperPrice = parseNum(inputs.upperPrice);
  const lotSize = parseNum(inputs.lotSize);

  const errors: Record<string, string> = {};
  if (!isPositive(lowerPrice)) errors.lowerPrice = "Enter valid lower price band (> ₹0).";
  if (!isPositive(upperPrice)) errors.upperPrice = "Enter valid upper price band (> ₹0).";
  if (isPositive(lowerPrice) && isPositive(upperPrice) && lowerPrice > upperPrice) {
    errors.lowerPrice = "Lower price cannot exceed upper price.";
  }
  if (!isPositive(lotSize) || !Number.isInteger(lotSize)) errors.lotSize = "Lot size must be a whole number.";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Retail Investment Range", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const minLotUpperP = toPaise(upperPrice) * lotSize;
  const minLotLowerP = toPaise(lowerPrice) * lotSize;
  const minLotUpper = fromPaise(minLotUpperP);
  const minLotLower = fromPaise(minLotLowerP);

  const capInr = TOOLS_CONFIG.sebi.retailCapInr;
  const rawMaxLots = Math.floor(capInr / minLotUpper);
  const maxLots = Math.max(1, rawMaxLots);
  const maxRetailInr = fromPaise(minLotUpperP * maxLots);

  const warnings: string[] = [];
  if (minLotUpper > capInr) {
    warnings.push(`1 lot (${formatINR(minLotUpper)}) already exceeds the ₹2,00,000 Retail limit.`);
  }

  return {
    valid: true,
    primaryLabel: "Max Retail Lots (≤ ₹2,00,000)",
    primaryValue: `${maxLots} Lot${maxLots > 1 ? "s" : ""} (${formatINR(maxRetailInr)})`,
    primarySubtext: `Min 1 lot = ${formatINR(minLotUpper)} at upper band`,
    primaryTone: "accent",
    secondaryMetrics: [
      { label: "Min Retail (1 Lot)", value: formatINR(minLotUpper) },
      { label: "Max Retail Shares", value: formatIndianNumber(maxLots * lotSize) },
      { label: "Min sHNI Lots", value: `${maxLots + 1} Lots` },
    ],
    breakdown: [
      { label: "Min Investment (Lower Band, 1 Lot)", value: formatINR(minLotLower) },
      { label: "Min Investment (Cut-Off / Upper, 1 Lot)", value: formatINR(minLotUpper) },
      { label: "SEBI Retail Cap", value: formatINR(capInr) },
      { label: "Maximum Retail Lots", value: `${maxLots} Lots (${formatIndianNumber(maxLots * lotSize)} shares)`, highlight: "positive" },
      { label: "Max Retail Capital", value: formatINR(maxRetailInr), highlight: "positive" },
      { label: "sHNI Starts From", value: `${maxLots + 1} Lots (${formatINR(fromPaise(minLotUpperP * (maxLots + 1)))})` },
    ],
    warnings,
  };
};
