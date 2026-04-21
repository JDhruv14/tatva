import StructurePage from "./StructurePage";
import {
  createBreadcrumbJsonLd,
  createCollectionPageJsonLd,
  createPageMetadata,
} from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Structure of Sanskrit Literature and Indian Scriptures",
  description:
    "Understand how ancient Indian scriptures are organized on Tatva, from Vedas and epics to Puranas, philosophy, and other branches of Sanskrit literature.",
  path: "/structure",
  keywords: ["Sanskrit literature structure", "Indian scriptures guide", "Vedas and Puranas"],
});

export default function Page() {
  const schemas = [
    createCollectionPageJsonLd({
      name: "Structure of Sanskrit Literature",
      description:
        "A guide to the structure of Indian scriptures on Tatva, from Vedas and epics to Puranas and philosophy.",
      path: "/structure",
      about: ["Sanskrit literature", "Indian scriptures", "Vedas", "Puranas"],
    }),
    createBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Structure", path: "/structure" },
    ]),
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
      <StructurePage />
    </>
  );
}
