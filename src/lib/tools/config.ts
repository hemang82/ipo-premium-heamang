/**
 * Regulatory Constants, Tax Rates & Default Market Charges
 * Pure static configuration — zero runtime fetching.
 */

export const TOOLS_CONFIG = {
  lastVerified: "2026-12-03",

  sebi: {
    retailCapInr: 200000, // ₹2,00,000 max for Retail Individual Investor (RII)
    shniMaxInr: 1000000, // ₹10,00,000 upper threshold for sHNI
    bhniMinInr: 1000001, // > ₹10,00,000 for bHNI
    upiMandateLimitInr: 500000, // ₹5,00,000 UPI IPO mandate cap (NPCI/SEBI)
    anchorLockInDaysPhase1: 30, // 50% of anchor shares
    anchorLockInDaysPhase2: 90, // Remaining 50% of anchor shares
    anchorPhase1Percent: 50,
    anchorPhase2Percent: 50,
    smeMarketMakerMinYears: 3, // Mandatory 3 years market making under SEBI ICDR
    smeMarketMakerMinReservePercent: 5, // Minimum 5% of total issue size
    smeMigrationMinYears: 3, // Minimum 3 years listed on SME board before Mainboard migration
    buybackSmallShareholderReservePercent: 15, // 15% reserved for small shareholders (<= ₹2L)
    source: "SEBI (ICDR) Regulations, 2018 & NPCI UPI IPO Circulars",
  },

  tax: {
    stcgRatePercent: 20, // Section 111A (STT paid, holding <= 12 months, Finance Act 2024)
    ltcgRatePercent: 12.5, // Section 112A (STT paid, holding > 12 months, Finance Act 2024)
    ltcgAnnualExemptionInr: 125000, // ₹1.25 Lakh annual exemption under Sec 112A
    longTermHoldingMonths: 12,
    healthAndEducationCessPercent: 4,
    source: "Income Tax Act, 1961 (Sec 111A & 112A, Finance (No. 2) Act, 2024)",
  },

  charges: {
    sttDeliveryRate: 0.001, // 0.1% on delivery buy & sell
    stampDutyBuyRate: 0.00015, // 0.015% on buy value
    nseTxnChargeRate: 0.0000297, // 0.00297% (NSE True-to-Label Oct 2024)
    sebiTurnoverFeeRate: 0.000001, // ₹10 per crore (0.0001%)
    gstRate: 0.18, // 18% on brokerage + exchange + SEBI + DP
    defaultBrokerageInr: 0, // Zero delivery brokerage (user-editable)
    defaultDpChargeInr: 15.93, // Typical CDSL DP charge incl. 18% GST (user-editable)
    source: "NSE/BSE Transaction Fee Circulars (Oct 2024) & Indian Stamp Act",
  },

  benchmarks: {
    defaultFdAnnualRatePercent: 7.0, // Typical Indian bank 1-year FD rate (assumption, user-editable)
    defaultNiftyAnnualRatePercent: 12.0, // Historical equity index benchmark (assumption, user-editable)
    defaultHniFundingRatePercent: 9.5, // Typical NBFC IPO funding rate p.a. (assumption, user-editable)
    defaultHniFundingDays: 7, // Typical ASBA/IPO funding window days (assumption, user-editable)
    source: "Market Assumptions (Editable by User)",
  },
} as const;
