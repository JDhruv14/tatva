import ContentsPage from "./ContentsPage";
import {
  createBreadcrumbJsonLd,
  createCollectionPageJsonLd,
  createPageMetadata,
  SITE_TITLE,
  SITE_URL,
} from "@/lib/seo";

const books = [
  { name: "Rigveda", url: `${SITE_URL}/rigveda` },
  { name: "Ramayana", url: `${SITE_URL}/ramayana` },
  { name: "Mahabharata", url: `${SITE_URL}/mahabharata` },
  { name: "Bhagavad Gita", url: `${SITE_URL}/bhagavad-gita` },
  { name: "Srimad Bhagavatam", url: `${SITE_URL}/srimad-bhagavatam` },
  { name: "Devi Mahatmyam", url: `${SITE_URL}/devi-mahatmyam` },
  { name: "Manu Smriti", url: `${SITE_URL}/manu-smriti` },
  { name: "Yoga Vasishtha", url: `${SITE_URL}/yoga-vasishtha` },
  { name: "Markandeya Purana", url: `${SITE_URL}/markandeya-purana` },
  { name: "Parashara Hora Shastra", url: `${SITE_URL}/parashara` },
  { name: "Ramopakhyana", url: `${SITE_URL}/ramopakyana` },
];

export const metadata = createPageMetadata({
  title: "Indian Spirituality, Mythology, and Sacred Books Collection",
  description:
    "Browse Tatva's collection of Indian spirituality, mythology, and sacred books including the Rigveda, Ramayana, Mahabharata, Bhagavad Gita, and more.",
  path: "/contents",
  keywords: [
    "Indian mythology books",
    "spiritual books India",
    "sacred texts collection",
    "Hindu books online",
  ],
});

export default function Page() {
  const collectionJsonLd = createCollectionPageJsonLd({
    name: "Tatva Sacred Books Collection",
    description:
      "A curated collection of ancient Indian scriptures, spirituality, mythology, and sacred books.",
    path: "/contents",
    about: [
      "Indian spirituality",
      "Indian mythology",
      "Hindu scriptures",
      "Sanskrit literature",
    ],
  });

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Tatva Books",
    itemListElement: books.map((book, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: book.name,
      url: book.url,
    })),
  };

  const breadcrumbJsonLd = createBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Contents", path: "/contents" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ContentsPage />
    </>
  );
}
