import { ToolDefinition } from "../types";
import { TOOLS_CONFIG } from "../config";
import { calculateAllotmentProbability } from "../calculators/allotment-probability";
import { calculateIpoApplicationAmount } from "../calculators/ipo-application-amount";
import { calculateUpiMandateBlockedAmount } from "../calculators/upi-mandate-blocked-amount";
import { calculateMinMaxRetailInvestment } from "../calculators/min-max-retail-investment";
import { calculateLotSize } from "../calculators/lot-size";
import { calculateAnchorLockinDate } from "../calculators/anchor-lockin-date";
import { calculateIpoWatchlistEntry } from "../calculators/ipo-watchlist-builder";
import { calculateDeadlineCountdown } from "../calculators/ipo-application-deadline-countdown";
import { calculatePortfolioAllocationPlanner } from "../calculators/ipo-portfolio-allocation-planner";
import { calculateIpoDataSnapshot } from "../calculators/ipo-data-snapshot";
import { calculateCutoffVsBidPrice } from "../calculators/cutoff-vs-bid-price";
import { calculateShareholderQuotaEligibility } from "../calculators/shareholder-quota-eligibility";
import { calculateEmployeeQuotaDiscount } from "../calculators/employee-quota-discount";

const REVIEWED = TOOLS_CONFIG.lastVerified;

