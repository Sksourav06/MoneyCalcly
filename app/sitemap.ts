import type { MetadataRoute } from "next";
import { articlePath, getArticles, GUIDES_PATH } from "@/lib/articles";
import { absoluteUrl, STATIC_PAGES } from "@/lib/site";
import { categoryPath, getActiveCategories, allStatePages, toolPath, tools } from "@/lib/tools";

function latest(dates: string[]): Date {
  return new Date(Math.max(...dates.map((d) => Date.parse(d))));
}

export default function sitemap(): MetadataRoute.Sitemap {
  // The home page lists the newest tools and guides, and each category page lists its tools,
  // so their lastmod is the newest date among what they show.
  const toolDates = tools.map((t) => t.updated);
  const articleDates = getArticles().map((a) => a.updated);
  return [
    { url: absoluteUrl("/"), lastModified: latest([...toolDates, ...articleDates]) },
    ...getActiveCategories().map((c) => ({
      url: absoluteUrl(categoryPath(c.slug)),
      lastModified: latest(tools.filter((t) => t.category === c.slug).map((t) => t.updated)),
    })),
    ...tools.map((t) => ({
      url: absoluteUrl(toolPath(t)),
      lastModified: new Date(t.updated),
    })),
    ...allStatePages().map((s) => ({
      url: absoluteUrl(s.path),
      lastModified: new Date(s.updated),
    })),
    {
      url: absoluteUrl(GUIDES_PATH),
      lastModified: latest(articleDates),
    },
    ...getArticles().map((a) => ({
      url: absoluteUrl(articlePath(a.slug)),
      lastModified: new Date(a.updated),
    })),
    ...Object.entries(STATIC_PAGES).map(([path, updated]) => ({
      url: absoluteUrl(path),
      lastModified: new Date(updated),
    })),
  ];
}
