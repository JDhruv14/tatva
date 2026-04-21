import PrefacePage from "./PrefacePage";
import {
  createBreadcrumbJsonLd,
  createCollectionPageJsonLd,
  createPageMetadata,
} from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "About Tatva: Mission, Vision, and Digital Library",
  description:
    "Learn about Tatva and its mission to preserve, organize, and share ancient Indian scriptures, spirituality, mythology, and sacred books online.",
  path: "/preface",
  keywords: ["about Tatva", "digital scripture library", "Indian books archive"],
});

export default function Page() {
  const schemas = [
    createCollectionPageJsonLd({
      name: "About Tatva",
      description:
        "The mission and vision behind Tatva's digital library of ancient Indian scriptures and sacred books.",
      path: "/preface",
      about: ["Tatva mission", "digital library", "ancient Indian scriptures"],
    }),
    createBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "About", path: "/preface" },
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
      <PrefacePage />
    </>
  );
}
