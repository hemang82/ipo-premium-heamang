import assert from "node:assert/strict";
import { TOOLS_REGISTRY, getToolBySlug } from "../registry";

// Verify registry integrity
assert.ok(TOOLS_REGISTRY.length >= 34, `Expected >= 34 tools, got ${TOOLS_REGISTRY.length}`);

// Verify SEO lengths and unique slugs
const seenSlugs = new Set<string>();
for (const tool of TOOLS_REGISTRY) {
  assert.ok(!seenSlugs.has(tool.slug), `Duplicate slug: ${tool.slug}`);
  seenSlugs.add(tool.slug);
  assert.ok(tool.seoTitle.length <= 60, `SEO title > 60 chars for ${tool.slug}: "${tool.seoTitle}" (${tool.seoTitle.length})`);
  assert.ok(tool.seoDescription.length <= 160, `SEO desc > 160 chars for ${tool.slug}: "${tool.seoDescription}" (${tool.seoDescription.length})`);
  assert.ok(tool.faqs.length >= 5, `Expected >= 5 FAQs for ${tool.slug}`);
}

// 1. Test default inputs for EVERY tool in registry
for (const tool of TOOLS_REGISTRY) {
  const defaults: Record<string, string | number> = {};
  for (const f of tool.inputsSchema) {
    defaults[f.key] = f.defaultValue;
  }
  const res = tool.calculate(defaults);
  assert.equal(res.valid, true, `Default inputs failed for ${tool.slug}: ${JSON.stringify(res.errors)}`);
  assert.ok(res.primaryValue && res.primaryValue !== "-", `Empty primaryValue for ${tool.slug}`);
}

// 2. Specific edge-case tests per core calculator
{
  const lot = getToolBySlug("lot-size")!;
  // Normal
  const r1 = lot.calculate({ budget: 100000, issuePrice: 450, lotSize: 33 });
  assert.equal(r1.valid, true);
  assert.equal(r1.primaryValue, "6 Lots");
  // Zero budget -> invalid
  const r2 = lot.calculate({ budget: 0, issuePrice: 450, lotSize: 33 });
  assert.equal(r2.valid, false);
  // Budget < 1 lot -> valid with 0 lots + warning
  const r3 = lot.calculate({ budget: 5000, issuePrice: 450, lotSize: 33 });
  assert.equal(r3.valid, true);
  assert.equal(r3.primaryValue, "0 Lots");
  assert.ok((r3.warnings?.length || 0) > 0);
  // Huge budget
  const r4 = lot.calculate({ budget: 100000000, issuePrice: 500, lotSize: 30 });
  assert.equal(r4.valid, true);
  // Fractional price
  const r5 = lot.calculate({ budget: 30000, issuePrice: 123.45, lotSize: 100 });
  assert.equal(r5.valid, true);
  assert.equal(r5.primaryValue, "2 Lots");
}

{
  const appAmt = getToolBySlug("ipo-application-amount")!;
  // 1 lot exceeding ₹2L cap
  const r1 = appAmt.calculate({ bidPrice: 1500, lotSize: 200, lots: 1 });
  assert.equal(r1.valid, true);
  assert.ok(r1.warnings?.some((w) => w.includes("exceeds the ₹2,00,000 Retail cap")));
  // UPI > ₹5L warning
  const r2 = appAmt.calculate({ bidPrice: 1500, lotSize: 200, lots: 2 });
  assert.equal(r2.valid, true);
  assert.ok(r2.warnings?.some((w) => w.includes("UPI")));
  // Invalid 0 lots
  assert.equal(appAmt.calculate({ bidPrice: 500, lotSize: 30, lots: 0 }).valid, false);
  // Fractional lots invalid
  assert.equal(appAmt.calculate({ bidPrice: 500, lotSize: 30, lots: 1.5 }).valid, false);
  // Normal 1 lot
  assert.equal(appAmt.calculate({ bidPrice: 500, lotSize: 30, lots: 1 }).primaryValue, "₹15,000.00");
}

