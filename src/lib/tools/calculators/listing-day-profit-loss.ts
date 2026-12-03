import { CalculatorFn } from "../types";
import { parseNum, isPositive, isNonNegative, formatINR, formatPercent, formatIndianNumber } from "../helpers";
import { computeDeliveryCharges } from "./_charges";

export const calculateListingDayProfitLoss: CalculatorFn = (inputs) => {
  const issuePrice = parseNum(inputs.issuePrice);
  const sellPrice = parseNum(inputs.sellPrice);
  const shares = parseNum(inputs.shares);
  const brokerage = parseNum(inputs.brokerage);
  const dpCharge = parseNum(inputs.dpCharge);

  const errors: Record<string, string> = {};
  if (!isPositive(issuePrice)) errors.issuePrice = "Enter issue price (> ₹0).";
  if (!isPositive(sellPrice)) errors.sellPrice = "Enter sell price (> ₹0).";
  if (!isPositive(shares) || !Number.isInteger(shares)) errors.shares = "Shares must be a whole number.";
  if (!isNonNegative(brokerage)) errors.brokerage = "Brokerage cannot be negative.";
  if (!isNonNegative(dpCharge)) errors.dpCharge = "DP charge cannot be negative.";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Net Listing-Day P/L", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const buyValue = issuePrice * shares;
  const sellValue = sellPrice * shares;
  const grossPl = sellValue - buyValue;
  const c = computeDeliveryCharges({
    buyValueInr: buyValue,
    sellValueInr: sellValue,
    brokeragePerOrderInr: brokerage,
    dpChargeInr: dpCharge,
    isIpoAllotmentBuy: true,
  });

  const netPct = (c.netProfitLoss / buyValue) * 100;

  return {
    valid: true,
    primaryLabel: c.netProfitLoss >= 0 ? "Net Profit (After All Charges)" : "Net Loss (After All Charges)",
    primaryValue: formatINR(c.netProfitLoss, { decimals: 2, showSign: true }),
    primarySubtext: `Net ROI: ${formatPercent(netPct, { showSign: true })} • Total Charges: ${formatINR(c.totalCharges, { decimals: 2 })}`,
    primaryTone: c.netProfitLoss >= 0 ? "positive" : "negative",
    secondaryMetrics: [
      { label: "Gross P/L", value: formatINR(grossPl, { decimals: 2, showSign: true }) },
      { label: "Total Charges", value: formatINR(c.totalCharges, { decimals: 2 }), tone: "negative" },
      { label: "Net ROI", value: formatPercent(netPct, { showSign: true }), tone: c.netProfitLoss >= 0 ? "positive" : "negative" },
    ],
    breakdown: [
      { label: "Buy Value (IPO Allotment)", value: formatINR(buyValue, { decimals: 2 }), subtext: `${formatIndianNumber(shares)} shares @ ${formatINR(issuePrice, { decimals: 2 })}` },
      { label: "Sell Value", value: formatINR(sellValue, { decimals: 2 }) },
      { label: "Gross Profit / Loss", value: formatINR(grossPl, { decimals: 2, showSign: true }) },
      { label: "STT (0.1% on Sell)", value: `-${formatINR(c.sttSell, { decimals: 2 })}` },
      { label: "Exchange Txn Charge (NSE)", value: `-${formatINR(c.exchangeTxn, { decimals: 2 })}` },
      { label: "SEBI Turnover Fee", value: `-${formatINR(c.sebiFee, { decimals: 2 })}` },
      { label: "Brokerage", value: `-${formatINR(c.brokerage, { decimals: 2 })}` },
      { label: "DP Charge", value: `-${formatINR(c.dpCharge, { decimals: 2 })}` },
      { label: "GST (18% on Brok+Txn+SEBI)", value: `-${formatINR(c.gst, { decimals: 2 })}` },
      { label: "Total Deductions", value: `-${formatINR(c.totalCharges, { decimals: 2 })}`, highlight: "negative" },
      { label: "Net Take-Home P/L", value: formatINR(c.netProfitLoss, { decimals: 2, showSign: true }), highlight: c.netProfitLoss >= 0 ? "positive" : "negative" },
    ],
  };
};
