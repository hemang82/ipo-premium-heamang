import { CalculatorFn } from "../types";
import { parseNum, isPositive, formatINR } from "../helpers";

export const calculateIpoCompare: CalculatorFn = (inputs) => {
  const ipo1Name = String(inputs.ipo1Name || "IPO A").trim();
  const ipo1Price = parseNum(inputs.ipo1Price);
  const ipo1Eps = parseNum(inputs.ipo1Eps);
  const ipo1Lot = parseNum(inputs.ipo1Lot);

  const ipo2Name = String(inputs.ipo2Name || "IPO B").trim();
  const ipo2Price = parseNum(inputs.ipo2Price);
  const ipo2Eps = parseNum(inputs.ipo2Eps);
  const ipo2Lot = parseNum(inputs.ipo2Lot);

  const ipo3Name = String(inputs.ipo3Name || "").trim();
  const ipo3Price = parseNum(inputs.ipo3Price);
  const ipo3Eps = parseNum(inputs.ipo3Eps);
  const ipo3Lot = parseNum(inputs.ipo3Lot);

  const errors: Record<string, string> = {};
  if (!isPositive(ipo1Price)) errors.ipo1Price = "Enter IPO 1 price.";
  if (!isPositive(ipo1Eps)) errors.ipo1Eps = "Enter IPO 1 EPS (> 0).";
  if (!isPositive(ipo1Lot)) errors.ipo1Lot = "Enter IPO 1 lot size.";
  if (!isPositive(ipo2Price)) errors.ipo2Price = "Enter IPO 2 price.";
  if (!isPositive(ipo2Eps)) errors.ipo2Eps = "Enter IPO 2 EPS (> 0).";
  if (!isPositive(ipo2Lot)) errors.ipo2Lot = "Enter IPO 2 lot size.";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Lowest P/E IPO", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const list = [
    { name: ipo1Name, price: ipo1Price, eps: ipo1Eps, lot: ipo1Lot, pe: ipo1Price / ipo1Eps, lotCost: ipo1Price * ipo1Lot },
    { name: ipo2Name, price: ipo2Price, eps: ipo2Eps, lot: ipo2Lot, pe: ipo2Price / ipo2Eps, lotCost: ipo2Price * ipo2Lot },
  ];

  if (ipo3Name && isPositive(ipo3Price) && isPositive(ipo3Eps) && isPositive(ipo3Lot)) {
    list.push({
      name: ipo3Name,
      price: ipo3Price,
      eps: ipo3Eps,
      lot: ipo3Lot,
      pe: ipo3Price / ipo3Eps,
      lotCost: ipo3Price * ipo3Lot,
    });
  }

  const cheapestByPe = [...list].sort((a, b) => a.pe - b.pe)[0];

  return {
    valid: true,
    primaryLabel: "Lowest P/E Valuation",
    primaryValue: `${cheapestByPe.name} (${cheapestByPe.pe.toFixed(2)}x)`,
    primarySubtext: `1 Lot Cost: ${formatINR(cheapestByPe.lotCost)} • Comparing ${list.length} IPOs`,
    primaryTone: "positive",
    secondaryMetrics: list.map((item) => ({
      label: `${item.name} P/E`,
      value: `${item.pe.toFixed(2)}x`,
      tone: item.name === cheapestByPe.name ? "positive" : "neutral",
    })),
    breakdown: list.map((item) => ({
      label: `${item.name} (1 Lot: ${formatINR(item.lotCost)})`,
      value: `P/E ${item.pe.toFixed(2)}x`,
      subtext: `Price ${formatINR(item.price)} / EPS ${formatINR(item.eps, { decimals: 2 })}`,
      highlight: item.name === cheapestByPe.name ? "positive" : "neutral",
    })),
    warnings: [
      "Enter the latest values from the official RHP / exchange website.",
    ],
  };
};
