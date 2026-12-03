import { ToolDefinition } from "../types";
import { TOOLS_CONFIG } from "../config";
import { calculatePeRatio } from "../calculators/pe-ratio";
import { calculateEps } from "../calculators/eps";
import { calculateIssueSize } from "../calculators/issue-size";
import { calculateMarketCap } from "../calculators/market-cap";
import { calculateRonwRoe } from "../calculators/ronw-roe";
import { calculateFairValueEstimator } from "../calculators/fair-value-estimator";
import { calculatePeerComparison } from "../calculators/peer-comparison";
import { calculatePromoterHoldingDilution } from "../calculators/promoter-holding-dilution";
import { calculateSmeLotSize } from "../calculators/sme-lot-size";
import { calculateSmeMinimumInvestment } from "../calculators/sme-minimum-investment";
import { calculateSmeVsMainboardComparison } from "../calculators/sme-vs-mainboard-comparison";
import { calculateSmeMigrationEligibility } from "../calculators/sme-migration-eligibility";
import { calculateSmeMarketMakerObligation } from "../calculators/sme-market-maker-obligation";
import { calculateIpoCompare } from "../calculators/ipo-compare";

const REVIEWED = TOOLS_CONFIG.lastVerified;

export const VALUATION_SME_TOOLS: ToolDefinition[] = [
  {
    slug: "pe-ratio",
    title: "IPO P/E Ratio & Valuation Calculator",
    shortDescription: "Compute IPO Price-to-Earnings multiple and compare against industry average P/E.",
    seoTitle: "IPO P/E Ratio Calculator – Valuation Check",
    seoDescription: "Calculate IPO P/E multiple from issue price and EPS, plus earnings yield and premium/discount vs sector average P/E.",
    category: "Valuation & Fundamentals",
    badges: ["Most Used"],
    iconName: "BarChart2",
    relatedSlugs: ["eps", "fair-value-estimator", "peer-comparison", "market-cap"],
    inputsSchema: [
      { key: "issuePrice", label: "IPO Issue Price", type: "number", defaultValue: 450, unit: "₹", min: 1 },
      { key: "eps", label: "Earnings Per Share (EPS)", type: "number", defaultValue: 18, unit: "₹", step: 0.1 },
      { key: "sectorPe", label: "Industry / Sector Avg P/E", type: "number", defaultValue: 30, unit: "x", min: 0.1, optional: true },
    ],
    calculate: calculatePeRatio,
    formulaExplanation: {
      formula: "P/E Ratio = IPO Issue Price / Diluted EPS",
      variables: [
        { symbol: "Issue Price", meaning: "Upper band price of the IPO." },
        { symbol: "EPS", meaning: "Annualized or FY post/pre-issue Earnings Per Share (> 0)." },
      ],
    },
    workedExample: {
      scenario: "Issue price ₹450, EPS ₹18, Sector P/E 30x.",
      inputsSummary: ["Price: ₹450", "EPS: ₹18", "Sector P/E: 30x"],
      resultSummary: "IPO P/E = 25.00x (16.67% discount vs Sector P/E).",
    },
    howToRead: [
      "Lower P/E relative to profitable peers often indicates valuation comfort ('money left on the table').",
    ],
    commonMistakes: [
      "Comparing pre-issue EPS with post-issue peer P/E multiples.",
    ],
    faqs: [
      { question: "Why does P/E fail when EPS is 0 or negative?", answer: "A loss-making company has no positive earnings, so P/E is undefined; use P/S or EV/Revenue instead." },
      { question: "Should I use basic or diluted EPS?", answer: "Always prefer post-issue diluted EPS for IPO valuation." },
      { question: "What is a reasonable IPO P/E?", answer: "It depends on the sector and growth rate — compare against 2–3 listed peers." },
      { question: "What is Earnings Yield?", answer: "EPS / Issue Price × 100 — the inverse of P/E." },
      { question: "Where is EPS printed in the RHP?", answer: "Under 'Basis for Issue Price' and 'Summary Financial Information'." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "eps",
    title: "Pre & Post-Issue EPS Dilution Calculator",
    shortDescription: "Calculate pre-issue EPS, post-issue diluted EPS, and percentage dilution from fresh shares.",
    seoTitle: "IPO Pre & Post-Issue EPS Calculator",
    seoDescription: "Calculate pre-issue EPS and post-issue diluted EPS from PAT, existing shares, and fresh issue shares.",
    category: "Valuation & Fundamentals",
    iconName: "Divide",
    relatedSlugs: ["pe-ratio", "market-cap", "promoter-holding-dilution"],
    inputsSchema: [
      { key: "patCr", label: "Annual PAT (Net Profit)", type: "number", defaultValue: 90, unit: "Cr", step: 0.1 },
      { key: "preIssueSharesCr", label: "Pre-Issue Equity Shares", type: "number", defaultValue: 4.0, unit: "Cr", min: 0.01, step: 0.01 },
      { key: "freshIssueSharesCr", label: "Fresh Issue Shares", type: "number", defaultValue: 1.0, unit: "Cr", min: 0, step: 0.01 },
    ],
    calculate: calculateEps,
    formulaExplanation: {
      formula: "Post-Issue EPS = PAT / (Pre-Issue Shares + Fresh Issue Shares)",
      variables: [
        { symbol: "PAT", meaning: "Profit After Tax in ₹ Crores." },
        { symbol: "Fresh Issue", meaning: "New shares issued by the company (OFS does not dilute EPS)." },
      ],
    },
    workedExample: {
      scenario: "PAT ₹90 Cr, Pre-issue shares 4 Cr, Fresh issue 1 Cr shares.",
      inputsSummary: ["PAT: ₹90 Cr", "Pre Shares: 4 Cr", "Fresh: 1 Cr"],
      resultSummary: "Pre EPS = ₹22.50 → Post EPS = ₹18.00 (-20.00% dilution).",
    },
    howToRead: [
      "OFS shares do not increase total share count, so only the Fresh Issue dilutes EPS.",
    ],
    commonMistakes: [
      "Adding OFS shares into the post-issue denominator.",
    ],
    faqs: [
      { question: "Does Offer for Sale (OFS) dilute EPS?", answer: "No, OFS only transfers existing shares from promoters/investors to the public." },
      { question: "Which EPS is used for post-IPO P/E?", answer: "Post-issue diluted EPS." },
      { question: "Can PAT be negative?", answer: "Yes, negative PAT yields negative EPS." },
      { question: "Where do I find pre-issue share count?", answer: "In the Capital Structure section of the RHP." },
      { question: "What if fresh issue is 0 (100% OFS)?", answer: "Pre-issue and Post-issue EPS remain identical." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "issue-size",
    title: "IPO Issue Size Breakdown (Fresh + OFS)",
    shortDescription: "Split total IPO size in ₹ Crores between Fresh Issue capital and Offer for Sale (OFS).",
    seoTitle: "IPO Issue Size Calculator – Fresh Issue vs OFS",
    seoDescription: "Calculate total IPO issue size in Crores and percentage split between Fresh Issue (company growth) and Offer for Sale (OFS).",
    category: "Valuation & Fundamentals",
    iconName: "PieChart",
    relatedSlugs: ["promoter-holding-dilution", "market-cap", "eps"],
    inputsSchema: [
      { key: "freshSharesLakh", label: "Fresh Issue Shares", type: "number", defaultValue: 100, unit: "Lakh", min: 0 },
      { key: "ofsSharesLakh", label: "Offer for Sale (OFS) Shares", type: "number", defaultValue: 50, unit: "Lakh", min: 0 },
      { key: "upperPrice", label: "Upper Band Price", type: "number", defaultValue: 450, unit: "₹", min: 1 },
    ],
    calculate: calculateIssueSize,
    formulaExplanation: {
      formula: "Total Issue Size = (Fresh Shares + OFS Shares) × Upper Price",
      variables: [
        { symbol: "Fresh Issue", meaning: "Money goes to the company for capex, debt repayment, or working capital." },
        { symbol: "OFS", meaning: "Money goes to selling shareholders/promoters." },
      ],
    },
    workedExample: {
      scenario: "100 Lakh Fresh + 50 Lakh OFS shares at ₹450.",
      inputsSummary: ["Fresh: 100L", "OFS: 50L", "Price: ₹450"],
      resultSummary: "Total Size = ₹675.00 Cr (66.7% Fresh ₹450 Cr + 33.3% OFS ₹225 Cr).",
    },
    howToRead: [
      "Higher Fresh Issue % means more proceeds stay inside the business for growth or debt reduction.",
    ],
    commonMistakes: [
      "Assuming 100% of IPO proceeds go to the company when a large OFS is present.",
    ],
    faqs: [
      { question: "Is 100% OFS bad?", answer: "Not always — profitable PE-backed companies often do OFS for listing liquidity, though high Fresh Issue is preferred for growth." },
      { question: "Does issue size change with price band?", answer: "Yes, issue size is calculated at the upper band price in the RHP." },
      { question: "How many shares make 1 Lakh?", answer: "1,00,000 shares." },
      { question: "Where is Fresh vs OFS split mentioned?", answer: "On the cover page of the RHP." },
      { question: "Does Fresh Issue dilute promoters?", answer: "Yes, issuing new shares increases total equity capital." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "market-cap",
    title: "Post-Issue Market Cap Calculator",
    shortDescription: "Calculate post-listing Market Capitalization and Large / Mid / Small / SME cap tier.",
    seoTitle: "IPO Market Cap Calculator – Post-Issue Valuation",
    seoDescription: "Calculate post-issue IPO market capitalization in ₹ Crores and classify into Large Cap, Mid Cap, Small Cap, or Micro/SME Cap.",
    category: "Valuation & Fundamentals",
    iconName: "Building2",
    relatedSlugs: ["issue-size", "pe-ratio", "eps"],
    inputsSchema: [
      { key: "issuePrice", label: "Issue / Market Price", type: "number", defaultValue: 450, unit: "₹", min: 1 },
      { key: "postIssueSharesCr", label: "Post-Issue Total Shares", type: "number", defaultValue: 5.0, unit: "Cr", min: 0.01, step: 0.01 },
    ],
    calculate: calculateMarketCap,
    formulaExplanation: {
      formula: "Market Cap = Share Price × Post-Issue Equity Shares",
      variables: [
        { symbol: "Post-Issue Shares", meaning: "Pre-issue shares + Fresh issue shares." },
      ],
    },
    workedExample: {
      scenario: "5.00 Crore post-issue shares at ₹450.",
      inputsSummary: ["Price: ₹450", "Shares: 5.00 Cr"],
      resultSummary: "Market Cap = ₹2,250.00 Cr (Small Cap).",
    },
    howToRead: [
      "Helps compare company scale against listed competitors on NSE/BSE.",
    ],
    commonMistakes: [
      "Using issue size instead of total post-issue shares to estimate market cap.",
    ],
    faqs: [
      { question: "How is Market Cap different from Issue Size?", answer: "Issue Size is only the shares offered in the IPO; Market Cap values 100% of the company's equity." },
      { question: "What is Small Cap vs Mid Cap?", answer: "Broadly, < ₹5,000 Cr is Small/Micro Cap, ₹5,000–₹20,000 Cr is Mid Cap, and > ₹20,000 Cr is Large Cap." },
      { question: "Does Enterprise Value differ from Market Cap?", answer: "Yes, EV = Market Cap + Total Debt − Cash." },
      { question: "Does Market Cap change on listing day?", answer: "Yes, it moves dynamically with the live market price." },
      { question: "Where do I find post-issue shares?", answer: "In the Capital Structure section of the RHP." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "ronw-roe",
    title: "RoNW / ROE & Debt-to-Equity Calculator",
    shortDescription: "Evaluate capital efficiency (Return on Net Worth) and balance-sheet leverage from RHP numbers.",
    seoTitle: "IPO RoNW / ROE & Debt-to-Equity Calculator",
    seoDescription: "Calculate Return on Net Worth (RoNW / ROE %) and Debt-to-Equity ratio from PAT, Net Worth, and Total Borrowings.",
    category: "Valuation & Fundamentals",
    iconName: "Activity",
    relatedSlugs: ["pe-ratio", "fair-value-estimator", "eps"],
    inputsSchema: [
      { key: "patCr", label: "Profit After Tax (PAT)", type: "number", defaultValue: 90, unit: "Cr", step: 0.1 },
      { key: "netWorthCr", label: "Net Worth (Equity)", type: "number", defaultValue: 450, unit: "Cr", min: 0.1, step: 0.1 },
      { key: "totalDebtCr", label: "Total Borrowings (Debt)", type: "number", defaultValue: 120, unit: "Cr", min: 0, step: 0.1 },
    ],
    calculate: calculateRonwRoe,
    formulaExplanation: {
      formula: "RoNW = (PAT / Net Worth) × 100 • Debt/Equity = Total Debt / Net Worth",
      variables: [
        { symbol: "Net Worth", meaning: "Share Capital + Reserves & Surplus." },
      ],
    },
    workedExample: {
      scenario: "PAT ₹90 Cr, Net Worth ₹450 Cr, Debt ₹120 Cr.",
      inputsSummary: ["PAT: ₹90 Cr", "Net Worth: ₹450 Cr", "Debt: ₹120 Cr"],
      resultSummary: "RoNW = 20.00% • Debt-to-Equity = 0.27x.",
    },
    howToRead: [
      "RoNW ≥ 15% with Debt/Equity ≤ 1.0x generally indicates healthy capital efficiency and manageable leverage.",
    ],
    commonMistakes: [
      "Ignoring high debt when looking only at ROE (financial leverage can artificially inflate ROE).",
    ],
    faqs: [
      { question: "Is RoNW the same as ROE?", answer: "Yes, Indian RHPs report Return on Net Worth (RoNW), which is equivalent to Return on Equity (ROE)." },
      { question: "What is a healthy Debt-to-Equity ratio?", answer: "Generally below 1.0x for non-financial companies." },
      { question: "Why does RoNW drop right after an IPO?", answer: "Fresh issue proceeds increase Net Worth immediately before new projects generate profit." },
      { question: "Where is RoNW in the RHP?", answer: "Under 'Summary Financial Information' and 'Basis for Issue Price'." },
      { question: "Can Debt be 0?", answer: "Yes, debt-free companies have 0.00x Debt-to-Equity." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "fair-value-estimator",
    title: "IPO Fair Value Estimator (Peer P/E Method)",
    shortDescription: "Estimate intrinsic fair share price using IPO EPS × Peer Average P/E and check valuation gap.",
    seoTitle: "IPO Fair Value Estimator – Peer P/E Valuation",
    seoDescription: "Estimate fair IPO share price from EPS and peer average P/E, and see whether the issue is priced at a discount or premium.",
    category: "Valuation & Fundamentals",
    iconName: "Scale",
    relatedSlugs: ["peer-comparison", "pe-ratio", "eps"],
    inputsSchema: [
      { key: "ipoEps", label: "IPO Diluted EPS", type: "number", defaultValue: 18, unit: "₹", min: 0.01, step: 0.1 },
      { key: "peerAvgPe", label: "Listed Peer Average P/E", type: "number", defaultValue: 30, unit: "x", min: 0.1, step: 0.1 },
      { key: "issuePrice", label: "IPO Issue Price", type: "number", defaultValue: 450, unit: "₹", min: 1 },
    ],
    calculate: calculateFairValueEstimator,
    formulaExplanation: {
      formula: "Estimated Fair Value = IPO EPS × Peer Average P/E",
      variables: [
        { symbol: "Peer Average P/E", meaning: "Mean P/E of comparable listed industry peers." },
      ],
    },
    workedExample: {
      scenario: "EPS ₹18, Peer Avg P/E 30x, Issue Price ₹450.",
      inputsSummary: ["EPS: ₹18", "Peer P/E: 30x", "Issue: ₹450"],
      resultSummary: "Fair Value = ₹540 (Issue is at a 16.67% discount).",
    },
    howToRead: [
      "If Fair Value > Issue Price, the IPO appears attractively priced relative to peers.",
    ],
    commonMistakes: [
      "Using unadjusted outlier peer P/Es (e.g., a peer with 200x P/E) that skew the average.",
    ],
    faqs: [
      { question: "Is Peer P/E valuation foolproof?", answer: "No, always adjust for growth rate, RoNW, and margin differences." },
      { question: "Where do I get Peer P/E?", answer: "From the 'Comparison with Listed Industry Peers' table in the RHP." },
      { question: "What if there are no listed peers?", answer: "Use sector benchmarks or DCF/EV-EBITDA instead." },
      { question: "Why do IPOs leave money on the table?", answer: "Discounting vs peers encourages institutional and retail participation." },
      { question: "What if EPS is negative?", answer: "Peer P/E method cannot be applied when EPS ≤ 0." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "peer-comparison",
    title: "IPO Peer Valuation Comparison (Up to 3 Peers)",
    shortDescription: "Compare an IPO's P/E multiple directly against up to 3 listed industry peers.",
    seoTitle: "IPO Peer Comparison Calculator – Up to 3 Peers",
    seoDescription: "Compare an IPO's issue price and P/E against up to 3 listed industry peers manually from the RHP peer table.",
    category: "Valuation & Fundamentals",
    iconName: "GitCompare",
    manualDataNote: "Enter the latest values from the official RHP / exchange website.",
    relatedSlugs: ["fair-value-estimator", "pe-ratio", "ipo-compare"],
    inputsSchema: [
      { key: "ipoPrice", label: "IPO Issue Price", type: "number", defaultValue: 450, unit: "₹", min: 1 },
      { key: "ipoEps", label: "IPO EPS", type: "number", defaultValue: 18, unit: "₹", min: 0.01, step: 0.1 },
      { key: "peer1Pe", label: "Peer 1 P/E", type: "number", defaultValue: 28, unit: "x", min: 0.1 },
      { key: "peer2Pe", label: "Peer 2 P/E (Optional)", type: "number", defaultValue: 34, unit: "x", min: 0.1, optional: true },
      { key: "peer3Pe", label: "Peer 3 P/E (Optional)", type: "number", defaultValue: 31, unit: "x", min: 0.1, optional: true },
    ],
    calculate: calculatePeerComparison,
    formulaExplanation: {
      formula: "Peer Avg P/E = Average(Peer 1..3 P/E) • Implied Fair Price = IPO EPS × Peer Avg P/E",
      variables: [
        { symbol: "IPO P/E", meaning: "IPO Price / IPO EPS." },
      ],
    },
    workedExample: {
      scenario: "IPO P/E 25x vs 3 peers (28x, 34x, 31x).",
      inputsSummary: ["IPO Price: ₹450", "EPS: ₹18", "Peers: 28x, 34x, 31x"],
      resultSummary: "IPO P/E 25.00x vs Peer Avg 31.00x (Implied Fair Price: ₹558).",
    },
    howToRead: [
      "Green indicates the IPO is cheaper than the average P/E of the selected peers.",
    ],
    commonMistakes: [
      "Comparing companies of vastly different scale or business models.",
    ],
    faqs: [
      { question: "How many peers can I compare?", answer: "Up to 3 listed peers (Peer 2 and Peer 3 are optional)." },
      { question: "Does it auto-fetch peer P/E?", answer: "No, enter the latest P/E values from the RHP or NSE/BSE website." },
      { question: "What if a peer is loss-making?", answer: "Exclude loss-making peers from the P/E average." },
      { question: "Should I check RoNW alongside P/E?", answer: "Yes, a higher P/E can be justified if RoNW and growth are much stronger." },
      { question: "Can I share my comparison?", answer: "Yes, click Share Link to copy a URL with all your entered peer numbers." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "promoter-holding-dilution",
    title: "Promoter Holding & Dilution Calculator",
    shortDescription: "Compute pre-issue vs post-issue promoter shareholding % after Fresh Issue & OFS.",
    seoTitle: "IPO Promoter Holding & Dilution Calculator",
    seoDescription: "Calculate pre-issue and post-issue promoter shareholding percentage after Fresh Issue dilution and Offer for Sale (OFS).",
    category: "Valuation & Fundamentals",
    iconName: "ShieldCheck",
    relatedSlugs: ["issue-size", "eps", "anchor-lockin-date"],
    inputsSchema: [
      { key: "preIssueSharesCr", label: "Pre-Issue Total Shares", type: "number", defaultValue: 4.0, unit: "Cr", min: 0.01, step: 0.01 },
      { key: "promoterPreSharesCr", label: "Promoter Pre-Issue Shares", type: "number", defaultValue: 3.2, unit: "Cr", min: 0, step: 0.01 },
      { key: "freshIssueSharesCr", label: "Fresh Issue Shares", type: "number", defaultValue: 1.0, unit: "Cr", min: 0, step: 0.01 },
      { key: "promoterOfsSharesCr", label: "Promoter Shares Sold in OFS", type: "number", defaultValue: 0.2, unit: "Cr", min: 0, step: 0.01 },
    ],
    calculate: calculatePromoterHoldingDilution,
    formulaExplanation: {
      formula: "Post-Issue Promoter % = (Promoter Pre Shares − Promoter OFS) / (Pre Total Shares + Fresh Issue) × 100",
      variables: [
        { symbol: "Promoter OFS", meaning: "Shares offloaded by promoters in the IPO." },
      ],
    },
    workedExample: {
      scenario: "4 Cr pre-issue shares (3.2 Cr promoter), 1 Cr fresh issue, 0.2 Cr promoter OFS.",
      inputsSummary: ["Pre Total: 4 Cr", "Promoter: 3.2 Cr", "Fresh: 1 Cr", "OFS: 0.2 Cr"],
      resultSummary: "Pre-Issue: 80.00% → Post-Issue: 60.00% (-20.00% dilution).",
    },
    howToRead: [
      "Post-issue promoter stake ≥ 50% signals strong promoter skin-in-the-game after listing.",
    ],
    commonMistakes: [
      "Forgetting that SEBI requires Minimum Public Shareholding (MPS) of 25% within 3 years of listing.",
    ],
    faqs: [
      { question: "What is minimum promoter contribution in an IPO?", answer: "SEBI mandates at least 20% post-issue promoter contribution (locked in for 18 months/3 years)." },
      { question: "Does high promoter OFS hurt sentiment?", answer: "If promoter stake drops sharply below 50%, investors often scrutinize the reason for exit." },
      { question: "Where is pre/post promoter holding shown?", answer: "In the Capital Structure section of the RHP." },
      { question: "Do Fresh Issue shares reduce promoter %?", answer: "Yes, even with zero OFS, new shares dilute existing percentage ownership." },
      { question: "What is MPS?", answer: "Minimum Public Shareholding — listed companies must maintain at least 25% public float." },
    ],
    lastReviewed: REVIEWED,
  },
  // SME IPO (5)
  {
    slug: "sme-lot-size",
    title: "SME IPO Lot Size & Budget Calculator",
    shortDescription: "Calculate affordable SME IPO lots, total shares, and remaining cash within your budget.",
    seoTitle: "SME IPO Lot Size Calculator – NSE Emerge & BSE SME",
    seoDescription: "Calculate how many SME IPO lots fit your budget, 1-lot cost, total shares, and remaining cash for NSE Emerge & BSE SME issues.",
    category: "SME IPO",
    badges: ["SME"],
    iconName: "Briefcase",
    relatedSlugs: ["sme-minimum-investment", "sme-vs-mainboard-comparison", "lot-size"],
    inputsSchema: [
      { key: "budget", label: "Available Capital", type: "number", defaultValue: 300000, unit: "₹", min: 1 },
      { key: "issuePrice", label: "SME Issue Price", type: "number", defaultValue: 120, unit: "₹", min: 1 },
      { key: "smeLotSize", label: "SME Lot Size", type: "number", defaultValue: 1000, unit: "shares", min: 1 },
    ],
    calculate: calculateSmeLotSize,
    formulaExplanation: {
      formula: "SME Lots = floor(Budget / (SME Issue Price × SME Lot Size))",
      variables: [
        { symbol: "SME Lot Size", meaning: "Shares per lot on NSE Emerge or BSE SME." },
      ],
    },
    workedExample: {
      scenario: "₹3,00,000 budget, SME price ₹120, lot size 1,000 shares.",
      inputsSummary: ["Budget: ₹3,00,000", "Price: ₹120", "Lot: 1,000"],
      resultSummary: "1 Lot = ₹1,20,000 → Affordable: 2 Lots (2,000 shares = ₹2,40,000), ₹60,000 left.",
    },
    howToRead: [
      "Check the RHP for minimum retail lot count (many SME IPOs require 2 lots minimum).",
    ],
    commonMistakes: [
      "Forgetting that SME shares continue trading in full lot multiples even after listing.",
    ],
    faqs: [
      { question: "Why are SME IPO lot sizes much larger than Mainboard?", answer: "SEBI keeps SME ticket sizes high (₹1L–₹2L+) to ensure only informed investors with higher risk appetite participate." },
      { question: "Can I sell 1 share of an SME stock after listing?", answer: "No, SME stocks trade strictly in full lot multiples until they migrate to the Mainboard." },
      { question: "Can I use UPI for SME IPOs?", answer: "Yes, up to ₹5,00,000 total application amount." },
      { question: "What is the minimum retail lot in new SME IPOs?", answer: "Check the RHP — updated norms often require 2 lots (over ₹2,00,000) minimum." },
      { question: "What are the SME exchanges in India?", answer: "NSE Emerge and BSE SME." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "sme-minimum-investment",
    title: "SME IPO Minimum Investment Calculator",
    shortDescription: "Compute exact minimum SME application capital and verify ₹5L UPI mandate eligibility.",
    seoTitle: "SME IPO Minimum Investment Calculator – Lot & UPI",
    seoDescription: "Calculate exact minimum SME IPO investment required for 1 or 2 lots and check NPCI ₹5,00,000 UPI mandate eligibility.",
    category: "SME IPO",
    badges: ["SME"],
    iconName: "Coins",
    relatedSlugs: ["sme-lot-size", "sme-vs-mainboard-comparison", "upi-mandate-blocked-amount"],
    inputsSchema: [
      { key: "issuePrice", label: "SME Upper Band Price", type: "number", defaultValue: 115, unit: "₹", min: 1 },
      { key: "smeLotSize", label: "Shares per Lot", type: "number", defaultValue: 1200, unit: "shares", min: 1 },
      { key: "minRetailLots", label: "Minimum Lots Required", type: "number", defaultValue: 2, unit: "lots", min: 1, helperText: "Typically 2 lots in recent SME IPOs; check RHP." },
    ],
    calculate: calculateSmeMinimumInvestment,
    formulaExplanation: {
      formula: "Min SME Investment = Issue Price × Lot Size × Minimum Lots",
      variables: [
        { symbol: "Minimum Lots", meaning: "Minimum lots mandated by the SME RHP (1 or 2 lots)." },
      ],
    },
    workedExample: {
      scenario: "SME price ₹115, lot size 1,200, minimum 2 lots.",
      inputsSummary: ["Price: ₹115", "Lot: 1,200", "Min Lots: 2"],
      resultSummary: "Minimum Capital = ₹2,76,000 (2,400 shares) • Eligible for UPI (≤ ₹5L).",
    },
    howToRead: [
      "Verify UPI eligibility: bids up to ₹5,00,000 can use UPI; above ₹5L require NetBanking ASBA.",
    ],
    commonMistakes: [
      "Blocking only 1 lot's funds when the RHP specifies a 2-lot minimum retail bid.",
    ],
    faqs: [
      { question: "Why do many SME IPOs require 2 lots?", answer: "Recent SEBI SME revisions raised minimum retail application thresholds above ₹2,00,000." },
      { question: "Is UPI allowed above ₹2,00,000 for SME?", answer: "Yes, up to ₹5,00,000 via UPI." },
      { question: "Are SME IPOs riskier than Mainboard?", answer: "Yes, SME stocks have lower liquidity and higher post-listing volatility." },
      { question: "What is the allotment method for SME Retail?", answer: "Lottery basis when oversubscribed." },
      { question: "Can HNI apply in SME IPOs?", answer: "Yes, NII/HNI categories exist in SME IPOs as well." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "sme-vs-mainboard-comparison",
    title: "SME vs Mainboard IPO Capital Comparison",
    shortDescription: "Compare 1-lot capital outlay, share counts, and liquidity rules between SME and Mainboard.",
    seoTitle: "SME vs Mainboard IPO Comparison Calculator",
    seoDescription: "Compare minimum 1-lot capital requirement, share quantities, and trading liquidity rules between Mainboard and SME IPOs.",
    category: "SME IPO",
    badges: ["SME"],
    iconName: "ArrowLeftRight",
    relatedSlugs: ["sme-lot-size", "sme-minimum-investment", "min-max-retail-investment"],
    inputsSchema: [
      { key: "mainboardPrice", label: "Mainboard Issue Price", type: "number", defaultValue: 450, unit: "₹", min: 1 },
      { key: "mainboardLot", label: "Mainboard Lot Size", type: "number", defaultValue: 33, unit: "shares", min: 1 },
      { key: "smePrice", label: "SME Issue Price", type: "number", defaultValue: 120, unit: "₹", min: 1 },
      { key: "smeLot", label: "SME Lot Size", type: "number", defaultValue: 1000, unit: "shares", min: 1 },
    ],
    calculate: calculateSmeVsMainboardComparison,
    formulaExplanation: {
      formula: "Capital Ratio = (SME Price × SME Lot) / (Mainboard Price × Mainboard Lot)",
      variables: [
        { symbol: "Capital Ratio", meaning: "How many times larger the SME ticket is vs Mainboard." },
      ],
    },
    workedExample: {
      scenario: "Mainboard ₹450×33 (₹14,850) vs SME ₹120×1,000 (₹1,20,000).",
      inputsSummary: ["Mainboard: ₹14,850", "SME: ₹1,20,000"],
      resultSummary: "SME requires 8.1x more capital per lot than Mainboard.",
    },
    howToRead: [
      "Shows both ticket size ratio and post-listing liquidity differences.",
    ],
    commonMistakes: [
      "Entering an SME IPO expecting Mainboard-style 1-share partial exits.",
    ],
    faqs: [
      { question: "Which is safer for beginners: Mainboard or SME?", answer: "Mainboard IPOs generally offer much higher liquidity and stricter SEBI scrutiny." },
      { question: "Can an SME company move to Mainboard later?", answer: "Yes, after meeting 3-year listing and profitability criteria." },
      { question: "Are listing circuit limits different?", answer: "Yes, SME stocks typically have stricter circuit filters and lot-only trading." },
      { question: "Do both follow T+3 listing?", answer: "Yes, SEBI T+3 listing applies to both Mainboard and SME IPOs." },
      { question: "Is DRHP vetted by SEBI for SME IPOs?", answer: "SME offer documents are vetted by the exchange (NSE/BSE), not directly by SEBI." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "sme-migration-eligibility",
    title: "SME-to-Mainboard Migration Eligibility Checker",
    shortDescription: "Check if a listed SME company meets baseline 3-year tenure, capital & profit criteria.",
    seoTitle: "SME to Mainboard Migration Eligibility Checker",
    seoDescription: "Check baseline NSE Emerge & BSE SME Mainboard migration criteria: 3-year tenure, paid-up capital (>₹10 Cr), net worth & profitability.",
    category: "SME IPO",
    badges: ["SME", "New"],
    iconName: "ArrowUpRight",
    relatedSlugs: ["sme-market-maker-obligation", "sme-lot-size", "market-cap"],
    inputsSchema: [
      { key: "yearsListedOnSme", label: "Years Listed on SME Board", type: "number", defaultValue: 3, unit: "years", min: 0, step: 0.5 },
      { key: "paidUpCapitalCr", label: "Paid-Up Equity Capital", type: "number", defaultValue: 15, unit: "Cr", min: 0, step: 0.5 },
      { key: "netWorthCr", label: "Net Worth", type: "number", defaultValue: 25, unit: "Cr", step: 0.5 },
      { key: "positivePatYears", label: "Profitable Years (Last 3 yrs)", type: "number", defaultValue: 2, unit: "years", min: 0, max: 3 },
    ],
    calculate: calculateSmeMigrationEligibility,
    formulaExplanation: {
      formula: "Baseline Eligible = (Listed ≥ 3 yrs) AND (Paid-Up Capital > ₹10 Cr to ₹25 Cr) AND (Net Worth ≥ ₹15 Cr) AND (Profitable ≥ 2 yrs)",
      variables: [
        { symbol: "Listed Tenure", meaning: "Minimum 3 years on BSE SME or NSE Emerge." },
      ],
    },
    workedExample: {
      scenario: "3 years listed, ₹15 Cr paid-up capital, ₹25 Cr net worth, 2 profitable years.",
      inputsSummary: ["Tenure: 3 yrs", "Capital: ₹15 Cr", "Net Worth: ₹25 Cr", "Profit: 2 yrs"],
      resultSummary: "Likely Eligible for Mainboard Migration.",
    },
    howToRead: [
      "Each criterion shows Pass/Fail individually so you can spot any pending requirement.",
    ],
    commonMistakes: [
      "Assuming 3 years alone qualifies — paid-up capital (>₹10 Cr) and shareholder special resolution are also required.",
    ],
    faqs: [
      { question: "What happens to lot size after Mainboard migration?", answer: "Once migrated to the Mainboard, the stock trades in 1-share units instead of SME lots." },
      { question: "Is shareholder voting mandatory?", answer: "Yes, a special resolution passed via postal ballot by public shareholders is required." },
      { question: "How long must a company stay on SME board?", answer: "Minimum 3 years from the SME listing date." },
      { question: "Are BSE SME and NSE Emerge rules identical?", answer: "Core SEBI tenure is 3 years, while exact net worth/operating profit thresholds vary slightly by exchange circular." },
      { question: "Does migration require a fresh IPO?", answer: "No, existing shares migrate directly to the Mainboard trading segment." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "sme-market-maker-obligation",
    title: "SME Market Maker Obligation Calculator",
    shortDescription: "Compute mandatory 5%+ Market Maker share reservation, value & net public float.",
    seoTitle: "SME IPO Market Maker Obligation Calculator",
    seoDescription: "Calculate mandatory SME Market Maker reserved shares, rupee value, net public issue, and 3-year liquidity obligation under SEBI ICDR.",
    category: "SME IPO",
    badges: ["SME"],
    iconName: "Shield",
    relatedSlugs: ["sme-lot-size", "sme-migration-eligibility", "issue-size"],
    inputsSchema: [
      { key: "totalIssueSharesLakh", label: "Total SME Issue Shares", type: "number", defaultValue: 40, unit: "Lakh", min: 0.1 },
      { key: "issuePrice", label: "SME Issue Price", type: "number", defaultValue: 120, unit: "₹", min: 1 },
      { key: "mmReservePercent", label: "Market Maker Reservation %", type: "number", defaultValue: 5, unit: "%", min: 1, max: 50, step: 0.5 },
    ],
    calculate: calculateSmeMarketMakerObligation,
    formulaExplanation: {
      formula: "MM Shares = Total Issue Shares × (MM % / 100) • Minimum 5% for 3 Years",
      variables: [
        { symbol: "MM %", meaning: "Percentage of SME issue reserved for the Market Maker (min 5%)." },
      ],
    },
    workedExample: {
      scenario: "40 Lakh SME shares at ₹120 with 5% Market Maker reservation.",
      inputsSummary: ["Total: 40L shares", "Price: ₹120", "MM %: 5%"],
      resultSummary: "MM Reserved = 2,00,000 shares (₹2.40 Cr) • Net Public = 38,00,000 shares.",
    },
    howToRead: [
      "Shows exact Net Public shares available for QIB/NII/Retail bidding after deducting the Market Maker portion.",
    ],
    commonMistakes: [
      "Calculating Retail/NII subscription on Total Issue Size instead of Net Issue to Public (excl. Market Maker).",
    ],
    faqs: [
      { question: "What does an SME Market Maker do?", answer: "Provides continuous two-way buy/sell quotes on the exchange for at least 3 years to ensure liquidity." },
      { question: "What is the minimum Market Maker reserve?", answer: "5% of the total SME issue size under SEBI ICDR." },
      { question: "How long is market making compulsory?", answer: "Minimum 3 years from the date of listing." },
      { question: "Does Market Maker guarantee price appreciation?", answer: "No, it provides liquidity quotes, not price protection." },
      { question: "Is Market Maker included in Retail quota?", answer: "No, it is carved out separately before computing the Net Issue to Public." },
    ],
    lastReviewed: REVIEWED,
  },
  // Comparison (1)
  {
    slug: "ipo-compare",
    title: "Compare Up to 3 IPOs Side-by-Side",
    shortDescription: "Manually compare price, EPS, P/E valuation & 1-lot capital across up to 3 IPOs.",
    seoTitle: "Compare Up to 3 IPOs Side-by-Side – P/E & Lot Cost",
    seoDescription: "Compare up to 3 IPOs side-by-side by issue price, EPS, P/E multiple, and 1-lot capital requirement using official RHP numbers.",
    category: "Comparison",
    badges: ["New"],
    iconName: "Columns3",
    manualDataNote: "Enter the latest values from the official RHP / exchange website.",
    relatedSlugs: ["peer-comparison", "pe-ratio", "lot-size"],
    inputsSchema: [
      { key: "ipo1Name", label: "IPO #1 Name", type: "text", defaultValue: "Alpha Tech IPO" },
      { key: "ipo1Price", label: "IPO #1 Price", type: "number", defaultValue: 450, unit: "₹", min: 1 },
      { key: "ipo1Eps", label: "IPO #1 EPS", type: "number", defaultValue: 18, unit: "₹", min: 0.01 },
      { key: "ipo1Lot", label: "IPO #1 Lot Size", type: "number", defaultValue: 33, unit: "shares", min: 1 },
      { key: "ipo2Name", label: "IPO #2 Name", type: "text", defaultValue: "Beta Infra IPO" },
      { key: "ipo2Price", label: "IPO #2 Price", type: "number", defaultValue: 300, unit: "₹", min: 1 },
      { key: "ipo2Eps", label: "IPO #2 EPS", type: "number", defaultValue: 15, unit: "₹", min: 0.01 },
      { key: "ipo2Lot", label: "IPO #2 Lot Size", type: "number", defaultValue: 50, unit: "shares", min: 1 },
      { key: "ipo3Name", label: "IPO #3 Name (Optional)", type: "text", defaultValue: "", optional: true },
      { key: "ipo3Price", label: "IPO #3 Price (Optional)", type: "number", defaultValue: "", unit: "₹", optional: true },
      { key: "ipo3Eps", label: "IPO #3 EPS (Optional)", type: "number", defaultValue: "", unit: "₹", optional: true },
      { key: "ipo3Lot", label: "IPO #3 Lot Size (Optional)", type: "number", defaultValue: "", unit: "shares", optional: true },
    ],
    calculate: calculateIpoCompare,
    formulaExplanation: {
      formula: "IPO P/E = Issue Price / EPS • 1 Lot Cost = Issue Price × Lot Size",
      variables: [
        { symbol: "P/E", meaning: "Lower P/E generally indicates cheaper earnings valuation (compare within similar sectors)." },
      ],
    },
    workedExample: {
      scenario: "Alpha Tech (P/E 25x) vs Beta Infra (P/E 20x).",
      inputsSummary: ["Alpha: ₹450 / ₹18 EPS", "Beta: ₹300 / ₹15 EPS"],
      resultSummary: "Lowest P/E Valuation: Beta Infra (20.00x, 1 Lot = ₹15,000).",
    },
    howToRead: [
      "Highlights the IPO with the lowest P/E valuation and lists each IPO's 1-lot capital requirement.",
    ],
    commonMistakes: [
      "Picking an IPO solely on lowest P/E without checking debt, RoNW, and sector growth.",
    ],
    faqs: [
      { question: "How many IPOs can I compare?", answer: "Compare 2 or 3 IPOs side-by-side (IPO #3 is optional)." },
      { question: "Does it fetch live IPO data?", answer: "No, enter official RHP numbers manually so it works 100% offline." },
      { question: "Can I share this comparison?", answer: "Yes, use Share Link to copy a URL containing all entered IPO values." },
      { question: "What if an IPO has negative EPS?", answer: "Enter positive EPS figures; loss-making IPOs cannot be ranked by P/E." },
      { question: "Can I check combined cash needed for all 3?", answer: "Yes, use our IPO Portfolio Allocation Planner." },
    ],
    lastReviewed: REVIEWED,
  },
];
