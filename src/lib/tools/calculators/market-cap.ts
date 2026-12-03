import { CalculatorFn } from "../types";
import { parseNum, isPositive, formatLakhCrore, formatINR, formatIndianNumber } from "../helpers";

export const calculateMarketCap: CalculatorFn = (inputs) => {
  const issuePrice = parseNum(inputs.issuePrice);
  const postIssueSharesCr = parseNum(inputs.postIssueSharesCr);

  const errors: Record<string, string> = {};
  if (!isPositive(issuePrice)) errors.issuePrice = "Enter issue / market price (> ₹0).";
  if (!isPositive(postIssueSharesCr)) errors.postIssueSharesCr = "Enter post-issue shares in Crores (> 0).";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Post-Issue Market Cap", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const marketCapInr = issuePrice * postIssueSharesCr * 1e7;
  const marketCapCr = (issuePrice * postIssueSharesCr);
  let capCategory = "Micro / SME Cap";
  if (marketCapCr >= 20000) capCategory = "Large Cap (≥ ₹20,000 Cr)";
  else if (marketCapCr >= 5000) capCategory = "Mid Cap (₹5,000–₹20,000 Cr)";
  else if (marketCapCr >= 500) capCategory = "Small Cap (₹500–₹5,000 Cr)";

  return {
    valid: true,
    primaryLabel: "Post-Issue Market Capitalization",
    primaryValue: formatLakhCrore(marketCapInr),
    primarySubtext: `${capCategory} • At ${formatINR(issuePrice, { decimals: 2 })} per share`,
    primaryTone: "accent",
    secondaryMetrics: [
      { label: "Market Cap (Cr)", value: `₹${formatIndianNumber(marketCapCr, 2)} Cr` },
      { label: "Cap Classification", value: capCategory.split(" (")[0] },
      { label: "Post-Issue Shares", value: `${formatIndianNumber(postIssueSharesCr, 2)} Cr` },
    ],
    breakdown: [
      { label: "Share Price", value: formatINR(issuePrice, { decimals: 2 }) },
      { label: "Post-Issue Equity Shares", value: `${postIssueSharesCr.toFixed(2)} Crore` },
      { label: "Market Capitalization", value: `₹${formatIndianNumber(marketCapCr, 2)} Cr`, highlight: "positive" },
    ],
  };
};
