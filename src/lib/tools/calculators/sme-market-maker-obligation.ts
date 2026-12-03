import { CalculatorFn } from "../types";
import { TOOLS_CONFIG } from "../config";
import { parseNum, isPositive, formatLakhCrore, formatIndianNumber, formatPercent } from "../helpers";

export const calculateSmeMarketMakerObligation: CalculatorFn = (inputs) => {
  const totalIssueSharesLakh = parseNum(inputs.totalIssueSharesLakh);
  const issuePrice = parseNum(inputs.issuePrice);
  const mmReservePercent = parseNum(inputs.mmReservePercent);

  const errors: Record<string, string> = {};
  if (!isPositive(totalIssueSharesLakh)) errors.totalIssueSharesLakh = "Enter total issue shares (> 0 Lakh).";
  if (!isPositive(issuePrice)) errors.issuePrice = "Enter issue price (> ₹0).";
  if (!isPositive(mmReservePercent) || mmReservePercent > 50) errors.mmReservePercent = "Enter Market Maker % (5% – 50%).";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Market Maker Allocation", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const mmShares = Math.round(totalIssueSharesLakh * 1e5 * (mmReservePercent / 100));
  const mmValueInr = mmShares * issuePrice;
  const netPublicShares = Math.round(totalIssueSharesLakh * 1e5) - mmShares;
  const belowMinRule = mmReservePercent < TOOLS_CONFIG.sebi.smeMarketMakerMinReservePercent;

  const warnings: string[] = [];
  if (belowMinRule) {
    warnings.push(`SEBI ICDR mandates at least ${TOOLS_CONFIG.sebi.smeMarketMakerMinReservePercent}% of SME issue size for Market Making.`);
  }

  return {
    valid: true,
    primaryLabel: "Market Maker Reserved Value",
    primaryValue: formatLakhCrore(mmValueInr),
    primarySubtext: `${formatIndianNumber(mmShares)} shares (${formatPercent(mmReservePercent, { decimals: 1 })}) • Mandatory ${TOOLS_CONFIG.sebi.smeMarketMakerMinYears}-Year Liquidity Support`,
    primaryTone: belowMinRule ? "negative" : "accent",
    secondaryMetrics: [
      { label: "MM Shares", value: formatIndianNumber(mmShares) },
      { label: "Net Public Shares", value: formatIndianNumber(netPublicShares) },
      { label: "Mandatory Tenure", value: `${TOOLS_CONFIG.sebi.smeMarketMakerMinYears} Years` },
    ],
    breakdown: [
      { label: "Total Issue Size", value: formatLakhCrore(totalIssueSharesLakh * 1e5 * issuePrice) },
      { label: `Market Maker Portion (${mmReservePercent}%)`, value: `${formatLakhCrore(mmValueInr)} (${formatIndianNumber(mmShares)} shares)`, highlight: "positive" },
      { label: "Net Issue to Public (excl. MM)", value: formatLakhCrore(netPublicShares * issuePrice) },
      { label: "SEBI Mandatory Market-Making Period", value: `${TOOLS_CONFIG.sebi.smeMarketMakerMinYears} years from listing` },
    ],
    warnings,
  };
};
