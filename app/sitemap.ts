import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { getSitemapShlokaEntries } from "@/lib/server/sitemap";

const BOOKS = [
  { slug: "rigveda", code: "rv", priority: 0.9 },
  { slug: "ramayana", code: "rm", priority: 0.9 },
  { slug: "mahabharata", code: "mb", priority: 0.9 },
  { slug: "bhagavad-gita", code: "bg", priority: 0.95 },
  { slug: "srimad-bhagavatam", code: "sbp", priority: 0.85 },
  { slug: "devi-mahatmyam", code: "dm", priority: 0.85 },
  { slug: "manu-smriti", code: "ms", priority: 0.8 },
  { slug: "yoga-vasishtha", code: "yv", priority: 0.85 },
  { slug: "markandeya-purana", code: "mp", priority: 0.8 },
  { slug: "ramopakyana", code: "ro", priority: 0.75 },
  { slug: "parashara", code: "ph", priority: 0.75 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/contents`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/structure`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/preface`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const bookPages: MetadataRoute.Sitemap = BOOKS.map((book) => ({
    url: `${SITE_URL}/${book.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: book.priority,
  }));

  const shlokaPages = await getSitemapShlokaEntries(now);

  return [...staticPages, ...bookPages, ...shlokaPages];
}

export const revalidate = 86400;
