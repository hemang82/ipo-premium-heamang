import { CalculatorFn } from "../types";
import { parseNum, isPositive, formatPercent, formatIndianNumber } from "../helpers";

export const calculateAllotmentProbability: CalculatorFn = (inputs) => {
  const category = String(inputs.category || "retail");
  const subscriptionX = parseNum(inputs.subscriptionX);
  const lotsApplied = parseNum(inputs.lotsApplied);

  const errors: Record<string, string> = {};
  if (!isPositive(subscriptionX)) errors.subscriptionX = "Enter subscription multiple (> 0x).";
  if (!isPositive(lotsApplied) || !Number.isInteger(lotsApplied)) {
    errors.lotsApplied = "Enter a whole number of lots (>= 1).";
  }

  if (Object.keys(errors).length > 0) {
    return {
      valid: false,
      errors,
      primaryLabel: "Estimated Allotment Odds",
      primaryValue: "-",
      secondaryMetrics: [],
      breakdown: [],
    };
  }

  const warnings: string[] = [
    "This is an indicative mathematical estimate, not a guarantee of allotment.",
  ];

  let singleAppOddsPct = 0;
  let methodNote = "";

  if (subscriptionX <= 1) {
    singleAppOddsPct = 100;
    methodNote = "Undersubscribed / 1x subscribed — valid bids generally receive full allotment.";
  } else if (category === "retail") {
    // Retail lottery: max 1 lot per PAN when oversubscribed; extra lots don't raise odds
    singleAppOddsPct = Math.min(100, (1 / subscriptionX) * 100);
    methodNote = "Retail (RII) oversubscribed allotment is via computerized lottery (1 lot per PAN).";
    if (lotsApplied > 1) {
      warnings.push("In oversubscribed Retail IPOs, applying for more than 1 lot does not increase lottery odds.");
    }
  } else {
    // NII / HNI: proportional or lottery depending on sub-category & subscription
    singleAppOddsPct = Math.min(100, (1 / subscriptionX) * 100);
    methodNote = "NII allotment depends on minimum NII lot availability and proportional/lottery rules.";
  }

  const expectedLots = subscriptionX <= 1 ? lotsApplied : Math.min(lotsApplied, lotsApplied / subscriptionX);

  return {
    valid: true,
    primaryLabel: "Estimated Allotment Probability",
    primaryValue: formatPercent(singleAppOddsPct, { decimals: 2 }),
    primarySubtext: methodNote,
    primaryTone: singleAppOddsPct >= 50 ? "positive" : singleAppOddsPct >= 15 ? "accent" : "negative",
    secondaryMetrics: [
      { label: "Subscription Multiple", value: `${subscriptionX.toFixed(2)}x` },
      { label: "1 in N Applicants", value: subscriptionX <= 1 ? "1 in 1" : `1 in ${formatIndianNumber(subscriptionX, 1)}` },
      { label: "Category", value: category === "retail" ? "Retail (RII)" : category === "shni" ? "sHNI" : "bHNI" },
    ],
    breakdown: [
      { label: "Investor Category", value: category.toUpperCase() },
      { label: "Category Subscription", value: `${subscriptionX.toFixed(2)}x` },
      { label: "Lots Applied", value: `${lotsApplied} lot(s)` },
      { label: "Estimated Odds per Application", value: formatPercent(singleAppOddsPct, { decimals: 2 }), highlight: "positive" },
      { label: "Indicative Expected Lots", value: expectedLots.toFixed(2) },
    ],
    warnings,
  };
};
