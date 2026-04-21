import { cache } from "react";
import { createClient } from "@supabase/supabase-js";

export function parseShlokaRouteId(id: string) {
  const match = id.match(/^([a-z]+)-(\d+)-(\d+)-(\d+)$/);

  if (!match) {
    return null;
  }

  const [, bookCode, sectionPart, chapterPart, shlokaPart] = match;
  const sectionNumber = Number(sectionPart);
  const chapterNumber = Number(chapterPart);
  const shlokaNumber = Number(shlokaPart);

  if (
    !bookCode ||
    Number.isNaN(sectionNumber) ||
    Number.isNaN(chapterNumber) ||
    Number.isNaN(shlokaNumber)
  ) {
    return null;
  }

  return {
    bookCode,
    sectionNumber,
    chapterNumber,
    shlokaNumber,
    canonicalId: `${bookCode}-${sectionNumber}-${chapterNumber}-1`,
  };
}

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

export const getShlokaSeoData = cache(async (id: string) => {
  const parsed = parseShlokaRouteId(id);

  if (!parsed) {
    return null;
  }

  const { bookCode, sectionNumber, chapterNumber, canonicalId } = parsed;
  const supabase = getServerSupabase();

  if (!supabase) {
    return null;
  }

  const { data: book } = await supabase
    .from("books")
    .select("id, name_english, name_hindi, updated_at")
    .eq("code", bookCode)
    .maybeSingle();

  if (!book) {
    return null;
  }

  const { data: section } = await supabase
    .from("sections")
    .select("id, name_english, name_hindi, updated_at, section_number")
    .eq("book_id", book.id)
    .eq("section_number", sectionNumber)
    .maybeSingle();

  if (!section) {
    return null;
  }

  const { data: chapter } = await supabase
    .from("chapters")
    .select("id, name_english, name_hindi, updated_at, chapter_number")
    .eq("section_id", section.id)
    .eq("chapter_number", chapterNumber)
    .maybeSingle();

  if (!chapter) {
    return null;
  }

  const { count } = await supabase
    .from("shlokas")
    .select("id", { count: "exact", head: true })
    .eq("chapter_id", chapter.id);

  if (!count) {
    return null;
  }

  const bookSlugMap: Record<string, string> = {
    rv: "/rigveda",
    rm: "/ramayana",
    mb: "/mahabharata",
    bg: "/bhagavad-gita",
    sbp: "/srimad-bhagavatam",
    dm: "/devi-mahatmyam",
    ms: "/manu-smriti",
    yv: "/yoga-vasishtha",
    mp: "/markandeya-purana",
    ro: "/ramopakyana",
    ph: "/parashara",
  };

  return {
    bookCode,
    bookPath: bookSlugMap[bookCode] || "/contents",
    bookName: book.name_english,
    bookNameHindi: book.name_hindi,
    sectionNumber,
    chapterNumber,
    canonicalId,
    lastModified:
      chapter.updated_at || section.updated_at || book.updated_at || undefined,
  };
});
