import { ToolDefinition } from "../types";
import { TOOLS_CONFIG } from "../config";
import { calculateListingGain } from "../calculators/listing-gain";
import { calculateListingDayProfitLoss } from "../calculators/listing-day-profit-loss";
import { calculateIpoRoi } from "../calculators/ipo-roi";
import { calculateIpoRoiVsFdIndex } from "../calculators/ipo-roi-vs-fd-index";
import { calculateHniFundingCost } from "../calculators/hni-funding-cost";
import { calculateHniBreakevenPrice } from "../calculators/hni-breakeven-price";
import { calculateCapitalGainsTax } from "../calculators/capital-gains-tax";
import { calculateNetProceeds } from "../calculators/net-proceeds";

const REVIEWED = TOOLS_CONFIG.lastVerified;

export const RETURNS_HNI_TAX_TOOLS: ToolDefinition[] = [
  {
    slug: "listing-gain",
    title: "IPO Listing Gain / Loss Calculator",
    shortDescription: "Calculate gross listing profit, percentage gain, and per-lot return from listing price.",
    seoTitle: "IPO Listing Gain Calculator – Profit & Return %",
    seoDescription: "Calculate gross IPO listing gain or loss in rupees and percentage based on issue price, listing price, and lots allotted.",
    category: "Returns & Profit",
    badges: ["Most Used"],
    iconName: "TrendingUp",
    relatedSlugs: ["listing-day-profit-loss", "ipo-roi", "net-proceeds", "capital-gains-tax"],
    inputsSchema: [
      { key: "issuePrice", label: "IPO Issue Price", type: "number", defaultValue: 450, unit: "₹", min: 1 },
      { key: "listingPrice", label: "Listing / Exit Price", type: "number", defaultValue: 540, unit: "₹", min: 1 },
      { key: "lotSize", label: "Lot Size", type: "number", defaultValue: 33, unit: "shares", min: 1 },
      { key: "lots", label: "Allotted Lots", type: "number", defaultValue: 1, unit: "lots", min: 1 },
    ],
    calculate: calculateListingGain,
    formulaExplanation: {
      formula: "Listing Gain % = ((Listing Price − Issue Price) / Issue Price) × 100",
      variables: [
        { symbol: "Issue Price", meaning: "Allotment price per share." },
        { symbol: "Listing Price", meaning: "Actual opening/exit price on listing day." },
      ],
    },
    workedExample: {
      scenario: "1 lot (33 shares) allotted at ₹450 and listed at ₹540.",
      inputsSummary: ["Issue: ₹450", "Listing: ₹540", "Lot: 33", "Lots: 1"],
      resultSummary: "Gross Gain = +₹2,970 (+20.00%, ₹90/share).",
    },
    howToRead: [
      "Green shows listing gain; Red shows listing discount/loss.",
      "For net take-home profit after STT, DP, and brokerage, use the Listing-Day Profit & Loss Calculator.",
    ],
    commonMistakes: [
      "Treating gross listing gain as take-home profit without deducting STT (0.1%), DP charges, and STCG tax (20%).",
    ],
    faqs: [
      { question: "What is a good IPO listing gain percentage?", answer: "Historically, 15%–30%+ is considered a strong listing gain relative to short-term risk." },
      { question: "Are STT and brokerage deducted here?", answer: "This shows gross gain; use Listing-Day Net P/L for exact statutory deductions." },
      { question: "At what time does IPO listing price discover?", answer: "Special pre-open session runs 9:00 AM – 9:45 AM IST; normal trading starts at 10:00 AM IST." },
      { question: "What if listing price is below issue price?", answer: "The calculator displays the exact rupee and percentage discount loss." },
      { question: "Is listing gain taxed?", answer: "Yes, selling within 12 months attracts 20% Short-Term Capital Gains (STCG) tax under Sec 111A." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "listing-day-profit-loss",
    title: "Listing-Day Net Profit & Loss Calculator",
    shortDescription: "Compute exact take-home profit after STT (0.1%), exchange fees, SEBI fee, DP charge & GST.",
    seoTitle: "IPO Listing-Day Net P/L Calculator (After Charges)",
    seoDescription: "Calculate exact net IPO listing-day profit or loss after deducting 0.1% STT, NSE/BSE charges, SEBI fee, DP charge, brokerage, and 18% GST.",
    category: "Returns & Profit",
    badges: ["Most Used"],
    iconName: "Receipt",
    relatedSlugs: ["listing-gain", "net-proceeds", "capital-gains-tax"],
    inputsSchema: [
      { key: "issuePrice", label: "IPO Issue Price", type: "number", defaultValue: 450, unit: "₹", min: 1 },
      { key: "sellPrice", label: "Sell Price on Listing", type: "number", defaultValue: 540, unit: "₹", min: 1 },
      { key: "shares", label: "Shares Sold", type: "number", defaultValue: 33, unit: "shares", min: 1 },
      { key: "brokerage", label: "Brokerage (₹)", type: "number", defaultValue: TOOLS_CONFIG.charges.defaultBrokerageInr, unit: "₹", min: 0, helperText: "Default ₹0 for zero-brokerage delivery; edit if applicable." },
      { key: "dpCharge", label: "DP Charge (incl. GST)", type: "number", defaultValue: TOOLS_CONFIG.charges.defaultDpChargeInr, unit: "₹", min: 0, helperText: "Typical CDSL sell DP fee is ₹15.93." },
    ],
    calculate: calculateListingDayProfitLoss,
    formulaExplanation: {
      formula: "Net P/L = (Sell Value − Buy Value) − (STT + Exchange Txn + SEBI Fee + Brokerage + DP + GST)",
      variables: [
        { symbol: "STT", meaning: "0.1% on delivery sell value (₹0 on primary IPO allotment)." },
        { symbol: "DP Charge", meaning: "Depository participant sell fee (configurable)." },
      ],
    },
    workedExample: {
      scenario: "33 shares allotted at ₹450, sold at ₹540 with ₹0 brokerage & ₹15.93 DP.",
      inputsSummary: ["Buy: ₹14,850", "Sell: ₹17,820", "Gross: ₹2,970"],
      resultSummary: "Charges ≈ ₹34.39 (STT ₹17.82 + Txn/SEBI/GST + ₹15.93 DP) → Net Profit = ₹2,935.61.",
    },
    howToRead: [
      "Each statutory charge appears as its own line item in the breakdown table.",
    ],
    commonMistakes: [
      "Assuming buy-side STT or stamp duty applies to primary IPO allotment — it only applies to secondary market buys.",
    ],
    faqs: [
      { question: "Do I pay stamp duty on IPO allotment?", answer: "No, primary IPO allotment does not attract stamp duty or buy-side STT." },
      { question: "Why is DP charge applied on selling?", answer: "CDSL/NSDL and your broker levy a per-ISIN debit fee when shares leave your Demat account." },
      { question: "What is the current equity delivery STT rate?", answer: "0.1% on the sell value." },
      { question: "Does this include STCG income tax?", answer: "No, brokerage/exchange deductions are shown here; use Capital Gains Tax Calculator for STCG/LTCG." },
      { question: "Can I edit brokerage and DP charges?", answer: "Yes, both fields are editable to match your broker's tariff sheet." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "ipo-roi",
    title: "IPO Absolute & Annualised ROI Calculator",
    shortDescription: "Measure absolute return % and annualised CAGR across your exact IPO holding days.",
    seoTitle: "IPO ROI Calculator – Absolute & Annualised Return",
    seoDescription: "Calculate absolute ROI and annualised return percentage on IPO investments across your exact holding period in days.",
    category: "Returns & Profit",
    iconName: "Percent",
    relatedSlugs: ["ipo-roi-vs-fd-index", "listing-gain", "capital-gains-tax"],
    inputsSchema: [
      { key: "buyAmount", label: "Invested Amount", type: "number", defaultValue: 14850, unit: "₹", min: 1 },
      { key: "sellAmount", label: "Exit / Current Value", type: "number", defaultValue: 17820, unit: "₹", min: 1 },
      { key: "holdingDays", label: "Holding Period", type: "number", defaultValue: 7, unit: "days", min: 0 },
    ],
    calculate: calculateIpoRoi,
    formulaExplanation: {
      formula: "Annualised ROI = ((Sell / Buy)^(365 / Days) − 1) × 100",
      variables: [
        { symbol: "Buy / Sell", meaning: "Total capital invested and final exit value." },
        { symbol: "Days", meaning: "Calendar days between fund debit/allotment and sale." },
      ],
    },
    workedExample: {
      scenario: "₹14,850 grows to ₹17,820 in 7 days.",
      inputsSummary: ["Buy: ₹14,850", "Sell: ₹17,820", "Days: 7"],
      resultSummary: "Absolute ROI = +20.00% • Net Profit = +₹2,970.",
    },
    howToRead: [
      "For short holding windows (<30 days), focus primarily on Absolute ROI rather than annualised CAGR.",
    ],
    commonMistakes: [
      "Relying on annualised ROI for 3-day listing gains, which produces unrealistically huge CAGR numbers.",
    ],
    faqs: [
      { question: "What happens if holding days is 0?", answer: "Absolute ROI is calculated, while annualised ROI is marked N/A." },
      { question: "Should I count days from application or allotment?", answer: "Counting from application date reflects the full period your cash was blocked." },
      { question: "Does this adjust for taxes?", answer: "No, this shows pre-tax return; check Capital Gains Tax for post-tax return." },
      { question: "Can I use it for long-term IPO holds?", answer: "Yes, enter 365+ days to get true multi-year CAGR." },
      { question: "How do I compare this against Bank FD?", answer: "Use our IPO ROI vs FD & Index Calculator." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "ipo-roi-vs-fd-index",
    title: "IPO ROI vs Bank FD & Index Benchmark",
    shortDescription: "Compare your IPO profit against compound Bank FD and Nifty 50 returns for the same days.",
    seoTitle: "IPO ROI vs FD & Nifty 50 Return Calculator",
    seoDescription: "Compare your IPO return against Bank FD and equity index benchmarks over the exact same holding period in days.",
    category: "Returns & Profit",
    badges: ["New"],
    iconName: "BarChart3",
    relatedSlugs: ["ipo-roi", "listing-gain", "hni-funding-cost"],
    inputsSchema: [
      { key: "investedAmount", label: "Invested Amount", type: "number", defaultValue: 15000, unit: "₹", min: 1 },
      { key: "ipoExitValue", label: "IPO Exit Value", type: "number", defaultValue: 18000, unit: "₹", min: 1 },
      { key: "holdingDays", label: "Holding Period", type: "number", defaultValue: 10, unit: "days", min: 1 },
      { key: "fdRate", label: "Bank FD Rate p.a. (Assumption)", type: "number", defaultValue: TOOLS_CONFIG.benchmarks.defaultFdAnnualRatePercent, unit: "%", min: 0, step: 0.1 },
      { key: "indexRate", label: "Index Return p.a. (Assumption)", type: "number", defaultValue: TOOLS_CONFIG.benchmarks.defaultNiftyAnnualRatePercent, unit: "%", min: 0, step: 0.1 },
    ],
    calculate: calculateIpoRoiVsFdIndex,
    formulaExplanation: {
      formula: "FD Return = Principal × ((1 + r)^(Days / 365) − 1)",
      variables: [
        { symbol: "r", meaning: "Annual compound benchmark rate (FD or Index)." },
      ],
    },
    workedExample: {
      scenario: "₹15,000 earns ₹3,000 in an IPO over 10 days vs 7% FD.",
      inputsSummary: ["Invested: ₹15,000", "Exit: ₹18,000", "Days: 10", "FD: 7%"],
      resultSummary: "IPO Gain = +₹3,000 vs FD ₹27.84 → Extra Alpha = +₹2,972.16.",
    },
    howToRead: [
      "Positive Alpha means your IPO outperformed a risk-free FD for the same blocked days.",
    ],
    commonMistakes: [
      "Forgetting that ASBA/UPI funds already earn savings account interest while blocked before allotment.",
    ],
    faqs: [
      { question: "Are FD and Index rates fixed?", answer: "They are editable benchmark assumptions (defaults 7% FD and 12% Index)." },
      { question: "Why compare in exact days?", answer: "Short-term IPO blocks (7–10 days) tie up capital briefly compared to annual FD lock-ins." },
      { question: "What if IPO lists at a loss?", answer: "The calculator shows negative alpha vs FD." },
      { question: "Does FD interest face tax?", answer: "Yes, FD interest is taxed at your slab rate; equity is taxed at STCG/LTCG." },
      { question: "Can I use custom benchmark rates?", answer: "Yes, edit both FD % and Index % inputs anytime." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "hni-funding-cost",
    title: "HNI IPO Funding Cost Calculator",
    shortDescription: "Calculate NBFC loan interest + processing fee and funding cost per allotted share.",
    seoTitle: "HNI IPO Funding Cost Calculator – Interest & Fee",
    seoDescription: "Calculate HNI/NII IPO loan interest cost, processing fee, and effective funding expense per allotted share.",
    category: "HNI & Funding",
    badges: ["HNI"],
    iconName: "Banknote",
    relatedSlugs: ["hni-breakeven-price", "ipo-application-amount", "allotment-probability"],
    inputsSchema: [
      { key: "fundedAmount", label: "Loan / Funded Amount", type: "number", defaultValue: 1000000, unit: "₹", min: 1 },
      { key: "annualInterestRate", label: "Annual Interest Rate (Assumption)", type: "number", defaultValue: TOOLS_CONFIG.benchmarks.defaultHniFundingRatePercent, unit: "%", min: 0, step: 0.1 },
      { key: "fundingDays", label: "Funding Tenure", type: "number", defaultValue: TOOLS_CONFIG.benchmarks.defaultHniFundingDays, unit: "days", min: 1 },
      { key: "processingFee", label: "NBFC Processing Fee", type: "number", defaultValue: 1500, unit: "₹", min: 0 },
      { key: "sharesAllotted", label: "Expected Allotted Shares", type: "number", defaultValue: 450, unit: "shares", min: 1 },
    ],
    calculate: calculateHniFundingCost,
    formulaExplanation: {
      formula: "Total Cost = (Funded Amount × Rate × Days / 365) + Processing Fee",
      variables: [
        { symbol: "Funded Amount", meaning: "Borrowed capital for HNI/bHNI bid." },
        { symbol: "Days", meaning: "Number of days interest is charged by the financier." },
      ],
    },
    workedExample: {
      scenario: "₹10,00,000 funded at 9.5% p.a. for 7 days + ₹1,500 fee, 450 shares allotted.",
      inputsSummary: ["Loan: ₹10L", "Rate: 9.5%", "Days: 7", "Fee: ₹1,500", "Shares: 450"],
      resultSummary: "Interest = ₹1,821.92 + Fee ₹1,500 = ₹3,321.92 (₹7.38 per share).",
    },
    howToRead: [
      "Cost / Share is the minimum extra price above issue price you need just to recover interest & fees.",
    ],
    commonMistakes: [
      "Underestimating funding days when weekends or bank holidays extend the allotment window.",
    ],
    faqs: [
      { question: "Is HNI IPO funding allowed?", answer: "NBFCs offer IPO funding subject to RBI's ₹1 Crore per borrower cap for IPO financing." },
      { question: "How many days is interest charged?", answer: "Typically 6–8 days under the T+3 cycle." },
      { question: "What if I get zero allotment?", answer: "You still bear the interest and processing fee, which is a major HNI funding risk." },
      { question: "Is interest rate fixed?", answer: "No, it varies by NBFC and market liquidity — edit the rate to match your quote." },
      { question: "How do I find my break-even listing price?", answer: "Use our HNI Break-Even Listing Price Calculator." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "hni-breakeven-price",
    title: "HNI Break-Even Listing Price Calculator",
    shortDescription: "Find the exact listing price needed to cover HNI funding interest and processing fees.",
    seoTitle: "HNI IPO Break-Even Listing Price Calculator",
    seoDescription: "Calculate the exact break-even listing price and minimum listing gain % required to cover HNI IPO funding costs.",
    category: "HNI & Funding",
    badges: ["HNI"],
    iconName: "Target",
    relatedSlugs: ["hni-funding-cost", "listing-gain", "ipo-application-amount"],
    inputsSchema: [
      { key: "issuePrice", label: "IPO Issue Price", type: "number", defaultValue: 450, unit: "₹", min: 1 },
      { key: "fundedAmount", label: "Loan / Funded Amount", type: "number", defaultValue: 1000000, unit: "₹", min: 1 },
      { key: "annualInterestRate", label: "Annual Interest Rate", type: "number", defaultValue: TOOLS_CONFIG.benchmarks.defaultHniFundingRatePercent, unit: "%", min: 0, step: 0.1 },
      { key: "fundingDays", label: "Funding Tenure", type: "number", defaultValue: TOOLS_CONFIG.benchmarks.defaultHniFundingDays, unit: "days", min: 1 },
      { key: "processingFee", label: "Processing Fee", type: "number", defaultValue: 1500, unit: "₹", min: 0 },
      { key: "sharesAllotted", label: "Allotted Shares", type: "number", defaultValue: 450, unit: "shares", min: 1 },
    ],
    calculate: calculateHniBreakevenPrice,
    formulaExplanation: {
      formula: "Break-Even Price = Issue Price + (Total Funding Cost / Allotted Shares)",
      variables: [
        { symbol: "Total Funding Cost", meaning: "Interest for funding days + NBFC processing fee." },
      ],
    },
    workedExample: {
      scenario: "Issue price ₹450, ₹10L funded @ 9.5% for 7 days, ₹1,500 fee, 450 shares allotted.",
      inputsSummary: ["Issue: ₹450", "Funding Cost: ₹3,321.92", "Shares: 450"],
      resultSummary: "Break-Even Price = ₹457.38 (+1.64% above issue price).",
    },
    howToRead: [
      "Listing above Break-Even Price generates net profit; listing below results in a funding loss.",
    ],
    commonMistakes: [
      "Ignoring STT and STCG tax above the break-even price.",
    ],
    faqs: [
      { question: "Why does break-even rise when oversubscription is high?", answer: "Fewer allotted shares spread the same total interest cost across fewer shares." },
      { question: "What is the RBI limit on IPO funding per borrower?", answer: "RBI caps NBFC IPO financing at ₹1 Crore per individual borrower." },
      { question: "Does break-even include brokerage/STT?", answer: "This computes funding break-even; add ~0.12% for sell-side STT & DP charges." },
      { question: "Is sHNI also eligible for funding?", answer: "Most NBFCs mainly finance bHNI (> ₹10L) applications." },
      { question: "Can HNI bids be placed via UPI?", answer: "Only up to ₹5,00,000; bids above ₹5L must use NetBanking ASBA." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "capital-gains-tax",
    title: "IPO Capital Gains Tax Calculator (STCG / LTCG)",
    shortDescription: "Calculate 20% STCG or 12.5% LTCG (with ₹1.25L exemption) + 4% Cess on IPO profits.",
    seoTitle: "IPO Capital Gains Tax Calculator – STCG 20% & LTCG 12.5%",
    seoDescription: "Calculate Short-Term (20% Sec 111A) and Long-Term (12.5% Sec 112A above ₹1.25L exemption) capital gains tax on IPO shares.",
    category: "Tax & Charges",
    badges: ["Most Used", "Tax"],
    iconName: "Landmark",
    relatedSlugs: ["net-proceeds", "listing-day-profit-loss", "ipo-roi"],
    inputsSchema: [
      { key: "buyValue", label: "Purchase / Allotment Cost", type: "number", defaultValue: 150000, unit: "₹", min: 1 },
      { key: "sellValue", label: "Sale Value", type: "number", defaultValue: 250000, unit: "₹", min: 1 },
      { key: "holdingMonths", label: "Holding Period", type: "number", defaultValue: 1, unit: "months", min: 0 },
      {
        key: "includeCess",
        label: "Include 4% Health & Education Cess",
        type: "select",
        defaultValue: "yes",
        options: [
          { label: "Yes (+4% Cess)", value: "yes" },
          { label: "No (Base Tax Only)", value: "no" },
        ],
      },
    ],
    calculate: calculateCapitalGainsTax,
    formulaExplanation: {
      formula: "STCG (≤12m) = 20% × Gain • LTCG (>12m) = 12.5% × max(0, Gain − ₹1,25,000)",
      variables: [
        { symbol: "Sec 111A", meaning: "20% STCG on STT-paid listed equity sold within 12 months." },
        { symbol: "Sec 112A", meaning: "12.5% LTCG above ₹1,25,000 annual exemption (>12 months)." },
      ],
    },
    workedExample: {
      scenario: "Buy ₹1,50,000, Sell ₹2,50,000 after 1 month (STCG) with 4% Cess.",
      inputsSummary: ["Buy: ₹1,50,000", "Sell: ₹2,50,000", "Months: 1", "Cess: Yes"],
      resultSummary: "Gain = ₹1,00,000 → Base Tax (20%) ₹20,000 + Cess ₹800 = ₹20,800.",
    },
    howToRead: [
      "Holding > 12 months qualifies for 12.5% LTCG and the ₹1,25,000 annual exemption.",
    ],
    commonMistakes: [
      "Using old 15% STCG / 10% LTCG rates — Finance Act 2024 revised them to 20% and 12.5%.",
    ],
    faqs: [
      { question: "What is the STCG tax rate on listing-day IPO sale?", answer: "20% under Section 111A (plus 4% Health & Education Cess)." },
      { question: "What is the LTCG exemption limit?", answer: "₹1,25,000 per financial year across all listed equity & equity mutual funds." },
      { question: "When does holding period start for an IPO?", answer: "From the date of share allotment." },
      { question: "Are brokerage and STT deductible from gains?", answer: "Transfer expenses (brokerage, exchange fees) are generally deductible, though STT is not deductible." },
      { question: "What if I sell at a loss?", answer: "Tax is ₹0, and STCL/LTCL can be set off against eligible capital gains." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "net-proceeds",
    title: "Net Sale Proceeds Calculator (STT + DP + Brok)",
    shortDescription: "Know the exact cash credited to your trading ledger after selling IPO shares.",
    seoTitle: "IPO Net Sale Proceeds Calculator – STT, DP & GST",
    seoDescription: "Calculate exact net cash credited after selling shares on NSE/BSE, including 0.1% STT, exchange txn fees, SEBI fee, DP charge & 18% GST.",
    category: "Tax & Charges",
    badges: ["Tax"],
    iconName: "FileCheck2",
    relatedSlugs: ["listing-day-profit-loss", "capital-gains-tax", "listing-gain"],
    inputsSchema: [
      { key: "sellPrice", label: "Sell Price per Share", type: "number", defaultValue: 540, unit: "₹", min: 1 },
      { key: "shares", label: "Quantity Sold", type: "number", defaultValue: 33, unit: "shares", min: 1 },
      { key: "brokerage", label: "Brokerage", type: "number", defaultValue: TOOLS_CONFIG.charges.defaultBrokerageInr, unit: "₹", min: 0 },
      { key: "dpCharge", label: "DP Charge (incl. GST)", type: "number", defaultValue: TOOLS_CONFIG.charges.defaultDpChargeInr, unit: "₹", min: 0 },
    ],
    calculate: calculateNetProceeds,
    formulaExplanation: {
      formula: "Net Proceeds = Gross Sell Value − (STT + Exchange Fee + SEBI Fee + Brokerage + DP + GST)",
      variables: [
        { symbol: "Gross Sell Value", meaning: "Sell Price × Quantity Sold." },
      ],
    },
    workedExample: {
      scenario: "Selling 33 shares at ₹540 with ₹0 brokerage and ₹15.93 DP.",
      inputsSummary: ["Sell: ₹540", "Qty: 33", "Brok: ₹0", "DP: ₹15.93"],
      resultSummary: "Gross ₹17,820 − Charges ₹34.39 = ₹17,785.61 Net Credited.",
    },
    howToRead: [
      "Net Cash Proceeds is the exact amount available for withdrawal or reinvestment after T+1 settlement.",
    ],
    commonMistakes: [
      "Expecting 100% of gross sell value to be withdrawable on the same day (20% peak margin / T+1 settlement rules apply).",
    ],
    faqs: [
      { question: "When can I withdraw IPO sale proceeds?", answer: "Under T+1 settlement, proceeds become withdrawable on the next business day." },
      { question: "Is DP charge levied per share or per order?", answer: "DP charge is a flat fee per ISIN per day on sell transactions, regardless of quantity." },
      { question: "What is STT on equity delivery sell?", answer: "0.1% of the gross sell value." },
      { question: "Does GST apply on STT?", answer: "No, GST (18%) applies only on brokerage, exchange transaction fees, SEBI fees, and DP charges — never on STT." },
      { question: "Can I customize broker charges?", answer: "Yes, both Brokerage and DP Charge fields are editable." },
    ],
    lastReviewed: REVIEWED,
  },
];