{
  const minMax = getToolBySlug("min-max-retail-investment")!;
  // Lower = Upper band
  const r1 = minMax.calculate({ lowerPrice: 450, upperPrice: 450, lotSize: 33 });
  assert.equal(r1.valid, true);
  // Lower > Upper invalid
  const r2 = minMax.calculate({ lowerPrice: 500, upperPrice: 450, lotSize: 33 });
  assert.equal(r2.valid, false);
  // 1 lot > 2L
  const r3 = minMax.calculate({ lowerPrice: 1000, upperPrice: 1100, lotSize: 200 });
  assert.equal(r3.valid, true);
  assert.ok((r3.warnings?.length || 0) > 0);
  // Standard
  const r4 = minMax.calculate({ lowerPrice: 425, upperPrice: 450, lotSize: 33 });
  assert.ok(r4.primaryValue.includes("13 Lots"));
  // Zero lotSize invalid
  assert.equal(minMax.calculate({ lowerPrice: 425, upperPrice: 450, lotSize: 0 }).valid, false);
}

{
  const pe = getToolBySlug("pe-ratio")!;
  // EPS <= 0 rejected
  assert.equal(pe.calculate({ issuePrice: 450, eps: 0 }).valid, false);
  assert.equal(pe.calculate({ issuePrice: 450, eps: -5 }).valid, false);
  // Valid
  assert.equal(pe.calculate({ issuePrice: 450, eps: 18 }).primaryValue, "25.00x");
  // Fractional EPS
  assert.equal(pe.calculate({ issuePrice: 100, eps: 2.5 }).primaryValue, "40.00x");
  // Negative price rejected
  assert.equal(pe.calculate({ issuePrice: -10, eps: 5 }).valid, false);
}

{
  const tax = getToolBySlug("capital-gains-tax")!;
  // STCG 20% + 4% cess on 1L gain = 20,800
  const r1 = tax.calculate({ buyValue: 150000, sellValue: 250000, holdingMonths: 1, includeCess: "yes" });
  assert.equal(r1.valid, true);
  assert.equal(r1.primaryValue, "₹20,800.00");
  // LTCG <= 1.25L -> ₹0 tax
  const r2 = tax.calculate({ buyValue: 100000, sellValue: 220000, holdingMonths: 14, includeCess: "yes" });
  assert.equal(r2.primaryValue, "₹0.00");
  // LTCG > 1.25L -> 12.5% on excess + 4% cess
  const r3 = tax.calculate({ buyValue: 100000, sellValue: 325000, holdingMonths: 14, includeCess: "no" });
  assert.equal(r3.primaryValue, "₹12,500.00"); // (225000 - 125000) * 12.5%
  // Capital loss -> ₹0
  const r4 = tax.calculate({ buyValue: 150000, sellValue: 120000, holdingMonths: 1, includeCess: "yes" });
  assert.equal(r4.primaryValue, "₹0");
  // Invalid buyValue = 0
  assert.equal(tax.calculate({ buyValue: 0, sellValue: 120000, holdingMonths: 1, includeCess: "yes" }).valid, false);
}

{
  const roi = getToolBySlug("ipo-roi")!;
  // Holding days = 0 handled safely
  const r0 = roi.calculate({ buyAmount: 10000, sellAmount: 12000, holdingDays: 0 });
  assert.equal(r0.valid, true);
  assert.equal(r0.primaryValue, "+20.00%");
  assert.ok(r0.warnings?.some((w) => w.includes("Holding days = 0")));
  // Loss case
  const rLoss = roi.calculate({ buyAmount: 10000, sellAmount: 8000, holdingDays: 10 });
  assert.equal(rLoss.valid, true);
  assert.equal(rLoss.primaryValue, "-20.00%");
}

{
  const allot = getToolBySlug("allotment-probability")!;
  // Undersubscribed <= 1x -> 100%
  assert.equal(allot.calculate({ category: "retail", subscriptionX: 0.8, lotsApplied: 1 }).primaryValue, "100.00%");
  // 10x -> 10%
  assert.equal(allot.calculate({ category: "retail", subscriptionX: 10, lotsApplied: 1 }).primaryValue, "10.00%");
  // Retail > 1 lot warning
  const rMulti = allot.calculate({ category: "retail", subscriptionX: 5, lotsApplied: 3 });
  assert.ok(rMulti.warnings?.some((w) => w.includes("more than 1 lot")));
}

console.log(`ALL ${TOOLS_REGISTRY.length} TOOLS + EDGE-CASE UNIT TESTS PASSED!`);
