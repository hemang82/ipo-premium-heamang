import { Metadata } from "next";
import { ToolsDirectoryClient } from "@/components/tools/ToolsDirectoryClient";
import { SITE_URL, getBreadcrumbSchema } from "@/lib/seo";
import { TOOLS_REGISTRY } from "@/lib/tools/registry";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "IPO Calculators & Investor Tools – Lot, Tax, Allotment & SME",
  description:
    "34+ free offline IPO calculators: lot size, allotment probability, net listing-day P/L, STCG/LTCG tax, HNI funding break-even, SME rules & RHP valuation.",
  alternates: {
    canonical: `${SITE_URL}/tools`,
  },
  openGraph: {
    title: "IPO Calculators & Investor Tools | IPO Premium",
    description:
      "Free browser-only Indian IPO calculators for lot sizing, allotment odds, listing-day P/L, capital gains tax, HNI funding, and valuation.",
    url: `${SITE_URL}/tools`,
    type: "website",
    locale: "en_IN",
    siteName: "IPO Premium",
  },
  twitter: {
    card: "summary_large_image",
    title: "IPO Calculators & Investor Tools | IPO Premium",
    description:
      "Free offline IPO calculators for lot sizing, allotment probability, capital gains tax, HNI break-even, and SME eligibility.",
  },
};

export default function ToolsDirectoryPage() {
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: SITE_URL },
    { name: "Tools", url: `${SITE_URL}/tools` },
  ]);

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "IPO Calculators & Investor Tools",
    numberOfItems: TOOLS_REGISTRY.length,
    itemListElement: TOOLS_REGISTRY.map((t, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: t.title,
      url: `${SITE_URL}/tools/${t.slug}`,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <ToolsDirectoryClient />
    </>
  );
}
