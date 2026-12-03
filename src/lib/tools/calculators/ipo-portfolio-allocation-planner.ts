import { CalculatorFn } from "../types";
import { parseNum, isPositive, toPaise, fromPaise, formatINR, formatPercent } from "../helpers";

export const calculatePortfolioAllocationPlanner: CalculatorFn = (inputs) => {
  const totalCapital = parseNum(inputs.totalCapital);
  const ipo1Cost = parseNum(inputs.ipo1Cost);
  const ipo2Cost = parseNum(inputs.ipo2Cost);
  const ipo3Cost = parseNum(inputs.ipo3Cost);

  const errors: Record<string, string> = {};
  if (!isPositive(totalCapital)) errors.totalCapital = "Enter total available capital (> ₹0).";
  if (ipo1Cost < 0 || !Number.isFinite(ipo1Cost)) errors.ipo1Cost = "Enter valid amount (>= ₹0).";
  if (ipo2Cost < 0 || !Number.isFinite(ipo2Cost)) errors.ipo2Cost = "Enter valid amount (>= ₹0).";
  if (ipo3Cost < 0 || !Number.isFinite(ipo3Cost)) errors.ipo3Cost = "Enter valid amount (>= ₹0).";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Capital Utilization", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const allocatedP = toPaise(ipo1Cost) + toPaise(ipo2Cost) + toPaise(ipo3Cost);
  const totalP = toPaise(totalCapital);
  const allocated = fromPaise(allocatedP);
  const freeCash = fromPaise(totalP - allocatedP);
  const utilizationPct = (allocated / totalCapital) * 100;
  const overBudget = allocatedP > totalP;

  const warnings: string[] = [];
  if (overBudget) {
    warnings.push(`Allocated amount exceeds available capital by ${formatINR(Math.abs(freeCash))}.`);
  }

  return {
    valid: true,
    primaryLabel: overBudget ? "Capital Shortfall" : "Remaining Free Cash",
    primaryValue: formatINR(Math.abs(freeCash)),
    primarySubtext: `Total Allocated: ${formatINR(allocated)} (${formatPercent(utilizationPct, { decimals: 1 })} of capital)`,
    primaryTone: overBudget ? "negative" : "positive",
    secondaryMetrics: [
      { label: "Total Capital", value: formatINR(totalCapital) },
      { label: "Total Blocked", value: formatINR(allocated) },
      { label: "Utilization", value: formatPercent(utilizationPct, { decimals: 1 }), tone: overBudget ? "negative" : "accent" },
    ],
    breakdown: [
      { label: "IPO #1 Allocation", value: formatINR(ipo1Cost) },
      { label: "IPO #2 Allocation", value: formatINR(ipo2Cost) },
      { label: "IPO #3 Allocation", value: formatINR(ipo3Cost) },
      { label: "Total Blocked in ASBA/UPI", value: formatINR(allocated), highlight: overBudget ? "negative" : "neutral" },
      { label: overBudget ? "Capital Shortfall" : "Free Liquid Cash", value: formatINR(Math.abs(freeCash)), highlight: overBudget ? "negative" : "positive" },
    ],
    warnings,
    chartBars: [
      { label: "IPO #1", value: ipo1Cost, display: formatINR(ipo1Cost), color: "accent" },
      { label: "IPO #2", value: ipo2Cost, display: formatINR(ipo2Cost), color: "up" },
      { label: "IPO #3", value: ipo3Cost, display: formatINR(ipo3Cost), color: "mut" },
      { label: "Free Cash", value: Math.max(0, freeCash), display: formatINR(Math.max(0, freeCash)), color: "up" },
    ],
  };
};
