import { TOOLS_CONFIG } from "../config";
import { toPaise, fromPaise } from "../helpers";

export interface EquityChargesInput {
  buyValueInr: number;
  sellValueInr: number;
  brokeragePerOrderInr?: number;
  dpChargeInr?: number;
}

export interface EquityChargesBreakdown {
  sttBuy: number;
  sttSell: number;
  totalStt: number;
  stampDuty: number;
  exchangeTxn: number;
  sebiFee: number;
  brokerage: number;
  dpCharge: number;
  gst: number;
  totalCharges: number;
  netProfitLoss: number;
}

/**
 * Shared statutory equity delivery charge calculation (in paise internally).
 * IPO allotment buy has ₹0 stamp duty & ₹0 buy STT on primary allotment,
 * while secondary buy/sell or delivery sell applies standard NSE/BSE charges.
 */
export function computeDeliveryCharges({
  buyValueInr,
  sellValueInr,
  brokeragePerOrderInr = TOOLS_CONFIG.charges.defaultBrokerageInr,
  dpChargeInr = TOOLS_CONFIG.charges.defaultDpChargeInr,
  isIpoAllotmentBuy = true,
}: EquityChargesInput & { isIpoAllotmentBuy?: boolean }): EquityChargesBreakdown {
  const buyP = toPaise(buyValueInr);
  const sellP = toPaise(sellValueInr);

  // STT: 0.1% on delivery sell; on primary IPO allotment buy there is no buy STT
  const sttBuyP = isIpoAllotmentBuy ? 0 : Math.round(buyP * TOOLS_CONFIG.charges.sttDeliveryRate);
  const sttSellP = Math.round(sellP * TOOLS_CONFIG.charges.sttDeliveryRate);
  const totalSttP = sttBuyP + sttSellP;

  // Stamp duty: 0.015% on secondary buy only (₹0 on primary IPO allotment)
  const stampDutyP = isIpoAllotmentBuy ? 0 : Math.round(buyP * TOOLS_CONFIG.charges.stampDutyBuyRate);

  // Exchange transaction charge on sell turnover (and buy if secondary)
  const turnoverP = isIpoAllotmentBuy ? sellP : buyP + sellP;
  const exchangeTxnP = Math.round(turnoverP * TOOLS_CONFIG.charges.nseTxnChargeRate);
  const sebiFeeP = Math.round(turnoverP * TOOLS_CONFIG.charges.sebiTurnoverFeeRate);

  const brokerageP = toPaise(brokeragePerOrderInr);
  // DP charge includes 18% GST typically if default, or we apply GST on brokerage + exchange + sebi
  const dpChargeP = toPaise(dpChargeInr);
  const gstP = Math.round((brokerageP + exchangeTxnP + sebiFeeP) * TOOLS_CONFIG.charges.gstRate);

  const totalChargesP = totalSttP + stampDutyP + exchangeTxnP + sebiFeeP + brokerageP + dpChargeP + gstP;
  const grossP = sellP - buyP;
  const netP = grossP - totalChargesP;

  return {
    sttBuy: fromPaise(sttBuyP),
    sttSell: fromPaise(sttSellP),
    totalStt: fromPaise(totalSttP),
    stampDuty: fromPaise(stampDutyP),
    exchangeTxn: fromPaise(exchangeTxnP),
    sebiFee: fromPaise(sebiFeeP),
    brokerage: fromPaise(brokerageP),
    dpCharge: fromPaise(dpChargeP),
    gst: fromPaise(gstP),
    totalCharges: fromPaise(totalChargesP),
    netProfitLoss: fromPaise(netP),
  };
}
