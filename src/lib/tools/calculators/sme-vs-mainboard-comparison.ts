import { CalculatorFn } from "../types";
import { parseNum, isPositive, formatINR, formatIndianNumber } from "../helpers";

export const calculateSmeVsMainboardComparison: CalculatorFn = (inputs) => {
  const mainboardPrice = parseNum(inputs.mainboardPrice);
  const mainboardLot = parseNum(inputs.mainboardLot);
  const smePrice = parseNum(inputs.smePrice);
  const smeLot = parseNum(inputs.smeLot);

  const errors: Record<string, string> = {};
  if (!isPositive(mainboardPrice)) errors.mainboardPrice = "Enter Mainboard price (> ₹0).";
  if (!isPositive(mainboardLot) || !Number.isInteger(mainboardLot)) errors.mainboardLot = "Enter Mainboard lot size.";
  if (!isPositive(smePrice)) errors.smePrice = "Enter SME price (> ₹0).";
  if (!isPositive(smeLot) || !Number.isInteger(smeLot)) errors.smeLot = "Enter SME lot size.";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Capital Comparison", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const mainboardOutlay = mainboardPrice * mainboardLot;
  const smeOutlay = smePrice * smeLot;
  const ratio = smeOutlay / mainboardOutlay;

  return {
    valid: true,
    primaryLabel: "SME vs Mainboard Lot Outlay",
    primaryValue: `${ratio.toFixed(1)}x Capital`,
    primarySubtext: `SME 1 lot (${formatINR(smeOutlay)}) vs Mainboard 1 lot (${formatINR(mainboardOutlay)})`,
    primaryTone: "accent",
    secondaryMetrics: [
      { label: "Mainboard 1 Lot", value: formatINR(mainboardOutlay) },
      { label: "SME 1 Lot", value: formatINR(smeOutlay) },
      { label: "Difference", value: formatINR(smeOutlay - mainboardOutlay, { showSign: true }) },
    ],
    breakdown: [
      { label: "Mainboard Minimum Ticket", value: `${formatINR(mainboardOutlay)} (${formatIndianNumber(mainboardLot)} shares)` },
      { label: "SME Minimum Ticket (1 Lot)", value: `${formatINR(smeOutlay)} (${formatIndianNumber(smeLot)} shares)` },
      { label: "SME Liquidity Rule", value: "Post-listing trades in lot multiples only" },
      { label: "Mainboard Liquidity Rule", value: "Trades from 1 share onwards" },
    ],
  };
};
