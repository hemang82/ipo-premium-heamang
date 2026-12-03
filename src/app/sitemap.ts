import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { getAllIpos } from "@/lib/ipo-service";
import { REGISTRARS_DATA } from "@/lib/registrars-data";
import { staticArticles } from "@/lib/articles-data";
import { getNewsList, slugify } from "@/lib/newsApi";
import { TOOLS_REGISTRY } from "@/lib/tools/registry";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const currentDate = new Date().toISOString();

  // 1. Core High-Priority Pages (Crawl Priority 1.0 - 0.6)
  const coreRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: currentDate,
      changeFrequency: "hourly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/ipo/live`,
      lastModified: currentDate,
      changeFrequency: "always",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/ipo/upcoming`,
      lastModified: currentDate,
      changeFrequency: "hourly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/subscription`,
      lastModified: currentDate,
      changeFrequency: "always",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/allotment`,
      lastModified: currentDate,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/news`,
      lastModified: currentDate,
      changeFrequency: "hourly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/articles`,
      lastModified: currentDate,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/tools`,
      lastModified: currentDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/tools/lot-calculator`,
      lastModified: currentDate,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/faq`,
      lastModified: currentDate,
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/ipo/listed`,
      lastModified: currentDate,
      changeFrequency: "daily",
      priority: 0.85,
    },

    // Trust & Policies (E-E-A-T)
    {
      url: `${SITE_URL}/about`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/editorial-policy`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/privacy-policy`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/disclaimer`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  // 2. Registrar Allotment Portals (/allotment/[registrar])
  const registrarRoutes: MetadataRoute.Sitemap = Object.keys(REGISTRARS_DATA).map((slug) => ({
    url: `${SITE_URL}/allotment/${slug}`,
    lastModified: currentDate,
    changeFrequency: "daily",
    priority: 0.85,
  }));

  // 3. Educational Articles (/articles/[slug])
  const articleRoutes: MetadataRoute.Sitemap = staticArticles.map((article) => ({
    url: `${SITE_URL}/articles/${article.slug}`,
    lastModified: currentDate,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  // 4. Dynamic IPO Detail Pages (Live, SME, Upcoming & Listed)
  let dynamicIpoRoutes: MetadataRoute.Sitemap = [];
  try {
    const allIpos = await getAllIpos();
    const seenUrls = new Set<string>();

    dynamicIpoRoutes = allIpos
      .filter((ipo) => {
        const url = `${SITE_URL}/ipo/${ipo.slug}/${ipo.symbol}`;
        if (seenUrls.has(url)) return false;
        seenUrls.add(url);
        return true;
      })
      .map((ipo) => {
        const st = (ipo.status || "").toLowerCase();
        const isLive = st === "open" || st === "sme" || st === "close today" || st === "closing today";
        const isUpcoming = st === "upcoming";
        return {
          url: `${SITE_URL}/ipo/${ipo.slug}/${ipo.symbol}`,
          lastModified: currentDate,
          changeFrequency: isLive ? "always" : isUpcoming ? "hourly" : "daily",
          priority: isLive ? 0.95 : isUpcoming ? 0.9 : 0.8,
        };
      });
  } catch (error) {
    console.error("Failed to build dynamic IPO routes for sitemap:", error);
  }

  // 5. Latest News Articles (/news/[id]/[slug])
  let dynamicNewsRoutes: MetadataRoute.Sitemap = [];
  try {
    const newsRes = await getNewsList(1, 20);
    const newsItems = newsRes?.data || [];
    dynamicNewsRoutes = newsItems
      .filter((item) => item?.id && item?.title)
      .map((item) => ({
        url: `${SITE_URL}/news/${item.id}/${slugify(item.title)}`,
        lastModified: item.created_at ? new Date(item.created_at).toISOString() : currentDate,
        changeFrequency: "daily",
        priority: 0.75,
      }));
  } catch (error) {
    console.error("Failed to build dynamic news routes for sitemap:", error);
  }

  // 6. All IPO Tools & Calculators (/tools/[slug])
  const toolRoutes: MetadataRoute.Sitemap = TOOLS_REGISTRY.map((t) => ({
    url: `${SITE_URL}/tools/${t.slug}`,
    lastModified: t.lastReviewed ? new Date(t.lastReviewed).toISOString() : currentDate,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  return [
    ...coreRoutes,
    ...registrarRoutes,
    ...articleRoutes,
    ...toolRoutes,
    ...dynamicIpoRoutes,
    ...dynamicNewsRoutes,
  ];
}
