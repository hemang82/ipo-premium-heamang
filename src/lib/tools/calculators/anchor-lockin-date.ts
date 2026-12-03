import { CalculatorFn } from "../types";
import { TOOLS_CONFIG } from "../config";
import { parseNum, isPositive, addCalendarDaysIST, formatIndianNumber } from "../helpers";

export const calculateAnchorLockinDate: CalculatorFn = (inputs) => {
  const allotmentDate = String(inputs.allotmentDate || "").trim();
  const anchorShares = parseNum(inputs.anchorShares);

  const errors: Record<string, string> = {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(allotmentDate)) {
    errors.allotmentDate = "Select a valid allotment date (YYYY-MM-DD).";
  }
  if (!isPositive(anchorShares)) errors.anchorShares = "Enter total anchor shares (> 0).";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Anchor Lock-In Unlock Dates", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const phase1 = addCalendarDaysIST(allotmentDate, TOOLS_CONFIG.sebi.anchorLockInDaysPhase1);
  const phase2 = addCalendarDaysIST(allotmentDate, TOOLS_CONFIG.sebi.anchorLockInDaysPhase2);

  const phase1Shares = Math.round(anchorShares * (TOOLS_CONFIG.sebi.anchorPhase1Percent / 100));
  const phase2Shares = Math.max(0, Math.round(anchorShares) - phase1Shares);

  return {
    valid: true,
    primaryLabel: "50% Anchor Unlock (30 Days)",
    primaryValue: phase1.formatted,
    primarySubtext: `${phase1.weekday} • Remaining 50% unlocks on ${phase2.formatted} (${phase2.weekday})`,
    primaryTone: "accent",
    secondaryMetrics: [
      { label: "30-Day Unlock Shares", value: formatIndianNumber(phase1Shares) },
      { label: "90-Day Unlock Date", value: phase2.formatted },
      { label: "90-Day Unlock Shares", value: formatIndianNumber(phase2Shares) },
    ],
    breakdown: [
      { label: "Anchor Allotment Date", value: allotmentDate },
      { label: "Phase 1 (50% • +30 Days)", value: `${phase1.formatted} (${phase1.weekday})`, subtext: `${formatIndianNumber(phase1Shares)} shares`, highlight: "positive" },
      { label: "Phase 2 (50% • +90 Days)", value: `${phase2.formatted} (${phase2.weekday})`, subtext: `${formatIndianNumber(phase2Shares)} shares`, highlight: "positive" },
    ],
    warnings: [
      "Actual trading unlock occurs on the next exchange working day if the unlock date falls on a market holiday or weekend.",
    ],
  };
};
