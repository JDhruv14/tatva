import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { SITE_URL } from "@/lib/seo";

function getServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return null;
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function getSitemapShlokaEntries(
  fallbackDate: Date
): Promise<MetadataRoute.Sitemap> {
  const supabase = getServerSupabase();
  const shlokaPages: MetadataRoute.Sitemap = [];

  if (!supabase) {
    return shlokaPages;
  }

  try {
    const { data: booksData } = await supabase.from("books").select("id, code");

    if (!booksData) {
      return shlokaPages;
    }

    for (const book of booksData) {
      const { data: sections } = await supabase
        .from("sections")
        .select("id, section_number")
        .eq("book_id", book.id)
        .order("section_number");

      if (!sections) {
        continue;
      }

      for (const section of sections) {
        const { data: chapters } = await supabase
          .from("chapters")
          .select("chapter_number, updated_at")
          .eq("section_id", section.id)
          .order("chapter_number");

        if (!chapters) {
          continue;
        }

        for (const chapter of chapters) {
          shlokaPages.push({
            url: `${SITE_URL}/shlokas/${book.code}-${section.section_number}-${chapter.chapter_number}-1`,
            lastModified: chapter.updated_at
              ? new Date(chapter.updated_at)
              : fallbackDate,
            changeFrequency: "monthly",
            priority: 0.7,
          });
        }
      }
    }
  } catch (error) {
    console.error("Error fetching shloka pages for sitemap:", error);
  }

  return shlokaPages;
}
