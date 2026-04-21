import { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import ShlokaPage from "./ShlokaPage";
import { createBreadcrumbJsonLd, createPageMetadata } from "@/lib/seo";
import { getShlokaSeoData, parseShlokaRouteId } from "@/lib/server/shlokas";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const parsed = parseShlokaRouteId(id);

  if (!parsed) {
    return createPageMetadata({
      title: "Shloka Not Found",
      description: "The requested shloka page does not exist on Tatva.",
      path: `/shlokas/${id}`,
      noIndex: true,
    });
  }

  const seoData = await getShlokaSeoData(id);

  if (!seoData) {
    return createPageMetadata({
      title: "Shloka Not Found",
      description: "The requested shloka page does not exist on Tatva.",
      path: `/shlokas/${id}`,
      noIndex: true,
    });
  }

  return createPageMetadata({
    title: `${seoData.bookName}: Section ${seoData.sectionNumber}, Chapter ${seoData.chapterNumber}`,
    description: `Read ${seoData.bookName} section ${seoData.sectionNumber}, chapter ${seoData.chapterNumber} on Tatva with Sanskrit text, transliteration, and available English translation.`,
    path: `/shlokas/${seoData.canonicalId}`,
    keywords: [
      seoData.bookName,
      seoData.bookNameHindi,
      "shlokas",
      "Sanskrit verse",
      "spiritual text",
    ],
    type: "article",
  });
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const parsed = parseShlokaRouteId(id);

  if (!parsed) {
    notFound();
  }

  if (parsed.shlokaNumber !== 1) {
    permanentRedirect(`/shlokas/${parsed.canonicalId}`);
  }

  const seoData = await getShlokaSeoData(id);

  if (!seoData) {
    notFound();
  }

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${seoData.bookName} Section ${seoData.sectionNumber} Chapter ${seoData.chapterNumber}`,
    description: `Read ${seoData.bookName} section ${seoData.sectionNumber}, chapter ${seoData.chapterNumber} on Tatva.`,
    url: `https://tatva.info/shlokas/${seoData.canonicalId}`,
    inLanguage: ["sa", "en"],
    isPartOf: {
      "@type": "Book",
      name: seoData.bookName,
      url: "https://tatva.info",
    },
  };

  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Contents", path: "/contents" },
    { name: seoData.bookName, path: seoData.bookPath },
    {
      name: `Section ${seoData.sectionNumber}, Chapter ${seoData.chapterNumber}`,
      path: `/shlokas/${seoData.canonicalId}`,
    },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ShlokaPage id={seoData.canonicalId} />
    </>
  );
}
