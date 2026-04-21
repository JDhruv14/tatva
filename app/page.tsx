import HomePage from "./HomePage";
import {
  createBreadcrumbJsonLd,
  createCollectionPageJsonLd,
  createPageMetadata,
} from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Tatva: Ancient Indian Scriptures, Spirituality, and Mythology",
  description:
    "Explore Vedas, Ramayana, Mahabharata, Bhagavad Gita, and other ancient Indian scriptures on Tatva, a digital library for spirituality, mythology, and timeless books.",
  path: "/",
  keywords: [
    "digital library India",
    "mythology books",
    "spirituality books",
    "Hindu mythology",
  ],
});

export default function Page() {
  const schemas = [
    createCollectionPageJsonLd({
      name: "Tatva Homepage",
      description:
        "Tatva is a digital library of ancient Indian scriptures, mythology, and spiritual books.",
      path: "/",
      about: [
        "ancient Indian scriptures",
        "Indian spirituality",
        "Indian mythology",
        "sacred books",
      ],
    }),
    createBreadcrumbJsonLd([{ name: "Home", path: "/" }]),
  ];

  return (
    <>
      {schemas.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
      <HomePage />
    </>
  );
}
