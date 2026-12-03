import { CalculatorFn } from "../types";
import { parseNum, isPositive, isNonNegative, formatINR } from "../helpers";
import { computeDeliveryCharges } from "./_charges";

export const calculateNetProceeds: CalculatorFn = (inputs) => {
  const sellPrice = parseNum(inputs.sellPrice);
  const shares = parseNum(inputs.shares);
  const brokerage = parseNum(inputs.brokerage);
  const dpCharge = parseNum(inputs.dpCharge);

  const errors: Record<string, string> = {};
  if (!isPositive(sellPrice)) errors.sellPrice = "Enter sell price (> ₹0).";
  if (!isPositive(shares) || !Number.isInteger(shares)) errors.shares = "Enter valid share quantity (>= 1).";
  if (!isNonNegative(brokerage)) errors.brokerage = "Brokerage must be >= ₹0.";
  if (!isNonNegative(dpCharge)) errors.dpCharge = "DP charge must be >= ₹0.";

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, primaryLabel: "Net Cash Credited", primaryValue: "-", secondaryMetrics: [], breakdown: [] };
  }

  const grossSellValue = sellPrice * shares;
  const c = computeDeliveryCharges({
    buyValueInr: grossSellValue,
    sellValueInr: grossSellValue,
    brokeragePerOrderInr: brokerage,
    dpChargeInr: dpCharge,
    isIpoAllotmentBuy: true,
  });

  const netCashCredited = grossSellValue - c.totalCharges;

  return {
    valid: true,
    primaryLabel: "Net Proceeds Credited",
    primaryValue: formatINR(netCashCredited, { decimals: 2 }),
    primarySubtext: `Gross Sell: ${formatINR(grossSellValue, { decimals: 2 })} • Total Deductions: ${formatINR(c.totalCharges, { decimals: 2 })}`,
    primaryTone: "positive",
    secondaryMetrics: [
      { label: "Gross Sell Value", value: formatINR(grossSellValue, { decimals: 2 }) },
      { label: "STT (0.1%)", value: formatINR(c.sttSell, { decimals: 2 }) },
      { label: "Total Deductions", value: formatINR(c.totalCharges, { decimals: 2 }), tone: "negative" },
    ],
    breakdown: [
      { label: "Gross Sell Value", value: formatINR(grossSellValue, { decimals: 2 }) },
      { label: "STT (0.1% Delivery Sell)", value: `-${formatINR(c.sttSell, { decimals: 2 })}` },
      { label: "Exchange Transaction Charge", value: `-${formatINR(c.exchangeTxn, { decimals: 2 })}` },
      { label: "SEBI Turnover Fee", value: `-${formatINR(c.sebiFee, { decimals: 2 })}` },
      { label: "Brokerage", value: `-${formatINR(c.brokerage, { decimals: 2 })}` },
      { label: "DP Charge", value: `-${formatINR(c.dpCharge, { decimals: 2 })}` },
      { label: "GST (18%)", value: `-${formatINR(c.gst, { decimals: 2 })}` },
      { label: "Net Cash Proceeds", value: formatINR(netCashCredited, { decimals: 2 }), highlight: "positive" },
    ],
  };
};