export const APPLICATION_TOOLS: ToolDefinition[] = [
  {
    slug: "lot-size",
    title: "IPO Lot Size & Budget Calculator",
    shortDescription: "Find how many IPO lots you can apply for within your budget and check remaining cash.",
    seoTitle: "IPO Lot Size Calculator – Retail & HNI Lot Planner",
    seoDescription: "Calculate how many IPO lots fit your budget, total shares, cost per lot, and remaining cash under SEBI ₹2,00,000 retail limits.",
    category: "Application & Allotment",
    badges: ["Most Used"],
    iconName: "Calculator",
    relatedSlugs: ["ipo-application-amount", "min-max-retail-investment", "upi-mandate-blocked-amount", "sme-lot-size"],
    inputsSchema: [
      { key: "budget", label: "Available Investment Budget", type: "number", defaultValue: 100000, unit: "₹", min: 1, step: 500, helperText: "Total cash available for this IPO bid." },
      { key: "issuePrice", label: "Upper Band / Cut-Off Price", type: "number", defaultValue: 450, unit: "₹", min: 1, step: 1, helperText: "Retail investors should use the upper band price." },
      { key: "lotSize", label: "Shares per Lot", type: "number", defaultValue: 33, unit: "shares", min: 1, step: 1, helperText: "Minimum lot size mentioned in the RHP." },
    ],
    calculate: calculateLotSize,
    formulaExplanation: {
      formula: "Affordable Lots = floor(Budget / (Issue Price × Lot Size))",
      variables: [
        { symbol: "Budget", meaning: "Total capital you want to allocate to this IPO." },
        { symbol: "Issue Price", meaning: "Upper band / cut-off price per share." },
        { symbol: "Lot Size", meaning: "Number of shares in 1 market lot." },
      ],
    },
    workedExample: {
      scenario: "Applying with ₹1,00,000 budget when 1 lot has 33 shares at ₹450.",
      inputsSummary: ["Budget: ₹1,00,000", "Issue Price: ₹450", "Lot Size: 33 shares"],
      resultSummary: "Cost per lot = ₹14,850 → You can apply for 6 lots (198 shares = ₹89,100) with ₹10,900 remaining.",
    },
    howToRead: [
      "Affordable IPO Lots shows the maximum whole lots within your budget.",
      "Remaining Cash is the unblocked balance that stays in your bank account.",
      "Check Max Retail Lots (₹2L Cap) to ensure your bid stays in the Retail category if desired.",
    ],
    commonMistakes: [
      "Using the lower price band instead of the cut-off price, which can cause mandate rejection.",
      "Forgetting that in oversubscribed Retail IPOs, applying for more than 1 lot from a single PAN does not improve lottery odds.",
    ],
    faqs: [
      { question: "How is 1 IPO lot size decided in India?", answer: "SEBI mandates that 1 Mainboard retail lot should cost roughly ₹14,000–₹15,000 at the upper price band." },
      { question: "Does applying for more lots increase Retail allotment chances?", answer: "No. When the Retail category is oversubscribed, allotment is done by computerized lottery where every valid Retail PAN gets equal weight for 1 lot." },
      { question: "What is the maximum Retail investment limit?", answer: "Retail Individual Investors (RII) can apply up to ₹2,00,000 per IPO." },
      { question: "What happens if my bid exceeds ₹2,00,000?", answer: "Your application automatically moves to the NII / HNI category (sHNI for ₹2L–₹10L, bHNI above ₹10L)." },
      { question: "Can I apply for partial lots?", answer: "No. IPO bids must be placed in exact multiples of the lot size." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "ipo-application-amount",
    title: "IPO Application Amount Calculator",
    shortDescription: "Compute exact ASBA / UPI blocked amount, total shares, and eligible category (Retail, sHNI, bHNI).",
    seoTitle: "IPO Application Amount Calculator – Retail, sHNI & bHNI",
    seoDescription: "Calculate total IPO application amount, shares applied, cost per lot, and automatic Retail, sHNI, or bHNI category classification.",
    category: "Application & Allotment",
    badges: ["Most Used"],
    iconName: "Wallet",
    relatedSlugs: ["lot-size", "upi-mandate-blocked-amount", "min-max-retail-investment", "cutoff-vs-bid-price"],
    inputsSchema: [
      { key: "bidPrice", label: "Bid / Cut-Off Price", type: "number", defaultValue: 500, unit: "₹", min: 1 },
      { key: "lotSize", label: "Lot Size", type: "number", defaultValue: 30, unit: "shares", min: 1 },
      { key: "lots", label: "Number of Lots", type: "number", defaultValue: 1, unit: "lots", min: 1 },
    ],
    calculate: calculateIpoApplicationAmount,
    formulaExplanation: {
      formula: "Application Amount = Bid Price × Lot Size × Number of Lots",
      variables: [
        { symbol: "Bid Price", meaning: "Price per share at which you place your bid." },
        { symbol: "Lot Size", meaning: "Shares per lot." },
        { symbol: "Lots", meaning: "Number of lots applied." },
      ],
    },
    workedExample: {
      scenario: "Applying for 2 lots of 30 shares at ₹500.",
      inputsSummary: ["Bid Price: ₹500", "Lot Size: 30", "Lots: 2"],
      resultSummary: "Total Shares = 60 • Total Blocked = ₹30,000 (Retail Category).",
    },
    howToRead: [
      "Total Amount Blocked is the exact sum frozen in your bank via UPI or ASBA.",
      "Eligible Category automatically classifies your bid into Retail (≤ ₹2L), sHNI (₹2L–₹10L), or bHNI (> ₹10L).",
    ],
    commonMistakes: [
      "Forgetting that UPI IPO mandates are capped at ₹5,00,000; larger sHNI/bHNI bids require NetBanking ASBA.",
    ],
    faqs: [
      { question: "Is money deducted immediately on applying?", answer: "No, funds are only blocked via ASBA/UPI mandate and debited only if shares are allotted." },
      { question: "What is the difference between sHNI and bHNI?", answer: "sHNI covers bids from ₹2,00,001 to ₹10,00,000, while bHNI covers bids above ₹10,00,000." },
      { question: "Can I modify my bid amount later?", answer: "Yes, upward bid revisions are allowed before the issue closes; downward revisions/cancellations depend on category rules." },
      { question: "When are unallotted funds unblocked?", answer: "Under T+3 listing, unallotted funds are generally unblocked on T+2 (refund initiation day)." },
      { question: "Why should Retail use Cut-Off?", answer: "Selecting Cut-Off ensures your bid stays valid at the final discovered issue price." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "allotment-probability",
    title: "IPO Allotment Probability Calculator",
    shortDescription: "Estimate indicative Retail & NII allotment odds from live subscription multiples.",
    seoTitle: "IPO Allotment Probability Calculator – Estimate Odds",
    seoDescription: "Estimate your indicative IPO allotment probability based on Retail, sHNI, or bHNI subscription multiples. Understand lottery vs proportional odds.",
    category: "Application & Allotment",
    badges: ["Most Used"],
    iconName: "Sparkles",
    relatedSlugs: ["lot-size", "ipo-application-amount", "min-max-retail-investment"],
    inputsSchema: [
      {
        key: "category",
        label: "Investor Category",
        type: "select",
        defaultValue: "retail",
        options: [
          { label: "Retail (RII ≤ ₹2L)", value: "retail" },
          { label: "sHNI (₹2L – ₹10L)", value: "shni" },
          { label: "bHNI (> ₹10L)", value: "bhni" },
        ],
      },
      { key: "subscriptionX", label: "Category Subscription Multiple", type: "number", defaultValue: 8.5, unit: "x", min: 0.01, step: 0.1 },
      { key: "lotsApplied", label: "Lots Applied", type: "number", defaultValue: 1, unit: "lots", min: 1 },
    ],
    calculate: calculateAllotmentProbability,
    formulaExplanation: {
      formula: "Approx. Retail Odds = min(100%, (1 / Subscription Multiple) × 100)",
      variables: [
        { symbol: "Subscription Multiple", meaning: "Total times the category was subscribed (application count / reserved lots)." },
      ],
    },
    workedExample: {
      scenario: "Retail category is subscribed 8.50x.",
      inputsSummary: ["Category: Retail", "Subscription: 8.50x", "Lots: 1"],
      resultSummary: "Estimated Odds = 11.76% (roughly 1 in 8.5 applicants).",
    },
    howToRead: [
      "If subscription ≤ 1x, valid bids generally receive full allotment.",
      "Above 1x in Retail, odds scale inversely with application count (1 / subscription multiple).",
    ],
    commonMistakes: [
      "Assuming applying for 10 lots in Retail gives 10x better odds — it does not when oversubscribed.",
      "Confusing share-based subscription with application-based subscription.",
    ],
    faqs: [
      { question: "Is this allotment probability guaranteed?", answer: "No, it is a mathematical estimate. Actual odds depend on valid applications after technical rejections." },
      { question: "How can I legally improve allotment chances?", answer: "Apply with 1 lot each from separate PANs of eligible family members." },
      { question: "What if Retail is subscribed 0.8x?", answer: "All valid Retail applicants receive full allotment, and unsubscribed quota spills over to other categories." },
      { question: "Does applying on Day 1 improve odds?", answer: "No. All valid bids received before closing are treated equally in the lottery." },
      { question: "How does NII allotment work?", answer: "1/3rd of NII is reserved for sHNI and 2/3rd for bHNI, with minimum NII lot lottery when oversubscribed." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "upi-mandate-blocked-amount",
    title: "UPI Mandate Blocked Amount Calculator",
    shortDescription: "Check exact UPI block amount and verify eligibility against the ₹5,00,000 NPCI/SEBI limit.",
    seoTitle: "UPI Mandate Blocked Amount Calculator (₹5L Limit)",
    seoDescription: "Check exact UPI IPO mandate block amount and verify whether your bid fits within the ₹5,00,000 SEBI/NPCI UPI limit.",
    category: "Application & Allotment",
    iconName: "Smartphone",
    relatedSlugs: ["ipo-application-amount", "cutoff-vs-bid-price", "min-max-retail-investment"],
    inputsSchema: [
      { key: "upperBandPrice", label: "Upper Band / Cut-Off Price", type: "number", defaultValue: 480, unit: "₹", min: 1 },
      { key: "lotSize", label: "Lot Size", type: "number", defaultValue: 31, unit: "shares", min: 1 },
      { key: "lots", label: "Lots Applied", type: "number", defaultValue: 1, unit: "lots", min: 1 },
    ],
    calculate: calculateUpiMandateBlockedAmount,
    formulaExplanation: {
      formula: "UPI Block = Upper Band Price × Lot Size × Lots (Eligible if ≤ ₹5,00,000)",
      variables: [
        { symbol: "Upper Band Price", meaning: "Highest price in the IPO band." },
        { symbol: "UPI Limit", meaning: "₹5,00,000 per IPO mandate per NPCI/SEBI rules." },
      ],
    },
    workedExample: {
      scenario: "Applying for 1 lot of 31 shares at ₹480.",
      inputsSummary: ["Upper Price: ₹480", "Lot Size: 31", "Lots: 1"],
      resultSummary: "UPI Block = ₹14,880 (Eligible for UPI Mandate).",
    },
    howToRead: [
      "Green status means your bid fits inside the ₹5,00,000 UPI limit.",
      "Red status means you must apply via NetBanking ASBA.",
    ],
    commonMistakes: [
      "Ignoring your bank's daily UPI transfer cap (some banks cap individual UPI mandates below ₹5L).",
    ],
    faqs: [
      { question: "What is the current UPI limit for IPOs?", answer: "SEBI and NPCI allow UPI IPO mandates up to ₹5,00,000." },
      { question: "Can sHNI investors use UPI?", answer: "Yes, sHNI bids between ₹2,00,001 and ₹5,00,000 can use UPI; above ₹5,00,000 requires NetBanking ASBA." },
      { question: "Why did my UPI mandate fail?", answer: "Common reasons include insufficient balance, wrong UPI ID, or approving after the 5:00 PM IST cut-off." },
      { question: "Do I earn savings interest on blocked UPI funds?", answer: "Yes, blocked ASBA/UPI funds remain in your bank account and continue earning savings interest until debited." },
      { question: "What if the final issue price is lower than upper band?", answer: "Only the final price × shares is debited; the excess blocked amount is released." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "min-max-retail-investment",
    title: "Min & Max Retail Investment Calculator",
    shortDescription: "Find 1-lot minimum cost and exact maximum Retail lots within the ₹2,00,000 SEBI cap.",
    seoTitle: "Min & Max Retail IPO Investment Calculator (₹2L Cap)",
    seoDescription: "Calculate minimum 1-lot IPO cost and maximum lots allowed under the ₹2,00,000 SEBI Retail Individual Investor cap.",
    category: "Application & Allotment",
    iconName: "Layers",
    relatedSlugs: ["lot-size", "ipo-application-amount", "sme-minimum-investment"],
    inputsSchema: [
      { key: "lowerPrice", label: "Lower Price Band", type: "number", defaultValue: 425, unit: "₹", min: 1 },
      { key: "upperPrice", label: "Upper Price Band (Cut-Off)", type: "number", defaultValue: 450, unit: "₹", min: 1 },
      { key: "lotSize", label: "Lot Size", type: "number", defaultValue: 33, unit: "shares", min: 1 },
    ],
    calculate: calculateMinMaxRetailInvestment,
    formulaExplanation: {
      formula: "Max Retail Lots = floor(2,00,000 / (Upper Price × Lot Size))",
      variables: [
        { symbol: "Upper Price", meaning: "Cap price used for Retail cut-off block." },
        { symbol: "2,00,000", meaning: "SEBI Retail Individual Investor (RII) statutory cap." },
      ],
    },
    workedExample: {
      scenario: "Price band ₹425–₹450 with 33 shares per lot.",
      inputsSummary: ["Lower: ₹425", "Upper: ₹450", "Lot Size: 33"],
      resultSummary: "Min 1 Lot = ₹14,850 • Max Retail = 13 Lots (₹1,93,050) • sHNI starts at 14 Lots.",
    },
    howToRead: [
      "Max Retail Lots tells you the highest lot count before crossing into sHNI.",
      "If 1 lot itself exceeds ₹2,00,000, a warning highlights that it is an HNI/SME-sized lot.",
    ],
    commonMistakes: [
      "Calculating max lots using the lower band price instead of the upper band price.",
    ],
    faqs: [
      { question: "What is the SEBI Retail IPO limit?", answer: "₹2,00,000 per IPO per PAN." },
      { question: "What happens if 13 lots = ₹1,93,050 and 14 lots = ₹2,07,900?", answer: "Up to 13 lots is Retail; 14 lots moves your application to sHNI." },
      { question: "Can I apply in both Retail and sHNI from one PAN?", answer: "No, multiple applications from the same PAN in Retail/NII are rejected as duplicates." },
      { question: "Is Retail quota 35% in all IPOs?", answer: "In normal Mainboard book-built IPOs (Profitability route), Retail quota is 35%. In QIB 75% route IPOs, Retail is 10%." },
      { question: "Can a minor apply in Retail quota?", answer: "Yes, if the minor has a valid PAN and Demat account." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "anchor-lockin-date",
    title: "Anchor Investor Lock-In Date Calculator",
    shortDescription: "Compute the 30-day (50%) and 90-day (50%) anchor share unlock dates from allotment.",
    seoTitle: "IPO Anchor Lock-In Date Calculator (30 & 90 Days)",
    seoDescription: "Calculate exact 30-day (50%) and 90-day (50%) SEBI anchor investor lock-in expiry dates from the IPO allotment date.",
    category: "Application & Allotment",
    badges: ["New"],
    iconName: "Calendar",
    relatedSlugs: ["ipo-application-deadline-countdown", "issue-size", "promoter-holding-dilution"],
    inputsSchema: [
      { key: "allotmentDate", label: "Anchor Allotment Date", type: "date", defaultValue: "2026-12-01", helperText: "Date of anchor share allotment." },
      { key: "anchorShares", label: "Total Anchor Shares Allotted", type: "number", defaultValue: 5000000, unit: "shares", min: 1 },
    ],
    calculate: calculateAnchorLockinDate,
    formulaExplanation: {
      formula: "Unlock 1 (50%) = Allotment + 30 Days • Unlock 2 (50%) = Allotment + 90 Days",
      variables: [
        { symbol: "30 Days", meaning: "SEBI lock-in period for the first 50% of anchor shares." },
        { symbol: "90 Days", meaning: "SEBI lock-in period for the remaining 50% of anchor shares." },
      ],
    },
    workedExample: {
      scenario: "50,00,000 anchor shares allotted on 2026-12-01.",
      inputsSummary: ["Allotment Date: 2026-12-01", "Shares: 50,00,000"],
      resultSummary: "25,00,000 shares unlock on 31 Dec 2026 (+30d); remaining 25,00,000 unlock on 01 Mar 2027 (+90d).",
    },
    howToRead: [
      "Both unlock dates show the calendar day and weekday.",
      "If an unlock date falls on a weekend or exchange holiday, shares become tradable on the next trading session.",
    ],
    commonMistakes: [
      "Counting 30/90 days from the listing date instead of the allotment date.",
    ],
    faqs: [
      { question: "Why do anchor lock-in dates matter?", answer: "Large institutional supply entering the market on unlock dates can create short-term price volatility." },
      { question: "What is the current SEBI anchor lock-in rule?", answer: "50% of anchor shares are locked in for 30 days and the remaining 50% for 90 days from allotment." },
      { question: "Does lock-in apply to mutual funds in the anchor book?", answer: "Yes, all anchor investors are subject to the 30/90-day lock-in." },
      { question: "Are anchor shares sold at a discount?", answer: "No, anchor investors subscribe at the upper/discovered issue price." },
      { question: "Where do I find the exact anchor allotment date?", answer: "In the Basis of Allotment advertisement and BSE/NSE anchor investor circular." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "cutoff-vs-bid-price",
    title: "Cut-Off vs Custom Bid Price Calculator",
    shortDescription: "Compare blocked capital between Cut-Off (Upper Band) and a lower custom bid price.",
    seoTitle: "IPO Cut-Off vs Bid Price Calculator – Capital Impact",
    seoDescription: "Compare blocked IPO funds between Cut-Off (Upper Band) and custom bid prices, and understand allotment impact in oversubscribed issues.",
    category: "Application & Allotment",
    iconName: "SlidersHorizontal",
    relatedSlugs: ["ipo-application-amount", "upi-mandate-blocked-amount", "min-max-retail-investment"],
    inputsSchema: [
      { key: "lowerBand", label: "Floor Price (Lower Band)", type: "number", defaultValue: 425, unit: "₹", min: 1 },
      { key: "upperBand", label: "Cap Price (Upper Band)", type: "number", defaultValue: 450, unit: "₹", min: 1 },
      { key: "customBid", label: "Your Custom Bid Price", type: "number", defaultValue: 435, unit: "₹", min: 1 },
      { key: "lotSize", label: "Lot Size", type: "number", defaultValue: 33, unit: "shares", min: 1 },
      { key: "lots", label: "Lots Applied", type: "number", defaultValue: 1, unit: "lots", min: 1 },
    ],
    calculate: calculateCutoffVsBidPrice,
    formulaExplanation: {
      formula: "Difference = (Upper Band − Custom Bid) × Lot Size × Lots",
      variables: [
        { symbol: "Upper Band", meaning: "Cut-off price used when Retail selects 'Cut-Off'." },
        { symbol: "Custom Bid", meaning: "Manual price entered within the price band." },
      ],
    },
    workedExample: {
      scenario: "Band ₹425–₹450, custom bid ₹435 for 1 lot (33 shares).",
      inputsSummary: ["Floor: ₹425", "Cap: ₹450", "Custom: ₹435", "Lot: 33"],
      resultSummary: "Cut-Off blocks ₹14,850 vs ₹14,355 for custom bid (₹495 difference).",
    },
    howToRead: [
      "Always check the warning note: bidding below upper band in an oversubscribed IPO usually leads to zero allotment.",
    ],
    commonMistakes: [
      "Bidding at the lower price band to save a small amount and missing allotment completely.",
    ],
    faqs: [
      { question: "Who can select the Cut-Off option?", answer: "Retail Individual Investors (RII) and eligible Employees can select Cut-Off; NII/QIB must enter a specific price." },
      { question: "What happens if I bid ₹435 and issue price is fixed at ₹450?", answer: "Your bid is rejected for allotment and your funds are unblocked." },
      { question: "What if I select Cut-Off and final price is ₹440?", answer: "You are allotted at ₹440 and the extra ₹10/share is released." },
      { question: "Can HNI investors use Cut-Off?", answer: "No, HNI/NII bids must specify the upper band price manually." },
      { question: "Can I change a custom bid to Cut-Off later?", answer: "Yes, you can modify your bid before the closing deadline." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "shareholder-quota-eligibility",
    title: "Shareholder Quota Eligibility & Cost Calculator",
    shortDescription: "Check parent-company shareholder quota eligibility, discount savings, and max ₹2L lots.",
    seoTitle: "IPO Shareholder Quota Eligibility & Savings Calculator",
    seoDescription: "Check if you qualify for IPO Shareholder Quota, calculate discounted lot cost, and see maximum lots under ₹2,00,000.",
    category: "Application & Allotment",
    badges: ["New"],
    iconName: "Users",
    relatedSlugs: ["employee-quota-discount", "ipo-application-amount", "min-max-retail-investment"],
    inputsSchema: [
      { key: "sharesHeldInParent", label: "Parent Company Shares Held (on RHP Date)", type: "number", defaultValue: 1, unit: "shares", min: 0 },
      { key: "issuePrice", label: "Issue Cap Price", type: "number", defaultValue: 500, unit: "₹", min: 1 },
      { key: "lotSize", label: "Lot Size", type: "number", defaultValue: 30, unit: "shares", min: 1 },
      { key: "shareholderDiscount", label: "Shareholder Discount (if any)", type: "number", defaultValue: 0, unit: "₹", min: 0 },
    ],
    calculate: calculateShareholderQuotaEligibility,
    formulaExplanation: {
      formula: "Eligible if Parent Shares Held ≥ 1 on Record/RHP Date • Net Price = Issue Price − Discount",
      variables: [
        { symbol: "Parent Shares", meaning: "Shares of the listed promoter/parent entity held in Demat on record date." },
      ],
    },
    workedExample: {
      scenario: "Holding 1 parent share, IPO price ₹500, lot size 30, discount ₹0.",
      inputsSummary: ["Parent Shares: 1", "Price: ₹500", "Lot: 30", "Discount: ₹0"],
      resultSummary: "Eligible! 1 Lot = ₹15,000, Max 13 lots under ₹2,00,000.",
    },
    howToRead: [
      "Holding even 1 share of the listed parent company on the RHP filing / record date qualifies you.",
    ],
    commonMistakes: [
      "Buying parent shares after the RHP filing date (settlement T+1 means shares must already be in Demat on the record date).",
    ],
    faqs: [
      { question: "Can I apply in both Retail and Shareholder Quota?", answer: "Yes, provided the total combined bid across both categories does not breach category rules — check the specific RHP." },
      { question: "How many parent shares are needed?", answer: "Typically just 1 share in your Demat account on the RHP filing date." },
      { question: "Can I sell the parent share after applying?", answer: "Yes, once the record date has passed, holding the parent share on allotment day is generally not required." },
      { question: "Do all IPOs have a Shareholder Quota?", answer: "No, only subsidiary/group IPOs of an already listed parent company." },
      { question: "What is the cap in Shareholder Quota?", answer: "Usually ₹2,00,000 per application under the Shareholder category." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "employee-quota-discount",
    title: "Employee Quota Discount Calculator",
    shortDescription: "Calculate net bid price, total discount savings, and 1-lot cost for Employee Reservation bids.",
    seoTitle: "IPO Employee Quota Discount & Savings Calculator",
    seoDescription: "Calculate discounted IPO price per share, total rupee savings, and blocked capital for Employee Reservation applications.",
    category: "Application & Allotment",
    iconName: "Award",
    relatedSlugs: ["shareholder-quota-eligibility", "ipo-application-amount", "lot-size"],
    inputsSchema: [
      { key: "issuePrice", label: "Issue Cap Price", type: "number", defaultValue: 400, unit: "₹", min: 1 },
      { key: "employeeDiscount", label: "Employee Discount per Share", type: "number", defaultValue: 20, unit: "₹", min: 0 },
      { key: "lotSize", label: "Lot Size", type: "number", defaultValue: 37, unit: "shares", min: 1 },
      { key: "lots", label: "Lots Applied", type: "number", defaultValue: 1, unit: "lots", min: 1 },
    ],
    calculate: calculateEmployeeQuotaDiscount,
    formulaExplanation: {
      formula: "Net Employee Cost = (Issue Price − Employee Discount) × Lot Size × Lots",
      variables: [
        { symbol: "Employee Discount", meaning: "Per-share discount specified in the RHP for eligible employees." },
      ],
    },
    workedExample: {
      scenario: "Issue price ₹400, ₹20 employee discount, 37 shares/lot, 1 lot.",
      inputsSummary: ["Price: ₹400", "Discount: ₹20", "Lot: 37", "Lots: 1"],
      resultSummary: "Net Price = ₹380/share • Blocked = ₹14,060 • Savings = ₹740 (5%).",
    },
    howToRead: [
      "Total Savings shows the upfront discount advantage compared to public bidders.",
    ],
    commonMistakes: [
      "Applying above ₹2,00,000 without checking if the RHP allows ₹5,00,000 employee bids.",
    ],
    faqs: [
      { question: "Can an employee also apply in Retail?", answer: "Yes, eligible employees can usually apply in both Employee and Retail/NII categories (up to ₹2L each), subject to RHP terms." },
      { question: "Is employee discount applied upfront on UPI block?", answer: "Yes, the blocked amount is calculated at the discounted price." },
      { question: "Who counts as an eligible employee?", answer: "Permanent employees (and sometimes directors) working in India/abroad as defined in the RHP." },
      { question: "Is the employee discount taxable?", answer: "Generally, capital gains on sale are taxed based on your actual discounted acquisition cost." },
      { question: "Are employee shares locked in?", answer: "No, employee reservation shares generally have no lock-in period post-listing." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "ipo-watchlist-builder",
    title: "IPO Watchlist Builder (Offline)",
    shortDescription: "Save and track your shortlisted IPOs, lot costs, and target notes in your browser.",
    seoTitle: "IPO Watchlist Builder – Save & Track Shortlisted IPOs",
    seoDescription: "Build a personal IPO watchlist stored locally in your browser. Track issue price, lot size, 1-lot capital, and custom notes offline.",
    category: "Application & Allotment",
    badges: ["New"],
    iconName: "BookmarkCheck",
    specialMode: "watchlist",
    relatedSlugs: ["ipo-portfolio-allocation-planner", "ipo-application-deadline-countdown", "lot-size"],
    inputsSchema: [
      { key: "issuePrice", label: "Issue Price", type: "number", defaultValue: 350, unit: "₹", min: 1 },
      { key: "lotSize", label: "Lot Size", type: "number", defaultValue: 42, unit: "shares", min: 1 },
    ],
    calculate: calculateIpoWatchlistEntry,
    formulaExplanation: {
      formula: "1 Lot Capital = Issue Price × Lot Size",
      variables: [
        { symbol: "Issue Price", meaning: "Upper band price per share." },
        { symbol: "Lot Size", meaning: "Shares per lot." },
      ],
    },
    workedExample: {
      scenario: "Adding an IPO with price ₹350 and lot size 42.",
      inputsSummary: ["Issue Price: ₹350", "Lot Size: 42"],
      resultSummary: "1 Lot Capital = ₹14,700 saved directly in your local browser watchlist.",
    },
    howToRead: [
      "Your watchlist is stored strictly in your browser's localStorage — no login or server sync required.",
    ],
    commonMistakes: [
      "Clearing browser site data will reset your locally stored watchlist.",
    ],
    faqs: [
      { question: "Where is my IPO watchlist saved?", answer: "Strictly inside your browser's localStorage on your own device." },
      { question: "Do I need an account?", answer: "No, it works 100% offline with zero sign-up." },
      { question: "Can I calculate total capital across multiple shortlisted IPOs?", answer: "Yes, use the IPO Portfolio Allocation Planner linked below." },
      { question: "Can I share my watchlist?", answer: "You can print or export your current screen using the Print button." },
      { question: "Does it auto-fetch live prices?", answer: "No, for privacy and offline reliability, you enter values from the official RHP/exchange." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "ipo-application-deadline-countdown",
    title: "IPO Application Deadline Countdown (IST)",
    shortDescription: "Live IST countdown timer to your IPO's closing date and 5:00 PM exchange cut-off.",
    seoTitle: "IPO Application Deadline Countdown Timer (IST)",
    seoDescription: "Track remaining days, hours, minutes, and seconds (IST) before an IPO bidding window closes.",
    category: "Application & Allotment",
    badges: ["New"],
    iconName: "Clock",
    specialMode: "countdown",
    relatedSlugs: ["upi-mandate-blocked-amount", "ipo-application-amount", "anchor-lockin-date"],
    inputsSchema: [
      { key: "closingDate", label: "IPO Closing Date", type: "date", defaultValue: "2026-12-10" },
      { key: "closingTime", label: "Closing Time (IST 24h)", type: "text", defaultValue: "17:00", placeholder: "17:00", helperText: "Standard exchange close is 17:00 IST (brokers often cut off at 16:30)." },
    ],
    calculate: calculateDeadlineCountdown,
    formulaExplanation: {
      formula: "Remaining Time = Target Closing Timestamp (IST +05:30) − Current Clock",
      variables: [
        { symbol: "IST (+05:30)", meaning: "Indian Standard Time used by NSE and BSE." },
      ],
    },
    workedExample: {
      scenario: "IPO closing at 17:00 IST on the selected closing date.",
      inputsSummary: ["Date: Closing Date", "Time: 17:00 IST"],
      resultSummary: "Displays live Days, Hours, Minutes, and Seconds remaining.",
    },
    howToRead: [
      "If fewer than 3 hours remain, complete your UPI mandate approval immediately.",
    ],
    commonMistakes: [
      "Waiting until 4:55 PM IST — most brokers close UPI/ASBA windows at 4:00–4:30 PM IST.",
    ],
    faqs: [
      { question: "What is the official IPO closing time in India?", answer: "Exchange bidding closes at 5:00 PM IST on the last day." },
      { question: "Until when can I approve my UPI mandate?", answer: "NPCI/SEBI allows mandate approval up to 5:00 PM IST on the closing day, though brokers recommend approving before 4:00 PM." },
      { question: "Does the timer work offline?", answer: "Yes, it runs purely on your device clock." },
      { question: "What if I apply after broker cut-off?", answer: "Your bid may not be uploaded to the exchange before 5:00 PM." },
      { question: "Are IPOs open on weekends?", answer: "No, IPO bidding runs only on exchange working days (Mon–Fri, excluding market holidays)." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "ipo-portfolio-allocation-planner",
    title: "IPO Portfolio Allocation Planner",
    shortDescription: "Split your available cash across up to 3 overlapping IPOs and check free liquid balance.",
    seoTitle: "IPO Portfolio Allocation Planner – Manage ASBA Cash",
    seoDescription: "Plan how to split your capital across multiple concurrent IPOs, see total ASBA/UPI blocked cash, and avoid shortfalls.",
    category: "Application & Allotment",
    iconName: "PieChart",
    specialMode: "allocation",
    relatedSlugs: ["lot-size", "ipo-watchlist-builder", "ipo-application-amount"],
    inputsSchema: [
      { key: "totalCapital", label: "Total Available Cash", type: "number", defaultValue: 100000, unit: "₹", min: 1 },
      { key: "ipo1Cost", label: "IPO #1 Allocation", type: "number", defaultValue: 15000, unit: "₹", min: 0 },
      { key: "ipo2Cost", label: "IPO #2 Allocation", type: "number", defaultValue: 30000, unit: "₹", min: 0 },
      { key: "ipo3Cost", label: "IPO #3 Allocation", type: "number", defaultValue: 15000, unit: "₹", min: 0 },
    ],
    calculate: calculatePortfolioAllocationPlanner,
    formulaExplanation: {
      formula: "Free Cash = Total Capital − (IPO 1 + IPO 2 + IPO 3)",
      variables: [
        { symbol: "Total Capital", meaning: "Liquid funds available across your ASBA bank account(s)." },
      ],
    },
    workedExample: {
      scenario: "₹1,00,000 capital split across 3 IPOs (₹15k, ₹30k, ₹15k).",
      inputsSummary: ["Capital: ₹1,00,000", "IPOs: ₹15k + ₹30k + ₹15k"],
      resultSummary: "Total Blocked = ₹60,000 (60%) • Remaining Free Cash = ₹40,000.",
    },
    howToRead: [
      "Green shows healthy remaining cash; Red alerts you if overlapping IPO mandates exceed your bank balance.",
    ],
    commonMistakes: [
      "Forgetting that concurrent IPOs lock funds simultaneously until allotment unblocking.",
    ],
    faqs: [
      { question: "Can I apply for 3 IPOs at the same time?", answer: "Yes, as long as your bank account has enough balance for all active ASBA/UPI blocks combined." },
      { question: "Is this saved automatically?", answer: "Yes, your last inputs are saved locally in your browser." },
      { question: "What happens if my bank balance drops below blocked mandates?", answer: "Mandate creation fails or gets rejected by the sponsor bank." },
      { question: "How long do IPO funds stay blocked?", answer: "Usually 3–5 calendar days from application to allotment under T+3." },
      { question: "Should I diversify across multiple IPOs?", answer: "Many retail investors prefer 1 lot each across multiple quality IPOs rather than concentrating in one." },
    ],
    lastReviewed: REVIEWED,
  },
  {
    slug: "ipo-data-snapshot",
    title: "IPO Data Snapshot Card Builder",
    shortDescription: "Generate a clean, printable 1-page IPO summary card from official RHP numbers.",
    seoTitle: "IPO Data Snapshot Builder – Printable Issue Summary",
    seoDescription: "Enter official RHP price band, lot size, issue size, and EPS to create a clean printable IPO summary snapshot.",
    category: "Application & Allotment",
    iconName: "FileText",
    manualDataNote: "Enter the latest values from the official RHP / exchange website.",
    relatedSlugs: ["pe-ratio", "issue-size", "lot-size"],
    inputsSchema: [
      { key: "companyName", label: "Company Name", type: "text", defaultValue: "Sample Tech Ltd" },
      { key: "upperPrice", label: "Upper Price Band", type: "number", defaultValue: 450, unit: "₹", min: 1 },
      { key: "lotSize", label: "Lot Size", type: "number", defaultValue: 33, unit: "shares", min: 1 },
      { key: "issueSizeCr", label: "Total Issue Size", type: "number", defaultValue: 850, unit: "Cr", min: 0.1 },
      { key: "eps", label: "EPS (Post/Pre Issue)", type: "number", defaultValue: 18, unit: "₹", min: 0.01, optional: true },
    ],
    calculate: calculateIpoDataSnapshot,
    formulaExplanation: {
      formula: "1 Lot Cost = Upper Price × Lot Size • P/E = Upper Price / EPS",
      variables: [
        { symbol: "Upper Price", meaning: "Issue cap price from the RHP." },
        { symbol: "EPS", meaning: "Earnings Per Share from RHP financial summary." },
      ],
    },
    workedExample: {
      scenario: "Price ₹450, Lot 33, Issue ₹850 Cr, EPS ₹18.",
      inputsSummary: ["Price: ₹450", "Lot: 33", "Issue: ₹850 Cr", "EPS: ₹18"],
      resultSummary: "1 Lot Cost = ₹14,850 • Implied P/E = 25.00x.",
    },
    howToRead: [
      "Use the Print or Share Link button to save or share your manual RHP snapshot.",
    ],
    commonMistakes: [
      "Using pre-issue EPS without adjusting for fresh issue share dilution.",
    ],
    faqs: [
      { question: "Does this tool fetch live IPO data?", answer: "No, it is 100% offline/manual. Enter values from the official RHP or NSE/BSE website." },
      { question: "Can I print this snapshot as a PDF?", answer: "Yes, click the Print button and choose 'Save as PDF'." },
      { question: "Can I share this snapshot via URL?", answer: "Yes, click Share Link to encode your inputs into the URL." },
      { question: "Why is P/E showing N/A?", answer: "If EPS is 0 or negative, P/E is not meaningful." },
      { question: "Where do I find official RHP numbers?", answer: "On SEBI, NSE, or BSE websites under Public Issues." },
    ],
    lastReviewed: REVIEWED,
  },
];
